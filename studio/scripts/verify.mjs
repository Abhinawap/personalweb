// Export shots through the real studio UI and report on the PNGs.
//
//   npm run verify -- <shot> [<shot> ...] [--against <dir>]
//
// Starts Vite on a free port, opens the studio in headless Chromium, and for each shot clicks its
// Load button, checks the model select, clicks Export PNG and saves the download to
// .verify/<timestamp>/. It prints each PNG's size and alpha counts. With --against (a previous run's
// folder) it also prints the pixel diff and writes <shot>.diff.png: differing pixels in red over a
// dimmed copy of the shot, at most 1000 px wide.
//
// Chromium must render on llvmpipe (Mesa software Vulkan), hence the ANGLE flags below. Without
// them it falls back to SwiftShader, which misdraws three.js's background as flat per-triangle
// blocks. That looks like a scene bug and isn't one. llvmpipe is still not a GPU: check final
// stills on real hardware.
//
// Waits are timing-based: the studio has no "scene ready" signal. After network requests go quiet,
// the script waits SETTLE_MS more (default 5000) for parsing and shader compiles. If two runs of
// the same build differ, raise it before suspecting the scene.
import { chromium } from 'playwright-core'
import { PNG } from 'pngjs'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'vite'

const root = resolve(import.meta.dirname, '..')
const SETTLE_MS = +(process.env.SETTLE_MS ?? 5000)

const args = process.argv.slice(2)
const at = args.indexOf('--against')
const against = at >= 0 ? args.splice(at, 2)[1] : null
const names = args
if (!names.length || (at >= 0 && !against)) {
  console.error('usage: npm run verify -- <shot> [<shot> ...] [--against <dir>]')
  process.exit(2)
}
const shots = Object.fromEntries(names.map((n) => [n, JSON.parse(readFileSync(`${root}/shots/${n}.json`, 'utf8'))]))
const out = `${root}/.verify/${new Date().toISOString().replace(/[:.]/g, '-')}`
mkdirSync(out, { recursive: true })

const server = await createServer({ root, logLevel: 'warn', server: { port: 0, strictPort: true } })
await server.listen()
const browser = await chromium.launch({
  headless: true,
  args: ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, acceptDownloads: true })
  page.on('console', (m) => m.type() === 'error' && console.log('[console]', m.text().slice(0, 300)))
  page.on('pageerror', (e) => console.log('[pageerror]', e.message))

  let inFlight = 0
  page.on('request', () => inFlight++)
  page.on('requestfinished', () => inFlight--)
  page.on('requestfailed', () => inFlight--)
  const settle = async () => {
    for (let quiet = 0; quiet < 1000; quiet = inFlight ? 0 : quiet + 100) await page.waitForTimeout(100)
    await page.waitForTimeout(SETTLE_MS)
  }

  await page.goto(server.resolvedUrls.local[0])
  // The shot list has arrived once a Load button shows; the studio then auto-loads hero-wide.
  await page.getByRole('button', { name: names[0], exact: true }).waitFor({ timeout: 120_000 })
  await settle()

  for (const name of names) {
    await page.getByRole('button', { name, exact: true }).click()
    await settle()
    // leva's select reports the option index, not the value. The model select comes first.
    const model = page.locator('select').first()
    const got = (await model.locator('option').allTextContents())[+(await model.inputValue())]
    if (got !== shots[name].model) throw new Error(`${name}: loaded model ${got}, expected ${shots[name].model}`)

    const [dl] = await Promise.all([
      page.waitForEvent('download', { timeout: 300_000 }),
      page.getByRole('button', { name: 'Export PNG' }).click(),
    ])
    const file = `${out}/${name}.png`
    await dl.saveAs(file)
    report(name, file)
  }
} finally {
  await browser.close()
  await server.close()
}
console.log(`saved to ${out}`)

function report(name, file) {
  const png = PNG.sync.read(readFileSync(file))
  const alpha = { zero: 0, partial: 0, full: 0 }
  for (let i = 3; i < png.data.length; i += 4) alpha[png.data[i] === 0 ? 'zero' : png.data[i] === 255 ? 'full' : 'partial']++
  console.log(`${name}: ${png.width}x${png.height}, ${statSync(file).size} bytes, alpha ${JSON.stringify(alpha)}`)
  if (!against) return

  const prevFile = `${against}/${name}.png`
  let prev
  try {
    prev = PNG.sync.read(readFileSync(prevFile))
  } catch {
    return console.log(`  no ${prevFile} to compare against`)
  }
  if (prev.width !== png.width || prev.height !== png.height)
    return console.log(`  size changed: was ${prev.width}x${prev.height}`)

  const { width: W, height: H } = png
  const differs = new Uint8Array(W * H)
  let pixels = 0, max = 0
  for (let p = 0; p < W * H; p++) {
    for (let c = 0; c < 4; c++) {
      const d = Math.abs(png.data[p * 4 + c] - prev.data[p * 4 + c])
      if (d) (differs[p] = 1), (max = Math.max(max, d))
    }
    pixels += differs[p]
  }
  console.log(`  vs ${prevFile}: ${pixels} pixels differ (${((100 * pixels) / (W * H)).toFixed(3)}%), max channel diff ${max}`)

  // Downscale: a block turns red if any pixel in it differs, otherwise shows the shot dimmed.
  const k = Math.ceil(W / 1000), w = Math.ceil(W / k), h = Math.ceil(H / k)
  const pic = new PNG({ width: w, height: h })
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let hit = false
      for (let yy = y * k; yy < Math.min(H, (y + 1) * k) && !hit; yy++)
        for (let xx = x * k; xx < Math.min(W, (x + 1) * k) && !hit; xx++) hit = !!differs[yy * W + xx]
      const s = (y * k * W + x * k) * 4, d = (y * w + x) * 4
      const grey = Math.round(((png.data[s] + png.data[s + 1] + png.data[s + 2]) / 3) * (png.data[s + 3] / 255) * 0.4)
      pic.data.set(hit ? [255, 0, 0, 255] : [grey, grey, grey, 255], d)
    }
  writeFileSync(`${out}/${name}.diff.png`, PNG.sync.write(pic))
}
