import { test, expect } from '@playwright/test'
test('Web Worker içinde gerçek Stockfish ve analiz', async ({ page }) => {
  await page.goto('http://localhost:3000')
  const result = await page.evaluate(async () => {
    const { Engine, compare } = await import('/src/engine.js')
    const { replay } = await import('/src/chess.js')
    const e = new Engine()
    const first = await e.search('startpos', 0)
    replay([first.best])
    const a = await compare(e, replay(['e4', 'e5']), 'd1h5')
    e.fail()
    return a
  })
  expect(result.best.depth).toBe(11)
  expect(result.after.depth).toBe(11)
  expect(result.alternative.length).toBeGreaterThan(2)
})
