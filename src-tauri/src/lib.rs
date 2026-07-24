// Minimal local-first backend for a Tauri desktop app.
//
// This is the baseline every app needs and nothing domain-specific:
//   * load_config / save_config — a serde-defaulted Config in the app config dir
//   * read_file / write_file    — UTF-8 text IO at an absolute path (atomic)
//
// Everything here is meant to be edited: extend `Config`, add commands, delete
// what you don't use.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::Manager;

// ---------------------------------------------------------------------------
// Persisted config
// ---------------------------------------------------------------------------

/// App settings, stored as JSON in the OS app-config dir. Every field carries a
/// serde default so a config written by an older build still loads cleanly —
/// keep that property as you add fields.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Config {
    /// Example setting — replace with your own. (Theme lives in the frontend's
    /// localStorage so it can be applied before first paint; see
    /// src/lib/theme.js — it deliberately does NOT round-trip through here.)
    #[serde(default = "default_greeting")]
    greeting: String,
}

fn default_greeting() -> String {
    "Hello from the Rust backend".to_string()
}

impl Default for Config {
    fn default() -> Self {
        Config {
            greeting: default_greeting(),
        }
    }
}

fn config_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| format!("cannot resolve app config dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("cannot create config dir: {e}"))?;
    Ok(dir.join("config.json"))
}

#[tauri::command]
fn load_config(app: tauri::AppHandle) -> Result<Config, String> {
    let path = config_path(&app)?;
    if !path.exists() {
        let cfg = Config::default();
        save_config(app.clone(), cfg.clone())?;
        return Ok(cfg);
    }
    let raw = fs::read_to_string(&path).map_err(|e| format!("cannot read config: {e}"))?;
    serde_json::from_str(&raw).map_err(|e| format!("cannot parse config: {e}"))
}

#[tauri::command]
fn save_config(app: tauri::AppHandle, config: Config) -> Result<(), String> {
    let path = config_path(&app)?;
    let json =
        serde_json::to_string_pretty(&config).map_err(|e| format!("cannot serialize config: {e}"))?;
    atomic_write(&path, json.as_bytes())
}

// ---------------------------------------------------------------------------
// Text file IO
// ---------------------------------------------------------------------------

/// Read a UTF-8 text file from any absolute path.
#[tauri::command]
fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

/// Write a UTF-8 text file to any absolute path, creating parent dirs first.
#[tauri::command]
fn write_file(path: String, contents: String) -> Result<(), String> {
    atomic_write(Path::new(&path), contents.as_bytes())
}

/// Write to a temp file then rename over the target, so a crash mid-write never
/// leaves a half-written (corrupt) file behind.
fn atomic_write(path: &Path, bytes: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("cannot create dir: {e}"))?;
    }
    let tmp = path.with_extension("tmp");
    {
        let mut f = fs::File::create(&tmp).map_err(|e| format!("cannot open temp file: {e}"))?;
        f.write_all(bytes)
            .map_err(|e| format!("cannot write temp file: {e}"))?;
        f.flush().map_err(|e| format!("cannot flush temp file: {e}"))?;
    }
    fs::rename(&tmp, path).map_err(|e| format!("cannot finalize file: {e}"))?;
    Ok(())
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default();

    // Desktop-only plugins. single-instance MUST be registered first so a second
    // launch focuses the existing window instead of opening a duplicate.
    #[cfg(desktop)]
    {
        builder = builder
            .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.set_focus();
                }
            }))
            .plugin(tauri_plugin_window_state::Builder::default().build())
            .plugin(tauri_plugin_updater::Builder::new().build())
            .plugin(tauri_plugin_process::init());
    }

    builder
        .invoke_handler(tauri::generate_handler![
            load_config,
            save_config,
            read_file,
            write_file
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
