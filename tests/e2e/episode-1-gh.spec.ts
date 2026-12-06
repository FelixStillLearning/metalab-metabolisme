import { expect, test, type Page } from '@playwright/test'
import { skalaLayar } from './bantu/skala.js'

const jawaban = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('metalab-jawaban')!).state)

const ALASAN_C = 'Glukosa perlu dua fosfat agar terbelah, dan tiap ATP memberi satu fosfat.'
const ALASAN_E = 'Terbentuk 4 ATP, dikurangi 2 ATP yang dipakai di awal.'
const tombol = (page: Page, nama: string) => page.getByRole('button', { name: nama, exact: true })
const gelembung = (page: Page) => page.locator('[data-gelembung]')
type Kotak = { x: number; y: number; width: number; height: number }
const bertumpuk = (a: Kotak, b: Kotak) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name === 'hp-tegak', 'Soal dimainkan saat HP miring')
  await page.addInitScript(() => {
    localStorage.setItem(
      'metalab-pengaturan',
      JSON.stringify({ state: { suaraAktif: false }, version: 0 }),
    )
  })
  test.setTimeout(90000)
  await page.goto('/#/?cepat')
  await page.getByRole('button', { name: 'Mulai belajar' }).click()
  await page.getByLabel('Nama', { exact: true }).fill('Siswa Uji')
  await page.getByLabel('Kelas', { exact: true }).fill('XII')
  await page.getByRole('button', { name: 'Lanjut ke peta materi' }).click()
  await page.getByRole('button', { name: 'Respirasi Aerob', exact: true }).click()
  await page.getByRole('link', { name: 'Buka Glikolisis' }).click()
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  await tombol(page, 'Glukosa (6 atom C)').click({ timeout: 15000 })
  await tombol(page, '2 tahap').click({ timeout: 15000 })
  // POE c tebakan 2
  await tombol(page, 'ATP 1').click({ timeout: 15000 })
  await tombol(page, 'ATP 2').click()
  await page.getByRole('button', { name: ALASAN_C }).click()
  await page.getByRole('button', { name: 'Kunci tebakan, lanjutkan video' }).click()
  await page.getByRole('button', { name: ALASAN_C }).click({ timeout: 25000 })
  await page.getByRole('button', { name: 'Lanjutkan video' }).click()
  await tombol(page, 'NAD⁺ 1').click({ timeout: 15000 })
  await tombol(page, 'NAD⁺ 2').click()
  for (let i = 1; i <= 4; i++) await tombol(page, `Fosfat ${i}`).click({ timeout: 15000 })
  // POE e tebakan 4 (belum tepat), supaya Lembar Hasil menampilkan tebakan asli
  await expect(page.locator('#poe-tebak-judul')).toBeVisible({ timeout: 20000 })
  for (let i = 1; i <= 4; i++) await tombol(page, `ATP ${i}`).click()
  await page.getByRole('button', { name: ALASAN_E }).click()
  await page.getByRole('button', { name: 'Kunci tebakan, lanjutkan video' }).click()
  await page.getByRole('button', { name: ALASAN_E }).click({ timeout: 30000 })
  await page.getByRole('button', { name: 'Lanjutkan video' }).click()
})

