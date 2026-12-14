import { expect, test } from '@playwright/test'
import { SOAL, TABEL } from '../../src/episodes/episode-0-pengantar/isi.js'
import { JAWABAN as E2 } from '../../src/episodes/episode-2-dekarboksilasi/isi.js'
import { JAWABAN as E3 } from '../../src/episodes/episode-3-krebs/isi.js'
import { JAWABAN as E4 } from '../../src/episodes/episode-4-transpor-elektron/isi.js'

for (const [width, height] of [
  [320, 568],
  [430, 932],
  [740, 320],
  [932, 430],
  [1440, 900],
]) {
  test(`16 rute dan dialog pada ${width} × ${height}`, async ({ page }, info) => {
    test.skip(
      info.project.name !==
        (width === 1440 ? 'desktop' : width < height ? 'hp-tegak' : 'hp-miring'),
    )
    test.setTimeout(90000)
    await page.setViewportSize({ width, height })
    const cdp = await page.context().newCDPSession(page)
    const tinggiViewport = (tinggi: number) =>
      cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height: tinggi,
        deviceScaleFactor: 1,
        mobile: width !== 1440,
      })
    await page.addInitScript(
      (hasil) => {
        localStorage.setItem(
          'metalab-pengaturan',
          JSON.stringify({ state: { suaraAktif: false }, version: 0 }),
        )
        hasil.forEach((data, i) =>
          localStorage.setItem(
            'metalab-jawaban' + (i === 1 ? '' : '-e' + i),
            JSON.stringify({ state: { hasil: data }, version: 0 }),
          ),
        )
      },
      [
        {
          jawaban: Object.fromEntries(SOAL.map((s) => [s.k, s.jawaban])),
          tabel: Object.fromEntries(TABEL.map((r) => [r.k, r.sel])),
        },
        { a: 'Glukosa' },
        ...[E2, E3, E4].map((jawaban, i) => ({
          jawaban,
          poe: Object.fromEntries(
            [
              ['c', 'b·2'],
              ['i·1', 'i·2'],
              ['c', 'h'],
            ][i].map((k) => [k, { tebakan: 0, alasan: 0, penjelasan: 0 }]),
          ),
        })),
      ],
    )
    const tegak = width < height
    const rute = [
      { path: '/', selector: 'h1' },
      { path: '/peta-materi', selector: '.peta-materi' },
      ...Array.from({ length: 5 }, (_, i) => {
        const episode = '/episode/' + i
        return [
          { path: episode, selector: tegak ? '.pemutar-putar-hp' : '.pemutar-sampul' },
          { path: episode + '/hasil', selector: '.hasil' },
          ...(i
            ? [
                {
                  path: episode + '/penutup',
                  selector: tegak ? '.pemutar-putar-hp' : '.pemutar-akhir',
                },
              ]
            : []),
        ]
      }).flat(),
    ]
    for (const { path, selector } of rute) {
      // Muat ulang dokumen agar mesin membaca mode cepat untuk setiap penutup.
      await page.goto('/#' + path + (path.endsWith('/penutup') ? '?cepat' : ''))
      if (path.endsWith('/penutup')) await page.reload()
      await expect(page.locator(selector)).toBeVisible({ timeout: 20000 })
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({
        animations: 'disabled',
        path: info.outputPath((path.slice(1).replaceAll('/', '-') || 'beranda') + '.png'),
      })
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), path)
        .toBeLessThanOrEqual(width)
      if (selector === '.pemutar-putar-hp' || selector === '.pemutar-akhir') {
        const kembali = page.locator(selector).getByRole('link', { name: /peta materi/i })
        await kembali.click()
        await expect(page).toHaveURL(/#\/peta-materi$/)
      }
      if (selector === '.pemutar-sampul') {
        await page.getByRole('button', { name: 'Mulai episode' }).click({ trial: true })
        await page.getByRole('button', { name: 'Pengaturan', exact: true }).click()
        await page.getByRole('button', { name: 'Tutup pengaturan' }).click()
      }
      if (path === '/peta-materi') {
        await page.getByRole('button', { name: 'Respirasi Aerob', exact: true }).click()
        await expect(
          page.getByRole('list', { name: 'Episode respirasi aerob' }).getByRole('listitem'),
        ).toHaveCount(4)
      }
      if (path === '/episode/4/hasil' && width < 1440) {
        expect(
          await page.locator('.e4-tabel-scroll').evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1)
      }
      if (path.includes('/hasil')) {
        const tombol = page.getByRole('button', { name: 'Cetak untuk guru' })
        await tombol.scrollIntoViewIfNeeded()
        await expect.soft(tombol, path).toBeInViewport()
      }
      if (path === '/' || path.endsWith('/hasil')) {
        await page
          .getByRole('button', { name: path === '/' ? 'Mulai belajar' : 'Ubah identitas' })
          .click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await dialog.getByLabel('Nama', { exact: true }).focus()
        await tinggiViewport(Math.max(160, height - 200))
        await dialog.getByLabel('Nama', { exact: true }).fill('')
        await dialog.getByLabel('Kelas', { exact: true }).fill('XII')
        const simpan = dialog.locator('button[type=submit]')
        await simpan.click()
        await expect(dialog).toBeVisible()
        await expect(dialog.locator('input:invalid')).toHaveCount(1)
        if (path === '/') {
          await dialog.getByRole('button', { name: 'Batal' }).click()
        } else {
          await dialog.getByLabel('Nama', { exact: true }).fill('Siswa uji')
          await simpan.click()
          await expect(page.locator('.hasil-identitas')).toContainText('Siswa uji')
          const penjelasan = page.locator('.hasil textarea')
          await penjelasan.fill('Penjelasan siswa uji')
          await page.getByRole('button', { name: 'Simpan penjelasan' }).click()
          await expect(page.getByText('Penjelasan tersimpan.', { exact: true })).toBeVisible()
        }
        await tinggiViewport(height)
      }
    }
  })
}
