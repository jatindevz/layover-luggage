import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const files = new Map()
const outputs = new Set()

// Keep browser URLs stable, including the module worker and its relative fonts.
function layer(folder, output) {
  const source = join(root, folder)
  for (const file of readdirSync(source, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const input = join(file.parentPath, file.name)
    const target = join(dist, output, relative(source, input))
    if (outputs.has(target)) throw Error('Duplicate output ' + target)
    outputs.add(target)
    files.set(input, target)
  }
}
layer('public', '')
layer('src/domain', '')
layer('src/application', '')
layer('src/presentation', '')
layer('src/infrastructure', '')

rmSync(dist, { recursive: true, force: true })
for (const [input, output] of files) {
  mkdirSync(dirname(output), { recursive: true })
  if (!input.startsWith(join(root, 'src') + sep) || !input.endsWith('.js')) {
    cpSync(input, output)
    continue
  }
  const code = readFileSync(input, 'utf8').replace(
    /(['"])(\.\.?\/[\w./-]+\.js)\1/g,
    (_, quote, specifier) => {
      const target = files.get(resolve(dirname(input), specifier))
      if (!target) throw Error('Unknown module ' + specifier + ' in ' + input)
      const path = relative(dirname(output), target).replaceAll('\\', '/')
      return quote + (path.startsWith('.') ? path : './' + path) + quote
    },
  )
  writeFileSync(output, code)
}
console.log('Built ' + files.size + ' files in dist/')
