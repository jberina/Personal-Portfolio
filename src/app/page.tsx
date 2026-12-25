"use client";

import { useState } from "react";
import { Preloader } from "@/components/Preloader";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { SelectedWorks } from "@/components/SelectedWorks";
import { SkillsSection } from "@/components/SkillsSection";
import { TimelineSection } from "@/components/TimelineSection";
import { ContactFooter } from "@/components/ContactFooter";

export default function HomePage() {
  const [preloaderDone, setPreloaderDone] = useState(false);

  return (
    <>
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <Header />
      <main id="main-content" className="relative">
        <HeroSection ready={preloaderDone} />
        <AboutSection />
        <SelectedWorks />
        <SkillsSection />
        <TimelineSection />
      </main>
      <ContactFooter />
    </>
  );
}
