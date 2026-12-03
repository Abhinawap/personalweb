import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { shotControls } from './shotControls'

const shotsDir = new URL('../shots/', import.meta.url)

// Folders only group inputs in the panel; their contents are saved flat.
const schemaKeys = Object.entries(shotControls)
  .flatMap(([k, v]) => ('type' in v && v.type === 'FOLDER' ? Object.keys(v.schema) : [k]))
  .sort()

test('no 3D model files are tracked by git', () => {
  const tracked = execFileSync('git', ['ls-files', ':(top,glob)**/*.glb', ':(top,glob)**/*.gltf'], { encoding: 'utf8' })
  expect(tracked).toBe('')
})

test.each(readdirSync(shotsDir).filter((f) => f.endsWith('.json')))('shots/%s matches the panel and saveShot', (f) => {
  const text = readFileSync(new URL(f, shotsDir), 'utf8')
  const shot = JSON.parse(text)
  expect(Object.keys(shot).sort()).toEqual(schemaKeys)
  expect(text).toBe(JSON.stringify(shot, null, 2) + '\n')
})
