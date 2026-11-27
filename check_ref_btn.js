const puppeteer = require('./frontend/node_modules/puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/#test-case-viewer');
  await page.waitForSelector('#btn-open-reference-modal');
  await page.click('#btn-open-reference-modal');
  await page.waitForSelector('#reference-solution-code');
  const disBefore = await page.$eval('#btn-execute-reference', el => el.disabled);
  console.log('Disabled before:', disBefore);

  await page.evaluate(() => {
    const el = document.querySelector('#reference-solution-code');
    const proto = window.HTMLTextAreaElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, 'print(123)');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const disAfter = await page.$eval('#btn-execute-reference', el => el.disabled);
  console.log('Disabled after:', disAfter);
  await browser.close();
})();
