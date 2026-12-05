// Editorial additions for existing vocabulary. Alignment is defined explicitly so a
// changed sound cannot be shown as an exact match unless the text marks it as such.
export const adaptiveVocabularyMemory = new Map([
  ['生じる', {
    reading: ['しょう', 'じる'],
    meaning: 'Phát sinh, nảy sinh.',
    methods: ['kanji', 'sharedReading'],
    parts: [['生', 'しょう', 'Sinh ra, nảy sinh']],
    visual: { kind: 'shape', type: 'sprout', glyph: '生', label: 'Mẹo liên tưởng: cây mọc lên từ đất, gợi sự nảy sinh' },
    links: [
      { word: ['一', '生', ''], kana: ['いっ', 'しょう', ''], meaning: 'Cả cuộc đời' },
    ],
    note: 'Hình mầm cây là liên tưởng để nhớ chữ 生.',
    collocation: ['問題が生じる', 'もんだいがしょうじる', 'Vấn đề phát sinh.'],
  }],
  ['衝突', {
    reading: ['しょう', 'とつ'],
    methods: ['image', 'sharedReading'],
    senses: [
      { phrase: '車同士の衝突', meaning: 'Hai xe va vào nhau.', visual: { type: 'collision', label: 'Hai vật cùng tiến về một điểm rồi va vào nhau' } },
      { phrase: '意見の衝突', meaning: 'Hai ý kiến đối lập, xung đột.', visual: { type: 'disagreement', label: 'Hai lời nói trái chiều, một bên đồng ý và một bên phản đối' } },
    ],
    links: [
      { word: ['', '衝', '撃'], kana: ['', 'しょう', 'げき'], meaning: 'Cú sốc, tác động mạnh' },
      { word: ['', '突', '然'], kana: ['', 'とつ', 'ぜん'], meaning: 'Đột nhiên' },
    ],
  }],
  ['維持', {
    reading: ['い', 'じ'], methods: ['kanji', 'sharedReading'],
    parts: [['維', 'い', 'Giữ, duy trì'], ['持', 'じ', 'Giữ']],
    links: [{ word: ['支', '持', ''], kana: ['し', 'じ', ''], meaning: 'Ủng hộ' }],
    cue: 'Trong 品質を維持する, giữ chất lượng ở mức đang có.',
  }],
  ['支持', {
    reading: ['し', 'じ'], methods: ['kanji', 'sharedReading'],
    parts: [['支', 'し', 'Chống đỡ, ủng hộ'], ['持', 'じ', 'Giữ']],
    links: [{ word: ['維', '持', ''], kana: ['い', 'じ', ''], meaning: 'Duy trì' }],
    cue: 'Trong 提案を支持する, người nói đứng về phía đề xuất.',
  }],
  ['鋭い', {
    reading: ['するど', 'い'], methods: ['kanji', 'image'],
    parts: [['鋭', 'するど', '金 ở bên trái, 兑 ở bên phải']],
    diagram: 'sharp-dull',
    cue: 'Nhớ mũi dao nhọn, rồi liên hệ nhận xét sắc bén như trong 鋭い指摘.',
  }],
  ['鈍い', {
    reading: ['にぶ', 'い'], methods: ['kanji', 'image'],
    parts: [['鈍', 'にぶ', '金 ở bên trái, 屯 ở bên phải']],
    diagram: 'sharp-dull',
    cue: 'Nét dưới của 屯 cong, gợi đầu tù. 反応が鈍い nói về phản ứng chậm.',
  }],
  ['用途', {
    reading: ['よう', 'と'], methods: ['kanji', 'sharedReading'],
    parts: [['用', 'よう', 'Dùng'], ['途', 'と', 'Đường, hướng']],
    links: [
      { word: ['利', '用', ''], kana: ['り', 'よう', ''], meaning: 'Sử dụng' },
      { word: ['', '途', '中'], kana: ['', 'と', 'ちゅう'], meaning: 'Giữa đường, giữa chừng' },
    ],
    cue: 'Nhìn thứ đang cầm và hỏi dùng vào việc gì. Việc đó là 用途.',
  }],
  ['現象', {
    reading: ['げん', 'しょう'], methods: ['kanji', 'sharedReading'],
    parts: [['現', 'げん', 'Xuất hiện'], ['象', 'しょう', 'Hình trạng có thể quan sát']],
    links: [
      { word: ['出', '現', ''], kana: ['しゅつ', 'げん', ''], meaning: 'Xuất hiện' },
      { word: ['印', '象', ''], kana: ['いん', 'しょう', ''], meaning: 'Ấn tượng' },
    ],
    cue: 'Một việc xuất hiện và có thể quan sát được, chẳng hạn khách thường đặt phòng cùng khung giờ.',
  }],
  ['卑怯', {
    reading: ['ひ', 'きょう'], methods: ['kanji'],
    parts: [['卑', 'ひ', 'Thấp hèn'], ['怯', 'きょう', 'Rụt sợ. Có 忄 ở bên trái.']],
    cue: '卑怯な手 gợi một thủ đoạn hèn hạ, thiếu công bằng.',
  }],
])
