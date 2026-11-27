import puppeteer from 'puppeteer-core';

async function test() {
  console.log('Testing Chrome launch via puppeteer-core from frontend...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  const title = await page.title();
  console.log('Page Title:', title);

  const heading = await page.$eval('h1', el => el.textContent);
  console.log('H1:', heading);

  await browser.close();
  console.log('Chrome launch successful!');
}

test().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});

