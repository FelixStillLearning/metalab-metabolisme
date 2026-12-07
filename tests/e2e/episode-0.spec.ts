import { writeFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { skalaLayar } from './bantu/skala.js'
import { bisukanNarasi } from './bantu/narasi.js'
import { SOAL, TABEL } from '../../src/episodes/episode-0-pengantar/isi.js'

const HASIL = {
  jawaban: Object.fromEntries(SOAL.map((s) => [s.k, s.jawaban])),
  tabel: Object.fromEntries(TABEL.map((r) => [r.k, { 0: r.sel[0], 1: r.sel[1] }])),
}
const E1 = {
  draf: { a: 'draf E1' },
  hasil: { a: 'Glukosa' },
  drafPoe: { c: { tebakan: 3, alasan: 0 } },
  hasilPoe: { e: { tebakan: 4, alasan: 1 } },
  penjelasan: 'Penjelasan E1 tetap.',
}
async function siapkan(page: Page, hasil = false) {
  await page.addInitScript(
    ({ hasil, data, e1 }) => {
      if (sessionStorage.getItem('e0-disiapkan')) return
      sessionStorage.setItem('e0-disiapkan', '1')
      localStorage.setItem(
        'metalab-pengaturan',
        JSON.stringify({ state: { suaraAktif: false }, version: 0 }),
      )
      localStorage.setItem('metalab-jawaban', JSON.stringify({ state: e1, version: 0 }))
      localStorage.setItem(
        'metalab-siswa',
        JSON.stringify({ state: { nama: 'Siswa Penguji', kelas: 'XII IPA 1' }, version: 0 }),
      )
      if (hasil)
        localStorage.setItem(
          'metalab-jawaban-e0',
          JSON.stringify({
            state: { draf: { jawaban: {}, tabel: {} }, hasil: data, penjelasan: '' },
            version: 0,
          }),
        )
    },
    { hasil, data: HASIL, e1: E1 },
  )
}

async function ukurSoalTerpilih(page: Page) {
  const asal = page.viewportSize()!
  for (const [width, height] of [
    [640, 360],
    [667, 375],
    [740, 320],
    [800, 360],
    [932, 430],
    [960, 499],
    [960, 500],
    [960, 501],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => skalaLayar(page)).toBeCloseTo(height <= 500 ? height / 720 : 1, 3)
    await page.screenshot({
      path: test.info().outputPath(`1.5f-dipilih-${width}x${height}.png`),
    })
    const ukuran = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight],
      visual: [visualViewport?.width, visualViewport?.height],
      teks: ['.pemutar-soal h2', '.pemutar-pilihan', '.pemutar-gelembung'].map((selector) => {
        const el = document.querySelector(selector)!
        const skala = getComputedStyle(el).getPropertyValue('--skala') || '1'
        return parseFloat(getComputedStyle(el).fontSize) * Number(skala)
      }),
      elemen: Object.fromEntries(
        [
          '.e0-reaksi',
          '.pemutar-soal',
          '.pemutar-ib',
          '.pemutar-pilihan',
          '.pemutar-kirim',
          '.pemutar-gelembung',
          '.pemutar-panduan',
          '.pemutar-status-pilihan',
          '.e0-isian-nama',
          '.e0-isian-energi',
          '.e0-isian-perubahan',
        ].map((s) => [s, document.querySelector(s)!.getBoundingClientRect().toJSON()]),
      ),
    }))
    await writeFile(
      test.info().outputPath(`ukuran-${width}x${height}.json`),
      JSON.stringify(ukuran, null, 2),
    )
    const elemen = ukuran.elemen
    if (width !== 1440) {
      expect(elemen['.pemutar-status-pilihan'].height).toBeLessThanOrEqual(1)
      for (const ukuranTeks of ukuran.teks) expect(ukuranTeks).toBeGreaterThanOrEqual(13.99)
      for (const selector of ['.pemutar-ib', '.pemutar-pilihan', '.pemutar-kirim']) {
        expect(elemen[selector].height, selector).toBeGreaterThanOrEqual(44)
        expect(elemen[selector].width, selector).toBeGreaterThanOrEqual(44)
      }
      for (const selector of ['.e0-reaksi', '.pemutar-soal']) {
        expect(elemen[selector].left).toBeGreaterThanOrEqual(8)
        expect(elemen[selector].right).toBeLessThanOrEqual(width - 8)
      }
      expect(elemen['.e0-reaksi'].bottom).toBeLessThanOrEqual(elemen['.pemutar-soal'].top)
      expect(elemen['.pemutar-soal'].bottom).toBeLessThanOrEqual(elemen['.pemutar-gelembung'].top)
      if (height <= 375) {
        const nama = elemen['.e0-isian-nama']
        const energi = elemen['.e0-isian-energi']
        const perubahan = elemen['.e0-isian-perubahan']
        expect(energi.top - nama.bottom).toBeGreaterThanOrEqual(5)
        expect(perubahan.top - energi.bottom).toBeGreaterThanOrEqual(5)
      }
      if (width === 800 || width === 932) {
        expect(elemen['.e0-reaksi'].width).toBeGreaterThanOrEqual(width * 0.85)
        expect(elemen['.pemutar-soal'].width).toBeGreaterThanOrEqual(width * 0.7)
      }
    }
  }
  await page.setViewportSize(asal)
}

