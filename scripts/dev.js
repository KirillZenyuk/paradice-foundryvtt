import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fse from 'fs-extra'

const root = await fse.realpath(fileURLToPath(new URL('../', import.meta.url)))
const home = os.homedir()
const localData = path.join(home, 'AppData', 'Local', 'FoundryVTT')
const redirectedData = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'FoundryVTT')
const defaultData = {
  win32: redirectedData && await fse.pathExists(redirectedData) ? redirectedData : localData,
  darwin: path.join(home, 'Library', 'Application Support', 'FoundryVTT'),
}[process.platform] ?? path.join(process.env.XDG_DATA_HOME || path.join(home, '.local', 'share'), 'FoundryVTT')
const optionsPath = path.join(defaultData, 'Config', 'options.json')
const explicitData = process.env.PARADICE_FOUNDRY_DATA
const options = !explicitData && await fse.pathExists(optionsPath) ? await fse.readJson(optionsPath) : {}
const dataRoot = path.resolve(explicitData || options.dataPath || defaultData)
const modulesPath = path.join(dataRoot, 'Data', 'modules')

if (!(await fse.pathExists(modulesPath))) {
  throw new Error(`Foundry modules directory not found at ${modulesPath}. Set PARADICE_FOUNDRY_DATA to the Foundry user data directory.`)
}

const modules = await fse.realpath(modulesPath)
const target = path.join(modules, 'paradice')
const entry = await fse.lstat(target).catch((error) => {
  if (error.code !== 'ENOENT') throw error
  return null
})

if (entry?.isSymbolicLink()) {
  const linkedRoot = await fse.realpath(target)
  if (path.relative(root, linkedRoot)) {
    throw new Error(`${target} points to a different checkout: ${linkedRoot}`)
  }
  console.log(`ParaDice is linked to this checkout: ${target}`)
} else if (process.argv.includes('--link')) {
  let backup
  if (entry) {
    if (!entry.isDirectory()) throw new Error(`Expected a module directory at ${target}`)
    const backupRoot = path.join(await fse.realpath(dataRoot), 'paradice-dev-backups')
    await fse.ensureDir(backupRoot)
    if (path.relative(backupRoot, await fse.realpath(backupRoot))) {
      throw new Error(`Refusing to move the module through a redirected backup directory: ${backupRoot}`)
    }
    backup = path.join(await fse.mkdtemp(path.join(backupRoot, 'install-')), 'paradice')
    await fse.rename(target, backup)
  }

  try {
    await fse.symlink(root, target, process.platform === 'win32' ? 'junction' : 'dir')
  } catch (error) {
    if (backup) {
      try {
        await fse.rename(backup, target)
      } catch {
        throw new Error(`Could not create the link or restore the original module. The backup is at ${backup}`, { cause: error })
      }
    }
    throw error
  }

  console.log(`Linked ${target} to ${root}`)
  if (backup) console.log(`Previous installation saved at ${backup}`)
} else {
  await fse.ensureDir(target)
  for (const name of ['module.json', 'style.css', 'dist', 'graphics', 'fonts']) {
    const source = path.join(root, name)
    if (await fse.pathExists(source)) {
      await fse.copy(source, path.join(target, name), { overwrite: true })
    }
  }
  console.log(`Synced to ${target}`)
}
