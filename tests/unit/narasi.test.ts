import { beforeEach, expect, test, vi } from 'vitest'
import { jedaNarasi, ucapkan } from '../../src/lib/narasi'
import { usePengaturan } from '../../src/stores/pengaturan'

const howl = vi.hoisted(() => ({
  semua: [] as {
    src: string[]
    onend: () => void
    play: ReturnType<typeof vi.fn>
    pause: ReturnType<typeof vi.fn>
    stop: ReturnType<typeof vi.fn>
  }[],
}))

vi.mock('howler', () => ({
  Howl: class {
    src: string[]
    onend: () => void
    play = vi.fn()
    pause = vi.fn()
    stop = vi.fn()
    constructor(o: { src: string[]; onend: () => void }) {
      this.src = o.src
      this.onend = o.onend
      howl.semua.push(this)
    }
  },
}))

const TEREKAM = 'e0-pembuka-01'

beforeEach(() => {
  howl.semua.length = 0
  usePengaturan.getState().aturVolume(0.5)
  usePengaturan.getState().aturSuara(true)
  usePengaturan.getState().atur('narasi', true)
})

test('kalimat terekam diputar dari berkasnya dan selesai saat rekaman habis', async () => {
  const selesai = vi.fn()
  const janji = ucapkan(TEREKAM, 'teks').then(selesai)
  expect(howl.semua).toHaveLength(1)
  expect(howl.semua[0].src[0]).toMatch(/e0-pembuka-01\.mp3/)
  expect(howl.semua[0].play).toHaveBeenCalledOnce()
  await Promise.resolve()
  expect(selesai).not.toHaveBeenCalled()
  howl.semua[0].onend()
  await janji
  expect(selesai).toHaveBeenCalled()
})

test('kalimat belum direkam langsung selesai tanpa suara (hanya subtitle)', async () => {
  await ucapkan('belum-ada-rekaman', 'halo')
  expect(howl.semua).toHaveLength(0)
})

test('narasi mati langsung selesai tanpa suara', async () => {
  usePengaturan.getState().atur('narasi', false)
  await ucapkan(TEREKAM, 'halo')
  expect(howl.semua).toHaveLength(0)
})

test('abort menghentikan rekaman', async () => {
  const pengendali = new AbortController()
  const janji = ucapkan(TEREKAM, 'halo', { signal: pengendali.signal })
  pengendali.abort()
  await janji
  expect(howl.semua[0].stop).toHaveBeenCalled()
})

test('jeda dan lanjut mengikuti rekaman aktif', async () => {
  const janji = ucapkan(TEREKAM, 'halo')
  jedaNarasi(true)
  expect(howl.semua[0].pause).toHaveBeenCalledOnce()
  jedaNarasi(false)
  expect(howl.semua[0].play).toHaveBeenCalledTimes(2)
  howl.semua[0].onend()
  await janji
})

test.each(['bisu', 'narasi', 'volume nol'])(
  '%s menghentikan narasi aktif dan menyelesaikan janjinya',
  async (cara) => {
    const janji = ucapkan(TEREKAM, 'halo')
    if (cara === 'bisu') usePengaturan.getState().aturSuara(false)
    else if (cara === 'narasi') usePengaturan.getState().atur('narasi', false)
    else usePengaturan.getState().aturVolume(0)
    await janji
    expect(howl.semua[0].stop).toHaveBeenCalledOnce()
    await ucapkan(TEREKAM, 'tetap diam')
    expect(howl.semua).toHaveLength(1)
  },
)
