import art from './n3-art.json' with { type: 'json' }
import { v4Items, v4Meta, v4Targets, v4RecordId, adaptV4, targetPractice, v4TaskKeys, normalizeV4Record } from './n3-adventure-v4.js'
import { freshAdventureRecord, taskPassed } from './n3-adventure-state.js'
import { taskView, readTask, updateWidget } from './n3-adventure-tasks.js'
import { activities, resolveN3Target } from './n3-adventure-content.js'
import { escape as e } from './markup.js'

const pendingV4 = new Map()
const saveQueues = new Map()
const stages = ['読む / Đọc','理解 / Hiểu','挑戦 / Thử thách','実践 / Thực hành']
const artwork = key => art[key] ? '<img class="n3-art" alt="" loading="lazy" src="'+e((import.meta.env?.BASE_URL ?? '/')+'n3/assets/'+key+'-'+art[key][0][0]+'.webp')+'">' : ''
const href = id => '#adventure/v4/' + encodeURIComponent(id)
const link = (id, label) => '<a class="button secondary" href="' + href(id) + '">' + e(label) + '</a>'
const getItem = id => {
  if (/^target-(0|[1-9]\d*)$/.test(id)) {
    const label = [...v4Targets.keys()][Number(id.slice(7))]
    const p = targetPractice(label)
    return p && { id, title: label, tasks: [p.recognition], writing: p.production, targets: [label] }
  }
  const raw = v4Items.get(id)
  return raw && adaptV4(raw)
}
const kindOf = id => v4Items.get(id)?.kind === 'episode' ? 'episodes' : 'activities'
const recordOf = (ctx,id) => pendingV4.get(id) ?? ctx.data.adventure?.[kindOf(id)]?.[v4RecordId(id)] ?? freshAdventureRecord()
const legacyDone = (ctx,id) => Boolean(ctx.data.adventure?.[kindOf(id)]?.[id]?.completed)
const done = (ctx,id) => legacyDone(ctx,id) || Boolean(ctx.data.adventure?.[kindOf(id)]?.[v4RecordId(id)]?.completed)
const gate = (ctx,id) => id === 'story-sequence' && Array.from({length:7},(_,i)=>'school-'+(i+1)).some(x=>!done(ctx,x))
const tasksOf = item => [...(item.passage ? [{type:'choice',prompt:item.question,options:item.options,expected:item.answer,hint:item.hint,feedback:item.understandingFeedback}] : []), ...item.tasks]
export function v4View(ctx,id) {
  const item = getItem(id)
  if (!item) {
    const groups = new Map()
    for (const [key,meta] of Object.entries(v4Meta)) {
      if (!groups.has(meta.series)) groups.set(meta.series,[])
      groups.get(meta.series).push(key)
    }
    return '<h1>Adventure Learning V4</h1><p lang="vi">Phiên bản học mới; bản ghi V3.1 được giữ riêng.</p><a href="#adventure">V3.1 / 戻る</a>' +
      [...groups].map(([name,ids])=>'<section><h2>'+e(name)+'</h2><div class="actions">'+ids.map(key=>link(key,v4Meta[key].title+(done(ctx,key)?' ✓':''))).join('')+'</div></section>').join('')+
      '<h2>Activities</h2><div class="actions">'+[...v4Items.values()].filter(x=>x.kind==='activity').map(x=>link(x.id,x.id+(done(ctx,x.id)?' ✓':''))).join('')+'</div><h2>認識・産出 / Learning Targets</h2><div class="actions">'+[...v4Targets.keys()].map((label,i)=>link('target-'+i,label)).join('')+'</div>'
  }
  if (gate(ctx,id)) return '<h1>連続ストーリー</h1><p>Hoàn thành bảy tập School Mystery trước.</p>'+link('','戻る')
  const keys=v4TaskKeys(item), r=normalizeV4Record(recordOf(ctx,id),keys), tasks=tasksOf(item), w=item.writing
  const targetLinks=item.targets.map(label=>{const t=resolveN3Target(label,ctx.byId);return link('target-'+[...v4Targets.keys()].indexOf(label),label)+(t?'<button type="button" data-action="item" data-id="'+e(t.id)+'">教材</button><button type="button" data-action="enroll-adventure" data-id="'+e(t.id)+'">復習に追加</button>':'')}).join('')
  return '<section data-v4-item><h1>'+e(item.title??id)+'</h1>'+link('','一覧')+
    (legacyDone(ctx,id)?'<p>Đã hoàn thành V3.1; nhiệm vụ V4 là bổ sung.</p>':'')+
    (ctx.data.adventure?.[kindOf(id)]?.[id]?'<a href="#adventure/'+(kindOf(id)==='episodes'?'episode':'activity')+'/'+e(id)+'">V3.1 — bản ghi cũ</a>':'')+
    (item.assetKey?artwork(item.assetKey):(activities.find(a=>a.id===id)?.art??[]).map(artwork).join(''))+ '<nav class="n3-steps">'+stages.map((label,i)=>'<button type="button" data-v4-stage="'+i+'" '+(r.stage===i?'aria-current="step"':'')+'>'+label+'</button>').join('')+'</nav>'+
    '<div data-v4-panel="0" '+(r.stage===0?'':'hidden')+'>'+
    (item.passage?'<article lang="ja"><h2>読む</h2><p>'+e(item.passage)+'</p><details><summary>訳を見る</summary><p lang="vi">'+e(item.translation)+'</p></details></article>':'')+
    '<div class="actions">'+targetLinks+'</div></div>'+[1,2].map(stage=>'<div data-v4-panel="'+stage+'" '+(r.stage===stage?'':'hidden')+'>'+tasks.map((t,i)=>((item.passage?i===0: id.startsWith('target-'))?1:2)!==stage?'':(t.material?'<p lang="ja">'+e(t.material.ja)+'</p>'+(t.material.vi?'<details><summary>訳を見る</summary><p lang="vi">'+e(t.material.vi)+'</p></details>':''):'')+taskView(t,i,r.attempts?.[keys[i]]??r.answers[keys[i]],false)).join('')+'</div>').join('')+
    '<div data-v4-panel="3" '+(r.stage===3?'':'hidden')+'><form data-v4-writing><h2>実践</h2><p>'+e(w.prompt)+'</p>'+w.fields.map((label,i)=>'<label>'+e(label)+'<textarea maxlength="2000" data-v4-draft>'+e(r.draft[i]??'')+'</textarea></label>').join('')+
    '<button type="submit">例文と比べる</button><div data-v4-sample></div></form><button type="button" data-v4-complete>完了</button></div><p role="status" data-v4-status></p></section>'
}
export function mountV4(root,ctx,id,{save}) {
  const host=root.querySelector('[data-v4-item]'),item=getItem(id)
  if (!host||!item||gate(ctx,id)) return
  const keys=v4TaskKeys(item)
  let r=normalizeV4Record(recordOf(ctx,id),keys), queue=saveQueues.get(id) ?? Promise.resolve()
  const revealed=new Set(r.revealed ?? [])
  const tasks=tasksOf(item), w=item.writing, status=host.querySelector('[data-v4-status]')
  const persist=patch=>{
    r={...r,...patch,updatedAt:new Date().toISOString()}
    const snapshot=r
    pendingV4.set(id,patch.completed ? {...snapshot,completed:false,completion:undefined} : snapshot)
    queue=(saveQueues.get(id) ?? Promise.resolve()).catch(()=>{}).then(async()=>{const result=await save(kindOf(id),v4RecordId(id),snapshot);if(result===false)throw Error('save rejected')}).then(()=>{if(pendingV4.get(id)?.updatedAt===snapshot.updatedAt)pendingV4.delete(id);return true},()=>{if(patch.completed){r={...r,completed:false,completion:undefined};if(pendingV4.get(id)?.updatedAt===snapshot.updatedAt)pendingV4.set(id,r)}status.textContent='Lưu thất bại; hãy thử lại.';return false})
    saveQueues.set(id,queue)
    return queue
  }
  const showSample=()=>{
    const box=host.querySelector('[data-v4-sample]')
    box.replaceChildren()
    const p=document.createElement('p');p.textContent=w.sample+' / '+(w.cue??'');box.append(p)
    const label=document.createElement('label'),check=document.createElement('input')
    check.type='checkbox';check.checked=Boolean(r.selfChecked);check.dataset.v4Check=''
    label.append(check,' 自己チェック');box.append(label)
  }
  if(r.submitted && r.draft.every(x=>x.trim()))showSample()
  const attempt=form=>{
    const i=Number(form.dataset.n3Task),answer=readTask(form,tasks[i]),answers={...r.answers}
    delete answers[keys[i]]
    persist({answers,attempts:{...r.attempts,[keys[i]]:answer}})
    form.querySelector('[data-n3-feedback]').textContent=''
  }
  host.addEventListener('input',ev=>{
    if(ev.target.matches('[data-v4-draft]')){
      host.querySelector('[data-v4-sample]').replaceChildren()
      persist({draft:[...host.querySelectorAll('[data-v4-draft]')].map(x=>x.value),submitted:false,selfChecked:false})
    }
  })
  host.addEventListener('change',ev=>{
    if(ev.target.matches('[data-v4-check]'))persist({selfChecked:ev.target.checked&&r.submitted})
    const form=ev.target.closest('[data-n3-task]')
    if(form){updateWidget(form,tasks[Number(form.dataset.n3Task)],ev.target);attempt(form)}
  })
  host.addEventListener('submit',ev=>{
    ev.preventDefault()
    const form=ev.target
    if(form.matches('[data-n3-task]')){
      const i=Number(form.dataset.n3Task),t=tasks[i],answer=readTask(form,t),ok=taskPassed(t,answer)
      if(revealed.has(keys[i])){revealed.delete(keys[i]);persist({revealed:[...revealed]});status.textContent='Đã xem giải thích; hãy thử lại độc lập.';return}
      persist({attempts:{...r.attempts,[keys[i]]:answer},answers:{...r.answers,[keys[i]]:answer}})
      form.querySelector('[data-n3-feedback]').textContent=ok?t.feedback+(t.type==='branch'?' '+t.consequences[answer[0]][answer[1]]:''):'もう一度。 '+t.hint
    }else if(form.matches('[data-v4-writing]')){
      const draft=[...form.querySelectorAll('[data-v4-draft]')].map(x=>x.value)
      if(draft.some(x=>!x.trim())){status.textContent='Hãy viết trước khi xem mẫu.';return}
      persist({draft,submitted:true,selfChecked:false});showSample()
    }
  })
  host.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return
    const form=b.closest('[data-n3-task]')
    if(form){
      const t=tasks[Number(form.dataset.n3Task)]
      if(b.hasAttribute('data-n3-hint'))form.querySelector('[data-n3-feedback]').textContent=t.hint
      else if(b.hasAttribute('data-n3-reveal')){const i=Number(form.dataset.n3Task);revealed.add(keys[i]);const answers={...r.answers};delete answers[keys[i]];persist({answers,revealed:[...revealed]});form.querySelector('[data-n3-feedback]').textContent=t.feedback}
      else if(updateWidget(form,t,b))attempt(form)
    }else if(b.hasAttribute('data-v4-stage')){
      const stage=Number(b.dataset.v4Stage)
      persist({stage})
      host.querySelectorAll('[data-v4-panel]').forEach(panel=>panel.hidden=Number(panel.dataset.v4Panel)!==stage)
      host.querySelectorAll('[data-v4-stage]').forEach(button=>{if(button===b)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current')})
    }else if(b.hasAttribute('data-v4-complete')){
      if(revealed.size||!tasks.every((t,i)=>taskPassed(t,r.answers[keys[i]]))||!r.submitted||!r.selfChecked){status.textContent='Hoàn thành nhiệm vụ và tự kiểm tra bài viết.';return}
      persist({completed:true,completion:{writing:true,at:new Date().toISOString()}}).then(ok=>{if(ok)status.textContent='完了 / Hoàn thành'})
    }
  })
}
