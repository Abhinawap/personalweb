# In-browser photo studio: tool research

Researched 2026-12-02. All version, star and issue numbers were read on that date from npm (`npm view`) and the GitHub API. "Open issues" counts issues only, not pull requests. Every claim links to the source that owns it. Anything I could not check is marked **unverified**.

---

## TL;DR

**1st: R3F + drei, rasterised, one custom page.** Use `@react-three/fiber` 9 + `@react-three/drei` 10 on the default `WebGLRenderer`. Light with `<Environment files="…hdr">` (plus `<Lightformer>` softboxes if needed). Add `<ContactShadows frames={1}>` or `<AccumulativeShadows>`. Export each layer with `gl.setPixelRatio()` → `gl.render()` → `canvas.toBlob()`. It is the same stack as the later live hero, so the studio code can become the hero. It is the only option that meets all five hard requirements, and there's no extra dependency.

**2nd: add `three-gpu-pathtracer` (WebGPU) later as a "final quality" beauty pass.** It does light from `scene.environment`, and it renders a transparent background when `scene.background` is null. But it needs WebGPU, its R3F components are not released yet, and drei's WebGL shadow and reflector components won't run in the same WebGPU canvas. Treat it as an upgrade, not the base.

**Fallback: Google `<model-viewer>`.** It's quick, and it gives an alpha PNG via `toBlob()`, `environment-image` and `field-of-view`. But the shadow is baked into the same image, there's no reflection pass, output size is tied to element size × DPR, and it pins its own three.js version, which fights R3F's.

**Skip:** `@react-three/gpu-pathtracer` (stale, built on the deprecated WebGL tracer), threepipe (ships a modified three.js 0.168), the three.js editor (no alpha) and Shopify `screenshot-glb` (a CLI wrapper around model-viewer).

### Which pipeline meets each hard requirement

| # | Requirement | 1st: R3F + drei raster | 2nd: three-gpu-pathtracer (WebGPU) | Fallback: `<model-viewer>` |
|---|---|---|---|---|
| 1 | HDRI lighting that matches the page | Yes: `<Environment files>` ([drei docs][drei-env]) | Yes: reads `scene.environment` ([API.md][gpt-api]) | Yes: `environment-image` ([docs][mv-docs]) |
| 2 | Camera height + FOV control | Yes: camera `position`, `fov`, `setViewOffset` ([three docs][three-persp]) | Yes: same three.js camera | Partly: `camera-orbit`, `field-of-view` ([docs][mv-docs]). No free camera height or lens shift |
| 3 | Contact shadow as its own layer | Yes: bake the shadow, hide the model, export (see Q2) | No built-in shadow catcher. `Material.matte` makes a surface transparent, it does not catch shadows ([source][gpt-matte]) | No. The shadow renders into the same image ([docs][mv-docs]) |
| 4 | Mirrored reflection pass as its own layer | Yes: render from a camera mirrored below the ground, then flip (see Q2) | Probably, same mirrored-camera trick. **Unverified** | No |
| 5 | Native alpha, no cutout halo | Yes: R3F defaults to `alpha: true` ([R3F docs][r3f-canvas]) | Yes: null background uses the renderer's clear alpha ([source][gpt-bg]) | Yes: renderer is created with `alpha: true` ([source][mv-renderer]) |

---

## Comparison table

