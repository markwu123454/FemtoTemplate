// Theme: system | light | dark, persisted in localStorage so the pre-paint
// script in index.html can apply it before first render (no flash). Theme is
// deliberately a frontend-only concern for that reason — it does not round-trip
// through the Rust config.

const KEY = "theme";

export function getTheme() {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function prefersDark() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

/** Resolve "system" to the actual OS scheme and stamp <html data-theme>. */
export function applyTheme(theme) {
  const dark = theme === "dark" || (theme === "system" && prefersDark());
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }
}

export function setTheme(theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable; a lost preference is harmless */
  }
  applyTheme(theme);
}

/**
 * Apply the saved theme and keep "system" live as the OS scheme flips. Returns
 * a cleanup fn. `onChange` (optional) fires on an OS flip so a reactive UI can
 * re-render if it needs to.
 */
export function initTheme(onChange) {
  applyTheme(getTheme());
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const handler = () => {
    if (getTheme() === "system") applyTheme("system");
    onChange?.();
  };
  mq.addEventListener("change", handler);
  return () => mq.removeEventListener("change", handler);
}
