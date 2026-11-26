# DompetKeluarga — Situs Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sholaah/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sholaah/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga berbahasa Indonesia untuk keluarga di Indonesia — dibangun untuk kompetisi [make.fun "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457). Berjalan sepenuhnya offline dari berkas statis: tanpa akun, tanpa server, tanpa pelacak.

## Apa isinya

Lima halaman yang saling terhubung lewat navigasi (hash routing), semuanya bekerja dengan data contoh realistis untuk keluarga fiktif di Jakarta — dan semuanya bisa diubah langsung di browser:

- **Beranda** — ringkasan bulan berjalan: pemasukan vs pengeluaran, sisa uang, tingkat tabungan, diagram donat per kategori, perbandingan dengan bulan lalu, dan peringatan saat kategori melewati anggaran.
- **Anggaran** — perencana 50/30/20 dengan slider yang selalu berjumlah 100%, pemasukan yang bisa diedit, dan anggaran per kategori dengan hitung ulang langsung.
- **Pengeluaran** — daftar transaksi yang bisa disaring per bulan dan kategori, dicari berdasarkan deskripsi, plus formulir tambah pengeluaran yang benar-benar menyimpan (di browser Anda sendiri).
- **Tabungan & Tujuan** — empat tujuan tabungan dengan bilah kemajuan dan kalkulator setoran bulanan: pilih tujuan, tentukan target dan jangka waktu, langsung dapat angka setoran per bulan.
- **Panduan & Metodologi** — metode 50/30/20 dijelaskan, semua asumsi di balik angka contoh diberi label, dan sumber angka acuan (UMP DKI Jakarta 2025, buku *All Your Worth*) dicantumkan.

Semua angka adalah **data contoh (ilustrasi)** — bukan data keuangan siapa pun. Perubahan yang Anda buat hanya tersimpan di browser Anda (localStorage).

## Run it

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di browser. Tidak ada langkah build dan tidak ada dependensi: situsnya berkas statis di bawah `app/` (HTML + CSS + ES module JavaScript, grafik SVG digambar tangan).

## Struktur

- `app/index.html` — kerangka halaman, navigasi, footer
- `app/style.css` — seluruh tampilan (tanpa framework, tanpa web font)
- `app/data.js` — data contoh: pemasukan, kategori, transaksi, tujuan tabungan
- `app/charts.js` — grafik SVG (donat, batang, perbandingan bulan)
- `app/views.js` — tampilan kelima halaman dan semua perhitungan
- `app/main.js` — router hash, state, dan semua interaksi
- `main.ts` — program penyerahan (Node 22, pustaka standar): menyalin `app/` + `screenshots/` dan menulis `dossier.json`
- `serve.ts` — peladen statis lokal untuk pengembangan

---

<sub>Entered on [make.fun](https://make.fun/?ref=sholaah&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
