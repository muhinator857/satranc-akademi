import React, { useState, useRef } from 'react'
import { color, names } from './chess'

const squares = Array.from({ length: 64 }, (_, i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)))
export const pieceUrl = (p) => './pieces/' + p.color + p.type.toUpperCase() + '.svg'
export function Board({ board, side = 'w', onMove, hint, last, locked = false, onIllegal }) {
  const [selected, select] = useState(null),
    [promotion, promote] = useState(null)
  const [drag, setDrag] = useState(null)
  const pointer = useRef(null)
  const choices = selected ? board.moves({ square: selected, verbose: true }) : []
  function choose(s) {
    if (locked) return
    const m = choices.find((m) => m.to === s)
    if (m) {
      select(null)
      if (m.promotion) promote(m.from + s)
      else onMove(m.lan)
    } else if (board.get(s)?.color === board.turn()) select(s === selected ? null : s)
    else {
      if (selected) onIllegal?.(selected, s)
      select(null)
    }
  }
  function down(e, s) {
    if (locked || e.button !== 0 || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const can = board.get(s)?.color === board.turn()
    pointer.current = { s, x: e.clientX, y: e.clientY, can, old: selected }
    if (can) select(s)
  }
  function move(e) {
    const p = pointer.current
    if (!p?.can || Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6) return
    const rect = e.currentTarget.getBoundingClientRect()
    setDrag({
      s: p.s,
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2,
    })
  }
  function up(e) {
    const p = pointer.current
    if (!p) return
    pointer.current = null
    setDrag(null)
    const to = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-sq]')?.dataset.sq
    if (p.can && to === p.s) {
      select(p.old === to ? null : to)
      return
    }
    if (to) choose(to)
  }
  return (
    <div className="board" role="group" aria-label="Satranç tahtası">
      {(side === 'w' ? squares : [...squares].reverse()).map((s, i) => {
        const p = board.get(s),
          selectedHere = s === selected
        const dest = choices.some((m) => m.to === s)
        const check = p?.type === 'k' && p.color === board.turn() && board.inCheck()
        return (
          <button
            key={s}
            data-sq={s}
            aria-label={s + (p ? ' ' + color(p.color) + ' ' + names[p.type] : '')}
            className={[
              'sq',
              (i + Math.floor(i / 8)) % 2 ? 'dark' : 'light',
              last?.includes(s) ? 'last' : '',
              selectedHere ? 'selected' : '',
              dest ? 'target' : '',
              hint === s ? 'hint' : '',
              check ? 'check' : '',
            ].join(' ')}
            onPointerDown={(e) => down(e, s)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => {
              setDrag(null)
              pointer.current = null
            }}
            onClick={(e) => {
              if (e.detail === 0) choose(s)
            }}
          >
            {i % 8 === 0 && <small>{s[1]}</small>}
            {i > 55 && <small className="file">{s[0]}</small>}
            {p && (
              <img
                draggable="false"
                alt=""
                src={pieceUrl(p)}
                style={
                  drag?.s === s
                    ? { transform: 'translate(' + drag.x + 'px,' + drag.y + 'px)', zIndex: 5 }
                    : undefined
                }
              />
            )}
          </button>
        )
      })}
      {promotion && (
        <div className="promotion">
          <div className="panel">
            <h3>Terfi taşını seç</h3>
            {['q', 'r', 'b', 'n'].map((type) => (
              <button
                key={type}
                onClick={() => {
                  onMove(promotion + type)
                  promote(null)
                }}
              >
                <img src={pieceUrl({ type, color: board.turn() })} alt={names[type]} />
              </button>
            ))}
            <button onClick={() => promote(null)}>Vazgeç</button>
          </div>
        </div>
      )}
    </div>
  )
}
