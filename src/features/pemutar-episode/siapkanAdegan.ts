import { siapkanNarasi } from '../../lib/narasi'
import pengantar from '../../assets/images/latar-pengantar-lebar.webp'
import foto from '../../assets/images/molekul-reaksi-fotosintesis.webp'
import respirasi from '../../assets/images/molekul-reaksi-respirasi.webp'
import terbelah from '../../assets/images/latar-terbelah-lebar.webp'
import sel from '../../assets/images/sel-hewan.webp'
import mito from '../../assets/images/mitokondria-zoom.webp'
import panel from '../../assets/images/organel-panel-zoom.webp'
import penanda from '../../assets/images/organel-penanda-zoom.webp'
import sitosol from '../../assets/images/latar-sitosol-lebar.webp'
import matriks from '../../assets/images/latar-matriks-lebar.webp'
import krista from '../../assets/images/latar-krista-lebar.webp'
import ramah from '../../assets/images/maskot/ilmuwan/01-ramah.webp'
import menjelaskan from '../../assets/images/maskot/ilmuwan/05-menjelaskan.webp'

const pembuka = [[pengantar, foto], [sel], [mito], [mito], [mito]]
const berikutnya = [
  [respirasi, terbelah],
  [panel, penanda, sitosol],
  [panel, matriks],
  [panel, matriks],
  [panel, krista],
]

export function siapkanAdegan(episode: number, mulai: boolean) {
  if (!mulai) siapkanNarasi(episode < 2 ? `e${episode}-pembuka-01` : `e${episode}-pembuka`)
  const gambar = mulai ? berikutnya[episode] : [...pembuka[episode], ramah, menjelaskan]
  for (const src of gambar) {
    const img = new Image()
    img.fetchPriority = mulai ? 'low' : 'auto'
    img.src = src
    // Bila decode gagal, elemen gambar tetap memuat sumber aslinya saat tampil.
    void img.decode?.().catch(() => {})
  }
}
