// main.js — penggerak DompetKeluarga.
//
// Hash router (#/, #/anggaran, #/pengeluaran, #/tabungan, #/panduan),
// state sesi (pemasukan & anggaran yang diedit, transaksi tambahan), dan
// semua interaksi: filter, formulir tambah pengeluaran, slider 50/30/20,
// kalkulator tabungan. Perubahan pengguna disimpan di localStorage browser
// sendiri dan tidak pernah dikirim ke mana pun — situs ini offline.

import { PEMASUKAN, KATEGORI, TUJUAN } from './data.js';
import { rupiah, totalPemasukan, viewBeranda, viewAnggaran, viewPengeluaran, viewTabungan, viewPanduan } from './views.js';

const app = document.getElementById('app');
const KUNCI_SIMPAN = 'dompetkeluarga-v1';

// ---- state ----

function muatSimpanan() {
  try {
    const mentah = localStorage.getItem(KUNCI_SIMPAN);
    if (!mentah) return null;
    const data = JSON.parse(mentah);
    if (!data || typeof data !== 'object') return null;
    return data;
  } catch {
    return null;
  }
}

const simpanan = muatSimpanan() || {};

const state = {
  bulanAktif: '2026-11',
  pemasukan: (simpanan.pemasukan || PEMASUKAN).map((p) => ({ ...p })),
  anggaran: { ...(simpanan.anggaran || {}) },
  persen: { kebutuhan: 50, keinginan: 30, tabungan: 20, ...(simpanan.persen || {}) },
  transaksiTambahan: simpanan.transaksiTambahan || [],
  filter: { bulan: '2026-11', kategori: 'semua', cari: '' },
};

function simpanState() {
  try {
    localStorage.setItem(KUNCI_SIMPAN, JSON.stringify({
      pemasukan: state.pemasukan,
      anggaran: state.anggaran,
      persen: state.persen,
      transaksiTambahan: state.transaksiTambahan,
    }));
  } catch {
    // Penyimpanan penuh atau diblokir: situs tetap jalan, hanya perubahan
    // sesi ini yang tidak bertahan. Bukan kesalahan fatal.
  }
}

// ---- router ----

const RUTE = {
  '/': viewBeranda,
  '/anggaran': viewAnggaran,
  '/pengeluaran': viewPengeluaran,
  '/tabungan': viewTabungan,
  '/panduan': viewPanduan,
};

function ruteAktif() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return RUTE[hash] ? hash : '/';
}

function render() {
  const rute = ruteAktif();
  const tampilkan = RUTE[rute];
  app.innerHTML = tampilkan(state);
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('aktif', a.getAttribute('data-route') === rute.slice(1) || (rute === '/' && a.getAttribute('data-route') === 'beranda'));
  });
  pasangInteraksi(rute);
  window.scrollTo(0, 0);
}

// ---- interaksi per halaman ----

function pasangInteraksi(rute) {
  if (rute === '/anggaran') pasangAnggaran();
  if (rute === '/pengeluaran') pasangPengeluaran();
  if (rute === '/tabungan') pasangTabungan();
}

function pasangAnggaran() {
  // Edit pemasukan: ubah angka, simpan, hitung ulang.
  app.querySelectorAll('[data-pemasukan]').forEach((input) => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.pemasukan);
      const nilai = Math.max(0, Number(input.value) || 0);
      state.pemasukan[i].jumlah = nilai;
      simpanState();
      render();
    });
  });

  // Edit anggaran per kategori.
  app.querySelectorAll('[data-anggaran]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.dataset.anggaran;
      state.anggaran[id] = Math.max(0, Number(input.value) || 0);
      simpanState();
      render();
    });
  });

  // Slider 50/30/20: menggeser satu slider mengambil selisihnya dari dua
  // yang lain secara proporsional, supaya total tetap 100%.
  app.querySelectorAll('[data-persen]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const id = slider.dataset.persen;
      const nilaiBaru = Number(slider.value);
      const lain = Object.keys(state.persen).filter((k) => k !== id);
      const totalLainLama = lain.reduce((a, k) => a + state.persen[k], 0);
      const sisa = 100 - nilaiBaru;
      state.persen[id] = nilaiBaru;
      if (totalLainLama > 0) {
        lain.forEach((k) => {
          state.persen[k] = Math.round((state.persen[k] / totalLainLama) * sisa);
        });
        // Koreksi pembulatan agar total persis 100.
        const total = state.persen.kebutuhan + state.persen.keinginan + state.persen.tabungan;
        if (total !== 100) state.persen[lain[0]] += 100 - total;
      } else {
        state.persen[lain[0]] = sisa;
        state.persen[lain[1]] = 0;
      }
      const pemasukan = totalPemasukan(state);
      Object.keys(state.persen).forEach((k) => {
        const el = document.getElementById(`sl-${k}`);
        const labelNilai = document.getElementById(`sl-${k}-nilai`);
        const labelRp = document.getElementById(`sl-${k}-rp`);
        if (el) el.value = state.persen[k];
        if (labelNilai) labelNilai.textContent = `${state.persen[k]}%`;
        if (labelRp) labelRp.textContent = rupiah((pemasukan * state.persen[k]) / 100);
      });
      simpanState();
    });
    slider.addEventListener('change', () => { simpanState(); render(); });
  });
}

