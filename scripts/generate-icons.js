const sharp = require("sharp");
const path = require("path");

// App icon: dark rounded square with a stylized wallet/money icon
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2a2b3d"/>
      <stop offset="100%" stop-color="#1a1b2e"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#a3a6ff"/>
      <stop offset="100%" stop-color="#6063ee"/>
    </linearGradient>
  </defs>
  <!-- Background -->
  <rect width="512" height="512" rx="108" fill="url(#bg)"/>
  <!-- Wallet body -->
  <rect x="96" y="148" width="320" height="236" rx="28" fill="url(#accent)" opacity="0.15"/>
  <rect x="96" y="148" width="320" height="236" rx="28" stroke="url(#accent)" stroke-width="6" fill="none"/>
  <!-- Wallet flap -->
  <path d="M96 200 C96 172 118 148 148 148 L364 148 C392 148 416 172 416 200" stroke="url(#accent)" stroke-width="6" fill="url(#accent)" opacity="0.25"/>
  <!-- Card slot -->
  <rect x="296" y="240" width="80" height="52" rx="14" fill="url(#accent)" opacity="0.9"/>
  <circle cx="336" cy="266" r="10" fill="#1a1b2e" opacity="0.5"/>
  <!-- Dong symbol -->
  <text x="210" y="310" font-family="system-ui, -apple-system, sans-serif" font-size="88" font-weight="700" fill="url(#accent)" text-anchor="middle" opacity="0.85">₫</text>
</svg>`;

async function generate() {
  const outDir = path.join(__dirname, "..", "public", "icons");

  await sharp(Buffer.from(svg))
    .resize(512, 512)
    .png()
    .toFile(path.join(outDir, "icon-512.png"));

  await sharp(Buffer.from(svg))
    .resize(192, 192)
    .png()
    .toFile(path.join(outDir, "icon-192.png"));

  console.log("Generated icon-192.png and icon-512.png");
}

generate().catch(console.error);
