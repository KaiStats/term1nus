import React from "react";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ProblemSection from "@/components/landing/ProblemSection";
import ScopeSecuritySection from "@/components/landing/ScopeSecuritySection";
import HowItWorks from "@/components/landing/HowItWorks";
import AIExplainer from "@/components/landing/AIExplainer";
import SocialProof from "@/components/landing/SocialProof";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-14">
        <Hero />
        <ProblemSection />
        <ScopeSecuritySection />
        <HowItWorks />
        <AIExplainer />
        <SocialProof />
        <Pricing />
        <FAQ />
        <Footer />
      </div>
    </div>
  );
}