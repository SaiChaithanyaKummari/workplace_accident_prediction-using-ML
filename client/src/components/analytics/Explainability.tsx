import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Info, RotateCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/lib/api";

interface GlobalFeature {
  feature: string;
  feature_id: string;
  mean_abs_shap: number;
  mean_shap: number;
  mean_positive_shap: number;
  mean_negative_shap: number;
}

interface GlobalResponse {
  status: "success";
  model: string;
  output_scale: "log_odds";
  base_value: number;
  sample_count: number;
  top_features: GlobalFeature[];
  all_features: GlobalFeature[];
}

interface Contribution {
  feature: string;
  feature_id: string;
  contribution: number;
  impact: "positive" | "negative" | "neutral";
}

interface PredictionResponse {
  status: "success";
  model: string;
  output_scale: "log_odds";
  base_value: number;
  base_probability: number;
  contribution_sum: number;
  explained_log_odds: number;
  model_log_odds: number;
  reconstructed_probability: number;
  predicted_probability: number;
  predicted_probability_percentage: number;
  consistency_error: number;
  feature_contributions: Contribution[];
  top_positive_contributors: Contribution[];
  top_negative_contributors: Contribution[];
}

interface ErrorResponse {
  status?: "error";
  error: string;
  fields?: string[];
  details?: string[];
}

interface PredictionInput {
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

const tooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "8px",
  color: "hsl(var(--foreground))",
};

