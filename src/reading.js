import { grammarDetectionRules } from './curriculum.js'

const segmenter = new Intl.Segmenter('ja', { granularity: 'word' })

export function analyse(text, items) {
  const vocabulary = new Map()
  for (const item of items.filter(value => value.kind === 'vocabulary')) {
    const key = item.jp.normalize('NFC')
    const candidates = vocabulary.get(key) ?? []
    candidates.push(item.id)
    vocabulary.set(key, candidates)
  }
  const tokens = [...segmenter.segment(text)].filter(token => token.isWordLike && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(token.segment))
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
      vocabularyMatches.push({ start: position, end: finish, ids, kind: 'vocabulary' })
      if (ids.length === 1) coveredTokens += end - start + 1
      start = end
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
    const [{ getDocument, GlobalWorkerOptions }, { default: worker }] = await Promise.all([
      import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
    GlobalWorkerOptions.workerSrc = worker
    const pdf = await getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise
    try {
      const pages = []
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n)
        const content = await page.getTextContent()
        pages.push(content.items.map(item => item.str ? item.str + (item.hasEOL ? '\n' : '') : '').join(''))
      }
      return pages.join('\n\n')
    } finally {
      await pdf.destroy()
    }
  }
  throw new Error('Chọn tệp TXT, PDF có lớp chữ hoặc DOCX.')
}
