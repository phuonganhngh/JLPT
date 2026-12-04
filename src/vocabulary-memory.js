import { lessonVocabularyMemory } from './lesson-vocabulary-memory.js'

const words = new Map([
  ['収益', {
    reading: ['しゅう', 'えき'],
    meaning: 'Khoản thu tạo ra từ hoạt động kinh doanh. Trong kế toán, đây là khoản thu trước khi trừ chi phí.',
    methods: ['sound'],
    sequence: [['収入（しゅうにゅう）', 'ja', 'Thu nhập. Lấy âm đầu しゅう.'], ['利益（りえき）', 'ja', 'Lợi nhuận. Lấy âm cuối えき.']],
    cue: 'Lấy đầu của 収入, lấy đuôi của 利益 để nhớ しゅう・えき. Nhìn sổ quán, bán được 3.000 yên là 収益. Trừ 2.000 yên chi phí, còn 1.000 yên là 利益.',
    example: ['広告から収益を得る。', 'Thu được doanh thu từ quảng cáo.'],
  }],
  ['徒歩', {
    reading: ['と', 'ほ'],
    meaning: 'Đi bộ, đi bằng chân.',
    methods: ['multilingual', 'image'],
    sequence: [['と・ほ', 'ja'], ['“Tô phở”', 'vi'], ['Đi bộ ra đầu ngõ ăn phở', 'vi']],
    cue: 'Thèm một tô phở, quán ngay đầu ngõ, xỏ dép đi bộ ra ăn. “Tô phở” chỉ gợi âm gần đúng. Đọc tiếng Nhật thành hai nhịp ngắn と・ほ.',
    example: ['駅からホテルまで徒歩で10分です。', 'Từ ga đến khách sạn đi bộ mất mười phút.'],
  }],
  ['反応', {
    reading: ['はん', 'のう'],
    meaning: 'Phản ứng trước một lời nói, sự việc hoặc tác động.',
    methods: ['sound', 'image'],
    sequence: [['反対（はんたい）', 'ja', 'Lấy âm đầu はん'], ['脳（のう）', 'ja', 'Não. Lấy âm のう']],
    cue: 'Nghe “Mai học lúc 5 giờ sáng nhé!”, bộ não đang ngái ngủ bật dậy hét 「反対！」. Vừa nghe 5 giờ, não đã phản ứng. Nhớ はん＋のう theo hai từ gợi âm ở trên.',
    example: ['新しい広告に対する顧客の反応を見る。', 'Xem phản ứng của khách hàng đối với quảng cáo mới.'],
  }],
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
