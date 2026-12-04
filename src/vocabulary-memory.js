import { lessonVocabularyMemory } from './lesson-vocabulary-memory.js'

const acceptanceWords = ['促す', '余地', '見込む', '紛らわしい', '敢えて', '概ね']
const variants = new Map([['あえて', '敢えて'], ['おおむね', '概ね']])

const words = new Map([
  ['収益', {
    reading: ['しゅう', 'えき'],
    meaning: 'Khoản thu từ hoạt động kinh doanh, trước khi trừ chi phí.',
    methods: ['sound'],
    sequence: [['収入（しゅうにゅう）', 'ja', 'Lấy đầu しゅう'], ['利益（りえき）', 'ja', 'Lấy đuôi えき']],
    diagram: 'revenue',
    cue: 'Đầu 収入 + đuôi 利益 → しゅう・えき.',
    example: ['広告から収益を得る。', 'Thu được doanh thu từ quảng cáo.'],
  }],
  ['徒歩', {
    reading: ['と', 'ほ'],
    meaning: 'Đi bộ, đi bằng chân.',
    methods: ['multilingual', 'image'],
    sequence: [['と・ほ', 'ja'], ['“Tô phở”', 'vi'], ['Đi bộ ra đầu ngõ ăn phở', 'vi']],
    cue: 'Quán phở ngay đầu ngõ, xỏ dép đi bộ ra ăn.',
    note: '“Tô phở” chỉ gợi âm gần đúng. Đọc hai nhịp ngắn と・ほ.',
    example: ['駅からホテルまで徒歩で10分です。', 'Từ ga đến khách sạn đi bộ mất mười phút.'],
  }],
  ['反応', {
    reading: ['はん', 'のう'],
    meaning: 'Phản ứng trước một lời nói, sự việc hoặc tác động.',
    methods: ['sound', 'image'],
    sequence: [['反対（はんたい）', 'ja', 'Lấy âm đầu はん'], ['脳（のう）', 'ja', 'Não. Lấy âm のう']],
    cue: 'Nghe “Mai học lúc 5 giờ sáng!”, bộ não ngái ngủ bật dậy hét 「反対！」.',
    note: 'Ghép âm はん＋のう để nhớ cách đọc.',
    example: ['新しい広告に対する顧客の反応を見る。', 'Xem phản ứng của khách hàng đối với quảng cáo mới.'],
  }],
  ['促す', {
    reading: ['うな', 'がす'],
    meaning: 'Thúc giục ai làm gì hoặc thúc đẩy một việc tiến triển.',
    methods: ['sound', 'image'],
    sequence: [['うな', 'ja'], ['うなぎ', 'ja', 'Con lươn'], ['Bơi nhanh lên!', 'vi']],
    diagram: 'eel',
    cue: 'Thúc con lươn bơi nhanh hơn → thúc đẩy.',
    note: 'うなぎ chỉ dùng để gợi âm うな.',
    example: ['参加者に早めの申し込みを促す。', 'Thúc giục người tham gia đăng ký sớm.'],
  }],
  ['紛らわしい', {
    reading: ['まぎ', 'らわしい'],
    meaning: 'Dễ gây nhầm lẫn, khó phân biệt.',
    methods: ['kanji', 'image'],
    parts: [['糸', '', 'Sợi chỉ'], ['紛', 'まぎ', 'Gợi cảnh chỉ rối']],
    diagram: 'threads',
    cue: 'Chỉ rối vào nhau, khó lần ra sợi nào là sợi nào → dễ nhầm.',
    note: 'Chỉ rối là liên tưởng theo hình chữ.',
    example: ['この二つの名前は紛らわしい。', 'Hai cái tên này dễ gây nhầm lẫn.'],
  }],
  ['容易', {
    reading: ['よう', 'い'],
    meaning: 'Dễ dàng, không đòi hỏi nhiều công sức.',
    methods: ['kanji', 'multilingual'],
    parts: [['容', 'よう', 'DUNG'], ['易', 'い', 'DỊ · dễ']],
    sequence: [['易', 'ja'], ['easy', 'en'], ['Dễ thực hiện', 'vi']],
    cue: 'Gặp 易, nghĩ “easy” → dễ thực hiện.',
    note: '“Easy” gợi nghĩa. Cách đọc là ようい.',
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
    meaning: 'Dự kiến một kết quả hoặc con số trong tương lai.',
    methods: ['composition', 'image'],
    parts: [['見', 'み', 'Nhìn'], ['込む', 'こむ', 'Vào sâu']],
    diagram: 'forecast',
    cue: 'Từ hiện tại, nhìn sâu vào tương lai → dự kiến.',
    note: 'Đây là hình ảnh gợi nhớ cho nghĩa “dự kiến”.',
    example: ['来月は売上の増加を見込んでいる。', 'Dự kiến doanh thu sẽ tăng vào tháng tới.'],
  }],
  ['敢えて', {
    reading: ['あ', 'えて'],
    meaning: 'Chủ động chọn làm một việc dù biết khó, có rủi ro hoặc dễ gây phản đối.',
    methods: ['kanji', 'image'],
    parts: [['敢', '', 'DÁM · can đảm']],
    diagram: 'choice',
    cue: 'Thấy dốc cao, vẫn tự chọn đường dốc.',
    example: ['時間がかかると分かっていても、あえて難しい方法を選んだ。', 'Dù biết sẽ mất thời gian, tôi vẫn chủ động chọn cách khó.'],
  }],
  ['概ね', {
    reading: ['おお', 'むね'],
    meaning: 'Nhìn chung, đại thể.',
    methods: ['kanji', 'image'],
    parts: [['概', '', 'KHÁI · như trong “khái quát”']],
    diagram: 'overview',
    cue: 'Lùi ra xa để thấy cả bức tranh → nhìn chung.',
    example: ['計画は概ね順調に進んでいる。', 'Nhìn chung, kế hoạch đang tiến triển thuận lợi.'],
  }],
])

export const illustratedMemoryExamples = acceptanceWords.map(word => ({ word, ...words.get(word) }))

export function memorySpelling(item) {
  return item.kind === 'vocabulary' ? variants.get(item.jp) : undefined
}

export function vocabularyMemory(item) {
  if (item?.kind !== 'vocabulary') return
  for (const spelling of [item.jp, memorySpelling(item), ...(item.alternativeSpellings ?? [])]) {
    const memory = words.get(spelling) ?? lessonVocabularyMemory.get(spelling)
    if (memory && memory.reading.join('') === item.kana) return memory
  }
}
