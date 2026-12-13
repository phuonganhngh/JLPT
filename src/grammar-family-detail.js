import { grammarFamilySources } from './grammar-family-data.js'
import { familyUsage } from './grammar-family-usage.js'
import { escape } from './markup.js'

const levels = ['N3', 'N2', 'N1']
const normalize = value => value.normalize('NFKC').trim()
  .replace(/^[～〜~…]+|[～〜~…]+$/gu, '').replace(/\s/g, '')

export function matches(form, item) {
  if (item.kind !== 'grammar') return false
  if (form.ids?.includes(item.id)) return true
  // A catalog title can have several senses. Only explicit aliases are allowed
  // for a form whose textbook entries have been disambiguated by ID.
  const names = [...(form.idsOnly ? [] : [form.jp]), ...(form.aliases ?? [])]
  return names.some(name => normalize(name) === normalize(item.jp))
}

export function grammarFamilyMeaning(item) {
  for (const family of grammarFamilySources) {
    const form = family.forms.find(form => matches(form, item))
    if (form) return familyUsage[form.jp][0]
  }
}

export function grammarFamilyDetail(ctx, item) {
  const family = grammarFamilySources.find(entry => entry.forms.some(form => matches(form, item)))
  if (!family) return ''
  const forms = family.forms.map((form, index) => ({ ...form, index, links: [], selected: matches(form, item) }))
  for (const pack of Object.values(ctx.data.packs)) {
    if (!levels.includes(pack.level)) continue
    for (const candidate of pack.items) {
      if (candidate.replacedBy) continue
      const form = forms.find(entry => matches(entry, candidate))
      if (form && !form.links.some(link => link.level === pack.level && link.id === candidate.id)) {
        form.links.push({ level: pack.level, id: candidate.id, jp: candidate.jp, examples: candidate.examples })
      }
    }
  }
  const selected = forms.find(form => form.selected)
  return `<section class="gf-detail" data-grammar-family>
    <header class="gf-heading">
      <div><h3 lang="ja">文法マップ <span>· ${escape(family.title)}</span></h3>
      <p lang="vi">${escape(family.core)}</p></div>
      <div class="gf-filters" role="group" aria-label="収録レベル">
        ${[['all','全体'], ...levels.map(level => [level,level])].map(([scope, label]) =>
          `<button type="button" data-action="grammar-family-filter" data-value="${scope}"
            aria-pressed="${scope === 'all'}">${label}</button>`).join('')}
      </div>
    </header>
    ${['all', ...levels].map(scope => {
      const members = scope === 'all' ? forms : forms.filter(form => form.links.some(link => link.level === scope))
      return `<div data-family-scope="${scope}" ${scope === 'all' ? '' : 'hidden'}>
        ${members.length ? familyMap(family, members) :
          '<p class="gf-caption" lang="vi">Chưa có thẻ thuộc họ này trong giáo trình đã mở ở cấp này.</p>'}
      </div>`
    }).join('')}
    ${memoryHooks(forms, selected)}
    <div class="gf-selection" aria-live="polite">
      ${forms.map(form => selectedDetail(form, ctx.level, item)).join('')}
    </div>
    ${family.art ? diagrams[family.art] : ''}
    <small class="gf-caption" lang="ja">講義補足 · ${escape(family.source)}</small>
  </section>`
}

function heading(form) {
  const tail = form.tail ?? form.cue?.split(' → ')[0]
  const index = form.highlightAt ?? (tail ? form.jp.lastIndexOf(tail) : -1)
  if (index === -1) return escape(form.jp)
  return `${escape(form.jp.slice(0,index))}<mark>${escape(tail)}</mark>${escape(form.jp.slice(index + tail.length))}`
}

function selectForm(form, className, body) {
  return `<button type="button" class="${className}" data-action="grammar-family-node"
    data-value="${form.index}" aria-pressed="${form.selected}">${body}</button>`
}

