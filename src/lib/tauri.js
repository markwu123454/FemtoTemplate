// Thin wrapper around Tauri. Everything degrades gracefully in a plain browser
// (e.g. `npm run dev`) so the UI stays explorable without the desktop shell.
// Import from here rather than reaching for @tauri-apps/* directly, so the rest
// of the app never has to care whether it's running in Tauri or a browser.

export const isTauri =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

let _core, _app, _win, _updater, _process;
const core = async () => (_core ??= await import("@tauri-apps/api/core"));
const appApi = async () => (_app ??= await import("@tauri-apps/api/app"));
const win = async () => (_win ??= await import("@tauri-apps/api/window"));
const updater = async () => (_updater ??= await import("@tauri-apps/plugin-updater"));
const process = async () => (_process ??= await import("@tauri-apps/plugin-process"));

// ---- Config (config.json in the app config dir, via Rust) -------------------

export async function loadConfig() {
  if (!isTauri) return null;
  return (await core()).invoke("load_config");
}
export async function saveConfig(config) {
  if (!isTauri) return;
  await (await core()).invoke("save_config", { config });
}

// ---- Arbitrary UTF-8 text file IO (via Rust) --------------------------------

export async function readFile(path) {
  if (!isTauri) throw new Error("File reads require the desktop app.");
  return (await core()).invoke("read_file", { path });
}
export async function writeFile(path, contents) {
  if (!isTauri) throw new Error("File writes require the desktop app.");
  await (await core()).invoke("write_file", { path, contents });
}

// ---- App identity (About dialog, window title) ------------------------------

export async function appName() {
  if (!isTauri) return "__APP_NAME__";
  try {
    return await (await appApi()).getName();
  } catch {
    return "__APP_NAME__";
  }
}
export async function appVersion() {
  if (!isTauri) return "0.1.0";
  try {
    return await (await appApi()).getVersion();
  } catch {
    return "0.1.0";
  }
}

/** Set the native window title (updates document.title in the browser). */
export async function setWindowTitle(title) {
  if (!isTauri) {
    if (typeof document !== "undefined") document.title = title;
    return;
  }
  try {
    await (await win()).getCurrentWindow().setTitle(title);
  } catch {
    /* not permitted / no window; ignore */
  }
}

/** Close the current window. */
export async function closeWindow() {
  if (!isTauri) {
    window.close();
    return;
  }
  try {
    await (await win()).getCurrentWindow().close();
  } catch {
    /* ignore */
  }
}

/**
 * Open a URL in the user's default browser. Restricted to safe schemes since a
 * URL may originate from arbitrary content.
 * @returns {Promise<boolean>} whether the open was attempted
 */
export async function openExternal(url) {
  if (typeof url !== "string" || !/^(https?|mailto):/i.test(url)) return false;
  try {
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
  } catch {
    return false;
  }
}

/**
 * Check the GitHub "latest" release for a newer version. Resolves to null when
 * there's nothing new, we're not in the desktop app, or the check fails
 * (offline, no manifest). On success, resolves to { version, install() }.
 */
export async function checkForUpdate() {
  if (!isTauri) return null;
  let update;
  try {
    update = await (await updater()).check();
  } catch {
    return null; // offline, no manifest, signature mismatch, etc.
  }
  if (!update) return null;
  return {
    version: update.version,
    /** Download + install, then relaunch into the new version. */
    async install() {
      await update.downloadAndInstall();
      try {
        await (await process()).relaunch();
      } catch {
        /* installer/OS may already be handling the restart */
      }
    },
  };
}
