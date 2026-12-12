import units from './interview-v4.json' with { type: 'json' }
import { escape as e } from '../markup.js'
import speaking from './interview-speaking.json' with { type: 'json' }

export const interviewId = 'interview-answer-v4'
export const interviewTitle = '面接 02 · 回答暗記'
export const interviewUnits = units
const levels = ['全文', '穴埋め']
const defaults = () => ({ unit: '01', tab: 'map', level: 1, row: 0, lang: 'en' })
export function interviewSelection(state) {
  const saved = state.interview ?? {}
  const selected = units.find(u => u.id === saved.unit) ?? units[0]
  const level = Number.isInteger(saved.level) && saved.level >= 1 && saved.level <= 2 ? saved.level : 1
  const row = Number.isInteger(saved.row) && saved.row >= 0 && saved.row < selected.rows.length ? saved.row : 0
  return { ...defaults(), unit: selected.id, row, level, tab: saved.tab === 'recall' ? 'recall' : 'map', lang: saved.lang === 'off' ? 'off' : 'en' }
}
export function editInterview(state, field, value) {
  const s = interviewSelection(state)
  if (field === 'unit' && units.some(u => u.id === value)) Object.assign(s, { unit:value, row:0 })
  if (field === 'tab' && ['map','recall'].includes(value)) s.tab = value
  if (field === 'level' && [1,2].includes(Number(value))) s.level = Number(value)
  if (field === 'lang' && ['en','off'].includes(value)) s.lang = value
  const unit = units.find(u => u.id === s.unit)
  if (field === 'row' && Number.isInteger(Number(value))) s.row = Math.max(0,Math.min(unit.rows.length-1,Number(value)))
  state.interview = s
}
// Use Japanese word boundaries, rather than cutting words at arbitrary character offsets.
const segmenter = new Intl.Segmenter('ja', { granularity: 'word' })
const particles = new Set(['は','が','を','に','で','の','と','も','へ','や','から','まで','だけ','など','ので','では','です','ます','た','て','ない','か','し','な','だ'])
export function mask(text) {
  if (text === '現在、北海道の登別グランドホテルで海外マーケティングマネージャーとして勤務しております。') {
    return '現在、＿＿＿＿の＿＿＿＿で＿＿＿＿として＿＿＿＿。'
  }
  const tokens = [...segmenter.segment(text)]
  // Hide lexical content while preserving particles, punctuation and the sentence framework.
  const eligible = tokens.map((t,i)=>({ ...t,i })).filter(t=>t.isWordLike && !particles.has(t.segment) && /[\p{Script=Han}\p{Script=Katakana}A-Za-z0-9０-９]/u.test(t.segment))
  const hidden = new Set()
  for (let i=0;i<eligible.length;i++) {
    if (eligible.length <= 4 || i%3 !== 2) hidden.add(eligible[i].i)
  }
  if (hidden.size < 2) {
    for (const t of tokens.map((t,i)=>({...t,i}))) {
      if (t.isWordLike && t.segment.length >= 2 && !particles.has(t.segment)) hidden.add(t.i)
      if (hidden.size >= 2) break
    }
  }
  let result='', previousHidden=false
  for (let i=0;i<tokens.length;i++) {
    const hide=hidden.has(i)
    if (!hide) result+=tokens[i].segment
    else if (!previousHidden) result+='＿＿＿＿'
    previousHidden=hide
  }
  return result
}
export function recallText(row, level) {
  return level === 1 ? row.jp : mask(row.jp)
}
const btn = (field,value,label,selected=false) => `<button type="button" class="button secondary${selected?' iv-selected':''}" data-iv-field="${e(field)}" data-iv-value="${e(String(value))}" aria-pressed="${selected}">${e(label)}</button>`
const full = (row, english=true) => `<p lang="ja">${e(row.jp)}</p>${english?`<p class="iv-en" lang="en">${e(row.en)}</p>`:''}`
function keywordMap(unit) {
  const nodes = unit.id === '04A' ? [
    {keyword:'既存需要を獲得',vi:'Nắm bắt nhu cầu',index:0},
    {keyword:'新たな需要を生み出す',vi:'Tạo nhu cầu mới',index:0},
    {...unit.rows[1],index:1},{...unit.rows[2],index:2}
  ] : unit.rows.map((row,index)=>({...row,index}))
  const node = n => `<button type="button" class="iv-node" data-iv-detail="${n.index}" aria-expanded="false"><strong lang="ja">${e(n.keyword)}</strong><small lang="vi">${e(n.vi)}</small></button>`
  return `<div class="iv-map"><div class="iv-root">${e(unit.title)}</div><div class="iv-connector" aria-hidden="true">↓</div>
    ${unit.id==='04A'?`<div class="iv-branch">${node(nodes[0])}${node(nodes[1])}</div><div class="iv-connector" aria-hidden="true">↓</div>${node(nodes[2])}<div class="iv-connector" aria-hidden="true">↓</div>${node(nodes[3])}`:nodes.map((n,i)=>(i?'<div class="iv-connector" aria-hidden="true">↓</div>':'')+node(n)).join('')}</div>
    <div class="iv-detail" data-iv-detail-panel hidden></div>
    <details class="iv-original"><summary>原文を確認する</summary>${unit.rows.map(r=>full(r)).join('')}</details>`
}
// Browser-native Japanese speech; voice quality depends on the installed device voices.
let speechJob = 0
let activePlayer = null
export function stopInterviewSpeech() {
  speechJob++
  if (activePlayer) {
    const status=activePlayer.querySelector('[data-iv-audio-status]')
    if(status) status.textContent='停止'
    activePlayer=null
  }
  globalThis.speechSynthesis?.cancel()
}
const focusPhrases = {
 '01': ['海外マーケティングマネージャー','力を入れております','約2年半','9年間','マーケティングの実践力','他部門と連携','戦略立案から実行まで','N2の取得','上達には時間が必要'],
 '02':['人のニーズや行動','従業員のニーズ','旅行者の行動','マーケティング施策'],
 '03':['TOKYO ECLECTIC','ブランド認知度向上と販売促進'],
 '04A':['新たな需要を生み出す','ここに行ってみたい','検索するきっかけを作る'],
 '04B':['非日常','新鮮な発見','旅行者の視点で再発見'],
 '04C':['多くの人にリーチ','フォローしていない人','大きなチャンス'],
 '04D':['十分な差別化にならない','地域文化や伝統工芸','そのホテルにしかないストーリー'],
 '04E':['上位に表示','公式サイトを訪問しなくても','情報に強いホテル','早朝便への対応','正確で信頼できる情報'],
 '05':['英語版公式ウェブサイトのリニューアル','既存の課題を分析','海外のお客様のニーズ','近い再生回数を獲得','効果的に活用'],
 '06A':['施策の目的','目的が異なります','お客様の行動'],
 '06B':['約10万回','1.05％','数字そのものだけではありません','広告予算の配分'],
 '06C':['最終的にOTAで予約','予約の意思決定','必ずしも同じではない','行動全体'],
 '06D':['ブランド認知度の向上','直接管理していません','売上にどのように貢献'],
 '07':['地域ならではの文化や体験','363室','さまざまな客層','競合ホテル','口コミへの返信は確認できませんでした','信頼を高める']
}
function guideData(row) {
 const unit=units.find(u=>u.rows.includes(row)), index=unit?.rows.indexOf(row)??-1
 let phrase=speaking.units[unit?.id]?.[index]
 if(!phrase || phrase.replaceAll('／','')!==row.jp) phrase=row.jp
 // Group the opening list into a single fluent phrase instead of pausing after every item.
 if(unit?.id==='01' && index===1) phrase=phrase.replace('ウェブサイトの制作、／SNS運用、／デジタル広告、／','ウェブサイトの制作、SNS運用、デジタル広告、／').replace('新規顧客獲得の促進に力を入れております','新規顧客獲得の促進に／力を入れております')
 const emphasis=focusPhrases[unit?.id]?.[index]
 return {phrase,emphasis,unit,index}
}
function speechPlayer(row) {
 const {unit,index,phrase}=guideData(row)
 if(!unit)return ''
 const chunks=phrase.split(/／+/u).filter(Boolean)
 return `<div class="iv-player" data-iv-player data-unit="${e(unit.id)}" data-row="${index}">
 <div class="iv-player-head"><strong>音声・シャドーイング</strong><label>速度 <select data-iv-rate aria-label="再生速度"><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.1">1.1×</option></select></label></div>
 <div class="iv-player-actions"><button type="button" class="button primary" data-iv-audio="all">▶ 全文</button><button type="button" class="button secondary" data-iv-audio="part">▶ フレーズ</button><button type="button" class="button secondary" data-iv-audio="stop">停止</button></div>
 <div class="iv-player-nav"><button type="button" class="button secondary" data-iv-audio="prev">前へ</button><span data-iv-chunk>1 / ${chunks.length}</span><button type="button" class="button secondary" data-iv-audio="next">次へ</button></div>
 <p class="iv-chunk" data-iv-chunk-text lang="ja">${e(chunks[0]??row.jp)}</p>
 <small data-iv-audio-status role="status">端末の日本語音声を使用します。</small>
 </div>`
}
export function handleInterviewAudio(control) {
 const player=control.closest('[data-iv-player]')
 if(!player)return
 const row=units.find(u=>u.id===player.dataset.unit)?.rows[Number(player.dataset.row)]
 if(!row)return
 const chunks=guideData(row).phrase.split(/／+/u).filter(Boolean)
 let i=Number(player.dataset.chunk??0)
 const action=control.dataset.ivAudio
 if(action==='stop'){stopInterviewSpeech();return}
 if(action==='prev'||action==='next'){
   stopInterviewSpeech()
   i=Math.max(0,Math.min(chunks.length-1,i+(action==='next'?1:-1)))
   player.dataset.chunk=String(i)
   player.querySelector('[data-iv-chunk]').textContent=(i+1)+' / '+chunks.length
   player.querySelector('[data-iv-chunk-text]').textContent=chunks[i]
   return
 }
 const status=player.querySelector('[data-iv-audio-status]')
 if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance){status.textContent='この端末は音声再生に対応していません。';return}
 stopInterviewSpeech()
 activePlayer=player
 const job=speechJob
 const utterance=new SpeechSynthesisUtterance(action==='all'?row.jp:chunks[i])
 utterance.lang='ja-JP'
 utterance.rate=Number(player.querySelector('[data-iv-rate]').value)||1
 const voices=speechSynthesis.getVoices().filter(v=>/^ja(?:[-_]|$)/i.test(v.lang))
 const voice=voices.find(v=>v.localService&&/enhanced|premium|拡張|高品質/i.test(v.name))??voices.find(v=>v.localService)??voices[0]
 if(voice)utterance.voice=voice
 status.textContent='再生中…'
 utterance.onend=()=>{if(job===speechJob){status.textContent='再生完了 · 声に出して練習しましょう';activePlayer=null}}
 utterance.onerror=()=>{if(job===speechJob){status.textContent='再生できません。端末の日本語音声を確認してください。';activePlayer=null}}
 speechSynthesis.speak(utterance)
}
function speakingGuide(row) {
 const {phrase,emphasis}=guideData(row)
 let marked=e(phrase)
 if(emphasis&&marked.includes(e(emphasis)))marked=marked.replace(e(emphasis),'<strong class="iv-emphasis">'+e(emphasis)+'</strong>')
 marked=marked.replace(/。／／/gu,'。<span class="iv-pause iv-pause-long" aria-label="文末"> ↘ //</span>').replace(/／/gu,'<span class="iv-pause" aria-label="短い区切り"> / </span>')
 return `<details class="iv-speaking"><summary>話し方ガイド</summary>
 <div class="iv-speaking-legend"><span>/ 短い区切り</span><span>↘ // 文末・休止</span><span class="iv-emphasis">強調</span></div>
 <p lang="ja" class="iv-speaking-text">${marked}</p>
 <small>面接向けの句切り・強調案（OJAD未照合）。声の高さは固定せず、文脈に合わせて自然に話しましょう。</small>
 <a href="https://www.gavo.t.u-tokyo.ac.jp/ojad/phrasing" target="_blank" rel="noopener noreferrer">OJADで韻律を確認する</a>
 <a href="${e(speaking.source)}" target="_blank" rel="noopener noreferrer">参考：スズキクンの使い方</a>
 </details>`
}
function levelContent(row, level, english=true) {
  return `<section class="iv-inline-level">
    <h3><span class="iv-level-label">Lv.${level}</span> ${levels[level-1]}</h3>
    <p lang="ja">${e(recallText(row,level))}</p>
    ${level===1?speechPlayer(row)+speakingGuide(row):''}
    ${english?`<p class="iv-en" lang="en">${e(row.en)}</p>`:''}
    ${level===2?`<details class="iv-original"><summary>解答を見る</summary>${full(row,false)}</details>`:''}
  </section>`
}
function recall(unit,s) {
  const row=unit.rows[s.row]
  return `<div class="iv-levels" aria-label="暗記レベル">${levels.map((_,i)=>btn('level',i+1,'Lv.'+(i+1),s.level===i+1)).join('')}</div>
    <div class="iv-recall-meta"><span>${levels[s.level-1]}</span><span>${s.row+1} / ${unit.rows.length}</span></div>
    <div class="iv-recall-body">${levelContent(row,s.level,false)}</div>
    <label class="iv-lang"><input type="checkbox" data-iv-lang ${s.lang==='en'?'checked':''}> English</label>${s.lang==='en'?`<p class="iv-en" lang="en">${e(row.en)}</p>`:''}
    <div class="iv-nav">${btn('row',s.row-1,'前へ')}${btn('row',s.row+1,'次へ')}</div>`
}
export function renderInterview(state, deckOptions) {
  const s=interviewSelection(state), unit=units.find(u=>u.id===s.unit)
  return `<header class="fc-header"><div class="fc-title"><h1>フラッシュカード</h1><select data-fc-choice="deck" aria-label="デッキ">${deckOptions}</select></div></header>
    <section class="panel iv-panel"><label class="iv-unit">学習ユニット<select data-iv-unit>${units.map(u=>`<option value="${u.id}" ${u.id===s.unit?'selected':''}>${u.id} · ${e(u.title)}</option>`).join('')}</select></label>
    <div class="iv-tabs">${btn('tab','map','キーワードマップ',s.tab==='map')}${btn('tab','recall','段階的暗記',s.tab==='recall')}</div>
    <h2>${e(unit.id)} · ${e(unit.title)}</h2><p class="iv-question" lang="ja">${e(unit.question)}</p>
    ${s.tab==='map'?keywordMap(unit):recall(unit,s)}</section><p role="status" data-fc-status></p>`
}
export function showInterviewDetail(host,state,index,trigger) {
  const unit=units.find(u=>u.id===interviewSelection(state).unit)
  const row=unit.rows[index], panel=host.querySelector('[data-iv-detail-panel]')
  if (!row || !panel) return
  const node = trigger ?? host.querySelector('[data-iv-detail="'+index+'"]')
  if (!node) return
  const wasOpen = node.getAttribute('aria-expanded')==='true' && !panel.hidden
  host.querySelectorAll('[data-iv-detail]').forEach(el=>el.setAttribute('aria-expanded','false'))
  stopInterviewSpeech()
  if (wasOpen) {panel.hidden=true;return}
  node.setAttribute('aria-expanded','true')
  panel.dataset.row=String(index)
  const anchor=node.closest('.iv-branch') ?? node
  anchor.after(panel)
  panel.innerHTML=`<div class="iv-detail-title"><strong lang="ja">${e(row.keyword)}</strong><small lang="vi">${e(row.vi)}</small></div>${levelContent(row,1,true)}${levelContent(row,2,true)}`
  panel.hidden=false
}
