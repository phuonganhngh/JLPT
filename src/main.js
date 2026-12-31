import {acceptKanjiAccessLink,netKanjiView} from './net-kanji-route.js'
import './net-kanji.css'
import { createSyncPanel, syncPanel } from './sync-panel.js'
import '@fontsource-variable/montserrat/wght.css'
import '@fontsource-variable/roboto/wght.css'
import '@fontsource-variable/roboto-serif/wght.css'
import '@fontsource-variable/roboto-serif/wght-italic.css'
import '@fontsource-variable/noto-sans-jp/wght.css'
import './style.css'
import './vocabulary-memory.css'
import './vocabulary-comparison.css'
import './vocabulary-detail.css'
import { attachVocabularyDetail } from './vocabulary-detail-view.js'
import './kitsune.css'
import './journey.css'
import './pet.css'
import './analysis.css'
import { dictionaryDeck, flashcardState, load, readSyncRecovery, readSyncState, update, writeSyncState } from './storage.js'
import { emptyState, validatePack, validateBackup, cardKey, enroll, grade, practice, saveArticle, deleteExample, deleteArticle, levels, recordChoukaiAttempt } from './model.js'
import { courseDueQueue } from './suru-equivalents.js'
import { availableUnits, catalogs, domainMap, unitItems } from './curriculum.js'
import { analyse, extractFile } from './reading.js'
import { hostedN3Id, installHostedPack, needsHostedCourseUpdate, unlockCourse } from './hosted-course.js'
import { adventureView, mountAdventure } from './n3-adventure-view.js'
import { combineAdventure, storeAdventureRecord } from './n3-adventure-state.js'
import './n3-adventure.css'
import { emptyGame, growth, items as collectibles, updateGame } from './kitsune.js'
import { companionDialog, learningPet } from './kitsune-views.js'
import { createPetPlayer } from './pet-player.js'
import { ui as uiLabels } from './ui-ja.js'
import { acceptsGrammarProduction, grammarMemory } from './grammar-memory.js'
import * as views from './views.js'
import { choukaiView, mountChoukai } from './choukai-view.js'
import { choukaiRoute } from './choukai-data.js'
import { addChoukaiFlashcard, choukaiFlashcard, choukaiFlashcardFields } from './choukai-flashcard.js'
import { listeningAnalysis, readingAnalysis } from './analysis-view.js'
import { dokkaiLocation, dokkaiReading, mountDokkai } from './dokkai-view.js'
import { dokkaiTrainingShell, mountDokkaiTraining } from './dokkai-training.js'
import { practiceDestination, practiceHashForLevel } from './dokkai-training-route.js'

import { attachDictionary, dictionaryDeckView, dictionaryRoute } from './dictionary-ui.js'
import { createDictionarySupplement, createJMdict, dictionaryKey } from './shared-dictionary.js'
import { saveDictionaryCard, gradeDictionaryCard, dueDictionaryCards } from './dictionary-deck.js'
import { n3Materials } from './n3-materials.js'
import './dictionary.css'

import { mediaView, mountMedia } from './media-learning.js'
let unmountMedia
const root = document.querySelector('#app')
const pet = createPetPlayer(root)
const syncPreview = import.meta.env.MODE === 'hosted-sync-preview'
const publishedCourse = import.meta.env.MODE === 'hosted-locked'
const lockedCourse = syncPreview || publishedCourse
function practiceRoute(ctx) {
  switch (practiceDestination(ctx)) {
    case 'training': return dokkaiTrainingShell()
    case 'unlock': return views.unlock(ctx)
    default: return views.practiceView(ctx)
  }
}

const routes = {
  home: views.home,
  media: mediaView,
  flashcard: () => '<section class="flashcard" data-flashcard><p data-fc-status role="status">読み込み中…</p></section>',
  kanji: netKanjiView,
  today: views.today, adventure: adventureView, learn: views.learn, practice: practiceRoute, library: views.library,
  progress: views.progress, review: views.review,
  'my-dictionary': ctx => dictionaryDeckView(ctx, dictionarySessions.get(ctx.level)),
  'dictionary-detail': dictionaryDetailView,
  reading: ctx => ctx.level === 'N2' ? dokkaiReading(ctx) : views.reading(ctx), settings: views.settings,
  choukai: choukaiView,
  'listening-analysis': listeningAnalysis, 'reading-analysis': readingAnalysis,
  ...(lockedCourse ? { unlock: views.unlock } : {}),
}
let data
const levelStorageKey = 'kitsune-active-level'
function restoredLevel() {
  try {
    const saved = sessionStorage.getItem(levelStorageKey)
    return ['N1', 'N2', 'N3'].includes(saved) ? saved : 'N1'
  } catch { return 'N1' }
}
let level = restoredLevel()
let ui = {}
let toastTimer
let busy = false
let petRoute
let unmountAdventure
let unmountChoukai
const events = typeof BroadcastChannel === 'function' ? new BroadcastChannel('kotoba-updates') : null

