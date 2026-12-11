import { bank, topics, date } from './training.js'

export const course = [
  [
    'Temel düşünme',
    [
      [
        'hangingPiece',
        'Korumasız taşları gör',
        'Hamle yapmadan önce rakibin son hamlesiyle hangi taşın savunmasını bıraktığına bak. Bir taşı alırken son takasa kadar say. Piyon 1, at ve fil yaklaşık 3, kale 5, vezir 9 puandır.',
        'Hangi taşı aldığında rakibin geri alışı yetersiz kalıyor?',
      ],
      [
        'mateIn1',
        'Tek hamlede mat',
        'Önce bütün şah çekişlerini bul. Her biri için üç savunmayı dene. Şah kaçabilir mi, saldıran taşı alabilir mi, araya taş girebilir mi? Üçüne de yanıt hayırsa mat var.',
        'Rakibin kaçış karelerini kapatan şah çekişini bul.',
      ],
      [
        'defensiveMove',
        'Rakibin tehdidini oku',
        'Kendini rakibin yerine koy. Sıra onda olsa hangi şahı çeker veya neyi alırdı? Hem tehdidi durduran hem de rakibi cevap vermeye zorlayan hamleler ara.',
        'Rakibe en az fırsatı veren savunmayı bul.',
      ],
    ],
  ],
  [
    'Taktikler',
    [
      [
        'fork',
        'Çatal kur',
        'Bir taş aynı anda iki hedefe saldırırsa rakip ikisini de kurtaramayabilir. Şah ve vezir gibi önemli hedeflerden geriye doğru düşün. Özellikle atın sıçrayabileceği ortak karelere bak.',
        'Çatal hemen mi geliyor, yoksa önce bir hedefi çekmek mi gerekiyor?',
      ],
      [
        'pin',
        'Açmazdan yararlan',
        'Bir fil, kale veya vezirin hattında iki rakip taş ara. Arkada şah varsa öndeki taş hattı terk edemez. Arkada vezir varsa ayrılması yasal olsa bile pahalı olabilir.',
        'Görünüşte korunan bir kareye güvenle girebilir misin?',
      ],
      [
        'skewer',
        'Şiş ile kazan',
        'Aynı hat üzerindeki değerli taşı tehdit et. Bu taş çekilince arkasındaki daha az değerli taş savunmasız kalabilir. Önce şah çekerek tempo kazanmak özellikle etkilidir.',
        'İki hedefi birleştiren hattı bul.',
      ],
      [
        'backRankMate',
        'Arka yatay matı',
        'Şahın önündeki kendi piyonları kaçışını engelleyebilir. Son yatayda rakip kaleleri say. Savunucuyu çekerek veya değişerek o sıraya girmeyi dene.',
        'Kaçış karesi olmayan şahı nasıl sıkıştırabilirsin?',
      ],
    ],
  ],
  [
    'Açılış prensipleri',
    [
      [
        'opening',
        'Merkez, gelişim ve rok',
        'e4, d4, e5 ve d5 karelerine piyon ve hafif taşlarla etki et. Aynı taşı tekrar oynamadan önce at ve fillerini çıkar, rok yolunu aç. Somut bir tehdit varsa önce onu hesapla.',
        'Bu gerçek açılışta rakibin son hamlesi hangi fırsatı verdi?',
      ],
      [
        'kingsideAttack',
        'Şah güvenliği',
        'Rok tek başına koruma sağlamaz. Şah kanadında piyonların bıraktığı deliklere, açık hatlara ve saldırıya katılabilen taş sayısına bak.',
        'Şah çevresindeki en zayıf kareye nasıl ulaşabilirsin?',
      ],
      [
        'discoveredAttack',
        'Hatları aç',
        'Bir taşını oynadığında arkasındaki fil, kale veya vezir de saldırabilir. Öndeki taşla şah çekmek, açılan hattaki tehdidi yanıtsız bırakabilir.',
        'Hangi taşı çektiğinde ikinci bir saldırı başlar?',
      ],
    ],
  ],
  [
    'Strateji ve hesaplama',
    [
      [
        'middlegame',
        'Aday hamleleri karşılaştır',
        'Önce iki aday seç. Her biri için rakibin en sert cevabını hesapla. Varyantların sonunda materyali, şah güvenliğini ve taş etkinliğini karşılaştır.',
        'İlk fikrine karşı rakibin en güçlü savunması ne?',
      ],
      [
        'capturingDefender',
        'Savunucuyu ortadan kaldır',
        'Girmek istediğin kareyi belirle. O kareyi tek bir taş koruyorsa önce onu almayı hesapla. Bir değişimin değeri sonrasında açtığı fırsata bağlıdır.',
        'Hangi taş kritik bir görevi tek başına yapıyor?',
      ],
      [
        'mateIn2',
        'İki hamlede mat',
        'Son konumdan geriye düşün. İlk hamleyle rakip şahı bir kareye sürmek, bir hattı açmak veya bir savunucuyu uzaklaştırmak mümkün olabilir.',
        'İlk hamlenden sonra tüm yasal savunmalara matın var mı?',
      ],
    ],
  ],
  [
    'Oyun sonları',
    [
      [
        'advancedPawn',
        'Geçer piyonun gücü',
        'Terfiye kalan hamleleri say. Rakip şahın piyona yetişip yetişemediğini ve rakibin şah çekerek tempo kazanıp kazanamayacağını hesapla. Her zaman vezire çıkmak zorunda değilsin.',
        'Terfi tehdidini kullanarak rakibi nasıl bağlarsın?',
      ],
      [
        'endgame',
        'Kazancı sonuca çevir',
        'Az taş kalınca şah da aktif bir taş olur. Taş değişmeden önce çıkan piyon sonunu hesapla. Büyük üstünlükte patı önlemek için rakibin yasal hamlesini kontrol et.',
        'Şahı etkinleştirmek mi, zorlayıcı bir hamle mi daha güçlü?',
      ],
    ],
  ],
]
export const lessons = course.flatMap(([stage, list], i) =>
  list.map(([id, title, body, question]) => ({ stage, i, id, title, body, question })),
)
export const placement = ['mateIn1', 'hangingPiece', 'fork', 'backRankMate', 'endgame']
export const band = (r) =>
  r < 950 ? 'Temel' : r < 1300 ? 'Gelişen' : r < 1650 ? 'Orta' : r < 2000 ? 'İleri' : 'İleri +'
