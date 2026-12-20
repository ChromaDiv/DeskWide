// DeskWide: scales the main video so it fills its player (Zoom keeps shape and crops, Stretch fills exactly).
const api = globalThis.browser || globalThis.chrome
let mode = 'off'   // 'off' | 'zoom' | 'stretch'
let extra = 1      // manual zoom from ⌥ + scroll
const touched = new Set()
const shift = new WeakMap()   // video -> [dx, dy] we applied

function mainVideo() {
  let best = null, area = 0
  for (const v of document.querySelectorAll('video')) {
    const a = v.offsetWidth * v.offsetHeight
    if (v.readyState > 0 && a > area) { best = v; area = a }
  }
  return best
}

function clear(v) {
  shift.delete(v)
  for (const p of ['scale', 'translate', 'transition', 'backface-visibility', '-webkit-backface-visibility']) v.style.removeProperty(p)
  touched.delete(v)
}

// Pure maths, kept separate so it can be checked: element box, video size, target box -> scale x/y.
function scales(boxW, boxH, vidW, vidH, targetW, targetH, how) {
  const a = vidW / vidH
  let cw = boxW, ch = boxW / a                       // picture as the browser draws it (object-fit: contain)
  if (ch > boxH) { ch = boxH; cw = boxH * a }
  let sx = targetW / cw, sy = targetH / ch
  if (how === 'zoom') sx = sy = Math.max(sx, sy)
  return [sx, sy]
}

// The box the picture should fill: the viewport in full screen, otherwise the nearest clipping ancestor
// that is larger than the video (Netflix and YouTube size the <video> to the picture inside a bigger player).
function targetBox(v, w, h) {
  if (document.fullscreenElement || document.webkitFullscreenElement) return { left: 0, top: 0, width: innerWidth, height: innerHeight }
  let el = v.parentElement
  for (let i = 0; el && i < 8; i++, el = el.parentElement) {
    const aw = el.clientWidth, ah = el.clientHeight
    if (aw * ah > innerWidth * innerHeight * 1.05) break        // walked past the player
    const o = getComputedStyle(el)
    if ((aw > w + 1 || ah > h + 1) && /hidden|clip/.test(o.overflow + o.overflowX + o.overflowY)) {
      const r = el.getBoundingClientRect()
      return { left: r.left + el.clientLeft, top: r.top + el.clientTop, width: aw, height: ah }
    }
  }
  return null
}

function apply(fast) {
  const v = mainVideo()
  const on = mode !== 'off' || extra !== 1   // scroll zoom works even with no mode chosen
  for (const t of [...touched]) if (t !== v || !t.isConnected || !on) clear(t)
  if (!v || !on || !v.videoWidth) return
  const w = v.offsetWidth, h = v.offsetHeight   // layout size: unlike getBoundingClientRect it ignores our own transform
  // Where the video's centre is without our shift (scaling about the centre doesn't move it; our translate does).
  const r = v.getBoundingClientRect(), [px, py] = shift.get(v) || [0, 0]
  const cx = r.left + r.width / 2 - px, cy = r.top + r.height / 2 - py
  const t = targetBox(v, w, h) || { left: cx - w / 2, top: cy - h / 2, width: w, height: h }
  const [sx, sy] = mode === 'off' ? [1, 1] : scales(w, h, v.videoWidth, v.videoHeight, t.width, t.height, mode)
  // Centre the picture on the player: Netflix doesn't centre its <video>, so zooming alone drifted to one side.
  const dx = mode === 'off' ? 0 : Math.round(t.left + t.width / 2 - cx), dy = mode === 'off' ? 0 : Math.round(t.top + t.height / 2 - cy)
  shift.set(v, [dx, dy])
  v.style.setProperty('translate', `${dx}px ${dy}px`, 'important')
  // The `scale` property stacks on the site's own transform (Netflix positions its video with one; overriding it blacked the picture).
  v.style.setProperty('transition', fast ? 'scale .08s linear, translate .08s linear' : 'scale .35s cubic-bezier(.32,.72,0,1), translate .35s cubic-bezier(.32,.72,0,1)', 'important')
  v.style.setProperty('scale', `${(sx * extra).toFixed(4)} ${(sy * extra).toFixed(4)}`, 'important')
  v.style.setProperty('-webkit-backface-visibility', 'hidden', 'important')  // own layer, kinder to protected video
  v.style.setProperty('backface-visibility', 'hidden', 'important')
  touched.add(v)
}

function setMode(m) {
  mode = m
  if (m === 'off') extra = 1
  apply()
}

api.storage.local.get({ mode: 'off' }).then(s => setMode(s.mode))
api.storage.onChanged.addListener(c => { if (c.mode) setMode(c.mode.newValue) })

// ⌥⇧Z toggles Zoom, ⌥⇧X toggles Stretch. Registered at document_start on window/capture so it runs before the site's own key handlers.
addEventListener('keydown', e => {
  if (!e.altKey || !e.shiftKey || e.metaKey || e.ctrlKey) return
  const want = e.code === 'KeyZ' ? 'zoom' : e.code === 'KeyX' ? 'stretch' : null
  if (!want) return
  e.preventDefault(); e.stopImmediatePropagation()
  if (e.repeat) return
  api.storage.local.get({ at: 0 }).then(s => {   // skip if Safari's shortcut (background.js) already toggled for this press
    if (Date.now() - s.at >= 300) api.storage.local.set({ mode: mode === want ? 'off' : want, at: Date.now() })
  })
}, true)

// ⌘, ⇧ or ⌥ + scroll over the video zooms it in or out, in proportion to the scroll.
addEventListener('wheel', e => {
  if (!(e.altKey || e.shiftKey || e.metaKey) || e.ctrlKey) return
  const v = mainVideo(); if (!v) return
  const r = v.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return
  e.preventDefault()
  const d = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 16 : 1) // ⇧ turns scrolling sideways
  extra = Math.min(3, Math.max(0.5, extra * Math.exp(-Math.max(-60, Math.min(60, d)) * 0.002)))
  apply(true)
}, { capture: true, passive: false })

for (const ev of ['resize', 'fullscreenchange', 'webkitfullscreenchange']) addEventListener(ev, apply)
addEventListener('loadedmetadata', apply, true)
setInterval(() => { if (mode !== 'off' || extra !== 1) apply() }, 1000) // catches players that swap their <video> element

if (typeof module !== 'undefined') module.exports = { scales }
