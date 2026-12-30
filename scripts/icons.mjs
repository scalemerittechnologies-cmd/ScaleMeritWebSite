import sharp from "sharp";
const logo = sharp("public/logo-icon.png");
for (const [name, size] of [
  ["icon", 64],
  ["apple-icon", 180],
]) {
  await logo
    .clone()
    .resize(size - 4)
    .flatten({ background: "white" })
    .extend({ top: 2, bottom: 2, left: 2, right: 2, background: "white" })
    .png()
    .toFile("app/" + name + ".png");
}
await logo.clone().resize(180).webp({ quality: 88 }).toFile("public/logo.webp");
const svg = Buffer.from(
  `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="white"/><path fill="#03235A" d="M0 462L1200 360V630H0Z"/><path fill="#00b8ff" d="M800 630L1200 380V465L936 630Z"/><path fill="#0170e8" d="M975 630L1200 490V630Z"/><g font-family="Arial, sans-serif" font-weight="bold" fill="#03235a"><text x="374" y="205" font-size="103">SCALE<tspan fill="#0170e8">MERIT</tspan></text><text x="381" y="293" font-size="55" letter-spacing="20">TECHNOLOGIES</text><text x="90" y="544" font-size="44" fill="white">Software, websites and marketing</text></g></svg>`,
);
await sharp(svg)
  .composite([
    { input: await logo.resize(240).png().toBuffer(), left: 92, top: 89 },
  ])
  .png()
  .toFile("public/share.png");
