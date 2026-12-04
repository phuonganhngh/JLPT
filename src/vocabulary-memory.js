const words = new Map([
  ['促す', {
    reading: ['うな', 'がす'],
    meaning: 'Thúc giục ai làm gì hoặc thúc đẩy một việc tiến triển.',
    methods: ['sound', 'image'],
    sequence: [['うな', 'ja'], ['うなぎ', 'ja'], ['Thúc lươn bơi nhanh hơn', 'vi']],
    cue: 'Nghe うな thì nhớ con lươn. Hình dung bạn đang giục nó bơi về phía trước.',
    example: ['参加者に早めの申し込みを促す。', 'Thúc giục người tham gia đăng ký sớm.'],
  }],
  ['妨げる', {
    reading: ['さま', 'たげる'],
    meaning: 'Cản trở, làm cho việc gì đó khó tiếp tục hoặc khó thực hiện.',
    methods: ['sound', 'image'],
    sequence: [['さま', 'ja'], ['邪魔（じゃま）', 'ja'], ['Vật chắn ngang đường', 'vi']],
    cue: 'さま và じゃま gợi nhau qua âm ま. Hãy tưởng tượng một rào chắn chặn lối, khiến xe không thể đi tiếp.',
    example: ['騒音が集中を妨げる。', 'Tiếng ồn cản trở việc tập trung.'],
    entry: { id: 'v-memory-samatageru', han: 'PHƯƠNG', en: 'hinder, obstruct', pos: '動詞' },
  }],
  ['紛らわしい', {
    reading: ['まぎ', 'らわしい'],
    meaning: 'Dễ gây nhầm lẫn, khó phân biệt.',
    methods: ['multilingual', 'image'],
    sequence: [['まぎ', 'ja'], ['“Ma quỷ”', 'vi'], ['Hai con ma giống hệt nhau', 'vi']],
    cue: 'Dùng “ma quỷ” làm liên tưởng âm tự do cho まぎ. Hai con ma giống hệt nhau khiến bạn nhìn mãi vẫn không phân biệt được.',
    example: ['この二つの名前は紛らわしい。', 'Hai cái tên này dễ gây nhầm lẫn.'],
  }],
  ['容易', {
    reading: ['よう', 'い'],
    meaning: 'Dễ dàng, không đòi hỏi nhiều công sức.',
    methods: ['kanji', 'multilingual'],
    parts: [['容', 'よう', 'DUNG'], ['易', 'い', 'DỊ · dễ']],
    sequence: [['易', 'ja'], ['easy', 'en'], ['Dễ thực hiện', 'vi']],
    cue: 'Bám vào 易 để nhớ nghĩa “dễ”. “Easy” là liên tưởng theo nghĩa. Đọc liền よう＋い thành ようい.',
    example: ['この問題を解決するのは容易ではない。', 'Giải quyết vấn đề này không dễ.'],
  }],
  ['余地', {
    reading: ['よ', 'ち'],
    meaning: 'Khoảng trống hoặc khả năng còn lại để làm gì đó.',
    methods: ['kanji', 'image'],
    parts: [['余', 'よ', 'DƯ · còn lại'], ['地', 'ち', 'ĐỊA · đất']],
    diagram: 'remaining',
    cue: 'Đất còn dư → còn chỗ → vẫn có thể làm thêm hoặc cải thiện.',
    example: ['まだ改善の余地がある。', 'Vẫn còn khả năng cải thiện.'],
  }],
  ['見込む', {
    reading: ['み', 'こむ'],
    meaning: 'Dự kiến một kết quả hoặc một con số có thể xảy ra.',
    methods: ['composition', 'image'],
    parts: [['見', 'み', 'Nhìn · 見る'], ['込む', 'こむ', 'Vào sâu, vào bên trong']],
    sequence: [['現在', 'ja', 'Hiện tại'], ['未来', 'ja', 'Kết quả tương lai']],
    cue: 'Hình dung từ hiện tại bạn nhìn sâu về phía trước để ước lượng kết quả. Đây là hình ảnh để nhớ nghĩa “dự kiến”.',
    example: ['来月は売上の増加を見込んでいる。', 'Dự kiến doanh thu sẽ tăng trong tháng tới.'],
    entry: { id: 'v-memory-mikomu', han: 'KIẾN', en: 'expect, anticipate, forecast', pos: '動詞' },
  }],
])

export function vocabularyMemory(item) {
  if (item?.kind !== 'vocabulary') return
  for (const spelling of [item.jp, ...(item.alternativeSpellings ?? [])]) {
    const memory = words.get(spelling)
    if (memory && memory.reading.join('') === item.kana) return memory
  }
}

// Supply the two examples missing from the N1 course. If a later pack has
// the same headword and reading, the supplemental ID still resolves to it.
export function supplementalVocabulary(items) {
  return Array.from(words).flatMap(([jp, memory]) => {
    if (!memory.entry) return []
    const kana = memory.reading.join('')
    const existing = items.find(item => item.kind === 'vocabulary' && !item.replacedBy &&
      item.kana === kana && (item.jp === jp || item.alternativeSpellings?.includes(jp)))
    if (existing?.id === memory.entry.id) return []
    return [{
      ...memory.entry, kind: 'vocabulary', jp, kana, vi: memory.meaning, domains: [],
      sources: [{ location: 'Kitsune · 語彙補足' }],
      ...(existing && { replacedBy: existing.id }),
    }]
  })
}
