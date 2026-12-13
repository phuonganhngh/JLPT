import './ipad-library.js';
const LocalLibrary=window.LocalLibrary;
const $ = s => document.querySelector(s);
const make = (tag, cls, value) => { const el = document.createElement(tag); if (cls) el.className = cls; if (value !== undefined) el.textContent = value; return el; };
const sourceTitle=e=>e.volume ? `Hack não Kanji ${e.volume}` : e.title;
const sourcePage=e=>e.printed_page != null ? `tr. ${e.printed_page}` : 'Chưa xác định trang in';
document.addEventListener('contextmenu',e=>{if(e.target.closest('img'))e.preventDefault();});
document.addEventListener('dragstart',e=>{if(e.target.closest('img'))e.preventDefault();});
const imageProtection=document.createElement('style');imageProtection.textContent='img{-webkit-touch-callout:none;-webkit-user-drag:none;user-select:none}';document.head.append(imageProtection);
let books = [], activeBook, activePage = 1, crop = null, searchVersion = 0, pageVersion = 0, editingEntryId = null;
let toastTimer;
function toast(message) { $('#status').textContent = message; $('#status').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#status').hidden = true, 6500); }
async function api(path, options) { return LocalLibrary.api(path, options); }

const viewer=document.createElement('dialog');
viewer.setAttribute('aria-label','Hình minh họa phóng to');
viewer.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:rgba(0,0,0,.92);overflow:hidden;touch-action:none';
const stage=make('div');stage.style.cssText='position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;touch-action:none';
const large=make('canvas');large.style.cssText='max-width:100%;max-height:100%;object-fit:contain;touch-action:none;transform-origin:center;user-select:none;-webkit-touch-callout:none';
const closeViewer=make('button','','×');closeViewer.setAttribute('aria-label','Đóng ảnh');closeViewer.style.cssText='position:absolute;right:16px;top:16px;z-index:2;font-size:32px;color:white;background:#333;border:0;border-radius:50%;width:48px;height:48px';
stage.append(large);viewer.append(stage,closeViewer);document.body.append(viewer);
let zoom=1,dx=0,dy=0,previous=null;const pointers=new Map();
function transformImage(){large.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';}
function resetViewer(){pointers.clear();previous=null;zoom=1;dx=dy=0;transformImage();}
closeViewer.onclick=()=>viewer.close();stage.onclick=e=>{if(e.target===stage) viewer.close();};
viewer.addEventListener('close',()=>{resetViewer();large.width=large.height=1;});
viewer.addEventListener('contextmenu',e=>e.preventDefault());
function gesture(){const a=[...pointers.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:a.length?{...a[0],d:0}:null;}
large.onpointerdown=e=>{e.preventDefault();large.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});previous=gesture();};
large.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const g=gesture();if(previous&&g){if(g.d&&previous.d)zoom=Math.max(1,Math.min(6,zoom*g.d/previous.d));if(zoom>1){dx+=g.x-previous.x;dy+=g.y-previous.y;}else dx=dy=0;transformImage();}previous=g;};
large.onpointerup=large.onpointercancel=large.onlostpointercapture=e=>{pointers.delete(e.pointerId);previous=gesture();};
large.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(1,Math.min(6,zoom*Math.exp(-e.deltaY*.002)));if(zoom===1)dx=dy=0;transformImage();},{passive:false});
function openProtectedImage(source){resetViewer();large.width=source.width;large.height=source.height;large.getContext('2d').drawImage(source,0,0);viewer.showModal();}
function protectPreview(img,decoded){const preview=make('canvas',img.className);preview.width=decoded.naturalWidth;preview.height=decoded.naturalHeight;preview.style.cssText='display:block;width:100%;height:auto;cursor:zoom-in;-webkit-touch-callout:none;user-select:none';preview.setAttribute('role','button');preview.setAttribute('aria-label',img.alt||'Phóng to hình minh họa');preview.tabIndex=0;preview.getContext('2d').drawImage(decoded,0,0);preview.onclick=()=>openProtectedImage(preview);preview.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProtectedImage(preview);}};preview.oncontextmenu=e=>e.preventDefault();img.replaceWith(preview);}

