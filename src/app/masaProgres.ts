const BATAS = 6 * 60 * 60 * 1000
const MULAI = 'metalab-mulai-progres'
const JAWABAN = [
  'metalab-jawaban',
  'metalab-jawaban-e0',
  'metalab-jawaban-e2',
  'metalab-jawaban-e3',
  'metalab-jawaban-e4',
]

export function mulaiUlangProgres(storage: Storage, sekarang = Date.now()) {
  JAWABAN.forEach((kunci) => storage.removeItem(kunci))
  storage.setItem(MULAI, String(sekarang))
}

export function periksaMasaProgres(storage: Storage, sekarang = Date.now()) {
  const mulai = Number(storage.getItem(MULAI))
  const kedaluwarsa = mulai > 0 && sekarang - mulai >= BATAS
  if (kedaluwarsa) mulaiUlangProgres(storage, sekarang)
  else if (!mulai || mulai > sekarang) storage.setItem(MULAI, String(sekarang))
  return {
    kedaluwarsa,
    sisa: kedaluwarsa || !mulai || mulai > sekarang ? BATAS : BATAS - (sekarang - mulai),
  }
}

function jadwalkan(sisa: number) {
  setTimeout(() => {
    const hasil = periksaMasaProgres(localStorage)
    if (hasil.kedaluwarsa) location.reload()
    else jadwalkan(hasil.sisa)
  }, sisa)
}

jadwalkan(periksaMasaProgres(localStorage).sisa)
addEventListener('storage', (event) => {
  if (event.key === MULAI && event.oldValue !== null) location.reload()
})
