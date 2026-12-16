import { beforeEach, describe, expect, it } from 'vitest'
import { mulaiUlangProgres, periksaMasaProgres } from '../../src/app/masaProgres'

describe('masa progres', () => {
  beforeEach(() => localStorage.clear())

  it('reset manual membersihkan lima episode dan memulai enam jam baru', () => {
    const jam = 3600000
    periksaMasaProgres(localStorage, jam)
    for (const akhiran of ['', '-e0', '-e2', '-e3', '-e4']) {
      localStorage.setItem('metalab-jawaban' + akhiran, 'lama')
    }
    mulaiUlangProgres(localStorage, 5 * jam)
    expect(localStorage.length).toBe(1)
    localStorage.setItem('metalab-jawaban', 'baru')
    expect(periksaMasaProgres(localStorage, 7 * jam).sisa).toBe(4 * jam)
    expect(localStorage.getItem('metalab-jawaban')).toBe('baru')
    expect(periksaMasaProgres(localStorage, 11 * jam).kedaluwarsa).toBe(true)
  })

  it('mempertahankan jawaban sebelum enam jam dan menghapusnya saat kedaluwarsa', () => {
    localStorage.setItem('metalab-jawaban-e0', 'jawaban')
    localStorage.setItem('metalab-siswa', 'identitas')
    const mulai = 1000000
    periksaMasaProgres(localStorage, mulai)
    expect(periksaMasaProgres(localStorage, mulai + 6 * 60 * 60 * 1000 - 1).kedaluwarsa).toBe(false)
    expect(localStorage.getItem('metalab-jawaban-e0')).toBe('jawaban')
    expect(periksaMasaProgres(localStorage, mulai + 6 * 60 * 60 * 1000).kedaluwarsa).toBe(true)
    expect(localStorage.getItem('metalab-jawaban-e0')).toBeNull()
    expect(localStorage.getItem('metalab-siswa')).toBe('identitas')
  })
})
