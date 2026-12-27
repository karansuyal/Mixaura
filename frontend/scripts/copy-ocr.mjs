// Serves the OCR engine and English data from this app instead of a third-party CDN.
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
mkdirSync("public/tesseract", { recursive: true });
const put = (from, name) => copyFileSync(from, `public/tesseract/${name}`);
put("node_modules/tesseract.js/dist/worker.min.js", "worker.min.js");
for (const f of readdirSync("node_modules/tesseract.js-core")) if (/^tesseract-core.*\.(js|wasm)$/.test(f)) put(`node_modules/tesseract.js-core/${f}`, f);
put("node_modules/@tesseract.js-data/eng/4.0.0/eng.traineddata.gz", "eng.traineddata.gz");
put("node_modules/@tesseract.js-data/hin/4.0.0/hin.traineddata.gz", "hin.traineddata.gz");
