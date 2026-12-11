import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const paths = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && d.name !== 'sw.js')
  .map((d) => d.parentPath.replace(/^dist/, '.') + '/' + d.name)
  .sort()
const hash = createHash('sha256')
const template = readFileSync('scripts/sw.template', 'utf8')
for (const path of paths) hash.update(path).update(readFileSync('dist/' + path))
const version = hash.update(template).digest('hex').slice(0, 14)
writeFileSync(
  'dist/sw.js',
  template.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(paths)),
)
