const http = require('http');
const fs = require('fs');
const path = require('path');

http.createServer((req, res) => {
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './index.html';

    const extnames = {
        '.html': 'text/html', '.js': 'text/javascript', 
        '.png': 'image/png', '.jpg': 'image/jpeg'
    };
    const ext = String(path.extname(filePath)).toLowerCase();
    const contentType = extnames[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) res.writeHead(404).end('404 Not Found');
        else res.writeHead(200, { 'Content-Type': contentType }).end(content);
    });
}).listen(8000, () => console.log('Mockup server: http://localhost:8000'));
