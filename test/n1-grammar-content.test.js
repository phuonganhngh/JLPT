import test from 'node:test';
import assert from 'node:assert/strict';
import { enrichN1Grammar, n1GrammarContent } from '../src/n1-grammar-content.js';

const expectedIds = [
  "g-0276f53ccf93d68c03de",
  "g-15b6324424f985c826c5",
  "g-1a1daf6339736d8777a9",
  "g-1ad676872719d26a67d7",
  "g-1bc75bc31b3968bdc8fc",
  "g-20a485e47c4ce3aa9691",
  "g-2e8fa49f476f6891c5dc",
  "g-37c416734ced68e77795",
  "g-3c79673688a280a2d896",
  "g-562a313cd7993367c7a1",
  "g-64da5743b239a1bc73da",
  "g-66e3c373f6f705d9ce10",
  "g-683ac39a94d022799ca6",
  "g-6c21e625c9d6531b6b33",
  "g-6e5ae306cfde128e9a5b",
  "g-75b469ee8686facd1a38",
  "g-7f30fdf2bb0b15a173e1",
  "g-85e5bebca2dd01216b16",
  "g-8ca15aad1f78a56b6107",
  "g-94d1f25d82c43d423a4c",
  "g-994483eaf15e63d17f53",
  "g-9c544de6bad4804ef09f",
  "g-ae670dd28ae1bcaad126",
  "g-d78594015c5ff56ec6ff",
  "g-e6cadc27c6b1d314c195",
  "g-e7342dc0371e295ead66",
  "g-f46e41130ad37dcfc073"
];

test('Revision 3 target IDs are fully covered by original N1 content', () => {
  assert.deepEqual(Object.keys(n1GrammarContent).sort(), expectedIds.sort());
  for (const entry of Object.values(n1GrammarContent)) {
    assert.ok(entry.en.trim() && entry.note.trim());
    assert.ok(entry.examples.length >= 1);
    assert.ok(entry.examples.every(e => e.jp.trim() && e.vi.trim()));
  }
  assert.equal(Object.values(n1GrammarContent).flatMap(e => e.examples).length, 30);
});

test('enrichment is non-mutating, preserves existing content and is idempotent', () => {
  for (const id of expectedIds) {
    const item = { id, kind:'grammar', jp:'source pattern', vi:'source meaning',
      note:'original note', en:'original English',
      examples:[{jp:'元の例文。',vi:'Ví dụ gốc.'}], sources:[{location:'source'}] };
    const previous = structuredClone(item);
    const enriched = enrichN1Grammar(item);
    assert.deepEqual(item,previous);
    assert.equal(enriched.id,id);
    assert.equal(enriched.jp,item.jp);
    assert.equal(enriched.vi,item.vi);
    assert.equal(enriched.en,item.en);
    assert.deepEqual(enriched.sources,item.sources);
    assert.ok(enriched.note.startsWith(item.note));
    assert.deepEqual(enriched.examples[0],item.examples[0]);
    assert.deepEqual(enrichN1Grammar(enriched),enriched);
    const empty = enrichN1Grammar({id,kind:'grammar',note:'---',examples:[]});
    assert.ok(empty.note && empty.note !== '---' && empty.en && empty.examples.length);
  }
});

test('unrelated N1 items, N3-shaped IDs, vocabulary and replaced entries are untouched', () => {
  for (const item of [
    {id:'g-unrelated',kind:'grammar'},
    {id:'g-n3-riki-001',kind:'grammar'},
    {id:expectedIds[0],kind:'vocabulary'},
    {id:expectedIds[0],kind:'grammar',replacedBy:'g-other'}
  ]) assert.equal(enrichN1Grammar(item),item);
});
