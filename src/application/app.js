import { clamp, layout, cases, smooth, mix, scrollTrack } from '../domain/story.js'
import { shop, productImage } from '../presentation/shop.js'
const $ = (s) => document.querySelector(s)
const stage = $('#stage'),
  view = $('#view'),
  screen = $('.screen'),
  drag = $('#drag'),
  shadow = $('#shadow')
let canvas = $('#scene')
const baggage = $('.baggage')
const poster = $('#poster'),
  route = $('.flight'),
  flight = $('#flyover'),
  belt = $('.track'),
  go = $('.go'),
  spin = $('#rotate')
const copies = ['hero', 'destination', 'pack', 'shop'].map((x) => $('.' + x))
const chapters = ['departure', 'tokyo', 'amalfi', 'iceland', 'pack', 'collection']
const ids = chapters.map((x) => '#' + x)
const names = ['Departure', 'Tokyo', 'Amalfi', 'Iceland', 'Packing', 'Collection']
$('.steps').innerHTML = ids
  .map((id, i) => '<a title="' + names[i] + '" aria-label="' + names[i] + '" href="' + id + '"></a>')
  .join('')
const dots = [...document.querySelectorAll('.steps a')]
const mq = matchMedia('(prefers-reduced-motion: reduce)')
let preference
try {
  preference = localStorage.getItem('layover-motion')
} catch {}
let motion = preference ? preference === 'on' : !mq.matches
const travelTrack = scrollTrack()
let h = 0,
  leg = 0,
  w = 0,
  small = false,
  pos = 0,
  target = 0,
  time = 0,
  prev = 0,
  raf,
  viewer
let requested = 0,
  model = 0,
  shade = 0,
  swapping,
  active = -1,
  dragging,
  spinElapsed = null,
  yaw = 0,
  tilt = 0,
  targetYaw = 0,
  targetTilt = 0
let lastHint,
  imagePath = '',
  revealed = false,
  flightIndex = -1,
  ready = false,
  off = false
