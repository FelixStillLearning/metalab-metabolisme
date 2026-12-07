import { hide, kinetik, to, type Objek, type Panggung } from '../../features/pemutar-episode/mesin'
import {
  mintaJelaskan,
  mintaTebak,
  tandaiAmati,
  tampilkanAmati,
} from '../../features/pemutar-episode/poe'
import { bunyi } from '../../lib/suara'
import { useJawaban } from '../../stores/jawaban'
import { usePemutar } from '../../stores/pemutar'
import { badge } from './molekul'
import { say } from './naskah'

// Amati soal e: 2 dipakai, 4 terbentuk, 2 menggantikan yang dipakai, tersisa 2 ATP bersih
async function bersihAnim(p: Panggung, g: number) {
  p.fx.replaceChildren()
  // Jarak lencana 140: lencana gambar lebih lebar dari lencana kode
  const used = [0, 1].map((i) => hide(badge(p, 730 + i * 140, 350, 'ATP', p.fx)))
  const lu = hide(kinetik(p, 800, 290, '−2 DIPAKAI', 36, 'var(--color-hot)'))
  bunyi('muncul')
  await Promise.all([...used.map((u) => to(u, { o: 1 }, 500)), to(lu, { o: 1 }, 500)])
  await say(p, 'e1-e-02', { tambah: -600 })

  const made = [0, 1, 2, 3].map((i) => hide(badge(p, 530 + i * 180, 550, 'ATP', p.fx)))
  const lm = hide(kinetik(p, 800, 475, '+4 TERBENTUK', 36, 'var(--color-ok)'))
  bunyi('atp')
  await Promise.all([...made.map((m) => to(m, { o: 1 }, 500)), to(lm, { o: 1 }, 500)])
  await say(p, 'e1-e-03', { tambah: -600 })
  if (g === 4) await say(p, 'e1-e-04', { tambah: -600 })
  if (g === 6) await say(p, 'e1-e-05', { tambah: -600 })
  await say(p, 'e1-e-06', { tambah: -1200 })

  for (let i = 0; i < 2; i++) {
    bunyi('geser')
    await to(made[i], { x: used[i]._x, y: 350 }, 700)
    bunyi('tempel')
    await Promise.all([to(made[i], { o: 0, s: 0.6 }, 300), to(used[i], { o: 0 }, 300)])
  }
  bunyi('geser')
  await Promise.all([
    to(lu, { o: 0 }, 300),
    to(lm, { o: 0 }, 300),
    to(made[2], { x: 680, y: 460, s: 1.2 }, 700),
    to(made[3], { x: 920, y: 460, s: 1.2 }, 700),
  ])
  const net = hide(kinetik(p, 800, 350, 'ATP BERSIH = 4 − 2 = 2', 44, 'var(--color-paper)'))
  net.dataset.persamaanAtpBersih = ''
  if (g === 2) {
    bunyi('tepat')
    tandaiAmati('benar')
  } else {
    bunyi('belum-tepat')
    tandaiAmati(
      'salah',
      g === 4
        ? '2 ATP yang dipakai belum dikurangkan'
        : g === 6
          ? 'ATP yang dipakai malah ditambahkan'
          : 'yang tersisa 4 − 2',
    )
  }
  await to(net, { o: 1, s: 1.08 }, 500)
  await to(net, { s: 1 }, 300)
  await say(p, 'e1-e-07')

  // Kartu Jelaskan tetap di tengah; persamaan di atasnya, dua ATP bersih di bawah kartu.
  for (const o of [...used, lu, lm, ...made.slice(0, 2)]) o.remove()
  bunyi('geser')
  await Promise.all([
    to(net, { x: 800, y: p.svg.closest('[data-skala]') ? 234 : 210, s: 1 }, 600),
    ...made.slice(2).map((m, i) => to(m, { x: 680 + i * 240, y: 700 }, 600)),
  ])
}

// Juga dibaca Lembar Hasil untuk menampilkan alasan siswa
export const ALASAN_E = [
  'Glikolisis membentuk 4 ATP, jadi bersihnya 4.',
  'Terbentuk 4 ATP, dikurangi 2 ATP yang dipakai di awal.',
  'ATP yang dipakai di awal ikut dihitung, jadi 4 + 2 = 6.',
]

export async function soalE(p: Panggung, piruvat: Objek[]) {
  usePemutar.setState({ bab: 4 })
  p.fx.replaceChildren()
  await say(p, 'e1-e-01')

  const reasons = ALASAN_E
  // Kanan kartu tebakan (x 3%-37%), agar tepi kartu tidak menutupi sudut nampan
  const nampanX = 900
  const nampanY = 770
  const P = await mintaTebak(p.signal, {
    judul: 'Berapa ATP bersih yang dihasilkan glikolisis?',
    reasons,
    right: 2,
    // Nampan di bawah kartu
    kartu: [3, 7],
    zone: {
      x: nampanX,
      y: nampanY,
      w: 600,
      h: 130,
      name: 'nampan ATP bersih',
      cap: 'ATP bersih untuk sel',
      nampan: true,
    },
    supply: [0, 1, 2, 3, 4, 5].map((i) => [640 + (i % 3) * 100, i < 3 ? 330 : 430]),
    slot: (i, n) => [nampanX + (i - (n - 1) / 2) * 100, nampanY],
  })
  useJawaban.getState().catatPoe('e', { tebakan: P.g, alasan: P.r })
  tampilkanAmati(P.g, 'ATP bersih')

  // Piruvat disimpan untuk perjalanan akhir, tetapi tidak mengganggu perhitungan ATP.
  bunyi('geser')
  for (const c of Array.from(p.world.children) as Objek[]) {
    if (!c.dataset.objek)
      void to(c, { o: 0 }, 400).then(() => {
        if (!piruvat.includes(c)) c.remove()
      })
  }
  await bersihAnim(p, P.g)

  const x = await mintaJelaskan(p.signal, {
    g: P.g,
    r: P.r,
    unit: 'ATP',
    reasons,
    back: [
      'Glikolisis memang membentuk 4 ATP, tetapi 2 di antaranya menggantikan ATP yang dipakai di awal.',
      'Ya. 4 terbentuk − 2 dipakai = 2 ATP bersih.',
      'ATP yang dipakai justru dikurangkan, bukan ditambahkan.',
    ],
    right: 2,
    alasanBenar: 1,
    hasil: 'ATP bersihnya 2',
  })
  useJawaban.getState().catatPoe('e', { penjelasan: x })
  useJawaban.getState().catat('e', '2 ATP bersih (4 terbentuk − 2 dipakai)')
}
