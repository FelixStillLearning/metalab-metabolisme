import { bunyi } from '../../lib/suara'
import { usePemutar } from '../../stores/pemutar'
import { kendali } from './mesin'
import { acak } from './acak'
import { tungguPenjelasan } from './tungguPenjelasan'
import { tungguSuaraPetunjuk } from './suaraPetunjuk'

export type Rumpang = {
  opsi: string[]
  benar: number
  // Umpan balik per pilihan salah, tampil di gelembung kalimat
  salah: Partial<Record<number, string>>
}

// Lengkapi kalimat: potongan teks mengapit rumpang (potongan.length = rumpang.length + 1).
// Rumpang diisi satu per satu berurutan; pilihan salah memberi umpan balik dan menahan sampai
// benar. Hasilnya kalimat utuh.
export function mintaLengkapi(
  signal: AbortSignal,
  judul: string,
  potongan: string[],
  rumpang: Rumpang[],
): Promise<string> {
  const utuh = potongan.reduce((a, t, i) => a + rumpang[i - 1].opsi[rumpang[i - 1].benar] + t)
  if (kendali.otomatis) return Promise.resolve(utuh)
  const urutan = rumpang.map((r) => acak(r.opsi.map((_, i) => i)))
  return new Promise<string>((selesai, gagal) => {
    const terisi: string[] = []
    const bersih = () => {
      signal.removeEventListener('abort', batal)
      usePemutar.setState({ lengkapi: null })
    }
    const batal = () => {
      bersih()
      gagal(new DOMException('Adegan dihentikan', 'AbortError'))
    }
    if (signal.aborted) return batal()
    signal.addEventListener('abort', batal, { once: true })
    const tampil = () =>
      usePemutar.setState({
        lengkapi: {
          judul,
          potongan,
          terisi: [...terisi],
          opsi: urutan[terisi.length].map((i) => rumpang[terisi.length].opsi[i]),
          pilih,
        },
      })
    const pilih = (index: number) => {
      const r = rumpang[terisi.length]
      const asal = urutan[terisi.length]?.[index]
      if (
        signal.aborted ||
        usePemutar.getState().dijeda ||
        usePemutar.getState().lengkapi?.memeriksa ||
        asal === undefined ||
        !r?.opsi[asal]
      )
        return
      if (asal !== r.benar) {
        bunyi('belum-tepat')
        const teks = r.salah[asal] ?? ''
        usePemutar.setState({ kalimat: teks })
        usePemutar.setState((s) => ({
          lengkapi: s.lengkapi && { ...s.lengkapi, memeriksa: true },
        }))
        void (tungguSuaraPetunjuk() ?? tungguPenjelasan(teks, signal)).then(() => {
          if (signal.aborted) return
          usePemutar.setState((s) => ({
            lengkapi:
              s.lengkapi?.pilih === pilih ? { ...s.lengkapi, memeriksa: false } : s.lengkapi,
          }))
        })
        return
      }
      bunyi('tepat')
      terisi.push(r.opsi[asal])
      if (terisi.length < rumpang.length) return tampil()
      bersih()
      selesai(utuh)
    }
    tampil()
  })
}
