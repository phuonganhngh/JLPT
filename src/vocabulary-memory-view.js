import { escape } from './markup.js'
import { ui } from './ui-ja.js'

const figure = (type, description, contents) =>
  `<figure class="memory-diagram" data-memory-diagram="${type}" aria-label="${description}">${contents}</figure>`
const svg = (viewBox, contents) =>
  `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">${contents}</svg>`

const diagrams = {
  eel: () => figure('eel', 'Thúc con lươn bơi nhanh hơn', svg('0 0 260 72', `
    <path class="memory-water" d="M9 58q15-5 30 0t30 0m116 0q15-5 30 0t30 0M20 15q13-5 26 0t26 0m124 0q13-5 26 0t26 0"/>
    <path class="memory-lead" d="M7 33h29M18 45h21"/>
    <path class="memory-eel" d="M47 46c22-30 35-31 50-15 13 14 21 20 36 15 16-5 22-18 38-18h10c10 0 16 7 9 12-5 5-13 1-20 4-14 6-19 15-35 18-20 5-31-4-43-18-14-18-24-14-45 2Z"/>
    <circle cx="180" cy="34" r="2.3" fill="var(--text)"/>
    <path class="memory-lead" d="M208 35h40m-10-9 10 9-10 9"/>`)),

  remaining: () => figure('remaining', 'Phần đã sử dụng và khoảng còn trống để cải thiện', `
    <div class="memory-space"><span>${ui.memoryUsedSpace}</span><strong>${ui.memoryFreeSpace}</strong></div>
    <figcaption lang="vi">Còn chỗ để làm thêm.</figcaption>`),

  forecast: () => figure('forecast', 'Từ dữ liệu hiện tại dự kiến kết quả tương lai', `
    <div class="memory-forecast">
      <div><strong>${ui.memoryNow}</strong><small lang="vi">Dữ liệu đang có</small></div>
      <div class="memory-forecast-arrow"><span>見込む</span>${svg('0 0 80 16', '<path d="M1 8h74" stroke-dasharray="4 4"/><path d="m69 2 7 6-7 6"/>')}</div>
      <div><strong>${ui.memoryFuture}</strong><small lang="vi">Kết quả dự kiến</small></div>
    </div>`),

  threads: () => figure('threads', 'Hai sợi chỉ màu khác nhau bị rối, khó lần theo từng sợi', `
    <div class="memory-threads">
      ${svg('0 0 150 77', `
        <path d="M5 14c47 3 67 59 111 48 28-7 15-40-11-34-25 5-55 46-78 33C9 51 32 9 73 11c22 1 42 15 68 5" class="memory-thread-pink"/>
        <path d="M6 60c26-28 92-50 119-39 23 9 14 28-8 31-37 3-66-43-86-36C8 25 32 66 68 68c27 1 52-14 73-11" class="memory-thread-green"/>`)}
      <span class="memory-arrow" aria-hidden="true">→</span><div><strong>紛らわしい</strong><small lang="vi">Khó phân biệt</small></div>
    </div>`),

  choice: () => figure('choice', 'Có đường dễ nhưng người leo chủ động chọn đường dốc', `
    ${svg('0 0 250 76', `
      <path class="memory-hill" d="M12 67 101 17l29 22 25-13 79 41Z"/>
      <path class="memory-alternative" d="M28 61c41 3 87 4 116-7 21-7 40-11 68-3"/>
      <path class="memory-lead" d="M28 61 101 17m-13 2 13-2-6 12"/>
      <circle cx="28" cy="61" r="4" fill="var(--green-dark)"/>
      <path class="memory-lead" d="M101 17V5h18l-4 4 4 4h-18"/>`)}
    <div class="memory-key"><span><i aria-hidden="true"></i>${ui.memoryEasyPath}</span><strong><i aria-hidden="true"></i>${ui.memoryChosenPath}</strong></div>`),

  overview: () => figure('overview', 'Từ từng mảng riêng lẻ lùi ra để thấy toàn bộ bức tranh', `
    <div class="memory-overview">
      <div>${svg('0 0 80 52', `
        <rect x="5" y="4" width="70" height="44" rx="5" class="memory-viewfinder"/>
        <path d="M8 37 29 16l21 23m7-21h10m-5-5v10" class="memory-lead"/>`)}<small>${ui.memoryDetail}</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div>${svg('0 0 100 52', `
        <rect x="4" y="4" width="92" height="44" rx="5" class="memory-viewfinder"/>
        <path d="M7 38 31 15l16 17 13-9 19 15H7Z" class="memory-hill"/>
        <circle cx="75" cy="15" r="5" fill="#be744f"/>
        <path class="memory-water" d="M14 42h69"/>`)}<small>${ui.memoryWholeView}</small></div>
    </div>`),

  revenue: () => figure('revenue', 'Doanh thu 3.000 yên trừ chi phí 2.000 yên còn lợi nhuận 1.000 yên', `
    <div class="memory-equation">
      <div><span>収益</span><strong>3,000円</strong></div><span aria-hidden="true">−</span>
      <div><span>費用</span><strong>2,000円</strong></div><span aria-hidden="true">＝</span>
      <div><span>利益</span><strong>1,000円</strong></div>
    </div>`),

  media: () => figure('media', 'Cùng một quảng cáo đi qua ba kênh khác nhau để đến công chúng', `
    <div class="memory-media">
      <strong>${ui.memoryAd}</strong>
      ${svg('0 0 220 19', '<path class="memory-lead" d="M110 1v16M110 4 37 17m73-13 73 13"/>')}
      <div><span>${ui.memoryNewspaper}</span><span>${ui.memoryRadio}</span><span>SNS</span></div>
      ${svg('0 0 220 19', '<path class="memory-lead" d="M37 2l73 13L183 2m-73 0v14"/>')}
      <span>${ui.memoryAudience}</span>
    </div>`),

  cut: () => figure('cut', 'Chi phí sau khi gọt bớt ngắn hơn phần chi phí ban đầu', `
    <div class="memory-cut"><span>${ui.memoryBefore}</span><i aria-hidden="true"></i><span>${ui.memoryAfter}</span><i aria-hidden="true"></i></div>`),

  transfer: () => figure('transfer', 'Cùng một người được chuyển từ phòng kế toán sang phòng kinh doanh', `
    <div class="memory-forecast">
      <div><strong>経理部</strong><small lang="vi">Phòng kế toán</small></div>
      <span class="memory-arrow" aria-hidden="true">→</span>
      <div><strong>営業部</strong><small lang="vi">Phòng kinh doanh</small></div>
    </div>`),
}

