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

export const adventureTargetNotes = {
  "突然": ["突然電話が鳴った", "Đột nhiên, ngoài dự đoán."],
  "音": ["音が聞こえた", "Âm thanh nói chung; 声 dùng cho giọng hoặc tiếng kêu."],
  "先輩": ["先輩に相談した", "Người đi trước trong nhóm; tuổi không quyết định vai trò này."],
  "後輩": ["後輩が先輩を助けた", "Người gia nhập sau trong cùng nhóm."],
  "相手": ["電話の相手", "Người ở đầu bên kia cuộc gọi."],
  "友人": ["友人と記念写真を撮った", "Cách gọi bạn bè trang trọng hơn 友達."],
  "生年月日": ["生年月日が書いてあった", "Gồm năm, tháng và ngày sinh; 誕生日 thường chỉ ngày sinh nhật."],
  "故郷": ["故郷の地図", "Quê hương; dùng cách đọc của mục từ trong học liệu."],
  "重力": ["体に働く重力", "Lực hấp dẫn tác dụng lên cơ thể; khối lượng đo bằng kg."],
  "約": ["約六分の一", "Đứng trước số hoặc tỷ lệ để chỉ giá trị xấp xỉ."],
  "実験": ["条件を変えて実験した", "Thí nghiệm khi thay đổi điều kiện; 試験 là bài thi hoặc phép thử, 経験 là kinh nghiệm."],
  "月": ["月の引力", "Trong ngữ cảnh này 月 đọc là つき, chỉ Mặt Trăng."],
  "海": ["海の変化", "海 là biển; 海岸 là bờ biển."],
  "太陽": ["太陽の影響", "Ảnh hưởng của Mặt Trời, chẳng hạn đối với thủy triều."],
  "年上": ["私より年上", "Hơn tuổi so với mốc sau より."],
  "知り合い": ["年上の知り合い", "Người quen lớn tuổi hơn; không nhất thiết là bạn thân."],
  "帰国": ["海外から帰国した", "Về nước sau khi ở nước ngoài."],
  "目上": ["目上の人", "Người có vai vế cao hơn trong quan hệ."],
  "帰省": ["久しぶりに帰省した", "Về thăm quê hoặc nhà cha mẹ; 帰宅 là về nhà, 帰国 là về nước."],
  "生活": ["未来の生活", "Đời sống thường ngày; 人生 nói về cuộc đời."],
  "～はずだ": ["友人なら名前を知っているはずだ", "Kỳ vọng có căn cứ, vẫn cần xác minh."],
  "～ふりをする": ["平気なふりをした", "Thể thường của V hoặc tính từ đuôi い, Nの, hay tính từ đuôi な + な đứng trước ふり."],
  "～出す": ["鳴り出した", "Ghép sau thân ます để nói bắt đầu, thường đột ngột."],
  "～たまま": ["時計を持ったまま外に出た", "Trạng thái cầm đồng hồ vẫn giữ nguyên lúc ra ngoài."],
  "～始める": ["木を集め始めた", "Thân ます + 始める nói thời điểm bắt đầu."],
  "～て初めて": ["写真を見て初めて分かった", "Chỉ sau khi xem ảnh mới hiểu."],
  "～だらけ": ["古い紙だらけ", "N + だらけ diễn tả đầy thứ gì đó, thường mang sắc thái bất lợi."],
  "～上げる": ["作り上げた", "Nhấn mạnh hoàn thành; chỉ kết hợp tự nhiên với một số động từ."],
  "～より": ["地球より高く跳べる", "地球 là mốc so sánh độ cao khi bật lên."],
  "～前に": ["日が暮れる前に戻った", "V thể từ điển hoặc Nの + 前に đặt mốc trước một sự việc."],
  "もし～たら": ["もし月が消えたら", "Đặt giả định để xét hệ quả."],
  "～てから": ["地図を確認してから進んだ", "Kiểm tra bản đồ xong rồi mới đi tiếp."],
  "～かもしれない": ["昔の町が地下に残っているかもしれない", "Nêu khả năng khi chưa đủ căn cứ để kết luận."],
  "～わけではない": ["完全になくなるわけではない", "Bác bỏ suy luận rằng thủy triều sẽ mất hẳn."],
  "～がち": ["運動不足になりがちだ", "Nêu xu hướng thiếu vận động, không khẳng định chắc chắn."],
  "～によって": ["場面によって変わる", "Trong câu này, tình huống là yếu tố khiến cách ứng xử thay đổi."],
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
  'school-1': ['突然 音 ～はずだ', [choose('予想と食い違う証拠を選ぼう。', ['忘れ物を取りに来た', 'ピアノの音が聞こえてきた'], 1, 'Chú ý âm thanh hai người thực sự nghe được.', 'Tiếng đàn là bằng chứng trái với dự đoán phòng nhạc không người; chưa đủ để kết luận có ma.')]],
  'school-2': ['先輩 後輩 ～ふりをする ～出す', [sort('実際に気づいたことと、ふるまいを分けよう。', ['気づいた', '気づかないふりをした'], ['実際', 'ふるまい'], [0, 1], 'Tách điều nhận ra khỏi cách họ tỏ ra bên ngoài.', 'Nhận ra sự việc là thực tế; giả vờ không biết là thái độ bên ngoài. ～ふりをする không làm thay đổi sự thật.')]],
  'school-3': ['相手 ～たまま ～出す', [order('電話の頼みごとを組み立てよう。', ['ほしい', '鏡を', '探して'], [1, 2, 0], 'Xếp tân ngữ trước động từ, rồi đặt phần diễn đạt mong muốn.', '探してほしい diễn đạt muốn người khác tìm, không phải bản thân muốn tìm (探したい).')]],
  'school-4': ['先輩 ～始める', [order('二人の行動を並べよう。', ['道を選んだ', '上り始めた', '地図を見つけた'], [1, 2, 0], 'Việc nào xảy ra trước khi đèn tắt giữa chừng?', '上り始める là bắt đầu lên cầu thang; tìm bản đồ rồi mới quyết định lối đi an toàn.')]],
  'school-5': ['友人 ～て初めて', [sort('発見につながった行動を結び付けよう。', ['場所が分かる', '地図の目印と廊下の番号を比べる'], ['きっかけ', '発見'], [1, 0], 'Trước 初めて, hai người đã làm gì?', 'So sánh bản đồ với số hành lang là điều kiện dẫn tới phát hiện. ～て初めて nhấn mạnh trước đó chưa biết.')]],
  'school-6': ['生年月日 ～だらけ', [{ ...choose('日付が書いてある紙を探そう。', ['給料', '出身', '生年月日'], 2, 'Chú ý loại ngày được ghi trên giấy mới.', '生年月日 gồm cả năm, tháng, ngày sinh; 誕生日 thường nói ngày sinh nhật.'), type: 'evidence' }]],
  'school-7': ['先輩 友人 ～出す', [order('手掛かりを見つけた順に並べよう。', ['鍵', '電話の絵', '生年月日', '地図'], [1, 3, 0, 2], 'Bắt đầu từ tờ giấy xuất hiện dưới bức chân dung.', 'Hình điện thoại → bản đồ → chìa khóa sau gương → ngày sinh. Mỗi manh mối tạo căn cứ cho hành động tiếp theo.'), choose('謎の正体は？', ['友人の仕掛け', '鏡の故障'], 0, 'Đọc lời giải thích về hộp đen, sợi chỉ và đoạn quay sẵn.', 'Lời chúc sinh nhật và phần giải thích về hộp phát âm, dây chỉ, điện thoại, cầu thang, gương và chìa khóa nối các manh mối. Người bạn sắp đặt, thầy hỗ trợ.')]],
  'midnight-call-1': ['相手 友人 ～ふりをする ～出す', [{ ...choose('相手が友人ではない手掛かりを選ぼう。', ['夜中だった', '名前を知らない'], 1, 'Người bạn thật có thể biết thông tin nào?', 'Mâu thuẫn giữa lời tự xưng bạn và việc không biết tên là căn cứ nghi ngờ, không phải chỉ vì gọi lúc nửa đêm.'), type: 'evidence' }]],
  'ancient-city-1': ['友人 故郷 ～て初めて', [{ ...choose('二枚の地図を比べて確認できる事実はどれ？', ['山の高さ', '川の位置'], 1, 'Tìm kết quả so sánh ngay sau 比べると.', 'Vị trí dòng sông khác nhau là thông tin quan sát được. Cùng tài liệu cũ, nó gợi giả thuyết nhưng chưa chứng minh có thị trấn dưới đất.'), type: 'compare', cards: ['古い地図', '今の地図'] }]],
  'island-1': ['友人 ～始める ～上げる', [order('救助を待ちながら何をしたか、順に並べよう。', ['目印を作る', '木を集める', '水を確認'], [2, 1, 0], 'Dùng 確認してから để xác định việc làm trước.', '確認してから → 集め始める → 作り上げる: chuẩn bị, bắt đầu, hoàn thành.')]],
  'mars-1': ['重力 約 実験 ～より ～前に', [{ type: 'lunar', prompt: '質量60 kgの人に働く重力は、月では約何kgfになる？', fixedMass: 60, hint: 'Dùng tỷ lệ gia tốc trọng trường bề mặt xấp xỉ 1/6.', feedback: 'Trong mô hình 1/6, vật có khối lượng 60 kg chịu lực hấp dẫn khoảng 10 kgf trên Mặt Trăng. Khối lượng vẫn là 60 kg.' }]],
  'moon-1': ['月 海 太陽 もし～たら', [sort('事実と仮説の前提を分けよう。', ['太陽も影響する', '月が消えたら'], ['事実', '仮説の前提'], [0, 1], 'もし đưa ra điều kiện đã xảy ra hay điều kiện giả định?', 'Ảnh hưởng của Mặt Trời là sự thật; Mặt Trăng biến mất là điều kiện giả định, không phải sự kiện thực tế.')]],
  'yokai-1': ['年上 知り合い ～ふりをする', [sort('年齢の違いと立場の違いを分けよう。', ['年上', '目上'], ['年齢', '立場'], [0, 1], 'Tách số tuổi với vai vế trong quan hệ.', '年上 chỉ hơn tuổi; 目上 chỉ vai vế. Hai khái niệm không nhất thiết trùng nhau.')]],
  'customs-1': ['友人 帰国 目上 ～によって', [sort('それぞれ何を表す？', ['目上', '年上'], ['立場', '年齢'], [0, 1], 'So sánh vai vế trong quan hệ với tuổi.', '目上 chỉ vai vế, không tự động đồng nghĩa với 年上. Cách chào còn phụ thuộc tình huống.')]],
  'time-travel-1': ['帰省 故郷 ～たまま ～出す', [sort('同じだったものと、違っていたものを分けよう。', ['建物', '駅の場所'], ['同じ', '違う'], [1, 0], 'Tìm hai chi tiết được đối chiếu bằng が.', 'Vị trí ga không đổi, các tòa nhà thay đổi. が đánh dấu sự đối lập; đây chưa phải bằng chứng du hành thời gian có thật.')]],
  'future-1': ['生活 ～がち', [sort('利点と課題を分けよう。', ['自由な時間', '運動不足'], ['利点', '課題'], [0, 1], 'Đối chiếu phần trước và phần sau しかし.', 'Thời gian tự do là lợi ích tiềm năng; ít cơ hội ra ngoài có thể gây thiếu vận động. Đây là kịch bản giả định.')]],
}

