<script>
  // Small overlay/dialog primitive: a scrim + a centered, theme-aware panel.
  // Pass a title and put content inside as children. Esc or a scrim click closes.
  let { title = "", onclose = () => {}, children } = $props();

  function onKey(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onclose();
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="overlay">
  <button class="scrim" aria-label="Close" tabindex="-1" onclick={onclose}></button>
  <div class="dialog" role="dialog" aria-modal="true" aria-label={title || "Dialog"}>
    {#if title}
      <div class="head">
        <span>{title}</span>
        <button class="x" aria-label="Close" onclick={onclose}>✕</button>
      </div>
    {/if}
    <div class="body">{@render children?.()}</div>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 16vh;
  }
  .scrim {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.28);
    border: none;
    margin: 0;
    padding: 0;
    cursor: default;
  }
  .dialog {
    position: relative;
    z-index: 1;
    width: min(440px, 88vw);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-dialog);
    animation: slide-up 120ms ease-out;
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-bottom: 1px solid var(--border);
    font-size: 13px;
    color: var(--text-strong);
  }
  .x {
    background: none;
    border: none;
    color: var(--text-faint);
    cursor: pointer;
    font-size: 13px;
    border-radius: 5px;
    width: 24px;
    height: 24px;
  }
  .x:hover {
    color: var(--text-strong);
    background: var(--bg-sunken);
  }
  .body {
    padding: 14px;
  }
</style>
