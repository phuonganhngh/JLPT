import units from './interview-v4.json' with { type: 'json' }
import { escape as e } from '../markup.js'
import speaking from './interview-speaking.json' with { type: 'json' }
import answerMaps from './interview-answer-maps.json' with { type: 'json' }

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
  return { ...defaults(), unit: selected.id, row, level, tab: 'map', lang: saved.lang === 'off' ? 'off' : 'en' }
}
export function editInterview(state, field, value) {
  const s = interviewSelection(state)
  if (field === 'unit' && units.some(u => u.id === value)) Object.assign(s, { unit:value, row:0 })
  if (field === 'level' && [1,2].includes(Number(value))) s.level = Number(value)
  if (field === 'lang' && ['en','off'].includes(value)) s.lang = value
  const unit = units.find(u => u.id === s.unit)
  if (field === 'row' && Number.isInteger(Number(value))) s.row = Math.max(0,Math.min(unit.rows.length-1,Number(value)))
  state.interview = s
}
// Lv.2 hides selected complete lexical phrases, not arbitrary token fragments.
const clozePhrases = {
 '01': [['海外マーケティングマネージャー'],['制作','デジタル','連携','向上','促進'],['約2年半','携わって'],['9年間'],['実践力'],['他部門と連携する'],['戦略立案'],['N2の取得'],['上達']],
 '02': [['人のニーズや行動'],['従業員のニーズ'],['旅行者の行動'],['マーケティング施策']],
 '03': [['TOKYO ECLECTIC','垣間見える'],['ブランド認知度向上']],
 '04A': [['新たな需要'],['雪景色'],['きっかけ']],
 '04B': [['非日常'],['新鮮な発見'],['再発見']],
 '04C': [['リーチ'],['興味'],['リソース']],
 '04D': [['差別化'],['伝統工芸'],['ストーリー']],
 '04E': [['上位'],['公式サイト'],['情報に強い'],['交通手段'],['信頼できる情報']],
 '05': [['リニューアル'],['既存の課題'],['旅行中の行動'],['再生回数'],['効果的に活用']],
 '06A': [['施策の目的'],['予約を検討'],['変化']],
 '06B': [['約10万回'],['1.05％'],['数字そのもの'],['広告予算の配分']],
 '06C': [['OTA'],['意思決定'],['きっかけ'],['行動全体']],
 '06D': [['ブランド認知度'],['ROAS'],['レベニューマネジメント']],
 '07': [['地域ならではの文化'],['363室'],['客層'],['ホテルメトロポリタン東京羽田'],['口コミへの返信'],['信頼']]
}
export function mask(text, targets) {
  const row = units.flatMap(unit => unit.rows).find(row => row.jp === text)
  const unit = row && units.find(unit => unit.rows.includes(row))
  const selected = targets ?? (unit ? clozePhrases[unit.id]?.[unit.rows.indexOf(row)] : []) ?? []
  let result = text
  for (const phrase of selected) {
    if (phrase && result.includes(phrase)) result = result.replace(phrase, '＿＿＿＿')
  }
  return result
}
export function recallText(row, level) {
  return level === 1 ? row.jp : clozeOutline(row) ?? mask(row.jp)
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
`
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
// Shared phrase layout for full text and cloze practice.
export function interviewLines(row) {
 const {phrase,emphasis}=guideData(row)
 const lines=[]
 for(const match of phrase.matchAll(/([^／]+)(／{1,2}|$)/gu)){
   const text=match[1], pause=match[2]
   const split=text.match(/^(.{15,}?)(として.+)$/u)
   if(split) lines.push({text:split[1],pause:'',emphasis},{text:split[2],pause,emphasis})
   else lines.push({text,pause,emphasis})
 }
 return lines
}
function phraseMarkup(text,emphasis) {
 const grammar = /(?:として|だけではなく|だけでなく|にとって|について|に向けて|により|に対する|ことが|ことも|と考えています|ております|ています|てきました|てまいりました)/gu
 const safe = value => e(value).replace(grammar,m=>'<span class="iv-grammar">'+m+'</span>')
 const at=emphasis?text.indexOf(emphasis):-1
 if(at<0)return safe(text)
 return safe(text.slice(0,at))+'<strong class="iv-emphasis">'+safe(emphasis)+'</strong>'+safe(text.slice(at+emphasis.length))
}
const numberedCloze = {
 '01:1': '主な＿＿＿＿は、\n① ＿＿＿＿の＿＿＿＿、\n② ＿＿＿＿、\n③ ＿＿＿＿、\n④ ＿＿＿＿との＿＿＿＿、\n⑤ ＿＿＿＿です。\n\n特に、\n① ＿＿＿＿の＿＿＿＿、\n② ＿＿＿＿への＿＿＿＿、\n③ ＿＿＿＿の＿＿＿＿に\n＿＿＿＿ております。'
}
function clozeOutline(row) {
 const {unit,index}=guideData(row)
 return numberedCloze[unit?.id+':'+index]
}
function speakingGuide(row,level=1) {
 const outline=level===2?clozeOutline(row):null
 if(outline) return '<div lang="ja" class="iv-speaking-text iv-phrase-lines">'+outline.split('\n').map(line=>'<div class="iv-phrase-line">'+(line?phraseMarkup(line,'').replace(/＿+/gu,m=>'<span class="iv-blank">'+m+'</span>'):'&nbsp;')+'</div>').join('')+'</div>'
 const lines=interviewLines(row)
 const {unit,index}=guideData(row)
 const targets=clozePhrases[unit?.id]?.[index] ?? []
 return `<div lang="ja" class="iv-speaking-text iv-phrase-lines">${lines.map((line,i)=>{
   let text=level===1?phraseMarkup(line.text,line.emphasis):phraseMarkup(mask(line.text,targets),'').replace(/＿+/gu,m=>'<span class="iv-blank">'+m+'</span>')
   const cue=level!==1?'':line.pause==='／／'?'<span class="iv-pause iv-pause-long" aria-label="文末"> ↘ //</span>':line.pause==='／'?'<span class="iv-pause" aria-label="短い区切り"> /</span>':''
   return '<div class="iv-phrase-line">'+text+cue+'</div>'
 }).join('')}</div>`
}
// Individually authored answer diagrams; content remains independent of recall and FSRS.
const mapTranslations = { '担当業務':'Công việc phụ trách','重点項目':'Trọng tâm','勤務先':'Nơi làm việc','役職':'Chức vụ','理解':'Hiểu biết','経験・実践力':'Kinh nghiệm và thực hành','現在':'Hiện tại','目標':'Mục tiêu','読み書き':'Đọc viết','会話':'Hội thoại','人事':'Nhân sự','マーケティング':'Marketing','地元の人':'Người địa phương','旅行者':'Du khách','地元':'Địa phương','海外のお客様':'Khách quốc tế','基本情報':'Thông tin cơ bản','旅行者のニーズ':'Nhu cầu du khách','広告費':'Chi phí quảng cáo','広告表示':'Lượt hiển thị','クリック率':'CTR','予約経路':'Kênh đặt phòng','意思決定への貢献':'Đóng góp vào quyết định' }
export function answerMap(unit,row) {
  const data=answerMaps[unit.id]?.[row.keyword]
  if(!data)return ''
  const [root,groups,ending,layout]=data
  const flow=layout==='flow'
  const special=unit.id==='01'&&row.keyword==='主な業務'
  const label=(jp,vi='')=>`<span lang="ja">${e(jp)}</span>${vi?`<small lang="vi">${e(vi)}</small>`:''}`
  const end=ending?`<div class="iv-am-end">${label(ending)}</div>`:''
  return `<figure class="iv-answer-map" aria-label="回答マップ">
    <figcaption>回答マップ · ${e(row.keyword)}</figcaption>
    <div class="iv-am-root">${label(root,row.vi)}</div>
    <div class="iv-am-groups ${flow?'iv-am-flow':groups.length===3?'iv-am-three':'iv-am-branch'}${special?' iv-am-duties':''}">
    ${groups.map(([title,...items],i)=>`<div class="iv-am-column">
      <div class="iv-am-head">${label(title,mapTranslations[title])}</div>
      ${items.length?`<div class="iv-am-leaves">${items.map(item=>`<div class="iv-am-leaf">${label(item)}</div>`).join('')}</div>`:''}
      ${special&&i===1?end:''}
    </div>`).join('')}
    </div>
    ${special?'':end}
  </figure>`
}
function levelContent(row, level, english=true) {
  return `<section class="iv-inline-level">
    <h3><span class="iv-level-label">Lv.${level}</span> ${levels[level-1]}</h3>
    ${speakingGuide(row,level)}
    ${level===1&&english?`<p class="iv-en" lang="en">${e(row.en)}</p>`:''}
  </section>`
}
export function renderInterview(state, deckOptions) {
  const s=interviewSelection(state), unit=units.find(u=>u.id===s.unit)
  return `<header class="fc-header"><div class="fc-title"><h1>フラッシュカード</h1><select data-fc-choice="deck" aria-label="デッキ">${deckOptions}</select></div></header>
    <section class="panel iv-panel"><label class="iv-unit">学習ユニット<select data-iv-unit>${units.map(u=>`<option value="${u.id}" ${u.id===s.unit?'selected':''}>${u.id} · ${e(u.title)}</option>`).join('')}</select></label>
    <h2>${e(unit.id)} · ${e(unit.title)}</h2><p class="iv-question" lang="ja">${e(unit.question)}</p>
    ${keywordMap(unit)}</section><p role="status" data-fc-status></p>`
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
  panel.innerHTML=`<div class="iv-detail-title"><strong lang="ja">${e(row.keyword)}</strong><small lang="vi">${e(row.vi)}</small></div>${answerMap(unit,row)}${levelContent(row,1,true)}${levelContent(row,2,true)}`
  panel.hidden=false
}
