import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);
const root = process.cwd();
const covers = new Set();
const camNang = path.join(root, "content", "cam-nang");
for (const group of fs.readdirSync(camNang)) {
  const dir = path.join(camNang, group);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const cover = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")).cover;
    if (cover?.src) covers.add(cover.src);
  }
}

for (const src of covers) {
  const input = path.join(root, "public", src);
  const output = input.replace(/\.webp$/, "-thumb.webp");
  await sharp(input).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 75 }).toFile(output);
}
console.log(`thumbnails: ${covers.size}`);

const iconDir = path.join(root, "public", "icons");
let shrunk = 0;
for (const file of fs.readdirSync(iconDir)) {
  const input = path.join(iconDir, file);
  if (fs.statSync(input).size <= 60 * 1024) continue;
  const buffer = await sharp(input).resize({ width: 256, height: 256, fit: "inside", withoutEnlargement: true }).toBuffer();
  if (buffer.length < fs.statSync(input).size) {
    fs.writeFileSync(input, buffer);
    shrunk++;
  }
}
console.log(`icons shrunk: ${shrunk}`);
