import readings from './han-viet-readings.json' with { type: 'json' }

// Historical forms and Sino-Vietnamese readings are separate from Japanese kana.
// Thiều Chửu, Hán Việt tự điển (1942), catusf/tudien, CC0-1.0.
// https://github.com/catusf/tudien/tree/a7dd918ecc67de8c2d15034f885d919b9295eba4
// Japanese variants: @lazy-cjk/jp-table-convert 2.0.2 (ISC), with checked supplements.
const kanjiPattern = /[\p{Unified_Ideograph}々]/gu

export function vocabularyHanViet(item, spelling = item.jp) {
  const characters = spelling.normalize('NFKC').match(kanjiPattern) ?? []
  const source = item.han?.trim().split(/\s+/u) ?? []
  const useSource = spelling === item.jp && source.length === characters.length &&
    source.every(reading => /^\p{Script=Latin}+$/u.test(reading))
  return characters.flatMap((character, index) => {
    if (character === '々') return []
    return [{ character, reading: useSource ? source[index].toLocaleLowerCase('vi') : readings[character] }]
  })
}
