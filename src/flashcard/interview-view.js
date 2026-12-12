import units from './interview-v4.json' with { type: 'json' }
import { escape as e } from '../markup.js'

export const interviewId = 'interview-answer-v4'
export const interviewTitle = '面接 02 · 回答暗記'
export const interviewUnits = units
const levels = ['全文', '部分ヒント', 'キーワード', 'ヒントなし']
const defaults = () => ({ unit: '01', tab: 'map', level: 1, row: 0, lang: 'en' })
export function interviewSelection(state) {
  const saved = state.interview ?? {}
  const selected = units.find(u => u.id === saved.unit) ?? units[0]
  const level = Number.isInteger(saved.level) && saved.level >= 1 && saved.level <= 4 ? saved.level : 1
  const row = Number.isInteger(saved.row) && saved.row >= 0 && saved.row < selected.rows.length ? saved.row : 0
  return { ...defaults(), unit: selected.id, row, level, tab: saved.tab === 'recall' ? 'recall' : 'map', lang: saved.lang === 'off' ? 'off' : 'en' }
}
export function editInterview(state, field, value) {
  const s = interviewSelection(state)
  if (field === 'unit' && units.some(u => u.id === value)) Object.assign(s, { unit:value, row:0 })
  if (field === 'tab' && ['map','recall'].includes(value)) s.tab = value
  if (field === 'level' && [1,2,3,4].includes(Number(value))) s.level = Number(value)
  if (field === 'lang' && ['en','off'].includes(value)) s.lang = value
  const unit = units.find(u => u.id === s.unit)
  if (field === 'row' && Number.isInteger(Number(value))) s.row = Math.max(0,Math.min(unit.rows.length-1,Number(value)))
  state.interview = s
}
function mask(text, keyword) {
  const parts = keyword.split(/[・／]/u).filter(p=>p.length>1)
  let result = text
  for (const part of parts) result = result.replaceAll(part,'＿＿＿')
  if (result === text) {
    const chars = Array.from(text)
    const start = Math.floor(chars.length/3)
    result = chars.slice(0,start).join('') + '＿＿＿' + chars.slice(start+Math.max(1,Math.floor(chars.length/3))).join('')
  }
  return result
}
export function recallText(row, level) {
  return level === 1 ? row.jp : level === 2 ? mask(row.jp,row.keyword) : level === 3 ? row.keyword : ''
}
const btn = (field,value,label,selected=false) => `<button type="button" class="button secondary${selected?' iv-selected':''}" data-iv-field="${e(field)}" data-iv-value="${e(String(value))}" aria-pressed="${selected}">${e(label)}</button>`
const full = (row, english=true) => `<p lang="ja">${e(row.jp)}</p>${english?`<p class="iv-en" lang="en">${e(row.en)}</p>`:''}`
function keywordMap(unit) {
  const nodes = unit.id === '04A' ? [
    {keyword:'既存需要を獲得',vi:'Nắm bắt nhu cầu',index:0},
    {keyword:'新たな需要を生み出す',vi:'Tạo nhu cầu mới',index:0},
    {...unit.rows[1],index:1},{...unit.rows[2],index:2}
  ] : unit.rows.map((row,index)=>({...row,index}))
  const node = n => `<button type="button" class="iv-node" data-iv-detail="${n.index}"><strong lang="ja">${e(n.keyword)}</strong><small lang="vi">${e(n.vi)}</small></button>`
  return `<div class="iv-map"><div class="iv-root">${e(unit.title)}</div><div class="iv-connector" aria-hidden="true">↓</div>
    ${unit.id==='04A'?`<div class="iv-branch">${node(nodes[0])}${node(nodes[1])}</div><div class="iv-connector" aria-hidden="true">↓</div>${node(nodes[2])}<div class="iv-connector" aria-hidden="true">↓</div>${node(nodes[3])}`:nodes.map((n,i)=>(i?'<div class="iv-connector" aria-hidden="true">↓</div>':'')+node(n)).join('')}</div>
    <div class="iv-detail" data-iv-detail-panel hidden></div>
    <details class="iv-original"><summary>原文を確認する</summary>${unit.rows.map(r=>full(r)).join('')}</details>`
}
function recall(unit,s) {
  const row=unit.rows[s.row]
  return `<div class="iv-levels" aria-label="暗記レベル">${levels.map((_,i)=>btn('level',i+1,'Lv.'+(i+1),s.level===i+1)).join('')}</div>
    <div class="iv-recall-meta"><span>${levels[s.level-1]}</span><span>${s.level===4?'全文':(s.row+1)+' / '+unit.rows.length}</span></div>
    <div class="iv-recall-body">${s.level===4?`<h3 lang="ja">${e(unit.question)}</h3><small lang="vi">Hãy tự trả lời thành tiếng.</small>`:s.level===3?`<div class="iv-node iv-static"><strong>${e(row.keyword)}</strong><small lang="vi">${e(row.vi)}</small></div>`:`<p lang="ja">${e(recallText(row,s.level))}</p>`}</div>
    ${s.level<4?`<label class="iv-lang"><input type="checkbox" data-iv-lang ${s.lang==='en'?'checked':''}> English</label>${s.lang==='en'?`<p class="iv-en" lang="en">${e(row.en)}</p>`:''}<div class="iv-nav">${btn('row',s.row-1,'前へ')}${btn('row',s.row+1,'次へ')}</div>`:''}
    <details class="iv-original"><summary>原文を確認する</summary>${(s.level===4?unit.rows:[row]).map(r=>full(r,true)).join('')}</details>`
}
export function renderInterview(state, deckOptions) {
  const s=interviewSelection(state), unit=units.find(u=>u.id===s.unit)
  return `<header class="fc-header"><div class="fc-title"><h1>フラッシュカード</h1><select data-fc-choice="deck" aria-label="デッキ">${deckOptions}</select></div></header>
    <section class="panel iv-panel"><label class="iv-unit">学習ユニット<select data-iv-unit>${units.map(u=>`<option value="${u.id}" ${u.id===s.unit?'selected':''}>${u.id} · ${e(u.title)}</option>`).join('')}</select></label>
    <div class="iv-tabs">${btn('tab','map','キーワードマップ',s.tab==='map')}${btn('tab','recall','段階的暗記',s.tab==='recall')}</div>
    <h2>${e(unit.id)} · ${e(unit.title)}</h2><p class="iv-question" lang="ja">${e(unit.question)}</p>
    ${s.tab==='map'?keywordMap(unit):recall(unit,s)}</section><p role="status" data-fc-status></p>`
}
export function showInterviewDetail(host,state,index) {
  const unit=units.find(u=>u.id===interviewSelection(state).unit)
  const row=unit.rows[index], panel=host.querySelector('[data-iv-detail-panel]')
  if (!row || !panel) return
  if (!panel.hidden && panel.dataset.row===String(index)) {panel.hidden=true;return}
  panel.dataset.row=String(index)
  panel.innerHTML=`<strong>${e(row.keyword)}</strong><small lang="vi">${e(row.vi)}</small>${full(row)}</div>`
  panel.hidden=false
}
