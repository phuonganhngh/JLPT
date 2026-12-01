import { lessonUsage } from './lesson-data.js'

// The map links phrases to existing vocabulary records. Phrases are context, not study cards.
const phrases = {
  decline: {
    role: 'Nguyên nhân', jp: '収益の減少', kana: 'しゅうえきのげんしょう', en: 'A decline in earnings', vi: 'Doanh thu sụt giảm',
    art: 'journey-decline', words: ['収益', '減少'],
  },
  analyse: {
    role: 'Phân tích', jp: '業績を分析する', kana: 'ぎょうせきをぶんせきする', en: 'Analyse business performance', vi: 'Phân tích kết quả kinh doanh',
    art: 'journey-analysis', words: ['業績', '分析'],
  },
  review: {
    role: 'Quyết định', jp: '経費の見直し', kana: 'けいひのみなおし', en: 'A review of expenses', vi: 'Rà soát chi phí',
    art: 'journey-analysis', words: ['経費'],
  },
  cut: {
    role: 'Hành động', jp: '経費の削減', kana: 'けいひのさくげん', en: 'Expense reduction', vi: 'Cắt giảm chi phí',
    art: 'journey-action', words: ['経費', '削減'],
  },
  ads: {
    role: 'Hành động', jp: '宣伝の規模を見直す', kana: 'せんでんのきぼをみなおす', en: 'Review the scale of advertising', vi: 'Xem lại quy mô quảng bá',
    art: 'journey-decision', words: ['宣伝', '規模'],
  },
  performance: {
    role: 'Kết quả kinh doanh', jp: '業績と収益', kana: 'ぎょうせきとしゅうえき', en: 'Business performance and earnings', vi: 'Kết quả kinh doanh và doanh thu',
    art: 'journey-decline', words: ['業績', '収益'],
  },
  expenses: {
    role: 'Kiểm soát chi phí', jp: '経費と削減', kana: 'けいひとさくげん', en: 'Expenses and cost reduction', vi: 'Chi phí và cắt giảm',
    art: 'journey-action', words: ['経費', '削減'],
  },
  marketing: {
    role: 'Thị trường', jp: '顧客と宣伝', kana: 'こきゃくとせんでん', en: 'Customers and promotion', vi: 'Khách hàng và quảng bá',
    art: 'topic-1', words: ['顧客', '宣伝'],
  },
  earningsWord: {
    role: 'Khoản thu', jp: '収益', kana: 'しゅうえき', en: 'Earnings', vi: 'Doanh thu, lợi nhuận',
    art: 'journey-compare', words: ['収益'],
  },
  expensesWord: {
    role: 'Khoản chi', jp: '経費', kana: 'けいひ', en: 'Business expenses', vi: 'Chi phí kinh doanh',
    art: 'journey-analysis', words: ['経費'],
  },
  spend: {
    role: 'Chữ chung · PHÍ', jp: '費', kana: 'ひ', en: 'Expense or expenditure', vi: 'Chi phí, hao phí',
    art: 'journey-family', words: [],
  },
  waste: {
    role: 'Chi tiêu lãng phí', jp: '浪費', kana: 'ろうひ', en: 'Wasteful spending', vi: 'Lãng phí',
    art: 'journey-action', words: ['浪費'],
  },
}

