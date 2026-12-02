export const iconCategories = [
  'finance', 'media', 'people', 'places', 'nature',
  'study', 'tools', 'wellness', 'food', 'home',
]

const columns = 10
const editions = 5
const perCategory = columns * editions

// Pin the motifs for subject-specific vocabulary already used in the curriculum.
const motifs = {
  decline: ['finance', 0, 1],
  analyse: ['finance', 1, 2],
  review: ['finance', 2, 0],
  cut: ['finance', 3, 3],
  ads: ['media', 1, 1],
  performance: ['finance', 4, 2],
  expenses: ['finance', 5, 0],
  marketing: ['media', 2, 4],
  earningsWord: ['finance', 6, 0],
  expensesWord: ['finance', 7, 1],
  spend: ['study', 1, 1],
  waste: ['finance', 9, 3],
  'customer-response': ['media', 0, 3],
  'switch-media': ['media', 3, 1],
  'improve-promotion': ['media', 5, 2],
  transfer: ['people', 4, 3],
  prepare: ['people', 7, 0],
  development: ['people', 8, 2],
  outing: ['places', 2, 4],
  'local-places': ['places', 0, 2],
  shops: ['places', 1, 0],
}

const fallbackCategory = {
  'journey-decline': 'finance',
  'journey-analysis': 'study',
  'journey-action': 'tools',
  'journey-decision': 'tools',
  'journey-compare': 'study',
  'journey-family': 'study',
  'topic-0': 'finance',
  'topic-1': 'media',
  'topic-2': 'media',
  'topic-3': 'people',
  'topic-4': 'study',
  'topic-5': 'wellness',
  'topic-6': 'finance',
  'topic-7': 'wellness',
  'topic-8': 'places',
  'item-garden': 'nature',
}

function stableIndex(text, range) {
  let hash = 0x811c9dc5
  for (const character of text) {
    hash = Math.imul(hash ^ character.codePointAt(0), 0x01000193)
  }
  return (hash >>> 0) % range
}

export function journeyIcons(nodes) {
  const used = new Set()
  const assign = (category, index) => {
    if (used.size === iconCategories.length * perCategory) return null
    while (used.has(category * perCategory + index)) {
      index++
      if (index === perCategory) {
        index = 0
        category = (category + 1) % iconCategories.length
      }
    }
    used.add(category * perCategory + index)
    return {
      sheet: iconCategories[category],
      column: index % columns,
      row: Math.floor(index / columns),
    }
  }
  const pinned = nodes.map(step => {
    if (!Object.hasOwn(motifs, step.id)) return null
    const [sheet, column, row] = motifs[step.id]
    return assign(iconCategories.indexOf(sheet), row * columns + column)
  })
  return nodes.map((step, index) => {
    if (pinned[index]) return pinned[index]
    const sheet = Object.hasOwn(fallbackCategory, step.art) ? fallbackCategory[step.art] : null
    const category = sheet ? iconCategories.indexOf(sheet) : stableIndex(step.jp, iconCategories.length)
    return assign(category, stableIndex(`${step.id}:${step.jp}`, perCategory))
  })
}
