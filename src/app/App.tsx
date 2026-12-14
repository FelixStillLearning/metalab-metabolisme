import { lazy, Suspense } from 'react'
import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import Beranda from '../features/beranda/Beranda'
import PetaMateri from '../features/peta-materi/PetaMateri'

const Episode1Glikolisis = lazy(() => import('../episodes/episode-1-glikolisis/Episode1Glikolisis'))
const HasilEpisode1 = lazy(() => import('../episodes/episode-1-glikolisis/HasilEpisode1'))
const PenutupEpisode1 = lazy(() => import('../episodes/episode-1-glikolisis/PenutupEpisode1'))
const Episode0Pengantar = lazy(() => import('../episodes/episode-0-pengantar/Episode0Pengantar'))
const HasilEpisode0 = lazy(() => import('../episodes/episode-0-pengantar/HasilEpisode0'))
const Episode2Dekarboksilasi = lazy(() => import('../episodes/episode-2-dekarboksilasi/Episode2Dekarboksilasi'))
const HasilEpisode2 = lazy(() => import('../episodes/episode-2-dekarboksilasi/HasilEpisode2'))
const Episode3Krebs = lazy(() => import('../episodes/episode-3-krebs/Episode3Krebs'))
const HasilEpisode3 = lazy(() => import('../episodes/episode-3-krebs/HasilEpisode3'))
const Episode4TransporElektron = lazy(() => import('../episodes/episode-4-transpor-elektron/Episode4TransporElektron'))
const HasilEpisode4 = lazy(() => import('../episodes/episode-4-transpor-elektron/HasilEpisode4'))
const PenutupTahap = lazy(() => import('../features/pemutar-episode/PenutupTahap'))

// Mode hash agar setiap rute tetap bisa dibuka langsung di GitHub Pages
const router = createHashRouter([
  { path: '/', element: <Beranda /> },
  { path: '/peta-materi', element: <PetaMateri /> },
  { path: '/episode/0', element: <Episode0Pengantar /> },
  { path: '/episode/0/hasil', element: <HasilEpisode0 /> },
  { path: '/episode/1', element: <Episode1Glikolisis /> },
  { path: '/episode/1/hasil', element: <HasilEpisode1 /> },
  { path: '/episode/1/penutup', element: <PenutupEpisode1 /> },
  { path: '/episode/2', element: <Episode2Dekarboksilasi /> },
  { path: '/episode/2/hasil', element: <HasilEpisode2 /> },
  { path: '/episode/2/penutup', element: <PenutupTahap episode={2} /> },
  { path: '/episode/3', element: <Episode3Krebs /> },
  { path: '/episode/3/hasil', element: <HasilEpisode3 /> },
  { path: '/episode/3/penutup', element: <PenutupTahap episode={3} /> },
  { path: '/episode/4', element: <Episode4TransporElektron /> },
  { path: '/episode/4/hasil', element: <HasilEpisode4 /> },
  { path: '/episode/4/penutup', element: <PenutupTahap episode={4} /> },
  { path: '*', element: <Navigate to="/" replace /> },
])

function App() {
  return (
    <Suspense fallback={<p role="status" className="p-6">Memuat materi...</p>}>
      <RouterProvider router={router} />
    </Suspense>
  )
}

export default App
