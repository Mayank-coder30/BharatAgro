const fs = require('fs');

const logPath = 'C:\\Users\\Mayank goyal\\.gemini\\antigravity-ide\\brain\\73bf450b-7b6e-4fc9-9201-27286c1cc609\\.system_generated\\logs\\transcript.jsonl';
const lines = fs.readFileSync(logPath, 'utf8').split('\n').filter(Boolean);

for (let i = lines.length - 1; i >= 0; i--) {
  try {
    const entry = JSON.parse(lines[i]);
    if (entry.type === 'ACTION_RESPONSE' || entry.type === 'MODEL_RESPONSE') {
      const contentStr = typeof entry.content === 'string' ? entry.content : JSON.stringify(entry.content);
      
      // Try to find the view_file output for DashboardLayout.js
      if (contentStr.includes('DashboardLayout.js') && contentStr.includes('Showing lines 1 to')) {
        console.log(`Found DashboardLayout.js in step ${entry.step_index}`);
        fs.writeFileSync('layout_dump.txt', contentStr);
        break;
      }
    }
  } catch (e) {}
}

for (let i = lines.length - 1; i >= 0; i--) {
  try {
    const entry = JSON.parse(lines[i]);
    if (entry.type === 'ACTION_RESPONSE' || entry.type === 'MODEL_RESPONSE') {
      const contentStr = typeof entry.content === 'string' ? entry.content : JSON.stringify(entry.content);
      
      // Try to find buyer/page.js
      if (contentStr.includes('buyer/page.js') && contentStr.includes('Showing lines 1 to')) {
        console.log(`Found buyer/page.js in step ${entry.step_index}`);
        fs.writeFileSync('buyer_dump.txt', contentStr);
        break;
      }
    }
  } catch (e) {}
}

console.log('Extraction complete');
