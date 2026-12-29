import { escape as e } from './markup.js'
import { lunarPrediction } from './n3-adventure-state.js'

const option = (label, i, selected) => `<option value="${i}" ${selected === i ? 'selected' : ''}>${e(label)}</option>`
const select = (name, labels, selected) => `<select name="${name}"><option value="">選んでください</option>${labels.map((label, i) => option(label, i, selected)).join('')}</select>`
const choices = (options, answer, multi = false) => options.map((label, index) =>
  `<label class="n3-choice"><input type="${multi ? 'checkbox' : 'radio'}" name="choice" value="${index}" ${(multi ? Array.isArray(answer) && answer.includes(index) : answer === index) ? 'checked' : ''}> <span>${e(label)}</span></label>`).join('')

function reorder(options, chosen) {
  const order = Array.isArray(chosen) && new Set(chosen).size === options.length
    && chosen.every(index => Object.hasOwn(options, index)) ? chosen : options.map((_, i) => i)
  return `<ol class="n3-order" data-n3-order>${order.map(i => `<li data-index="${i}"><span>${e(options[i])}</span><button type="button" data-n3-move="-1" aria-label="${e(options[i])}を上へ">↑</button><button type="button" data-n3-move="1" aria-label="${e(options[i])}を下へ">↓</button></li>`).join('')}</ol>`
}

function lock(task, answer, result) {
  const code = Array.isArray(answer) ? answer : []
  return `<div class="n3-lock">
    <output data-n3-lock-slots aria-live="polite">${code.map(i => e(task.options[i] ?? '')).join(' → ') || '―　―　―'}</output>
    <div class="actions">${task.options.map((label, i) => `<button type="button" class="button secondary n3-key key-${i}" data-n3-lock-key="${i}">${label}</button>`).join('')}
    <button type="button" class="button secondary" data-n3-lock-key="undo">一つ戻す</button></div>
    <input type="hidden" name="code" value="${code.join(',')}">
    ${result ? '<strong class="pill green">鍵を見つけた</strong>' : ''}</div>`
}

function lunar(task, answer, result) {
  const mass = task.fixedMass ?? answer?.[0] ?? 60
  const estimate = lunarPrediction(mass)
  return `<div class="n3-fields">
    <label>質量（kg） <input name="mass" type="number" min="0" max="500" step="0.1" value="${e(mass)}" ${task.fixedMass === undefined ? '' : 'readonly'}></label>
    <label>月で働く重力の予想（kgf） <input name="guess" type="number" min="0" max="500" step="any" inputmode="decimal" value="${e(answer?.[1] ?? '')}"></label>
    </div>${result && estimate !== null ? lunarBars(mass, estimate) : ''}`
}

function lunarBars(mass, estimate) {
  return `<div class="n3-weights"><label>地球 ${Number(mass).toFixed(1)} kgf <meter min="0" max="${Math.max(mass, 1)}" value="${mass}"></meter></label><label>月 約${estimate.toFixed(1)} kgf <meter min="0" max="${Math.max(mass, 1)}" value="${estimate}"></meter></label><p lang="vi">Khối lượng không đổi. Biểu đồ so sánh lực hấp dẫn theo mô hình gần đúng 1/6. kgf là đơn vị lực, khác với kg là đơn vị khối lượng.</p></div>`
}

function branchActions(task, branch, choice) {
  return branch !== undefined && task.branches[branch]
    ? `<label>行動 ${select('branch-action', task.branches[branch], choice)}</label>` : ''
}

function comparisonCards(task) {
  if (task.maps) return `<div class="n3-fields n3-map">${task.maps.map(card =>
    `<figure><figcaption><strong>${e(card.title)}</strong>　${e(card.description)}</figcaption>
      <div class="n3-bank n3-bank-${card.bank}" aria-hidden="true"><span>${e(card.town)}</span><b>川</b></div></figure>`).join('')}</div>`
  if (task.cards) return `<div class="n3-fields n3-map">${task.cards.map(loc => `<p>${e(loc)}</p>`).join('')}</div>`
  return ''
}