export function stats(p) {
  return Object.keys(topics)
    .map((id) => {
      const data = p.events.filter((e) => e.topic === id).slice(-12)
      return {
        id,
        n: data.length,
        ok: data.filter((e) => e.ok).length,
        rate: data.length ? data.filter((e) => e.ok).length / data.length : 0,
      }
    })
    .filter((x) => x.n)
    .sort((a, b) => a.rate - b.rate || b.n - a.n)
}
export function guide(p) {
  const scores = stats(p)
  const weak = scores.filter((x) => x.rate < 0.7).map((x) => x.id)
  const due = Object.keys(p.reviews)
    .filter((id) => p.reviews[id].due <= Date.now())
    .sort((a, b) => p.reviews[a].due - p.reviews[b].due)
  const gameFocus = p.games
    .slice(-3)
    .reverse()
    .find(
      (g) => g.focus && !p.events.some((e) => e.at > g.game.at && e.topic === g.focus && e.ok),
    )?.focus
  const track =
    p.rating < 1200
      ? ['mateIn1', 'hangingPiece', 'fork']
      : p.rating < 1600
        ? ['fork', 'pin', 'backRankMate']
        : ['middlegame', 'capturingDefender', 'endgame']
  const priority = [p.focus, gameFocus, ...weak, ...track].filter(Boolean)
  const missing = lessons.filter((l) => !p.completed[l.id])
  const lesson =
    priority.map((id) => missing.find((l) => l.id === id)).find(Boolean) ||
    missing[0] ||
    lessons.find((l) => l.id === priority[0])
  const topic = due.length
    ? p.reviews[due[0]].topic || bank.get(due[0]).group
    : p.focus || gameFocus || weak[0] || (lesson.id === 'mateIn1' ? 'fork' : lesson.id)
  const today = p.events.filter((e) => date(e.at) === date())
  const count = today.filter((e) => ['review', 'practice', 'daily'].includes(e.kind)).length
  const goal = p.minutes === 15 ? 3 : p.minutes === 20 ? 5 : 8
  const hasLesson = today.some(
    (e) => e.kind === 'lesson' && p.completed[e.topic] && date(p.completed[e.topic]) === date(),
  )
  const match = p.games.some((g) => date(g.game.at) === date() && g.game.moves.length >= 2)
  const tasks = [hasLesson, count >= goal, match]
  return { lesson, topic, due, weak, scores, count, goal, tasks, done: tasks.filter(Boolean).length }
}
export function streak(p) {
  const days = new Set([...p.events.map((e) => date(e.at)), ...p.games.map((g) => date(g.game.at))])
  let n = 0,
    d = new Date()
  if (!days.has(date())) d.setDate(d.getDate() - 1)
  while (days.has(date(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
export function daily(p) {
  const pool = [...bank.values()].filter(
    (x) =>
      x.fen.includes(' b ') &&
      x.fen.split(' ')[0].replace(/[^a-z]/gi, '').length >= 24 &&
      Math.abs(x.rating - p.rating) < 250,
  )
  return (pool.length ? pool : [...bank.values()])[
    Number(date().replaceAll('-', '')) % (pool.length || bank.size)
  ]
}
