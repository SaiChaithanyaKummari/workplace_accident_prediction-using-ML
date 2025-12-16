import Hero from "@/components/layout/Hero";
import Footer from "@/components/layout/Footer";
import Features from "@/components/sections/Features";
import PredictionForm from "@/components/prediction/PredictionForm";
import Statistics from "@/components/analytics/Statistics";

const Index = () => {
  return (
    <main className="min-h-screen bg-background">
      <Hero />
      <Features />
      <PredictionForm />
      <Statistics />
      <Footer />
    </main>
  );
};

export default Index;
