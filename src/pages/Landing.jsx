import { useState } from "react";
import { redirectToLogin } from "@/lib/auth";
import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorks from "@/components/landing/HowItWorks";
import SocialProof from "@/components/landing/SocialProof";
import FeaturesGrid from "@/components/landing/FeaturesGrid";
import SampleCareers from "@/components/landing/SampleCareers";
import PricingSection from "@/components/landing/PricingSection";
import GuaranteeBadge from "@/components/landing/GuaranteeBadge";
import FinalCTA from "@/components/landing/FinalCTA";
import LandingFooter from "@/components/landing/LandingFooter";
import MobileStickyBar from "@/components/landing/MobileStickyBar";
import InstructionsPopup from "@/components/InstructionsPopup";

export default function Landing() {
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizStep, setQuizStep] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  // ── Detect if running inside Capacitor native app ──
  const isApp = typeof window !== "undefined" && window.Capacitor?.isNativePlatform?.() === true;

  // NOTE: Auto-popup on first launch removed intentionally.
  // InstructionsPopup opens only when user taps the Info button.

  const handleAnswer = (answer) => {
    const newAnswers = { ...quizAnswers, [quizStep - 1]: answer };
    setQuizAnswers(newAnswers);
    if (quizStep < 4) {
      setQuizStep(quizStep + 1);
    } else {
      setQuizStep(5);
    }
  };

  const handleLogin = () => {
    redirectToLogin("/dashboard");
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
    setQuizStep(1);
  };

  const scrollToPricing = () => {
    document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
  };

  const openInstructions = () => setShowInstructions(true);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden w-full">
      <LandingNav 
        onLogin={handleLogin} 
        onScrollToPricing={scrollToPricing} 
        onInfo={openInstructions}
        isApp={isApp} 
      />

      <HeroSection
        quizStep={quizStep}
        quizStarted={quizStarted}
        onAnswer={handleAnswer}
        onStartQuiz={handleStartQuiz}
        onLogin={handleLogin}
        isApp={isApp}
      />

      <HowItWorks onLogin={handleLogin} isApp={isApp} />
      <SocialProof />
      <FeaturesGrid />
      <SampleCareers onLogin={handleLogin} isApp={isApp} />
      <GuaranteeBadge />
      <PricingSection onLogin={handleLogin} isApp={isApp} />
      <FinalCTA onLogin={handleLogin} isApp={isApp} />

      <LandingFooter />
      <MobileStickyBar 
        onLogin={handleLogin} 
        onInfo={openInstructions}
        isApp={isApp} 
      />

      {/* Instructions popup — opens only when user taps Info */}
      {showInstructions && <InstructionsPopup onClose={() => setShowInstructions(false)} />}
    </div>
  );
}