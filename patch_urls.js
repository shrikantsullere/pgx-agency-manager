const fs = require('fs');

let content = fs.readFileSync('app.js', 'utf8');

const newBaseUrlCode = "// const API_BASE_URL = 'http://localhost:5000';\nconst API_BASE_URL = 'https://pgxagencymanagersri-production.up.railway.app';\n\n";

if (!content.includes('const API_BASE_URL')) {
    content = content.replace('// ==========================================\r\n// 1. GLOBAL STATE & DATABASE', newBaseUrlCode + '// ==========================================\r\n// 1. GLOBAL STATE & DATABASE');
    content = content.replace('// ==========================================\n// 1. GLOBAL STATE & DATABASE', newBaseUrlCode + '// ==========================================\n// 1. GLOBAL STATE & DATABASE');
}

// Replace string literals
content = content.replace(/'http:\/\/localhost:5000/g, "API_BASE_URL + '");

// Replace template literals
content = content.replace(/`http:\/\/localhost:5000/g, "`\${API_BASE_URL}");

fs.writeFileSync('app.js', content);
console.log("URLs updated successfully.");
