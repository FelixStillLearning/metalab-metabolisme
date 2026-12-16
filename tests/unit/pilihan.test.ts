import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { kendali } from '../../src/features/pemutar-episode/mesin'
import { mintaKetukSemua, mintaPilihan } from '../../src/features/pemutar-episode/pilihan'
import { usePemutar } from '../../src/stores/pemutar'

const isi = { judul: 'Pilih', opsi: [{ teks: 'salah' }, { teks: 'benar' }] }

beforeEach(() => {
  vi.spyOn(Math, 'random').mockReturnValue(0.99)
  usePemutar.setState({ pilihan: null, dijeda: false, kalimat: '' })
})

test('penjelasan teks menahan jawaban lalu membuka pilihan secara otomatis', async () => {
  vi.useFakeTimers()
  const janji = mintaPilihan(new AbortController().signal, isi, 1, () => {
    usePemutar.setState({ kalimat: 'Perhatikan lagi.' })
  })
  const pilih = usePemutar.getState().pilihan!.pilih
  const salah = pilih(0)
  expect(usePemutar.getState().pilihan?.memeriksa).toBe(true)
  await pilih(1)
  expect(usePemutar.getState().pilihan).not.toBeNull()
  await vi.advanceTimersByTimeAsync(5000)
  await salah
  await pilih(1)
  await janji
  vi.useRealTimers()
})

test('petunjuk yang sama hanya menahan sasaran 500 ms, petunjuk baru tetap lengkap', async () => {
  vi.useFakeTimers()
  try {
    const janji = mintaKetukSemua(
      new AbortController().signal,
      'Pilih tahap',
      [1, 2, 3, 4].map(String).map((teks) => ({ teks })),
      async () => {},
      {
        indeks: [0, 1, 2],
        salah: (i) => {
          usePemutar.setState({ kalimat: i === 2 ? 'Petunjuk lain' : 'Coba lagi' })
        },
      },
    )
    const pilih = usePemutar.getState().pilihan!.pilih
    for (const i of [0, 1, 1, 2]) {
      const hasil = pilih(i)
      const pilihan = () => usePemutar.getState().pilihan
      expect(pilihan()?.salahBerulang).toBe(i === 1 ? i : undefined)
      await vi.advanceTimersByTimeAsync(499)
      expect(pilihan()?.memeriksa).toBe(true)
      await vi.advanceTimersByTimeAsync(1)
      expect(pilihan()?.memeriksa).toBe(i !== 1)
      if (i !== 1) await vi.advanceTimersByTimeAsync(1100)
      await hasil
      expect(pilihan()?.salahBerulang).toBeUndefined()
    }
    await pilih(3)
    await janji
  } finally {
    vi.useRealTimers()
  }
})

test('pengecoh menahan semua sasaran selama penjelasan berlangsung', async () => {
  let lanjut!: () => void
  const penjelasan = new Promise<void>((resolve) => {
    lanjut = resolve
  })
  const ketuk = vi.fn(async () => {})
  const janji = mintaKetukSemua(new AbortController().signal, 'Pilih', isi.opsi, ketuk, {
    indeks: [0],
    salah: () => penjelasan,
  })
  const pilih = usePemutar.getState().pilihan!.pilih
  const salah = pilih(0)
  await pilih(1)
  expect(ketuk).not.toHaveBeenCalled()
  lanjut()
  await salah
  await pilih(1)
  await janji
})
afterEach(() => {
  kendali.otomatis = false
  vi.restoreAllMocks()
})

test('pilihan acak mempertahankan jawaban dan indeks umpan balik', async () => {
  vi.mocked(Math.random).mockReturnValue(0)
  const salah = vi.fn()
  const janji = mintaPilihan(new AbortController().signal, isi, 1, salah)
  const pilihan = usePemutar.getState().pilihan!
  expect(pilihan.opsi.map((o) => o.teks)).toEqual(['benar', 'salah'])
  await pilihan.pilih(1)
  expect(salah).toHaveBeenCalledWith(0)
  await pilihan.pilih(0)
  await janji
})

test('pilihan menahan jawaban salah, indeks tidak valid, dan input selama jeda', async () => {
  const salah = vi.fn()
  const selesai = vi.fn()
  const janji = mintaPilihan(new AbortController().signal, isi, 1, salah).then(selesai)
  const pilih = usePemutar.getState().pilihan!.pilih
  await pilih(99)
  await pilih(0)
  expect(salah).toHaveBeenCalledExactlyOnceWith(0)
  usePemutar.setState({ dijeda: true })
  await pilih(1)
  expect(selesai).not.toHaveBeenCalled()
  usePemutar.setState({ dijeda: false })
  await pilih(1)
  await janji
  expect(usePemutar.getState().pilihan).toBeNull()
  expect(selesai).toHaveBeenCalledOnce()
})

test('abort menghapus pilihan dan callback lama tidak dapat menjawab lagi', async () => {
  const kontrol = new AbortController()
  const salah = vi.fn()
  const janji = mintaPilihan(kontrol.signal, isi, 1, salah)
  const ditolak = expect(janji).rejects.toMatchObject({ name: 'AbortError' })
  const pilih = usePemutar.getState().pilihan!.pilih
  kontrol.abort()
  await ditolak
  await pilih(0)
  expect(salah).not.toHaveBeenCalled()
  expect(usePemutar.getState().pilihan).toBeNull()
})