const imageObserver=new IntersectionObserver(items=>{for(const item of items)if(item.isIntersecting){imageObserver.unobserve(item.target);loadLocalImage(item.target,item.target.dataset.image);}}, {rootMargin:'300px'});
function setImage(img,path){img.dataset.image=path;if(img.id!=='page-image')imageObserver.observe(img);else loadLocalImage(img,path);}
async function loadLocalImage(img,path){
  let status=img.previousElementSibling;
  if(!status?.classList.contains('image-status')){status=make('p','helper image-status','Đang mở ảnh từ sách đã gửi… Lần đầu có thể cần chờ tải sách.');img.before(status);}
  try{const blob=await LocalLibrary.image(path);if(img.dataset.image!==path||!img.isConnected){status.remove();return;}if(img.id!=='page-image'){const url=URL.createObjectURL(blob);try{const decoded=new Image();decoded.src=url;await decoded.decode();if(img.isConnected&&img.dataset.image===path){protectPreview(img,decoded);status.remove();}}finally{URL.revokeObjectURL(url);}return;}const old=img.dataset.blobUrl,url=URL.createObjectURL(blob);img.dataset.blobUrl=url;img.src=url;status.remove();if(old)URL.revokeObjectURL(old);}
  catch(error){if(img.dataset.image!==path)return;status.textContent=error.message;img.alt=error.message;img.onerror?.();}
}
const imageCleanup=new MutationObserver(records=>{for(const record of records)for(const node of record.removedNodes){if(node.nodeType!==1)continue;for(const img of [ ...(node.matches?.('img')?[node]:[]),...node.querySelectorAll('img')]){imageObserver.unobserve(img);if(img.dataset.blobUrl)URL.revokeObjectURL(img.dataset.blobUrl);}}});
imageCleanup.observe(document.body,{childList:true,subtree:true});
const jsonRequest = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
function showLibrary() { $('#library-dialog').showModal(); }
$('#library-button').onclick = showLibrary;
$('#add-first').onclick = showLibrary;
document.querySelectorAll('.close-dialog').forEach(button => button.onclick = () => button.closest('dialog').close());

async function refreshBooks() {
  books = await api('/api/books'); $('#book-count').textContent = books.length;
  const list = $('#book-list'); list.replaceChildren();
  for (const book of books) {
    const row = make('div', 'book-row'), info = make('div');
    info.append(make('strong', '', book.title), make('p', '', `${book.pages} trang PDF${book.printed_start ? ` · trang in ${book.printed_start}–${book.printed_end}` : ''} · ${book.downloaded?'Đã giữ trên thiết bị':'Sẵn có · Tự tải khi mở'}`));
    row.append(info); list.append(row);
  }
}
$('#pdf-file').onchange = async event => {
  const files = [...event.target.files]; if (!files.length) return;
  event.target.disabled = true; const messages = [];
  for (const file of files) {
    $('#upload-status').textContent = `Đang tải và lập chỉ mục: ${file.name}… Vui lòng giữ trang mở.`;
    try {
      if (file.size > 512 * 1024 * 1024) throw Error('Tệp vượt quá 512 MiB.');
      const data = new FormData(); data.append('file', file);
      const book = await api('/api/books', {method: 'POST', body: data});
      messages.push(`✓ ${book.title}: ${book.pages} trang.`);
    } catch (error) { messages.push(`${file.name}: ${error.message}`); }
  }
  $('#upload-status').textContent = messages.join('\n'); event.target.disabled = false; event.target.value = '';
  try { await refreshBooks(); await refreshSummary(); } catch (error) { toast(error.message); }
};