const maps = [
  {
    id: 'cause', title: 'Nguyên nhân và hệ quả', layout: 'chain', steps: ['decline', 'review', 'cut'],
    links: ['Dẫn đến rà soát', 'Triển khai quyết định'],
    summary: [
      '収益が減少したため、会社は経費を見直し、不要な経費を削減した。',
      'As earnings fell, the company reviewed its expenses and cut unnecessary costs.',
      'Do doanh thu giảm, công ty rà soát chi phí và cắt các khoản không cần thiết.',
    ],
  },
  {
    id: 'process', title: 'Quy trình', layout: 'chain', steps: ['analyse', 'review', 'cut'],
    links: ['Dựa vào phân tích', 'Thực hiện'],
    summary: [
      '業績を分析し、経費を見直したうえで、不要な支出を削減する。',
      'Analyse performance, review expenses, and then reduce unnecessary spending.',
      'Phân tích kết quả kinh doanh, rà soát chi phí rồi cắt giảm các khoản chi không cần thiết.',
    ],
  },
  {
    id: 'decision', title: 'Ra quyết định', layout: 'branch', steps: ['analyse', 'cut', 'ads'],
    links: ['Nếu có chi phí không cần thiết', 'Nếu quảng bá kém hiệu quả'],
    summary: [
      '業績を分析し、不要な支出があれば経費を削減し、宣伝の効果が低ければ宣伝の規模を見直す。',
      'Analyse performance, cut unnecessary expenses, and reconsider the scale of advertising if it is ineffective.',
      'Phân tích kết quả kinh doanh, cắt các khoản chi không cần thiết và xem lại quy mô quảng bá nếu hiệu quả thấp.',
    ],
  },
  {
    id: 'clusters', title: 'Cụm ngữ nghĩa', layout: 'groups', steps: ['performance', 'expenses', 'marketing'],
    links: [],
    summary: [
      '顧客の反応と宣伝の効果を調べ、収益と経費を確認し、必要に応じて経費を削減して業績の改善を目指す。',
      'Check customer response and advertising effectiveness, review earnings and expenses, and cut costs as needed to improve performance.',
      'Xem phản ứng của khách hàng và hiệu quả quảng bá, kiểm tra doanh thu và chi phí, rồi cắt giảm khi cần để cải thiện kết quả kinh doanh.',
    ],
  },
  {
    id: 'comparison', title: 'Đối chiếu từ vựng', layout: 'compare', steps: ['earningsWord', 'expensesWord'],
    links: ['Đối chiếu'],
    summary: [
      '収益は事業から得られるお金で、経費は事業を行うためにかかる費用だ。',
      'Earnings are money brought in by the business, while expenses are costs incurred in running it.',
      'Doanh thu là khoản thu từ hoạt động kinh doanh, còn chi phí là khoản bỏ ra để vận hành.',
    ],
  },
  {
    id: 'kanji', title: 'Họ từ Kanji', layout: 'family', steps: ['spend', 'expensesWord', 'waste'],
    links: ['費 · Khoản chi cho hoạt động', '費 · Tiêu tốn, lãng phí'],
    summary: [
      '「経費」と「浪費」は「費」を含む。経費を分析して、資金の浪費を防ぐ。',
      'Both 経費 and 浪費 contain 費. Reviewing expenses helps prevent wasteful spending.',
      '経費 và 浪費 cùng chứa chữ 費. Phân tích chi phí giúp tránh lãng phí tiền bạc.',
    ],
  },
]

export const usage = {
  ...lessonUsage,
  '収益': { collocations: ['収益が減少する', '収益を上げる'], example: ['新しいサービスで収益が増えた。', 'Doanh thu tăng nhờ dịch vụ mới.'] },
  '減少': { en: 'decrease / decline', vi: 'giảm sút, sụt giảm', collocations: ['売上が減少する'], example: ['昨年より売上が減少した。', 'Doanh số giảm so với năm ngoái.'] },
  '経費': { collocations: ['経費を見直す', '経費を削減する'], example: ['来月の経費を見直す。', 'Chúng tôi sẽ rà soát chi phí tháng tới.'] },
  '削減': { collocations: ['経費の削減', 'コストを削減する'], example: ['輸送コストを削減した。', 'Chúng tôi đã cắt giảm phí vận chuyển.'] },
  '業績': { collocations: ['業績を分析する', '業績が改善する'], example: ['四半期ごとに業績を確認する。', 'Chúng tôi kiểm tra kết quả kinh doanh mỗi quý.'] },
  '分析': { collocations: ['データを分析する'], example: ['売上のデータを分析した。', 'Chúng tôi đã phân tích dữ liệu bán hàng.'] },
  '規模': { collocations: ['規模を見直す', '規模を拡大する'], example: ['商品の動きを見て、宣伝の規模を決める。', 'Chúng tôi xem tình hình bán hàng để quyết định quy mô quảng bá.'] },
  '宣伝': { collocations: ['商品を宣伝する', '宣伝の効果を調べる'], example: ['新商品をインターネットで宣伝した。', 'Chúng tôi đã quảng bá sản phẩm mới trên mạng.'] },
  '顧客': { collocations: ['顧客の反応', '顧客のニーズ'], example: ['顧客の反応を調べた。', 'Chúng tôi đã tìm hiểu phản ứng của khách hàng.'] },
  '浪費': { en: 'waste / wasteful spending', collocations: ['資金を浪費する', '浪費を防ぐ'], example: ['使わない設備に資金を浪費しないようにする。', 'Chúng tôi cố tránh lãng phí tiền vào thiết bị không dùng.'] },
}

export function journeysFor(catalog, lesson) {
  const words = new Map(catalog.filter(item => item.kind === 'vocabulary').map(item => [item.jp, item]))
  if (lesson?.journey) {
    const map = lesson.journey
    if (!map.nodes.every(node => node.words.every(term => words.has(term)))) return []
    return [{ ...map, nodes: map.nodes.map(node => ({ ...node, entries: node.words.map(term => words.get(term)) })) }]
  }
  return maps.filter(map => map.steps.every(step => phrases[step].words.every(term => words.has(term))))
    .map(map => ({
      ...map,
      nodes: map.steps.map(step => ({ ...phrases[step], id: step, entries: phrases[step].words.map(term => words.get(term)) })),
    }))
}
