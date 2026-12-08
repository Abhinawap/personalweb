// Builds the DSC-W1 LCD screens: each project figure cropped tight, on black, with the
// Cyber-shot playback counter. Writes lcd/<name>.png (4:3, the LCD's shape) for shots' `lcd` field.
//
//   node scripts/lcd.mjs
//
// Sources in lcd/src/ are copies of each repo's figure (DECISIONS › Projects). Crops are in the
// source's own pixels (SVGs: CSS px at natural size); a crop that isn't 4:3 gets black bars, as on a real
// camera. Figures keep their true colours.
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const [W, H] = [1024, 768]
const SCREENS = [
  { name: 'brain-tumor-detection-ml', src: 'brain-tumor-detection-ml.png', crop: [1500, 240, 600, 450], n: 1 }, // prediction panel, Dice 0.931
  { name: 'mulegraph', src: 'mulegraph.png', crop: [90, 75, 740, 555], n: 2 }, // the subgraph, title dropped
  { name: 'financial-ml-regime-analysis', src: 'financial-ml-regime-analysis.svg', crop: [58, 106, 590, 366], n: 3 }, // interval plot, title dropped (CSS px: the SVG's pt × 4/3)
  { name: 'double-take', src: 'double-take.png', crop: [122, 222, 440, 330], n: 4 }, // the "five" vs "seven" answers
]

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  for (const { name, src, crop: [x, y, w, h], n } of SCREENS) {
    const type = src.endsWith('.svg') ? 'svg+xml' : 'png'
    const data = `data:image/${type};base64,${readFileSync(`${root}/lcd/src/${src}`).toString('base64')}`
    const k = Math.min(W / w, H / h) // fit the crop inside the screen
    await page.setContent(`<body style="margin:0;width:${W}px;height:${H}px;background:#000;position:relative;overflow:hidden">
      <div style="position:absolute;left:${(W - w * k) / 2}px;top:${(H - h * k) / 2}px;width:${w * k}px;height:${h * k}px;overflow:hidden">
        <img id="f" src="${data}" style="position:absolute;transform-origin:0 0;transform:scale(${k}) translate(${-x}px,${-y}px)">
      </div>
      <div style="position:absolute;top:22px;right:28px;padding:4px 10px;border-radius:4px;background:rgba(0,0,0,.55);color:#fff;font:600 34px/1 'Segoe UI',system-ui,sans-serif;letter-spacing:.04em">▶ ${n}/4</div>`)
    await page.locator('#f').evaluate((img) => img.decode())
    await page.screenshot({ path: `${root}/lcd/${name}.png` })
    console.log(`lcd/${name}.png`)
  }
} finally {
  await browser.close()
}
