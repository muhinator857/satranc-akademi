import React, { useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { replay, line, explain } from './chess'
import { Board } from './Board'

// İtalyan Açılışı, Giuoco Piano. Yönlendirmeli bir ders, motor sıralaması değil.
const demonstration = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1']
const steps = [
  [
    'Merkezi tut',
    'Şahın önündeki piyonu iki kare sür. Böylece d5 karesini denetler, vezirin ve filin için iki çapraz açarsın.',
    'e4 piyonu d5’i kontrol ediyor. Siyah da e5 ile merkezde yer aldı.',
  ],
  [
    'Tehditle geliş',
    'Şah kanadındaki atı geliştirirken e5 piyonuna saldır. Siyahın bu piyonu nasıl koruyabileceğini düşün.',
    'Af3 ile e5 hedefti. Siyah Ac6 oynayarak hem piyonunu savundu hem de taş geliştirdi.',
  ],
  [
    'En zayıf noktayı bul',
    'Siyahın f7 piyonunu şu an yalnızca şahı koruyor. Açık renkli filini geliştirip bu piyonu hedef al.',
    'Fc4 f7’ye baskı kurdu. Siyah da Fc5 ile f2 piyonunu hedef aldı.',
  ],
  [
    'Şahını güvene al',
    'Şah ile h1 kalesinin arasındaki kareler artık boş. Kısa rok için şahı iki kare sağa götür.',
    'Şah g1’de, kale f1’de. Şimdi diğer kanattaki taşlarını nasıl geliştirebileceğini düşün.',
  ],
]
export function Opening({ practice }) {
  const [index, set] = useState(0),
    [note, tell] = useState('')
  const b = replay(demonstration.slice(0, index * 2))
  const done = index === steps.length
  function play(m) {
    if (m !== demonstration[index * 2]) {
      const facts = explain(b.fen(), m).join(' ')
      tell(
        line(b.fen(), [m]) + ' yasal bir seçenek. ' + facts + ' Bu alıştırmada belirtilen hedefi izle.',
      )
      return
    }
    tell('')
    set(index + 1)
  }
  return (
    <div className="split">
      <Board
        board={b}
        key={index}
        locked={done}
        last={b.history({ verbose: true }).at(-1)?.lan}
        onMove={play}
        onIllegal={() => tell('Taşı seçip işaretlenen yasal karelere bak.')}
      />
      <section className="panel stack">
        <small>İTALYAN AÇILIŞI · {Math.min(index + 1, 4)}/4</small>
        {index > 0 && <p className="green">{steps[index - 1][2]}</p>}
        <h2>{done ? 'Açılış hedefleri tamam' : 'Beyaz · ' + steps[index][0]}</h2>
        {!done && <p>{steps[index][1]}</p>}
        {note && <p className="gold">{note}</p>}
        {index > 0 && (
          <button
            className="secondary"
            onClick={() => {
              set(0)
              tell('')
            }}
          >
            <RotateCcw />
            Baştan oyna
          </button>
        )}
        <button className="primary" onClick={practice}>
          {done ? 'Şimdi kendin dene' : 'Bulmacaya geç'}
          <ArrowRight />
        </button>
      </section>
    </div>
  )
}
