import storyData from './n3-stories.json' with { type: 'json' }
import enrichment from './n3-adventure-enrichment.json' with { type: 'json' }

export const worlds = [
  ['horror', '怪談・ホラー', 'Lần theo bằng chứng và suy luận.', ['school', 'midnight-call'], ['mystery-file', 'escape-lock', 'story-sequence']],
  ['adventure', '冒険・探検', 'Đọc bản đồ, lập kế hoạch và sắp xếp hành động.', ['ancient-city', 'island'], ['world-mystery', 'escape-lock']],
  ['science', '科学シミュレーション', 'Dự đoán, so sánh và phân biệt giả thuyết với sự thật.', ['mars', 'moon'], ['lunar-gravity', 'fact-hypothesis']],
  ['culture', '文化・伝説', 'Miêu tả nhân vật và so sánh cách ứng xử.', ['yokai', 'customs'], ['yokai-guide', 'world-mystery']],
  ['fantasy', '空想・異世界', 'Diễn đạt điều kiện, thay đổi và hệ quả.', ['time-travel', 'future'], ['what-if', 'grammar-diary', 'future-news']],
].map(([id, title, purpose, series, activities]) => ({ id, title, purpose, series, activities, art: 'world-' + id }))

const knownTargets = {
  '先輩': 'v-n3-mimi-006', '後輩': 'v-n3-mimi-007', '相手': 'v-n3-mimi-009', '友人': 'v-n3-mimi-011',
  '生年月日': 'v-n3-mimi-013', '故郷': 'v-n3-mimi-017', '年上': 'v-n3-mimi-004', '知り合い': 'v-n3-mimi-010',
  '生活': 'v-n3-mimi-027', '帰省': 'v-n3-mimi-035', '帰国': 'v-n3-mimi-034', '目上': 'v-n3-mimi-005',
  '～ふりをする': 'g-n3-riki-098', '～出す': 'g-n3-riki-108', '～始める': 'g-n3-riki-101',
  '～て初めて': 'g-n3-riki-102', '～だらけ': 'g-n3-riki-111', '～がち': 'g-n3-riki-110', '～たまま': 'g-n3-riki-095',
  '～によって': 'g-n3-riki-006', '～わけではない': 'g-n3-riki-039',
}

// A label in a story can be shorter than the actual textbook headword.
const sourceForms = {
  '～たまま': 'Ｖたまま', '～出す': 'V ます＋出す', '～始める': 'V ます＋はじめる',
  '～て初めて': 'V てはじめて', '～だらけ': 'N+だらけ', '～がち': 'V ます＋がち',
  '～わけではない': '～わけではない／～というわけではない',
}

export const glosses = {
  '先輩': 'Người vào trước trong trường hoặc nhóm.', '後輩': 'Người vào sau trong cùng trường hoặc nhóm.',
  '相手': 'Người đối thoại hoặc đối phương.', '友人': 'Bạn bè, người bạn.', '生年月日': 'Ngày tháng năm sinh.',
  '故郷': 'Quê hương.', '年上': 'Người hơn tuổi.', '目上': 'Người có vai vế cao hơn.',
  '知り合い': 'Người quen.', '生活': 'Đời sống, sinh hoạt.', '帰省': 'Về thăm quê hoặc nhà cha mẹ.', '帰国': 'Về nước.',
  '～ふりをする': 'Giả vờ.', '～出す': 'Bất chợt bắt đầu làm gì.', '～始める': 'Bắt đầu làm gì.',
  '～て初めて': 'Chỉ sau khi làm thì mới nhận ra hoặc xảy ra điều gì.', '～だらけ': 'Đầy những thứ, thường có sắc thái tiêu cực.',
  '～がち': 'Thường có xu hướng.', '～上げる': 'Làm đến khi hoàn thành trong 作り上げる.',
  '突然': 'Đột nhiên.', '音': 'Âm thanh.', '～はずだ': 'Đáng lẽ, theo căn cứ hiện có thì phải như vậy.',
  '～たまま': 'Giữ nguyên trạng thái sau hành động.', '重力': 'Trọng lực.', '約': 'Khoảng, xấp xỉ.',
  '実験': 'Thí nghiệm.', '～より': 'So với.', '～前に': 'Trước khi.', '月': 'Mặt Trăng.',
  '海': 'Biển.', '太陽': 'Mặt Trời.', 'もし～たら': 'Nếu một điều kiện xảy ra.',
  '～によって': 'Tùy vào, tùy theo.', '～てから': 'Sau khi làm một việc.',
  '～かもしれない': 'Có thể, có lẽ.', '～わけではない': 'Không hẳn là, không có nghĩa là.',
}

