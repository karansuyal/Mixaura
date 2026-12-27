import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import Studios from "../components/landing/Studios";
import Showcase from "../components/landing/Showcase";
import Features from "../components/landing/Features";
import Pricing from "../components/landing/Pricing";
import Faq from "../components/landing/Faq";
import Footer from "../components/landing/Footer";
import "../components/landing/landing.css";

const reasons = [
  ["One login", "Move between photos, documents and designs without separate accounts."],
  ["Made for everyday work", "Posters for shop owners, thumbnails for creators, note PDFs for students."],
  ["Clear about what works", "Features that are not ready are marked as coming soon."],
];

export default function Landing() {
  return (
    <div className="lp">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-40 focus:m-2 focus:rounded-lg focus:bg-action focus:px-4 focus:py-2">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Studios />
        <Showcase />
        <Features />
        <section className="lp-scroll mx-auto max-w-6xl px-4 py-16 sm:px-5">
          <h2 className="text-2xl font-bold sm:text-4xl">Why Mixaura</h2>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {reasons.map(([t, d]) => <div key={t} className="grid gap-1 py-5 sm:grid-cols-[16rem_1fr]"><dt className="font-semibold">{t}</dt><dd className="text-muted">{d}</dd></div>)}
          </dl>
        </section>
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
