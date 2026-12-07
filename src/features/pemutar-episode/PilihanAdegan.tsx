import { useEffect, useRef, useState } from 'react'
import { sasaranSeret } from './sasaranSeret'
import { bunyi } from '../../lib/suara'
import { usePemutar, type SoalPilihan } from '../../stores/pemutar'

function SeretMolekul({
  pilihan,
  dijeda,
  sorot,
}: {
  pilihan: SoalPilihan
  dijeda: boolean
  sorot: (i: number) => void
}) {
  const sumber = pilihan.seret!
  const [posisi, setPosisi] = useState<[number, number] | null>(null)
  return (
    <button
      type="button"
      className="pemutar-sasaran"
      aria-label={sumber.teks}
      disabled={dijeda}
      style={{
        left: `${(posisi ?? sumber.posisi)[0] / 16}%`,
        top: `${(posisi ?? sumber.posisi)[1] / 9}%`,
        width: `${sumber.ukuran[0] / 16}%`,
        height: `${sumber.ukuran[1] / 9}%`,
        touchAction: 'none',
        cursor: posisi ? 'grabbing' : 'grab',
        zIndex: 1,
      }}
      onPointerDown={(e) => {
        if (dijeda || !e.isPrimary || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        setPosisi(sumber.posisi)
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        const r = e.currentTarget.parentElement!.getBoundingClientRect()
        const x = ((e.clientX - r.left) / r.width) * 1600
        const y = ((e.clientY - r.top) / r.height) * 900
        setPosisi([x, y])
        sorot(sasaranSeret(pilihan.opsi, x, y))
      }}
      onPointerUp={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        e.currentTarget.releasePointerCapture(e.pointerId)
        setPosisi(null)
        if (dijeda) return
        const r = e.currentTarget.parentElement!.getBoundingClientRect()
        const x = ((e.clientX - r.left) / r.width) * 1600
        const y = ((e.clientY - r.top) / r.height) * 900
        const i = sasaranSeret(pilihan.opsi, x, y)
        sorot(-1)
        if (i >= 0) void pilihan.pilih(i)
      }}
      onLostPointerCapture={() => {
        setPosisi(null)
        sorot(-1)
      }}
      onPointerCancel={() => {
        setPosisi(null)
        sorot(-1)
      }}
    >
      {posisi && (
        <img
          src={sumber.gambar}
          alt=""
          draggable={false}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      )}
    </button>
  )
}

