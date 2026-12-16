import { expect, test, type Page } from '@playwright/test'
import { JAWABAN, POE, RUMPANG, ZAT, type PoeE3 } from '../../src/episodes/episode-3-krebs/isi.js'

async function mulai(page: Page) {
  await page.addInitScript(() => {
    performance.setResourceTimingBufferSize(2000)
    if (sessionStorage.getItem('e3-siap')) return
    sessionStorage.setItem('e3-siap', '1')
    localStorage.setItem(
      'metalab-pengaturan',
      JSON.stringify({ state: { suaraAktif: false }, version: 0 }),
    )
    for (const key of ['metalab-jawaban', 'metalab-jawaban-e0', 'metalab-jawaban-e2'])
      localStorage.setItem(key, 'data lama')
  })
  await page.goto('/#/episode/3?cepat')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  await page.getByRole('button', { name: 'Asetil KoA (2 C)', exact: true }).click()
  await page.getByRole('button', { name: 'Oksaloasetat (4 C)', exact: true }).click()
  await page.getByRole('button', { name: '8 tahap', exact: true }).click()
}
async function tebak(page: Page, k: PoeE3, i: number, drag = false) {
  await expect(page.locator('#poe-tebak-judul')).toHaveText(POE[k].judul, { timeout: 20000 })
  const token = page.getByRole('button', { name: POE[k].zat[i], exact: true })
  if (drag) {
    const a = (await token.boundingBox())!,
      b = (await page.locator('.poe-zone').boundingBox())!
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 })
    await page.mouse.up()
  } else {
    await token.focus()
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('#cnt')).toHaveText(POE[k].zat[i])
  await page.getByRole('button', { name: 'Kunci prediksi' }).click()
}
async function jelaskan(page: Page, k: PoeE3) {
  await expect(page.locator('#poe-explain-judul')).toBeVisible({ timeout: 30000 })
  // Pilihan pertama di Jelaskan tetap direkam walau kemudian diperbaiki.
  await page.getByRole('button', { name: POE[k].alasan[2], exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lanjutkan video', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: POE[k].alasan[1], exact: true }).click()
  const lanjut = page.getByRole('button', { name: 'Lanjutkan video', exact: true })
  await expect(lanjut).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.pemutar-latar')).toHaveCSS('opacity', '1')
  const kartu = (await page.locator('.poe-card-explain').boundingBox())!
  expect(kartu.width).toBeGreaterThan(kartu.height)
  expect(kartu.x + kartu.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, 0)
  await page.screenshot({ path: test.info().outputPath(`jelaskan-${k}.png`) })
  await lanjut.click()
}
async function tempatkan(page: Page) {
  for (const z of ZAT) {
    await page.getByRole('button', { name: `Seret ${z.nama} ke tahap`, exact: true }).waitFor()
    const progres = page.locator('[data-progres-zat]')
    await expect(progres).toHaveText(`Ditemukan 0 dari ${z.tahap.length}`)
    await expect(page.locator('[data-model-tahap]')).toHaveCount(0)
    // Area seret berada tepat di atas gambar zat yang terlihat
    const pegangan = (await page
      .getByRole('button', { name: `Seret ${z.nama} ke tahap`, exact: true })
      .boundingBox())!
    const gambarZat = (await page.locator('[data-objek="zat"]').boundingBox())!
    expect(
      Math.abs(pegangan.y + pegangan.height / 2 - (gambarZat.y + gambarZat.height / 2)),
    ).toBeLessThan(gambarZat.height / 2)
    const salah = [1, 2, 3, 4, 5, 6, 7, 8].find((n) => !(z.tahap as readonly number[]).includes(n))!
    await page.getByRole('button', { name: `${z.nama} ke tahap ${salah}`, exact: true }).click()
    await expect(page.locator('[data-gelembung]')).toContainText(z.petunjuk)
    if (z.k === 'd') {
      const ulang = page.getByRole('button', { name: 'H₂O ke tahap 3', exact: true })
      await ulang.click()
      await expect(ulang).toHaveAttribute('data-salah-berulang', 'true')
      await expect(ulang).toBeEnabled({ timeout: 1200 })
      await expect(progres).toHaveText('Ditemukan 0 dari 2')
    }
    for (const n of z.tahap) {
      const b = page.getByRole('button', { name: `${z.nama} ke tahap ${n}`, exact: true })
      await expect(b).toBeEnabled()
      const r = (await b.boundingBox())!
      expect(r.height).toBeGreaterThanOrEqual(44)
      expect(r.width).toBeGreaterThanOrEqual(44)
      const sumber = (await page
        .getByRole('button', { name: `Seret ${z.nama} ke tahap`, exact: true })
        .boundingBox())!
      await page.mouse.move(sumber.x + sumber.width / 2, sumber.y + sumber.height / 2)
      await page.mouse.down()
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 10 })
      await page.mouse.up()
      await expect(b).toHaveCount(0)
      const jumlah = z.tahap.findIndex((tahap) => tahap === n) + 1
      if (jumlah < z.tahap.length)
        await expect(progres).toHaveText(`Ditemukan ${jumlah} dari ${z.tahap.length}`)
    }
  }
}

