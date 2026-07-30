const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');
content = content.replace(/\\`Bearer/g, '`Bearer');
content = content.replace(/}\\`/g, '}`');
content = content.replace(/\\\`http:\/\//g, '`http://');
content = content.replace(/\\}/g, '}');
content = content.replace(/\\\`/g, '`');
fs.writeFileSync('app.js', content);
console.log('Fixed backticks');
