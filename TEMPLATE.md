# Using this template

FemtoTemplate is a minimal starting point for a tiny, fast, local-first desktop
app — [Tauri 2](https://tauri.app) + [Svelte 5](https://svelte.dev) + [Vite](https://vitejs.dev).
It gives you the shared shell every app needs — dual-themed design tokens, a
generic menu bar + command palette, toasts, an About dialog, config persistence,
a thin backend, an auto-updater, and a GitHub release pipeline — and nothing
domain-specific. Drop your UI into the content slot in `src/App.svelte` and build.

> **Delete this file once your app is scaffolded** — `README.md` is your app's
> real README.

## Quick start

```bash
npm install
npm run app:dev      # desktop app (needs the Rust toolchain)
npm run dev          # or just the frontend in a browser at localhost:1420
```

`npm run dev` runs the UI in a plain browser — everything degrades gracefully
(via the `isTauri` guard) so you can iterate without compiling Rust.

## Make it your app

1. **Copy the template** — `npx degit <this-repo> my-app` (or clone and delete `.git`).
2. **Fill the rename tokens** (table below), then verify with the grep.
3. `npm install`, then `npm run icons` for a fresh placeholder icon.
4. **Rewrite `README.md`** — it ships as a skeleton in the shared house format;
   fill the `__APP_*__` placeholders and its commented sections (blurb, screenshot,
   Features, Scope, shortcuts). Add a `docs/screenshot.png`.
5. **Build your app** — delete the example menu items / palette actions you don't
   want in `src/App.svelte`, and replace the content slot with your UI.

### Rename tokens

Every place that needs your app's identity is a loud, greppable placeholder.

| Token | Fill with | Example |
| --- | --- | --- |
| `__APP_NAME__` | Display name (spaces/caps ok) | `My App` |
| `__APP_DESC__` | One-line description | `A tiny thing that does X` |
| `__APP_REPO_PATH__` | GitHub `owner/repo` | `you/my-app` |
| `femtotemplate` | Package/crate slug — **lowercase** | `myapp` |
| `com.femtotemplate.app` | Reverse-DNS bundle id (replace the whole value) | `com.you.myapp` |

Two are literal placeholders rather than `__…__` tokens because some config fields
are **validated at startup** and a raw token would crash the app before you rename
it: the bundle identifier rejects underscores, and npm / Cargo reject a slug with
uppercase or a leading underscore. For the same reason the repo is a *path* under
a hard-coded `https://github.com/` base, so the updater endpoint stays a valid URL
until you fill it. The internal Rust lib is `app_lib` and never needs renaming.

**Verify** (prints nothing when you're done):

```bash
grep -rniE "__app_|femtotemplate" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=target
```

## How it's meant to be edited

This is source you copy and edit, not a framework you configure. No options
objects, no override APIs — if you don't want something, delete it.

- **Menus / palette** — `MenuBar` and `CommandPalette` render whatever arrays you
  pass; register your own in `App.svelte`. The example File / View / Help menus
  (and the wired Help → GitHub / Check for Updates / About) are there to show the
  shape — trim or delete them.
- **Theming** — everything reads CSS custom properties from `styles.css`. Change
  `--accent` and the whole app reskins. Light/dark follow the OS + a manual
  override, applied before first paint (no flash).
- **Persistence** — theme lives in `localStorage` (so the pre-paint script can read
  it). Structured settings go through `load_config`/`save_config` in
  `src-tauri/src/lib.rs`; extend the `Config` struct, keeping serde defaults so old
  config files still load.

## Releases & auto-update

The updater is wired but needs your signing key before it can ship updates.

1. **Generate a signing key:** `npm run tauri signer generate -- -w ~/.tauri/myapp.key`
2. **Set the public key** in `src-tauri/tauri.conf.json` → `plugins.updater.pubkey`
   (replace the placeholder shipped with the template).
3. **Add the private key** as the `TAURI_SIGNING_PRIVATE_KEY` repo secret
   (GitHub → Settings → Secrets → Actions).
4. **Release:** `git tag v0.1.0 && git push --tags`. The workflow builds for
   Windows/macOS/Linux, signs, and publishes a draft release with installers and
   `latest.json`. Publish the draft and the in-app updater picks it up.

`npm run app:dev` works without any of this. `app:build` produces signed updater
artifacts, so it needs the signing key in your environment (or set
`bundle.createUpdaterArtifacts` to `false` for an unsigned local build).