const canvas = $('#drawing'), ctx = canvas.getContext('2d');
let strokes = [], current = null, pointerId = null, drawingVersion = 0;
function redraw() {
  ctx.clearRect(0, 0, 400, 400); ctx.strokeStyle = '#203c35'; ctx.fillStyle = '#203c35'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const stroke of strokes) {
    ctx.beginPath(); ctx.moveTo(...stroke[0]); for (const p of stroke.slice(1)) ctx.lineTo(...p); ctx.stroke();
    if (stroke.length === 1) { ctx.beginPath(); ctx.arc(...stroke[0], 3, 0, Math.PI * 2); ctx.fill(); }
  }
  $('#canvas-hint').hidden = !!strokes.length; $('#stroke-count').textContent = `${strokes.length} nét`;
}
function point(event) { const r = canvas.getBoundingClientRect(); return [Math.max(0, Math.min(400, (event.clientX-r.left)/r.width*400)), Math.max(0, Math.min(400, (event.clientY-r.top)/r.height*400))]; }
canvas.onpointerdown = event => {
  if (pointerId !== null || event.button > 0 || strokes.length >= 40) return;
  event.preventDefault(); pointerId = event.pointerId; canvas.setPointerCapture(pointerId);
  current = [point(event)]; strokes.push(current); drawingVersion++; $('#candidates').replaceChildren(); redraw();
};
canvas.onpointermove = event => {
  if (event.pointerId !== pointerId || !current) return;
  event.preventDefault();
  for (const item of (event.getCoalescedEvents?.() || [event])) if (current.length < 3000) current.push(point(item));
  redraw();
};
function endStroke(event) { if (event.pointerId === pointerId) { current = null; pointerId = null; } }
canvas.onpointerup = endStroke; canvas.onpointercancel = endStroke; canvas.onlostpointercapture = endStroke;
function resetCandidates() { drawingVersion++; $('#candidates').replaceChildren(); redraw(); }
$('#undo').onclick = () => { if (current) return; strokes.pop(); resetCandidates(); };
$('#clear').onclick = () => { if (current) return; strokes = []; resetCandidates(); };
$('#recognize').onclick = async () => {
  if (!strokes.length || current) { toast('Hãy viết một Hán tự trước.'); return; }
  const version = drawingVersion, button = $('#recognize'); button.disabled = true;
  try {
    const result = await api('/api/recognize', jsonRequest({strokes}));
    if (version !== drawingVersion) return;
    const candidates = $('#candidates'); candidates.replaceChildren();
    for (const item of result.candidates) {
      const b = make('button', 'candidate', item.character); b.title = `Tra chữ ${item.character}`; b.onclick = () => search(item.character); candidates.append(b);
    }
    if (!result.candidates.length) toast('Chưa có mẫu phù hợp số nét. Bạn có thể nhập chữ trực tiếp.');
  } catch (error) { toast(error.message); } finally { button.disabled = false; }
};
$('#search-form').onsubmit = event => { event.preventDefault(); search($('#query').value.trim()); };
async function search(character) {
  if ([...character].length !== 1) { toast('Hãy nhập đúng một Hán tự.'); return; }
  const version = ++searchVersion; $('#query').value = character;
  const container = $('#results'); container.replaceChildren(make('p', 'helper', 'Đang tìm trong thư viện…'));
  try {
    const result = await api(`/api/search?q=${encodeURIComponent(character)}`); if (version !== searchVersion) return;
    container.replaceChildren();
    const heading = make('div', 'search-heading');
    heading.append(make('div', 'hero-character', character)); container.append(heading);
    if (!result.entries.length && !result.source_groups.length) {
      const known=result.unavailable_sources||[],empty = make('div', 'panel empty');
      if(known.length){
        empty.append(make('h2','','Đã biết vị trí trong sách · Chưa có PDF ở trình duyệt này'));
        for(const source of known){
          const location=source.volume&&source.printed_page?`Hack não Kanji ${source.volume}, tr. ${source.printed_page}`:source.title;
          empty.append(make('p','',`${character} — ${location}`));
        }
        empty.append(make('p','','Chọn lại đúng PDF dưới đây trong Thư viện sách để xem ảnh đã đánh dấu. Bạn không cần đánh dấu lại chữ này.'));
        for(const title of new Set(known.map(s=>s.title)))empty.append(make('p','helper',`Tệp đã dùng: ${title}`));
        empty.append(make('p','helper','Sách chỉ lưu trong trình duyệt nơi bạn nhập. Hãy dùng Safari thường trên iPad; chế độ Ẩn danh không giữ thư viện sau khi đóng phiên.'));
      }else empty.append(make('h2', '', 'Chưa có trích dẫn cho chữ này'), make('p', '', 'Mở sách và đánh dấu vùng chứa chữ, hình minh họa và nhóm chữ sách ghi.'));
      const button = make('button', 'button primary', known.length?'Chọn PDF trong thư viện':'Mở thư viện sách'); button.onclick = showLibrary; empty.append(button); container.append(empty);
    }
    for (const entry of result.entries) {
      const card = make('article', 'panel result-card'), source = make('div', 'source'), details = make('div');
      const reviewLabel=entry.review_status==='pending'?'Ảnh cắt theo bố cục · Chưa xác nhận':entry.review_status==='confirmed'?'Vùng ảnh đã xác nhận':'Vùng trích từ sách';
      card.dataset.entryId=entry.id;
      details.append(make('strong', '', `${sourceTitle(entry)}, ${sourcePage(entry)}`));
      source.append(details);
      const image = make('img', 'excerpt'); setImage(image, `/api/entries/${entry.id}/image`); image.alt = `Trích vùng chữ ${entry.character}, ${entry.title}, trang PDF ${entry.page}`; image.loading = 'lazy';
      const body = make('div', 'result-body');
      if (entry.character !== character) body.append(make('p', 'helper', `Chữ ${character} thuộc nhóm được đánh dấu ở mục ${entry.character}.`));
      if(entry.related)body.append(make('h2', '', 'Nhóm chữ được chép từ vùng trích'));
      else if(result.source_groups.length)body.append(make('p','helper','Xem bảng “Các chữ sách xếp chung nhóm” bên dưới để đối chiếu nhóm chữ.'));
      const group = make('div', 'group');
      for (const c of entry.group) { const b = make('button', '', c); b.onclick = () => search(c); group.append(b); }
      if(entry.related)body.append(group);
       card.append(source, image, body); container.append(card);
    }
    for (const sourceGroup of result.source_groups) {
      const card = make('article', 'panel result-card catalog-group');
      const source = make('div', 'source'), title = make('div');
      const sourceKind=sourceGroup.method==='page_header_transcription'?'Chép từ bảng nhóm trên trang':'Chép từ mục lục “Kanji giống nhau”';
      title.append(make('strong', '', `Hack não Kanji ${sourceGroup.volume}, tr. ${sourceGroup.first_page}–${sourceGroup.last_page}`));
      source.append(title); card.append(source);
      const illustration=sourceGroup.illustration_entry;
      if(illustration){
        const image=make('img','excerpt lesson-excerpt');setImage(image,`/api/entries/${illustration.id}/image`);image.alt=`Hình minh họa và từ vựng của ${character}, Tập ${sourceGroup.volume}, trang PDF ${illustration.page}`;image.loading='lazy';card.append(image);
      }
      const body = make('div','result-body');body.append(make('h2','','Các chữ sách xếp chung nhóm'));
      if(sourceGroup.volume===3 && sourceGroup.number===46)body.append(make('p','helper','Bảng trên trang gốc in số 56; chỉ mục dùng vị trí 46 theo trình tự giữa nhóm 45 và 47. Các chữ và ảnh nguồn được giữ theo sách.'));
      const members=make('div','group');
      for(const c of sourceGroup.members){const b=make('button','',c);if(c===character)b.setAttribute('aria-current','true');b.onclick=()=>search(c);members.append(b);}
      body.append(members);
      const pages=make('details','illustration-pages');pages.open=!illustration;
      pages.append(make('summary','',sourceGroup.pages.length ? `Xem hình minh họa trong nhóm · ${sourceGroup.pages.length} trang` : 'Chưa có trang minh họa cho nhóm này'));
      if(sourceGroup.missing_printed_pages.length)pages.append(make('p','helper',`Chưa có ảnh trang in ${sourceGroup.missing_printed_pages.join(', ')} trong thư viện. Nhóm chữ vẫn được trích từ nguồn ở trên; không có ảnh minh họa thay thế cho các trang còn thiếu.`));
      const grid=make('div','page-grid');
      for(const p of sourceGroup.pages){
        const figure=make('figure');
        const img=make('img');setImage(img,`/api/books/${p.book_id}/pages/${p.page}`);img.alt=`Tập ${sourceGroup.volume}, trang in ${p.printed_page}`;img.loading='lazy';figure.append(img);
        const caption=make('figcaption','',`tr. ${p.printed_page}`);figure.append(caption);grid.append(figure);
      }
      pages.append(grid);body.append(pages);

      card.append(body);container.append(card);
    }
    if (result.mentions.length) {
      const section = make('section', 'mentions'); section.append(make('h2', '', 'Ký tự xuất hiện trên trang'), make('p', '', 'Đây là kết quả tìm trong lớp văn bản PDF, chưa xác nhận là mục từ chính hoặc nhóm chữ tương tự.'));
      for (const mention of result.mentions) { const b = make('span', 'mention', `${sourceTitle(mention)}, ${sourcePage(mention)}`); section.append(b); }
      container.append(section);
    }
  } catch (error) { if (version === searchVersion) container.replaceChildren(make('div', 'panel empty', error.message)); }
}