| Name | Link | Licence | Latest version (date) | Stars | Open issues | Maintenance | R3F / Next fit | Notes |
|---|---|---|---|---|---|---|---|---|
| three.js | [mrdoob/three.js](https://github.com/mrdoob/three.js) | MIT | 0.187.0 (2026-10-30) | 120,084 | 255 | Active, monthly releases | Base of everything | r187 tag checked for all source links |
| @react-three/fiber | [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | MIT | 9.8.2 (2026-10-14) | 34,100 | 20 | Active. v10 is in alpha | Native. Needs React 19 | Peer dep: `react >=19 <19.4` ([npm][npm-r3f]) |
| @react-three/drei | [pmndrs/drei](https://github.com/pmndrs/drei) | MIT | 10.7.9 (2026-09-25) | 10,224 | 89 | Active. v11 is in alpha | Native | Has `Stage`, `Environment`, `Lightformer`, `ContactShadows`, `AccumulativeShadows`, `MeshReflectorMaterial` |
| three-gpu-pathtracer | [gkjohnson/three-gpu-pathtracer](https://github.com/gkjohnson/three-gpu-pathtracer) | MIT | 0.0.28 (2026-11-02) | 2,088 | 63 | Very active (commits today). Pre-1.0, API changes each release | R3F components on `main` only, **not in 0.0.28** | WebGPU only. Needs three r187 ([release][gpt-rel]) |
| @react-three/gpu-pathtracer | [pmndrs/react-three-gpu-pathtracer](https://github.com/pmndrs/react-three-gpu-pathtracer) | MIT | 0.3.2 (2025-07-07) | 227 | 1 | Stale (no push since 2025-07-07) | Wraps the old WebGL tracer | Depends on `three-gpu-pathtracer ^0.0.23` ([npm][npm-r3fgpt]). That WebGL tracer was deprecated in 0.0.25 ([changelog][gpt-changelog]) |
| @google/model-viewer | [google/model-viewer](https://github.com/google/model-viewer) | Apache-2.0 | 4.4.0 (2026-10-09) | 8,372 | 109 | Active | Web component, not R3F | Peer dep `three ^0.183.0` ([npm][npm-mv]) clashes with R3F's three |
| gltfjsx | [pmndrs/gltfjsx](https://github.com/pmndrs/gltfjsx) | MIT | 6.5.3 (2024-11-04) | 5,904 | 88 | Quiet (no release in 2 years) | Makes R3F components from a glTF | Bundles glTF-Transform 4.1.0 ([npm][npm-gltfjsx]) |
| @gltf-transform/cli | [donmccurdy/glTF-Transform](https://github.com/donmccurdy/glTF-Transform) | MIT | 4.5.1 (2026-09-28) | 2,116 | 67 | Active | Build-time tool only | Draco, Meshopt, WebP, KTX2, resize |
| threepipe | [repalash/threepipe](https://github.com/repalash/threepipe) | Apache-2.0 | 0.7.0 (2026-12-01) | 956 | 8 | Active | Has `@threepipe/plugin-r3f` | Peer dep `three: npm:three-modded@0.168.10008` ([npm][npm-threepipe]). Its webgi plugins use a non-OSS licence from 0.7.0 ([README][threepipe-readme]) |
| three.js editor | [three.js/editor](https://github.com/mrdoob/three.js/tree/r187/editor) | MIT | ships with r187 | (in three.js) | (in three.js) | Active | Not R3F | Render → Image has a path-traced mode, but its renderer has no `alpha` option, so output is opaque ([source][editor-render]) |
| screenshot-glb | [Shopify/screenshot-glb](https://github.com/Shopify/screenshot-glb) | MIT on npm. No LICENSE file in the repo | 4.2.1 (2026-11-18) | 151 | 23 | Active | CLI, not R3F | Runs `<model-viewer>` in headless Chrome via puppeteer ([README][sglb-readme]) |
| pmndrs/examples | [pmndrs/examples](https://github.com/pmndrs/examples) | MIT | n/a | 137 | 12 | Active | R3F demos to copy from | Car demos listed in Q3 |

---

## Q1. Product-shot quality: raster R3F + drei vs path tracing

### Raster R3F + drei (recommended base)

- `<Stage>` gives studio lighting, auto-centring, contact or accumulative shadows, and an environment preset ([drei Stage][drei-stage]). Its `adjustCamera` zooms to fit using `<Bounds>`, which will fight a hand-set camera. Set `adjustCamera={false}` for this studio.
- `<Environment files="x.hdr">` loads an HDRI as `scene.environment`. It sets `scene.background` only if you pass `background` ([drei Environment][drei-env]). The default `background={false}` is what you want for alpha.
- The built-in `preset` names (e.g. `studio` = `studio_small_03_1k.hdr`) come from a CDN. The drei docs say presets are "not meant to be used in production" ([drei Environment][drei-env]). Self-host the HDRI in `/public` instead.
- `<Environment>` can take children. They are rendered once into the cube map, and can be mixed with `files` or `preset` ([drei Environment][drei-env]).
- `<Lightformer>` draws flat rects, circles or rings inside `<Environment>`. These act like softboxes in the reflections, and you can have as many as you like ([drei Lightformer][drei-lightformer]). This is the tool for clean stripe highlights on silver paint.
- `<ContactShadows>` is a contact shadow on a Y-up plane. `frames={1}` renders it only once ([drei ContactShadows][drei-contact]).
- `<AccumulativeShadows>` is a planar shadow catcher. It blends many frames of `<RandomizedLight>` into soft, raycast-like shadows and AO. It needs `<Canvas shadows>` and `castShadow` meshes ([drei AccumulativeShadows][drei-accum]).
- `<MeshReflectorMaterial>` adds blurred, roughness-aware reflections to a plane. It extends `MeshStandardMaterial` ([drei MeshReflectorMaterial][drei-reflector]). The reflection is mixed into an opaque ground material, so on its own it does **not** give you a separate reflection layer (see Q2 for the layer method).
- pmndrs car demos already combine these pieces: `building-live-envmaps` (Porsche 911: `AccumulativeShadows`, `Environment`, `Lightformer`, `RandomizedLight`), `building-dynamic-envmaps` (Lamborghini: `ContactShadows`, `Lightformer`), and `stage-presets-gltfjsx` (Cobra/Datsun: `AccumulativeShadows`) ([pmndrs/examples][pmndrs-examples]).

### Path tracing: `three-gpu-pathtracer`

- As of 0.0.28 the README covers only the WebGPU tracer, and says "The project requires WebGPU" ([README][gpt-readme]).
- The old `WebGLPathTracer` was deprecated in 0.0.25 ([changelog][gpt-changelog]). It is still exported from the 0.0.28 package root (checked in the npm tarball, `src/index.js`). It is already **removed** on `main` in the "Unreleased" changelog section ([changelog][gpt-changelog]). Don't build on it.
- WebGPU is not Baseline. MDN says it "does not work in some of the most widely-used browsers" and needs HTTPS ([MDN WebGPU][mdn-webgpu]). That is fine for a local tool in Chrome, but it's a risk for a public hero.
- **Env-map lighting: yes.** `updateEnvironment()` "re-reads `scene.environment` and `scene.background`, along with their intensity, rotation, and blur" ([API.md][gpt-api]). The README shows a pre-blurred HDR env map from `BlurredEnvMapGenerator` ([README][gpt-readme]).
- **Transparent background: yes.** When `scene.background` is null, the tracer uses the renderer's clear colour and **clear alpha** as the background ([source, `TextureCache.setFromScene`][gpt-bg]). WebGL-era support for transparent backgrounds goes back to 0.0.3 ([changelog][gpt-changelog]). One caveat: the OIDN denoiser does not denoise alpha yet. The source has a `TODO: denoise the alpha for transparent backgrounds` ([source][gpt-oidn]).
- **Compositing helper:** `Material.matte` "renders the object transparent against the rest of the scene, for compositing" ([API.md][gpt-api]). The kernel outputs `vec4(0)` when a camera ray hits a matte surface ([source][gpt-matte]). That makes it a holdout, not a shadow catcher, so it does not produce a shadow layer.
- **Finish detection:** 0.0.28 added a `complete` event and flag that fire once every pixel reaches `maxSamples` and the denoiser has run. It also added a `progress` event ([release notes][gpt-rel]). Use `complete` as the "safe to export" signal.
- **R3F wrapper:** `three-gpu-pathtracer/r3f` (`<WebGPUPathTracer>`, `<Denoiser>`, `<Upscaler>`, `usePathTracer`) exists on `main` ([R3F README][gpt-r3f]). It is listed under "Unreleased" ([changelog][gpt-changelog]), and the 0.0.28 `exports` map has no `./r3f` entry (`npm view three-gpu-pathtracer exports`). It needs an async `gl` factory that returns a `WebGPURenderer` ([R3F README][gpt-r3f]), which R3F supports ([R3F Canvas docs][r3f-canvas]).
- **Mixing with drei:** drei 10 components are WebGL. WebGPU support is still being built in the drei 11 alpha (`/webgpu` entry) ([drei #2764][drei-2764]). Expect the path tracer to need its own canvas, without `ContactShadows` or `MeshReflectorMaterial`. **Unverified** in practice.
- **`@react-three/gpu-pathtracer`:** last published 2025-07-07, with no pushes since. It depends on `three-gpu-pathtracer ^0.0.23` ([npm][npm-r3fgpt]), the WebGL tracer that is now deprecated. Its README shows `<Pathtracer>` with `samples`, `tiles` and `bounces` props, and drei `<Environment>` for env maps ([README][r3fgpt-readme]). Not recommended.
- **Time to converge a 2560px still:** no README, API doc, release note or changelog states a time. **Unverified.** The unreleased build adds `renderTime` and `elapsedTime` sample counts ([changelog][gpt-changelog]), so you could measure it yourself.

### Verdict

Raster with HDRI, Lightformers and accumulated shadows is the look the pmndrs car demos already reach. It is also the stack the hero will run live. Path tracing gives more correct inter-reflection, but it costs WebGPU, an API that changes every release, and losing drei's shadow and reflector helpers. Start raster. Revisit the tracer once `three-gpu-pathtracer/r3f` ships in a release.

---

## Q2. High-resolution transparent PNG export

### The APIs

| API | What the source says | Source |
|---|---|---|
| `alpha` (renderer option) | Default `false` in plain three.js. "When set to `true`, the [clear alpha] value is `0`." | [WebGLRenderer.js r187 L78, L3723][three-renderer-src] |
| R3F defaults | R3F creates the renderer with `antialias=true`, `alpha=true`, plus `outputColorSpace = SRGBColorSpace` and `toneMapping = ACESFilmicToneMapping` | [R3F Canvas docs][r3f-canvas] |
| `scene.background = null` | drei `<Environment>` leaves the background alone unless `background` is set | [drei Environment][drei-env] |
| `setPixelRatio(value)` | "Sets the given pixel ratio and resizes the canvas if necessary." | [three docs: WebGLRenderer][three-renderer-docs] |
| `setSize(w, h, updateStyle)` | Resizes the canvas "with device pixel ratio taken into account". `updateStyle=false` leaves CSS alone | [three docs: WebGLRenderer][three-renderer-docs] |
| `preserveDrawingBuffer` | Default `false`. "Whether to preserve the buffer until manually cleared or overwritten." | [three docs: WebGLRenderer][three-renderer-docs] |
| …why it matters | With `false`, reading the canvas "after the rendering function has returned can lead to undefined behavior", including `toDataURL`. With `true`, "significant performance loss on some platforms" | [WebGL 1.0 spec][webgl-spec] |
| `canvas.toBlob()` | Takes "a copy of this canvas element's bitmap" **at the moment it is called**, then encodes in parallel | [HTML spec][html-toblob] |
| `premultipliedAlpha` | Renderer default `true` ([three docs][three-renderer-docs]). With `true`, every pixel's colour must be ≤ its alpha, or compositing is "undefined" (the spec gives red showing as green) | [WebGL 1.0 spec][webgl-spec] |
| `Material.premultipliedAlpha` | "Whether to premultiply the alpha (transparency) value. Default is `false`." | [three docs: Material][three-material] |
| Render targets | Tone mapping is applied only when rendering to the canvas (`_currentRenderTarget === null`). Output colour space falls back to the linear working space for a render target | [WebGLRenderer.js r187 L2405–L2422][three-tonemap-src] |
| `readRenderTargetPixelsAsync` | "It is recommended to use this version of readRenderTargetPixels() whenever possible." | [three docs: WebGLRenderer][three-renderer-docs] |
| `capabilities.maxTextureSize`, `maxSamples` | Max texture size and max MSAA samples for this GPU | [three docs: WebGLRenderer][three-renderer-docs] |
| Canvas size limit | Depends on the browser. Most allow over 10,000 × 10,000, but iOS limits canvas to 4,096 × 4,096. Going over makes the canvas unusable | [MDN canvas][mdn-canvas] |
| `setViewOffset(...)` | "Sets an offset in a larger frustum". Documented for multi-monitor grids. The same call renders tiles of a huge image, or shifts the lens up or down | [three docs: PerspectiveCamera][three-persp] |

### What this means (plain steps)

1. **Keep R3F's defaults.** The canvas already has `alpha: true`. Don't pass `background` to `<Environment>`. That gives native alpha with no cutout.
2. **Export at 2560px by raising the pixel ratio for one frame.** Set `gl.setPixelRatio(2560 / size.width)`, call `gl.render(scene, camera)`, then call `gl.domElement.toBlob(...)` **in the same function**, then put the old ratio back. `toBlob` copies the bitmap the moment you call it ([HTML spec][html-toblob]), so you don't strictly need `preserveDrawingBuffer`. Turning it on costs performance ([WebGL spec][webgl-spec]). Use it only if exports come out blank.
3. **Prefer the canvas over a render target.** A render target skips tone mapping and sRGB output ([source][three-tonemap-src]), so a beginner would need an extra output pass to match the on-screen colours.
4. **2560px is safe on desktop.** It is far below the usual >10,000px limit ([MDN][mdn-canvas]). Don't run the studio on an iPhone (4,096px cap).
5. **Premultiplied alpha:** keep three's defaults, `premultipliedAlpha: true` on the renderer and stock materials. The halo risk comes from custom shaders that output colour brighter than alpha ([WebGL spec][webgl-spec]). Don't hand-write shaders for the export passes.
6. **Shadow and reflector resolution do not follow the pixel ratio.** `ContactShadows` (`resolution`, default 512 in [source][drei-contact-src-res]), `AccumulativeShadows` (`resolution`, default 1024) and `MeshReflectorMaterial` (`resolution`) each have their own buffer size ([drei docs][drei-contact], [drei][drei-accum], [drei][drei-reflector]). Raise them for the final export.

### Getting the three layers (approach built from the APIs above, not a documented recipe)

- **Beauty layer:** model visible, shadow plane hidden, `scene.background = null`. Export.
- **Contact-shadow layer:** use `<ContactShadows frames={1}>`. It re-renders its depth pass only while `frames === Infinity || count < frames` ([source L125][drei-contact-src]). Once it has baked, set the model's `visible = false` and export. Only the shadow plane is left, on alpha. `AccumulativeShadows` also bakes into its own buffer and "has zero performance impact after all frames have accumulated" ([drei][drei-accum]), so the same hide-and-export trick applies.
- **Reflection layer:** put a second camera at the main camera's mirror image below the ground plane (y → −y, looking at the mirrored target). Render the model only, then flip the PNG vertically in a 2D canvas. Because it really looks from below, sills and underbody show correctly. This is the same "virtual camera" that `MeshReflectorMaterial` ([source][drei-reflector-src]) and three's `Reflector` ([source][three-reflector-src]) use internally. Don't mirror the model with `scale.y = -1`. three.js does flip face winding for mirrored meshes ([source L1204][three-mirror-src]), but the mirrored car's lighting and env reflections would be computed for the wrong side.
- **Horizon match (requirement 2):** keep the camera level (no pitch), so verticals stay straight. Set height with `camera.position.y`, set the lens with `fov` (vertical FOV in degrees ([three docs][three-persp])), and move the horizon up or down with `setViewOffset` (a lens shift). `filmOffset` is horizontal only ([three docs][three-persp]).

### Helper libraries

- I found no maintained drei utility or R3F package for screenshot export. drei has no screenshot or export component in `src/` (checked the repo tree). `npm search "r3f screenshot"` returned nothing relevant. The export is about 10 lines on top of the APIs above.
- `<model-viewer>`'s `toBlob()` (Q3) and threepipe's `CanvasSnapshotPlugin` ([README][threepipe-readme]) exist, but each needs its whole framework.

Sketch (untested, for a ticket; runs inside a component under `<Canvas>`):

```ts
const { gl, scene, camera, size } = useThree()

function exportPng(width = 2560): Promise<Blob | null> {
  const old = gl.getPixelRatio()
  gl.setPixelRatio(width / size.width) // canvas becomes `width` px wide
  gl.render(scene, camera)             // draw one full-size frame
  return new Promise((resolve) => {
    gl.domElement.toBlob(resolve, 'image/png') // bitmap is copied right here
    gl.setPixelRatio(old)
  })
}
```

---

## Q3. Existing viewers and studios to fork or borrow from

### Google `<model-viewer>` 4.4.0

- `toBlob({ mimeType, qualityArgument, idealAspect })` returns a PNG by default ([docs][mv-docs]). The source sizes the output as **element width × height × `scaleFactor` × `devicePixelRatio`**, and there is no resolution argument ([source][mv-tobolb-src]). To get 2560px you must make the element 2560 / DPR CSS pixels wide.
- Alpha: the renderer is created with `alpha: true` and `preserveDrawingBuffer: true` ([source][mv-renderer]).
- Lighting: `environment-image` sets reflections without changing the background. `skybox-image` sets both. HDR and UltraHDR JPEG are supported ([docs][mv-docs]). Default tone mapping is Khronos PBR Neutral since v4.0 ([docs][mv-docs]).
- Shadows: only `shadow-intensity` and `shadow-softness` ([docs][mv-docs]). The shadow is drawn into the same image, so there's no separate layer.
- Camera: `camera-orbit` (theta, phi, radius) and `field-of-view` ([docs][mv-docs]). There's no free camera height or lens shift.
- R3F / Next fit: poor. It's a web component with its own three.js. three.js is a peer dependency, and the README says to lock three.js to model-viewer's version. Using another version needs `--legacy-peer-deps`, and you should "not file issues if you use this option" ([README][mv-readme]). Its peer range `^0.183.0` ([npm][npm-mv]) excludes the three 0.187 that R3F would install.

### pmndrs examples

- The R3F docs examples page links `shoe-configurator`, `t-shirt-configurator`, `stage-presets-gltfjsx`, `ground-reflections-and-video-textures`, `baking-soft-shadows` and more ([R3F examples][r3f-examples]).
- The source lives in [pmndrs/examples](https://github.com/pmndrs/examples) (MIT). The car-relevant ones are `building-live-envmaps`, `building-dynamic-envmaps`, `envmap-ground-projection` (Porsche + ContactShadows) and `stage-presets-gltfjsx`. These are the best files to borrow lighting from.

### three.js editor

- Render → Image has a "realistic" (path-traced) mode with 16 samples by default and a width/height setting ([source][editor-render]). It uses the deprecated `WebGLPathTracer` ([source][editor-pt]). Its renderer is `new THREE.WebGLRenderer({ antialias: true, reversedDepthBuffer: true })`, with no `alpha`, so output is opaque ([source][editor-render]). It's useful to preview a path-traced look, but not for export.

### GitHub search results (`gh search repos`, sorted by stars)

- Searches for "product configurator three", "r3f screenshot", "model viewer studio", "three.js product render", "3d product photography", "gltf screenshot studio" and "react-three-fiber configurator" returned only small tutorial repos (0–5★, mostly no licence) or nothing at all.
- Worth knowing:
  - [donmccurdy/three-gltf-viewer](https://github.com/donmccurdy/three-gltf-viewer): MIT, 2,491★, pushed 2026-11-02. Drag-and-drop glTF preview. Good for checking a model after prep.
  - [repalash/threepipe](https://github.com/repalash/threepipe): Apache-2.0, 956★. It has an editor, a path-tracing plugin built on three-gpu-pathtracer, `ContactShadowGroundPlugin`, `CanvasSnapshotPlugin`, R3F and Next starters ([README][threepipe-readme]). But it depends on a modified three.js 0.168 ([npm][npm-threepipe]), so it can't share three with R3F 9 + three 0.187.
  - [Shopify/screenshot-glb](https://github.com/Shopify/screenshot-glb): a CLI with `--width`, `--height` and `--color`, plus model-viewer attributes. It drives `<model-viewer>` through puppeteer ([README][sglb-readme]). It's a batch tool, so it inherits model-viewer's missing layers.

**Conclusion:** nothing found is worth forking whole. Borrow lighting setups from the pmndrs car demos and write the one-page studio yourself.

---

## Q4. Model prep

- **gltfjsx 6.5.3** turns a glTF into a JSX component. `--transform` makes a Draco-compressed, WebP, deduped, instanced, pruned `*-transformed.glb`, with textures resized to 1024 by default ([README][gltfjsx-readme]).
  - Watch out: `--transform` joins meshes and palette-joins materials unless you pass `--keepmeshes` / `--keepmaterials` ([README][gltfjsx-readme]). The Sony LCD must stay its own mesh and material so you can swap screenshots onto it later.
  - The default 1024px textures are low for a 2560px close-up. Use `--resolution 2048`.
- **@gltf-transform/cli 4.5.1** has `optimize` plus single steps (`draco`, `meshopt`, `resize`, `webp`, `etc1s`, `uastc`, `inspect`, …) ([CLI docs][gt-cli]).
  - `optimize` defaults: `--simplify true` (reduces triangles), `--join true`, `--flatten true`, `--palette true`, `--texture-size 2048`, compression `meshopt` ([source][gt-cli-src]). Turn off simplify, join, flatten and palette for hero cars.
  - KTX2 (`etc1s`/`uastc`) needs KTX-Software installed separately ([source][gt-cli-src]). Skip it. WebP is enough here.
- **Loading:** drei `useGLTF(url, useDraco = true, useMeshOpt = true)` decodes Draco from a CDN by default, and Meshopt too ([drei useGLTF][drei-usegltf]).

See **Model prep commands** below.

---

## Q5. HDRIs

- **Poly Haven is CC0.** "Our assets are all licensed as CC0 … You can use our assets for any purpose, including commercial work. You do not need to give credit" ([Poly Haven licence][ph-license]).
- **ambientCG is CC0 too.** "All ambientCG assets are provided under the Creative Commons CC0 1.0 Universal License" ([ambientCG licence][acg-license]). It has 440 HDRIs (API count on 2026-12-02).
- I picked the shortlist below from the Poly Haven API (`api.polyhaven.com/assets?t=hdris`), filtering by tags and categories. Whether each one *looks* right is **unverified**. Open them and compare against the page scene. The best match is whichever HDRI the page background itself is built from. If that is a Poly Haven HDRI, use the same file.

---

## HDRI shortlist

All CC0. Categories and tags are from the Poly Haven / ambientCG APIs.

### Bright sky over water

| HDRI | Source | Why | Licence |
|---|---|---|---|
| [Blue Lagoon](https://polyhaven.com/a/blue_lagoon) | Poly Haven | ocean, pier, sun. Morning–afternoon, partly cloudy | CC0 |
| [Illovo Beach Balcony](https://polyhaven.com/a/illovo_beach_balcony) | Poly Haven | ocean, wave, beach. Clear, morning–afternoon | CC0 |
| [Sundowner Overlook](https://polyhaven.com/a/sundowner_overlook) | Poly Haven | ocean, sea view, coastal. Clear | CC0 |
| [Spiaggia di Mondello](https://polyhaven.com/a/spiaggia_di_mondello) | Poly Haven | beach, sand, sun. Clear (popular, ~333k downloads) | CC0 |
| [Aristea Wreck](https://polyhaven.com/a/aristea_wreck) | Poly Haven | ocean, rock. Midday, partly cloudy | CC0 |
| [Lakeside](https://polyhaven.com/a/lakeside) | Poly Haven | lake, shore, water. Clear | CC0 |
| [Day Environment HDRI 059](https://ambientcg.com/view?id=DayEnvironmentHDRI059) | ambientCG | sea, ocean, boat, sunny | CC0 |
| [Day Environment HDRI 073](https://ambientcg.com/view?id=DayEnvironmentHDRI073) | ambientCG | sea, beach, coast | CC0 |

### Studio softbox

| HDRI | Source | Why | Licence |
|---|---|---|---|
| [Studio Small 09](https://polyhaven.com/a/studio_small_09) | Poly Haven | softbox, umbrella, infinity cove. Medium contrast | CC0 |
| [Studio Small 08](https://polyhaven.com/a/studio_small_08) | Poly Haven | softbox, umbrella, infinity cove. Low contrast (softest) | CC0 |
| [Monochrome Studio 02](https://polyhaven.com/a/monochrome_studio_02) | Poly Haven | softbox, rectangle lights, white, infinity cove | CC0 |
| [Studio Small 03](https://polyhaven.com/a/studio_small_03) | Poly Haven | drei's `studio` preset uses this file ([drei][drei-env]) | CC0 |
| [Photo Studio 01](https://polyhaven.com/a/photo_studio_01) | Poly Haven | white, infinity cove, fluorescent | CC0 |

Tip: for silver paint, mix a sky-over-water HDRI with two or three `<Lightformer form="rect">` strips inside `<Environment>`. That gives Sony-ad style highlight bands ([drei Environment][drei-env], [drei Lightformer][drei-lightformer]).

---

## Model prep commands

Run these in a scratch folder, not in `public/` until done. Commands come from [gltfjsx README][gltfjsx-readme], [glTF-Transform CLI docs][gt-cli] and [CLI source][gt-cli-src].

```bash
# 1. Look first: triangle count, texture sizes, draw calls
npx @gltf-transform/cli@4.5.1 inspect xj220.glb

# 2a. Easiest: compressed GLB + typed R3F component in one step
#     keep names/meshes/materials so parts (e.g. Sony LCD) stay addressable
npx gltfjsx@6.5.3 xj220.glb --transform --types --keepnames \
  --keepmeshes --keepmaterials --resolution 2048
#     -> xj220-transformed.glb + Xj220.tsx

# 2b. Or with glTF-Transform directly (no simplify/join/flatten/palette)
npx @gltf-transform/cli@4.5.1 optimize xj220.glb xj220-opt.glb \
  --compress meshopt --texture-compress webp --texture-size 2048 \
  --simplify false --join false --flatten false --palette false
#     then generate only the component, without re-transforming:
npx gltfjsx@6.5.3 xj220-opt.glb --types --keepnames

# Single steps if needed
npx @gltf-transform/cli@4.5.1 resize in.glb out.glb --width 2048 --height 2048
npx @gltf-transform/cli@4.5.1 webp in.glb out.glb
npx @gltf-transform/cli@4.5.1 draco in.glb out.glb
```

Notes:
- For a local studio, compression is optional. The ~23–71k-triangle models load fine raw. Compress for the live hero.
- `resize` takes `--width` / `--height` as maximum texture size in pixels ([source][gt-cli-src]).

---

## Q6. Next.js App Router fit

- **R3F v9 requires React 19.** "@react-three/fiber@9 pairs with react@19" ([R3F install docs][r3f-install]). npm peer range is `react >=19 <19.4` ([npm][npm-r3f]). The latest React is 19.3.1, so the range is fine today. Watch it when React 19.4 lands.
- **drei 10** peers: `react ^19`, `@react-three/fiber ^9.0.0`, `three >=0.159` ([npm][npm-drei]).
- **Next 16.5.0** peers allow `react ^19.0.0` ([npm][npm-next]).
- **Old R3F v8 on Next 15 breaks.** It fails with `Cannot read properties of undefined (reading 'ReactCurrentOwner')` ([R3F #3446][r3f-3446], closed). Use v9.
- **`transpilePackages: ['three']`.** The R3F docs say Next "should work out of the box", but untranspiled three.js add-ons need this in `next.config` ([R3F install docs][r3f-install]).
- **`"use client"` + `dynamic(..., { ssr: false })`.** Next docs: "`ssr: false` option will only work for Client Components". Use it for libraries that read `window` or `document` when imported ([Next lazy-loading docs][next-lazy]). Put `<Canvas>` in a `"use client"` file, then load it from a client wrapper with `dynamic(() => import('./Studio'), { ssr: false })`.
- **Turbopack** is the default bundler in Next 16. `--webpack` opts out ([Next Turbopack docs][next-turbopack]). The Turbopack bugs I found are only in pre-releases: R3F v10 alpha's `/webgpu` entry ([R3F #3846][r3f-3846], closed) and drei v11 alpha's `/webgpu` entry ([drei #2764][drei-2764], closed). Stay on stable R3F 9 / drei 10. I found no open Turbopack issue for stable R3F 9 or drei 10.
- **Context loss:** one user reports that `useLoader` outside `<Suspense>` can cause WebGL context loss under Strict Mode's double mount in dev. The fix is to wrap model loading in `<Suspense>` ([R3F #3492 comment][r3f-3492]). This is a community report, not maintainer guidance.
- **Next 16 cache components:** one report of R3F breaking on back/forward navigation with `componentCache`. The reporter traced it to Next's `<Link>`, not R3F ([R3F #3595][r3f-3595]). It's not relevant to a one-page studio.
- **three-gpu-pathtracer in Next:** the WebGPU renderer needs R3F's async `gl` factory ([R3F Canvas docs][r3f-canvas]). Fit with Turbopack is **unverified**.
- **`<model-viewer>` in Next:** it must be imported client-side (it's a custom element using browser APIs, **unverified** beyond general web-component behaviour). The real blocker is its three.js peer pin (Q3).
- **threepipe in Next:** it documents `dynamic(..., { ssr: false })` and a Next starter ([README][threepipe-readme]), but the three.js fork rules it out alongside R3F.

---

## Open questions / unverified

1. **Path tracer convergence time** for a 2560px still: no source states one. Measure it with `renderTime` once released.
2. **When `three-gpu-pathtracer/r3f` will ship** in a tagged npm release. It's on `main` only as of 2026-12-02.
3. Whether drei's `<Environment>` works under `WebGPURenderer` with R3F 9 (needed if the tracer shares a canvas). Untested.
4. Whether exporting a WebGPU canvas with `toBlob()` right after `renderSample()` gives the finished image, or whether `renderTo()` (unreleased) plus a pixel readback is required. Untested.
5. The OIDN denoiser does not denoise alpha yet ([source][gpt-oidn]). Edges may be noisy on a transparent path-traced render without it.
6. The reflection-layer and shadow-layer methods in Q2 are my design from the cited APIs. No library documents them as a recipe. Prototype both before writing tickets.
7. The HDRI picks are by tags only. Check them by eye against the page scene.
8. `Shopify/screenshot-glb` licence: npm says MIT, but the repo has no LICENSE file.
9. Model licences (outside this research): the XJ220 and DSC-W1 are CC BY (credit needed). The R33 is CC BY-NC-SA (non-commercial, share-alike). Credit lines belong on the site.

---

## Sources

**npm registry** (read with `npm view <pkg> version time --json`, 2026-12-02)
- [npm-r3f]: https://www.npmjs.com/package/@react-three/fiber
- [npm-drei]: https://www.npmjs.com/package/@react-three/drei
- [npm-r3fgpt]: https://www.npmjs.com/package/@react-three/gpu-pathtracer
- [npm-mv]: https://www.npmjs.com/package/@google/model-viewer
- [npm-gltfjsx]: https://www.npmjs.com/package/gltfjsx
- [npm-threepipe]: https://www.npmjs.com/package/threepipe
- [npm-next]: https://www.npmjs.com/package/next
- https://www.npmjs.com/package/three-gpu-pathtracer · https://www.npmjs.com/package/three · https://www.npmjs.com/package/@gltf-transform/cli

**three.js**
- [three-renderer-docs]: https://threejs.org/docs/pages/WebGLRenderer.html
- [three-material]: https://threejs.org/docs/pages/Material.html
- [three-persp]: https://threejs.org/docs/pages/PerspectiveCamera.html
- [three-renderer-src]: https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js#L78-L81
- [three-tonemap-src]: https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js#L2405-L2422
- [three-mirror-src]: https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js#L1204
- [three-reflector-src]: https://github.com/mrdoob/three.js/blob/r187/examples/jsm/objects/Reflector.js
- [editor-render]: https://github.com/mrdoob/three.js/blob/r187/editor/js/Menubar.Render.js
- [editor-pt]: https://github.com/mrdoob/three.js/blob/r187/editor/js/Viewport.Pathtracer.js

**React Three Fiber / drei / pmndrs**
- [r3f-canvas]: https://github.com/pmndrs/react-three-fiber/blob/master/docs/API/canvas.mdx
- [r3f-install]: https://github.com/pmndrs/react-three-fiber/blob/master/docs/getting-started/installation.mdx
- [r3f-examples]: https://github.com/pmndrs/react-three-fiber/blob/master/docs/getting-started/examples.mdx
- [r3f-3446]: https://github.com/pmndrs/react-three-fiber/issues/3446
- [r3f-3492]: https://github.com/pmndrs/react-three-fiber/issues/3492
- [r3f-3595]: https://github.com/pmndrs/react-three-fiber/issues/3595
- [r3f-3846]: https://github.com/pmndrs/react-three-fiber/issues/3846
- [drei-stage]: https://github.com/pmndrs/drei/blob/master/docs/staging/stage.mdx
- [drei-env]: https://github.com/pmndrs/drei/blob/master/docs/staging/environment.mdx
- [drei-lightformer]: https://github.com/pmndrs/drei/blob/master/docs/staging/lightformer.mdx
- [drei-contact]: https://github.com/pmndrs/drei/blob/master/docs/staging/contact-shadows.mdx
- [drei-contact-src]: https://github.com/pmndrs/drei/blob/master/src/core/ContactShadows.tsx#L125-L144
- [drei-accum]: https://github.com/pmndrs/drei/blob/master/docs/staging/accumulative-shadows.mdx
- [drei-reflector]: https://github.com/pmndrs/drei/blob/master/docs/shaders/mesh-reflector-material.mdx
- [drei-reflector-src]: https://github.com/pmndrs/drei/blob/master/src/core/MeshReflectorMaterial.tsx#L64-L99
- [drei-usegltf]: https://github.com/pmndrs/drei/blob/master/docs/loaders/gltf-use-gltf.mdx
- [drei-2764]: https://github.com/pmndrs/drei/issues/2764
- [pmndrs-examples]: https://github.com/pmndrs/examples/tree/main/examples
- [r3fgpt-readme]: https://github.com/pmndrs/react-three-gpu-pathtracer#readme
- [gltfjsx-readme]: https://github.com/pmndrs/gltfjsx#readme

**three-gpu-pathtracer**
- [gpt-readme]: https://github.com/gkjohnson/three-gpu-pathtracer#readme
- [gpt-api]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/src/webgpu/API.md
- [gpt-r3f]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/src/r3f/README.md
- [gpt-changelog]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/CHANGELOG.md
- [gpt-rel]: https://github.com/gkjohnson/three-gpu-pathtracer/releases/tag/v0.0.28
- [gpt-bg]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/v0.0.28/src/webgpu/WebGPUPathTracer.js#L124-L150
- [gpt-matte]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/v0.0.28/src/webgpu/compute/PathTracerMegaKernel.js#L313-L318
- [gpt-oidn]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/v0.0.28/src/webgpu/denoise/OIDNDenoiser.js#L159

**model-viewer**
- [mv-docs]: https://modelviewer.dev/docs/ (source data: https://github.com/google/model-viewer/blob/master/packages/modelviewer.dev/data/docs.json)
- [mv-tobolb-src]: https://github.com/google/model-viewer/blob/v4.4.0/packages/model-viewer/src/model-viewer-base.ts#L508-L556
- [mv-renderer]: https://github.com/google/model-viewer/blob/v4.4.0/packages/model-viewer/src/three-components/Renderer.ts#L137-L149
- [mv-readme]: https://github.com/google/model-viewer/blob/v4.4.0/packages/model-viewer/README.md

**glTF-Transform**
- [gt-cli]: https://gltf-transform.dev/cli (source: https://github.com/donmccurdy/glTF-Transform/blob/main/packages/docs/src/lib/pages/cli.md)
- [gt-cli-src]: https://github.com/donmccurdy/glTF-Transform/blob/v4.5.1/packages/cli/src/cli.ts

**Other repos**
- [threepipe-readme]: https://github.com/repalash/threepipe#readme
- [sglb-readme]: https://github.com/Shopify/screenshot-glb#readme
- https://github.com/donmccurdy/three-gltf-viewer

**Next.js**
- [next-lazy]: https://nextjs.org/docs/app/guides/lazy-loading (source: https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/lazy-loading.mdx)
- [next-turbopack]: https://nextjs.org/docs/app/api-reference/turbopack (source: https://github.com/vercel/next.js/blob/canary/docs/01-app/03-api-reference/08-turbopack.mdx)

**Web platform specs**
- [webgl-spec]: https://registry.khronos.org/webgl/specs/latest/1.0/
- [html-toblob]: https://html.spec.whatwg.org/multipage/canvas.html#dom-canvas-toblob
- [mdn-canvas]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas
- [mdn-webgpu]: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API

**HDRI licences and data**
- [ph-license]: https://polyhaven.com/license
- [acg-license]: https://docs.ambientcg.com/license/
- Poly Haven API: https://api.polyhaven.com/assets?t=hdris · ambientCG API: https://ambientcg.com/api/v2/full_json?type=HDRI

[npm-r3f]: https://www.npmjs.com/package/@react-three/fiber
[npm-drei]: https://www.npmjs.com/package/@react-three/drei
[npm-r3fgpt]: https://www.npmjs.com/package/@react-three/gpu-pathtracer
[npm-mv]: https://www.npmjs.com/package/@google/model-viewer
[npm-gltfjsx]: https://www.npmjs.com/package/gltfjsx
[npm-threepipe]: https://www.npmjs.com/package/threepipe
[npm-next]: https://www.npmjs.com/package/next
[three-renderer-docs]: https://threejs.org/docs/pages/WebGLRenderer.html
[three-material]: https://threejs.org/docs/pages/Material.html
[three-persp]: https://threejs.org/docs/pages/PerspectiveCamera.html
[three-renderer-src]: https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js#L3723
[three-tonemap-src]: https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js#L2405-L2422
[three-mirror-src]: https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js#L1204
[three-reflector-src]: https://github.com/mrdoob/three.js/blob/r187/examples/jsm/objects/Reflector.js
[editor-render]: https://github.com/mrdoob/three.js/blob/r187/editor/js/Menubar.Render.js
[editor-pt]: https://github.com/mrdoob/three.js/blob/r187/editor/js/Viewport.Pathtracer.js
[r3f-canvas]: https://github.com/pmndrs/react-three-fiber/blob/master/docs/API/canvas.mdx
[r3f-install]: https://github.com/pmndrs/react-three-fiber/blob/master/docs/getting-started/installation.mdx
[r3f-examples]: https://github.com/pmndrs/react-three-fiber/blob/master/docs/getting-started/examples.mdx
[r3f-3446]: https://github.com/pmndrs/react-three-fiber/issues/3446
[r3f-3492]: https://github.com/pmndrs/react-three-fiber/issues/3492
[r3f-3595]: https://github.com/pmndrs/react-three-fiber/issues/3595
[r3f-3846]: https://github.com/pmndrs/react-three-fiber/issues/3846
[drei-stage]: https://github.com/pmndrs/drei/blob/master/docs/staging/stage.mdx
[drei-env]: https://github.com/pmndrs/drei/blob/master/docs/staging/environment.mdx
[drei-lightformer]: https://github.com/pmndrs/drei/blob/master/docs/staging/lightformer.mdx
[drei-contact]: https://github.com/pmndrs/drei/blob/master/docs/staging/contact-shadows.mdx
[drei-contact-src]: https://github.com/pmndrs/drei/blob/master/src/core/ContactShadows.tsx#L125-L144
[drei-contact-src-res]: https://github.com/pmndrs/drei/blob/master/src/core/ContactShadows.tsx#L36
[drei-accum]: https://github.com/pmndrs/drei/blob/master/docs/staging/accumulative-shadows.mdx
[drei-reflector]: https://github.com/pmndrs/drei/blob/master/docs/shaders/mesh-reflector-material.mdx
[drei-reflector-src]: https://github.com/pmndrs/drei/blob/master/src/core/MeshReflectorMaterial.tsx#L64-L99
[drei-usegltf]: https://github.com/pmndrs/drei/blob/master/docs/loaders/gltf-use-gltf.mdx
[drei-2764]: https://github.com/pmndrs/drei/issues/2764
[pmndrs-examples]: https://github.com/pmndrs/examples/tree/main/examples
[r3fgpt-readme]: https://github.com/pmndrs/react-three-gpu-pathtracer#readme
[gltfjsx-readme]: https://github.com/pmndrs/gltfjsx#readme
[gpt-readme]: https://github.com/gkjohnson/three-gpu-pathtracer#readme
[gpt-api]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/src/webgpu/API.md
[gpt-r3f]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/src/r3f/README.md
[gpt-changelog]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/main/CHANGELOG.md
[gpt-rel]: https://github.com/gkjohnson/three-gpu-pathtracer/releases/tag/v0.0.28
[gpt-bg]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/v0.0.28/src/webgpu/WebGPUPathTracer.js#L124-L150
[gpt-matte]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/v0.0.28/src/webgpu/compute/PathTracerMegaKernel.js#L313-L318
[gpt-oidn]: https://github.com/gkjohnson/three-gpu-pathtracer/blob/v0.0.28/src/webgpu/denoise/OIDNDenoiser.js#L159
[mv-docs]: https://modelviewer.dev/docs/
[mv-tobolb-src]: https://github.com/google/model-viewer/blob/v4.4.0/packages/model-viewer/src/model-viewer-base.ts#L508-L556
[mv-renderer]: https://github.com/google/model-viewer/blob/v4.4.0/packages/model-viewer/src/three-components/Renderer.ts#L137-L149
[mv-readme]: https://github.com/google/model-viewer/blob/v4.4.0/packages/model-viewer/README.md
[gt-cli]: https://gltf-transform.dev/cli
[gt-cli-src]: https://github.com/donmccurdy/glTF-Transform/blob/v4.5.1/packages/cli/src/cli.ts
[threepipe-readme]: https://github.com/repalash/threepipe#readme
[sglb-readme]: https://github.com/Shopify/screenshot-glb#readme
[next-lazy]: https://nextjs.org/docs/app/guides/lazy-loading
[next-turbopack]: https://nextjs.org/docs/app/api-reference/turbopack
[webgl-spec]: https://registry.khronos.org/webgl/specs/latest/1.0/
[html-toblob]: https://html.spec.whatwg.org/multipage/canvas.html#dom-canvas-toblob
[mdn-canvas]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas
[mdn-webgpu]: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
[ph-license]: https://polyhaven.com/license
[acg-license]: https://docs.ambientcg.com/license/
