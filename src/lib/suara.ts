import { Howl, Howler } from 'howler'
import { usePengaturan } from '../stores/pengaturan'

export type NamaSuara =
  | 'melesat'
  | 'geser'
  | 'tempel'
  | 'mendarat'
  | 'muncul'
  | 'maskot'
  | 'mulai'
  | 'buka-peta'
  | 'tutup-peta'
  | 'kembali'
  | 'ketuk'
  | 'tepat'
  | 'belum-tepat'
  | 'klik'
  | 'kertas-getar'
  | 'kertas-lepas'
  | 'kertas-kait'
  | 'getar'
  | 'belah'
  | 'atp'
  | 'kunci'
  | 'jatuh'
  | 'selesai'
  | MusikLatar

// Berkas dimuat saat pertama kali dibutuhkan; MP3 untuk browser yang tidak mendukung OGG (Safari lama)
const termuat = new Map<NamaSuara, Howl>()

// Bisu juga berlaku untuk audio yang sedang berjalan atau masih menunggu dimuat.
Howler.mute(!usePengaturan.getState().suaraAktif)
Howler.volume(usePengaturan.getState().volume)
const berhentiMemantau = usePengaturan.subscribe(({ suaraAktif, volume }) => {
  Howler.mute(!suaraAktif)
  Howler.volume(volume)
  aturMusik()
})
import.meta.hot?.dispose(berhentiMemantau)

function ambil(nama: NamaSuara, opsi?: { loop: boolean; volume: number }) {
  let suara = termuat.get(nama)
  if (!suara) {
    const dasar = `${import.meta.env.BASE_URL}audio/${nama}`
    suara = new Howl({ src: [`${dasar}.ogg`, `${dasar}.mp3`], ...opsi })
    termuat.set(nama, suara)
  }
  return suara
}

// Muat lebih awal supaya klik pertama tidak tersendat oleh pemuatan berkas
export function siapkan(...nama: NamaSuara[]) {
  if (usePengaturan.getState().suaraAktif) nama.forEach((n) => ambil(n))
}

export function putar(nama: NamaSuara) {
  if (!usePengaturan.getState().suaraAktif) return
  const suara = ambil(nama)
  // Gerak serentak berbagi satu suara agar swish dan tempel tidak menumpuk.
  if (nama === 'geser' || nama === 'tempel' || nama.startsWith('kertas-')) suara.stop()
  // Tiap isyarat meminta pemutaran baru, termasuk saat berkas pertama masih dimuat.
  suara.play('__default')
}

// Browser menolak suara sebelum halaman pernah disentuh, jadi suara otomatis hanya diputar sesudahnya
export const bolehBersuaraSendiri = () => navigator.userActivation?.hasBeenActive ?? false

export type SlotSuara =
  | 'mulai'
  | 'kembali'
  | 'ketuk'
  | 'tepat'
  | 'belum-tepat'
  | 'muncul'
  | 'melesat'
  | 'geser'
  | 'tempel'
  | 'klik'
  | 'kertas-getar'
  | 'kertas-lepas'
  | 'kertas-kait'
  | 'getar'
  | 'belah'
  | 'atp'
  | 'kunci'
  | 'jatuh'
  | 'selesai'

// Momen di adegan memanggil nama slot; berkasnya cukup diganti di sini
const BERKAS_SLOT: Record<SlotSuara, NamaSuara> = {
  mulai: 'mulai',
  kembali: 'kembali',
  ketuk: 'ketuk',
  tepat: 'tepat',
  'belum-tepat': 'belum-tepat',
  // Pop episode sendiri; 'mendarat' tetap milik animasi sel Beranda
  muncul: 'muncul',
  melesat: 'melesat',
  geser: 'geser',
  tempel: 'tempel',
  klik: 'klik',
  'kertas-getar': 'kertas-getar',
  'kertas-lepas': 'kertas-lepas',
  'kertas-kait': 'kertas-kait',
  getar: 'getar',
  belah: 'belah',
  atp: 'atp',
  kunci: 'kunci',
  jatuh: 'jatuh',
  selesai: 'selesai',
}

export function bunyi(slot: SlotSuara) {
  if (usePengaturan.getState().efek) putar(BERKAS_SLOT[slot])
}

type MusikLatar = 'musik-latar' | 'musik-opening' | 'musik-menu'

// Musik latar halaman dan episode: berbunyi selama diminta, saklar musik hidup, dan suara tidak dibisukan.
// Tetap berbunyi saat episode dijeda.
let musikDiminta: MusikLatar | null = null
let musikBerbunyi: MusikLatar | null = null

function aturMusik() {
  const { musik, suaraAktif } = usePengaturan.getState()
  const lagu = musik && suaraAktif ? musikDiminta : null
  if (lagu === musikBerbunyi) return
  if (musikBerbunyi) termuat.get(musikBerbunyi)?.stop()
  musikBerbunyi = lagu
  if (lagu) ambil(lagu, { loop: true, volume: 0.35 }).play()
}

export function musik(nyala: boolean, nama: MusikLatar = 'musik-latar') {
  musikDiminta = nyala ? nama : null
  aturMusik()
}
