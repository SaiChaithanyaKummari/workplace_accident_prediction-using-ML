import { useCallback, useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, RotateCcw, Shield, Target, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/lib/api";

interface ModelPerformanceResponse {
  status: "success";
  model_name: string;
  threshold: number;
  metrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    roc_auc: number;
  };
  confusion_matrix: {
    tn: number;
    fp: number;
    fn: number;
    tp: number;
  };
  roc_curve: {
    fpr: number[];
    tpr: number[];
  };
  test_sample_count: number;
  evaluation_dataset: {
    dataset: string;
    split: string;
    test_size: number;
    random_state: number;
    stratified: boolean;
    synthetic_dataset: boolean;
  };
}

interface ModelPerformanceErrorResponse {
  status?: "error";
  error: string;
  fields?: string[];
}

const tooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "8px",
  color: "hsl(var(--foreground))",
};

const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

const ModelPerformance = () => {
  const [performance, setPerformance] = useState<ModelPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPerformance = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(getApiUrl("/api/model-performance"), {
        headers: { Accept: "application/json" },
      });

      let data: ModelPerformanceResponse | ModelPerformanceErrorResponse;

      try {
        data = await response.json() as ModelPerformanceResponse | ModelPerformanceErrorResponse;
      } catch {
        throw new Error("Model performance server returned an invalid response");
      }

      if (!response.ok) {
        const errorData = data as ModelPerformanceErrorResponse;
        const details = errorData.fields?.length
          ? `: ${errorData.fields.join(", ")}`
          : "";
        throw new Error(`${errorData.error || "Unable to load model performance"}${details}`);
      }

      const performanceData = data as ModelPerformanceResponse;

      if (
        performanceData.status !== "success" ||
        typeof performanceData.model_name !== "string" ||
        typeof performanceData.threshold !== "number" ||
        !performanceData.metrics ||
        !performanceData.confusion_matrix ||
        !performanceData.roc_curve ||
        !Array.isArray(performanceData.roc_curve.fpr) ||
        !Array.isArray(performanceData.roc_curve.tpr) ||
        performanceData.roc_curve.fpr.length !== performanceData.roc_curve.tpr.length ||
        typeof performanceData.test_sample_count !== "number" ||
        !performanceData.evaluation_dataset
      ) {
        throw new Error("Model performance server returned an unexpected response");
      }

      setPerformance(performanceData);
    } catch (fetchError) {
      if (fetchError instanceof TypeError) {
        setError("Unable to connect to the Flask API. Start the backend and retry.");
      } else {
        setError(fetchError instanceof Error ? fetchError.message : "Unable to load model performance");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPerformance();
  }, [fetchPerformance]);

  if (loading) {
    return (
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-7xl text-center">
          <div className="w-8 h-8 mx-auto mb-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading model performance...</p>
        </div>
      </section>
    );
  }

  if (error || !performance) {
    return (
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-7xl text-center">
          <Card className="max-w-xl mx-auto shadow-card border-border/50">
            <CardContent className="p-8">
              <AlertTriangle className="w-10 h-10 mx-auto mb-4 text-destructive" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Model performance unavailable</h2>
              <p className="text-muted-foreground mb-6">{error || "No model performance data was returned."}</p>
              <Button variant="hero" onClick={fetchPerformance}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  const metrics = performance.metrics;
  const matrix = performance.confusion_matrix;
  const rocData = performance.roc_curve.fpr.map((fpr, index) => ({
    fpr,
    tpr: performance.roc_curve.tpr[index],
    random: fpr,
  }));
  const summaryCards = [
    { label: "Accuracy", value: percent(metrics.accuracy), icon: Target },
    { label: "Precision", value: percent(metrics.precision), icon: Shield },
    { label: "Recall", value: percent(metrics.recall), icon: TrendingUp },
    { label: "F1-score", value: percent(metrics.f1_score), icon: Target },
    { label: "ROC AUC", value: metrics.roc_auc.toFixed(4), icon: TrendingUp },
  ];

  return (
    <section className="py-20 px-4 bg-background">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Model Performance Dashboard
          </h2>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            Held-out test performance for the saved {performance.model_name} model at a
            {(performance.threshold * 100).toFixed(0)}% classification threshold.
            These metrics describe evaluation on the existing synthetic dataset only.
          </p>
          <p className="text-xs text-muted-foreground mt-3">
            Test samples: {performance.test_sample_count.toLocaleString()} ·
            Dataset: {performance.evaluation_dataset.dataset} ·
            Split: {performance.evaluation_dataset.split}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {summaryCards.map((card, index) => (
            <Card key={card.label} className="shadow-card border-border/50 hover:shadow-lg transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-2xl font-bold text-foreground">{card.value}</p>
                    <p className="text-sm text-muted-foreground">{card.label}</p>
                  </div>
                  <div className={`p-2.5 rounded-xl ${index === 4 ? "bg-gradient-accent" : "bg-muted"}`}>
                    <card.icon className={`w-5 h-5 ${index === 4 ? "text-accent-foreground" : "text-accent"}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>Confusion Matrix</CardTitle>
              <CardDescription>
                Actual records compared with the model&apos;s threshold-based predictions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="min-w-[520px]">
                  <div className="grid grid-cols-[120px_repeat(2,minmax(160px,1fr))] gap-2 items-center">
                    <div />
                    <div className="text-center text-sm font-semibold text-foreground">Predicted No Accident</div>
                    <div className="text-center text-sm font-semibold text-foreground">Predicted Accident</div>

                    <div className="text-sm font-semibold text-foreground">Actual No Accident</div>
                    <div className="p-5 rounded-xl bg-success/15 border border-success/30 text-center">
                      <p className="text-xs font-medium text-success">TN · Correct</p>
                      <p className="text-3xl font-bold text-foreground">{matrix.tn}</p>
                    </div>
                    <div className="p-5 rounded-xl bg-destructive/10 border border-destructive/30 text-center">
                      <p className="text-xs font-medium text-destructive">FP · False alarm</p>
                      <p className="text-3xl font-bold text-foreground">{matrix.fp}</p>
                    </div>

                    <div className="text-sm font-semibold text-foreground">Actual Accident</div>
                    <div className="p-5 rounded-xl bg-warning/10 border border-warning/30 text-center">
                      <p className="text-xs font-medium text-warning">FN · Missed accident</p>
                      <p className="text-3xl font-bold text-foreground">{matrix.fn}</p>
                    </div>
                    <div className="p-5 rounded-xl bg-success/15 border border-success/30 text-center">
                      <p className="text-xs font-medium text-success">TP · Correct</p>
                      <p className="text-3xl font-bold text-foreground">{matrix.tp}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>ROC Curve</CardTitle>
              <CardDescription>
                ROC AUC: {metrics.roc_auc.toFixed(4)} · Random classifier reference line
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rocData} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      type="number"
                      dataKey="fpr"
                      domain={[0, 1]}
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      label={{ value: "False Positive Rate", position: "insideBottom", offset: -5 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="tpr"
                      domain={[0, 1]}
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      label={{ value: "True Positive Rate", angle: -90, position: "insideLeft" }}
                    />
                    <Tooltip contentStyle={tooltipStyle} formatter={(value) => Number(value).toFixed(4)} />
                    <Legend verticalAlign="top" />
                    <Line
                      type="linear"
                      dataKey="tpr"
                      name="Model ROC curve"
                      stroke="hsl(var(--accent))"
                      strokeWidth={3}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="linear"
                      dataKey="random"
                      name="Random classifier"
                      stroke="hsl(var(--muted-foreground))"
                      strokeDasharray="6 6"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle>Model Evaluation Insights</CardTitle>
            <CardDescription>
              How to interpret the metrics for this synthetic dataset evaluation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4 text-sm text-muted-foreground">
                <p><strong className="text-foreground">Accuracy:</strong> Overall proportion of test records classified correctly.</p>
                <p><strong className="text-foreground">Precision:</strong> Of records predicted as accidents, the proportion that were actual accidents.</p>
                <p><strong className="text-foreground">Recall:</strong> Of actual accident records, the proportion the model identified.</p>
                <p><strong className="text-foreground">F1-score:</strong> Balanced summary of precision and recall.</p>
                <p><strong className="text-foreground">ROC AUC:</strong> Overall ability to rank accident records above non-accident records across thresholds.</p>
              </div>
              <div className="p-5 rounded-xl bg-muted/40 border border-border/50 text-sm text-muted-foreground">
                <h4 className="font-semibold text-foreground mb-3">Current safety-screening trade-off</h4>
                <p className="mb-3">
                  High recall means the model identifies many accident cases, which is valuable for safety screening because missed accidents may be costly.
                </p>
                <p className="mb-3">
                  Lower precision means it also produces many false alarms. Supervisors may need to review additional workers or tasks that are not actual accidents.
                </p>
                <p>
                  In workplace safety screening, a high-recall approach can prioritize catching more potential incidents, but the false-alarm burden should be managed with review workflows and additional checks.
                  These findings apply only to the synthetic dataset evaluation and do not validate real-world workplace prediction.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default ModelPerformance;
