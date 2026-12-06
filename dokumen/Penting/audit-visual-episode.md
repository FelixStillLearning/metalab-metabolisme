# Audit dan perbaikan visual episode MetaLab

Pengguna sudah menguji MetaLab secara manual di HP dari halaman awal sampai akhir. Gunakan hasil pengujian itu sebagai titik awal audit Episode 0–4.

- **Episode 0 · Pengantar Metabolisme.** Tampilan sudah membesar dan masih terasa kurang nyaman dipandang. Sebagian elemen mungkin terlalu dominan sehingga perbandingan ukuran elemen utama dan pendukung terasa timpang. Periksa tangkapan layar untuk menentukan elemen mana yang perlu diperkecil, dirapatkan, atau diberi jarak.
- **Episode 1–4.** Fokus pada tumpang tindih yang terlihat selama pengujian. Temukan adegan dan keadaan yang memicunya, tandai elemen yang saling menutupi, lalu perbaiki posisi atau ruang yang tersedia pada adegan itu.

Jika tersedia di workspace, gunakan laporan lokal `dokumen/Penting/hasil-responsivitas-mobile.md` dan tangkapan layar 1.5 f di `dokumen/Penting/bukti-responsivitas/rapikan-1.5/740x320-dipilih.png` sebagai pembanding.

## Lingkup audit

| Episode | Adegan yang harus dilihat langsung |
| --- | --- |
| **0 · Pengantar Metabolisme** | Sampul, bagan reaksi (a) dan (b) pada soal 1.5 a–f, kartu 1.6 sebelum dan saat diseret, zona pengelompokan, riwayat jawaban dan Lembar Hasil. Bandingkan ukuran struktur molekul dengan label dan rumus, kartu soal dengan bagan, serta maskot dengan balon narasi. |
| **1 · Glikolisis** | Substrat dan dua tahap, POE investasi energi dan ATP bersih, persamaan dan sisa ATP, pilihan hasil, kalimat rumpang, Lembar Hasil dan penutup. |
| **2 · Dekarboksilasi Oksidatif** | Dua piruvat, konteks aerob, ikhtisar tiga tahap, POE pelepasan karboksil dan oksidasi, perpindahan molekul serta label jumlah karbon, pengikatan KoA, kalimat rumpang, Lembar Hasil dan penutup. |
| **3 · Siklus Krebs** | Sitrat dan ikhtisar delapan tahap, label di sekitar siklus, POE karbon keluar dan jumlah putaran, pilihan air dan pembawa energi, kalimat rumpang, Lembar Hasil dan penutup. |
| **4 · Transpor Elektron** | Jalur NADH dan FADH₂, label kompleks dan pompa, pembentukan air dan ATP, komik, kedua POE, aktivitas perbandingan 1.11, Lembar Hasil dan penutup. |

Gunakan tabel sebagai panduan untuk menelusuri ulang alur yang sudah diuji pengguna. Periksa bilah kontrol, petunjuk, narasi, maskot, dan panel pengaturan pada adegan yang paling padat. Pada setiap jenis interaksi, periksa keadaan awal, opsi terpilih, umpan balik salah, serta hasil benar. Untuk **Tebak–Amati–Jelaskan (POE)**, lihat ketiga tahap dan tampilan setelah memilih alasan. Untuk seret dan lepas, cek kartu atau token saat berpindah, zona saat disorot, dan posisi akhir. Periksa awal, pertengahan, dan akhir transisi yang membawa objek melewati teks atau kontrol. Bila gangguan hanya muncul sesaat, rekam potongan singkat atau simpan beberapa bingkai berurutan.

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
2. Untuk setiap temuan, ambil gambar **seluruh viewport sebelum perbaikan**. Buat salinan beranotasi yang menandai elemen terlalu dominan di Episode 0 atau area tumpang tindih di Episode 1–4. Setelah perbaikan, ambil gambar pembanding pada ukuran layar, pilihan, keadaan narasi, dan fase animasi yang sama.
3. Pada Episode 0, ikuti urutan pandang siswa dari bagan ke pertanyaan dan aksi berikutnya. Catat elemen mana yang terasa terlalu besar dibanding konten di sekitarnya dan apa dampaknya, misalnya ilustrasi mendominasi rumus atau kartu soal menyisakan terlalu sedikit ruang untuk bagan. Pada Episode 1–4, catat elemen yang tertutup, elemen yang menutupinya, dan dampaknya pada keterbacaan atau interaksi. Periksa ilustrasi untuk mengenali lapisan yang disengaja.
4. Ukur elemen yang bermasalah dengan `getBoundingClientRect()` dan ukuran font efektif. Periksa juga titik yang menerima klik atau jatuhan pada area yang terlihat. Untuk teks atau SVG yang bertabrakan, periksa bagian yang tampil pada gambar, karena kotak elemen bisa mencakup ruang transparan. Ulangi temuan transisi dalam tempo biasa jika pertama kali ditemukan melalui `?cepat`.

