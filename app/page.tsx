"use client";

import Navigation from "@/components/home/Navigation";
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import Features from "@/components/home/Features";
import Technology from "@/components/home/Technology";
import Footer from "@/components/home/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <HowItWorks />
      <Features />
      <Technology />
      <Footer />
    </main>
  );
}
