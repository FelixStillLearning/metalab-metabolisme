# Audit dan perbaikan visual episode MetaLab

Audit seluruh Episode 0–4 dari sampul hingga Lembar Hasil dan penutup yang tersedia. Mulai dari **Pengantar Metabolisme**. Pengguna menilai tampilannya sudah lebih besar di HP, tetapi perbandingan ukuran antara elemen besar dan kecil masih terasa timpang. Pada episode lain, pengguna juga melihat bagian yang tumpang tindih. Reproduksi dan dokumentasikan letaknya sebelum mengubah kode.

Jika tersedia di workspace, gunakan laporan lokal `dokumen/Penting/hasil-responsivitas-mobile.md` dan tangkapan layar 1.5 f di `dokumen/Penting/bukti-responsivitas/rapikan-1.5/740x320-dipilih.png` sebagai pembanding.

## Lingkup audit

| Episode | Adegan yang harus dilihat langsung |
| --- | --- |
| **0 · Pengantar Metabolisme** | Sampul, bagan reaksi (a) dan (b) pada soal 1.5 a–f, kartu 1.6 sebelum dan saat diseret, zona pengelompokan, riwayat jawaban dan Lembar Hasil. Bandingkan ukuran struktur molekul dengan label dan rumus, kartu soal dengan bagan, serta maskot dengan balon narasi. |
| **1 · Glikolisis** | Substrat dan dua tahap, POE investasi energi dan ATP bersih, persamaan dan sisa ATP, pilihan hasil, kalimat rumpang, Lembar Hasil dan penutup. |
| **2 · Dekarboksilasi Oksidatif** | Dua piruvat, konteks aerob, ikhtisar tiga tahap, POE pelepasan karboksil dan oksidasi, perpindahan molekul serta label jumlah karbon, pengikatan KoA, kalimat rumpang, Lembar Hasil dan penutup. |
| **3 · Siklus Krebs** | Sitrat dan ikhtisar delapan tahap, label di sekitar siklus, POE karbon keluar dan jumlah putaran, pilihan air dan pembawa energi, kalimat rumpang, Lembar Hasil dan penutup. |
| **4 · Transpor Elektron** | Jalur NADH dan FADH₂, label kompleks dan pompa, pembentukan air dan ATP, komik, kedua POE, aktivitas perbandingan 1.11, Lembar Hasil dan penutup. |

Di kelima pemutar, periksa bilah kontrol, petunjuk, narasi, maskot dan panel pengaturan pada adegan yang paling padat. Pada setiap jenis interaksi, ambil keadaan awal, opsi terpilih, umpan balik salah, serta hasil benar. Untuk **Tebak–Amati–Jelaskan (POE)**, lihat ketiga tahap dan tampilan setelah memilih alasan. Untuk seret dan lepas, cek kartu atau token saat berpindah, zona saat disorot, dan posisi akhir. Periksa awal, pertengahan, dan akhir transisi yang membawa objek melewati teks atau kontrol. Bila gangguan hanya muncul sesaat, rekam potongan singkat atau simpan beberapa bingkai berurutan.

## Ukuran layar

| Viewport CSS | Pemeriksaan |
| --- | --- |
| **740 × 320 dan 800 × 360 mendatar** | Jalankan Episode 0–4 dan ambil tangkapan layar di setiap bab serta keadaan interaksi di atas. Pada 740 × 320, prioritaskan narasi panjang, umpan balik dan adegan dengan beberapa objek aktif. |
| **640 × 360 dan 932 × 430 mendatar** | Periksa adegan terpadat di setiap episode, beserta semua temuan yang terdampak perubahan. Bandingkan proporsi Pengantar dan pastikan elemen tidak bertemu saat teks membungkus. |
| **320 × 568 dan 430 × 932 tegak** | Periksa ajakan **Putar HP-mu**, tautan kembali, dan Lembar Hasil kelima episode. Coba rotasi dari adegan aktif dan pastikan pilihan tetap tersedia saat kembali mendatar. |
| **1440 × 900 desktop** | Ambil pembanding awal dan akhir untuk adegan yang diubah. Periksa juga adegan terdekat jika perubahan menyentuh komponen bersama. |

Gunakan Chromium dan proyek Playwright yang sudah ada. Pada viewport yang mendukungnya, ulangi temuan dekat tepi saat layar penuh dan saat mensimulasikan area aman di kiri serta kanan. Jika perangkat tersedia, cocokkan temuan utama pada Android Chrome dan iOS Safari, terutama saat bilah browser muncul. Catat perangkat dan mode pada setiap hasil.

## Cara mengambil bukti

