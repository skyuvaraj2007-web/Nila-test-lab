const stdin = `2 3
1 2 3
4 5 6`;

const code = `const fs = require('fs');
const raw = fs.readFileSync(0, 'utf-8').trim();
if (raw) {
    const tokens = raw.split(/\\s+/);
    if (tokens.length >= 2) {
        const R = parseInt(tokens[0]);
        const C = parseInt(tokens[1]);
        let ptr = 2;
        const mat = [];
        for (let r = 0; r < R; r++) {
            const row = [];
            for (let c = 0; c < C; c++) {
                row.push(parseInt(tokens[ptr++]));
            }
            mat.push(row);
        }
        for (let c = 0; c < C; c++) {
            const row = [];
            for (let r = 0; r < R; r++) {
                row.push(mat[r][c]);
            }
            console.log(row.join(' '));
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
