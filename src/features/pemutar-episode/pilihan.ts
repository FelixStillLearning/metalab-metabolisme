import { bunyi } from '../../lib/suara'
import { usePemutar, type SoalPilihan } from '../../stores/pemutar'
import { kendali } from './mesin'
import { acak } from './acak'
import { tungguPenjelasan, tungguUmpanBalik } from './tungguPenjelasan'
import { tungguSuaraPetunjuk } from './suaraPetunjuk'

export function mintaPilihan(
  signal: AbortSignal,
  isi: Omit<SoalPilihan, 'pilih'>,
  benar: number,
  salah: (index: number) => void | Promise<void>,
) {
  // Putar ulang otomatis langsung memakai jawaban benar
  if (kendali.otomatis) return Promise.resolve()
  const urutan = isi.opsi.map((_, i) => i)
  const indeks = isi.opsi.some((opsi) => opsi.posisi) ? urutan : acak(urutan)
  return new Promise<void>((selesai, gagal) => {
    let aktif = true
    let sibuk = false
    const bersih = () => {
      if (!aktif) return
      aktif = false
      signal.removeEventListener('abort', batal)
      usePemutar.setState({ pilihan: null })
    }
    const batal = () => {
      bersih()
      gagal(new DOMException('Adegan dihentikan', 'AbortError'))
    }
    if (signal.aborted) return batal()
    signal.addEventListener('abort', batal, { once: true })
    usePemutar.setState({
      pilihan: {
        ...isi,
        opsi: indeks.map((i) => isi.opsi[i]),
        pilih: async (index) => {
          if (
            !aktif ||
            sibuk ||
            usePemutar.getState().dijeda ||
            !Number.isInteger(index) ||
            !isi.opsi[index]
          )
            return
          if (indeks[index] === benar) {
            bunyi('tepat')
            bersih()
            selesai()
          } else {
            sibuk = true
            usePemutar.setState((s) => ({
              pilihan: s.pilihan && { ...s.pilihan, memeriksa: true, pesan: '' },
            }))
            bunyi('belum-tepat')
            try {
              const balasan = salah(indeks[index])
              const suara = tungguSuaraPetunjuk()
              if (balasan || suara) await Promise.all([balasan, suara])
              else if (usePemutar.getState().kalimat)
                await tungguPenjelasan(usePemutar.getState().kalimat, signal)
            } catch (e) {
              bersih()
              gagal(e)
            } finally {
              sibuk = false
              if (aktif)
                usePemutar.setState((s) => ({
                  pilihan: s.pilihan && {
                    ...s.pilihan,
                    memeriksa: false,
                    pesan: 'Belum tepat. Pilih lagi.',
                  },
                }))
            }
          }
        },
      },
    })
  })
}

// Ketuk tiap objek satu per satu, urutan bebas.
// ketuk(i) dijalankan sekali per sasaran; selesai setelah semua ketukan selesai.
// Pengecoh tidak terkumpul: salah(i) memberi umpan balik.
export async function mintaKetukSemua(
  signal: AbortSignal,
  judul: string,
  sasaran: SoalPilihan['opsi'],
  ketuk: (index: number) => Promise<void>,
  pengecoh?: { indeks: number[]; salah: (index: number) => void | Promise<void> },
  seret?: SoalPilihan['seret'],
) {
  const bukanPengecoh = (i: number) => !pengecoh?.indeks.includes(i)
  if (kendali.otomatis) {
    for (let i = 0; i < sasaran.length; i++) if (bukanPengecoh(i)) await ketuk(i)
    return
  }
  return new Promise<void>((selesai, gagal) => {
    let sisa = sasaran.filter((_, i) => bukanPengecoh(i)).length
    let petunjukTerakhir = ''
    let sibuk = false
    let aktif = true
    const bersih = () => {
      if (!aktif) return
      aktif = false
      signal.removeEventListener('abort', batal)
      usePemutar.setState({ pilihan: null })
    }
    const batal = () => {
      bersih()
      gagal(new DOMException('Adegan dihentikan', 'AbortError'))
    }
    if (signal.aborted) return batal()
    signal.addEventListener('abort', batal, { once: true })
    const pilih = async (index: number) => {
      const { pilihan, dijeda } = usePemutar.getState()
      if (
        !aktif ||
        signal.aborted ||
        sibuk ||
        dijeda ||
        !pilihan ||
        !pilihan.opsi[index] ||
        pilihan.opsi[index].selesai
      )
        return
      if (!bukanPengecoh(index)) {
        sibuk = true
        usePemutar.setState((s) => ({
          pilihan: s.pilihan && { ...s.pilihan, memeriksa: true },
        }))
        bunyi('belum-tepat')
        try {
          const sebelumnya = usePemutar.getState().kalimat
          const balasan = pengecoh!.salah(index)
          const { kalimat } = usePemutar.getState()
          const suara = tungguSuaraPetunjuk()
          // Nomor berbeda bisa memberi petunjuk yang sama, misalnya pada roda Krebs.
          const berulang = kalimat && kalimat === sebelumnya && kalimat === petunjukTerakhir
          petunjukTerakhir = kalimat
          if (berulang && !suara) {
            usePemutar.setState((s) => ({
              pilihan: s.pilihan && { ...s.pilihan, salahBerulang: index },
            }))
            await Promise.all([balasan, tungguUmpanBalik(500, signal)])
          } else if (balasan || suara) await Promise.all([balasan, suara])
          else if (kalimat) await tungguPenjelasan(kalimat, signal)
        } catch (e) {
          bersih()
          return gagal(e)
        } finally {
          sibuk = false
          if (aktif)
            usePemutar.setState((s) => ({
              pilihan: s.pilihan && { ...s.pilihan, memeriksa: false, salahBerulang: undefined },
            }))
        }
        return
      }
      bunyi('ketuk')
      usePemutar.setState({
        pilihan: {
          ...pilihan,
          opsi: pilihan.opsi.map((o, i) => (i === index ? { ...o, selesai: true } : o)),
        },
      })
      try {
        await ketuk(index)
      } catch (e) {
        bersih()
        return gagal(e)
      }
      if (--sisa === 0) {
        bersih()
        selesai()
      }
    }
    usePemutar.setState({ pilihan: { judul, opsi: sasaran, pilih, seret } })
  })
}