export function taskView(task, index, answer, result) {
  const { type, prompt, options } = task
  const label = (ja, vi) => task.bilingual ? ja + ' / ' + vi : ja
  let control
  if (type === 'order') control = reorder(options, answer)
  else if (type === 'lock') control = lock(task, answer, result)
  else if (type === 'sort') control = `<div class="n3-classification">${options.map((label, i) =>
    `<label><span>${e(label)}</span>${select('class-' + i, task.categories, answer?.[i])}</label>`).join('')}</div>`
  else if (type === 'gap') control = `<label>空欄 <input type="text" name="gap" maxlength="100" value="${e(answer ?? '')}"></label>`
  else if (type === 'lunar') control = lunar(task, answer, result)
  else if (type === 'branch') control = `<div class="n3-fields"><label>場面 ${select('branch', options, answer?.[0])}</label>
    <div data-n3-branch-actions>${branchActions(task, answer?.[0], answer?.[1])}</div></div>`
  else control = `${comparisonCards(task)}${choices(options, answer, Array.isArray(task.expected))}`
  const consequence = type === 'branch' && result ? task.consequences[answer?.[0]]?.[answer?.[1]] : ''
  return `<form class="n3-task n3-task-${type}" data-n3-task="${index}" novalidate>
    <fieldset><legend>${e(prompt)}</legend>${control}</fieldset>
    <div class="actions"><button type="submit" class="button primary">${label('確認', 'Kiểm tra')}</button><button class="button secondary" type="button" data-n3-hint>${label('ヒント', 'Gợi ý')}</button>
    <button class="button secondary" type="button" data-n3-reveal>${label('解説を見る', 'Xem giải thích')}</button></div>
    <p data-n3-feedback role="status" lang="vi">${result ? '〇 ' + e(task.feedback) : ''}${consequence ? ` <span lang="ja">${e(consequence)}</span>` : ''}</p>
  </form>`
}

export function readTask(form, task) {
  const fields = new FormData(form)
  const numeric = name => {
    const value = fields.get(name)
    return typeof value === 'string' && value.trim() && Number.isFinite(Number(value)) ? Number(value) : -1
  }
  if (task.type === 'order') return [...form.querySelectorAll('[data-index]')].map(li => Number(li.dataset.index))
  if (task.type === 'lock') return (fields.get('code') || '').split(',').filter(Boolean).map(Number)
  if (task.type === 'sort') return task.options.map((_, i) => numeric('class-' + i))
  if (task.type === 'gap') return String(fields.get('gap') ?? '').trim()
  if (task.type === 'lunar') return [numeric('mass'), numeric('guess')]
  if (task.type === 'branch') return [numeric('branch'), numeric('branch-action')]
  if (Array.isArray(task.expected)) return fields.getAll('choice').map(Number)
  return numeric('choice')
}

export function updateWidget(form, task, target) {
  if (target.matches('[data-n3-move]')) {
    const item = target.closest('li')
    const up = target.dataset.n3Move === '-1'
    const neighbor = up ? item.previousElementSibling : item.nextElementSibling
    if (neighbor) {
      if (up) neighbor.before(item)
      else neighbor.after(item)
      target.focus()
    }
    return true
  }
  if (target.matches('[data-n3-lock-key]')) {
    const input = form.elements.code
    const queue = input.value.split(',').filter(Boolean)
    const value = target.dataset.n3LockKey
    if (value === 'undo') queue.pop()
    else if (queue.length < task.options.length) queue.push(value)
    input.value = queue.join(',')
    form.querySelector('[data-n3-lock-slots]').textContent = queue.map(i => task.options[i]).join(' → ') || '―　―　―'
    return true
  }
  if (task.type === 'branch' && target.name === 'branch') {
    form.querySelector('[data-n3-branch-actions]').innerHTML = branchActions(task, target.value === '' ? undefined : Number(target.value))
    return true
  }
  return false
}

export function feedbackTask(form, task, answer, success) {
  const status = form.querySelector('[data-n3-feedback]')
  status.textContent = success ? '〇 ' + task.feedback : 'Hãy thử lại. ' + task.hint
  if (success && task.type === 'branch') {
    const consequence = document.createElement('span')
    consequence.lang = 'ja'
    consequence.textContent = ' ' + (task.consequences[answer[0]]?.[answer[1]] ?? '')
    status.append(consequence)
  }
  if (task.type === 'lunar') {
    form.querySelector('.n3-weights')?.remove()
    const mass = task.fixedMass ?? answer[0]
    const estimate = lunarPrediction(mass)
    if (estimate !== null && success) form.querySelector('.n3-fields').insertAdjacentHTML('afterend', lunarBars(mass, estimate))
    if (estimate === null) status.textContent = 'Nhập giá trị từ 0 đến 500, với tối đa một chữ số thập phân.'
  }
}
