export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const mix = (a, b, t) => a + (b - a) * t
export function smooth(x, a = 0, b = 1) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const cases = [
  {
    city: 'Tokyo',
    code: 'HND',
    country: 'Japan',
    model: 'Cabin 01',
    style: 'The carry-on',
    detail: 'A compact shell with twin spinner wheels and a telescoping handle.',
    litres: 36,
    weight: '3.1',
    size: '55 × 36 × 23',
    price: 12990,
    colors: [
      ['Tangerine', '#ff5b0d'],
      ['Lagoon', '#168da1'],
      ['Pistachio', '#97b584'],
    ],
  },
  {
    city: 'Amalfi',
    code: 'NAP',
    country: 'Italy',
    model: 'Trunk 02',
    style: 'The weekender',
    detail: 'A wider case with two contrast bands and brass-colored buckles.',
    litres: 64,
    weight: '4.2',
    size: '67 × 44 × 27',
    price: 16990,
    colors: [
      ['Limoncello', '#ffbf12'],
      ['Riviera', '#51bace'],
      ['Pomodoro', '#ec4626'],
    ],
  },
  {
    city: 'Iceland',
    code: 'KEF',
    country: 'Iceland',
    model: 'Check-in 03',
    style: 'The long haul',
    detail: 'Our largest shell pairs fine fluting with reinforced corner caps.',
    litres: 92,
    weight: '5.1',
    size: '77 × 50 × 31',
    price: 19990,
    colors: [
      ['Glacier', '#b4cbd4'],
      ['Midnight', '#444e69'],
      ['Lava', '#e95a38'],
    ],
  },
]
export const fares = (n) => '₹' + n.toLocaleString('en-IN')
export function layout(q, selection = 0) {
  const turn = smooth(q, 0.066, 0.597),
    open = smooth(q, 0.478, 0.844) * (1 - smooth(q, 4.14, 4.694))
  const shop = smooth(q, 4.2, 4.933),
    pack = smooth(q, 3.29, 3.721)
  const index = q < 1.54 ? 0 : q < 2.54 ? 1 : q < 3.54 ? 2 : selection
  const transition = q > 1 && q < 4 ? q % 1 : 0
  const dive = smooth(transition, 0.094, 0.534) * (1 - smooth(transition, 0.54, 0.96))
  const incoming = transition > 0.54
  const world = smooth(q, 0.658, 0.973) * (1 - smooth(q, 3.287, 3.538))
  const grow = world * (incoming ? smooth(transition, 0.54, 0.887) : 1)
  const cover = smooth(transition, 0.296, 0.505) * (1 - smooth(transition, 0.565, 0.826))
  const angle = turn - shop
  const roll = mix(1.263, 0, angle) + 0.124 * Math.sin(q * 3.1) * Math.sin(angle * Math.PI)
  const pitch = mix(-0.087, 0.451, angle) - 0.136 * dive + 0.147 * pack * angle
  const yaw =
    mix(-0.545, -0.303, angle) + Math.sin(q * 3.2) * 0.11 * angle + dive * (incoming ? -0.245 : 0.32)
  const size = mix(0.976, 1.196, angle) * (1 - 0.057 * pack * angle)
  return {
    q,
    turn,
    shop,
    pack,
    index,
    open,
    grow,
    cover,
    dive,
    roll,
    pitch,
    yaw,
    size,
    handle: clamp(1 - smooth(q, 0.101, 0.362) + smooth(q, 4.7, 5)),
    zip: smooth(q, 0.209, 0.543) * (1 - smooth(q, 4.556, 4.84)),
    loading: smooth(q, 3.54, 4),
    stow: smooth(q, 4.32, 4.63),
    transition,
  }
}
export function itemCount(rows) {
  return rows.reduce((n, x) => n + x.qty, 0)
}
export function restoreRows(string) {
  try {
    const a = JSON.parse(string)
    if (!Array.isArray(a)) return []
    return a.filter(
      (r) =>
        Number.isInteger(r?.model) &&
        Number.isInteger(r.color) &&
        cases[r.model]?.colors[r.color] &&
        Number.isInteger(r.qty) &&
        r.qty > 0 &&
        r.qty < 100,
    )
  } catch {
    return []
  }
}
export function scrollTrack() {
  let current = 0,
    goal = 0,
    start = 0,
    velocity = 0,
    slope = 0
  let clock = 0,
    duration = 0,
    previous = null
  function set(value) {
    clock = duration = velocity = slope = 0
    previous = null
    return (current = goal = start = value)
  }
  function step(target, now, instant = false) {
    if (instant) return set(target)
    const elapsed = previous === null ? 16 : now - previous
    // An idle gap or a missed frame must never skip a destination.
    const dt = clamp(elapsed, 0, current === goal ? 16.67 : 38)
    previous = now
    if (target !== goal) {
      const remaining = target - current
      if (Math.abs(remaining) < 1e-6) return set(target)
      const size = Math.abs(remaining)
      const change = Math.min(size, Math.abs(target - goal))
      // A whole leg takes 2.65s. Keep small wheel and touch adjustments
      // responsive, including when the user interrupts a longer move.
      duration = Math.max(155 + 920 * change, 2650 * change, Math.min(1350, size * 1660))
      // Preserve velocity on a continuing gesture. A reversal starts from
      // the pose actually on screen, with no kick in the previous direction.
      slope = clamp((velocity * duration) / remaining, 0, 2.3)
      clock = 0
      start = current
      goal = target
    }
    if (current === goal) return current
    clock += dt
    if (clock >= duration) {
      velocity = 0
      return (current = goal)
    }
    const t = clock / duration,
      u = 1 - t
    const fraction = t * t * (3 - 2 * t) + slope * t * u * u
    velocity = ((goal - start) * (6 * t * u + slope * u * (1 - 3 * t))) / duration
    current = mix(start, goal, fraction)
    return current
  }
  return { set, step }
}
