import { reviewedN1Comparisons } from './reviewed-n1-comparisons.js'

// Only authored contrasts are shown. A shared kanji or pronunciation alone is not a group.
const groups = [
  ['鋭い・鈍い', 'Cả hai có bên trái là 金. Nhìn 兑 gợi nét nhọn ở 鋭 và 屯 gợi đầu tù ở 鈍.', [
    ['鋭い', 'するどい', 'Sắc bén, nhạy', '鋭 có 兑 phía bên phải. Nghĩ đến mũi nhọn.', '鋭い刃'],
    ['鈍い', 'にぶい', 'Cùn, kém nhạy hoặc chậm', '鈍 có 屯 phía bên phải. Nét dưới cong gợi đầu tù.', '反応が鈍い'],
  ], 'glyph'],
  ['維持・支持', 'Cả hai đọc 持 là じ. 維 gợi giữ trạng thái, 支 gợi nâng đỡ hoặc ủng hộ.', [
    ['維持', 'いじ', 'Duy trì', 'Giữ chất lượng hiện có để chất lượng không giảm.', '品質を維持する'],
    ['支持', 'しじ', 'Ủng hộ', 'Bày tỏ sự ủng hộ với đề xuất, chính sách hoặc ứng viên.', '提案を支持する'],
  ], 'shared'],
  ['小柄・大柄', '小（こ）và 大（おお）đổi theo tầm vóc. Cả hai dùng 柄（がら）, với âm が hữu thanh.', [
    ['小柄', 'こがら', 'Tầm vóc nhỏ nhắn', '小 gợi nhỏ. Nhớ âm ngắn こ trước がら.', '小柄な人'],
    ['大柄', 'おおがら', 'Tầm vóc to lớn', '大 gợi lớn. Nhớ hai nhịp おお trước がら.', '大柄な人'],
  ]],
  ['見当・検討', 'Cùng đọc けんとう. Một bên là mức ước chừng, một bên là quá trình xem xét.', [
    ['見当', 'けんとう', 'Ước chừng, phỏng đoán', '見 gợi nhìn tình hình để ước chừng.', '見当をつける'],
    ['検討', 'けんとう', 'Xem xét, cân nhắc', '検 gợi kiểm tra. Xem kỹ các phương án trước khi chọn.', '計画を検討する'],
  ]],
  ['中継・中断・油断', 'Tín hiệu được nối, công việc bị ngắt, còn người thì mất cảnh giác.',
    [
      ['中継', 'ちゅうけい', 'Tiếp sóng, truyền tiếp', '中 là ở giữa, 継 là nối. Có trạm giữa để đưa tín hiệu đi tiếp.', '試合を生中継する', ['relay', 'Đi qua một trạm giữa']],
      ['中断', 'ちゅうだん', 'Gián đoạn giữa chừng', '中 là giữa chừng, 断 là cắt. Trận đấu bị ngắt và có thể tiếp tục sau.', '雨で試合が中断した', ['break', 'Đang diễn ra thì ngắt']],
      ['油断', 'ゆだん', 'Lơ là, mất cảnh giác', '“Dù đang” chỉ gợi âm gần đúng cho ゆだん. Dù đang an toàn, chớ hạ cảnh giác.', '最後まで油断しない', ['shield', 'Hạ cảnh giác']],
    ]],
  ['意向・意図', 'Một bên là người ta muốn đi theo hướng nào. Một bên là hành động được làm với mục đích gì.',
    [
      ['意向', 'いこう', 'Ý muốn, dự định', '向 gợi hướng. Hỏi ý người phụ trách trước khi quyết định.', '本人の意向を確認する', ['flow', 'Hỏi ý', 'Biết họ muốn gì']],
      ['意図', 'いと', 'Ý đồ, mục đích', 'Nhìn từ một việc đã làm về mục đích nằm sau nó.', '発言の意図を説明する', ['flow', 'Lời nói', 'Mục đích phía sau']],
    ]],
  ['志向・嗜好・思考', 'Cùng đọc しこう. Nhìn chữ và xem câu nói về định hướng, sở thích hay tư duy.',
    [
      ['志向', 'しこう', 'Xu hướng, định hướng', '志 là chí hướng. Bạn muốn hướng đến điều gì?', '安定志向が強い', ['flow', 'Định hướng', 'Ổn định']],
      ['嗜好', 'しこう', 'Sở thích, thị hiếu', '好 gợi thứ mình thích, thường là khẩu vị hay thị hiếu.', '消費者の嗜好を調べる'],
      ['思考', 'しこう', 'Tư duy, suy nghĩ', '思 và 考 cùng chỉ việc suy nghĩ.', '論理的に思考する'],
    ]],
  ['意義・異議', 'Cùng đọc いぎ. Ý nghĩa thì hỏi giá trị. Dị nghị thì có người lên tiếng phản đối.',
    [
      ['意義', 'いぎ', 'Ý nghĩa, giá trị', '意 gợi ý nghĩa. Hỏi việc ấy có giá trị gì.', '活動の意義を考える'],
      ['異議', 'いぎ', 'Ý kiến phản đối', '異 là khác, 議 là bàn luận. Đưa ý kiến khác ra phản đối.', '決定に異議を唱える'],
    ]],
  ['支障・師匠', 'Cùng đọc ししょう. Một người dạy nghề và một chướng ngại khiến việc bị trục trặc.',
    [
      ['支障', 'ししょう', 'Trở ngại, trục trặc', '障 gợi vật cản. Xem việc gì bị ảnh hưởng.', '業務に支障が出る'],
      ['師匠', 'ししょう', 'Thầy dạy nghề, sư phụ', '師 gợi người thầy. Xem ai truyền nghề cho ai.', '師匠から技を学ぶ'],
    ]],
  ['対照・対称', 'Cùng đọc たいしょう. Đặt cạnh để tìm khác biệt hay soi qua trục để tìm đối xứng?',
    [
      ['対照', 'たいしょう', 'Đối chiếu, tương phản', 'Đặt hai trường hợp cạnh nhau để thấy điểm khác biệt.', '二人の性格は対照的だ', ['flow', 'Trường hợp A', 'Trường hợp B']],
      ['対称', 'たいしょう', 'Đối xứng', 'Hai bên khớp khi soi qua trục hoặc tâm.', '左右対称の模様', ['mirror', 'Hai bên đối xứng']],
    ]],
  ['解除・解消・緩和', 'Xem điều gì thay đổi: một lệnh được gỡ, một vấn đề tan đi hay mức độ giảm xuống.',
    [
      ['解除', 'かいじょ', 'Gỡ bỏ, hủy hiệu lực', 'Có lệnh hoặc khóa đang áp dụng; giờ gỡ ra.', '警報を解除する', ['flow', 'Còn hiệu lực', 'Đã gỡ']],
      ['解消', 'かいしょう', 'Giải tỏa, xóa bỏ', '消 gợi tan đi. Sự bất an hay thiếu hụt được giải quyết.', '人手不足を解消する'],
      ['緩和', 'かんわ', 'Làm dịu, nới lỏng', '緩 gợi nới lỏng. Sức căng giảm xuống.', '痛みを緩和する', ['flow', 'Đau nhiều', 'Đau ít hơn']],
    ]],
  ['改善・改良', 'Tình hình tốt hơn hay bản thân món đồ được nâng cấp?',
    [
      ['改善', 'かいぜん', 'Cải thiện tình hình', '善 gợi tốt. Chỉnh để tình trạng hiện tại khá hơn.', '労働環境を改善する'],
      ['改良', 'かいりょう', 'Cải tiến sản phẩm, phương pháp', 'Sửa đặc tính của giống, máy hoặc sản phẩm.', '品種を改良する'],
    ]],
  ['改正・改定・改訂', 'Xác định thứ được sửa: luật, mức đã ấn định hay nội dung một ấn bản.',
    [
      ['改正', 'かいせい', 'Sửa đổi quy định, luật lệ', 'Nhìn vào điều khoản và quy tắc.', '法律を改正する'],
      ['改定', 'かいてい', 'Ấn định lại mức hoặc chế độ', '定 gợi mức đã định. Đặt lại giá hay mức phí.', '運賃を改定する'],
      ['改訂', 'かいてい', 'Sửa và cập nhật một ấn bản', '訂 gợi chỉnh bản thảo. Nhớ cặp sách cũ, sách tái bản.', '辞典を改訂する'],
    ]],
  ['修正・訂正・是正', 'Chỉnh phương án, đính chính chỗ sai, hay sửa tình trạng lệch chuẩn?',
    [
      ['修正', 'しゅうせい', 'Điều chỉnh, sửa lại', 'Bản kế hoạch vẫn dùng được, chỉ cần điều chỉnh một phần.', '計画を修正する'],
      ['訂正', 'ていせい', 'Đính chính một lỗi', 'Gạch chữ hoặc số đã ghi sai rồi thay bằng cái đúng.', '誤字を訂正する'],
      ['是正', 'ぜせい', 'Chấn chỉnh về đúng chuẩn', 'Sửa một chênh lệch hoặc tình trạng đáng ra phải khác.', '格差を是正する'],
    ]],
  ['推測・推定・推察', 'Cả ba đều suy từ manh mối. Phân biệt theo điều muốn đoán: khả năng, kết luận tạm thời, hay hoàn cảnh của người khác.',
    [
      ['推測', 'すいそく', 'Suy đoán', 'Có manh mối rồi đoán nguyên nhân có thể là gì.', '原因を推測する'],
      ['推定', 'すいてい', 'Ước định, suy ra một kết luận', '定 gợi chốt tạm một con số hoặc kết luận từ dữ kiện.', '年齢を推定する'],
      ['推察', 'すいさつ', 'Suy xét, đoán hiểu hoàn cảnh', '察 gợi 察する. Từ biểu hiện bên ngoài, hiểu điều người khác đang trải qua.', '相手の心情を推察する'],
    ]],
  ['見落とす・見逃す・見失う', 'Bỏ sót một chi tiết, bỏ lỡ cơ hội, hay mất dấu thứ đang theo dõi?',
    [
      ['見落とす', 'みおとす', 'Nhìn sót', 'Đọc văn bản rồi bỏ sót một lỗi ở giữa dòng.', '誤字を見落とす'],
      ['見逃す', 'みのがす', 'Bỏ lỡ, bỏ qua', 'Cơ hội đi qua ngay trước mắt rồi mất.', '好機を見逃す'],
      ['見失う', 'みうしなう', 'Mất dấu', 'Lúc đầu nhìn thấy người đó. Sau đó không còn thấy nữa.', '人混みで友人を見失う', ['flow', 'Đang thấy', 'Mất dấu']],
    ]],
  ['余地・余裕', 'Một chỗ để thay đổi hay phần dự trữ để làm việc thoải mái?',
    [
      ['余地', 'よち', 'Khoảng còn để thay đổi', 'Một ô còn trống trong phương án. Vẫn còn việc có thể sửa.', '改善の余地がある'],
      ['余裕', 'よゆう', 'Dư dả, còn nguồn lực', 'Đồng hồ còn mười phút đệm. Có thể làm việc thong thả.', '時間に余裕がある'],
    ]],
  ['補足・補充・補完', 'Thêm giải thích, châm cho đủ số lượng, hay bù một chức năng còn thiếu?',
    [
      ['補足', 'ほそく', 'Bổ sung giải thích', 'Ghi một chú thích bên cạnh câu vừa nói.', '説明を補足する'],
      ['補充', 'ほじゅう', 'Bổ sung cho đủ', 'Châm vào kho đang vơi hoặc bổ sung người còn thiếu.', '在庫を補充する'],
      ['補完', 'ほかん', 'Bù phần còn thiếu', 'Hai thứ bù nhược điểm cho nhau để hệ thống hoàn chỉnh.', '互いの弱点を補完する'],
    ]],
  ['補償・保障・保証', 'Cùng đọc ほしょう. Hỏi điều bạn muốn được bảo vệ: phần thiệt hại, cuộc sống, hay chất lượng đã cam kết.',
    [
      ['補償', 'ほしょう', 'Bồi thường thiệt hại', 'Đã có tổn thất. Bù lại bằng tiền hoặc lợi ích tương ứng.', '損害を補償する'],
      ['保障', 'ほしょう', 'Bảo đảm quyền lợi, an sinh', 'Bảo vệ một mức sống hoặc quyền được hưởng.', '生活を保障する'],
      ['保証', 'ほしょう', 'Cam kết chất lượng, bảo hành', 'Có giấy cam kết về sản phẩm hoặc trách nhiệm.', '品質を保証する'],
    ]],
  ['了承・承諾・承認', 'Đã hiểu và chấp nhận, đồng ý lời đề nghị, hay chính thức phê duyệt?',
    [
      ['了承', 'りょうしょう', 'Hiểu và chấp nhận', 'Thường dùng khi thông báo trước một điều và mong người nghe thông cảm.', 'あらかじめご了承ください'],
      ['承諾', 'しょうだく', 'Đồng ý lời đề nghị', 'Người được hỏi nói đồng ý với một đề nghị cụ thể.', '依頼を承諾する'],
      ['承認', 'しょうにん', 'Công nhận, phê duyệt', 'Người có thẩm quyền chính thức thông qua hồ sơ.', '申請を承認する'],
    ]],
  ['異動・転職・就任', 'Nhìn sự thay đổi ở đâu: phòng ban, công việc, hay chức vụ?',
    [
      ['異動', 'いどう', 'Điều chuyển công tác', 'Thường chuyển bộ phận hoặc vị trí trong cùng một tổ chức.', '営業部に異動する'],
      ['転職', 'てんしょく', 'Đổi việc', '職 là nghề, công việc. Chuyển sang một việc khác.', '別の会社に転職する'],
      ['就任', 'しゅうにん', 'Nhậm chức', 'Bắt đầu đảm nhiệm một chức vụ cụ thể.', '社長に就任する'],
    ]],
  ['収束・終息', 'Cùng đọc しゅうそく. Giảm dần và gom lại hay chấm dứt hẳn?',
    [
      ['収束', 'しゅうそく', 'Dần ổn định, thu hẹp lại', 'Các diễn biến tản ra dần hội tụ về một điểm. Sự rối ren dịu xuống.', '混乱が収束する', ['flow', 'Lan rộng', 'Thu hẹp']],
      ['終息', 'しゅうそく', 'Chấm dứt hẳn', '終 gợi điểm cuối. Sự việc đã đi đến hồi kết.', '流行が終息する', ['flow', 'Đang diễn ra', 'Đã kết thúc']],
    ]],
  ['根拠・証拠・手掛かり', 'Cái để lần tiếp, cái để chứng minh, và cái làm nền cho kết luận.',
    [
      ['手掛かり', 'てがかり', 'Manh mối', 'Một dấu vết giúp biết nên tìm tiếp ở đâu.', '解決の手掛かりを探す'],
      ['証拠', 'しょうこ', 'Bằng chứng', 'Thứ cho thấy sự việc đã xảy ra hoặc điều nói ra là đúng.', '犯行の証拠を示す'],
      ['根拠', 'こんきょ', 'Căn cứ', 'Dữ kiện hoặc lý lẽ chống đỡ kết luận.', '判断の根拠を説明する'],
    ]],
  ['適応・適用・適合', 'Thích nghi với nơi mới, đem quy tắc ra dùng, hay kiểm tra có khớp chuẩn?',
    [
      ['適応', 'てきおう', 'Thích ứng', 'Chính người hoặc vật thay đổi để phù hợp môi trường.', '環境に適応する'],
      ['適用', 'てきよう', 'Áp dụng', 'Đem luật, điều khoản hoặc phương pháp vào một trường hợp.', '新しい規則を適用する'],
      ['適合', 'てきごう', 'Phù hợp, tương thích', 'Bản thân sản phẩm khớp với điều kiện hay tiêu chuẩn.', '基準に適合する'],
    ]],
  ['本音・建前', 'Nhìn cùng một cuộc trò chuyện từ phía lời nói ra và điều thật sự nghĩ.',
    [
      ['本音', 'ほんね', 'Ý nghĩ thật trong lòng', 'Lời nói nếu được nói hết lòng mình.', '本音を打ち明ける'],
      ['建前', 'たてまえ', 'Lập trường nói ra ngoài', 'Lời phù hợp phép xã giao hoặc vai trò của người nói.', '建前と本音を使い分ける'],
    ]],
  ['余波・波及', 'Một bên là dư chấn còn lại. Một bên là quá trình tác động tới phạm vi khác.',
    [
      ['余波', 'よは', 'Dư âm, hệ quả còn lại', 'Viên sỏi đã chìm mà sóng vẫn còn.', '事故の余波が続く'],
      ['波及', 'はきゅう', 'Lan sang, lan rộng', 'Nhìn từ tâm ra ngoài. Tác động đến nơi khác.', '影響が他の業界にも波及する', ['flow', 'Nơi đầu tiên', 'Ngành khác']],
    ]],
]

