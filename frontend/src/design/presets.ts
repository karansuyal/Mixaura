import type { Doc, El } from "./model";

type P = [name: string, category: string, w: number, h: number, bg: string, ink: string, accent: string, title: string, sub: string, cta: string];
export const presets: P[] = [
  ["Bold sale", "Ads", 1080, 1080, "#14123f", "#ffffff", "#c9ff5e", "MEGA SALE", "Up to 50% off everything", "Shop now"],
  ["Video hook", "YouTube", 1280, 720, "#101014", "#ffffff", "#ffcf33", "I TRIED IT FOR 30 DAYS", "Here is what happened", "Watch"],
  ["Channel banner", "YouTube", 2560, 1440, "#1b1464", "#ffffff", "#8f7bff", "Your Channel", "New videos every Friday", "Subscribe"],
  ["Hiring post", "LinkedIn", 1200, 627, "#f4f3ff", "#14123f", "#6a50ee", "We are hiring", "Frontend developer, remote", "Apply today"],
  ["Event poster", "Posters", 1240, 1754, "#fff7ed", "#431407", "#ea580c", "Open Mic Night", "Saturday, 7 pm at the Courtyard", "Free entry"],
  ["Business card", "Business", 1050, 600, "#0b0a2a", "#f7f7fc", "#a99aff", "Your Name", "Product designer", "hello@yourbrand.in"],
  ["Certificate", "Certificates", 1754, 1240, "#fffdf5", "#3b2f0b", "#b08d2e", "Certificate of Completion", "Awarded to Student Name", "Signature"],
  ["Invitation", "Invitations", 1080, 1350, "#fdf2f8", "#500724", "#db2777", "You are invited", "Join us to celebrate", "RSVP"],
  ["Title slide", "Presentations", 1920, 1080, "#0f172a", "#f8fafc", "#38bdf8", "Project Title", "Team name and date", "Overview"],
  ["Story promo", "Stories", 1080, 1920, "#4c1d95", "#ffffff", "#f0abfc", "New Drop", "Limited pieces only", "Swipe up"],
];
export function fromPreset([name, , w, h, bg, ink, accent, title, sub, cta]: P): Doc {
  const u = Math.min(w, h);
  const el = (id: string, y: number, height: number, fill: string, extra: Partial<El>): El => ({ id, kind: "text", x: w / 2, y: h * y, w: w * 0.84, h: height * u, rot: 0, opacity: 1, fill, align: "center", ...extra });
  return { v: 1, name, w, h, bg, els: [
    el("bar", 0.14, 0.015, accent, { kind: "rect", w: w * 0.16 }),
    el("title", 0.4, 0.28, ink, { text: title, size: u * 0.1, bold: true }),
    el("sub", 0.61, 0.1, ink, { text: sub, size: u * 0.045 }),
    el("btn", 0.8, 0.11, accent, { kind: "rect", w: u * 0.5 }),
    el("cta", 0.8, 0.08, bg, { text: cta, size: u * 0.042, bold: true, w: u * 0.48 }),
  ] };
}
