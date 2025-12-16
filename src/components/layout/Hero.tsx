import { Shield, AlertTriangle, TrendingUp, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Hero = () => {
  const scrollToPredict = () => {
    document.getElementById("predict")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-hero" />

      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-accent/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-info/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-3xl" />
      </div>

      {/* Noise texture overlay */}
      <div className="absolute inset-0 noise pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass glass-dark mb-8 animate-fade-in border border-primary-foreground/10">
            <Shield className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-primary-foreground/90">AI-Powered Safety Prediction</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-primary-foreground mb-6 leading-tight animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Predict Workplace{" "}
            <span className="relative">
              <span className="text-gradient">Accidents</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                <path d="M2 10C50 4 150 2 298 10" stroke="hsl(var(--accent))" strokeWidth="3" strokeLinecap="round" className="opacity-60" />
              </svg>
            </span>
            <br />Before They Happen
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-primary-foreground/70 max-w-2xl mx-auto mb-10 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Leverage advanced machine learning to identify high-risk workers and prevent workplace incidents.
            Protect your team with data-driven safety insights.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="xl" onClick={scrollToPredict} className="group">
              Start Prediction
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button variant="glass" size="lg" onClick={() => document.getElementById("stats")?.scrollIntoView({ behavior: "smooth" })}>
              View Statistics
            </Button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8 mt-16 animate-fade-in" style={{ animationDelay: "0.4s" }}>
<<<<<<< HEAD
            <div className="text-center p-4 rounded-xl glass glass-dark">
=======
            <div className="text-center p-4 rounded-xl bg-black/80 backdrop-blur-sm border border-white/10">
>>>>>>> fb9ee59e9a4c396757a3ed12a1242c1d10707178
              <div className="flex items-center justify-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <span className="text-2xl sm:text-3xl font-bold text-primary-foreground">5K+</span>
              </div>
              <p className="text-xs sm:text-sm text-primary-foreground/60">Records Analyzed</p>
            </div>
            <div className="text-center p-4 rounded-xl glass glass-dark">
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-success" />
                <span className="text-2xl sm:text-3xl font-bold text-primary-foreground">94%</span>
              </div>
              <p className="text-xs sm:text-sm text-primary-foreground/60">Prediction Accuracy</p>
            </div>
            <div className="text-center p-4 rounded-xl glass glass-dark">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-accent" />
                <span className="text-2xl sm:text-3xl font-bold text-primary-foreground">3</span>
              </div>
              <p className="text-xs sm:text-sm text-primary-foreground/60">Site Types Covered</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-primary-foreground/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 bg-primary-foreground/50 rounded-full animate-fade-in" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
