// Runs in the Vite dev server (Node), not the browser: shots are JSON files in studio/shots/.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function saveShot(dir: string, name: string, shot: unknown) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error(`Bad shot name "${name}": use a-z, 0-9 and -`)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, `${name}.json`), JSON.stringify(shot, null, 2) + '\n')
}

export function listShots(dir: string): Record<string, unknown> {
  return Object.fromEntries(
    readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(join(dir, f), 'utf8'))]),
  )
}
