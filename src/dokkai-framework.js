import registry from '../data/dokkai-training/framework/v2.0.json' with { type: 'json' }
export function validateRegistry(r) {
  const fail = () => { throw new Error('Invalid Framework V2.0 registry') }
  if (r.version !== '2.0' || r.layers.length !== 6) fail()
  const counts = [6,10,5,7,7,10]
  r.layers.forEach((l,i) => {
    if (l.id !== 'L'+(i+1) || l.units.length !== counts[i] || !l.name) fail()
    l.units.forEach((u,j) => { if (u.id !== l.id+'.'+String(j+1).padStart(2,'0') || !u.name?.trim() || !u.definitionVi?.trim()) fail() })
  })
  for (const [key,n] of [['nagarePatterns',5],['logicalOperators',12],['answerTraps',12],['readingProtocol',8]]) {
    if (!Array.isArray(r[key]) || r[key].length !== n) fail()
  }
  if (r.nagarePatterns.some((id,i)=>id!==r.layers[2].units[i].id)) fail()
  if (r.answerTraps.some((t,i)=>t.id!=='T'+String(i+1).padStart(2,'0') || !t.name)) fail()
  for (const key of ['logicalOperators','readingProtocol']) if (new Set(r[key]).size!==r[key].length || r[key].some(x=>typeof x!=='string'||!x.trim())) fail()
  return r
}
export const framework = validateRegistry(registry)
