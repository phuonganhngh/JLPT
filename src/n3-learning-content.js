// Original N3 adventure study notes; not textbook transcriptions.
import enrichment from './n3-adventure-enrichment.json' with { type: 'json' }

const expansionVocabulary = new Map(enrichment.vocabulary.map(note => [note.label, note]))
const expansionGrammar = enrichment.grammar
export const horrorVocabulary = new Map([
  [
    "突然",
    {
      "kana": "とつぜん",
      "vi": "Đột nhiên",
      "cue": "Đang im lặng → tiếng chuông bật lên ngay → 突然. Từ này gợi cú chuyển bất ngờ.",
      "example": [
        "突然音が止まった。",
        "Âm thanh đột nhiên dừng lại."
      ],
      "usage": [
        [
          "突然の電話",
          "Cuộc gọi bất ngờ"
        ]
      ]
    }
  ],
  [
    "音",
    {
      "kana": "おと",
      "vi": "Âm thanh",
      "cue": "Nhớ 音が聞こえる: âm thanh lọt vào tai.",
      "example": [
        "廊下から音が聞こえた。",
        "Tôi nghe tiếng động từ hành lang."
      ],
      "usage": [
        [
          "音がする",
          "Có tiếng động"
        ]
      ]
    }
  ],
  [
    "先輩",
    {
      "kana": "せんぱい",
      "vi": "Người học hoặc gia nhập trước mình",
      "cue": "Cùng trường, 先輩 vào trước và 後輩 vào sau. 年上 chỉ cho biết ai hơn tuổi.",
      "example": [
        "先輩に相談した。",
        "Tôi hỏi ý kiến tiền bối."
      ],
      "usage": [
        [
          "学校の先輩",
          "Tiền bối ở trường"
        ]
      ]
    }
  ],
  [
    "後輩",
    {
      "kana": "こうはい",
      "vi": "Người học hoặc gia nhập sau mình",
      "cue": "Nhớ 後 là sau. Người gia nhập sau vẫn là 後輩 dù có thể lớn tuổi hơn mình.",
      "example": [
        "後輩と一緒に帰った。",
        "Tôi về cùng hậu bối."
      ],
      "usage": [
        [
          "後輩を助ける",
          "Giúp hậu bối"
        ]
      ]
    }
  ],
  [
    "相手",
    {
      "kana": "あいて",
      "vi": "Đối phương",
      "cue": "Hình dung người ở đầu bên kia cuộc gọi.",
      "example": [
        "電話の相手は誰だろう。",
        "Người ở đầu dây bên kia là ai nhỉ?"
      ],
      "usage": [
        [
          "相手の名前",
          "Tên đối phương"
        ]
      ]
    }
  ],
  [
    "友人",
    {
      "kana": "ゆうじん",
      "vi": "Bạn bè",
      "cue": "友 là bạn, 人 là người; không nhất thiết là bạn thân.",
      "example": [
        "友人から電話が来た。",
        "Tôi nhận cuộc gọi từ một người bạn."
      ],
      "usage": [
        [
          "友人に会う",
          "Gặp bạn"
        ]
      ]
    }
  ],
  [
    "生年月日",
    {
      "kana": "せいねんがっぴ",
      "vi": "Ngày tháng năm sinh",
      "cue": "生 + 年 + 月 + 日: sinh + năm + tháng + ngày.",
      "example": [
        "紙に生年月日を書いた。",
        "Tôi viết ngày tháng năm sinh lên giấy."
      ],
      "usage": [
        [
          "生年月日を確認する",
          "Xác nhận ngày tháng năm sinh"
        ]
      ]
    }
  ]
])
export const horrorGrammar = new Map([
  [
    "～はずだ",
    {
      "connection": "Thể thường + はずだ; Nの／ナ形容詞な + はずだ",
      "tip": "Có căn cứ để kỳ vọng; khác かもしれない chỉ khả năng.",
      "examples": [
        [
          "誰もいない",
          "はずだ",
          "。",
          "Đáng lẽ không có ai."
        ]
      ],
      "question": "電気を消したから、部屋は暗い（　）。",
      "choices": [
        "はずだ",
        "ふりをする"
      ],
      "answer": 0,
      "explanation": "Có căn cứ là đã tắt đèn."
    }
  ],
  [
    "～ふりをする",
    {
      "connection": "V thể thường + ふりをする; Nのふりをする",
      "tip": "Bề ngoài khác sự thật.",
      "examples": [
        [
          "寝ている",
          "ふりをした",
          "。",
          "Tôi giả vờ ngủ."
        ]
      ],
      "question": "起きていたが、寝ている（　）。",
      "choices": [
        "ふりをした",
        "はずだ"
      ],
      "answer": 0,
      "explanation": "Thực tế đang thức nhưng giả vờ ngủ."
    }
  ],
  [
    "～出す",
    {
      "connection": "V bỏ ます + 出す",
      "tip": "Nhấn mạnh sự khởi phát, thường đột ngột; 始める trung tính hơn.",
      "examples": [
        [
          "急に笑い",
          "出した",
          "。",
          "Đột nhiên bật cười."
        ]
      ],
      "question": "静かだった子が急に泣き（　）。",
      "choices": [
        "出した",
        "だらけ"
      ],
      "answer": 0,
      "explanation": "泣き出す là bật khóc."
    }
  ],
  [
    "～たまま",
    {
      "connection": "Vた／Vない + まま",
      "tip": "Trạng thái giữ nguyên khi hành động khác xảy ra.",
      "examples": [
        [
          "窓を開けた",
          "まま",
          "出かけた。",
          "Ra ngoài mà vẫn để cửa sổ mở."
        ]
      ],
      "question": "靴を履いた（　）、部屋に入った。",
      "choices": [
        "まま",
        "ふり"
      ],
      "answer": 0,
      "explanation": "Giày vẫn đang được mang."
    }
  ],
  [
    "～始める",
    {
      "connection": "V bỏ ます + 始める",
      "tip": "Bắt đầu hành động, không nhất thiết đột ngột.",
      "examples": [
        [
          "本を読み",
          "始めた",
          "。",
          "Tôi bắt đầu đọc sách."
        ]
      ],
      "question": "毎日少しずつ本を読み（　）。",
      "choices": [
        "始めた",
        "だらけ"
      ],
      "answer": 0,
      "explanation": "読み始める là bắt đầu đọc."
    }
  ],
  [
    "～て初めて",
    {
      "connection": "Vて + 初めて",
      "tip": "Chỉ sau trải nghiệm đó mới nhận ra hoặc có kết quả.",
      "examples": [
        [
          "地図を見",
          "て初めて",
          "場所が分かった。",
          "Chỉ sau khi xem bản đồ mới biết vị trí."
        ]
      ],
      "question": "実際に行って（　）、広さが分かった。",
      "choices": [
        "初めて",
        "だらけ"
      ],
      "answer": 0,
      "explanation": "Trải nghiệm thực tế dẫn đến nhận thức."
    }
  ],
  [
    "～だらけ",
    {
      "connection": "N + だらけ",
      "tip": "Đầy thứ gì, thường không mong muốn; いっぱい trung tính hơn.",
      "examples": [
        [
          "部屋はほこり",
          "だらけ",
          "だった。",
          "Phòng đầy bụi."
        ]
      ],
      "question": "転んで服が泥（　）になった。",
      "choices": [
        "だらけ",
        "はず"
      ],
      "answer": 0,
      "explanation": "泥だらけ là đầy bùn."
    }
  ]
])

