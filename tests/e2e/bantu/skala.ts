import type { Page } from '@playwright/test'

// Konversi panjang desain adegan menjadi panjang visual di viewport.
export async function skalaLayar(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[data-skala]')
    return el ? parseFloat(getComputedStyle(el).getPropertyValue('--skala')) || 1 : 1
  })
}
