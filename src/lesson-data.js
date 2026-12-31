import { n1TopicLessons } from './n1-topic-lessons.js'

// Original practice prompts built around entries already present in Tettei and Grammar N1 / NEW.
export const additionalLessons = [
  {
    id: 'marketing-response',
    title: 'Chọn kênh quảng bá theo phản hồi',
    description: 'Phân tích phản ứng của khách hàng để quyết định có nên đổi phương tiện truyền thông.',
    words: ['顧客', '反応', '分析', '媒体', '宣伝', '改善', '促進'],
    patterns: ['N いかんでは', 'N を踏まえて'],
    drill: {
      instruction: 'Chọn mẫu diễn tả quyết định phụ thuộc vào phản ứng.',
      prompt: '顧客の反応（　）、宣伝に使う媒体を変える可能性がある。',
      options: ['いかんでは', 'ならでは', 'を皮切りに'],
      answer: 0, target: 'N いかんでは',
      explanation: 'N いかんでは diễn tả một kết quả hoặc quyết định có thể thay đổi tùy vào N.',
    },
    practice: {
      promptVi: 'Dựa trên kết quả phân tích phản ứng của khách hàng, chúng tôi đã cải thiện cách quảng bá.',
      promptEn: 'Based on the analysis of customer reactions, we improved the way we promote the product.',
      example: '顧客の反応を分析した結果を踏まえて、宣伝の方法を改善した。',
      targets: ['顧客', '反応', '分析', '宣伝', '改善', 'N を踏まえて'],
    },
    journey: {
      id: 'decision', title: 'Ra quyết định', layout: 'branch',
      nodes: [
        { id: 'customer-response', role: 'Phân tích', jp: '顧客の反応を分析する', kana: 'こきゃくのはんのうをぶんせきする', en: 'Analyse customer reactions', vi: 'Phân tích phản ứng khách hàng', art: 'topic-2', words: ['顧客', '反応', '分析'] },
        { id: 'switch-media', role: 'Phương án 1', jp: '宣伝媒体を変更する', kana: 'せんでんばいたいをへんこうする', en: 'Change the promotional channel', vi: 'Đổi phương tiện quảng bá', art: 'journey-decision', words: ['宣伝', '媒体'] },
        { id: 'improve-promotion', role: 'Phương án 2', jp: '宣伝の方法を改善する', kana: 'せんでんのほうほうをかいぜんする', en: 'Improve the way the product is promoted', vi: 'Cải thiện cách quảng bá', art: 'topic-1', words: ['宣伝', '改善'] },
      ],
      links: ['Nếu kênh hiện tại tiếp cận sai đối tượng', 'Nếu cần điều chỉnh cách truyền tải'],
      summary: [
        '顧客の反応を分析し、その結果を踏まえて宣伝媒体を変更するか、宣伝の方法を改善するかを決める。',
        'Analyse customer reactions, then decide whether to change the channel or improve the way the product is promoted.',
        'Phân tích phản ứng khách hàng rồi quyết định đổi kênh hay cải thiện cách quảng bá.',
      ],
    },
  },
  {
    id: 'hr-transfer',
    title: 'Điều chuyển và phát triển nhân lực',
    description: 'Chuẩn bị trước khi nhận nhiệm vụ mới và tận dụng việc điều chuyển để phát triển nhân lực.',
    words: ['人材', '育成', '部署', '異動', '勤務', '雇用', '適応', '継続'],
    patterns: ['〜を機に', '〜に先立ち'],
    drill: {
      instruction: 'Chọn mẫu diễn tả việc chuẩn bị trước khi đi làm.',
      prompt: '新しい部署での勤務（　）、担当業務の説明を受けた。',
      options: ['を皮切りに', 'に先立ち', 'ならでは'],
      answer: 1, target: '〜に先立ち',
      explanation: '〜に先立ち đặt một việc trước sự kiện chính, thường là công tác chuẩn bị.',
    },
    practice: {
      promptVi: 'Nhân dịp chuyển sang bộ phận khác, tôi bắt đầu tham gia công tác phát triển nhân lực.',
      promptEn: 'On transferring to another department, I started working on staff development.',
      example: '別の部署への異動を機に、人材育成に取り組み始めた。',
      targets: ['部署', '異動', '人材', '育成', '〜を機に'],
    },
    journey: {
      id: 'process', title: 'Quy trình', layout: 'chain',
      nodes: [
        { id: 'transfer', role: 'Thay đổi', jp: '新しい部署への異動', kana: 'あたらしいぶしょへのいどう', en: 'Transfer to a new department', vi: 'Điều chuyển sang bộ phận mới', art: 'journey-decision', words: ['部署', '異動'] },
        { id: 'prepare', role: 'Chuẩn bị', jp: '勤務に先立つ準備', kana: 'きんむにさきだつじゅんび', en: 'Preparation before starting work', vi: 'Chuẩn bị trước khi làm việc', art: 'journey-analysis', words: ['勤務', '適応'] },
        { id: 'development', role: 'Mục tiêu', jp: '人材育成の継続', kana: 'じんざいいくせいのけいぞく', en: 'Continuing staff development', vi: 'Duy trì phát triển nhân lực', art: 'topic-3', words: ['人材', '育成', '継続'] },
      ],
      links: ['Trước khi nhận việc', 'Sau khi đã thích nghi'],
      summary: [
        '新しい部署への異動が決まり、勤務に先立って準備を進め、異動後も人材育成を継続する。',
        'Once the transfer is confirmed, prepare before starting work and continue staff development afterward.',
        'Khi có quyết định điều chuyển, hãy chuẩn bị trước khi nhận việc và tiếp tục phát triển nhân lực sau đó.',
      ],
    },
  },
  {
    id: 'local-travel',
    title: 'Du ngoạn cuối tuần và nét riêng địa phương',
    description: 'Mô tả lý do khu vực đông khách và giới thiệu nét hấp dẫn riêng của một địa điểm.',
    words: ['行楽', '徒歩', '路地', '施設', '繁盛'],
    patterns: ['N ならでは', '〜とあって'],
    drill: {
      instruction: 'Chọn mẫu diễn tả nét hấp dẫn riêng của một địa phương.',
      prompt: '地元の人々が守ってきた路地には、この地域（　）の魅力がある。',
      options: ['を機に', 'いかんでは', 'ならでは'],
      answer: 2, target: 'N ならでは',
      explanation: 'N ならではの dùng trước danh từ để nhấn mạnh nét đặc trưng riêng có của N.',
    },
    practice: {
      promptVi: 'Vì là cuối tuần trong mùa du ngoạn, các cửa hàng quanh cơ sở đó rất đông khách.',
      promptEn: 'As it was a weekend during the outing season, the shops around the facility were doing brisk business.',
      example: '行楽シーズンの週末とあって、施設の周辺にある店は繁盛していた。',
      targets: ['行楽', '施設', '繁盛', '〜とあって'],
    },
    journey: {
      id: 'clusters', title: 'Cụm ngữ nghĩa', layout: 'groups',
      nodes: [
        { id: 'outing', role: 'Mục đích và di chuyển', jp: '徒歩で行楽へ', kana: 'とほでこうらくへ', en: 'Go on an outing on foot', vi: 'Đi bộ du ngoạn', art: 'topic-8', words: ['徒歩', '行楽'] },
        { id: 'local-places', role: 'Địa điểm', jp: '路地と周辺の施設', kana: 'ろじとしゅうへんのしせつ', en: 'Side streets and nearby facilities', vi: 'Ngõ nhỏ và các cơ sở lân cận', art: 'item-garden', words: ['路地', '施設'] },
        { id: 'shops', role: 'Hoạt động địa phương', jp: '店が繁盛する', kana: 'みせがはんじょうする', en: 'Shops do brisk business', vi: 'Các cửa hàng buôn bán phát đạt', art: 'topic-1', words: ['繁盛'] },
      ],
      links: [],
      summary: [
        '行楽シーズンの週末とあって、観光施設へ向かう人が徒歩で路地を通り、沿道の店が繁盛していた。',
        'On a weekend during the outing season, people walked through the side streets toward the tourist facilities, and the shops along the way were busy.',
        'Vì là cuối tuần trong mùa du ngoạn, khách đi bộ qua các ngõ nhỏ đến khu tham quan, và các cửa hàng dọc đường buôn bán rất nhộn nhịp.',
      ],
    },
  },
  ...n1TopicLessons,
]

