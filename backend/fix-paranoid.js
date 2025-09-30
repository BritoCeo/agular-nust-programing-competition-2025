const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'src/models');
const files = fs.readdirSync(modelsDir).filter(file => file.endsWith('.js') && file !== 'index.js');

files.forEach(file => {
  const filePath = path.join(modelsDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace paranoid: true with paranoid: false
  content = content.replace(/paranoid:\s*true/g, 'paranoid: false');
  
  fs.writeFileSync(filePath, content);
  console.log(`✅ Fixed ${file}`);
});

console.log('🎉 All models updated to disable paranoid mode');