test('E3 lengkap: delapan tahap, dua POE, zat, hasil/cetak dan replay terpisah', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'hp-tegak', 'Episode memakai layar miring')
  test.setTimeout(150000)
  const galat: string[] = []
  page.on('pageerror', (e) => galat.push(e.message))
  page.on('response', (r) => {
    if (r.status() === 404) galat.push(r.url())
  })
  await mulai(page)
  await expect(page.locator('#poe-tebak-judul')).toHaveText(POE['i·1'].judul, { timeout: 20000 })
  await expect(page.locator('[data-molecule="Sitrat"] [data-carbon]')).toHaveCount(6)
  await expect(page.locator('.tok-zat').first()).toHaveCSS('border-top-style', 'dashed')
  const tokens = await page.locator('.tok-zat').all()
  for (let i = 1; i < tokens.length; i++) {
    const atas = (await tokens[i - 1].boundingBox())!
    const bawah = (await tokens[i].boundingBox())!
    expect(atas.y + atas.height).toBeLessThan(bawah.y)
  }
  if (info.project.name === 'hp-miring') {
    const maskot = (await page.locator('.pemutar-maskot').boundingBox())!
    const roda = (await page.locator('[data-objek="roda-krebs"]').boundingBox())!
    expect(maskot.x + maskot.width).toBeLessThan(roda.x)
  }
  await page.screenshot({ path: info.outputPath('tebak-karbon.png') })
  await page.evaluate(() => {
    const w = window as unknown as { jejak: { tahap: string; karbon: number; total: number }[] }
    w.jejak = []
    new MutationObserver(() => {
      const g = document.querySelector('[data-molecule][data-karbon]')
      if (g)
        w.jejak.push({
          tahap: g.getAttribute('data-tahap')!,
          karbon: g.querySelectorAll('[data-carbon]').length,
          total: document.querySelectorAll('[data-carbon]').length,
        })
    }).observe(
      document.querySelector('.pemutar-world') || document.querySelector('.pemutar svg')!,
      { subtree: true, attributes: true, childList: true },
    )
  })
  await tebak(page, 'i·1', 0)
  await page.locator('[data-hasil="ATP"][data-tahap="5"]').waitFor({ timeout: 25000 })
  await page.screenshot({ path: info.outputPath('tahap-lima.png') })
  await expect(page.locator('#poe-explain-judul')).toBeVisible({ timeout: 30000 })
  await expect(page.locator('[data-molecule="Oksaloasetat"] [data-carbon]')).toHaveCount(4)
  await expect(page.locator('[data-model-tahap]')).toHaveCount(8)
  await expect(page.locator('[data-molecule="co2"]')).toHaveCount(2)
  await expect(page.locator('[data-carbon]')).toHaveCount(6)
  const kartuJelaskan = (await page.locator('.poe-card-explain').boundingBox())!
  const panduanJelaskan = (await page.locator('.pemutar-panduan').boundingBox())!
  expect(kartuJelaskan.y).toBeGreaterThanOrEqual(panduanJelaskan.y + panduanJelaskan.height)
  const jejak = await page.evaluate(
    () =>
      (window as unknown as { jejak: { tahap: string; karbon: number; total: number }[] }).jejak,
  )
  for (const [i, n] of [6, 6, 5, 4, 4, 4, 4, 4].entries())
    expect(jejak).toContainEqual({ tahap: String(i + 1), karbon: n, total: 6 })
  await page.screenshot({ path: info.outputPath('oksaloasetat-kembali.png') })
  await jelaskan(page, 'i·1')
  await tempatkan(page)
  await expect(page.locator('#poe-tebak-judul')).toHaveText(POE['i·2'].judul)
  await expect(page.locator('[data-roda-jawaban]')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('roda-bersih.png') })
  // Catat subtitle sejak awal tiap putaran, sebelum hasil panen ditampilkan.
  await page.evaluate(() => {
    const awal: string[] = []
    const pengamat = new MutationObserver(() => {
      const judul = document.querySelector('[data-objek="putaran-panen"]')?.textContent
      if (judul !== `Putaran ${awal.length + 1} · tahap 1`) return
      awal.push(document.querySelector('[data-gelembung]')?.textContent ?? '')
      if (awal.length === 2) pengamat.disconnect()
    })
    pengamat.observe(document.querySelector('[data-panggung]')!, { childList: true, subtree: true })
    Object.assign(window, { awalPutaran: awal })
  })
  await tebak(page, 'i·2', 2, true)
  await expect(page.locator('[data-putaran="1"]')).toContainText('3 NADH', { timeout: 15000 })
  await expect(page.locator('[data-putaran="2"]')).toContainText('6 NADH', { timeout: 15000 })
  expect(
    await page.evaluate(() => (window as unknown as { awalPutaran: string[] }).awalPutaran),
  ).toEqual([
    expect.stringContaining('Satu asetil KoA telah masuk'),
    expect.stringContaining('Asetil KoA kedua'),
  ])
  const judulPanen = (await page.locator('[data-objek="judul-panen"]').boundingBox())!
  const nomorPutaran = (await page.locator('[data-objek="putaran-panen"]').boundingBox())!
  expect(judulPanen.y + judulPanen.height).toBeLessThan(nomorPutaran.y)
  await page.screenshot({ path: info.outputPath('panen-dua-putaran.png') })
  await expect(page.locator('#poe-explain-judul')).toBeVisible({ timeout: 15000 })
  await page.screenshot({ path: info.outputPath('dua-putaran.png') })
  await jelaskan(page, 'i·2')
  for (const r of RUMPANG)
    await page.getByRole('button', { name: r.opsi[r.benar], exact: true }).click()
  await expect(page).toHaveURL(/#\/episode\/3\/hasil$/, { timeout: 20000 })
  await expect(page.getByRole('heading', { name: 'Roda siklus Krebsmu' })).toBeVisible()
  const baca = () => page.evaluate(() => localStorage.getItem('metalab-jawaban-e3'))
  const data = JSON.parse((await baca())!).state
  expect(data.hasil.jawaban).toEqual(JAWABAN)
  expect(data.hasil.poe['i·1']).toEqual({ tebakan: 0, penjelasan: 2 })
  expect(data.hasil.poe['i·2']).toEqual({ tebakan: 2, penjelasan: 2 })
  await page.getByRole('textbox').fill('Dua asetil KoA, dua putaran. OAA terbentuk kembali.')
  await page.getByRole('button', { name: 'Simpan penjelasan' }).click()
  await page.reload()
  await expect(page.getByRole('textbox')).toHaveValue(
    'Dua asetil KoA, dua putaran. OAA terbentuk kembali.',
  )
  const sebelum = await baca()
  await page.screenshot({ path: info.outputPath('hasil.png'), fullPage: true })
  await page.setViewportSize({ width: 360, height: 800 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('hasil-tegak.png'), fullPage: true })
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.hasil-cetak')).toContainText('Aktivitas 1.9')
  await expect(page.locator('.hasil-cetak')).toContainText('Dua asetil KoA, dua putaran.')
  await expect(page.locator('.hasil-cetak')).not.toContainText('1.9 h')
  await page.emulateMedia({ media: 'screen' })
  await page.setViewportSize(info.project.use.viewport!)
  await page.evaluate(async () => {
    // Vite dapat memberi URL bertanda waktu; pakai modul yang benar-benar dimuat aplikasi.
    const modul = performance
      .getEntriesByType('resource')
      .find((r) => new URL(r.name).pathname === '/src/features/pemutar-episode/mesin.ts')
    if (!modul) throw new Error('Mesin animasi aplikasi belum dimuat')
    const { kendali } = await import(modul.name)
    kendali.cepat = 0.12
  })
  await page.getByRole('button', { name: 'Putar ulang tanpa jeda' }).click()
  await expect(page.locator('[data-detail-reaksi][data-molecule="Fumarat"]')).toBeVisible({
    timeout: 45000,
  })
  await expect(page).toHaveURL(/#\/episode\/3\/hasil$/, { timeout: 60000 })
  expect(await baca()).toEqual(sebelum)
  for (const key of ['metalab-jawaban', 'metalab-jawaban-e0', 'metalab-jawaban-e2'])
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe('data lama')
  expect(galat).toEqual([])
})

