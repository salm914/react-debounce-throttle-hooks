import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const parts = ['useDebounce', 'useThrottle', 'DebouncedInput']
const packageImports = new Set()
const bodies = []

for (const name of parts) {
  const file = `dist/${name}.d.ts`
  if (!existsSync(file)) {
    console.error(`${file} was not found. Did the Vite build finish?`)
    process.exit(1)
  }

  const body = []
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^import .* from ['"]\.{1,2}\//.test(line)) continue // now in the same file
    if (/^import .* from ['"][^.'"][^'"]*['"];?$/.test(line)) {
      packageImports.add(line) // e.g. import { ReactElement } from 'react'
      continue
    }
    if (/^export \{\};?$/.test(line)) continue
    body.push(line)
  }
  bodies.push(body.join('\n').trim())
}

const output =
  [...packageImports].join('\n') +
  (packageImports.size > 0 ? '\n\n' : '') +
  bodies.join('\n\n') +
  '\n'

if (/from ['"]\.{1,2}\//.test(output)) {
  console.error('A relative import is left in the merged types. Aborting.')
  process.exit(1)
}

writeFileSync('dist/index.d.ts', output)
writeFileSync('dist/index.d.cts', output)
for (const name of parts) rmSync(`dist/${name}.d.ts`)

console.log('Created dist/index.d.ts and dist/index.d.cts')
