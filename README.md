# FoundryVTT ParaDice module for Dice So Nice

This is a Dice So Nice FoundryVTT module expansion. This module adds new custom dice presets and themes.

## Installation

1. Open **Add-on Modules** in the Foundry VTT setup screen.
2. Choose **Install Module** and use the [latest release manifest](https://github.com/KirillZenyuk/paradice-foundryvtt/releases/latest/download/module.json).
3. Use **Check Update** in Foundry VTT for future releases.

## Local development

Run `npm run dev` to build ParaDice, link the checkout under Foundry's `Data/modules`, and watch source files for changes. Reload the Foundry client after a rebuild. Restart the local Foundry server when testing a change to the module manifest.

The script uses the user data location from Foundry's `options.json`. Set `PARADICE_FOUNDRY_DATA` to the Foundry user data directory to override it. The first run saves an existing installation under `paradice-dev-backups` in that directory. Use `npm run dev:link` to build and set up the link without keeping a watcher running.

## Publishing

To prepare a new version, run `npm version patch --no-git-tag-version` (or use `minor` or `major`), then commit the version files and push to `master`. GitHub Actions creates the version tag and publishes both `module.json` and the ZIP when the version is newer than the existing releases.

Foundry's update URL points to the latest published manifest. The manifest in turn references the ZIP from its own release. If a previous installation uses the old, version-specific manifest URL, use the [latest release manifest](https://github.com/KirillZenyuk/paradice-foundryvtt/releases/latest/download/module.json) for the next update.
