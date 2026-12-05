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
])
