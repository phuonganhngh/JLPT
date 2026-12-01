export const domainMap = [
  ['Kinh doanh', '収益 経費 経営 業績 削減 規模 簿記 主導 契約 黒字 赤字 部署'],
  ['Marketing', '顧客 宣伝 促進 口コミ 市場'],
  ['Digital marketing', '分析 媒体 宣伝 普及 促進'],
  ['Nhân sự', '人材 雇用 勤務 部署 解雇 賃金'],
  ['Luật lao động', '解雇 契約 賃金 義務 違反 補償'],
  ['Bảo hiểm xã hội', '給付 徴収 負担 補償 免除'],
  ['Thuế Nhật Bản', '申告 控除 徴収 経費 免除 利子'],
  ['Sức khỏe tâm thần', '緩和 自我 苦痛 憂慮 負担'],
  ['Khách sạn và du lịch', '行楽 徒歩 繁盛 路地'],
].map(([name, words]) => [name, new Set(words.split(' '))])

const english = {
  '収益': 'earnings / profit', '経費': 'expenses', '削減': 'reduction', '顧客': 'customer',
  '業績': 'performance', '分析': 'analysis', '規模': 'scale', '媒体': 'medium / media',
  '宣伝': 'promotion', '人材': 'human resources / talent', '雇用': 'employment', '控除': 'deduction',
  '申告': 'declaration', '給付': 'benefit / provision', '解雇': 'dismissal', '契約': 'contract',
  '緩和': 'alleviation', '行楽': 'outing / recreation', '免除': 'exemption',
  'N を余儀なくされる': 'be forced to', 'N を踏まえて': 'based on / taking into account',
}

export const unit = {
  id: 'business-response',
  title: 'Ứng phó khi doanh thu giảm',
  description: 'Kết nối từ vựng kinh doanh với cách nêu căn cứ và diễn đạt một quyết định bắt buộc.',
  words: ['収益', '経費', '削減', '業績', '顧客', '分析', '規模', '宣伝'],
  patterns: ['N を余儀なくされる', 'N を踏まえて'],
  stages: ['Bản đồ từ vựng', 'Học từ vựng', 'Học ngữ pháp', 'Luyện tập tích hợp', 'Tổng kết'],
}

export const unitPractice = {
  promptVi: 'Doanh thu giảm buộc công ty phải cắt giảm chi phí.',
  promptEn: 'Falling earnings forced the company to cut expenses.',
  example: '収益の減少により、会社は経費の削減を余儀なくされた。',
  targets: ['収益', '経費', '削減', 'N を余儀なくされる'],
}

export function catalogs(data, level) {
  const items = new Map()
  for (const pack of Object.values(data.packs).filter(value => value.level === level)) {
    for (const item of pack.items) {
      items.set(item.id, {
        ...item, en: item.en || english[item.jp] || '',
        domains: domainMap.filter(([, words]) => words.has(item.jp)).map(([name]) => name),
      })
    }
  }
  return [...items.values()]
}

export function unitItems(items) {
  const byName = new Map(items.map(item => [item.jp, item]))
  return {
    words: unit.words.map(name => byName.get(name)).filter(Boolean),
    grammar: unit.patterns.map(name => byName.get(name)).filter(Boolean),
  }
}

export function relatedWords(item, items) {
  const kanji = item.jp.match(/\p{Script=Han}/gu) ?? []
  return items.filter(other => other.id !== item.id && other.kind === 'vocabulary' &&
    (item.domains.some(domain => other.domains.includes(domain)) || kanji.some(char => other.jp.includes(char))))
    .slice(0, 8)
}

export const grammarDetectionRules = {
  'N を余儀なくされる': /を余儀なくさ(?:れる|れた|れて|れます)/gu,
  'N を踏まえて': /を踏まえ(?:て|た|る)/gu,
  'N を皮切りに': /を皮切りに/gu,
  'N ならでは': /ならでは(?:の)?/gu,
  '〜とあって': /とあって/gu,
  'N ごとき': /のごと(?:き|く|し)/gu,
  'Vる やいなや': /や(?:否や|いなや)/gu,
  '〜を機に': /を機に/gu,
  'N いかんでは': /いかんでは/gu,
  'N と相まって': /(?:と|が)相まって/gu,
  'N はおろか': /はおろか/gu,
  '〜べからず': /べからず/gu,
}
