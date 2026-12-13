// Session-only media learning UI. No uploads to a server.
export function mediaView(){return '<section data-media-learning class="panel"><h1>メディア学習</h1><p lang="vi">Nghe · Đọc · Hiểu</p><div data-media-body></div></section>'}
export function mountMedia(host,ctx){
 const body=host.querySelector('[data-media-body]');
 let source='jlpt',level=ctx.level, url='',segments=[],active=-1,mode='both',highlight=true,tab='grammar',loop=false,media=null;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const button=(text,fn)=>{const b=el('button',text);b.type='button';b.className='button secondary';b.onclick=fn;return b};
 const row=()=>{const n=el('div');n.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0';return n};
 const select=(values,selected,fn)=>{const n=el('select');for(const v of values){const o=el('option',v);o.value=v;n.append(o)}n.value=selected;n.onchange=()=>fn(n.value);return n};
 const input=(label,accept,fn)=>{const l=el('label',label);l.style.cssText='display:block;margin:12px 0';const n=el('input');n.type='file';n.accept=accept;n.style.cssText='display:block;max-width:100%;margin-top:6px';n.onchange=()=>{if(n.files[0])fn(n.files[0])};l.append(n);return l};
 const clear=()=>{if(media){media.pause();media.removeAttribute('src');media.load()}if(url)URL.revokeObjectURL(url);url='';media=null;segments=[];active=-1};
 function parse(raw){
  try{const j=JSON.parse(raw);const a=Array.isArray(j)?j:j.segments;if(Array.isArray(a))return a.filter(x=>typeof x.jp==='string'&&Number.isFinite(x.start)).map(x=>({start:x.start,end:Number.isFinite(x.end)?x.end:Infinity,jp:x.jp,vi:typeof x.vi==='string'?x.vi:''})).sort((a,b)=>a.start-b.start)}catch{}
  const time=s=>s.replace(',','.').split(':').reduce((a,b)=>a*60+Number(b),0);
  const out=[];let current;
  for(const line of raw.split(/\r?\n/)){const m=line.match(/(?:\[)?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?)\]?(?:\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?))?\s*(.*)/);
   if(m){current={start:time(m[1]),end:m[2]?time(m[2]):Infinity,jp:m[3]||'',vi:''};out.push(current)}
   else if(current&&line.trim()&&!/^\d+$/.test(line.trim())){const k=/[\u3040-\u30ff\u3400-\u9fff]/.test(line)?'jp':'vi';current[k]+=(current[k]?' ':'')+line.trim()}
  }
  return out.filter(x=>x.jp).sort((a,b)=>a.start-b.start);
 }
 function home(){body.replaceChildren();const nav=row();nav.append(button('JLPT 過去問',()=>{source='jlpt';home()}),button('マイメディア',()=>{source='personal';home()}));body.append(nav);
  if(source==='jlpt'){const filters=row();filters.append(select(['N1','N2','N3'],level,v=>{level=v}),select(['すべての年度',...Array.from({length:17},(_,i)=>String(2026-i))],'すべての年度',()=>{}),select(['すべての試験回','7月','12月'],'すべての試験回',()=>{}));body.append(filters,el('p','教材はまだ登録されていません。'),el('p','Kho đề chưa có dữ liệu. Có thể học bằng file cá nhân.'));body.append(button('マイメディアへ',()=>{source='personal';home()}));return}
  body.append(input('音声・動画を選択','audio/*,video/*',f=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);media=el(f.type.startsWith('video/')||/\.mp4$/i.test(f.name)?'video':'audio');media.src=url;media.controls=true;media.style.width='100%';status.textContent=f.name}),input('スクリプトを選択','.txt,.md,.srt,.vtt,.json',async f=>{try{segments=parse(await f.text());status.textContent=segments.length?segments.length+' セグメント':'タイムスタンプ付きスクリプトが必要です。'}catch{status.textContent='ファイルを読み込めませんでした。'}}));const status=el('p','一時セッション · Không lưu file lâu dài.');body.append(status,button('学習を開始',()=>{if(!media||!segments.length){status.textContent='音声・動画とスクリプトを選択してください。';return}study()}));
 }
 function study(){body.replaceChildren();body.append(button('← メディア学習',()=>{clear();home()}),el('h2','学習画面'),media);const controls=row();controls.append(button('前の文',()=>seek(Math.max(0,active-1))),button('次の文',()=>seek(Math.min(segments.length-1,active+1))),button('リピート',()=>{loop=!loop;controls.querySelectorAll('button')[2].setAttribute('aria-pressed',String(loop))}),select(['0.75','1','1.25','1.5'],'1',v=>media.playbackRate=Number(v)),select(['日越','日本語','ベトナム語'],'日越',v=>{mode=v==='日本語'?'jp':v==='ベトナム語'?'vi':'both';paint()}));body.append(controls);
 const h=el('label','文法ハイライト（準備中）');const check=el('input');check.type='checkbox';check.checked=highlight;check.onchange=()=>{highlight=check.checked;paint()};h.prepend(check);body.append(h);
 const transcript=el('div');transcript.style.cssText='max-height:45vh;overflow:auto;margin:12px 0';body.append(transcript);const tabs=row(),detail=el('div');for(const [k,t] of [['vocab','語彙'],['grammar','文法'],['structure','文構造']])tabs.append(button(t,()=>{tab=k;details()}));body.append(tabs,detail);
 function details(){detail.textContent=tab==='vocab'?'単語を選択して辞書で調べる（辞書連携は準備中）':tab==='grammar'?'文法検出・解説は準備中です。':'文構造の分析は準備中です。'}
 function seek(i){if(!segments[i])return;media.currentTime=segments[i].start;active=i;paint();media.play().catch(()=>{})}
 function paint(){transcript.replaceChildren();segments.forEach((s,i)=>{const n=el('div');n.style.cssText='padding:10px;border-bottom:1px solid #ddd;'+(i===active?'background:rgba(220,160,60,.16);':'');n.append(button(Math.floor(s.start/60)+':'+String(Math.floor(s.start%60)).padStart(2,'0'),()=>seek(i)));if(mode!=='vi')n.append(el('p',s.jp));if(mode!=='jp')n.append(el('p',s.vi));transcript.append(n)});if(active>=0){const n=transcript.children[active];if(n)transcript.scrollTop=n.offsetTop-transcript.offsetTop}}
 media.ontimeupdate=()=>{let i=-1;for(let j=0;j<segments.length;j++){if(segments[j].start<=media.currentTime)i=j;else break}if(loop&&active>=0){const end=Math.min(segments[active].end,segments[active+1]?.start??media.duration);if(media.currentTime>=end){media.currentTime=segments[active].start;return}}if(i!==active){active=i;paint()}};paint();details();
 }
 home();return clear;
}
