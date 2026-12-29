import { Batch, group, H, ink, trim, nickel, paper } from './studio.js'
import { labelArea } from './print.js'

export function kit(parent, mat) {
  const items = []
  function place(x, y, z, rz, make) {
    const g = group(parent),
      b = new Batch()
    make(b)
    b.mount(g, mat)
    items.push({ g, x, y, z, rz })
  }
  // Folded striped shirts
  for (let i = 0; i < 2; i++)
    place(-1.02, 0.169 + i * 0.22, -0.541, 0, (b) => {
      b.box(0, 0, 0, 1.354, 0.245, 1.155, i ? 'f2ecdd' : '3f8e86', 0.119, 0, 0, 0, 0, 3)
      if (i) {
        for (let j = -5; j <= 5; j++) b.box(0, 0.123, j * 0.085, 1.199, 0.004, 0.026, '20335b')
        b.cyl(0, 0.164, -0.324, 0.255, 0.093, paper)
        b.cyl(0, 0.213, -0.324, 0.216, 0.01, ink)
      }
    })
  // Camera and lens
  place(0.713, 0.304, 0.65, 0.146, (b) => {
    b.box(0, 0, 0, 1.113, 0.446, 0.708, ink, 0.099, 1, 0, 0, 0, 3)
    b.box(0, 0.018, -0.311, 1.127, 0.435, 0.161, nickel, 0.043, 2)
    b.box(-0.308, 0.086, 0, 0.208, 0.384, 0.476, trim, 0.078, 1)
    b.cyl(-0.327, 0.106, -0.437, 0.082, 0.092, 'd37529', 2, H)
    for (const [h, r, c, f] of [
      [0.244, 0.331, nickel, 2],
      [0.332, 0.306, ink, 1],
      [0.398, 0.281, '4f5069', 2],
      [0.431, 0.232, ink, 1],
      [0.467, 0.187, '314874', 1],
      [0.479, 0.147, '0f143a', 1],
    ])
      b.cyl(0.081, h, 0.023, r, 0.056, c, f)
    b.ball(0.139, 0.509, 0.072, 0.043, 0.008, 0.027, '92b5f8')
  })
  place(-1.022, 0.176, 0.653, -0.132, (b) => {
    b.box(0, 0, 0, 1.332, 0.247, 0.709, 'f0b125', 0.117)
    b.tube(
      [
        [-0.574, 0.038, 0.304],
        [-0.578, 0.122, 0.206],
        [-0.551, 0.122, -0.139],
        [-0.562, 0.072, -0.288],
      ],
      0.021,
      paper,
    )
    b.decal(0, 0.126, 0, 0.653, 0.16, labelArea, -H)
  })
  // Headphones
  place(0.834, 0.338, -0.566, 0.025, (b) => {
    b.tube(
      Array.from({ length: 21 }, (_, i) => [
        Math.sin(-1.936 + i * 0.1936) * 0.625,
        0,
        0.073 - Math.cos(-1.936 + i * 0.1936) * 0.511,
      ]),
      0.089,
      ink,
    )
    for (let j of [-1, 1]) {
      b.ball(j * 0.493, 0.013, 0.21, 0.245, 0.234, 0.314, '272e45', 1)
      b.ball(j * 0.593, 0.054, 0.21, 0.179, 0.191, 0.225, 'f28429', 1)
      b.ball(j * 0.336, 0.024, 0.21, 0.145, 0.228, 0.255, ink)
    }
  })
  return (p, stow = 0) => {
    items.forEach(({ g, x, y, z, rz }, i) => {
      const r = Math.min(1, Math.max(0, (p - i * 0.141) / 0.416))
      const t = r * r * (3 - 2 * r)
      g.visible = r > 0 && stow < 1
      const scale = Math.max(0.001, 1 - (1 - t) ** 3)
      g.scale.set(scale, scale * (1 - stow), scale)
      g.position.set(
        x + (1 - t) * (i % 2 ? -1.23 : 1.18),
        y * (1 - stow) + (1 - t) * 1.83,
        z + (1 - t) * 0.54,
      )
      g.rotation.set(0.7 * (1 - t), rz + (1 - t) * (i % 2 ? 2 : -1.2), -0.43 * (1 - t))
    })
  }
}
