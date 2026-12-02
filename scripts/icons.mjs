// Builds every logo file from one mark: white ring and yellow point on brand blue.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const BLUE = "#4c5ce6";
const SUN = "#fdd72b";
const ARC = "M352.4 141.1A150 150 0 1 0 406 256";
const svg = ({ bg, ring, dot = SUN, scale = 0.74, radius = 0 }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">` +
  (bg ? `<rect width="512" height="512" rx="${radius}" fill="${bg}"/>` : "") +
  `<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">` +
  `<path d="${ARC}" fill="none" stroke="${ring}" stroke-width="50" stroke-linecap="round"/><circle cx="256" cy="256" r="56" fill="${dot}"/></g></svg>`;

const blue = svg({ bg: BLUE, ring: "#fff" });
const white = svg({ bg: "#fff", ring: BLUE });
const round = svg({ bg: BLUE, ring: "#fff", radius: 256 });
const png = (s, size, out) => sharp(Buffer.from(s), { density: 300 }).resize(size, size).png().toFile(out);

writeFileSync("brand/logo-blue.svg", blue);
writeFileSync("brand/logo-white.svg", white);
writeFileSync("brand/logo-round.svg", round);
writeFileSync("brand/mark.svg", svg({ ring: BLUE, scale: 1 }));
writeFileSync("app/icon.svg", round);
await Promise.all([
  png(blue, 600, "brand/logo-blue-600.png"),
  png(white, 600, "brand/logo-white-600.png"),
  png(blue, 1024, "brand/logo-blue-1024.png"),
  png(round, 1024, "brand/logo-round-1024.png"),
  png(blue, 180, "app/apple-icon.png"),
  png(round, 192, "public/icons/icon-192.png"),
  png(round, 512, "public/icons/icon-512.png"),
  png(svg({ bg: BLUE, ring: "#fff", scale: 0.58 }), 512, "public/icons/maskable-512.png"),
]);
