<!-- New to this template? Read TEMPLATE.md first (scaffolding + rename tokens), then delete it.
     Fill every __APP_*__ / femtotemplate placeholder below and the <!-- commented --> sections. -->
<div align="center">

# __APP_NAME__

**__APP_DESC__**

[![Release](https://img.shields.io/github/v/release/__APP_REPO_PATH__?sort=semver)](https://github.com/__APP_REPO_PATH__/releases)
[![Downloads](https://img.shields.io/github/downloads/__APP_REPO_PATH__/total)](https://github.com/__APP_REPO_PATH__/releases)
[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0a7bbb)](https://github.com/__APP_REPO_PATH__/releases)
[![Built with Tauri](https://img.shields.io/badge/built%20with-Tauri%202-24C8DB?logo=tauri&logoColor=white)](https://tauri.app)

<!-- One or two sentences: what the app is and the everyday job it does. -->
A one-line description of what the app does and who it's for.

<br>

<img src="docs/screenshot.png" width="900" alt="Describe the screenshot for accessibility.">

</div>

---

<!-- A short positioning paragraph: what this is built for — and, if useful, what it is deliberately NOT for. -->

## Download & install

Grab the latest build for your OS from the
[**Releases**](https://github.com/__APP_REPO_PATH__/releases) page:

| Platform    | File                                | What it is                                                      |
|-------------|-------------------------------------|-----------------------------------------------------------------|
| **Windows** | `__APP_NAME___x.y.z_x64-setup.exe`  | NSIS installer — **recommended**                                |
| **Windows** | `__APP_NAME___x.y.z_x64_en-US.msi`  | MSI installer — for managed / enterprise deployment             |
| **macOS**   | `__APP_NAME___x.y.z_universal.dmg`  | Disk image, universal (Intel + Apple Silicon) — **recommended** |
| **macOS**   | `__APP_NAME___universal.app.tar.gz` | `.app` bundle tarball (also used by the auto-updater)           |
| **Linux**   | `__APP_NAME___x.y.z_amd64.AppImage` | Portable — runs on most distros, no install — **recommended**   |
| **Linux**   | `__APP_NAME___x.y.z_amd64.deb`      | Debian / Ubuntu package                                         |
| **Linux**   | `__APP_NAME__-x.y.z-1.x86_64.rpm`   | Fedora / RHEL / openSUSE package                                |

The `.sig` files and `latest.json` alongside them are for the built-in
auto-updater, you don't need to download those.

The app isn't code-signed on any platform, so each OS shows a first-run warning:

- **Windows** — SmartScreen may warn; click **More info → Run anyway**. Needs the
  WebView2 runtime, which ships with current Windows.
- **macOS** — Gatekeeper blocks unsigned apps: **right-click the app → Open** the
  first time (or run `xattr -dr com.apple.quarantine "/Applications/__APP_NAME__.app"`).
- **Linux** — for the AppImage, `chmod +x __APP_NAME__*.AppImage` then run it; install
  the `.deb` with `sudo apt install ./__APP_NAME__*.deb` or the `.rpm` with
  `sudo dnf install ./__APP_NAME__*.rpm`.

## Features

<!-- One bullet per feature: a bold lead-in, then what it does and why it matters. -->
- **Feature** — what it does and why it matters.
- **Feature** — …

## Scope

<!-- What the app is optimized for, and the deliberate omissions that keep it small and fast. -->

## Keyboard shortcuts

| Action          | Shortcut   |
|-----------------|------------|
| Command palette | `Ctrl/⌘-K` |
<!-- Add your app's shortcuts here. -->

## Stack

| Layer | Choice                                                       |
|-------|--------------------------------------------------------------|
| Shell | [Tauri 2](https://tauri.app) (Rust backend, OS webview)      |
| UI    | [Svelte 5](https://svelte.dev) + [Vite](https://vite.dev)    |

The result is a few-MB binary that launches almost instantly.

## Build from source

Prerequisites: [Node.js](https://nodejs.org) 18+, the
[Rust toolchain](https://rustup.rs), and the platform dependencies from the
[Tauri prerequisites](https://tauri.app/start/prerequisites/). On Windows that
means the Visual Studio C++ Build Tools and the WebView2 runtime (bundled with
current Windows).

```bash
git clone https://github.com/__APP_REPO_PATH__
cd <repo>
npm install          # install frontend dependencies

npm run app:dev      # run the desktop app with hot reload
npm run app:build    # produce an optimized installer + binary

npm run dev          # run just the frontend in a browser
npm run build        # build just the frontend bundle
```

`npm run app:build` writes the binary and installers under
`src-tauri/target/release/` and `src-tauri/target/release/bundle/`.

### Where things live

```
src/                      Frontend (Svelte)
  App.svelte              Shell: menu bar, content slot, status bar
  styles.css              Design tokens (light / dark)
  lib/
    MenuBar.svelte        Generic menu bar (you register the items)
    CommandPalette.svelte Generic command palette (Ctrl/⌘-K)
    Dialog.svelte         Overlay / dialog primitive
    toasts.svelte.js      pushToast(text, kind)
    theme.js              system / light / dark, persisted, live
    tauri.js              Bridge to the backend (degrades in a browser)
src-tauri/                Backend (Rust / Tauri)
  src/lib.rs              Commands: config load/save + atomic file IO
  tauri.conf.json         Window, bundle, and updater config
  capabilities/           Tauri permission grants for the main window
```

## License

[GNU Affero General Public License v3.0 or later](LICENSE) © Mark Wu.
