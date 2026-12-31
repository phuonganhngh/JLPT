import { cardKey, dueQueue } from './model.js'
import { n1SuruPairs } from './n1-suru-pairs.js'
import { enrichReviewedSuru } from './n1-suru-reviewed-content.js'

export function groupEquivalentSuru(items) {
  for (const [nounId, verbId] of n1SuruPairs) {
    const noun = items.get(nounId)
    const verb = items.get(verbId)
    if (noun?.kind !== 'vocabulary' || verb?.kind !== 'vocabulary' || noun.replacedBy || verb.replacedBy ||
      `${noun.jp}する` !== verb.jp || !noun.kana || `${noun.kana}する` !== verb.kana) continue

    const combined = enrichReviewedSuru(noun, verb)
    const sources = [...new Map([...(noun.sources ?? []), ...(verb.sources ?? [])].map(source => [JSON.stringify(source), source])).values()]
    items.set(nounId, { ...combined, sources, suruForm: verb.jp, suruKana: verb.kana, suruId: verb.id })
    items.set(verbId, { ...verb, replacedBy: nounId, suruRedirect: true })
  }
}

export function preferredSuruId(data, nounId, verbId, dimension) {
  const noun = data.cards[cardKey(nounId, dimension)]
  const verb = data.cards[cardKey(verbId, dimension)]
  if (!noun) return verb ? verbId : undefined
  if (!verb) return nounId
  const recency = new Date(verb.last_review ?? 0) - new Date(noun.last_review ?? 0)
  return (recency || verb.reps - noun.reps) > 0 ? verbId : nounId
}

export function courseDueQueue(ctx, data = ctx.data) {
  return dueQueue(data, ctx.ids).filter(([, card]) => {
    const item = ctx.byId.get(card.itemId)
    const noun = item?.suruRedirect ? ctx.byId.get(item.replacedBy) : item
    return !noun?.suruId || preferredSuruId(data, noun.id, noun.suruId, card.dimension) === card.itemId
  })
}

