import React, { useState, useEffect } from 'react'
import {
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  FlipVertical2,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  Puzzle as PuzzleIcon,
} from 'lucide-react'
import { Board } from './Board'
import { bank, position, attempt, start } from './training'
import { color, other, line, explain, names, replay } from './chess'
import { Engine, compare } from './engine'
import { Details } from './Game'

export function Puzzle({ run, change, title, home = false, test = false, next, sound, children }) {
  const [hint, setHint] = useState(''),
    [flip, setFlip] = useState(false),
    [note, tell] = useState(''),
    [analysis, inspect] = useState(null)
  const [wrong, review] = useState(null),
    [frame, seek] = useState(null)
  const p = bank.get(run.id),
    done = !!run.last
  const initial = position(p, 1)
  const moves = p.moves.slice(0, run.step)
  if (done) moves[moves.length - 1] = run.last
  const ply = done ? (frame ?? moves.length) : run.step
  const b = replay(moves.slice(0, ply), p.fen)
  const expected = p.moves[run.step]
  useEffect(() => {
    if (!wrong || done) return
    let live = true
    const engine = new Engine()
    compare(engine, replay([], wrong.fen), wrong.uci)
      .then((r) => {
        if (live) inspect(r)
      })
      .catch(() => {
        if (live) inspect('Motor değerlendirmesi alınamadı.')
      })
      .finally(() => engine.fail())
    return () => {
      live = false
      engine.fail()
    }
  }, [wrong, done])
  function play(uci) {
    const newRun = attempt(run, uci)
    sound()
    setHint('')
    inspect(null)
    if (newRun.errors > run.errors) {
      tell('Bu hamle Lichess çözüm dizisinde yok. Tekrar dene.')
      review({ fen: b.fen(), uci })
    } else {
      review(null)
      const reason = explain(b.fen(), uci).join(' ')
      tell(
        reason +
          (newRun.last
            ? ''
            : ' Rakip ' +
              line(b.fen(), [uci, p.moves[run.step + 1]]).split(' ')[1] +
              ' oynadı. Devamını bul.'),
      )
    }
    change(newRun)
  }
  function help() {
    const s = expected.slice(0, 2)
    setHint(s)
    tell(
      hint
        ? 'Çözümdeki hamle: ' + line(b.fen(), [expected])
        : s + ' karesindeki ' + names[b.get(s).type] + ' ile neler yapabilirsin?',
    )
    change({ ...run, help: true })
  }
  const board = (
    <Board
      key={run.step}
      board={b}
      side={flip ? other(initial.turn()) : initial.turn()}
      onMove={play}
      hint={hint}
      locked={done}
      last={ply > 1 ? moves[ply - 1] : undefined}
      onIllegal={() =>
        tell(
          b.inCheck()
            ? 'Şahın tehdit altında. Şah çekişini engelle.'
            : 'Bu hamle yasal değil. Taşını seçince gösterilen kareleri incele.',
        )
      }
    />
  )
  const header = (
    <div className="row puzzleTitle">
      <h2>
        {home && <PuzzleIcon />}
        {title}
      </h2>
      <span className="turn">
        <i className={initial.turn()} />
        {done ? 'Çözüm' : color(initial.turn()) + ' oynar'}
      </span>
    </div>
  )
  const tools = (
    <div className="row tools">
      {!done && !test && (
        <button onClick={help}>
          <Lightbulb />
          {hint ? 'Hamleyi göster' : 'İpucu'}
        </button>
      )}
      <button
        className="icon"
        title="Tahtayı çevir"
        aria-label="Tahtayı çevir"
        onClick={() => setFlip(!flip)}
      >
        <FlipVertical2 />
      </button>
      {!done && (
        <button
          className="icon"
          title="Başa dön"
          aria-label="Başa dön"
          onClick={() => {
            change({ ...start(p), errors: run.errors, help: run.help })
            review(null)
            inspect(null)
            tell('Başlangıç konumuna döndün.')
            setHint('')
          }}
        >
          <RotateCcw />
        </button>
      )}
      {done ? (
        <button className="primary" onClick={next}>
          <ArrowRight />
          {home ? 'Bulmacalar' : 'Devam et'}
        </button>
      ) : (
        !test && (
          <button
            className="solve"
            onClick={() => {
              change({ ...run, help: true, last: p.moves.at(-1), step: p.moves.length })
              review(null)
              inspect(null)
              tell(explain(position(p, p.moves.length - 1).fen(), p.moves.at(-1)).join(' '))
            }}
          >
            Çözümü gör
          </button>
        )
      )}
    </div>
  )
  const result = (
    <>
      {done && (
        <div className="success">
          <CheckCircle2 />
          {run.help ? 'Çözümü inceledin' : run.errors ? 'Pratiği tamamladın' : 'Doğru çözüm!'} ·{' '}
          {line(initial.fen(), moves.slice(1))}
        </div>
      )}
      {done && (
        <>
          <div className="row playback">
            <button
              className="icon"
              aria-label="Önceki hamle"
              disabled={ply === 1}
              onClick={() => seek(ply - 1)}
            >
              <ChevronLeft />
            </button>
            {ply === 1
              ? 'Başlangıç'
              : color(other(b.turn())) + ' · ' + line(position(p, ply - 1).fen(), [moves[ply - 1]])}{' '}
            ({ply - 1}/{moves.length - 1})
            <button
              className="icon"
              aria-label="Sonraki hamle"
              disabled={ply === moves.length}
              onClick={() => seek(ply + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          {ply > 1 && <p>{explain(position(p, ply - 1).fen(), moves[ply - 1]).join(' ')}</p>}
        </>
      )}
      {note && !done && <p aria-live="polite">{note}</p>}
      {wrong &&
        !done &&
        (analysis ? (
          typeof analysis === 'string' ? (
            <p>{analysis}</p>
          ) : (
            <Details item={analysis} />
          )
        ) : (
          <p>Stockfish inceliyor…</p>
        ))}
    </>
  )
  if (home)
    return (
      <section className="panel daily">
        {header}
        {board}
        {tools}
        {result}
      </section>
    )
  return (
    <div className="split">
      {board}
      <section className="panel stack">
        {header}
        {children}
        {!test && (
          <p>
            Lichess #{p.id} · {p.rating} puan
          </p>
        )}
        {tools}
        {result}
        {test && !done && (
          <button
            className="secondary"
            onClick={() => {
              change({ ...run, help: true, last: p.moves.at(-1), step: p.moves.length })
              review(null)
              inspect(null)
            }}
          >
            Bilmiyorum
          </button>
        )}
      </section>
    </div>
  )
}
