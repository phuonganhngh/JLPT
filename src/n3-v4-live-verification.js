import { v4Targets, v4RecordId } from './n3-adventure-v4.js'
import { resolveN3Target } from './n3-adventure-content.js'
export function curriculumReport(byId) {
 const rows=[...v4Targets.values()].map(t=>{
  const item=resolveN3Target(t.label,byId)
  return {label:t.label,id:item?.id??null,kind:item?.kind??null,pass:Boolean(item&&item.kind===t.kind&&(!t.declaredId||item.id===t.declaredId))}
 })
 return {total:rows.length,passed:rows.filter(r=>r.pass).length,rows}
}
export async function progressFingerprint(adventure) {
 const records=[]
 for(const kind of ['episodes','activities'])for(const [id,r] of Object.entries(adventure?.[kind]??{}).sort(([a],[b])=>a.localeCompare(b))){
  if(!id.endsWith('@V4.05-final'))continue
  const sorted=o=>Object.fromEntries(Object.entries(o??{}).sort(([a],[b])=>a.localeCompare(b)))
  records.push([kind,id,r.stage,sorted(r.answers),sorted(r.attempts),[...(r.revealed??[])].sort(),r.draft,r.submitted??false,r.selfChecked??false,r.completed])
 }
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(records)))
 return {records:records.length,completed:records.filter(r=>r.at(-1)).length,fingerprint:Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')}
}
export async function liveReport(ctx) {
 return {schema:1,mode:'hosted-sync-preview',at:new Date().toISOString(),curriculum:curriculumReport(ctx.byId),sync:{...await progressFingerprint(ctx.data.adventure),lastSuccess:localStorage.getItem('kitsune-sync-preview-last-success'),status:document.querySelector('[data-sync-status]')?.textContent??null},liveSyncVerified:false}
}

export async function exportLiveReport(ctx) {
 const report=await liveReport(ctx)
 const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url
 a.download='v4-live-report.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