async function selesaikan15(page: Page, keyboard = false) {
  let posisiBagan: number | undefined
  for (const s of SOAL) {
    const kartu = page.getByRole('region', {
      name: `${s.k.replace('1.5', '1.5 ')} · ${s.judul}`,
      exact: true,
    })
    const pilihan = kartu.getByRole('button', { name: s.opsi[s.benar], exact: true })
    await expect(pilihan).toBeVisible({ timeout: 20000 })
    const bagan = (await page.locator('.e0-reaksi').boundingBox())!
    if (posisiBagan !== undefined) expect(Math.abs(bagan.y - posisiBagan)).toBeLessThan(1)
    posisiBagan = bagan.y
    const kotakSoal = (await kartu.boundingBox())!
    // Bandingkan isi bagan yang terlihat (baris perubahan senyawa paling bawah), bukan bantalan
    // kosong kotak .e0-reaksi
    const isiBagan = (await page.locator('.e0-isian-perubahan').boundingBox())!
    expect(isiBagan.y + isiBagan.height).toBeLessThanOrEqual(kotakSoal.y)
    for (const rumus of await page.locator('.e0-molekul > b').all()) {
      const kotakRumus = (await rumus.boundingBox())!
      expect(kotakRumus.y + kotakRumus.height).toBeLessThanOrEqual(kotakSoal.y)
    }
    if (s.k === '1.5a' || s.k === '1.5d') {
      await expect(page.locator('.e0-molekul clipPath rect')).toHaveCount(4)
      const kiri = (await page.locator('.e0-zat-sisi').first().boundingBox())!
      const kanan = (await page.locator('.e0-zat-sisi').last().boundingBox())!
      // HP miring memakai susunan desktop yang diperkecil, jadi panah tetap tampil di antara sisi
      const panah = (await page.locator('.e0-panah-model').boundingBox())!
      expect(panah.x).toBeGreaterThanOrEqual(kiri.x + kiri.width)
      expect(panah.x + panah.width).toBeLessThanOrEqual(kanan.x)
    }
    if (s.k === '1.5a' || s.k === '1.5f')
      await page.screenshot({ path: test.info().outputPath(`${s.k}.png`) })
    if (keyboard) {
      await pilihan.focus()
      await page.keyboard.press('Enter')
    } else await pilihan.click()
    if (s.k === '1.5f' && keyboard) await ukurSoalTerpilih(page)
    const jawab = kartu.getByRole('button', { name: 'Jawab', exact: true })
    if (keyboard) {
      await jawab.focus()
      await page.keyboard.press('Enter')
    } else await jawab.click()
  }
}

