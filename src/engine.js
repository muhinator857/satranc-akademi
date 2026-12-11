import { ending, material, line, explain } from './chess.js'
export const levels = ['Yeni başlayan', 'Kolay', 'Orta', 'Zor', 'Uzman']
const strength = [
  [0, 2],
  [3, 4],
  [7, 7],
  [13, 10],
  [20, 14],
]
export class Engine {
  constructor() {
    this.worker = new Worker('./vendor/stockfish-18-lite-single.js')
    this.worker.onerror = () => this.fail()
    this.pending = this.ask('uci', 'uciok')
  }
  fail() {
    clearTimeout(this.timer)
    this.reject?.(new Error('Stockfish başlatılamadı veya yanıt vermedi.'))
    this.worker.terminate()
  }
  ask(cmd, end) {
    return new Promise((resolve, reject) => {
      this.reject = reject
      this.timer = setTimeout(() => this.fail(), 30000)
      let evaluation
      this.worker.onmessage = ({ data }) => {
        const match = data.match(/^info depth (\d+) .*score (cp|mate) (-?\d+) .* pv (.+)/)
        if (match && !/upperbound|lowerbound/.test(data)) {
          evaluation = {
            depth: +match[1],
            type: match[2],
            score: +match[3],
            pv: match[4].trim().split(' ').slice(0, 6),
          }
        }
        if (data.startsWith(end)) {
          clearTimeout(this.timer)
          resolve({ best: data.split(' ')[1], ...evaluation })
        }
      }
      this.worker.postMessage(cmd)
    })
  }
  async search(position, level = null) {
    await this.pending
    const [skill, depth] = level == null ? [20, 11] : strength[level]
    const send = (s) => this.worker.postMessage(s)
    send('setoption name Skill Level value ' + skill)
    send('position ' + position)
    const result = await this.ask('go depth ' + depth, 'bestmove')
    if (level == null && !result.pv) throw new Error('Motor puan döndürmedi.')
    return result
  }
}
export function showScore(e, sign = 1) {
  const n = sign * e.score
  if (e.type === 'draw') return '0,00'
  if (e.type === 'mate') return (n < 0 ? '−' : '') + 'M' + Math.abs(n)
  return (n > 0 ? '+' : '') + (n / 100).toFixed(2).replace('.', ',')
}
const numeric = (e) =>
  e.type === 'mate' ? Math.sign(e.score || -1) * (100000 - Math.abs(e.score)) : e.score
export async function compare(engine, b, uci) {
  const history = b.history({ verbose: true }).map((m) => m.lan)
  const fen = b.fen()
  const pos = history.length ? 'startpos moves ' + history.join(' ') : 'fen ' + fen
  const best = await engine.search(pos)
  const m = b.move(uci)
  let after, delta
  try {
    const end = ending(b)
    after = end
      ? { score: 0, type: end.winner === 'd' ? 'draw' : 'mate', pv: [], depth: 0 }
      : await engine.search(history.length ? pos + ' ' + uci : 'fen ' + b.fen())
    delta = best.best === uci ? 0 : Math.max(0, numeric(best) + numeric(after))
  } finally {
    b.undo()
  }
  const actual = [uci, ...after.pv].slice(0, 6)
  const gain = material(fen, actual)
  const idea = explain(fen, best.best)
  const reason = explain(fen, uci)
  if (after.pv.length && delta >= 35) {
    const reply = explain(m.after, after.pv[0]).filter((s) =>
      /Çatal|Açmaz|Şiş|alındı|Şah çekildi|Şah mat/.test(s),
    )
    if (reply.length)
      reason.push('Rakibin ' + line(m.after, [after.pv[0]]) + ' cevabı: ' + reply.join(' '))
  }
  if (best.type === 'mate' && best.score > 0)
    idea.push('Bu yolda ' + best.score + ' hamlede zorunlu mat var.')
  if (gain < 0) reason.push('Gösterilen devamın sonunda net materyal kaybın ' + -gain + ' puan.')
  const alt = material(fen, best.pv)
  if (alt > 0) idea.push('Bu devamın sonunda net ' + alt + ' puan materyal kazanıyorsun.')
  if (best.type === 'mate' && best.score > 0 && after.type !== 'mate' && delta > 0)
    reason.push('Motorun bulduğu zorunlu mat yolu kaçıyor.')
  if (after.type === 'mate' && after.score > 0)
    reason.push('Rakip ' + after.score + ' hamlede mat edebilir.')
  const motif = idea.join(' ')
  const focus =
    delta < 80
      ? null
      : best.type === 'mate' && best.score === 1
        ? 'mateIn1'
        : best.type === 'mate' && best.score === 2
          ? 'mateIn2'
          : after.type === 'mate' && after.score > 0
            ? 'defensiveMove'
            : motif.includes('Çatal')
              ? 'fork'
              : motif.includes('açmaz') || motif.includes('Açmaz')
                ? 'pin'
                : motif.includes('Şiş')
                  ? 'skewer'
                  : reason.some((s) => s.includes('korumasız'))
                    ? 'hangingPiece'
                    : null
  return {
    focus,
    fen,
    uci,
    san: trMove(m),
    delta,
    reason,
    idea,
    best,
    after,
    played: line(fen, actual),
    alternative: line(fen, best.pv),
  }
}
function trMove(m) {
  return line(m.before, [m.lan])
}
