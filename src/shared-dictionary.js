export const dictionaryLevels = ['N1', 'N3']
const japanese = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
const allJapanese = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー]+/gu

export function dictionaryKey(value) {
  return String(value ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ')
    .replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 96))
}

export function dictionarySelection(text) {
  const query = String(text ?? '').trim()
  if (!query || query.length > 40 || !japanese.test(query) || /[。？！!?；;\n\r]/u.test(query)) return ''
  const segments = typeof Intl.Segmenter === 'function'
    ? [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(query)] : []
  // A clause with a subject/topic marker and an independent predicate is not a vocabulary phrase.
  const topic = segments.findIndex(part => ['は', 'が'].includes(part.segment))
  if (topic > 0 && segments.length - topic >= 3 && /(?:ました|ます|です|でした|だった|している|した|ている|ない|る|だ)$/.test(query)) return ''
  return query
}

export function dictionaryTokens(value) {
  const parts = value.match(allJapanese) ?? []
  if (typeof Intl.Segmenter !== 'function') return [...new Set(parts)].filter(part => part !== value)
  const segmenter = new Intl.Segmenter('ja', { granularity: 'word' })
  return [...new Set(parts.flatMap(chunk => [chunk, ...[...segmenter.segment(chunk)]
    .filter(entry => entry.isWordLike && japanese.test(entry.segment) && !/^[のをにがはとでへもや]$/.test(entry.segment))
    .map(entry => entry.segment)]))].filter(part => part !== value).slice(0, 8)
}

const suffixes = [
  ['ませんでした', ['る']], ['ました', ['る']],
  ['ません', ['る']], ['ます', ['る']], ['なかった', ['る']], ['ない', ['る']],
  ['って', ['う', 'つ', 'る']], ['った', ['う', 'つ', 'る']],
  ['いて', ['く']], ['いた', ['く']], ['いで', ['ぐ']], ['いだ', ['ぐ']],
  ['んで', ['む','ぶ','ぬ']], ['んだ', ['む','ぶ','ぬ']], ['して', ['す','する']], ['した', ['す','する']],
  ['かった', ['い']], ['くない', ['い']], ['くて',['い']], ['て',['る']], ['た',['る']],
]
const masuRows = Object.fromEntries([...('いきぎしちにびみり')].map((char, i) => [char, 'うくぐすつぬぶむる'[i]]))
const naiRows = Object.fromEntries([...('わかがさたなばまら')].map((char, i) => [char, 'うくぐすつぬぶむる'[i]]))

export function deinflect(value) {
  const forms = new Set()
  for (const [suffix, endings] of suffixes) {
    if (!value.endsWith(suffix) || value.length <= suffix.length) continue
    const stem = value.slice(0, -suffix.length)
    for (const ending of endings) forms.add(stem + ending)
    const table = /ま/.test(suffix) ? masuRows : /な/.test(suffix) ? naiRows : undefined
    if (table?.[stem.at(-1)]) forms.add(stem.slice(0,-1) + table[stem.at(-1)])
    if (stem.endsWith('し') && table === masuRows) forms.add(stem.slice(0,-1) + 'する')
  }
  if (/^(来|き)ました$/.test(value)) forms.add(value.startsWith('来') ? '来る' : 'くる')
  if (/^(行|い)っ[たて]$/.test(value)) forms.add(value.startsWith('行') ? '行く' : 'いく')
  return [...forms].filter(form => form !== value).slice(0, 14)
}

export function dictionaryShard(key) {
  let hash = 2166136261
  for (const char of key) hash = Math.imul(hash ^ char.codePointAt(0), 16777619)
  return ((hash >>> 0) % 256).toString(16).padStart(2, '0')
}

async function dictionaryJson(url, fetcher) {
  const response = await fetcher(url)
  if (!response.ok) throw new Error('Dictionary data unavailable')
  if (!url.endsWith('.gz')) return response.json()
  const bytes = await response.arrayBuffer()
  if (new Uint8Array(bytes)[0] !== 31) return JSON.parse(new TextDecoder().decode(bytes))
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
}

