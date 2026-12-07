import { beforeEach, describe, expect, it } from 'vitest'
import { periksaMasaProgres } from '../../src/app/masaProgres'

describe('masa progres', () => {
  beforeEach(() => localStorage.clear())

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
