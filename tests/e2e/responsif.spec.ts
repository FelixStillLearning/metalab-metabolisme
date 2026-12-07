import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('area ketuk beranda tidak saling menutupi pada layar pendek sampai ultrawide', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'ukuran diuji dalam satu alur')
  await page.goto('/')
  for (const [width, height] of [
    [502, 501],
    [667, 280],
    [844, 320],
    [1024, 768],
    [2560, 720],
    [3440, 1440],
  ]) {
    await page.setViewportSize({ width, height })
    const sel = (await page.getByRole('button', { name: 'Letupkan sel' }).boundingBox())!
    for (const nama of ['Atur volume', 'Layar penuh', 'Ajak bicara ilmuwan']) {
      const tombol = await page
        .getByRole('button', { name: nama, includeHidden: true })
        .boundingBox()
      if (!tombol) continue
      const irisanX =
        Math.min(sel.x + sel.width, tombol.x + tombol.width) - Math.max(sel.x, tombol.x)
      const irisanY =
        Math.min(sel.y + sel.height, tombol.y + tombol.height) - Math.max(sel.y, tombol.y)
      expect(Math.min(irisanX, irisanY), `${nama} ${width}×${height}`).toBeLessThanOrEqual(1)
    }
  }
})

test('kontrol peta bisa dijangkau pada layar sempit saat daftar episode dibuka', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'ukuran diuji dalam satu alur')
  await page.setViewportSize({ width: 240, height: 320 })
  await page.goto('/#/peta-materi')
  await expect(page.getByRole('link', { name: 'Beranda' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Respirasi Aerob' }).click()
  await expect(page.getByText('Dekarboksilasi oksidatif', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(240)
})

test('sampul tetap utuh dan panggung terpusat pada rasio dekat persegi', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'ukuran diuji dalam satu alur')
  await page.setViewportSize({ width: 502, height: 501 })
  for (const episode of [0, 1, 2, 3, 4]) {
    await page.goto(`/#/episode/${episode}`)
    const panggung = (await page.locator('[data-panggung]').boundingBox())!
    expect(panggung.x + panggung.width / 2).toBeCloseTo(251, 0)
    expect(panggung.y + panggung.height / 2).toBeCloseTo(250.5, 0)
    expect(panggung.width / panggung.height).toBeCloseTo(16 / 9, 2)
    await expect(page.getByRole('button', { name: 'Mulai episode' })).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('link', { name: 'Peta materi' })).toBeInViewport({ ratio: 1 })
  }

  await page.setViewportSize({ width: 240, height: 320 })
  const kembali = page.getByRole('link', { name: 'Peta materi' })
  await kembali.scrollIntoViewIfNeeded()
  await expect(kembali).toBeInViewport({ ratio: 1 })
})
