// Each room defines the two vertical sides of its mounting plate as [x, top, bottom].
// Keep the original housing, shadows and highlights. Replace just the flat front.
import { mkdir, readdir, readFile, stat } from "node:fs/promises";
import sharp from "sharp";

const config = "src/data/rooms.json";
const rooms = JSON.parse(await readFile(config, "utf8"));
const panels = "public/assets/panels";
const output = "public/assets/installations";
const models = (await readdir(panels)).filter((file) =>
  /^sd-.+-(dark|silver|champagne|bronze)\.jpg$/.test(file),
);
const modified = async (path) => (await stat(path)).mtimeMs;
const updated = Math.max(await modified(config), await modified(new URL(import.meta.url)));
await mkdir(output, { recursive: true });

// The PDF puts a different amount of white space around each finish.
async function readFace(file) {
  const { data, info } = await sharp(file)
    .trim({ background: "white", threshold: 20 })
    .png()
    .toBuffer({ resolveWithObject: true });
  if (info.width < 400 || info.height < 400) throw new Error("Check face crop for " + file);
  const inset = 4;
  return sharp(data)
    .extract({ left: inset, top: inset, width: info.width - 2 * inset, height: info.height - 2 * inset })
    .resize(540, 540, { fit: "fill" })
    .raw()
    .toBuffer();
}

function install({ left, right }, background, face) {
  const { data, info } = background;
  const result = Buffer.from(data);
  const span = right[0] - left[0];
  for (let x = left[0]; x < right[0]; x++) {
    const u = (x + 0.5 - left[0]) / span;
    const top = left[1] + (right[1] - left[1]) * u;
    const bottom = left[2] + (right[2] - left[2]) * u;
    const sx = u * 539;
    for (let y = Math.round(top); y < Math.round(bottom); y++) {
      const sy = ((y + 0.5 - top) / (bottom - top)) * 539;
      const src = 3 * (Math.floor(sy) * 540 + Math.floor(sx));
      const dest = 3 * (y * info.width + x);
      const dx = sx % 1,
        dy = sy % 1;
      // Feather the rim for antialiasing. Sample the panel with bilinear interpolation.
      const edge = Math.min(y + 0.5 - top, bottom - y - 0.5, x + 0.5 - left[0], right[0] - x - 0.5);
      const mix = Math.min(1, edge / 1.45);
      for (let c = 0; c < 3; c++) {
        const i = src + c,
          j = i + 540 * 3;
        const value =
          (face[i] * (1 - dx) + face[i + 3] * dx) * (1 - dy) +
          (face[j] * (1 - dx) + face[j + 3] * dx) * dy;
        // Use the graphite template as a per-channel light map. The additive term
        // transfers warm reflections onto darker keys without washing out the engraving.
        const light = data[dest + c];
        const lit = value * (0.53 + light / 124) + (light - 43) * 0.46;
        // Roll off reflections on pale finishes so the white legends remain visible.
        const headroom = (256 - value) * 0.35;
        const mapped = lit <= value ? lit : value + headroom * (1 - Math.exp((value - lit) / headroom));
        result[dest + c] = Math.round(Math.max(0, Math.min(255, light * (1 - mix) + mapped * mix)));
      }
    }
  }
  return sharp(result, { raw: info }).webp({ quality: 85, effort: 4, smartSubsample: true });
}

let count = 0;
for (const room of rooms) {
  const template = "scripts/rooms/" + room.id + ".webp";
  const lastChange = Math.max(updated, await modified(template));
  const background = await sharp(template).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const file of models) {
    const source = panels + "/" + file;
    const target = output + "/" + file.replace(".jpg", "-" + room.id + ".webp");
    const previous = await modified(target).catch(() => 0);
    if (previous > Math.max(lastChange, await modified(source))) continue;
    const face = await readFace(source);
    await install(room, background, face).toFile(target);
    count++;
  }
}
console.log("Installation previews updated", count, "of", rooms.length * models.length);
