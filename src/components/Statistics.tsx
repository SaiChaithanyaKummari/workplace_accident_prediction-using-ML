import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area } from "recharts";
import { Building, Users, AlertTriangle, Shield, TrendingDown, Clock } from "lucide-react";

const siteTypeData = [
  { name: "Construction", accidents: 485, total: 4200, color: "hsl(25, 95%, 53%)" },
  { name: "Industrial", accidents: 312, total: 4000, color: "hsl(199, 89%, 48%)" },
  { name: "Warehouse", accidents: 203, total: 3800, color: "hsl(142, 71%, 45%)" },
];

const weatherData = [
  { name: "Clear", value: 650, color: "hsl(38, 92%, 50%)" },
  { name: "Rain", value: 220, color: "hsl(199, 89%, 48%)" },
  { name: "Snow", value: 80, color: "hsl(210, 40%, 70%)" },
  { name: "Wind", value: 50, color: "hsl(142, 71%, 45%)" },
];

const experienceData = [
  { experience: "0-2 yrs", accidents: 320 },
  { experience: "3-5 yrs", accidents: 180 },
  { experience: "6-10 yrs", accidents: 150 },
  { experience: "11-15 yrs", accidents: 120 },
  { experience: "16-20 yrs", accidents: 100 },
  { experience: "21+ yrs", accidents: 130 },
];

const monthlyTrend = [
  { month: "Jan", accidents: 95, prevented: 12 },
  { month: "Feb", accidents: 88, prevented: 18 },
  { month: "Mar", accidents: 82, prevented: 25 },
  { month: "Apr", accidents: 78, prevented: 32 },
  { month: "May", accidents: 72, prevented: 38 },
  { month: "Jun", accidents: 68, prevented: 45 },
];

const Statistics = () => {
  return (
    <section id="stats" className="py-20 px-4 bg-muted/20">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Safety Analytics Dashboard
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comprehensive insights from our analysis of 12,000+ workplace records
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-card border-border/50 animate-fade-in hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-accent">
                  <Users className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">12,000</p>
                  <p className="text-sm text-muted-foreground">Total Records</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-border/50 animate-fade-in hover:shadow-lg transition-shadow" style={{ animationDelay: "0.1s" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-danger">
                  <AlertTriangle className="w-6 h-6 text-destructive-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">1,000</p>
                  <p className="text-sm text-muted-foreground">Accidents Recorded</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-border/50 animate-fade-in hover:shadow-lg transition-shadow" style={{ animationDelay: "0.2s" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-success">
                  <Shield className="w-6 h-6 text-success-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">94%</p>
                  <p className="text-sm text-muted-foreground">Model Accuracy</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-border/50 animate-fade-in hover:shadow-lg transition-shadow" style={{ animationDelay: "0.3s" }}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary">
                  <TrendingDown className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">-28%</p>
                  <p className="text-sm text-muted-foreground">Reduction Target</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Site Type Chart */}
          <Card className="shadow-card border-border/50 animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5 text-accent" />
                Accidents by Site Type
              </CardTitle>
              <CardDescription>
                Incident distribution across different workplace environments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={siteTypeData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis type="category" dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} width={90} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="accidents" radius={[0, 4, 4, 0]}>
                      {siteTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Weather Distribution */}
          <Card className="shadow-card border-border/50 animate-fade-in" style={{ animationDelay: "0.5s" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-accent" />
                Weather Conditions
              </CardTitle>
              <CardDescription>
                Accident distribution by weather conditions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={weatherData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {weatherData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Experience Chart */}
          <Card className="shadow-card border-border/50 animate-fade-in" style={{ animationDelay: "0.6s" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-accent" />
                Accidents by Experience Level
              </CardTitle>
              <CardDescription>
                Correlation between experience and incident rates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={experienceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="experience" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="accidents"
                      stroke="hsl(var(--accent))"
                      fill="hsl(var(--accent) / 0.3)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trend */}
          <Card className="shadow-card border-border/50 animate-fade-in" style={{ animationDelay: "0.7s" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-accent" />
                Monthly Safety Trend
              </CardTitle>
              <CardDescription>
                Accidents vs prevented incidents over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="accidents"
                      stroke="hsl(var(--destructive))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--destructive))", strokeWidth: 0 }}
                      name="Accidents"
                    />
                    <Line
                      type="monotone"
                      dataKey="prevented"
                      stroke="hsl(var(--success))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--success))", strokeWidth: 0 }}
                      name="Prevented"
                    />
                  </LineChart>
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