async function selesaikan16(page: Page, keyboard = false) {
  for (const [baris, r] of TABEL.entries()) {
    await expect(page.locator('.e0-pilah-kepala p')).toContainText(r.judul, { timeout: 15000 })
    // HP miring memakai susunan desktop yang diperkecil: semua kartu tampil bertumpuk
    await expect(page.locator('.e0-pilih-kartu')).toBeHidden()
    await expect(page.locator('.e0-kartu-ciri:visible')).toHaveCount('pengecoh' in r ? 3 : 2)
    const cards = await page.locator('.e0-kartu-ciri:visible').all()
    let bawah = 0
    for (const card of cards) {
      const box = (await card.boundingBox())!
      expect(box.y).toBeGreaterThanOrEqual(bawah)
      bawah = box.y + box.height
    }
    expect(await page.locator('[data-rangka="anabolisme"] [data-carbon]').count()).toBe(6)
    expect(await page.locator('[data-rangka="katabolisme"] [data-carbon]').count()).toBe(6)
    // Bantalan kertas mengikuti skala adegan. Tombol diukur langsung pada viewport.
    const k = await skalaLayar(page)
    for (const [sisi, nama] of ['anabolisme', 'katabolisme'].entries()) {
      const tombol = page.getByRole('button', {
        name: `Taruh di ${sisi === 0 ? 'Anabolisme' : 'Katabolisme'}: ${r.sel[sisi]}`,
      })
      if (r.k === 'tempat' && sisi === 0)
        await page.screenshot({ path: test.info().outputPath('1.6-tempat.png') })
      for (const selector of [
        '.e0-pilah-kepala',
        '.e0-sel',
        '.e0-kartu-ciri:visible',
        '.e0-umpan-balik',
      ]) {
        for (const el of await page.locator(selector).all()) {
          const jarak = await el.evaluate((node) => {
            const kotak = node.getBoundingClientRect()
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
            let jarak = Infinity
            while (walker.nextNode()) {
              if (!walker.currentNode.textContent?.trim()) continue
              if (walker.currentNode.parentElement?.closest('button')) continue
              const range = document.createRange()
              range.selectNodeContents(walker.currentNode)
              for (const r of range.getClientRects())
                jarak = Math.min(
                  jarak,
                  r.left - kotak.left,
                  kotak.right - r.right,
                  r.top - kotak.top,
                  kotak.bottom - r.bottom,
                )
            }
            return jarak
          })
          expect(Number((jarak / k).toFixed(3)), `${selector} ${r.k}`).toBeGreaterThanOrEqual(8)
        }
      }
      if (sisi === 1) await page.screenshot({ path: test.info().outputPath(`tabel-${r.k}.png`) })
      const box = (await tombol.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
      if (keyboard) {
        await tombol.focus()
        await page.keyboard.press('Enter')
      } else await tombol.click()
      const daftar = page.locator(`[data-riwayat="${sisi}"]`)
      await expect(daftar.locator('li')).toHaveCount(baris + 1)
      const rangka = (await page.locator(`[data-rangka="${nama}"]`).boundingBox())!
      const kartu = (await page.locator(`[data-sisi="${sisi}"] .e0-sel`).boundingBox())!
      expect(kartu.y - (rangka.y + rangka.height), `jarak rangka ${nama}`).toBeGreaterThan(4)
      await expect(daftar).toContainText(r.sel[sisi])
      await expect(daftar).toContainText(TABEL[0].sel[sisi])
      const terbaru = daftar.locator('li').last()
      await terbaru.scrollIntoViewIfNeeded()
      await expect(terbaru).toBeInViewport()
    }
  }
}

test('Episode 0 lengkap, hasil dan replay menjaga data E1', async ({ page }, info) => {
  test.setTimeout(90000)
  test.skip(info.project.name === 'hp-tegak', 'Episode dimainkan miring')
  await siapkan(page)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/#/episode/0?cepat')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  await selesaikan15(page, info.project.name === 'desktop')
  await selesaikan16(page, info.project.name === 'desktop')
  await page.waitForURL(/#\/episode\/0\/hasil/, { timeout: 20000 })
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('metalab-jawaban')!).state),
  ).toEqual(E1)
  const data = await page.evaluate(
    () => JSON.parse(localStorage.getItem('metalab-jawaban-e0')!).state,
  )
  expect(data.hasil).toEqual(HASIL)
  await page
    .getByLabel('Apa hubungan bahan dan hasil', { exact: false })
    .fill('Hasil fotosintesis menjadi bahan respirasi aerob.')
  await page.getByRole('button', { name: 'Simpan penjelasan' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Bagan metabolismemu' })).toBeVisible()
  await expect(page.getByLabel('Apa hubungan bahan dan hasil', { exact: false })).toHaveValue(
    'Hasil fotosintesis menjadi bahan respirasi aerob.',
  )
  await page.screenshot({ path: info.outputPath('hasil.png'), fullPage: true })
  const sebelum = await page.evaluate(() => localStorage.getItem('metalab-jawaban-e0'))
  await page.goto('/#/episode/0/hasil?cepat')
  // Mesin membaca ?cepat saat dokumen dimuat, termasuk setelah reload hasil di atas.
  await page.reload()
  await page.getByRole('button', { name: 'Putar ulang tanpa jeda' }).click()
  await page.waitForURL(/#\/episode\/0$/)
  await page.waitForURL(/#\/episode\/0\/hasil/, { timeout: 60000 })
  expect(await page.evaluate(() => localStorage.getItem('metalab-jawaban-e0'))).toBe(sebelum)
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('metalab-jawaban')!).state),
  ).toEqual(E1)
  expect(errors).toEqual([])
})

