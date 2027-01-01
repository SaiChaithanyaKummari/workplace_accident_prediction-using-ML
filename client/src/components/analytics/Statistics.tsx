import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Building, RotateCcw, Shield, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/lib/api";

interface AnalyticsResponse {
  status: "success";
  dataset: string;
  summary: {
    total_records: number;
    total_accidents: number;
    total_non_accidents: number;
    accident_percentage: number;
    non_accident_percentage: number;
  };
  accident_counts_by: {
    site_type: Record<string, number>;
    weather: Record<string, number>;
    shift_type: Record<string, number>;
  };
  average_safety_score: {
    accident_records: number | null;
    non_accident_records: number | null;
  };
}

interface AnalyticsErrorResponse {
  status?: "error";
  error: string;
}

const chartColors = {
  accident: "hsl(var(--destructive))",
  nonAccident: "hsl(var(--success))",
  construction: "hsl(25, 95%, 53%)",
  industrial: "hsl(199, 89%, 48%)",
  warehouse: "hsl(142, 71%, 45%)",
  clear: "hsl(38, 92%, 50%)",
  rain: "hsl(199, 89%, 48%)",
  snow: "hsl(210, 40%, 70%)",
  wind: "hsl(142, 71%, 45%)",
  day: "hsl(var(--accent))",
  night: "hsl(var(--primary))",
};

const tooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "8px",
  color: "hsl(var(--foreground))",
};

const formatLabel = (value: string) =>
  value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const toChartData = (counts: Record<string, number>) =>
  Object.entries(counts).map(([name, accidents]) => ({
    name: formatLabel(name),
    accidents,
    key: name,
  }));

const Statistics = () => {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(getApiUrl("/api/analytics"), {
        headers: { Accept: "application/json" },
      });

      let data: AnalyticsResponse | AnalyticsErrorResponse;

      try {
        data = await response.json() as AnalyticsResponse | AnalyticsErrorResponse;
      } catch {
        throw new Error("Analytics server returned an invalid response");
      }

      if (!response.ok) {
        const message = "error" in data ? data.error : "Unable to load analytics data";
        throw new Error(message);
      }

      const analyticsData = data as AnalyticsResponse;

      if (
        analyticsData.status !== "success" ||
        !analyticsData.summary ||
        !analyticsData.accident_counts_by ||
        !analyticsData.average_safety_score
      ) {
        throw new Error("Analytics server returned an unexpected response");
      }

      setAnalytics(analyticsData);
    } catch (fetchError) {
      if (fetchError instanceof TypeError) {
        setError("Unable to connect to the Flask API. Start the backend and retry.");
      } else {
        setError(fetchError instanceof Error ? fetchError.message : "Unable to load analytics data");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <section id="stats" className="py-20 px-4 bg-muted/20">
        <div className="container mx-auto max-w-7xl text-center">
          <div className="w-8 h-8 mx-auto mb-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading dataset analytics...</p>
        </div>
      </section>
    );
  }

  if (error || !analytics) {
    return (
      <section id="stats" className="py-20 px-4 bg-muted/20">
        <div className="container mx-auto max-w-7xl text-center">
          <Card className="max-w-xl mx-auto shadow-card border-border/50">
            <CardContent className="p-8">
              <AlertTriangle className="w-10 h-10 mx-auto mb-4 text-destructive" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Analytics unavailable</h2>
              <p className="text-muted-foreground mb-6">{error || "No analytics data was returned."}</p>
              <Button variant="hero" onClick={fetchAnalytics}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  const summary = analytics.summary;
  const siteData = toChartData(analytics.accident_counts_by.site_type);
  const weatherData = toChartData(analytics.accident_counts_by.weather);
  const shiftData = toChartData(analytics.accident_counts_by.shift_type);
  const distributionData = [
    { name: "Accidents", value: summary.total_accidents, color: chartColors.accident },
    { name: "Non-accidents", value: summary.total_non_accidents, color: chartColors.nonAccident },
  ];
  const safetyComparisonData = [
    {
      name: "Accident records",
      average: analytics.average_safety_score.accident_records,
    },
    {
      name: "Non-accident records",
      average: analytics.average_safety_score.non_accident_records,
    },
  ];

  return (
    <section id="stats" className="py-20 px-4 bg-muted/20">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Dataset Analytics Dashboard
          </h2>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            Interactive analytics from the existing synthetic accidents.csv dataset.
            These values describe the synthetic dataset and should not be interpreted as real-world accident findings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-card border-border/50 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-accent">
                <Users className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{summary.total_records.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total records</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-danger">
                <AlertTriangle className="w-6 h-6 text-destructive-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{summary.total_accidents.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total accidents</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-gradient-success">
                <Shield className="w-6 h-6 text-success-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{summary.total_non_accidents.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Non-accident records</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50 hover:shadow-lg transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary">
                <Building className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{summary.accident_percentage.toFixed(2)}%</p>
                <p className="text-sm text-muted-foreground">Accident percentage</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>Accident vs Non-accident Distribution</CardTitle>
              <CardDescription>Record distribution from the synthetic dataset</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius="42%"
                      outerRadius="72%"
                      paddingAngle={3}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(value) => Number(value).toLocaleString()} />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>Average Safety Score Comparison</CardTitle>
              <CardDescription>Average score for accident and non-accident records</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={safetyComparisonData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(value) => [Number(value).toFixed(2), "Average score"]} />
                    <Legend />
                    <Bar dataKey="average" name="Average safety score" radius={[4, 4, 0, 0]}>
                      {safetyComparisonData.map((entry, index) => (
                        <Cell key={entry.name} fill={index === 0 ? chartColors.accident : chartColors.nonAccident} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>Accidents by Site Type</CardTitle>
              <CardDescription>Accident counts across site categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={siteData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="accidents" name="Accidents" radius={[4, 4, 0, 0]}>
                      {siteData.map((entry) => (
                        <Cell key={entry.key} fill={chartColors[entry.key as keyof typeof chartColors] || chartColors.accident} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>Accidents by Weather</CardTitle>
              <CardDescription>Accident counts across weather categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weatherData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="accidents" name="Accidents" radius={[4, 4, 0, 0]}>
                      {weatherData.map((entry) => (
                        <Cell key={entry.key} fill={chartColors[entry.key as keyof typeof chartColors] || chartColors.accident} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle>Accidents by Shift Type</CardTitle>
              <CardDescription>Accident counts across day and night shifts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shiftData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="accidents" name="Accidents" radius={[4, 4, 0, 0]}>
                      {shiftData.map((entry) => (
                        <Cell key={entry.key} fill={chartColors[entry.key as keyof typeof chartColors] || chartColors.accident} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Statistics;
