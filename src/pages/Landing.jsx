import React from "react";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import CredibilityStrip from "@/components/landing/CredibilityStrip";
import TemplateVsSnapshot from "@/components/landing/TemplateVsSnapshot";
import ProblemSection from "@/components/landing/ProblemSection";
import HowItWorks from "@/components/landing/HowItWorks";
import SocialProof from "@/components/landing/SocialProof";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";

export default function Landing() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#f4f0e8",
      fontFamily: "'Outfit', sans-serif",
      color: "#0a0a0b",
      overflowX: "hidden",
      position: "relative",
    }}>
      {/* Film grain overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999,
        opacity: 0.025,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }} />

      <Navbar />
      <Hero />
      <CredibilityStrip />
      <TemplateVsSnapshot />
      <ProblemSection />
      <HowItWorks />
      <SocialProof />
      <Pricing />
      <FAQ />
      <Footer />
    </div>
  );
}