export function createDictionarySupplement(base, fetcher = globalThis.fetch) {
  const files = new Map()
  const get = (name, parse) => {
    if (!files.has(name)) files.set(name, dictionaryJson(base + name + '.json.gz', fetcher).then(parse)
      .catch(error => { files.delete(name); throw error }))
    return files.get(name)
  }
  return async () => {
    const [catalogs, editorial, wordnet] = await Promise.all([
      get('course-references', rows => Object.fromEntries(dictionaryLevels.map(level => [level,
        rows[level].map(([id, jp, kana, pos, alternativeSpellings]) => ({ id, jp, kana, pos, alternativeSpellings, kind: 'vocabulary' }))]))),
      get('editorial-vi', rows => new Map(rows.map(([jp, kana, vi]) => [identity({ jp, kana }), vi]))),
      get('wordnet-vi', rows => rows),
    ])
    return { catalogs, editorial, wordnet }
  }
}

export function createJMdict(base, fetcher = globalThis.fetch) {
  const cache = new Map()
  let manifest
  function shard(name) {
    if (!cache.has(name)) {
      const entry = dictionaryJson(base + name + '.gz', fetcher).catch(error => { cache.delete(name); throw error })
      cache.set(name, entry)
      if (cache.size > 12) cache.delete(cache.keys().next().value)
    }
    const entry = cache.get(name)
    cache.delete(name)
    cache.set(name, entry)
    return entry
  }
  return async key => {
    manifest ??= dictionaryJson(base + 'manifest.json', fetcher).catch(error => { manifest = undefined; throw error })
    const [[index, entries], metadata] = await Promise.all([shard(dictionaryShard(key)), manifest])
    return (Object.hasOwn(index, key) ? index[key] : []).map(id => entries[id])
      .sort((a,b) => Number(b[1]) - Number(a[1])).flatMap(row => jmResults(row,key,metadata.tags)).slice(0, 40)
  }
}

const fits = (limit, value) => limit.includes('*') || limit.includes(value)
function jmResults([id, common, spellings, readings, senses], key, tags) {
  const exactSpellings = spellings.filter(word => dictionaryKey(word) === key)
  const exactReading = readings.some(([reading]) => dictionaryKey(reading) === key)
  return readings.flatMap(([kana, allowed]) => {
    const forms = exactSpellings.length ? exactSpellings : exactReading && dictionaryKey(kana) === key ? spellings.length ? spellings : [kana] : []
    return forms.filter(jp => !spellings.length || fits(allowed,jp)).map(jp => ({
      jp, kana, common, refs: [], vi: [],
      senses: senses.flatMap(([pos, kanji, readings, en], ordinal) => fits(kanji,jp) && fits(readings,kana) && en.length
        ? [{ id: 'jm-' + id + '-' + ordinal, pos: pos.map(tag => tags[tag] ?? tag).join(' / '), en }] : []),
    })).filter(entry => entry.senses.length)
  })
}

const installedIndexes = new WeakMap()
function installedMatches(key, catalogs) {
  if (!installedIndexes.has(catalogs)) {
    const index = new Map()
    for (const level of dictionaryLevels) {
      for (const item of catalogs[level] ?? []) {
        if (item.kind !== 'vocabulary' || item.replacedBy) continue
        const forms = new Set([item.jp, item.kana, item.suruForm, item.suruKana,
          ...(item.alternativeSpellings ?? [])].map(dictionaryKey).filter(Boolean))
        const entry = { jp:item.jp, kana:item.kana ?? '', pos:item.pos ?? '', vi:item.vi ?? '', en:item.en ?? '',
          ref:{ level, id:item.id } }
        for (const form of forms) {
          if (!index.has(form)) index.set(form, [])
          index.get(form).push(entry)
        }
      }
    }
    installedIndexes.set(catalogs,index)
  }
  return installedIndexes.get(catalogs).get(key) ?? []
}

function partClass(pos) {
  if (/(?:形容動詞|ナ形容詞|na-adjective|adjectival noun)/i.test(pos)) return 'na'
  if (/(?:形容詞|i-adjective)/i.test(pos)) return 'adjective'
  if (/(?:動詞|\bverb\b)/i.test(pos)) return 'verb'
  if (/(?:副詞|adverb)/i.test(pos)) return 'adverb'
  if (/(?:名詞|noun)/i.test(pos)) return 'noun'
  return ''
}

const identity = entry => JSON.stringify([dictionaryKey(entry.jp),dictionaryKey(entry.kana)])
const meaningKey = meaning => String(meaning ?? '').normalize('NFKC').toLowerCase().replace(/[\s.,;:!?。]+/g, '')

