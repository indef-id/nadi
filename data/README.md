# Data NADI

Semua angka yang tampil di dashboard dibaca dari folder ini. Strukturnya sama dengan PANGEA. Folder ini ditulis ulang oleh `python -m pipeline.run index` (modul `pipeline/katalog_data.py`) dan hanya di-commit oleh workflow lewat pull request yang disetujui analis.

```
site/data/
├── indikator.csv        # metadata: satu baris per indikator
├── katalog.csv          # cakupan per indikator × level
├── wilayah/
│   ├── provinsi.csv     # 38 provinsi, kode BPS 2 digit
│   └── kabkota.csv      # 514 kab/kota, kode BPS 4 digit (+ kode lama sebelum pemekaran Papua 2022)
├── nilai/
│   └── <kode>.csv       # nilai satu indikator, semua level dan periode
├── ired_latest.json     # angka IRED terbaru
└── ired_history.csv     # riwayat IRED dan pilar
```

## `indikator.csv`

| Kolom | Isi |
| --- | --- |
| `kode` | Kunci indikator, sama dengan nama file di `nilai/` dan ID di `config/sources.yaml` |
| `nama`, `satuan`, `sumber`, `lisensi` | Dari `config/sources.yaml` |
| `kelompok` | Kategori tampilan: Harga & Inflasi, Pertanian & Perdesaan, Upah & Pendapatan, Konsumsi & Penjualan, Satelit & Lingkungan, Keuangan Rumah Tangga, Ekspektasi & Sentimen, Global & Komoditas (`kelompok` di `config/sources.yaml`) |
| `pilar` | Pilar IRED dari `config/ired_spec.yaml` (A · Aktivitas Riil, B · Daya Beli, C · Ekspektasi); `Pendukung` bila tidak masuk IRED; `Target triwulanan DFM` untuk target DFM |
| `arah` | `naik` (makin tinggi makin baik), `turun`, atau `netral`, dari `direction` di `ired_spec.yaml` |
| `desimal` | Jumlah angka di belakang koma saat ditampilkan |
| `level` | Level yang tersedia, dipisah titik koma: `negara;provinsi;kabkota` |
| `frekuensi` | `bulanan`, `triwulanan`, `semesteran`, `tahunan` |
| `tersedia` | `ya` bila ada file di `nilai/`, `belum` bila sumber belum siap |
| `status` | Status jalur sumber di `config/sources.yaml`: `siap`, `perlu_id`, `perlu_akses`, `manual` |
| `pangea` | Untuk harga komoditas: kode seri yang sama di PANGEA (tautan `#harga-dunia/<kode>`) |
| `padanan` | Untuk indikator regional: kode indikator nasional pembandingnya (mis. `tpt_provinsi` → `tpt_nasional`) |
| `nama_en`, `kelompok_en`, `pilar_en`, `satuan_en`, `frekuensi_en`, `sumber_en`, `catatan_en` | Terjemahan bahasa Inggris dari kolom berpadanan, untuk tampilan EN situs (`?lang=en`); dari `config/terjemahan_en.yaml`. Kosong atau sama dengan teks asli bila belum diterjemahkan. Kolom `sumber` dan `catatan` di `nilai/<kode>.csv` tetap berbahasa Indonesia |

## `nilai/<kode>.csv`

Format panjang, satu baris = satu wilayah dan satu periode:

```
kode_wilayah,nama_wilayah,level,tahun,bulan,nilai,sumber,catatan
IDN,Indonesia,negara,2026,11,3.01,"BPS, WebAPI BPS var 1709+2261 disambung dengan m-to-m var 1, y-on-y resmi var 2263, diambil 2026-12-19",
11,Aceh,provinsi,2026,11,128.92,"BPS, WebAPI BPS var 1741, diambil 2026-12-19",
3302,Banyumas,kabkota,2026,11,2.75,"BPS, WebAPI BPS var 2249, diambil 2026-12-19",
```

- `level`: `negara` (kode ISO3; `IDN` = nasional, `WLD` = dunia), `provinsi` (kode BPS 2 digit), `kabkota` (kode BPS 4 digit).
- Seri triwulanan: `bulan` = bulan pertama triwulan, `catatan` = "Triwulan I" dst. Seri semesteran: `bulan` = bulan pengamatan (Feb/Agu untuk Sakernas, Mar/Sep untuk Susenas), `catatan` = "Semester I/II". Seri tahunan: `bulan` kosong.
- Inflasi kab/kota: 150 kota IHK BPS dicocokkan ke kode kab/kota (mis. Purwokerto → 3302 Banyumas). "Kota Jakarta" adalah gabungan lima kota administrasi, kodenya `31JKT`.
- Seri dari workbook awal (sebagian CEIC) dan berlisensi `internal` tidak pernah ditulis ke sini.

Sumber tabel wilayah: Mendez, C., Abdulah, R., Arvianto, B., & Leiva, F. (2026). *Indonesia514*. https://github.com/quarcs-lab/indonesia514 (MIT).
