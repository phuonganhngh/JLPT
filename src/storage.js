import { openDB } from 'idb'
import { emptyState } from './model.js'
import { emptyGame, reconcileGame, restoreGame } from './kitsune.js'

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
    if (!game) return await update(() => {})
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
    const [learning, game, meta, revision] = await Promise.all(
      ['main', 'kitsune', 'sync-meta', 'sync-revision'].map(key => tx.store.get(key)),
    )
    await tx.done
    return { data: { ...(learning ?? emptyState()), game: restoreGame(game) }, meta, revision: revision ?? 0 }
  } finally {
    db.close()
  }
}

export async function writeSyncState(revision, meta, progress) {
  const db = await open()
  try {
    const tx = db.transaction('workspace', 'readwrite')
    if (((await tx.store.get('sync-revision')) ?? 0) !== revision) {
      await tx.done
      return false
    }
    if (progress) {
      const current = (await tx.store.get('main')) ?? emptyState()
      const { game, ...learning } = progress
      await tx.store.put({ ...learning, packs: current.packs }, 'main')
      await tx.store.put(restoreGame(game), 'kitsune')
    }
    await tx.store.put(meta, 'sync-meta')
    await advanceRevision(tx.store)
    await tx.done
    return true
  } finally {
    db.close()
  }
}
