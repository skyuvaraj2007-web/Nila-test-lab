const fs = require('fs');
const readline = require('readline');

async function main() {
  const fileStream = fs.createReadStream('C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  for await (const line of rl) {
    if (line.includes('"step_index":226')) {
      const data = JSON.parse(line);
      for (const call of data.tool_calls) {
        if (call.args && call.args.Path && call.args.Path.includes('Dashboard.jsx')) {
          console.log('=== ORIGINAL DASHBOARD.JSX CONTENT ===');
          console.log(call.args.Content);
          return;
        }
      }
    }
  }
}

main();