test('hasil E0 terbaca, tanpa POE, tabel cetak lengkap, lanjut ke E1 tanpa menghapus draf', async ({
  page,
}, info) => {
  await siapkan(page, true)
  await page.goto('/#/episode/0/hasil')
  await expect(page.locator('.hasil-episode')).toHaveText('Episode 0 · Pengantar metabolisme')
  // Kotak penjelasan tampil di atas tombol tanpa perlu menggulir
  const isian = (await page
    .getByLabel('Apa hubungan bahan dan hasil', { exact: false })
    .boundingBox())!
  const aksi = (await page.locator('.hasil-aksi').boundingBox())!
  expect(isian.y + isian.height).toBeLessThanOrEqual(aksi.y + 1)
  await expect(page.getByRole('heading', { name: /POE|Tebakanmu/ })).toHaveCount(0)
  await expect(page.locator('.hasil .e0-tabel-hasil tbody tr')).toHaveCount(5)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  await page.screenshot({ path: info.outputPath('hasil.png'), fullPage: true })
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.hasil-cetak')).toBeVisible()
  await expect(page.locator('.hasil-cetak .e0-tabel-hasil')).toContainText(
    'Memerlukan oksigen (pada respirasi aerob)',
  )
  await expect(page.locator('.hasil-cetak')).toContainText('Siswa Penguji')
  await expect(page.locator('.hasil-cetak > table tbody tr')).toHaveCount(11)
  if (info.project.name === 'desktop')
    await page.pdf({ path: info.outputPath('hasil-a4.pdf'), format: 'A4', printBackground: true })
  await page.emulateMedia({ media: 'screen' })
  await page.getByRole('link', { name: 'Lanjut', exact: true }).click()
  await expect(page).toHaveURL(/#\/episode\/1$/)
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('metalab-jawaban')!).state),
  ).toEqual(E1)
})

