// Data contoh (ilustrasi) untuk DompetKeluarga.
//
// Semua angka di sini adalah CONTOH untuk satu keluarga fiktif di Jakarta —
// "Keluarga Pratama": dua orang dewasa bekerja, dua anak (8 dan 5 tahun),
// tinggal di rumah kontrakan di Jakarta Timur. Angka-angka ini sengaja
// dibuat realistis, bukan data keuangan siapa pun, dan bukan saran keuangan
// personal. Pengguna bisa mengubah pemasukan dan anggaran di halaman Anggaran;
// transaksi yang ditambahkan lewat formulir hanya tersimpan di browser sendiri.

export const KELUARGA = {
  nama: 'Keluarga Pratama',
  kota: 'Jakarta Timur',
  anggota: '2 dewasa + 2 anak (8 dan 5 tahun)',
  bulanAktif: '2026-11',
  catatan: 'Semua angka di bawah ini adalah data contoh (ilustrasi).',
};

// Pemasukan bulanan (Rp) untuk bulan aktif.
export const PEMASUKAN = [
  { sumber: 'Gaji — Ayah (staf administrasi)', jumlah: 8500000 },
  { sumber: 'Gaji — Ibu (guru honorer)', jumlah: 4200000 },
  { sumber: 'Usaha sampingan (jualan online)', jumlah: 1800000 },
];

// Kategori anggaran. "kelompok" dipakai perencana 50/30/20:
// kebutuhan = 50%, keinginan = 30%, tabungan = 20% dari pemasukan.
export const KATEGORI = [
  { id: 'makan', nama: 'Makan & dapur', kelompok: 'kebutuhan', anggaran: 3200000, warna: '#15803d' },
  { id: 'transport', nama: 'Transportasi', kelompok: 'kebutuhan', anggaran: 1200000, warna: '#0e7490' },
  { id: 'rumah', nama: 'Kontrakan & listrik-air', kelompok: 'kebutuhan', anggaran: 2800000, warna: '#1d4ed8' },
  { id: 'pendidikan', nama: 'Pendidikan anak', kelompok: 'kebutuhan', anggaran: 1500000, warna: '#6d28d9' },
  { id: 'kesehatan', nama: 'Kesehatan', kelompok: 'kebutuhan', anggaran: 500000, warna: '#be185d' },
  { id: 'hiburan', nama: 'Hiburan & langganan', kelompok: 'keinginan', anggaran: 600000, warna: '#b45309' },
  { id: 'makan-luar', nama: 'Makan di luar', kelompok: 'keinginan', anggaran: 800000, warna: '#ca8a04' },
  { id: 'belanja', nama: 'Belanja & pakaian', kelompok: 'keinginan', anggaran: 900000, warna: '#0f766e' },
  { id: 'tabungan', nama: 'Tabungan & dana darurat', kelompok: 'tabungan', anggaran: 2900000, warna: '#14532d' },
];

