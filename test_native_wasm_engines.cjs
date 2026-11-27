const path = require('path');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  console.log('Testing C, C++, and Java execution in browser sandbox...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log(`[Browser Console]: ${msg.text()}`));
  page.on('pageerror', err => console.error(`[Browser PageError]: ${err.message}`));

  await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle0', timeout: 30000 });

  // Test C
  console.log('\n--- Testing C ---');
  try {
    const cRes = await page.evaluate(async () => {
      const bes = window.__nila_browser_exec__;
      return await bes.executeInBrowser({
        language: 'c',
        source_code: `
          #include <stdio.h>
          int main() {
              int a, b;
              if (scanf("%d %d", &a, &b) == 2) {
                  printf("%d\\n", a + b);
              }
              return 0;
          }
        `,
        stdin: '12 34\n',
        timeout_ms: 30000
      });
    });
    console.log('C Result:', JSON.stringify(cRes, null, 2));
  } catch (err) {
    console.error('C Evaluation error:', err);
  }

  // Test C++
  console.log('\n--- Testing C++ ---');
  try {
    const cppRes = await page.evaluate(async () => {
      const bes = window.__nila_browser_exec__;
      return await bes.executeInBrowser({
        language: 'cpp',
        source_code: `
          #include <iostream>
          using namespace std;
          int main() {
              int a, b;
              if (cin >> a >> b) {
                  cout << (a * b) << endl;
              }
              return 0;
          }
        `,
        stdin: '7 8\n',
        timeout_ms: 35000
      });
    });
    console.log('C++ Result:', JSON.stringify(cppRes, null, 2));
  } catch (err) {
    console.error('C++ Evaluation error:', err);
  }

  // Test Java
  console.log('\n--- Testing Java ---');
  try {
    const javaRes = await page.evaluate(async () => {
      const bes = window.__nila_browser_exec__;
      return await bes.executeInBrowser({
        language: 'java',
        source_code: `
          import java.util.Scanner;
          public class Main {
              public static void main(String[] args) {
                  Scanner sc = new Scanner(System.in);
                  if (sc.hasNextInt()) {
                      int a = sc.nextInt();
                      int b = sc.nextInt();
                      System.out.println(a + b);
                  }
                  sc.close();
              }
          }
        `,
        stdin: '45 55\n',
        timeout_ms: 30000
      });
    });
    console.log('Java Result:', JSON.stringify(javaRes, null, 2));
  } catch (err) {
    console.error('Java Evaluation error:', err);
  }

  await browser.close();
})();