test('hasil tanpa data kembali ke sampul dan Pengantar bisa dibuka dari peta', async ({ page }) => {
  await siapkan(page)
  await page.goto('/#/episode/0/hasil')
  await expect(page).toHaveURL(/#\/episode\/0$/)
  await page.goto('/#/peta-materi')
  await page.getByRole('link', { name: 'Buka Pengantar' }).click()
  await expect(page).toHaveURL(/#\/episode\/0$/)
})

test('HP 667×375: atom bebas overlap, drag luar zona, jeda dan tombol keyboard', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Ukuran khusus HP sempit')
  test.setTimeout(60000)
  await page.setViewportSize({ width: 667, height: 375 })
  await siapkan(page)
  await page.goto('/#/episode/0?cepat')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  await selesaikan15(page)
  await expect(page.locator('.e0-kartu-ciri:visible').first()).toBeVisible({ timeout: 20000 })
  for (const [sisi, nama] of ['anabolisme', 'katabolisme'].entries()) {
    const label = (await page.locator(`[data-sisi="${sisi}"] small`).boundingBox())!
    const rangka = (await page.locator(`[data-rangka="${nama}"]`).boundingBox())!
    const kotak = (await page.locator(`[data-sisi="${sisi}"] .e0-sel`).boundingBox())!
    expect(rangka.y - (label.y + label.height), `jarak label ${nama}`).toBeGreaterThan(2)
    expect(kotak.y - (rangka.y + rangka.height), `jarak kotak ${nama}`).toBeGreaterThan(2)
  }
  await page.screenshot({ path: info.outputPath('1.6-sempit.png') })
  const atom = page.locator('[data-rangka="anabolisme"] [data-carbon]')
  const boxes = await atom.evaluateAll((nodes) =>
    nodes.map((n) => {
      const r = n.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    }),
  )
  expect(boxes).toHaveLength(6)
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i],
        b = boxes[j]
      const distance = Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2)
      expect(distance).toBeGreaterThanOrEqual((Math.min(a.w, a.h) + Math.min(b.w, b.h)) / 2 - 1)
    }
  const kartu = page.locator('.e0-kartu-ciri:visible p', {
    hasText: 'Senyawa sederhana (CO₂, H₂O)',
  })
  const awal = (await kartu.boundingBox())!
  await page.mouse.move(awal.x + awal.width / 2, awal.y + awal.height / 2)
  await page.mouse.down()
  await page.mouse.move(660, 365, { steps: 6 })
  await page.mouse.up()
  await expect(kartu).toHaveCount(1)
  const tempat = (await page.locator('[data-sisi="0"]').boundingBox())!
  await page.mouse.move(awal.x + awal.width / 2, awal.y + awal.height / 2)
  await page.mouse.down()
  await page.mouse.move(tempat.x + tempat.width / 2, tempat.y + tempat.height / 2, { steps: 8 })
  const kartuSeret = (await page.locator('.e0-kartu-ciri[data-seret]').boundingBox())!
  expect(kartuSeret.x).toBeGreaterThanOrEqual(0)
  expect(kartuSeret.x + kartuSeret.width).toBeLessThanOrEqual(667)
  await page.mouse.up()
  await expect(kartu).toHaveCount(0)
  await page.getByRole('button', { name: 'Jeda (spasi)' }).click()
  const tombol = page.getByRole('button', { name: 'Taruh di Katabolisme:', exact: false })
  await expect(tombol).toBeDisabled()
  await page.getByRole('button', { name: 'Lanjut (spasi)' }).click()
  await tombol.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.e0-pilah-kepala p')).toContainText('Energi')
  await page.getByRole('button', { name: 'Pengaturan', exact: true }).click()
  await page.evaluate(() => {
    location.hash = '/peta-materi'
  })
  await expect(page).toHaveURL(/#\/peta-materi$/)
  await page
    .getByRole('link', { name: 'Buka Glikolisis' })
    .count()
    .then(async (n) => {
      if (!n) await page.getByRole('button', { name: 'Respirasi Aerob', exact: true }).click()
    })
  await page.getByRole('link', { name: 'Buka Glikolisis' }).click()
  await expect(page.locator('[data-petunjuk]')).toHaveCount(0)
})

test('sampul memakai ilustrasi tajam dan dekorasi utuh di dalam panggung', async ({
  page,
}, info) => {
  test.skip(info.project.name === 'hp-tegak', 'HP tegak menampilkan ajakan putar')
  await siapkan(page)
  await page.goto('/#/episode/0')
  const gambar = page.locator('.pemutar-sampul-gambar img')
  await expect(gambar).toBeVisible()
  await expect
    .poll(() => gambar.evaluate((n) => (n as HTMLImageElement).naturalWidth))
    .toBeGreaterThanOrEqual(1200)
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
  if (info.project.name === 'desktop') {
    const panggung = (await page.locator('[data-panggung]').boundingBox())!
    const dekorasi = (await page.locator('.pemutar-sampul-dekorasi-kanan').boundingBox())!
    for (const selector of ['.pemutar-sampul-isi', '.pemutar-sampul-gambar']) {
      const r = (await page.locator(selector).boundingBox())!
      expect(Math.abs(r.y + r.height / 2 - panggung.y - panggung.height / 2)).toBeLessThan(2)
    }
    expect(dekorasi.x).toBeGreaterThanOrEqual(panggung.x)
    expect(dekorasi.y).toBeGreaterThanOrEqual(panggung.y)
    expect(dekorasi.x + dekorasi.width).toBeLessThanOrEqual(panggung.x + panggung.width)
    expect(dekorasi.y + dekorasi.height).toBeLessThanOrEqual(panggung.y + panggung.height)
  }
  await page.screenshot({ path: info.outputPath('sampul-tajam.png') })
})

