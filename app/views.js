// views.js — semua tampilan DompetKeluarga.
//
// Setiap fungsi mengembalikan string HTML untuk satu halaman (route hash).
// Semua angka dihitung dari data contoh di data.js ditambah perubahan yang
// dibuat pengguna di sesi ini (state): pemasukan dan anggaran yang diedit,
// serta transaksi yang ditambahkan lewat formulir. Tidak ada yang dihitung
// dari sumber luar — situs ini sepenuhnya offline.

import { KELUARGA, PEMASUKAN, KATEGORI, TRANSAKSI, TUJUAN, ACUAN } from './data.js';
import { donutChart, bandingBulan } from './charts.js';

export function rupiah(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function persen(n) {
  return (Math.round(n * 10) / 10).toLocaleString('id-ID') + '%';
}

function namaBulan(kode) {
  const [tahun, bulan] = kode.split('-');
  const nama = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return `${nama[Number(bulan) - 1]} ${tahun}`;
}

function tanggalCantik(iso) {
  const [t, b, h] = [iso.slice(8, 10), iso.slice(5, 7), iso.slice(0, 4)];
  return `${Number(t)} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(b) - 1]} ${h}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// ---- perhitungan bersama ----

export function totalPemasukan(state) {
  return state.pemasukan.reduce((a, p) => a + p.jumlah, 0);
}

export function semuaTransaksi(state) {
  return [...TRANSAKSI, ...state.transaksiTambahan];
}

export function transaksiBulan(state, bulan) {
  return semuaTransaksi(state).filter((t) => t.tanggal.startsWith(bulan));
}

export function anggaranKategori(state, id) {
  return state.anggaran[id] ?? KATEGORI.find((k) => k.id === id).anggaran;
}

export function terpakaiKategori(state, id, bulan) {
  return transaksiBulan(state, bulan)
    .filter((t) => t.kategori === id)
    .reduce((a, t) => a + t.jumlah, 0);
}

function ringkasanKategori(state, bulan) {
  return KATEGORI.map((k) => {
    const anggaran = anggaranKategori(state, k.id);
    const terpakai = terpakaiKategori(state, k.id, bulan);
    return { ...k, anggaran, terpakai, sisa: anggaran - terpakai, lebih: terpakai > anggaran };
  });
}

function kelompokDari(ringkasan) {
  const kelompok = { kebutuhan: 0, keinginan: 0, tabungan: 0 };
  for (const k of ringkasan) kelompok[k.kelompok] += k.terpakai;
  return kelompok;
}

// ---- BERANDA ----

export function viewBeranda(state) {
  const bulan = state.bulanAktif;
  const pemasukan = totalPemasukan(state);
  const ringkasan = ringkasanKategori(state, bulan);
  const totalBelanja = ringkasan.reduce((a, k) => a + k.terpakai, 0);
  const sisa = pemasukan - totalBelanja;
  const tingkatTabung = pemasukan > 0 ? (sisa / pemasukan) * 100 : 0;
  const kelompok = kelompokDari(ringkasan);
  const lewat = ringkasan.filter((k) => k.lebih);
  const hampir = ringkasan.filter((k) => !k.lebih && k.terpakai / k.anggaran >= 0.8);

  const donat = donutChart(
    ringkasan.filter((k) => k.terpakai > 0).map((k) => ({ nilai: k.terpakai, warna: k.warna })),
    totalBelanja,
    rupiah(totalBelanja),
  );
  const legenda = ringkasan.filter((k) => k.terpakai > 0).map((k) => `
    <li><span class="titik" style="background:${k.warna}"></span>${escapeHtml(k.nama)}<span class="nilai">${rupiah(k.terpakai)}</span></li>`).join('');

  const bulanLalu = '2026-10';
  const totalLalu = ringkasanKategori(state, bulanLalu).reduce((a, k) => a + k.terpakai, 0);
  const selisih = totalBelanja - totalLalu;

  const kartuPeringatan = lewat.length || hampir.length ? `
    <div class="kartu">
      <h2>Perlu perhatian</h2>
      ${lewat.map((k) => `<p class="pita bahaya" style="margin:8px 0"><strong>${escapeHtml(k.nama)} melewati anggaran</strong> — terpakai ${rupiah(k.terpakai)} dari anggaran ${rupiah(k.anggaran)} (lebih ${rupiah(k.terpakai - k.anggaran)}).</p>`).join('')}
      ${hampir.map((k) => `<p class="pita waspada" style="margin:8px 0"><strong>${escapeHtml(k.nama)} hampir habis</strong> — terpakai ${rupiah(k.terpakai)} dari ${rupiah(k.anggaran)} (${persen((k.terpakai / k.anggaran) * 100)}).</p>`).join('')}
      <p class="kecil">Periksa rinciannya di halaman <a href="#/anggaran">Anggaran</a> atau <a href="#/pengeluaran">Pengeluaran</a>.</p>
    </div>` : '';

  const tujuanRingkas = TUJUAN.map((t) => {
    const p = Math.min(100, (t.terkumpul / t.target) * 100);
    return `<div class="bar-row"><span>${escapeHtml(t.nama)}</span><span class="bar"><i style="width:${p.toFixed(1)}%"></i></span><span class="nilai">${persen(p)}</span></div>`;
  }).join('');

  return `
  <h1>Beranda — ${namaBulan(bulan)}</h1>
  <p>${escapeHtml(KELUARGA.nama)}, ${escapeHtml(KELUARGA.kota)} · ${escapeHtml(KELUARGA.anggota)}. ${escapeHtml(KELUARGA.catatan)}</p>

  <div class="grid-4">
    <div class="kartu"><div class="label">Pemasukan bulan ini</div><div class="angka-besar hijau">${rupiah(pemasukan)}</div><p class="kecil">3 sumber: 2 gaji + usaha sampingan.</p></div>
    <div class="kartu"><div class="label">Pengeluaran bulan ini</div><div class="angka-besar">${rupiah(totalBelanja)}</div><p class="kecil">${transaksiBulan(state, bulan).length} transaksi tercatat.</p></div>
    <div class="kartu"><div class="label">Sisa (belum terpakai)</div><div class="angka-besar ${sisa < 0 ? 'merah' : 'hijau'}">${rupiah(sisa)}</div><p class="kecil">${sisa < 0 ? 'Pengeluaran melebihi pemasukan bulan ini.' : 'Masih tersedia untuk ditabung atau dialihkan.'}</p></div>
    <div class="kartu"><div class="label">Tingkat tabungan</div><div class="angka-besar ${tingkatTabung >= 20 ? 'hijau' : 'kuning'}">${persen(tingkatTabung)}</div><p class="kecil">Target metode 50/30/20 adalah 20%.</p></div>
  </div>

  <div class="grid-2" style="margin-top:16px">
    <div class="kartu">
      <h2>Pengeluaran per kategori</h2>
      <div class="donut-wrap">${donat}<ul class="legenda">${legenda}</ul></div>
      <p class="kecil">Kelompok 50/30/20 bulan ini: kebutuhan ${rupiah(kelompok.kebutuhan)} · keinginan ${rupiah(kelompok.keinginan)} · tabungan ${rupiah(kelompok.tabungan)}.</p>
    </div>
    <div class="kartu">
      <h2>Banding bulan lalu</h2>
      <p>Pengeluaran ${namaBulan(bulan)} <strong>${rupiah(totalBelanja)}</strong> vs ${namaBulan(bulanLalu)} <strong>${rupiah(totalLalu)}</strong> — ${selisih >= 0 ? 'naik' : 'turun'} ${rupiah(Math.abs(selisih))} (${persen(Math.abs(selisih) / totalLalu * 100)}).</p>
      ${bandingBulan(ringkasan.map((k) => ({
        nama: k.nama,
        nilaiA: k.terpakai,
        nilaiB: terpakaiKategori(state, k.id, bulanLalu),
        teksA: rupiah(k.terpakai),
        teksB: rupiah(terpakaiKategori(state, k.id, bulanLalu)),
      })))}
    </div>
  </div>

  <div class="grid-2" style="margin-top:16px">
    ${kartuPeringatan || '<div class="kartu"><h2>Perlu perhatian</h2><p class="pita">Semua kategori masih dalam anggaran bulan ini. Pertahankan!</p></div>'}
    <div class="kartu">
      <h2>Tabungan &amp; tujuan</h2>
      ${tujuanRingkas}
      <p><a href="#/tabungan">Lihat semua tujuan &amp; kalkulator →</a></p>
    </div>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Mulai dari mana?</h2>
    <ol class="langkah">
      <li><strong><a href="#/anggaran">Anggaran</a></strong> — atur pemasukan dan batas tiap kategori dengan perencana 50/30/20.</li>
      <li><strong><a href="#/pengeluaran">Pengeluaran</a></strong> — catat setiap pengeluaran; situs menghitung sisanya otomatis.</li>
      <li><strong><a href="#/tabungan">Tabungan &amp; Tujuan</a></strong> — tentukan target dan hitung setoran bulanannya.</li>
      <li><strong><a href="#/panduan">Panduan</a></strong> — cara memakai metode 50/30/20 dan asumsi di balik angka contoh.</li>
    </ol>
  </div>`;
}

// ---- ANGGARAN ----

export function viewAnggaran(state) {
  const bulan = state.bulanAktif;
  const pemasukan = totalPemasukan(state);
  const ringkasan = ringkasanKategori(state, bulan);
  const p = state.persen;

  const barisPemasukan = state.pemasukan.map((s, i) => `
    <div><label for="gaji-${i}">${escapeHtml(s.sumber)} (Rp)</label>
    <input type="number" id="gaji-${i}" data-pemasukan="${i}" min="0" step="50000" value="${s.jumlah}"></div>`).join('');

  const slider = (id, label, nilai) => `
    <div>
      <label for="sl-${id}">${label}: <strong><span id="sl-${id}-nilai">${nilai}%</span></strong> · <span id="sl-${id}-rp">${rupiah((pemasukan * nilai) / 100)}</span></label>
      <input type="range" id="sl-${id}" data-persen="${id}" min="0" max="100" step="5" value="${nilai}">
    </div>`;

  const barisKategori = ringkasan.map((k) => `
    <tr class="${k.lebih ? 'lebih' : ''}">
      <td><span class="titik" style="background:${k.warna};display:inline-block"></span> ${escapeHtml(k.nama)}<br><small>${k.kelompok === 'kebutuhan' ? 'Kebutuhan' : k.kelompok === 'keinginan' ? 'Keinginan' : 'Tabungan'}</small></td>
      <td class="angka"><input type="number" data-anggaran="${k.id}" min="0" step="50000" value="${k.anggaran}" style="width:130px;text-align:right" aria-label="Anggaran ${escapeHtml(k.nama)}"></td>
      <td class="angka">${rupiah(k.terpakai)}</td>
      <td class="angka">${k.lebih ? '−' + rupiah(k.terpakai - k.anggaran) : rupiah(k.sisa)}</td>
      <td class="angka">${persen((k.terpakai / k.anggaran) * 100)}</td>
    </tr>`).join('');

  const totalAnggaran = ringkasan.reduce((a, k) => a + k.anggaran, 0);

  return `
  <h1>Anggaran — ${namaBulan(bulan)}</h1>
  <p>Atur pemasukan dan batas tiap kategori. Semua perubahan langsung menghitung ulang angka di halaman ini dan di Beranda. Data contoh bisa diubah sesuka Anda; perubahan tersimpan di browser Anda.</p>

  <div class="grid-2">
    <div class="kartu">
      <h2>Pemasukan bulanan</h2>
      <div class="form-grid">${barisPemasukan}</div>
      <p style="margin-top:12px">Total pemasukan: <strong>${rupiah(pemasukan)}</strong></p>
      <p class="kecil">Contoh: dua gaji + usaha sampingan. Ubah angkanya sesuai kondisi keluarga Anda.</p>
    </div>
    <div class="kartu">
      <h2>Perencana 50/30/20</h2>
      <p class="kecil">Geser pembagiannya — ketiganya selalu berjumlah 100%. Angka rupiah dihitung dari total pemasukan Anda.</p>
      ${slider('kebutuhan', 'Kebutuhan', p.kebutuhan)}
      ${slider('keinginan', 'Keinginan', p.keinginan)}
      ${slider('tabungan', 'Tabungan', p.tabungan)}
      <p id="pesan-persen" class="kecil"></p>
      <p>Alokasi ideal: kebutuhan ${rupiah((pemasukan * 50) / 100)} · keinginan ${rupiah((pemasukan * 30) / 100)} · tabungan ${rupiah((pemasukan * 20) / 100)}.</p>
    </div>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Anggaran per kategori</h2>
    <table>
      <thead><tr><th>Kategori</th><th class="angka">Anggaran (Rp)</th><th class="angka">Terpakai</th><th class="angka">Sisa</th><th class="angka">Terpakai %</th></tr></thead>
      <tbody>${barisKategori}</tbody>
    </table>
    <p style="margin-top:12px">Total anggaran: <strong>${rupiah(totalAnggaran)}</strong> dari pemasukan ${rupiah(pemasukan)} — ${totalAnggaran > pemasukan ? '<span class="merah"><strong>anggaran melebihi pemasukan; kurangi salah satu kategori.</strong></span>' : 'masih dalam pemasukan.'}</p>
    <p class="kecil">Baris berwarna merah berarti kategori itu sudah melewati anggarannya bulan ini.</p>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Cara membaca angka ini</h2>
    <p>Anggaran yang baik bukan yang paling kecil, melainkan yang bisa dijalani sebulan penuh. Kalau satu kategori selalu jebol, naikkan anggarannya dan turunkan kategori lain — jangan pura-pura anggarannya cukup. Lihat <a href="#/panduan">Panduan</a> untuk metode 50/30/20 selengkapnya.</p>
  </div>`;
}

// ---- PENGELUARAN ----

export function viewPengeluaran(state) {
  const f = state.filter;
  const bulanList = [...new Set(semuaTransaksi(state).map((t) => t.tanggal.slice(0, 7)))].sort().reverse();
  const opsiBulan = bulanList.map((b) => `<option value="${b}" ${b === f.bulan ? 'selected' : ''}>${namaBulan(b)}</option>`).join('');
  const opsiKategori = `<option value="semua">Semua kategori</option>` + KATEGORI.map((k) => `<option value="${k.id}" ${k.id === f.kategori ? 'selected' : ''}>${escapeHtml(k.nama)}</option>`).join('');

  let daftar = transaksiBulan(state, f.bulan);
  if (f.kategori !== 'semua') daftar = daftar.filter((t) => t.kategori === f.kategori);
  if (f.cari.trim()) {
    const q = f.cari.trim().toLowerCase();
    daftar = daftar.filter((t) => t.deskripsi.toLowerCase().includes(q));
  }
  daftar = [...daftar].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const total = daftar.reduce((a, t) => a + t.jumlah, 0);

  const baris = daftar.map((t) => {
    const k = KATEGORI.find((x) => x.id === t.kategori);
    return `<tr><td>${tanggalCantik(t.tanggal)}</td><td>${escapeHtml(t.deskripsi)}${t.tambahan ? ' <span class="badge">baru</span>' : ''}</td><td><span class="titik" style="background:${k.warna};display:inline-block"></span> ${escapeHtml(k.nama)}</td><td class="angka">${rupiah(t.jumlah)}</td></tr>`;
  }).join('');

  return `
  <h1>Pengeluaran — ${namaBulan(f.bulan)}</h1>
  <p>Semua pengeluaran tercatat di sini. Saring berdasarkan bulan dan kategori, cari berdasarkan nama barang atau tempat, atau tambahkan pengeluaran baru lewat formulir di bawah.</p>

  <div class="kartu">
    <div class="toolbar">
      <div><label for="fl-bulan">Bulan</label><select id="fl-bulan">${opsiBulan}</select></div>
      <div><label for="fl-kategori">Kategori</label><select id="fl-kategori">${opsiKategori}</select></div>
      <div><label for="fl-cari">Cari pengeluaran</label><input type="text" id="fl-cari" placeholder="mis. pasar, bensin, SPP" value="${escapeHtml(f.cari)}"></div>
    </div>
    <p>Menampilkan <strong>${daftar.length}</strong> transaksi · total <strong>${rupiah(total)}</strong></p>
    ${daftar.length ? `<table>
      <thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th class="angka">Jumlah</th></tr></thead>
      <tbody>${baris}</tbody>
    </table>` : '<p class="kosong">Tidak ada transaksi yang cocok dengan filter ini.</p>'}
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Tambah pengeluaran</h2>
    <form id="form-tambah">
      <div class="form-grid">
        <div><label for="tb-tanggal">Tanggal</label><input type="date" id="tb-tanggal" value="2026-11-27" required></div>
        <div><label for="tb-kategori">Kategori</label><select id="tb-kategori">${KATEGORI.map((k) => `<option value="${k.id}">${escapeHtml(k.nama)}</option>`).join('')}</select></div>
        <div><label for="tb-deskripsi">Deskripsi</label><input type="text" id="tb-deskripsi" placeholder="mis. Belanja mingguan pasar" required></div>
        <div><label for="tb-jumlah">Jumlah (Rp)</label><input type="number" id="tb-jumlah" min="1000" step="1000" placeholder="150000" required></div>
      </div>
      <p style="margin-top:14px"><button type="submit">Simpan pengeluaran</button> <span id="pesan-tambah" class="kecil" role="status"></span></p>
    </form>
    <p class="kecil">Transaksi yang Anda tambahkan tersimpan di browser ini saja (tidak dikirim ke mana pun) dan langsung mengubah total di Beranda dan Anggaran.</p>
  </div>`;
}

// ---- TABUNGAN & TUJUAN ----

export function viewTabungan(state) {
  const pemasukan = totalPemasukan(state);
  const totalTerkumpul = TUJUAN.reduce((a, t) => a + t.terkumpul, 0);
  const totalTarget = TUJUAN.reduce((a, t) => a + t.target, 0);

  const kartuTujuan = TUJUAN.map((t) => {
    const p = Math.min(100, (t.terkumpul / t.target) * 100);
    const kurang = t.target - t.terkumpul;
    return `<div class="kartu tujuan">
      <div class="tujuan-head"><h3>${escapeHtml(t.nama)}</h3><span class="badge ${p >= 100 ? '' : p >= 50 ? 'waspada' : 'abu'}">${persen(p)} tercapai</span></div>
      <p class="kecil">${escapeHtml(t.keterangan)}</p>
      <div class="bar"><i style="width:${p.toFixed(1)}%"></i></div>
      <p style="margin-top:8px">Terkumpul <strong>${rupiah(t.terkumpul)}</strong> dari target <strong>${rupiah(t.target)}</strong> — kurang <strong>${rupiah(kurang)}</strong>.</p>
      <p class="kecil">Dengan setoran ${rupiah(500000)}/bulan: ${kurang <= 0 ? 'target tercapai.' : `sekitar <strong>${Math.ceil(kurang / 500000)} bulan</strong> lagi.`}</p>
    </div>`;
  }).join('');

  const opsiTujuan = TUJUAN.map((t) => `<option value="${t.id}">${escapeHtml(t.nama)} — target ${rupiah(t.target)}</option>`).join('');

  return `
  <h1>Tabungan &amp; Tujuan</h1>
  <p>Menabung terasa lebih mudah kalau ada targetnya. Total terkumpul di semua tujuan contoh: <strong>${rupiah(totalTerkumpul)}</strong> dari total target <strong>${rupiah(totalTarget)}</strong>.</p>

  <div class="grid-2">${kartuTujuan}</div>

  <div class="kartu kalkulator" style="margin-top:16px">
    <h2>Kalkulator rencana bulanan</h2>
    <p>Berapa yang harus disisihkan tiap bulan untuk mencapai sebuah tujuan tepat waktu?</p>
    <form id="form-kalkulator">
      <div class="form-grid">
        <div><label for="kl-tujuan">Tujuan</label><select id="kl-tujuan">${opsiTujuan}</select></div>
        <div><label for="kl-bulan">Dalam berapa bulan?</label><input type="number" id="kl-bulan" min="1" max="120" value="12" required></div>
        <div><label for="kl-target">Target (Rp)</label><input type="number" id="kl-target" min="0" step="50000" value="${TUJUAN[0].target}" required></div>
        <div><label for="kl-terkumpul">Sudah terkumpul (Rp)</label><input type="number" id="kl-terkumpul" min="0" step="50000" value="${TUJUAN[0].terkumpul}" required></div>
      </div>
      <p style="margin-top:14px"><button type="submit">Hitung setoran bulanan</button></p>
    </form>
    <p id="hasil-kalkulator" class="hasil-kalk" role="status">Setoran bulanan: ${rupiah(Math.ceil((TUJUAN[0].target - TUJUAN[0].terkumpul) / 12 / 1000) * 1000)} selama 12 bulan.</p>
    <p class="kecil">Itu ${persen(((TUJUAN[0].target - TUJUAN[0].terkumpul) / 12 / pemasukan) * 100)} dari pemasukan bulanan contoh (${rupiah(pemasukan)}). Kalau angkanya terasa berat, perpanjang waktunya atau kecilkan targetnya — kalkulator menghitung ulang setiap kali Anda mengubah angka.</p>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Urutan menabung yang masuk akal</h2>
    <ol class="langkah">
      <li><strong>Dana darurat dulu</strong> — 3x pengeluaran kebutuhan pokok (${rupiah(ACUAN.kebutuhanPokokContoh)} × 3 ≈ ${rupiah(ACUAN.kebutuhanPokokContoh * 3)}) sebelum mengejar tujuan lain.</li>
      <li><strong>Pisahkan rekeningnya</strong> — tabungan yang tercampur dengan uang belanja hampir selalu terpakai.</li>
      <li><strong>Otomatiskan di awal bulan</strong> — pindahkan setoran begitu gaji masuk, bukan dari sisa akhir bulan.</li>
    </ol>
  </div>`;
}

// ---- PANDUAN & METODOLOGI ----

export function viewPanduan() {
  return `
  <h1>Panduan &amp; Metodologi</h1>
  <p>Semua yang dipakai situs ini untuk menghitung — metodenya, asumsi angkanya, dan dari mana angka acuan berasal. Tidak ada yang disembunyikan di balik layar.</p>

  <div class="kartu">
    <h2>Metode 50/30/20</h2>
    <p>Metode ini membagi pemasukan setelah pajak menjadi tiga kelompok:</p>
    <ul class="daftar">
      <li><strong>50% — Kebutuhan:</strong> hal yang wajib dibayar supaya rumah tangga berjalan: makan, kontrakan, listrik-air, transportasi, pendidikan, kesehatan.</li>
      <li><strong>30% — Keinginan:</strong> hal yang membuat hidup menyenangkan tapi bisa ditunda: makan di luar, hiburan, langganan, belanja pakaian.</li>
      <li><strong>20% — Tabungan &amp; pelunasan utang:</strong> dana darurat, tabungan tujuan, dan cicilan utang konsumtif.</li>
    </ul>
    <p>Ini patokan awal, bukan hukum. Di Jakarta dengan UMP sekitar Rp5,4 juta, kebutuhan sering makan lebih dari 50% — itu wajar. Yang penting: tabungan tidak boleh nol, dan setiap kelompok punya batas yang Anda tulis sendiri di halaman <a href="#/anggaran">Anggaran</a>.</p>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Cara memakai situs ini</h2>
    <ol class="langkah">
      <li><strong>Catat pemasukan sebenarnya</strong> di halaman Anggaran — gaji bersih (setelah potongan), bukan gaji kotor.</li>
      <li><strong>Tetapkan batas tiap kategori</strong> berdasarkan pengeluaran 1–2 bulan terakhir, bukan berdasarkan harapan.</li>
      <li><strong>Catat setiap pengeluaran</strong> di halaman Pengeluaran, sekecil apa pun. Anggaran yang tidak dicatat hanya tebakan.</li>
      <li><strong>Periksa Beranda tiap akhir pekan</strong> — kategori yang berwarna merah sudah melewati batasnya.</li>
      <li><strong>Revisi tiap awal bulan</strong> — anggaran yang selalu jebol berarti anggarannya yang salah, bukan Anda.</li>
    </ol>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Asumsi di balik angka contoh</h2>
    <ul class="daftar">
      <li>Semua transaksi, gaji, dan tujuan adalah <strong>data contoh (ilustrasi)</strong> untuk keluarga fiktif "Keluarga Pratama" di Jakarta Timur: 2 dewasa + 2 anak. Bukan data keuangan siapa pun.</li>
      <li>Pemasukan contoh Rp14.500.000/bulan: gaji ayah Rp8.500.000, gaji ibu Rp4.200.000, usaha sampingan Rp1.800.000.</li>
      <li>Anggaran contoh memakai pembagian 50/30/20 dari pemasukan itu: kebutuhan ±Rp7.250.000, keinginan ±Rp4.350.000, tabungan ±Rp2.900.000.</li>
      <li>Transaksi Oktober 2026 diringkas per kategori agar perbandingan antar-bulan tetap bisa dibaca; transaksi November 2026 ditulis satu per satu.</li>
      <li>Dana darurat ditargetkan 3x pengeluaran kebutuhan pokok (±Rp9.200.000 × 3 = ±Rp27.600.000); contoh memakai target bulat Rp25.000.000.</li>
    </ul>
  </div>

  <div class="kartu" style="margin-top:16px">
    <h2>Sumber angka acuan</h2>
    <ul class="daftar">
      <li><strong>UMP DKI Jakarta 2025: Rp5.396.761</strong> — ${escapeHtml(ACUAN.umpJakarta2025Sumber)}. Angka UMP 2026 ditetapkan pemerintah provinsi pada akhir tahun; periksa keputusan gubernur terbaru sebelum memakai angka itu sebagai patokan.</li>
      <li><strong>Metode 50/30/20</strong> — dipopulerkan oleh Elizabeth Warren &amp; Amelia Warren Tyagi dalam buku <em>All Your Worth: The Ultimate Lifetime Money Plan</em> (2005).</li>
      <li><strong>Dana darurat 3–6 bulan pengeluaran</strong> — patokan umum perencana keuangan; situs ini memakai 3 bulan karena contoh keluarganya berpenghasilan ganda.</li>
    </ul>
    <p class="kecil">Situs ini bukan penasihat keuangan berlisensi dan tidak memberi saran investasi. Untuk utang besar atau kondisi keuangan yang rumit, konsultasikan dengan perencana keuangan berlisensi.</p>
  </div>`;
}
