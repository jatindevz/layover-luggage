import * as T from '../../../public/lib/three.js'
import { makeMaterial, rgb, group } from './studio.js'
import { paint } from './print.js'
import { luggage } from './luggage.js'
import { destination } from './world.js'
import { kit } from './packing.js'
import { cases } from '../../domain/story.js'

export function build(canvas) {
  const mat = makeMaterial(paint(canvas)),
    scene = new T.Scene(),
    root = group(scene)
  const cam = new T.PerspectiveCamera(30.5, 1, 0.18, 70)
  cam.position.z = 15
  cam.updateMatrixWorld(true)
  const bodies = [],
    worlds = []
  let packing
  function preload(i, city = true) {
    if (!bodies[i]) {
      const node = group(root)
      bodies[i] = { node, update: luggage(node, mat, i) }
      node.visible = false
    }
    if (city && !worlds[i]) {
      worlds[i] = destination(root, mat, i)
      worlds[i].root.visible = false
    }
  }
  function update(p, t = 0, yaw = 0, pitch = 0, tint = null) {
    preload(p.index, p.grow > 0)
    for (const body of bodies) if (body) body.node.visible = false
    for (const world of worlds) if (world) world.root.visible = false
    const body = bodies[p.index]
    body.node.visible = true
    body.update(p.open, p.handle, p.zip, p.q * 12)
    if (p.grow > 0) {
      const world = worlds[p.index]
      world.root.visible = true
      world.root.scale.set(0.56 + 0.44 * p.grow, Math.pow(p.grow, 0.72), 0.56 + 0.44 * p.grow)
      world.root.position.y = 0.049 - 0.64 * (1 - p.grow)
      world.animate(t)
    }
    if (p.loading && p.stow < 1 && !packing) packing = kit(root, mat)
    if (packing) packing(p.loading, p.stow)
    mat.uniforms.shell.value.fromArray(rgb(tint || cases[p.index].colors[0][1]))
    root.rotation.set(p.pitch + pitch, p.yaw + yaw, p.roll, 'YXZ')
    // Bring the broad face upright in the closed pose around the long axis.
    const twist = ((1 - p.turn + p.shop) * Math.PI) / 2
    root.rotateX(twist)
    const orbit = Math.abs(Math.sin(yaw * 0.5))
    root.scale.setScalar(p.size / (1 + 0.08 * Math.min(1, Math.abs(pitch) * 3) + 0.265 * p.open * orbit))
    // Move into the miniature before the flight stamp fills the screen.
    cam.position.z = 15 - p.dive * 6.65
    cam.fov = (2 * Math.atan((Math.tan((30.5 * Math.PI) / 360) * 15) / cam.position.z) * 180) / Math.PI
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld(true)
    root.position.set(0, -0.085 * (1 - p.turn + p.shop) - 0.53 * (p.turn - p.shop), 0)
    scene.updateMatrixWorld(true)
  }
  function dispose() {
    scene.traverse((o) => o.geometry?.dispose())
    mat.uniforms.atlas.value.dispose()
    mat.dispose()
  }
  return { scene, cam, preload, update, dispose, mat }
}
export function create(canvas, failure, atlas = document.createElement('canvas')) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  if (!context) throw Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.debug.onShaderError = () => failure()
  const model = build(atlas)
  let last = 0
  const render = (p, time, angle, tilt, hex, width) => {
    const size = Math.min(1480, Math.max(320, Math.round(width)))
    if (last !== size) {
      renderer.setSize(size, size, false)
      last = size
    }
    model.update(p, time, angle, tilt, hex)
    renderer.render(model.scene, model.cam)
  }
  const dispose = () => {
    model.dispose()
    renderer.dispose()
  }
  return { render, dispose, preload: model.preload }
}
