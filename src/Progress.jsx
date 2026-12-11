import React, { useRef, useState } from 'react'
import { Download, Upload, ChevronRight, X, Check, Volume2 } from 'lucide-react'
import { guide, band, streak, lessons } from './course'
import { topics } from './training'
import { restore } from './store'
import { outcome } from './Game'
import { levels } from './engine'

const percent = (n, d) => (d ? '%' + Math.round((n * 100) / d) : '—')
const when = (t) =>
  new Date(t).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
const kinds = {
  test: 'Seviye testi',
  lesson: 'Ders',
  daily: 'Günün bulmacası',
  review: 'Tekrar',
  practice: 'Bulmaca',
}
export function Progress({ p, go }) {
  const { scores, due } = guide(p)
  const [more, expand] = useState(10),
    [games, show] = useState(5)
  const n = p.events.length
  const list = [...p.events].reverse()
  const results = p.games.map(outcome)
  const rating = list
    .slice(0, 30)
    .reverse()
    .map((e) => e.rating)
  const lo = Math.min(...rating) - 30,
    hi = Math.max(...rating) + 30
  return (
    <div className="stack">
      <div className="stats">
        {[
          [n ? p.rating : '—', 'Beceri puanı'],
          [percent(p.events.filter((e) => e.ok).length, n), 'Yardımsız başarı'],
          [Object.keys(p.completed).length + '/' + lessons.length, 'Biten ders'],
          [streak(p) + ' gün', 'Seri'],
        ].map(([value, label]) => (
          <section className="panel" key={label}>
            <h2>{value}</h2>
            <p>{label}</p>
          </section>
        ))}
      </div>
      <div className="cols">
        <section className="panel stack">
          <h2>{n ? band(p.rating) + ' seviye' : 'Beceri puanın'}</h2>
          {rating.length > 1 && (
            <svg viewBox="0 0 300 80" role="img" aria-label="Son 30 alıştırmadaki puan değişimi">
              {[10, 40, 70].map((y) => (
                <path key={y} d={'M0 ' + y + 'h300'} stroke="#ffffff18" />
              ))}
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                points={rating
                  .map((r, i) =>
                    [2 + (i * 296) / (rating.length - 1), 78 - ((r - lo) / (hi - lo)) * 76].join(','),
                  )
                  .join(' ')}
              />
            </svg>
          )}
          <p>
            Bu tahmin, bulmacanın zorluğuna ve ilk denemede yardımsız çözümüne göre değişir. Resmî Elo
            puanı değildir.
          </p>
          {p.test.length < 5 && (
            <button className="secondary" onClick={() => go('test')}>
              Seviye testine git
            </button>
          )}
        </section>
        <section className="panel stack">
          <h2>Konu performansı</h2>
          {!scores.length ? (
            <p>Konulardaki güçlü ve zayıf yönlerini görmek için bir alıştırma tamamla.</p>
          ) : (
            <p>Her konunun son 12 denemesi. %70 altındaki konular tekrar için önceliklidir.</p>
          )}
          {scores.map((s) => (
            <div key={s.id} className="row">
              <span>
                {topics[s.id]} · {s.ok}/{s.n}
              </span>
              <b className={s.rate < 0.7 ? 'gold' : 'green'}>{percent(s.ok, s.n)}</b>
            </div>
          ))}
          {due.length > 0 && (
            <button className="primary" onClick={() => go('tekrar')}>
              Tekrara başla ({due.length})
            </button>
          )}
        </section>
      </div>
      <section className="panel stack">
        <h2>Maçların · {p.games.length}</h2>
        <p>
          {['Galibiyet', 'Berabere', 'Yenilgi']
            .map((x) => results.filter((y) => x === y).length + ' ' + x.toLocaleLowerCase('tr'))
            .join(' · ')}
        </p>
        {[...p.games]
          .reverse()
          .slice(0, games)
          .map((g, i) => (
            <button
              className="item row"
              key={i}
              onClick={() => go('analiz/' + (p.games.length - 1 - i))}
            >
              <div>
                {outcome(g)} · {g.reason}
                <p>
                  {when(g.game.at)} · {levels[g.game.level]}
                </p>
              </div>
              <span>
                Analiz <ChevronRight />
              </span>
            </button>
          ))}
        {games < p.games.length && <button onClick={() => show(games + 10)}>Daha fazla maç</button>}
      </section>
      <section className="panel stack">
        <h2>Öğrenme geçmişi</h2>
        {!n && <p>Tamamladığın ilk çalışma burada görünecek.</p>}
        {list.slice(0, more).map((e, i) => (
          <div className="row item" key={i}>
            <div>
              {topics[e.topic]}
              <p>
                {kinds[e.kind]} · {when(e.at)} · {e.rating} puan
              </p>
            </div>
            <span className={e.ok ? 'green' : 'gold'}>{e.ok ? 'Başarılı' : 'Tekrar'}</span>
          </div>
        ))}
        {more < n && <button onClick={() => expand(more + 20)}>Daha fazla göster</button>}
      </section>
    </div>
  )
}

