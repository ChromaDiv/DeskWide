// Safari's own extension shortcuts (manifest "commands"): work even when the page swallows key presses.
const api = globalThis.browser || globalThis.chrome
api.commands.onCommand.addListener(async name => {
  const { mode, at } = await api.storage.local.get({ mode: 'off', at: 0 })
  if (Date.now() - at < 300) return  // the page's own key listener already toggled for this press
  api.storage.local.set({ mode: mode === name ? 'off' : name, at: Date.now() })
})
