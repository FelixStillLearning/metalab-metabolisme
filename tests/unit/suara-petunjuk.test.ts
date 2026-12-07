import { afterEach, expect, test, vi } from 'vitest'
import {
  PETUNJUK,
  pantauPetunjuk,
  tulisNarasi,
} from '../../src/features/pemutar-episode/suaraPetunjuk'
import { usePemutar } from '../../src/stores/pemutar'
import { usePengaturan } from '../../src/stores/pengaturan'

const howl = vi.hoisted(() => ({
  semua: [] as { src: string[]; stop: ReturnType<typeof vi.fn> }[],
}))

vi.mock('howler', () => ({
  Howl: class {
    src: string[]
    play = vi.fn()
    stop = vi.fn()
    constructor(o: { src: string[] }) {
      this.src = o.src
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
  const teks = 'Air ditambahkan saat sitrat terbentuk dan saat fumarat menjadi malat.'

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