function familyMap(family, forms) {
  const selected = forms.find(form => form.selected)
  const ordered = selected ? [selected, ...forms.filter(form => form !== selected)] : forms
  const visible = ordered.slice(0, 4)
  const left = visible.filter((_, index) => index % 2 === 0)
  const right = visible.filter((_, index) => index % 2 === 1)
  const column = entries => `<div class="gf-map-nodes">${entries.map(form =>
    selectForm(form, 'gf-node', `<b lang="ja">${heading(form)}</b><span lang="vi">${escape(familyUsage[form.jp][0])}</span>`)).join('')}</div>`
  const edge = (nodes, start, center) => nodes.map((_, index) =>
    `<path d="M ${start} ${100 * (index + .5) / nodes.length} L ${center} 50"/>`).join('')
  return `<div class="gf-map">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edge(left, 36, 42)}${edge(right, 64, 58)}</svg>
    ${column(left)}<div class="gf-node gf-hub"><b lang="ja">${family.title}</b></div>${column(right)}
  </div>
  ${ordered.length > visible.length ? `<details class="gf-other"><summary lang="ja">ほかの形 (${ordered.length - visible.length})</summary>
    <div class="gf-other-nodes">${ordered.slice(visible.length).map(form =>
      selectForm(form, 'gf-node', `<b lang="ja">${heading(form)}</b>`)).join('')}</div></details>` : ''}`
}

function memoryHooks(forms, selected) {
  const hooks = forms.filter(form => form.hook)
  if (!hooks.length) return ''
  const shown = [selected, ...hooks.filter(form => form !== selected)].filter(form => form.hook).slice(0, 3)
  return `<section class="gf-hooks">
    <h4 class="gf-memory-title"><span lang="ja">覚え方</span><small lang="vi">Mẹo liên tưởng</small></h4>
    <div class="gf-compare">${hooks.map(form =>
      `<div data-family-hook="${form.index}" ${shown.includes(form) ? '' : 'hidden'}>
        ${selectForm(form, 'gf-note-card', `<b lang="ja">${heading(form)}</b>
          <strong class="gf-cue">${escape(form.cue)}</strong><span lang="vi">${escape(form.hook)}</span>`)}
      </div>`).join('')}</div>
  </section>`
}

function selectedDetail(form, activeLevel, item) {
  const [meaning, connection, jp, vi] = familyUsage[form.jp]
  const linked = form.links.find(link => link.level === activeLevel) ?? form.links[0]
  const textbook = (form.selected ? item.examples : linked?.examples)?.find(example => example.jp && example.vi)
  const example = textbook ? [textbook.jp, textbook.vi] : form.example ?? [jp, vi]
  const additional = form.selected ? (item.examples ?? []).filter(e => e.jp && e.vi && (e.jp !== example[0] || e.vi !== example[1])) : []
  const actions = form.links.filter(link => link.level !== activeLevel || link.id !== item.id)
  return `<section data-family-node="${form.index}" ${form.selected ? '' : 'hidden'}>
    <h4 class="gf-selection-header"><b lang="ja">${heading(form)}</b>
      <span lang="ja">意味・使い方</span></h4>
    <p class="gf-meaning" lang="vi">${form.jp === 'に限る' ? '① ' : ''}${escape(meaning)}</p>
    <dl class="gf-usage"><dt lang="ja">接続</dt><dd lang="ja">${escape(connection)}</dd>
      <dt lang="ja">例文</dt>
      <dd><span lang="ja">${escape(example[0])}</span><small lang="vi">${escape(example[1])}</small><small lang="ja">${textbook ? '教材' : '補足'}</small></dd>${additional.map(e => `<dt lang="ja">例文</dt><dd><span lang="ja">${escape(e.jp)}</span><small lang="vi">${escape(e.vi)}</small></dd>`).join('')}</dl>
    ${form.jp === 'に限る' ? `<p class="gf-meaning" lang="vi">② Giới hạn đối tượng</p><dl class="gf-usage"><dt lang="ja">接続</dt><dd lang="ja">N ＋ に限る</dd><dt lang="ja">例文</dt><dd><span lang="ja">参加者は学生に限る。</span><small lang="vi">Người tham gia chỉ giới hạn ở sinh viên.</small></dd></dl><p class="gf-caption" lang="vi">Mẹo “Ru con là nhất” chỉ áp dụng cho nghĩa ①.</p>` : form.note ? `<p class="gf-caption" lang="vi">${escape(form.note)}</p>` : ''}
    ${actions.length ? `<div class="gf-links">${actions.map(link =>
      `<button type="button" class="button secondary compact" data-action="grammar-family-link"
        data-value="${link.level}" data-id="${escape(link.id)}">${link.level} · ${escape(link.jp)}</button>`).join('')}</div>` : ''}
  </section>`
}

