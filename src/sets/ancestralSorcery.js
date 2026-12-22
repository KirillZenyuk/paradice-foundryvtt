import { CATEGORY, MODULE_PATH } from '../shared/constants.js'
import { buildImageIconDice } from '../shared/factory.js'
import { registerSet } from '../shared/register.js'

const SYSTEM_ID = 'paradice-ancestral-sorcery'
const TEXTURE_ID = 'paradice-ancestral-opal'
const FONT = 'ParaDiceMetamorphous'
const FLAME = `${MODULE_PATH}/graphics/icons/ancestral-flame.png`
// The flame PNG uses the same fill as the digits so both receive the silver finish.
const INK_RGB = [79, 97, 115]
const INK = `#${INK_RGB.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`

const set = {
  id: SYSTEM_ID,
  name: 'ParaDice — Ancestral Sorcery',
  texture: {
    id: TEXTURE_ID,
    name: 'Smoky Blue Opal',
    composite: 'source-over',
    source: `${MODULE_PATH}/graphics/textures/ancestral-opal.png`,
    bump: `${MODULE_PATH}/graphics/textures/ancestral-opal-transmission.png`,
    material: 'frosted',
  },
  colorset: {
    name: SYSTEM_ID,
    description: 'Ancestral Sorcery',
    category: CATEGORY,
    background: '#a3cfe4',
    foreground: INK,
    outline: '#263d51',
    edge: '#90b6c8',
    texture: TEXTURE_ID,
    material: 'frosted',
    font: FONT,
    fontScale: {
      d2: 1.12,
      d4: 0.88,
      d6: 1.34,
      d8: 1.05,
      d10: 0.95,
      d12: 1.15,
      d20: 0.8,
      d100: 0.72,
      df: 2,
    },
  },
  dice: buildImageIconDice({
    system: SYSTEM_ID,
    perDie: {
      d20: { icon: FLAME, bumpMaps: [...Array(19).fill(''), FLAME] },
      // The native percentile preset keeps faces and results in tens.
      d100: { shape: null },
    },
  }),
}

export function registerAncestralFont() {
  CONFIG.fontDefinitions[FONT] = {
    editor: false,
    fonts: [{ urls: [`${MODULE_PATH}/fonts/metamorphous-regular.ttf`] }],
  }
}

export function registerAncestralSorcery(dice3d) {
  registerSet(dice3d, set)
  dice3d.DiceFactory?.systems?.get(SYSTEM_ID)?.registerProcessMaterialCallback?.(processOpalMaterial)
}

function processOpalMaterial(_diceType, material) {
  const data = material.userData.materialData
  if (data?.texture?.name !== TEXTURE_ID || data.material !== 'frosted' || data.isGhost) return

  // Dice So Nice derives surface normals and transmission from the same atlas.
  // Use only transmission so the veins sit inside a smooth surface.
  if (material.normalMap?.isCanvasTexture) material.normalMap.dispose()
  material.normalMap = null
  if (material.userData.advancedGlassMask) material.transmission = 0.8

  const canvas = material.map?.image
  const context = canvas?.getContext?.('2d')
  if (!context) return

  const atlas = context.getImageData(0, 0, canvas.width, canvas.height)
  const pixels = atlas.data
  const finish = material.isMeshStandardMaterial
    ? context.createImageData(canvas.width, canvas.height)
    : null
  const channels = finish?.data
  const [inkRed, inkGreen, inkBlue] = INK_RGB
  let seed = 173

  for (let i = 0; i < pixels.length; i += 4) {
    const isInk = pixels[i] === inkRed && pixels[i + 1] === inkGreen && pixels[i + 2] === inkBlue
    let grain = 0
    if (isInk) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      grain = seed >>> 24
      const pixel = i / 4
      const x = pixel % canvas.width
      const y = Math.floor(pixel / canvas.width)
      // Small clusters keep the flecks visible when the face texture is scaled down.
      const cluster = Math.imul(x >> 2, 374761393) ^ Math.imul(y >> 2, 668265263)
      const dust = Math.imul(cluster ^ (cluster >>> 13), 1274126177) >>> 24
      const silver = dust > 225 ? 174 + (grain >>> 3) : 108 + (dust >>> 3) + (grain >>> 3)
      pixels[i] = silver
      pixels[i + 1] = silver + 8
      pixels[i + 2] = silver + 16
    }
    if (channels) {
      // Three.js reads roughness from green and metalness from blue.
      channels[i + 1] = isInk ? 98 + (grain >>> 3) : 156
      channels[i + 2] = isInk ? 153 + (grain >>> 2) : 0
      channels[i + 3] = 255
    }
  }

  context.putImageData(atlas, 0, 0)
  material.map.needsUpdate = true
  if (finish) applyFinishMap(material, finish)
}

function applyFinishMap(material, finish) {
  const canvas = document.createElement('canvas')
  canvas.width = finish.width
  canvas.height = finish.height
  canvas.getContext('2d').putImageData(finish, 0, 0)

  const texture = new material.map.constructor(canvas)
  texture.flipY = material.map.flipY
  texture.anisotropy = material.map.anisotropy
  material.roughnessMap = material.metalnessMap = texture
  material.roughness = material.metalness = 1
  material.needsUpdate = true
  material.addEventListener('dispose', () => texture.dispose())
}
