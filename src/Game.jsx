import React, { useEffect, useState, useRef } from 'react'
import { Flag, FlipVertical2, ChartNoAxesCombined, Play, ChevronRight, ChevronLeft } from 'lucide-react'
import { topics } from './training'
import { Board } from './Board'
import { Engine, compare, showScore, levels } from './engine'
import { replay, ending, other, tr, color } from './chess'

export const outcome = (g) =>
  g.winner === 'd' ? 'Berabere' : g.winner === g.game.side ? 'Galibiyet' : 'Yenilgi'
export const automatic = (p) =>
  Math.max(
    0,
    Math.min(
      4,
      Math.floor((p.rating - 650) / 300) +
        p.games
          .slice(-3)
          .reduce((a, g) => a + (g.winner === 'd' ? 0 : g.winner === g.game.side ? 1 : -1), 0),
    ),
  )

export function Game({ profile: p, update, review, sound }) {
  const g = p.active
  const latest = useRef(p)
  latest.current = p
  const [side, setSide] = useState('w'),
    [level, setLevel] = useState('auto'),
    [flip, setFlip] = useState(false)
  const [error, setError] = useState(''),
    [retry, restart] = useState(0),
    [notice, tell] = useState('')
  const [finished, finish] = useState(null)
  const b = replay(g?.moves || finished?.game.moves)
  const thinking = g && g.side !== b.turn()
  function end(game, result) {
    const entry = { game: { ...game, at: Date.now() }, ...result }
    update({ ...latest.current, active: null, games: [...latest.current.games, entry] })
    finish(entry)
  }
  function play(uci) {
    b.move(uci)
    sound()
    tell('')
    const game = { ...g, moves: [...g.moves, uci] }
    const result = ending(b)
    if (result) end(game, result)
    else update({ ...latest.current, active: game })
  }
  const engineRef = useRef(null)
  useEffect(() => {
    if (!g) return
    engineRef.current = new Engine()
    engineRef.current.pending.catch(() => setError('Motor yanıt vermedi.'))
    return () => engineRef.current.fail()
  }, [!!g, retry])
  useEffect(() => {
    if (!thinking) return
    let live = true
    const engine = engineRef.current
    engine
      .search('startpos' + (g.moves.length ? ' moves ' + g.moves.join(' ') : ''), g.level)
      .then((r) => {
        if (live) play(r.best)
      })
      .catch(() => {
        if (live) setError('Motor yanıt vermedi.')
      })
    return () => {
      live = false
    }
  }, [g, retry, thinking])
  const current = g || finished?.game
  return (
    <div className="split">
      <Board
        key={current?.moves.length}
        board={b}
        side={flip ? other(current?.side || side) : current?.side || side}
        last={current?.moves.at(-1)}
        locked={!g || thinking}
        onMove={play}
        onIllegal={() =>
          tell(
            b.inCheck()
              ? 'Önce şah tehdidini gidermelisin.'
              : 'Bu hamle yasal değil. İşaretli karelerden birini seç.',
          )
        }
      />
      <section className="panel stack">
        <div className="row">
          <h2>{finished ? outcome(finished) : g ? 'Stockfish 18' : 'Yeni maç'}</h2>
          <button className="icon" onClick={() => setFlip(!flip)} aria-label="Tahtayı çevir">
            <FlipVertical2 />
          </button>
        </div>
        {!current ? (
          <>
            <label>Taş rengin</label>
            <div className="seg">
              {['w', 'b'].map((s) => (
                <button key={s} className={s === side ? 'chosen' : ''} onClick={() => setSide(s)}>
                  {color(s)}
                </button>
              ))}
            </div>
            <label>
              Rakibin gücü
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="auto">Otomatik · {levels[automatic(p)]}</option>
                {levels.map((l, i) => (
                  <option value={i} key={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <p>Otomatik seçim, bulmaca puanına ve son üç maçının sonucuna göre ayarlanır.</p>
            <button
              className="primary"
              onClick={() => {
                setFlip(false)
                setError('')
                update({
                  ...p,
                  active: {
                    side,
                    moves: [],
                    level: level === 'auto' ? automatic(p) : +level,
                    at: Date.now(),
                  },
                })
              }}
            >
              <Play />
              Maça başla
            </button>
          </>
        ) : (
          <>
            <p>
              {color(current.side)} oynuyorsun · {levels[current.level]}
            </p>
            <h3>
              {finished
                ? finished.reason
                : thinking
                  ? 'Stockfish düşünüyor…'
                  : b.inCheck()
                    ? 'Şah! Sıra sende'
                    : 'Sıra sende'}
            </h3>
            {notice && <p>{notice}</p>}
            <div className="history">
              {b.history().map((s, i) => (
                <span key={i}>
                  {i % 2 === 0 ? i / 2 + 1 + '. ' : ''}
                  {tr(s)}
                </span>
              ))}
            </div>
            {error && g && (
              <button
                onClick={() => {
                  restart(retry + 1)
                  setError('')
                }}
              >
                {error} Tekrar dene
              </button>
            )}
            {finished ? (
              <>
                {current.moves.length > 0 && (
                  <button className="primary" onClick={() => review(finished)}>
                    <ChartNoAxesCombined />
                    Maçı analiz et
                  </button>
                )}
                <button
                  className="secondary"
                  onClick={() => {
                    finish(null)
                    setFlip(false)
                  }}
                >
                  Yeni maç
                </button>
              </>
            ) : (
              <button
                className="secondary"
                onClick={() => {
                  if (
                    !confirm(g.moves.length ? 'Maçı terk etmek istiyor musun?' : 'Maç iptal edilsin mi?')
                  )
                    return
                  if (!g.moves.length) update({ ...p, active: null })
                  else end(g, { winner: other(g.side), reason: 'Terk ettin' })
                }}
              >
                <Flag />
                {g.moves.length ? 'Terk et' : 'İptal et'}
              </button>
            )}
          </>
        )}
      </section>
    </div>
  )
}
export function Details({ item: a }) {
  const same = a.uci === a.best.best
  return (
    <div className="details stack">
      <div>
        <strong>
          {same
            ? 'Motorun ilk tercihi'
            : a.delta >= 200
              ? 'Kritik hata'
              : a.delta >= 80
                ? 'Hata'
                : a.delta >= 35
                  ? 'İsabetsiz hamle'
                  : 'Yakın değerlendirme'}
        </strong>
        <p>
          Senin açından {showScore(a.best)} → {showScore(a.after, -1)} · Derinlik {a.best.depth}
        </p>
      </div>
      <div>
        <b>Oynadığın yol · {a.played}</b>
        <p>{a.reason.join(' ')}</p>
      </div>
      {!same && (
        <div>
          <b className="gold">Motorun önerisi · {a.alternative}</b>
          <p>
            {a.idea.join(' ') ||
              'Bu hamlede belirgin bir taktik motif saptanmadı. İki devam yolunda rakibin ilk cevabını karşılaştır.'}
          </p>
        </div>
      )}
    </div>
  )
}
export function Review({ entry: { game }, back, storeFocus }) {
  const [rows, set] = useState([]),
    [index, select] = useState(0),
    [err, setErr] = useState(false),
    [retry, again] = useState(0)
  const [step, seek] = useState(0),
    [alt, mode] = useState(false)
  const total = Math.floor((game.moves.length + (game.side === 'w' ? 1 : 0)) / 2)
  useEffect(() => {
    if (!total) return
    let live = true
    const engine = new Engine()
    const b = replay()
    async function run() {
      for (const uci of game.moves) {
        if (!live) return
        if (b.turn() === game.side) {
          const item = await compare(engine, b, uci)
          if (!live) return
          set((old) => [...old, item])
        }
        b.move(uci)
      }
    }
    run()
      .catch(() => {
        if (live) setErr(true)
      })
      .finally(() => engine.fail())
    return () => {
      live = false
      engine.fail()
    }
  }, [game, retry])
  const worst = rows.reduce((top, r, i) => (r.delta > rows[top].delta ? i : top), 0)
  const focus = rows.filter((r) => r.focus).sort((a, b) => b.delta - a.delta)[0]?.focus
  useEffect(() => {
    if (total && rows.length === total && focus) storeFocus(focus)
  }, [focus, total, rows.length])
  const a = rows[index]
  const moves = a ? (alt ? a.best.pv : [a.uci, ...a.after.pv]).slice(0, 6) : []
  return (
    <div className="split">
      <div className="stack">
        <Board
          board={a ? replay(moves.slice(0, step), a.fen) : replay(game.moves)}
          locked
          side={game.side}
          last={moves[step - 1]}
        />
        {a && (
          <>
            <div className="seg">
              {['Senin hamlen', 'Motorun önerisi'].map((x, i) => (
                <button
                  key={x}
                  className={alt === !!i ? 'chosen' : ''}
                  onClick={() => {
                    mode(!!i)
                    seek(1)
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
            <div className="row">
              <button aria-label="Önceki konum" disabled={!step} onClick={() => seek(step - 1)}>
                <ChevronLeft />
              </button>
              {step} / {moves.length}
              <button
                aria-label="Sonraki konum"
                disabled={step === moves.length}
                onClick={() => seek(step + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </div>
      <section className="panel stack">
        <div className="row">
          <h2>Maç analizi</h2>
          <button onClick={back}>Kapat</button>
        </div>
        {!total ? (
          <p>Analiz için henüz hamlen yok.</p>
        ) : (
          <p>
            Stockfish 18 · {rows.length}/{total} hamle{' '}
            {rows.length === total ? 'incelendi' : 'inceleniyor…'}
          </p>
        )}
        {rows[worst]?.delta >= 80 && (
          <button
            className="secondary"
            onClick={() => {
              select(worst)
              seek(1)
              mode(false)
            }}
          >
            En büyük kaybı göster · {worst + 1}. {rows[worst].san}
          </button>
        )}
        {focus && rows.length === total && (
          <a href={'#ders/' + focus}>Önerilen ders · {topics[focus]}</a>
        )}
        {err && (
          <button
            onClick={() => {
              set([])
              select(0)
              seek(0)
              setErr(false)
              again(retry + 1)
            }}
          >
            Analiz durdu. Yeniden dene
          </button>
        )}
        <div className="history">
          {rows.map((r, i) => (
            <button
              key={i}
              className={(r.delta >= 80 ? 'bad ' : '') + (i === index ? 'chosen' : '')}
              onClick={() => {
                select(i)
                seek(0)
                mode(false)
              }}
            >
              {i + 1}. {r.san}
            </button>
          ))}
        </div>
        {a && (
          <>
            <Details item={a} />
            <p>
              Puanlar piyon cinsinden. M zorunlu matı, eksi işareti rakibin avantajını gösterir. Kırmızı
              hamleler en az 0,80 puan kaybettirdi.
            </p>
          </>
        )}
      </section>
    </div>
  )
}
