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
function speakingGuide(row,level=1) {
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
}// Curated recall targets for every interview answer. Preserve context and whole terms.
const recallTargets = {
  "現在、北海道の登別グランドホテルで海外マーケティングマネージャーとして勤務しております。": [
    "登別グランドホテル",
    "海外マーケティングマネージャー"
  ],
  "主な業務は、ウェブサイトの制作、SNS運用、デジタル広告、インフルエンサーとの連携、海外向けBtoBマーケティングです。特に、ブランド認知度の向上、海外市場へのアプローチ、新規顧客獲得の促進に力を入れております。": [
    "制作",
    "デジタル広告",
    "連携",
    "ブランド認知度",
    "新規顧客獲得"
  ],
  "マーケティングの経験は、通算で約2年半です。以前、相鉄ホテルで人事・総務マネージャーとして勤務していた際にも、マーケティング業務に携わっておりました。": [
    "約2年半",
    "人事・総務マネージャー"
  ],
  "マーケティングを専門とする前は、アコーや相鉄ホテルなどの国際的なホテルグループを含め、人事・人材育成の分野で9年間の経験を積んでまいりました。": [
    "人事・人材育成",
    "9年間"
  ],
  "私の強みは、ホテル運営や顧客ニーズへの理解、マネジメント経験と、マーケティングの実践力を組み合わせられることです。": [
    "顧客ニーズ",
    "実践力"
  ],
  "また、人事の経験を通じて、異なる立場やニーズを理解し、他部門と連携する力を身につけました。現在のマーケティング業務でも、経営陣や他部門と連携しながら、施策の企画・実行に取り組んでいます。": [
    "異なる立場",
    "他部門と連携",
    "企画・実行"
  ],
  "マーケティングの目標を具体的な施策に落とし込み、戦略立案から実行まで一貫して取り組むことができます。": [
    "具体的な施策",
    "戦略立案"
  ],
  "日本語については、現在JLPT N3を取得しており、N2の取得に向けて勉強しています。": [
    "N3",
    "N2の取得"
  ],
  "翻訳ツールを活用すれば、読み書きは大きな問題ではありません。ただ、会話はまだかなり苦労しています。今も一生懸命練習していますが、上達には時間が必要だと思っています。": [
    "翻訳ツール",
    "会話",
    "上達"
  ],
  "人事とマーケティングは異なる分野ですが、どちらも人のニーズや行動を理解することが重要だと考えています。": [
    "ニーズや行動"
  ],
  "人事では、従業員のニーズを理解し、適切なコミュニケーションや施策を考えてきました。": [
    "従業員のニーズ",
    "施策"
  ],
  "マーケティングでは、その経験をお客様のニーズや旅行者の行動を理解することに活かしています。": [
    "旅行者の行動"
  ],
  "また、これまでのホテル業界での経験により、ホテルの商品やサービスを理解した上で、マーケティング施策を考えることができます。": [
    "ホテルの商品やサービス"
  ],
  "メルキュール東京羽田エアポートは、空港へのアクセスの良さだけでなく、「TOKYO ECLECTIC」という独自のコンセプトを持っている点に魅力を感じました。「未来の東京の中に、過去の東京が垣間見える場所」という考え方にも魅力を感じています。": [
    "TOKYO ECLECTIC",
    "独自のコンセプト",
    "過去の東京"
  ],
  "これまでのホテル業界と海外マーケティングの経験を活かし、貴ホテルのブランド認知度向上と販売促進に貢献したいと考えています。": [
    "ブランド認知度向上",
    "販売促進"
  ],
  "マーケティングは、すでにある需要を獲得するだけでなく、新たな需要を生み出すことも重要だと考えています。": [
    "需要を獲得",
    "新たな需要"
  ],
  "例えば、登別を知らない海外のお客様でも、雪景色の中で温泉に入る動画を見て、「ここに行ってみたい」と思うかもしれません。": [
    "雪景色",
    "温泉"
  ],
  "このように、検索されるのを待つだけではなく、検索するきっかけを作ることもマーケティングの役割だと考えています。": [
    "検索するきっかけ"
  ],
  "地元の人にとっての当たり前は、旅行者にとっての非日常になることがあります。": [
    "当たり前",
    "非日常"
  ],
  "例えば、北海道では冬の午後4時頃に暗くなることは当たり前ですが、海外のお客様にとっては新鮮な発見です。": [
    "午後4時頃",
    "新鮮な発見"
  ],
  "そのため、新しいコンテンツを作ることだけでなく、すでにある魅力を旅行者の視点で再発見することを大切にしています。": [
    "旅行者の視点",
    "再発見"
  ],
  "現在のSNSでは、フォロワー数が少なくても、コンテンツによって多くの人にリーチできる可能性があります。": [
    "フォロワー数",
    "リーチ"
  ],
  "そのため、フォロワーを増やすことだけではなく、フォローしていない人にも興味を持ってもらえるコンテンツを作ることが重要だと考えています。": [
    "フォローしていない人",
    "興味"
  ],
  "これは、広告予算やリソースが限られているホテルにとって、大きなチャンスだと思います。": [
    "広告予算",
    "大きなチャンス"
  ],
  "AIによって誰でも美しい画像を作れる時代には、美しさだけでは十分な差別化にならないと考えています。": [
    "美しい画像",
    "差別化"
  ],
  "例えば、メルキュール東京羽田エアポートには、墨流しなど、地域文化や伝統工芸に関するストーリーがあります。": [
    "墨流し",
    "伝統工芸"
  ],
  "このようなそのホテルにしかないストーリーは、AIで美しい画像を作るだけでは伝えられない価値だと思います。": [
    "ストーリー",
    "価値"
  ],
  "これまでは、検索結果で上位に表示されることが重視されてきました。": [
    "上位に表示"
  ],
  "しかし、AI検索では、お客様が公式サイトを訪問しなくても、ホテルの情報を得ることができます。": [
    "公式サイト",
    "ホテルの情報"
  ],
  "そのため、これからは、SEOに強いホテルだけでなく、情報に強いホテルになることが重要だと考えています。": [
    "SEO",
    "情報に強いホテル"
  ],
  "例えば、空港周辺のホテルでは、お客様は客室や料金だけでなく、早朝便への対応、深夜到着時の交通手段、短い滞在時間の過ごし方などの情報も必要としています。": [
    "早朝便",
    "交通手段",
    "過ごし方"
  ],
  "公式サイト、Googleマップ、OTA、SNSなどで、お客様のニーズに応える正確で信頼できる情報を提供することが、ホテルの競争力につながると考えています。": [
    "正確で信頼できる情報",
    "競争力"
  ],
  "特に誇りに思っている実績は、英語版公式ウェブサイトのリニューアルと、海外のインフルエンサーとのコラボレーションです。": [
    "リニューアル",
    "コラボレーション"
  ],
  "英語版公式ウェブサイトについては、海外のお客様の視点から既存の課題を分析し、サイト構成、コンテンツ、デザインの企画から制作会社との調整まで担当しました。": [
    "既存の課題",
    "制作会社"
  ],
  "単なる日本語サイトの翻訳ではなく、海外のお客様のニーズや旅行中の行動を考慮したウェブサイトを作ることができました。": [
    "翻訳",
    "旅行中の行動"
  ],
  "また、インフルエンサーとのコラボレーションでは、ホテルの既存の客室や施設を活用することで、限られた予算の中で、JALが招待したインフルエンサーの投稿に近い再生回数を獲得することができました。": [
    "客室や施設",
    "再生回数"
  ],
  "これらの経験を通じて、マーケティングでは予算の大きさだけではなく、自社のリソースをいかに効果的に活用するかが重要だと実感しました。": [
    "リソース",
    "効果的に活用"
  ],
  "マーケティングの効果は、施策の目的によって異なると考えています。": [
    "施策の目的"
  ],
  "例えば、ホテルをまだ知らないお客様に対する広告と、すでに予約を検討しているお客様に対する広告では、目的が異なります。": [
    "予約を検討",
    "目的"
  ],
  "そのため、すべての施策を予約件数だけで評価するのではなく、それぞれの施策がお客様の行動にどのような変化をもたらしたかを確認することが重要だと考えています。": [
    "予約件数",
    "行動"
  ],
  "例えば、台湾市場向けのMeta広告では、約6,900円の広告費で、約10万回の広告表示を獲得しました。": [
    "約6,900円",
    "約10万回"
  ],
  "クリック率は1.05％で、1クリックあたりの広告費は6.43円でした。": [
    "1.05％",
    "6.43円"
  ],
  "ただし、私にとって重要なのは、数字そのものだけではありません。": [
    "数字そのもの"
  ],
  "どのようなコンテンツに、どの市場のお客様が反応するのかを把握し、その結果を次のコンテンツ制作や広告予算の配分に活かすことです。": [
    "反応",
    "広告予算の配分"
  ],
  "例えば、お客様がInstagramでホテルを知り、Googleマップで口コミを確認し、最終的にOTAで予約することがあります。": [
    "口コミ",
    "OTA"
  ],
  "この場合、予約経路はOTAですが、InstagramやGoogleマップも予約の意思決定に貢献しています。": [
    "予約経路",
    "意思決定"
  ],
  "そのため、予約されたチャネルと、予約のきっかけとなったチャネルは必ずしも同じではないと考えています。": [
    "きっかけ",
    "必ずしも"
  ],
  "最終的な予約経路だけでなく、お客様が予約に至るまでの行動全体を見ることが重要だと思います。": [
    "行動全体"
  ],
  "現在の担当業務では、主にブランド認知度の向上、海外市場へのアプローチ、公式サイトへの誘導に取り組んでいます。": [
    "ブランド認知度",
    "海外市場",
    "公式サイト"
  ],
  "予約コンバージョンやROASについては、現在の担当範囲では直接管理していません。": [
    "ROAS",
    "直接管理"
  ],
  "今後は、営業やレベニューマネジメントの担当者とも連携しながら、マーケティング施策が売上にどのように貢献しているかについても、より深く分析できるようになりたいと考えています。": [
    "レベニューマネジメント",
    "売上"
  ],
  "メルキュールは、アコーのミッドスケールブランドであり、国際的なサービス基準と地域ならではの文化や体験を組み合わせた、ローカルインスパイアードホテルだと理解しています。": [
    "ミッドスケールブランド",
    "地域ならではの文化や体験"
  ],
  "貴ホテルは2023年11月に開業し、363室の客室、レストランとバー、3つの会議室、ゲストラウンジ、クルーラウンジ、フィットネスセンターを備えています。": [
    "2023年11月",
    "363室",
    "会議室"
  ],
  "そのため、空港利用者だけでなく、海外からの観光客、ビジネス客、航空会社のクルーなど、さまざまな客層に対応できるホテルだと考えています。": [
    "空港利用者",
    "さまざまな客層"
  ],
  "競合ホテルについては、ホテルJALシティ羽田 東京、ホテルメトロポリタン東京羽田、ヴィラフォンテーヌ グランド 羽田空港などが考えられます。": [
    "ホテルメトロポリタン東京羽田"
  ],
  "また、GoogleマップやAgodaの口コミを簡単に確認したところ、貴ホテルはお客様から非常に高い評価を得ていますが、ホテル側からの口コミへの返信は確認できませんでした。": [
    "高い評価",
    "口コミへの返信"
  ],
  "口コミへの返信は、お客様とのコミュニケーションだけでなく、これから予約を検討するお客様の信頼を高める機会にもなると考えています。": [
    "コミュニケーション",
    "信頼"
  ]
}
export function mask(text, targets = recallTargets[text] ?? []) {
  let result = text
  for (const target of targets) {
    const at = result.indexOf(target)
    if (at >= 0) result = result.slice(0, at) + '＿'.repeat(Math.max(3, Math.min(8, [...target].length))) + result.slice(at + target.length)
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
function speakingGuide(row,level=1) {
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
