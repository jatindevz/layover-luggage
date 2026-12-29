import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { layout, scrollTrack, cases, restoreRows, itemCount } from '../dist/story.js'
import { luggage } from '../dist/scene/luggage.js'
import { destination } from '../dist/scene/world.js'
import { group } from '../dist/scene/studio.js'
import { kit } from '../dist/scene/packing.js'

test('six scroll stops keep the right model and case position', () => {
  assert.equal(layout(0).open, 0)
  assert.equal(layout(0).handle, 1)
  for (let q = 1; q <= 3; q++) {
    const p = layout(q)
    assert.equal(p.index, q - 1)
    assert.equal(p.open, 1)
    assert.equal(p.grow, 1)
    assert.equal(p.cover, 0)
  }
  assert.equal(layout(4).loading, 1)
  assert.equal(layout(4).grow, 0)
  assert.equal(layout(4).stow, 0)
  assert.equal(layout(4.3).stow, 0)
  assert.equal(layout(4.64).stow, 1)
  assert.equal(layout(5).open, 0)
  assert.equal(layout(5, 2).index, 2)
})
test('a model changes while the outgoing scene is fully covered', () => {
  let last = 0
  for (let i = 0; i <= 5000; i++) {
    const p = layout(i / 1000)
    if (last !== p.index) assert.equal(p.cover, 1)
    last = p.index
    assert.ok(Object.values(p).every(Number.isFinite))
    for (const k of ['open', 'handle', 'zip', 'loading', 'stow', 'grow', 'cover', 'dive'])
      assert.ok(p[k] >= 0 && p[k] <= 1)
  }
})
test('one stop takes about 2.65 seconds across frame rates, small gestures settle quickly', () => {
  for (const fps of [30, 60, 90, 120]) {
    const track = scrollTrack()
    let ms = 0
    while (track.step(1, ms) !== 1 && ms < 3100) ms += 1000 / fps
    assert.ok(ms >= 2600 && ms <= 2700, `${fps}Hz took ${ms} ms`)
    const start = ms
    while (track.step(1.05, ms) !== 1.05 && ms - start < 400) ms += 1000 / fps
    assert.ok(ms - start < 260)
  }
})
test('scroll animation follows fast reversals, holds still, and respects motion off', () => {
  const s = scrollTrack(),
    angles = new Set()
  let p = 0
  for (let i = 0; i < 180; i++) {
    const next = s.step(1, (i * 1000) / 60)
    assert.ok(p <= next && next <= 1)
    p = next
    angles.add(layout(p).roll)
  }
  assert.equal(p, 1)
  assert.ok(angles.size >= 72)
  for (let i = 180; i < 215; i++) p = s.step(2, (i * 1000) / 60)
  for (let i = 215; i < 415; i++) {
    const next = s.step(0, (i * 1000) / 60)
    assert.ok(next <= p && next >= 0)
    p = next
  }
  assert.equal(p, 0)
  assert.equal(s.step(5, 7001, true), 5)
  assert.equal(s.step(5, 7101), 5)
})
test('the generated models have finite vertices and reversible transformations', () => {
  const scene = group(null)
  for (const i of [0, 1, 2]) {
    const base = group(scene),
      update = luggage(base, undefined, i)
    const town = destination(base, undefined, i)
    update(0, 1, 0, 0)
    town.animate(0)
    base.updateMatrixWorld(true)
    const rest = base.children[1].matrixWorld.clone()
    update(1, 0, 1, 2)
    town.animate(0.35)
    base.updateMatrixWorld(true)
    assert.ok(!rest.equals(base.children[1].matrixWorld))
    update(0, 1, 0, 0)
    base.updateMatrixWorld(true)
    assert.ok(rest.equals(base.children[1].matrixWorld))
  }
  const contents = group(scene)
  const pack = kit(contents, undefined)
  pack(0.5)
  pack(1)
  const y = contents.children[0].position.y
  pack(1, 0.5)
  assert.ok(contents.children[0].position.y < y)
  pack(1, 1)
  assert.ok(contents.children.every((child) => !child.visible))
  pack(1, 0)
  assert.equal(contents.children[0].position.y, y)
  scene.traverse((o) => {
    if (o.geometry) {
      o.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
      assert.ok(o.geometry.index.count > 0)
      o.geometry.dispose()
    }
  })
})
test('all nine variants have offline art and survive a bag reload', () => {
  const rows = cases.flatMap((p, model) =>
    p.colors.map((v, color) => {
      let shot = color ? '5-' + model + '-' + color : model ? '5-' + model : 0
      assert.ok(existsSync('dist/art/' + shot + '.webp'))
      return { model, color, qty: 1 }
    }),
  )
  assert.equal(itemCount(rows), 9)
  assert.deepEqual(restoreRows(JSON.stringify(rows)), rows)
  assert.deepEqual(restoreRows('[null,{"model":3,"color":1,"qty":1}]'), [])
  assert.deepEqual(restoreRows('bad'), [])
  const html = readFileSync('dist/index.html', 'utf8')
  for (const [, file] of html.matchAll(/(?:src|href)="\.\/(.*?)"/g))
    assert.ok(existsSync('dist/' + file), file)
  for (let i = 1; i < 36; i++) assert.ok(existsSync('dist/art/steps/' + (i / 36).toFixed(3) + '.webp'))
  for (let i = 1; i <= 10; i++)
    assert.ok(existsSync('dist/art/steps/' + (3.55 + i * 0.04).toFixed(3) + '.webp'))
  for (let i = 1; i <= 32; i++)
    assert.ok(existsSync('dist/art/steps/' + (4 + i / 33).toFixed(3) + '.webp'))
})
