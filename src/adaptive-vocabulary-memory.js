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

adaptiveVocabularyMemory.set("拒否", {"reading":["きょ","ひ"],"parts":[["拒","きょ","Cự: chống lại, không chấp nhận"],["否","ひ","Phủ: phủ nhận"]],"methods":["kanji","sharedReading"],"links":[{"word":["","拒","絶"],"kana":["","きょ","ぜつ"],"meaning":"Cự tuyệt"},{"word":["","否","定"],"kana":["","ひ","てい"],"meaning":"Phủ định"}],"cue":"Từ chối dứt khoát một yêu cầu hoặc đề nghị."})
adaptiveVocabularyMemory.set("補助", {"reading":["ほ","じょ"],"parts":[["補","ほ","Bổ: bù đắp, bổ sung"],["助","じょ","Trợ: giúp đỡ"]],"methods":["kanji","sharedReading"],"links":[{"word":["","補","足"],"kana":["","ほ","そく"],"meaning":"Bổ sung"},{"word":["援","助",""],"kana":["えん","じょ",""],"meaning":"Viện trợ"}],"cue":"Bổ sung phần còn thiếu để hỗ trợ người khác."})
adaptiveVocabularyMemory.set("寄与", {"reading":["き","よ"],"parts":[["寄","き","Ký: gửi, hướng tới"],["与","よ","Dữ: trao, cho"]],"methods":["kanji","sharedReading"],"links":[{"word":["","寄","付"],"kana":["","き","ふ"],"meaning":"Quyên góp"},{"word":["給","与",""],"kana":["きゅう","よ",""],"meaning":"Tiền lương"}],"cue":"Đóng góp vào một kết quả, thường dùng với に."})
adaptiveVocabularyMemory.set("指揮", {"reading":["し","き"],"parts":[["指","し","Chỉ: chỉ hướng"],["揮","き","Huy: vung, điều khiển"]],"methods":["kanji","sharedReading"],"links":[{"word":["","指","示"],"kana":["","し","じ"],"meaning":"Chỉ thị"},{"word":["発","揮",""],"kana":["はっ","き",""],"meaning":"Phát huy"}],"cue":"Điều hành người hoặc đội nhóm theo một hướng."})
adaptiveVocabularyMemory.set("小柄", {"reading":["こ","がら"],"parts":[["小","こ","Tiểu: nhỏ"],["柄","がら","Bính: dáng vẻ, đặc điểm"]],"methods":["kanji","sharedReading"],"links":[{"word":["大","柄",""],"kana":["おお","がら",""],"meaning":"Dáng người to lớn"},{"word":["人","柄",""],"kana":["ひと","がら",""],"meaning":"Nhân cách"}],"cue":"Nhớ cặp 小柄・大柄; giữ nguyên âm がら."})
adaptiveVocabularyMemory.set("怪しい", {"reading":["あや","しい"],"parts":[["怪","あや","Quái: kỳ lạ, đáng ngờ; có bộ 忄"]],"methods":["kanji"],"links":[],"cue":"怪しむ（あやしむ）là nghi ngờ; nhớ chung gốc あやし."})
adaptiveVocabularyMemory.set("催し", {"reading":["もよお","し"],"parts":[["催","もよお","Thôi: thúc giục, tổ chức"]],"methods":["kanji"],"links":[],"cue":"催す（もよおす）→ 催し（もよおし）→ 催し物（もよおしもの）. Chú ý viết よお, không phải よう."})
adaptiveVocabularyMemory.set("愉快", {"reading":["ゆ","かい"],"parts":[["愉","ゆ","Du: vui thích"],["快","かい","Khoái: sảng khoái"]],"methods":["kanji","sharedReading"],"links":[{"word":["","快","適"],"kana":["","かい","てき"],"meaning":"Thoải mái"}],"cue":"Cả 愉 và 快 đều có 忄. ゆかい không phải ゆうかい（誘拐）."})
adaptiveVocabularyMemory.set("息抜き", {"reading":["いき","ぬ","き"],"parts":[["息","いき","Tức: hơi thở"],["抜","ぬ","Bạt: rút, xả ra"]],"methods":["kanji","sharedReading"],"links":[{"word":["一","息",""],"kana":["ひと","いき",""],"meaning":"Nghỉ lấy hơi"},{"word":["手","抜","き"],"kana":["て","ぬ","き"],"meaning":"Làm qua loa"}],"cue":"Nghỉ để dễ thở, giải tỏa áp lực."})
adaptiveVocabularyMemory.set("常に", {"reading":["つね","に"],"parts":[["常","つね","Thường: thường trực"]],"methods":["kanji","sharedReading"],"links":[{"word":["","常","日頃"],"kana":["","つね","ひごろ"],"meaning":"Thường ngày"}],"cue":"常に gần nghĩa いつも, nhưng trang trọng hơn."})
adaptiveVocabularyMemory.set("高水準", {"reading":["こう","すい","じゅん"],"parts":[["高","こう","Cao: cao"],["水","すい","Thủy: nước"],["準","じゅん","Chuẩn: mốc, mức"]],"methods":["kanji","sharedReading"],"links":[{"word":["","高","級"],"kana":["","こう","きゅう"],"meaning":"Cao cấp"},{"word":["","水","分"],"kana":["","すい","ぶん"],"meaning":"Hàm lượng nước"},{"word":["基","準",""],"kana":["き","じゅん",""],"meaning":"Tiêu chuẩn"}],"cue":"水準 là mức độ đạt được; 高水準 là mức cao."})
adaptiveVocabularyMemory.set("見当", {"reading":["けん","とう"],"parts":[["見","けん","Kiến: nhìn"],["当","とう","Đương: trúng, ứng với"]],"methods":["kanji"],"links":[],"cue":"見当がつく: đoán được. Cùng âm với 検討（けんとう）nhưng 検討する là xem xét."})
adaptiveVocabularyMemory.set("検討", {"reading":["けん","とう"],"parts":[["検","けん","Kiểm: kiểm tra"],["討","とう","Thảo: xem xét, thảo luận"]],"methods":["kanji","sharedReading"],"links":[{"word":["","検","査"],"kana":["","けん","さ"],"meaning":"Kiểm tra"},{"word":["","討","論"],"kana":["","とう","ろん"],"meaning":"Thảo luận"}],"cue":"検討する là cân nhắc; 見当がつく là đoán được."})