// Transaksi contoh bulan November 2026 (bulan aktif) dan Oktober 2026
// (untuk perbandingan antar-bulan). Tanggal dalam format ISO.
export const TRANSAKSI = [
  // --- November 2026 ---
  { tanggal: '2026-11-01', kategori: 'makan', deskripsi: 'Belanja mingguan pasar tradisional', jumlah: 385000 },
  { tanggal: '2026-11-01', kategori: 'rumah', deskripsi: 'Bayar kontrakan November', jumlah: 2200000 },
  { tanggal: '2026-11-02', kategori: 'transport', deskripsi: 'Bensin motor (2x isi)', jumlah: 120000 },
  { tanggal: '2026-11-03', kategori: 'pendidikan', deskripsi: 'SPP anak pertama', jumlah: 650000 },
  { tanggal: '2026-11-04', kategori: 'makan', deskripsi: 'Belanja supermarket (beras, minyak, telur)', jumlah: 412000 },
  { tanggal: '2026-11-05', kategori: 'hiburan', deskripsi: 'Langganan streaming film', jumlah: 149000 },
  { tanggal: '2026-11-06', kategori: 'makan-luar', deskripsi: 'Makan malam keluarga di warteg langganan', jumlah: 98000 },
  { tanggal: '2026-11-07', kategori: 'transport', deskripsi: 'Ojek online ke kantor (seminggu)', jumlah: 145000 },
  { tanggal: '2026-11-08', kategori: 'makan', deskripsi: 'Belanja mingguan pasar tradisional', jumlah: 356000 },
  { tanggal: '2026-11-09', kategori: 'kesehatan', deskripsi: 'Obat flu & vitamin anak', jumlah: 87000 },
  { tanggal: '2026-11-10', kategori: 'pendidikan', deskripsi: 'SPP anak kedua + les renang', jumlah: 720000 },
  { tanggal: '2026-11-11', kategori: 'belanja', deskripsi: 'Seragam sekolah anak pertama', jumlah: 285000 },
  { tanggal: '2026-11-12', kategori: 'makan', deskripsi: 'Belanja supermarket (daging, sayur, buah)', jumlah: 468000 },
  { tanggal: '2026-11-13', kategori: 'transport', deskripsi: 'Bensin motor', jumlah: 60000 },
  { tanggal: '2026-11-14', kategori: 'makan-luar', deskripsi: 'Jajan akhir pekan (bakso & es teh)', jumlah: 76000 },
  { tanggal: '2026-11-15', kategori: 'makan', deskripsi: 'Belanja mingguan pasar tradisional', jumlah: 341000 },
  { tanggal: '2026-11-16', kategori: 'rumah', deskripsi: 'Token listrik 200 ribu', jumlah: 200000 },
  { tanggal: '2026-11-17', kategori: 'hiburan', deskripsi: 'Tiket bioskop keluarga (4 orang)', jumlah: 180000 },
  { tanggal: '2026-11-18', kategori: 'makan', deskripsi: 'Belanja supermarket (susu, roti, camilan)', jumlah: 296000 },
  { tanggal: '2026-11-19', kategori: 'transport', deskripsi: 'Ojek online ke kantor (seminggu)', jumlah: 152000 },
  { tanggal: '2026-11-20', kategori: 'belanja', deskripsi: 'Sepatu sekolah anak kedua', jumlah: 245000 },
  { tanggal: '2026-11-21', kategori: 'makan-luar', deskripsi: 'Makan siang di mal setelah belanja', jumlah: 214000 },
  { tanggal: '2026-11-22', kategori: 'makan', deskripsi: 'Belanja mingguan pasar tradisional', jumlah: 372000 },
  { tanggal: '2026-11-23', kategori: 'rumah', deskripsi: 'Tagihan air PDAM', jumlah: 135000 },
  { tanggal: '2026-11-24', kategori: 'kesehatan', deskripsi: 'Periksa gigi anak pertama', jumlah: 150000 },
  { tanggal: '2026-11-25', kategori: 'transport', deskripsi: 'Bensin motor + servis ringan', jumlah: 210000 },
  { tanggal: '2026-11-26', kategori: 'makan', deskripsi: 'Belanja supermarket (stok akhir bulan)', jumlah: 388000 },
  { tanggal: '2026-11-27', kategori: 'tabungan', deskripsi: 'Setoran ke dana darurat', jumlah: 2900000 },
  // --- Oktober 2026 (untuk perbandingan) ---
  { tanggal: '2026-10-05', kategori: 'makan', deskripsi: 'Belanja bulanan Oktober', jumlah: 2950000 },
  { tanggal: '2026-10-05', kategori: 'rumah', deskripsi: 'Kontrakan + listrik + air Oktober', jumlah: 2535000 },
  { tanggal: '2026-10-12', kategori: 'transport', deskripsi: 'Transportasi Oktober', jumlah: 980000 },
  { tanggal: '2026-10-12', kategori: 'pendidikan', deskripsi: 'SPP & les Oktober', jumlah: 1420000 },
  { tanggal: '2026-10-18', kategori: 'kesehatan', deskripsi: 'Berobat & obat Oktober', jumlah: 310000 },
  { tanggal: '2026-10-20', kategori: 'hiburan', deskripsi: 'Hiburan & langganan Oktober', jumlah: 520000 },
  { tanggal: '2026-10-22', kategori: 'makan-luar', deskripsi: 'Makan di luar Oktober', jumlah: 640000 },
  { tanggal: '2026-10-25', kategori: 'belanja', deskripsi: 'Belanja & pakaian Oktober', jumlah: 1130000 },
  { tanggal: '2026-10-27', kategori: 'tabungan', deskripsi: 'Setoran tabungan Oktober', jumlah: 2600000 },
];

// Tujuan tabungan contoh (Rp).
export const TUJUAN = [
  { id: 'darurat', nama: 'Dana darurat', target: 25000000, terkumpul: 14200000, keterangan: 'Target 3x pengeluaran bulanan kebutuhan pokok.' },
  { id: 'pendidikan', nama: 'Pendidikan anak', target: 10000000, terkumpul: 3750000, keterangan: 'Biaya masuk sekolah & buku tahun ajaran baru.' },
  { id: 'liburan', nama: 'Liburan keluarga', target: 6000000, terkumpul: 2100000, keterangan: 'Liburan ke Yogyakarta, 4 orang, 3 hari 2 malam.' },
  { id: 'motor', nama: 'Ganti motor lama', target: 18000000, terkumpul: 2400000, keterangan: 'Motor bebek baru, dibeli tunai tanpa cicilan.' },
];

// Angka acuan yang dipakai di halaman Panduan. Semua berlabel sumbernya.
export const ACUAN = {
  umpJakarta2025: 5396761,
  umpJakarta2025Sumber: 'Keputusan Gubernur DKI Jakarta No. 830/2024 — UMP DKI Jakarta 2025',
  kebutuhanPokokContoh: 9200000,
};
