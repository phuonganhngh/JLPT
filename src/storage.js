import { openDB } from 'idb'
import { emptyState } from './model.js'
import { emptyGame, reconcileGame, restoreGame } from './kitsune.js'

const open = () => openDB('kotoba-jlpt', 1, {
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
    await Promise.all([tx.store.put(learning, 'main'), tx.store.put(nextGame, 'kitsune')])
    await tx.done
    return { ...learning, game: nextGame }
  } finally {
    db.close()
  }
}
