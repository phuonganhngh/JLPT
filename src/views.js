import { dimensions, ratings, dueQueue, localDayStart, recommendations, statusFor, schedule, cardKey } from './model.js'
import { Rating } from 'ts-fsrs'
import { domainMap, unitItems, relatedWords } from './curriculum.js'
import { analyse } from './reading.js'

import { escape } from './markup.js'
import { growth } from './kitsune.js'
import { foxWorld, illustration, reviewCompanion, rewardsStrip } from './kitsune-views.js'
import { vocabularyJourney } from './journey-view.js'
import { usage } from './journeys.js'

const icons = {
  focus: '<circle cx="12" cy="12" r="3"/><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  today: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m3 0h2"/>',
  learn: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 7h8m-8 4h5"/>',
  practice: '<path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-2 2 5 5"/>',
  library: '<path d="M4 5h4v15H4zm7-2h4v17h-4zm7 3 4-1 3 14-4 1z" transform="translate(-1 0)"/>',
  progress: '<path d="M3 3v18h18M8 17v-5m5 5V8m5 9V4"/>',
  reading: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="8"/>',
  refresh: '<path d="M20 10a8 8 0 1 0-2 8m2-13v5h-5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  spark: '<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
}
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? ''}</svg>`

const nav = [
  ['today', 'Hôm nay'], ['learn', 'Học'], ['practice', 'Luyện tập'], ['library', 'Thư viện'], ['progress', 'Tiến độ'],
]
const more = [['reading', 'Đọc tiếng Nhật'], ['settings', 'Dữ liệu & cài đặt']]
const routeLabel = {
  ...Object.fromEntries([...nav, ...more]), review: 'Ôn tập', unlock: 'Mở giáo trình',
}
const fmt = number => new Intl.NumberFormat('vi-VN').format(number)
const date = value => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(value))
const time = value => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
const jp = value => `<span lang="ja">${escape(value)}</span>`
const action = (name, title, styles = 'secondary', data = '') =>
  `<button type="button" class="button ${styles}" data-action="${name}" ${data}>${title}</button>`
const link = (name, title, styles = 'secondary') => `<a class="button ${styles}" href="#${name}">${title}</a>`
const pill = (text, scheme = '') => `<span class="pill ${scheme}">${escape(text)}</span>`
const heading = (title, note = '', trailing = '') => `<div class="section-heading"><div><h1>${title}</h1>${note ? `<p>${note}</p>` : ''}</div>${trailing}</div>`
const blank = (title, message, cta = '') => `<div class="panel empty"><span class="mini-icon green">${icon('layers')}</span><h2>${title}</h2><p>${message}</p>${cta}</div>`
const label = (name, value) => `<div class="detail-line"><span>${name}</span><span>${escape(value)}</span></div>`

function navLink([name, title], route) {
  const selected = name === route || (name === 'today' && route === 'review')
  return `<a href="#${name}" class="nav-link${selected ? ' active' : ''}" ${selected ? 'aria-current="page"' : ''}>${icon(name)}<span>${title}</span></a>`
}

export function shell(ctx, body) {
  const focus = ctx.data.game.focus
  return `<div class="layout${focus ? ' focus-mode' : ''} route-${ctx.route}">
    <aside class="sidebar">
      <a class="brand" href="#today"><span class="brand-icon" aria-hidden="true">${illustration('fox-baby', { immediate: true })}</span><span><strong>Kitsune</strong><small lang="ja">きつねと日本語</small></span></a>
      <nav aria-label="Chức năng chính">${nav.map(entry => navLink(entry, ctx.route)).join('')}</nav>
      <div class="nav-extra"><span class="nav-caption">CÔNG CỤ</span><nav aria-label="Công cụ">${more.map(entry => navLink(entry, ctx.route)).join('')}</nav></div>
      <div class="sidebar-bottom"><span class="local-dot"></span> Tiến độ lưu trên thiết bị</div>
    </aside>
    <div class="workspace">
      <header class="topbar"><div class="breadcrumb"><a href="#today">Không gian học</a><span>${icon('chevron')}</span><strong>${routeLabel[ctx.route]}</strong></div>
      <div class="mobile-brand"><a class="brand" href="#today"><span class="brand-icon" aria-hidden="true">${illustration('fox-baby', { immediate: true })}</span><strong>Kitsune</strong></a><a href="#settings" aria-label="Dữ liệu và cài đặt">${icon('settings')}</a></div>
      <div class="topbar-actions"><button class="focus-switch" type="button" data-action="focus" aria-pressed="${focus}" aria-label="Chế độ tập trung" title="Chế độ tập trung">${icon('focus')} <span>Tập trung</span></button><div class="levels" aria-label="Cấp độ JLPT">${['N1', 'N2', 'N3'].map(level => `<button type="button" data-action="level" data-value="${level}" aria-pressed="${ctx.level === level}" class="${ctx.level === level ? 'selected' : ''}">${level}</button>`).join('')}</div></div></header>
      <main id="main">${body}</main>
    </div>
    <nav class="mobile-nav" aria-label="Chức năng chính">${nav.map(entry => navLink(entry, ctx.route)).join('')}</nav>
  </div><div id="toast" class="toast" role="status" hidden></div>`
}

function counts({ data, items, ids }) {
  const cards = Object.values(data.cards).filter(card => ids.has(card.itemId))
  const due = dueQueue(data, ids).map(([, card]) => card)
  const learned = new Set(cards.map(card => card.itemId)).size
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
  return `<div class="panel stat"><span class="mini-icon ${tone}">${icon(symbol)}</span><span class="stat-label">${name}</span><strong>${fmt(value)}</strong><p>${description}</p></div>`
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
  const courseAction = locked ? link('unlock', 'Mở giáo trình N1', 'primary') : link('settings', 'Nhập giáo trình', 'primary')
  return `<div class="welcome">
      <p class="date-heading">${escape(new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()))}</p>
      <h1>${game.focus ? 'Hôm nay bạn học gì?' : 'Hôm nay cùng Kitsune'}</h1>
      ${game.focus ? '' : '<p lang="ja">きつねと日本語</p>'}</div>
    <div class="today-layout">
      ${game.focus ? '' : foxWorld(game, summary, ctx.ui.celebrate)}
      <div class="section-line"><h2>Việc học hôm nay</h2><span class="pill green">${ctx.level}</span></div>
      <div class="today-tasks">
        <section class="panel task-card task-review"><span class="mini-icon green">${icon('refresh')}</span>
          <h3>Ôn tập</h3><strong class="task-number">${fmt(numbers.due)}</strong><p>thẻ đến hạn${numbers.overdue ? ` · ${fmt(numbers.overdue)} quá hạn` : ''}</p>
          <small>${fmt(numbers.recognition)} nhận biết · ${fmt(numbers.production)} sản sinh</small>${link('review', `Mở ôn tập ${icon('arrow')}`, 'secondary')}</section>
        <section class="panel task-card task-learn"><span class="mini-icon lilac">${icon('learn')}</span>
          <h3>Bài học hiện tại</h3><strong>${unitAvailable ? unit.title : `Giáo trình ${ctx.level}`}</strong>
          <p>${unitAvailable ? (complete ? 'Đã hoàn thành' : `Chặng ${progress + 1}/${unit.stages.length}`) : 'Mở giáo trình để bắt đầu học.'}</p>
          ${unitAvailable ? link('learn', `${complete ? 'Chọn bài học' : progress ? 'Tiếp tục học' : 'Bắt đầu bài học'} ${icon('arrow')}`, 'primary') : courseAction}</section>
        <section class="panel task-card task-goals"><span class="mini-icon amber">${icon('spark')}</span>
          <h3>Mục tiêu nhẹ nhàng</h3>
          <ul class="daily-goals">${[[summary.reviewsToday >= 5, `Ôn 5 thẻ · ${Math.min(summary.reviewsToday, 5)}/5`], [summary.learnedToday, 'Hoàn thành một bài luyện'], [summary.readToday, 'Đọc một đoạn tiếng Nhật']].map(([done, text]) =>
            `<li><span class="${done ? 'goal-done' : ''}" aria-label="${done ? 'Đã xong' : 'Đang chờ'}">${done ? icon('check') : ''}</span>${text}</li>`).join('')}</ul></section>
      </div>
      <div class="today-extra">
        <section class="quick-section"><h2>Học theo nhịp của bạn</h2><div class="quick-list">
          ${quick('practice', 'practice', 'lilac', 'Luyện tập chủ động', 'Luyện ngữ pháp và tự viết câu tiếng Nhật')}
          ${quick('reading', 'reading', 'amber', 'Đọc tiếng Nhật', 'Tìm từ và mẫu câu đã học trong bài đọc')}
        </div></section>
        ${game.focus ? '' : rewardsStrip(game)}
        <section class="panel snapshot"><div class="snapshot-title"><h2>Giáo trình ${ctx.level}</h2>${link('library', 'Mở thư viện', 'text-button')}</div>
          <div class="snapshot-rows"><div><span>Từ vựng</span><strong>${fmt(numbers.vocab)}</strong></div><div><span>Mẫu ngữ pháp</span><strong>${fmt(numbers.grammar)}</strong></div></div>
          <div class="progress-bar"><span style="width:${ctx.items.length ? numbers.learned / ctx.items.length * 100 : 0}%"></span></div>
          <p>${fmt(numbers.learned)} / ${fmt(ctx.items.length)} mục đã bắt đầu</p></section>
      </div>
    </div>`
}

function quick(route, symbol, tone, title, note) {
  return `<a class="panel quick" href="#${route}"><span class="mini-icon ${tone}">${icon(symbol)}</span><span><strong>${title}</strong><small>${note}</small></span><span class="quick-arrow">${icon('chevron')}</span></a>`
}

function wordCard(item) {
  return `<button class="panel word-card" type="button" data-action="item" data-id="${escape(item.id)}"><strong lang="ja">${escape(item.jp)}</strong>
    ${item.kana ? `<small lang="ja">${escape(item.kana)}</small>` : ''}<span>${escape(item.vi)}</span></button>`
}

function lessonChooser(ctx) {
  if (ctx.lessons.length < 2) return ''
  return `<div class="lesson-picker" role="group" aria-label="Chọn bài học N1">${ctx.lessons.map(lesson => {
    const saved = ctx.data.units[lesson.id] ?? 0
    const status = saved === lesson.stages.length ? 'Đã hoàn thành' : saved ? `Chặng ${saved + 1}/${lesson.stages.length}` : 'Chưa bắt đầu'
    return `<button class="panel lesson-choice" type="button" data-action="select-lesson" data-id="${lesson.id}" aria-pressed="${lesson.id === ctx.lesson.id}">
      <span>${escape(lesson.title)}</span><small>${status}</small></button>`
  }).join('')}</div>`
}

export function learn(ctx) {
  const unit = ctx.lesson
  if (!unit) return heading('Học', 'Bài học theo chủ đề') + blank('Chưa có bài học cho cấp độ này', 'Bài học N1 cần gói giáo trình N1.', link('settings', 'Nhập giáo trình'))
  const { words, grammar } = unitItems(ctx.items, unit)
  const saved = ctx.data.units[unit.id] ?? 0
  const stage = ctx.ui.stage ?? Math.min(saved, 4)
  let contents
  if (stage === 0) {
    contents = vocabularyJourney(ctx)
  } else if (stage === 1 || stage === 2) {
    const targets = stage === 1 ? words : grammar
    contents = `<p>${stage === 1 ? 'Mở từng mục để xem cách đọc Hán Việt, nghĩa Việt và nghĩa Anh đã biên tập.' : 'Mở từng mẫu để xem cách dùng và ví dụ trong ngữ cảnh.'}</p>
      <div class="word-grid">${targets.map(wordCard).join('')}</div>
      ${action('enroll-stage', 'Thêm các mục vào lịch ôn', 'secondary', `data-value="${stage}"`)}`
  } else if (stage === 3) {
    contents = practicePanel(ctx, 'lesson')
  } else {
    const started = [...words, ...grammar].filter(item => ctx.data.cards[cardKey(item.id, 'recognition')]).length
    contents = `<p>Đã thêm <strong>${started}</strong> trong số <strong>${words.length + grammar.length}</strong> mục của bài vào lịch ôn.</p>
      <p>Xem các thẻ nhận biết và sản sinh đến hạn để tiếp tục.</p>${link('review', 'Mở lịch ôn')}`
  }
  return heading(unit.title, unit.description) + lessonChooser(ctx) + `<div class="lesson-layout"><aside class="panel lesson-steps"><h2>Các chặng</h2>
    ${unit.stages.map((title, index) => `<button type="button" data-action="stage" data-value="${index}" class="${stage === index ? 'selected' : ''}"><span>${saved > index ? icon('check') : index + 1}</span>${title}</button>`).join('')}</aside>
    <section class="panel content-panel"><div class="chapter-label">CHẶNG ${stage + 1} / 5</div>${stage ? `<h2>${unit.stages[stage]}</h2>` : ''}${contents}
    <div class="actions">${stage ? action('stage', 'Quay lại', 'secondary', `data-value="${stage - 1}"`) : ''}${action('advance', stage === 4 ? 'Hoàn thành bài học' : `Tiếp tục ${icon('arrow')}`, 'primary', `data-value="${stage}"`)}</div></section></div>`
}

export function library(ctx) {
  const { query = '', kind = 'all', domain = '', page = 0 } = ctx.ui
  const norm = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase()
  const filtered = ctx.items.filter(item => (kind === 'all' || kind === item.kind) &&
    (!domain || item.domains.includes(domain)) && [item.jp, item.kana, item.han, item.vi, item.en].some(value => norm(value).includes(norm(query.trim()))))
  const pages = Math.max(1, Math.ceil(filtered.length / 18))
  const visiblePage = Math.min(page, pages - 1)
  return heading('Thư viện', `Tra cứu từ vựng và ngữ pháp ${ctx.level}.`, link('reading', `${icon('reading')} Đọc tiếng Nhật`)) +
    (!ctx.items.length ? blank('Chưa có giáo trình', 'Nhập gói JSON đã chuẩn bị để mở thư viện.', link('settings', 'Nhập giáo trình')) :
    `${ctx.data.game.focus ? '' : `<div class="topic-shelf" role="group" aria-label="Chủ đề">
    ${domainMap.map(([name], index) => `<button type="button" class="panel topic-item" data-action="topic" data-value="${index}" aria-pressed="${name === domain}">${illustration('topic-'+index)}<span>${escape(name)}</span></button>`).join('')}</div>`}
    <form class="panel filters" data-form="search"><label class="search">${icon('search')}<input type="search" name="query" aria-label="Từ khóa" placeholder="Tìm theo tiếng Nhật, Kana, Hán Việt hoặc nghĩa…" value="${escape(query)}"></label>
    <select name="kind" aria-label="Loại kiến thức">${[['all','Tất cả'],['vocabulary','Từ vựng'],['grammar','Ngữ pháp']].map(([value, title]) => `<option value="${value}" ${value === kind ? 'selected' : ''}>${title}</option>`).join('')}</select>
    <select name="domain" aria-label="Chủ đề"><option value="">Tất cả chủ đề</option>${domainMap.map(([name]) => `<option ${name === domain ? 'selected' : ''}>${escape(name)}</option>`).join('')}</select><button class="button primary" type="submit">Tìm</button></form>
    <div class="results-meta">${fmt(filtered.length)} mục</div><div class="word-grid library-grid">${filtered.slice(visiblePage * 18, visiblePage * 18 + 18).map(wordCard).join('')}</div>
    ${!filtered.length ? blank('Chưa tìm thấy mục phù hợp', 'Thử từ khóa hoặc bộ lọc khác.') : ''}
    ${pages > 1 ? `<div class="pagination">${visiblePage ? action('page', `${icon('back')} Trước`, 'secondary', `data-value="${visiblePage - 1}"`) : ''}<span>Trang ${visiblePage + 1} / ${pages}</span>${visiblePage + 1 < pages ? action('page', `Sau ${icon('arrow')}`, 'secondary', `data-value="${visiblePage + 1}"`) : ''}</div>` : ''}`)
}

export function detail(ctx, item) {
  const state = ctx.data
  const grammar = item.kind === 'grammar'
  const lessonWords = grammar ? ctx.lessons.filter(lesson => lesson.patterns.includes(item.jp))
    .flatMap(lesson => unitItems(ctx.items, lesson).words) : []
  const group = grammar ? [...new Map(lessonWords.map(word => [word.id, word])).values()] : relatedWords(item, ctx.items)
  const connection = grammar && item.jp.match(/^(N|V|A) /)?.[1]
  const wordUsage = Object.hasOwn(usage, item.jp) ? usage[item.jp] : undefined
  return `<dialog id="item-dialog"><div class="dialog-body"><div class="dialog-top">${pill(item.kind === 'vocabulary' ? 'Từ vựng' : 'Ngữ pháp', 'green')}<form method="dialog"><button class="icon-button" aria-label="Đóng">×</button></form></div>
  <h2 lang="ja">${escape(item.jp)}</h2>${item.kana ? label('Kana', item.kana) : ''}${item.han ? label('Hán Việt', item.han) : ''}
  ${label('Tiếng Việt', item.vi)}${label('Tiếng Anh', item.en || wordUsage?.en || 'Chưa có bản dịch kiểm chứng')}${connection ? label('Dạng kết nối', { N: 'Danh từ', V: 'Động từ', A: 'Tính từ' }[connection]) : ''}${item.note ? label('Giải thích', item.note) : ''}${wordUsage ? label('Cụm từ trong bài học', wordUsage.collocations.join(' · ')) : ''}
  <div class="tags">${item.domains.map(name => pill(name)).join('')}</div>
  <div class="review-status">${Object.entries(dimensions).map(([dimension, title]) => label(title, statusFor(state, item.id, dimension))).join('')}</div>
  ${item.examples?.length ? `<h3>Ví dụ từ nguồn</h3>${item.examples.map(example => `<p class="example"><strong lang="ja">${escape(example.jp)}</strong><span>${escape(example.vi)}</span></p>`).join('')}` : ''}
  ${group.length ? `<h3>${grammar ? 'Từ vựng cùng bài học' : 'Mục liên quan theo chữ hoặc chủ đề'}</h3><div class="tags">${group.map(word => action('item', jp(word.jp), 'secondary compact', `data-id="${escape(word.id)}"`)).join('')}</div>` : ''}
  ${state.cards[cardKey(item.id, 'recognition')] ? link('review', 'Mở ôn tập') : action('enroll', `Thêm vào lịch ôn ${icon('arrow')}`, 'primary', `data-id="${escape(item.id)}"`)}
  </div></dialog>`
}

export function review(ctx) {
  const list = dueQueue(ctx.data, ctx.ids)
  const cheer = ctx.ui.celebrate && !ctx.data.game.focus ? `<div class="review-cheer">${reviewCompanion(ctx.data.game)}<span lang="ja">よくできました！</span></div>` : ''
  if (!list.length) return heading('Ôn tập', 'Thẻ nhận biết và sản sinh có lịch riêng.') + blank('Đã ôn hết thẻ đến hạn', 'Bạn có thể tiếp tục bài học hoặc thêm mục từ thư viện.', cheer + link('learn', 'Quay lại học', 'primary'))
  const [key, card] = list[0]
  const item = ctx.byId.get(card.itemId)
  const revealed = ctx.ui.revealed === key
  const isRecognition = card.dimension === 'recognition'
  const next = schedule.repeat(card, new Date())
  return heading('Ôn tập', `${fmt(list.length)} thẻ đến hạn · ${ctx.level}`, link('today', `${icon('back')} Hôm nay`)) +
    `<section class="panel content-panel review-card">
    ${cheer}<div class="tags">${pill(dimensions[card.dimension], 'green')}${pill(item.kind === 'vocabulary' ? 'Từ vựng' : 'Ngữ pháp')}</div>
    <h2 ${isRecognition ? 'lang="ja"' : ''}>${escape(isRecognition ? item.jp : item.vi)}</h2><p>${isRecognition ? 'Nhớ cách đọc và nghĩa.' : 'Tự nhớ lại từ hoặc mẫu tiếng Nhật.'}</p>
    ${revealed ? `<div class="answer"><strong ${isRecognition ? '' : 'lang="ja"'}>${escape(isRecognition ? item.vi : item.jp)}</strong><p>${escape([item.kana, item.han, item.en].filter(Boolean).join(' · '))}</p></div>
      <div class="rating-grid">${Object.entries(ratings).map(([rating, title]) => `<button type="button" class="button ${rating === 'Good' ? 'primary' : 'secondary'}" data-action="rate" data-id="${escape(key)}" data-value="${rating}" data-reps="${card.reps}"><strong>${title}</strong><small>${escape(time(next[Rating[rating]].card.due))}</small></button>`).join('')}</div>` :
      action('reveal', 'Xem đáp án', 'primary', `data-id="${escape(key)}"`)}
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
  return `<div class="practice-form"><div class="segments" aria-label="Loại bài luyện">
      ${action('practice-mode', 'Viết câu', mode === 'sentence' ? 'active' : '', 'data-value="sentence"')}
      ${action('practice-mode', 'Grammar Drill', mode === 'drill' ? 'active' : '', 'data-value="drill"')}</div>
    ${mode === 'drill' ? `<h3>${escape(drill.instruction)}</h3><p lang="ja" class="prompt">${escape(drill.prompt)}</p>
      <div class="drill-choices">${drill.options.map((choice, index) =>
        action('drill', jp(choice), selected === String(index) ? (index === drill.answer ? 'positive' : 'negative') : 'secondary', `data-value="${index}" ${selected !== undefined ? 'disabled' : ''}`)
      ).join('')}</div>
      ${selected !== undefined ? `<p role="status">${correct ? 'Chính xác. ' : `Cùng xem lại nhé. Đáp án là ${jp(drill.options[drill.answer])}. `}${escape(drill.explanation)}</p>${action('reset-practice', 'Làm lại')}` : ''}` : `
    <label class="difficulty">Mức gợi ý <select id="difficulty" aria-label="Mức gợi ý"><option value="1" ${difficulty === '1' ? 'selected' : ''}>Có từ và mẫu</option><option value="2" ${difficulty === '2' ? 'selected' : ''}>Có nghĩa và mẫu</option><option value="3" ${difficulty === '3' ? 'selected' : ''}>Tự viết</option></select></label>
    <div class="prompt"><strong>${escape(practice.promptVi)}</strong><span lang="en">${escape(practice.promptEn)}</span></div>
    ${difficulty !== '3' ? `<div class="tags">${targets.map(item => pill(difficulty === '1' || item.kind === 'grammar' ? [item.jp, item.kana, item.han, item.vi].filter(Boolean).join(' · ') : [item.vi, item.en].filter(Boolean).join(' / '))).join('')}</div>` : ''}
    <label for="sentence">Câu của bạn</label><textarea id="sentence" rows="3" lang="ja" placeholder="日本語で書いてみましょう。">${escape(ctx.ui.sentence)}</textarea>
    ${answer ? `<div class="answer"><span>Câu mẫu</span><strong lang="ja">${escape(practice.example)}</strong></div>
    ${ctx.ui.assessed ? '<p role="status">Đã lưu tự đánh giá cho lần luyện này.</p>' : `<p>Cách diễn đạt khác câu mẫu vẫn có thể phù hợp.</p><div class="self-assess">
      <label><input type="checkbox" id="assess-vocab"> Tôi dùng từ vựng phù hợp</label>
      <label><input type="checkbox" id="assess-grammar"> Tôi dùng mẫu ngữ pháp phù hợp</label>
      ${action('assess', 'Lưu tự đánh giá', 'primary', `data-location="${location}"`)}
    </div>`}` : action('show-answer', 'Xem câu mẫu', 'secondary')}`}</div>`
}