const dictionarySessions = new Map()
let dictionarySource
let dictionaryCatalogs
const dictionaryUnlocked = target => Boolean(data && Object.values(data.packs).some(pack => pack.level === target))
const lookupJMdict = createJMdict(import.meta.env.BASE_URL + 'dictionary/')
const popup = attachDictionary(root, {
  context: () => {
    if (!data) return undefined
    if (dictionarySource !== data.packs) {
      dictionarySource = data.packs
      dictionaryCatalogs = Object.fromEntries(['N1','N3'].map(target => [target, catalogs(data,target)]))
    }
    return { route: route(), level, catalogs: dictionaryCatalogs, unlocked: dictionaryUnlocked }
  },
  dictionary: lookupJMdict,
  supplement: createDictionarySupplement(import.meta.env.BASE_URL + 'dictionary/'),
  flashcard: {
    available: entry => Boolean(choukaiFlashcardFields(entry)),
    async save(target, entry) {
      if (!dictionaryUnlocked(target)) return false
      const card = await choukaiFlashcard(entry, target)
      if (!card) return false
      let created
      await flashcardState(state => { created = addChoukaiFlashcard(state, card) })
      return created
    },
  },
  save: async (target, entry) => {
    if (!dictionaryUnlocked(target)) return false
    let created
    const deck = await dictionaryDeck(target, current => { created = saveDictionaryCard(current, entry).created })
    const session = dictionarySessions.get(target)
    if (session) session.deck = deck
    return created
  },
})

function dictionaryDetailItem(ctx, requested) {
  if (!requested || !dictionaryUnlocked(requested.level)) return undefined
  const term = dictionaryKey(requested.jp)
  const kana = dictionaryKey(requested.kana)
  const matches = ctx.items.filter(item => item.kind === 'vocabulary' && dictionaryKey(item.jp) === term
    && (!kana || dictionaryKey(item.kana) === kana))
  if (requested.id) return matches.find(item => item.id === requested.id)
  return matches.length === 1 ? matches[0] : undefined
}

function dictionaryDetailView(ctx) {
  const requested = dictionaryRoute(ctx.hash)
  if (!requested) return '<p>辞書のリンクを確認してください。</p>'
  if (!dictionaryUnlocked(requested.level)) {
    if (requested.level === 'N3') return n3Materials(false)
    if (lockedCourse) return views.unlock(ctx)
    return '<p>先にN1教材を開いてください。</p><a href="#settings">設定</a>'
  }
  const item = dictionaryDetailItem(ctx,requested)
  return item
    ? `<h1>${uiLabels.library}</h1><button type="button" data-action="item" data-id="${item.id}" class="button primary">語彙を開く</button>`
    : '<p>一致する項目を一つに特定できませんでした。</p><a href="#library">ライブラリ</a>'
}

function mountDictionaryRoute(ctx) {
  if (ctx.route === 'dictionary-detail' && !ui.dictionaryDetailOpened) {
    const item = dictionaryDetailItem(ctx,dictionaryRoute(ctx.hash))
    if (item) {
      ui.dictionaryDetailOpened = true
      itemDialog(ctx,item.id)
    }
  }
  if (ctx.route !== 'my-dictionary' || !dictionaryUnlocked(ctx.level)) return
  const target = ctx.level
  if (dictionarySessions.has(target)) return
  const session = {}
  dictionarySessions.set(target,session)
  void dictionaryDeck(target).then(deck => { session.deck = deck }, () => { session.error = true })
    .then(() => { if (route() === 'my-dictionary' && level === target) render() })
}


function route() {
  const name = location.hash.slice(1).split('/', 1)[0]
  return Object.hasOwn(routes, name) ? name : (name ? 'today' : 'home')
}

function context() {
  const allItems = catalogs(data, level)
  const byId = new Map(allItems.map(item => [item.id, item]))
  const items = allItems.filter(item => !item.replacedBy)
  const legacyIds = new Map()
  for (const item of allItems) {
    if (!item.replacedBy) continue
    const aliases = legacyIds.get(item.replacedBy) ?? []
    aliases.push(item.id)
    legacyIds.set(item.replacedBy, aliases)
  }
  const needsUnlock = lockedCourse && !Object.values(data.packs).some(pack => pack.level === 'N1')
  const needsCourseUpdate = publishedCourse && needsHostedCourseUpdate(data.packs)
  const lessons = availableUnits(items, level)
  const lesson = lessons.find(entry => entry.id === data.activeLesson)
    ?? lessons.find(entry => data.units[entry.id] !== entry.stages.length) ?? lessons[0]
  const analysisId = location.hash.slice(1).split('/', 2)[1]
  return { data, level, ui, items, byId, legacyIds, lessons, lesson, analysisId, dictionaryUnlocked, ids: new Set(byId.keys()), route: route(), hash: location.hash, needsUnlock, needsCourseUpdate }
}

const sync = lockedCourse ? createSyncPanel(root, {
  preview: syncPreview,
  local: { read: readSyncState, write: writeSyncState, recovery: readSyncRecovery },
  download,
  async resumeParked({ deck, mode, item }) {
    const { activeDirection, resumeSyncedSession } = await import('./flashcard/study.js')
    await flashcardState(state => {
      if (!resumeSyncedSession(activeDirection(state, deck, mode), item.id)) return
      state.active = deck
      state.mode = mode
    })
    location.hash = '#flashcard'
  },
  available: () => Boolean(data) && !document.hidden,
  onDownload: async () => {
    data = await load()
    events?.postMessage('change')
    render()
  },
}) : null
window.addEventListener('kitsune-progress-changed', () => sync?.changed())