const vocabularyMetadata = {
  '突然': ['suddenly','副詞',['音','鳴る']],
  '音': ['sound','名詞',['突然','鳴る','叫ぶ']],
  '先輩': ['senior','名詞',['後輩','年上','目上']],
  '後輩': ['junior','名詞',['先輩','年上','目上']],
  '相手': ['other party','名詞',['友人','知り合い','仲間']],
  '友人': ['friend','名詞',['知り合い','仲間','親友']],
  '生年月日': ['date of birth','名詞',['誕生','出身']],
}
export function n3VocabularyStudy(item) {
  if (!item?.id?.startsWith('v-n3-') || item.kind !== 'vocabulary') return
  const note = horrorVocabulary.get(item.jp)
  const metadata = vocabularyMetadata[item.jp]
  if (!note || !metadata || item.kana !== note.kana) {
    const extra = expansionVocabulary.get(item.jp)
    // Keep the catalog's verified reading; do not attach a note to a homograph of a different reading.
    if (!extra || !extra.readingCandidates.includes(item.kana)) return
    const { en, pos, related, contrast, cue, example, usage, vi } = extra
    return { kana: item.kana, vi, en, pos, related, contrast, cue, example, usage,
      memory: { reading: [item.kana], method: 'collocation', cue, example, collocation: [usage[0][0], '', usage[0][1]] } }
  }
  const [en, pos, related] = metadata
  return { ...note, en, pos, related, contrast: vocabularyContrast[item.jp], memory: { reading: [note.kana], method: 'collocation', cue: note.cue, example: note.example, collocation: [note.usage[0][0], '', note.usage[0][1]] } }
}
const vocabularyContrast = {
  '突然': '突然 diễn tả sự việc xảy ra bất ngờ. Trong 突然音がした, 音 là tiếng động xuất hiện.',
  '音': '音 dùng cho âm thanh nói chung. 声 chỉ tiếng nói, tiếng kêu hoặc giọng của người và động vật.',
  '先輩': '先輩 và 後輩 dựa vào thứ tự gia nhập. 年上 dựa vào tuổi, còn 目上 dựa vào vai vế.',
  '後輩': '後輩 vào sau, 先輩 vào trước. Hai từ dùng khi những người đó cùng trường, công ty hoặc nhóm.',
  '相手': '相手 là người ở phía bên kia một cuộc trao đổi. 友人 là người có quan hệ bạn bè.',
  '友人': '友人 là bạn, với sắc thái trang trọng hơn 友達. 知り合い là người quen.',
  '生年月日': '生年月日 gồm cả năm sinh. 誕生日 thường dùng khi nói đến ngày sinh nhật.',
}
const grammarForms = new Map([
  ['～たまま','Ｖたまま'], ['～出す','V ます＋出す'], ['～始める','V ます＋はじめる'],
  ['～て初めて','V てはじめて'], ['～だらけ','N+だらけ'],
])
const normalize = value => value.normalize('NFKC').replace(/[~〜\s]/gu,'')
export function n3GrammarStudy(item) {
  if (!item?.id?.startsWith('g-n3-') || item.kind !== 'grammar') return
  const matches = [...horrorGrammar].filter(([label]) => normalize(grammarForms.get(label) ?? label) === normalize(item.jp))
  if (matches.length === 1) {
    const [label, note] = matches[0]
    return { ...note, aliases: [label], note: note.connection }
  }
  if (matches.length !== 0) return
  // Only attach to exact, normalized forms. Extra source forms/IDs need the unlocked catalog audit.
  const extraMatches = expansionGrammar.filter(entry =>
    normalize(entry.sourceForm ?? entry.label) === normalize(item.jp))
  if (extraMatches.length !== 1) return
  const { label, connection, tip, examples, question, choices, answer, explanation, en, vi } = extraMatches[0]
  return { connection, tip, examples, question, choices, answer, explanation, en, vi,
    aliases: [label], note: connection }
}