test('soal g dan h, lalu Lembar Hasil dari jawaban putaran ini', async ({ page }) => {
  // g: pengecoh ditolak dengan umpan balik, tetap di tempat
  const co2 = page.locator('[data-chip="co2"]')
  await expect(co2).toHaveCount(1, { timeout: 20000 })
  await expect(page.locator('[data-molecule="piruvat"]')).toHaveCount(0)
  const panggung = (await page.locator('[data-panggung]').boundingBox())!
  const periksaTengah = async (pemilih: string) => {
    await expect(async () => {
      const kotak = await Promise.all(
        (await page.locator(pemilih).all()).map(async (c) => (await c.boundingBox())!),
      )
      const kiri = Math.min(...kotak.map((k) => k.x))
      const kanan = Math.max(...kotak.map((k) => k.x + k.width))
      expect(Math.abs((kiri + kanan) / 2 - (panggung.x + panggung.width / 2))).toBeLessThan(6)
    }).toPass()
  }
  await periksaTengah('[data-chip]')
  await expect(co2.locator('[data-molecule="co2"]')).toHaveAttribute('data-karbon', '1')
  await expect(co2.locator('[data-molecule="co2"]')).toHaveAttribute('data-oksigen', '2')
  await expect(page.locator('[data-chip="o2"] [data-molecule="o2"]')).toHaveAttribute(
    'data-oksigen',
    '2',
  )
  await expect(page.locator('[data-chip="pir"] [data-carbon]:not([data-bayangan])')).toHaveCount(3)
  await expect(page.locator('[data-petunjuk]')).toHaveText('Ketuk hasil glikolisis', {
    timeout: 15000,
  })
  await tombol(page, 'CO₂').click({ timeout: 15000 })
  await expect(gelembung(page)).toHaveText(
    'CO₂ belum dilepas di glikolisis: karbon masih utuh di asam piruvat (3 + 3 = 6).',
  )
  await tombol(page, 'O₂').click()
  await expect(gelembung(page)).toHaveText(
    'Glikolisis tidak menghasilkan dan tidak memakai oksigen.',
  )
  await expect(page.locator('[data-terkumpul]')).toHaveCount(0)
  for (const nama of ['2 asam piruvat', '2 NADH', '2 ATP bersih', '2 H₂O'])
    await tombol(page, nama).click()
  await expect(page.locator('[data-terkumpul]')).toHaveCount(4)
  await periksaTengah('[data-terkumpul]')
  await expect(gelembung(page)).toHaveText(
    'Hasil glikolisis: 2 asam piruvat, 2 NADH, 2 ATP bersih, dan 2 molekul air.',
    { timeout: 15000 },
  )
  await expect(co2).toHaveCount(0)
  expect((await jawaban(page)).draf.g).toBe('2 asam piruvat, 2 NADH, 2 ATP (bersih), 2 H₂O')

  // h: rumpang diisi berurutan, pilihan salah menahan
  const terisi = page.locator('[data-rumpang="terisi"]')
  await tombol(page, '6 CO₂').click({ timeout: 20000 })
  await expect(page.locator('[data-chip], [data-molecule="piruvat"]')).toHaveCount(0)
  const kartu = (await page.locator('.pemutar-lengkapi').boundingBox())!
  expect(Math.abs(kartu.x + kartu.width / 2 - (panggung.x + panggung.width / 2))).toBeLessThan(2)
  const pendamping = page.locator('.pemutar-pendamping')
  await expect(pendamping).toBeInViewport({ ratio: 1 })
  // Di HP miring maskot ikut diperkecil bersama pemutar; lebarnya diukur sebelum skala
  expect((await pendamping.boundingBox())!.width / (await skalaLayar(page))).toBeGreaterThanOrEqual(
    test.info().project.name === 'desktop' ? 160 : 100,
  )
  expect(bertumpuk(kartu, (await pendamping.boundingBox())!), 'maskot kanan di luar kartu').toBe(
    false,
  )
  expect(bertumpuk(kartu, (await page.locator('.pemutar-panduan').boundingBox())!)).toBe(false)
  await expect(tombol(page, '6 CO₂')).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(() => tombol(page, '6 CO₂').evaluate((el) => getComputedStyle(el, '::before').filter))
    .toContain('hue-rotate')
  await expect(tombol(page, '6 CO₂')).toHaveCSS('font-family', /Atkinson Hyperlegible/)
  await expect(gelembung(page)).toHaveText(
    'Karbon glukosa masih utuh di asam piruvat: 3 + 3 = 6, belum ada CO₂.',
  )
  await expect(terisi).toHaveCount(0)
  await expect(page.locator('[data-petunjuk]')).toHaveText('Pilih jawaban untuk rumpang 1.')
  await tombol(page, '2 asam piruvat (3 C)').click()
  await expect(terisi).toHaveCount(1)
  await expect(page.locator('[data-petunjuk]')).toHaveText('Pilih jawaban untuk rumpang 2.')
  await expect(page.locator('.pemutar-lengkapi [aria-pressed="true"]')).toHaveCount(0)
  await tombol(page, 'membran krista').click()
  await expect(gelembung(page)).toHaveText('Membran krista adalah tempat transpor elektron.')
  await tombol(page, 'sitosol').click()
  await tombol(page, 'aerob (memakai oksigen)').click()
  await expect(gelembung(page)).toHaveText(
    'Lihat lagi: tidak ada oksigen yang dipakai sepanjang episode ini.',
  )
  await expect(terisi).toHaveCount(2)
  await tombol(page, 'anaerob (tanpa oksigen)').click()
  await tombol(page, '2 NADH dan 4 ATP').click()
  await expect(gelembung(page)).toHaveText(
    '4 ATP terbentuk, tetapi 2 dipakai di awal; bersihnya 2.',
  )
  await expect(terisi).toHaveCount(3)
  await expect(page.locator('.pemutar-lengkapi h2')).toBeInViewport({ ratio: 0.9999 })
  expect(
    await page.locator('.pemutar-lengkapi').evaluate((e) => e.scrollWidth - e.clientWidth),
  ).toBe(0)
  expect(
    bertumpuk(
      (await page.locator('.pemutar-lengkapi').boundingBox())!,
      (await pendamping.boundingBox())!,
    ),
    'maskot tetap terlihat setelah kalimat terisi',
  ).toBe(false)
  await tombol(page, '2 NADH dan 2 ATP').click()
  await expect(page.locator('svg text', { hasText: 'GLIKOLISIS' })).toHaveCount(1, {
    timeout: 15000,
  })
  expect((await jawaban(page)).draf.h).toBe(
    'Glikolisis adalah pemecahan satu glukosa (6 C) menjadi 2 asam piruvat (3 C) di sitosol dalam kondisi anaerob (tanpa oksigen), dengan hasil sampingan 2 NADH dan 2 ATP.',
  )
  const piruvatAkhir = page.locator('[data-molecule="piruvat"]')
  await expect(piruvatAkhir).toHaveCount(2, { timeout: 15000 })
  await expect(piruvatAkhir.locator('[data-carbon]:not([data-bayangan])')).toHaveCount(6)

  // Akhir episode: draf menjadi hasil, lalu Lembar Hasil
  await page.waitForURL(/#\/episode\/1\/hasil/, { timeout: 30000 })
  const { hasil, hasilPoe } = await jawaban(page)
  expect(Object.keys(hasil).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'g', 'h'])
  expect(hasilPoe.e).toEqual({ tebakan: 4, alasan: 1, penjelasan: 1 })
  await expect(page.getByRole('heading', { name: 'Bagan glikolisismu' })).toBeVisible()
  await expect(page.locator('[data-pin]')).toHaveCount(7)
  await expect(page.locator('[data-poe="e"] .guess s')).toHaveText('4')
  await expect(page.locator('.hasil-identitas')).toContainText('Siswa Uji')
  await page.getByRole('link', { name: 'Lanjut', exact: true }).click()
  await expect(page).toHaveURL(/#\/episode\/1\/penutup$/)
  await page.getByRole('link', { name: 'Ke peta materi' }).click()
  await expect(page).toHaveURL(/#\/peta-materi$/)
})
