const api = globalThis.browser || globalThis.chrome
const hints = {
  off: 'Fill the screen with the video playing on this page.',
  zoom: 'Zoom keeps the picture’s shape and trims the edges.',
  stretch: 'Stretch shows the whole picture, slightly reshaped.'
}
const buttons = [...document.querySelectorAll('[data-mode]')]
function show(mode) {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.mode === mode))
  document.getElementById('hint').textContent = hints[mode]
}
api.storage.local.get({ mode: 'off' }).then(s => show(s.mode))
for (const b of buttons) b.onclick = () => { api.storage.local.set({ mode: b.dataset.mode }); show(b.dataset.mode) }
