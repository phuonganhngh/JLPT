import { openDB } from 'idb'
import { emptyState } from './model.js'

const open = () => openDB('kotoba-jlpt', 1, {
  upgrade(db) {
    db.createObjectStore('workspace')
  },
})

export async function load() {
  const db = await open()
  try {
    return await db.get('workspace', 'main') ?? emptyState()
  } finally {
    db.close()
  }
}

export async function update(change) {
  const db = await open()
  try {
    const tx = db.transaction('workspace', 'readwrite')
    const data = await tx.store.get('main') ?? emptyState()
    const next = change(data) ?? data
    await tx.store.put(next, 'main')
    await tx.done
    return next
  } finally {
    db.close()
  }
}
