import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle, User, Clock, Building, Cloud, HardHat, Wrench, GraduationCap, Zap, Upload, FileSpreadsheet, X, Download } from "lucide-react";
import { toast } from "sonner";

interface PredictionResult {
  risk: "low" | "medium" | "high";
  probability: number;
  recommendations: string[];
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

  const calculateRisk = (data: CSVRow): { risk: "low" | "medium" | "high"; probability: number } => {
    let riskScore = 0;
    
    if (data.age < 25 || data.age > 55) riskScore += 15;
    if (data.experience < 3) riskScore += 20;
    if (data.hoursWorked > 10) riskScore += 15;
    if (data.previousIncidents > 0) riskScore += data.previousIncidents * 25;
    if (!data.ppeProvided) riskScore += 30;
    if (data.trainingHours < 5) riskScore += 20;
    if (data.weather === "rain" || data.weather === "snow") riskScore += 10;
    if (data.shiftType === "night") riskScore += 10;
    if (data.machineryUsed) riskScore += 10;
    if (data.safetyScore < 60) riskScore += 25;
    if (data.siteType === "construction") riskScore += 10;
    
    if (data.safetyScore > 80) riskScore -= 15;
    if (data.trainingHours > 15) riskScore -= 10;
    if (data.experience > 10) riskScore -= 10;
    
    const probability = Math.min(Math.max(riskScore, 5), 95);
    const risk = probability < 30 ? "low" : probability < 60 ? "medium" : "high";
    
    return { risk, probability };
  };

  const handlePredict = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      const { risk, probability } = calculateRisk(formData as CSVRow);
      
      let recommendations: string[] = [];
      
      if (probability < 30) {
        recommendations = [
          "Continue current safety practices",
          "Schedule regular safety refresher training",
          "Maintain equipment regularly",
        ];
      } else if (probability < 60) {
        recommendations = [
          "Increase supervision during high-risk tasks",
          "Provide additional safety training",
          "Review and enhance PPE requirements",
          "Consider reducing overtime hours",
        ];
      } else {
        recommendations = [
          "Immediate safety intervention required",
          "Mandatory additional training before resuming work",
          "Assign experienced mentor/supervisor",
          "Review all safety protocols for this worker",
          "Consider temporary task reassignment",
        ];
      }
      
      setResult({ risk, probability, recommendations });
      setIsLoading(false);
    }, 1500);
  };

  const parseCSV = (text: string): CSVRow[] => {
    const lines = text.trim().split('\n');
    const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const row: Record<string, any> = {};
      
      headers.forEach((header, index) => {
        const value = values[index] || '';
        if (['age', 'experience', 'hoursworked', 'previousincidents', 'traininghours', 'safetyscore'].includes(header.replace(/[_\s]/g, ''))) {
          row[header.replace(/[_\s]/g, '')] = parseFloat(value) || 0;
        } else if (['ppeprovided', 'machineryused'].includes(header.replace(/[_\s]/g, ''))) {
          row[header.replace(/[_\s]/g, '')] = value.toLowerCase() === 'true' || value === '1' || value.toLowerCase() === 'yes';
        } else {
          row[header.replace(/[_\s]/g, '')] = value;
        }
      });
      
      return {
        age: row.age || 30,
        experience: row.experience || 5,
        hoursWorked: row.hoursworked || 8,
        siteType: row.sitetype || 'industrial',
        weather: row.weather || 'clear',
        previousIncidents: row.previousincidents || 0,
        ppeProvided: row.ppeprovided ?? true,
        trainingHours: row.traininghours || 10,
        shiftType: row.shifttype || 'day',
        machineryUsed: row.machineryused ?? false,
        safetyScore: row.safetyscore || 75,
      } as CSVRow;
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
    
    try {
      const text = await csvFile.text();
      const rows = parseCSV(text);
      
      if (rows.length === 0) {
        toast.error("No valid data found in CSV");
        setIsBatchLoading(false);
        return;
      }
      
      const results: BatchResult[] = rows.map(row => {
        const { risk, probability } = calculateRisk(row);
        return { ...row, risk, probability };
      });
      
      setBatchResults(results);
      toast.success(`Processed ${results.length} records successfully`);
    } catch (error) {
      toast.error("Error processing CSV file");
    }
    
    setIsBatchLoading(false);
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
            Enter worker details to assess workplace accident risk using our advanced machine learning model.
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

                      {/* Risk Meter */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-success font-medium">Safe</span>
                          <span className="text-destructive font-medium">High Risk</span>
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
                          <CheckCircle className="w-4 h-4 text-accent" />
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