test('jawaban mengisi kotak saat narasi pertanyaan masih berjalan dan petunjuk di bawah kontrol', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Narasi terkendali pada desktop')
  await siapkan(page)
  await page.addInitScript(() => {
    localStorage.setItem(
      'metalab-pengaturan',
      JSON.stringify({
        state: { suaraAktif: true, narasi: true, efek: false, musik: false },
        version: 0,
      }),
    )
  })
  // Rekaman pertanyaan soal a tidak pernah selesai dimuat (narasi masih berjalan); rekaman lain
  // gagal dimuat sehingga langsung selesai.
  let pertanyaanAktif = false
  await bisukanNarasi(page, (r) => {
    if (r.request().url().includes('e0-1.5a-tanya')) return (pertanyaanAktif = true)
  })
  await page.goto('/#/episode/0?cepat')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  const pilihan = page.getByRole('button', { name: SOAL[0].opsi[0], exact: true })
  await expect(pilihan).toBeVisible({ timeout: 15000 })
  await expect(page.locator('[data-isian="nama"]')).toHaveAttribute('data-aktif', 'true')
  // Petunjuk di kanan atas, sejajar bilah kontrol dengan jarak tepi yang sama
  const lebar = await page.evaluate(() => innerWidth)
  await expect(async () => {
    const panduan = (await page.locator('.pemutar-panduan').boundingBox())!
    const bilah = (await page.locator('.pemutar-bilah').boundingBox())!
    expect(Math.abs(panduan.y - bilah.y)).toBeLessThan(8)
    expect(Math.abs(lebar - panduan.x - panduan.width - bilah.x)).toBeLessThan(8)
    expect(panduan.x).toBeGreaterThan(bilah.x + bilah.width)
  }).toPass()

  const posisiAwal = (await page.locator('.e0-reaksi').boundingBox())!.y
  await pilihan.click()
  await expect(page.locator('[data-isian="nama"]')).not.toHaveAttribute('data-terisi', 'true')
  await page.getByRole('button', { name: 'Jawab', exact: true }).click()
  await expect(page.locator('[data-isian="nama"]')).toHaveAttribute('data-terisi', 'true')
  await page
    .locator('.e0-reaksi')
    .evaluate((n) => Promise.all(n.getAnimations().map((a) => a.finished)))
  await expect
    .poll(async () => Math.abs((await page.locator('.e0-reaksi').boundingBox())!.y - posisiAwal))
    .toBeLessThan(1)
  await page.screenshot({ path: info.outputPath('isian-terisi-di-tengah.png') })
  expect(pertanyaanAktif).toBe(true)
  await page.goto('/#/peta-materi')
})

