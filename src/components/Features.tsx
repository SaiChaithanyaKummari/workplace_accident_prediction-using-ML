import { Brain, BarChart3, Shield, Clock, Users, Zap } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Predictions",
    description: "Gradient Boosting ML model trained on 12,000+ real workplace records for accurate risk assessment.",
    color: "bg-gradient-accent",
  },
  {
    icon: BarChart3,
    title: "Data-Driven Insights",
    description: "Comprehensive analytics dashboard with visualizations to understand safety patterns.",
    color: "bg-info",
  },
  {
    icon: Shield,
    title: "Proactive Safety",
    description: "Identify high-risk workers before incidents occur and implement targeted interventions.",
    color: "bg-gradient-success",
  },
  {
    icon: Clock,
    title: "Real-Time Analysis",
    description: "Instant risk predictions to support quick decision-making on the worksite.",
    color: "bg-primary",
  },
  {
    icon: Users,
    title: "Multi-Site Support",
    description: "Tailored models for construction, industrial, and warehouse environments.",
    color: "bg-warning",
  },
  {
    icon: Zap,
    title: "Actionable Recommendations",
    description: "Receive specific safety interventions based on each worker's unique risk profile.",
    color: "bg-gradient-danger",
  },
];

const Features = () => {
  return (
    <section className="py-20 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Why Choose SafePredict?
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our platform combines cutting-edge machine learning with practical safety insights to protect your workforce.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl bg-card border border-border/50 shadow-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
