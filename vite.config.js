import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'
mkdirSync('public/vendor', { recursive: true })
for (const ext of ['js', 'wasm']) {
  const file = 'stockfish-18-lite-single.' + ext
  copyFileSync('node_modules/stockfish/src/' + file, 'public/vendor/' + file)
}
for (const name of ['chess.js', '@fontsource-variable/manrope', 'lucide-react', 'react', 'react-dom']) {
  copyFileSync('node_modules/' + name + '/LICENSE', 'public/vendor/' + name.split('/').pop() + '.txt')
}
copyFileSync('LICENSE', 'public/vendor/GPL.txt')
export default defineConfig({ base: './', plugins: [react()] })

import { readFileSync, writeFileSync } from 'node:fs'
writeFileSync(
  'public/licenses.txt',
  [
    'Gambit · Satranç Akademisi · GPLv3 veya üstü',
    'Taşlar: Colin M.L. Burnett (Cburnett), GPLv2 veya üstü. https://github.com/lichess-org/lila/tree/master/public/piece/cburnett',
    'Bulmacalar: Lichess, CC0. https://database.lichess.org/#puzzles',
    'Stockfish.js 18 Lite Single, Nathan Rugg, Chess.com LLC ve Stockfish ekibi, GPLv3',
    'https://github.com/nmrugg/stockfish.js/tree/3f5d4d17bee569cbec41d5f6abed23717eb17c01',
    ...[
      'chess.js',
      'react',
      'react-dom',
      'scheduler',
      '@fontsource-variable/manrope',
      'lucide-react',
      'idb-keyval',
      'zod',
    ].map(
      (pkg) =>
        pkg +
        '\n' +
        readFileSync('./node_modules/' + pkg + (pkg === 'idb-keyval' ? '/LICENCE' : '/LICENSE'), 'utf8'),
    ),
    readFileSync('LICENSE', 'utf8'),
  ].join('\n\n'),
)
