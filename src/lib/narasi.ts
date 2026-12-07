import { Howl } from 'howler'
import { usePengaturan } from '../stores/pengaturan'

// Rekaman narasi: src/assets/audio/narasi/<id>.mp3. Kalimat yang belum direkam hanya tampil sebagai
// subtitle; rekaman baru cukup ditaruh di folder itu.
const REKAMAN = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('../assets/audio/narasi/*.mp3', {
      eager: true,
      query: '?url',
      import: 'default',
    }),
  ).map(([jalur, url]) => [jalur.slice(jalur.lastIndexOf('/') + 1, -4), url]),
)

const adaRekaman = (id: string) => id in REKAMAN

let howlAktif: Howl | null = null

export function ucapkan(id: string, _teks: string, opsi: { signal?: AbortSignal } = {}) {
  const { suaraAktif, narasi, volume } = usePengaturan.getState()
  const { signal } = opsi
  if (!suaraAktif || !narasi || volume === 0 || signal?.aborted || !adaRekaman(id))
    return Promise.resolve()

  return new Promise<void>((selesai) => {
    const akhir = () => {
      howlAktif = null
      berhentiMemantau()
      signal?.removeEventListener('abort', berhenti)
      selesai()
    }
    const howl = new Howl({ src: [REKAMAN[id]], format: ['mp3'], onend: akhir, onloaderror: akhir })
    const berhenti = () => {
      howl.stop()
      akhir()
    }
    const berhentiMemantau = usePengaturan.subscribe((s) => {
      if (!s.suaraAktif || !s.narasi || s.volume === 0) berhenti()
    })
    howlAktif = howl
    signal?.addEventListener('abort', berhenti)
    howl.play()
  })
}

export function jedaNarasi(dijeda: boolean) {
  if (!howlAktif) return
  if (dijeda) howlAktif.pause()
  else howlAktif.play()
}
