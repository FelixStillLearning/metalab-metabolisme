import { ucapkan } from '../../lib/narasi'
import { usePemutar } from '../../stores/pemutar'
import { kendali } from './mesin'
import { usePengaturan } from '../../stores/pengaturan'

// Petunjuk jawaban salah ditulis langsung ke gelembung (usePemutar.kalimat) tanpa ID narasi,
// jadi rekamannya dicari dari teksnya. Teks di sini harus sama persis dengan teks di episode.
export const PETUNJUK: Record<string, string> = {
  'Sitosol adalah tempat glikolisis.': 'umum-sitosol',
  'Membran krista adalah tempat transpor elektron.': 'umum-krista',
  'Glukosa sudah dipecah pada glikolisis.': 'umum-glukosa',

  'Asam piruvat justru hasil di akhir glikolisis, bukan bahannya.': 'e1-salah-piruvat',
  'Glikolisis berlangsung tanpa oksigen.': 'e1-salah-oksigen',
  'Lihat dua panah putus-putus di layar: tahap memakai ATP, lalu tahap membentuk ATP.':
    'e1-salah-tahap',
  'CO₂ belum dilepas di glikolisis: karbon masih utuh di asam piruvat (3 + 3 = 6).': 'e1-salah-co2',
  'Glikolisis tidak menghasilkan dan tidak memakai oksigen.': 'e1-salah-o2',
  'Asetil KoA baru terbentuk di tahap berikutnya, di mitokondria.': 'e1-salah-asetil',
  'Karbon glukosa masih utuh di asam piruvat: 3 + 3 = 6, belum ada CO₂.': 'e1-salah-karbon',
  'Glikolisis terjadi sebelum masuk mitokondria.': 'e1-salah-tempat',
  'Lihat lagi: tidak ada oksigen yang dipakai sepanjang episode ini.': 'e1-salah-anaerob',
  'Glikolisis menghasilkan NADH, bukan FADH₂.': 'e1-salah-fadh2',
  '4 ATP terbentuk, tetapi 2 dipakai di awal; bersihnya 2.': 'e1-salah-atp',

  'Glukosa sudah dipecah pada glikolisis. Hasilnya, dua asam piruvat, masuk ke tahap ini.':
    'e2-salah-glukosa',
  'CO₂ adalah hasil buangan tahap ini, bukan substratnya.': 'e2-salah-co2',
  'Tahap ini merupakan bagian respirasi aerob. O₂ tidak dipakai langsung di sini; O₂ diperlukan pada transpor elektron agar respirasi dapat berlanjut.':
    'e2-salah-oksigen',
  'Buku meringkas menjadi 2 karena oksidasi digabung dengan pelepasan karboksil. Di sini kita mengamati tiga tahap secara terpisah.':
    'e2-salah-buku',
  'Urutannya: lepas karboksil, oksidasi, lalu ikat KoA.': 'e2-salah-urutan',
  'Tidak ada ATP yang dibentuk langsung pada tahap ini. Elektron berenergi tinggi dibawa NADH.':
    'e2-salah-atp',
  'FADH₂ terbentuk di siklus Krebs. Di sini terbentuk NADH.': 'e2-salah-fadh2',
  'Asetil KoA dari tahap ini menjadi bahan siklus Krebs.': 'e2-salah-krebs',
  'O₂ tidak membawa karbon.': 'e2-salah-o2-karbon',
  'Karbon tidak hilang menjadi energi.': 'e2-salah-energi',
  'Asam piruvat adalah substratnya.': 'e2-salah-substrat',
  'Tahap ini tidak membentuk ATP atau FADH₂ langsung.': 'e2-salah-hasil',

  'Piruvat sudah diubah menjadi asetil KoA pada dekarboksilasi oksidatif.': 'e3-salah-piruvat',
  'O₂ dipakai pada transpor elektron, bukan untuk mengikat gugus asetil.': 'e3-salah-o2',
  'NAD⁺ menerima elektron. Pengikat gugus asetil memiliki empat karbon.': 'e3-salah-nad',
  'Ikuti delapan reaksi terpisah dari sitrat sampai oksaloasetat terbentuk kembali.':
    'e3-petunjuk-reaksi',
  'Belum tepat. Coba perhatikan kembali reaksi yang membutuhkan penambahan air dalam siklus Krebs.':
    'e3-salah-zat-d',
  'Belum tepat. Coba ingat kembali tahap ketika koenzim A dilepaskan dari suksinil koenzim A.':
    'e3-salah-zat-e',
  'Belum tepat. Perhatikan kembali tahap ketika NAD⁺ menerima elektron dan membentuk NADH.':
    'e3-salah-zat-f',
  'Belum tepat. Coba cari tahap ketika FAD menerima elektron dan berubah menjadi FADH₂.':
    'e3-salah-zat-g',
  'O₂ diperlukan pada transpor elektron untuk regenerasi pembawa; tidak dikonsumsi langsung di siklus.':
    'e3-salah-aerob',
  'Piruvat diubah menjadi asetil KoA pada dekarboksilasi oksidatif.': 'e3-salah-asetil',
  'NADH dan FADH₂ membawa elektron ke transpor elektron.': 'e3-salah-pembawa',

  'ATP bukan pembawa elektron menuju rantai ini.': 'e4-salah-atp',
  'CO₂ tidak membawa elektron ke transpor elektron.': 'e4-salah-co2',
  'Kompleks II menerima elektron FADH₂.': 'e4-salah-kompleks-2',
  'Elektron NADH masuk di kompleks I sebelum III dan IV.': 'e4-salah-kompleks-1',
  'O₂ menerima elektron dan H⁺ menjadi air. CO₂ adalah buangan tahap sebelumnya; ATP terbentuk melalui ATP sintase.':
    'e4-salah-akseptor',
  'Amati dua atom oksigen dan empat H⁺ membentuk dua molekul air setelah menerima elektron.':
    'e4-petunjuk-air',
  'H⁺ kembali ke matriks melalui ATP sintase. Alirannya membantu membentuk ATP dari ADP dan fosfat.':
    'e4-salah-sintase',
  'Oksigen diperlukan sebagai akseptor elektron terakhir.': 'e4-salah-oksigen',
  'Kompleks protein dan ATP sintase berada di membran dalam mitokondria.': 'e4-salah-membran',
  'CO₂ adalah buangan tahap sebelumnya.': 'e4-salah-buangan',
  'NAD⁺ terbentuk kembali setelah NADH menyerahkan elektron.': 'e4-salah-nad',
  'Kompleks II menerima elektron FADH₂, bukan tempat H⁺ kembali untuk membentuk ATP.':
    'e4-salah-kompleks-atp',
}

