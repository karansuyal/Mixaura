import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import ToolFinder from "../components/landing/ToolFinder";
import Studios from "../components/landing/Studios";
import Showcase from "../components/landing/Showcase";
import Features from "../components/landing/Features";
import Pricing from "../components/landing/Pricing";
import Faq from "../components/landing/Faq";
import Footer from "../components/landing/Footer";
import "../components/landing/landing.css";

export default function Landing() {
  return (
    <div className="lp">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:m-2 focus:rounded-lg focus:bg-action focus:px-4 focus:py-2">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <ToolFinder />
        <Studios />
        <Showcase />
        <Features />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
