// Original N3 adventure study notes; not textbook transcriptions.
import enrichment from './n3-adventure-enrichment.json' with { type: 'json' }

import library from './n3-library-enrichment.json' with { type: 'json' }
const libraryVocabulary = new Map(library.vocabulary.map(note => [note.id, note]))
const libraryGrammar = new Map(library.grammar.map(note => [note.id, note]))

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
        ],
        [
          "突然の出来事",
          "Sự việc bất ngờ"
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
        ],
        [
          "音が止まる",
          "Âm thanh dừng lại"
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
        ],
        [
          "先輩に相談する",
          "Hỏi ý kiến tiền bối"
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
        ],
        [
          "後輩に教える",
          "Chỉ bảo hậu bối"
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
        ],
        [
          "相手の話を聞く",
          "Lắng nghe đối phương"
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
        ],
        [
          "友人と話す",
          "Trò chuyện với bạn"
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
        ],
        [
          "生年月日を記入する",
          "Điền ngày tháng năm sinh"
        ]
      ]
    }
  ]
])
export const horrorGrammar = new Map([
  [
    "～はずだ",
    {
      "connection": "V/Aイ thể thường + はずだ; Aナな／Nの + はずだ (quá khứ và phủ định theo dạng tương ứng).",
      "tip": "Dựa vào căn cứ hoặc thông tin đã biết để dự đoán có cơ sở. かもしれない chỉ khả năng, mức khẳng định thấp hơn. Không phải lời khuyên bắt buộc.",
      "examples": [
        [
          "誰もいない",
          "はずだ",
          "。",
          "Đáng lẽ không có ai."
        ],
        [
          "予定では、先生はもう来ている",
          "はずだ",
          "。",
          "Theo lịch thì đáng lẽ thầy đã đến rồi."
        ]
      ],
      "question": "予定表では会議は十時からだ。今は十時半だから、もう始まっている（　）。",
      "choices": [
        "はずだ",
        "ふりをする"
      ],
      "answer": 0,
      "explanation": "Lịch họp và giờ hiện tại là căn cứ cho kỳ vọng đã bắt đầu."
    }
  ],
  [
    "～ふりをする",
    {
      "connection": "V thể thường + ふりをする; Aイ thể thường + ふりをする; Aナな + ふりをする; Nの + ふりをする",
      "tip": "Cố ý tạo vẻ ngoài khác thực tế; không phải hành động vô tình. V thể thường + ふり, gồm Vない và Vている. Với tính từ: 平気なふりをする (giả vờ không sao), 忙しいふりをする (giả vờ bận). Với danh từ: Nのふり.",
      "examples": [
        [
          "寝ている",
          "ふりをした",
          "。",
          "Tôi giả vờ ngủ."
        ],
        [
          "異変に気づいたが、気づかない",
          "ふりをした",
          "。",
          "Tuy nhận ra điều bất thường nhưng tôi giả vờ không biết."
        ]
      ],
      "question": "本当は話を聞いていたが、何も聞こえなかった（　）。",
      "choices": [
        "ふりをした",
        "はずだ"
      ],
      "answer": 0,
      "explanation": "Người nói thực sự nghe thấy nhưng cố ý tỏ ra không nghe."
    }
  ],
  [
    "～出す",
    {
      "connection": "V bỏ ます + 出す",
      "tip": "V bỏ ます + 出す chỉ giai đoạn bắt đầu ở các động từ ghép như 鳴り出す、泣き出す, thường đột ngột. Không phải mọi nghĩa của 出す đều là bắt đầu (ví dụ 取り出す).",
      "examples": [
        [
          "急に笑い",
          "出した",
          "。",
          "Đột nhiên bật cười."
        ],
        [
          "静かな廊下で電話が鳴り",
          "出した",
          "。",
          "Điện thoại bất chợt reo trên hành lang yên tĩnh."
        ]
      ],
      "question": "静かだった子が急に泣き（　）。",
      "choices": [
        "出した",
        "終えた"
      ],
      "answer": 0,
      "explanation": "Câu có trạng thái ban đầu yên lặng và chuyển đổi bất ngờ; 泣き出す là bắt đầu khóc."
    }
  ],
  [
    "～たまま",
    {
      "connection": "Vた／Vない + まま; Nのまま／Aイ thể thường + まま／Aナなまま.",
      "tip": "Trạng thái trước đó vẫn tồn tại khi hành động khác xảy ra; phân biệt với てから chỉ trình tự.",
      "examples": [
        [
          "窓を開けた",
          "まま",
          "出かけた。",
          "Ra ngoài mà vẫn để cửa sổ mở."
        ],
        [
          "相手は名前を言わない",
          "まま",
          "電話を切った。",
          "Người gọi cúp máy mà vẫn chưa nói tên."
        ]
      ],
      "question": "靴を履いた（　）、部屋に入った。",
      "choices": [
        "まま",
        "ふり"
      ],
      "answer": 0,
      "explanation": "Giày vẫn được mang khi vào phòng; まま nối trạng thái tiếp tục với hành động sau."
    }
  ],
  [
    "～始める",
    {
      "connection": "V bỏ ます + 始める",
      "tip": "Nhấn thời điểm bắt đầu một hành động; thường trung tính, dùng được với hành động chủ ý hoặc diễn tiến. So với ～出す, không nhất thiết mang sắc thái bất ngờ.",
      "examples": [
        [
          "本を読み",
          "始めた",
          "。",
          "Tôi bắt đầu đọc sách."
        ],
        [
          "二人は階段を上り",
          "始めた",
          "。",
          "Hai người bắt đầu đi lên cầu thang."
        ]
      ],
      "question": "今日から毎日少しずつ本を読み（　）ことにした。",
      "choices": [
        "始める",
        "終える"
      ],
      "answer": 0,
      "explanation": "今日から và 毎日少しずつ chỉ kế hoạch bắt đầu đọc từng ít một."
    }
  ],
  [
    "～て初めて",
    {
      "connection": "Vて + 初めて",
      "tip": "Chỉ sau trải nghiệm hoặc điều kiện đó mới nhận ra/đạt điều gì. Điểm nhấn là trước đó chưa có kết quả, khác てから chỉ thứ tự.",
      "examples": [
        [
          "地図を見",
          "て初めて",
          "場所が分かった。",
          "Chỉ sau khi xem bản đồ mới biết vị trí."
        ],
        [
          "地図の目印と廊下の番号を比べ",
          "て初めて",
          "、鏡の場所が分かった。",
          "Chỉ sau khi so sánh ký hiệu trên bản đồ với số hành lang mới biết vị trí gương."
        ]
      ],
      "question": "写真だけでは分からなかったが、実際に行って（　）、広さが分かった。",
      "choices": [
        "初めて",
        "も"
      ],
      "answer": 0,
      "explanation": "Trước đó nhìn ảnh vẫn không hiểu; trải nghiệm trực tiếp là điều kiện dẫn tới nhận thức."
    }
  ],
  [
    "～だらけ",
    {
      "connection": "N + だらけ",
      "tip": "N + だらけ nói nhiều thứ bám trên bề mặt hoặc xuất hiện khắp nơi, thường không mong muốn. いっぱい nói số lượng nhiều trung tính hơn.",
      "examples": [
        [
          "部屋はほこり",
          "だらけ",
          "だった。",
          "Phòng đầy bụi."
        ],
        [
          "机の上は古い紙",
          "だらけ",
          "だった。",
          "Trên bàn đầy những tờ giấy cũ."
        ]
      ],
      "question": "転んで服が泥（　）になった。",
      "choices": [
        "だらけ",
        "ばかり"
      ],
      "answer": 0,
      "explanation": "泥だらけ mô tả quần áo phủ đầy bùn. 泥ばかり không tự nhiên trong cấu trúc 泥（　）になった để diễn tả trạng thái bám bẩn."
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
    if (!extra || !extra.readingCandidates.includes(item.kana)) {
      const entry = libraryVocabulary.get(item.id)
      if (entry?.jp === item.jp && entry.kana === item.kana) return { ...entry, memory: { reading: [item.kana], methods: ['collocation'], cue: entry.usage[0][1], example: entry.example, collocation: [entry.usage[0][0], '', entry.usage[0][1]] } }
      return
    }
    const { en, pos, related, contrast, cue, example, usage, vi } = extra
    return { kana: item.kana, vi, en, pos, related, contrast, cue, example, usage,
      memory: { reading: [item.kana], methods: ['collocation'], cue, example, collocation: [usage[0][0], '', usage[0][1]] } }
  }
  const [en, pos, related] = metadata
  return { ...note, en, pos, related, contrast: vocabularyContrast[item.jp], memory: { reading: [note.kana], methods: ['collocation'], cue: note.cue, example: note.example, collocation: [note.usage[0][0], '', note.usage[0][1]] } }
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
  if (extraMatches.length !== 1) {
    if (extraMatches.length === 0) {
      const entry = libraryGrammar.get(item.id)
      if (entry && typeof item.jp === 'string' && normalize(entry.form) === normalize(item.jp)) return { ...entry, aliases: [], note: entry.connection }
    }
    return
  }
  const { label, connection, tip, examples, question, choices, answer, explanation, en, vi } = extraMatches[0]
  return { connection, tip, examples, question, choices, answer, explanation, en, vi,
    aliases: [label], note: connection }
}

// These original items use the normal course schema. Add them only after the hosted N3 pack is installed.
const adventureVocabularyIds = {
  '重力': 'juuryoku', '約': 'yaku', '実験': 'jikken', '月': 'tsuki', '海': 'umi',
}
const adventureGrammarIds = {
  '～上げる': 'ageru', '～より': 'yori', '～前に': 'mae-ni',
  'もし～たら': 'moshi-tara', '～てから': 'te-kara', '～かもしれない': 'kamo-shirenai',
}
const adventureVocabulary = Object.entries(adventureVocabularyIds).map(([jp, suffix]) => {
  const { readingCandidates: [kana], en, pos, vi } = expansionVocabulary.get(jp)
  return { id: 'v-n3-original-' + suffix, kind: 'vocabulary', jp, kana, en, pos, vi }
})
const adventureGrammar = Object.entries(adventureGrammarIds).map(([jp, suffix]) => {
  const { en, vi } = expansionGrammar.find(note => note.label === jp)
  return { id: 'g-n3-original-' + suffix, kind: 'grammar', jp, en, vi }
})

const originals = [
  { id: 'v-n3-original-totsuzen', kind: 'vocabulary', jp: '突然', kana: 'とつぜん', en: 'suddenly', pos: '副詞', vi: 'đột ngột, bất ngờ' },
  { id: 'v-n3-original-oto', kind: 'vocabulary', jp: '音', kana: 'おと', en: 'sound', pos: '名詞', vi: 'âm thanh, tiếng động' },
  { id: 'g-n3-original-hazu-da', kind: 'grammar', jp: '～はずだ', en: 'should; be expected to', vi: 'theo căn cứ hiện có thì đáng lẽ, lẽ ra phải như vậy' },
  ...adventureVocabulary,
  ...adventureGrammar,
].map(item => ({ ...item, sources: [{ location: 'Kitsune · オリジナル学習資料' }] }))

export function installN3HorrorOriginals(pack) {
  if (pack?.datasetId !== 'kitsune-n3' || pack.level !== 'N3') return false
  const missing = originals.filter(item => !pack.items.some(entry =>
    entry.id === item.id || (
      entry.kind === item.kind && normalize(entry.jp) === normalize(item.jp)
      && (!item.kana || entry.kana === item.kana)
    )))
  if (missing.length) pack.items = [...pack.items, ...missing]
  return Boolean(missing.length)
}
