// Writes one HTML file per tool so search engines see its own title and description.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const site = process.env.SITE_URL ?? "https://mixaura-drab.vercel.app";
const tools = JSON.parse(readFileSync("src/lib/tools.json", "utf8"));
const base = readFileSync("dist/index.html", "utf8");
for (const t of tools) {
  const title = `${t.title} | Mixaura`;
  const html = base
    .replace(/<title>.*?<\/title>/, `<title>${title}</title><link rel="canonical" href="${site}/${t.slug}">`)
    .replace(/(name="description" content=")[^"]*/, `$1${t.description}`)
    .replace(/(property="og:title" content=")[^"]*/, `$1${title}`)
    .replace(/(property="og:description" content=")[^"]*/, `$1${t.description}`);
  mkdirSync(`dist/${t.slug}`, { recursive: true });
  writeFileSync(`dist/${t.slug}/index.html`, html);
}
const urls = ["", ...tools.map((t) => t.slug)].map((s) => `<url><loc>${site}/${s}</loc></url>`).join("");
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
