import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { listShots, saveShot } from './shotStore'

const tempDir = () => mkdtempSync(join(tmpdir(), 'shots-'))

test('a saved shot is listed back under its name, unchanged', () => {
  const dir = tempDir()
  const shot = { model: 'xj220', crop: 'wide', camPos: [6.1, 0.6, 3.2], fov: 22.5 }
  saveShot(dir, 'hero-wide', shot)
  expect(listShots(dir)).toEqual({ 'hero-wide': shot })
  expect(readdirSync(dir)).toEqual(['hero-wide.json'])
})

test('a name that is not a plain slug is refused and nothing is written', () => {
  const dir = tempDir()
  for (const name of ['../escape', 'a/b', '', 'Hero Wide', '.hidden']) {
    expect(() => saveShot(dir, name, {})).toThrow(/shot name/)
  }
  expect(readdirSync(dir)).toEqual([])
  expect(readdirSync(join(dir, '..')).includes('escape.json')).toBe(false)
})