adaptiveVocabularyMemory.set('錆びる', {"reading":["さび","る"],"methods":["kanji","sound"],"diagram":"rust","parts":[["錆","さび","Tú: gỉ; gồm 金 và 青."]],"sequence":[["寂しい（さびしい）","ja","Cô đơn"],["錆びる（さびる）","ja","Bị gỉ"]],"cue":"Chiếc xe đạp bị bỏ mặc, cô đơn（寂しい）đến mức gỉ sét（錆びる）. Kim loại xuất hiện lớp gỉ màu xanh hoặc nâu. Ngoài nghĩa kim loại bị gỉ, còn diễn tả kỹ năng bị mai một do lâu ngày không sử dụng.\n腕が錆びる — Tay nghề bị mai một.","collocation":["腕が錆びる","うでがさびる","Tay nghề bị mai một."],"note":"金 + 青 là liên tưởng mặt chữ, không phải giải thích nguồn gốc lịch sử."})
adaptiveVocabularyMemory.set('さびる', adaptiveVocabularyMemory.get('錆びる'))
adaptiveVocabularyMemory.set('錆', {"reading":["さび"],"methods":["kanji","sound"],"diagram":"rust","parts":[["錆","さび","Tú: gỉ; gồm 金 và 青."]],"sequence":[["寂しい（さびしい）","ja","Cô đơn"],["錆びる（さびる）","ja","Bị gỉ"]],"cue":"Gỉ sét trên kim loại; 錆びる là bị gỉ.","collocation":["腕が錆びる","うでがさびる","Tay nghề bị mai một."],"note":"金 + 青 là liên tưởng mặt chữ, không phải giải thích nguồn gốc lịch sử."})

adaptiveVocabularyMemory.set('定める', {"reading":["さ","だめ","る"],"methods":["sound"],"sequence":[["差（さ）","ja","Chênh lệch"],["駄目（だめ）","ja","Không được"],["る","ja","Đuôi động từ"]],"cue":"Có sự chênh lệch（差）là không được（駄目）, nên phải quy định tiêu chuẩn（定める）.","note":"Ghép âm さ＋だめ＋る để ghi nhớ, không phải nguồn gốc của từ.","collocation":["基準を定める","きじゅんをさだめる","Xác lập tiêu chuẩn."]})
adaptiveVocabularyMemory.set('さだめる', adaptiveVocabularyMemory.get('定める'))

adaptiveVocabularyMemory.set('加工', {"reading":["か","こう"],"methods":["image"],"diagram":"kakou-homophones","meaning":"Chế biến, gia công.","collocation":["食品加工","しょくひんかこう","Chế biến thực phẩm."]})

adaptiveVocabularyMemory.set('下降', {"reading":["か","こう"],"methods":["image"],"diagram":"kakou-homophones","meaning":"Đi xuống, suy giảm.","collocation":["気温が下降する","きおんがかこうする","Nhiệt độ giảm."]})

adaptiveVocabularyMemory.set('河口', {"reading":["か","こう"],"methods":["image"],"diagram":"kakou-homophones","meaning":"Cửa sông.","collocation":["川の河口","かわのかこう","Cửa sông."]})

adaptiveVocabularyMemory.set('尖る', {"reading":["とが","る"],"methods":["image","kanji"],"diagram":"togaru-otoru","meaning":"Nhọn, sắc nhọn.","collocation":["先が尖る","さきがとがる","Đầu nhọn."]})

adaptiveVocabularyMemory.set('劣る', {"reading":["おと","る"],"methods":["image","kanji"],"diagram":"togaru-otoru","meaning":"Kém hơn, thua kém.","collocation":["性能が劣る","せいのうがおとる","Hiệu năng kém hơn."]})

adaptiveVocabularyMemory.set('受け止める', {"reading":["うけ","とめる"],"methods":["image"],"diagram":"accept-adopt","meaning":"Tiếp nhận nghiêm túc, chưa chắc đã đồng ý.","collocation":["意見を受け止める","いけんをうけとめる","Tiếp nhận ý kiến nghiêm túc."]})

adaptiveVocabularyMemory.set('受け入れる', {"reading":["うけ","いれる"],"methods":["image"],"diagram":"accept-adopt","meaning":"Chấp nhận, tiếp nhận.","collocation":["意見を受け入れる","いけんをうけいれる","Chấp nhận ý kiến."]})

adaptiveVocabularyMemory.set('取り入れる', {"reading":["とり","いれる"],"methods":["image"],"diagram":"accept-adopt","meaning":"Tiếp thu và đưa vào áp dụng.","collocation":["意見を取り入れる","いけんをとりいれる","Tiếp thu và áp dụng ý kiến."]})
