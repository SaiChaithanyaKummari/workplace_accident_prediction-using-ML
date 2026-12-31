import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle, User, Clock, Building, Cloud, HardHat, Wrench, GraduationCap, Zap, Upload, FileSpreadsheet, X, Download, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { getApiUrl } from "@/lib/api";

interface PredictionResult {
  risk: "low" | "medium" | "high";
  probability: number;
  accident_prediction: 0 | 1;
  threshold: number;
  recommendations: string[];
}

interface PredictionApiResponse {
  status: "success";
  model: string;
  probability: number;
  risk: "low" | "medium" | "high";
  accident_prediction: 0 | 1;
  threshold: number;
}

interface ApiErrorResponse {
  error: string;
  fields?: string[];
  details?: string[];
}

interface CSVRow {
  age: number;
  experience: number;
  hoursWorked: number;
  siteType: string;
  weather: string;
  previousIncidents: number;
  ppeProvided: boolean;
  trainingHours: number;
  shiftType: string;
  machineryUsed: boolean;
  safetyScore: number;
}

interface BatchResult extends CSVRow {
  risk: "low" | "medium" | "high";
  probability: number;
}

const getErrorMessage = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }

  if (
    value &&
    typeof value === "object" &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }

  if (value && typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return "Prediction request failed";
    }
  }

  return "Prediction request failed";
};

