const puppeteer = require('puppeteer');
const path = require('path');

const URL = 'http://localhost:8082';
const OUT_DIR = path.join(__dirname, '../marketing/screenshots');

async function delay(time) {
  return new Promise(resolve => setTimeout(resolve, time));
}

async function capture() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=390,844'],
    defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2 }
  });
  
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
  
  const options = { waitUntil: 'domcontentloaded' };
  
  console.log('Capturing Dashboard...');
  await page.goto(`${URL}/`, options);
  await delay(8000); // 8 seconds to allow full render and SQLite init
  await page.screenshot({ path: path.join(OUT_DIR, '01_dashboard.png') });
  
  console.log('Capturing History...');
  await page.goto(`${URL}/history`, options);
  await delay(5000);
  await page.screenshot({ path: path.join(OUT_DIR, '03_history.png') });
  
  console.log('Capturing Exercises...');
  await page.goto(`${URL}/exercises`, options);
  await delay(5000);
  await page.screenshot({ path: path.join(OUT_DIR, '04_exercises.png') });
  
  console.log('Capturing Measure...');
  await page.goto(`${URL}/measure`, options);
  await delay(5000);
  await page.screenshot({ path: path.join(OUT_DIR, '05_measure.png') });
  
  console.log('Capturing Active Workout...');
  await page.goto(`${URL}/workout/active`, options);
  await delay(5000);
  await page.screenshot({ path: path.join(OUT_DIR, '02_active_workout.png') });
  
  await browser.close();
  console.log('Done!');
}

capture().catch(console.error);
