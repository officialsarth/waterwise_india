// Generates the PNG assets that browsers and social networks need.
// Run: npm run assets. Writes src/app/apple-icon.png and src/app/opengraph-image.png.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

import { colors } from "../src/design/colors.ts";

const site = JSON.parse(
  readFileSync(new URL("../../shared/site.config.json", import.meta.url), "utf8"),
);
const out = (name) => new URL(`../src/app/${name}`, import.meta.url);

const DROP = "M16 5.5C16 5.5 8 14.6 8 19.6a8 8 0 0 0 16 0C24 14.6 16 5.5 16 5.5Z";
const HIGHLIGHT = "M12.2 20a4 4 0 0 0 3 3.6";
const teal = colors.primary.DEFAULT;

function drop(x, y, size) {
  const s = size / 32;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="${DROP}" fill="${colors.surface}"/>
    <path d="${HIGHLIGHT}" fill="none" stroke="${teal}" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Touch icon: solid square, no transparency. iOS rounds the corners itself.
const touch = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="${teal}"/>
  ${drop(24, 24, 132)}
</svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${teal}"/>
  <rect x="80" y="468" width="120" height="8" fill="${colors.accent.DEFAULT}"/>
  ${drop(30, 90, 200)}
  <text x="80" y="400" font-family="Atkinson Hyperlegible, Helvetica, Arial, sans-serif" font-size="96" font-weight="700" fill="${colors.surface}">${escape(site.name)}</text>
  <text x="80" y="540" font-family="Atkinson Hyperlegible, Helvetica, Arial, sans-serif" font-size="40" fill="${colors.onDeep}">${escape(site.tagline)}</text>
</svg>`;

await sharp(Buffer.from(touch)).png().toFile(out("apple-icon.png").pathname);
await sharp(Buffer.from(og)).png().toFile(out("opengraph-image.png").pathname);
writeFileSync(out("opengraph-image.alt.txt"), `${site.name}: ${site.tagline}\n`);
console.log("wrote apple-icon.png, opengraph-image.png and opengraph-image.alt.txt");
