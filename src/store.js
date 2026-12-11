import { get, set } from 'idb-keyval'
import { z } from 'zod'
import { bank, topics } from './training.js'
import { replay } from './chess.js'

const num = z.number().int().nonnegative()
const id = z.string().refine((x) => bank.has(x))
const move = z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/)
const player = z.enum(['b', 'w'])
const run = z
  .object({ id, step: num.min(1), errors: num, help: z.boolean(), last: move.optional() })
  .refine((r) => r.step <= bank.get(r.id)?.moves.length && (r.last ? validFinish(r) : r.step % 2 === 1))
function validFinish(r) {
  const p = bank.get(r.id)
  if (r.step % 2 !== 0) return false
  if (r.step === p.moves.length && r.last === p.moves.at(-1)) return true
  try {
    return replay([...p.moves.slice(0, r.step - 1), r.last], p.fen).isCheckmate()
  } catch {
    return false
  }
}
const game = z
  .object({ moves: z.array(move).max(2000), side: player, level: num.max(4), at: num })
  .refine((g) => {
    try {
      replay(g.moves)
      return true
    } catch {
      return false
    }
  })
const topic = z.enum(Object.keys(topics))
const ev = z.object({
  id,
  kind: z.enum(['test', 'lesson', 'daily', 'practice', 'review']),
  topic,
  ok: z.boolean(),
  at: num,
  rating: num.max(2900),
})
const schema = z.object({
  version: z.literal(1),
  rating: num.min(400).max(2900),
  minutes: z.union([z.literal(15), z.literal(20), z.literal(30)]),
  focus: topic.or(z.literal('')),
  events: z.array(ev),
  reviews: z.record(id, z.object({ due: num, n: num.max(3), topic: topic.optional() })),
  games: z.array(
    z.object({ game, focus: topic.nullish(), winner: z.enum(['w', 'b', 'd']), reason: z.string() }),
  ),
  active: game.nullable(),
  runs: z.record(z.string(), run),
  completed: z.record(z.string(), num),
  test: z.array(ev).max(5),
  day: z.string(),
  sound: z.boolean(),
})
export function fresh() {
  return {
    version: 1,
    minutes: 20,
    rating: 950,
    events: [],
    games: [],
    reviews: {},
    active: null,
    runs: {},
    completed: {},
    test: [],
    day: '',
    focus: '',
    sound: true,
  }
}
export function restore(raw) {
  return schema.parse(JSON.parse(raw))
}
export async function load() {
  return (await get('gambit:v1')) ?? fresh()
}
export function save(p) {
  return set('gambit:v1', p)
}
