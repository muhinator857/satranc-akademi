import { test, expect } from '@playwright/test'
import { bank } from '../src/training.js'
import fs from 'node:fs/promises'
const url = 'http://localhost:4173/satranc-akademi/'
const action = (p, text) => p.getByRole('button', { name: text, exact: true }).click()
const square = (p, s) => p.locator('[data-sq="' + s + '"]')
const move = async (p, m) => {
  await square(p, m.slice(0, 2)).click()
  await square(p, m.slice(2, 4)).click()
}
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
test('çevrimdışı soğuk açılış, motor, maç analizi ve yedek', async ({ page, context }) => {
  test.setTimeout(60000)
  await page.goto(url)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await page.close()
  const p = await context.newPage()
  p.on('pageerror', (err) => console.error(err))
  await p.goto(url)
  await p.locator('nav a[href="#oyna"]').click()
  await action(p, 'Maça başla')
  await move(p, 'e2e4')
  await expect(p.locator('.history span')).toHaveCount(2, { timeout: 10000 })
  await p.reload()
  await expect(p.locator('.history span')).toHaveCount(2)
  p.on('dialog', (d) => d.accept())
  await action(p, 'Terk et')
  await action(p, 'Maçı analiz et')
  await expect(p.locator('.details')).toContainText('Derinlik 11', { timeout: 15000 })
  await action(p, 'Motorun önerisi')
  await action(p, 'Sonraki konum')
  await action(p, 'Kapat')
  await expect(p.locator('main')).toContainText('Yenilgi')
  await action(p, 'Ayarlar')
  const file = p.waitForEvent('download')
  await action(p, 'Dışa aktar')
  const path = await (await file).path()
  const data = JSON.parse(await fs.readFile(path))
  expect(data.games).toHaveLength(1)
  await action(p, '30 dk')
  await p
    .locator('input[type=file]')
    .setInputFiles({
      name: 'yedek.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await expect(p.locator('.plan')).toContainText('20 dk')
  await action(p, 'İpucu')
  await action(p, 'Çözümü gör')
  await expect(p.locator('.success')).toContainText('inceledin')
  await p.reload()
  await expect(p.locator('.success')).toBeVisible()
})
test('seviye testi ve ders, dokunma ile çok hamleli bulmaca', async ({ page: p }) => {
  p.on('pageerror', (err) => console.error(err))
  await p.goto(url)
  await action(p, 'Teste başla')
  for (let i = 1; i <= 5; i++) {
    await expect(p.locator('h2')).toHaveText('Konum ' + i + ' / 5')
    await action(p, 'Bilmiyorum')
    await action(p, 'Devam et')
  }
  await expect(p.locator('.summary')).toContainText('5 konumdan')
  await action(p, 'Derse başla')
  const id = (await p.getByText(/Lichess #/).textContent()).match(/#(\w+)/)[1]
  const puzzle = bank.get(id)
  for (let i = 1; i < puzzle.moves.length; i += 2) await move(p, puzzle.moves[i])
  await expect(p.locator('.success')).toContainText('Doğru')
  await action(p, 'Devam et')
  await expect(p.locator('main')).toContainText('1 / 15')
  await p.goto(url + '#bulmacalar/fork')
  const id2 = (await p.getByText(/Lichess #/).textContent()).match(/#(\w+)/)[1]
  const fork = bank.get(id2)
  for (let i = 1; i < fork.moves.length; i += 2) await move(p, fork.moves[i])
  await expect(p.locator('.success')).toContainText('Doğru')
})
test('sürükleme ve hatalı hamle değerlendirmesi', async ({ page: p }) => {
  await p.goto(url + '#bulmacalar')
  const id = (await p.getByText(/Lichess #/).textContent()).match(/#(\w+)/)[1]
  const puzzle = bank.get(id)
  const { replay } = await import('../src/chess.js')
  const b = replay([puzzle.moves[0]], puzzle.fen)
  const wrong = b
    .moves({ verbose: true })
    .find((m) => !m.promotion && m.lan !== puzzle.moves[1] && !m.san.endsWith('#'))
  await square(p, wrong.from).dragTo(square(p, wrong.to))
  await expect(p.locator('.details')).toContainText('Derinlik 11', { timeout: 10000 })
})
test('siyahla arka arkaya motor hamleleri ve masaüstü görünümü', async ({ page: p }) => {
  await p.setViewportSize({ width: 1366, height: 900 })
  await p.goto(url + '#oyna')
  await action(p, 'Siyah')
  await action(p, 'Maça başla')
  for (let turn = 1; turn < 7; turn += 2) {
    await expect(p.locator('.history span')).toHaveCount(turn, { timeout: 10000 })
    await expect(p.locator('[data-sq]').first()).toHaveAttribute('data-sq', 'h1')
    let moved = false
    for (const el of await p.locator('[aria-label*="Siyah "][data-sq]').all()) {
      await el.tap()
      const targets = p.locator('.target')
      if (await targets.count()) {
        await targets.first().tap()
        moved = true
        break
      }
    }
    expect(moved).toBe(true)
  }
  await expect(p.locator('.history span')).toHaveCount(7)
})
test('açılış dersinde kısa rok ve uygulamaya geçiş', async ({ page: p }) => {
  await p.goto(url + '#ders/opening')
  for (const uci of ['e2e4', 'g1f3', 'f1c4', 'e1g1']) await move(p, uci)
  await expect(square(p, 'f1')).toHaveAttribute('aria-label', 'f1 Beyaz kale')
  await action(p, 'Şimdi kendin dene')
  await expect(p.locator('main')).toContainText('Lichess #')
})
