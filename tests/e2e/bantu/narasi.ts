import type { Page, Route } from '@playwright/test'

// Rekaman narasi diputar sepanjang aslinya; tes yang tidak menguji narasi menggagalkan pemuatannya
// (berkas kosong) supaya kalimat langsung selesai tanpa galat jaringan. Modul JS (?url) tetap dimuat.
export function bisukanNarasi(page: Page, kecuali?: (route: Route) => boolean | void) {
  return page.route('**/audio/narasi/**', (route) => {
    if (route.request().resourceType() === 'script') return route.continue()
    if (kecuali?.(route)) return
    return route.fulfill({ status: 200, contentType: 'audio/mpeg', body: '' })
  })
}