const Explainability = () => {
  const [globalData, setGlobalData] = useState<GlobalResponse | null>(null);
  const [globalLoading, setGlobalLoading] = useState(true);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [predictionData, setPredictionData] = useState<PredictionResponse | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [lastInput, setLastInput] = useState<PredictionInput | null>(null);

  const fetchGlobal = useCallback(async () => {
    setGlobalLoading(true);
    setGlobalError(null);

    try {
      const response = await fetch(getApiUrl("/api/explainability/global"), {
        headers: { Accept: "application/json" },
      });
      const data = await response.json() as GlobalResponse | ErrorResponse;

      if (!response.ok) {
        throw new Error((data as ErrorResponse).error || "Unable to load global explainability");
      }

      const globalResponse = data as GlobalResponse;
      if (
        globalResponse.status !== "success" ||
        !Array.isArray(globalResponse.top_features) ||
        globalResponse.output_scale !== "log_odds"
      ) {
        throw new Error("Global explainability returned an unexpected response");
      }

      setGlobalData(globalResponse);
    } catch (error) {
      setGlobalError(error instanceof TypeError
        ? "Unable to connect to the Flask API. Start the backend and retry."
        : error instanceof Error ? error.message : "Unable to load global explainability");
    } finally {
      setGlobalLoading(false);
    }
  }, []);

  const fetchPredictionExplanation = useCallback(async (input: PredictionInput) => {
    setLastInput(input);
    setPredictionLoading(true);
    setPredictionError(null);

    try {
      const response = await fetch(getApiUrl("/api/explainability/prediction"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(input),
      });
      const data = await response.json() as PredictionResponse | ErrorResponse;

      if (!response.ok) {
        const errorData = data as ErrorResponse;
        const details = errorData.details?.join(", ") || errorData.fields?.join(", ");
        throw new Error(details ? `${errorData.error}: ${details}` : errorData.error || "Unable to explain prediction");
      }

      const explanation = data as PredictionResponse;
      if (
        explanation.status !== "success" ||
        explanation.output_scale !== "log_odds" ||
        !Array.isArray(explanation.feature_contributions)
      ) {
        throw new Error("Prediction explainability returned an unexpected response");
      }

      setPredictionData(explanation);
    } catch (error) {
      setPredictionError(error instanceof TypeError
        ? "Unable to connect to the Flask API. Start the backend and retry."
        : error instanceof Error ? error.message : "Unable to explain prediction");
    } finally {
      setPredictionLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGlobal();
  }, [fetchGlobal]);

  useEffect(() => {
    const handlePrediction = (event: Event) => {
      const customEvent = event as CustomEvent<PredictionInput>;
      if (customEvent.detail) {
        fetchPredictionExplanation(customEvent.detail);
      }
    };

    window.addEventListener("workplace-prediction", handlePrediction);
    return () => window.removeEventListener("workplace-prediction", handlePrediction);
  }, [fetchPredictionExplanation]);

  const globalChartData = globalData?.top_features.map((feature) => ({
    feature: feature.feature,
    importance: feature.mean_abs_shap,
  })) ?? [];

  const individualChartData = predictionData
    ? [
        ...predictionData.top_positive_contributors.slice(0, 5).map((item) => ({
          feature: item.feature,
          contribution: item.contribution,
          impact: "positive",
        })),
        ...predictionData.top_negative_contributors.slice(0, 5).map((item) => ({
          feature: item.feature,
          contribution: item.contribution,
          impact: "negative",
        })),
      ]
    : [];

  return (
    <section className="py-20 px-4 bg-muted/20">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Explainable AI Dashboard
          </h2>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            SHAP explanations for the existing production Logistic Regression model.
            Contributions are shown on the log-odds scale, not as probability percentages.
          </p>
        </div>

        {globalLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 mx-auto mb-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            <p className="text-muted-foreground">Loading global SHAP explanations...</p>
          </div>
        ) : globalError || !globalData ? (
          <Card className="max-w-xl mx-auto shadow-card border-border/50">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-10 h-10 mx-auto mb-4 text-destructive" />
              <p className="text-muted-foreground mb-6">{globalError || "No global explanation was returned."}</p>
              <Button variant="hero" onClick={fetchGlobal}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle>Global Top 10 Feature Importance</CardTitle>
                <CardDescription>
                  Mean absolute SHAP contribution across {globalData.sample_count} synthetic dataset records
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[430px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={globalChartData} layout="vertical" margin={{ top: 5, right: 20, left: 85, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis type="category" dataKey="feature" stroke="hsl(var(--muted-foreground))" fontSize={11} width={125} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(value) => Number(value).toFixed(4)} />
                      <Bar dataKey="importance" name="Mean absolute SHAP" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle>Global Impact Summary</CardTitle>
                <CardDescription>Average positive and negative log-odds contributions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {globalData.top_features.map((feature, index) => (
                    <div key={feature.feature_id} className="p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">
                          {index + 1}. {feature.feature}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Importance: {feature.mean_abs_shap.toFixed(4)}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Positive average: {feature.mean_positive_shap.toFixed(4)} ·
                        Negative average: {feature.mean_negative_shap.toFixed(4)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="shadow-card border-border/50 mb-6">
          <CardHeader>
            <CardTitle>Individual Prediction Explanation</CardTitle>
            <CardDescription>
              Submit a prediction in the form above. The explanation will correspond to that actual input.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {predictionLoading ? (
              <div className="text-center py-10">
                <div className="w-7 h-7 mx-auto mb-3 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                <p className="text-muted-foreground">Calculating SHAP explanation...</p>
              </div>
            ) : predictionError ? (
              <div className="text-center py-8">
                <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-destructive" />
                <p className="text-muted-foreground mb-4">{predictionError}</p>
                {lastInput && (
                  <Button variant="hero" onClick={() => fetchPredictionExplanation(lastInput)}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Retry
                  </Button>
                )}
              </div>
            ) : !predictionData ? (
              <p className="text-center text-muted-foreground py-8">
                Submit a prediction to see its individual SHAP explanation.
              </p>
            ) : (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Predicted probability</p>
                    <p className="text-xl font-bold text-foreground">{predictionData.predicted_probability_percentage.toFixed(2)}%</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Base log-odds</p>
                    <p className="text-xl font-bold text-foreground">{predictionData.base_value.toFixed(4)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Contribution sum</p>
                    <p className="text-xl font-bold text-foreground">{predictionData.contribution_sum.toFixed(4)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Consistency error</p>
                    <p className="text-xl font-bold text-foreground">{predictionData.consistency_error.toExponential(2)}</p>
                  </div>
                </div>

                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={individualChartData} layout="vertical" margin={{ top: 5, right: 20, left: 110, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <YAxis type="category" dataKey="feature" stroke="hsl(var(--muted-foreground))" fontSize={11} width={150} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(value) => Number(value).toFixed(4)} />
                      <Legend />
                      <Bar dataKey="contribution" name="Log-odds contribution" radius={[0, 4, 4, 0]}>
                        {individualChartData.map((item) => (
                          <Cell key={item.feature} fill={item.impact === "positive" ? "hsl(var(--destructive))" : "hsl(var(--success))"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Increased accident probability</h4>
                    {predictionData.top_positive_contributors.map((item) => (
                      <p key={item.feature_id} className="text-sm text-muted-foreground mb-2">
                        {item.feature}: +{item.contribution.toFixed(4)} log-odds
                      </p>
                    ))}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Decreased accident probability</h4>
                    {predictionData.top_negative_contributors.map((item) => (
                      <p key={item.feature_id} className="text-sm text-muted-foreground mb-2">
                        {item.feature}: {item.contribution.toFixed(4)} log-odds
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5 text-accent" />
              Understanding SHAP
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div className="space-y-3">
                <p><strong className="text-foreground">SHAP:</strong> SHAP explains how each feature moves the model output away from a baseline.</p>
                <p><strong className="text-foreground">Base value:</strong> The model&apos;s baseline log-odds before the submitted feature contributions are added.</p>
                <p><strong className="text-foreground">Log-odds scale:</strong> The current explanations use log-odds. A positive contribution increases accident log-odds; a negative contribution decreases it.</p>
              </div>
              <div className="space-y-3">
                <p><strong className="text-foreground">Positive contributors:</strong> Features that pushed the model toward a higher accident probability.</p>
                <p><strong className="text-foreground">Negative contributors:</strong> Features that pushed the model toward a lower accident probability.</p>
                <p><strong className="text-foreground">Importance is not causation:</strong> SHAP shows model dependence, not proof that a feature caused an accident. The dataset is synthetic.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default Explainability;
