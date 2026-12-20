// Self-check for the scaling maths in extension/content.js. Run: node test.js
const assert = require('assert')
Object.assign(global, { browser: { storage: { local: { get: async () => ({ mode: 'off' }) }, onChanged: { addListener() {} } } },
  window: {}, addEventListener() {}, document: { addEventListener() {}, querySelectorAll: () => [] }, setInterval() {} })
const { scales } = require('./extension/content.js')
const near = (a, b) => Math.abs(a - b) < 1e-6
let [x, y] = scales(3440, 1440, 1920, 1080, 3440, 1440, 'zoom')   // 16:9 video, 21:9 fullscreen
assert(near(x, y) && near(x, 3440 / 2560))
;[x, y] = scales(3440, 1440, 1920, 1080, 3440, 1440, 'stretch')
assert(near(x, 3440 / 2560) && near(y, 1))
;[x, y] = scales(1600, 900, 1920, 1080, 1600, 900, 'zoom')        // already fits: unchanged
assert(near(x, 1) && near(y, 1))
;[x, y] = scales(1600, 900, 1440, 1080, 1600, 900, 'zoom')        // 4:3 on 16:9: pillarbox removed
assert(near(x, 1600 / 1200))
console.log('scales ok')
