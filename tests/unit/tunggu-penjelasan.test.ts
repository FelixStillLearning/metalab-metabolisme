import { afterEach, expect, test, vi } from 'vitest'
import { tungguPenjelasan } from '../../src/features/pemutar-episode/tungguPenjelasan'
import { usePemutar } from '../../src/stores/pemutar'

afterEach(() => {
  vi.useRealTimers()
  usePemutar.setState({ dijeda: false })
})

test('waktu penjelasan berhenti ketika pemutar dijeda', async () => {
  vi.useFakeTimers()
  const selesai = vi.fn()
  const janji = tungguPenjelasan('Penjelasan', new AbortController().signal).then(selesai)
  await vi.advanceTimersByTimeAsync(800)
  usePemutar.setState({ dijeda: true })
  await vi.advanceTimersByTimeAsync(5000)
  expect(selesai).not.toHaveBeenCalled()
  usePemutar.setState({ dijeda: false })
  await vi.advanceTimersByTimeAsync(800)
  await janji
  expect(selesai).toHaveBeenCalledOnce()
})