test('kegagalan umpan balik yang terlambat tidak menghapus pilihan putaran baru', async () => {
  let gagal!: (e: Error) => void
  const umpanBalik = new Promise<void>((_, reject) => {
    gagal = reject
  })
  const kontrol = new AbortController()
  const lama = mintaPilihan(kontrol.signal, isi, 1, () => umpanBalik)
  const ditolak = expect(lama).rejects.toMatchObject({ name: 'AbortError' })
  const tanggapan = usePemutar.getState().pilihan!.pilih(0)
  kontrol.abort()
  await ditolak
  const baru = mintaPilihan(new AbortController().signal, isi, 1, () => {})
  const pilihanBaru = usePemutar.getState().pilihan!
  gagal(new Error('terlambat'))
  await tanggapan
  expect(usePemutar.getState().pilihan).toBe(pilihanBaru)
  pilihanBaru.pilih(1)
  await baru
})

test('ketuk semua: tiap sasaran sekali, sasaran yang sudah diketuk hilang, selesai setelah semuanya', async () => {
  const ketuk = vi.fn(async () => {})
  const selesai = vi.fn()
  const sasaran = [
    { teks: 'NAD⁺ atas', posisi: [100, 100] as [number, number] },
    { teks: 'NAD⁺ bawah', posisi: [100, 300] as [number, number] },
  ]
  const janji = mintaKetukSemua(new AbortController().signal, 'Ketuk NAD⁺', sasaran, ketuk).then(
    selesai,
  )
  const pilih = usePemutar.getState().pilihan!.pilih
  usePemutar.setState({ dijeda: true })
  await pilih(1)
  expect(ketuk).not.toHaveBeenCalled()
  usePemutar.setState({ dijeda: false })
  await pilih(1)
  await pilih(1)
  expect(ketuk).toHaveBeenCalledExactlyOnceWith(1)
  expect(usePemutar.getState().pilihan!.opsi[1].selesai).toBe(true)
  expect(selesai).not.toHaveBeenCalled()
  await pilih(0)
  await janji
  expect(ketuk).toHaveBeenCalledTimes(2)
  expect(usePemutar.getState().pilihan).toBeNull()
})

test('ketuk kumpulkan: pengecoh memberi umpan balik, tidak terkumpul, dan tidak dihitung', async () => {
  const ketuk = vi.fn(async () => {})
  const salah = vi.fn()
  const selesai = vi.fn()
  const sasaran = ['piruvat', 'CO₂', 'NADH'].map((teks) => ({
    teks,
    posisi: [100, 100] as [number, number],
  }))
  const janji = mintaKetukSemua(new AbortController().signal, 'Ketuk hasil', sasaran, ketuk, {
    indeks: [1],
    salah,
  }).then(selesai)
  const pilih = usePemutar.getState().pilihan!.pilih
  await pilih(1)
  await pilih(1)
  expect(salah).toHaveBeenCalledTimes(2)
  expect(salah).toHaveBeenCalledWith(1)
  expect(ketuk).not.toHaveBeenCalled()
  expect(usePemutar.getState().pilihan!.opsi[1].selesai).toBeUndefined()
  await pilih(0)
  await pilih(2)
  await janji
  expect(selesai).toHaveBeenCalledOnce()
  expect(ketuk.mock.calls).toEqual([[0], [2]])
})

test('mode otomatis: pilihan langsung benar dan semua sasaran (tanpa pengecoh) diketuk sendiri', async () => {
  kendali.otomatis = true
  const salah = vi.fn()
  await mintaPilihan(new AbortController().signal, isi, 1, salah)
  expect(salah).not.toHaveBeenCalled()
  const ketuk = vi.fn(async () => {})
  const sasaran = ['a', 'b', 'c'].map((teks) => ({ teks }))
  await mintaKetukSemua(new AbortController().signal, 'Ketuk', sasaran, ketuk, {
    indeks: [1],
    salah,
  })
  expect(ketuk.mock.calls).toEqual([[0], [2]])
  expect(usePemutar.getState().pilihan).toBeNull()
})

test('pilihan konfirmasi memperlihatkan pemeriksaan dan membuka kembali setelah umpan balik', async () => {
  let selesaiBalik!: () => void
  const balik = new Promise<void>((resolve) => {
    selesaiBalik = resolve
  })
  const janji = mintaPilihan(
    new AbortController().signal,
    { ...isi, konfirmasi: true },
    1,
    () => balik,
  )
  const pilih = usePemutar.getState().pilihan!.pilih
  const sedang = pilih(0)
  expect(usePemutar.getState().pilihan!.memeriksa).toBe(true)
  selesaiBalik()
  await sedang
  expect(usePemutar.getState().pilihan!.memeriksa).toBe(false)
  expect(usePemutar.getState().pilihan!.pesan).toContain('Pilih lagi')
  await pilih(1)
  await janji
  expect(usePemutar.getState().pilihan).toBeNull()
})
