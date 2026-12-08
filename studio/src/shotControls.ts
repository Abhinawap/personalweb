import { folder } from 'leva'
import { CROPS, HDRIS, MODELS, TONE_MAPPING } from './scene'

// Every value in this panel is the shot: saving writes all of it, loading sets all of it.
export const shotControls = {
  model: { value: 'xj220', options: Object.keys(MODELS) },
  stage: { value: 'water', options: ['water', 'alpha'] },
  crop: { value: 'wide', options: Object.keys(CROPS) },
  hdri: { value: 'blue_lagoon_4k', options: HDRIS },
  toneMapping: { value: 'AgX', options: Object.keys(TONE_MAPPING) },
  yaw: { value: 0, min: -180, max: 180, step: 1 },
  Camera: folder({
    camPos: { value: [5, 0.6, 5], step: 0.001 },
    target: { value: [0, 0.6, 0], step: 0.001 },
    fov: { value: 25, min: 3, max: 90, step: 0.1 },
    lensShift: { value: 0, min: -0.5, max: 0.5, step: 0.001 },
  }),
  Lighting: folder({
    hdriRotation: { value: 0, min: -180, max: 180, step: 1 },
    exposure: { value: 1, min: 0.1, max: 4, step: 0.01 },
    bgBlur: { value: 0, min: 0, max: 1, step: 0.01 },
  }),
  Water: folder({
    waterColor: '#0a3a44',
    waterF0: { value: 0.02, min: 0, max: 1, step: 0.01 },
    waterLevel: { value: 0.02, min: 0, max: 0.3, step: 0.001 },
  }),
  Shadow: folder({
    shadowOpacity: { value: 0.8, min: 0, max: 1, step: 0.01 },
    shadowBlur: { value: 2, min: 0, max: 10, step: 0.1 },
    shadowFar: { value: 1, min: 0.01, max: 5, step: 0.01 },
    shadowSize: { value: 8, min: 0.05, max: 20, step: 0.01 },
    shadowRes: { value: 1024, options: [512, 1024, 2048] },
  }),
  lcd: { value: '' }, // DSC-W1 screen image path, e.g. /lcd/mulegraph.png
}
