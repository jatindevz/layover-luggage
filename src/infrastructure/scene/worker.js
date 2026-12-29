import { create } from './engine.js'
let model
function fail(e) {
  postMessage({ error: e?.message || '3D context lost' })
}
async function font(family, file) {
  if (!self.fonts || !self.FontFace) return
  const font = new FontFace(
    family,
    'url(' + new URL('../lib/' + file + '.woff2', import.meta.url).href + ')',
    { weight: '900' },
  )
  self.fonts.add(await font.load())
}
self.onmessage = async ({ data }) => {
  try {
    if (data.display) {
      await Promise.allSettled([font('Archivo', 'archivo-black'), font('Inter', 'inter')])
      data.display.addEventListener('webglcontextlost', fail)
      model = create(data.display, fail, new OffscreenCanvas(8, 8))
      model.preload(0, false)
      postMessage({ ready: true })
    } else {
      model.render(...data.frame)
      postMessage({ drawn: true })
      if (!warmed) {
        warmed = true
        const queue = [0, 1, 2]
        function load() {
          try {
            model.preload(queue.shift())
          } catch (e) {
            fail(e)
            return
          }
          if (queue.length) setTimeout(load, 115)
        }
        setTimeout(load, 92)
      }
    }
  } catch (e) {
    fail(e)
  }
}
let warmed = false
