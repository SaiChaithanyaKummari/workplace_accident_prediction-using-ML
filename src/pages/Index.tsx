import Hero from "@/components/Hero";
import Features from "@/components/Features";
import PredictionForm from "@/components/PredictionForm";
import Statistics from "@/components/Statistics";
import Footer from "@/components/Footer";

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
