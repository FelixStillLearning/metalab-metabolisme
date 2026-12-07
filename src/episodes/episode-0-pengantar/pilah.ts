import { create } from 'zustand'
import { kendali } from '../../features/pemutar-episode/mesin'
import { bunyi } from '../../lib/suara'
import { usePemutar } from '../../stores/pemutar'
import { useJawabanE0 } from '../../stores/jawaban-episode-0'
import { tungguPenjelasan } from '../../features/pemutar-episode/tungguPenjelasan'
import type { BarisPilah } from './isi'

type Soal = {
  baris: BarisPilah
  kartu: string[]
  terpasang: number[]
  penempatan: Partial<Record<number, 0 | 1>>
  pesan: string
  pilih: (kartu: number, sisi: 0 | 1) => boolean
}
export const usePilah = create<{ soal: Soal | null }>()(() => ({ soal: null }))

export function mintaPilah(signal: AbortSignal, baris: BarisPilah) {
  if (kendali.otomatis) return Promise.resolve()
  return new Promise<void>((selesai, gagal) => {
    let aktif = true
    const terpasang = new Set<number>()
    const kartu = [...baris.sel, ...(baris.pengecoh ? [baris.pengecoh] : [])]
    for (let i = kartu.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[kartu[i], kartu[j]] = [kartu[j], kartu[i]]
    }
    const lepasPendengar = () => {
      aktif = false
      signal.removeEventListener('abort', batal)
      usePemutar.setState({ petunjuk: '' })
    }
    const bersih = () => {
      lepasPendengar()
      usePilah.setState({ soal: null })
    }
    const batal = () => {
      bersih()
      gagal(new DOMException('Adegan dihentikan', 'AbortError'))
    }
    if (signal.aborted) return batal()
    signal.addEventListener('abort', batal, { once: true })
    usePemutar.setState({
      petunjuk: '',
      kalimat: '',
    })
    usePilah.setState({
      soal: {
        baris,
        kartu,
        terpasang: [],
        penempatan: {},
        pesan: '',
        pilih: (index, sisi) => {
          if (
            !aktif ||
            signal.aborted ||
            usePemutar.getState().dijeda ||
            !!usePilah.getState().soal?.pesan ||
            !Number.isInteger(index) ||
            !kartu[index] ||
            (sisi !== 0 && sisi !== 1) ||
            terpasang.has(index)
          )
            return false
          if (kartu[index] !== baris.sel[sisi]) {
            bunyi('belum-tepat')
            const pesan =
              kartu[index] === baris.pengecoh
                ? baris.k === 'oksigen'
                  ? 'Tidak semua katabolisme memerlukan oksigen. Di sini kita membandingkan respirasi aerob.'
                  : 'Untuk contoh pada tabel ini, tempatnya adalah kloroplas, mitokondria, dan sitoplasma.'
                : 'Periksa lagi: anabolisme menyusun, katabolisme menguraikan.'
            usePilah.setState((s) => ({ soal: s.soal && { ...s.soal, pesan } }))
            void tungguPenjelasan(pesan, signal).then(() => {
              if (aktif && !signal.aborted)
                usePilah.setState((s) => ({ soal: s.soal && { ...s.soal, pesan: '' } }))
            })
            return false
          }
          bunyi('tempel')
          terpasang.add(index)
          useJawabanE0.getState().catatSel(baris.k, sisi)
          usePilah.setState((s) => ({
            soal: s.soal && {
              ...s.soal,
              terpasang: [...terpasang],
              penempatan: { ...s.soal.penempatan, [index]: sisi },
              pesan: '',
            },
          }))
          if (terpasang.size === 2) {
            lepasPendengar()
            selesai()
          }
          return true
        },
      },
    })
  })
}
