import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { rollup } from 'rollup'

async function bundle() {
  const template = await readFile('src/index.html', 'utf8')
  const license = await readFile('LICENSE', 'utf8')
  const threeLicense = await readFile('node_modules/three/LICENSE', 'utf8')
  const app = await rollup({
    input: 'src/main.js',
    plugins: [{
      name: 'three',
      resolveId(id) {
        if (id === 'three') return fileURLToPath(new URL('three.module.min.js', import.meta.resolve(id)))
        if (id.startsWith('three/')) return fileURLToPath(import.meta.resolve(id))
      }
    }]
  })
  const { output } = await app.generate({ format: 'iife', banner: `/* ${license}\n${threeLicense} */` })
  await app.close()
  return template.replace('<script src="preview.js"></script>',
    () => `<script>${output[0].code}</script>`)
}

if (process.argv.includes('--serve')) {
  createServer(async (request, response) => {
    try {
      const page = await bundle()
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page)
    } catch (error) {
      console.error(error)
      response.writeHead(500).end(error.message)
    }
  }).listen(5180, '127.0.0.1', () => console.log('http://127.0.0.1:5180'))
} else {
  await writeFile('index.html', await bundle())
}
