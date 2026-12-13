export const netKanjiStorageKey='kitsune.net-kanji.access.v1'
export function kanjiAccessFromHash(hash){const match=/^#kanji=([A-Za-z0-9_-]{43})$/.exec(hash);return match?.[1]??null}
export function acceptKanjiAccessLink(location,history,storage){const key=kanjiAccessFromHash(location.hash);if(!key)return false;storage.setItem(netKanjiStorageKey,key);history.replaceState(history.state,'','#kanji');return true}
export function netKanjiView(){return `<section class="net-kanji-workspace" aria-label="Nét Kanji"><iframe class="net-kanji-frame" style="width:100%;max-width:100%;min-width:0;display:block" src="./net-kanji/index.html?v=6db53d3" title="Nét Kanji – Viết và tra Hán tự từ sách" allow="clipboard-write"></iframe></section>`}
