import { MODULE_PATH, CATEGORY } from '../shared/constants.js'
import { buildImageIconDice } from '../shared/factory.js'

const SYSTEM_ID = 'paradice-gm-dynasty'
const ICON = `${MODULE_PATH}/graphics/icons/dynasty-crown.png`
const COMPACT_ICON = `${MODULE_PATH}/graphics/icons/dynasty-crown-compact.png`
const TEXTURE_ID = 'paradice-wine-melt'
const D10_FONT = 'DynastyDigits'

export function registerDynastyFont() {
  CONFIG.fontDefinitions[D10_FONT] = {
    editor: false,
    fonts: [{ urls: [`${MODULE_PATH}/fonts/dynasty-digits.woff2`] }],
  }
}

export const dynastySet = {
  id: SYSTEM_ID,
  name: 'ParaDice — Dynasty',
  texture: {
    id: TEXTURE_ID,
    name: 'Wine Melt',
    composite: 'source-over',
    source: `${MODULE_PATH}/graphics/textures/wine-melt.png`,
  },
  colorset: {
    name: 'paradice-dynasty',
    description: 'Dynasty',
    category: CATEGORY,
    background: '#522f3c',
    foreground: '#ffebc9',
    outline: '#321b23',
    edge: '#b57c69',
    texture: TEXTURE_ID,
    material: 'metal',
    font: 'MedievalSharp',
    fontScale: {
      d2: 1.15,
      d4: 0.85,
      d6: 1.55,
      d8: 1.05,
      d10: 0.95,
      d12: 1.25,
      d20: 0.93,
      d100: 0.75,
      df: 2.0,
    },
  },
  dice: buildImageIconDice({
    system: SYSTEM_ID,
    icon: ICON,
    perDie: {
      d8: { icon: COMPACT_ICON },
      // The shifted font compensates for the lower text anchor on the d10 geometry.
      d10: { icon: COMPACT_ICON, font: D10_FONT },
      d20: { icon: COMPACT_ICON },
      // Use the native percentile preset so Dice So Nice keeps its values in tens.
      d100: { shape: null, font: D10_FONT },
    },
  }),
}
