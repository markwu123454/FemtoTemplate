<script>
  // Generic command palette. Register actions via the `actions` prop; this owns
  // no commands itself.
  //   actions: [{ label, hint?, run }]
  // Type to filter, Enter runs the first match, Esc closes.
  let { actions = [], onclose = () => {} } = $props();

  let query = $state("");
  let inputEl;

  const filtered = $derived(
    actions.filter((a) => a.label.toLowerCase().includes(query.trim().toLowerCase()))
  );

  $effect(() => {
    inputEl?.focus();
  });

  function run(a) {
    onclose();
    a.run();
  }
  function onKey(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      onclose();
    } else if (e.key === "Enter" && filtered[0]) {
      e.preventDefault();
      run(filtered[0]);
    }
  }
</script>

<div class="root">
  <button class="scrim" aria-label="Close command palette" tabindex="-1" onclick={onclose}></button>
  <div class="palette" role="dialog" aria-modal="true" aria-label="Command palette">
    <input
      class="input"
      placeholder="Type a command…"
      bind:value={query}
      bind:this={inputEl}
      onkeydown={onKey}
    />
    <div class="list">
      {#each filtered as a (a.label)}
        <button class="row" onclick={() => run(a)}>
          <span>{a.label}</span>
          {#if a.hint}<span class="mono hint">{a.hint}</span>{/if}
        </button>
      {:else}
        <div class="empty">No matching commands</div>
      {/each}
    </div>
  </div>
</div>

<style>
  .root {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 12vh;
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
  .palette {
    position: relative;
    z-index: 1;
    width: min(460px, 88vw);
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-dialog);
    overflow: hidden;
    animation: slide-up 120ms ease-out;
  }
  .input {
    width: 100%;
    box-sizing: border-box;
    padding: 12px 14px;
    border: none;
    border-bottom: 1px solid var(--border);
    background: transparent;
    color: var(--text-strong);
    font-family: var(--font-ui);
    font-size: 14px;
    outline: none;
  }
  .list {
    max-height: 320px;
    overflow-y: auto;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    background: none;
    border: none;
    border-bottom: 1px solid var(--border);
    padding: 10px 14px;
    cursor: pointer;
    color: var(--text);
    text-align: left;
    font-size: 13px;
  }
  .row:last-child {
    border-bottom: none;
  }
  .row:hover {
    background: var(--accent-tint);
    color: var(--text-strong);
  }
  .hint {
    color: var(--text-faint);
    font-size: 11px;
  }
  .empty {
    padding: 14px;
    color: var(--text-faint);
    font-size: 13px;
  }
</style>
