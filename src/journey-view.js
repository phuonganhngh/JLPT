import { journeysFor, usage } from './journeys.js'
import { escape } from './markup.js'
import { journeyIconFrame, journeyIcons, journeySupplementFrame } from './journey-icons.js'
import { illustration } from './kitsune-views.js'
import { ui, mapTypesJa, mapRolesJa, mapConnectionsJa } from './ui-ja.js'

const sheets = import.meta.glob('./assets/journey-icons/*.png', { eager: true, query: '?url', import: 'default' })

// The existing N3 curriculum maps keep their own original sprite artwork.
const n3Sheets = import.meta.glob('./assets/n3-journey-icons/*.webp', { eager: true, query: '?url', import: 'default' })

function nodeIcon(icon, level, id) {
  if (!icon) return ''
  const supplement = level === 'N1' ? journeySupplementFrame(id) : undefined
  const src = level === 'N1'
    ? sheets[`./assets/journey-icons/${supplement ? 'business-supplement' : icon.sheet}.png`]
    : n3Sheets[`./assets/n3-journey-icons/${icon.sheet}.webp`]
  const frame = supplement ?? (level === 'N1' ? journeyIconFrame(id, icon) : undefined)
  if (frame) {
    const [left, top, width, height] = frame
    const sheetWidth = supplement ? 1080 : 1000
    return `<span class="journey-node-art journey-node-art-framed" aria-hidden="true"><svg viewBox="${left} ${top} ${width} ${height}" focusable="false"
      style="width:${Math.min(width / height, 1) * 100}%;height:${Math.min(height / width, 1) * 100}%">
      <image href="${src}" width="${sheetWidth}" height="${sheetWidth / 2}" /></svg></span>`
  }
  return `<span class="journey-node-art" aria-hidden="true" style="--icon-sheet:url('${src}');--icon-x:${icon.column * (100 / 9)}%;--icon-y:${icon.row * 25}%"></span>`
}

const languageFields = ([jp, vi]) => `<span lang="ja">${escape(jp)}</span><small lang="vi">${escape(vi)}</small>`
const fact = (label, value, lang = '') => `<div><dt>${label}</dt><dd${lang ? ` lang="${lang}"` : ''}>${escape(value || '—')}</dd></div>`

function word(item) {
  const extra = usage[item.jp]
  const example = item.examples?.[0]
  return `<article class="journey-word">
    <button type="button" class="journey-word-link" lang="ja" data-action="item" data-id="${escape(item.id)}">${escape(item.jp)}</button>
    <dl class="journey-facts">
      ${fact(ui.kana, item.kana, 'ja')}${fact(ui.hanViet, item.han, 'vi')}${fact(ui.english, item.en || extra?.en, 'en')}${fact(ui.vietnamese, extra?.vi || item.vi, 'vi')}
    </dl>
    ${extra?.collocations?.length ? `<div class="journey-collocations"><strong>${ui.collocations}</strong> <ul>${extra.collocations.map(phrase => `<li lang="ja">${escape(phrase)}</li>`).join('')}</ul></div>` : ''}
    ${example || extra?.example ? `<p class="journey-example">${languageFields(example ? [example.jp, example.vi] : extra.example)}</p>` : ''}
  </article>`
}

function node(step, icon, level, shared = '') {
  const phrase = shared && step.jp.includes(shared)
    ? escape(step.jp).replace(shared, `<mark>${shared}</mark>`)
    : escape(step.jp)
  return `<details class="journey-node" data-node="${step.id}">
    <summary>
      <span class="journey-node-heading">
        <span class="journey-node-role">${(mapRolesJa[step.role] ?? '')}</span>
        <strong lang="ja">${phrase}</strong>
        <span class="journey-kana" lang="ja">${escape(step.kana)}</span>
      </span>
      ${nodeIcon(icon, level, step.id)}
      <span class="journey-node-gloss"><span lang="en">${escape(step.en)}</span><span lang="vi">${escape(step.vi)}</span></span>
      <span class="journey-chevron" aria-hidden="true"></span>
    </summary>
    <div class="journey-node-content">
      ${step.entries.map(word).join('') || '<p lang="vi"><span lang="ja">費</span> gặp trong các từ chỉ chi phí hoặc sự tiêu tốn, như hai từ bên dưới.</p>'}
    </div>
  </details>`
}