function stopSpin() {
  spinElapsed = null
  yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw))
  targetYaw = yaw
}
function reset() {
  stopSpin()
  targetYaw = targetTilt = 0
}
function request() {
  if (!raf && !document.hidden) raf = requestAnimationFrame(frame)
}
function toggleMenu(open = false) {
  $('#nav').classList.toggle('open', open)
  $('#toggle').setAttribute('aria-expanded', String(open))
  $('#toggle use').setAttribute('href', open ? '#close' : '#menu')
}
$('#toggle').onclick = () => toggleMenu(!$('#nav').classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!e.target.closest('#toggle')) toggleMenu()
  const a = e.target.closest('a')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const n = ids.indexOf(a.getAttribute('href'))
  if (n < 0) return
  e.preventDefault()
  travel(n)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu()
})
function travel(n) {
  if (location.hash !== ids[n]) history.pushState(null, '', ids[n])
  reset()
  window.scrollTo({ top: n * leg, behavior: 'instant' })
  scroll()
}
function scroll() {
  const raw = clamp(scrollY / leg, 0, 5)
  const next = Math.abs(raw - Math.round(raw)) * leg <= 1 ? Math.round(raw) : raw
  // Skip the intervening destinations on long jumps, including history navigation.
  if (ready && Math.abs(next - target) > 1.15) {
    pos = travelTrack.set(next)
    reset()
    if (motion)
      screen.animate?.([{ opacity: 0.25 }, { opacity: 1 }], { duration: 850, easing: 'ease-out' })
  }
  target = next
  document.body.classList.toggle('end', scrollY > 5 * leg + 1)
  if (!dragging && Math.abs(target - pos) > 0.012) reset()
  request()
}
function resize() {
  w = screen.clientWidth
  h = screen.clientHeight
  leg = $('#collection').offsetTop / (chapters.length - 1) || 3 * h
  small = (w <= 760 || w / h <= 0.8) && !(w > h && h <= 520)
  const old = target
  scroll()
  if (!ready || !motion || Math.abs(old - target) > 0.075) pos = travelTrack.set(target)
  request()
}
function sync() {
  if (!motion && spinElapsed !== null) reset()
  $('#motion').setAttribute('aria-checked', String(motion))
  $('#motion').title = motion ? 'Pause motion' : 'Enable motion'
  request()
}
$('#motion').onclick = () => {
  motion = !motion
  preference = motion ? 'on' : 'off'
  try {
    localStorage.setItem('layover-motion', preference)
  } catch {}
  sync()
}
mq.addEventListener('change', () => {
  if (!preference) {
    motion = !mq.matches
    sync()
  }
})
addEventListener('resize', resize)
addEventListener('scroll', scroll, { passive: true })
addEventListener('popstate', () => {
  reset()
  request()
})
document.addEventListener('visibilitychange', () => {
  prev = 0
  request()
})
drag.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !viewer) return
  stopSpin()
  drag.setPointerCapture(e.pointerId)
  dragging = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, tilt }
  targetYaw = yaw
  targetTilt = tilt
})
drag.onpointermove = (e) => {
  if (!dragging || dragging.id !== e.pointerId) return
  targetYaw = dragging.yaw + (e.clientX - dragging.x) * 0.0065
  targetTilt = clamp(dragging.tilt + (e.clientY - dragging.y) * 0.0035, -0.39, 0.42)
  request()
}
drag.onlostpointercapture = () => {
  dragging = null
  request()
}
drag.onkeydown = (e) => {
  if (!['Home', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
  e.preventDefault()
  if (spinElapsed !== null) stopSpin()
  if (e.key === 'Home') reset()
  if (e.key === 'ArrowLeft') targetYaw -= 0.2
  if (e.key === 'ArrowRight') targetYaw += 0.2
  if (e.key === 'ArrowDown') targetTilt = Math.min(targetTilt + 0.1, 0.42)
  if (e.key === 'ArrowUp') targetTilt = Math.max(targetTilt - 0.1, -0.39)
  request()
}
spin.onclick = () => {
  if (spinElapsed !== null || Math.abs(yaw) + Math.abs(tilt) > 0.02) reset()
  else if (motion) spinElapsed = 0
  else targetYaw = 1.02
  request()
}
function chapter(i) {
  if (active === i) return
  active = i
  dots.forEach((dot, n) => {
    if (n === i) dot.setAttribute('aria-current', 'step')
    else dot.removeAttribute('aria-current')
  })
  $('#progress').textContent = '0' + (i + 1) + ' / 06'
  go.href = ids[(i + 1) % 6]
  go.lastElementChild.textContent = [
    'Scroll to open',
    'Next stop',
    'Next stop',
    'Pack your case',
    'Collection',
    'Back to start',
  ][i]
  if (i >= 1 && i <= 3) {
    const p = cases[i - 1]
    $('#city').textContent = p.city
    $('#airport').textContent = p.country + ' / ' + p.code
    copies[1].dataset.id = i - 1
    document.querySelectorAll('.places a').forEach((link, n) => {
      if (n === i - 1) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
  }
}
function reveal(index, alpha, shift) {
  const node = copies[index]
  node.hidden = alpha <= 0.001
  node.inert = alpha < 0.48
  if (!node.hidden) {
    node.style.opacity = alpha
    node.style.transform = small ? 'translate(-50%,' + shift + 'px)' : 'translate(' + shift + 'px,-50%)'
  }
}
function posterSrc(src) {
  if (src === imagePath) return
  imagePath = src
  const img = new Image()
  img.onload = () => {
    if (imagePath === src) {
      poster.src = src
    }
  }
  img.src = src
}
const closingFrame = (i) => './art/steps/' + (4 + i / 33).toFixed(3) + '.webp'
function fallback(p) {
  const q = p.q
  if (q >= 4.985 || (q >= 4.72 && (model || shade))) posterSrc(productImage(model, shade))
  else if (q > 4.015) posterSrc(closingFrame(clamp(Math.round((q - 4) * 33), 1, 32)))
  else if (q > 3.55 && q < 3.97) {
    const i = clamp(Math.round((q - 3.55) / 0.04), 1, 10)
    posterSrc('./art/steps/' + (3.55 + i * 0.04).toFixed(3) + '.webp')
  } else if (q < 1) {
    const i = Math.round(q * 36)
    posterSrc(
      i === 0
        ? './art/0.webp'
        : i === 36
          ? './art/1.webp'
          : './art/steps/' + (i / 36).toFixed(3) + '.webp',
    )
  } else if (q >= 3.54) posterSrc('./art/4.webp')
  else posterSrc('./art/' + clamp(Math.floor(q + 0.46), 1, 3) + '.webp')
}
function paint(p) {
  const { q, cover, turn, shop, dive, transition } = p
  const stop = Math.floor(q + 0.46)
  const idx = q < 0.52 ? 0 : q < 1 ? 1 : q >= 4.54 ? 5 : q >= 3.54 ? 4 : stop
  chapter(idx)
  const a = 1 - smooth(q, 0.14, 0.485),
    d = smooth(q, 0.527, 0.842) * (1 - smooth(q, 3.29, 3.523)) * (1 - smooth(dive, 0.18, 0.836))
  const g = smooth(q, 3.562, 3.924) * (1 - smooth(q, 4.187, 4.526)),
    buy = smooth(q, 4.55, 4.899)
  reveal(0, a, -72 * (1 - a))
  reveal(1, d, (1 - d) * (transition > 0.54 ? 49 : -49))
  reveal(2, g, (1 - g) * 40)
  reveal(3, buy, (1 - buy) * 58)
  route.style.opacity = a
  route.style.transform = 'translateX(' + (-a * 2 + 2) + '%)'
  flight.style.opacity = cover
  if (cover > 0) {
    const n = Math.floor(q)
    if (n !== flightIndex) {
      flightIndex = n

      $('#stampLabel').textContent = n === 3 ? 'Layover air' : 'Now arriving'
      $('#stampCode').textContent = n === 3 ? 'BAG' : cases[n].code
      $('#stampPlace').textContent = n === 3 ? 'Baggage claim' : cases[n].city
      flight.dataset.route = n
    }
    const pass = (transition - 0.54) * 2.5
    const angle = n === 1 ? -12 : n === 2 ? 10 : -4
    $('.gate').style.transform =
      'translate(' +
      pass * (n === 1 ? 66 : n === 2 ? -46 : 0) +
      '%,' +
      pass * (n === 3 ? -74 : 10) +
      '%) rotate(' +
      (angle + pass * 19) +
      'deg) scale(' +
      (1 + Math.pow(pass, 2) * 0.62) +
      ')'
    flight.style.clipPath =
      n === 1
        ? 'circle(' + 80 * cover + 'vmax at 60% 49%)'
        : n === 2
          ? 'inset(0 ' + (1 - cover) * 90 + '% 0 0)'
          : 'inset(' + (1 - cover) * 96 + '% 0 0 0)'
  }
  const load = turn - shop
  const beltOn =
    smooth(q, 0.15, 0.301) * (1 - smooth(q, 0.349, 0.473)) +
    smooth(q, 4.454, 4.645) * (1 - smooth(q, 4.75, 4.958))
  belt.style.opacity = beltOn
  baggage.hidden = beltOn === 0
  if (!baggage.hidden) {
    const t = q < 1 ? (q - 0.15) / 0.323 : (q - 4.454) / 0.504
    baggage.style.opacity = beltOn
    baggage.firstElementChild.style.transform =
      'translateX(' + ((small ? -33 : 0) - t * (small ? 24 : 33)) + 'vw)'
  }
  belt.firstElementChild.style.transform = 'translateX(' + q * 10 + '%)'
  belt.style.top = (small ? 73 : 75) + '%'
  const base = small ? Math.min(w * 1.42, h * (h < 410 ? 0.558 : h < 716 ? 0.608 : 0.674)) : Math.min(h * 1.203, w * 0.964)
  const display = small ? Math.min(w * 1.216, h * 0.69) : Math.min(w * 0.779, h * 1.034)
  const shopSize = small
    ? Math.min(w * 1.077, h * (h < 410 ? 0.431 : h <= 690 ? 0.478 : 0.547))
    : Math.min(h * 1.124, w * 0.89)
  const width = mix(mix(base, display, turn), shopSize, shop)
  let cx = w * (small ? 0.509 : mix(mix(0.636, 0.686, turn), 0.692, shop))
  let cy =
    h * (small ? mix(mix(0.554, 0.626, turn), 0.408, shop) : mix(mix(0.493, 0.546, turn), 0.492, shop))
  if (small && h < 716) cy += h * (0.01 + 0.016 * shop)
  cx += Math.sin(load * Math.PI) * w * 0.029
  if (motion) cy += Math.sin(time * 1.43) * h * 0.005 * (1 - load)
  const zoom = 1 + 0.84 * dive
  cx = mix(cx, w * 0.543, dive)
  cy += dive * h * 0.065
  view.style.width = width + 'px'
  view.style.left = cx + 'px'
  view.style.top = cy + 'px'
  view.style.transform = 'translate(-50%,-50%) scale(' + zoom + ')'
  const offset = width * (0.353 - load * 0.038)
  shadow.style.opacity = (1 - dive) * (0.89 + 0.11 * load)
  shadow.style.left = cx + width * (0.048 - 0.058 * load) + 'px'
  shadow.style.top = cy + offset + 'px'
  shadow.style.width = width * (0.638 + 0.27 * load) + 'px'
  shadow.style.height = width * (0.082 + 0.095 * load) + 'px'
  shadow.style.transform = 'translate(-50%,-50%) rotate(' + (-6 + 8 * load) + 'deg)'
  drag.style.width = width * (0.556 + 0.238 * load) + 'px'
  drag.style.left = cx + 'px'
  drag.style.top = cy + 'px'
  drag.style.height = width * 0.706 + 'px'
  drag.style.transform = 'translate(-50%,-50%)'
  if (viewer) {
    const hex = q >= 3.54 ? cases[model].colors[shade][1] : null
    try {
      const resolution =
        Math.min(h * 1.22, w * (small ? 1.41 : 1.05)) * Math.min(window.devicePixelRatio || 1, 1.7)
      const drawn = viewer.render(
        p,
        time,
        yaw + (motion ? Math.sin(time * 0.76) * 0.041 : 0),
        tilt,
        hex,
        resolution,
      )
      if (drawn !== false && !revealed && !off) {
        view.classList.add('active')
        revealed = true
      }
    } catch (err) {
      lose(err)
    }
  } else fallback(p)
  const hint = Math.abs(yaw) + Math.abs(tilt) > 0.025 ? 'Reset view' : 'Drag to rotate'
  if (lastHint !== hint) {
    spin.querySelector('span').textContent = lastHint = hint
  }
}
function frame(now) {
  raf = 0
  if (document.hidden) return
  const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0.017)
  prev = now
  if (motion && !$('dialog').open) time += dt * 0.48
  pos = travelTrack.step(target, now, !motion)
  const follow = motion ? 1 - Math.exp(-(dragging ? 20 : 5) * dt) : 1
  if (spinElapsed !== null) {
    spinElapsed += dt
    yaw = 2 * Math.PI * smooth(spinElapsed, 0, 4.5)
    if (spinElapsed >= 4.5) {
      spinElapsed = null
      yaw = targetYaw = 0
    }
  } else yaw = mix(yaw, targetYaw, follow)
  tilt = mix(tilt, targetTilt, follow)
  if (Math.abs(yaw - targetYaw) < 0.0005) yaw = targetYaw
  if (Math.abs(tilt - targetTilt) < 0.0005) tilt = targetTilt
  const p = layout(pos, model)
  paint(p)
  if (
    pos !== target ||
    spinElapsed !== null ||
    yaw !== targetYaw ||
    tilt !== targetTilt ||
    (motion && !$('dialog').open && scrollY < 5 * leg + 0.6 * h && viewer)
  )
    request()
}
$('dialog').addEventListener('close', request)
shop((i, c, change) => {
  requested++
  const id = requested
  const assign = () => {
    model = i
    shade = c
    reset()
    request()
  }
  swapping?.cancel()
  swapping = null
  if (change && motion && pos > 4.66) {
    const duration = 820
    swapping = stage.animate(
      [
        { transform: 'translateX(0)', opacity: 1 },
        { transform: 'translateX(-7%)', opacity: 0, offset: 0.46 },
        { transform: 'translateX(7%)', opacity: 0, offset: 0.5 },
        { transform: 'translateX(0)', opacity: 1 },
      ],
      { duration, easing: 'ease-in-out' },
    )
    setTimeout(() => {
      if (requested === id) assign()
    }, duration * 0.48)
  } else assign()
}, travel)
function lose(err) {
  if (off) return
  off = true
  console.warn('Using the rendered luggage tour.', err?.message || '')
  view.classList.remove('active')
  viewer?.dispose()
  viewer = null
  drag.hidden = spin.hidden = true
  if (!navigator.connection?.saveData) {
    const cache = Array.from(
      { length: 35 },
      (_, i) => './art/steps/' + ((i + 1) / 36).toFixed(3) + '.webp',
    )
    cache.push('./art/1.webp', './art/2.webp', './art/3.webp', './art/4.webp')
    for (let i = 1; i <= 10; i++) cache.push('./art/steps/' + (3.55 + i * 0.04).toFixed(3) + '.webp')
    for (let i = 1; i <= 32; i++) cache.push(closingFrame(i))
    function warm() {
      if (cache.length) {
        const im = new Image()
        im.onload = im.onerror = warm
        im.src = cache.shift()
      }
    }
    warm()
    warm()
  }
  request()
}
async function start() {
  try {
    if (new URLSearchParams(location.search).has('lite')) return lose()
    const { studio } = await import('../infrastructure/scene/host.js')
    viewer = await studio(canvas, lose, request)
    canvas = $('#scene')
    canvas.addEventListener('webglcontextlost', lose)
    request()
    const queue = [0, 1, 2]
    const next = () => {
      if (!viewer || !queue.length || viewer.background) return
      viewer.preload(queue.shift())
      schedule(next)
    }
    function schedule(fn) {
      if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 1200 })
      else setTimeout(fn, 390)
    }
    schedule(next)
  } catch (error) {
    lose(error)
  }
}
resize()
pos = travelTrack.set(target)
ready = true
sync()
start()
addEventListener('pagehide', (e) => {
  if (!e.persisted) {
    viewer?.dispose()
    cancelAnimationFrame(raf)
  }
})
