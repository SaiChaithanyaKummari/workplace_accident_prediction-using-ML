import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { AlertTriangle, CheckCircle, User, Clock, Building, Cloud, HardHat, Wrench, GraduationCap, Zap } from "lucide-react";

interface PredictionResult {
  risk: "low" | "medium" | "high";
  probability: number;
  recommendations: string[];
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

  const handlePredict = () => {
    setIsLoading(true);
    
    // Simulate prediction logic based on form data
    setTimeout(() => {
      let riskScore = 0;
      
      // Risk factors
      if (formData.age < 25 || formData.age > 55) riskScore += 15;
      if (formData.experience < 3) riskScore += 20;
      if (formData.hoursWorked > 10) riskScore += 15;
      if (formData.previousIncidents > 0) riskScore += formData.previousIncidents * 25;
      if (!formData.ppeProvided) riskScore += 30;
      if (formData.trainingHours < 5) riskScore += 20;
      if (formData.weather === "rain" || formData.weather === "snow") riskScore += 10;
      if (formData.shiftType === "night") riskScore += 10;
      if (formData.machineryUsed) riskScore += 10;
      if (formData.safetyScore < 60) riskScore += 25;
      if (formData.siteType === "construction") riskScore += 10;
      
      // Protective factors
      if (formData.safetyScore > 80) riskScore -= 15;
      if (formData.trainingHours > 15) riskScore -= 10;
      if (formData.experience > 10) riskScore -= 10;
      
      const probability = Math.min(Math.max(riskScore, 5), 95);
      
      let risk: "low" | "medium" | "high";
      let recommendations: string[] = [];
      
      if (probability < 30) {
        risk = "low";
        recommendations = [
          "Continue current safety practices",
          "Schedule regular safety refresher training",
          "Maintain equipment regularly",
        ];
      } else if (probability < 60) {
        risk = "medium";
        recommendations = [
          "Increase supervision during high-risk tasks",
          "Provide additional safety training",
          "Review and enhance PPE requirements",
          "Consider reducing overtime hours",
        ];
      } else {
        risk = "high";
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
      </div>
    </section>
  );
};

export default PredictionForm;
