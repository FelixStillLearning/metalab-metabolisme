# Audit sumber audio Episode 1

Diperiksa 9 November 2026. Catatan ini mencakup suara pilihan tim yang sebelumnya belum memiliki bukti sumber lengkap. Audio tidak diganti dalam audit ini. Ketentuan audio pihak ketiga tetap mengikuti pemiliknya.

| Berkas (OGG dan MP3) | Pembuat / sumber asli                                                                                                                                                  | Status                                                                                |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `ketuk`              | Luckius, `paper_sound_-_1.mp3`, [Various Paper Sound Effects](https://opengameart.org/content/various-paper-sound-effects)                                             | CC0-1.0 terverifikasi                                                                 |
| `tepat`              | Metadata berkas tim: Jam FX, `correct-bell-twinkle-jam-fx-1-00-05.mp3`; judul/pembuat ditemukan di [Uppbeat](https://uppbeat.io/sfx/correct-bell-twinkle/168255/61648) | Asal unduhan dan izin berkas tim belum terverifikasi; temuan katalog bukan bukti izin |
| `belum-tepat`        | Berkas tim `jawabankurangtempat.mp3`                                                                                                                                   | Pembuat, sumber, dan izin belum terverifikasi                                         |
| `musik-latar`        | Berkas tim `13b_musik_latar_cerah_pagi.mp3`                                                                                                                            | Pembuat, sumber, dan izin belum terverifikasi                                         |

## Bukti untuk suara ketuk

Berkas asli tim identik byte demi byte dengan [unduhan penerbit](https://opengameart.org/sites/default/files/paper_sound_-_1.mp3): 12.292 byte, SHA-256 `f62e6cab41a9c0a8c67b5752c95e80e6adc681110d579ada982627909be1773d`. Halaman penerbit mencantumkan [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/). Versi aplikasi dipotong heningnya, disamakan kerasnya, dan dikonversi ke OGG/MP3.

## Bukti yang masih diperlukan

Suara tim yang belum terverifikasi memerlukan tautan penerbit dan ketentuan lisensi yang berlaku pada unduhan tim, atau izin dari pemegang hak untuk penggunaan serta distribusi di aplikasi dan repositori. Untuk karya tim sendiri, catat pembuat dan izin distribusinya.

[Ketentuan Basic Uppbeat](https://uppbeat.io/uppbeat-basic-license) adalah lisensi khusus, bukan CC0. Versi ketentuan saat mengunduh dan cakupan akun belum diketahui. Dugaan sumber Pixabay sebelumnya tidak terbukti.

Status belum terverifikasi bukan pernyataan bahwa penggunaan pasti dilarang. Catatan ini juga tidak memberikan izin baru atas suara tersebut.

## Pengganti 9 November 2026

`getar` dan `belah` (berkas tim tanpa sumber) diganti dengan suara CC0-1.0, dan slot pop episode memakai berkas sendiri.

| Berkas (OGG dan MP3) | Pembuat / sumber asli                                                                                                        | Status  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------- |
| `getar`              | Luckius, `paper_crushed_-_2.mp3`, [Various Paper Sound Effects](https://opengameart.org/content/various-paper-sound-effects) | CC0-1.0 |
| `belah`              | Independent.nu, `impactcrunch03`, [5 break, crunch impacts](https://opengameart.org/content/5-break-crunch-impacts)          | CC0-1.0 |
| `muncul`             | cogitollc, [pop sounds](https://opengameart.org/content/pop-sounds)                                                          | CC0-1.0 |

## Gerak dan tempel Episode 1, 9 November 2026

| Berkas (OGG dan MP3) | Pemakaian                                                          | Sumber asli                                                                                                   | Lisensi |
| -------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | ------- |
| `geser`              | Perpindahan molekul, kamera, pengumpulan hasil, pergantian susunan | artisticdude, `whoosh-swish-12.wav`, [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) | CC0-1.0 |
| `tempel`             | Fosfat/elektron menempel dan hasil mendarat                        | Kenney, `pluck_001.wav`, [Interface Sounds](https://kenney.nl/assets/interface-sounds)                        | CC0-1.0 |

Sumber memakai salinan lokal beserta catatan lisensi yang sudah tersedia. Versi episode: durasi maksimal 320 ms (geser) / 160 ms (tempel), mono 44,1 kHz, high-pass 90 Hz, low-pass 6.500 Hz, target −23 LUFS dan −3 dBTP, fade akhir 35 ms. MP3 dikonversi dari OGG dengan libmp3lame kualitas 4. Berkas melesat/klik lama tetap tersedia untuk pemakaian lainnya. Gerakan serentak memakai satu cue; swish dan tempel yang sedang aktif dimulai ulang agar tidak menumpuk. Semua cue mengikuti saklar efek, bisu, dan volume utama.

## Efek kertas Episode 2

| Berkas (OGG dan MP3) | Pemakaian                               | Sumber                                                |
| -------------------- | --------------------------------------- | ----------------------------------------------------- |
| `kertas-getar`       | Getaran singkat sebelum karboksil lepas | Sintesis prosedural proyek; tanpa sampel pihak ketiga |
| `kertas-lepas`       | Pelepasan karboksil sebagai CO₂         | Sintesis prosedural proyek; tanpa sampel pihak ketiga |
| `kertas-kait`        | Elektron diterima NAD⁺ dan KoA menempel | Sintesis prosedural proyek; tanpa sampel pihak ketiga |

Mono 44,1 kHz; durasi masing-masing sekitar 480, 260, dan 160 ms. Filter 100–6.000 Hz, target −23 LUFS dan −6 dBTP; fade awal/akhir. Tidak mengganti berkas getar, belah, atau tempel episode sebelumnya. Semua mengikuti saklar efek, bisu dan volume utama.

## Musik Beranda dan Peta Materi, 11 November 2026

- `musik-opening`: berkas pengguna `edu_app_opening_theme.mp3`, untuk Beranda.
- `musik-menu`: berkas pengguna `edu_bio_menu_theme.mp3`, untuk Peta Materi.

MP3 disalin dari berkas yang diberikan pengguna; OGG dikonversi memakai Vorbis kualitas 4. Musik berulang selama halaman terbuka, mengikuti saklar musik, bisu, dan volume utama.

## Narasi rekaman (6 Desember 2026)

Berkas `src/assets/audio/narasi/<id>.mp3` (MP3 mono 44,1 kHz, 128 kbps) dibuat tim dengan ElevenLabs dari naskah narasi proyek. Nama berkas sama dengan id kalimat di kode. Paket akun dan ketentuan penggunaan ElevenLabs saat pembuatan belum dicatat.
