import 'fake-indexeddb/auto'
import test from 'node:test'
import assert from 'node:assert/strict'
import { ending, replay, explain, material } from '../src/chess.js'
import { bank, start, attempt, record, position } from '../src/training.js'
import { fresh, load, save, restore } from '../src/store.js'

test('rok, geçerken alma ve terfi', () => {
  assert.equal(replay(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'O-O']).get('f1').type, 'r')
  assert.equal(replay(['e4', 'a5', 'e5', 'd5', 'exd6']).get('d5'), undefined)
  for (const t of 'qrbn')
    assert.equal(replay(['a7a8' + t], '7k/P7/8/8/8/8/8/3K4 w - - 0 1').get('a8').type, t)
})
test('oyun sonları', () => {
  assert.equal(
    ending(replay(['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8'])).reason,
    'Üç tekrar',
  )
  assert.equal(ending(replay(['f3', 'e5', 'g4', 'Qh4'])).winner, 'b')
  assert.equal(ending(replay([], 'k7/8/1QK5/8/8/8/8/8 b - - 0 1')).reason, 'Pat')
  assert.equal(ending(replay([], 'k7/8/8/3K4/8/8/8/8 b - - 0 1')).reason, 'Yetersiz materyal')
  assert.equal(ending(replay(['Ra2'], '7k/8/8/8/8/8/8/R3K3 w - - 99 54')).reason, '50 hamle kuralı')
})
test('motifler', () => {
  for (const [fen, m, word] of [
    ['r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', 'b5c7', 'Çatal'],
    ['4k3/4r3/8/8/8/8/8/R6K w - - 0 1', 'a1e1', 'Açmaz'],
    ['4r3/4k3/8/8/8/8/8/R6K w - - 0 1', 'a1e1', 'Şiş'],
    ['7k/r7/8/8/8/8/8/1N5K w - - 0 1', 'b1a3', 'korumasız'],
  ])
    assert.match(explain(fen, m).join(' '), new RegExp(word))
  assert.equal(material('7k/r7/8/8/8/8/8/1N5K w - - 0 1', ['b1a3', 'a7a3']), -3)
})
test('3.600 özgün kimlik ve tam çözüm', () => {
  assert.equal(bank.size, 3600)
  for (const p of bank.values()) {
    assert.equal(p.moves.length % 2, 0)
    const b = position(p, p.moves.length)
    if (p.themes.includes('mate')) assert(b.isCheckmate(), p.id)
  }
})
test('çok adımlı çözüm ve kayıt', async () => {
  const p = bank.get('00nl3')
  let r = attempt(start(p), 'g8g7')
  assert.equal(r.errors, 1)
  for (let i = 1; i < p.moves.length; i += 2) r = attempt(r, p.moves[i])
  assert.equal(r.last, p.moves.at(-1))
  const data = record(fresh(), r, 'practice')
  assert(data.reviews[p.id])
  await save(data)
  assert.deepEqual(restore(JSON.stringify(await load())), data)
  assert.throws(() => restore('{}'))
})

test('kişiselleştirme ve aralıklı tekrar günleri', async () => {
  const { guide } = await import('../src/course.js')
  const r = start(bank.get('00nl3'))
  let now = Date.now() - 86400001
  let p = record(fresh(), { ...r, help: true }, 'lesson', 'skewer', now)
  assert.equal(guide(p).lesson.id, 'skewer')
  assert.deepEqual(guide(p).due, [r.id])
  for (const days of [1, 3, 7, 14]) {
    now += days * 86400000
    assert.equal(p.reviews[r.id].due, now)
    p = record(p, r, 'review', '', now)
  }
  assert(!p.reviews[r.id])
  assert.equal(guide({ ...p, minutes: 30 }).goal, 8)
  assert.equal(guide({ ...p, focus: 'pin' }).topic, 'pin')
  assert.equal(
    guide({ ...p, games: [{ game: { at: Date.now(), moves: [] }, focus: 'fork' }] }).topic,
    'fork',
  )
})

test('uzun maç geçmişini kuralları koruyarak yedekle', () => {
  const b = replay()
  for (let i = 0; i < 120 && !ending(b); i++) {
    const list = b.moves()
    b.move(list[(i * 179 + 31) % list.length])
  }
  const moves = b.history({ verbose: true }).map((m) => m.lan)
  assert(moves.length >= 80)
  const p = { ...fresh(), active: { moves, side: 'b', at: Date.now(), level: 0 } }
  assert.equal(replay(restore(JSON.stringify(p)).active.moves).fen(), b.fen())
})