const vocabularyReadings = new Map(enrichment.vocabulary.map(entry => [entry.label, entry.readingCandidates]))

function canonical(label) {
  return label.normalize('NFKC').replace(/[~〜\s]/g, '')
}

export function resolveN3Target(label, byId) {
  const id = knownTargets[label]
  const kind = id ? (id.startsWith('g-') ? 'grammar' : 'vocabulary') : (/^[～〜]|もし～/u.test(label) ? 'grammar' : 'vocabulary')
  const readings = vocabularyReadings.get(label)
  const matches = id ? [] : [...byId.values()].filter(item =>
    item.id.startsWith(kind === 'grammar' ? 'g-n3-' : 'v-n3-') && item.kind === kind
    && canonical(item.jp) === canonical(sourceForms[label] ?? label)
    && (!readings || readings.includes(item.kana)))
  const source = id ? byId.get(id) : matches.length === 1 ? matches[0] : undefined
  if (source?.kind !== kind || canonical(source.jp) !== canonical(sourceForms[label] ?? label)) return undefined
  if (!source.replacedBy) return source
  const target = byId.get(source.replacedBy)
  return target?.kind === kind && !target.replacedBy ? target : undefined
}

export function n3GrammarContrast(item, byId) {
  const pairs = [
    ['～始める', '～出す', '始める nói việc bắt đầu một cách trung tính. 出す thường nhấn khoảnh khắc hành động đột ngột bắt đầu.'],
    ['～たまま', '～ふりをする', 'たまま giữ nguyên một trạng thái có thật. ふりをする tỏ ra như thể một việc xảy ra.'],
  ]
  for (const [left, right, explanation] of pairs) {
    const a = resolveN3Target(left, byId)
    const b = resolveN3Target(right, byId)
    if (a && b && (a.id === item.id || b.id === item.id)) return { explanation, other: a.id === item.id ? b : a }
  }
  return undefined
}

const choose = (prompt, options, expected, hint, feedback) => ({ type: 'choice', prompt, options, expected, hint, feedback })
const order = (prompt, options, expected, hint, feedback) => ({ type: 'order', prompt, options, expected, hint, feedback })
const sort = (prompt, options, categories, expected, hint, feedback) => ({ type: 'sort', prompt, options, categories, expected, hint, feedback })
const multi = (prompt, options, expected, hint, feedback) => ({ type: 'multi', prompt, options, expected, hint, feedback })
const production = (prompt, sample, cue, fields = ['日本語']) => ({ prompt, sample, cue, fields })

