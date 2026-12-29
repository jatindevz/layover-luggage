import { cases, fares, itemCount, restoreRows } from '../domain/story.js'
const $ = (s) => document.querySelector(s)
export const productImage = (m, c) => './art/' + (c ? '5-' + m + '-' + c : m ? '5-' + m : '0') + '.webp'
const dialog = $('dialog'),
  content = $('#contents')
const key = 'layover.bag.v1'
export function shop(change, travel) {
  let selected = 0,
    shade = 0,
    rows = []
  try {
    rows = restoreRows(localStorage.getItem(key))
  } catch {}
  const count = () => ($('#count').textContent = itemCount(rows))
  count()
  function save() {
    count()
    try {
      localStorage.setItem(key, JSON.stringify(rows))
    } catch {}
  }
  const sizes = ['Cabin', 'Trunk', 'Check-in']
  $('#choices').innerHTML = sizes
    .map((k, i) => '<button data-case="' + i + '">' + k + '</button>')
    .join('')
  function select(i, c = 0) {
    const modelChange = i !== selected
    selected = i
    shade = c
    const p = cases[i]
    $('#modelTitle').textContent = p.model
    $('#summary').textContent = p.style + ' · ' + p.litres + ' L · ' + p.weight + ' kg'
    $('#amount').textContent = fares(p.price)
    document
      .querySelectorAll('[data-case]')
      .forEach((button, k) => button.setAttribute('aria-pressed', k === i))
    if (modelChange || !$('#colors').childElementCount) {
      $('#colors').innerHTML = p.colors
        .map(
          ([name, color], j) =>
            '<button style="--color:' +
            color +
            '" data-color="' +
            j +
            '" title="' +
            name +
            '" aria-label="' +
            name +
            '"></button>',
        )
        .join('')
    }
    document
      .querySelectorAll('[data-color]')
      .forEach((btn, k) => btn.setAttribute('aria-pressed', k === c))
    $('#shade').textContent = p.colors[c][0]
    change(i, c, modelChange)
  }
  function panel(title, body) {
    $('#heading').textContent = title
    content.innerHTML = body
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  function cart() {
    let total = 0
    const list = rows
      .map(({ model, color, qty }, index) => {
        const item = cases[model],
          name = item.model + ' in ' + item.colors[color][0]
        total += item.price * qty
        return `<div class="row"><img src="${productImage(model, color)}" alt=""><div><strong>${item.model}</strong><br><small>${item.colors[color][0]} · ${item.litres} L</small><div class="qty">
    <button data-delta="-1" data-row="${index}" aria-label="${qty === 1 ? 'Remove' : 'Decrease'} ${name}">−</button>${qty}
    <button data-delta="1" data-row="${index}" aria-label="Increase ${name}" ${qty >= 99 ? 'disabled' : ''}>+</button>
   </div></div><strong>${fares(item.price * qty)}</strong></div>`
      })
      .join('')
    panel(
      'Your bag.',
      rows.length
        ? list +
            `<div class="row"><strong>Subtotal</strong><strong>${fares(total)}</strong></div>
   <small>Concept store. This demo uses sample prices. No payment or order will be processed.</small>
   <button class="cta" data-pass>Preview boarding pass</button><button data-go="5" class="more">Continue shopping</button>`
        : '<p>Your bag is empty. Pick a size and a color for your next trip.</p><button class="cta" data-go="5">Explore collection</button>',
    )
  }
  function details() {
    const p = cases[selected]
    panel(
      p.model,
      `<p>${p.detail}</p>` +
        [
          ['Capacity', p.litres + ' L'],
          ['Dimensions', p.size + ' cm'],
          ['Weight', p.weight + ' kg'],
          ['Finish', p.colors[shade][0]],
          ['Price', fares(p.price)],
        ]
          .map(([key, value]) => `<div class="row"><span>${key}</span><strong>${value}</strong></div>`)
          .join('') +
        '<small>Illustrative product specifications. Airline baggage limits vary.</small><button class="cta" data-add>Add to bag</button>',
    )
  }
  function story() {
    panel(
      'Our story.',
      `<p>We started with a question. What if a suitcase could show you where you’re going?</p>
  <p>The first sketch was a little train looping around Tokyo Tower. Then came the yellow umbrellas of Amalfi and a red lighthouse on the Icelandic coast. Each became a miniature world inside a different case.</p>
  <p>Layover is a 3D design concept. The models and prices are illustrative.</p><button class="cta" data-go="1">Visit Tokyo</button>`,
    )
  }
  function add() {
    const found = rows.find((x) => x.model === selected && x.color === shade)
    if (found) found.qty = Math.min(99, found.qty + 1)
    else rows.push({ model: selected, color: shade, qty: 1 })
    save()
    cart()
  }
  $('#add').onclick = add
  $('#dismiss').onclick = () => dialog.close()
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close()
  })
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    const a = btn.dataset
    if ('case' in a) select(+a.case)
    if ('color' in a) select(selected, +a.color)
    if ('dialog' in a) ({ cart, story, specs: details })[a.dialog]()
    if ('add' in a) add()
    if ('go' in a) {
      dialog.close()
      travel(+a.go)
    }
    if ('delta' in a) {
      const idx = +a.row
      if ((rows[idx].qty += Number(a.delta)) <= 0) rows.splice(idx, 1)
      save()
      cart()
      const next =
        content.querySelector(
          '[data-row="' + Math.min(rows.length - 1, idx) + '"][data-delta="' + a.delta + '"]:enabled',
        ) || content.querySelector('button')
      next?.focus({ preventScroll: true })
    }
    if ('pass' in a) {
      panel(
        'Boarding pass.',
        `<div class="row"><strong>Layover Air</strong><span>Demo · ${itemCount(rows)} cases</span></div>
    ${rows.map((r) => '<p>' + cases[r.model].model + ' · ' + cases[r.model].colors[r.color][0] + ' × ' + r.qty + '</p>').join('')}
    <div class="barcode" aria-hidden="true"></div><small>Souvenir only. No flight or purchase has been booked.</small>
    <button class="cta" data-go="0">Back to departure</button><button class="more" data-dialog="cart">Back to bag</button>`,
      )
    }
  })
  select(0)
}