test('E3 hasil kosong, orientasi dan navigasi dari peta', async ({ page }, info) => {
  await page.goto('/#/episode/3/hasil')
  await expect(page).toHaveURL(/#\/episode\/3$/)
  if (info.project.name === 'hp-tegak')
    await expect(page.getByRole('heading', { name: 'Putar HP-mu' })).toBeVisible()
  else await expect(page.getByRole('button', { name: 'Mulai episode' })).toBeVisible()
  await page.goto('/#/peta-materi')
  await page.getByRole('button', { name: 'Respirasi Aerob', exact: true }).click()
  await page.getByRole('link', { name: 'Buka Siklus Krebs' }).click()
  await expect(page).toHaveURL(/#\/episode\/3$/)
})

for (const [karbon, putaran] of [
  [1, 0],
  [2, 1],
]) {
  test(`E3 POE alternatif ${karbon}/${putaran}, 667px dan mode tenang`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Viewport tambahan')
    test.setTimeout(60000)
    await page.setViewportSize({ width: 667, height: 375 })
    if (karbon === 1) await page.emulateMedia({ reducedMotion: 'reduce' })
    await mulai(page)
    await expect(page.locator('#poe-tebak-judul')).toBeVisible({ timeout: 15000 })
    const card = (await page.locator('.poe-card').boundingBox())!
    for (const token of await page.locator('.tok').all()) {
      const b = (await token.boundingBox())!
      expect(b.height).toBeGreaterThanOrEqual(44)
      expect(b.x + b.width).toBeLessThanOrEqual(card.x)
    }
    await page.screenshot({ path: info.outputPath('667-tebak.png') })
    await tebak(page, 'i·1', karbon, true)
    await expect(page.locator('#poe-explain-judul')).toBeVisible({ timeout: 25000 })
    const kartu = (await page.locator('.poe-card-explain').boundingBox())!
    expect(kartu.x + kartu.width / 2).toBeCloseTo(667 / 2, 0)
    expect(kartu.width).toBeGreaterThan(667 * 0.6)
    await page.screenshot({ path: info.outputPath('667-oksaloasetat.png') })
    await jelaskan(page, 'i·1')
    await page.getByRole('button', { name: 'Seret H₂O ke tahap', exact: true }).waitFor()
    const bilah = (await page.locator('.pemutar-bilah').boundingBox())!
    const gelembung = (await page.locator('.pemutar-gelembung').boundingBox())!
    for (const b of await page.getByRole('button', { name: /H₂O ke tahap/ }).all()) {
      const r = (await b.boundingBox())!
      expect(r.height).toBeGreaterThanOrEqual(44)
      // Di bawah bilah kontrol dan di atas gelembung narasi
      expect(r.y).toBeGreaterThanOrEqual(bilah.y + bilah.height)
      expect(r.y + r.height).toBeLessThanOrEqual(gelembung.y)
    }
    await page.screenshot({ path: info.outputPath('667-penempatan.png') })
    for (const n of [1, 7])
      await page.getByRole('button', { name: `H₂O ke tahap ${n}`, exact: true }).click()
    for (const z of ZAT.slice(1)) {
      await page.getByRole('button', { name: `Seret ${z.nama} ke tahap`, exact: true }).waitFor()
      for (const n of z.tahap)
        await page.getByRole('button', { name: `${z.nama} ke tahap ${n}`, exact: true }).click()
    }
    await tebak(page, 'i·2', putaran)
    await jelaskan(page, 'i·2')
    if (karbon === 1) {
      await expect(page.locator('.pemutar')).toHaveAttribute('data-tenang')
      await expect(page.locator('[data-effect]')).toHaveCount(0)
    }
    await page.goto('/#/peta-materi')
  })
}

test('E3 jeda/lanjut, abort dan efek suara mengikuti pengaturan', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Jejak animasi dan audio')
  test.setTimeout(60000)
  await page.addInitScript(() => {
    const w = window as unknown as { bunyiE3: number }
    w.bunyiE3 = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && this.buffer.length > 1) w.bunyiE3++
      return start.apply(this, args)
    }
  })
  await mulai(page)
  await expect(page.locator('#poe-tebak-judul')).toBeVisible({ timeout: 15000 })
  await page.evaluate(async () => {
    const { usePengaturan } = await import('/src/' + 'stores/pengaturan.ts')
    usePengaturan.setState({ suaraAktif: true, efek: false, musik: false, narasi: false })
  })
  const hitung = () => page.evaluate(() => (window as unknown as { bunyiE3: number }).bunyiE3)
  const awal = await hitung()
  await page.getByRole('button', { name: 'Tidak ada', exact: true }).click()
  await page.locator('.tok').first().click()
  expect(await hitung()).toBe(awal)
  await page.evaluate(async () => {
    const { usePengaturan } = await import('/src/' + 'stores/pengaturan.ts')
    usePengaturan.setState({ efek: true })
    // URL yang benar-benar dimuat halaman; impor tanpa penanda versi membuat salinan modul lain
    const modul = performance
      .getEntriesByType('resource')
      .find((r) => new URL(r.name).pathname === '/src/features/pemutar-episode/mesin.ts')
    if (!modul) throw new Error('Mesin animasi aplikasi belum dimuat')
    const { kendali } = await import(modul.name)
    kendali.cepat = 0.4
  })
  await page.locator('.tok').first().click()
  await expect.poll(hitung).toBeGreaterThan(awal)
  if (!(await page.locator('.tok.placed').count())) await page.locator('.tok').first().click()
  await page.getByRole('button', { name: 'Kunci prediksi' }).click()
  await expect(page.locator('[data-molecule="co2"]')).toHaveCount(1, { timeout: 15000 })
  await page.getByRole('button', { name: 'Jeda (spasi)' }).click()
  const c = page.locator('[data-molecule="co2"]').first()
  const tetap = await c.getAttribute('transform')
  await page.waitForTimeout(200)
  expect(await c.getAttribute('transform')).toBe(tetap)
  await page.screenshot({ path: info.outputPath('jeda-karbon.png') })
  await page.getByRole('button', { name: 'Lanjut (spasi)' }).click()
  await expect.poll(() => c.getAttribute('transform')).not.toBe(tetap)
  await page.goto('/#/peta-materi')
  await expect(page.locator('[data-molecule="co2"]')).toHaveCount(0)
  const data = await page.evaluate(
    () => JSON.parse(localStorage.getItem('metalab-jawaban-e3')!).state,
  )
  expect(data.hasil).toBeNull()
  expect(data.draf.poe['i·1']).toBeUndefined()
})

