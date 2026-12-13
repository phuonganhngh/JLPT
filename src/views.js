import { localDayStart, recommendations, statusFor, schedule, cardKey } from './model.js'
import { courseDueQueue, preferredSuruId } from './suru-equivalents.js'
import { Rating } from 'ts-fsrs'
import { domainMap, unitItems } from './curriculum.js'
import { analyse } from './reading.js'
import { analysisLessons } from './analysis-lessons.js'

import { escape } from './markup.js'
import { growth } from './kitsune.js'
import { foxWorld, illustration, rewardsStrip } from './kitsune-views.js'
import { vocabularyJourney } from './journey-view.js'
import { usage } from './journeys.js'
import { grammarMemory } from './grammar-memory.js'
import { grammarFamilySources } from './grammar-family-data.js'
import { grammarFamilyDetail, grammarFamilyMeaning, familyFormMatches } from './grammar-family-detail.js'
import { vocabularyDetailDialog } from './vocabulary-detail-view.js'
import { memorySpelling } from './vocabulary-memory.js'
import { n3Materials } from './n3-materials.js'
import { n3GrammarContrast } from './n3-adventure-content.js'
import { adventureTotals } from './n3-adventure-view.js'
import { hostedN3Id } from './hosted-course.js'
import { ui, dimensionsJa, ratingsJa, statusesJa, domainsJa, unitStagesJa, unitTitlesJa } from './ui-ja.js'

const icons = {
  focus: '<circle cx="12" cy="12" r="3"/><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  today: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m3 0h2"/>',
  learn: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8m-8 4h5"/>',
  practice: '<path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-2 2 5 5"/>',
  library: '<path d="M4 5h4v15H4zm7-2h4v17h-4zm7 3 4-1 3 14-4 1z" transform="translate(-1 0)"/>',
  progress: '<path d="M3 3v18h18M8 17v-5m5 5V8m5 9V4"/>',
  listening: '<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 13h3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2zm18 0h-3a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1a2 2 0 0 0 2-2z"/>',
  reading: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="8"/>',
  refresh: '<path d="M20 10a8 8 0 1 0-2 8m2-13v5h-5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flashcard: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M7 4h10M8 13h8"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  spark: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
}
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? ''}</svg>`


const learningWorldCards = [["learn","テーマ学習","つなげる","Kết nối kiến thức","テーマ別語彙・語彙マップ|語彙・文法連携|文章・会話・ストーリー","forest"],["library","語彙・文法","深める","Hiểu sâu kiến thức","語彙一覧・文法一覧|文法ファミリー|覚え方・敬語","study"],["practice","問題演習","使いこなす","Vận dụng kiến thức","語彙問題・文法問題|読解・聴解・応用問題|解答・解説","work"],["flashcard","暗記カード","定着させる","Ghi nhớ lâu dài","単語カード・文法カード|マイカード|間隔反復","chest"]]
const learningWorldArt = {"forest":"<path d=\"M0 105Q80 30 160 100T320 80V180H0Z\" fill=\"#9eaf8a\"/><path d=\"M145 180Q210 130 145 100T180 50\" fill=\"none\" stroke=\"#f4e4c5\" stroke-width=\"22\"/><g fill=\"#52694a\"><path d=\"M20 115L65 15 110 115Z\"/><path d=\"M220 110L265 10 310 110Z\"/></g>","study":"<rect x=\"20\" y=\"20\" width=\"280\" height=\"130\" rx=\"8\" fill=\"#ad8965\"/><g fill=\"#f3e7cc\"><rect x=\"30\" y=\"30\" width=\"260\" height=\"45\"/><rect x=\"30\" y=\"85\" width=\"260\" height=\"50\"/></g><g fill=\"#728665\"><rect x=\"45\" y=\"35\" width=\"20\" height=\"40\"/><rect x=\"70\" y=\"40\" width=\"24\" height=\"35\"/><rect x=\"230\" y=\"90\" width=\"20\" height=\"45\"/><rect x=\"255\" y=\"95\" width=\"20\" height=\"40\"/></g>","work":"<rect x=\"28\" y=\"15\" width=\"110\" height=\"90\" rx=\"4\" fill=\"#c3d2bb\" stroke=\"#9b805f\" stroke-width=\"7\"/><path d=\"M83 15V105M28 60H138\" stroke=\"#9b805f\" stroke-width=\"5\"/><rect x=\"0\" y=\"120\" width=\"320\" height=\"60\" fill=\"#b89976\"/><path d=\"M180 135L250 125 280 155 205 165Z\" fill=\"#fff8e7\"/><path d=\"M245 130L275 95\" stroke=\"#53694a\" stroke-width=\"7\"/>","chest":"<rect x=\"175\" y=\"75\" width=\"125\" height=\"75\" rx=\"8\" fill=\"#aa8056\"/><path d=\"M175 75Q175 35 237 35T300 75Z\" fill=\"#c69b65\"/><rect x=\"230\" y=\"69\" width=\"18\" height=\"30\" rx=\"4\" fill=\"#f2d48d\"/><g fill=\"#fff6df\" stroke=\"#8b9b7a\"><rect x=\"35\" y=\"110\" width=\"65\" height=\"40\" rx=\"5\" transform=\"rotate(-12 35 110)\"/><rect x=\"55\" y=\"100\" width=\"65\" height=\"40\" rx=\"5\"/></g>"}
export function home(ctx) {
  return `<section class="kitsune-landing"><style>.kitsune-landing{max-width:960px;margin:auto}.kw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.kw-card{display:block;overflow:hidden;text-decoration:none;color:inherit}.kw-scene{position:relative;aspect-ratio:16/9;overflow:hidden;background:#e7ebdd}.kw-scene svg{width:100%;height:100%;display:block}.kw-scene img{position:absolute;width:38%;height:75%;object-fit:contain;bottom:0;left:31%}.kw-copy{padding:12px}.kw-copy h2{font-size:clamp(15px,2.4vw,22px);margin:0 0 6px}.kw-copy p{margin:4px 0;font-size:13px}.kw-copy strong{color:#52694a}.kw-hero{text-align:center;padding:20px 8px}.kw-hero h1{font-size:clamp(22px,4vw,36px)}.kw-tools{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}.route-home .sidebar,.route-home .mobile-nav{display:none!important}.layout.route-home{display:block;grid-template-columns:none}.route-home .workspace{margin-left:0;width:100%;padding-bottom:0}.kitsune-landing .world-stage,.kitsune-landing .growth-meter,.kitsune-landing .world-xp,.kitsune-landing .world-gate{display:none}.kitsune-landing .pet-home{margin-bottom:20px}</style>${ctx.data.game.focus ? '' : foxWorld(ctx.data.game, growth(ctx.data.game), { hideProgress: true })}<h2>学習メソッド</h2><div class="kw-grid">${learningWorldCards.map(([route,title,verb,vi,features,scene])=>`<article class="panel kw-card"><div class="kw-scene"><svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#e7ebdd"/>${learningWorldArt[scene]}</svg>${illustration('fox-baby')}</div><div class="kw-copy"><h2>${title}</h2><strong>${verb}</strong><p lang="vi">${vi}</p><hr>${features.split('|').map(f=>`<p>${f}</p>`).join('')}</div></article>`).join('')}</div></section>`
}