1. Mulai dari versi lokal saat ini sebagai pembanding. Catat rute, nama episode, bab atau butir, pilihan yang ditekan, viewport, browser, dan mode layar. Untuk keadaan singkat, simpan pula teks narasi, penanda adegan, atau waktu yang diperlukan untuk menemukan bingkai tersebut.
2. Ambil gambar **seluruh viewport** agar perbandingan ukuran dan arah pandang terlihat. Simpan salinan beranotasi bila perlu untuk menandai elemen yang bertabrakan. Gunakan gambar sebelum dan sesudah pada ukuran layar, pilihan, keadaan narasi, dan fase animasi yang sama.
3. Baca gambar sebagai siswa. Cari judul, ikuti diagram, baca petunjuk, pilih jawaban, lalu temukan langkah berikutnya. Catat jika label terlalu kecil dibanding ilustrasi, elemen dekoratif lebih menonjol daripada informasi, jarak terlalu rapat, teks terpotong, atau fokus visual tidak jelas. Bedakan tumpang tindih yang menghalangi baca atau interaksi dari lapisan yang memang bagian ilustrasi.
4. Ukur elemen yang bermasalah dengan `getBoundingClientRect()` dan ukuran font efektif. Periksa juga titik yang menerima klik atau jatuhan pada area yang terlihat. Untuk teks atau SVG yang bertabrakan, periksa bagian yang tampil pada gambar, karena kotak elemen bisa mencakup ruang transparan. Ulangi temuan transisi dalam tempo biasa jika pertama kali ditemukan melalui `?cepat`.

Simpan bukti di `dokumen/Penting/bukti-audit-visual-episode/` per episode dan viewport. Gunakan nama yang menunjukkan keadaan, misalnya `episode-0/740x320/1.5f-jawaban-salah-sebelum.png` dan `episode-0/740x320/1.5f-jawaban-salah-sesudah.png`. Gunakan kolom berikut pada ringkasan hasil dan isi temuan yang benar-benar terlihat.

| Episode, butir, dan keadaan | Viewport, browser, mode | Elemen dan dampak | Prioritas | Sebelum | Perbaikan | Sesudah dan hasil uji |
| --- | --- | --- | --- | --- | --- | --- |
| Isi setelah reproduksi | Ukuran CSS dan mode | Sebutkan area yang tertutup atau ukuran yang timpang | Penghalang, mengganggu baca, atau kosmetik | Tautan gambar atau rekaman | Perubahan dan alasan | Tautan pembanding dan hasil |

## Urutan perbaikan

1. **Audit semua episode sebelum mengubah tata letak bersama.** Kalau teks penting tertutup, tombol tidak menerima ketukan, atau seret dan lepas gagal di zona yang terlihat, prioritaskan perbaikannya. Setelah itu tangani kepadatan visual dan ketimpangan ukuran. Kerjakan Pengantar lebih dahulu untuk masalah proporsi.
2. **Seimbangkan ukuran di Pengantar.** Tentukan elemen yang perlu dilihat terlebih dahulu pada setiap adegan. Saat mengamati reaksi, beri bagan ruang dan pastikan rumus serta label dapat dibaca. Saat menjawab, buat pertanyaan dan pilihan mudah ditemukan. Sesuaikan ukuran relatif, jarak, dan ruang bungkus teks. Pertahankan target sentuh minimal **44 × 44 piksel CSS** dan ukuran efektif **14 piksel CSS** untuk pertanyaan, opsi, narasi, dan petunjuk di HP. Gunakan pelajaran dari 1.5 f soal baris status berulang dan penempatan umpan balik.
3. **Perbaiki tumpang tindih di sumbernya.** Pakai perubahan komponen bersama hanya bila masalah yang sama terbukti di beberapa episode. Untuk satu adegan, sesuaikan posisi, ruang aman, atau susunan elemen di aturan episode terkait. Jika memindahkan zona seret, uji kembali kesesuaian area yang terlihat dengan titik yang menerima jatuhan. Pertahankan alur belajar, ilustrasi, navigasi, serta penyimpanan jawaban.
4. **Ambil ulang bukti dan uji alur lengkap.** Periksa kembali keadaan yang bermasalah, keadaan sebelum dan sesudahnya, serta episode lain yang memakai komponen yang diubah. Jalankan tes Episode 0–4, pemutar, Lembar Hasil, penutup, dan matriks responsivitas yang sudah ada. Tambahkan pemeriksaan geometri pada tes terkait jika mampu menangkap kasus yang ditemukan. [Tes Episode 0](../../tests/e2e/episode-0.spec.ts) · [Tes pemutar](../../tests/e2e/pemutar-episode.spec.ts) · [Matriks responsivitas](../../tests/e2e/responsivitas.spec.ts)

## Kriteria selesai

- [ ] Kelima episode tercatat sudah diaudit, dengan bukti per bab dan keadaan interaksi pada matriks utama. Adegan yang lolos pemeriksaan juga tercatat.
- [ ] Bukti Pengantar menunjukkan perbandingan ukuran elemen utama dan pendukung sebelum dan sesudah. Rumus, label, pertanyaan, dan aksi berikutnya terbaca pada layar pendek.
- [ ] Setiap temuan yang terkonfirmasi punya pasangan tangkapan layar dan hasil uji ulang. Teks, label, sasaran seret, dan tombol tetap terlihat serta bisa dipakai, termasuk saat umpan balik tampil.
- [ ] Alur episode dapat dilanjutkan hingga hasil, layar desktop diperiksa, dan hasil tes terarah serta regresi akhir dicatat. Kasus atau perangkat yang belum bisa diverifikasi dicatat bersama alasannya.