function PilihanAdegan() {
  const { pilihan, dijeda } = usePemutar()
  const [sasaran, setSasaran] = useState(-1)
  const [terpilih, setTerpilih] = useState<{ opsi: SoalPilihan['opsi']; indeks: number } | null>(
    null,
  )
  const pertama = useRef<HTMLButtonElement>(null)
  // Seret opsi kartu ke kotak tujuan; ketukan biasa tetap memilih
  const seret = useRef<{ id: number; x: number; y: number; geser: boolean } | null>(null)
  const [diAtasTujuan, setDiAtasTujuan] = useState(false)
  useEffect(() => {
    pertama.current?.focus()
  }, [pilihan?.opsi])
  if (!pilihan) return null
  const dipilih = terpilih?.opsi === pilihan.opsi ? terpilih.indeks : null
  const molekul = !!pilihan.opsi[0].posisi
  const pertamaTersisa = pilihan.opsi.findIndex((o) => !o.selesai)
  const tujuan = !molekul && !pilihan.konfirmasi ? pilihan.tujuan : undefined
  const dalamTujuan = (el: HTMLElement, cx: number, cy: number) => {
    const r = el.closest('[data-panggung]')!.getBoundingClientRect()
    const x = ((cx - r.left) / r.width) * 1600
    const y = ((cy - r.top) / r.height) * 900
    const [tx, ty] = tujuan!.posisi
    const [w, h] = tujuan!.ukuran
    return Math.abs(x - tx) <= w / 2 && Math.abs(y - ty) <= h / 2
  }
  const lepasSeret = (el: HTMLElement) => {
    el.style.removeProperty('transform')
    delete el.dataset.seret
    setDiAtasTujuan(false)
  }
  return (
    <>
      {tujuan && (
        <div
          className="pemutar-tujuan"
          aria-hidden="true"
          data-di-atas={diAtasTujuan || undefined}
          style={{
            left: `${(tujuan.posisi[0] - tujuan.ukuran[0] / 2) / 16}%`,
            top: `${(tujuan.posisi[1] - tujuan.ukuran[1] / 2) / 9}%`,
            width: `${tujuan.ukuran[0] / 16}%`,
            height: `${tujuan.ukuran[1] / 9}%`,
          }}
        />
      )}
      <section
        className={molekul ? 'pemutar-pilih-molekul' : 'pemutar-soal'}
        aria-label={pilihan.judul}
      >
        {pilihan.cobaLagi && (
          <button
            type="button"
            className="tombol-utama"
            disabled={dijeda}
            onClick={pilihan.cobaLagi}
          >
            Coba lagi
          </button>
        )}
        {pilihan.seret && (
          <SeretMolekul
            pilihan={pilihan}
            dijeda={dijeda || !!pilihan.memeriksa}
            sorot={setSasaran}
          />
        )}
        {!molekul && <h2>{pilihan.judul}</h2>}
        <div className={pilihan.konfirmasi ? 'pemutar-konfirmasi' : undefined}>
          <div className="pemutar-opsi">
            {pilihan.opsi.map(({ teks, gambar, posisi, ukuran, selesai }, i) =>
              selesai ? null : (
                <button
                  key={teks}
                  ref={i === pertamaTersisa ? pertama : undefined}
                  type="button"
                  className={posisi ? 'pemutar-sasaran' : 'pemutar-pilihan'}
                  style={
                    posisi
                      ? {
                          left: `${posisi[0] / 16}%`,
                          top: `${posisi[1] / 9}%`,
                          ...(ukuran && {
                            width: `${ukuran[0] / 16}%`,
                            height: `${ukuran[1] / 9}%`,
                          }),
                        }
                      : tujuan
                        ? { touchAction: 'none' }
                        : undefined
                  }
                  data-seret-over={sasaran === i || undefined}
                  aria-label={teks}
                  aria-pressed={
                    posisi ? undefined : terpilih?.opsi === pilihan.opsi && terpilih.indeks === i
                  }
                  disabled={dijeda || pilihan.memeriksa}
                  onPointerDown={
                    tujuan
                      ? (e) => {
                          if (!e.isPrimary || e.button !== 0) return
                          e.currentTarget.setPointerCapture(e.pointerId)
                          seret.current = {
                            id: e.pointerId,
                            x: e.clientX,
                            y: e.clientY,
                            geser: false,
                          }
                        }
                      : undefined
                  }
                  onPointerMove={
                    tujuan
                      ? (e) => {
                          const s = seret.current
                          if (s?.id !== e.pointerId) return
                          if (!s.geser && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return
                          s.geser = true
                          // Pemutar bisa diperkecil (HP): geseran layar dibagi skalanya
                          const el = e.currentTarget
                          const k = el.offsetWidth / el.getBoundingClientRect().width || 1
                          el.style.transform = `translate(${(e.clientX - s.x) * k}px, ${(e.clientY - s.y) * k}px)`
                          el.dataset.seret = 'true'
                          setDiAtasTujuan(dalamTujuan(el, e.clientX, e.clientY))
                        }
                      : undefined
                  }
                  onPointerUp={
                    tujuan
                      ? (e) => {
                          const s = seret.current
                          if (s?.id !== e.pointerId) return
                          seret.current = s.geser ? { ...s, id: -1 } : null
                          const el = e.currentTarget
                          const kena = s.geser && dalamTujuan(el, e.clientX, e.clientY)
                          lepasSeret(el)
                          if (kena && !dijeda) void pilihan.pilih(i)
                        }
                      : undefined
                  }
                  onPointerCancel={(e) => {
                    seret.current = null
                    lepasSeret(e.currentTarget)
                  }}
                  onClick={() => {
                    // Klik sesudah seret tidak dihitung sebagai ketukan
                    if (seret.current?.geser) {
                      seret.current = null
                      return
                    }
                    if (!posisi) {
                      setTerpilih({ opsi: pilihan.opsi, indeks: i })
                      if (pilihan.konfirmasi) bunyi('ketuk')
                    }
                    if (!pilihan.konfirmasi) void pilihan.pilih(i)
                  }}
                >
                  {gambar && <img src={gambar} alt="" />}
                  {posisi ? <span className="sr-only">{teks}</span> : teks}
                </button>
              ),
            )}
          </div>
          {pilihan.konfirmasi && (
            <button
              type="button"
              className="pemutar-kirim tombol-utama"
              disabled={dijeda || pilihan.memeriksa || dipilih === null}
              onClick={() => {
                if (dipilih !== null) void pilihan.pilih(dipilih)
              }}
            >
              {pilihan.memeriksa ? 'Tunggu…' : 'Jawab'}
            </button>
          )}
        </div>
        {pilihan.konfirmasi && (
          <p className="pemutar-status-pilihan" role="status">
            {pilihan.memeriksa
              ? 'Sedang menjelaskan…'
              : pilihan.pesan ||
                (dipilih === null
                  ? 'Pilih satu jawaban, lalu tekan Jawab.'
                  : `Pilihanmu: ${pilihan.opsi[dipilih].teks}. Tekan Jawab untuk mengisi kotak.`)}
          </p>
        )}
      </section>
    </>
  )
}

export default PilihanAdegan
