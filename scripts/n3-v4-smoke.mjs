import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const browser=await chromium.launch({headless:true})
try {
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:900}})
  await page.goto('http://localhost:3000/')
  const result=await page.evaluate(async()=>{
   const {adventureView,mountAdventure}=await import('/src/n3-adventure-view.js')
   const {v4Items,v4Targets,v4RecordId}=await import('/src/n3-adventure-v4.js')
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
   if(!data.adventure.activities[key].revealed?.includes(0))throw Error('reveal not persisted')
   data.adventure=JSON.parse(JSON.stringify(data.adventure))
   render('target-0')
   const restored=root.querySelector('[data-n3-task]')
   restored.requestSubmit()
   await wait()
   if(Object.hasOwn(data.adventure.activities[key].answers,0))throw Error('reveal credited after remount')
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
   return {routes,images}
  })
  assert.equal(result.routes,80);assert.ok(result.images>=34)
  console.log('V4 PASS',width,result)
  await page.close()
 }
}finally{await browser.close()}
