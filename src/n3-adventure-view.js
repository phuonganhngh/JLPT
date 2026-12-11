import art from './n3-art.json' with { type: 'json' }
import { activities, episodes, glosses, resolveN3Target, series, worlds } from './n3-adventure-content.js'
import { canComplete, freshAdventureRecord, mergeAdventureRecords, stages, taskPassed, validDraft } from './n3-adventure-state.js'
import { feedbackTask, readTask, taskView, updateWidget } from './n3-adventure-tasks.js'
import { courseDueQueue } from './suru-equivalents.js'
import { cardKey } from './model.js'
import { hostedN3Id } from './hosted-course.js'
import { escape as e } from './markup.js'

const path = (screen = '', id = '') => '#adventure' + (screen ? '/' + screen : '') + (id ? '/' + id : '')
const link = (url, text, style = 'secondary') => `<a class="button ${style}" href="${url}">${e(text)}</a>`
const artwork = (key, sizes = '(max-width: 700px) 90vw, 760px', eager = false) => {
  const versions = art[key]
  if (!versions) return `<div class="n3-art-unavailable" data-n3-missing-art="${e(key)}" role="status">場面画像は準備中です</div>`
  const base = (import.meta.env?.BASE_URL ?? '/') + 'n3/assets/' + key
  const [width, height] = versions.at(-1)
  return `<img class="n3-art" alt="" src="${base}-${versions[0][0]}.webp" srcset="${versions.map(([w]) => `${base}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${width}" height="${height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`
}

const byEpisode = new Map(episodes.map(ep => [ep.id, ep]))
const byActivity = new Map(activities.map(item => [item.id, item]))
const bySeries = new Map(series.map(item => [item.id, item]))
const byWorld = new Map(worlds.map(item => [item.id, item]))
const worldOf = group => worlds.find(world => world.series.includes(group.id))
const pending = new Map()
const isHorror = item => item.id === 'horror' || ['school', 'midnight-call'].includes(item.series ?? item.id) || ['mystery-file', 'escape-lock', 'story-sequence'].includes(item.id)
const bilingual = (item, ja, vi) => isHorror(item)
  ? ja + ' / ' + vi : ja
const storageKey = (kind, id) => kind + '/' + id
const recordOf = (ctx, kind, id) => mergeAdventureRecords(ctx.data.adventure?.[kind]?.[id], pending.get(storageKey(kind, id)))
const complete = (ctx, item) => Boolean(recordOf(ctx, 'episodes', item.id)?.completed)
export function adventureTotals(ctx) {
  return {
    episodes: episodes.filter(ep => complete(ctx, ep)).length + ' / ' + episodes.length,
    activities: activities.filter(item => recordOf(ctx, 'activities', item.id)?.completed).length + ' / ' + activities.length,
  }
}

const seriesCount = (ctx, group) => group.episodes.filter(ep => complete(ctx, ep)).length + '/' + group.episodes.length

function breadcrumbs(entries) {
  return `<nav class="n3-crumb" aria-label="パンくずリスト">${entries.map(([url, title]) => url ? `<a href="${url}">${e(title)}</a>` : `<span aria-current="page">${e(title)}</span>`).join('<span aria-hidden="true">›</span>')}</nav>`
}

function header(title, crumbs, actions = '') {
  return `${breadcrumbs(crumbs)}<header class="n3-heading"><h1>${e(title)}</h1><div class="actions">${actions}</div></header>`
}

const activityVi = { 'mystery-file': 'Hồ sơ chuyện kinh dị', 'escape-lock': 'Trò chơi thoát hiểm', 'story-sequence': 'Câu chuyện nhiều tập' }
function activityLinks(ids) {
  return ids.map(id => {
    const activity = byActivity.get(id)
    return link(path('activity', id), bilingual(activity, activity.title, activityVi[id]))
  }).join('')
}

function home(ctx) {
  const progress = adventureTotals(ctx)
  const last = episodes.map(ep => [ep, recordOf(ctx, 'episodes', ep.id)])
    .filter(([, record]) => record && !record.completed).sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))[0]?.[0]
  const suggested = last ?? episodes.find(ep => !complete(ctx, ep)) ?? episodes[0]
  const installed = Boolean(ctx.data.packs[hostedN3Id])
  return `<header class="n3-hero">
    <div><p class="n3-kicker">KITSUNE N3</p><h1>未知の世界へ / Tiến vào thế giới chưa biết</h1>
    <p lang="ja">物語を読み、手がかりを探し、日本語で課題を解決しよう。</p><p lang="vi">Đọc câu chuyện, tìm manh mối và dùng tiếng Nhật để giải quyết nhiệm vụ.</p>
    <div class="actions">${link(path('episode', suggested.id), last ? '冒険を続ける / Tiếp tục phiêu lưu' : '冒険を始める / Bắt đầu phiêu lưu', 'primary')}
    <button type="button" data-action="companion" class="button secondary">きつねの家 / Nhà Kitsune</button></div></div>
    <div class="n3-stats"><div><small>${last ? '途中のエピソード / Tập đang học' : 'おすすめ / Đề xuất'}</small><strong>${e(suggested.title)}</strong></div>
    <div><small>冒険の進捗 / Tiến độ phiêu lưu</small><strong>${progress.episodes} 話 / tập</strong></div>
    ${installed ? `<div><small>今日の復習 / Ôn tập hôm nay</small><strong>${courseDueQueue(ctx).length} 枚 / thẻ</strong>${link('#review/n3', '復習する / Ôn tập')}</div>` : `<div>${link('#library', '教材を開く / Mở học liệu')}</div>`}</div></header>
    <section><h2>学習ワールド / Thế giới học tập</h2><div class="n3-world-grid">${worlds.map(world => `<a class="n3-card n3-world-${world.id}" href="${path('world', world.id)}">
    ${artwork(world.art, '(max-width: 570px) 95vw, (max-width: 940px) 45vw, 30vw')}<div><h3>${e(world.title)} / ${e(({horror:"Kinh dị・Bí ẩn",adventure:"Phiêu lưu・Khám phá",science:"Mô phỏng khoa học",culture:"Văn hóa・Truyền thuyết",fantasy:"Giả tưởng・Dị giới"})[world.id] ?? "")}</h3><p lang="vi">${e(world.purpose)}</p></div></a>`).join('')}</div></section>
    <div class="actions">${link(path('activities'), '冒険チャレンジ / Thử thách phiêu lưu')}${link('#library', 'ライブラリ・教材 / Thư viện học liệu')}${link('#learn', '学習ユニット / Bài học')}</div>`
}

const rootCrumb = [path(), '未知の世界へ']

function worldView(ctx, world) {
  return `${header(world.title, [rootCrumb, [null, world.title]], link(path(), bilingual(world, '戻る', 'Quay lại')))}
    <div class="n3-world-intro n3-world-${world.id}">${artwork(world.art, '(max-width: 600px) 95vw, 550px', true)}<div>${isHorror(world) ? '<p lang="ja">手がかりをたどり、推理しよう。</p>' : ''}<p lang="vi">${e(world.purpose)}</p></div></div>
    <div class="n3-series-grid">${world.series.map(id => {
      const group = bySeries.get(id)
      return `<a class="n3-card n3-series-card n3-world-${world.id}" href="${path('series', id)}">${artwork(group.cover, '180px')}<div><h2>${e(group.title)}</h2><p lang="vi">${e(group.vi)}</p><strong>${seriesCount(ctx, group)} 話</strong></div></a>`
    }).join('')}</div><section><h2>${bilingual(world, '関連チャレンジ', 'Thử thách liên quan')}</h2><div class="actions">${activityLinks(world.activities)}</div></section>`
}

function seriesView(ctx, group) {
  const world = worldOf(group)
  const recommended = group.episodes.find(ep => !complete(ctx, ep)) ?? group.episodes[0]
  return `${header(group.title, [rootCrumb, [path('world', world.id), world.title], [null, group.title]], link(path('world', world.id), bilingual(group, '戻る', 'Quay lại')))}
    <div class="n3-series-head n3-world-${world.id}">${artwork(group.cover, '172px', true)}<div><p lang="vi">${e(group.vi)}</p>
      <p>${bilingual(group, '完了', 'Hoàn thành')} ${seriesCount(ctx, group)} 話</p>${link(path('episode', recommended.id), bilingual(group, '続ける', 'Tiếp tục'), 'primary')}</div></div>
    <ol class="n3-episodes">${group.episodes.map((ep, index) => {
      const record = recordOf(ctx, 'episodes', ep.id)
      return `<li><a href="${path('episode', ep.id)}">${artwork(ep.assetKey, '160px')}<div><strong>第${index + 1}話　${e(ep.title)}</strong>
      <span class="pill ${record?.completed ? 'green' : ''}">${record?.completed ? (record.legacy ? bilingual(group, '完了（旧記録）', 'Hoàn thành (bản ghi cũ)') : bilingual(group, '完了', 'Hoàn thành')) : record ? bilingual(group, '途中', 'Đang học') : bilingual(group, '未学習', 'Chưa học')}</span></div></a></li>`
    }).join('')}</ol>`
}

function targetList(ctx, item, review = false) {
  const rows = [...new Set(item.targets)].map(label => {
    const linked = resolveN3Target(label, ctx.byId)
    const status = bilingual(item, '教材を開くと学習できます。', 'Mở học liệu N3 để vào mục học.')
    if (!linked) return `<li><details><summary>${e(label)}</summary><span lang="vi">${e(glosses[label])}</span><p>${status}</p></details></li>`
    const enrolled = ['recognition', 'production'].filter(dimension =>
      ctx.data.cards[cardKey(linked.id, dimension)] || linked.suruId && ctx.data.cards[cardKey(linked.suruId, dimension)]).length
    return `<li><button type="button" class="button secondary" data-action="item" data-id="${e(linked.id)}">${e(label)}</button>
    ${review ? (enrolled === 2 ? '<small class="pill green">復習に登録済み</small>' : `<button type="button" class="button secondary" data-action="enroll-adventure" data-id="${e(linked.id)}">復習に追加</button>`) : ''}</li>`
  })
  return `<ul class="n3-targets">${rows.join('')}</ul>`
}

function storyText(ctx, episode) {
  const links = new Map(episode.targets.filter(label => !label.startsWith('～')).map(label => [label, resolveN3Target(label, ctx.byId)]))
  const matchable = [...links.keys()].sort((a, b) => b.length - a.length)
  if (!matchable.length) return `<p>${e(episode.passage)}</p>`
  const paragraphs = episode.passage.match(/[^。！？]+[。！？]?/g) ?? [episode.passage]
  const format = sentence => {
    const text = sentence.split(new RegExp('(' + matchable.join('|') + ')'))
    return text.map(segment => {
      if (!links.has(segment)) return e(segment)
      const item = links.get(segment)
      return item ? `<button type="button" class="n3-inline-term" data-action="item" data-id="${e(item.id)}">${e(segment)}</button>`
        : `<button type="button" class="n3-inline-term" data-n3-gloss="${e(segment)}" aria-controls="n3-inline-gloss">${e(segment)}</button>`
    }).join('')
  }
  return paragraphs.map(sentence => `<p>${format(sentence)}</p>`).join('')
}

function comprehension(ep, record) {
  return taskView({
    bilingual: ['school', 'midnight-call'].includes(ep.series),
    type: 'choice', prompt: ep.question, options: ep.options, expected: ep.answer,
    hint: '本文をもう一度読んで、関連する文を探そう。', feedback: ep.understandingFeedback,
  }, 'reading', record.attempts?.reading ?? record.answers.reading, record.answers.reading === ep.answer)
}

function challenge(item, record) {
  return item.tasks.map((task, index) => taskView({ ...task, bilingual: isHorror(item) }, index, record.attempts?.[index] ?? record.answers[index], taskPassed(task, record.answers[index]))).join('')
}

function writing(task, record, builder, episode) {
  if (!task) return ''
  const draft = record.draft ?? []
  const label = (ja, vi) => episode ? bilingual(episode, ja, vi) : ja
  return `<form data-n3-writing class="n3-task n3-writing">
    <fieldset><legend>${label('実践', 'Thực hành')}</legend><p lang="vi">${e(task.prompt)}</p>
    ${task.fields.map((label, i) => `<label>${e(label)}<textarea maxlength="2000" rows="${task.fields.length === 1 ? 3 : 2}" data-n3-draft="${i}">${e(draft[i] ?? '')}</textarea></label>`).join('')}
    <button type="submit" class="button primary">${label('例文と比べる', 'So với câu mẫu')}</button>
    <div data-n3-example ${record.submitted ? '' : 'hidden'} aria-live="polite">
    ${builder && record.submitted ? `<p data-n3-combined><strong>図鑑カード</strong>　${e(draft[0])} · ${e(draft[1])}に住み、${e(draft[2])}。</p>` : ''}
    <p><strong>例文</strong>　${e(task.sample)}</p><p lang="vi">${e(task.cue)}</p>
    <ul lang="vi"><li>Câu diễn đạt đúng ý mình muốn nói.</li><li>Mẫu hoặc cấu trúc đúng với nhiệm vụ.</li><li>Câu rõ ràng, tự nhiên trong ngữ cảnh.</li></ul>
    <label class="n3-choice"><input type="checkbox" data-n3-self-check ${record.selfChecked ? 'checked' : ''}> ${label('自己チェックを完了した', 'Đã tự kiểm tra')}</label></div>
    </fieldset><p role="status" data-n3-writing-status lang="vi"></p></form>`
}

function stepBar(record, ep) {
  return `<nav class="n3-steps" aria-label="学習の段階">${stages.map((stage, index) =>
    `<button type="button" data-n3-stage="${index}" ${index === record.stage ? 'aria-current="step"' : ''}>${index + 1}. ${bilingual(ep, stage, ['Đọc', 'Hiểu', 'Thử thách', 'Thực hành'][index])}</button>`).join('')}</nav>`
}

function episodeView(ctx, ep, record) {
  const group = bySeries.get(ep.series)
  const world = worldOf(group)
  const index = group.episodes.indexOf(ep)
  const previous = group.episodes[index - 1]
  const next = group.episodes[index + 1]
  const back = path('series', group.id)
  const label = (ja, vi) => bilingual(ep, ja, vi)
  const body = [
    () => `<article class="n3-passage"><h2>${label('読む', 'Đọc')} <span class="pill">${label('補足ストーリー', 'Câu chuyện bổ sung')}</span></h2>
      <div lang="ja">${storyText(ctx, ep)}</div><p role="status" id="n3-inline-gloss" lang="vi" hidden></p>
      <details data-n3-translation ${record.translated ? 'open' : ''}><summary>${label('訳を見る', 'Xem bản dịch')}</summary><p lang="vi">${e(ep.translation)}</p></details>
      <h3>${label('学習ポイント', 'Mục cần học')}</h3>${targetList(ctx, ep)}</article>`,
    () => comprehension(ep, record), () => challenge(ep, record), () => writing(ep.writing, record, false, ep),
  ]
  return `${header(ep.title, [rootCrumb, [path('world', world.id), world.title], [back, group.title], [null, ep.title]],
    `${previous ? link(path('episode', previous.id), label('前へ', 'Tập trước')) : ''}${next ? link(path('episode', next.id), label('次へ', 'Tập sau')) : ''}
    <button class="button secondary" type="button" data-action="focus" aria-pressed="${Boolean(ctx.data.game.focus)}">${label('集中モード', 'Tập trung')}</button>`)}
    <figure class="n3-scene">${artwork(ep.assetKey, '(max-width: 700px) 95vw, 850px', true)}</figure>${stepBar(record, ep)}
    <div class="n3-stage" data-n3-stage-region>${body[record.stage]()}</div>
    <div class="actions n3-footer-actions">${link(back, label('保存して戻る', 'Lưu và quay lại'))}
    ${record.stage > 0 ? `<button type="button" class="button secondary" data-n3-stage="${record.stage - 1}">${label('前の段階', 'Bước trước')}</button>` : ''}
    ${record.stage < stages.length - 1 ? `<button type="button" class="button primary" data-n3-stage="${record.stage + 1}">${label('次の段階', 'Bước tiếp')}</button>` :
    `<button type="button" class="button primary" data-n3-complete>${label('まとめへ', 'Xem tổng kết')}</button>`}
    ${record.completed ? link(path('summary', ep.id), label('記録を見る', 'Xem kết quả')) : ''}</div>
    <p role="status" data-n3-status lang="vi"></p>`
}

function activityView(ctx, item, record) {
  const school = bySeries.get('school').episodes
  const seen = school.filter(ep => complete(ctx, ep))
  const isSequence = item.id === 'story-sequence'
  const cards = isSequence ? seen.map(ep => ep.assetKey) : item.art
  const unlocked = !isSequence || seen.length === school.length
  return `${header(item.title, [rootCrumb, [path('activities'), '冒険チャレンジ'], [null, item.title]], link(path('activities'), bilingual(item, '戻る', 'Quay lại')))}
    ${cards.length ? `<div class="n3-activity-art">${cards.map(key => artwork(key, '240px')).join('')}</div>` : ''}
    ${!unlocked ? `<section class="n3-task"><h2>ネタバレなし</h2><p lang="vi">Hoàn thành bảy tập để mở thử thách đủ manh mối.</p><ul>${seen.map(ep => `<li>${link(path('episode', ep.id), ep.title)}</li>`).join('')}</ul>${link(path('series', 'school'), '学校の七不思議')}</section>` :
    `<div class="n3-stage">${item.id === 'yokai-guide' ? '<p class="pill">架空の妖怪</p>' : ''}${challenge(item, record)}${writing(item.writing, record, item.id === 'yokai-guide', item)}</div>
    <h2>${bilingual(item, '学習ポイント', 'Mục cần học')}</h2>${targetList(ctx, item)}
    <div class="actions"><button type="button" class="button secondary" data-n3-reset>${bilingual(item, 'やり直す', 'Làm lại')}</button>
    <button type="button" class="button primary" data-n3-complete>${bilingual(item, 'まとめへ', 'Xem tổng kết')}</button>
    ${record.completed ? link(path('summary', item.id), bilingual(item, '記録を見る', 'Xem kết quả')) : ''}</div><p role="status" data-n3-status lang="vi"></p>`}`
}

function summaryView(ctx, item, record, kind) {
  if (!record?.completed) return `<h1>学習結果</h1><p>この学習はまだ完了していません。</p>${link(path(kind, item.id), '続ける', 'primary')}`
  const group = bySeries.get(item.series)
  const next = group?.episodes[(group?.episodes.indexOf(item) ?? 0) + 1]
  return `${header('学習結果', [rootCrumb, [path(kind, item.id), item.title], [null, '学習結果']])}
    <div class="n3-task"><h2>${e(item.title)} <span class="pill green">${record.legacy ? '完了（旧記録）' : '完了'}</span></h2>
    ${record.legacy ? '<p lang="vi">Hoàn thành theo bản ghi cũ.</p>' :
      `<dl><dt>${kind === 'episode' ? '理解・挑戦' : '挑戦'}</dt><dd>${item.tasks.length + (kind === 'episode' ? 1 : 0)} 問確認済み</dd>${record.completion?.writing ? '<dt>実践</dt><dd>自己チェック済み</dd>' : ''}</dl>
      <p lang="vi">Đã hoàn thành nhiệm vụ. Bạn có thể ôn các mục đã có trong giáo trình.</p>`}</div>
    ${item.id === 'school-7' && !record.legacy ? `<p lang="vi">Các manh mối nằm trong truyện. Lời giải là người bạn đã sắp đặt mọi chuyện. Đã hoàn thành ${seriesCount(ctx, group)} tập.</p>` : ''}
    <h2>${bilingual(item, '学習ポイント', 'Mục cần học')}</h2>${targetList(ctx, item, true)}
    <div class="actions">${next ? link(path('episode', next.id), '次の話', 'primary') : group ? link(path('series', group.id), 'シリーズへ') : link(path('activities'), 'チャレンジ一覧')}
    ${link('#review/n3/summary/' + item.id, bilingual(item, '復習する', 'Ôn tập'))}${link(path(), bilingual(item, 'ホーム', 'Trang chủ'))}</div>`
}

function viewParams(hash) {
  const [, screen, id] = hash.split('/')
  return { screen, id }
}

export function adventureView(ctx) {
  const { screen, id } = viewParams(ctx.hash)
  const world = byWorld.get(id)
  const group = bySeries.get(id)
  const ep = byEpisode.get(id)
  const activity = byActivity.get(id)
  let body
  if (screen === 'world' && world) body = worldView(ctx, world)
  else if (screen === 'series' && group) body = seriesView(ctx, group)
  else if (screen === 'episode' && ep) body = episodeView(ctx, ep, recordOf(ctx, 'episodes', id) ?? freshAdventureRecord())
  else if (screen === 'activity' && activity) body = activityView(ctx, activity, recordOf(ctx, 'activities', id) ?? freshAdventureRecord())
  else if (screen === 'summary' && (ep || activity)) body = summaryView(ctx, ep ?? activity, recordOf(ctx, ep ? 'episodes' : 'activities', id), ep ? 'episode' : 'activity')
  else if (screen === 'activities') body = `${header('冒険チャレンジ', [rootCrumb, [null, '冒険チャレンジ']], link(path(), '戻る'))}
    <div class="n3-world-grid">${activities.map(item => `<a class="n3-card" href="${path('activity', item.id)}">
      ${item.art[0] ? artwork(item.art[0], '270px') : ''}<div><h2>${e(item.title)}</h2>${recordOf(ctx, 'activities', item.id)?.completed ? '<span class="pill green">完了</span>' : ''}</div></a>`).join('')}</div>`
  else body = home(ctx)
  return `<div data-n3-adventure class="n3-adventure${ctx.data.game.focus ? ' n3-focus' : ''}">${body}</div>`
}

export function mountAdventure(root, ctx, { save, redraw }) {
  const container = root.querySelector('[data-n3-adventure]')
  const { screen, id } = viewParams(ctx.hash)
  const item = screen === 'episode' ? byEpisode.get(id) : screen === 'activity' ? byActivity.get(id) : null
  if (!container || !item) return undefined
  const kind = screen === 'episode' ? 'episodes' : 'activities'
  const key = storageKey(kind, id)
  const initial = recordOf(ctx, kind, id)
  let record = initial ?? freshAdventureRecord()
  let dirty = false
  let saveScroll = true
  let timer
  const gate = screen === 'activity' && id === 'story-sequence' && bySeries.get('school').episodes.some(ep => !complete(ctx, ep))
  const tail = container.querySelector('[data-n3-status]')
  const warn = () => {
    if (tail) tail.textContent = 'Chưa lưu được tiến độ. Bản nháp vẫn còn trong phiên này.'
  }
  function persist() {
    clearTimeout(timer)
    if (!dirty) return
    dirty = false
    const snapshot = record
    void save(kind, id, snapshot).then(() => {
      if (pending.get(key) === snapshot) pending.delete(key)
    }, () => {
      if (pending.get(key) === snapshot) dirty = true
      warn()
    })
  }
  function change(next, debounce = false) {
    record = { ...record, ...next, updatedAt: new Date().toISOString() }
    pending.set(key, record)
    dirty = true
    clearTimeout(timer)
    if (debounce) timer = setTimeout(persist, 330)
    else persist()
  }
  if (initial?.scroll > 0) requestAnimationFrame(() => { if (container.isConnected) window.scrollTo(0, initial.scroll) })
  if (gate) return undefined
  const trackScroll = () => {
    if (saveScroll && Math.max(window.scrollY, 0) !== (record.scroll ?? 0)) change({ scroll: Math.max(window.scrollY, 0) }, true)
  }
  if (screen === 'episode') window.addEventListener('scroll', trackScroll, { passive: true })

  const translation = container.querySelector('[data-n3-translation]')
  translation?.addEventListener('toggle', () => {
    if (translation.open !== Boolean(record.translated)) change({ translated: translation.open })
  })
  function taskFor(index) {
    return index === 'reading'
      ? { type: 'choice', expected: item.answer, hint: '本文の証拠を確認しよう。', feedback: item.understandingFeedback }
      : item.tasks[index]
  }
  function saveDraft(event) {
    const input = event.target.closest('[data-n3-draft]')
    if (!input) return
    const draft = [...record.draft]
    draft[Number(input.dataset.n3Draft)] = input.value
    input.form.querySelector('[data-n3-example]').hidden = true
    input.form.querySelector('[data-n3-self-check]').checked = false
    change({ draft: Array.from(draft, value => value ?? ''), submitted: false, selfChecked: false }, true)
  }
  function saveAttempt(form) {
    const index = form.dataset.n3Task
    const answer = readTask(form, taskFor(index))
    const answers = { ...record.answers }
    delete answers[index]
    change({ attempts: { ...record.attempts, [index]: answer }, answers }, true)
    form.querySelector('[data-n3-feedback]').textContent = ''
    form.querySelector('.n3-weights')?.remove()
    form.querySelector('.n3-lock .pill')?.remove()
  }
  container.addEventListener('input', event => {
    saveDraft(event)
    const form = event.target.closest('[data-n3-task]')
    if (form && !event.target.matches('select,input[type=checkbox],input[type=radio]')) saveAttempt(form)
  })
  container.addEventListener('change', event => {
    const target = event.target
    if (target.matches('[data-n3-self-check]')) change({ selfChecked: target.checked && Boolean(record.submitted) })
    const form = target.closest('[data-n3-task]')
    if (form) {
      updateWidget(form, taskFor(form.dataset.n3Task), target)
      saveAttempt(form)
    }
  })
  container.addEventListener('submit', event => {
    const form = event.target
    if (form.matches('[data-n3-task]')) {
      event.preventDefault()
      const index = form.dataset.n3Task
      const task = taskFor(index)
      const answer = readTask(form, task)
      const result = taskPassed(task, answer)
      change({ attempts: { ...record.attempts, [index]: answer }, answers: { ...record.answers, [index]: answer } })
      feedbackTask(form, task, answer, result)
    } else if (form.matches('[data-n3-writing]')) {
      event.preventDefault()
      const draft = [...form.querySelectorAll('[data-n3-draft]')].map(input => input.value)
      const status = form.querySelector('[data-n3-writing-status]')
      if (!validDraft(item.writing, draft)) { status.textContent = 'Hãy nhập nội dung vào các ô trước khi xem câu mẫu.'; return }
      change({ draft, submitted: true })
      const example = form.querySelector('[data-n3-example]')
      example.hidden = false
      if (id === 'yokai-guide') {
        example.querySelector('[data-n3-combined]')?.remove()
        const card = document.createElement('p')
        card.dataset.n3Combined = ''
        card.textContent = '図鑑カード　' + draft[0] + ' · ' + draft[1] + 'に住み、' + draft[2] + '。'
        example.prepend(card)
      }
      status.textContent = 'So sánh với câu mẫu rồi tự kiểm tra bài viết.'
    }
  })
  container.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const form = button.closest('[data-n3-task]')
    if (form) {
      const task = taskFor(form.dataset.n3Task)
      if (button.hasAttribute('data-n3-hint')) form.querySelector('[data-n3-feedback]').textContent = task.hint
      else if (button.hasAttribute('data-n3-reveal')) form.querySelector('[data-n3-feedback]').textContent = task.feedback + ' Sau khi xem, hãy kiểm tra đáp án của bạn.'
      else if (updateWidget(form, task, button)) saveAttempt(form)
    } else if (button.hasAttribute('data-n3-gloss')) {
      const gloss = container.querySelector('#n3-inline-gloss')
      gloss.textContent = glosses[button.dataset.n3Gloss]
      gloss.hidden = false
    } else if (button.hasAttribute('data-n3-stage')) {
      saveScroll = false
      change({ stage: Number(button.dataset.n3Stage), scroll: 0 })
      redraw()
      root.querySelector('[aria-current="step"]')?.focus()
    } else if (button.hasAttribute('data-n3-reset')) {
      saveScroll = false
      change({ ...freshAdventureRecord(), attempts: {}, submitted: false, selfChecked: false, completed: record.completed, legacy: record.legacy, completion: record.completion, scroll: 0 })
      redraw()
    } else if (button.hasAttribute('data-n3-complete')) {
      if (!canComplete(item, record)) {
        tail.textContent = 'Hãy kiểm tra các đáp án và hoàn thành phần tự kiểm bài viết, nếu có, trước khi mở kết quả.'
        return
      }
      change({ completed: true, legacy: false, completion: { writing: Boolean(item.writing), at: new Date().toISOString() } })
      location.hash = path('summary', id)
    }
  })
  return () => {
    window.removeEventListener('scroll', trackScroll)
    if (saveScroll && screen === 'episode' && (initial || dirty || pending.has(key) || window.scrollY > 0)
        && Number(record.scroll ?? 0) !== window.scrollY && container.isConnected) {
      change({ scroll: Math.max(window.scrollY, 0) }, true)
    }
    persist()
  }
}
