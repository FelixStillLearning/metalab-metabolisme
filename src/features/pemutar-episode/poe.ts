import { ucapkan } from '../../lib/narasi'
import { bunyi } from '../../lib/suara'
import { usePemutar, type PoeTebakState, type PoseMaskot } from '../../stores/pemutar'
import { kendali } from './mesin'
import { acak } from './acak'
import { tungguPenjelasan } from './tungguPenjelasan'

export type HasilTebak = {
  g: number
  from: [number, number][]
}

export function mintaTebak(
  signal: AbortSignal,
  konfigurasi: {
    judul: string
    right: number
    zone: PoeTebakState['zone']
    supply: [number, number][]
    zat?: PoeTebakState['zat']
    slot: (i: number, n: number) => [number, number]
    kartu?: [number, number]
  },
): Promise<HasilTebak> {
  // Putar ulang otomatis: jumlah benar
  if (kendali.otomatis) {
    const { right, slot } = konfigurasi
    return Promise.resolve({
      g: right,
      from: Array.from({ length: konfigurasi.zat ? 1 : right }, (_, i) => slot(i, right)),
    })
  }
  const urutanZat = konfigurasi.zat ? acak(konfigurasi.zat.map((_, i) => i)) : null
  return new Promise<HasilTebak>((selesai, gagal) => {
    let aktif = true
    const bersih = () => {
      if (!aktif) return
      aktif = false
      signal.removeEventListener('abort', batal)
    }
    const batal = () => {
      bersih()
      usePemutar.setState({ poe: null })
      gagal(new DOMException('Adegan dihentikan', 'AbortError'))
    }
    if (signal.aborted) return batal()
    signal.addEventListener('abort', batal, { once: true })

    const pasangState: PoeTebakState = {
      tahap: 'tebak',
      judul: konfigurasi.judul,
      right: konfigurasi.right,
      zone: konfigurasi.zone,
      supply: konfigurasi.supply,
      zat: urutanZat?.map((i) => konfigurasi.zat![i]),
      slot: konfigurasi.slot,
      kartu: konfigurasi.kartu,
      placed: [],
      taruhToken: (tokenIdx) => {
        if (
          !aktif ||
          usePemutar.getState().dijeda ||
          !Number.isInteger(tokenIdx) ||
          !konfigurasi.supply[tokenIdx]
        )
          return
        const state = usePemutar.getState().poe
        if (!state || state.tahap !== 'tebak') return
        const idx = state.placed.indexOf(tokenIdx)
        let baru: number[]
        if (idx >= 0) {
          bunyi('ketuk')
          baru = state.placed.filter((i) => i !== tokenIdx)
        } else {
          bunyi('muncul')
          baru = konfigurasi.zat ? [tokenIdx] : [...state.placed, tokenIdx]
        }
        usePemutar.setState({ poe: { ...state, placed: baru } })
      },
      kunci: () => {
        if (!aktif || usePemutar.getState().dijeda) return
        const state = usePemutar.getState().poe
        if (!state || state.tahap !== 'tebak' || state.placed.length === 0)
          return
        bunyi('kunci')
        bersih()
        const from = state.placed.map((_, i) => konfigurasi.slot(i, state.placed.length))
        const hasil: HasilTebak = {
          g: urutanZat ? urutanZat[state.placed[0]] : state.placed.length,
          from,
        }
        selesai(hasil)
      },
    }

    bunyi('muncul')
    // Pose maskot per tahap
    usePemutar.setState({ pose: '04-penasaran', poe: pasangState })
  })
}

export function tampilkanAmati(tebakan: number | string, unit = 'ATP') {
  const teks = typeof tebakan === 'string' ? tebakan : `${tebakan} ${unit}`
  usePemutar.setState({
    pose: '03-netral',
    poe: {
      tahap: 'amati',
      gtagText: `Tebakanmu: ${teks}`,
      tebakan: teks,
      statusTebakan: null,
    },
  })
}

// Vonis tebakan; teksTambahan menerangkan yang belum tepat
export function tandaiAmati(status: 'benar' | 'salah', teksTambahan?: string) {
  usePemutar.setState((s) => {
    if (!s.poe || s.poe.tahap !== 'amati') return s
    return { poe: { ...s.poe, statusTebakan: status, catatan: teksTambahan } }
  })
}

