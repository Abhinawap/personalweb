import { OrbitControls } from '@react-three/drei'
import { Canvas, type RootState } from '@react-three/fiber'
import { button, useControls } from 'leva'
import { StrictMode, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { CROPS, Studio, type Shot } from './scene'
import { shotControls } from './shotControls'

const round = (v: THREE.Vector3) => v.toArray().map((n) => +n.toFixed(3)) as Shot['camPos']

function App() {
  const r3f = useRef<RootState>(null)
  const [shots, setShots] = useState<Record<string, Shot>>({})

  const [values, set] = useControls(() => shotControls)
  const shot = values as unknown as Shot

  const [{ name }, setName] = useControls('Shots', () => ({ name: 'hero-wide' }))
  const { lcdImage } = useControls('DSC-W1 LCD test (not saved)', { lcdImage: { image: undefined } })

  const latest = useRef({ shot, name })
  latest.current = { shot, name }

  const loaded = useRef(false)
  const load = (n: string, s: Shot) => ((loaded.current = true), set(s), setName({ name: n }))
  const refresh = () => fetch('/api/shots').then((r) => r.json()).then((s) => (setShots(s), s))
  // Open on the hero shot, unless a shot was already loaded while the list was in flight.
  useEffect(() => void refresh().then((s) => !loaded.current && s['hero-wide'] && load('hero-wide', s['hero-wide'])), [])

  useControls('Shots', {
    'Save shot': button(async () => {
      const { shot, name } = latest.current
      const res = await fetch(`/api/shots/${encodeURIComponent(name)}`, { method: 'POST', body: JSON.stringify(shot) })
      if (!res.ok) return alert(await res.text())
      refresh()
    }),
    'Export PNG': button(async () => {
      const { shot, name } = latest.current
      const blob = await exportPng(r3f.current!, CROPS[shot.crop])
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${name}.png`
      a.click()
    }),
  })

  useControls(
    'Load shot',
    () => Object.fromEntries(Object.entries(shots).map(([n, s]) => [n, button(() => load(n, s))])),
    [shots],
  )

  const [w, h] = CROPS[shot.crop]
  return (
    <div
      className={shot.stage === 'alpha' ? 'frame alpha' : 'frame'}
      style={{ aspectRatio: `${w} / ${h}`, width: `min(100%, (100vh - 32px) * ${w / h})` }}
    >
      <Canvas frameloop="demand" onCreated={(s) => ((r3f.current = s), stableDrawOrder(s.gl))}>
        <Suspense fallback={null}>
          <Studio shot={shot} lcdImage={lcdImage} />
        </Suspense>
        <OrbitControls
          makeDefault
          enableDamping={false}
          onEnd={(e) => {
            const controls = e?.target as unknown as { object: THREE.Camera; target: THREE.Vector3 }
            set({ camPos: round(controls.object.position), target: round(controls.target) })
          }}
        />
      </Canvas>
    </div>
  )
}

/**
 * Three breaks draw-order ties by material id, and GLTFLoader numbers materials in the order their
 * textures finish loading. Coplanar faces and drei's contact shadow (drawn with no depth test)
 * then came out differently each session. Ties keep scene order instead, so exports repeat.
 */
function stableDrawOrder(gl: THREE.WebGLRenderer) {
  type Item = { groupOrder: number; renderOrder: number; z: number }
  const order = (a: Item, b: Item) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder
  gl.setOpaqueSort((a: Item, b: Item) => order(a, b) || a.z - b.z) // near to far
  gl.setTransparentSort((a: Item, b: Item) => order(a, b) || b.z - a.z) // far to near
}

/**
 * Renders one frame at exactly width×height and returns it as a PNG. The canvas has alpha, so
 * with no background the PNG keeps a real alpha channel. advance() runs the useFrame passes
 * (contact shadow) and the render; toBlob copies the bitmap at call time, so the preview size
 * can be restored straight after.
 */
function exportPng(state: RootState, [width, height]: readonly [number, number]) {
  const { gl } = state
  const camera = state.camera as THREE.PerspectiveCamera
  const dpr = gl.getPixelRatio()
  const size = gl.getSize(new THREE.Vector2())
  const aspect = camera.aspect
  gl.setPixelRatio(1)
  gl.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  state.advance(performance.now())
  return new Promise<Blob>((resolve, reject) => {
    gl.domElement.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), 'image/png')
    gl.setPixelRatio(dpr)
    gl.setSize(size.x, size.y, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    state.invalidate()
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