export function Settings({ p, update, close, offline, install }) {
  const input = useRef()
  const [msg, notify] = useState('')
  async function upload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    try {
      const data = restore(await file.text())
      if (!confirm('Bu yedek mevcut ilerlemenin yerini alacak. Devam edilsin mi?')) return
      await update(data)
      close(true)
    } catch {
      notify('Yedek yüklenemedi. Dosya biçimini ve cihaz alanını kontrol et.')
    }
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' }))
    a.download = 'gambit-yedek-' + Date.now() + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  return (
    <div className="overlay" onClick={() => close()}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Ayarlar"
        className="panel stack"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row">
          <h2>Ayarlar</h2>
          <button className="icon" onClick={() => close()} aria-label="Kapat">
            <X />
          </button>
        </div>
        <label>Günlük hedef</label>
        <div className="seg">
          {[15, 20, 30].map((minutes) => (
            <button
              className={minutes === p.minutes ? 'chosen' : ''}
              key={minutes}
              onClick={() => update({ ...p, minutes })}
            >
              {minutes} dk
            </button>
          ))}
        </div>
        <label>
          Öncelikli konu
          <select value={p.focus} onChange={(e) => update({ ...p, focus: e.target.value })}>
            <option value="">Otomatik seçim</option>
            {Object.entries(topics).map(([id, t]) => (
              <option value={id} key={id}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <button className="row" onClick={() => update({ ...p, sound: !p.sound })}>
          <span>
            <Volume2 /> Hamle sesi
          </span>
          {p.sound ? 'Açık' : 'Kapalı'}
        </button>
        <h3>İlerleme yedeği</h3>
        <p>
          Verilerin yalnızca bu tarayıcıda saklanır. Cihaz değiştirmeden veya site verilerini silmeden
          önce yedek al.
        </p>
        <div className="seg">
          <button onClick={download}>
            <Download />
            Dışa aktar
          </button>
          <button onClick={() => input.current.click()}>
            <Upload />
            İçe aktar
          </button>
        </div>
        <input hidden type="file" ref={input} accept=".json,application/json" onChange={upload} />
        {msg && <p>{msg}</p>}
        <h3>Uygulamayı kur</h3>
        <p>
          {offline ? (
            <>
              <Check /> Çevrimdışı kullanıma hazır.
            </>
          ) : (
            'Çevrimdışı paket henüz hazır değil.'
          )}{' '}
          Android’de Chrome menüsünden “Ana ekrana ekle”yi seç.
        </p>
        {install && (
          <button className="secondary" onClick={install}>
            Cihaza yükle
          </button>
        )}
        <details>
          <summary>Kaynaklar ve lisanslar</summary>
          <p>
            Bulmacalar © Lichess CC0 · Taşlar Colin M.L. Burnett (GPL) · Stockfish.js 18 Lite, Nathan
            Rugg, Chess.com ve Stockfish geliştiricileri (GPLv3).
          </p>
          <p>
            <a href="./vendor/GPL.txt">GPLv3</a> ·{' '}
            <a download href="./stockfish-18-source.tar.gz">
              Motor kaynak kodu
            </a>{' '}
            · <a href="./licenses.txt">Tüm lisanslar</a>
          </p>
        </details>
      </section>
    </div>
  )
}
