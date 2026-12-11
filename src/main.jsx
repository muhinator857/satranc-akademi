import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  House,
  BookOpen,
  Puzzle as PuzzleIcon,
  Swords,
  ChartNoAxesCombined,
  Flame,
  Settings as Gear,
  ArrowRight,
  ArrowLeft,
  Target,
  Clock3,
  CalendarDays,
  ChevronRight,
  Check,
  RotateCcw,
  Brain,
  Medal,
} from 'lucide-react'
import '@fontsource-variable/manrope'
import './style.css'
import './board.css'
import { load, save, fresh } from './store'
import { date, topics, bank, pick, record, start } from './training'
import { course, guide, lessons, placement, streak, daily, band } from './course'
import { Puzzle } from './Puzzle'
import { Opening } from './Opening'
import { Game, Review } from './Game'
import { Progress, Settings } from './Progress'

const pages = [
  ['ana', 'Ana Sayfa', House],
  ['dersler', 'Dersler', BookOpen],
  ['bulmacalar', 'Bulmacalar', PuzzleIcon],
  ['oyna', 'Oyna', Swords],
  ['gelisim', 'Gelişim', ChartNoAxesCombined],
]
const titles = {
  ...Object.fromEntries(pages.map(([id, t]) => [id, t])),
  ana: 'Antrenman merkezi',
  ders: 'Uygulamalı ders',
  test: 'Seviye tespiti',
  tekrar: 'Aralıklı tekrar',
  analiz: 'Maç analizi',
}
const getPath = () => location.hash.slice(1) || 'ana'
function go(id) {
  location.hash = id
}
let audio
function click() {
  try {
    audio ??= new AudioContext()
    audio.resume()
    const o = audio.createOscillator(),
      g = audio.createGain()
    o.connect(g)
    g.connect(audio.destination)
    o.type = 'triangle'
    o.frequency.value = 380
    o.frequency.exponentialRampToValueAtTime(100, audio.currentTime + 0.055)
    g.gain.value = 0.13
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.06)
    o.start()
    o.stop(audio.currentTime + 0.065)
  } catch {}
}
function App({ initial, failed }) {
  const [p, set] = useState(initial),
    [path, navigate] = useState(getPath),
    [modal, settings] = useState(false)
  const [warning, warn] = useState(failed),
    [offline, status] = useState(false),
    [prompt, install] = useState(null)
  const [day, newDay] = useState(date)
  useEffect(() => {
    const route = () => {
      navigate(getPath())
      settings(false)
      window.scrollTo(0, 0)
    }
    const esc = (e) => {
      if (e.key === 'Escape') settings(false)
    }
    const timer = setInterval(() => newDay(date()), 30000)
    const savePrompt = (e) => {
      e.preventDefault()
      install(e)
    }
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('./sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => status(true))
        .catch(() => status(false))
    }
    window.addEventListener('beforeinstallprompt', savePrompt)
    window.addEventListener('hashchange', route)
    window.addEventListener('keydown', esc)
    return () => {
      clearInterval(timer)
      window.removeEventListener('hashchange', route)
      window.removeEventListener('keydown', esc)
      window.removeEventListener('beforeinstallprompt', savePrompt)
    }
  }, [])
  function update(data) {
    set(data)
    const task = save(data)
    task.then(
      () => warn(false),
      () => warn(true),
    )
    return task
  }
  const [route, param] = path.split('/')
  const active =
    { ders: 'dersler', analiz: 'gelisim', tekrar: 'bulmacalar', test: 'ana' }[route] || route
  const plan = guide(p),
    tested = p.test.length === 5
  const sound = () => p.sound && click()
  const lesson = lessons.find((l) => l.id === param) || plan.lesson
  const key =
    route === 'ana'
      ? 'daily'
      : route === 'test'
        ? 'test'
        : route === 'tekrar'
          ? 'review'
          : route === 'ders'
            ? 'lesson-' + lesson.id
            : 'practice-' + (param || 'mixed')
  const kind = key.split('-')[0]
  const run = key === 'daily' && p.day !== day ? null : p.runs[key]
  const testIndex = p.test.length - (p.runs.test?.last ? 1 : 0)
  const practiceTopic = topics[param] ? param : ''
  const topic =
    kind === 'lesson'
      ? lesson.id
      : kind === 'test'
        ? placement[testIndex]
        : kind === 'practice'
          ? practiceTopic
          : ''
  const level = param === 'kolay' ? -300 : param === 'zor' ? 300 : 0
  function exercise() {
    if (run) return run
    if (kind === 'daily') return start(daily(p))
    if (kind === 'review') return start(bank.get(plan.due[0]))
    const offset =
      kind === 'lesson' ? (lesson.i - 1) * 70 : kind === 'test' ? (testIndex - 1) * 90 : level
    return start(pick(p, topic, p.rating + offset, p.events.length))
  }
  function change(r) {
    let data = { ...p, runs: { ...p.runs, [key]: r } }
    if (kind === 'daily') data.day = day
    if (r.last && !run?.last) {
      data = record(data, r, kind, topic)
      if (kind === 'test') data.test = [...p.test, data.events.at(-1)]
      if (kind === 'lesson' && data.events.at(-1).ok)
        data.completed = { ...p.completed, [topic]: Date.now() }
    }
    update(data)
  }
  function clearRun(k = key) {
    const runs = { ...p.runs }
    delete runs[k]
    update({ ...p, runs })
  }
  function next() {
    if (kind === 'daily') return go('bulmacalar')
    clearRun()
    if (kind === 'lesson' && p.events.filter((e) => e.kind === 'lesson' && e.topic === topic).at(-1)?.ok)
      go('dersler')
    if (kind === 'review' && !plan.due.length) go('ana')
    window.scrollTo(0, 0)
  }
  function puzzle(title, children) {
    const r = exercise()
    return (
      <Puzzle
        key={path + r.id}
        run={r}
        change={change}
        home={kind === 'daily'}
        test={kind === 'test'}
        next={next}
        sound={sound}
        title={title}
      >
        {children}
      </Puzzle>
    )
  }
  function content() {
    if (route === 'ana')
      return (
        <div className="dashboard">
          <div className="left">
            <Hero p={p} plan={plan} tested={tested} />
            <Plan p={p} plan={plan} />
          </div>
          {puzzle('Günün bulmacası')}
        </div>
      )
    if (route === 'dersler')
      return (
        <div className="stack">
          <section className="panel row intro">
            <div>
              <small>SIRADAKİ DERSİN</small>
              <h2>{plan.lesson.title}</h2>
              <p>
                {Object.keys(p.completed).length} / {lessons.length} ders tamamlandı
              </p>
            </div>
            <button className="primary" onClick={() => go('ders/' + plan.lesson.id)}>
              Başla <ArrowRight />
            </button>
          </section>
          <div className="cols">
            {course.map(([name, list], i) => (
              <section className="panel stack" key={name}>
                <h2>
                  <span className="gold">0{i + 1}</span> {name}
                </h2>
                {list.map(([id, t]) => (
                  <button className="item row" key={id} onClick={() => go('ders/' + id)}>
                    {t}
                    {p.completed[id] ? <Check className="green" /> : <ChevronRight />}
                  </button>
                ))}
              </section>
            ))}
          </div>
        </div>
      )
    if (route === 'ders' && lesson.id === 'opening' && !path.endsWith('/uygula') && !run)
      return <Opening practice={() => go('ders/opening/uygula')} />
    if (route === 'ders')
      return puzzle(
        lesson.title,
        <>
          <small>{lesson.stage}</small>
          <p>{lesson.body}</p>
          <b>{lesson.question}</b>
          {run?.last && (run.errors || run.help) ? (
            <p>Bu dersi tamamlamak için yeni bir örneği yardımsız çöz.</p>
          ) : null}
        </>,
      )
    if (route === 'test') {
      if (tested && !run?.last)
        return (
          <section className="panel stack summary">
            <Medal />
            <h2>
              {band(p.rating)} seviye · {p.rating} puan
            </h2>
            <p>
              5 konumdan {p.test.filter((e) => e.ok).length} tanesini ilk denemede çözdün. Bu ilk tahmin,
              çalıştıkça güncellenecek.
            </p>
            {p.test.map((e) => (
              <div className="row" key={e.topic}>
                {topics[e.topic]}
                {e.ok ? <Check className="green" /> : <span className="gold">Tekrar et</span>}
              </div>
            ))}
            <p>Önerilen ilk dersin · {plan.lesson.title}</p>
            <button className="primary" onClick={() => go('ders/' + plan.lesson.id)}>
              Derse başla <ArrowRight />
            </button>
            <button onClick={() => go('ana')}>Planımı gör</button>
          </section>
        )
      return puzzle(
        'Konum ' + (testIndex + 1) + ' / 5',
        <>
          <progress value={testIndex + 1} max={5} />
          <b>En güçlü hamleyi bul.</b>
          <p>
            Taşına, ardından hedef kareye dokun. Rakibin cevabından sonra çözümü sürdür. İlk denemen
            puanlanır.
          </p>
        </>,
      )
    }
    if (route === 'tekrar')
      return !run && !plan.due.length ? (
        <p>Bugün için bekleyen tekrarın yok.</p>
      ) : (
        puzzle('Tekrar', <p>Önceki çalışmanda zorlandığın bu konumu yardımsız çöz.</p>)
      )
    if (route === 'bulmacalar')
      return (
        <div className="stack">
          <div className="row filter">
            <select
              aria-label="Bulmaca seçimi"
              value={practiceTopic || (['zor', 'kolay'].includes(param) ? param : '')}
              onChange={(e) => {
                go('bulmacalar' + (e.target.value ? '/' + e.target.value : ''))
              }}
            >
              <option value="">Seviyeme göre karışık</option>
              <option value="kolay">Daha kolay</option>
              <option value="zor">Daha zor</option>
              {Object.entries(topics).map(([id, t]) => (
                <option key={id} value={id}>
                  {t}
                </option>
              ))}
            </select>
            {plan.due.length > 0 && (
              <button onClick={() => go('tekrar')}>
                <RotateCcw />
                Tekrar ({plan.due.length})
              </button>
            )}
          </div>
          {puzzle(
            'En iyi hamleyi bul',
            <p>Önce şah çekişlerine, sonra alışlara ve tehditlere bak. Rakibin cevabını da hesapla.</p>,
          )}
        </div>
      )
    if (route === 'oyna')
      return (
        <Game
          profile={p}
          update={update}
          sound={sound}
          review={() => go('analiz/' + (p.games.length - 1))}
        />
      )
    if (route === 'analiz' && p.games[param])
      return (
        <Review
          key={param}
          entry={p.games[param]}
          storeFocus={(focus) => {
            if (p.games[param].focus !== focus)
              update({ ...p, games: p.games.map((g, i) => (i === Number(param) ? { ...g, focus } : g)) })
          }}
          back={() => go('gelisim')}
        />
      )
    if (route === 'gelisim') return <Progress p={p} go={go} />
    return <button onClick={() => go('ana')}>Ana sayfaya dön</button>
  }
  return (
    <>
      <header>
        <div className="wrap top">
          <a className="brand" href="#ana">
            <img src="./knight.svg" alt="" />
            Gambit
          </a>
          <nav>
            {pages.map(([id, t, Icon]) => (
              <a key={id} href={'#' + id} className={id === active ? 'active' : ''}>
                <Icon />
                {t}
              </a>
            ))}
          </nav>
          <div className="actions">
            <button title="Antrenman serisi" onClick={() => go('gelisim')}>
              <Flame />
              {streak(p)} gün
            </button>
            <button className="icon" aria-label="Ayarlar" onClick={() => settings(true)}>
              <Gear />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {warning && <p className="bad">Kalıcı kayıt yapılamıyor. Verilerini ayarlardan dışa aktar.</p>}
        <div className="row heading">
          <h1>
            {['ders', 'test', 'analiz', 'tekrar'].includes(route) && (
              <button aria-label="Geri" onClick={() => go(active)}>
                <ArrowLeft />
              </button>
            )}
            {titles[route]}
          </h1>
          {route === 'ana' && (
            <span>
              <CalendarDays />
              {new Date().toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'long',
                weekday: 'long',
              })}
            </span>
          )}
        </div>
        {content()}
      </main>
      {modal && (
        <Settings
          p={p}
          update={update}
          close={(reset) => {
            settings(false)
            if (reset) go('ana')
          }}
          offline={offline}
          install={
            prompt
              ? async () => {
                  await prompt.prompt()
                  install(null)
                }
              : null
          }
        />
      )}
    </>
  )
}
function Hero({ p, plan, tested }) {
  const resume = p.test.length || p.runs.test
  const [title, body, action] = tested
    ? [
        'Antrenman zamanı',
        plan.done === 3
          ? 'Bugünkü hedefin tamamlandı. Ek pratikle devam edebilirsin.'
          : 'Bugünkü önceliğin: ' + topics[plan.topic] + '. Planın sonuçlarına göre güncellenir.',
        plan.done === 3 ? 'Pratik yap' : 'Devam et',
      ]
    : [
        'Seviyeni keşfet',
        '5 kısa bulmacayı çöz, sana özel antrenman planını oluşturalım.',
        resume ? 'Teste devam et' : 'Teste başla',
      ]
  const to = !tested
    ? 'test'
    : !plan.tasks[0]
      ? 'ders/' + plan.lesson.id
      : !plan.tasks[1] && plan.due.length
        ? 'tekrar'
        : !plan.tasks[1] || plan.done === 3
          ? 'bulmacalar/' + plan.topic
          : 'oyna'
  return (
    <section className="hero">
      <div className="dust">
        {Array.from({ length: 55 }, (_, i) => (
          <i
            key={i}
            style={{
              left: 42 + ((i * 71) % 57) + '%',
              top: ((i * 43) % 70) + '%',
              opacity: ((i % 8) + 1) * 0.075,
            }}
          />
        ))}
      </div>
      <small>
        <Target />
        {tested ? 'KİŞİSEL ANTRENMAN' : 'SEVİYE TESPİTİ'}
      </small>
      <h2>{title}</h2>
      <p>{body}</p>
      <button className="primary" onClick={() => go(to)}>
        {action}
        <ArrowRight />
      </button>
    </section>
  )
}
function Plan({ p, plan }) {
  const { lesson, due, count, goal, topic, tasks, done } = plan
  const times = { 15: [4, 5, 6], 20: [5, 7, 8], 30: [8, 10, 12] }[p.minutes]
  const rows = [
    [BookOpen, 'Ders', tasks[0] ? 'Ders tamamlandı' : lesson.title, 'ders/' + lesson.id],
    [
      Brain,
      'Taktik',
      due.length
        ? 'Aralıklı tekrar · ' + due.length + ' soru'
        : topics[topic] + ' · ' + Math.min(goal, count) + '/' + goal,
      due.length ? 'tekrar' : 'bulmacalar/' + topic,
    ],
    [Swords, 'Maç', p.active ? 'Maça devam et' : 'Stockfish ile pratik', 'oyna'],
  ]
  return (
    <section className="panel plan">
      <div className="row">
        <h2>Bugünün planı</h2>
        <span className="muted">
          <Clock3 />
          {p.minutes} dk
        </span>
      </div>
      <div className="row meter">
        <progress value={done} max="3" />
        <span>{done}/3</span>
      </div>
      {rows.map(([Icon, tag, t, to], i) => (
        <button key={tag} className={'task row task' + i} onClick={() => go(to)}>
          <div className="symbol">{tasks[i] ? <Check /> : <Icon />}</div>
          <div className="taskText">
            <strong>{t}</strong>
            <p>
              {tag} · {tasks[i] ? 'Tamamlandı' : times[i] + ' dk'}
            </p>
          </div>
          <ChevronRight />
        </button>
      ))}
    </section>
  )
}
const root = createRoot(document.getElementById('root'))
load()
  .then((data) => root.render(<App initial={data} />))
  .catch(() => root.render(<App initial={fresh()} failed />))