export const lessonGlosses = {
  '反応': 'reaction / response', '改善': 'improvement', '促進': 'promotion / acceleration',
  '育成': 'development / training', '部署': 'department', '異動': 'personnel transfer',
  '勤務': 'work / service', '適応': 'adaptation', '継続': 'continuation',
  '徒歩': 'on foot', '路地': 'alley / side street', '施設': 'facility', '繁盛': 'brisk business / prosperity',
  'N いかんでは': 'depending on N', '〜を機に': 'take the opportunity of / on the occasion of',
  '〜に先立ち': 'prior to / ahead of', 'N ならでは': 'unique to N', '〜とあって': 'given the special circumstance that',
}

export const lessonUsage = {
  '反応': { collocations: ['顧客の反応を見る'], example: ['予想より良い反応が得られた。', 'Phản ứng thu được tích cực hơn dự đoán.'] },
  '媒体': { collocations: ['宣伝媒体を選ぶ'], example: ['対象に合った媒体を選んだ。', 'Chúng tôi đã chọn kênh phù hợp với đối tượng.'] },
  '改善': { collocations: ['宣伝の方法を改善する'], example: ['調査結果をもとにサービスを改善した。', 'Chúng tôi đã cải thiện dịch vụ dựa trên kết quả khảo sát.'] },
  '促進': { collocations: ['販売を促進する'], example: ['試供品を配って販売を促進する。', 'Phát hàng mẫu để thúc đẩy bán hàng.'] },
  '部署': { collocations: ['別の部署に異動する'], example: ['来月から別の部署で働く。', 'Từ tháng sau tôi sẽ làm việc ở bộ phận khác.'] },
  '異動': { collocations: ['別の部署への異動'], example: ['四月に営業部への異動が決まった。', 'Việc chuyển sang phòng kinh doanh vào tháng tư đã được quyết định.'] },
  '勤務': { collocations: ['会社に勤務する'], example: ['新しい職場での勤務が始まった。', 'Tôi đã bắt đầu làm việc ở nơi mới.'] },
  '適応': { collocations: ['新しい環境に適応する'], example: ['新しい職場に適応するには時間がかかる。', 'Cần thời gian để thích nghi với nơi làm việc mới.'] },
  '人材': { collocations: ['人材を育成する'], example: ['現場を支える人材を育成する。', 'Chúng tôi đào tạo nhân lực để hỗ trợ công việc tại hiện trường.'] },
  '育成': { collocations: ['人材育成に取り組む'], example: ['若手の育成に力を入れている。', 'Chúng tôi chú trọng phát triển đội ngũ trẻ.'] },
  '継続': { collocations: ['研修を継続する'], example: ['異動後も研修を継続する。', 'Tiếp tục đào tạo ngay cả sau khi điều chuyển.'] },
  '雇用': { collocations: ['雇用を維持する'], example: ['会社は雇用の維持を目指している。', 'Công ty đặt mục tiêu duy trì việc làm.'] },
  '徒歩': { collocations: ['徒歩で向かう'], example: ['駅から施設まで徒歩で向かう。', 'Đi bộ từ nhà ga tới cơ sở đó.'] },
  '行楽': { collocations: ['行楽シーズン'], example: ['秋は行楽に出かける人が多い。', 'Mùa thu có nhiều người đi du ngoạn.'] },
  '路地': { collocations: ['狭い路地を通る'], example: ['狭い路地の奥に小さな店がある。', 'Có một cửa hàng nhỏ ở cuối ngõ hẹp.'] },
  '施設': { collocations: ['観光施設を利用する'], example: ['週末は周辺の施設も混雑する。', 'Cuối tuần, các cơ sở xung quanh cũng đông người.'] },
  '繁盛': { collocations: ['店が繁盛する'], example: ['行楽シーズンには沿道の店が繁盛する。', 'Vào mùa du ngoạn, các cửa hàng dọc đường buôn bán nhộn nhịp.'] },
}