const PredictionForm = () => {
  const [formData, setFormData] = useState({
    age: 35,
    experience: 5,
    hoursWorked: 8,
    siteType: "",
    weather: "",
    previousIncidents: 0,
    ppeProvided: true,
    trainingHours: 10,
    shiftType: "",
    machineryUsed: false,
    safetyScore: 75,
  });
  
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [batchResults, setBatchResults] = useState<BatchResult[]>([]);
  const [isBatchLoading, setIsBatchLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
const handlePredict = async () => {
  setIsLoading(true);
  setResult(null);

  try {
    const response = await fetch(getApiUrl("/api/predict"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(formData),
    });

    let data: PredictionApiResponse | ApiErrorResponse;

    try {
      data = await response.json() as PredictionApiResponse | ApiErrorResponse;
    } catch {
      throw new Error("Prediction server returned an invalid response");
    }

    if (!response.ok) {
      const errorData = data as ApiErrorResponse;
      const details = errorData.details?.join(", ");
      const errorMessage = getErrorMessage(errorData.error);
      throw new Error(
        details ? `${errorMessage}: ${details}` : errorMessage
      );
    }

    const predictionData = data as PredictionApiResponse;

    if (
      predictionData.status !== "success" ||
      !["low", "medium", "high"].includes(predictionData.risk) ||
      typeof predictionData.probability !== "number" ||
      ![0, 1].includes(predictionData.accident_prediction) ||
      typeof predictionData.threshold !== "number"
    ) {
      throw new Error("Prediction server returned an unexpected response");
    }

    let recommendations: string[] = [];

    if (predictionData.risk === "low") {
      recommendations = [
        "Continue current safety practices",
        "Schedule regular safety refresher training",
        "Maintain equipment regularly",
      ];
    } else if (predictionData.risk === "medium") {
      recommendations = [
        "Increase supervision during high-risk tasks",
        "Provide additional safety training",
        "Review and enhance PPE requirements",
        "Consider reducing overtime hours",
      ];
    } else {
      recommendations = [
        "Immediate safety review and intervention recommended",
        "Provide additional safety training",
        "Assign an experienced supervisor",
        "Review workplace safety protocols",
        "Assess whether temporary task reassignment is necessary",
      ];
    }

    setResult({
      risk: predictionData.risk,
      probability: predictionData.probability,
      accident_prediction: predictionData.accident_prediction,
      threshold: predictionData.threshold,
      recommendations,
    });

    window.dispatchEvent(
      new CustomEvent("workplace-prediction", {
        detail: formData,
      })
    );

    toast.success("ML prediction completed successfully");

  } catch (error) {
    console.error("Prediction error:", error);

    if (error instanceof TypeError) {
      toast.error(
        "Unable to connect to the Flask API. Start the backend on http://127.0.0.1:5000 and retry."
      );
    } else {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to connect to prediction server"
      );
    }

  } finally {
    setIsLoading(false);
  }
};


  const parseCSVLine = (line: string): string[] => {
    const values: string[] = [];
    let current = "";
    let quoted = false;

    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];

      if (character === '"') {
        if (quoted && line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if (character === "," && !quoted) {
        values.push(current.trim());
        current = "";
      } else {
        current += character;
      }
    }

    values.push(current.trim());
    return values;
  };

  const parseCSV = (text: string): CSVRow[] => {
    const lines = text.replace(/\r\n/g, "\n").split("\n");

    while (lines.length > 0 && lines[lines.length - 1].trim() === "") {
      lines.pop();
    }

    if (lines.length < 2) {
      throw new Error("CSV must contain a header row and at least one data row");
    }

    const headerAliases: Record<string, string> = {
      age: "age",
      experience: "experience",
      experienceyears: "experience",
      hoursworked: "hoursWorked",
      sitetype: "siteType",
      weather: "weather",
      previousincidents: "previousIncidents",
      ppeprovided: "ppeProvided",
      traininghours: "trainingHours",
      shifttype: "shiftType",
      machineryused: "machineryUsed",
      safetyscore: "safetyScore",
      accident: "accident",
    };

    const normalizeHeader = (header: string) =>
      header
        .replace(/^\ufeff/, "")
        .toLowerCase()
        .replace(/[\ufeff_\s]/g, "");

    const headerValues = parseCSVLine(lines[0]);
    const headerMap: Record<string, number> = {};

    headerValues.forEach((header, index) => {
      const normalized = normalizeHeader(header);
      const canonical = headerAliases[normalized];

      if (!canonical) {
        throw new Error(`Invalid CSV column "${header}"`);
      }

      if (canonical === "accident") {
        return;
      }

      if (headerMap[canonical] !== undefined) {
        throw new Error(`Duplicate CSV column "${header}" for "${canonical}"`);
      }

      headerMap[canonical] = index;
    });

    const requiredColumns = [
      "age",
      "experience",
      "hoursWorked",
      "siteType",
      "weather",
      "previousIncidents",
      "ppeProvided",
      "trainingHours",
      "shiftType",
      "machineryUsed",
      "safetyScore",
    ];

    const missingColumns = requiredColumns.filter(
      (column) => headerMap[column] === undefined
    );

    if (missingColumns.length > 0) {
      throw new Error(`Missing required CSV columns: ${missingColumns.join(", ")}`);
    }

    const numericRanges: Record<string, [number, number]> = {
      age: [18, 70],
      experience: [0, 50],
      hoursWorked: [0, 16],
      previousIncidents: [0, 100],
      trainingHours: [0, 100],
      safetyScore: [0, 100],
    };

    const parseNumber = (value: string, column: string, rowNumber: number) => {
      if (value.trim() === "") {
        throw new Error(`CSV row ${rowNumber}, column "${column}" is missing`);
      }

      const numberValue = Number(value);
      const [minimum, maximum] = numericRanges[column];

      if (!Number.isFinite(numberValue)) {
        throw new Error(`CSV row ${rowNumber}, column "${column}" must be a number`);
      }

      if (numberValue < minimum || numberValue > maximum) {
        throw new Error(
          `CSV row ${rowNumber}, column "${column}" must be between ${minimum} and ${maximum}`
        );
      }

      return numberValue;
    };

    const parseBoolean = (value: string, column: string, rowNumber: number) => {
      const normalized = value.trim().toLowerCase();

      if (["true", "yes", "1"].includes(normalized)) {
        return true;
      }

      if (["false", "no", "0"].includes(normalized)) {
        return false;
      }

      throw new Error(
        `CSV row ${rowNumber}, column "${column}" must be true/false or yes/no`
      );
    };

    const parseCategory = (
      value: string,
      column: string,
      allowedValues: string[],
      rowNumber: number
    ) => {
      const normalized = value.trim().toLowerCase();

      if (!allowedValues.includes(normalized)) {
        throw new Error(
          `CSV row ${rowNumber}, column "${column}" must be one of: ${allowedValues.join(", ")}`
        );
      }

      return normalized;
    };

    return lines.slice(1).map((line, index) => {
      const rowNumber = index + 2;

      if (line.trim() === "") {
        throw new Error(`CSV row ${rowNumber} is empty`);
      }

      const values = parseCSVLine(line);
      const valueFor = (column: string) => {
        const headerIndex = headerMap[column];
        const value = values[headerIndex];

        if (value === undefined || value.trim() === "") {
          throw new Error(`CSV row ${rowNumber}, column "${column}" is missing`);
        }

        return value;
      };

      return {
        age: parseNumber(valueFor("age"), "age", rowNumber),
        experience: parseNumber(valueFor("experience"), "experience", rowNumber),
        hoursWorked: parseNumber(valueFor("hoursWorked"), "hoursWorked", rowNumber),
        siteType: parseCategory(
          valueFor("siteType"),
          "siteType",
          ["construction", "industrial", "warehouse"],
          rowNumber
        ),
        weather: parseCategory(
          valueFor("weather"),
          "weather",
          ["clear", "rain", "wind", "snow"],
          rowNumber
        ),
        previousIncidents: parseNumber(
          valueFor("previousIncidents"),
          "previousIncidents",
          rowNumber
        ),
        ppeProvided: parseBoolean(
          valueFor("ppeProvided"),
          "ppeProvided",
          rowNumber
        ),
        trainingHours: parseNumber(
          valueFor("trainingHours"),
          "trainingHours",
          rowNumber
        ),
        shiftType: parseCategory(
          valueFor("shiftType"),
          "shiftType",
          ["day", "night"],
          rowNumber
        ),
        machineryUsed: parseBoolean(
          valueFor("machineryUsed"),
          "machineryUsed",
          rowNumber
        ),
        safetyScore: parseNumber(
          valueFor("safetyScore"),
          "safetyScore",
          rowNumber
        ),
      };
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.csv')) {
        toast.error("Please upload a CSV file");
        return;
      }
      setCsvFile(file);
      setBatchResults([]);
    }
  };

  const handleBatchPredict = async () => {
  if (!csvFile) return;

  setIsBatchLoading(true);
  setBatchResults([]);

  try {
    const text = await csvFile.text();
    const rows = parseCSV(text);

    if (rows.length === 0) {
      throw new Error("No valid data found in CSV");
    }

    const results: BatchResult[] = [];

    // Send every CSV row to the actual Flask ML model.
    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];
      const rowNumber = index + 2;
      const response = await fetch(getApiUrl("/api/predict"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(row),
      });

      let data: PredictionApiResponse | ApiErrorResponse;

      try {
        data = await response.json() as PredictionApiResponse | ApiErrorResponse;
      } catch {
        throw new Error(`CSV row ${rowNumber}: prediction server returned an invalid response`);
      }

      if (!response.ok) {
        const errorData = data as ApiErrorResponse;
        const details = errorData.details?.join(", ") || errorData.fields?.join(", ");
        const errorMessage = getErrorMessage(errorData.error);
        throw new Error(
          `CSV row ${rowNumber}: ${errorMessage}${details ? ` — ${details}` : ""}`
        );
      }

      const predictionData = data as PredictionApiResponse;

      if (
        predictionData.status !== "success" ||
        !["low", "medium", "high"].includes(predictionData.risk) ||
        typeof predictionData.probability !== "number"
      ) {
        throw new Error(`CSV row ${rowNumber}: prediction server returned an unexpected response`);
      }

      results.push({
        ...row,
        risk: predictionData.risk,
        probability: predictionData.probability,
      });
    }

    setBatchResults(results);

    toast.success(
      `${results.length} records predicted using the trained ML model`
    );

  } catch (error) {
    console.error("Batch prediction error:", error);

    toast.error(
      error instanceof Error
        ? error.message
        : "Unable to process batch predictions"
    );

  } finally {
    setIsBatchLoading(false);
  }
};

  const handleRemoveFile = () => {
    setCsvFile(null);
    setBatchResults([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadResults = () => {
    if (batchResults.length === 0) return;
    
    const headers = ['Age', 'Experience', 'Hours Worked', 'Site Type', 'Weather', 'Previous Incidents', 'PPE Provided', 'Training Hours', 'Shift Type', 'Machinery Used', 'Safety Score', 'Risk Level', 'Probability'];
    const csvContent = [
      headers.join(','),
      ...batchResults.map(r => 
        [r.age, r.experience, r.hoursWorked, r.siteType, r.weather, r.previousIncidents, r.ppeProvided, r.trainingHours, r.shiftType, r.machineryUsed, r.safetyScore, r.risk, r.probability].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prediction_results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="predict" className="py-20 px-4 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Accident Risk Prediction
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Enter worker details to receive an accident risk prediction from the trained Logistic Regression model.
          </p>
        </div>

        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="single" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Single Prediction
            </TabsTrigger>
            <TabsTrigger value="batch" className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              Batch Upload
            </TabsTrigger>
          </TabsList>

          <TabsContent value="single">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Form Card */}
              <Card className="shadow-card border-border/50 animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5 text-accent" />
                    Worker Information
                  </CardTitle>
                  <CardDescription>
                    Fill in the worker's details for risk assessment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Personal Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                    min={18}
                    max={70}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Experience (Years)</Label>
                  <Input
                    id="experience"
                    type="number"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                    min={0}
                    max={50}
                  />
                </div>
              </div>

              {/* Work Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Hours Worked Today
                  </Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={formData.hoursWorked}
                    onChange={(e) => setFormData({ ...formData, hoursWorked: parseFloat(e.target.value) || 0 })}
                    min={0}
                    max={16}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    Site Type
                  </Label>
                  <Select value={formData.siteType} onValueChange={(v) => setFormData({ ...formData, siteType: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select site" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="construction">Construction</SelectItem>
                      <SelectItem value="industrial">Industrial</SelectItem>
                      <SelectItem value="warehouse">Warehouse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Environment */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Cloud className="w-4 h-4" />
                    Weather
                  </Label>
                  <Select value={formData.weather} onValueChange={(v) => setFormData({ ...formData, weather: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select weather" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clear">Clear</SelectItem>
                      <SelectItem value="rain">Rain</SelectItem>
                      <SelectItem value="snow">Snow</SelectItem>
                      <SelectItem value="wind">Wind</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Shift Type
                  </Label>
                  <Select value={formData.shiftType} onValueChange={(v) => setFormData({ ...formData, shiftType: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select shift" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">Day Shift</SelectItem>
                      <SelectItem value="night">Night Shift</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Safety Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Previous Incidents</Label>
                  <Input
                    type="number"
                    value={formData.previousIncidents}
                    onChange={(e) => setFormData({ ...formData, previousIncidents: parseInt(e.target.value) || 0 })}
                    min={0}
                    max={10}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    Training Hours
                  </Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={formData.trainingHours}
                    onChange={(e) => setFormData({ ...formData, trainingHours: parseFloat(e.target.value) || 0 })}
                    min={0}
                    max={100}
                  />
                </div>
              </div>

              {/* Safety Score Slider */}
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label>Safety Score</Label>
                  <span className="text-sm font-medium text-accent">{formData.safetyScore}/100</span>
                </div>
                <Slider
                  value={[formData.safetyScore]}
                  onValueChange={([v]) => setFormData({ ...formData, safetyScore: v })}
                  max={100}
                  min={0}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Toggle Options */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center justify-between flex-1 p-3 rounded-lg bg-muted/50">
                  <Label htmlFor="ppe" className="flex items-center gap-2 cursor-pointer">
                    <HardHat className="w-4 h-4" />
                    PPE Provided
                  </Label>
                  <Switch
                    id="ppe"
                    checked={formData.ppeProvided}
                    onCheckedChange={(c) => setFormData({ ...formData, ppeProvided: c })}
                  />
                </div>
                <div className="flex items-center justify-between flex-1 p-3 rounded-lg bg-muted/50">
                  <Label htmlFor="machinery" className="flex items-center gap-2 cursor-pointer">
                    <Wrench className="w-4 h-4" />
                    Uses Machinery
                  </Label>
                  <Switch
                    id="machinery"
                    checked={formData.machineryUsed}
                    onCheckedChange={(c) => setFormData({ ...formData, machineryUsed: c })}
                  />
                </div>
              </div>

              <Button
                variant="hero"
                size="lg"
                className="w-full"
                onClick={handlePredict}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Predict Risk
                  </>
                )}
                  </Button>
                </CardContent>
              </Card>

              {/* Results Card */}
              <Card className={`shadow-card border-border/50 transition-all duration-500 ${result ? "animate-scale-in" : "opacity-50"}`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {result?.risk === "high" && <AlertTriangle className="w-5 h-5 text-destructive" />}
                    {result?.risk === "medium" && <AlertTriangle className="w-5 h-5 text-warning" />}
                    {result?.risk === "low" && <CheckCircle className="w-5 h-5 text-success" />}
                    {!result && <AlertTriangle className="w-5 h-5 text-muted-foreground" />}
                    Prediction Results
                  </CardTitle>
                  <CardDescription>
                    {result ? "Risk assessment based on provided data" : "Complete the form to see prediction results"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {result ? (
                    <div className="space-y-6">
                      {/* Risk Level Display */}
                      <div className={`p-6 rounded-xl text-center ${
                        result.risk === "high" ? "bg-gradient-danger" :
                        result.risk === "medium" ? "bg-gradient-accent" :
                        "bg-gradient-success"
                      }`}>
                        <p className="text-sm font-medium text-white/80 mb-1">Risk Level</p>
                        <p className="text-4xl font-bold text-white uppercase mb-2">{result.risk}</p>
                        <p className="text-2xl font-semibold text-white/90">{result.probability}% Probability</p>
                      </div>
                      <p className="text-sm font-medium text-foreground mt-3">
                        ML Classification:{" "}
                        {result.accident_prediction === 1
                          ? "Accident Class"
                          : "No Accident Class"}
                      </p>

                      <p className="text-xs text-muted-foreground mt-1">
                        Classification threshold: {(result.threshold * 100).toFixed(0)}%
                      </p>

                      {/* Risk Meter */}
                      <div className="space-y-2">
                        <div className="flex w-full items-center justify-between gap-8 px-1 text-sm sm:px-2">
                          <span className="shrink-0 text-success font-medium whitespace-nowrap">Safe</span>
                          <span className="shrink-0 text-destructive font-medium whitespace-nowrap">High Risk</span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                              result.risk === "high" ? "bg-gradient-danger" :
                              result.risk === "medium" ? "bg-gradient-accent" :
                              "bg-gradient-success"
                            }`}
                            style={{ width: `${result.probability}%` }}
                          />
                        </div>
                      </div>

                      {/* Recommendations */}
                      <div className="space-y-3">
                        <h4 className="font-semibold text-foreground flex items-center gap-2">
                          <Lightbulb
                            className="w-4 h-4 shrink-0 text-accent"
                            aria-hidden="true"
                            focusable="false"
                          />
                          Recommendations
                        </h4>
                        <ul className="space-y-2">
                          {result.recommendations.map((rec, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground p-2 rounded-lg bg-muted/30">
                              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent/20 text-accent text-xs flex items-center justify-center font-medium">
                                {i + 1}
                              </span>
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-80 text-muted-foreground">
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                        <AlertTriangle className="w-10 h-10" />
                      </div>
                      <p className="text-center">Enter worker details and click "Predict Risk" to see the assessment results.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="batch">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Upload Card */}
              <Card className="shadow-card border-border/50 animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-accent" />
                    CSV File Upload
                  </CardTitle>
                  <CardDescription>
                    Upload a CSV file with worker data for batch predictions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-accent/50 transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="csv-upload"
                    />
                    {csvFile ? (
                      <div className="space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-accent/20 flex items-center justify-center">
                          <FileSpreadsheet className="w-8 h-8 text-accent" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{csvFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(csvFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleRemoveFile}>
                          <X className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <label htmlFor="csv-upload" className="cursor-pointer space-y-4 block">
                        <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                          <Upload className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">Click to upload CSV</p>
                          <p className="text-sm text-muted-foreground">
                            or drag and drop your file here
                          </p>
                        </div>
                      </label>
                    )}
                  </div>

                  <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                    <h4 className="font-medium text-foreground text-sm">Expected CSV Format:</h4>
                    <p className="text-xs text-muted-foreground font-mono">
                      age, experience, hoursWorked, siteType, weather, previousIncidents, ppeProvided, trainingHours, shiftType, machineryUsed, safetyScore
                    </p>
                  </div>

                  <Button
                    variant="hero"
                    size="lg"
                    className="w-full"
                    onClick={handleBatchPredict}
                    disabled={!csvFile || isBatchLoading}
                  >
                    {isBatchLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        Analyze Batch
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Batch Results Card */}
              <Card className={`shadow-card border-border/50 transition-all duration-500 ${batchResults.length > 0 ? "animate-scale-in" : "opacity-50"}`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-accent" />
                    Batch Results
                  </CardTitle>
                  <CardDescription>
                    {batchResults.length > 0 
                      ? `${batchResults.length} workers analyzed` 
                      : "Upload a CSV file to see batch results"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {batchResults.length > 0 ? (
                    <div className="space-y-4">
                      {/* Summary Stats */}
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-lg bg-gradient-success text-center">
                          <p className="text-2xl font-bold text-white">
                            {batchResults.filter(r => r.risk === 'low').length}
                          </p>
                          <p className="text-xs text-white/80">Low Risk</p>
                        </div>
                        <div className="p-3 rounded-lg bg-gradient-accent text-center">
                          <p className="text-2xl font-bold text-white">
                            {batchResults.filter(r => r.risk === 'medium').length}
                          </p>
                          <p className="text-xs text-white/80">Medium Risk</p>
                        </div>
                        <div className="p-3 rounded-lg bg-gradient-danger text-center">
                          <p className="text-2xl font-bold text-white">
                            {batchResults.filter(r => r.risk === 'high').length}
                          </p>
                          <p className="text-xs text-white/80">High Risk</p>
                        </div>
                      </div>

                      {/* Results List */}
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {batchResults.map((r, i) => (
                          <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-full bg-accent/20 text-accent text-sm flex items-center justify-center font-medium">
                                {i + 1}
                              </span>
                              <div>
                                <p className="text-sm font-medium text-foreground">
                                  Age {r.age}, {r.experience} yrs exp
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {r.siteType} • {r.shiftType} shift
                                </p>
                              </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                              r.risk === 'high' ? 'bg-destructive/20 text-destructive' :
                              r.risk === 'medium' ? 'bg-warning/20 text-warning' :
                              'bg-success/20 text-success'
                            }`}>
                              {r.probability}%
                            </div>
                          </div>
                        ))}
                      </div>

                      <Button variant="outline" className="w-full" onClick={downloadResults}>
                        <Download className="w-4 h-4 mr-2" />
                        Download Results CSV
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-80 text-muted-foreground">
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                        <FileSpreadsheet className="w-10 h-10" />
                      </div>
                      <p className="text-center">Upload a CSV file with worker data to see batch prediction results.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default PredictionForm;