function render(petEvent) {
  popup.clear()
  const requested = route() === 'dictionary-detail' ? dictionaryRoute(location.hash) : undefined
  const deckLevel = location.hash.match(/^#my-dictionary\/(n[13])$/)?.[1]
  if (requested) level = requested.level
  else if (route() === 'my-dictionary') level = deckLevel?.toUpperCase() ?? (level === 'N3' ? 'N3' : 'N1')
  else if (location.hash === '#library/n3') level = 'N3'
  if (route() === 'choukai') level = choukaiRoute(location.hash).level ?? level
  if (dokkaiLocation(location.hash)) level = 'N2'
  if (route() === 'adventure' || /^#review\/n3(?:\/|$)/.test(location.hash)) level = 'N3'
  const practiceHash = practiceHashForLevel(location.hash, level)
  if (practiceHash !== location.hash) history.replaceState(history.state, '', practiceHash)
  try { sessionStorage.setItem(levelStorageKey, level) } catch { /* Storage may be unavailable. */ }
  const ctx = context()
  unmountAdventure?.()
  unmountMedia?.()
  unmountMedia = undefined
  unmountChoukai?.()
  unmountChoukai = undefined
  root.innerHTML = views.shell(ctx, routes[ctx.route](ctx))
  const mediaNav = root.querySelector('.levels')
  if (mediaNav) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = 'メディア学習'
    b.className = ctx.route === 'media' ? 'selected' : ''
    b.setAttribute('aria-pressed', String(ctx.route === 'media'))
    b.onclick = () => { location.hash = '#media' }
    mediaNav.insertBefore(b, mediaNav.querySelector('[data-action="kanji"]'))
    if (ctx.route === 'media') mediaNav.querySelectorAll('[data-action="level"]').forEach(n => { n.classList.remove('selected'); n.setAttribute('aria-pressed','false') })
  }
  const mediaHost = root.querySelector('[data-media-learning]')
  if (mediaHost) {
    const crumb = root.querySelector('.breadcrumb strong')
    if (crumb) crumb.textContent = 'メディア学習'
    unmountMedia = mountMedia(mediaHost, ctx)
  }
  const flashcardHost = root.querySelector('[data-flashcard]')
  if (flashcardHost) void import('./flashcard/view.js').then(({ mountFlashcard }) => {
    if (flashcardHost.isConnected) mountFlashcard(flashcardHost)
  }, () => { flashcardHost.textContent = 'フラッシュカードを読み込めませんでした。' })
  mountDictionaryRoute(ctx)
  unmountAdventure = mountAdventure(root, ctx, {
    save: (kind, id, record) => save(next => { next.adventure = storeAdventureRecord(next.adventure, kind, id, record) }),
    redraw: () => render(),
  })
  const choukai = root.querySelector('[data-choukai]')
  if (choukai) unmountChoukai = mountChoukai(choukai, ctx, (question, choice) =>
    save(next => recordChoukaiAttempt(next, question, choice)))
  const dokkai = root.querySelector('[data-dokkai]')
  if (dokkai) void mountDokkai(dokkai, ctx.hash)
  const dokkaiTraining = root.querySelector('[data-dokkai-training]')
  if (dokkaiTraining) mountDokkaiTraining(dokkaiTraining, lookupJMdict)
  if (sync) {
    const main = root.querySelector('main')
    main.insertAdjacentHTML('afterbegin', '<div class="actions"><a href="#settings" class="pill green" data-sync-status aria-live="polite"></a></div>')
    if (ctx.route === 'settings') main.insertAdjacentHTML('beforeend', syncPanel)
    sync.paint()
  }
  if (ctx.needsCourseUpdate && ctx.level === 'N1' && ['today', 'library'].includes(ctx.route)) {
    root.querySelector('main').insertAdjacentHTML('afterbegin', views.courseUpdateNotice())
  }
  const showPetRoom = ctx.route === 'home' || ctx.route === 'today'
  if (ctx.route !== petRoute) {
    if (showPetRoom) petEvent ??= { name: 'greet', source: 'opening' }
    if (ctx.lesson && ['learn', 'practice'].includes(ctx.route)) petEvent ??= { name: 'study', source: 'opening' }
    petRoute = ctx.route
  }
  const showStudyPet = ['learn', 'practice', 'review', 'reading'].includes(ctx.route)
  if (ctx.data.game.focus || (!showStudyPet && !showPetRoom)) return pet.mount(null)
  const { stage } = growth(ctx.data.game)
  if (showStudyPet) {
    const anchor = root.querySelector('.drill-feedback, .unit-pet-anchor') ?? root.querySelector('.section-heading')
    anchor?.insertAdjacentHTML('afterend', learningPet(ctx.data.game, stage))
  }
  pet.mount(root.querySelector('[data-pet-scene]'), { route: ctx.route, stage, room: showPetRoom, pose: showPetRoom ? ctx.data.game.pose : 'sitting' }, petEvent)
}

function learningReaction(name, previous) {
  const unlocked = collectibles.filter(item => item.rule !== 'starter' && Object.hasOwn(data.game.collection, item.id)
    && !Object.hasOwn(previous.collection, item.id))
  const object = (unlocked.find(item => item.category === 'keepsake') ?? unlocked[0])?.id
  const move = growth(data.game).level > growth(previous).level ? 'level' : name || (object && 'reward')
  return move ? { name: move, object, source: 'learning' } : undefined
}

function toast(message) {
  const node = document.querySelector('#toast')
  if (!node) return
  node.textContent = message
  node.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { node.hidden = true }, 3400)
}