test('satu cue jawaban, kartu terbang mengikuti jeda, bersih saat keluar, mode tenang langsung', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Interaksi dan jejak audio khusus desktop')
  test.setTimeout(60000)
  await siapkan(page)
  await page.addInitScript(() => {
    const w = window as unknown as { jumlahBunyi: number }
    w.jumlahBunyi = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer && this.buffer.length > 1) w.jumlahBunyi++
      return start.apply(this, args)
    }
  })
  await page.goto('/#/episode/0?cepat')
  await page.evaluate(async () => {
    const { usePengaturan } = await import('/src/' + 'stores/pengaturan.ts')
    usePengaturan.setState({ suaraAktif: true, efek: true, musik: false, narasi: false })
  })
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  for (const s of SOAL) {
    const soal = page.getByRole('region', {
      name: `${s.k.replace('1.5', '1.5 ')} · ${s.judul}`,
      exact: true,
    })
    const jumlah = () =>
      page.evaluate(() => (window as unknown as { jumlahBunyi: number }).jumlahBunyi)
    await soal.getByRole('button', { name: s.opsi[s.benar], exact: true }).click({ timeout: 15000 })
    // Bunyi yang berkasnya belum termuat (ketuk, muncul) diputar terlambat; tunggu sampai
    // 300 ms tanpa bunyi baru sebelum mulai menghitung bunyi jawaban
    let terakhir = -1
    await expect
      .poll(async () => {
        await page.waitForTimeout(300)
        const n = await jumlah()
        const tenang = n === terakhir
        terakhir = n
        return tenang
      })
      .toBe(true)
    const sebelum = await jumlah()
    await soal.getByRole('button', { name: 'Jawab', exact: true }).click()
    await expect
      .poll(() =>
        page.evaluate(
          (awal) => (window as unknown as { jumlahBunyi: number }).jumlahBunyi - awal,
          sebelum,
        ),
      )
      .toBe(1)
    // Sesudah 1.5c (reaksi b muncul) dan 1.5f (masuk pilah) adegan berikutnya punya bunyinya sendiri
    if (s.k === '1.5c' || s.k === '1.5f') continue
    await page.waitForTimeout(120)
    expect(
      await page.evaluate(
        (awal) => (window as unknown as { jumlahBunyi: number }).jumlahBunyi - awal,
        sebelum,
      ),
    ).toBe(1)
  }
  const kiri = page.getByRole('button', {
    name: `Taruh di Anabolisme: ${TABEL[0].sel[0]}`,
    exact: true,
  })
  await expect(kiri).toBeVisible({ timeout: 15000 })
  await page.evaluate(async () => {
    const { kendali } = await import('/src/' + 'features/pemutar-episode/mesin.ts')
    kendali.cepat = 1
    const { usePengaturan } = await import('/src/' + 'stores/pengaturan.ts')
    usePengaturan.setState({ pelan: true })
  })
  await page
    .getByRole('button', { name: `Taruh di Katabolisme: ${TABEL[0].sel[0]}`, exact: true })
    .click()
  await expect(page.locator('.e0-kartu-terbang')).toHaveCount(0)
  const kanan = page.getByRole('button', {
    name: `Taruh di Katabolisme: ${TABEL[0].sel[1]}`,
    exact: true,
  })
  await kanan.click()
  const terbang = page.locator('.e0-kartu-terbang')
  await expect(terbang).toBeVisible()
  await expect(kanan).toBeDisabled()
  await page.getByRole('button', { name: 'Jeda (spasi)' }).click()
  const posisi = await terbang.getAttribute('style')
  await page.waitForTimeout(150)
  expect(await terbang.getAttribute('style')).toBe(posisi)
  await expect(page.locator('[data-riwayat="1"] li')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('kartu-terbang-dijeda.png') })
  await page.getByRole('button', { name: 'Lanjut (spasi)' }).click()
  await expect(terbang).toHaveCount(0)
  await expect(page.locator('[data-riwayat="1"]')).toContainText(TABEL[0].sel[1])
  await expect(kiri).toBeFocused()
  await kiri.click()
  await expect(terbang).toBeVisible()
  await page.goto('/#/peta-materi')
  await expect(terbang).toHaveCount(0)
  const data = await page.evaluate(
    () => JSON.parse(localStorage.getItem('metalab-jawaban-e0')!).state.draf.tabel.bahan,
  )
  expect(data[0]).toBeUndefined()
  await page.goto('/#/episode/0?cepat')
  await page.reload()
  await page.evaluate(async () => {
    const { usePengaturan } = await import('/src/' + 'stores/pengaturan.ts')
    usePengaturan.setState({ tenang: true, suaraAktif: false, pelan: false })
  })
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  await selesaikan15(page)
  await kiri.click({ timeout: 15000 })
  await expect(terbang).toHaveCount(0)
  await expect(page.locator('[data-riwayat="0"]')).toContainText(TABEL[0].sel[0])
})

