import { escape as e } from './markup.js'
const arr = x => Array.isArray(x) ? x : []
const txt = x => e(String(x ?? ''))
const p = (x, cls='') => x ? '<p class="'+cls+'">'+txt(x)+'</p>' : ''
const section = (name, body) => body ? '<section class="ce-section"><h4>'+name+'</h4>'+body+'</section>' : ''
const table = (headers, rows) => rows.length ? '<table><thead><tr>'+headers.map(h=>'<th scope="col">'+txt(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>' : ''
const row = (cells, key=false) => '<tr'+(key?' class="ce-key"':'')+'>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>'
const bilingual = (ja, vi) => p(ja)+p(vi,'ce-vi')
function highlight(ja, key) {
  const i = key ? ja.indexOf(key) : -1
  return i < 0 ? txt(ja) : txt(ja.slice(0,i))+'<strong>'+txt(key)+'</strong>'+txt(ja.slice(i+key.length))
}
export function explanationFor(entries, q) {
  if (!q || q.answer_verification_status !== 'verified') return null
  const x = entries.find(x=>x.questionId===q.question_id)
  if (!x || !['reviewed','verified'].includes(x.status) || String(x.correctAnswer?.index)!==String(q.correct_answer)) return null
  const options = arr(x.optionAnalysis)
  if (!options.length || options.length !== arr(q.options).length || !options.every((o,i)=>String(o.index)===String(q.options[i].id) && o.ja && o.vi && o.analysis)) return null
  if (!x.question?.ja || !x.question?.vi || !x.correctAnswer?.ja || !x.correctAnswer?.vi || !arr(x.keyEvidence).length || !x.biggestTrap || !x.transferableRule) return null
  return x
}
export function renderExplanation(x) {
  const a=x.correctAnswer
  const options=table(['選択肢','Phân tích'],arr(x.optionAnalysis).map(o=>row([p(o.index+'　'+o.ja),p(o.vi,'ce-vi')+p(o.analysis)],String(o.index)===String(a.index))))
  const evidence=arr(x.keyEvidence).map(v=>'<div class="ce-evidence"><p>'+highlight(v.ja,v.highlight)+'</p>'+p(v.vi,'ce-vi')+p(v.analysis)+'</div>').join('')
  const flow=arr(x.conversationFlow).map(v=>row([bilingual(v.label,v.meaning),bilingual(v.ja,v.vi)+p(v.analysis)],v.key))
  const vocab=table(['語彙','読み方','Nghĩa'],arr(x.vocabulary).map(v=>row([txt(v.ja),txt(v.reading),txt(v.vi)])))
  const grammar=arr(x.grammar).map(v=>'<div class="ce-grammar"><strong>'+txt(v.pattern)+'</strong>'+p(v.vi)+p(v.connection)+p(v.nuance)+bilingual(v.ja,v.translation)+(v.example?'<p class="ce-vi">Ví dụ mở rộng</p>'+bilingual(v.example,v.exampleVi):'')+'</div>').join('')
  const spoken=table(['話し言葉','標準形・意味'],arr(x.spokenForms).map(v=>row([txt(v.ja),bilingual(v.standard,v.vi)])))
  const comparisons=arr(x.comparisons).map(v=>'<div class="ce-grammar">'+p(v.title)+p(v.analysis)+'</div>').join('')
  const techniques=table(['聞き取りのサイン','Nghĩa và vai trò'],arr(x.listeningTechniques).map(v=>row([txt(v.ja),p(v.vi)+p(v.role)])))
  const matrix=x.decisionMatrix
  return '<details class="ce-review"><summary>聴解解説'+(x.mondai===4?' · '+txt(x.questionNumber)+'番':'')+'</summary><div class="ce-body">'+
    section('質問・正解',p('問題'+x.mondai+' · '+x.questionNumber+'番')+bilingual(x.question.ja,x.question.vi)+'<div class="ce-key">'+bilingual(a.index+'　'+a.ja,a.vi)+'</div>')+
    section('選択肢の罠',options)+section('決め手',evidence)+section('話の流れ',table(['段階','内容'],flow))+
    section('重要語彙・文法',(vocab?'<h5>重要語彙</h5>'+vocab:'')+(grammar?'<h5>重要文法</h5>'+grammar:'')+(spoken?'<h5>話し言葉</h5>'+spoken:'')+(comparisons?'<h5>類似表現</h5>'+comparisons:''))+
    section('聴解テクニック',techniques)+section('判断のポイント',matrix?table(arr(matrix.headers),arr(matrix.rows).map(r=>row(r.map(txt)))):'')+
    section('最大の罠・応用ポイント','<h5>最大の罠</h5>'+p(x.biggestTrap)+'<h5>応用ポイント</h5>'+p(x.transferableRule))+
    '<p class="ce-vi">資料照合: '+txt(x.status==='verified'?'原本確認済み':'テキスト照合済み・原本確認待ち')+'</p></div></details>'
}
export function answerExplanation(entries,q,completed) {
  if (!completed) return ''
  const x=explanationFor(entries,q)
  return x ? renderExplanation(x) : '<p class="subtle ce-missing">聴解解説 · 準備中</p>'
}
