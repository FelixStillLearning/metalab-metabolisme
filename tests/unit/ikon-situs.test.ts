import { expect, test } from 'vitest'
import html from '../../index.html?raw'

const publik = Object.keys(import.meta.glob('../../public/*'))

test.each([
  ['icon', 'favicon.ico'],
  ['icon', 'ikon-192.png'],
  ['apple-touch-icon', 'apple-touch-icon.png'],
])('index.html memasang ikon %s dari public/%s', (rel, berkas) => {
  expect(html).toContain(`<link rel="${rel}" href="/${berkas}"`)
  expect(publik).toContain(`../../public/${berkas}`)
})
