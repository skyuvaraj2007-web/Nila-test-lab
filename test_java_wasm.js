const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

async function testMultipleCases() {
  console.log('Testing Multiple Test Cases in sequence with JavaWasm...');
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/#dashboard', { waitUntil: 'networkidle2' });

  const result = await page.evaluate(async () => {
    if (!window.JavaWasm) {
      await new Promise(r => {
        const s = document.createElement('script');
        s.src = '/java-wasm/java-wasm.iife.js';
        s.onload = r;
        document.head.appendChild(s);
      });
    }

    const runtime = await window.JavaWasm.createRuntime({ baseUrl: '/java-wasm/' });
    const code = `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(a + b);
        }
    }
}`;

    const testVectors = [
      { input: '10 20\n', expected: '30' },
      { input: '5 7\n', expected: '12' },
      { input: '-10 10\n', expected: '0' },
      { input: '100 200\n', expected: '300' }
    ];

    const results = [];
    for (const tv of testVectors) {
      const res = await runtime.run(code, { input: tv.input });
      results.push({
        input: tv.input.trim(),
        expected: tv.expected,
        actual: res.stdout?.trim(),
        pass: res.stdout?.trim() === tv.expected
      });
    }

    runtime.destroy();
    return results;
  });

  console.log('Multiple Test Cases Result:\n', JSON.stringify(result, null, 2));
  await browser.close();
}

testMultipleCases().catch(console.error);