const nav = [
  ['today', ui.today], ['learn', 'テーマ学習'], ['practice', '問題演習'], ['library', '語彙・文法'], ['progress', ui.progress],
]
const more = [['reading', ui.reading], ['settings', ui.settings], ['flashcard', '暗記カード']]
const routeLabel = {
  home: 'ホーム',
  kanji: 'Nét Kanji', 'my-dictionary': 'マイ辞書', 'dictionary-detail': '語彙詳細', adventure: '未知の世界へ',
  ...Object.fromEntries([...nav, ...more]), review: ui.review, unlock: ui.unlock,
  'listening-analysis': ui.listeningAnalysis, 'reading-analysis': ui.readingAnalysis,
}
const fmt = number => new Intl.NumberFormat('ja-JP').format(number)
const date = value => new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium' }).format(new Date(value))
const time = value => new Intl.DateTimeFormat('ja-JP', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
const jp = value => `<span lang="ja">${escape(value)}</span>`
const action = (name, title, styles = 'secondary', data = '') =>
  `<button type="button" class="button ${styles}" data-action="${name}" ${data}>${title}</button>`
const link = (name, title, styles = 'secondary') => `<a class="button ${styles}" href="#${name}">${title}</a>`
const pill = (text, scheme = '') => `<span class="pill ${scheme}">${escape(text)}</span>`
const heading = (title, note = '', trailing = '', noteLang = 'vi') => `<div class="section-heading"><div><h1>${title}</h1>${note ? `<p lang="${noteLang}">${note}</p>` : ''}</div>${trailing}</div>`
const blank = (title, message, cta = '') => `<div class="panel empty"><span class="mini-icon green">${icon('layers')}</span><h2>${title}</h2><p lang="vi">${message}</p>${cta}</div>`
const label = (name, value, lang = 'ja') =>
  `<div class="detail-line"><span>${name}</span><span lang="${lang}">${escape(value)}</span></div>`
const fileInput = (id, accept, title) => `<label class="file-label file-picker"><input type="file" id="${id}" accept="${accept}"><span class="button secondary">${title}</span></label>`

function navLink([name, title], route) {
  const selected = name === route || (name === 'today' && ['review', 'adventure'].includes(route))
  return `<a href="#${name}" class="nav-link${selected ? ' active' : ''}" ${selected ? 'aria-current="page"' : ''}>${icon(name)}<span>${title}</span></a>`
}

export function shell(ctx, body) {
  const focus = ctx.data.game.focus
  const mobileCards = [...nav.slice(0, -1), ['flashcard', '暗記カード'], nav.at(-1)]
  const mobileNav = ctx.level === 'N2' ? [...mobileCards, more[0]] : mobileCards
  return `<div class="layout${focus ? ' focus-mode' : ''} route-${ctx.route}">
    <aside class="sidebar">
      <a class="brand" href="#home"><span class="brand-icon" aria-hidden="true">${illustration('fox-baby', { immediate: true })}</span><strong>${ui.brand}</strong></a>
      <nav aria-label="${ui.navigation}">${nav.map(entry => navLink(entry, ctx.route)).join('')}</nav>
      <div class="nav-extra"><span class="nav-caption">${ui.tools}</span><nav aria-label="${ui.tools}">${more.map(entry => navLink(entry, ctx.route)).join('')}</nav></div>
      <div class="sidebar-bottom"><span class="local-dot"></span> ${ui.deviceStorage}</div>
    </aside>
    <div class="workspace">
      <header class="topbar"><div class="breadcrumb"><a href="#today">${ui.studySpace}</a><span>${icon('chevron')}</span><strong>${routeLabel[ctx.route]}</strong></div>
      <div class="mobile-brand"><a class="brand" href="#home"><span class="brand-icon" aria-hidden="true">${illustration('fox-baby', { immediate: true })}</span><strong>${ui.brand}</strong></a><a href="#settings" aria-label="${ui.settings}">${icon('settings')}</a></div>
      <div class="topbar-actions"><button class="focus-switch" type="button" data-action="focus" aria-pressed="${focus}" aria-label="${ui.focus}" title="${ui.focus}">${icon('focus')} <span>${ui.focus}</span></button><div class="levels" aria-label="${ui.jlptLevel}">${['N1', 'N2', 'N3'].map(level => `<button type="button" data-action="level" data-value="${level}" aria-pressed="${!['home','kanji','media'].includes(ctx.route) && ctx.level === level}" class="${!['home','kanji','media'].includes(ctx.route) && ctx.level === level ? 'selected' : ''}">${level}</button>`).join('')}<button type="button" data-action="kanji" aria-pressed="${ctx.route === 'kanji'}" class="${ctx.route === 'kanji' ? 'selected' : ''}">Nét Kanji</button></div></div></header>
      <main id="main">${body}</main>
    </div>
    <nav class="mobile-nav${ctx.level === 'N2' ? ' mobile-nav-n2' : ''}" aria-label="${ui.navigation}">${mobileNav.map(entry => navLink(entry, ctx.route)).join('')}</nav>
  </div><div id="toast" class="toast" role="status" lang="vi" hidden></div>`
}

function counts(ctx) {
  const { data, items, ids, byId } = ctx
  const cards = Object.values(data.cards).filter(card => ids.has(card.itemId))
  const due = courseDueQueue(ctx).map(([, card]) => card)
  const learned = new Set(cards.map(card => byId.get(card.itemId)?.replacedBy ?? card.itemId)).size
  return {
    due: due.length, recognition: due.filter(card => card.dimension === 'recognition').length,
    production: due.filter(card => card.dimension === 'production').length,
    overdue: due.filter(card => new Date(card.due) < localDayStart()).length,
    learned, new: items.length - learned,
    vocab: items.filter(item => item.kind === 'vocabulary').length,
    grammar: items.filter(item => item.kind === 'grammar').length,
  }
}

function stat(name, value, description, symbol, tone) {
  return `<div class="panel stat"><span class="mini-icon ${tone}">${icon(symbol)}</span><span class="stat-label">${name}</span><strong>${fmt(value)}</strong><p lang="vi">${description}</p></div>`
}

export function today(ctx) {
  const numbers = counts(ctx)
  const game = ctx.data.game
  const summary = growth(game)
  const unit = ctx.lesson
  const progress = unit ? ctx.data.units[unit.id] ?? 0 : 0
  const unitAvailable = Boolean(unit)
  const complete = unit && progress === unit.stages.length
  const locked = ctx.level === 'N1' && ctx.needsUnlock
  const courseAction = ctx.level === 'N3' ? link('library', 'N3 学習教材', 'primary')
    : locked ? link('unlock', ui.n1Unlock, 'primary') : link('settings', ui.importCourse, 'primary')
  return `<div class="welcome">
      <p class="date-heading">${escape(new Intl.DateTimeFormat('ja-JP', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))}</p>
      <h1>${game.focus ? ui.today : ui.todayWithFox}</h1></div>
    <div class="today-layout">
      ${game.focus ? '' : foxWorld(game, summary)}
      <div class="section-line"><h2>${ui.tasks}</h2><span class="pill green">${ctx.level}</span></div>
      <div class="today-tasks">
        <section class="panel task-card task-review"><span class="mini-icon green">${icon('refresh')}</span>
          <h3>${ui.review}</h3><strong class="task-number">${fmt(numbers.due)}</strong><p>${ui.due}${numbers.overdue ? ` · ${ui.overdue} ${fmt(numbers.overdue)}枚` : ''}</p>
          <small>${ui.recognition} ${fmt(numbers.recognition)} · ${ui.production} ${fmt(numbers.production)}</small>${link('review', `${ui.openReview} ${icon('arrow')}`, 'secondary')}</section>
        <section class="panel task-card task-learn"><span class="mini-icon lilac">${icon('learn')}</span>
          <h3>${ui.currentUnit}</h3><strong>${unitAvailable ? (unitTitlesJa[unit.id] ?? escape(unit.title)) : `${ctx.level}${ui.course}`}</strong>
          <p${unitAvailable ? '' : ' lang="vi"'}>${unitAvailable ? (complete ? ui.done : `${ui.stage} ${progress + 1}/${unit.stages.length}`) : 'Mở giáo trình để bắt đầu học.'}</p>
          ${unitAvailable ? link('learn', `${complete ? ui.chooseUnit : progress ? ui.resume : ui.start} ${icon('arrow')}`, 'primary') : ctx.level === 'N2' ? link('reading/n2', 'N2 読解', 'primary') : courseAction}</section>
        <section class="panel task-card task-goals"><span class="mini-icon amber">${icon('spark')}</span>
          <h3>${ui.goal}</h3>
          <ul class="daily-goals">${[[summary.reviewsToday >= 5, `${ui.fiveReviews} · ${Math.min(summary.reviewsToday, 5)}/5`], [summary.learnedToday, ui.oneExercise], [summary.readToday, ui.oneReading]].map(([done, text]) =>
            `<li><span class="${done ? 'goal-done' : ''}" aria-label="${done ? ui.done : ui.pending}">${done ? icon('check') : ''}</span>${text}</li>`).join('')}</ul></section>
      </div>
      <div class="today-extra">
        <section class="quick-section"><h2>${ui.independent}</h2><div class="quick-list">
          ${quick('practice', 'practice', 'lilac', ui.practice, 'Luyện ngữ pháp và tự viết câu tiếng Nhật')}
          ${quick('reading', 'reading', 'amber', ui.reading, 'Tìm từ và mẫu câu đã học trong bài đọc')}
        </div></section>
        ${game.focus ? '' : rewardsStrip(game)}
        <section class="panel snapshot"><div class="snapshot-title"><h2>${ctx.level}${ui.course}</h2>${link('library', ui.openLibrary, 'text-button')}</div>
          <div class="snapshot-rows"><div><span>${ui.vocabulary}</span><strong>${fmt(numbers.vocab)}</strong></div><div><span>${ui.grammar}</span><strong>${fmt(numbers.grammar)}</strong></div></div>
          <div class="progress-bar"><span style="width:${ctx.items.length ? numbers.learned / ctx.items.length * 100 : 0}%"></span></div>
          <p>${ui.started} ${fmt(numbers.learned)} / ${fmt(ctx.items.length)}項目</p></section>
      </div>
    </div>`
}

function quick(route, symbol, tone, title, note) {
  return `<a class="panel quick" href="#${route}"><span class="mini-icon ${tone}">${icon(symbol)}</span><span><strong>${title}</strong><small lang="vi">${note}</small></span><span class="quick-arrow">${icon('chevron')}</span></a>`
}

function wordCard(item) {
  return `<button class="panel word-card" type="button" data-action="item" data-id="${escape(item.id)}"><strong lang="ja">${escape(item.jp)}</strong>
    ${item.kana ? `<small lang="ja">${escape(item.kana)}</small>` : ''}<span lang="vi">${escape(item.vi)}</span></button>`
}

function lessonChooser(ctx) {
  if (ctx.lessons.length < 2) return ''
  return `<div class="lesson-picker" role="group" aria-label="${ui.chooseN1Unit}">${ctx.lessons.map(lesson => {
    const saved = ctx.data.units[lesson.id] ?? 0
    const status = saved === lesson.stages.length ? ui.done : saved ? `${ui.stage} ${saved + 1}/${lesson.stages.length}` : ui.unstarted
    return `<button class="panel lesson-choice" type="button" data-action="select-lesson" data-id="${lesson.id}" aria-pressed="${lesson.id === ctx.lesson.id}">
      <span>${(unitTitlesJa[lesson.id] ?? escape(lesson.title))}</span><small>${status}</small></button>`
  }).join('')}</div>`
}

export function learn(ctx) {
  const unit = ctx.lesson
  if (!unit) return heading(ui.learn, 'Bài học theo chủ đề') + blank(ui.noUnits, ctx.level === 'N3' ? 'Mở khóa học liệu N3 để bắt đầu.' : 'Bài học N1 cần gói giáo trình N1.', ctx.level === 'N3' ? link('library', 'N3 学習教材') : link('settings', ui.importCourse))
  const { words, grammar } = unitItems(ctx.items, unit)
  const saved = ctx.data.units[unit.id] ?? 0
  const stage = ctx.ui.stage ?? Math.min(saved, 4)
  let contents
  if (stage === 0) {
    contents = vocabularyJourney(ctx)
  } else if (stage === 1 || stage === 2) {
    const targets = stage === 1 ? words : grammar
    contents = `<p lang="vi">${stage === 1 ? 'Mở từng mục để xem cách đọc Hán Việt, nghĩa Việt và nghĩa Anh đã biên tập.' : 'Mở từng mẫu để xem cách dùng và ví dụ trong ngữ cảnh.'}</p>
      <div class="word-grid">${targets.map(wordCard).join('')}</div>
      ${action('enroll-stage', ui.addReview, 'secondary', `data-value="${stage}"`)}`
  } else if (stage === 3) {
    contents = practicePanel(ctx, 'lesson')
  } else {
    const started = [...words, ...grammar].filter(item => learnedId(ctx, item.id, 'recognition')).length
    contents = `<p lang="vi">Đã thêm <strong>${started}</strong> trong số <strong>${words.length + grammar.length}</strong> mục của bài vào lịch ôn.</p>
      <p lang="vi">Xem các thẻ nhận biết và sản sinh đến hạn để tiếp tục.</p>${link('review', ui.openReview)}`
  }
  return heading((unitTitlesJa[unit.id] ?? escape(unit.title)), unit.description) + lessonChooser(ctx) + `<div class="lesson-layout"><aside class="panel lesson-steps"><h2>${ui.stages}</h2>
    ${unitStagesJa.map((title, index) => `<button type="button" data-action="stage" data-value="${index}" class="${stage === index ? 'selected' : ''}"><span>${saved > index ? icon('check') : index + 1}</span>${title}</button>`).join('')}</aside>
    <section class="panel content-panel"><div class="chapter-label">${ui.stage} ${stage + 1} / ${unitStagesJa.length}</div>${stage ? `<h2>${unitStagesJa[stage]}</h2>` : ''}${contents}
    <div class="actions${stage === unitStagesJa.length - 1 ? ' unit-pet-anchor' : ''}">${stage ? action('stage', ui.back, 'secondary', `data-value="${stage - 1}"`) : ''}${action('advance', stage === 4 ? ui.finishUnit : `${ui.next} ${icon('arrow')}`, 'primary', `data-value="${stage}"`)}</div></section></div>`
}

export function keigoMaster() {
  return `<details class="panel keigo-master" style="padding:12px;margin-block:12px">
  <summary style="cursor:pointer;color:#3b5940;font-weight:700">敬語 · 尊敬語・謙譲語</summary>
  <div style="display:grid;gap:16px;margin-top:12px;line-height:1.55">
  <section><div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><svg viewBox="0 0 80 80" width="76" height="76" style="flex:0 0 76px;border-radius:12px;background:#fffaf0" role="img" aria-label="梨（なし）— Quả lê Nhật"><path d="M40 22Q36 12 42 6" fill="none" stroke="#785438" stroke-width="3" stroke-linecap="round"/><path d="M41 16Q52 5 62 13Q53 23 41 16" fill="#819b65"/><path d="M40 22C20 16 9 35 12 51C15 70 31 75 40 72C54 76 68 65 69 49C71 32 58 17 40 22Z" fill="#e8c47c" stroke="#b58c48" stroke-width="1.4"/><ellipse cx="28" cy="36" rx="8" ry="10" fill="#fff2c9" opacity=".65"/><g fill="#a67b42" opacity=".65"><circle cx="23" cy="48" r="1"/><circle cx="35" cy="30" r="1"/><circle cx="48" cy="34" r="1"/><circle cx="57" cy="44" r="1"/><circle cx="35" cy="56" r="1"/><circle cx="49" cy="61" r="1"/><circle cx="59" cy="55" r="1"/><circle cx="26" cy="60" r="1"/><circle cx="42" cy="45" r="1"/></g></svg><div style="min-width:0"><h3 style="margin:0 0 4px">梨（なし）— Quy tắc quả lê</h3><p lang="vi" style="margin:0">Mượn hai âm な và し để ghi nhớ dấu hiệu nhận diện kính ngữ.</p></div></div>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;color:#4d423c">
  <div style="background:#e8efe3;border-radius:10px;padding:10px;overflow-wrap:anywhere"><h3>な · 尊敬語</h3><p>Tôn kính ngữ</p><hr><p>なる・さい・っしゃい</p><p>お読み<strong>になる</strong><br><strong>なさい</strong>ます<br>くだ<strong>さい</strong>ます<br>いらっ<strong>しゃい</strong>ます<br>おっ<strong>しゃい</strong>ます</p></div>
  <div style="background:#faf0e3;border-radius:10px;padding:10px;overflow-wrap:anywhere"><h3>し · 謙譲語</h3><p>Khiêm nhường ngữ</p><hr><strong>おしまい</strong><p>お → おります<br>し → します<br>し → いたします<br>まい → まいります<br>もう<strong>し</strong>ます</p></div></div>
  <small>注意：Đây là mẹo nhận diện, không phải quy tắc tuyệt đối. お探しです là tôn kính ngữ dù có âm し. おります・まいります là 謙譲語II（丁重語）.</small></section>
  <section><h3>がさ・にいただき — Mẹo trợ từ</h3>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;color:#4d423c">
  <div style="background:#e8efe3;padding:10px;border-radius:10px"><strong>が → くださり</strong><h3>が → さ</h3>Cùng nguyên âm a.</div>
  <div style="background:#faf0e3;padding:10px;border-radius:10px"><strong>に → いただき</strong><h3>に・い・き</h3>Cùng nguyên âm i.</div></div>
  <svg viewBox="0 0 340 128" width="100%" role="img" aria-label="Cùng hướng hành động từ giáo viên đến tôi, khác chủ thể">
  <g fill="none" stroke="#819b7c"><rect x="5" y="8" width="70" height="35" rx="6"/><rect x="265" y="8" width="70" height="35" rx="6"/><path d="M82 26H258l-7 -5m7 5l-7 5"/><rect x="5" y="72" width="70" height="35" rx="6"/><rect x="265" y="72" width="70" height="35" rx="6"/><path d="M82 90H258l-7 -5m7 5l-7 5"/></g>
  <g fill="currentColor" text-anchor="middle" font-size="12"><text x="40" y="29">先生が</text><text x="300" y="29">私</text><text x="170" y="19">貸してくださる</text><text x="40" y="56">Chủ thể</text><text x="40" y="93">先生に</text><text x="300" y="93">私</text><text x="170" y="83">貸していただく</text><text x="300" y="120">Chủ thể</text></g></svg>
  <p>先生が本を貸してくださる。<br>先生に本を貸していただく。</p><p lang="vi">Cùng một hành động, khác góc nhìn: người cho và người nhận.</p></section>
  <section><h3>お・ご — Quy tắc tiền tố</h3><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div><h3>お</h3>和語 — Từ thuần Nhật<p>お名前・お話・お手紙</p></div><div><h3>ご</h3>漢語 — Từ gốc Hán<p>ご説明・ご連絡・ご案内</p></div></div><hr><strong>例外 — Ngoại lệ</strong><p>お掃除・お洗濯・お邪魔</p></section>
  <section><h3>いただく — Phân biệt cấu trúc</h3>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%, 220px),1fr));gap:8px">
  <div class="panel" style="padding:10px"><strong>～させていただく</strong><p>Cho phép tôi được...</p></div>
  <div class="panel" style="padding:10px"><strong>ていただく</strong><p>Nhận được việc từ ai</p></div>
  <div class="panel" style="padding:10px"><strong>お / ご～いただく</strong><p>Nhận được việc từ ai</p></div></div></section>
  </div></details>`
}

export function library(ctx) {
  const { query = '', domain = '', page = 0, familyMode = 'list' } = ctx.ui
  const kind = ctx.ui.kind === 'grammar' ? 'grammar' : 'topic'
  const norm = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase()
  const keyword = norm(query.trim())
  const matches = item => (!domain || item.domains.includes(domain)) && (!keyword ||
      [item.jp, item.kana, item.han, item.vi, item.en, item.suruForm, item.suruKana, memorySpelling(item), ...(item.alternativeSpellings ?? []),
        ...(grammarMemory(item, ctx.level)?.aliases ?? [])].some(value => norm(value).includes(keyword)))
  const filtered = ctx.items.filter(item => (kind === 'topic' || kind === item.kind) && matches(item))
  const tabs = (entries, selected, event) => '<div role="group" style="display:flex;gap:6px;margin-block:10px">' + entries.map(([value,label]) => `<button type="button" class="button ${selected===value?'primary':'secondary'}" style="flex:1;min-width:0;padding-inline:6px" data-action="${event}" data-value="${value}" aria-pressed="${selected===value}">${label}</button>`).join('') + '</div>'
  const keigo = kind === 'grammar' && (!keyword || norm('敬語 尊敬語 謙譲語 梨 なし がさ いただく お ご kính ngữ tôn kính khiêm nhường').includes(keyword))
  const keigoCard = '<details class="panel word-card" style="grid-column:1/-1"><summary lang="ja">敬語 · 尊敬語・謙譲語</summary>' + keigoMaster().replace(/<details[^>]*>/,'<div>').replace(/<summary[^>]*>.*?<\/summary>/,'').replace(/<\/details>$/,'</div>') + '</details>'
  const cards = filtered.map(wordCard)
  if (keigo) cards.unshift(keigoCard)
  const pages = Math.max(1, Math.ceil(cards.length / 18))
  const visiblePage = Math.min(page, pages - 1)
  const familyCards = grammarFamilySources.map(family => {
    const members = filtered.filter(item => family.forms.some(form => familyFormMatches(form,item)))
    if (!members.length) return ''
    return `<details class="panel" style="padding:12px"><summary><b lang="ja">${escape(family.title)}</b> · ${members.length}件</summary><p lang="vi">${escape(family.core)}</p><div class="word-grid library-grid">${members.map(wordCard).join('')}</div></details>`
  }).join('')
  const unmatched = filtered.filter(item => !grammarFamilySources.some(family => family.forms.some(form => familyFormMatches(form,item))))
  return heading(ui.library, `Tra cứu từ vựng và ngữ pháp ${ctx.level}.`, link('reading', `${icon('reading')} ${ui.reading}`)) +
    (ctx.level === 'N3' ? n3Materials(Boolean(ctx.data.packs[hostedN3Id])) : '') +
    tabs([['topic','テーマ'],['grammar','文法']],kind,'library-tab') +
    (kind === 'topic' ? `<div class="topic-shelf" role="group" aria-label="${ui.category}">
    ${ctx.level === 'N3' ? ctx.lessons.map(lesson => `<a class="panel topic-item" href="#learn"><span class="mini-icon green">${icon('learn')}</span><span>${escape(lesson.title)}</span></a>`).join('') : domainMap.map(([name], index) => `<button type="button" class="panel topic-item" data-action="topic" data-value="${index}" aria-pressed="${name === domain}">${illustration('topic-'+index)}<span>${domainsJa[name]}</span></button>`).join('')}</div>` : '') +
    `<form class="panel filters" data-form="search" aria-label="${ui.filters}"><label class="search">${icon('search')}<input type="search" name="query" aria-label="${ui.keyword}" placeholder="${ui.searchPlaceholder}" value="${escape(query)}"></label>
    <input type="hidden" name="kind" value="${kind}">
    <select name="domain" aria-label="${ui.category}"><option value="">${ui.allCategories}</option>${ctx.level === 'N3' ? '' : domainMap.map(([name]) => `<option value="${escape(name)}" ${name === domain ? 'selected' : ''}>${domainsJa[name]}</option>`).join('')}</select><button class="button primary" type="submit">${ui.search}</button></form>` +
    (kind === 'grammar' ? tabs([['list','文法一覧'],['family','文法ファミリー']],familyMode,'library-mode') : '') +
    `<div class="results-meta">${fmt(filtered.length)}件</div>` +
    (kind === 'grammar' && familyMode === 'family' ? `<div class="stack">${keigo?keigoCard:''}${familyCards}${unmatched.length?`<details class="panel" style="padding:12px"><summary>その他の文法 · ${unmatched.length}件</summary><div class="word-grid library-grid">${unmatched.map(wordCard).join('')}</div></details>`:''}</div>` :
    `<div class="word-grid library-grid">${cards.slice(visiblePage*18,visiblePage*18+18).join('')}</div>
    ${pages > 1 ? `<div class="pagination">${visiblePage ? action('page', ui.previousPage, 'secondary', `data-value="${visiblePage-1}"`) : ''}<span>${ui.page} ${visiblePage+1} / ${pages}</span>${visiblePage+1<pages?action('page',ui.next,'secondary',`data-value="${visiblePage+1}"`):''}</div>`:''}`) +
    (!cards.length ? blank(ui.noResults,'Thử từ khóa hoặc bộ lọc khác.') : '')
}

function learnedId(ctx, itemId, dimension) {
  const verbId = ctx.byId.get(itemId)?.suruId
  return (verbId && preferredSuruId(ctx.data, itemId, verbId, dimension)) ?? [itemId, ...(ctx.legacyIds.get(itemId) ?? [])]
    .find(id => ctx.data.cards[cardKey(id, dimension)])
}

function grammarMemorySection(memory, itemId, isN3) {
  return `<section class="grammar-memory" aria-labelledby="grammar-memory-heading">
  <h3 id="grammar-memory-heading">${ui.grammarMemory}</h3>
  <p lang="vi">${escape(memory.tip)}</p>
  ${memory.note ? `<p lang="vi">${escape(memory.note)}</p>` : ''}
  <h3>${ui.grammarContrast}</h3>
  ${memory.examples.map(([before, pattern, after, meaning]) =>
    `<p class="example"><span lang="ja">${escape(before)}<strong>${escape(pattern)}</strong>${escape(after)}</span><span lang="vi">${escape(meaning)}</span></p>`).join('')}
  <h3 id="grammar-mini-heading">${isN3 ? '認識 / Nhận diện' : ui.grammarMiniQuestion}</h3>
  <p id="grammar-mini-prompt" lang="ja">${escape(memory.question)}</p>
  <div class="grammar-mini-choices" role="group" aria-labelledby="grammar-mini-heading grammar-mini-prompt">
    ${memory.choices.map((choice, index) => action('grammar-mini-choice', jp(choice), 'secondary',
      `data-id="${escape(itemId)}" data-value="${index}" aria-pressed="false"`)).join('')}
  </div>
  <div class="grammar-mini-feedback" role="status" aria-atomic="true"></div>
  ${isN3 ? `<form class="stack" data-form="n3-grammar-production" data-id="${escape(itemId)}">
    <h3>産出 / Vận dụng</h3><p lang="vi">Điền phần còn thiếu bằng tiếng Nhật.</p>
    <label><span lang="ja">${escape(memory.question)}</span><input name="answer" lang="ja" required maxlength="80"></label>
    <button type="submit" class="button secondary">答え合わせ / Kiểm tra</button>
    <p role="status" lang="vi"></p>
  </form>` : ''}
  </section>`
}

export function detail(ctx, item) {
  const state = ctx.data
  const grammar = item.kind === 'grammar'
  if (!grammar) {
    const statuses = Object.fromEntries(Object.keys(dimensionsJa).map(dimension =>
      [dimension, statusesJa[statusFor(state, learnedId(ctx, item.id, dimension) ?? item.id, dimension)]]))
    const reviewAction = learnedId(ctx, item.id, 'recognition') ? link('review', ui.openReview)
      : action('enroll', ui.addReview, 'primary', `data-id="${escape(item.id)}"`)
    return vocabularyDetailDialog(item, statuses, reviewAction)
  }
  const lessonWords = ctx.lessons.filter(lesson => lesson.patterns.includes(item.jp))
    .flatMap(lesson => unitItems(ctx.items, lesson).words)
  const group = [...new Map(lessonWords.map(word => [word.id, word])).values()]
  const connection = grammar && item.jp.match(/^(N|V|A) /)?.[1]
  const wordUsage = Object.hasOwn(usage, item.jp) ? usage[item.jp] : undefined
  const memory = grammarMemory(item, ctx.level)
  const contrast = ctx.level === 'N3' ? n3GrammarContrast(item, ctx.byId) : undefined
  const family = grammarFamilyDetail(ctx, item)
  const familyMeaning = family ? grammarFamilyMeaning(item) : undefined
  const statusLabels = Object.entries(dimensionsJa).map(([dimension, title]) =>
    [title, statusesJa[statusFor(state, learnedId(ctx, item.id, dimension) ?? item.id, dimension)]])
  const original = item.id.startsWith('g-n3-original-') ? '<small lang="ja">Kitsune オリジナル</small>' : ''
  const english = item.en || wordUsage?.en
  const metadata = `${familyMeaning && familyMeaning !== item.vi ? label(ui.vietnamese, item.vi, 'vi') : ''}${item.kana ? label(ui.kana, item.kana, 'ja') : ''}${item.han ? label(ui.hanViet, item.han, 'vi') : ''}
    ${item.suruForm ? label(ui.verbForm, `${item.suruForm}（${item.suruKana}）`) : ''}
    ${english ? label(ui.english, english, 'en') : ''}${connection ? label(ui.connection, { N: ui.noun, V: ui.verb, A: ui.adjective }[connection]) : ''}
    ${item.note ? label(ui.explanation, item.note, 'vi') : ''}${wordUsage ? label(ui.lessonCollocations, wordUsage.collocations.join(' · ')) : ''}
    ${item.domains.length ? `<div class="tags">${item.domains.map(name => pill(domainsJa[name])).join('')}</div>` : ''}`
  const close = `<form method="dialog"><button class="icon-button" aria-label="${ui.close}">×</button></form>`
  const title = `<h2 lang="ja">${escape(item.jp)}</h2>`
  return `<dialog id="item-dialog"${family ? ' class="grammar-family-dialog"' : ''}><div class="dialog-body">
  ${family ? `<header class="gf-item-header"><div>${pill(ui.grammar, 'green')}${title}${original}</div>${close}</header>
    <p class="gf-item-gloss" lang="vi">${escape(familyMeaning ?? item.vi)}</p>
    <div class="gf-item-status" lang="ja">${statusLabels.map(([name, value]) => `<span><b>${name}</b> ${value}</span>`).join('')}</div>
    ${family}${metadata.trim() ? `<details class="gf-metadata"><summary lang="ja">教材の詳細</summary>${metadata}</details>` : ''}`
    : `<div class="dialog-top">${pill(ui.grammar, 'green')}${close}</div>${title}${original}
      ${item.kana ? label(ui.kana, item.kana, 'ja') : ''}${item.han ? label(ui.hanViet, item.han, 'vi') : ''}
      ${item.suruForm ? label(ui.verbForm, `${item.suruForm}（${item.suruKana}）`) : ''}
      ${label(ui.vietnamese, item.vi, 'vi')}${label(ui.english, english || 'Chưa có bản dịch kiểm chứng', english ? 'en' : 'vi')}
      ${connection ? label(ui.connection, { N: ui.noun, V: ui.verb, A: ui.adjective }[connection]) : ''}
      ${item.note ? label(ui.explanation, item.note, 'vi') : ''}${wordUsage ? label(ui.lessonCollocations, wordUsage.collocations.join(' · ')) : ''}
      <div class="tags">${item.domains.map(name => pill(domainsJa[name])).join('')}</div>
      <div class="review-status">${statusLabels.map(([name, value]) => label(name, value)).join('')}</div>`}

  ${!family && item.examples?.length ? `<h3>${ui.sourceExamples}</h3>${item.examples.map(example => `<p class="example"><strong lang="ja">${escape(example.jp)}</strong><span lang="vi">${escape(example.vi)}</span></p>`).join('')}` : ''}
  ${memory ? grammarMemorySection(memory, item.id, ctx.level === 'N3') : ''}
  ${contrast ? `<section><h3>使い分け <span class="pill">補足</span></h3><p lang="vi">${escape(contrast.explanation)}</p>
    ${action('item', jp(contrast.other.jp), 'secondary compact', `data-id="${escape(contrast.other.id)}"`)}</section>` : ''}
  ${group.length ? `<h3>${ui.relatedUnitWords}</h3><div class="tags">${group.map(word => action('item', jp(word.jp), 'secondary compact', `data-id="${escape(word.id)}"`)).join('')}</div>` : ''}
  ${learnedId(ctx, item.id, 'recognition') ? link('review', ui.openReview) : action('enroll', `${ui.addReview} ${icon('arrow')}`, 'primary', `data-id="${escape(item.id)}"`)}
  </div></dialog>`
}

export function review(ctx) {
  const list = courseDueQueue(ctx)
  const dictionary = ctx.level === 'N2' ? '' : link('my-dictionary/' + ctx.level.toLowerCase(), 'マイ辞書')
  const fromAdventure = ctx.level === 'N3' && /^#review\/n3(?:\/|$)/.test(ctx.hash)
  const fromSummary = fromAdventure && ctx.hash.match(/^#review\/n3\/summary\/([a-z0-9-]+)$/)
  const back = fromAdventure
    ? link(fromSummary ? 'adventure/summary/' + fromSummary[1] : 'adventure', fromSummary ? '学習結果に戻る' : '冒険に戻る')
    : link('today', `${icon('back')} ${ui.today}`)
  if (!list.length) return heading(ui.review, 'Thẻ nhận biết và sản sinh có lịch riêng.', back + dictionary) + blank(ui.noReviewDue, 'Bạn có thể tiếp tục bài học hoặc thêm mục từ thư viện.', link(fromAdventure ? 'library' : 'learn', fromAdventure ? ui.library : ui.backToStudy, 'primary'))
  const [key, card] = list[0]
  const storedItem = ctx.byId.get(card.itemId)
  const item = storedItem.suruRedirect ? ctx.byId.get(storedItem.replacedBy) : storedItem
  const revealed = ctx.ui.revealed === key
  const isRecognition = card.dimension === 'recognition'
  const next = schedule.repeat(card, new Date())
  return heading(ui.review, `${ui.dueCards} ${fmt(list.length)}枚 · ${ctx.level}`, back + dictionary, 'ja') +
    `<section class="panel content-panel review-card">
    <div class="tags">${pill(dimensionsJa[card.dimension], 'green')}${pill(item.kind === 'vocabulary' ? ui.vocabulary : ui.grammar)}</div>
    <h2 lang="${isRecognition ? 'ja' : 'vi'}">${escape(isRecognition ? item.jp : item.vi)}</h2><p lang="vi">${isRecognition ? 'Nhớ cách đọc và nghĩa.' : 'Tự nhớ lại từ hoặc mẫu tiếng Nhật.'}</p>
    ${revealed ? `<div class="answer"><strong lang="${isRecognition ? 'vi' : 'ja'}">${escape(isRecognition ? item.vi : item.jp)}</strong><p>${escape([item.kana, item.han, item.en].filter(Boolean).join(' · '))}</p></div>
      <div class="rating-grid">${Object.entries(ratingsJa).map(([rating, title]) => `<button type="button" class="button ${rating === 'Good' ? 'primary' : 'secondary'}" data-action="rate" data-id="${escape(key)}" data-value="${rating}" data-reps="${card.reps}"><strong>${title}</strong><small>${escape(time(next[Rating[rating]].card.due))}</small></button>`).join('')}</div>` :
      action('reveal', ui.reveal, 'primary', `data-id="${escape(key)}"`)}
    </section>`
}

function studyNotes(ctx) {
  const notes = (ctx.data.notes || []).filter(note => note.lessonId === ctx.lesson.id)
  const editing = notes.find(note => note.id === ctx.ui.editNote)
  return `<section class="study-notes"><h3>学習ノート</h3>
    <form data-form="study-note" class="stack">
      <textarea name="note" rows="4" placeholder="Nhập câu đã sửa hoặc giải thích của AI...">${escape(editing?.text || '')}</textarea>
      <label>画像を追加 <input name="images" type="file" accept="image/*" multiple></label>
      <button class="button primary" type="submit">ノートを保存</button>
    </form>
    ${notes.length ? '<h3>保存したノート</h3>' : ''}
    ${notes.map(note => `<div class="study-note"><div class="actions">${action('edit-note','編集','secondary',`data-id="${escape(note.id)}"`)}${action('delete-note','×','secondary',`data-id="${escape(note.id)}" aria-label="ノートを削除"`)}</div><p class="note-text">${escape(note.text)}</p>${note.images.map((image,i) => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image) ? `<div><img class="note-image" src="${image}" alt="学習ノート画像"><button type="button" class="text-button" data-action="delete-note-image" data-id="${escape(note.id)}" data-value="${i}">画像を削除</button></div>` : '').join('')}</div>`).join('')}
  </section>`
}

function practicePanel(ctx, location) {
  const mode = ctx.ui.practiceMode || 'sentence'
  const difficulty = ctx.ui.difficulty || '1'
  const answer = ctx.ui.answer
  const selected = ctx.ui.choice
  const { drill, practice } = ctx.lesson
  const correct = selected !== undefined && Number(selected) === drill.answer
  const targets = practice.targets.map(name => ctx.items.find(item => item.jp === name)).filter(Boolean)
  return `<div class="practice-form"><div class="segments" aria-label="${ui.practiceTypes}">
      ${action('practice-mode', ui.writing, mode === 'sentence' ? 'active' : '', 'data-value="sentence"')}
      ${action('practice-mode', ui.drill, mode === 'drill' ? 'active' : '', 'data-value="drill"')}</div>
    ${mode === 'drill' ? `<p class="drill-instruction" lang="vi">${escape(drill.instruction)}</p><p lang="ja" class="prompt">${escape(drill.prompt)}</p>
      <div class="drill-choices">${drill.options.map((choice, index) =>
        action('drill', jp(choice), selected === String(index) ? (index === drill.answer ? 'positive' : 'negative') : 'secondary', `data-value="${index}" ${selected !== undefined ? 'disabled' : ''}`)
      ).join('')}</div>
      ${selected !== undefined ? `<p class="drill-feedback" role="status" lang="vi">${correct ? 'Chính xác. ' : `Cùng xem lại nhé. Đáp án là ${jp(drill.options[drill.answer])}. `}${escape(drill.explanation)}</p>${action('reset-practice', ui.retry)}` : ''}` : `
    <label class="difficulty">${ui.hints} <select id="difficulty" aria-label="${ui.hints}"><option value="1" ${difficulty === '1' ? 'selected' : ''}>${ui.wordsAndPattern}</option><option value="2" ${difficulty === '2' ? 'selected' : ''}>${ui.meaningAndPattern}</option><option value="3" ${difficulty === '3' ? 'selected' : ''}>${ui.noHints}</option></select></label>
    <div class="prompt"><strong lang="vi">${escape(practice.promptVi)}</strong><span lang="en">${escape(practice.promptEn)}</span></div>
    ${difficulty !== '3' ? `<div class="tags">${targets.map(item => pill(difficulty === '1' || item.kind === 'grammar' ? [item.jp, item.kana, item.han, item.vi].filter(Boolean).join(' · ') : [item.vi, item.en].filter(Boolean).join(' / '))).join('')}</div>` : ''}
    <label for="sentence">${ui.yourSentence}</label><textarea id="sentence" rows="3" lang="ja" placeholder="${ui.sentencePlaceholder}">${escape(ctx.ui.sentence)}</textarea>
    ${answer ? `<div class="answer"><span>${ui.sampleSentence}</span><strong lang="ja">${escape(practice.example)}</strong></div>
    ${studyNotes(ctx)}` : action('show-answer', ui.checkAnswers, 'secondary')}`}</div>`
}

export function practiceView(ctx) {
  const hasN2Exams = ctx.level === 'N2'
  const skills = [
    ['listening', 'listening-analysis', ui.listeningAnalysis, 'green', 'Dấu hiệu nghe và bẫy đáp án'],
    hasN2Exams
      ? ['reading', 'reading/n2', 'N2 読解', 'lilac', 'Đề đọc hiểu các kỳ trước']
      : ['reading', 'reading-analysis', ui.readingAnalysis, 'lilac', 'Căn cứ trong bài và cách loại đáp án'],
  ]
  const analysisLinks = skills.map(([skill, route, title, tone, note]) => {
    const hasLessons = route === 'reading/n2' || analysisLessons[ctx.level][skill].length > 0
    return `<a class="practice-skill panel" href="#${route}" aria-labelledby="practice-${skill}-label" aria-describedby="practice-${skill}-note">
      <span class="mini-icon ${tone}">${icon(skill)}</span>
      <span class="practice-skill-copy"><strong lang="ja" id="practice-${skill}-label">${title}</strong>
        <small id="practice-${skill}-note" lang="${hasLessons ? 'vi' : 'ja'}">${hasLessons ? note : ui.analysisAwaitingMaterial}</small></span>
      <span class="practice-skill-arrow">${icon('chevron')}</span>
    </a>`
  }).join('')
  return `<div class="practice-page">${heading(ui.practice)}
    <section class="practice-explanations" aria-labelledby="practice-explanations-title">
      <h2 id="practice-explanations-title" lang="ja">${ui.practiceExplanations}</h2>
      <div class="practice-skill-links">${analysisLinks}</div>
    </section>
    <section class="practice-units" aria-labelledby="practice-units-title">
      <h2 id="practice-units-title" lang="ja">${ui.integratedPractice}</h2>
      ${ctx.lesson ? lessonChooser(ctx) + `<section class="panel content-panel"><h3>${(unitTitlesJa[ctx.lesson.id] ?? escape(ctx.lesson.title))}</h3>${practicePanel(ctx, 'practice')}</section>` :
        (ctx.level === 'N1' ? blank(ui.noPractice, 'Nhập giáo trình N1 để luyện theo bài học.', link('settings', ui.importCourse)) :
          blank(ui.noPractice, `Bài luyện theo giáo trình ${ctx.level} sẽ xuất hiện khi có tài liệu.`))}
    </section>
  </div>`
}

export function progress(ctx) {
  const numbers = counts(ctx)
  const reviews = ctx.data.events.filter(event => event.type === 'review' && ctx.ids.has(event.itemId))
  const practiceEvents = ctx.data.events.filter(event => event.type === 'practice' && event.ids?.some(id => ctx.ids.has(id)))
  const maturity = dimension => ctx.items.filter(item => statusFor(ctx.data, learnedId(ctx, item.id, dimension) ?? item.id, dimension) === 'Ghi nhớ ổn định').length
  const domainRows = domainMap.map(([domain]) => {
    const subset = ctx.items.filter(item => item.domains.includes(domain))
    const started = subset.filter(item => ctx.data.cards[cardKey(item.id, 'recognition')]).length
    return `<div class="domain-row"><strong>${domainsJa[domain]}</strong><div class="progress-bar"><span style="width:${subset.length ? started / subset.length * 100 : 0}%"></span></div><span>${started} / ${subset.length}</span></div>`
  })
  const adventure = ctx.level === 'N3' ? adventureTotals(ctx) : undefined
  return heading(ui.progress, `Hoạt động và lịch ôn ${ctx.level}.`) +
    (adventure ? `<section class="panel content-panel"><h2>冒険の進捗</h2>
      ${label('エピソード', adventure.episodes + ' 話')}${label('チャレンジ', adventure.activities + ' 件')}
      ${link('adventure', '未知の世界へ')}</section>` : '') +
    `<div class="stats">${stat(ui.started, numbers.learned, `Trên ${fmt(ctx.items.length)} mục giáo trình`, 'learn', 'green')}
    ${stat(ui.reviewAttempts, reviews.length, `${reviews.filter(event => event.rating === 'Again').length} lượt chưa nhớ`, 'refresh', 'lilac')}
    ${stat(ui.practiceAttempts, practiceEvents.length, 'Grammar Drill và tự viết', 'practice', 'amber')}</div>
    <div class="split-panels"><section class="panel content-panel"><h2>${ui.progressByTopic}</h2><div class="domain-list">${domainRows.join('')}</div></section>
    <section class="panel content-panel"><h2>${ui.retention}</h2>${label(ui.recognition, maturity('recognition'))}${label(ui.production, maturity('production'))}<p lang="vi" class="subtle">Nhãn FSRS dựa trên độ ổn định và nhiều lần nhớ ở những ngày khác nhau.</p>
    <h2>${ui.practiceRecord}</h2>${label(ui.assessedSentences, practiceEvents.filter(event => event.mode === 'sentence').length)}${label(ui.finishedUnits, ctx.lessons.filter(lesson => ctx.data.units[lesson.id] === lesson.stages.length).length)}</section></div>`
}

function highlighted(text, matches) {
  const starts = new Map()
  const ends = new Map()
  for (const match of matches) {
    if (!starts.has(match.start)) starts.set(match.start, [])
    if (!ends.has(match.end)) ends.set(match.end, [])
    starts.get(match.start).push(match)
    ends.get(match.end).push(match)
  }
  const boundaries = [...new Set([0, text.length, ...starts.keys(), ...ends.keys()])].sort((a, b) => a - b)
  const active = new Set()
  return boundaries.slice(0, -1).map((start, index) => {
    const end = boundaries[index + 1]
    for (const match of ends.get(start) ?? []) active.delete(match)
    for (const match of starts.get(start) ?? []) active.add(match)
    const display = escape(text.slice(start, end))
    if (!active.size) return display
    const overlapping = [...active]
    const ids = [...new Set(overlapping.flatMap(match => match.ids))]
    const tones = [...new Set(overlapping.map(match => match.kind))]
    return `<button class="highlight ${tones.join(' ')}" type="button" data-action="match" data-ids="${escape(ids.join(','))}">${display}</button>`
  }).join('')
}

export function reading(ctx) {
  const active = ctx.data.articles.find(article => article.id === ctx.ui.article)
  const suggested = recommendations(ctx.data, ctx.items.filter(item => !learnedId(ctx, item.id, 'recognition'))).slice(0, 6)
  return heading(ui.reading, 'Phân tích từ và mẫu câu trong văn bản ngay trên thiết bị.', link('reading-analysis', ui.readingAnalysis)) + `
    <div class="split-panels reading-layout"><section class="panel content-panel"><h2>${ui.importArticle}</h2>
    <form class="stack" data-form="article"><label>${ui.title} <input name="title" value="${escape(ctx.ui.readTitle)}" maxlength="150"></label>
    <label>${ui.sourceUrl} <input name="source" value="${escape(ctx.ui.readSource)}" maxlength="500"></label>
    <label>${ui.japaneseText} <textarea name="text" required rows="7" maxlength="250000" lang="ja">${escape(ctx.ui.readText)}</textarea></label>
    ${fileInput('article-file', '.txt,.pdf,.docx', ui.articleFile)}<small lang="vi">Hỗ trợ TXT, PDF có lớp chữ hoặc DOCX.</small>
    <button class="button primary" type="submit">${icon('spark')} ${ui.analyzeAndSave}</button></form></section>
    <section class="panel content-panel"><h2>${ui.recommendations}</h2>${suggested.length ? suggested.map(({ item, hits }) => `<div class="suggestion"><span><strong lang="ja">${escape(item.jp)}</strong><small>${ui.article} ${fmt(hits)}件</small></span>
      ${action('enroll', ui.add, 'secondary compact', `data-id="${item.id}"`)}${action('dismiss', ui.skip, 'text-button compact', `data-id="${item.id}"`)}</div>`).join('') : '<p lang="vi">Các mục mới đã gặp sẽ xuất hiện ở đây.</p>'}
    </section></div>
    ${active ? articleView(ctx, active) : ''}
    <div class="saved-reading-grid">
      <section class="panel content-panel"><h2>${ui.savedExamples}</h2><div class="saved-reading-list">${ctx.data.examples.length ? ctx.data.examples.slice().reverse().map(example =>
        `<div class="saved-reading-row">${readingDelete('delete-example', ui.deleteSentence, example.id)}<div class="saved-reading-content"><strong lang="ja">${escape(example.quote)}</strong><small>${escape(example.title || ui.article)}${example.source ? ' · ' + escape(example.source) : ''}</small></div></div>`).join('') : '<p lang="vi">Mở một bài đọc và lưu câu bạn muốn ôn lại.</p>'}</div></section>
      <section class="panel content-panel"><h2>${ui.savedArticles}</h2><div class="saved-reading-list">${ctx.data.articles.length ? ctx.data.articles.slice().reverse().map(article =>
        `<div class="saved-reading-row">${readingDelete('delete-article', ui.deleteArticle, article.id)}<button type="button" class="saved-reading-title" data-action="article" data-id="${escape(article.id)}">${escape(article.title)}</button></div>`).join('') : '<p lang="vi">Chưa có bài đọc.</p>'}</div></section>
    </div>`
}

function readingDelete(actionName, label, id) {
  return `<button type="button" class="saved-reading-delete" data-action="${actionName}" data-id="${escape(id)}" aria-label="${escape(label)}" title="${escape(label)}">×</button>`
}

function articleView(ctx, article) {
  const result = analyse(article.text, ctx.items)
  const mode = ctx.ui.readFilter || 'all'
  const allMatches = [...result.vocabularyMatches, ...result.grammarMatches]
  const filtered = allMatches.filter(match => {
    if (mode === 'all') return true
    if (mode === 'learning') return match.ids.some(id => ctx.data.cards[cardKey(id, 'recognition')])
    return match.kind === mode
  })
  const uniqueVocabulary = new Set(result.vocabularyMatches.filter(match => match.ids.length === 1).flatMap(match => match.ids)).size
  const lines = article.text.split(/(?<=[。！？])|\n/u).map(value => value.trim()).filter(Boolean)
  return `<section class="panel content-panel"><h2>${escape(article.title)}</h2>
  <p>${escape([article.source, date(article.at)].filter(Boolean).join(' · '))}</p>
  <div class="tags">${pill(`${ui.matchedTokens} ${result.coveredTokens} / ${result.tokens}`, 'green')}
  ${pill(`${ui.uniqueWords} ${uniqueVocabulary}`)}${pill(`${ui.grammarMatches} ${result.grammarMatches.length}`, 'lilac')}
  ${pill(`${ui.ambiguousMatches} ${result.vocabularyMatches.filter(match => match.ids.length > 1).length}`)}</div>
  <label class="difficulty">${ui.highlight} <select id="read-filter"><option value="all" ${mode === 'all' ? 'selected' : ''}>${ui.all}</option><option value="vocabulary" ${mode === 'vocabulary' ? 'selected' : ''}>${ui.vocabulary}</option><option value="grammar" ${mode === 'grammar' ? 'selected' : ''}>${ui.grammar}</option><option value="learning" ${mode === 'learning' ? 'selected' : ''}>${ui.learning}</option></select></label>
  <p lang="vi" class="subtle">Nhận diện từ, một số dạng động từ する và các mẫu ngữ pháp đã hỗ trợ. Độ phủ tính trên các token tiếng Nhật, không tính dấu câu.</p>
  <div class="article-text" lang="ja">${highlighted(article.text, filtered)}</div>
  ${lines.length ? `<form class="stack example-form" data-form="example">
    <label>${ui.saveSentenceChoice} <select name="sentence">${lines.map((line, index) => `<option value="${index}">${escape(line.slice(0, 130))}</option>`).join('')}</select></label>
    <button class="button secondary" type="submit">${ui.saveSentence}</button></form>` : ''}</section>`
}

export function settings(ctx) {
  const course = ctx.needsUnlock ? link('unlock', ui.n1Unlock) : ctx.needsCourseUpdate ? courseUpdateNotice() : ''
  const backup = ctx.level === 'N3' ? `<section class="panel content-panel"><h2>${ui.backupAndRestore}</h2>
    <p lang="vi">Tệp gồm tiến độ, lịch ôn, Nhà Kitsune và bản nháp Adventure. Giáo trình đã cài được giữ trên thiết bị.</p>
    <div class="actions">${action('backup', ui.downloadBackup, 'secondary', 'data-value="progress"')}
    ${fileInput('backup-file', 'application/json,.json', ui.backupFile)}</div></section>` : ''
  return heading(ui.settings) + course + backup
    + `<p><a href="${import.meta.env?.BASE_URL ?? '/'}dictionary/credits.html">Credits / Licenses</a></p>`
}

export function courseUpdateNotice() {
  return `<section class="panel content-panel"><h2>${ui.courseUpdate}</h2>
    <p lang="vi">Đã có bản N1 mới với nội dung đối chiếu từ Tettei và Riki. Dùng mã mở giáo trình hiện tại để cập nhật trên thiết bị này. Lịch ôn và tiến độ vẫn được giữ.</p>
    ${link('unlock', ui.courseUpdate, 'primary')}</section>`
}

export function unlock(ctx) {
  if (!ctx.needsUnlock && !ctx.needsCourseUpdate) return heading(`N1${ui.course}`) + blank(ui.courseUnlocked, 'Bạn có thể tiếp tục học trên thiết bị này.', link('today', ui.today, 'primary'))
  const title = ctx.needsCourseUpdate ? ui.courseUpdate : ui.n1Unlock
  return heading(title) + `<section class="panel content-panel unlock-panel"><form class="stack" data-form="unlock">
    <label>${ui.password} <input type="password" name="access" placeholder="${ui.passwordPlaceholder}" required autocomplete="off" spellcheck="false"></label>
    <button class="button primary" type="submit">${ctx.needsCourseUpdate ? ui.courseUpdate : ui.unlockAction} ${icon('arrow')}</button></form></section>`
}

export function backupConfirmation() {
  return `<dialog aria-labelledby="restore-title"><div class="dialog-body">
    <h2 id="restore-title">${ui.restoreBackup}</h2>
    <p lang="vi">Thay thế dữ liệu hiện tại bằng bản sao lưu này?</p>
    <form method="dialog" class="actions">
      <button type="submit" class="button secondary" value="cancel" autofocus>${ui.cancel}</button>
      <button type="submit" class="button primary" value="restore">${ui.restoreBackup}</button>
    </form></div></dialog>`
}

export function choiceDialog(ctx, ids) {
  return `<dialog id="item-dialog"><div class="dialog-body"><div class="dialog-top"><h2>${ui.analysisResults}</h2><form method="dialog"><button class="icon-button" aria-label="${ui.close}">×</button></form></div>
  <div class="word-grid">${ids.map(id => ctx.byId.get(id)).filter(Boolean).map(wordCard).join('')}</div></div></dialog>`
}