export function mintaJelaskan(
  signal: AbortSignal,
  opsi: {
    g: number
    unit: string
    zat?: string[]
    reasons: string[]
    back: string[]
    // right = jumlah yang benar untuk vonis tebakan; alasanBenar = indeks alasan yang benar
    right: number
    alasanBenar: number
    pose?: PoseMaskot
  },
): Promise<number> {
  if (kendali.otomatis) {
    usePemutar.setState({ poe: null })
    return Promise.resolve(opsi.alasanBenar)
  }
  const urutan = acak(opsi.reasons.map((_, i) => i))
  return new Promise<number>((selesai, gagal) => {
    let aktif = true
    let firstSelected: number | null = null
    let suara: AbortController | undefined
    const narasikan = (id: string, teks: string) => {
      suara?.abort()
      suara = new AbortController()
      void ucapkan(id, teks, { signal: suara.signal })
    }
    const bersih = () => {
      if (!aktif) return
      aktif = false
      suara?.abort()
      signal.removeEventListener('abort', batal)
      usePemutar.setState({ poe: null })
    }
    const batal = () => {
      bersih()
      gagal(new DOMException('Adegan dihentikan', 'AbortError'))
    }
    if (signal.aborted) return batal()
    signal.addEventListener('abort', batal, { once: true })

    const tebakan = opsi.zat?.[opsi.g] ?? `${opsi.g} ${opsi.unit}`
    const tepat = opsi.g === opsi.right
    if (tepat) narasikan('poe-prediksi-benar', 'Tebakanmu tepat! Sekarang, coba jelaskan alasannya.')
    else narasikan('poe-prediksi-salah', 'Tebakanmu belum tepat. Berdasarkan pengamatan tadi, coba pilih alasan yang sesuai.')
    bunyi('muncul')
    usePemutar.setState({
      pose: opsi.pose ?? '05-menjelaskan',
      poe: {
        tahap: 'jelaskan',
        judul: 'Alasan mana yang menjelaskan apa yang baru kamu lihat?',
        tadiText: `Prediksimu: ${tebakan} · Hasil pengamatan: ${opsi.zat?.[opsi.right] ?? `${opsi.right} ${opsi.unit}`}`,
        verdictText: tepat ? 'Tebakanmu tepat!' : 'Tebakanmu belum tepat.',
        verdictTepat: tepat,
        reasons: urutan.map((i) => opsi.reasons[i]),
        back: urutan.map((i) => opsi.back[i]),
        alasanBenar: urutan.indexOf(opsi.alasanBenar),
        selectedExplain: null,
        explainDone: false,
        pilihExplain: (idx: number) => {
          const poe = usePemutar.getState().poe
          if (
            !aktif ||
            usePemutar.getState().dijeda ||
            (poe?.tahap === 'jelaskan' && poe.selectedExplain !== null) ||
            !Number.isInteger(idx) ||
            !opsi.reasons[idx]
          )
            return
          if (firstSelected === null) firstSelected = urutan[idx]
          if (urutan[idx] === opsi.alasanBenar) {
            bunyi('tepat')
            narasikan('poe-penjelasan-benar', 'Benar! Kamu sudah memahami prosesnya.')
            usePemutar.setState((s) => ({
              poe:
                s.poe && s.poe.tahap === 'jelaskan'
                  ? { ...s.poe, selectedExplain: idx, explainDone: true }
                  : null,
            }))
          } else {
            bunyi('belum-tepat')
            narasikan('poe-penjelasan-salah', 'Belum tepat. Coba ingat kembali proses yang kamu amati.')
            usePemutar.setState((s) => ({
              poe:
                s.poe && s.poe.tahap === 'jelaskan'
                  ? { ...s.poe, selectedExplain: idx, explainDone: false }
                  : null,
            }))
            void tungguPenjelasan(opsi.back[urutan[idx]], signal).then(() => {
              if (!aktif || signal.aborted) return
              usePemutar.setState((s) => ({
                poe:
                  s.poe?.tahap === 'jelaskan' && !s.poe.explainDone
                    ? { ...s.poe, selectedExplain: null }
                    : s.poe,
              }))
            })
          }
        },
        lanjut: () => {
          if (!aktif || usePemutar.getState().dijeda) return
          const state = usePemutar.getState().poe
          if (state?.tahap !== 'jelaskan' || !state.explainDone) return
          bunyi('ketuk')
          const hasil = firstSelected ?? opsi.alasanBenar
          bersih()
          selesai(hasil)
        },
      },
    })
  })
}

export function tutupPoe() {
  usePemutar.setState({ poe: null })
}
