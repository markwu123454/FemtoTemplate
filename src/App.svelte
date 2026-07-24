<script>
  // App shell: menu bar / content / status bar, with toasts, a command palette,
  // and a wired Help menu. Everything here is example code — the menu items, the
  // palette actions, the content block. Delete what you don't need and drop your
  // app into the content slot.
  import MenuBar from "./lib/MenuBar.svelte";
  import CommandPalette from "./lib/CommandPalette.svelte";
  import Dialog from "./lib/Dialog.svelte";
  import { toasts, pushToast } from "./lib/toasts.svelte.js";
  import { getTheme, setTheme, initTheme } from "./lib/theme.js";
  import {
    isTauri,
    openExternal,
    checkForUpdate,
    appName,
    appVersion,
    loadConfig,
    closeWindow,
  } from "./lib/tauri.js";

  const REPO_URL = "https://github.com/__APP_REPO_PATH__";

  let theme = $state(getTheme());
  let showPalette = $state(false);
  let showAbout = $state(false);
  let name = $state("__APP_NAME__");
  let version = $state("0.1.0");
  let greeting = $state(""); // demonstrates the config.json round-trip

  // Apply the saved theme and keep "system" live as the OS scheme flips.
  $effect(() => initTheme());

  // Load app identity + persisted config once.
  $effect(() => {
    (async () => {
      name = await appName();
      version = await appVersion();
      const cfg = await loadConfig();
      if (cfg?.greeting) greeting = cfg.greeting;
    })();
  });

  function chooseTheme(t) {
    theme = t;
    setTheme(t);
  }
  function nextTheme(t) {
    return t === "system" ? "light" : t === "light" ? "dark" : "system";
  }

  async function doCheckUpdate() {
    if (!isTauri) {
      pushToast("Auto-update runs in the desktop app.");
      return;
    }
    pushToast("Checking for updates…");
    const u = await checkForUpdate();
    if (!u) {
      pushToast("You're up to date.");
      return;
    }
    pushToast(`Update ${u.version} found — installing…`);
    try {
      await u.install();
    } catch {
      pushToast("Update failed.", "err");
    }
  }

  // Menu model — a couple of example sections plus a wired Help menu. The bar
  // itself owns nothing; this is where an app registers its commands.
  const menus = $derived([
    {
      label: "File",
      items: [
        { label: "Preferences…", shortcut: "Ctrl+,", action: () => pushToast("Wire up preferences here.") },
        { sep: true },
        { label: "Quit", shortcut: "Ctrl+Q", action: closeWindow },
      ],
    },
    {
      label: "View",
      items: [
        { label: "Command Palette…", shortcut: "Ctrl+K", action: () => (showPalette = true) },
        { sep: true },
        {
          label: "Theme",
          submenu: ["system", "light", "dark"].map((t) => ({
            label: t[0].toUpperCase() + t.slice(1),
            checked: theme === t,
            action: () => chooseTheme(t),
          })),
        },
      ],
    },
    {
      // Wired and ready. Delete any row (or the whole menu) you don't want.
      label: "Help",
      items: [
        { label: "GitHub", action: () => openExternal(REPO_URL) },
        { label: "Check for Updates…", action: doCheckUpdate },
        { sep: true },
        { label: `About ${name}`, action: () => (showAbout = true) },
      ],
    },
  ]);

  // The same actions, reachable from the palette (Ctrl+K).
  const paletteActions = $derived([
    { label: "Command Palette", hint: "Ctrl+K", run: () => (showPalette = true) },
    { label: `Theme: ${theme}`, hint: "cycle", run: () => chooseTheme(nextTheme(theme)) },
    { label: "Check for Updates", run: doCheckUpdate },
    { label: "Open GitHub", run: () => openExternal(REPO_URL) },
    { label: `About ${name}`, run: () => (showAbout = true) },
  ]);

  function onKey(e) {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "k") {
      e.preventDefault();
      showPalette = !showPalette;
    } else if (e.key === "Escape") {
      if (showPalette) showPalette = false;
      else if (showAbout) showAbout = false;
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="shell">
  <MenuBar {menus} />

  <!-- ===== CONTENT SLOT — replace this whole <main> with your app ===== -->
  <main class="content">
    <div class="placeholder">
      <h1>{name}</h1>
      <p class="mono sub">Your app goes here.</p>
      {#if greeting}<p class="mono hint">config.json → “{greeting}”</p>{/if}
      <p class="hint">Press <kbd>Ctrl</kbd><kbd>K</kbd> for the command palette.</p>
    </div>
  </main>

  <!-- ===== STATUS BAR ===== -->
  <footer class="statusbar mono">
    <span class="strong">{name}</span>
    <span class="sep">·</span>
    <span>v{version}</span>
    <span class="spacer"></span>
    <span class="muted">{isTauri ? "desktop" : "preview"}</span>
  </footer>
</div>

<!-- ===== TOASTS ===== -->
<div class="toasts">
  {#each toasts as t (t.id)}
    <div class="toast" class:err={t.kind === "err"}>{t.text}</div>
  {/each}
</div>

{#if showPalette}
  <CommandPalette actions={paletteActions} onclose={() => (showPalette = false)} />
{/if}

{#if showAbout}
  <Dialog title={`About ${name}`} onclose={() => (showAbout = false)}>
    <p class="about-name">{name} <span class="mono muted">v{version}</span></p>
    <p class="about-desc">__APP_DESC__</p>
    <button class="link" onclick={() => openExternal(REPO_URL)}>View on GitHub</button>
  </Dialog>
{/if}

<style>
  .shell {
    display: grid;
    grid-template-rows: auto 1fr var(--band-bottom);
    height: 100%;
  }

  /* ---- Content slot ---- */
  .content {
    overflow: auto;
    background: var(--bg);
    display: grid;
    place-items: center;
  }
  .placeholder {
    text-align: center;
    padding: 24px;
  }
  .placeholder h1 {
    margin: 0 0 6px;
    color: var(--text-strong);
    font-size: 22px;
    font-weight: 600;
  }
  .sub {
    color: var(--text-muted);
    margin: 0 0 14px;
  }
  .hint {
    font-size: 12px;
    color: var(--text-faint);
    margin: 6px 0 0;
  }
  kbd {
    font-family: var(--font-mono);
    font-size: 11px;
    border: 1px solid var(--border-strong);
    border-bottom-width: 2px;
    border-radius: 4px;
    padding: 1px 5px;
    margin: 0 1px;
    color: var(--text-muted);
  }

  /* ---- Status bar ---- */
  .statusbar {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    border-top: 1px solid var(--border);
    background: var(--bg);
    font-size: 11px;
    color: var(--text-muted);
  }
  .statusbar .strong {
    color: var(--text);
  }
  .sep {
    color: var(--text-faint);
  }
  .spacer {
    flex: 1;
  }
  .muted {
    color: var(--text-faint);
  }

  /* ---- Toasts ---- */
  .toasts {
    position: fixed;
    bottom: calc(var(--band-bottom) + 12px);
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
    z-index: 60;
    pointer-events: none;
  }
  .toast {
    background: var(--bg-elevated);
    border: 1px solid var(--border-strong);
    border-left: 3px solid var(--ok);
    border-radius: 6px;
    padding: 7px 12px;
    font-size: 12px;
    color: var(--text-strong);
    box-shadow: var(--shadow-dialog);
    animation: slide-up 160ms ease-out;
    max-width: 80vw;
  }
  .toast.err {
    border-left-color: var(--err);
  }

  /* ---- About dialog ---- */
  .about-name {
    font-size: 15px;
    color: var(--text-strong);
    margin: 0 0 6px;
  }
  .about-desc {
    font-size: 13px;
    color: var(--text-muted);
    margin: 0 0 12px;
  }
  .link {
    background: none;
    border: none;
    color: var(--accent);
    cursor: pointer;
    font-size: 13px;
    padding: 0;
    text-decoration: underline;
  }
</style>
