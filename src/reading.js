import { grammarDetectionRules } from './curriculum.js'

const segmenter = new Intl.Segmenter('ja', { granularity: 'word' })
const checkedSuru = new Set(['分析', '改善', '削減', '宣伝', '促進', '育成', '異動', '勤務', '適応', '継続', '繁盛', '雇用'])
const suruForms = ['する', 'した', 'しない', 'しなかった', 'します', 'しました', 'しません', 'して', 'している', 'していた',
  'される', 'された', 'されて', 'されない', 'させる', 'させた', 'させて', 'させない', 'できる', 'できた', 'できない']
  .sort((a, b) => b.length - a.length)

export function analyse(text, items) {
  const vocabulary = new Map()
  const suruStems = new Set()
  for (const item of items.filter(value => value.kind === 'vocabulary')) {
    const key = item.jp.normalize('NFC')
    const spellings = new Set([key, ...(item.alternativeSpellings ?? []).map(spelling => spelling.normalize('NFC'))])
    for (const spelling of spellings) {
      const candidates = vocabulary.get(spelling) ?? []
      candidates.push(item.id)
      vocabulary.set(spelling, candidates)
    }
    if (item.suruForm || item.pos === 'する動詞' || checkedSuru.has(key)) suruStems.add(key)
  }
  const tokens = [...segmenter.segment(text)].filter(token => token.isWordLike && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(token.segment))
  const tokenEnds = new Map(tokens.map((token, index) => [token.index + token.segment.length, index]))
  const vocabularyMatches = []
  const grammarMatches = []
  let coveredTokens = 0
  for (let start = 0; start < tokens.length; start++) {
    const position = tokens[start].index
    for (let end = Math.min(tokens.length - 1, start + 5); end >= start; end--) {
      const finish = tokens[end].index + tokens[end].segment.length
      const span = text.slice(position, finish).normalize('NFC')
      const ids = vocabulary.get(span)
      if (!ids) continue
      const suffix = ids.length === 1 && suruStems.has(span)
        ? suruForms.find(form => text.startsWith(form, finish) && tokenEnds.has(finish + form.length)) : undefined
      const matchEnd = finish + (suffix?.length ?? 0)
      const lastToken = tokenEnds.get(matchEnd)
      vocabularyMatches.push({ start: position, end: matchEnd, ids, kind: 'vocabulary' })
      if (ids.length === 1) coveredTokens += lastToken - start + 1
      start = lastToken
      break
    }
  }
  for (const item of items.filter(value => value.kind === 'grammar' && Object.hasOwn(grammarDetectionRules, value.jp))) {
    const rule = grammarDetectionRules[item.jp]
    for (const match of text.matchAll(rule)) {
      grammarMatches.push({ start: match.index, end: match.index + match[0].length, ids: [item.id], kind: 'grammar' })
    }
  }
  return { tokens: tokens.length, coveredTokens, vocabularyMatches, grammarMatches }
}

export async function extractFile(file) {
  const extension = file.name.split('.').pop().toLowerCase()
  if (file.size > 20 * 1024 * 1024) throw new Error('Hãy chọn tệp nhỏ hơn 20 MB.')
  if (extension === 'txt') return file.text()
  if (extension === 'docx') {
    const { extractRawText } = await import('mammoth/mammoth.browser.js')
    const result = await extractRawText({ arrayBuffer: await file.arrayBuffer() })
    return result.value
  }
  if (extension === 'pdf') {
    const loadingTask = await loadReadingPdf(await file.arrayBuffer())
    try {
      const pdf = await loadingTask.promise
      const pages = []
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n)
        const content = await page.getTextContent()
        pages.push(content.items.map(item => item.str ? item.str + (item.hasEOL ? '\n' : '') : '').join(''))
      }
      return pages.join('\n\n')
    } finally {
      await loadingTask.destroy()
    }
  }
  throw new Error('Chọn tệp TXT, PDF có lớp chữ hoặc DOCX.')
}

export async function loadReadingPdf(data) {
  // Keep rendering compatible with browsers without newer Map methods.
  const [{ getDocument, GlobalWorkerOptions }, { default: worker }] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  GlobalWorkerOptions.workerSrc = worker
  return getDocument({ data })
}
