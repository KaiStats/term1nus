import React from "react";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ProblemSection from "@/components/landing/ProblemSection";
import HowItWorks from "@/components/landing/HowItWorks";
import Pricing from "@/components/landing/Pricing";
import SocialProof from "@/components/landing/SocialProof";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-14">
        <Hero />
        <ProblemSection />
        <HowItWorks />
        <Pricing />
        <SocialProof />
        <FAQ />
        <Footer />
      </div>
    </div>
  );
}