import { readFile, writeFile } from 'node:fs/promises'

const readJson = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), 'utf8'))
const modulePath = new URL('../module.json', import.meta.url)
const [{ version }, lock, manifest] = await Promise.all([
  readJson('package.json'),
  readJson('package-lock.json'),
  readJson('module.json'),
])

if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
  throw new Error(`Expected a release version in package.json, got ${version}`)
}
if (lock.version !== version || lock.packages[''].version !== version) {
  throw new Error('package-lock.json and package.json have different versions')
}

const download = new URL(`../../download/${version}/paradice-foundryvtt.zip`, manifest.manifest).href

if (process.argv.includes('--check')) {
  if (manifest.version !== version || manifest.download !== download) {
    throw new Error('module.json is out of sync. Run node scripts/version.js and commit the updated manifest.')
  }
} else {
  manifest.version = version
  manifest.download = download
  await writeFile(modulePath, `${JSON.stringify(manifest, null, 2)}\n`)
}

console.log(version)