test('kontrol ringkas dan teks kartu serta bubble tetap di dalam kertas', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Beberapa ukuran layar diuji dalam satu alur')
  test.setTimeout(45000)
  await siapkan(page)
  await page.setViewportSize({ width: 667, height: 375 })
  await page.goto('/')
  await page.goto('/#/episode/0?cepat')
  await page.getByRole('button', { name: 'Mulai episode' }).click()
  for (const soal of SOAL.slice(0, 2)) {
    await page.getByRole('button', { name: soal.opsi[soal.benar], exact: true }).click()
    await page.getByRole('button', { name: 'Jawab', exact: true }).click()
  }
  const opsi = page.getByRole('button', { name: SOAL[2].opsi[0], exact: true })
  await expect(opsi).toBeVisible({ timeout: 20000 })
  await expect(page.locator('[data-gelembung]')).toHaveText(SOAL[2].tanya)
  await opsi.click()
  for (const [width, height] of [
    [667, 375],
    [740, 320],
    [800, 360],
    [932, 430],
    [1440, 900],
    [1600, 702],
  ]) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => skalaLayar(page)).toBeCloseTo(height <= 500 ? height / 720 : 1, 3)
    const bilah = (await page.locator('.pemutar-bilah').boundingBox())!
    expect(bilah.height).toBeLessThanOrEqual(44.1)
    const ukuranTeksBilah = await page
      .locator('.pemutar-posisi, .pemutar-panduan-kartu')
      .evaluateAll((elemen) =>
        elemen.map((el) => {
          const gaya = getComputedStyle(el)
          return parseFloat(gaya.fontSize) * (Number(gaya.getPropertyValue('--skala')) || 1)
        }),
      )
    expect(ukuranTeksBilah).toHaveLength(2)
    for (const ukuran of ukuranTeksBilah) expect(ukuran).toBeCloseTo(12, 2)
    for (const tombol of await page.locator('.pemutar-bilah > button').all()) {
      const r = (await tombol.boundingBox())!
      expect(r.width).toBeGreaterThanOrEqual(43.9)
      expect(r.height).toBeGreaterThanOrEqual(43.9)
    }
    const kartu = (await page.locator('.pemutar-soal').boundingBox())!
    const bagan = (await page.locator('.e0-reaksi').boundingBox())!
    const bubble = (await page.locator('.pemutar-gelembung').boundingBox())!
    const maskot = (await page.locator('.pemutar-maskot').boundingBox())!
    const progres = (await page.locator('.pemutar-progres').boundingBox())!
    expect(bagan.y + bagan.height).toBeLessThanOrEqual(kartu.y)
    expect(kartu.y + kartu.height).toBeLessThanOrEqual(bubble.y + 1)
    expect(progres.y - (bubble.y + bubble.height)).toBeGreaterThanOrEqual(8)
    expect(progres.y - (maskot.y + maskot.height)).toBeGreaterThanOrEqual(8)
    for (const selector of ['.pemutar-soal', '.pemutar-gelembung', '.pemutar-panduan-kartu']) {
      const hasil = await page.locator(selector).evaluate((el) => {
        const kotak = el.getBoundingClientRect()
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        let jarak = Infinity
        while (walker.nextNode()) {
          if (!walker.currentNode.textContent?.trim()) continue
          const induk = walker.currentNode.parentElement
          if (induk && getComputedStyle(induk).clipPath !== 'none') continue
          const range = document.createRange()
          range.selectNodeContents(walker.currentNode)
          for (const r of range.getClientRects()) {
            jarak = Math.min(
              jarak,
              r.left - kotak.left,
              kotak.right - r.right,
              r.top - kotak.top,
              kotak.bottom - r.bottom,
            )
          }
        }
        return jarak
      })
      expect(hasil, `${selector} ${width}`).toBeGreaterThanOrEqual(8)
    }
    await page.screenshot({ path: info.outputPath(`kartu-ringkas-${width}.png`) })
  }
})
