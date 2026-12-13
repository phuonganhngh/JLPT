import { grammarFamilySources } from './grammar-family-data.js'
import { escape } from './markup.js'

const levels = ['N3', 'N2', 'N1']
const normalize = value => value.normalize('NFKC').trim()
  .replace(/^[～〜~…]+|[～〜~…]+$/gu, '').replace(/\s/g, '')

function matches(form, item) {
  if (item.kind !== 'grammar') return false
  if (form.ids?.includes(item.id)) return true
  // A catalog title can have several senses. Only explicit aliases are allowed
  // for a form whose textbook entries have been disambiguated by ID.
  const names = [...(form.idsOnly ? [] : [form.jp]), ...(form.aliases ?? [])]
  return names.some(name => normalize(name) === normalize(item.jp))
}

export function grammarFamilyDetail(ctx, item) {
  const family = grammarFamilySources.find(entry => entry.forms.some(form => matches(form, item)))
  if (!family) return ''
  const forms = family.forms.map(form => ({ ...form, links: [], selected: matches(form, item) }))
  for (const pack of Object.values(ctx.data.packs)) {
    if (!levels.includes(pack.level)) continue
    for (const candidate of pack.items) {
      if (candidate.replacedBy) continue
      const form = forms.find(entry => matches(entry, candidate))
      if (form && !form.links.some(link => link.level === pack.level && link.id === candidate.id)) {
        form.links.push({ level: pack.level, id: candidate.id, jp: candidate.jp })
      }
    }
  }
  const selected = forms.find(form => form.selected)
  return `<section class="gf-detail" data-grammar-family>
    <h3 lang="ja">文法ファミリー · ${escape(family.title)} <span class="gf-caption">講義補足</span></h3>
    <p lang="vi">${escape(family.core)}</p>
    ${explanation(selected)}
    <details class="gf-disclosure">
      <summary lang="ja">文法マップ</summary>
      <div class="gf-filters" role="group" aria-label="収録レベル">
        ${[['all','全体'], ...levels.map(level => [level,level])].map(([scope, label]) =>
          `<button type="button" class="button secondary compact" data-action="grammar-family-filter"
            data-value="${scope}" aria-pressed="${scope === 'all'}">${label}</button>`).join('')}
      </div>
      <p class="gf-caption" lang="vi">N1/N2/N3 lọc theo giáo trình đã mở. 講義補足 là mẫu minh họa từ bài giảng chưa có thẻ trong phạm vi đang xem.</p>
      ${['all', ...levels].map(scope => {
        const members = scope === 'all' ? forms : forms.filter(form => form.links.some(link => link.level === scope))
        return `<div data-family-scope="${scope}" ${scope === 'all' ? '' : 'hidden'}>
          ${members.length ? familyMap(family, members, scope, ctx.level, item.id) :
            '<p lang="vi">Chưa có thẻ thuộc họ này trong giáo trình đã mở ở cấp này.</p>'}
        </div>`
      }).join('')}
      ${family.art ? diagrams[family.art] : ''}
    </details>
    <small class="gf-caption" lang="ja">${escape(family.source)}</small>
  </section>`
}

function heading(form) {
  const index = form.tail ? form.jp.lastIndexOf(form.tail) : -1
  if (index === -1) return escape(form.jp)
  return `${escape(form.jp.slice(0,index))}<mark>${escape(form.tail)}</mark>${escape(form.jp.slice(index + form.tail.length))}`
}

function explanation(form) {
  return `<div class="gf-explanation">
    <b lang="ja">${heading(form)}</b><small lang="vi">${escape(form.vi)}</small>
    ${form.hook ? `<div class="gf-hook"><small lang="ja">覚え方</small> <strong>${escape(form.cue)}</strong>
      <span lang="vi">${escape(form.hook)}</span></div>` : ''}
    ${form.note ? `<p lang="vi">${escape(form.note)}</p>` : ''}
    ${form.example ? `<div class="gf-example"><span lang="ja">${escape(form.example[0])}</span>
      <small lang="vi">${escape(form.example[1])}</small></div>` : ''}
  </div>`
}

function familyMap(family, forms, scope, activeLevel, activeId) {
  const columns = [forms.slice(0, Math.ceil(forms.length / 2)), forms.slice(Math.ceil(forms.length / 2))]
  const edge = (column, start, center) => column.map((_, index) =>
    `<path d="M ${start} ${100 * (index + 0.5) / column.length} L ${center} 50"/>`).join('')
  const linksForScope = form => scope === 'all' ? form.links : form.links.filter(link => link.level === scope)
  const column = entries => `<div class="gf-map-nodes">${entries.map(form => {
    const tags = levels.filter(level => linksForScope(form).some(link => link.level === level))
    return `<button type="button" class="gf-node ${form.selected ? 'gf-current' : ''}" data-action="grammar-family-node"
      data-value="${forms.indexOf(form)}"><b lang="ja">${heading(form)}</b><span lang="vi">${escape(form.vi)}</span>
      <small lang="ja">${tags.join(' · ') || '講義補足'}</small></button>`
  }).join('')}</div>`
  return `<div class="gf-map">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edge(columns[0], 36, 45)}${edge(columns[1], 64, 55)}</svg>
    ${column(columns[0])}<div class="gf-node gf-hub"><b lang="ja">${family.title}</b></div>${column(columns[1])}</div>
    <div class="gf-cards">${forms.map((form, index) => `<div tabindex="-1" data-family-node="${index}">
      ${explanation(form)}<div class="gf-links">
        ${linksForScope(form).map(link => link.level === activeLevel && link.id === activeId
          ? '<span lang="ja">表示中の項目</span>'
          : `<button type="button" class="button secondary compact" data-action="grammar-family-link"
            data-value="${link.level}" data-id="${escape(link.id)}">${link.level} · ${escape(link.jp)}</button>`).join('')}
        ${linksForScope(form).length ? '' : '<small lang="ja">講義補足</small>'}
      </div></div>`).join('')}</div>`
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
