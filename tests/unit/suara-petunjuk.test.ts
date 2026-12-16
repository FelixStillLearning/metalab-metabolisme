import { ZAT } from '../../src/episodes/episode-3-krebs/isi'
import { afterEach, expect, test, vi } from 'vitest'
import {
  PETUNJUK,
  pantauPetunjuk,
  tulisNarasi,
  tulisPetunjuk,
} from '../../src/features/pemutar-episode/suaraPetunjuk'
import { usePemutar } from '../../src/stores/pemutar'
import { usePengaturan } from '../../src/stores/pengaturan'
import { mintaPilihan } from '../../src/features/pemutar-episode/pilihan'

const howl = vi.hoisted(() => ({
  semua: [] as { src: string[]; stop: ReturnType<typeof vi.fn>; selesai: () => void }[],
}))

vi.mock('../../src/lib/suara', () => ({ bunyi: vi.fn() }))

vi.mock('howler', () => ({
  Howl: class {
    src: string[]
    selesai: () => void
    play = vi.fn()
    stop = vi.fn()
    constructor(o: { src: string[]; onend: () => void }) {
      this.src = o.src
      this.selesai = o.onend
      howl.semua.push(this)
    }
  },
}))

const isiEpisode = Object.values(
  import.meta.glob<string>('../../src/episodes/**/*.ts', {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
).join('\n')
const rekaman = Object.keys(import.meta.glob('../../src/assets/audio/narasi/*.mp3'))

afterEach(() => {
  howl.semua.length = 0
  usePemutar.setState({ kalimat: '' })
})

test('jawaban tetap terkunci sampai rekaman petunjuk selesai', async () => {
  usePengaturan.getState().aturVolume(0.5)
  usePengaturan.getState().aturSuara(true)
  usePengaturan.getState().atur('narasi', true)
  usePemutar.setState({ kalimat: '', dijeda: false, pilihan: null })
  const acak = vi.spyOn(Math, 'random').mockReturnValue(0.99)
  const lepas = pantauPetunjuk()
  const janji = mintaPilihan(
    new AbortController().signal,
    { judul: 'Pilih', opsi: [{ teks: 'salah' }, { teks: 'benar' }] },
    1,
    () => usePemutar.setState({ kalimat: 'Sitosol adalah tempat glikolisis.' }),
  )
  const pilih = usePemutar.getState().pilihan!.pilih
  const salah = pilih(0)
  await pilih(1)
  expect(usePemutar.getState().pilihan?.memeriksa).toBe(true)
  howl.semua[0].selesai()
  await salah
  expect(usePemutar.getState().pilihan?.memeriksa).toBe(false)
  await pilih(1)
  await janji
  lepas()
  acak.mockRestore()
})

test('petunjuk zat berbeda dari penjelasan setelah benar', () => {
  for (const z of ZAT) {
    expect(PETUNJUK[z.petunjuk]).toBe(`e3-salah-zat-${z.k}`)
    expect(PETUNJUK[z.pesan]).toBeUndefined()
  }
})

test('setiap petunjuk ada di episode dan punya rekaman', () => {
  for (const [teks, id] of Object.entries(PETUNJUK)) {
    expect(isiEpisode, teks).toContain(`'${teks}'`)
    expect(rekaman, id).toContain(`../../src/assets/audio/narasi/${id}.mp3`)
  }
})

test('petunjuk diputar saat tampil dan berhenti saat kalimat berganti', () => {
  usePengaturan.getState().aturVolume(0.5)
  usePengaturan.getState().aturSuara(true)
  usePengaturan.getState().atur('narasi', true)
  const lepas = pantauPetunjuk()

  usePemutar.setState({ kalimat: 'Sitosol adalah tempat glikolisis.' })
  expect(howl.semua).toHaveLength(1)
  expect(howl.semua[0].src[0]).toMatch(/umum-sitosol\.mp3/)

  usePemutar.setState({ kalimat: 'Kalimat narasi biasa.' })
  expect(howl.semua[0].stop).toHaveBeenCalledOnce()
  expect(howl.semua).toHaveLength(1)

  lepas()
  usePemutar.setState({ kalimat: 'Glukosa sudah dipecah pada glikolisis.' })
  expect(howl.semua).toHaveLength(1)
})

test('narasi utama berteks sama dengan petunjuk tidak memutar petunjuk dan menghentikannya', () => {
  usePengaturan.getState().aturVolume(0.5)
  usePengaturan.getState().aturSuara(true)
  usePengaturan.getState().atur('narasi', true)
  const lepas = pantauPetunjuk()
  const teks = ZAT[0].petunjuk

  // Langsung benar: kalimat berganti ke teks yang juga petunjuk, tetapi lewat narasi utama
  tulisNarasi(() => usePemutar.setState({ kalimat: teks }))
  expect(howl.semua).toHaveLength(0)

  // Salah dulu (petunjuk berbunyi), lalu benar dengan teks yang sama
  usePemutar.setState({ kalimat: '' })
  usePemutar.setState({ kalimat: teks })
  expect(howl.semua).toHaveLength(1)
  tulisNarasi(() => usePemutar.setState({ kalimat: teks }))
  expect(howl.semua[0].stop).toHaveBeenCalledOnce()
  expect(howl.semua).toHaveLength(1)
  lepas()
})

test('petunjuk dengan ID langsung diputar walau teksnya tidak ada di daftar', () => {
  usePengaturan.getState().aturVolume(0.5)
  usePengaturan.getState().aturSuara(true)
  usePengaturan.getState().atur('narasi', true)
  const lepas = pantauPetunjuk()

  tulisPetunjuk('e4-ingat-bahan-krebs', () =>
    usePemutar.setState({ kalimat: 'Ingat bahan pada Siklus Krebs.' }),
  )
  expect(howl.semua).toHaveLength(1)
  expect(howl.semua[0].src[0]).toMatch(/e4-ingat-bahan-krebs\.mp3/)

  usePemutar.setState({ kalimat: 'Kalimat narasi biasa.' })
  expect(howl.semua[0].stop).toHaveBeenCalledOnce()
  expect(howl.semua).toHaveLength(1)
  lepas()
})

test('petunjuk tabel yang sama diputar lagi setiap kali siswa salah', () => {
  usePengaturan.getState().aturVolume(0.5)
  usePengaturan.getState().aturSuara(true)
  usePengaturan.getState().atur('narasi', true)
  const lepas = pantauPetunjuk()
  const tulis = () =>
    tulisPetunjuk('e4-ingat-bahan-krebs', () =>
      usePemutar.setState({ kalimat: 'Hmm, masih kurang tepat. Ingat bahan pada Siklus Krebs.' }),
    )

  tulis()
  tulis()
  tulis()
  expect(howl.semua).toHaveLength(3)
  expect(howl.semua[2].src[0]).toMatch(/e4-ingat-bahan-krebs\.mp3/)
  lepas()
})

test('rekaman tabel episode 4 lengkap', () => {
  const ada = (id: string) => rekaman.includes(`../../src/assets/audio/narasi/${id}.mp3`)
  for (const b of ['tempat', 'hasil', 'pembawa', 'atp'])
    expect(ada(`e4-lengkapi-${b}`), b).toBe(true)
  for (const b of ['bahan', 'tempat', 'oksigen', 'hasil', 'pembawa', 'atp'])
    for (const k of ['glikolisis', 'dekarboksilasi', 'krebs', 'transpor'])
      expect(ada(`e4-ingat-${b}-${k}`), `${b}-${k}`).toBe(true)
})
