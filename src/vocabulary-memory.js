import { lessonVocabularyMemory } from './lesson-vocabulary-memory.js'

const words = new Map([
  ['促す', {
    reading: ['うな', 'がす'],
    meaning: 'Thúc giục ai làm gì hoặc thúc đẩy một việc tiến triển.',
    methods: ['sound', 'image'],
    sequence: [['うな', 'ja'], ['うなぎ', 'ja'], ['Thúc lươn bơi nhanh hơn', 'vi']],
    cue: 'Nghe うな thì nhớ con lươn. Hình dung bạn đang giục nó bơi về phía trước.',
    example: ['参加者に早めの申し込みを促す。', 'Thúc giục người tham gia đăng ký sớm.'],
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
])

export function vocabularyMemory(item) {
  if (item?.kind !== 'vocabulary') return
  for (const spelling of [item.jp, ...(item.alternativeSpellings ?? [])]) {
    const memory = words.get(spelling) ?? lessonVocabularyMemory.get(spelling)
    if (memory && memory.reading.join('') === item.kana) return memory
  }
}
