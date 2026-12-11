import storyData from './n3-stories.json' with { type: 'json' }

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

function canonical(label) {
  return label.normalize('NFKC').replace(/[~〜\s]/g, '')
}

export function resolveN3Target(label, byId) {
  const id = knownTargets[label]
  const kind = id ? (id.startsWith('g-') ? 'grammar' : 'vocabulary') : (/^[～〜]|もし～/u.test(label) ? 'grammar' : 'vocabulary')
  const matches = id ? [] : [...byId.values()].filter(item => item.id.startsWith(kind === 'grammar' ? 'g-n3-' : 'v-n3-') && item.kind === kind && canonical(item.jp) === canonical(sourceForms[label] ?? label))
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
  'school-1': ['突然 音 ～はずだ', [choose('予想と食い違う証拠を選ぼう。', ['忘れ物を取りに来た', 'ピアノの音が聞こえてきた'], 1, '聞こえたものに注目。', 'Đáng lẽ trường vắng, nhưng họ nghe tiếng đàn.')], production('Đáng lẽ không có ai trong phòng.', '部屋には誰もいないはずだ。', 'Dùng thể thường trước はずだ để nói điều đáng lẽ đúng.')],
  'school-2': ['先輩 後輩 ～ふりをする ～出す', [sort('実際に気づいたことと、ふるまいを分けよう。', ['気づいた', '気づかないふりをした'], ['実際', 'ふるまい'], [0, 1], 'ふり…', 'Hai người đã nhận ra, rồi giả vờ như không thấy.')], production('Tôi giả vờ ngủ.', '寝ているふりをした。', 'Dùng thể thường của động từ trước ふり.')],
  'school-3': ['相手 ～たまま ～出す', [order('電話の頼みごとを組み立てよう。', ['ほしい', '鏡を', '探して'], [1, 2, 0], 'Vてほしい', '探してほしい diễn đạt lời nhờ người khác tìm.')], production('Rời phòng mà vẫn để cửa sổ mở.', '窓を開けたまま、部屋を出た。', 'Vたまま chỉ trạng thái còn nguyên. 言わないまま dùng dạng phủ định.')],
  'school-4': ['先輩 ～始める', [order('二人の行動を並べよう。', ['道を選んだ', '上り始めた', '地図を見つけた'], [1, 2, 0], '「途中で」の前は？', 'Họ lên cầu thang, tìm được bản đồ giữa đường rồi chọn lối đi.')], production('Bắt đầu tìm chìa khóa.', '鍵を探し始めた。', 'Bỏ ます rồi thêm 始める.')],
  'school-5': ['友人 ～て初めて', [sort('発見につながった行動を結び付けよう。', ['場所が分かる', '地図を見る'], ['きっかけ', '発見'], [1, 0], '「初めて」の前に何をした？', 'Việc xem bản đồ dẫn đến phát hiện vị trí gương.')], production('Chỉ sau khi đến Nhật mới hiểu.', '日本に来て初めて分かった。', 'Dùng Vて初めて cho điều chỉ nhận ra sau trải nghiệm đó.')],
  'school-6': ['生年月日 ～だらけ', [{ ...choose('日付が書いてある紙を探そう。', ['給料', '出身', '生年月日'], 2, '紙に書いてある日付に注目。', '生年月日 là ngày tháng năm sinh.'), type: 'evidence' }], production('Căn phòng đầy bụi.', '部屋はほこりだらけだった。', 'だらけ đứng sau danh từ, thường nói về thứ gây khó chịu.')],
  'school-7': ['先輩 友人 ～出す', [order('手掛かりを見つけた順に並べよう。', ['鍵', '電話の絵', '生年月日', '地図'], [1, 3, 0, 2], '肖像画の下の紙が最初。', 'Tranh điện thoại dẫn đến cầu thang, bản đồ dẫn đến gương và chìa khóa.'), choose('謎の正体は？', ['友人の仕掛け', '鏡の故障'], 0, '「実は」の後を読む。', 'Người bạn đã bày trò để làm hai người bất ngờ.')], production('Người bạn đột nhiên bật cười.', '友人が急に笑い出した。', 'Bỏ ます rồi thêm 出す để diễn tả hành động bất chợt bắt đầu.')],
  'midnight-call-1': ['相手 友人 ～ふりをする ～出す', [{ ...choose('相手が友人ではない手掛かりを選ぼう。', ['夜中だった', '名前を知らない'], 1, '本当の友人なら、何を知っている？', 'Người gọi tự xưng là bạn nhưng không biết tên người nghe.'), type: 'evidence' }], production('Giả vờ là người quen.', '知り合いのふりをした。', 'Dùng danh từ + のふり.')],
  'ancient-city-1': ['友人 故郷 ～て初めて', [{ ...choose('二枚の地図で位置が違うのは？', ['山の高さ', '川の位置'], 1, '「比べると」の後を読む。', 'Hai bản đồ cho thấy vị trí con sông khác nhau.'), type: 'compare', cards: ['古い地図', '今の地図'] }], production('Chỉ sau khi đọc tài liệu mới hiểu.', '資料を読んで初めて分かった。', 'Dùng Vて初めて để nối điều kiện với phát hiện.')],
  'island-1': ['友人 ～始める ～上げる', [order('救助を待ちながら何をしたか、順に並べよう。', ['目印を作る', '木を集める', '水を確認'], [2, 1, 0], '「確認してから」に注目。', 'Họ kiểm tra nước, gom gỗ rồi làm dấu hiệu để chờ cứu hộ.')], production('Hoàn thành bản đồ.', '地図を作り上げた。', 'Bỏ ます rồi thêm 上げる để nhấn việc làm xong.')],
  'mars-1': ['重力 約 実験 ～より ～前に', [{ type: 'lunar', prompt: '地球で60 kgを示す体重計は、月では何kg相当を示す？', fixedMass: 60, hint: '6で割ってみよう。', feedback: 'Khoảng 10 kg tương đương. Khối lượng vẫn là 60 kg.' }], production('Trọng lực Mặt Trăng nhỏ hơn Trái Đất.', '月の重力は地球より小さい。', 'より đánh dấu vế làm mốc so sánh.')],
  'moon-1': ['月 海 太陽 もし～たら', [sort('事実と仮説の前提を分けよう。', ['太陽も影響する', '月が消えたら'], ['事実', '仮説の前提'], [0, 1], '「もし」は何を示す？', 'Mặt Trời thực sự ảnh hưởng đến thủy triều. Mặt Trăng biến mất là giả định.')], production('Nếu Mặt Trăng biến mất, biển sẽ thay đổi.', 'もし月が消えたら、海は変化するだろう。', 'もし～たら đặt giả định. だろう giữ sắc thái dự đoán.')],
  'yokai-1': ['年上 知り合い ～ふりをする', [sort('年齢の違いと立場の違いを分けよう。', ['年上', '目上'], ['年齢', '立場'], [0, 1], '年齢には「年」がある。', '年上 là hơn tuổi. 目上 là ở vai vế cao hơn.')], production('Người quen lớn tuổi dẫn tôi đi.', '年上の知り合いが案内してくれた。', '年上の đứng trước danh từ. Tượng biết giả vờ là chi tiết hư cấu.')],
  'customs-1': ['友人 帰国 目上 ～によって', [sort('それぞれ何を表す？', ['目上', '年上'], ['立場', '年齢'], [0, 1], '相手との立場に注目。', 'Khi nói cách chào trong ngữ cảnh này, 目上 chỉ vai vế.')], production('Cách chào thay đổi tùy tình huống.', '場面によってあいさつの仕方が違う。', 'Dùng danh từ + によって để chỉ yếu tố quyết định sự khác biệt.')],
  'time-travel-1': ['帰省 故郷 ～たまま ～出す', [sort('同じだったものと、違っていたものを分けよう。', ['建物', '駅の場所'], ['同じ', '違う'], [1, 0], '「同じだったが」に注目。', 'Vị trí ga vẫn thế, nhưng các tòa nhà đã khác.')], production('Ra ngoài mà vẫn đeo kính.', '眼鏡をかけたまま外に出た。', 'Vたまま giữ nguyên trạng thái đeo kính.')],
  'future-1': ['生活 ～がち', [sort('利点と課題を分けよう。', ['自由な時間', '運動不足'], ['利点', '課題'], [0, 1], '「しかし」の後はどちら？', 'Thời gian tự do là lợi ích. Thiếu vận động là vấn đề có thể phát sinh.')], production('Tôi thường có xu hướng ở nhà.', '休みの日は家にこもりがちだ。', 'Bỏ ます rồi thêm がち để chỉ xu hướng, không khẳng định luôn xảy ra.')],
}