export function mergeDictionaryResults(local, external) {
  const groups = new Map()
  for (const entry of local) {
    const key = identity(entry)
    const variants = groups.get(key) ?? []
    const compatible = variants.find(group => entry.vi && meaningKey(group.vi[0]) === meaningKey(entry.vi)
      || entry.en && group.kitsuneEnglish && meaningKey(entry.en) === meaningKey(group.kitsuneEnglish))
    if (compatible) {
      compatible.refs.push(entry.ref)
      if (entry.vi && !compatible.vi.includes(entry.vi)) compatible.vi.push(entry.vi)
      continue
    }
    variants.push({ jp:entry.jp,kana:entry.kana,vi:entry.vi ? [entry.vi] : [],pos:entry.pos,refs:[entry.ref],
      kitsuneEnglish:entry.en,senses:[],homograph:entry.ref.level + ':' + entry.ref.id })
    groups.set(key, variants)
  }
  const seenExternal = new Set()
  for (const entry of external) {
    const signature = JSON.stringify([identity(entry), entry.senses.map(sense => [sense.pos, sense.en.map(meaningKey).sort()]).map(JSON.stringify).sort()])
    if (seenExternal.has(signature)) continue
    seenExternal.add(signature)
    const key = identity(entry)
    const variants = groups.get(key)
    if (!variants) {
      groups.set(key,[{ ...entry, homograph:entry.senses[0].id }])
      continue
    }
    const linked = variants.filter(group => group.refs.length)
    const separate = []
    for (const sense of entry.senses) {
      const candidates = linked.filter(group => !partClass(group.pos) || !partClass(sense.pos)
        || partClass(group.pos) === partClass(sense.pos))
      const exact = candidates.filter(group => sense.en.some(gloss =>
        group.kitsuneEnglish && meaningKey(group.kitsuneEnglish).includes(meaningKey(gloss))))
      const group = exact.length === 1 ? exact[0] : candidates.length === 1 ? candidates[0] : undefined
      if (!group) separate.push(sense)
      else if (!group.senses.some(existing => existing.id === sense.id)) group.senses.push(sense)
    }
    if (separate.length && !variants.some(group => group.homograph === separate[0].id)) {
      variants.push({ ...entry, senses: separate, homograph: separate[0].id })
    }
  }
  return [...groups.values()].flat().slice(0, 12)
}

export async function lookupDictionary(text, catalogs, lookup, loadSupplement) {
  const query = dictionarySelection(text)
  if (!query) return { type: 'ignored', entries: [] }
  let unavailable = false
  const supplement = await loadSupplement?.().catch(() => { unavailable = true })
  const find = async term => {
    const key = dictionaryKey(term)
    const external = await lookup(key).catch(() => { unavailable = true; return [] })
    const installed = installedMatches(key, catalogs)
    if (!supplement) return mergeDictionaryResults(installed, external)
    const publicEntries = installedMatches(key, supplement.catalogs)
    const combined = new Map(publicEntries.map(entry => [entry.ref.id, entry]))
    for (const entry of installed) combined.set(entry.ref.id, entry)
    const editorialFor = entry => supplement.editorial.get(identity(entry))
    const courseEntries = [...combined.values()].map(entry => ({
      ...entry, vi: entry.vi || editorialFor(entry) || '',
    }))
    const dictionaryEntries = external.map(entry => ({
      ...entry, vi: editorialFor(entry) ? [editorialFor(entry)] : [],
      senses: entry.senses.map(sense => ({
        ...sense, vi: Object.hasOwn(supplement.wordnet, entry.jp) ? supplement.wordnet[entry.jp][sense.id] : undefined,
      })),
    }))
    return mergeDictionaryResults(courseEntries, dictionaryEntries).map(entry => ({
      ...entry, vi: entry.vi.length ? entry.vi : [...new Set(entry.senses.flatMap(sense => sense.vi ?? []))],
    }))
  }
  const exact = await find(query)
  if (exact.length) return { type:'exact',entries:exact,unavailable }
  const forms = []
  const seenForms = new Set()
  for (const form of (await Promise.all(deinflect(dictionaryKey(query)).map(find))).flat()) {
    const key = identity(form) + form.homograph
    if (seenForms.has(key)) continue
    seenForms.add(key); forms.push(form)
  }
  if (forms.length) return { type:'inflected',entries:forms.slice(0,12),unavailable }
  const words = (await Promise.all(dictionaryTokens(query).map(find))).flat()
  const seen = new Set()
  const entries = words.filter(word => {
    const key = identity(word) + word.homograph
    if (seen.has(key)) return false
    seen.add(key); return true
  }).slice(0,12)
  return { type:entries.length ? 'phrase' : 'empty',entries,unavailable }
}