const face = color => `<svg viewBox="0 0 50 54" aria-hidden="true"><ellipse cx="25" cy="29" rx="19" ry="22" fill="#efbd97"/>
  <path d="M6 28Q3 3 25 3T44 28Q24 10 6 28Z" fill="${color}" stroke="#796456"/><circle cx="18" cy="33" r="1.4"/><circle cx="32" cy="33" r="1.4"/></svg>`

const diagrams = {
  similarity: `<figure class="gf-diagram"><figcaption lang="ja">様と意向形</figcaption><div class="gf-two">
    <div><svg viewBox="0 0 112 46" aria-label="Hai tam giác đồng dạng" role="img"><path d="M6 42 L26 6 L46 42Z M62 42 L75 19 L88 42Z" fill="var(--green-light)" stroke="var(--green)" stroke-width="2"/></svg>
    <b lang="ja">鳥<mark>の</mark>ように</b><small lang="vi">Nối danh từ bằng の.</small></div>
    <div><b lang="ja">食べる → 食べよう</b><b lang="ja">食べよう<mark>とする</mark></b><small lang="vi">Thể ý hướng + とする.</small></div></div>
    <div class="gf-flow" lang="ja"><span>始まろうとしている</span><span aria-hidden="true">→</span><b>始まる</b></div></figure>`,
  pear: `<figure class="gf-diagram"><figcaption lang="ja"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M19 11q0-5 5-8" fill="none" stroke="#796456" stroke-width="2"/>
    <path d="M20 10c-8-2-10 4-14 12-4 10 4 14 14 14s18-4 14-14c-4-8-6-14-14-12Z" fill="#efc075" stroke="#9c7340"/></svg>梨（なし）</figcaption>
    <div class="gf-two"><div><b lang="ja">な · 尊敬語</b><span lang="ja">先生<mark>が</mark>教えてくださる</span><small lang="vi">Thầy/cô là chủ thể.</small></div>
    <div><b lang="ja">し · 謙譲語</b><span lang="ja">先生<mark>に</mark>教えていただく</span><small lang="vi">Nhìn từ phía người được dạy.</small></div></div>
    <div class="gf-two"><div><b lang="ja">お</b><small lang="vi">Thường đi với từ thuần Nhật.</small><span lang="ja">お名前・お話</span></div>
    <div><b lang="ja">ご</b><small lang="vi">Thường đi với từ gốc Hán.</small><span lang="ja">ご説明・ご連絡</span></div></div>
    <p lang="ja">例外 · お掃除・お洗濯・お邪魔</p></figure>`,
  hair: `<figure class="gf-diagram"><figcaption lang="ja">～こそすれ</figcaption><div class="gf-flow">${[
    ['#3b3537','少ない'],['#958d91','増える'],['#e8dfe3','さらに増える'],
  ].map(([color, title]) => `<div>${face(color)}<small lang="ja">${title}</small></div>`).join('<span aria-hidden="true">→</span>')}</div>
    <b lang="ja">白髪は増えこそすれ、減ることはない。</b><small lang="vi">Tóc bạc chỉ có tăng chứ không giảm.</small></figure>`,
  pairs: `<figure class="gf-diagram"><figcaption lang="ja">前件 × 後件</figcaption>${[
    ['決して','～ない','Tuyệt đối không'], ['必ずしも','～ない','Không nhất thiết'], ['いくら','～ても','Dù… đến đâu'],
    ['もしかすると','～かもしれない','Có lẽ'], ['さすが','～だけあって','Quả là… có khác'],
    ['手前','～ざるを得ない','Một cách diễn đạt nghĩa vụ vì hoàn cảnh hoặc thể diện'],
    ['一概に','～とは言えない','Không thể khẳng định chung'],
  ].map(([first, next, vi]) => `<div class="gf-pair"><b lang="ja">${first}</b><span aria-hidden="true">↔</span><b lang="ja">${next}</b>
    <small lang="vi">${vi}</small></div>`).join('')}
    <div class="gf-example"><b lang="ja">逆接・譲歩</b><span lang="ja">雨が降っても → 雨だとしても → 雨が降ろうと</span>
    <small lang="vi">Cho dù trời mưa → Ngay cả giả sử trời mưa → Dẫu cho trời có mưa.</small></div></figure>`,
}

export { matches as familyFormMatches }