// Narasi utama (ucapKalimat) punya rekaman sendiri, walau teksnya sama dengan petunjuk (mis. zat
// d-g E3). Kalimat yang ditulis lewat sini tidak memutar petunjuk dan menghentikan yang sedang bunyi.
let narasiUtama = false
export function tulisNarasi(ubah: () => void) {
  narasiUtama = true
  try {
    ubah()
  } finally {
    narasiUtama = false
  }
}

// Petunjuk yang teksnya disusun dari data (mis. tabel E4) tidak bisa masuk PETUNJUK, jadi ID
// rekamannya diberikan langsung saat kalimat ditulis.
let idPetunjuk: string | null = null
let pemutaranPetunjuk: Promise<void> | null = null

export function tungguSuaraPetunjuk() {
  const { suaraAktif, narasi, volume } = usePengaturan.getState()
  return suaraAktif && narasi && volume > 0 ? pemutaranPetunjuk : null
}
export function tulisPetunjuk(id: string, ubah: () => void) {
  idPetunjuk = id
  try {
    const sebelumnya = usePemutar.getState().kalimat
    ubah()
    if (sebelumnya && usePemutar.getState().kalimat === sebelumnya) {
      usePemutar.setState({ kalimat: '' })
      usePemutar.setState({ kalimat: sebelumnya })
    }
  } finally {
    idPetunjuk = null
  }
}

// Memutar rekaman petunjuk tiap kali gelembung berganti ke salah satu teks di atas. Kalimat
// berikutnya (petunjuk lain atau narasi episode) menghentikannya. Mengembalikan fungsi pelepas.
export function pantauPetunjuk() {
  let suara: AbortController | null = null
  const lepas = usePemutar.subscribe((s, lama) => {
    if (narasiUtama) {
      suara?.abort()
      suara = null
      pemutaranPetunjuk = null
      return
    }
    if (s.kalimat === lama.kalimat) return
    suara?.abort()
    suara = null
    pemutaranPetunjuk = null
    const id = s.kalimat ? (idPetunjuk ?? PETUNJUK[s.kalimat]) : null
    if (!id || kendali.otomatis) return
    suara = new AbortController()
    const pemutaran = ucapkan(id, s.kalimat, { signal: suara.signal })
    pemutaranPetunjuk = pemutaran
    void pemutaran.then(() => {
      if (pemutaranPetunjuk === pemutaran) pemutaranPetunjuk = null
    })
  })
  return () => {
    lepas()
    suara?.abort()
    pemutaranPetunjuk = null
  }
}
