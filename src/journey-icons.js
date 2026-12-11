export const iconCategories = [
  'finance', 'media', 'people', 'places', 'nature',
  'study', 'tools', 'wellness', 'food', 'home',
]

const columns = 10
const editions = 5
const perCategory = columns * editions

// Pin the visible subject of each cell in the supplied 10-by-5 sheets.
// Coordinates are zero-based: [sheet, column, row].
const motifs = {
  decline: ['finance', 0, 0],          // Falling revenue and worried worker.
  analyse: ['finance', 1, 0],          // Magnifier over a performance chart.
  review: ['finance', 3, 1],           // Reviewing a written financial record.
  cut: ['finance', 4, 0],              // Scissors cutting a yen bill.
  ads: ['media', 1, 3],                // Comparing two advertising variants.
  performance: ['finance', 6, 1],      // Performance dashboard and upward trend.
  expenses: ['finance', 5, 2],         // Budget and expense control.
  marketing: ['media', 4, 2],          // Audience and customer feedback.
  earningsWord: ['finance', 6, 0],     // Rising revenue and coins.
  expensesWord: ['finance', 5, 3],     // Receipt denominated in yen.
  spend: ['finance', 6, 2],            // Documents and coins for expenditure.
  waste: ['finance', 9, 3],            // Money circulating, pending a more specific motif.
  'customer-response': ['media', 1, 1], // Customer reaction symbols and comments.
  'switch-media': ['media', 6, 4],      // Video and images on a media panel.
  'improve-promotion': ['media', 5, 3], // Megaphone in a digital promotion panel.
  transfer: ['people', 3, 1],           // Departments in an organizational chart.
  prepare: ['study', 1, 1],             // Preparing with a checklist.
  development: ['people', 1, 3],       // A team training session.
  outing: ['places', 8, 2],             // Walking outdoors with a backpack.
  'local-places': ['places', 4, 3],     // Neighborhood buildings.
  shops: ['places', 7, 3],              // Local storefront.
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