Simpan bukti di `dokumen/Penting/bukti-audit-visual-episode/` per episode dan viewport. Gunakan nama yang menunjukkan keadaan, misalnya `episode-0/740x320/1.5f-jawaban-salah-sebelum.png` dan `episode-0/740x320/1.5f-jawaban-salah-sesudah.png`. Gunakan kolom berikut pada ringkasan hasil dan isi temuan yang benar-benar terlihat.

| Episode, butir, dan keadaan | Viewport, browser, mode | Elemen dan dampak | Prioritas | Sebelum | Perbaikan | Sesudah dan hasil uji |
| --- | --- | --- | --- | --- | --- | --- |
| Isi setelah reproduksi | Ukuran CSS dan mode | Sebutkan area yang tertutup atau ukuran yang timpang | Penghalang, mengganggu baca, atau kosmetik | Tautan gambar atau rekaman | Perubahan dan alasan | Tautan pembanding dan hasil |

## Urutan perbaikan

1. **Reproduksi dan dokumentasikan temuan.** Ambil bukti sebelum menyunting. Jika ada tumpang tindih yang menutup informasi penting, menghalangi ketukan, atau mengganggu seret dan lepas, tangani kasus itu terlebih dahulu.
2. **Seimbangkan ukuran di Pengantar.** Kecilkan elemen yang terbukti terlalu dominan dan bagikan kembali ruangnya sesuai kebutuhan adegan. Periksa agar bagan, rumus, label dan kartu soal tetap mudah dibaca. Pertahankan target sentuh minimal **44 × 44 piksel CSS** dan ukuran efektif **14 piksel CSS** untuk pertanyaan, opsi, narasi, dan petunjuk di HP.
3. **Perbaiki tumpang tindih yang terbukti di Episode 1–4.** Sesuaikan posisi, ruang aman, atau susunan elemen yang bertabrakan pada adegan terkait. Ubah komponen bersama hanya bila masalah yang sama terbukti di beberapa episode. Jika memindahkan zona seret, uji kesesuaian area yang terlihat dengan titik yang menerima jatuhan. Pertahankan alur belajar, ilustrasi, navigasi, serta penyimpanan jawaban.
4. **Ambil ulang bukti dan uji alur lengkap.** Periksa kembali keadaan yang bermasalah, keadaan sebelum dan sesudahnya, serta episode lain yang memakai komponen yang diubah. Jalankan tes Episode 0–4, pemutar, Lembar Hasil, penutup, dan matriks responsivitas yang sudah ada. Tambahkan pemeriksaan geometri pada tes terkait jika mampu menangkap kasus yang ditemukan. [Tes Episode 0](../../tests/e2e/episode-0.spec.ts) · [Tes pemutar](../../tests/e2e/pemutar-episode.spec.ts) · [Matriks responsivitas](../../tests/e2e/responsivitas.spec.ts)

## Kriteria selesai

- [ ] Kelima episode tercatat sudah diaudit, dengan bukti per bab dan keadaan interaksi pada matriks utama. Adegan yang lolos pemeriksaan juga tercatat.
- [ ] Bukti Pengantar menunjukkan elemen yang semula terlalu dominan dan hasil penyesuaian proporsinya. Rumus, label, pertanyaan, dan aksi berikutnya terbaca pada layar pendek.
- [ ] Setiap tumpang tindih yang terkonfirmasi di Episode 1–4 punya tangkapan layar bertanda, gambar sesudah perbaikan pada keadaan yang sama, dan hasil uji ulang. Teks, label, sasaran seret, dan tombol terlihat serta bisa dipakai, termasuk saat umpan balik tampil.
- [ ] Alur episode dapat dilanjutkan hingga hasil, layar desktop diperiksa, dan hasil tes terarah serta regresi akhir dicatat. Kasus atau perangkat yang belum bisa diverifikasi dicatat bersama alasannya.
