// Builds every logo file from one mark, in black and white only.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const ARC = "M352.4 141.1A150 150 0 1 0 406 256";
const svg = ({ bg, fg, scale = 1, radius = 0 }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">` +
  (bg ? `<rect width="512" height="512" rx="${radius}" fill="${bg}"/>` : "") +
  `<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">` +
  `<path d="${ARC}" fill="none" stroke="${fg}" stroke-width="44"/><circle cx="256" cy="256" r="52" fill="${fg}"/></g></svg>`;

const black = svg({ bg: "#000", fg: "#fff" });
const white = svg({ bg: "#fff", fg: "#000" });
const png = (s, size, out) => sharp(Buffer.from(s), { density: 300 }).resize(size, size).png().toFile(out);

writeFileSync("brand/logo-black.svg", black);
writeFileSync("brand/logo-white.svg", white);
writeFileSync("brand/mark.svg", svg({ fg: "#000" }));
writeFileSync("app/icon.svg", svg({ bg: "#000", fg: "#fff", radius: 112 }));
await Promise.all([
  png(black, 600, "brand/logo-black-600.png"),
  png(white, 600, "brand/logo-white-600.png"),
  png(black, 1024, "brand/logo-black-1024.png"),
  png(black, 180, "app/apple-icon.png"),
  png(black, 192, "public/icons/icon-192.png"),
  png(black, 512, "public/icons/icon-512.png"),
  png(svg({ bg: "#000", fg: "#fff", scale: 0.78 }), 512, "public/icons/maskable-512.png"),
]);