// These original items use the normal course schema. Add them only after the hosted N3 pack is installed.
const originals = [
  { id: 'v-n3-original-totsuzen', kind: 'vocabulary', jp: '突然', kana: 'とつぜん', en: 'suddenly', pos: '副詞', vi: 'đột ngột, bất ngờ' },
  { id: 'v-n3-original-oto', kind: 'vocabulary', jp: '音', kana: 'おと', en: 'sound', pos: '名詞', vi: 'âm thanh, tiếng động' },
  { id: 'g-n3-original-hazu-da', kind: 'grammar', jp: '～はずだ', en: 'should; be expected to', vi: 'theo căn cứ hiện có thì đáng lẽ, lẽ ra phải như vậy' },
].map(item => ({ ...item, sources: [{ location: 'Kitsune · オリジナル学習資料' }] }))

export function installN3HorrorOriginals(pack) {
  if (pack?.datasetId !== 'kitsune-n3' || pack.level !== 'N3') return false
  const existing = new Set(pack.items.map(item => item.kind + ':' + normalize(item.jp)))
  const missing = originals.filter(item => !existing.has(item.kind + ':' + normalize(item.jp))
    && !pack.items.some(entry => entry.id === item.id))
  if (missing.length) pack.items = [...pack.items, ...missing]
  return Boolean(missing.length)
}
