/**
 * Servidor local para la Guelaguetza FIUC 2026
 * Sirve la presentación en http://localhost:3030
 * para que el botón "Exportar PPTX" funcione correctamente.
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = 3030;
const DIR  = __dirname;
const MAIN = 'Guelaguetza FIUC 2026.html';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.jsx':  'application/javascript',
  '.css':  'text/css',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm',
  '.ogg':  'video/ogg',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  // Decode URL and strip query string
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/' + MAIN;

  const filePath = path.join(DIR, urlPath);

  // Security: don't serve files outside DIR
  if (!filePath.startsWith(DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Archivo no encontrado: ' + urlPath);
      return;
    }
    const ext  = path.extname(filePath).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type':  mime,
      'Cache-Control': 'no-cache',
      // Allow html2canvas to read canvas data
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}/`;
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║   Guelaguetza FIUC 2026 · Servidor OK   ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log('  ║  ' + url + '               ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log('  ║  Presioná Ctrl+C para detener            ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');

  // Open in default browser (Windows)
  exec(`start "" "${url}"`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Puerto ${PORT} ocupado. Cerrá la ventana anterior o cambiá PORT en este archivo.\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
