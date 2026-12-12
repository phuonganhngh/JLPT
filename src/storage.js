import { installN3HorrorOriginals } from './n3-learning-content.js'
import { hostedN3Id } from './hosted-course.js'
import { openDB } from 'idb'
import { emptyState } from './model.js'
import { combineAdventure, loadLegacyAdventure } from './n3-adventure-state.js'
import { emptyGame, reconcileGame, restoreGame } from './kitsune.js'


// Editorial semantic corrections to installed N3 data; IDs and source references stay intact.
const n3Vietnamese = {
  'v-n3-mimi-006': ['先輩', 'Tiền bối, người đi trước'],
  'v-n3-mimi-007': ['後輩', 'Hậu bối, người vào sau'],
  'v-n3-mimi-011': ['友人', 'Bạn bè, người bạn (trang trọng hơn 友達; không nhất thiết là bạn thân)'],
}
function correctVietnamese(data) {
  let changed = false
  for (const pack of Object.values(data.packs ?? {})) {
    if (pack.level !== 'N3') continue
    for (const item of pack.items) {
      const correction = n3Vietnamese[item.id]
      if (correction && item.jp === correction[0] && item.vi !== correction[1]) {
        item.vi = correction[1]
        changed = true
      }
    }
  }
  return changed
}

const workspaceName = import.meta.env?.MODE === 'hosted-sync-preview' ? 'kotoba-jlpt-sync-preview' : 'kotoba-jlpt'
const open = () => openDB(workspaceName, 1, {
  upgrade(db) {
    db.createObjectStore('workspace')
  },
})

export async function load() {
  const db = await open()
  try {
    const tx = db.transaction('workspace')
    const [record, game] = await Promise.all([tx.store.get('main'), tx.store.get('kitsune')])
    const adventure = loadLegacyAdventure(record?.adventure, globalThis.localStorage)
    const migrate = !record?.adventure && (Object.keys(adventure.episodes).length || Object.keys(adventure.activities).length)
    if (!game || (record && (correctVietnamese(record) || installN3HorrorOriginals(record.packs?.[hostedN3Id]))) || migrate) return await update(data => {
      if (migrate) data.adventure = combineAdventure(data.adventure, adventure)
    })
    return { ...(record ?? emptyState()), game: restoreGame(game) }
  } finally {
    db.close()
  }
}

export async function update(change) {
  const db = await open()
  try {
    const tx = db.transaction('workspace', 'readwrite')
    const [record, storedGame] = await Promise.all([tx.store.get('main'), tx.store.get('kitsune')])
    const data = { ...(record ?? emptyState()), game: storedGame ? restoreGame(storedGame) : emptyGame() }
    const next = change(data) ?? data
    correctVietnamese(next)
    installN3HorrorOriginals(next.packs[hostedN3Id])
    const { game, ...learning } = next
    const nextGame = reconcileGame(learning, game)
    await Promise.all([tx.store.put(learning, 'main'), tx.store.put(nextGame, 'kitsune'), advanceRevision(tx.store)])
    await tx.done
    return { ...learning, game: nextGame }
  } finally {
    db.close()
  }
}


async function advanceRevision(store) {
  const revision = (await store.get('sync-revision')) ?? 0
  await store.put(revision + 1, 'sync-revision')
}

export async function readSyncState() {
  const db = await open()
  try {
    const tx = db.transaction('workspace')
    const [learning, game, meta, revision, flashcards, dictionaryN1, dictionaryN3] = await Promise.all(
      ['main', 'kitsune', 'sync-meta', 'sync-revision', 'flashcard-v1', 'dictionary-deck-v1:N1', 'dictionary-deck-v1:N3'].map(key => tx.store.get(key)),
    )
    await tx.done
    return { data: { ...(learning ?? emptyState()), game: restoreGame(game), ...(flashcards ? { flashcards } : {}), ...(dictionaryN1 || dictionaryN3 ? { dictionaries: { ...(dictionaryN1 ? { N1: dictionaryN1 } : {}), ...(dictionaryN3 ? { N3: dictionaryN3 } : {}) } } : {}) }, meta, revision: revision ?? 0 }
  } finally {
    db.close()
  }
}

export async function writeSyncState(revision, meta, progress, recovery) {
  const db = await open()
  try {
    const tx = db.transaction('workspace', 'readwrite')
    if (((await tx.store.get('sync-revision')) ?? 0) !== revision) {
      await tx.done
      return false
    }
    if (progress) {
      const current = (await tx.store.get('main')) ?? emptyState()
      const { game, flashcards, dictionaries, ...learning } = progress
      if (flashcards) await tx.store.put(flashcards, 'flashcard-v1')
      for (const level of ['N1','N3']) if (dictionaries?.[level]) await tx.store.put(dictionaries[level], 'dictionary-deck-v1:' + level)
      const next = { ...learning, packs: current.packs }
      await tx.store.put(next, 'main')
      await tx.store.put(reconcileGame(next, game), 'kitsune')
    }
    if (recovery) {
      const copies = (await tx.store.get('sync-recovery')) ?? []
      await tx.store.put([recovery, ...copies].slice(0, 3), 'sync-recovery')
    }
    await tx.store.put(meta, 'sync-meta')
    await advanceRevision(tx.store)
    await tx.done
    return true
  } finally {
    db.close()
  }
}

export async function readSyncRecovery() {
  const db = await open()
  try {
    return (await db.get('workspace', 'sync-recovery')) ?? []
  } finally {
    db.close()
  }
}

export async function flashcardState(change) {
  const db = await open()
  try {
    const key = 'flashcard-v1'
    const tx = db.transaction('workspace', change ? 'readwrite' : 'readonly')
    const state = await tx.store.get(key) ?? { decks: {}, study: {}, active: '' }
    if (change) {
      change(state)
      await tx.store.put(state, key)
      await advanceRevision(tx.store)
    }
    await tx.done
    if (change) globalThis.dispatchEvent?.(new Event('kitsune-progress-changed'))
    return state
  } finally {
    db.close()
  }
}

// Dictionary deck keys live beside the workspace, outside course backup and XP.
export async function dictionaryDeck(level, change) {
  if (!['N1','N3'].includes(level)) throw new Error('Invalid dictionary level')
  const db = await open()
  try {
    const tx = db.transaction('workspace', change ? 'readwrite' : 'readonly')
    const key = 'dictionary-deck-v1:' + level
    const deck = await tx.store.get(key) ?? { entries: {}, cards: {}, events: [] }
    if (change) {
      change(deck)
      await tx.store.put(deck,key)
      await advanceRevision(tx.store)
    }
    await tx.done
    if (change) globalThis.dispatchEvent?.(new Event('kitsune-progress-changed'))
    return deck
  } finally {
    db.close()
  }
}
