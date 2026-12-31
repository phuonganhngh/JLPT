// N1-only original workplace-context examples; native self-check (no FSRS changes).
export function renderN1GrammarContext(item, escape) {
  if(item?.kind!=='grammar'||!item.contextPractice||!item.contextExamples?.length)return ''
  const p=item.contextPractice
  const rows=item.contextExamples.map(e=>`<p class="example"><strong lang="ja">${escape(e.jp)}</strong><span lang="vi">${escape(e.vi)}</span></p>`).join('')
  return `<section class="n1-context-practice" data-n1-context-practice>
    <h3 lang="ja">実践例文・穴埋め練習</h3>
    <p lang="vi">Điền mẫu ngữ pháp vào chỗ trống trong tình huống dưới đây.</p>
    <p lang="ja">${escape(p.prompt)}</p><p lang="vi">${escape(p.vi)}</p>
    <details><summary lang="ja">答え合わせ・例文</summary>
      <p><strong lang="ja">${escape(p.answer)}</strong></p>${rows}
    </details>
    </section>`
}