export function vocabularyMemorySection(memory, word, { sample = false } = {}) {
  const { reading, meaning, methods, parts, sequence, diagram, cue, note, example } = memory
  const title = `<strong>${escape(word)}</strong> <span class="memory-reading">${reading.map(segment => `<span>${escape(segment)}</span>`).join('')}</span>`
  return `<section class="vocabulary-memory"${sample ? '' : ` aria-label="${ui.grammarMemory}"`}>
    ${sample ? `<h2 class="memory-word" lang="ja">${title}</h2>` : `<h3>${ui.grammarMemory}</h3><p class="memory-word" lang="ja">${title}</p>`}
    <p class="memory-meaning" lang="vi">${escape(meaning)}</p>
    ${methods.length ? `<div class="memory-methods">${methods.map(method => `<span>${ui.memoryMethod[method]}</span>`).join('')}</div>` : ''}
    ${parts ? `<div class="memory-parts">${parts.map(([kanji, kana, explanation]) =>
      `<div><strong lang="ja">${escape(kanji)}</strong>${kana ? `<span lang="ja">${escape(kana)}</span>` : ''}<small lang="vi">${escape(explanation)}</small></div>`).join('')}</div>` : ''}
    ${sequence ? `<ol class="memory-sequence">${sequence.map(([text, language, caption], index) =>
      `<li>${index ? '<span class="memory-arrow" aria-hidden="true">→</span>' : ''}<div><strong lang="${language}">${escape(text)}</strong>${caption ? `<small lang="vi">${escape(caption)}</small>` : ''}</div></li>`).join('')}</ol>` : ''}
    ${diagram ? diagrams[diagram]() : ''}
    ${cue ? `<p class="memory-cue" lang="vi">${escape(cue)}</p>` : ''}
    ${note ? `<p class="memory-note" lang="vi">${escape(note)}</p>` : ''}
    <div class="memory-example"><strong>${ui.memoryExample}</strong><div class="example"><strong lang="ja">${escape(example[0])}</strong><span lang="vi">${escape(example[1])}</span></div></div>
  </section>`
}