function flow(map, icons, level) {
  const steps = map.nodes.map((step, index) => `
    ${index ? `<div class="journey-connector"><span>${mapConnectionsJa[map.links[index - 1]] ?? `<span lang="vi">${escape(map.links[index - 1])}</span>`}</span></div>` : ''}
    ${node(step, icons[index], level)}`)
  return `<div class="journey-flow ${map.layout === 'compare' ? 'journey-compare' : ''}" style="--nodes:${map.nodes.length}">${steps.join('')}</div>`
}

function branch(map, icons, level) {
  const family = map.layout === 'family'
  return `<div class="journey-branch${family ? ' journey-family' : ''}">
    <div class="journey-branch-root">${node(map.nodes[0], icons[0], level)}</div>
    <div class="journey-branches">
      ${map.nodes.slice(1).map((step, index) =>
        `<div class="journey-branch-arm"><span class="journey-branch-condition" lang="vi">${escape(map.links[index])}</span>${node(step, icons[index + 1], level, family ? '費' : '')}</div>`).join('')}
    </div>
  </div>`
}

export function vocabularyJourney(ctx) {
  const maps = journeysFor(ctx.items, ctx.lesson)
  const active = maps.find(map => map.id === ctx.ui.journey) ?? maps[0]
  if (!active) return `<h2>${ui.map}</h2><p lang="vi">Giáo trình hiện tại chưa có đủ từ vựng để hiển thị hành trình này.</p>`
  const [jp, en, vi] = active.summary
  const layout = active.layout
  const icons = ctx.level === 'N3' || ctx.data.game.focus ? [] : journeyIcons(active.nodes)
  return `<section class="vocabulary-journey" aria-labelledby="journey-title" data-journey="${active.id}">
    <header class="journey-header">
      <div><h2 id="journey-title">${ui.map}</h2><p lang="vi">Mở từng nút để xem từ và ví dụ trong ngữ cảnh.</p></div>
      <div class="journey-picker"><span id="journey-type-label">${ui.mapType}</span>
        ${maps.length === 1 ? `<span class="pill green">${(mapTypesJa[active.id] ?? escape(active.title))}</span>` : `<details><summary id="journey-type" aria-labelledby="journey-type-label journey-type-value"><span id="journey-type-value">${(mapTypesJa[active.id] ?? escape(active.title))}</span><span class="journey-picker-chevron" aria-hidden="true"></span></summary>
          <ul class="journey-options" aria-label="${ui.mapType}">
            ${maps.map(map => `<li><button type="button" data-action="journey-kind" data-value="${map.id}" aria-pressed="${map === active}">${(mapTypesJa[map.id] ?? escape(map.title))}</button></li>`).join('')}
          </ul>
        </details>`}
      </div>
    </header>
    ${layout === 'groups'
      ? `<div class="journey-groups">${active.nodes.map((step, index) => node(step, icons[index], ctx.level)).join('')}</div>`
      : layout === 'branch' || layout === 'family' ? branch(active, icons, ctx.level) : flow(active, icons, ctx.level)}
    <section class="journey-summary" aria-label="${ui.mapSummary}">
      ${ctx.data.game.focus ? '' : illustration('fox-little', { style: 'journey-companion' })}
      <div><h4>${ui.mapSummary}</h4><p lang="ja">${escape(jp)}</p><p lang="en">${escape(en)}</p><p lang="vi">${escape(vi)}</p></div>
    </section>
  </section>`
}
