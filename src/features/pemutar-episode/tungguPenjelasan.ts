import { usePemutar } from '../../stores/pemutar'

// Penjelasan tanpa rekaman diberi waktu baca yang sama dengan narasi episode.
export function tungguPenjelasan(teks: string, signal: AbortSignal) {
  return tungguUmpanBalik(Math.max(1600, teks.length * 55), signal)
}

export function tungguUmpanBalik(durasi: number, signal: AbortSignal) {
  return new Promise<void>((selesai) => {
    let sisa = durasi
    let terakhir = Date.now()
    const akhir = () => {
      clearInterval(timer)
      signal.removeEventListener('abort', akhir)
      selesai()
    }
    const timer = setInterval(() => {
      const sekarang = Date.now()
      if (!usePemutar.getState().dijeda) sisa -= sekarang - terakhir
      terakhir = sekarang
      if (sisa <= 0) akhir()
    }, 100)
    if (signal.aborted) akhir()
    else signal.addEventListener('abort', akhir, { once: true })
  })
}
