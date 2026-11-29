// Regenerate src/app/favicon.ico (16/32/48) and src/app/apple-icon.png from src/app/icon.svg.
// Usage: node scripts/make-icons.mjs src/app/icon.svg src/app
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const [, , svgPath, outDir] = process.argv;
const svg = readFileSync(svgPath, "utf8");
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const page = await browser.newPage();
const pngs = await page.evaluate(async (svg) => {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const out = {};
  for (const size of [16, 32, 48]) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d").drawImage(img, 0, 0, size, size);
    out[size] = c.toDataURL("image/png").split(",")[1];
  }
  // Apple touch icon: full-bleed dark background (iOS rounds the corners itself), table centred with a soft glow.
  const c = document.createElement("canvas");
  c.width = c.height = 180;
  const x = c.getContext("2d");
  x.fillStyle = "#09090b";
  x.fillRect(0, 0, 180, 180);
  const g = x.createRadialGradient(90, 80, 10, 90, 80, 110);
  g.addColorStop(0, "rgba(139,92,246,0.45)");
  g.addColorStop(1, "rgba(139,92,246,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 180, 180);
  x.drawImage(img, 26, 26, 128, 128);
  out[180] = c.toDataURL("image/png").split(",")[1];
  return out;
}, svg);
await browser.close();

const buf = (k) => Buffer.from(pngs[k], "base64");
writeFileSync(`${outDir}/apple-icon.png`, buf(180));
const sizes = [16, 32, 48];
const datas = sizes.map((s) => buf(s));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let off = head.length;
sizes.forEach((s, i) => {
  const o = 6 + 16 * i;
  head.writeUInt8(s, o);
  head.writeUInt8(s, o + 1);
  head.writeUInt16LE(1, o + 4);
  head.writeUInt16LE(32, o + 6);
  head.writeUInt32LE(datas[i].length, o + 8);
  head.writeUInt32LE(off, o + 12);
  off += datas[i].length;
});
writeFileSync(`${outDir}/favicon.ico`, Buffer.concat([head, ...datas]));
console.log("icons written");
