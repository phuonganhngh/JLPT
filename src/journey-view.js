import { journeysFor, usage } from './journeys.js'
import { escape } from './markup.js'
import { illustration } from './kitsune-views.js'

const languageFields = ([jp, vi]) => `<span lang="ja">${escape(jp)}</span><small>${escape(vi)}</small>`
const fact = (label, value, lang = '') => `<div><dt>${label}</dt><dd${lang ? ` lang="${lang}"` : ''}>${escape(value || '—')}</dd></div>`

function word(item) {
  const extra = usage[item.jp]
  const example = item.examples?.[0]
  return `<article class="journey-word">
    <button type="button" class="journey-word-link" lang="ja" data-action="item" data-id="${escape(item.id)}">${escape(item.jp)}</button>
    <dl class="journey-facts">
      ${fact('Kana', item.kana, 'ja')}${fact('Hán Việt', item.han)}${fact('Tiếng Anh', item.en || extra?.en, 'en')}${fact('Tiếng Việt', extra?.vi || item.vi)}
    </dl>
    ${extra?.collocations?.length ? `<div class="journey-collocations"><strong>Cụm từ</strong> <ul>${extra.collocations.map(phrase => `<li lang="ja">${escape(phrase)}</li>`).join('')}</ul></div>` : ''}
    ${example || extra?.example ? `<p class="journey-example">${languageFields(example ? [example.jp, example.vi] : extra.example)}</p>` : ''}
  </article>`
}

function node(step, ctx, shared = '') {
  const phrase = shared && step.jp.includes(shared)
    ? escape(step.jp).replace(shared, `<mark>${shared}</mark>`)
    : escape(step.jp)
  return `<details class="journey-node" data-node="${step.id}">
    <summary>
      <span class="journey-node-heading">
        <span class="journey-node-role">${escape(step.role)}</span>
        <strong lang="ja">${phrase}</strong>
        <span class="journey-kana" lang="ja">${escape(step.kana)}</span>
      </span>
      ${ctx.data.game.focus ? '' : illustration(step.art, { style: 'journey-node-art' })}
      <span class="journey-node-gloss"><span lang="en">${escape(step.en)}</span><span>${escape(step.vi)}</span></span>
      <span class="journey-chevron" aria-hidden="true"></span>
    </summary>
    <div class="journey-node-content">
      ${step.entries.map(word).join('') || '<p><span lang="ja">費</span> gặp trong các từ chỉ chi phí hoặc sự tiêu tốn, như hai từ bên dưới.</p>'}
    </div>
  </details>`
}

function flow(map, ctx) {
  const steps = map.nodes.map((step, index) => `
    ${index ? `<div class="journey-connector"><span>${escape(map.links[index - 1])}</span></div>` : ''}
    ${node(step, ctx)}`)
  return `<div class="journey-flow ${map.layout === 'compare' ? 'journey-compare' : ''}" style="--nodes:${map.nodes.length}">${steps.join('')}</div>`
}

function branch(map, ctx) {
  const family = map.layout === 'family'
  return `<div class="journey-branch${family ? ' journey-family' : ''}">
    <div class="journey-branch-root">${node(map.nodes[0], ctx)}</div>
    <div class="journey-branches">
      ${map.nodes.slice(1).map((step, index) =>
        `<div class="journey-branch-arm"><span class="journey-branch-condition">${escape(map.links[index])}</span>${node(step, ctx, family ? '費' : '')}</div>`).join('')}
    </div>
  </div>`
}

export function vocabularyJourney(ctx) {
  const maps = journeysFor(ctx.items, ctx.lesson)
  const active = maps.find(map => map.id === ctx.ui.journey) ?? maps[0]
  if (!active) return '<h2>Hành trình từ vựng</h2><p>Giáo trình hiện tại chưa có đủ từ vựng để hiển thị hành trình này.</p>'
  const [jp, en, vi] = active.summary
  const layout = active.layout
  return `<section class="vocabulary-journey" aria-labelledby="journey-title" data-journey="${active.id}">
    <header class="journey-header">
      <div><h2 id="journey-title">Hành trình từ vựng</h2><p>Mở từng nút để xem từ và ví dụ trong ngữ cảnh.</p></div>
      <div class="journey-picker"><span id="journey-type-label">Kiểu bản đồ</span>
        ${maps.length === 1 ? `<span class="pill green">${escape(active.title)}</span>` : `<details><summary id="journey-type" aria-labelledby="journey-type-label journey-type-value"><span id="journey-type-value">${escape(active.title)}</span><span class="journey-picker-chevron" aria-hidden="true"></span></summary>
          <ul class="journey-options" aria-label="Các kiểu bản đồ">
            ${maps.map(map => `<li><button type="button" data-action="journey-kind" data-value="${map.id}" aria-pressed="${map === active}">${escape(map.title)}</button></li>`).join('')}
          </ul>
        </details>`}
      </div>
    </header>
    ${layout === 'groups'
      ? `<div class="journey-groups">${active.nodes.map(step => node(step, ctx)).join('')}</div>`
      : layout === 'branch' || layout === 'family' ? branch(active, ctx) : flow(active, ctx)}
    <section class="journey-summary" aria-label="Câu tổng kết">
      ${ctx.data.game.focus ? '' : illustration('fox-little', { style: 'journey-companion' })}
      <div><h4>Câu tổng kết</h4><p lang="ja">${escape(jp)}</p><p lang="en">${escape(en)}</p><p>${escape(vi)}</p></div>
    </section>
  </section>`
}
