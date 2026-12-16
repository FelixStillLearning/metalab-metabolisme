import { Dialog } from '@base-ui/react/dialog'
import { gsap } from 'gsap'
import { ArrowLeft, LogOut, Maximize, Pause, Play, Settings } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { Link } from 'react-router'
import logo from '../../assets/images/logo-metalab.webp'
import organelMitokondria from '../../assets/images/organel-mitokondria.webp'
import ikonPutarHp from '../../assets/images/ui-putar-hp.webp'
import TombolSuara from '../../components/TombolSuara'
import { useSkalaHp } from '../../hooks/useSkalaHp'
import { bunyi, musik } from '../../lib/suara'
import { usePemutar } from '../../stores/pemutar'
import { usePengaturan } from '../../stores/pengaturan'
import Gelembung from './Gelembung'
import PetunjukInteraksi from './PetunjukInteraksi'
import { disc, el } from './kertas'
import { jedaSemua, kendali, obj, type Objek, type Panggung } from './mesin'
import PanelPengaturan from './PanelPengaturan'
import LengkapiAdegan from './LengkapiAdegan'
import PilihanAdegan from './PilihanAdegan'
import PoeAdegan, { HasilTebakan } from './PoeAdegan'
import { pantauPetunjuk } from './suaraPetunjuk'
import { siapkanAdegan } from './siapkanAdegan'
import './pemutar-episode.css'

export type Bab = { k: string; t: string; poe?: boolean }
export type StatusBab = 'selesai' | 'sekarang' | ''

type Props = {
  nomorEpisode?: 0 | 1 | 2 | 3 | 4
  judul: string
  // Sampul hanya tampil bila tidak dimulai langsung
  label?: string
  ringkasan?: string
  gambarSampul?: string
  bab: Bab[]
  jalankan: (p: Panggung) => Promise<void>
  // Putar ulang tanpa jeda dari Lembar Hasil: mulai sendiri, soal dijawab otomatis
  otomatis?: boolean
  // Mulai sendiri tanpa sampul, soal tetap dijawab siswa (mis. peta penutup)
  langsung?: boolean
  // Isi di atas adegan, mis. tombol di akhir
  children?: ReactNode
}

// Sama dengan media query ajakan putar HP di pemutar-episode.css
const TEGAK = '(orientation: portrait) and (max-width: 760px)'

// Bintik kertas latar [x, y, jari-jari]
const PARTIKEL = [
  [250, 240, 6],
  [1450, 300, 5],
  [580, 680, 5],
  [1250, 720, 6],
  [1000, 190, 4],
  [160, 630, 5],
] as const

function layarPenuh() {
  const janji = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.()
  janji?.catch(() => {})
}