export function practiceView(ctx) {
  return heading('Luyện tập', 'Tự viết câu và ôn lại cách dùng ngữ pháp.') +
    (ctx.lesson ? lessonChooser(ctx) + `<section class="panel content-panel"><h2>${escape(ctx.lesson.title)}</h2>${practicePanel(ctx, 'practice')}</section>` :
      blank('Chưa có bài luyện cho cấp độ này', 'Nhập giáo trình N1 để luyện theo bài học.', link('settings', 'Nhập giáo trình')))
}

export function progress(ctx) {
  const numbers = counts(ctx)
  const reviews = ctx.data.events.filter(event => event.type === 'review' && ctx.ids.has(event.itemId))
  const practiceEvents = ctx.data.events.filter(event => event.type === 'practice' && event.ids?.some(id => ctx.ids.has(id)))
  const maturity = dimension => ctx.items.filter(item => statusFor(ctx.data, item.id, dimension) === 'Ghi nhớ ổn định').length
  const domainRows = domainMap.map(([domain]) => {
    const subset = ctx.items.filter(item => item.domains.includes(domain))
    const started = subset.filter(item => ctx.data.cards[cardKey(item.id, 'recognition')]).length
    return `<div class="domain-row"><strong>${escape(domain)}</strong><div class="progress-bar"><span style="width:${subset.length ? started / subset.length * 100 : 0}%"></span></div><span>${started} / ${subset.length}</span></div>`
  })
  return heading('Tiến độ', `Hoạt động và lịch ôn ${ctx.level}.`) +
    `<div class="stats">${stat('Mục đã bắt đầu', numbers.learned, `Trên ${fmt(ctx.items.length)} mục giáo trình`, 'learn', 'green')}
    ${stat('Lượt ôn đã chấm', reviews.length, `${reviews.filter(event => event.rating === 'Again').length} lượt chưa nhớ`, 'refresh', 'lilac')}
    ${stat('Lượt làm bài luyện', practiceEvents.length, 'Grammar Drill và tự viết', 'practice', 'amber')}</div>
    <div class="split-panels"><section class="panel content-panel"><h2>Tiến độ theo chủ đề</h2><div class="domain-list">${domainRows.join('')}</div></section>
    <section class="panel content-panel"><h2>Ghi nhớ ổn định</h2>${label('Nhận biết', maturity('recognition'))}${label('Sản sinh', maturity('production'))}<p class="subtle">Nhãn FSRS dựa trên độ ổn định và nhiều lần nhớ ở những ngày khác nhau.</p>
    <h2>Bằng chứng từ luyện tập</h2>${label('Câu đã tự đánh giá', practiceEvents.filter(event => event.mode === 'sentence').length)}${label('Bài học hoàn thành', ctx.lessons.filter(lesson => ctx.data.units[lesson.id] === lesson.stages.length).length)}</section></div>`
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
  const suggested = recommendations(ctx.data, ctx.items).slice(0, 6)
  return heading('Đọc tiếng Nhật', 'Phân tích từ và mẫu câu trong văn bản ngay trên thiết bị.') + `
    <div class="split-panels reading-layout"><section class="panel content-panel"><h2>Nhập bài đọc</h2>
    <form class="stack" data-form="article"><label>Tiêu đề <input name="title" value="${escape(ctx.ui.readTitle)}" maxlength="150"></label>
    <label>Nguồn hoặc URL <input name="source" value="${escape(ctx.ui.readSource)}" maxlength="500"></label>
    <label>Văn bản tiếng Nhật <textarea name="text" required rows="7" maxlength="250000" lang="ja">${escape(ctx.ui.readText)}</textarea></label>
    <label>Tệp TXT, PDF có lớp chữ hoặc DOCX <input type="file" id="article-file" accept=".txt,.pdf,.docx"></label>
    <button class="button primary" type="submit">${icon('spark')} Phân tích và lưu</button></form></section>
    <section class="panel content-panel"><h2>Bài đọc đã lưu</h2><div class="article-list">${ctx.data.articles.length ?
      ctx.data.articles.slice().reverse().map(article => action('article', escape(article.title), 'secondary', `data-id="${escape(article.id)}"`)).join('') :
      '<p>Chưa có bài đọc.</p>'}</div>
    <h2>Đề xuất để học tiếp</h2>${suggested.length ? suggested.map(({ item, hits }) => `<div class="suggestion"><span><strong lang="ja">${escape(item.jp)}</strong><small>${hits} bài đọc</small></span>
      ${action('enroll', 'Thêm', 'secondary compact', `data-id="${item.id}"`)}${action('dismiss', 'Bỏ qua', 'text-button compact', `data-id="${item.id}"`)}</div>`).join('') : '<p>Các mục mới đã gặp sẽ xuất hiện ở đây.</p>'}
    </section></div>
    ${active ? articleView(ctx, active) : ''}
    <section class="panel content-panel"><h2>Ví dụ đã lưu</h2>${ctx.data.examples.length ? ctx.data.examples.slice().reverse().map(example =>
      `<p class="example"><strong lang="ja">${escape(example.quote)}</strong><span>${escape(example.title || 'Bài đọc')}${example.source ? ' · ' + escape(example.source) : ''}</span></p>`).join('') : '<p>Mở một bài đọc và lưu câu bạn muốn ôn lại.</p>'}</section>`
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
  <div class="tags">${pill(`${result.coveredTokens} / ${result.tokens} token tiếng Nhật khớp rõ`, 'green')}
  ${pill(`${uniqueVocabulary} từ duy nhất`)}${pill(`${result.grammarMatches.length} lượt khớp mẫu`, 'lilac')}
  ${pill(`${result.vocabularyMatches.filter(match => match.ids.length > 1).length} lượt còn mơ hồ`)}</div>
  <label class="difficulty">Làm nổi bật <select id="read-filter"><option value="all" ${mode === 'all' ? 'selected' : ''}>Tất cả</option><option value="vocabulary" ${mode === 'vocabulary' ? 'selected' : ''}>Từ vựng</option><option value="grammar" ${mode === 'grammar' ? 'selected' : ''}>Ngữ pháp</option><option value="learning" ${mode === 'learning' ? 'selected' : ''}>Đang học</option></select></label>
  <p class="subtle">Nhận diện từ, một số dạng động từ する và các mẫu ngữ pháp đã hỗ trợ. Độ phủ tính trên các token tiếng Nhật, không tính dấu câu.</p>
  <div class="article-text" lang="ja">${highlighted(article.text, filtered)}</div>
  ${lines.length ? `<form class="stack example-form" data-form="example">
    <label>Chọn câu để lưu <select name="sentence">${lines.map((line, index) => `<option value="${index}">${escape(line.slice(0, 130))}</option>`).join('')}</select></label>
    <button class="button secondary" type="submit">Lưu câu</button></form>` : ''}</section>`
}

export function settings(ctx) {
  const packs = Object.values(ctx.data.packs)
  return heading('Dữ liệu & cài đặt', 'Quản lý giáo trình và tiến độ đang lưu trên thiết bị.') + `
    <div class="split-panels"><section class="panel content-panel"><span class="mini-icon green">${icon('upload')}</span><h2>Giáo trình</h2>
    ${ctx.needsUnlock ? link('unlock', 'Mở giáo trình N1 bằng mã') : ''}
    <p>Nhập gói JSON Kotoba để mở thư viện. Gói N1 sử dụng Tettei và tab NEW của bảng ngữ pháp.</p>
    <label class="file-label">Tệp JSON giáo trình <input type="file" id="pack-file" accept=".json,application/json"></label>
    <div class="pack-list">${packs.map(pack => `<div>${pill(pack.level, 'green')} <strong>${escape(pack.datasetId)}</strong> · ${fmt(pack.items.length)} mục</div>`).join('')}</div>
    </section><section class="panel content-panel"><span class="mini-icon lilac">${icon('layers')}</span><h2>Sao lưu và khôi phục</h2>
    <p>Bản sao lưu chứa giáo trình đã nhập, lịch ôn, bài đọc và bộ sưu tập Kitsune.</p>
    <div class="actions">${action('backup', 'Tải bản sao lưu', 'primary')}</div>
    <label class="file-label">Tệp JSON sao lưu <input type="file" id="backup-file" accept=".json,application/json"></label>
    <p class="subtle">Khôi phục thay thế bản dữ liệu hiện tại trên thiết bị sau khi bạn xác nhận.</p></section></div>`
}

export function unlock(ctx) {
  if (!ctx.needsUnlock) return heading('Giáo trình N1') + blank('Giáo trình đã được mở', 'Bạn có thể tiếp tục học trên thiết bị này.', link('today', 'Hôm nay', 'primary'))
  return heading('Mở giáo trình N1') + `<section class="panel content-panel unlock-panel"><form class="stack" data-form="unlock">
    <label>Mật mã <input type="password" name="access" placeholder="Nhập mật mã" required autocomplete="off" spellcheck="false"></label>
    <button class="button primary" type="submit">Mở giáo trình ${icon('arrow')}</button></form></section>`
}

export function choiceDialog(ctx, ids) {
  return `<dialog id="item-dialog"><div class="dialog-body"><div class="dialog-top"><h2>Kết quả nhận diện</h2><form method="dialog"><button class="icon-button" aria-label="Đóng">×</button></form></div>
  <div class="word-grid">${ids.map(id => ctx.byId.get(id)).filter(Boolean).map(wordCard).join('')}</div></div></dialog>`
}
