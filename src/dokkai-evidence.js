import july from '../data/dokkai-training/evidence/2026-07.json' with { type: 'json' }
import december from '../data/dokkai-training/evidence/2025-12.json' with { type: 'json' }
import { validateEvidence } from './dokkai-framework.js'

export function indexEvidence(registries) {
  const index = new Map()
  for (const registry of registries) {
    for (const row of validateEvidence(registry).items) {
      if (index.has(row.questionId)) throw new Error(`Evidence: duplicate question ID ${row.questionId}`)
      index.set(row.questionId, row)
    }
  }
  return index
}

const evidence = indexEvidence([july, december])
export const evidenceForQuestion = questionId => evidence.get(questionId)
