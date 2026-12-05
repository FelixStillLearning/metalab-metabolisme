import type { Page } from '@playwright/test'

// Di HP miring (tinggi <= 500px) pemutar dan Lembar Hasil memakai susunan desktop yang
// diperkecil sebesar --skala. Ukuran di layar dibagi skala ini sebelum dibandingkan dengan
// ukuran desain (mis. target sentuh 44px).
export async function skalaLayar(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-skala]')
    return el ? parseFloat(getComputedStyle(el).getPropertyValue('--skala')) || 1 : 1
  })
}
