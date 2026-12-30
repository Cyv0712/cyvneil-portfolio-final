import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import { startScrolling } from "./lib/scroll";
import { tier } from "./lib/tier";
import ParticleStage from "./three/ParticleStage";
import XRay from "./components/XRay";
import IntroSection from "./sections/IntroSection";
import ServicesSection from "./sections/ServicesSection";
import ProjectsSection from "./sections/ProjectsSection";
import ResultsSection from "./sections/ResultsSection";
import ExperienceSection from "./sections/ExperienceSection";
import HowItWorksSection from "./sections/HowItWorksSection";
import TechStackSection from "./sections/TechStackSection";
import TestimonialsSection from "./sections/TestimonialsSection";
import ContactSection from "./sections/ContactSection";

export default function App() {
  useEffect(startScrolling, []);

  return (
    <main className="font-sans" style={{ overflowX: "clip" }}>
      {tier !== "static" && <ParticleStage />}
      <div className="relative z-10">
        <IntroSection />
        <ServicesSection />
        <ProjectsSection />
        <ResultsSection />
        <ExperienceSection />
        <HowItWorksSection />
        <TechStackSection />
        <TestimonialsSection />
        <ContactSection />
      </div>
      <XRay />
      <Analytics />
    </main>
  );
}
