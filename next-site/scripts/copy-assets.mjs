// The Jekyll site keeps images and the CV under ../assets; copy them into public/ for Next.
import { cpSync, mkdirSync } from "node:fs";

for (const dir of ["img", "pdf"]) {
  mkdirSync(`public/assets/${dir}`, { recursive: true });
  cpSync(`../assets/${dir}`, `public/assets/${dir}`, { recursive: true });
}
