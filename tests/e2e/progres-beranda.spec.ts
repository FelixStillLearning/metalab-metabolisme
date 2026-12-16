import { expect, test } from '@playwright/test'

test('batal dan mulai ulang semua episode dari peta materi', async ({ page }) => {
  await page.goto('/')
  const tombol = (name: string) => page.getByRole('button', { name, exact: true })
  await expect(tombol('Mulai belajar')).toBeVisible()
  const mulai = await page.evaluate(() => {
    const waktu = Date.now() - 3600000
    localStorage.setItem('metalab-mulai-progres', String(waktu))
    const isi = (key: string, state: object) =>
      localStorage.setItem(key, JSON.stringify({ state, version: 0 }))
    isi('metalab-siswa', { nama: 'Dina', kelas: 'XII' })
    isi('metalab-pengaturan', { suaraAktif: false, volume: 0.3 })
    isi('metalab-jawaban', { draf: { a: 'Glukosa' }, hasil: null })
    return waktu
  })
  await page.reload()
  await expect(tombol('Mulai belajar')).toBeVisible()
  await page.goto('/#/peta-materi')
  await expect(tombol('Mulai dari awal')).toBeInViewport({ ratio: 1 })
  await tombol('Mulai dari awal').click()
  await tombol('Batal').click()
  await expect(page.getByRole('dialog')).toBeHidden()
  expect(await page.evaluate(() => localStorage.getItem('metalab-jawaban'))).toContain('Glukosa')
  expect(await page.evaluate(() => Number(localStorage.getItem('metalab-mulai-progres')))).toBe(
    mulai,
  )
  await tombol('Mulai dari awal').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Mulai dari awal' }).click()
  await expect(page).toHaveURL(/#\/peta-materi$/)
  await expect(tombol('Mulai dari awal')).toBeDisabled()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  const data = await page.evaluate(() => ({ ...localStorage }))
  expect(Object.keys(data).filter((k) => k.startsWith('metalab-jawaban'))).toEqual([])
  expect(Number(data['metalab-mulai-progres'])).toBeGreaterThan(mulai)
  expect(JSON.parse(data['metalab-siswa']).state).toEqual({ nama: 'Dina', kelas: 'XII' })
  expect(JSON.parse(data['metalab-pengaturan']).state).toMatchObject({
    suaraAktif: false,
    volume: 0.3,
  })
  await page.getByRole('link', { name: 'Beranda', exact: true }).click()
  await expect(tombol('Mulai belajar')).toBeVisible()
  await page.reload()
  await expect(tombol('Mulai dari awal')).toHaveCount(0)
})

test('mode tenang tersimpan di beranda dan peta', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Atur volume' }).click()
  await page.getByRole('switch', { name: /Mode tenang/ }).check()
  await expect(page.locator('main')).toHaveAttribute('data-tenang', 'true')
  await page.goto('/#/peta-materi')
  await page.reload()
  await expect(page.locator('main')).toHaveAttribute('data-tenang', 'true')
  await page.getByRole('button', { name: 'Atur volume' }).click()
  await expect(page.getByRole('switch', { name: /Mode tenang/ })).toBeChecked()
})
test('batal keluar dan kembali ke peta', async ({ page }, info) => {
  test.skip(info.project.name === 'hp-tegak', 'Episode dimainkan mendatar')
  await page.goto('/#/episode/1')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  const keluar = page.getByRole('button', { name: 'Keluar dari episode' })
  await keluar.click()
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page.getByRole('button', { name: 'Jeda (spasi)' })).toBeVisible()
  await keluar.click()
  await page.getByRole('link', { name: 'Keluar', exact: true }).click()
  await expect(page).toHaveURL(/peta-materi$/)
})
