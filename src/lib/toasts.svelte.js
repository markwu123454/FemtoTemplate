// Transient, non-blocking feedback. Render `toasts` somewhere once (App.svelte
// does), then call pushToast(text, kind) from anywhere. kind: "ok" | "err".

let seq = 0;

export const toasts = $state([]);

export function pushToast(text, kind = "ok") {
  const id = ++seq;
  toasts.push({ id, text, kind });
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id);
    if (i !== -1) toasts.splice(i, 1);
  }, 3200);
}