async function openEditor(bookId, page, entry = null) {
  $('#editor-dialog').dataset.bookId=bookId;
  activeBook = books.find(b => b.id === bookId); if (!activeBook) { toast('Không tìm thấy sách.'); return; }
  $('#editor-title').textContent = activeBook.title; $('#page-total').textContent = `/ ${activeBook.pages}`;
  $('#page-number').max = activeBook.pages;
  if (!$('#editor-dialog').open) $('#editor-dialog').showModal();
  await loadPage(page);
  editingEntryId=entry?.id || null;
  $('#entry-character').value=entry?.character || '';
  $('#entry-related').value=entry?.related || '';
  $('#entry-note').value=entry?.note || '';
}
async function loadPage(page) {
  const version = ++pageVersion;
  activePage = Math.max(1, Math.min(activeBook.pages, Number(page) || 1));
  $('#page-number').value = activePage; $('#prev-page').disabled = activePage === 1; $('#next-page').disabled = activePage === activeBook.pages;
  crop = null; $('#selection').hidden = true; $('#save-entry').disabled = true; $('#entry-status').textContent = ''; $('#crop-state').textContent = 'Chưa chọn vùng. Kéo trên trang sách để chọn.';
  $('#page-image').style.visibility = 'hidden'; $('#page-stage').style.pointerEvents = 'none';
  const image = $('#page-image');
  image.onload = () => { if (version !== pageVersion) return; image.style.visibility = 'visible'; $('#page-stage').style.pointerEvents = ''; };
  image.onerror = () => { if (version === pageVersion) toast('Không tải được trang sách. Hãy thử chuyển trang lại.'); };
  setImage(image, `/api/books/${activeBook.id}/pages/${activePage}`);
}
$('#prev-page').onclick = () => loadPage(activePage - 1);
$('#next-page').onclick = () => loadPage(activePage + 1);
$('#page-number').onchange = e => loadPage(e.target.value);
const stage = $('#page-stage'); let anchor = null, cropPointer = null;
function cropPoint(event) { const r = stage.getBoundingClientRect(); return [Math.max(0, Math.min(1,(event.clientX-r.left)/r.width)), Math.max(0, Math.min(1,(event.clientY-r.top)/r.height))]; }
function selectTo(event) {
  const end = cropPoint(event); crop = [Math.min(anchor[0],end[0]),Math.min(anchor[1],end[1]),Math.max(anchor[0],end[0]),Math.max(anchor[1],end[1])];
  const el = $('#selection'); el.hidden = false;
  Object.assign(el.style, {left:`${crop[0]*100}%`,top:`${crop[1]*100}%`,width:`${(crop[2]-crop[0])*100}%`,height:`${(crop[3]-crop[1])*100}%`});
  const valid = crop[2]-crop[0] > .005 && crop[3]-crop[1] > .005;
  $('#save-entry').disabled = !valid; $('#crop-state').textContent = valid ? 'Đã chọn vùng trích. Chỉ chép nhóm chữ có trong vùng này.' : 'Vùng quá nhỏ. Hãy kéo để chọn lại.';
}
stage.onpointerdown = event => { if (cropPointer !== null || event.button > 0) return; event.preventDefault(); cropPointer = event.pointerId; stage.setPointerCapture(cropPointer); anchor = cropPoint(event); selectTo(event); };
stage.onpointermove = event => { if (event.pointerId === cropPointer && anchor) selectTo(event); };
stage.onpointerup = event => { if (event.pointerId === cropPointer) { selectTo(event); anchor = null; cropPointer = null; } };
stage.onpointercancel = () => { anchor = null; cropPointer = null; crop = null; $('#selection').hidden = true; $('#save-entry').disabled = true; };
$('#entry-form').onsubmit = async event => {
  event.preventDefault(); if (!crop || !activeBook) return;
  const button = $('#save-entry'); button.disabled = true;
  try {
    const character = $('#entry-character').value.trim();
    const options=jsonRequest({book_id:activeBook.id,page:activePage,character,related:$('#entry-related').value.trim(),rect:crop,note:$('#entry-note').value.trim()});
    if(editingEntryId)options.method='PUT';
    await api(editingEntryId ? `/api/entries/${editingEntryId}` : '/api/entries',options);
    editingEntryId=null;
    $('#entry-status').textContent = 'Đã lưu. Bạn có thể đánh dấu chữ khác hoặc đóng để tra lại.';
    $('#entry-character').value = ''; $('#entry-related').value = ''; $('#entry-note').value = '';
    crop = null; $('#selection').hidden = true; $('#crop-state').textContent = 'Kéo vùng mới để đánh dấu chữ tiếp theo.';
    search(character);
  } catch (error) { $('#entry-status').textContent = error.message; button.disabled = false; }
};
refreshBooks().catch(error => toast(error.message));
function refreshSummary(){return api('/api/library-summary').then(summary => {
  if (!summary.groups || !$('#add-first')) return;
  const welcome=$('.welcome');welcome.querySelector('h2').textContent='Sách đã có trong thư viện.';
  welcome.querySelector(':scope > p').textContent=`${summary.groups} nhóm chữ có ảnh nguồn. Viết chữ ở bên trái hoặc chọn một ví dụ để tra hình minh họa và các chữ sách xếp chung nhóm.`;
  const examples=make('div','group');
  for(const c of ['漢','語','猫','雨','鬼','琴']){const b=make('button','',c);b.title=`Tra chữ ${c}`;b.onclick=()=>search(c);examples.append(b);}
  welcome.insertBefore(examples,$('#add-first'));$('#add-first').textContent='Mở thư viện sách';
  const volumes=summary.group_volumes.map(v=>`Tập ${v.volume}: ${v.groups} nhóm`).join(' · ');
  const gaps=summary.coverage.filter(v=>v.missing_ranges.length).map(v=>`Tập ${v.volume} thiếu ảnh trang in ${v.missing_ranges.map(([a,b])=>a===b?a:`${a}–${b}`).join(', ')}`).join('; ');
  const note=$('.note-card p');note.replaceChildren(make('strong','','Phạm vi dữ liệu hiện có'),make('br'),document.createTextNode(`${volumes}. ${gaps ? `${gaps}; các nhóm vẫn có nguồn từ sách. ` : ''}Một số chữ có ảnh cắt riêng; các chữ khác mở theo trang của cả nhóm.`));
}).catch(error=>toast(error.message));}
refreshSummary();
api('/api/health').then(status => { if (!status.recognizer_characters) toast('Chưa cài dữ liệu nhận dạng. Xem hướng dẫn README để chuẩn bị KanjiVG.'); }).catch(error => toast(error.message));