async function save(change) {
  data = await update(change)
  events?.postMessage('change')
  sync?.changed()
}

async function openHostedCourse(accessKey) {
  const response = await fetch(new URL('n1-locked.json', location.href), { cache: 'no-cache' })
  if (!response.ok) throw new Error('Chưa tải được giáo trình. Hãy thử lại.')
  const envelope = await response.json()
  const pack = validatePack(await unlockCourse(envelope, accessKey))
  await save(next => installHostedPack(next.packs, pack, publishedCourse))
  level = pack.level
}

async function openHostedLink() {
  const prefix = '#n1='
  if (!lockedCourse || !location.hash.startsWith(prefix)) return
  const key = location.hash.slice(prefix.length)
  history.replaceState(history.state, '', '#today')
  try {
    await openHostedCourse(key)
  } catch (error) {
    history.replaceState(history.state, '', '#unlock')
    return error.message
  }
}

function showDialog(html) {
  document.querySelector('#item-dialog')?.remove()
  root.insertAdjacentHTML('beforeend', html)
  const dialog = document.querySelector('#item-dialog')
  dialog.addEventListener('close', () => {
    dialog.remove()
    pet.updatePause()
  }, { once: true })
  dialog.showModal()
  pet.updatePause()
  return dialog
}

function confirmRestore() {
  document.body.insertAdjacentHTML('beforeend', views.backupConfirmation())
  const dialog = document.body.lastElementChild
  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      const confirmed = dialog.returnValue === 'restore'
      dialog.remove()
      pet.updatePause()
      resolve(confirmed)
    }, { once: true })
    dialog.showModal()
    pet.updatePause()
  })
}

function itemDialog(ctx, id) {
  const selected = ctx.byId.get(id)
  if (!selected) return
  const item = ctx.byId.get(selected.replacedBy) ?? selected
  const dialog = showDialog(views.detail(ctx, item))
  if (item.kind === 'vocabulary') {
    attachVocabularyDetail(dialog, item, ctx.items, (task, correct) => void handle(() =>
      save(next => practice(next, [item.id], 'vocabulary-detail', { correct, dimension: task.dimension, task: task.key },
        task.options?.length ? 'multiple-choice' : 'typed'))))
  }
}

function showCompanion(tab = 'companion') {
  ui.gameTab = tab
  showDialog(companionDialog(data.game, tab, pet.preference()))
}

async function changeCompanion(change) {
  await save(next => updateGame(next.game, change))
  render()
  showCompanion(ui.gameTab)
}

