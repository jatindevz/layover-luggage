import { group, Batch, ink, TAU, H, seeded } from './studio.js'
import { faceArea } from './print.js'

const cream = 'fff4d8',
  red = 'ed4421',
  night = '283553',
  honey = 'ffb637'
export function destination(parent, mat, id) {
  const root = group(parent, 0, 0.049, 0),
    b = new Batch(),
    rand = seeded(814 + id),
    actors = []
  const sea = ['477997', '149ac2', '137286'][id]
  b.box(0, 0.012, 0, 3.92, 0.094, 2.637, sea, 0.046, 0, 0, 0, 0, 3)
  const ripple = new Batch()
  for (let i = 0; i < 82; i++)
    ripple.box(
      rand() * 3.63 - 1.815,
      0.061,
      0.03 + rand() * 1.195,
      0.018 + rand() * 0.103,
      0.003,
      0.007,
      i % 2 ? 'f1e7ce' : '6bd1dc',
    )
  const ripples = ripple.mount(root, mat)
  actors.push((t) => (ripples.position.x = Math.sin(t * 1.1) * 0.049))
  function house(x, y, z, w, h, d, col, i, roof = false) {
    b.box(x, y + h * 0.5, z, w, h, d, col)
    b.decal(x, y + h * 0.5, z + d / 2 + 0.002, w * 0.98, h * 0.98, faceArea(i))
    b.decal(x + w * 0.5 + 0.002, y + h * 0.5, z, d * 0.94, h * 0.98, faceArea(i), 0, H)
    if (roof) {
      for (let n of [-1, 1])
        b.box(
          x,
          y + h + 0.048,
          z + n * d * 0.26,
          w + 0.052,
          0.036,
          d * 0.644,
          id === 2 ? 'eaf2f3' : 'c45329',
          0,
          0,
          n * 0.514,
        )
      b.box(x - w * 0.28, y + h + 0.12, z, 0.056, 0.14, 0.068, col)
    } else {
      b.box(x, y + h, z, w * 1.057, 0.033, d * 1.057, 'd7d8d8')
      b.box(x + w * 0.18, y + h + 0.04, z, w * 0.36, 0.074, d * 0.5, col)
    }
  }
  function tree(x, y, z, h, sakura = false) {
    b.cyl(x, y + h * 0.35, z, h * 0.044, h * 0.7, '6d493d', 0, 0, 0, h * 0.028, 7)
    if (id === 2) {
      for (let i = 0; i < 3; i++)
        b.cyl(
          x,
          y + h * (0.43 + i * 0.22),
          z,
          h * (0.29 - i * 0.05),
          h * 0.59,
          i === 1 ? '347463' : '245750',
          0,
          0,
          0,
          0,
          8,
        )
      return
    }
    const colors = sakura
      ? ['ff96ab', 'ffbbbe', 'f0839b', 'ffe0d0']
      : ['92aa48', '486c39', '5b8237', 'abc14e']
    for (let i = 0; i < 10; i++) {
      const a = rand() * TAU,
        r = rand() * 0.32
      b.ball(
        x + Math.cos(a) * r * h,
        y + h * (0.79 + rand() * 0.36 - r * 0.49),
        z + Math.sin(a) * r * h,
        h * 0.209,
        h * 0.224,
        h * 0.221,
        colors[i % 4],
        0,
        true,
      )
    }
  }
  function cloud(x, y, z, s) {
    const w = new Batch()
    for (let k = -2; k <= 2; k++)
      w.ball(
        k * s * 0.13,
        rand() * 0.05,
        rand() * 0.04,
        s * 0.184,
        s * (0.199 - Math.abs(k) * 0.044),
        s * 0.125,
        'fff6ed',
      )
    const mesh = w.mount(root, mat)
    actors.push((t) => mesh.position.set(x + Math.sin(t * 0.36 + x) * 0.066, y, z))
  }
  const rocks = (n, col) => {
    for (let i = 0; i < n; i++)
      b.ball(
        rand() * 3.61 - 1.8,
        0.06,
        0.66 + rand() * 0.19,
        0.072 + rand() * 0.102,
        0.05 + rand() * 0.14,
        0.12,
        col,
        0,
        true,
      )
  }
  function ferry(x, z, s) {
    const ship = new Batch()
    ship.ball(0, 0, 0, 0.194, 0.075, 0.081, cream)
    ship.box(0, 0.035, 0, 0.31, 0.051, 0.12, red)
    ship.cyl(0, 0.237, 0, 0.008, 0.399, ink, 0, 0, 0, 0.006, 6)
    ship.cyl(-0.069, 0.241, 0, 0.11, 0.344, 'fffbd3', 0, 0, -0.269, 0.001, 3)
    ship.cyl(0.069, 0.216, 0, 0.092, 0.259, 'ffc045', 0, 0, 0.144, 0.001, 3)
    const m = ship.mount(root, mat)
    m.scale.setScalar(s)
    actors.push((t) => {
      m.position.set(x + Math.cos(t * 0.33) * 0.225, 0.084 + 0.017 * Math.cos(t * 1.7), z)
      m.rotation.z = Math.sin(t * 1.5) * 0.075
    })
  }
  if (id === 0) {
    b.box(0, 0.089, -0.271, 3.85, 0.13, 1.9, '547455', 0.064)
    for (let i = 0; i < 16; i++) {
      const x = -1.68 + (i % 8) * 0.479,
        z = -0.946 + Math.floor(i / 8) * 0.413
      const height = 0.42 + rand() * 0.645
      house(
        x,
        0.154,
        z,
        0.246 + rand() * 0.138,
        height,
        0.344,
        ['acb3ba', 'd79974', '40546f', '8e949e'][i % 4],
        i % 4,
      )
      if (i % 3 === 1) b.cyl(x, height + 0.287, z, 0.018, 0.238, night, 0, 0, 0, 0.004, 6)
    }
    // Five storeys with swept eaves and a finial.
    const x = -1.07,
      z = -0.017
    b.box(x, 0.234, z, 0.827, 0.214, 0.722, 'c79d75', 0.044)
    for (let j = 0; j < 5; j++) {
      const y = 0.342 + j * 0.23,
        r = 0.484 - 0.041 * j
      b.box(x, y + 0.091, z, r * 1.044, 0.19, r * 0.976, 'db4129')
      b.box(x, y + 0.099, z + r * 0.49, r * 0.87, 0.109, 0.009, 'ffc766')
      for (let k = -2; k <= 2; k++)
        b.box(x + k * r * 0.193, y + 0.096, z + r * 0.51, 0.021, 0.148, 0.016, '8e271e')
      b.box(x, y + 0.17, z, 1.462 * r, 0.039, 1.392 * r, red)
      b.cyl(x, y + 0.243, z, r * 1.139, 0.14, night, 0, 0, 0, r * 0.331, 4, Math.PI / 4)
      b.box(x, y + 0.184, z, r * 1.633, 0.021, r * 1.633, '414961')
      for (let k of [-1, 1])
        for (let s of [-1, 1])
          b.ball(x + k * r * 0.791, y + 0.207, z + s * 0.791 * r, 0.035, 0.043, 0.036, honey, 0, true)
    }
    b.cyl(x, 1.674, z, 0.053, 0.406, honey, 2, 0, 0, 0.003, 12)
    for (let k = 0; k < 5; k++) b.cyl(x, 1.553 + k * 0.041, z, 0.061 - 0.006 * k, 0.017, 'f8b03d', 2)
    // Tokyo Tower lattice.
    const tx = 0.914,
      tz = -0.336
    for (let s of [-1, 1])
      for (let p of [-1, 1])
        b.tube(
          [
            [tx + s * 0.31, 0.15, tz + p * 0.257],
            [tx + s * 0.131, 0.808, tz + p * 0.131],
            [tx + s * 0.033, 1.646, tz + p * 0.039],
          ],
          0.023,
          red,
        )
    for (let i = 0; i < 10; i++) {
      const y = 0.332 + i * 0.135,
        r = 0.047 + 0.352 * (1 - i * 0.098) ** 2
      b.box(tx, y, tz, r * 1.395, 0.022, r * 1.358, i % 4 === 2 ? cream : red)
      if (i > 0)
        for (let k of [-1, 1])
          b.box(tx, y - 0.064, tz + r * 0.656, 0.021, 0.14 + r * 0.454, 0.015, red, 0, 0, 0, k * 0.62)
    }
    for (let [y, w] of [
      [1.021, 0.345],
      [1.643, 0.167],
    ]) {
      b.box(tx, y, tz, w, 0.127, w, cream, 0.019)
      b.box(tx, y, tz, w * 1.048, 0.063, w * 1.048, night)
    }
    for (let i = 0; i < 7; i++)
      b.cyl(
        tx,
        1.731 + i * 0.061,
        tz,
        0.044 - i * 0.005,
        0.062,
        i % 2 ? cream : red,
        0,
        0,
        0,
        0.041 - i * 0.005,
        10,
      )
    b.box(-0.413, 0.193, 0.751, 1.257, 0.187, 0.761, '907c59', 0.08)
    for (let j = 0; j < 3; j++) {
      const a = -0.756 + j * 0.373
      house(a, 0.275, 0.723, 0.369, 0.31 + rand() * 0.134, 0.335, 'be6e3a', j % 2 ? 8 : 9, true)
      b.box(a, 0.537, 0.955, 0.36, 0.029, 0.162, 'ef611c', 0, 0, 0.225)
      for (let k = -2; k <= 2; k++)
        b.box(a + k * 0.068, 0.538, 0.958, 0.03, 0.032, 0.169, cream, 0, 0, 0.225)
    }
    for (let k of [-1, 1]) b.cyl(-1.453 + k * 0.148, 0.384, 0.622, 0.031, 0.491, red)
    b.box(-1.453, 0.636, 0.622, 0.571, 0.074, 0.074, red)
    b.box(-1.453, 0.689, 0.622, 0.656, 0.038, 0.116, night)
    b.box(-1.453, 0.516, 0.622, 0.423, 0.042, 0.055, red)
    for (let j = 0; j < 19; j++) {
      const x = -1.717 + rand() * 3.36,
        z = -0.177 + rand() * 0.816
      if (x > -0.77 && x < 0.19 && z > 0.257) continue
      tree(x, 0.15, z, 0.24 + rand() * 0.302, j % 4 !== 1)
    }
    for (let k of [-1, 1])
      for (let j = 0; j < 4; j++)
        tree(k * (1.239 + rand() * 0.426), 0.08, 0.808 + rand() * 0.284, 0.426 + rand() * 0.159, true)
    for (let k = 0; k < 19; k++) {
      let a = k / 18
      b.box(
        0.126 + a * 0.773,
        0.154 + 0.156 * Math.sin(a * Math.PI),
        0.949,
        0.069,
        0.032,
        0.291,
        'b46e40',
      )
      for (let v of [-1, 1])
        b.box(
          0.126 + a * 0.773,
          0.221 + 0.156 * Math.sin(a * Math.PI),
          0.949 + v * 0.117,
          0.081,
          0.03,
          0.022,
          red,
        )
    }
    const track = Array.from({ length: 24 }, (_, k) => [
      0.859 + 0.832 * Math.cos((k * TAU) / 24),
      0.69,
      0.145 + 0.486 * Math.sin((k * TAU) / 24),
    ])
    b.tube(track, 0.054, 'bab7ab', 0, true, 96)
    for (let i = 0; i < 9; i++)
      b.cyl(...[track[i * 2][0], 0.364, track[i * 2][2]], 0.031, 0.628, 'd0c5af', 0, 0, 0, 0.038, 9)
    for (let i = 0; i < 5; i++) {
      let car = new Batch()
      car.box(0, 0, 0, 0.271, 0.122, 0.114, 'fffae5', 0.034)
      car.box(0, -0.024, 0, 0.27, 0.012, 0.118, '2956a2')
      for (let j = -2; j < 3; j++) car.box(0.044 * j, 0.016, 0, 0.033, 0.04, 0.118, '263654')
      const part = car.mount(root, mat)
      actors.push((t) => {
        let a = t * 0.55 + i * 0.417 + 0.471
        part.position.set(0.859 + 0.832 * Math.cos(a), 0.781, 0.145 + 0.486 * Math.sin(a))
        part.rotation.y = Math.atan2(-0.486 * Math.cos(a), -0.832 * Math.sin(a))
      })
    }
    cloud(-1.627, 1.416, -0.752, 0.727)
    cloud(1.521, 1.395, -0.802, 0.674)
  } else if (id === 1) {
    for (let i = 0; i < 22; i++) {
      const x = -1.746 + (i % 8) * 0.481,
        z = -0.96 + Math.floor(i / 8) * 0.54
      const hill = 0.102 + (0.556 + rand() * 0.45) * (1 - (z + 1) / 1.82) * (1 - x * 0.195)
      b.ball(x, hill / 2, z, 0.419, hill * 0.648, 0.492, ['c7a887', 'bf9e76', '8e9b67'][i % 3], 0, true)
      house(x, hill * 0.923, z, 0.422, 0.319 + rand() * 0.437, 0.464, 'fccd93', 4 + (i % 4), true)
      tree(x + 0.165, hill * 0.92, z + 0.22, 0.295 + rand() * 0.31)
    }
    b.box(-0.56, 0.129, 0.543, 2.485, 0.142, 0.317, 'd9b381', 0.053)
    b.box(-0.145, 0.489, 0.279, 0.409, 0.62, 0.392, cream)
    b.cyl(-0.145, 0.84, 0.279, 0.191, 0.163, 'ffcf4a')
    b.ball(-0.145, 0.925, 0.279, 0.192, 0.235, 0.192, '1b9e98')
    b.cyl(-0.145, 1.175, 0.279, 0.041, 0.137, honey, 2)
    for (let i = 0; i < 7; i++) {
      const x = -1.597 + i * 0.335
      b.cyl(x, 0.27, 0.55, 0.012, 0.29, ink)
      b.cyl(x, 0.412, 0.55, 0.123, 0.081, i % 2 ? 'ff6f31' : 'fdecbd', 0, 0, 0, 0.018, 10)
    }
    for (let x of [1.276, 1.588]) b.ball(x, 0.049, 0.153, 0.198, 0.76, 0.265, '968368', 0, true)
    ferry(0.927, 0.845, 1.116)
    ferry(-0.636, 1.049, 0.67)
    cloud(-1.32, 1.76, -0.75, 0.697)
  } else {
    for (let i = 0; i < 16; i++) {
      let x = -1.67 + (i % 8) * 0.49,
        z = -0.999 + Math.floor(i / 8) * 0.59
      const h = rand() * 0.592 + (i < 8 ? 0.672 : 0.216)
      b.cyl(x, h * 0.49, z, 0.549, h, '466470', 0, 0, 0, 0.023, 7)
      b.cyl(x, h * 0.837, z, 0.217, h * 0.39, 'eaf3f2', 0, 0, 0, 0.012, 7)
    }
    rocks(33, '576d72')
    for (let j = 0; j < 3; j++) {
      const x = -1.126 + j * 1.057
      b.ball(x, 0.07, 0.187, 0.697, 0.324, 0.707, '548979', 0, true)
      for (let i = 0; i < 8; i++)
        tree(x + rand() * 0.67 - 0.33, 0.263, 0.123 + rand() * 0.34, 0.316 + rand() * 0.204)
    }
    for (let j = 0; j < 3; j++) {
      const x = -1.333 + j * 0.436
      house(x, 0.312, 0.609, 0.362, 0.419, 0.319, 'eeeddb', j === 1 ? 10 : 8, true)
    }
    b.cyl(1.016, 0.754, 0.413, 0.227, 1.146, 'f2ede3', 0, 0, 0, 0.151, 24)
    for (let j = 0; j < 2; j++)
      b.cyl(
        1.016,
        0.619 + j * 0.396,
        0.413,
        0.202 - j * 0.021,
        0.184,
        'df4629',
        0,
        0,
        0,
        0.193 - j * 0.021,
        24,
      )
    b.cyl(1.016, 1.323, 0.413, 0.232, 0.073, ink)
    b.cyl(1.016, 1.451, 0.413, 0.154, 0.199, 'ffcf35')
    b.cyl(1.016, 1.605, 0.413, 0.236, 0.135, 'd8442d', 0, 0, 0, 0.052)
    b.cyl(1.016, 1.699, 0.413, 0.015, 0.146, ink)
    for (let j = 0; j < 6; j++) {
      const x = 0.43 + j * 0.045
      b.tube(
        [
          [x, 0.826, -0.417],
          [x, 0.738, 0.02],
          [x, 0.304, 0.519],
          [x, 0.062, 0.831],
        ],
        0.036,
        j % 2 ? 'c6feff' : '79cfdc',
      )
      const foam = new Batch().ball(0, 0, 0, 0.057, 0.068, 0.088, 'eafffe', 0, true).mount(root, mat)
      actors.push((t) => foam.position.set(x, 0.096 + Math.sin(t * 4 + j) * 0.036, 0.78))
    }
    ferry(-0.737, 1.071, 0.73)
    cloud(-0.781, 1.517, -0.968, 0.873)
  }
  b.mount(root, mat)
  return {
    root,
    animate(t) {
      actors.forEach((a) => a(t))
    },
  }
}
