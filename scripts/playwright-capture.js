const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:8082';
const OUT_DIR = path.join(__dirname, 'marketing', 'screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SCREENS = [
  { name: '01_dashboard',      url: `${BASE_URL}/`,         desc: 'Dashboard' },
  { name: '02_active_workout', url: `${BASE_URL}/workout`,  desc: 'Workout tab' },
  { name: '03_history',        url: `${BASE_URL}/history`,  desc: 'History' },
  { name: '04_exercises',      url: `${BASE_URL}/exercises`,desc: 'Exercises' },
  { name: '05_measure',        url: `${BASE_URL}/measure`,  desc: 'Measure' },
];

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--enable-features=SharedArrayBuffer',
      '--no-sandbox',
      '--disable-web-security',
    ],
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();

  // Silence console noise from SQLite WASM
  page.on('console', () => {});
  page.on('pageerror', () => {});

  for (const screen of SCREENS) {
    console.log(`Capturing: ${screen.desc}`);
    try {
      await page.goto(screen.url, { waitUntil: 'networkidle', timeout: 12000 });
    } catch {
      await page.goto(screen.url, { waitUntil: 'domcontentloaded', timeout: 8000 });
    }
    await page.waitForTimeout(2000);
    const outPath = path.join(OUT_DIR, `${screen.name}.png`);
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`  → Saved: ${outPath}`);
  }

  await browser.close();
  console.log('\nAll screenshots captured!');
})();
