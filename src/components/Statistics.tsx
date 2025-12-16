import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area } from "recharts";
import { Building, Users, AlertTriangle, Shield, TrendingDown, Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface AccidentRecord {
  age: number;
  experience_years: number;
  hours_worked: number;
  site_type: string;
  weather: string;
  previous_incidents: number;
  PPE_provided: string;
  training_hours: number;
  shift_type: string;
  machinery_used: string;
  safety_score: number;
  accident: number;
}

const Statistics = () => {
  const [data, setData] = useState<AccidentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/accidents.csv')
      .then(res => res.text())
      .then(csv => {
        const lines = csv.trim().split('\n');
        const headers = lines[0].split(',');
        const records = lines.slice(1).map(line => {
          const values = line.split(',');
          return {
            age: parseInt(values[0]),
            experience_years: parseInt(values[1]),
            hours_worked: parseFloat(values[2]),
            site_type: values[3],
            weather: values[4],
            previous_incidents: parseInt(values[5]),
            PPE_provided: values[6],
            training_hours: parseFloat(values[7]),
            shift_type: values[8],
            machinery_used: values[9],
            safety_score: parseInt(values[10]),
            accident: parseInt(values[11]),
          };
        });
        setData(records);
        setLoading(false);
      });
  }, []);

  // Aggregate data for charts
  const totalRecords = data.length;
  const totalAccidents = data.filter(d => d.accident === 1).length;
  const accidentRate = totalRecords > 0 ? ((totalAccidents / totalRecords) * 100).toFixed(1) : 0;

  // Site type data
  const siteTypeData = ['construction', 'industrial', 'warehouse'].map(site => {
    const siteRecords = data.filter(d => d.site_type === site);
    const accidents = siteRecords.filter(d => d.accident === 1).length;
    const colors: Record<string, string> = {
      construction: "hsl(25, 95%, 53%)",
      industrial: "hsl(199, 89%, 48%)",
      warehouse: "hsl(142, 71%, 45%)",
    };
    return {
      name: site.charAt(0).toUpperCase() + site.slice(1),
      accidents,
      total: siteRecords.length,
      color: colors[site],
    };
  });

  // Weather data
  const weatherCounts: Record<string, number> = {};
  data.filter(d => d.accident === 1).forEach(d => {
    weatherCounts[d.weather] = (weatherCounts[d.weather] || 0) + 1;
  });
  const weatherColors: Record<string, string> = {
    clear: "hsl(38, 92%, 50%)",
    rain: "hsl(199, 89%, 48%)",
    snow: "hsl(210, 40%, 70%)",
    wind: "hsl(142, 71%, 45%)",
  };
  const weatherData = Object.entries(weatherCounts).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: weatherColors[name] || "hsl(0, 0%, 60%)",
  }));

  // Experience data
  const experienceRanges = [
    { label: "0-2 yrs", min: 0, max: 2 },
    { label: "3-5 yrs", min: 3, max: 5 },
    { label: "6-10 yrs", min: 6, max: 10 },
    { label: "11-15 yrs", min: 11, max: 15 },
    { label: "16-20 yrs", min: 16, max: 20 },
    { label: "21+ yrs", min: 21, max: 100 },
  ];
  const experienceData = experienceRanges.map(range => ({
    experience: range.label,
    accidents: data.filter(d => 
      d.accident === 1 && d.experience_years >= range.min && d.experience_years <= range.max
    ).length,
  }));

  // Shift type data for trend (simulating monthly with shift data)
  const shiftData = [
    { shift: "Day Shift", accidents: data.filter(d => d.shift_type === 'day' && d.accident === 1).length },
    { shift: "Night Shift", accidents: data.filter(d => d.shift_type === 'night' && d.accident === 1).length },
  ];

  // Safety score distribution
  const safetyScoreRanges = [
    { label: "0-30", min: 0, max: 30 },
    { label: "31-50", min: 31, max: 50 },
    { label: "51-70", min: 51, max: 70 },
    { label: "71-85", min: 71, max: 85 },
    { label: "86-100", min: 86, max: 100 },
  ];
  const safetyScoreData = safetyScoreRanges.map(range => ({
    score: range.label,
    accidents: data.filter(d => 
      d.accident === 1 && d.safety_score >= range.min && d.safety_score <= range.max
    ).length,
    safe: data.filter(d => 
      d.accident === 0 && d.safety_score >= range.min && d.safety_score <= range.max
    ).length,
  }));

  if (loading) {
    return (
      <section id="stats" className="py-20 px-4 bg-muted/20">
        <div className="container mx-auto max-w-7xl text-center">
          <p className="text-muted-foreground">Loading analytics data...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="stats" className="py-20 px-4 bg-muted/20">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Safety Analytics Dashboard
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comprehensive insights from analysis of {totalRecords.toLocaleString()} workplace records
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
                  <p className="text-2xl font-bold text-foreground">{totalRecords.toLocaleString()}</p>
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
                  <p className="text-2xl font-bold text-foreground">{totalAccidents.toLocaleString()}</p>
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
                  <p className="text-2xl font-bold text-foreground">{accidentRate}%</p>
                  <p className="text-sm text-muted-foreground">Accident Rate</p>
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
                  <p className="text-2xl font-bold text-foreground">{(100 - parseFloat(accidentRate as string)).toFixed(1)}%</p>
                  <p className="text-sm text-muted-foreground">Safe Records</p>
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

          {/* Safety Score Distribution */}
          <Card className="shadow-card border-border/50 animate-fade-in" style={{ animationDelay: "0.7s" }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-accent" />
                Safety Score Distribution
              </CardTitle>
              <CardDescription>
                Accidents vs safe records by safety score ranges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={safetyScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="score" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="safe" name="Safe" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="accidents" name="Accidents" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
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
