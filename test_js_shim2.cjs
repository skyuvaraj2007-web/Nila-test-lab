const stdin = `2
10 20
30 40`;

const code = `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 1) {
        const T = parseInt(tokens[0]);
        let ptr = 1;
        for (let i = 0; i < T; i++) {
            if (ptr + 1 < tokens.length) {
                const a = parseInt(tokens[ptr++]);
                const b = parseInt(tokens[ptr++]);
                console.log(a + b);
            }
        }
    }
}`;

const logs = [];
const customConsole = {
  log: (...args) => logs.push(args.join(' '))
};

const mockFs = {
  readFileSync: (fd, enc) => stdin,
  existsSync: () => true
};
const mockRequire = (mod) => {
  if (mod === 'fs') return mockFs;
  throw new Error('Not supported');
};
const mockProcess = {
  stdin: { read: () => stdin },
  env: {}
};

const runner = new Function('console', 'readline', 'input', 'stdin', 'require', 'process', code);
runner(customConsole, () => '', () => '', stdin, mockRequire, mockProcess);

console.log("Captured Output:\n" + logs.join('\n'));
