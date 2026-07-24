<script>
  // Generic desktop menu bar. Register sections/actions via the `menus` prop;
  // this component renders whatever you give it and owns no items itself.
  //
  //   menus: [{ label, items: [ Item ] }]
  //   Item:
  //     { label, shortcut?, action?, disabled?, checked?, title? }  — command / toggle
  //     { sep: true }                                               — a divider
  //     { label, submenu: [ Item ], emptyLabel? }                   — nested (one level)
  //
  // Classic behavior: click a top item to open it, slide across the bar to
  // switch menus, click anywhere else (or press Escape) to close.
  let { menus = [] } = $props();

  let openIndex = $state(-1);
  let openSubKey = $state(null);

  function toggle(i) {
    openIndex = openIndex === i ? -1 : i;
    openSubKey = null;
  }
  function hoverTop(i) {
    if (openIndex !== -1 && openIndex !== i) {
      openIndex = i;
      openSubKey = null;
    }
  }
  function close() {
    openIndex = -1;
    openSubKey = null;
  }
  function run(item) {
    if (!item || item.disabled || item.sep || item.submenu) return;
    close();
    item.action?.();
  }
  function onWindowClick(e) {
    if (openIndex === -1) return;
    if (!e.target.closest(".menubar")) close();
  }
  function onWindowKey(e) {
    if (e.key === "Escape") close();
  }
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKey} />

<div class="menubar" role="menubar">
  {#each menus as menu, i (menu.label)}
    <div class="top">
      <button
        class="top-btn"
        class:active={openIndex === i}
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={openIndex === i}
        onclick={(e) => { e.stopPropagation(); toggle(i); }}
        onmouseenter={() => hoverTop(i)}
      >{menu.label}</button>

      {#if openIndex === i}
        <div class="dropdown" role="menu">
          {#each menu.items as item, j (item.label ?? `sep-${j}`)}
            {#if item.sep}
              <div class="sep"></div>
            {:else if item.submenu}
              <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
              <div
                class="item has-sub"
                class:disabled={item.disabled}
                role="menuitem"
                tabindex="-1"
                onmouseenter={() => (openSubKey = item.label)}
              >
                <span class="check"></span>
                <span class="label">{item.label}</span>
                <span class="arrow">›</span>
                {#if openSubKey === item.label}
                  <div class="dropdown submenu" role="menu">
                    {#if !item.submenu.length}
                      <div class="empty">{item.emptyLabel ?? "Empty"}</div>
                    {:else}
                      {#each item.submenu as sub, k (sub.label ?? `sep-${k}`)}
                        {#if sub.sep}
                          <div class="sep"></div>
                        {:else}
                          <button
                            class="item"
                            role="menuitemradio"
                            aria-checked={!!sub.checked}
                            title={sub.title}
                            onclick={(e) => { e.stopPropagation(); run(sub); }}
                          >
                            <span class="check">{sub.checked ? "✓" : ""}</span>
                            <span class="label">{sub.label}</span>
                            {#if sub.shortcut}<span class="shortcut">{sub.shortcut}</span>{/if}
                          </button>
                        {/if}
                      {/each}
                    {/if}
                  </div>
                {/if}
              </div>
            {:else}
              <button
                class="item"
                class:disabled={item.disabled}
                disabled={item.disabled}
                role="menuitem"
                title={item.title}
                onclick={(e) => { e.stopPropagation(); run(item); }}
                onmouseenter={() => (openSubKey = null)}
              >
                <span class="check">{item.checked ? "✓" : ""}</span>
                <span class="label">{item.label}</span>
                {#if item.shortcut}<span class="shortcut">{item.shortcut}</span>{/if}
              </button>
            {/if}
          {/each}
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .menubar {
    display: flex;
    align-items: center;
    gap: 1px;
    height: 30px;
    padding: 0 4px;
    background: var(--bg);
    border-bottom: 1px solid var(--border);
  }
  .top {
    position: relative;
    height: 100%;
    display: flex;
    align-items: center;
  }
  .top-btn {
    height: 24px;
    padding: 0 10px;
    margin: 0 1px;
    display: inline-flex;
    align-items: center;
    font-family: var(--font-ui);
    font-size: var(--fs-chrome);
    color: var(--text-muted);
    background: transparent;
    border: none;
    border-radius: 5px;
    cursor: default;
    white-space: nowrap;
    user-select: none;
  }
  .top-btn:hover {
    color: var(--text-strong);
    background: var(--bg-sunken);
  }
  .top-btn.active {
    color: var(--text-strong);
    background: var(--accent-tint);
  }

  .dropdown {
    position: absolute;
    top: calc(100% + 3px);
    left: 0;
    z-index: 60;
    min-width: 210px;
    max-width: 460px;
    padding: 5px;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow-dialog);
    animation: slide-up 90ms ease-out;
  }
  .submenu {
    top: -6px;
    left: 100%;
    margin-left: 2px;
  }

  .item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    text-align: left;
    padding: 6px 10px 6px 6px;
    background: transparent;
    border: none;
    border-radius: 5px;
    color: var(--text);
    font-family: var(--font-ui);
    font-size: var(--fs-chrome);
    cursor: default;
    white-space: nowrap;
    position: relative;
  }
  .item:hover:not(.disabled) {
    background: var(--accent-tint);
    color: var(--text-strong);
  }
  .item.disabled {
    color: var(--text-faint);
    pointer-events: none;
  }
  .label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .shortcut {
    color: var(--text-faint);
    font-size: 11px;
    font-family: var(--font-mono);
    flex: none;
    padding-left: 18px;
  }
  .arrow {
    color: var(--text-faint);
    font-size: 12px;
  }
  .check {
    width: 14px;
    flex: none;
    text-align: center;
    color: var(--accent);
    font-size: 12px;
  }
  .sep {
    height: 1px;
    background: var(--border);
    margin: 5px 6px;
  }
  .empty {
    padding: 8px 10px;
    color: var(--text-faint);
    font-size: 12px;
  }
</style>
