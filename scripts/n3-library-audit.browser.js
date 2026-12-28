// Read-only browser audit. Run on the KITSUNE origin after unlocking N3.
(async () => {
  const present = v => typeof v === 'string' ? !!v.trim() : Array.isArray(v) ? v.length > 0 : v != null;
  const safeId = id => typeof id === 'string' && /^(?:v-n3-mimi-\d+|g-n3-riki-\d+|[vg]-n3-original-[a-z0-9-]+)$/.test(id);
  const read = async (name, store, key) => {
    if (!(await indexedDB.databases()).some(d => d.name === name)) throw Error('Database not installed');
    const db = await new Promise((resolve,reject) => {
      const r = indexedDB.open(name);
      r.onupgradeneeded = () => r.transaction.abort();
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(Error('Database unavailable'));
    });
    try {
      return await new Promise((resolve,reject) => {
        const s = db.transaction(store,'readonly').objectStore(store);
        const r = key === undefined ? s.getAll() : s.get(key);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(Error('Read failed'));
      });
    } finally { db.close(); }
  };
  const state = await read('kotoba-jlpt','workspace','main');
  const pack = state?.packs?.['kitsune-n3'];
  if (pack?.level !== 'N3' || !Array.isArray(pack.items)) throw Error('Unlock N3 first');
  const active = pack.items.filter(i => !i.replacedBy);
  const vocab = active.filter(i => i.kind === 'vocabulary');
  const grammar = active.filter(i => i.kind === 'grammar');
  const ids = rows => rows.map(i => i.id).filter(safeId);
  const metric = (rows, predicate) => {
    const missing = rows.filter(i => !predicate(i));
    return {total:rows.length,present:rows.length-missing.length,missing:missing.length,missingIds:ids(missing)};
  };
  const fields = (rows, names) => Object.fromEntries(names.map(n => [n,metric(rows,i => present(i[n]))]));
  const examples = i => Array.isArray(i.examples) ? i.examples : [];
  const inventory = (prefix,n) => {
    const expected = Array.from({length:n},(_,i)=>prefix+String(i+1).padStart(3,'0'));
    const found = new Set(active.map(i=>i.id));
    return {expected:n,present:expected.filter(id=>found.has(id)).length,missingIds:expected.filter(id=>!found.has(id))};
  };
  const report = {
    schema:'kitsune-n3-library-audit-v1', revision:Number.isInteger(pack.contentRevision)?pack.contentRevision:null,
    inventory:{vocabulary:inventory('v-n3-mimi-',880),grammar:inventory('g-n3-riki-',111),
      active:active.length,originals:active.filter(i=>safeId(i.id)&&i.id.includes('-original-')).length,
      duplicateIds:active.length-new Set(active.map(i=>i.id)).size,unknownIds:active.filter(i=>!safeId(i.id)).length},
    vocabulary:{...fields(vocab,['jp','kana','vi','en','pos','sources','note','collocations']),
      bilingualExample:metric(vocab,i=>examples(i).some(e=>present(e.jp)&&present(e.vi)))},
    grammar:{...fields(grammar,['jp','vi','en','note','sources']),
      bilingualExample:metric(grammar,i=>examples(i).some(e=>present(e.jp)&&present(e.vi)))},
    dictionary:{status:'unavailable'},kanji:{status:'unavailable'},
    limitations:['Stored fields only; runtime enrichment and semantic correctness not measured.',
      'Kanji coverage is overlap with installed library, not an official JLPT N3 inventory.']
  };
  try {
    const url = new URL('dictionary/course-references.json.gz',location.href.split('#')[0]);
    const response = await fetch(url,{credentials:'same-origin',cache:'no-store'});
    if (!response.ok) throw Error();
    const bytes = await response.arrayBuffer();
    const stream = new Blob([bytes]).stream();
    const decoded = new Uint8Array(bytes)[0] === 31 && new Uint8Array(bytes)[1] === 139
      ? stream.pipeThrough(new DecompressionStream('gzip')) : stream;
    const refs = JSON.parse(await new Response(decoded).text()).N3;
    if (!Array.isArray(refs)) throw Error();
    const index = new Map(refs.map(r=>[r[0],r]));
    report.dictionary = {status:'measured',publicReferences:refs.length,
      exactIdReadingSpelling:metric(vocab,i=>{const r=index.get(i.id);return r && r[1]===i.jp && r[2]===i.kana;}),
      idCoverage:metric(vocab,i=>index.has(i.id))};
  } catch { report.dictionary.status='unavailable'; }
  try {
    const entries = (await read('kitsune-net-kanji-v1','entries')).filter(e=>!e.deleted);
    const books = new Set((await read('kitsune-net-kanji-v1','books')).map(b=>b.id));
    const chars = s => [...new Set(String(s??'').match(/\p{Script=Han}/gu)??[])];
    const available = new Set(entries.filter(e=>books.has(e.book_id)).flatMap(e=>chars(e.character)));
    const required = new Set(vocab.flatMap(i=>chars(i.jp)));
    const withKanji = vocab.filter(i=>chars(i.jp).length);
    report.kanji = {status:'measured',installedBooks:books.size,uniqueVocabularyKanji:required.size,
      coveredCharacters:[...required].filter(c=>available.has(c)).length,
      vocabularyFullCoverage:metric(withKanji,i=>chars(i.jp).every(c=>available.has(c)))};
  } catch { report.kanji.status='unavailable'; }
  const url = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  const a = document.createElement('a'); a.href=url; a.download='n3-library-audit.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  console.info('N3 audit report generated. No curriculum text or credentials exported.');
})().catch(()=>console.error('N3 audit could not run. Open the unlocked production N3 workspace in a supported browser.'));
