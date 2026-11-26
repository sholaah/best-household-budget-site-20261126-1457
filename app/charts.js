// charts.js — grafik SVG yang digambar tangan, tanpa library.
// Semua grafik dibuat sebagai string SVG dari data angka, sehingga bisa
// dirender di halaman mana pun tanpa JavaScript tambahan di luar modul ini.

// Donat: potongan-potongan kategori dengan label tengah berupa total.
export function donutChart(bagian, total, labelTengah) {
  const r = 78;
  const lingkar = 2 * Math.PI * r;
  let offset = 0.25; // mulai dari atas
  const potongan = bagian.map((b) => {
    const porsi = total > 0 ? b.nilai / total : 0;
    const garis = `${lingkar * porsi} ${lingkar * (1 - porsi)}`;
    const rotasi = offset * 360;
    offset += porsi;
    return `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${b.warna}" stroke-width="34" stroke-dasharray="${garis}" transform="rotate(${rotasi - 90} 100 100)" />`;
  }).join('');
  return `<svg viewBox="0 0 200 200" width="200" height="200" role="img" aria-label="Diagram donat pengeluaran per kategori">
    <circle cx="100" cy="100" r="${r}" fill="none" stroke="#e7e5e4" stroke-width="34" />
    ${potongan}
    <text x="100" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="#1c1917">${labelTengah}</text>
    <text x="100" y="116" text-anchor="middle" font-size="11" fill="#57534e">total terpakai</text>
  </svg>`;
}

// Batang horizontal: satu baris per kategori, panjang sebanding nilainya.
export function barChart(bagian, maksimum) {
  const baris = bagian.map((b) => {
    const persen = maksimum > 0 ? Math.min(100, (b.nilai / maksimum) * 100) : 0;
    return `<div class="bar-row"><span>${b.nama}</span><span class="bar${b.lebih ? ' lebih' : ''}"><i style="width:${persen.toFixed(1)}%"></i></span><span class="nilai">${b.teks}</span></div>`;
  }).join('');
  return `<div>${baris}</div>`;
}

// Perbandingan dua bulan: pasangan batang berdampingan per kategori.
export function bandingBulan(bagian) {
  const maks = Math.max(1, ...bagian.flatMap((b) => [b.nilaiA, b.nilaiB]));
  const baris = bagian.map((b) => {
    const pa = (b.nilaiA / maks) * 100;
    const pb = (b.nilaiB / maks) * 100;
    return `<div class="bar-row"><span>${b.nama}</span><span>
      <span class="bar" style="margin-bottom:4px"><i style="width:${pa.toFixed(1)}%;background:#15803d"></i></span>
      <span class="bar"><i style="width:${pb.toFixed(1)}%;background:#d6d3d1"></i></span>
    </span><span class="nilai">${b.teksA}<br><span style="color:#57534e">${b.teksB}</span></span></div>`;
  }).join('');
  return `<div>${baris}
    <p class="kecil" style="margin-top:10px"><span class="titik" style="background:#15803d;display:inline-block"></span> November 2026 &nbsp; <span class="titik" style="background:#d6d3d1;display:inline-block"></span> Oktober 2026</p></div>`;
}
