// Peladen statis kecil untuk pengembangan lokal (Node 22, pustaka standar
// saja): `node serve.ts` menyajikan app/ di http://localhost:8080
// (`--port <n>` untuk port lain). Peladen ini hanya mengirim berkas dari
// dalam app/, menolak jalur yang keluar dari situ, dan tidak melakukan
// hal lain — ini alat bantu pengembangan, bukan peladen untuk internet.

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const akar = resolve(fileURLToPath(new URL('./app', import.meta.url)));
const argumen = process.argv.slice(2);
const indeksPort = argumen.indexOf('--port');
const diminta = indeksPort === -1 ? 8080 : Number(argumen[indeksPort + 1]);
const port = Number.isInteger(diminta) && diminta > 0 && diminta < 65536 ? diminta : 8080;

const TIPE: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

createServer((permintaan, tanggapan) => {
  const url = new URL(permintaan.url ?? '/', 'http://localhost');
  let jalur;
  try {
    jalur = decodeURIComponent(url.pathname);
  } catch {
    tanggapan.writeHead(400).end('bad request');
    return;
  }
  if (jalur.endsWith('/')) jalur += 'index.html';
  const berkas = resolve(join(akar, normalize(jalur)));
  if (berkas !== akar && !berkas.startsWith(akar + sep)) {
    tanggapan.writeHead(403).end('forbidden');
    return;
  }
  let ukuran;
  try {
    const info = statSync(berkas);
    if (!info.isFile()) throw new Error('not a file');
    ukuran = info.size;
  } catch {
    tanggapan.writeHead(404).end('not found');
    return;
  }
  tanggapan.writeHead(200, {
    'content-type': TIPE[extname(berkas).toLowerCase()] ?? 'application/octet-stream',
    'content-length': ukuran,
    'cache-control': 'no-store',
  });
  createReadStream(berkas).pipe(tanggapan);
}).listen(port, '127.0.0.1', () => {
  console.log(`app/ tersaji di http://localhost:${port}`);
});
