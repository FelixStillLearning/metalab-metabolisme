import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import PetaMateri from '../../src/features/peta-materi/PetaMateri'
import { bunyi, musik, putar } from '../../src/lib/suara'
import { SOAL, TABEL } from '../../src/episodes/episode-0-pengantar/isi'
import { useJawabanE0 } from '../../src/stores/jawaban-episode-0'
import { useJawaban } from '../../src/stores/jawaban'
import { useJawabanE2 } from '../../src/stores/jawaban-episode-2'
import { useJawabanE3 } from '../../src/stores/jawaban-episode-3'
import { useJawabanE4 } from '../../src/stores/jawaban-episode-4'

vi.mock('../../src/lib/suara', () => ({
  bunyi: vi.fn(),
  putar: vi.fn(),
  siapkan: vi.fn(),
  musik: vi.fn(),
  bolehBersuaraSendiri: () => false,
}))
afterEach(() => {
  cleanup()
  useJawabanE0.setState({ hasil: null })
  useJawaban.setState({ hasil: null })
  useJawabanE2.setState({ hasil: null })
  useJawabanE3.setState({ hasil: null })
  useJawabanE4.setState({ hasil: null })
})

test('arahan maskot mengikuti episode yang belum selesai', async () => {
  useJawabanE0.setState({ hasil: { jawaban: {}, tabel: {} } })
  useJawaban.setState({ hasil: { h: 'selesai' } })
  const tersimpan = localStorage.getItem('metalab-jawaban')!
  useJawaban.setState({ hasil: null })
  localStorage.setItem('metalab-jawaban', tersimpan)
  await useJawaban.persist.rehydrate()
  render(
    <MemoryRouter>
      <PetaMateri />
    </MemoryRouter>,
  )
  await userEvent.setup().click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  expect(screen.getByText('Lanjut ke Dekarboksilasi Oksidatif, yuk!')).toBeInTheDocument()

  act(() => useJawabanE2.setState({ hasil: useJawabanE2.getState().draf }))
  expect(screen.getByText('Lanjut ke Siklus Krebs, yuk!')).toBeInTheDocument()
  act(() => useJawabanE3.setState({ hasil: useJawabanE3.getState().draf }))
  expect(screen.getByText('Lanjut ke Transpor Elektron, yuk!')).toBeInTheDocument()
  act(() => useJawabanE4.setState({ hasil: useJawabanE4.getState().draf }))
  expect(screen.getByText('Hebat, kamu sudah menyelesaikan Respirasi Aerob!')).toBeInTheDocument()
})

test('maskot menyarankan Pengantar sampai episode selesai', async () => {
  const user = userEvent.setup()
  useJawabanE0.setState({ hasil: null })
  render(
    <MemoryRouter>
      <PetaMateri />
    </MemoryRouter>,
  )
  expect(screen.getByText('Mulai dari Pengantar dulu, yuk!')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  expect(screen.getByText('Mulai dari Pengantar dulu, yuk!')).toBeInTheDocument()

  useJawabanE0.setState({
    hasil: {
      jawaban: Object.fromEntries(SOAL.map((soal) => [soal.k, soal.jawaban])),
      tabel: Object.fromEntries(
        TABEL.map((baris) => [baris.k, { 0: baris.sel[0], 1: baris.sel[1] }]),
      ),
    },
  })
  expect(await screen.findByText('Mulai dari Glikolisis, ya!')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  expect(screen.getByText('Ketuk Respirasi Aerob, yuk!')).toBeInTheDocument()
})

test('arahan Respirasi Aerob tetap tampil setelah progres Pengantar dimuat ulang', async () => {
  const jawaban = useJawabanE0.getState()
  jawaban.mulai()
  for (const soal of SOAL) jawaban.catat(soal.k)
  for (const baris of TABEL) {
    jawaban.catatSel(baris.k, 0)
    jawaban.catatSel(baris.k, 1)
  }
  expect(jawaban.selesaikan()).toBe(true)
  const tersimpan = localStorage.getItem('metalab-jawaban-e0')!
  useJawabanE0.setState({ hasil: null })
  localStorage.setItem('metalab-jawaban-e0', tersimpan)
  await useJawabanE0.persist.rehydrate()

  render(
    <MemoryRouter>
      <PetaMateri />
    </MemoryRouter>,
  )
  expect(screen.getByText('Ketuk Respirasi Aerob, yuk!')).toBeInTheDocument()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  expect(screen.getByText('Mulai dari Glikolisis, ya!')).toBeInTheDocument()
})

test('suara peta hanya dipicu interaksi buka, tutup, dan kembali', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <PetaMateri />
    </MemoryRouter>,
  )
  expect(putar).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  expect(putar).toHaveBeenLastCalledWith('buka-peta')
  await user.click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  expect(putar).toHaveBeenLastCalledWith('tutup-peta')
  await user.click(screen.getByRole('link', { name: 'Beranda' }))
  expect(putar).toHaveBeenLastCalledWith('kembali')
  expect(putar).toHaveBeenCalledTimes(3)
})

test('membuka episode dari peta memutar suara masuk', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <PetaMateri />
    </MemoryRouter>,
  )
  await user.click(screen.getByRole('button', { name: 'Respirasi Aerob' }))
  vi.mocked(bunyi).mockClear()
  await user.click(screen.getByRole('link', { name: 'Buka Glikolisis' }))
  expect(bunyi).toHaveBeenCalledExactlyOnceWith('melesat')
})

test('peta memakai musik menu dan menghentikannya saat halaman ditutup', () => {
  const { unmount } = render(
    <MemoryRouter>
      <PetaMateri />
    </MemoryRouter>,
  )
  expect(musik).toHaveBeenCalledExactlyOnceWith(true, 'musik-menu')
  unmount()
  expect(musik).toHaveBeenLastCalledWith(false)
})