const episodeWork = {
  'school-1': ['突然 音 ～はずだ', [choose('予想と食い違う証拠を選ぼう。', ['忘れ物を取りに来た', 'ピアノの音が聞こえてきた'], 1, '聞こえたものに注目。', 'Tiếng đàn là bằng chứng trái với dự đoán phòng nhạc không người; chưa đủ để kết luận có ma.')], production('Đáng lẽ không có ai trong phòng.', '部屋には誰もいないはずだ。', 'Dùng thể thường trước はずだ để nói điều đáng lẽ đúng.')],
  'school-2': ['先輩 後輩 ～ふりをする ～出す', [sort('実際に気づいたことと、ふるまいを分けよう。', ['気づいた', '気づかないふりをした'], ['実際', 'ふるまい'], [0, 1], 'ふり…', 'Nhận ra sự việc là thực tế; giả vờ không biết là thái độ bên ngoài. ～ふりをする không làm thay đổi sự thật.')], production('Tôi giả vờ ngủ.', '寝ているふりをした。', 'Dùng thể thường của động từ trước ふり.')],
  'school-3': ['相手 ～たまま ～出す', [order('電話の頼みごとを組み立てよう。', ['ほしい', '鏡を', '探して'], [1, 2, 0], 'Vてほしい', '探してほしい diễn đạt muốn người khác tìm, không phải bản thân muốn tìm (探したい).')], production('Rời phòng mà vẫn để cửa sổ mở.', '窓を開けたまま、部屋を出た。', 'Vたまま chỉ trạng thái còn nguyên. 言わないまま dùng dạng phủ định.')],
  'school-4': ['先輩 ～始める', [order('二人の行動を並べよう。', ['道を選んだ', '上り始めた', '地図を見つけた'], [1, 2, 0], '「途中で」の前は？', '上り始める là bắt đầu lên cầu thang; tìm bản đồ rồi mới quyết định lối đi an toàn.')], production('Bắt đầu tìm chìa khóa.', '鍵を探し始めた。', 'Bỏ ます rồi thêm 始める.')],
  'school-5': ['友人 ～て初めて', [sort('発見につながった行動を結び付けよう。', ['場所が分かる', '地図の目印と廊下の番号を比べる'], ['きっかけ', '発見'], [1, 0], '「初めて」の前に何をした？', 'So sánh bản đồ với số hành lang là điều kiện dẫn tới phát hiện. ～て初めて nhấn mạnh trước đó chưa biết.')], production('Chỉ sau khi đến Nhật mới hiểu.', '日本に来て初めて分かった。', 'Dùng Vて初めて cho điều chỉ nhận ra sau trải nghiệm đó.')],
  'school-6': ['生年月日 ～だらけ', [{ ...choose('日付が書いてある紙を探そう。', ['給料', '出身', '生年月日'], 2, '紙に書いてある日付に注目。', '生年月日 gồm cả năm, tháng, ngày sinh; 誕生日 thường nói ngày sinh nhật.'), type: 'evidence' }], production('Căn phòng đầy bụi.', '部屋はほこりだらけだった。', 'だらけ đứng sau danh từ, thường nói về thứ gây khó chịu.')],
  'school-7': ['先輩 友人 ～出す', [order('手掛かりを見つけた順に並べよう。', ['鍵', '電話の絵', '生年月日', '地図'], [1, 3, 0, 2], '肖像画の下の紙が最初。', 'Hình điện thoại → bản đồ → chìa khóa sau gương → ngày sinh. Mỗi manh mối tạo căn cứ cho hành động tiếp theo.'), choose('謎の正体は？', ['友人の仕掛け', '鏡の故障'], 0, '「実は」の後を読む。', 'Dụng cụ trong hộp và lời giải thích cho thấy người bạn sắp đặt; giáo viên chỉ hỗ trợ.')], production('Người bạn đột nhiên bật cười.', '友人が急に笑い出した。', 'Bỏ ます rồi thêm 出す để diễn tả hành động bất chợt bắt đầu.')],
  'midnight-call-1': ['相手 友人 ～ふりをする ～出す', [{ ...choose('相手が友人ではない手掛かりを選ぼう。', ['夜中だった', '名前を知らない'], 1, '本当の友人なら、何を知っている？', 'Mâu thuẫn giữa lời tự xưng bạn và việc không biết tên là căn cứ nghi ngờ, không phải chỉ vì gọi lúc nửa đêm.'), type: 'evidence' }], production('Giả vờ là người quen.', '知り合いのふりをした。', 'Dùng danh từ + のふり.')],
  'ancient-city-1': ['友人 故郷 ～て初めて', [{ ...choose('二枚の地図を比べて確認できる事実はどれ？', ['山の高さ', '川の位置'], 1, '「比べると」の後を読む。', 'Vị trí dòng sông khác nhau là thông tin quan sát được. Cùng tài liệu cũ, nó gợi giả thuyết nhưng chưa chứng minh có thị trấn dưới đất.'), type: 'compare', cards: ['古い地図', '今の地図'] }], production('Chỉ sau khi đọc tài liệu mới hiểu.', '資料を読んで初めて分かった。', 'Dùng Vて初めて để nối điều kiện với phát hiện.')],
  'island-1': ['友人 ～始める ～上げる', [order('救助を待ちながら何をしたか、順に並べよう。', ['目印を作る', '木を集める', '水を確認'], [2, 1, 0], '「確認してから」に注目。', '確認してから → 集め始める → 作り上げる: chuẩn bị, bắt đầu, hoàn thành.')], production('Hoàn thành bản đồ.', '地図を作り上げた。', 'Bỏ ます rồi thêm 上げる để nhấn việc làm xong.')],
  'mars-1': ['重力 約 実験 ～より ～前に', [{ type: 'lunar', prompt: '地球で60 kgを示す体重計は、月では何kg相当を示す？', fixedMass: 60, hint: '6で割ってみよう。', feedback: 'Theo mô hình đơn giản, cân đo lực hiệu chuẩn trên Trái Đất chỉ khoảng 10 kg tương đương; khối lượng vẫn 60 kg.' }], production('Trọng lực trên Mặt Trăng nhỏ hơn trọng lực trên Trái Đất.', '月の重力は地球の重力より小さい。', 'より đánh dấu vế làm mốc so sánh.')],
  'moon-1': ['月 海 太陽 もし～たら', [sort('事実と仮説の前提を分けよう。', ['太陽も影響する', '月が消えたら'], ['事実', '仮説の前提'], [0, 1], '「もし」は何を示す？', 'Ảnh hưởng của Mặt Trời là sự thật; Mặt Trăng biến mất là điều kiện giả định, không phải sự kiện thực tế.')], production('Nếu Mặt Trăng biến mất, biển sẽ thay đổi.', 'もし月が消えたら、海は変化するだろう。', 'もし～たら đặt giả định. だろう giữ sắc thái dự đoán.')],
  'yokai-1': ['年上 知り合い ～ふりをする', [sort('年齢の違いと立場の違いを分けよう。', ['年上', '目上'], ['年齢', '立場'], [0, 1], '年齢には「年」がある。', '年上 chỉ hơn tuổi; 目上 chỉ vai vế. Hai khái niệm không nhất thiết trùng nhau.')], production('Người quen lớn tuổi dẫn tôi đi.', '年上の知り合いが案内してくれた。', '年上の đứng trước danh từ. Tượng biết giả vờ là chi tiết hư cấu.')],
  'customs-1': ['友人 帰国 目上 ～によって', [sort('それぞれ何を表す？', ['目上', '年上'], ['立場', '年齢'], [0, 1], '相手との立場に注目。', '目上 chỉ vai vế, không tự động đồng nghĩa với 年上. Cách chào còn phụ thuộc tình huống.')], production('Cách chào thay đổi tùy tình huống.', '場面によってあいさつの仕方が違う。', 'Dùng danh từ + によって để chỉ yếu tố quyết định sự khác biệt.')],
  'time-travel-1': ['帰省 故郷 ～たまま ～出す', [sort('同じだったものと、違っていたものを分けよう。', ['建物', '駅の場所'], ['同じ', '違う'], [1, 0], '「同じだったが」に注目。', 'Vị trí ga không đổi, các tòa nhà thay đổi. が đánh dấu sự đối lập; đây chưa phải bằng chứng du hành thời gian có thật.')], production('Ra ngoài mà vẫn đeo kính.', '眼鏡をかけたまま外に出た。', 'Vたまま giữ nguyên trạng thái đeo kính.')],
  'future-1': ['生活 ～がち', [sort('利点と課題を分けよう。', ['自由な時間', '運動不足'], ['利点', '課題'], [0, 1], '「しかし」の後はどちら？', 'Thời gian tự do là lợi ích tiềm năng; ít cơ hội ra ngoài có thể gây thiếu vận động. Đây là kịch bản giả định.')], production('Tôi thường có xu hướng ở nhà.', '休みの日は家にこもりがちだ。', 'Bỏ ます rồi thêm がち để chỉ xu hướng, không khẳng định luôn xảy ra.')],
}

