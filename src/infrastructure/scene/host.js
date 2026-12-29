// Keep one frame in flight. While the worker is drawing, newer scroll poses
// supersede the queued one. An old gesture can never replay after a reversal.
function background(canvas, failure, request) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' })
    let loaded = false,
      painted = false,
      busy = false,
      pending,
      disposed = false
    const timer = setTimeout(() => fail(new Error('3D initialization timed out')), 9000)
    function dispose() {
      disposed = true
      clearTimeout(timer)
      worker.terminate()
    }
    function fail(err) {
      if (disposed) return
      dispose()
      if (loaded) failure(err)
      else reject(err)
    }
    function post(frame) {
      busy = true
      worker.postMessage({ frame })
    }
    function render(...frame) {
      if (busy) pending = frame
      else post(frame)
      return painted
    }
    worker.onerror = (e) => {
      e.preventDefault()
      fail(new Error(e.message))
    }
    worker.onmessage = ({ data }) => {
      if (data.error) return fail(new Error(data.error))
      if (data.ready) {
        loaded = true
        clearTimeout(timer)
        resolve({ render, dispose, background: true })
      } else if (data.drawn) {
        busy = false
        if (!painted) {
          painted = true
          request()
        }
        if (pending) {
          post(pending)
          pending = null
        }
      }
    }
    try {
      const display = canvas.transferControlToOffscreen()
      worker.postMessage({ display }, [display])
    } catch (err) {
      fail(err)
    }
  })
}
export async function studio(canvas, failure, request) {
  if (canvas.transferControlToOffscreen && window.Worker) {
    try {
      return await background(canvas, failure, request)
    } catch {
      const fresh = canvas.cloneNode(false)
      canvas.replaceWith(fresh)
      canvas = fresh
    }
  }
  const { create } = await import('./engine.js')
  await document.fonts.ready
  return create(canvas, failure)
}
