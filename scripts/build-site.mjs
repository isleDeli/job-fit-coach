// Collects the page and only the images it uses into dist/.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { buildSync } from "esbuild";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/assets/personas", { recursive: true });
cpSync("web/index.html", "dist/index.html");
buildSync({ entryPoints: ["web/auth.js"], outfile: "dist/auth.js", bundle: true, minify: true, format: "esm", target: "es2022" });
cpSync("assets/personas/badge.webp", "dist/assets/personas/badge.webp");
for (const persona of ["noctara", "haldoren", "miravel", "valmonte"])
  for (const kind of ["plate", "cut", "case"])
    cpSync(`assets/personas/${persona}-${kind}.webp`, `dist/assets/personas/${persona}-${kind}.webp`);