test('E3 komik: enam atom yang sama bergabung, model tetap terlihat dan CO₂ terlepas', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'hp-tegak', 'Episode layar miring')
  test.setTimeout(60000)
  await page.addInitScript(() =>
    localStorage.setItem(
      'metalab-pengaturan',
      JSON.stringify({ state: { suaraAktif: false }, version: 0 }),
    ),
  )
  await page.goto('/#/episode/3?cepat')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  await page.getByRole('button', { name: 'Asetil KoA (2 C)', exact: true }).click()
  await page.evaluate(() => {
    const w = window as unknown as { sumberC: Element[] }
    w.sumberC = []
    new MutationObserver(() => {
      if (w.sumberC.length) return
      const a = document.querySelector('[data-objek="asetil-bergabung"]')
      const b = document.querySelector('[data-objek="oksaloasetat-bergabung"]')
      if (a && b)
        w.sumberC = [...a.querySelectorAll('[data-carbon]'), ...b.querySelectorAll('[data-carbon]')]
    }).observe(document.querySelector('.pemutar svg')!, {
      subtree: true,
      childList: true,
      attributes: true,
    })
  })
  const oksigen = page.getByRole('button', { name: 'O₂', exact: true })
  await expect(oksigen).toBeVisible()
  const asetil = (await page.locator('[data-objek="asetil-bergabung"]').boundingBox())!
  expect(asetil.y + asetil.height).toBeLessThan((await oksigen.boundingBox())!.y)
  await page.getByRole('button', { name: 'Oksaloasetat (4 C)', exact: true }).click()
  await expect(page.getByRole('button', { name: '8 tahap', exact: true })).toBeVisible({
    timeout: 15000,
  })
  expect(
    await page.evaluate(() => {
      const w = window as unknown as { sumberC: Element[] }
      const sekarang = [
        ...document.querySelectorAll('[data-objek="sitrat-ikhtisar"] [data-carbon]'),
      ]
      return (
        w.sumberC.length === 6 &&
        sekarang.length === 6 &&
        sekarang.every((c) => w.sumberC.includes(c))
      )
    }),
  ).toBe(true)
  const m = (await page.locator('[data-objek="sitrat-ikhtisar"]').boundingBox())!
  const q = (await page.locator('.pemutar-soal').boundingBox())!
  expect(m.y).toBeGreaterThan(q.y + q.height)
  await page.screenshot({ path: info.outputPath('komik-gabung-enam-c.png') })
  await page.getByRole('button', { name: '8 tahap', exact: true }).click()
  await expect(page.locator('#poe-tebak-judul')).toHaveText(POE['i·1'].judul, { timeout: 15000 })
  await expect(page.locator('[data-carbon]')).toHaveCount(6)
  await tebak(page, 'i·1', 1)
  await expect(page.locator('[data-model-tahap="1"]')).toBeVisible()
  await expect(page.locator('[data-objek="penanda-roda"] circle')).toHaveAttribute('fill', 'none')
  await page.screenshot({ path: info.outputPath('sorotan-sitrat.png') })
  await expect(page.locator('[data-gelembung]')).toContainText('Tahap 3.', { timeout: 15000 })
  await page.getByRole('button', { name: 'Jeda (spasi)' }).click()
  await expect(page.locator('[data-molecule="α-ketoglutarat"] [data-carbon]')).toHaveCount(5)
  await expect(page.locator('[data-molecule="co2"] [data-carbon]')).toHaveCount(1)
  await expect(page.locator('[data-carbon]')).toHaveCount(6)
  await page.screenshot({ path: info.outputPath('komik-lepas-co2.png') })
  await page.goto('/#/peta-materi')
})