const understandingFeedback = {
  "school-1": "Dự đoán 誰もいないはずだった mâu thuẫn với tiếng đàn nghe được. Khi mở cửa, tiếng đàn dừng và không thấy ai; đây là bằng chứng quan sát, chưa phải lời giải.",
  "school-2": "Hai người đã thấy mắt bức chân dung chuyển động; 気づかないふりをした nghĩa là giả vờ không nhận ra, không phải thực sự không biết.",
  "school-3": "鏡を探してほしい là lời nhờ tìm gương. 名前を言わないまま mô tả người gọi cúp máy mà chưa nói tên.",
  "school-4": "Bản đồ trên tường chỉ ra lối đi khác. Việc xem bản đồ là căn cứ chọn đường an toàn.",
  "school-5": "Ban đầu họ chưa biết vị trí gương. So sánh ký hiệu trên bản đồ với số hành lang dẫn đến phát hiện: 比べて初めて.",
  "school-6": "Giữa nhiều giấy cũ có duy nhất tờ mới ghi 生年月日 (năm, tháng, ngày sinh); đó là manh mối tiếp theo.",
  "school-7": "友人 là người sắp đặt; 先生 chỉ hỗ trợ. Dụng cụ trong hộp và chuỗi manh mối giải thích hiện tượng trước đó.",
  "midnight-call-1": "Người tự xưng bạn cũ lại không biết tên người nghe. Đây là mâu thuẫn giữa lời nói và bằng chứng; việc hỏi địa chỉ làm tăng sự nghi ngờ.",
  "ancient-city-1": "Bản đồ và tài liệu chỉ gợi khả năng một phần thị trấn xưa bị vùi lấp. Chưa đủ chứng cứ kết luận nên họ tìm thêm tài liệu.",
  "island-1": "Sau khi kiểm tra nước, họ bắt đầu gom gỗ (集め始めた), rồi hoàn thành dấu hiệu trước khi trời tối (作り上げた). Phân biệt bắt đầu và hoàn thành.",
  "mars-1": "Cùng vận tốc ban đầu, bỏ qua không khí, gia tốc trọng trường nhỏ hơn nên ở Mặt Trăng có thể bật lên cao hơn. Khối lượng không đổi. Đây không phải trọng lực Sao Hỏa.",
  "moon-1": "Mặt Trời cũng gây thủy triều. Nếu Mặt Trăng biến mất, thủy triều có thể yếu hơn ở nhiều nơi nhưng không biến mất hoàn toàn. Đây là dự đoán có điều kiện.",
  "yokai-1": "Trong truyện hư cấu, cáo giả vờ ngủ và quan sát. ～ふりをする mô tả vẻ bề ngoài khác thực tế, không khẳng định tượng thật có thể chuyển động.",
  "customs-1": "Cách chào phụ thuộc không chỉ nước/vùng miền mà cả quan hệ và tình huống. Không khái quát một trải nghiệm thành quy tắc cho cả dân tộc.",
  "time-travel-1": "時計を持ったまま外に出た cho biết khi ra ngoài, người kể vẫn cầm đồng hồ. Đây là trải nghiệm được kể trong truyện giả tưởng.",
  "future-1": "Robot có thể giải phóng thời gian nhưng làm việc và mua sắm từ nhà có thể giảm cơ hội vận động. ～がち nêu xu hướng, không khẳng định mọi người sẽ gặp vấn đề."
}

