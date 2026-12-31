import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const browser=await chromium.launch({headless:true})
try {
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:900}})
  await page.goto('http://localhost:3000/')
  const result=await page.evaluate(async()=>{
   const {adventureView,mountAdventure}=await import('/src/n3-adventure-view.js')
   const {v4Items,v4Targets,v4RecordId,adaptV4,targetPractice}=await import('/src/n3-adventure-v4.js')
   const {freshAdventureRecord,validAdventure,combineAdventure}=await import('/src/n3-adventure-state.js')
   const root=document.createElement('main');document.body.replaceChildren(root)
   const data={adventure:{version:1,episodes:{},activities:{}}}
   for(let i=1;i<=7;i++)data.adventure.episodes['school-'+i]={...freshAdventureRecord(),completed:true}
   const ctx={data,byId:new Map(),hash:''}
   const save=async(kind,id,r)=>{data.adventure[kind][id]=structuredClone(r)}
   const render=id=>{ctx.hash='#adventure/v4/'+id;root.innerHTML=adventureView(ctx);mountAdventure(root,ctx,{save,redraw:()=>{}})}
   const wait=()=>new Promise(r=>setTimeout(r,30))
   let routes=0,images=0
   for(const id of [...v4Items.keys(),...Array.from({length:v4Targets.size},(_,i)=>'target-'+i)]){
    render(id)
    if(!root.querySelector('[data-v4-item]'))throw Error('route '+id)
    for(let stage=0;stage<4;stage++){
     root.querySelector('[data-v4-stage="'+stage+'"]').click()
     if(root.querySelector('[data-v4-panel="'+stage+'"]').hidden)throw Error('stage '+id)
    }
    if(root.querySelector('[data-v4-sample]').textContent.trim())throw Error('sample leak '+id)
    for(const img of root.querySelectorAll('img.n3-art')){
     if(!(await fetch(img.src)).ok)throw Error('art '+id)
     images++
    }
    await wait();routes++
   }
   render('target-0')
   root.querySelector('[data-v4-stage="1"]').click()
   const task=root.querySelector('[data-n3-task]')
   const reveal=task.querySelector('[data-n3-reveal]')
   if(!reveal)throw Error('missing reveal control')
   reveal.click()
   await wait()
   const key=v4RecordId('target-0')
   if(!data.adventure.activities[key].revealed?.includes('v405-r-1'))throw Error('reveal not persisted')
   data.adventure=JSON.parse(JSON.stringify(data.adventure))
   render('target-0')
   const restored=root.querySelector('[data-n3-task]')
   restored.requestSubmit()
   await wait()
   if(Object.hasOwn(data.adventure.activities[key].answers,'v405-r-1'))throw Error('reveal credited after remount')
   render('target-0')
   root.querySelector('[data-v4-stage="3"]').click()
   const draft=root.querySelector('[data-v4-draft]');draft.value='突然ベルが鳴った。';draft.dispatchEvent(new Event('input',{bubbles:true}))
   await wait();render('target-0')
   if(root.querySelector('[data-v4-draft]').value!==draft.value)throw Error('draft persistence')
   root.querySelector('[data-v4-writing]').requestSubmit()
   if(!root.querySelector('[data-v4-sample]').textContent.trim())throw Error('sample missing')
   await wait()
   const backup=JSON.parse(JSON.stringify(data.adventure))
   if(!validAdventure(backup))throw Error('backup validation')
   const merged=combineAdventure(backup,structuredClone(data.adventure))
   if(!validAdventure(merged)||!merged.episodes['school-1'].completed||merged.activities[v4RecordId('target-0')].draft[0]!==draft.value)throw Error('merge')
   // Inject a rejected save and a delayed write across remounts.
   const {v4View,mountV4}=await import('/src/n3-adventure-v4-view.js')
   const id='target-1', recordKey=v4RecordId(id)
   let reject=true, release, started=false
   const controlledSave=async(kind,key,r)=>{
    if(reject){reject=false;throw Error('injected storage failure')}
    if(!started){started=true;await new Promise(resolve=>{release=resolve})}
    await save(kind,key,r)
   }
   const remount=()=>{root.innerHTML=v4View(ctx,id);mountV4(root,ctx,id,{save:controlledSave})}
   const fill=text=>{const field=root.querySelector('[data-v4-draft]');field.value=text;field.dispatchEvent(new Event('input',{bubbles:true}))}
   remount();fill('first');await wait()
   if(!root.querySelector('[data-v4-status]').textContent.includes('Lưu thất bại'))throw Error('save failure not reported')
   remount()
   if(root.querySelector('[data-v4-draft]').value!=='first')throw Error('failed draft lost')
   fill('second');await wait()
   if(!release)throw Error('delayed write not started')
   remount();fill('third');release();await wait()
   if(data.adventure.activities[recordKey].draft[0]!=='third')throw Error('concurrent write lost')
   // Complete recognition and writing through actual UI controls.
   const expected=[...v4Targets.values()][1].recognition.expected
   const form=root.querySelector('[data-n3-task]')
   const choice=form.querySelector('input[type=radio][value="'+expected+'"]')
   if(!choice)throw Error('recognition control missing')
   choice.click();form.requestSubmit()
   root.querySelector('[data-v4-complete]').click();await wait()
   if(data.adventure.activities[recordKey].completed)throw Error('premature completion')
   root.querySelector('[data-v4-writing]').requestSubmit()
   root.querySelector('[data-v4-check]').click();await wait()
   reject=true
   root.querySelector('[data-v4-complete]').click();await wait()
   if(data.adventure.activities[recordKey].completed)throw Error('failed completion persisted')
   if(!root.querySelector('[data-v4-status]').textContent.includes('Lưu thất bại'))throw Error('completion failure not reported')
   remount()
   root.querySelector('[data-v4-complete]').click();await wait()
   if(!data.adventure.activities[recordKey].completed)throw Error('completion retry not saved')
   let completed=0
   const {lunarPrediction}=await import('/src/n3-adventure-state.js')
   for(const itemId of [...v4Items.keys(),...Array.from({length:v4Targets.size},(_,i)=>'target-'+i)]){
    render(itemId)
    const raw=v4Items.get(itemId)
    const item=raw?adaptV4(raw):{tasks:[targetPractice([...v4Targets.keys()][Number(itemId.slice(7))]).recognition]}
    const tasks=[...(item.passage?[{type:'choice',expected:item.answer}]:[]),...item.tasks]
    for(const [i,t] of tasks.entries()){
     const form=root.querySelector('[data-n3-task="'+i+'"]')
     const change=(el,value)=>{el.value=String(value);el.dispatchEvent(new Event('change',{bubbles:true}))}
     if(t.type==='branch'){change(form.elements.branch,0);change(form.elements['branch-action'],0)}
     else if(t.type==='sort')t.expected.forEach((v,j)=>change(form.elements['class-'+j],v))
     else if(t.type==='order'){for(const [j,v] of t.expected.entries()){const li=form.querySelector('[data-index="'+v+'"]');while([...li.parentElement.children].indexOf(li)>j)li.querySelector('[data-n3-move="-1"]').click()}}
     else if(t.type==='lock'){for(const v of t.expected)form.querySelector('[data-n3-lock-key="'+v+'"]').click()}
     else if(t.type==='gap')change(form.elements.gap,t.expected)
     else if(t.type==='lunar')change(form.elements.guess,lunarPrediction(Number(form.elements.mass.value)))
     else {for(const v of [].concat(t.expected)){const el=form.querySelector('input[name=choice][value="'+v+'"]');if(!el.checked)el.click()}}
     form.requestSubmit()
    }
    for(const field of root.querySelectorAll('[data-v4-draft]')){field.value='検証用の文章です。';field.dispatchEvent(new Event('input',{bubbles:true}))}
    root.querySelector('[data-v4-writing]').requestSubmit()
    root.querySelector('[data-v4-check]').click()
    root.querySelector('[data-v4-complete]').click()
    await wait()
    const kind=raw?.kind==='episode'?'episodes':'activities'
    if(!data.adventure[kind][v4RecordId(itemId)]?.completed)throw Error('completion '+itemId)
    completed++
   }
   return {routes,images,saveFailure:true,concurrentWrites:true,completion:true,completed}
  })
  assert.equal(result.routes,80);assert.equal(result.completed,80);assert.ok(result.images>=34)
  console.log('V4 PASS',width,result)
  await page.close()
 }
 const page=await browser.newPage()
 try{
  await page.goto('http://localhost:3000/#adventure/v4/target-0')
  await page.locator('[data-v4-item]').waitFor()
  const waitRecord=async field=>page.waitForFunction(async field=>{
   const {load}=await import('/src/storage.js')
   const {v4RecordId}=await import('/src/n3-adventure-v4.js')
   const r=(await load()).adventure?.activities[v4RecordId('target-0')]
   return field==='reveal'?r?.revealed?.includes('v405-r-1'):field==='retry'?r?.revealed?.length===0&&!Object.hasOwn(r.answers,'v405-r-1'):r?.draft?.[0]==='突然ベルが鳴った。'
  },field)
  await page.locator('[data-v4-stage="1"]').click()
  await page.locator('[data-n3-reveal]').click()
  await waitRecord('reveal')
  await page.reload()
  await page.locator('[data-v4-panel="1"]:visible').waitFor()
  await page.locator('[data-n3-task] button[type=submit]').click()
  await waitRecord('retry')
  await page.locator('[data-v4-stage="3"]').click()
  await page.locator('[data-v4-draft]').fill('突然ベルが鳴った。')
  await waitRecord('draft')
  await page.reload()
  await page.locator('[data-v4-panel="3"]:visible').waitFor()
  assert.equal(await page.locator('[data-v4-draft]').inputValue(),'突然ベルが鳴った。')
  assert.equal((await page.locator('[data-v4-sample]').textContent()).trim(),'')
  console.log('V4 PASS actual browser reload: reveal, retry without credit, draft, stage, sample visibility')
  const downloadPromise=page.waitForEvent('download')
  await page.evaluate(async()=>{
   const {exportLiveReport}=await import('/src/n3-v4-live-verification.js')
   await exportLiveReport({byId:new Map(),data:{adventure:{},token:'test-secret'}})
  })
  const download=await downloadPromise
  assert.equal(download.suggestedFilename(),'v4-live-report.json')
  const {readFile}=await import('node:fs/promises')
  const json=await readFile(await download.path(),'utf8')
  const report=JSON.parse(json)
  assert.equal(report.curriculum.total,36)
  assert.equal(report.curriculum.passed,0)
  assert.equal(report.liveSyncVerified,false)
  assert.ok(!json.includes('test-secret'))
  console.log('V4 PASS browser report JSON download and redaction (fixture)')

 }finally{await page.close()}
}finally{await browser.close()}
