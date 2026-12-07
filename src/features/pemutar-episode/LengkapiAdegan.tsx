import { Fragment, useEffect, useRef, useState } from 'react'
import { usePemutar } from '../../stores/pemutar'

// Lengkapi kalimat: kalimat utuh dengan rumpang, rumpang aktif disorot, pilihannya di bawah
function LengkapiAdegan() {
  const { lengkapi, dijeda } = usePemutar()
  const [terpilih, setTerpilih] = useState<{ opsi: string[]; indeks: number } | null>(null)
  const pertama = useRef<HTMLButtonElement>(null)
  const aktif = lengkapi?.terisi.length
  useEffect(() => {
    pertama.current?.focus()
  }, [aktif])
  if (!lengkapi) return null
  const { judul, potongan, terisi, opsi, pilih } = lengkapi
  return (
    <section className="pemutar-soal pemutar-lengkapi" aria-label={judul}>
      <h2>{judul}</h2>
      <p className="pemutar-kalimat">
        {potongan.map((t, i) => (
          <Fragment key={i}>
            {t}
            {i < potongan.length - 1 &&
              (i < terisi.length ? (
                <b data-rumpang="terisi">{terisi[i]}</b>
              ) : (
                <span data-rumpang={i === aktif ? 'aktif' : 'kosong'}>
                  <span className="sr-only">
                    {i === aktif ? `rumpang ${i + 1}, pilih di bawah` : 'rumpang kosong'}
                  </span>
                </span>
              ))}
          </Fragment>
        ))}
      </p>
      <div className="pemutar-opsi">
        {opsi.map((teks, i) => (
          <button
            key={teks}
            ref={i === 0 ? pertama : undefined}
            type="button"
            className="pemutar-pilihan"
            aria-pressed={terpilih?.opsi === opsi && terpilih.indeks === i}
            disabled={dijeda || !!lengkapi.lanjut}
            onClick={() => {
              setTerpilih({ opsi, indeks: i })
              pilih(i)
            }}
          >
            {teks}
          </button>
        ))}
      </div>
      {lengkapi.lanjut && (
        <button type="button" className="tombol-utama" disabled={dijeda} onClick={lengkapi.lanjut}>
          Coba lagi
        </button>
      )}
    </section>
  )
}

export default LengkapiAdegan
