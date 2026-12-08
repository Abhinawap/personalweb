// The photo-studio scene. Plain props in, no leva: the live hero (phase 2) can reuse it.
import { ContactShadows, Environment, useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export const CROPS = { wide: [2560, 1440], tall: [1440, 2560] } as const

export const HDRIS = {
  'Blue Lagoon': 'blue_lagoon_4k',
  Lakeside: 'lakeside_4k',
  'Illovo Beach': 'illovo_beach_balcony_4k',
  'Studio Small 08': 'studio_small_08_2k',
  'Studio Small 09': 'studio_small_09_2k',
}

// scale converts file units to metres; remove lists nodes baked into the file that aren't the product.
export const MODELS = {
  xj220: { url: '/models/xj220.glb', scale: 1, remove: ['Object_16'] }, // Object_16: 13×14 m ground plane
  'gtr-lm': { url: '/models/gtr-lm.glb', scale: 100, remove: [] }, // file is 1:100
  'dsc-w1': { url: '/models/dsc-w1.glb', scale: 0.001, remove: [] }, // file is in mm
}

export type Shot = {
  model: keyof typeof MODELS
  stage: 'water' | 'alpha'
  crop: keyof typeof CROPS
  hdri: string
  toneMapping: keyof typeof TONE_MAPPING
  yaw: number
  camPos: [number, number, number]
  target: [number, number, number]
  fov: number
  lensShift: number
  hdriRotation: number
  exposure: number
  bgBlur: number
  waterColor: string
  waterF0: number
  waterLevel: number
  shadowOpacity: number
  shadowBlur: number
  shadowFar: number
  shadowSize: number
  shadowRes: number
  lcd: string // DSC-W1 screen image (lcd/*.png from scripts/lcd.mjs), '' for a blank screen
}

const DEG = Math.PI / 180
const WATER_LAYER = 1 // hides the water from ContactShadows' depth pass, which would read it as a caster
export const TONE_MAPPING = { AgX: THREE.AgXToneMapping, ACES: THREE.ACESFilmicToneMapping, Neutral: THREE.NeutralToneMapping }

export function Studio({ shot }: { shot: Shot }) {
  const water = shot.stage === 'water'
  const rotation = new THREE.Euler(0, shot.hdriRotation * DEG, 0)
  return (
    <>
      <Look shot={shot} />
      <Environment
        files={`/hdri/${shot.hdri}.hdr`}
        background={water}
        backgroundBlurriness={shot.bgBlur}
        backgroundRotation={rotation}
        environmentRotation={rotation}
      />
      <group rotation-y={shot.yaw * DEG} position-y={water ? -shot.waterLevel : 0}>
        <Model id={shot.model} lcdImage={shot.lcd} />
      </group>
      {water && <Water crop={shot.crop} color={shot.waterColor} f0={shot.waterF0} />}
      {/* Must stay at y=0: drei blurs with an unparented plane at the origin, behind the shadow camera if lifted. */}
      <ContactShadows
        opacity={shot.shadowOpacity}
        blur={shot.shadowBlur}
        far={shot.shadowFar}
        scale={shot.shadowSize}
        resolution={shot.shadowRes}
      />
    </>
  )
}

/** Camera, lens and tone mapping. The camera never rolls; pitch comes from the target. */
function Look({ shot }: { shot: Shot }) {
  const { camera, gl, invalidate, controls } = useThree()
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.position.set(...shot.camPos)
    cam.lookAt(...shot.target)
    ;(controls as unknown as { target?: THREE.Vector3 } | null)?.target?.set(...shot.target)
    cam.fov = shot.fov
    cam.near = cam.position.distanceTo(new THREE.Vector3(...shot.target)) / 200
    cam.far = 1e6
    const aspect = cam.aspect // setViewOffset overwrites it with fullWidth / fullHeight
    cam.setViewOffset(1, 1, 0, -shot.lensShift, 1, 1) // +shift raises the frame (horizon moves down)
    cam.aspect = aspect
    cam.layers.enable(WATER_LAYER)
    cam.updateProjectionMatrix()
    gl.toneMapping = TONE_MAPPING[shot.toneMapping]
    gl.toneMappingExposure = shot.exposure
    invalidate()
  }, [camera, gl, controls, invalidate, shot])
  return null
}

