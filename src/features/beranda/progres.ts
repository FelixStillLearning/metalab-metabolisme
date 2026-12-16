import type { StoreApi } from 'zustand'
import { mulaiUlangProgres } from '../../app/masaProgres'
import { useJawaban } from '../../stores/jawaban'
import { useJawabanE0 } from '../../stores/jawaban-episode-0'
import { useJawabanE2 } from '../../stores/jawaban-episode-2'
import { useJawabanE3 } from '../../stores/jawaban-episode-3'
import { useJawabanE4 } from '../../stores/jawaban-episode-4'

const terisi = (data: object) => Object.keys(data).length > 0

export function adaProgres() {
  const glikolisis = useJawaban.getState()
  if (
    glikolisis.hasil ||
    glikolisis.penjelasan ||
    terisi(glikolisis.draf) ||
    terisi(glikolisis.drafPoe)
  )
    return true
  return [useJawabanE0, useJawabanE2, useJawabanE3, useJawabanE4].some((store) => {
    const { hasil, penjelasan, draf } = store.getState()
    return (
      hasil || penjelasan || terisi(draf.jawaban) || terisi('poe' in draf ? draf.poe : draf.tabel)
    )
  })
}

function kosongkan<T>(store: StoreApi<T>) {
  store.setState(store.getInitialState(), true)
}

export function ulangSemuaEpisode() {
  // Bersihkan juga data di memori agar peta langsung menampilkan progres baru.
  kosongkan(useJawabanE0)
  kosongkan(useJawaban)
  kosongkan(useJawabanE2)
  kosongkan(useJawabanE3)
  kosongkan(useJawabanE4)
  mulaiUlangProgres(localStorage)
}