const understandingFeedback = {
  'school-1': 'Khi giáo viên mở cửa, tiếng đàn đột ngột dừng.',
  'school-2': 'Hai người nhận ra bức chân dung chuyển động, nhưng giả vờ không biết.',
  'school-3': 'Người gọi nhờ họ tìm chiếc gương và không nói tên mình.',
  'school-4': 'Tiền bối tìm thấy một bản đồ nhỏ trên tường.',
  'school-5': 'Chỉ sau khi xem bản đồ họ mới biết chiếc gương ở đâu.',
  'school-6': 'Tờ giấy ghi ngày tháng năm sinh.',
  'school-7': 'Người bạn đã dựng các trò bí ẩn để làm hai người bất ngờ.',
  'midnight-call-1': 'Người gọi giả làm bạn nhưng không biết tên người nghe.',
  'ancient-city-1': 'So sánh hai bản đồ khiến họ nhận ra có một thị trấn khác bên dưới.',
  'island-1': 'Họ hoàn thành dấu hiệu lớn để người cứu hộ nhìn thấy.',
  'mars-1': 'Với cùng vận tốc ban đầu, có thể nhảy cao hơn trên Mặt Trăng.',
  'moon-1': 'Thủy triều sẽ yếu hơn theo giả thuyết. Ảnh hưởng của Mặt Trời vẫn còn.',
  'yokai-1': 'Trong truyền thuyết, tượng cáo giả vờ ngủ.',
  'customs-1': 'Cách chào có thể thay đổi theo nơi, người đối diện và tình huống.',
  'time-travel-1': 'Người kể bước ra ngoài mà vẫn cầm đồng hồ.',
  'future-1': 'Ở nhà lâu hơn có thể dẫn đến thiếu vận động.',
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
    sort('記録と推測を分けよう。', ['部屋には誰もいなかった。', '窓は開いたままだった。', '廊下で足音が聞こえた。', '幽霊がいたに違いない。'], ['記録', '推測'], [0, 0, 0, 1], '「に違いない」は何を表す？', 'Ba câu đầu ghi nhận điều quan sát được. Bóng ma chỉ là suy đoán.'),
    { ...choose('閉まっていなかったものの記録を選ぼう。', ['A 部屋には誰もいなかった。', 'B 窓は開いたままだった。', 'C 廊下で足音が聞こえた。'], 1, '開いたまま…', 'Cửa sổ vẫn mở. まま cho biết trạng thái không đổi.'), type: 'evidence' },
  ]),
  activity('lunar-gravity', '科学シミュレーション', ['01-science-lab', '07-mars'], '約 ～より もし～たら', [
    { type: 'lunar', prompt: '月では体重計が何kg相当を示すか予想しよう。', hint: '地球での値を6で割る。', feedback: 'Trọng lượng giảm còn khoảng một phần sáu. Khối lượng không đổi.' },
    choose('月の重力は地球（　）小さい。', ['より', 'まで'], 0, '比較の基準を示す言葉。', 'より giới thiệu mốc so sánh, ở đây là trọng lực Trái Đất.'),
  ]),
  activity('escape-lock', '脱出ゲーム', ['02-cipher-box', '12-decoder-wheel'], '～てから', [
    { type: 'lock', prompt: '青は2、赤は5、白は8。赤より先に青を押す。白は最後に押す。', options: ['青', '赤', '白'], expected: [0, 1, 2], hint: '青は赤の前。白は最後。', feedback: '鍵を見つけた。 Mã 258 theo thứ tự xanh, đỏ, trắng.' },
  ], production('Viết thứ tự bấm xanh trước, đỏ sau.', '青を押してから赤を押す。', 'てから nối hai hành động theo thứ tự.')),
  activity('grammar-diary', '冒険日記', ['11-field-journal'], '～たまま', [
    order('窓を開けた後で部屋を出た。それから友人に会った。出来事を並べよう。', ['部屋を出た', '友人に会った', '窓を開けた'], [2, 0, 1], '出る前に窓を開けた。', 'Mở cửa sổ, rời phòng rồi gặp bạn.'),
    { type: 'gap', prompt: '友人は窓を開けた（　）、部屋を出た。', expected: 'まま', hint: '状態を変えずに行動する。', feedback: 'Mẫu Vたまま giữ nguyên trạng thái mở cửa sổ.' },
  ], production('Viết một dòng nhật ký dùng まま.', '地図を持ったまま森に入った。', 'Kiểm tra trạng thái nào vẫn giữ nguyên.')),
  activity('world-mystery', '世界の謎', ['04-adventure-map', '06-ancient-ruins'], '故郷 ～かもしれない', [
    { ...multi('二枚の地図で異なる情報をすべて選ぼう。', ['川の東西', '町の名前', '人口'], [0, 1], '地図にない情報は選ばない。', 'Vị trí và tên thị trấn khác nhau. Dân số chưa được ghi.'), type: 'compare', maps: [
      { title: '古い地図', description: '川の東に町Aがある。', town: '町A', bank: 'east' },
      { title: '今の地図', description: '川の西に町Bがある。', town: '町B', bank: 'west' },
    ] },
  ], production('Đề xuất một cách giải thích có thể đúng.', '昔は二つの町があったのかもしれない。', 'Phân biệt thông tin nhìn thấy với giả thuyết của bạn.')),
  activity('what-if', 'もしもシリーズ', ['09-time-portal', '07-mars'], '故郷 生活 もし～たら', [
    { type: 'branch', prompt: 'もしも…どんな行動を選ぶ？', options: ['100年前に行く', '月が消える'], branches: [['故郷の昔の生活を見る', '昔の駅を調べる'], ['潮の満ち引きを調べる', '夜の明るさを比べる']], consequences: ['その時代の記録を探そう。', '変化を観察しよう。'], hint: '場面と行動を一つずつ選ぶ。', feedback: 'Cả hai hành động trong mỗi nhánh đều hợp lệ.' },
  ], production('Viết điều kiện và hệ quả dùng もし～たら、～たい hoặc ～だろう.', 'もし100年前に行けたら、故郷の昔の生活を見てみたい。', 'Kiểm tra cả điều kiện lẫn hệ quả.')),
  activity('yokai-guide', '妖怪図鑑', ['10-kitsune-mask'], '年上 目上 ～ふりをする', [
    sort('年齢と立場の表現を確認しよう。', ['年上', '目上'], ['年齢', '立場'], [0, 1], '「年」は年齢。', 'Tuổi và vai vế có thể khác nhau.'),
  ], production('Tạo mục từ cho một yêu quái hư cấu.', '古い学校に住み、人間のふりをする妖怪だ。', 'Danh từ + のふり. Động từ thể thường + ふり.', ['名前', '住む場所', '特徴'])),
  activity('future-news', '未来ニュース', ['ep-future-world'], '生活 ～がち 友人', [
    sort('架空のニュース：ロボットが家事をするようになった。利点と課題を分けよう。', ['運動不足になりがちだ', '自由な時間が増える'], ['利点', '課題'], [1, 0], '自由な時間はどちら？', 'Robot làm việc nhà có thể tăng thời gian rảnh. Ít vận động là vấn đề cần lưu ý.'),
  ], production('Viết tiêu đề và một câu dùng 生活 cùng がち hoặc 友人.', '未来の生活と健康 — 便利な生活でも運動不足になりがちだ。', 'がち nói xu hướng trong kịch bản giả định.', ['見出し', '本文'])),
  activity('fact-hypothesis', '真実か嘘か', ['07-mars', '03-investigation-board'], 'もし～たら ～わけではない', [
    sort('事実・仮説・誤りに分けよう。', ['太陽も潮の満ち引きに影響する。', 'もし月が消えたら潮の満ち引きが弱くなると考えられる。', '月が消えると潮の満ち引きは完全になくなる。'], ['事実', '仮説', '誤り'], [0, 1, 2], '太陽の影響は残る。', 'Giả thuyết là dự đoán có điều kiện. Mặt Trời cũng ảnh hưởng nên thủy triều không mất hẳn.'),
  ]),
  activity('story-sequence', '連続ストーリー', [], '～て初めて ～だらけ ～出す', [
    order('七つの出来事を順に並べよう。', ['鏡', '教室', '電話', '音楽室', '最後の謎', '肖像画', '階段'], [3, 5, 2, 6, 0, 1, 4], '音楽室から始め、手掛かりの次を考える。', 'Phòng nhạc → chân dung → điện thoại → cầu thang → gương → lớp học → lời giải.'),
    choose('教室を開けられた理由は？', ['鏡の裏に鍵があった', '肖像画が動いた'], 0, 'どこで鍵を見つけた？', 'Họ tìm thấy chìa khóa sau gương.'),
  ], production('Giải thích bằng lời của bạn vì sao xem bản đồ giúp tìm được gương.', '地図を見て初めて、鏡の場所が分かった。', 'Nêu hành động và phát hiện theo đúng quan hệ.')),
]