/**
 * A flat mirror at y=0 the size of a small sea, so its far edge sits on the HDRI horizon.
 * Schlick Fresnel blends the mirror image with the water colour: at grazing angles it is pure
 * reflection, so the water at the horizon *is* the mirrored sky and no seam can appear.
 * The mirror camera looks up from below, so the car's underside shows in the reflection.
 */
function Water({ crop, color, f0 }: { crop: Shot['crop']; color: string; f0: number }) {
  const [w, h] = CROPS[crop]
  const reflector = useMemo(() => {
    const r = new Reflector(waterGeometry(), {
      textureWidth: w,
      textureHeight: h,
      shader: waterShader,
    })
    r.rotation.x = -Math.PI / 2
    r.position.y = -0.002 // just under the contact shadow, so the two don't z-fight
    r.layers.set(WATER_LAYER)
    return r
  }, [w, h])
  useLayoutEffect(() => () => reflector.dispose(), [reflector])
  const uniforms = (reflector.material as THREE.ShaderMaterial).uniforms
  uniforms.color.value.set(color)
  uniforms.f0.value = f0
  return <primitive object={reflector} />
}

/**
 * A 131 km square whose cells double in size away from the centre (1, 2, 4 … 65 536 m).
 * A plain 2-triangle quad that size cracks along its diagonal near the camera (float
 * precision in clipping), letting the HDRI ground show through the water.
 */
function waterGeometry() {
  const n = 17
  const geometry = new THREE.PlaneGeometry(2, 2, 2 * n, 2 * n)
  const pos = geometry.getAttribute('position')
  const warp = (u: number) => Math.sign(u) * 2 ** (Math.round(Math.abs(u) * n) - 1) * +(Math.abs(u) > 1e-6)
  for (let i = 0; i < pos.count; i++) pos.setXY(i, warp(pos.getX(i)), warp(pos.getY(i)))
  return geometry
}

