import { seeded, TAU } from './studio.js'
export const labelArea = [0, 0, 768, 176]
export const patchArea = (i) => [i * 624, 192, 600, 454]
export const skyArea = (i) => [0, 660 + i * 462, 844, 437]
export const faceArea = (i) => [860 + (i % 4) * 284, 660 + Math.floor(i / 4) * 436, 270, 420]
export function paint(canvas) {
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d'),
    rand = seeded(906)
  const fill = (c) => (ctx.fillStyle = c)
  function rect(x, y, w, h, c, r = 0) {
    fill(c)
    ctx.beginPath()
    if (r) ctx.roundRect(x, y, w, h, r)
    else ctx.rect(x, y, w, h)
    ctx.fill()
  }
  function poly(coords, c) {
    fill(c)
    ctx.beginPath()
    for (let i = 0; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1])
    ctx.closePath()
    ctx.fill()
  }
  const dot = (x, y, r, c) => {
    fill(c)
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
  }
  const gradient = (a, b, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    return g
  }
  const text = (str, x, y, size, c, font = 'Inter, Arial, sans-serif') => {
    fill(c)
    ctx.textAlign = 'center'
    ctx.font = '900 ' + size + 'px ' + font
    ctx.fillText(str, x, y)
  }
  const ivory = '#fff0cf',
    navy = '#111939',
    blue = '#27487b',
    orange = '#ff5617'
  ctx.save()
  rect(0, 0, 768, 176, '#ad6d35', 38)
  rect(6, 6, 756, 164, '#fff3d1', 34)
  rect(13, 13, 742, 150, gradient('#ffeed0', '#e5bd8c', 180), 29)
  for (const x of [55, 713]) {
    dot(x, 88, 16, '#a47859')
    dot(x, 85, 12, '#ffefcf')
    dot(x, 86, 7, '#4d3f39')
  }
  ctx.transform(0.98, 0, -0.28, 1, 28, 0)
  text('LAYOVER', 390, 128, 116, navy, 'Archivo,Arial,sans-serif')
  ctx.restore()
  function landscape(i, w, h) {
    rect(
      0,
      0,
      w,
      h,
      gradient(['#234779', '#4bafe7', '#002643'][i], ['#ffe6c0', '#fff4c4', '#57dfcb'][i], h),
    )
    if (i === 2)
      for (let k = 0; k < 65; k++) {
        let y = rand() * h * 0.55,
          x = rand() * w
        dot(x, y, rand() * 2, '#dfecde')
        const g = ctx.createLinearGradient(0, 0, 0, 230)
        g.addColorStop(0, '#a3ffcc00')
        g.addColorStop(1, '#53f6c62b')
        rect(k * 14, Math.sin(k * 0.13) * 60 - 30, 17, 138, g)
      }
    dot(w * 0.77, h * 0.33, h * 0.13, i === 0 ? '#ff7245' : ivory)
    for (let k = 0; k < 12; k++) {
      const x = w * rand(),
        y = h * (0.18 + rand() * 0.38)
      rect(x - 75, y, 112, 5 + rand() * 5, '#fff3e05a', 5)
      rect(x - 33, y + 13, 92, 3, '#fff3e05a')
    }
    for (let k = 0; k < 3; k++) {
      const ridge = [0, h]
      for (let x = -20; x < w + 30; x += 12)
        ridge.push(x, h * (0.55 + 0.138 * k + 0.072 * Math.cos(x * 0.021 + k * 5) + rand() * 0.04))
      ridge.push(w, h)
      poly(ridge, ['#a5b3bd', '#677d94', '#3c5680'][k])
    }
    if (i !== 1) {
      for (const [x, y, s] of i === 0
        ? [[0.45, 0.23, 1]]
        : [
            [0.23, 0.31, 0.61],
            [0.55, 0.19, 0.78],
            [0.79, 0.34, 0.5],
          ]) {
        ctx.save()
        ctx.translate(x * w, y * h)
        ctx.scale((s * w) / 600, (s * h) / 450)
        poly([-330, 255, -125, 110, -40, 0, 23, 0, 114, 111, 310, 255], blue)
        poly(
          [-330, 255, -125, 110, -40, 0, -3, 0, -64, 132, -39, 103, -73, 161, -12, 109, -107, 230],
          '#5476a0',
        )
        poly(
          [
            -140, 126, -40, 0, 23, 0, 130, 124, 62, 73, 70, 104, 18, 42, 24, 71, -6, 28, -33, 111, -28,
            46, -89, 142, -72, 88,
          ],
          ivory,
        )
        for (let j = 0; j < 25; j++) {
          let sx = (rand() - 0.5) * 67,
            sy = rand() * 31
          poly(
            [sx, sy, sx + (sx - 6) * 2, sy + rand() * 80, sx + 5, sy],
            j % 3 === 0 ? '#a5bbd4' : ivory,
          )
        }
        ctx.restore()
      }
    }
    if (i === 1) {
      rect(0, h * 0.59, w, h * 0.5, '#1b7c9c')
      for (let k = 0; k < 140; k++)
        rect(rand() * w, 0.6 * h + rand() * 0.4 * h, 10 + rand() * 34, rand() * 3, '#d6fffe')
      for (let k = 0; k < 2; k++) {
        const x = w * (0.1 + k * 0.23),
          y = h * (0.41 + k * 0.09)
        poly([x - 49, h * 0.69, x - 16, y, x + 12, y + 13, x + 14, y + 29, x + 36, h * 0.68], '#495d64')
      }
      poly([w * 0.64, h * 0.84, w * 0.76, h * 0.41, w * 0.76, h * 0.84], ivory)
      poly([w * 0.785, h * 0.84, w * 0.785, h * 0.52, w * 0.88, h * 0.84], orange)
    }
  }
  for (let i = 0; i < 3; i++) {
    const [x, y, w, h] = patchArea(i)
    ctx.save()
    ctx.translate(x, y)
    rect(0, 0, w, h, ivory, 63)
    rect(10, 10, w - 20, h - 20, navy, 54)
    rect(15, 15, w - 30, h - 30, ivory, 51)
    ctx.translate(24, 24)
    ctx.beginPath()
    ctx.roundRect(0, 0, w - 48, h - 48, 46)
    ctx.clip()
    landscape(i, w - 48, h - 48)
    rect(0, 0, 552, 104, ivory)
    text(['T O K Y O', 'A M A L F I', 'I C E L A N D'][i], 276, 78, 68, navy)
    if (i === 0)
      for (let k = 0; k < 110; k++) {
        let a = rand() * 550,
          b = 398 - Math.abs(a - 282) * rand() * 0.47
        dot(a, b, 4 + rand() * 17, ['#ffa18c', '#ff796b', '#ffceaa'][k % 3])
      }
    ctx.restore()
    const [sx, sy, sw, sh] = skyArea(i)
    ctx.save()
    ctx.translate(sx, sy)
    ctx.beginPath()
    ctx.roundRect(0, 0, sw, sh, 43)
    ctx.clip()
    landscape(i, sw, sh)
    ctx.restore()
  }
  // Printed miniature facades keep distant windows crisp with one draw call.
  for (let i = 0; i < 12; i++) {
    const [x, y, w, h] = faceArea(i)
    ctx.save()
    ctx.translate(x, y)
    const bg = [
      '#647694',
      '#e2bd97',
      '#294359',
      '#969ca9',
      '#fdb976',
      '#ffd490',
      '#f8e9cf',
      '#ee8d6c',
      '#b53b24',
      '#dcb566',
      '#596377',
      '#e9d9b9',
    ][i]
    rect(0, 0, w, h, bg)
    const cols = i < 4 ? 5 : 3,
      rows = i < 4 ? 10 : 4
    for (let r = 0; r < rows; r++)
      for (let l = 0; l < cols; l++) {
        let dw = w / cols,
          dh = h / rows,
          xx = dw * l + 0.17 * dw,
          yy = dh * r + 0.14 * dh
        rect(xx, yy, dw * 0.63, dh * 0.65, rand() < 0.17 ? '#ffde8b' : '#253d52', i >= 4 ? 12 : 0)
        rect(xx, yy + dh * 0.62, dw * 0.64, dh * 0.044, '#fff6ce')
        if (i > 3) {
          rect(xx - 11, yy + 10, 8, dh * 0.54, '#28766a')
          rect(xx + dw * 0.63 + 3, yy + 10, 8, dh * 0.54, '#28766a')
        }
      }
    ctx.restore()
  }
  return canvas
}
