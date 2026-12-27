// שרת מקומי לתצוגה בלבד: node dev-server.js
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.ttf': 'font/ttf',
  '.otf': 'font/otf', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
};

http.createServer((req, res) => {
  const fail = code => { res.writeHead(code); res.end(); };
  let file;
  try { file = path.join(__dirname, decodeURIComponent(req.url.split('?')[0])); } catch { return fail(400); }
  if (file !== __dirname && !file.startsWith(__dirname + path.sep)) return fail(403);
  if (file.endsWith(path.sep) || file === __dirname) file = path.join(file, 'index.html');

  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return fail(404);
    const head = {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes',
    };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (!range) {
      res.writeHead(200, { ...head, 'Content-Length': st.size });
      return fs.createReadStream(file).pipe(res);
    }
    const start = +range[1], end = Math.min(range[2] ? +range[2] : st.size - 1, st.size - 1);
    if (start > end) return fail(416);
    res.writeHead(206, { ...head, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}` });
    fs.createReadStream(file, { start, end }).pipe(res);
  });
}).listen(8123, '127.0.0.1', () => console.log('http://localhost:8123'));
