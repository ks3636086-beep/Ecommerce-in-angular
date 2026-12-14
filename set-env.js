const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/environments');
fs.mkdirSync(dir, { recursive: true });

const content = `export const environment = {
  geminiApiKey: '${process.env.GEMINI_API_KEY || ''}',
};
`;

fs.writeFileSync(path.join(dir, 'environment.ts'), content);
