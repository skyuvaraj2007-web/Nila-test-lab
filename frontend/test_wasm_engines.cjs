const { loadPyodide } = require('pyodide');
const initSqlJs = require('sql.js');
const { transform } = require('sucrase');

async function testAll() {
  console.log('=== TESTING WASM ENGINES ===\n');

  // 1. Python via Pyodide
  console.log('[1] Testing Pyodide (Python WASM)...');
  const py = await loadPyodide();
  const pyScript = `
import sys, io
sys.stdin = io.StringIO("10\\n20\\n")
sys.stdout = io.StringIO()
sys.stderr = io.StringIO()

try:
    a = int(input())
    b = int(input())
    print(f"Result: {a + b}")
except Exception as e:
    import traceback
    sys.stderr.write(traceback.format_exc())

out = sys.stdout.getvalue()
err = sys.stderr.getvalue()
`;
  py.runPython(pyScript);
  const pyOut = py.globals.get('out');
  const pyErr = py.globals.get('err');
  console.log('Python Output:', pyOut.trim());
  console.log('Python Errors:', pyErr || '(none)');

  // 2. SQL via SQLite WASM
  console.log('\n[2] Testing SQLite WASM (sql.js)...');
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(`
    CREATE TABLE students (id INT, name TEXT, score REAL);
    INSERT INTO students VALUES (1, 'Alice', 95.5), (2, 'Bob', 88.0), (3, 'Charlie', 91.2);
  `);
  const queryResult = db.exec("SELECT name, score FROM students WHERE score > 90 ORDER BY score DESC;");
  console.log('SQL Query Columns:', queryResult[0].columns);
  console.log('SQL Query Rows:', queryResult[0].values);

  // 3. TypeScript via Sucrase
  console.log('\n[3] Testing TypeScript via Sucrase...');
  const tsCode = `
    interface Metric {
      name: string;
      value: number;
    }
    const m: Metric = { name: "Accuracy", value: 99.8 };
    console.log(\`Metric \${m.name}: \${m.value}%\`);
  `;
  const transformed = transform(tsCode, { transforms: ['typescript'] });
  console.log('Transpiled JS:\n', transformed.code.trim());

  console.log('\n=== ALL ENGINES VERIFIED SUCCESSFULLY ===');
}

testAll().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});

