/* Bahasa situs NADI (ID/EN).
   Urutan: ?lang=en|id di alamat (bisa dibagikan) > pilihan tersimpan di peramban > bahasa Indonesia.
   Dimuat di <head> sebelum isi halaman, supaya teks bahasa lain tidak sempat berkedip.

   Cara menandai teks di HTML:
   - Blok berpasangan: <p data-l="id">…</p><p data-l="en">…</p> (yang bukan bahasa aktif disembunyikan).
   - Teks pendek: data-en="…" mengganti isi teks elemen; data-en-<atribut>="…" mengganti atribut
     (mis. data-en-aria-label, data-en-title). <html data-title-en="…"> untuk judul tab.
   Di skrip halaman: T('teks Indonesia', 'English text'), tr(baris, 'nama') untuk kolom *_en indikator.csv,
   LOC untuk format angka, BULAN untuk nama bulan, gen(teks) untuk teks yang dibangkitkan pipeline
   (label simulasi, catatan IRED, peringatan, keterangan proyeksi dan analisis spasial; teks yang belum
   dikenal tetap bahasa Indonesia, jadi tambahkan pola di POLA bila publish.py/projection_var.py berubah).
   Elemen yang isinya ditulis ulang skrip halaman memakai pasangan data-l, bukan data-en. */
(() => {
  const q = new URLSearchParams(location.search).get('lang');
  let simpan = null;
  try { simpan = localStorage.getItem('nadi-lang'); } catch (e) { /* mode privat */ }
  const lang = q === 'en' || q === 'id' ? q : simpan === 'en' ? 'en' : 'id';
  try { if (q === 'en' || q === 'id') localStorage.setItem('nadi-lang', q); } catch (e) { /* abaikan */ }
  const EN = lang === 'en';
  document.documentElement.lang = lang;
  Object.assign(window, {
    LANG: lang, EN, LOC: EN ? 'en-US' : 'id-ID',
    T: (id, en) => (EN ? en : id),
    tr: (row, kolom) => (EN && row?.[kolom + '_en']) || row?.[kolom] || '',
    BULAN: EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
              : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  });
  // Teks bentukan pipeline di JSON (pipeline/publish.py, analysis/*.py, status_rilis di config/ired_spec.yaml).
  // Pola yang tidak dikenal tetap tampil dalam bahasa Indonesia; tambahkan polanya di sini bila teks sumber berubah.
  const POLA = [
    [/^Simulasi$/, 'Simulation'],
    [/^Angka IRED ini placeholder\/simulasi untuk uji tampilan: komponen belum lengkap \(sebagian Pilar A dan C belum ada datanya\) dan bobot masih usulan\. Tidak untuk dikutip\.$/,
      'These IRED figures are a placeholder/simulation for testing the display: components are incomplete (part of Pillars A and C have no data yet) and the weights are still proposals. Not for citation.'],
    [/^Basis rata-rata 2019 = 100\. Bobot pilar masih usulan \(Concept Note IRED v0\.1\)\.$/, 'Base: 2019 average = 100. Pillar weights are still proposals (IRED Concept Note v0.1).'],
    [/^Perubahan IRED bulan terakhir \((.+) poin\) melebihi 3 simpangan baku historis$/, "Last month's IRED change ($1 points) exceeds 3 historical standard deviations"],
    [/^Pilar (\w) \((.+)\) belum punya komponen dengan data$/, 'Pillar $1 ($2) has no component with data yet'],
    [/^Komponen MVP belum tersedia: /, 'MVP components not yet available: '],
    [/^Komponen tertinggal lebih dari 3 bulan dari bulan rilis: /, 'Components lagging more than 3 months behind the release month: '],
    [/^Masih memakai workbook awal \(sebagian CEIC, berlisensi\) untuk: /, 'Still using the initial workbook (partly CEIC, licensed) for: '],
    [/^transparan \(Conference Board\)/, 'transparent (Conference Board)'], [/; DFM tersedia$/, '; DFM available'],
    [/ atas pertumbuhan bulanan pilar /, ' on the monthly growth of pillars '], [/ \(pilar lain belum punya data cukup\)/, ' (other pillars lack enough data)'],
    [/; IRED dirangkai dari proyeksi pilar dengan bobot IRED$/, '; IRED assembled from the pillar projections with the IRED weights'],
    [/^simulasi ([\d.]+) jalur dengan residual bootstrap$/, (m, n) => `simulation of ${n.replace(/\./g, ',')} paths with bootstrapped residuals`],
    [/^Keluaran model statistik sederhana, bukan prakiraan resmi INDEF\.$/, 'Output of a simple statistical model, not an official INDEF forecast.'],
    [/^konvergensi \(provinsi tertinggal tumbuh lebih cepat\)$/, 'convergence (lagging provinces grow faster)'], [/^divergensi$/, 'divergence'],
  ];
  window.gen = s => (!EN || typeof s !== 'string' ? s : POLA.reduce((t, [re, to]) => t.replace(re, to), s));

  const css = document.createElement('style');
  css.textContent = 'html[lang=en] [data-l=id],html:not([lang=en]) [data-l=en]{display:none!important}'
    + '.lang{display:inline-flex;gap:2px;background:rgba(255,255,255,.12);border-radius:9px;padding:3px;margin-left:6px}'
    + '.lang button{border:0;background:transparent;color:#DCE5F5;font:600 12px Inter,system-ui,sans-serif;padding:5px 9px;border-radius:7px;cursor:pointer}'
    + '.lang button[aria-pressed=true]{background:#fff;color:#0B3B8C}'
    + '.lang button:focus-visible{outline:2px solid #FFFF00;outline-offset:1px}';
  document.head.appendChild(css);

  function terapkan() {
    if (EN) {
      if (document.documentElement.dataset.titleEn) document.title = document.documentElement.dataset.titleEn;
      document.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
      document.querySelectorAll('*').forEach(el => {
        for (const a of [...el.attributes]) if (a.name.startsWith('data-en-')) el.setAttribute(a.name.slice(8), a.value);
      });
    }
    // tombol ID/EN di akhir navigasi utama
    const nav = document.querySelector('nav[data-nav]');
    if (!nav) return;
    const box = document.createElement('span');
    box.className = 'lang'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', EN ? 'Language' : 'Bahasa');
    box.innerHTML = ['id', 'en'].map(l => `<button type="button" lang="${l}" data-lang="${l}" aria-pressed="${l === lang}" title="${l === 'id' ? 'Bahasa Indonesia' : 'English'}">${l.toUpperCase()}</button>`).join('');
    box.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (b.dataset.lang === lang) return;
      const u = new URL(location.href); u.searchParams.set('lang', b.dataset.lang); location.href = u.toString();
    });
    nav.appendChild(box);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', terapkan); else terapkan();
})();
