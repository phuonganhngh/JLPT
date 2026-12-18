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
const circ = n => ['','①','②','③','④','⑤'][Number(n)] || txt(n)
const panel = (body, cls='') => '<div class="ce-card '+cls+'">'+body+'</div>'
const node = (ja,vi) => '<div class="ce-node">'+bilingual(ja,vi)+'</div>'
function reasoning(x) {
  const evidence=arr(x.keyEvidence)
  const flow=arr(x.conversationFlow)
  const keys=flow.filter(v=>v.key)
  const items=x.mondai===4 ? evidence.map(v=>({ja:v.highlight||v.ja,vi:v.analysis})) : (keys.length?keys:evidence.map(v=>({ja:v.highlight||v.ja,vi:v.analysis})))
  if (!items.length) return ''
  const label=['','担当・行動','要点','主張・結論','意図・応答','条件・最終判断'][x.mondai]||'判断'
  return '<div class="ce-logic"><p class="ce-meta">'+label+'</p><div class="ce-nodes">'+items.map(v=>node(v.ja,v.vi)).join('')+'</div><div class="ce-arrow" aria-hidden="true">↓</div><div class="ce-conclusion">'+bilingual(x.correctAnswer.ja,x.correctAnswer.vi)+'</div></div>'
}
function grammarCard(v, x) {
  if (x.mondai===4) {
    const prompt=v.ja && x.question.ja.includes(v.ja)
    const answer=v.ja && x.correctAnswer.ja.includes(v.ja)
    const original=prompt?x.question:answer?x.correctAnswer:{ja:v.ja,vi:v.translation}
    const parts=arr(v.parts)
    const similar=arr(v.similar)
    const example=v.displayExample||v.example, exampleVi=v.displayExampleVi||v.exampleVi
    return '<div class="ce-grammar"><h5>'+txt(v.pattern)+'</h5>'+p(v.kind,'ce-meta')+'<strong>'+txt(v.vi)+'</strong>'+p(v.connection,'ce-connection')+p(v.nuance)+(parts.length?'<div class="ce-grammar-parts">'+parts.map(z=>node(z.ja,z.vi)).join('')+'</div>':'')+'<div class="ce-example"><span class="ce-meta">原文 — '+(prompt?'Câu đề':answer?'Đáp án trong đề':'Ví dụ trong đề')+'</span><p class="ce-original">'+highlight(original.ja||'',v.ja)+'</p>'+p(original.vi,'ce-vi')+'</div>'+(similar.length?'<div class="ce-example"><span class="ce-meta">類似表現 — Từ tương đương</span>'+table(['Tiếng Nhật','Tiếng Việt'],similar.map(z=>row([txt(z.ja),txt(z.vi)])))+'</div>':'')+(example?'<div class="ce-example"><span class="ce-meta">例文</span>'+bilingual(example,exampleVi)+'</div>':'')+'</div>'
  }
  return '<div class="ce-grammar"><h5>'+txt(v.pattern)+'</h5><strong>'+txt(v.vi)+'</strong>'+p(v.connection,'ce-connection')+p(v.nuance)+'<div class="ce-example"><span class="ce-meta">本文の例文</span>'+bilingual(v.ja,v.translation)+'</div>'+(v.example?'<div class="ce-example"><span class="ce-meta">応用例文</span>'+bilingual(v.example,v.exampleVi)+'</div>':'')+'</div>'
}
function grammarTabs(x) {
  const items=arr(x.grammar)
  if(items.length<2) return items.map(v=>grammarCard(v,x)).join('')
  const id='ce-g-'+txt(x.questionId)
  return '<div class="ce-tabs"><div class="ce-tabbar" role="tablist" aria-label="重要文法">'+items.map((v,i)=>'<button type="button" role="tab" data-ce-tab="'+i+'" id="'+id+'-t'+i+'" aria-controls="'+id+'-p'+i+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'">'+txt(v.pattern)+'</button>').join('')+'</div>'+items.map((v,i)=>'<div role="tabpanel" id="'+id+'-p'+i+'" aria-labelledby="'+id+'-t'+i+'" '+(i?'hidden':'')+'>'+grammarCard(v,x)+'</div>').join('')+'</div>'
}
function practice(x) {
  const items=arr(x.grammar).filter(v=>v.example&&v.exampleVi)
  if(!items.length) return ''
  return panel('<div class="ce-practice"><div class="ce-practice-head"><strong>短文練習</strong><span data-ce-progress>0/'+items.length+' 正解</span></div>'+items.map((v,i)=>'<div class="ce-task"><p><strong>'+ (i+1)+'. '+txt(v.exampleVi)+'</strong></p><label class="ce-meta">日本語で入力<input type="text" autocomplete="off" data-ce-input placeholder="日本語で入力…"></label><div class="ce-practice-actions"><button type="button" data-ce-action="hint">ヒント</button><button type="button" data-ce-action="check">確認</button><button type="button" data-ce-action="reveal">解答を見る</button></div><p data-ce-hint hidden>'+txt(v.pattern)+'</p><p data-ce-feedback role="status"></p><p data-ce-answer hidden>'+txt(v.example)+'</p></div>').join('')+'<button type="button" data-ce-action="reset">もう一度</button><p class="ce-meta">So khớp với câu mẫu; cách diễn đạt khác có thể vẫn đúng.</p></div>')
}
const normalize = v => String(v??'').normalize('NFKC').replace(/[\s。．、！？,.!?]/gu,'')
function selectTab(tab) {
  const group=tab.closest('.ce-tabs')
  if(!group)return
  group.querySelectorAll(':scope > .ce-tabbar > [role="tab"]').forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1})
  group.querySelectorAll(':scope > [role="tabpanel"]').forEach((p,i)=>{p.hidden=String(i)!==tab.dataset.ceTab})
}
function progress(group) {
  const tasks=[...group.querySelectorAll('.ce-task')]
  group.querySelector('[data-ce-progress]').textContent=tasks.filter(t=>t.dataset.correct==='true').length+'/'+tasks.length+' 正解'
}
export function bindExplanationControls(host,signal) {
  host.addEventListener('click',event=>{
    const tab=event.target.closest('[data-ce-tab]')
    if(tab){selectTab(tab);return}
    const button=event.target.closest('[data-ce-action]')
    if(!button)return
    const group=button.closest('.ce-practice'),task=button.closest('.ce-task')
    if(!group)return
    const action=button.dataset.ceAction
    if(action==='reset'){
      group.querySelectorAll('.ce-task').forEach(t=>{t.querySelector('input').value='';t.querySelector('[data-ce-feedback]').textContent='';t.querySelector('[data-ce-answer]').hidden=true;t.querySelector('[data-ce-hint]').hidden=true;delete t.dataset.correct})
    }else if(task){
      const answer=task.querySelector('[data-ce-answer]'),hint=task.querySelector('[data-ce-hint]'),feedback=task.querySelector('[data-ce-feedback]')
      if(action==='hint')hint.hidden=!hint.hidden
      if(action==='reveal')answer.hidden=!answer.hidden
      if(action==='check'){
        const value=normalize(task.querySelector('input').value)
        if(!value){feedback.textContent='日本語で入力してください。';return}
        const correct=value===normalize(answer.textContent)
        task.dataset.correct=String(correct)
        feedback.textContent=correct?'正解！':'模範解答と比較してください。'
        answer.hidden=false
      }
    }
    progress(group)
  },{signal})
  host.addEventListener('input',event=>{
    if(!event.target.matches('[data-ce-input]'))return
    const task=event.target.closest('.ce-task');delete task.dataset.correct;task.querySelector('[data-ce-feedback]').textContent='';progress(task.closest('.ce-practice'))
  },{signal})
  host.addEventListener('keydown',event=>{
    const tab=event.target.closest('[data-ce-tab]')
    if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
    const tabs=[...tab.closest('.ce-tabbar').querySelectorAll('[role="tab"]')]
    const i=tabs.indexOf(tab),next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length
    event.preventDefault();selectTab(tabs[next]);tabs[next].focus()
  },{signal})
}
function m4Evidence(x) {
  const a=x.correctAnswer
  const evidence=arr(x.keyEvidence)
  const keys=evidence.map(v=>v.highlight).filter(k=>k&&x.question.ja.includes(k))
  const key=keys[0]
  return section('決め手・意図・応答',panel('<div class="ce-m4-logic"><div class="ce-m4-signal"><span class="ce-meta">決め手 — Dấu hiệu quyết định</span><p class="ce-original">'+highlight(x.question.ja,key)+'</p>'+p(x.question.vi,'ce-vi')+evidence.map(v=>p('Ý định: '+v.analysis,'ce-m4-intent')).join('')+'</div><div class="ce-m4-response"><span class="ce-meta">応答・'+circ(a.index)+'</span><p class="ce-response-ja">'+txt(a.ja)+'</p>'+p(a.vi,'ce-vi')+'</div></div>','ce-answer-card'))
}
function m4Tabs(x,groups,mode) {
  const filtered=groups.filter(v=>v[1])
  const id='ce-m4-'+mode+'-'+txt(x.questionId)
  return '<div class="ce-tabs ce-main-tabs"><div class="ce-tabbar" role="tablist" aria-label="聴解解説">'+filtered.map((v,i)=>'<button type="button" role="tab" data-ce-tab="'+i+'" id="'+id+'-t'+i+'" aria-controls="'+id+'-p'+i+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'">'+v[0]+'</button>').join('')+'</div>'+filtered.map((v,i)=>'<div role="tabpanel" id="'+id+'-p'+i+'" aria-labelledby="'+id+'-t'+i+'" '+(i?'hidden':'')+'>'+v[1]+'</div>').join('')+'</div>'
}
export function correctOnlyExplanation(entries,q) {
  const x=explanationFor(entries,q)
  if (x?.mondai!==4) return '<p class="subtle ce-missing">聴解解説 · 準備中</p>'
  // A grammar example taken from a distractor belongs to the normal review only.
  const grammar=arr(x.grammar).filter(v=>!arr(x.optionAnalysis).some(o=>String(o.index)!==String(x.correctAnswer.index)&&v.ja&&o.ja.includes(v.ja)&&!x.question.ja.includes(v.ja)&&!x.correctAnswer.ja.includes(v.ja)))
  const content=section('重要文法 — Ngữ pháp trọng tâm',grammarTabs({...x,grammar}))
  return '<div class="ce-body ce-m4">'+m4Evidence(x)+content+'</div>'
}
export function renderExplanation(x) {
  const a=x.correctAnswer
  const options=table(['選択肢','Phân tích'],arr(x.optionAnalysis).map(o=>row([p(circ(o.index)+' '+o.ja),p(o.vi,'ce-vi')+p(o.analysis)],String(o.index)===String(a.index))))
  const evidence=arr(x.keyEvidence).map(v=>'<div class="ce-evidence"><p>'+highlight(v.ja,v.highlight)+'</p>'+p(v.vi,'ce-vi')+p(v.analysis)+'</div>').join('')
  const flow=arr(x.conversationFlow).map(v=>'<div class="ce-flow-row'+(v.key?' ce-key':'')+'"><div><strong>'+txt(v.label)+'</strong>'+p(v.meaning,'ce-vi')+'</div><div>'+bilingual(v.ja,v.vi)+p(v.analysis)+'</div></div>').join('')
  const vocab=table(['語彙・読み方','Nghĩa'],arr(x.vocabulary).map(v=>row(['<strong>'+txt(v.ja)+'</strong>'+p(v.reading,'ce-meta'),txt(v.vi)])))
  const spoken=table(['話し言葉','標準形・意味'],arr(x.spokenForms).map(v=>row([txt(v.ja),bilingual(v.standard,v.vi)])))
  const comparisons=arr(x.comparisons).map(v=>panel(p(v.title)+p(v.analysis))).join('')
  const techniques=table(['聞き取りのサイン','Nghĩa và vai trò'],arr(x.listeningTechniques).map(v=>row([txt(v.ja),p(v.vi)+p(v.role)])))
  const matrix=x.decisionMatrix
  if (x.mondai===4) {
    const groups=[['解説',section('選択肢の罠 — Bẫy đáp án',options)],['語彙',section('重要語彙 — Từ vựng',vocab)+section('話し言葉 — Khẩu ngữ',spoken)+section('類似表現 — Phân biệt',comparisons)],['文法',section('重要文法 — Ngữ pháp trọng tâm',grammarTabs(x))],['練習',section('練習 — Luyện phản xạ',practice(x))]]
    return '<div class="ce-body ce-m4">'+m4Evidence(x)+m4Tabs(x,groups,'normal')+'<p class="ce-meta">資料照合: '+txt(x.status==='verified'?'原本確認済み':'テキスト照合済み・原本確認待ち')+'</p></div>'
  }
  return '<details class="ce-review"><summary>聴解解説'+(x.mondai===4?' · '+txt(x.questionNumber)+'番':'')+'</summary><div class="ce-body">'+
    panel(p('JLPT 聴解 — '+(['','課題理解','ポイント理解','概要理解','即時応答','統合理解'][x.mondai]||'')+' · '+x.questionNumber+'番','ce-meta')+'<div class="ce-question">'+bilingual(x.question.ja,x.question.vi)+'</div><div class="ce-answer">'+p('正解：'+circ(a.index),'ce-meta')+'<strong>'+txt(a.ja)+'</strong>'+p(a.vi)+'</div>','ce-answer-card')+
    section('① 選択肢の罠 — Bẫy đáp án',options)+section('② 決め手 — Dấu hiệu quyết định',panel(evidence+reasoning(x)))+section('③ 話の流れ — Mạch lập luận',flow?panel(flow):'')+
    section('④ 重要文法 — Ngữ pháp trọng tâm',grammarTabs(x))+section('重要語彙 — Từ vựng',vocab)+section('話し言葉 — Khẩu ngữ',spoken)+section('類似表現 — Phân biệt',comparisons)+
    section('⑤ 聴解テクニック — Kỹ thuật nghe',techniques)+section('⑥ 判断のポイント — Phương pháp loại trừ',matrix?panel(table(arr(matrix.headers),arr(matrix.rows).map(r=>row(r.map(txt))))):'')+
    section('最大の罠・応用ポイント',panel('<h5>最大の罠</h5>'+p(x.biggestTrap)+'<h5>応用ポイント</h5>'+p(x.transferableRule)))+
    section('練習 — Luyện phản xạ',practice(x))+'<p class="ce-meta">資料照合: '+txt(x.status==='verified'?'原本確認済み':'テキスト照合済み・原本確認待ち')+'</p></div></details>'
}
export function answerExplanation(entries,q,completed) {
  if (!completed) return ''
  const x=explanationFor(entries,q)
  return x ? renderExplanation(x) : '<p class="subtle ce-missing">聴解解説 · 準備中</p>'
}
