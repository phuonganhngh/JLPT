import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { checkPersistence, checkDocumentImport } from './n3-release-checks.mjs'
const browser = await chromium.launch({ headless: true, executablePath: process.env.KITSUNE_TEST_CHROMIUM })
try {
  for (const width of [390,1280]) {
    const page = await browser.newPage({viewport:{width,height:900}})
    await page.goto('http://localhost:3000/')
    const result = await page.evaluate(async () => {
      const {adventureView,mountAdventure} = await import('/src/n3-adventure-view.js')
      const {episodes,activities} = await import('/src/n3-adventure-content.js')
      const {freshAdventureRecord} = await import('/src/n3-adventure-state.js')
      const {emptyState} = await import('/src/model.js')
      const data = emptyState()
      data.game ??= {focus:false}
      data.adventure = {version:1,episodes:{},activities:{}}
      const root = document.createElement('main')
      document.body.replaceChildren(root)
      const ctx = {data,byId:new Map(),hash:''}
      const render = () => {root.innerHTML=adventureView(ctx)}
      let routes=0
      for (const ep of episodes) {
        ctx.hash='#adventure/episode/'+ep.id
        for(let stage=0;stage<4;stage++){
          data.adventure.episodes[ep.id]={...freshAdventureRecord(),stage}
          render()
          if(!root.querySelector('[data-n3-adventure]') || !root.querySelector('h1')?.textContent.includes(ep.title)) throw Error(ep.id)
          if(!root.querySelector('[data-n3-stage="'+stage+'"][aria-current="step"]')) throw Error(ep.id+' stage '+stage)
        }
        data.adventure.episodes[ep.id].completed=true
        routes++
      }
      for(const item of activities){
        ctx.hash='#adventure/activity/'+item.id
        render()
        if(!root.querySelector('h1')?.textContent.includes(item.title)||!root.querySelector('[data-n3-task]')) throw Error(item.id)
        routes++
      }
      const item=activities.find(a=>a.id==='what-if')
      ctx.hash='#adventure/activity/what-if'
      const seen=[]
      for(let b=0;b<2;b++) for(let a=0;a<2;a++){
        data.adventure.activities[item.id]=freshAdventureRecord()
        render()
        const dispose=mountAdventure(root,ctx,{save:async(kind,id,record)=>{data.adventure[kind][id]=structuredClone(record)},redraw:render})
        const form=root.querySelector('.n3-task-branch')
        const select=(name,value)=>{const el=form.elements[name];el.value=String(value);el.dispatchEvent(new Event('change',{bubbles:true}))}
        select('branch',b);select('branch-action',a)
        form.requestSubmit()
        await new Promise(r=>setTimeout(r,400))
        const expected=item.tasks[0].consequences[b][a]
        if(!form.querySelector('[data-n3-feedback]').textContent.includes(expected)) throw Error('immediate '+b+a)
        if(typeof dispose==='function') dispose()
        render()
        if(!root.querySelector('.n3-task-branch [data-n3-feedback]').textContent.includes(expected)) throw Error('rerender '+b+a)
        seen.push(expected)
      }
      return {routes,distinct:new Set(seen).size}
    })
    assert.deepEqual(result,{routes:26,distinct:4})
    console.log('PASS viewport',width,result)
    await page.close()
  }
  await checkPersistence(browser)
  await checkDocumentImport(browser)
} finally {await browser.close()}
