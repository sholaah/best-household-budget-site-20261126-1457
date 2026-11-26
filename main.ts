// DompetKeluarga — program yang menyerahkan entri ini.
//
// Node 22, pustaka standar saja. Program ini mengambil situs yang sudah
// jadi (app/) dan tangkapan layarnya (screenshots/) dari samping berkas ini,
// menyalin keduanya ke direktori keluaran, lalu menulis dossier.json —
// ringkasan yang dibaca juri — memakai pustaka make.fun yang sudah
// disertakan di vendor/makefun-frontend.ts. Berkas itu jangan diubah:
// pemeriksa membandingkan dossier.json dengan yang ditulis pustakanya
// sendiri, byte demi byte.
//
// Tidak ada yang diambil dari jaringan dan tidak ada yang dibuat saat
// berjalan: app/ dan screenshots/ disalin apa adanya, sehingga dua kali
// menjalankan program ini selalu menulis byte yang sama.
//
// Di luar wadah penilai, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const keluaran = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(keluaran, { recursive: true });
cpSync(join(repo, 'app'), join(keluaran, 'app'), { recursive: true });
mkdirSync(join(keluaran, 'screenshots'), { recursive: true });
if (existsSync(join(repo, 'screenshots'))) {
  cpSync(join(repo, 'screenshots'), join(keluaran, 'screenshots'), { recursive: true });
}

// Batas-batas dari berkas acuan pemeriksa (reference/gate.json): hanya
// text_max_bytes yang membentuk byte dossier; sisanya menolak entri yang
// memang akan ditolak pemeriksa (lebih dari 4 tangkapan layar atau satu
// di atas 256 KiB; app/ lebih dari 993 berkas-direktori atau 16 MiB).
writeFileSync(
  join(keluaran, 'dossier.json'),
  buildDossier(keluaran, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