function PemutarEpisode({
  nomorEpisode,
  judul,
  label,
  ringkasan,
  bab,
  gambarSampul,
  jalankan,
  otomatis = false,
  langsung = false,
  children,
}: Props) {
  const [mulai, setMulai] = useState(otomatis || langsung)
  useEffect(() => {
    if (nomorEpisode !== undefined) siapkanAdegan(nomorEpisode, mulai)
  }, [nomorEpisode, mulai])
  const keluar = useRef(false)
  const lanjutSetelahBatal = useRef(false)
  const [panelBuka, setPanelBuka] = useState(false)
  const babSekarang = usePemutar((s) => s.bab)
  const dijeda = usePemutar((s) => s.dijeda)
  const latarLebar = usePemutar((s) => s.latar)
  const tenang = usePengaturan((s) => s.tenang)
  const gerakDikurangi = useReducedMotion()
  const diam = tenang ?? gerakDikurangi
  const svg = useRef<SVGSVGElement>(null)
  const latar = useRef<SVGGElement>(null)
  const fx = useRef<SVGGElement>(null)
  const tombolPengaturan = useRef<HTMLButtonElement>(null)
  const saklarPertama = useRef<HTMLInputElement>(null)
  const pengendali = useRef<AbortController>(null)
  const kamera = useRef<Objek>(null)
  // Ref, bukan state: dua ketukan cepat terjadi sebelum React sempat menggambar ulang
  const sudahMulai = useRef(false)
  const dijedaPanel = useRef(false)

  // Jeda hanya berlaku setelah episode dimulai
  const aturJeda = (v: boolean) => {
    if (sudahMulai.current && v !== usePemutar.getState().dijeda) jedaSemua(v)
  }

  // Tiap pemasangan punya AbortController sendiri (StrictMode memasang dua kali di dev)
  useEffect(() => {
    const kendali = new AbortController()
    pengendali.current = kendali
    usePemutar.setState({
      kalimat: '',
      petunjuk: '',
      pose: '01-ramah',
      pendamping: null,
      bab: -1,
      pilihan: null,
      lengkapi: null,
      poe: null,
      latar: null,
    })
    const s = svg.current!
    const g = latar.current!
    for (const [x, y, r] of PARTIKEL)
      disc(g, x, y, r, 'var(--color-paper)', { opacity: 0.65 }, { bayangan: true })
    musik(true)
    return () => {
      kendali.abort()
      // Gerak yang sedang berjalan ikut dihentikan; janjinya tidak pernah selesai, adegan sudah batal
      gsap.killTweensOf([s, ...s.querySelectorAll('*')])
      musik(false)
      jedaSemua(false)
      g.replaceChildren()
      kamera.current?.remove()
      sudahMulai.current = false
    }
  }, [])

  // HP diputar ke tegak di tengah episode: dijeda, dan tidak lanjut sendiri saat miring lagi
  useEffect(pantauPetunjuk, [])

  useEffect(() => {
    const tegak = matchMedia(TEGAK)
    const cek = () => {
      if (tegak.matches) {
        dijedaPanel.current = false
        if (sudahMulai.current && !usePemutar.getState().dijeda) jedaSemua(true)
      }
    }
    tegak.addEventListener('change', cek)
    return () => tegak.removeEventListener('change', cek)
  }, [])

  useEffect(() => {
    if (panelBuka) saklarPertama.current?.focus()
  }, [panelBuka])

  const skala = useSkalaHp()

  const aturPanel = (buka: boolean) => {
    setPanelBuka(buka)
    if (buka) {
      dijedaPanel.current = sudahMulai.current && !usePemutar.getState().dijeda
      aturJeda(true)
    } else {
      if (dijedaPanel.current) aturJeda(false)
      dijedaPanel.current = false
      tombolPengaturan.current?.focus()
    }
  }

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (keluar.current) return
      if (e.key === 'Escape') {
        if (panelBuka) aturPanel(false)
        return
      }
      const sasaran = e.target as Element
      if (e.ctrlKey || e.metaKey || e.altKey || sasaran.closest('textarea')) return
      if (e.key === ' ' && !sasaran.closest('button, [role="button"], input')) {
        e.preventDefault()
        aturJeda(!usePemutar.getState().dijeda)
      } else if (e.key.toLowerCase() === 'f') layarPenuh()
    }
    addEventListener('keydown', tekan)
    return () => removeEventListener('keydown', tekan)
  })

  const mulaiEpisode = () => {
    if (sudahMulai.current) return
    sudahMulai.current = true
    setMulai(true)
    if (!otomatis && !langsung) bunyi('mulai')
    // Episode dipakai miring: di perangkat sentuh minta layar penuh lalu kunci mendatar
    if (matchMedia('(pointer: coarse)').matches) {
      document.documentElement
        .requestFullscreen?.()
        .then(() => screen.orientation.lock('landscape'))
        .catch(() => {})
    }
    const s = svg.current!
    const cam = obj(0, 0, s)
    kamera.current = cam
    cam.dataset.adegan = ''
    s.insertBefore(cam, fx.current)
    const panggung: Panggung = {
      svg: s,
      latar: latar.current!,
      cam,
      world: el('g', {}, cam),
      fx: fx.current!,
      signal: pengendali.current!.signal,
    }
    jalankan(panggung).catch((e: unknown) => {
      if ((e as Error)?.name !== 'AbortError') throw e
    })
  }

  // Dipasang setelah pengendali di atas, jadi tiap pemasangan memakai AbortController-nya sendiri
  useEffect(() => {
    if (!otomatis && !langsung) return
    kendali.otomatis = otomatis
    mulaiEpisode()
    // Dimulai saat HP tegak: dijeda sampai siswa memutar HP lalu menekan lanjut
    if (matchMedia(TEGAK).matches) jedaSemua(true)
    return () => {
      kendali.otomatis = false
    }
    // Hanya saat dipasang: mulaiEpisode membaca ref, jadi versi lamanya tetap benar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otomatis, langsung])

  const status = bab.map((_, j): StatusBab =>
    j < babSekarang ? 'selesai' : j === babSekarang ? 'sekarang' : '',
  )
  const babIni = bab[babSekarang]
  const kembali = (
    <Link to="/peta-materi" className="pemutar-kembali" onClick={() => bunyi('kembali')}>
      <ArrowLeft aria-hidden="true" />
      Peta materi
    </Link>
  )

  return (
    <div
      className="pemutar"
      data-skala={skala ? '' : undefined}
      style={skala ? ({ '--skala': skala } as CSSProperties) : undefined}
      data-dijeda={dijeda || undefined}
      data-tenang={diam || undefined}
    >
      {latarLebar && (
        <div className="pemutar-latar" style={{ backgroundImage: `url(${latarLebar})` }} />
      )}
      <div className="pemutar-panggung" data-panggung>
        <svg ref={svg} viewBox="0 0 1600 900" role="img" aria-label={`Animasi episode ${judul}`}>
          <g ref={latar} data-lapisan="latar" />
          <g ref={fx} data-lapisan="fx" />
        </svg>
        <Gelembung mulai={mulai} />
        <PilihanAdegan />
        <LengkapiAdegan />
        <PoeAdegan />
        {children}
        {!mulai && (
          <div className="pemutar-sampul">
            <img
              src={organelMitokondria}
              alt=""
              aria-hidden="true"
              className="pemutar-sampul-dekorasi-kanan"
            />
            <div className="pemutar-sampul-gambar">
              <img src={gambarSampul} alt="" />
            </div>
            <div className="pemutar-sampul-isi">
              <img
                src={logo}
                alt="MetaLab"
                className="pemutar-sampul-logo"
                width={280}
                height={56}
              />
              <span className="pemutar-label">{label}</span>
              <h1>{judul}</h1>
              <p>{ringkasan}</p>
              <div className="pemutar-sampul-aksi">
                <button
                  type="button"
                  className="tombol-utama"
                  disabled={mulai}
                  onClick={mulaiEpisode}
                >
                  Mulai episode
                </button>
                {kembali}
              </div>
            </div>
          </div>
        )}
      </div>

      <PetunjukInteraksi />
      <HasilTebakan />
      {mulai && dijeda && !panelBuka && (
        <div className="pemutar-jeda">
          <button type="button" aria-label="Lanjutkan episode" onClick={() => aturJeda(false)}>
            <Pause aria-hidden="true" fill="currentColor" />
          </button>
        </div>
      )}
      <div className="pemutar-bilah">
        <button
          type="button"
          className="pemutar-ib"
          aria-label={dijeda ? 'Lanjut (spasi)' : 'Jeda (spasi)'}
          onClick={() => aturJeda(!dijeda)}
        >
          {dijeda ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
        </button>
        <TombolSuara className="pemutar-ib" />
        <span className="pemutar-posisi" aria-live="polite">
          {babIni ? (
            <>
              <b>{babIni.k}</b>
              {babIni.t}
              {babIni.poe && <em>POE</em>}
            </>
          ) : babSekarang >= bab.length ? (
            `${judul} selesai`
          ) : (
            judul
          )}
        </span>
        {document.fullscreenEnabled && (
          <button
            type="button"
            className="pemutar-ib"
            aria-label="Layar penuh (F)"
            onClick={layarPenuh}
          >
            <Maximize aria-hidden="true" />
          </button>
        )}
        <button
          ref={tombolPengaturan}
          type="button"
          className="pemutar-ib"
          aria-label="Pengaturan"
          aria-expanded={panelBuka}
          aria-controls="panel-pengaturan"
          onClick={() => aturPanel(!panelBuka)}
        >
          <Settings aria-hidden="true" />
        </button>

        {mulai && (
          <Dialog.Root
            onOpenChange={(buka) => {
              keluar.current = buka
              if (buka) {
                lanjutSetelahBatal.current = !usePemutar.getState().dijeda
                aturJeda(true)
              } else if (lanjutSetelahBatal.current) aturJeda(false)
            }}
          >
            <Dialog.Trigger
              className="pemutar-ib"
              aria-label="Keluar dari episode"
              title="Keluar ke peta materi"
            >
              <LogOut aria-hidden="true" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop className="siswa-latar" />
              <Dialog.Popup className="siswa-dialog">
                <Dialog.Title>Keluar ke peta materi?</Dialog.Title>
                <Dialog.Description>
                  {langsung || otomatis
                    ? 'Hasil belajar yang sudah tersimpan tetap tersedia.'
                    : 'Jika kamu kembali, episode ini akan dimulai dari awal. Hasil episode yang sudah selesai tetap tersimpan.'}
                </Dialog.Description>
                <div className="siswa-aksi">
                  <Dialog.Close className="siswa-batal">Batal</Dialog.Close>
                  <Link
                    to="/peta-materi"
                    className="tombol-utama inline-flex items-center px-4 py-2 font-bold"
                    onClick={() => {
                      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
                    }}
                  >
                    Keluar
                  </Link>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        )}
      </div>

      <ol className="pemutar-progres" aria-hidden="true">
        {status.map((s, j) => (
          <li key={bab[j].k} data-s={s} />
        ))}
      </ol>

      <PanelPengaturan
        buka={panelBuka}
        tutup={() => aturPanel(false)}
        bab={bab}
        status={status}
        saklarPertama={saklarPertama}
      />

      <div className="pemutar-putar-hp">
        <img
          className="pemutar-ikon-putar"
          src={ikonPutarHp}
          alt="Putar HP"
          width={400}
          height={320}
        />
        <h2>Putar HP-mu</h2>
        <p>Episode {judul.toLowerCase()} lebih nyaman dilihat dalam posisi miring.</p>
        {kembali}
      </div>
    </div>
  )
}

export default PemutarEpisode
