import { ChevronDown } from "lucide-react";

const faqs = [
  ["What is Mixaura?", "A creative workspace that brings image, product, PDF and design tools into one account."],
  ["Which studios are available?", "Image Studio, Product Studio, PDF Studio and Design Studio."],
  ["How do free credits work?", "New accounts receive trial credits. The tools available today do not use them. They are meant for future AI features."],
  ["Can I download my creations?", "Yes. You can download images as PNG, JPG or WebP, and documents as PDF."],
  ["Do I need design experience?", "No. You can start from a template and change the text, colours and pictures."],
  ["Can I upgrade my plan?", "Not yet. Paid plans and online payments are not available."],
];

export default function Faq() {
  return (
    <section id="faq" className="lp-scroll mx-auto max-w-3xl scroll-mt-20 px-4 py-16 sm:px-5">
      <h2 className="text-2xl font-bold sm:text-4xl">Frequently asked questions</h2>
      <div className="mt-8 space-y-3">
        {faqs.map(([q, a]) => (
          <details key={q} name="faq" className="group rounded-2xl border border-border bg-surface open:border-link">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold">{q}<ChevronDown className="size-5 shrink-0 text-link transition-transform group-open:rotate-180" /></summary>
            <p className="px-5 pb-5 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