export const series = storyData.map(group => ({
  ...group, episodes: group.episodes.map(ep => {
    const [targets, tasks] = episodeWork[ep.id]
    return { ...ep, targets: targets.split(' '), tasks, series: group.id }
  }),
}))
export const episodes = series.flatMap(group => group.episodes)

const activity = (id, title, art, targets, tasks, writing = null) => ({
  id, title, art, targets: targets.split(' '), tasks, writing,
})

export const activities = [
  activity('mystery-file', '怪談ファイル', ['03-investigation-board', '05-detective-clues'], '～たまま ～はずだ', [
    sort('観察したことと推測を分けよう。', ['ピアノの音が聞こえた。', '音楽室には誰もいなかった。', '額の横に細い糸のようなものが見えた。', '幽霊がいるはずだ。'], ['記録', '推測'], [0, 0, 0, 1], 'Chọn nhóm theo điều trực tiếp nghe, nhìn và điều chỉ suy đoán.', 'Ba câu đầu ghi lại quan sát. はずだ biểu thị suy luận hoặc kỳ vọng; câu cuối không phải quan sát trực tiếp.'),
    { ...choose('幽霊だと断定せず、肖像画の仕掛けを疑う根拠を選ぼう。', ['A 音楽室のドアは開いたままだった。', 'B 額の横に細い糸のようなものが見えた。', 'C 幽霊がいるはずだ。'], 1, 'Tìm một quan sát ngay cạnh khung tranh; 開いたまま chỉ trạng thái cửa vẫn mở.', 'Vật giống sợi chỉ cạnh khung tranh là dấu hiệu quan sát được; chưa chứng minh cơ cấu hoạt động thế nào.'), type: 'evidence' },
  ]),
  activity('lunar-gravity', '科学シミュレーション', ['01-science-lab', '07-mars'], '約 ～より もし～たら', [
    { type: 'lunar', prompt: '月で物体に働く重力をkgfで予想しよう。', hint: 'Chia lực hấp dẫn trên Trái Đất cho sáu theo mô hình gần đúng.', feedback: 'Với cùng khối lượng, lực hấp dẫn ở Mặt Trăng khoảng 1/6 giá trị ở Trái Đất. Khi bỏ qua không khí và giữ cùng vận tốc ban đầu thẳng đứng, 月では地球より高く跳べる。' },
    choose('同じ初速なら、月では地球（　）高く跳べる。', ['より', 'まで'], 0, 'Tìm từ giới thiệu mốc so sánh.', 'より giới thiệu mốc so sánh là Trái Đất: với cùng vận tốc ban đầu, độ cao đạt được trên Mặt Trăng lớn hơn.'),
  ]),
  activity('escape-lock', '脱出ゲーム', ['02-cipher-box', '12-decoder-wheel'], '～てから', [
    { type: 'lock', prompt: '青は2、赤は5、白は8。赤は白より先に押す。青を押してから赤を押す。', options: ['青', '赤', '白'], expected: [0, 1, 2], hint: 'Ghép hai quan hệ trước–sau rồi đổi thứ tự màu sang số.', feedback: 'Mã 258: 青を押してから赤を押し、最後に白を押す。～てから chỉ hành động thứ nhất hoàn tất trước hành động thứ hai.' },
  ], production('Viết thứ tự bấm xanh trước, đỏ sau.', '青を押してから赤を押す。', 'てから nối hai hành động theo thứ tự.')),
  activity('grammar-diary', '冒険日記', ['11-field-journal'], '～たまま', [
    order('窓を開けた後で部屋を出た。それから友人に会った。出来事を並べよう。', ['部屋を出た', '友人に会った', '窓を開けた'], [2, 0, 1], 'Xác định hành động trước khi rời phòng.', 'Mở cửa sổ → rời phòng → gặp bạn. ～後で／それから xác định thứ tự; ～まま diễn tả trạng thái giữ nguyên.'),
    { type: 'gap', prompt: '友人は窓を開けた（　）、部屋を出た。', expected: 'まま', hint: 'Chú ý trạng thái vẫn giữ nguyên trong lúc rời phòng.', feedback: '窓を開けたまま: cửa sổ vẫn mở khi người bạn rời phòng. ～てから chỉ thứ tự, không đảm bảo trạng thái vẫn giữ nguyên.' },
  ], production('Viết nhật ký về chuyến trở về quê trong 帰省の日: nhân vật ra ngoài trong trạng thái nào?', '時計を持ったまま外に出た。', 'Kiểm tra trạng thái nào vẫn giữ nguyên.')),
  activity('world-mystery', '世界の謎', ['04-adventure-map', '06-ancient-ruins'], '故郷 ～かもしれない', [
    { ...multi('二枚の地図で異なる情報をすべて選ぼう。', ['川に対する町の位置', '町の名前', '人口'], [0, 1], 'Chỉ chọn thông tin nhìn thấy trên cả hai bản đồ.', 'Vị trí so với sông và tên thị trấn khác nhau. Không có dữ liệu dân số; nguyên nhân khác biệt vẫn là giả thuyết.'), type: 'compare', maps: [
      { title: '古い地図', description: '川の東に町Aがある。', town: '町A', bank: 'east' },
      { title: '今の地図', description: '川の西に町Bがある。', town: '町B', bank: 'west' },
    ] },
  ], production('Đề xuất giả thuyết từ hai bản đồ và nêu tư liệu cần kiểm tra để xác minh.', '昔は二つの町があったのかもしれない。古い記録を調べたい。', 'Phân biệt thông tin nhìn thấy với giả thuyết của bạn.')),
  activity('what-if', 'もしもシリーズ', ['09-time-portal', '07-mars'], '故郷 生活 もし～たら', [
    { type: 'branch', prompt: 'もしも…どんな行動を選ぶ？', options: ['100年前に行く', '月が消える'], branches: [['故郷の昔の生活を見る（当時の日記を探す）', '昔の駅を調べる（古い地図と比べる）'], ['潮の満ち引きを調べる（潮位を比べる）', '夜の明るさを比べる（月明かりの影響を考える）']], consequences: [['日記から昔の暮らしを知る手掛かりが得られる。', '地図から駅の位置や周辺の変化を調べられる。'], ['潮位の記録から潮の高さの差を比較できる。', '月明かりがない夜の明るさを予想できる。']], hint: 'Chọn một giả định rồi một hành động phù hợp để tìm hiểu hệ quả.', feedback: 'Cả hai hành động trong mỗi nhánh đều hợp lệ. Dùng もし～たら để mô tả điều kiện và giải thích hệ quả hoặc mục đích.' },
  ], production('Viết điều kiện và hệ quả dùng もし～たら、～たい hoặc ～だろう.', 'もし100年前に行けたら、故郷の昔の生活を見てみたい。', 'Kiểm tra cả điều kiện lẫn hệ quả.')),
  activity('yokai-guide', '妖怪図鑑', ['10-kitsune-mask'], '年上 目上 ～ふりをする', [
    sort('年齢と立場の表現を確認しよう。', ['年上', '目上'], ['年齢', '立場'], [0, 1], 'Phân biệt tuổi và vai vế.', '年上 là tuổi cao hơn; 目上 là vai vế cao hơn. Một người có thể thuộc một nhóm mà không thuộc nhóm còn lại.'),
  ], production('Tạo hồ sơ yêu quái hư cấu: đặt tên, nơi sống và đặc điểm dùng ～ふりをする.', '名前：森の狐（架空）／住む場所：森の神社の近く／特徴：眠っているふりをして旅人を観察する。', 'Nêu đủ ba trường; đặc điểm cho thấy sự khác biệt giữa bản chất và vẻ ngoài: Nのふり, V/Aイ thể thường + ふり hoặc Aナな + ふり.', ['名前', '住む場所', '特徴'])),
  activity('future-news', '未来ニュース', ['ep-future-world'], '生活 ～がち 友人', [
    sort('架空のニュース：ロボットが家事をするようになった。利点と課題を分けよう。', ['運動不足になりがちだ', '自由な時間が増える'], ['利点', '課題'], [1, 0], 'Tách lợi ích về thời gian và nguy cơ cho sức khỏe.', 'Thời gian rảnh là lợi ích tiềm năng; ít vận động là nguy cơ giả định. ～がち không đồng nghĩa với 必ず.'),
  ], production('Viết tiêu đề và một câu dùng 生活 cùng がち hoặc 友人.', '見出し：ロボットで家事の時間が減少／本文：便利な生活でも運動不足になりがちだ。', 'Kiểm tra tiêu đề nêu lợi ích trong bản tin hư cấu; câu thân bài dùng がち để nêu xu hướng, không khẳng định chắc chắn.', ['見出し', '本文'])),
  activity('fact-hypothesis', '真実か嘘か', ['07-mars', '03-investigation-board'], 'もし～たら ～わけではない', [
    sort('事実・仮説・誤りに分けよう。', ['太陽の引力も潮の満ち引きに関係する。', '月が消えたら、多くの場所で潮の高さの差が小さくなるだろう。', '月が消えれば潮の満ち引きは必ず完全になくなる。'], ['事実', '仮説', '誤り'], [0, 1, 2], 'Tách kiến thức đã biết, dự đoán có điều kiện và khẳng định tuyệt đối.', 'Câu 1 là sự thật; câu 2 là dự đoán có điều kiện; câu 3 là khẳng định tuyệt đối sai vì ảnh hưởng của Mặt Trời vẫn còn.'),
  ]),
  activity('story-sequence', '連続ストーリー', [], '～て初めて ～だらけ ～出す', [
    order('七つの出来事を順に並べよう。', ['鏡', '教室', '電話', '音楽室', '最後の謎', '肖像画', '階段'], [3, 5, 2, 6, 0, 1, 4], 'Bắt đầu ở phòng nhạc; theo từng manh mối dẫn sang cảnh kế tiếp.', 'Phòng nhạc → chân dung → điện thoại → cầu thang → gương → lớp học → lời giải. Mỗi manh mối tạo căn cứ cho hành động kế tiếp.'),
    choose('鏡の裏の発見が次の行動につながった理由は？', ['鏡の裏に鍵があった', '肖像画が動いた'], 0, 'Tìm vị trí phát hiện chìa khóa dùng để mở lớp.', 'Chìa khóa sau gương là điều kiện trực tiếp giúp mở lớp học; bức chân dung chuyển động chỉ là manh mối trước đó.'),
  ], production('Giải thích bằng hai câu cách bản đồ dẫn đến gương và chìa khóa dẫn đến lớp học.', '地図を見て初めて、鏡の場所が分かった。鏡の裏の鍵で教室を開けた。', 'Dùng ～て初めて cho phát hiện; giải thích tiếp quan hệ giữa chìa khóa và lớp học.')),
]