function download(name, value) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value)], { type: 'application/json' }))
  const button = document.createElement('a')
  button.href = url
  button.download = name
  button.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function dispatch(button) {
  const { action, value, id, ids, reps } = button.dataset
  const ctx = context()
  let notice
  let petEvent
  switch (action) {
    case 'companion':
    case 'game-tab':
      showCompanion(value)
      return
    case 'focus':
      await save(next => updateGame(next.game, { focus: !next.game.focus }))
      notice = data.game.focus ? 'Đã bật chế độ tập trung.' : 'Đã tắt chế độ tập trung.'
      break
    case 'library-tab':
      if (!['vocabulary','grammar','topic'].includes(value)) return
      Object.assign(ui, {kind:value, query:'', domain:'', page:0, familyMode:'list'})
      break
    case 'library-mode':
      if (!['list','family'].includes(value)) return
      Object.assign(ui, {familyMode:value, page:0})
      break
    case 'topic':
      if (!domainMap[Number(value)]) return
      ui.domain = ui.domain === domainMap[Number(value)][0] ? '' : domainMap[Number(value)][0]
      ui.page = 0
      break
    case 'journey-kind':
      ui.journey = value
      render()
      root.querySelector('#journey-type')?.focus({ preventScroll: true })
      return
    case 'select-lesson':
      if (!ctx.lessons.some(lesson => lesson.id === id)) return
      await save(next => { next.activeLesson = id })
      ui = {}
      render({ name: 'study', source: 'opening' })
      root.querySelector('.lesson-choice[aria-pressed="true"]')?.focus({ preventScroll: true })
      return
    case 'equip': {
      const item = collectibles.find(entry => entry.id === id && entry.category === value && entry.category !== 'keepsake')
      if (!item || !Object.hasOwn(data.game.collection, item.id)) return
      await changeCompanion({ [item.category]: data.game[item.category] === item.id ? '' : item.id })
      return
    }
    case 'kanji':
      location.hash = '#kanji'
      return
    case 'level':
      if (!levels.includes(value)) return
      if (ctx.route === 'home' || ctx.route === 'media' || ctx.route === 'kanji' || value !== 'N3' && (ctx.route === 'adventure' || ctx.hash.startsWith('#review/n3'))) {
        history.replaceState(history.state, '', '#today')
      }
      if (value !== 'N2' && dokkaiLocation(location.hash)) history.replaceState(history.state, '', '#reading')
      level = value
      if (ctx.route === 'choukai') {
        const target = value === 'N2' ? '#choukai' : '#choukai/' + value.toLowerCase()
        if (location.hash === target) render()
        else location.hash = target
        return
      }
      if (['my-dictionary','dictionary-detail'].includes(ctx.route)) {
        location.hash = value === 'N2' ? '#today' : '#my-dictionary/' + value.toLowerCase()
        return
      }
      if (ctx.hash === '#library/n3') history.replaceState(history.state,'','#library')
      ui = {}
      break
    case 'dictionary-speak':
      if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
        const speech = new SpeechSynthesisUtterance(value)
        speech.lang = 'ja-JP'
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(speech)
      }
      return
    case 'dictionary-shuffle': {
      const session = dictionarySessions.get(level)
      if (!session?.deck || !dictionaryUnlocked(level)) return
      session.order = dueDictionaryCards(session.deck).map(([key]) => key)
      for (let last = session.order.length - 1; last > 0; last--) {
        const index = Math.floor(Math.random() * (last + 1))
        ;[session.order[last], session.order[index]] = [session.order[index], session.order[last]]
      }
      session.revealed = undefined
      break
    }
    case 'dictionary-reveal': {
      const session = dictionarySessions.get(level)
      if (!session?.deck?.cards[id] || !dictionaryUnlocked(level)) return
      session.revealed = id
      break
    }
    case 'dictionary-grade': {
      const session = dictionarySessions.get(level)
      if (!session?.deck || session.revealed !== id || !dictionaryUnlocked(level)) return
      let accepted = false
      session.deck = await dictionaryDeck(level, deck => {
        accepted = gradeDictionaryCard(deck,id,value,Number(reps))
      })
      session.revealed = undefined
      if (accepted) session.answered = (session.answered ?? 0) + 1
      break
    }
    case 'item':
      itemDialog(ctx, id)
      return
    case 'grammar-family-filter': {
      const family = button.closest('[data-grammar-family]')
      for (const filter of family.querySelectorAll('[data-action="grammar-family-filter"]')) {
        filter.setAttribute('aria-pressed', String(filter === button))
      }
      for (const panel of family.querySelectorAll('[data-family-scope]')) {
        panel.hidden = panel.dataset.familyScope !== value
      }
      return
    }
    case 'grammar-family-node': {
      const family = button.closest('[data-grammar-family]')
      for (const node of family.querySelectorAll('[data-action="grammar-family-node"]')) {
        node.setAttribute('aria-pressed', String(node.dataset.value === value))
      }
      const hooks = [...family.querySelectorAll('[data-family-hook]')]
      const pickedHook = hooks.find(hook => hook.dataset.familyHook === value)
      const visibleHooks = [...(pickedHook ? [pickedHook] : []), ...hooks.filter(hook => hook !== pickedHook)].slice(0, 3)
      for (const hook of hooks) hook.hidden = !visibleHooks.includes(hook)
      for (const detail of family.querySelectorAll('[data-family-node]')) {
        detail.hidden = detail.dataset.familyNode !== value
      }
      return
    }
    case 'grammar-family-link': {
      if (!levels.includes(value) || !dictionaryUnlocked(value)) return
      if (value === level) {
        if (ctx.byId.get(id)?.kind === 'grammar') itemDialog(ctx, id)
        return
      }
      const target = Object.values(data.packs).some(pack => pack.level === value
        && pack.items.some(item => item.id === id && item.kind === 'grammar' && !item.replacedBy))
      if (!target) return
      level = value
      ui = {}
      history.replaceState(history.state, '', '#library')
      render()
      itemDialog(context(), id)
      return
    }
    case 'grammar-mini-choice': {
      const memory = grammarMemory(ctx.byId.get(id), ctx.level)
      const section = button.closest('.grammar-memory')
      const index = Number(value)
      if (!memory?.choices[index] || !section) return
      for (const choice of section.querySelectorAll('[data-action="grammar-mini-choice"]')) {
        choice.setAttribute('aria-pressed', String(choice === button))
      }
      const correct = index === memory.answer
      const feedback = section.querySelector('.grammar-mini-feedback')
      const result = document.createElement('strong')
      result.lang = 'ja'
      result.textContent = `${correct ? uiLabels.correctAnswer : uiLabels.answerExample}　${memory.choices[memory.answer]}`
      const explanation = document.createElement('span')
      explanation.lang = 'vi'
      explanation.textContent = memory.explanation
      feedback.replaceChildren(result, explanation)
      if (level === 'N3') await save(next => practice(next, [id], 'grammar-detail', { correct, dimension: 'recognition' }, 'multiple-choice'))
      return
    }
    case 'match': {
      const selected = ids.split(',')
      if (selected.length === 1) itemDialog(ctx, selected[0])
      else showDialog(views.choiceDialog(ctx, selected))
      return
    }
    case 'page':
      ui.page = Number(value)
      break
    case 'enroll': {
      const item = ctx.byId.get(id)
      if (!item || item.replacedBy) return
      await save(next => enroll(next, id, undefined, item.suruId))
      notice = 'Đã thêm hai thẻ vào lịch ôn.'
      break
    }
    case 'enroll-adventure': {
      const item = ctx.byId.get(id)
      if (level !== 'N3' || !item || item.replacedBy || !ctx.hash.startsWith('#adventure/summary/')) return
      let added = 0
      await save(next => {
        const dimensions = ['recognition', 'production']
        const count = () => dimensions.filter(dimension =>
          next.cards[cardKey(id, dimension)] || item.suruId && next.cards[cardKey(item.suruId, dimension)]).length
        const before = count()
        enroll(next, id, undefined, item.suruId)
        added = count() - before
      })
      notice = added ? `Đã thêm ${added} thẻ vào lịch ôn.` : 'Mục này đã có trong lịch ôn.'
      break
    }
    case 'enroll-stage': {
      if (!ctx.lesson) return
      const contents = unitItems(ctx.items, ctx.lesson)
      const targets = value === '1' ? contents.words : contents.grammar
      await save(next => targets.forEach(item => enroll(next, item.id, undefined, item.suruId)))
      notice = 'Đã cập nhật lịch ôn.'
      break
    }
    case 'stage':
      ui.stage = Number(value)
      break
    case 'advance': {
      if (!ctx.lesson) return
      ui.stage = Math.min(Number(value) + 1, ctx.lesson.stages.length - 1)
      await save(next => {
        next.activeLesson = ctx.lesson.id
        next.units[ctx.lesson.id] = Math.max(next.units[ctx.lesson.id] ?? 0, Number(value) + 1)
      })
      if (Number(value) + 1 === ctx.lesson.stages.length) {
        notice = 'Đã hoàn thành bài học.'
        if (ctx.data.units[ctx.lesson.id] !== ctx.lesson.stages.length) petEvent = learningReaction('unit', ctx.data.game)
      }
      break
    }
    case 'reveal':
      ui.revealed = id
      break
    case 'rate': {
      const before = growth(data.game)
      let accepted = false
      await save(next => { accepted = grade(next, id, value, Number(reps)) })
      const after = growth(data.game)
      const milestone = after.stage > before.stage || (before.reviewsToday < 5 && after.reviewsToday >= 5)
      if (accepted) petEvent = learningReaction(milestone || !courseDueQueue(ctx, data).length ? 'review' : '', ctx.data.game)
      delete ui.revealed
      if (!accepted) notice = 'Thẻ đã được cập nhật. Hãy chọn lại từ lịch ôn.'
      else if (milestone) notice = 'よくできました！ Bạn đã hoàn thành một cột mốc ôn tập.'
      break
    }
    case 'practice-mode':
      ui.practiceMode = value
      break
    case 'reset-practice':
      delete ui.choice
      break
    case 'show-answer':
      if (!ui.sentence?.trim()) {
        toast('Hãy thử viết câu trước khi xem mẫu.')
        document.querySelector('#sentence')?.focus()
        return
      }
      ui.answer = true
      break
    case 'drill': {
      if (!ctx.lesson || ui.choice !== undefined) return
      const { drill } = ctx.lesson
      const target = ctx.items.find(item => item.kind === 'grammar' && item.jp === drill.target)
      if (!target) return
      ui.choice = value
      const correct = Number(value) === drill.answer
      await save(next => practice(next, [target.id], 'drill', { correct, lessonId: ctx.lesson.id }, 'multiple-choice'))
      petEvent = learningReaction(correct ? 'correct' : 'encourage', ctx.data.game)
      break
    }
    case 'edit-note':
      ui.editNote = id
      break
    case 'delete-note':
      if (!window.confirm('Xóa ghi chú này?')) return
      await save(next => { next.notes = (next.notes || []).filter(note => note.id !== id) })
      delete ui.editNote
      break
    case 'delete-note-image':
      if (!window.confirm('Xóa ảnh này?')) return
      await save(next => {
        const note = (next.notes || []).find(note => note.id === id)
        if (note) note.images.splice(Number(value), 1)
      })
      break
    case 'article':
      ui.article = id
      break
    case 'delete-example':
      if (!data.examples.some(example => example.id === id) || !window.confirm('Bạn có muốn xóa câu đã lưu này không?')) return
      await save(next => deleteExample(next, id))
      notice = 'Đã xóa câu đã lưu.'
      break
    case 'delete-article':
      if (!data.articles.some(article => article.id === id) || !window.confirm('Bạn có muốn xóa bài đọc này không? Các câu đã lưu riêng vẫn được giữ lại.')) return
      await save(next => deleteArticle(next, id))
      if (ui.article === id) delete ui.article
      notice = 'Đã xóa bài đọc.'
      break
    case 'dismiss':
      await save(next => { next.dismissed[id] = true })
      break
    case 'backup': {
      const snapshot = await load()
      const progressOnly = value === 'progress'
      download(`kotoba-backup-${new Date().toISOString().slice(0,10)}.json`, {
        format: 'kotoba-backup', version: 1, created: new Date().toISOString(),
        ...(progressOnly ? { progressOnly: true } : {}),
        data: progressOnly ? { ...snapshot, packs: {} } : snapshot,
      })
      return
    }
    default:
      return
  }
  render(petEvent)
  if (notice) toast(notice)
}

