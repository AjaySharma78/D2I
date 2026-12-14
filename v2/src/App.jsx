import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { initSmoothScroll } from "./smoothScroll";
import { Hero, Nav, Statement } from "./sections/Top";
import StoryClassic from "./sections/StoryClassic";
import Ring from "./sections/Ring";
import { Jobs } from "./sections/Middle";
import IndustriesClassic from "./sections/IndustriesClassic";
import AskClassic from "./sections/AskClassic";
import Reads from "./sections/Reads";
import { Cta, Faq, Footer, Partners, Platform, Testimonials } from "./sections/Bottom";

export default function App() {
  useEffect(() => initSmoothScroll(), []);
  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Ring />
        <StoryClassic />
        <Jobs />
        <AskClassic />
        <IndustriesClassic />
        <Platform />
        <Testimonials />
        <Reads />
        <Faq />
        <Partners />
        <Cta />
      </main>
      <Footer />
    </MotionConfig>
  );
}
