// usage: node scripts/shot.mjs <url> <out.png> <width> <height>
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
const [url, out, w, h] = process.argv.slice(2);
const tmp = path.join(os.tmpdir(), "shot-" + Date.now() + ".png");
const wrap = path.join(os.tmpdir(), "shot-wrap-" + Date.now() + ".html");
fs.writeFileSync(wrap, `<body style="margin:0;background:#888"><iframe src="${url}" style="width:${w}px;height:${h}px;border:0;display:block"></iframe>`);
const page = "file:///" + wrap.split(path.sep).join("/");
execFileSync(
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
    "--allow-file-access-from-files", "--force-prefers-reduced-motion",
    "--user-data-dir=" + path.join(os.tmpdir(), "chshot"), `--window-size=${Math.max(+w, 520)},${h}`,
    "--virtual-time-budget=8000", "--screenshot=" + tmp, page,
  ],
  { stdio: "ignore" },
);
await sharp(tmp).extract({ left: 0, top: 0, width: w * 2, height: h * 2 }).toFile(out);
