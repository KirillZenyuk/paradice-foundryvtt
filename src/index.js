import { registerSet } from './shared/register.js'
import { alienSet } from './sets/alien.js'
import { registerAncestralFont, registerAncestralSorcery } from './sets/ancestralSorcery.js'
import { archfeySet } from './sets/archfey.js'
import { dragonSet } from './sets/dragon.js'
import { dynastySet, registerDynastyFont } from './sets/dynasty.js'
import { gameMasterSet } from './sets/gameMaster.js'
import { hornedHammerSet } from './sets/hornedHammer.js'
import { starTreeSet } from './sets/starTree.js'
import { tentacleSet } from './sets/tentacle.js'
import { tridentSet } from './sets/trident.js'
import { waterElementSet } from './sets/waterElement.js'

const sets = [
  archfeySet,
  alienSet,
  dragonSet,
  gameMasterSet,
  dynastySet,
  hornedHammerSet,
  starTreeSet,
  tentacleSet,
  tridentSet,
  waterElementSet,
]

Hooks.once('init', registerAncestralFont)
Hooks.once('init', registerDynastyFont)

Hooks.on('diceSoNiceReady', (dice3d) => {
  for (const set of sets) {
    registerSet(dice3d, set)
  }
  registerAncestralSorcery(dice3d)
})