export const series = storyData.map(group => ({
  ...group, episodes: group.episodes.map(ep => {
    const [targets, tasks, writing] = episodeWork[ep.id]
    return { ...ep, understandingFeedback: understandingFeedback[ep.id], targets: targets.split(' '), tasks, writing, series: group.id }
  }),
}))
export const episodes = series.flatMap(group => group.episodes)

const activity = (id, title, art, targets, tasks, writing = null) => ({
  id, title, art, targets: targets.split(' '), tasks, writing,
})

export const activities = [
  activity('mystery-file', '怪談ファイル', ['03-investigation-board', '05-detective-clues'], '～たまま ～はずだ', [
    sort('記録と推測を分けよう。', ['部屋には誰もいなかった。', '窓は開いたままだった。', '廊下で足音が聞こえた。', '誰もいなかったはずだ。'], ['記録', '推測'], [0, 0, 0, 1], '直接確認できた情報と推測を区別しよう。', 'Ba câu đầu là ghi nhận quan sát; はずだ đánh dấu suy luận hoặc kỳ vọng, không tự nó chứng minh sự thật.'),
    { ...choose('閉まっていなかったものの記録を選ぼう。', ['A 部屋には誰もいなかった。', 'B 窓は開いたままだった。', 'C 廊下で足音が聞こえた。'], 1, '開いたまま…', '窓は開いたままだった — cửa sổ vẫn mở. まま diễn tả trạng thái tiếp tục tồn tại.'), type: 'evidence' },
  ]),
  activity('lunar-gravity', '科学シミュレーション', ['01-science-lab', '07-mars'], '約 ～より もし～たら', [
    { type: 'lunar', prompt: '月では体重計が何kg相当を示すか予想しよう。', hint: '地球での値を6で割る。', feedback: 'Theo mô hình 1/6, cân đo lực hiệu chuẩn ở Trái Đất hiển thị khoảng 1/6 giá trị trên Mặt Trăng; khối lượng không đổi.' },
    choose('月の重力は地球の重力（　）小さい。', ['より', 'まで'], 0, '比較の基準を示す言葉。', 'より giới thiệu mốc so sánh, ở đây là trọng lực Trái Đất.'),
  ]),
  activity('escape-lock', '脱出ゲーム', ['02-cipher-box', '12-decoder-wheel'], '～てから', [
    { type: 'lock', prompt: '青は2、赤は5、白は8。赤より先に青を押す。白は最後に押す。', options: ['青', '赤', '白'], expected: [0, 1, 2], hint: '青は赤の前。白は最後。', feedback: 'Mã 258: 青を押してから赤を押し、最後に白を押す。～てから chỉ hành động thứ nhất hoàn tất trước hành động thứ hai.' },
  ], production('Viết thứ tự bấm xanh trước, đỏ sau.', '青を押してから赤を押す。', 'てから nối hai hành động theo thứ tự.')),
  activity('grammar-diary', '冒険日記', ['11-field-journal'], '～たまま', [
    order('窓を開けた後で部屋を出た。それから友人に会った。出来事を並べよう。', ['部屋を出た', '友人に会った', '窓を開けた'], [2, 0, 1], '出る前に窓を開けた。', 'Mở cửa sổ → rời phòng → gặp bạn. ～前に／～後で／それから xác định thứ tự; ～まま diễn tả trạng thái giữ nguyên.'),
    { type: 'gap', prompt: '友人は窓を開けた（　）、部屋を出た。', expected: 'まま', hint: '状態を変えずに行動する。', feedback: '窓を開けたまま: cửa sổ vẫn mở khi người bạn rời phòng. ～てから chỉ thứ tự, không đảm bảo trạng thái vẫn giữ nguyên.' },
  ], production('Viết một dòng nhật ký dùng まま.', '地図を持ったまま森に入った。', 'Kiểm tra trạng thái nào vẫn giữ nguyên.')),
  activity('world-mystery', '世界の謎', ['04-adventure-map', '06-ancient-ruins'], '故郷 ～かもしれない', [
    { ...multi('二枚の地図で異なる情報をすべて選ぼう。', ['川に対する町の位置', '町の名前', '人口'], [0, 1], '地図にない情報は選ばない。', 'Vị trí so với sông và tên thị trấn khác nhau. Không có dữ liệu dân số; nguyên nhân khác biệt vẫn là giả thuyết.'), type: 'compare', maps: [
      { title: '古い地図', description: '川の東に町Aがある。', town: '町A', bank: 'east' },
      { title: '今の地図', description: '川の西に町Bがある。', town: '町B', bank: 'west' },
    ] },
  ], production('Đề xuất một cách giải thích có thể đúng.', '昔は二つの町があったのかもしれない。', 'Phân biệt thông tin nhìn thấy với giả thuyết của bạn.')),
  activity('what-if', 'もしもシリーズ', ['09-time-portal', '07-mars'], '故郷 生活 もし～たら', [
    { type: 'branch', prompt: 'もしも…どんな行動を選ぶ？', options: ['100年前に行く', '月が消える'], branches: [['故郷の昔の生活を見る', '昔の駅を調べる'], ['潮の満ち引きを調べる', '夜の明るさを比べる']], consequences: ['その時代の記録を探そう。', '変化を観察しよう。'], hint: '場面と行動を一つずつ選ぶ。', feedback: 'Cả hai hành động trong mỗi nhánh đều hợp lệ. Dùng もし～たら để mô tả điều kiện và giải thích hệ quả hoặc mục đích.' },
  ], production('Viết điều kiện và hệ quả dùng もし～たら、～たい hoặc ～だろう.', 'もし100年前に行けたら、故郷の昔の生活を見てみたい。', 'Kiểm tra cả điều kiện lẫn hệ quả.')),
  activity('yokai-guide', '妖怪図鑑', ['10-kitsune-mask'], '年上 目上 ～ふりをする', [
    sort('年齢と立場の表現を確認しよう。', ['年上', '目上'], ['年齢', '立場'], [0, 1], '「年」は年齢。', '年上 là tuổi cao hơn; 目上 là vai vế cao hơn. Một người có thể thuộc một nhóm mà không thuộc nhóm còn lại.'),
  ], production('Tạo hồ sơ yêu quái hư cấu: đặt tên, nơi sống và đặc điểm dùng ～ふりをする.', '名前：影狐（架空）／住む場所：古い学校／特徴：人間のふりをする。', 'Nêu đủ ba trường; đặc điểm cho thấy sự khác biệt giữa bản chất và vẻ ngoài: Nのふり hoặc V thể thường + ふり.', ['名前', '住む場所', '特徴'])),
  activity('future-news', '未来ニュース', ['ep-future-world'], '生活 ～がち 友人', [
    sort('架空のニュース：ロボットが家事をするようになった。利点と課題を分けよう。', ['運動不足になりがちだ', '自由な時間が増える'], ['利点', '課題'], [1, 0], '自由な時間はどちら？', 'Thời gian rảnh là lợi ích tiềm năng; ít vận động là nguy cơ giả định. ～がち không đồng nghĩa với 必ず.'),
  ], production('Viết tiêu đề và một câu dùng 生活 cùng がち hoặc 友人.', '見出し：未来の生活と健康／本文：便利な生活でも運動不足になりがちだ。', 'がち nói xu hướng trong kịch bản giả định.', ['見出し', '本文'])),
  activity('fact-hypothesis', '真実か嘘か', ['07-mars', '03-investigation-board'], 'もし～たら ～わけではない', [
    sort('事実・仮説・誤りに分けよう。', ['太陽も潮の満ち引きに影響する。', 'もし月が消えたら多くの場所で潮の満ち引きが弱くなると考えられる。', '月が消えると潮の満ち引きは完全になくなる。'], ['事実', '仮説', '誤り'], [0, 1, 2], '太陽の影響は残る。', 'Câu 1 là sự thật; câu 2 là dự đoán có điều kiện; câu 3 là khẳng định tuyệt đối sai vì ảnh hưởng của Mặt Trời vẫn còn.'),
  ]),
  activity('story-sequence', '連続ストーリー', [], '～て初めて ～だらけ ～出す', [
    order('七つの出来事を順に並べよう。', ['鏡', '教室', '電話', '音楽室', '最後の謎', '肖像画', '階段'], [3, 5, 2, 6, 0, 1, 4], '音楽室から始め、手掛かりの次を考える。', 'Phòng nhạc → chân dung → điện thoại → cầu thang → gương → lớp học → lời giải. Mỗi manh mối tạo căn cứ cho hành động kế tiếp.'),
    choose('教室を開けられた理由は？', ['鏡の裏に鍵があった', '肖像画が動いた'], 0, 'どこで鍵を見つけた？', 'Chìa khóa sau gương là điều kiện trực tiếp giúp mở lớp học; bức chân dung chuyển động chỉ là manh mối trước đó.'),
  ], production('Giải thích bằng lời của bạn vì sao xem bản đồ giúp tìm được gương.', '地図を見て初めて、鏡の場所が分かった。', 'Nêu hành động và phát hiện theo đúng quan hệ.')),
]