function pasangPengeluaran() {
  const bulan = document.getElementById('fl-bulan');
  const kategori = document.getElementById('fl-kategori');
  const cari = document.getElementById('fl-cari');

  bulan.addEventListener('change', () => { state.filter.bulan = bulan.value; render(); });
  kategori.addEventListener('change', () => { state.filter.kategori = kategori.value; render(); });
  cari.addEventListener('input', () => { state.filter.cari = cari.value; render(); });
  // Mengetik memicu render ulang; kembalikan fokus ke kotak cari supaya
  // pengguna bisa terus mengetik tanpa mengklik lagi.
  if (state.filter.cari) {
    const kotak = document.getElementById('fl-cari');
    if (kotak) { kotak.focus(); kotak.setSelectionRange(kotak.value.length, kotak.value.length); }
  }

  const form = document.getElementById('form-tambah');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const tanggal = document.getElementById('tb-tanggal').value;
    const kat = document.getElementById('tb-kategori').value;
    const deskripsi = document.getElementById('tb-deskripsi').value.trim();
    const jumlah = Number(document.getElementById('tb-jumlah').value);
    const pesan = document.getElementById('pesan-tambah');
    if (!tanggal || !deskripsi || !(jumlah > 0)) {
      pesan.textContent = 'Lengkapi tanggal, deskripsi, dan jumlah (lebih dari 0).';
      return;
    }
    state.transaksiTambahan.push({ tanggal, kategori: kat, deskripsi, jumlah, tambahan: true });
    simpanState();
    pesan.textContent = `Tersimpan: ${deskripsi} — ${rupiah(jumlah)}.`;
    form.reset();
    document.getElementById('tb-tanggal').value = '2026-11-27';
    render();
    const pesanBaru = document.getElementById('pesan-tambah');
    if (pesanBaru) pesanBaru.textContent = `Tersimpan: ${deskripsi} — ${rupiah(jumlah)}.`;
  });
}

function pasangTabungan() {
  const form = document.getElementById('form-kalkulator');
  const pilih = document.getElementById('kl-tujuan');
  const target = document.getElementById('kl-target');
  const terkumpul = document.getElementById('kl-terkumpul');
  const bulan = document.getElementById('kl-bulan');
  const hasil = document.getElementById('hasil-kalkulator');

  function hitung() {
    const t = Number(target.value) || 0;
    const s = Number(terkumpul.value) || 0;
    const b = Math.max(1, Number(bulan.value) || 1);
    const kurang = Math.max(0, t - s);
    const perBulan = Math.ceil(kurang / b / 1000) * 1000;
    hasil.textContent = kurang === 0
      ? 'Target sudah tercapai — tidak perlu setoran lagi.'
      : `Setoran bulanan: ${rupiah(perBulan)} selama ${b} bulan (total kurang ${rupiah(kurang)}).`;
  }

  pilih.addEventListener('change', () => {
    const tujuan = TUJUAN.find((t) => t.id === pilih.value);
    if (tujuan) {
      target.value = tujuan.target;
      terkumpul.value = tujuan.terkumpul;
    }
    hitung();
  });
  [target, terkumpul, bulan].forEach((el) => el.addEventListener('input', hitung));
  form.addEventListener('submit', (e) => { e.preventDefault(); hitung(); });
}

window.addEventListener('hashchange', render);
render();
