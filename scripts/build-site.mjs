// Collects the page and only the images it uses into dist/.
import { cpSync, mkdirSync, rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/assets/personas", { recursive: true });
cpSync("web/index.html", "dist/index.html");
cpSync("assets/personas/badge.png", "dist/assets/personas/badge.png");
for (const persona of ["noctara", "haldoren", "miravel", "valmonte"])
  for (const kind of ["plate", "cut", "case"])
    cpSync(`assets/personas/${persona}-${kind}.png`, `dist/assets/personas/${persona}-${kind}.png`);
