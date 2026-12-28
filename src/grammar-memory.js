import { n3GrammarStudy } from './n3-learning-content.js'
// Companion notes for existing Grammar N1.xlsx / NEW cards.
const groups = [
  {
    cards: {
      'g-f44657fc8214d42a03d9': ['いかんで', 'いかんによって'],
      'g-fbc5b9519a4b9dd465a2': ['いかんにかかわらず', 'いかんを問わず'],
    },
    tip: 'X đổi thì Y có thể đổi theo không? Nếu có, dùng いかんで／いかんによって. Nếu Y vẫn vậy bất kể X, dùng いかんにかかわらず.',
    note: 'いかんでは nêu một khả năng có thể xảy ra tùy trường hợp. いかんによらず và いかんを問わず cùng diễn đạt ý “bất kể”.',
    examples: [
      ['面接での評価', 'いかんで', '、採用の可否が決まる。', 'Việc có được tuyển hay không tùy vào đánh giá trong buổi phỏng vấn.'],
      ['理由の', 'いかんにかかわらず', '、この規則は全員に適用される。', 'Bất kể lý do gì, quy định này vẫn áp dụng cho mọi người.'],
    ],
    question: '経験の（　）、応募者全員が同じ試験を受ける。',
    choices: ['いかんによって', 'いかんにかかわらず'],
    answer: 1,
    explanation: 'Dấu hiệu là 全員が同じ試験. Dù kinh nghiệm khác nhau, mọi ứng viên vẫn thi cùng một bài.',
  },
  {
    cards: {
      'g-2b058a1fa86e02ed6a1c': [],
      'g-f46e41130ad37dcfc073': [],
    },
    tip: 'Vượt qua trở ngại thì nghĩ đến をものともせず. Cứ làm mặc cho người xung quanh lo lắng, phản đối hoặc kỳ vọng thì nghĩ đến をよそに.',
    examples: [
      ['登山隊は悪天候', 'をものともせず', '、山頂を目指した。', 'Đoàn leo núi vẫn tiến về đỉnh, không nao núng trước thời tiết xấu.'],
      ['会社は住民の反対', 'をよそに', '、工事を続けた。', 'Công ty vẫn tiếp tục thi công, phớt lờ sự phản đối của cư dân.'],
    ],
    question: '初めての一人旅だったが、両親の心配（　）、本人は楽しそうに出発した。',
    choices: ['をものともせず', 'をよそに'],
    answer: 1,
    explanation: 'Câu đặt nỗi lo của bố mẹ cạnh vẻ háo hức của người lên đường. をよそに hợp với góc nhìn này.',
  },
  {
    cards: {
      'g-61c1f63bd564dbb9dd69': ['ずには済まない', 'ずにはすまない', 'ないでは済まない', 'ないではすまない', 'ないではおかない'],
    },
    tip: 'Nhớ 済む là “xong chuyện”. ずには済まない nghĩa là phải làm thì chuyện mới xong. ずにはおかない nhấn mạnh quyết làm cho bằng được hoặc chắc chắn sẽ gây ra một tác động.',
    note: 'Hai dạng tương ứng là 〜ないでは済まない và 〜ないではおかない.',
    examples: [
      ['取引先に誤った資料を送った以上、謝罪', 'せずには済まない', '。', 'Đã gửi nhầm tài liệu cho đối tác thì phải xin lỗi.'],
      ['この映画の結末は、観客を感動', 'させずにはおかない', '。', 'Cái kết của bộ phim chắc chắn sẽ khiến khán giả xúc động.'],
    ],
    question: '客に誤った金額を請求した以上、謝罪せずには（　）。',
    choices: ['済まない', 'おかない'],
    answer: 0,
    explanation: 'Dấu hiệu là 請求した以上. Đã tính sai tiền thì phải xin lỗi để xử lý sự việc.',
  },
  {
    cards: {
      'g-5098eaf017ae133a16be': ['とばかりに'],
      'g-56c1f7c5782f34be4c6a': [],
    },
    tip: 'Với とばかりに, thử đặt một câu nói trong ngoặc kép. Hành động trông như đang nói câu đó. Với んばかりに, tưởng tượng một hành động chực xảy ra.',
    note: 'と言わんばかりに mang nghĩa “như muốn nói rằng…”. Dạng んばかりの đứng trước danh từ, như trong ví dụ thứ hai.',
    examples: [
      ['彼は「早く決めろ」', 'とばかりに', '、時計を何度も見た。', 'Anh ấy liên tục nhìn đồng hồ như muốn giục “Quyết nhanh lên!”.'],
      ['彼女は泣き出さ', 'んばかりの', '顔で、手紙を読み返した。', 'Cô ấy đọc lại bức thư với vẻ mặt như sắp bật khóc.'],
    ],
    question: '犬は今にも飛びつか（　）、しっぽを振っていた。',
    choices: ['んばかりに', 'とばかりに'],
    answer: 0,
    explanation: '今にも gợi một hành động chực xảy ra. 飛びつかんばかりに nghĩa là như thể chú chó sắp nhảy bổ tới.',
  },
  {
    cards: {
      'g-dcccae45a3dff306d23e': ['がてら', 'かたがた'],
    },
    tip: 'Tiện chuyến đi dạo thì nghĩ đến がてら. Ghé thăm để chào hỏi hoặc cảm ơn bằng giọng trang trọng thì nghĩ đến かたがた. Duy trì hai hoạt động song song thì nghĩ đến かたわら.',
    examples: [
      ['散歩', 'がてら', '、パンを買ってきた。', 'Tiện đi dạo, tôi ghé mua bánh mì.'],
      ['お礼', 'かたがた', '、先生のお宅を訪ねた。', 'Tôi đến thăm nhà thầy để gửi lời cảm ơn.'],
      ['会社で働く', 'かたわら', '、小説を書いている。', 'Ngoài công việc ở công ty, anh ấy còn viết tiểu thuyết.'],
    ],
    question: '彼女は会社で働く（　）、週末は日本語を教えている。',
    choices: ['がてら', 'かたがた', 'かたわら'],
    answer: 2,
    explanation: 'Công việc ở công ty và việc dạy tiếng Nhật cuối tuần là hai hoạt động được duy trì song song.',
  },
]

const byCard = new Map(groups.flatMap(group =>
  Object.entries(group.cards).map(([id, aliases]) => [id, { ...group, aliases }])))

export function grammarMemory(item, level) {
  if (level === 'N3') return n3GrammarStudy(item)
  if (level === 'N1' && item?.kind === 'grammar') return byCard.get(item.id)
}

export function acceptsGrammarProduction(memory, input) {
  const normalize = text => text.normalize('NFKC').trim().replace(/[。．]$/u, '')
  const answer = memory.production?.answer ?? memory.choices[memory.answer]
  const accepted = [answer, ...(memory.production?.acceptedAnswers ?? [])]
  return accepted.some(value => normalize(value) === normalize(input))
}