async function storageInfo(){
  const info=$('#storage-info');
  try{const estimate=await navigator.storage?.estimate?.();let text='Sách và đánh dấu chỉ lưu trong trình duyệt này trên iPad.';
    text='Bộ sách đã gửi có sẵn trên trang riêng tư. Sách được tải và giữ trên iPad khi bạn xem ảnh.';
    if(estimate?.usage!==undefined)text+=` Đang dùng khoảng ${(estimate.usage/1024**2).toFixed(1)} MiB trên thiết bị.`;
    const retained=await navigator.storage?.persisted?.();text+=retained?' Trình duyệt đã cấp lưu trữ bền vững.':' Hãy sao lưu vào Tệp; trình duyệt có thể dọn dữ liệu khi thiếu bộ nhớ.';info.textContent=text;
  }catch{info.textContent='Hãy sao lưu vào ứng dụng Tệp để giữ sách và đánh dấu.';}
}
$('#keep-storage').onclick=async()=>{try{const kept=await navigator.storage?.persist?.();toast(kept?'Đã yêu cầu giữ dữ liệu lâu dài. Vẫn nên sao lưu định kỳ.':'Safari chưa cấp giữ dữ liệu lâu dài. Hãy dùng Sao lưu vào Tệp.');await storageInfo();}catch(error){toast(error.message);}};
function backupBusy(busy){$('#export-backup').disabled=busy;$('#restore-file').disabled=busy;$('#pdf-file').disabled=busy;$('#save-offline').disabled=busy;}
$('#save-offline').onclick=async()=>{backupBusy(true);const status=$('#backup-status');try{const count=await LocalLibrary.saveOffline(text=>status.textContent=text);await refreshBooks();await storageInfo();status.textContent=`Đã giữ đủ ${count} PDF trên thiết bị. Bạn có thể tra bộ sách khi mất mạng.`;}catch(error){status.textContent=error.message+' Những sách tải xong vẫn được giữ; chạm lại để tiếp tục.';}finally{backupBusy(false);}};
$('#export-backup').onclick=async()=>{
  backupBusy(true);const status=$('#backup-status');status.textContent='Đang chuẩn bị bản sao lưu đầy đủ…';
  try{const url=await LocalLibrary.exportBackup(text=>status.textContent=text),link=$('#backup-link');link.href=url;link.download=`net-kanji-${new Date().toISOString().slice(0,10)}.zip`;link.hidden=false;status.textContent='Bản sao lưu đã sẵn sàng. Chạm “Lưu bản sao vào Tệp”, rồi chọn nơi lưu trong ứng dụng Tệp trên iPad.';}
  catch(error){status.textContent=error.message;}finally{backupBusy(false);}
};
$('#restore-file').onchange=async event=>{
  const file=event.target.files[0];if(!file)return;
  if(!window.confirm('Khôi phục sách và đánh dấu từ bản sao lưu? Sách khác vẫn được giữ. Các đánh dấu trùng mã sẽ trở về trạng thái trong bản sao lưu.')){event.target.value='';return;}
  backupBusy(true);const status=$('#backup-status');
  try{const count=await LocalLibrary.restoreBackup(file,text=>status.textContent=text);await refreshBooks();await refreshSummary();status.textContent=`Đã khôi phục ${count} sách cùng các đánh dấu. Dữ liệu đã lưu trên thiết bị này.`;await storageInfo();}
  catch(error){status.textContent=`Không khôi phục: ${error.message}`;}finally{backupBusy(false);event.target.value='';}
};
$('#ipad-help').onclick=()=>$('#help-dialog').showModal();
const oldShowLibrary=showLibrary;$('#library-button').onclick=()=>{oldShowLibrary();storageInfo();};
if('serviceWorker' in navigator){
  navigator.serviceWorker.register(new URL('../sw.js',import.meta.url)).then(async reg=>{
    const worker=reg.installing||reg.waiting||reg.active;
    const showOffline=()=>{$('#offline-state').textContent='Bộ ứng dụng đã sẵn sàng ngoại tuyến. Chọn “Giữ cả bộ sách trên iPad” nếu muốn tra toàn bộ khi mất mạng.';};
    if(worker?.state==='activated')showOffline();else worker?.addEventListener('statechange',()=>{if(worker.state==='activated')showOffline();});
  }).catch(()=>{$('#offline-state').textContent='Chưa lưu được bộ ứng dụng ngoại tuyến. Cần mạng khi mở lại app.';});
}
window.addEventListener('online',()=>$('#connection-state').textContent='Đang có mạng · Sách vẫn lưu trên iPad');
window.addEventListener('offline',()=>$('#connection-state').textContent='Đang ngoại tuyến · Dùng thư viện trên iPad');
$('#connection-state').textContent=navigator.onLine?'Đang có mạng · Sách vẫn lưu trên iPad':'Đang ngoại tuyến · Dùng thư viện trên iPad';
storageInfo();