const n3Groups = [
  ['年上・目上', 'Nhìn chữ đầu để phân biệt tuổi với vai vế. Người hơn tuổi có thể không giữ vai vế cao hơn.', [
    ['年上', 'としうえ', 'Hơn tuổi', '年 gợi 年齢, tuổi. So tuổi của hai người.', '三歳年上の友人'],
    ['目上', 'めうえ', 'Có vai vế cao hơn', 'Xem vai vế trong hoàn cảnh giao tiếp, chẳng hạn cấp trên ở nơi làm việc.', '目上の人にあいさつする'],
  ], 'reading', ['v-n3-mimi-004', 'v-n3-mimi-005']],
  ['先輩・後輩', '先 là trước, 後 là sau. Hãy nhìn thời điểm gia nhập cùng nhóm, như trường học hay công ty.', [
    ['先輩', 'せんぱい', 'Người vào trước', 'Có thể là người vào công ty sớm hơn, dù họ nhỏ tuổi hơn.', '会社の先輩に相談する'],
    ['後輩', 'こうはい', 'Người vào sau', 'Người mới vào hơn trong cùng một môi trường học hoặc làm việc.', '部活の後輩を手伝う'],
  ], 'reading', ['v-n3-mimi-006', 'v-n3-mimi-007']],
]

const aliases = new Map([['手がかり', '手掛かり']])
const comparisonKey = (word, kana) => JSON.stringify([aliases.get(word) ?? word, kana])
const groupByReading = new Map([...groups, ...reviewedN1Comparisons].flatMap(group =>
  group[2].map(([word, kana]) => [comparisonKey(word, kana), group])))

export function vocabularyComparison(item, entries) {
  if (item.kind !== 'vocabulary') return
  const key = comparisonKey(item.jp, item.kana)
  const group = n3Groups.find(group => group[4].includes(item.id)) ?? groupByReading.get(key)
  if (!group) return
  const [title, cue, authored, kind, ids] = group
  const cards = authored.flatMap(([word, kana, meaning, distinction, example, diagram], index) => {
    const memberKey = comparisonKey(word, kana)
    const entry = (memberKey === key ? [item] : entries).find(candidate =>
      candidate.kind === 'vocabulary' && comparisonKey(candidate.jp, candidate.kana) === memberKey
      && (!ids || candidate.id === ids[index]))
    return entry ? [{ entry, word, kana, meaning, distinction, example, diagram }] : []
  })
  if (cards.length > 1) return { title, cue, cards, ...(kind && { kind }) }
}
