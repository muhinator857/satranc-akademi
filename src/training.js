import puzzles from './puzzles.json' with { type: 'json' }
import { replay } from './chess.js'
export const topics = {
  mateIn1: 'Tek hamlede mat',
  hangingPiece: 'Korumasız taş',
  fork: 'Çatal',
  pin: 'Açmaz',
  skewer: 'Şiş',
  mateIn2: 'İki hamlede mat',
  backRankMate: 'Arka yatay matı',
  discoveredAttack: 'Açarak saldırı',
  defensiveMove: 'Savunma',
  advancedPawn: 'İlerlemiş piyon',
  opening: 'Açılış',
  endgame: 'Oyun sonu',
  kingsideAttack: 'Şah kanadı saldırısı',
  capturingDefender: 'Savunucuyu al',
  middlegame: 'Oyun ortası',
}
export const bank = new Map(puzzles.map((p) => [p.id, p]))
export function date(time = Date.now()) {
  const d = new Date(time)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const start = (p) => ({ id: p.id, step: 1, errors: 0, help: false })
export const position = (p, step) => replay(p.moves.slice(0, step), p.fen)
export function attempt(run, uci) {
  const p = bank.get(run.id),
    b = position(p, run.step)
  b.move(uci)
  if (uci !== p.moves[run.step] && !b.isCheckmate()) return { ...run, errors: run.errors + 1 }
  const done = b.isCheckmate() || run.step + 1 === p.moves.length
  return { ...run, step: done ? run.step + 1 : run.step + 2, ...(done ? { last: uci } : {}) }
}
export function pick(profile, topic, target = profile.rating, seed = 0) {
  const seen = new Set(profile.events.map((e) => e.id))
  const list = puzzles.filter((p) => !topic || p.themes.includes(topic))
  let fresh = list.filter((p) => !seen.has(p.id))
  if (!fresh.length) fresh = list
  const near = fresh
    .sort((a, b) => Math.abs(a.rating - target) - Math.abs(b.rating - target))
    .slice(0, 24)
  return near[seed % near.length]
}
export function record(profile, run, kind, topic, now = Date.now()) {
  const p = bank.get(run.id)
  const ok = !run.help && !run.errors
  const event = { id: p.id, kind, topic: topic || profile.reviews[p.id]?.topic || p.group, ok, at: now }
  const next = { ...profile, reviews: { ...profile.reviews } }
  if (!ok || next.reviews[p.id]) {
    const n = ok ? next.reviews[p.id].n + 1 : 0
    if (n > 3) delete next.reviews[p.id]
    else next.reviews[p.id] = { n, topic: event.topic, due: now + [1, 3, 7, 14][n] * 86400000 }
  }
  const expected = 1 / (1 + 10 ** ((p.rating - profile.rating) / 400))
  const change = Math.round((kind === 'test' ? 300 : 32) * (Number(ok) - expected))
  next.rating = Math.max(400, Math.min(2900, profile.rating + change))
  next.events = [...profile.events, { ...event, rating: next.rating }]
  return next
}
