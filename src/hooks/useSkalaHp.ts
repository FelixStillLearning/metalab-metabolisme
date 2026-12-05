import { useEffect, useState } from 'react'

// HP miring (tinggi layar 500px ke bawah): halaman disusun setinggi 720px seperti laptop lalu
// diperkecil dengan skala ini, sehingga tampilannya sama dengan versi web, juga saat layar penuh.
export function useSkalaHp() {
  const [skala, setSkala] = useState<number>()
  useEffect(() => {
    const atur = () =>
      setSkala(innerHeight <= 500 && innerWidth > innerHeight ? innerHeight / 720 : undefined)
    atur()
    addEventListener('resize', atur)
    return () => removeEventListener('resize', atur)
  }, [])
  return skala
}
