import * as T from '../../../public/lib/three.js'

import { Batch, group, H, TAU, boxPath, ink, trim, nickel } from './studio.js'
import { patchArea, labelArea, skyArea } from './print.js'
const shell = 'ffffff',
  dark = '12152b',
  gold = 'e2b477'
export function luggage(root, mat, model) {
  const W = 4.2,
    D = 2.92,
    L = 0.755
  const lower = group(root),
    lid = group(root, 0, 0, -D / 2),
    extension = group(root),
    pull = group(root),
    wheels = []
  const top = group(lid, 0, 0, D / 2)
  const base = new Batch(),
    front = new Batch(),
    handle = new Batch()
  for (const [b, sign] of [
    [base, -1],
    [front, 1],
  ]) {
    const tall = sign < 0 ? 0.87 : L
    b.box(0, sign * (0.046 + tall * 0.5), 0, W, tall, D, shell, 0.29, -1, 0, 0, 0, 6)
    b.box(0, sign * 0.176, 0, W - 0.025, 0.26, D - 0.025, shell, 0.126, -1, 0, 0, 0, 3)
    b.box(0, sign * 0.064, 0, W - 0.08, 0.128, D - 0.08, ink, 0.062, 0, 0, 0, 0, 3)
    for (const [y, r, c, f] of [
      [0.122, 0.022, trim, 1],
      [0.084, 0.024, dark, 0],
      [0.05, 0.022, '80634e', 2],
      [0.014, 0.021, ink, 0],
    ])
      b.tube(boxPath(W - 0.068, D - 0.068, 0.327, y * sign), r, c, f, true, 144)
    // Individual teeth follow the edge of the shell.
    for (const k of [-1, 1]) {
      for (let i = -44; i <= 44; i++)
        b.box(i * 0.039, sign * 0.05, k * (D / 2 - 0.014), 0.023, 0.034, 0.012, 'd4ab7f', 0, 2)
      for (let i = -28; i <= 28; i++)
        b.box(k * (W / 2 - 0.014), sign * 0.05, i * 0.039, 0.012, 0.034, 0.023, 'd4ab7f', 0, 2)
    }
  }
  // Broad grooves for the cabin case, luggage bands for the trunk, flutes for the check-in.
  const ribs = [8, 5, 13][model]
  for (let i = 0; i < ribs; i++) {
    const a = (i - (ribs - 1) / 2) / (ribs - 1),
      z = a * 2.4
    const w = model === 1 ? 0.365 : model === 2 ? 0.092 : 0.168
    const len = 3.952 - Math.pow(Math.abs(a) * 2, 5) * 0.19
    front.box(0, 0.752, z, len, 0.154, w, shell, 0.076, -1, 0, 0, 0, 3)
    base.box(0, -0.87, z, len, 0.146, w, shell, 0.071, -1, 0, 0, 0, 2)
  }
  if (model === 1)
    for (let side of [-1, 1]) {
      front.box(1.37 * side, 0.794, 0, 0.135, 0.119, 2.8, '7b3a22', 0.048, 0)
      front.box(1.37 * side, 0.85, 0.69, 0.201, 0.08, 0.304, gold, 0.038, 2)
      front.box(1.37 * side, 0.891, 0.69, 0.135, 0.02, 0.204, '8c4330', 0.009, 0)
    }
  if (model === 2)
    for (let x of [-1.907, 1.907])
      for (let z of [-1.255, 1.255])
        front.box(x, 0.601, z, 0.37, 0.38, 0.377, trim, 0.145, 1, 0, 0, 0, 3)
  const bx = model === 1 ? 0.999 : 1.369
  front.box(bx, 0.826, 0, 0.341, 0.089, 0.869, 'a15a2d', 0.037, 1, 0, 0, 0, 2)
  front.box(bx, 0.866, 0, 0.32, 0.043, 0.841, gold, 0.021, 2)
  front.decal(bx, 0.891, 0, 0.807, 0.247, labelArea, -H, 0, -H)
  front.decal(0.13, 0.838, 0.472, 0.968, 0.73, patchArea(model), -H, 0, -H + 0.165)
  // Recessed liner, canvas piping and tension straps.
  base.box(0, 0.001, 0, W - 0.211, 0.06, D - 0.211, '252b45', 0.027)
  front.box(0, 0.001, 0, W - 0.209, 0.066, D - 0.209, '1b233f', 0.03)
  front.decal(0, -0.034, 0, 3.86, 2.43, skyArea(model), H)
  for (let k of [-1, 1]) {
    front.box(k * 1.596, -0.058, 0, 0.09, 0.046, 2.41, trim, 0.02, 0, 0, -k * 0.069)
    front.box(k * 1.621, -0.092, 0.493, 0.146, 0.041, 0.121, nickel, 0.015, 2)
    front.box(k * 1.621, -0.115, 0.493, 0.096, 0.014, 0.081, ink)
    base.box(k * 1.208, 0.045, 0, 0.085, 0.021, 2.51, '44506e', 0.009, 0, 0, k * 0.22)
  }
  base.tube(boxPath(3.964, 2.68, 0.266, 0.031), 0.028, '43405a', 0, true, 150)
  front.tube(boxPath(3.964, 2.68, 0.29, -0.035), 0.041, trim, 1, true, 150)
  // Side grip with two anchors, custom combination lock and rubber feet.
  for (const k of [-1, 1]) {
    base.box(k * 0.694, -0.407, 1.451, 0.3, 0.213, 0.11, '161930', 0.05, 1)
    base.box(k * 0.65, -0.408, 1.516, 0.225, 0.18, 0.081, nickel, 0.038, 2)
    base.box(k * 0.65, -0.406, 1.55, 0.158, 0.136, 0.073, ink, 0.03)
    base.box(k * 0.92, -0.46, -1.467, 0.3, 0.36, 0.115, ink, 0.05, 1)
    front.box(k * 0.92, 0.46, -1.467, 0.3, 0.36, 0.115, ink, 0.05, 1)
    base.box(k * 1.1, -0.065, -1.45, 0.45, 0.15, 0.095, trim, 0.03)
  }
  base.box(0, -0.407, 1.608, 1.272, 0.162, 0.136, ink, 0.063, 1, 0, 0, 0, 3)
  base.box(1.355, -0.23, 1.457, 0.78, 0.29, 0.076, ink, 0.037, 1)
  for (let j = 0; j < 3; j++) base.cyl(1.233 + j * 0.109, -0.217, 1.511, 0.074, 0.08, '716b6c', 2, 0, H)
  base.box(1.66, -0.217, 1.494, 0.13, 0.136, 0.04, 'c9b390', 0.018, 2)
  // Telescoping handle
  for (const k of [-1, 1]) {
    base.box(2.033, -0.589, k * 0.473, 0.194, 0.279, 0.247, trim, 0.079, 1, 0, 0, 0, 2)
    handle.box(2.314, -0.596, k * 0.473, 1.025, 0.134, 0.121, nickel, 0.051, 2, 0, 0, 0, 3)
    handle.box(2.822, -0.596, k * 0.473, 0.213, 0.223, 0.171, ink, 0.078, 1, 0, 0, 0, 3)
  }
  handle.box(2.898, -0.596, 0, 0.18, 0.231, 1.102, ink, 0.086, 1, 0, 0, 0, 4)
  handle.box(2.979, -0.581, 0, 0.04, 0.121, 0.337, '30354a', 0.02, 1)
  handle.mount(extension, mat)
  // Double spinner stacks.
  for (let k of [-1, 1])
    for (let j of [-1, 1]) {
      const y = j < 0 ? -0.513 : 0.457,
        z = k * 1.128
      ;(j < 0 ? base : front).box(-2.01, y, z, 0.27, 0.642, 0.62, ink, 0.126, 1, 0, 0, 0, 3)
      ;(j < 0 ? base : front).cyl(-2.177, y, z, 0.15, 0.23, trim, 1, 0, H)
      const hub = group(j < 0 ? lower : top, -2.31, y, z)
      const wheel = new Batch()
      for (let side of [-1, 1]) {
        wheel.cyl(0, 0.101 * side, 0, 0.199, 0.131, '141628', 0, 0, 0, 0.199, 36)
        wheel.cyl(0, 0.17 * side, 0, 0.164, 0.019, shell, -1, 0, 0, 0.164, 36)
        wheel.cyl(0, 0.183 * side, 0, 0.141, 0.019, trim, 1, 0, 0, 0.141, 36)
        wheel.cyl(0, 0.199 * side, 0, 0.052, 0.018, '575971', 2)
        for (let k = 0; k < 6; k++)
          wheel.box(
            0.096 * Math.cos((k * TAU) / 6),
            0.194 * side,
            0.096 * Math.sin((k * TAU) / 6),
            0.037,
            0.009,
            0.013,
            ink,
            0,
            0,
            0,
            (-k * TAU) / 6,
          )
      }
      wheel.mount(hub, mat)
      wheels.push(hub)
    }
  const tab = new Batch()
  tab.box(0, 0, 0, 0.161, 0.132, 0.082, gold, 0.027, 2)
  tab.box(0.16, 0.011, 0.061, 0.262, 0.089, 0.049, nickel, 0.021, 2)
  tab.box(0.199, 0.011, 0.087, 0.109, 0.045, 0.006, ink, 0.002)
  tab.mount(pull, mat)
  base.mount(lower, mat)
  front.mount(top, mat)
  const path = new T.CatmullRomCurve3(
    boxPath(W + 0.042, D + 0.042, 0.285, 0)
      .reverse()
      .map((v) => new T.Vector3(...v)),
    true,
  )
  return function set(open, handleOut, zip, spin) {
    lid.rotation.x = -open * 1.876
    extension.position.x = -0.76 * (1 - handleOut)
    const t = (0.292 + 0.706 * zip) % 1
    pull.position.copy(path.getPointAt(t))
    const v = path.getTangentAt(t)
    pull.rotation.y = Math.atan2(-v.z, v.x)
    pull.visible = open < 0.23
    for (const wheel of wheels) wheel.rotation.y = spin
  }
}
