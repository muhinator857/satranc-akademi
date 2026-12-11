import { Chess } from 'chess.js'

export const names = { p: 'piyon', b: 'fil', n: 'at', r: 'kale', q: 'vezir', k: 'şah' }
export const color = (c) => (c === 'w' ? 'Beyaz' : 'Siyah')
export const other = (c) => (c === 'w' ? 'b' : 'w')
export const tr = (s) => s.replace(/[KQRBN]/g, (x) => ({ K: 'Ş', Q: 'V', R: 'K', B: 'F', N: 'A' })[x])
export function replay(moves = [], fen) {
  const b = new Chess(fen)
  for (const move of moves) b.move(move)
  return b
}
export function ending(b) {
  if (b.isCheckmate()) return { winner: other(b.turn()), reason: 'Şah mat' }
  const reason = b.isStalemate()
    ? 'Pat'
    : b.isThreefoldRepetition()
      ? 'Üç tekrar'
      : b.isDrawByFiftyMoves()
        ? '50 hamle kuralı'
        : b.isInsufficientMaterial()
          ? 'Yetersiz materyal'
          : null
  return reason ? { winner: 'd', reason } : null
}
export function line(fen, moves) {
  const b = new Chess(fen)
  return moves.map((m) => tr(b.move(m).san)).join(' ')
}
const value = { k: 100, q: 9, r: 5, b: 3, n: 3, p: 1 }
const pieces = (b) => b.board().flat().filter(Boolean)
function balance(b, c) {
  return pieces(b).reduce((s, p) => s + (p.color === c ? 1 : -1) * value[p.type], 0)
}
export function material(fen, moves) {
  const b = new Chess(fen),
    c = b.turn(),
    start = balance(b, c)
  for (const m of moves) b.move(m)
  return balance(b, c) - start
}
const coords = (s) => [s.charCodeAt(0) - 97, +s[1]]
const square = (x, y) => (x >= 0 && x < 8 && y > 0 && y <= 8 ? 'abcdefgh'[x] + y : null)
function aligned(b, m) {
  const reasons = []
  if (!'brq'.includes(m.promotion || m.piece)) return reasons
  for (const target of pieces(b)) {
    if (target.color === m.color || !b.attackers(target.square, m.color).includes(m.to)) continue
    const [a, d] = coords(m.to)
    let [x, y] = coords(target.square)
    const dx = Math.sign(x - a),
      dy = Math.sign(y - d)
    for (let s; (s = square((x += dx), (y += dy)));) {
      const behind = b.get(s)
      if (!behind) continue
      if (behind.color !== m.color && value[target.type] !== value[behind.type]) {
        const pin = value[target.type] < value[behind.type]
        reasons.push(
          pin
            ? (behind.type === 'k' ? 'Açmaz' : 'Göreli açmaz') +
                ': ' +
                target.square +
                ' karesindeki ' +
                names[target.type] +
                ' hattan ayrılırsa ' +
                s +
                ' karesindeki ' +
                names[behind.type] +
                ' saldırı altında kalır.'
            : 'Şiş: ' +
                target.square +
                ' karesindeki ' +
                names[target.type] +
                ' hattan çekilirse arkadaki ' +
                names[behind.type] +
                ' (' +
                s +
                ') hedef olur.',
        )
      }
      break
    }
  }
  return reasons
}
function hanging(b, c) {
  return pieces(b).filter(
    (p) =>
      p.color === c && p.type !== 'k' && b.isAttacked(p.square, other(c)) && !b.isAttacked(p.square, c),
  )
}
export function explain(fen, uci) {
  const b = new Chess(fen),
    pre = hanging(b, b.turn()),
    enemy = hanging(b, other(b.turn()))
  const m = b.move(uci),
    why = []
  const t = names[m.promotion || m.piece]
  if (b.isCheckmate())
    return ['Şah mat! Rakip şah tehdit altında ve şahı kurtaran hiçbir yasal hamle yok.']
  if (b.isStalemate())
    return ['Pat. Rakip şah tehdit altında değil ancak yasal hamlesi kalmadı. Oyun berabere.']
  if (m.isKingsideCastle() || m.isQueensideCastle())
    why.push('Rokla şahı merkezden uzaklaştırıp kaleyi oyuna soktun.')
  if (m.promotion) why.push('Piyon ' + names[m.promotion] + ' oldu.')
  const targets = pieces(b).filter(
    (p) => p.color !== m.color && p.type !== 'p' && b.attackers(p.square, m.color).includes(m.to),
  )
  if (targets.length > 1)
    why.push(
      'Çatal: ' +
        m.to +
        ' karesindeki ' +
        t +
        ' aynı anda ' +
        targets.map((p) => p.square + ' (' + names[p.type] + ')').join(' ve ') +
        ' taşlarına saldırıyor.',
    )
  why.push(...aligned(b, m))
  if (m.captured)
    why.push(
      (enemy.some((p) => p.square === m.to) ? 'Korumasız ' : '') +
        names[m.captured] +
        ' alındı (' +
        value[m.captured] +
        ' puan).',
    )
  if (b.isCheck()) why.push('Şah çekildi. Rakip önce bu tehdidi gidermek zorunda.')
  for (const p of hanging(b, m.color)) {
    if (!pre.some((q) => q.square === p.square))
      why.push(
        'Dikkat! ' + p.square + ' karesindeki ' + names[p.type] + ' saldırı altında ve korumasız.',
      )
  }
  for (const p of hanging(b, b.turn())) {
    if (!enemy.some((q) => q.square === p.square))
      why.push(p.square + ' karesindeki rakip ' + names[p.type] + ' artık saldırı altında ve korumasız.')
  }
  for (const target of pre) {
    if (
      target.square === m.from &&
      !hanging(b, m.color).some((p) => p.square === m.to) &&
      !b.isAttacked(m.to, b.turn())
    )
      why.push('Tehdit altındaki ' + names[target.type] + ' saldırıdan çıkıyor.')
    else if (target.square !== m.from && b.attackers(target.square, m.color).includes(m.to))
      why.push(m.to + ' karesinden ' + target.square + ' karesindeki korumasız taşı savunuyor.')
  }
  if (targets.length === 1 && targets[0].type !== 'k') {
    const q = targets[0]
    if (value[q.type] > value[m.promotion || m.piece])
      why.push(t + ' daha değerli bir taşa saldırıyor: ' + q.square + ' (' + names[q.type] + ').')
  }
  if (
    m.piece === 'k' &&
    !m.isKingsideCastle() &&
    !m.isQueensideCastle() &&
    'de'.includes(m.to[0]) &&
    pieces(b).some((p) => p.type === 'q' && p.color !== m.color)
  )
    why.push('Rakibin veziri hâlâ tahtada. Şahın merkez hattında, açık hatları kontrol et.')
  if ('bn'.includes(m.piece) && m.from[1] === (m.color === 'w' ? '1' : '8') && m.to[1] !== m.from[1])
    why.push('Hafif taş arka sıradan çıkarak oyuna katılıyor.')
  const center = ['d4', 'e4', 'd5', 'e5'].filter((s) => b.attackers(s, m.color).includes(m.to))
  if (center.length && b.moveNumber() < 15)
    why.push(m.to + ' üzerinden merkezde ' + center.join(' ve ') + ' kontrol ediliyor.')
  if (['d4', 'e4', 'd5', 'e5'].includes(m.to)) why.push('Taş dört merkez karesinden birine yerleşiyor.')
  return why.map((s) => s[0].toLocaleUpperCase('tr') + s.slice(1))
}
