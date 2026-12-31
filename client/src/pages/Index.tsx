import Hero from "@/components/layout/Hero";
import Footer from "@/components/layout/Footer";
import Features from "@/components/sections/Features";
import PredictionForm from "@/components/prediction/PredictionForm";
import Statistics from "@/components/analytics/Statistics";
import ModelPerformance from "@/components/analytics/ModelPerformance";
import Explainability from "@/components/analytics/Explainability";

const Index = () => {
  return (
    <main className="min-h-screen bg-background">
      <Hero />
      <Features />
      <PredictionForm />
      <Statistics />
      <ModelPerformance />
      <Explainability />
      <Footer />
    </main>
  );
};

export default Index;