const waterShader = {
  name: 'WaterShader',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, f0: { value: 0.02 } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float f0;
    varying vec4 vUv;
    varying vec3 vWorld;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec3 mirror = texture2DProj(tDiffuse, vUv).rgb;
      float cosTheta = clamp(normalize(cameraPosition - vWorld).y, 0.0, 1.0);
      float fresnel = f0 + (1.0 - f0) * pow(1.0 - cosTheta, 5.0);
      gl_FragColor = vec4(mix(color, mirror, fresnel), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}

function Model({ id, lcdImage }: { id: Shot['model']; lcdImage?: string }) {
  const { url, scale, remove } = MODELS[id]
  const { scene } = useGLTF(url, false)
  const invalidate = useThree((s) => s.invalidate)
  // Idempotent: useGLTF caches the scene, and StrictMode runs this twice.
  const root = useMemo(() => {
    for (const name of remove) scene.getObjectByName(name)?.removeFromParent()
    if (id === 'dsc-w1') splitDscW1(scene)
    scene.scale.setScalar(scale)
    scene.position.set(0, 0, 0)
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(scene)
    const centre = box.getCenter(new THREE.Vector3())
    scene.position.set(-centre.x, -box.min.y, -centre.z) // centred, standing on y=0
    return scene
  }, [scene, id, scale, remove])

  // A screenshot on the LCD glows through the glossy black glass.
  useLayoutEffect(() => {
    const lcd = root.getObjectByName('lcd') as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | undefined
    if (!lcd) return
    const show = (map: THREE.Texture | null) => {
      lcd.material.emissiveMap = map
      lcd.material.emissive.set(map ? '#ffffff' : '#000000')
      lcd.material.needsUpdate = true
      invalidate()
    }
    if (!lcdImage) return show(null)
    new THREE.TextureLoader().load(lcdImage, (map) => show(Object.assign(map, { colorSpace: THREE.SRGBColorSpace })))
  }, [root, lcdImage, invalidate])

  return <primitive object={root} />
}

// The DSC-W1 file has no materials and is one merged mesh, but every triangle carries one flat
// vertex colour per part. #efefef is the 2-triangle LCD quad, the two near-blacks are front trim.
// Buttons and d-pad share the body colour, so they stay silver with the body.
const DSC_PARTS: Record<string, 'lcd' | 'trim'> = { efefef: 'lcd', '181818': 'trim', '000000': 'trim' }
const DSC_MATERIALS = {
  // anisotropy stretches highlights along the brush lines (the body's tangents): the brushed look
  body: new THREE.MeshPhysicalMaterial({ name: 'brushed-silver', color: '#d0cfcd', metalness: 1, roughness: 0.22, anisotropy: 0.8 }),
  trim: new THREE.MeshStandardMaterial({ name: 'black-trim', color: '#0b0b0c', roughness: 0.2 }),
  lcd: new THREE.MeshStandardMaterial({ name: 'lcd-glass', color: '#020202', roughness: 0.04 }),
}

function splitDscW1(scene: THREE.Object3D) {
  let merged: THREE.Mesh | undefined
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).geometry.getAttribute('color')) merged = o as THREE.Mesh
  })
  if (!merged) return // already split
  const geometry = merged.geometry
  const colour = geometry.getAttribute('color')
  const index = geometry.index!
  const parts = { body: [] as number[], trim: [] as number[], lcd: [] as number[] }
  for (let i = 0; i < index.count; i += 3) {
    const v = index.getX(i)
    const hex = [colour.getX(v), colour.getY(v), colour.getZ(v)].map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')
    parts[DSC_PARTS[hex] ?? 'body'].push(v, index.getX(i + 1), index.getX(i + 2))
  }
  for (const [name, tris] of Object.entries(parts) as [keyof typeof parts, number[]][]) {
    const part = new THREE.BufferGeometry()
    part.setAttribute('position', geometry.getAttribute('position'))
    part.setAttribute('normal', geometry.getAttribute('normal'))
    part.setIndex(tris)
    if (name === 'lcd') part.setAttribute('uv', lcdUvs(part))
    if (name === 'body') part.setAttribute('tangent', brushTangents(part))
    const mesh = new THREE.Mesh(part, DSC_MATERIALS[name])
    mesh.name = name
    mesh.applyMatrix4(merged.matrix)
    merged.parent!.add(mesh)
  }
  merged.removeFromParent()
}

/** The LCD lies flat in the file's x/z plane (z up) facing +y, the camera's back. Seen from behind, +x runs right to left. */
function lcdUvs(lcd: THREE.BufferGeometry) {
  const pos = lcd.getAttribute('position')
  const ids = Array.from(lcd.index!.array)
  const xs = ids.map((i) => pos.getX(i))
  const zs = ids.map((i) => pos.getZ(i))
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
  const uv = new Float32Array(pos.count * 2)
  for (const i of ids) uv.set([(x1 - pos.getX(i)) / (x1 - x0), (pos.getZ(i) - z0) / (z1 - z0)], i * 2)
  return new THREE.BufferAttribute(uv, 2)
}

/** Brush lines run horizontally around the camera (file z is up): along up × normal, or file x on the flat top and bottom. */
function brushTangents(body: THREE.BufferGeometry) {
  const normal = body.getAttribute('normal')
  const up = new THREE.Vector3(0, 0, 1)
  const n = new THREE.Vector3()
  const t = new THREE.Vector3()
  const tangents = new Float32Array(normal.count * 4)
  for (let i = 0; i < normal.count; i++) {
    n.fromBufferAttribute(normal, i)
    if (Math.abs(n.z) > 0.9) t.set(1, 0, 0)
    else t.crossVectors(up, n).normalize()
    tangents.set([t.x, t.y, t.z, 1], i * 4)
  }
  return new THREE.BufferAttribute(tangents, 4)
}