async function handle(operation) {
  if (busy || !data) return
  busy = true
  try {
    await operation()
  } catch (error) {
    console.error(error)
    toast(error instanceof Error ? error.message : 'Thao tác chưa hoàn tất.')
  } finally {
    busy = false
  }
}

root.addEventListener('click', event => {
  const picker = root.querySelector('.journey-picker details[open]')
  if (picker && !picker.contains(event.target)) picker.open = false
  const button = event.target.closest('[data-action]')
  if (button) void handle(() => dispatch(button))
})

root.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  const picker = event.target.closest('.journey-picker details[open]')
  if (!picker) return
  picker.open = false
  picker.querySelector('summary').focus({ preventScroll: true })
})

root.addEventListener('submit', event => {
  const form = event.target
  const type = form.dataset.form
  if (!type) return
  event.preventDefault()
  void handle(async () => {
    const values = new FormData(form)
    let notice
    let petEvent
    if (type === 'fox-name') {
      await changeCompanion({ name: values.get('name')?.trim() || data.game.name })
      return
    } else if (type === 'unlock' && lockedCourse) {
      await openHostedCourse(values.get('access'))
      if (route() === 'dictionary-detail') render()
      else location.hash = '#today'
      return
    } else if (type === 'n3-grammar-production' && level === 'N3') {
      const item = context().byId.get(form.dataset.id)
      const memory = grammarMemory(item, level)
      if (!memory || !item) return
      const answer = memory.production?.answer ?? memory.choices[memory.answer]
      const correct = acceptsGrammarProduction(memory, String(values.get('answer') ?? ''))
      form.querySelector('[role="status"]').textContent = (correct ? 'Đúng. ' : 'Đáp án mẫu ' + answer + '. ') + memory.explanation
      await save(next => practice(next, [item.id], 'grammar-detail', { correct, dimension: 'production' }, 'typed'))
      return
    } else if (type === 'unlock-n3' && level === 'N3') {
      const button = form.querySelector('[type="submit"]')
      const status = form.querySelector('[role="status"]')
      button.disabled = true
      status.textContent = '教材を読み込んでいます。'
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}n3-materials/v2/curriculum.json`, { cache: 'no-cache' })
        if (!response.ok) throw new Error('Chưa tải được giáo trình. Hãy thử lại.')
        const pack = validatePack(await unlockCourse(await response.json(), values.get('access')))
        if (pack.level !== 'N3' || pack.datasetId !== hostedN3Id
            || !Number.isInteger(pack.contentRevision) || pack.contentRevision < 1) {
          throw new Error('Gói giáo trình N3 không đúng định dạng.')
        }
        await save(next => installHostedPack(next.packs, pack))
        notice = 'Đã đọc giáo trình N3.'
      } catch (error) {
        status.textContent = '教材を開けませんでした。'
        throw error
      } finally {
        button.disabled = false
      }
    } else if (type === 'search') {
      Object.assign(ui, { query: values.get('query'), domain: values.get('domain'), kind: values.get('kind'), page: 0 })
    } else if (type === 'study-note') {
      const ctx = context()
      if (!ctx.lesson) return
      const text = String(values.get('note') || '').trim()
      const files = values.getAll('images').filter(file => file.size)
      const existing = (data.notes || []).find(note => note.id === ui.editNote && note.lessonId === ctx.lesson.id)
      if (files.length + (existing?.images.length || 0) > 5) throw new Error('Tối đa 5 ảnh mỗi ghi chú.')
      const images = [...(existing?.images || [])]
      for (const file of files) {
        if (!file.type.startsWith('image/') || file.size > 20 * 1024 * 1024) throw new Error('Ảnh không hợp lệ hoặc vượt 20 MB.')
        const url = URL.createObjectURL(file)
        try {
          const image = new Image()
          image.src = url
          await image.decode()
          const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.round(image.width * scale))
          canvas.height = Math.max(1, Math.round(image.height * scale))
          const c = canvas.getContext('2d')
          c.fillStyle = '#fff'
          c.fillRect(0, 0, canvas.width, canvas.height)
          c.drawImage(image, 0, 0, canvas.width, canvas.height)
          images.push(canvas.toDataURL('image/jpeg', .78))
        } finally { URL.revokeObjectURL(url) }
      }
      if (!text && !images.length) throw new Error('Nhập ghi chú hoặc thêm ảnh.')
      const note = { id: existing?.id || crypto.randomUUID(), lessonId: ctx.lesson.id, text, images, at: new Date().toISOString() }
      await save(next => {
        next.notes = (next.notes || []).filter(entry => entry.id !== note.id)
        next.notes.push(note)
      })
      delete ui.editNote
      notice = 'Đã lưu ghi chú.'
    } else if (type === 'article') {
      const previous = data.game
      const text = values.get('text').trim()
      if (!text) throw new Error('Hãy nhập văn bản tiếng Nhật.')
      if (text.length > 250000) throw new Error('Bài đọc cần ít hơn 250.000 ký tự.')
      const article = { id: crypto.randomUUID(), at: new Date().toISOString(), title: values.get('title').trim() || uiLabels.article, source: values.get('source').trim(), text }
      const result = analyse(text, context().items)
      const matches = [...result.vocabularyMatches, ...result.grammarMatches]
      await save(next => saveArticle(next, article, matches.filter(match => match.ids.length === 1).flatMap(match => match.ids)))
      petEvent = learningReaction('', previous)
      Object.assign(ui, { article: article.id, readTitle: '', readSource: '', readText: '' })
      notice = 'Đã phân tích và lưu bài đọc.'
    } else if (type === 'example') {
      const article = data.articles.find(value => value.id === ui.article)
      const sentences = article.text.split(/(?<=[。！？])|\n/u).map(value => value.trim()).filter(Boolean)
      const quote = sentences[Number(values.get('sentence'))]
      if (!quote) return
      const result = analyse(quote, context().items)
      const matches = [...result.vocabularyMatches, ...result.grammarMatches]
      await save(next => {
        if (next.examples.some(example => example.articleId === article.id && example.quote === quote)) return
        next.examples.push({
          id: crypto.randomUUID(), articleId: article.id, title: article.title, source: article.source, quote,
          start: article.text.indexOf(quote), ids: [...new Set(matches.filter(match => match.ids.length === 1).flatMap(match => match.ids))],
        })
      })
      notice = 'Đã lưu ví dụ.'
    }
    render(petEvent)
    if (notice) toast(notice)
  })
})

root.addEventListener('input', event => {
  if (event.target.id === 'sentence') ui.sentence = event.target.value
  if (event.target.form?.dataset.form === 'article') {
    const mapping = { text: 'readText', title: 'readTitle', source: 'readSource' }
    if (mapping[event.target.name]) ui[mapping[event.target.name]] = event.target.value
  }
})

root.addEventListener('change', event => {
  const field = event.target
  if (field.id === 'pet-motion-setting') {
    pet.setReduced(field.checked)
    return
  }
  void handle(async () => {
    if (field.id === 'fox-season' || field.id === 'fox-pose') {
      await changeCompanion({ [field.id === 'fox-season' ? 'season' : 'pose']: field.value })
      return
    }
    if (field.id === 'difficulty') {
      Object.assign(ui, { difficulty: field.value, answer: false, assessed: false })
      render()
    }
    if (field.id === 'read-filter') {
      ui.readFilter = field.value
      render()
    }
    const file = field.files?.[0]
    if (!file) return
    if (field.id === 'article-file') {
      const text = (await extractFile(file)).trim()
      if (!text) throw new Error('Tệp không có lớp chữ đọc được. Với bản scan, hãy trích chữ rồi nhập lại.')
      if (text.length > 250000) throw new Error('Tệp có quá nhiều văn bản. Hãy nhập một phần dưới 250.000 ký tự.')
      ui.readText = text
      ui.readTitle ||= file.name.replace(/\.[^.]+$/, '')
      render()
      toast('Đã trích xuất văn bản. Hãy xem lại trước khi lưu.')
      return
    }
    if (file.size > 25 * 1024 * 1024) throw new Error('Tệp dữ liệu vượt quá 25 MB.')
    const payload = JSON.parse(await file.text())
    if (field.id === 'pack-file') {
      const pack = validatePack(payload)
      await save(next => { next.packs[pack.datasetId] = pack })
      level = pack.level
      ui = {}
      render()
      toast(`Đã nhập ${pack.items.length} mục.`)
    } else if (field.id === 'backup-file') {
      const recovered = validateBackup(payload)
      if (!(await confirmRestore())) {
        field.value = ''
        return
      }
      await save(next => ({
        ...recovered,
        packs: payload.progressOnly === true ? next.packs : recovered.packs,
        adventure: combineAdventure(next.adventure, recovered.adventure),
        game: recovered.game ?? next.game,
      }))
      ui = {}
      render()
      toast('Đã khôi phục bản sao lưu.')
    }
  })
})

window.addEventListener('hashchange', async () => {
  if (!data) return
  acceptKanjiAccessLink(location, history, localStorage)
  const notice = await openHostedLink()
  ui = {}
  render()
  scrollTo(0, 0)
  if (notice) toast(notice)
})
events?.addEventListener('message', async () => {
  if (!busy && data) {
    data = await load()
    render()
  }
})

async function initialize() {
  data = await load()
  acceptKanjiAccessLink(location, history, localStorage)
  const notice = await openHostedLink()
  const mode = import.meta.env.MODE
  if ((mode === 'portable' || mode === 'private') && !Object.keys(data.packs).length) {
    try {
      let payload
      if (mode === 'portable') {
        payload = JSON.parse(document.querySelector('#embedded-curriculum').textContent)
      } else {
        const response = await fetch('./n1.json')
        if (!response.ok) throw new Error('Không tìm thấy gói N1.')
        payload = await response.json()
      }
      const pack = validatePack(payload)
      await save(next => { next.packs[pack.datasetId] = pack })
    } catch (error) {
      render()
      toast(error.message)
      return
    }
  }
  render()
  if (notice) toast(notice)
}
initialize().catch(error => {
  console.error(error)
  data = { ...emptyState(), game: emptyGame() }
  render()
  toast('Không truy cập được bộ nhớ trên trình duyệt. Hãy kiểm tra cài đặt lưu trữ.')
})

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register(new URL('./sw.js', document.baseURI)).catch(() => {}), { once: true })
}

// Explicit local diagnostic; no audit runs automatically or on other levels.
if (new URLSearchParams(location.search).get('n3-audit') === '1') {
  window.runN3EffectiveAudit = async () => {
    if (!data || level !== 'N3' || !data.packs[hostedN3Id]) throw new Error('Open unlocked N3 first')
    const { effectiveAudit } = await import('./n3-effective-audit.js')
    await effectiveAudit(context(), Object.fromEntries(['N1','N3'].map(target => [target, catalogs(data,target)])))
  }
}

// Explicit localhost-only preview diagnostic; never enabled in production.
if (syncPreview && ['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('v4-live') === '1') {
 const button=document.createElement('button')
 button.type='button'
 button.textContent='V4 Live Verification — Export report'
 button.style.cssText='position:fixed;bottom:12px;right:12px;z-index:9999;padding:10px'
 document.body.append(button)
 button.addEventListener('click',async()=>{
  try {
   if(!data || level!=='N3' || !data.packs[hostedN3Id])throw Error('Open unlocked N3 first')
   const {liveReport}=await import('./n3-v4-live-verification.js')
   const report=await liveReport(context())
   const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
   const a=document.createElement('a');a.href=url;a.download='v4-live-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }catch(error){alert(error.message)}
 })
}
