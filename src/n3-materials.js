import { unlockCourseBytes } from './hosted-course.js'
import { escape } from './markup.js'

const materials = [
  { id: 'mimikara-1-100', title: 'Mimikara Oboeru từ vựng N3 · Trang 1–100', category: '語彙' },
  { id: 'mimikara-101-270', title: 'Mimikara Oboeru từ vựng N3 · Trang 101–270', category: '語彙' },
  { id: 'riki-bunpou', title: 'Riki Online – Ebook Bunpou N3', category: '文法' },
]


const adventures = [
  { title:'学校の七不思議', vi:'Bảy bí ẩn trường học', world:'怪談・ホラー', episodes:[
    {title:'誰もいない音楽室', passage:'夜の学校には誰もいないはずだった。しかし、音楽室からピアノの音が聞こえてきた。先生がドアを開けると、音は突然止まった。', translation:'Đáng lẽ không có ai ở trường vào ban đêm. Tuy nhiên, tiếng đàn piano vang lên từ phòng âm nhạc. Khi giáo viên mở cửa, âm thanh đột nhiên dừng lại.', question:'先生がドアを開けたとき、何が起こったか。', options:['音が大きくなった。','音が止まった。','誰かが部屋に入った。'], answer:1, explanation:'突然止まった: đột nhiên dừng lại.', words:'突然（とつぜん）: đột nhiên・音（おと）: âm thanh・～はずだ: theo lý thì', bridge:'N4 ～と思う → N3 ～はずだ: suy đoán có căn cứ.'}
,
{"title":"動く肖像画","passage":"先輩と後輩は音楽室を出た。廊下の肖像画の目が動き出した。二人は気づかないふりをした。","translation":"Đàn anh và đàn em rời phòng nhạc. Mắt bức chân dung ngoài hành lang bắt đầu chuyển động. Hai người giả vờ không nhận ra.","question":"二人はどうしたか。","options":["絵を外した。","気づかないふりをした。","家に帰った。"],"answer":1,"explanation":"ふりをする: giả vờ.","words":"先輩・後輩","bridge":"～ふりをする"},
{"title":"夜中の電話","passage":"電話が鳴り出した。相手は名前を言わないまま、鏡を探してほしいと言った。","translation":"Điện thoại bất chợt reo. Người bên kia không nói tên mà nhờ tìm chiếc gương.","question":"相手は何を頼んだか。","options":["鏡を探すこと。","名前を書くこと。","電話を切ること。"],"answer":0,"explanation":"頼まれたのは鏡を探すこと。","words":"相手","bridge":"～たまま・～出す"},
{"title":"消えた階段","passage":"二人は階段を上り始めた。しかし、途中で階段が消えた。先輩は壁の小さな地図を見つけた。","translation":"Hai người bắt đầu lên cầu thang. Nhưng giữa chừng cầu thang biến mất. Đàn anh tìm thấy bản đồ nhỏ trên tường.","question":"先輩は何を見つけたか。","options":["電話。","鏡。","地図。"],"answer":2,"explanation":"壁に地図があった。","words":"先輩","bridge":"～始める"},
{"title":"鏡の中の世界","passage":"地図を見て初めて、鏡の場所が分かった。鏡には友人の姿が映っていたが、友人はそこにいなかった。","translation":"Chỉ sau khi xem bản đồ họ mới biết vị trí gương. Trong gương hiện bóng người bạn, nhưng bạn ấy không ở đó.","question":"いつ鏡の場所が分かったか。","options":["地図を見る前。","地図を見た後。","友人に会った後。"],"answer":1,"explanation":"～て初めて: chỉ sau khi làm mới biết.","words":"友人","bridge":"～てはじめて"},
{"title":"秘密の教室","passage":"鏡の裏には鍵があった。鍵で開けた教室は古い紙だらけだった。一枚の紙に生年月日が書いてあった。","translation":"Sau gương có chìa khóa. Phòng học mở bằng chìa khóa đầy giấy cũ. Một tờ ghi ngày tháng năm sinh.","question":"紙には何が書いてあったか。","options":["生年月日。","給料。","出身。"],"answer":0,"explanation":"生年月日: ngày tháng năm sinh.","words":"生年月日","bridge":"～だらけ"},
{"title":"最後の謎","passage":"その生年月日は先輩のものだった。実は友人が二人を驚かせるために仕掛けを作っていた。三人は笑い出した。","translation":"Ngày sinh ấy là của đàn anh. Thực ra người bạn đã tạo các trò bí ẩn để làm hai người bất ngờ. Cả ba bật cười.","question":"仕掛けを作ったのは誰か。","options":["先生。","後輩。","友人。"],"answer":2,"explanation":"友人が仕掛けを作った。","words":"先輩・友人","bridge":"～出す"}
  ]},
  {title:'火星での30日間',vi:'30 ngày trên sao Hỏa',world:'科学シミュレーション',episodes:[
    {title:'月の重力：出発前の実験',passage:'月の重力は地球の約6分の1です。同じ力でジャンプすると、地球より高く跳べます。火星へ行く前に、重力について勉強しましょう。',translation:'Trọng lực Mặt Trăng bằng khoảng 1/6 Trái Đất. Nếu nhảy với cùng lực trong điều kiện tương đương, có thể nhảy cao hơn. Trước khi đi sao Hỏa, hãy học về trọng lực.',question:'月ではどうなるか。',options:['地球より高く跳べる。','体が重くなる。','全く動けなくなる。'],answer:0,explanation:'地球より高く跳べる: có thể nhảy cao hơn trên Trái Đất.',words:'重力（じゅうりょく）: trọng lực・約（やく）: khoảng・実験（じっけん）: thí nghiệm',bridge:'N4 ～より・～前に: ôn cấu trúc so sánh và trình tự.'}
  ]},
  {title:'消えた古代都市',vi:'Thành phố cổ biến mất',world:'冒険・探検',episodes:[{"title":"故郷の地図","passage":"友人は故郷の古い地図を持ってきた。地図を見て初めて、町の下に別の町があると気づいた。","translation":"Bạn mang bản đồ cũ của quê hương. Chỉ khi xem bản đồ mới nhận ra dưới thị trấn có một thị trấn khác.","question":"地図から何が分かったか。","options":["町の下に別の町がある。","友人が帰国した。","地図が新しい。"],"answer":0,"explanation":"町の下に別の町がある。","words":"友人・故郷","bridge":"～てはじめて"}]},
  {title:'妖怪の秘密',vi:'Bí mật Yōkai',world:'文化・伝説',episodes:[{"title":"年上の案内人","passage":"年上の知り合いが森を案内してくれた。石の像は眠っているふりをしていた。","translation":"Một người quen lớn tuổi dẫn đường trong rừng. Tượng đá giả vờ ngủ.","question":"石の像は何をしていたか。","options":["走っていた。","眠っているふりをしていた。","歌っていた。"],"answer":1,"explanation":"ふりをする: giả vờ.","words":"年上・知り合い","bridge":"～ふりをする"}]},
  {title:'100年後の世界',vi:'Thế giới sau 100 năm',world:'空想・異世界',episodes:[{"title":"未来の生活","passage":"未来の生活では、ロボットが家事を始めると、人は自由な時間を楽しめる。だが、運動不足になりがちだ。","translation":"Trong cuộc sống tương lai, khi robot bắt đầu làm việc nhà, con người có thể tận hưởng thời gian rảnh. Nhưng dễ thiếu vận động.","question":"どんな問題があるか。","options":["運動不足。","給料がない。","学校がない。"],"answer":0,"explanation":"～がち: thường có xu hướng.","words":"生活","bridge":"～がち"}]},
  {title:'時間旅行者の日記',vi:'Nhật ký người du hành thời gian',world:'空想・異世界',episodes:[{"title":"帰省の日","passage":"帰省した日、古い時計が動き出した。時計を持ったまま外に出ると、昔の故郷が見えた。","translation":"Ngày về quê, chiếc đồng hồ cũ bắt đầu chạy. Khi ra ngoài vẫn cầm đồng hồ, người du hành thấy quê hương ngày xưa.","question":"何を持ったまま外に出たか。","options":["地図。","時計。","手紙。"],"answer":1,"explanation":"時計を持ったまま。","words":"帰省・故郷","bridge":"～たまま・～出す"}]},
  {title:'無人島からの脱出',vi:'Thoát khỏi đảo hoang',world:'冒険・探検',episodes:[{"title":"仲間との約束","passage":"友人と島に着いた。船が壊れたので、二人は木を集め始めた。日が暮れる前に小さな船を作り上げた。","translation":"Hai người bạn đến đảo. Vì thuyền hỏng, họ bắt đầu gom gỗ. Trước khi trời tối họ hoàn thành một chiếc thuyền nhỏ.","question":"日が暮れる前に何をしたか。","options":["帰国した。","休憩した。","船を作り上げた。"],"answer":2,"explanation":"作り上げる: làm hoàn thành.","words":"友人","bridge":"～始める・～上げる"}]},
{"title":"夜中の電話","vi":"Cuộc gọi lúc nửa đêm","world":"怪談・ホラー","episodes":[{"title":"知らない声","passage":"夜中に電話が鳴り出した。相手は友人のふりをしていたが、私の名前を知らなかった。私は電話を切った。","translation":"Nửa đêm điện thoại reo. Người bên kia giả làm bạn tôi nhưng không biết tên tôi. Tôi cúp máy.","question":"なぜ相手を疑ったか。","options":["名前を知らなかったから。","電話が壊れたから。","友人が来たから。"],"answer":0,"explanation":"相手は私の名前を知らなかった。","words":"相手・友人","bridge":"～出す・～ふりをする"}]},
{"title":"月が消えたら","vi":"Nếu Mặt Trăng biến mất","world":"科学シミュレーション","episodes":[{"title":"海の変化","passage":"もし月が消えたら、海の潮の満ち引きは今より小さくなると考えられる。太陽も潮の満ち引きに影響するため、完全になくなるわけではない。","translation":"Nếu Mặt Trăng biến mất, thủy triều được dự đoán sẽ yếu hơn hiện nay. Vì Mặt Trời cũng ảnh hưởng đến thủy triều nên hiện tượng này không biến mất hoàn toàn.","question":"潮の満ち引きはどうなると考えられるか。","options":["完全になくなる。","今より小さくなる。","必ず大きくなる。"],"answer":1,"explanation":"太陽の影響も残る。","words":"月・海・太陽（補助語彙）","bridge":"もし～たら（復習）"}]},
{"title":"世界の不思議な習慣","vi":"Những phong tục kỳ thú","world":"文化・伝説","episodes":[{"title":"あいさつの違い","passage":"友人が帰国した後、外国のあいさつについて話してくれた。国や地域によって、目上の人へのあいさつの仕方も違うそうだ。","translation":"Sau khi về nước, bạn kể về cách chào hỏi ở nước ngoài. Tùy quốc gia và vùng miền, cách chào người bề trên cũng khác nhau.","question":"何が国や地域によって違うか。","options":["生年月日。","給料。","あいさつの仕方。"],"answer":2,"explanation":"目上の人へのあいさつの仕方。","words":"友人・帰国・目上","bridge":"～によって（補助表現）"}]}
]
const adventureKey = 'kitsune-n3-adventure-v2'
const legacyAdventureKey = 'kitsune-n3-adventure-v1'
const seriesIds = ['school','mars','ancient-city','yokai','future','time-travel','island','midnight-call','moon','customs']
function episodeId(i,j) { return seriesIds[i]+'-'+(j+1) }
function adventureProgress() {
  try {
    const current = JSON.parse(localStorage.getItem(adventureKey) || '{}') || {}
    const legacy = JSON.parse(localStorage.getItem(legacyAdventureKey) || '{}') || {}
    for (const [key,done] of Object.entries(legacy)) {
      const [i,j] = key.split('-').map(Number)
      if (done && adventures[i]?.episodes[j]) current[episodeId(i,j)] = true
    }
    return current
  } catch { return {} }
}
const knownTargets = {"先輩":"v-n3-mimi-006","後輩":"v-n3-mimi-007","相手":"v-n3-mimi-009","友人":"v-n3-mimi-011","生年月日":"v-n3-mimi-013","故郷":"v-n3-mimi-017","年上":"v-n3-mimi-004","知り合い":"v-n3-mimi-010","生活":"v-n3-mimi-027","帰省":"v-n3-mimi-035","帰国":"v-n3-mimi-034","目上":"v-n3-mimi-005","～ふりをする":"g-n3-riki-098","～出す":"g-n3-riki-108","～始める":"g-n3-riki-101","～てはじめて":"g-n3-riki-102","～だらけ":"g-n3-riki-111","～がち":"g-n3-riki-110","～上げる":"g-n3-riki-106"}
function targetButtons(ep, items) {
  const byId = new Map(items.map(item=>[item.id,item]))
  const labels = (ep.words+'・'+ep.bridge).split('・').map(x=>x.trim())
  const targets = [...new Set(labels.map(label=>knownTargets[label]).filter(Boolean))]
  return targets.map(id=>byId.get(id)).filter(item=>item&&!item.replacedBy).map(item=>`<button type="button" class="button secondary" data-action="item" data-id="${escape(item.id)}">${escape(item.jp)}</button>`).join('')
}
const worldArt = {
 '怪談・ホラー':['#101c36','#617b9c','<circle cx="255" cy="37" r="25" fill="#e1e8d9"/><path d="M40 150V65L160 18 280 65V150Z" fill="#202b40"/><path d="M70 150V77H250V150" fill="#34445c"/><g fill="#d6ae6b"><rect x="88" y="89" width="18" height="30"/><rect x="130" y="89" width="18" height="30"/><rect x="172" y="89" width="18" height="30"/><rect x="214" y="89" width="18" height="30"/></g><path d="M145 160V115H175V160" fill="#111827"/>'],
 '冒険・探検':['#183c37','#d6b477','<path d="M0 145L80 48 140 125 220 35 320 145V180H0Z" fill="#426c55"/><path d="M100 150H230L165 58Z" fill="#c6a66c"/><path d="M115 130H215M130 110H200M145 90H185" stroke="#806c47" stroke-width="5"/><path d="M0 180L70 120 120 180M250 180L290 100 320 180" fill="#173b30"/>'],
 '科学シミュレーション':['#101c39','#486b91','<circle cx="225" cy="65" r="45" fill="#bd7859"/><ellipse cx="225" cy="65" rx="64" ry="15" fill="none" stroke="#d4a489" transform="rotate(-20 225 65)"/><path d="M0 155Q160 100 320 155V180H0" fill="#46536a"/><path d="M65 140V85L83 52 101 85V140Z" fill="#e5e7df"/><circle cx="83" cy="94" r="9" fill="#5686a5"/><path d="M70 140L60 160M96 140L106 160" stroke="#e5e7df" stroke-width="6"/>'],
 '文化・伝説':['#233d39','#8fae82','<circle cx="250" cy="38" r="28" fill="#e6d6a3"/><path d="M0 160L50 40 95 160M220 160L270 30 320 160" fill="#294d40"/><path d="M85 60H235M100 78H220M115 60V155M205 60V155" stroke="#b65d46" stroke-width="12"/><path d="M145 160L158 125 170 140 185 125 194 160Z" fill="#eee8d5"/><path d="M170 160Q230 105 218 160" fill="#eee8d5"/>'],
 '空想・異世界':['#252044','#785e9d','<g fill="#34365c"><path d="M0 180V75H40V180M45 180V45H85V180M235 180V65H270V180M280 180V30H320V180"/></g><ellipse cx="160" cy="91" rx="62" ry="76" fill="#b9a2e0" opacity=".35"/><ellipse cx="160" cy="91" rx="48" ry="65" fill="#384c82" stroke="#e8c2a2" stroke-width="5"/><path d="M160 35V145M115 90H205" stroke="#9ec6df" opacity=".6"/><circle cx="160" cy="122" r="9" fill="#191e35"/><path d="M147 180V145Q160 130 173 145V180" fill="#191e35"/>']
}
function worldPicture(world) {
 const [a,b,scene]=worldArt[world]
 return `<svg aria-hidden="true" viewBox="0 0 320 180" style="display:block;width:100%;border-radius:12px;background:linear-gradient(145deg,${a},${b})">${scene}</svg>`
}

function adventureView(items = []) {
  const progress = adventureProgress()
  return `<section class="panel content-panel" aria-labelledby="n3-adventure-heading">
    <h2 id="n3-adventure-heading">未知の世界へ · N3 Adventure</h2>
    <p lang="vi">N4 → N3 · 15–20 phút/ngày. Bài đọc sáng tác bổ sung; không phải trích nguyên văn giáo trình. Các điểm học tập được mở rộng dần theo catalog N3.</p>
    <h3>今日のミッション</h3><p lang="vi">Ôn 3 phút → Từ vựng 4 phút → Ngữ pháp 3 phút → Đọc và thử thách 5 phút.</p>
    ${Object.keys(worldArt).map(world=>`<section style="margin-block:20px"><div style="max-width:420px">${worldPicture(world)}</div><h3>${escape(world)}</h3>${adventures.map((series,i)=>series.world!==world?'':`<details style="margin-block:12px"><summary><strong>${escape(series.title)}</strong> · ${escape(series.world)} · ${series.episodes.length ? series.episodes.filter((_,j)=>progress[episodeId(i,j)]).length+'/'+series.episodes.length : '準備中'}</summary><p lang="vi">${escape(series.vi)}</p>
      ${series.episodes.map((ep,j)=>`<article style="padding:12px;margin-block:12px;border:1px solid #8884;border-radius:12px" data-n3-episode="${i}-${j}" data-episode-id="${episodeId(i,j)}"><h3>${j+1}. ${escape(ep.title)}</h3><p>${escape(ep.passage)}</p>
        <details><summary>ベトナム語訳</summary><p lang="vi">${escape(ep.translation)}</p></details>
        <p><strong>${escape(ep.question)}</strong></p>
        <fieldset style="border:0;padding:0"><legend>答えを選ぶ</legend>${ep.options.map((opt,k)=>`<label style="display:block;margin-block:8px"><input type="radio" name="n3-${i}-${j}" value="${k}"> ${escape(opt)}</label>`).join('')}</fieldset>
        <button type="button" class="button secondary" data-n3-check>答えを確認</button><p role="status" data-n3-feedback lang="vi">${progress[episodeId(i,j)]?'完了 · Đã hoàn thành':''}</p>
        <details><summary>学習ポイント・N4–N3 Bridge</summary><p lang="vi">${escape(ep.words)}</p><p lang="vi">${escape(ep.bridge)}</p><div class="actions">${targetButtons(ep,items)}</div></details>
      </article>`).join('')}
    </details>`).join('')}</section>`).join('')}
  </section>`
}
function mountAdventure(root) {
  for (const article of root.querySelectorAll('[data-n3-episode]')) {
    const [i,j] = article.dataset.n3Episode.split('-').map(Number)
    const ep = adventures[i].episodes[j]
    article.querySelector('[data-n3-check]').addEventListener('click',()=>{
      const selected = article.querySelector('input:checked')
      const feedback = article.querySelector('[data-n3-feedback]')
      if (!selected) { feedback.textContent='答えを選んでください。'; return }
      if (Number(selected.value) !== ep.answer) { feedback.textContent='もう一度考えてみよう。 Hãy thử lại.'; return }
      feedback.textContent='正解！ '+ep.explanation
      try { localStorage.setItem(adventureKey,JSON.stringify({...adventureProgress(),[episodeId(i,j)]:true})) } catch { feedback.textContent+=' (Không lưu được tiến độ.)' }
    })
  }
}


// Original supplementary activities, independent of protected textbook content.
const activityKey = 'kitsune-n3-activities-v1'
const activities = [
  {id:'escape-lock', title:'脱出ゲーム', prompt:'鍵の番号は「青→赤→白」。青は2、赤は5、白は8。番号を入力しよう。', answer:'258', hint:'色の順番に数字を並べる。'},
  {id:'grammar-diary', title:'冒険日記', prompt:'友人は窓を開けた（　）、部屋を出た。閉めていない状態を表す言葉をひらがなで入力。', answer:'まま', hint:'状態を変えずに行動する。'},
  {id:'future-news', title:'未来ニュース', prompt:'未来のニュースを書こう。生活・友人・～がち のうち二つを使って一文を書く。', writing:true, sample:'未来の生活では、友人と直接会う機会が少なくなりがちだ。'},
  {id:'what-if', title:'もしもシリーズ', prompt:'もし100年前に行けたら、何をしたいですか。日本語で一文を書く。', writing:true, sample:'もし100年前に行けたら、故郷の昔の生活を見てみたい。'},
{"id":"mystery-file","title":"怪談ファイル","prompt":"記録：部屋には誰もいなかった。窓は開いたままだった。閉まっていなかったものは？","answer":"窓","hint":"開いたままのものを探そう。"},
{"id":"world-mystery","title":"世界の謎","prompt":"古い地図に町の名前が二つある。理由を一つ考えて、日本語で仮説を書こう。","writing":true,"sample":"昔は二つの町があったのかもしれない。"},
{"id":"yokai-guide","title":"妖怪図鑑","prompt":"架空の妖怪を一つ考え、名前と特徴を日本語で書こう。","writing":true,"sample":"鏡の妖怪：人間のふりをする妖怪。"},
{"id":"fact-hypothesis","title":"真実か嘘か","prompt":"「月が消えると潮の満ち引きは完全になくなる。」正しいなら○、誤りなら×を入力。","answer":"×","hint":"太陽も潮の満ち引きに影響する。"},
{"id":"story-sequence","title":"連続ストーリー","prompt":"学校の七不思議：音楽室→肖像画→電話→階段→（　）。次の場所を漢字で入力。","answer":"鏡","hint":"第5話の題名を確認しよう。"}
]
function activityView() {
  return `<section class="panel content-panel"><h2>冒険チャレンジ</h2>
    ${activities.map(a=>`<details><summary>${escape(a.title)}</summary><p>${escape(a.prompt)}</p>
      <form data-n3-activity="${a.id}"><label>回答 <input name="answer" required maxlength="300" autocomplete="off"></label>
      <button class="button secondary" type="submit">${a.writing?'例文と比べる':'答えを確認'}</button></form>
      <p role="status" data-activity-feedback></p>
      <details><summary>${a.writing?'例文':'ヒント'}</summary><p>${escape(a.sample||a.hint)}</p></details></details>`).join('')}
    <details><summary>科学シミュレーション</summary><p>地球での体重計の値を入力して、月での重さの目安を調べよう。</p>
      <label>地球での値（kg相当） <input data-n3-mass type="number" min="0" max="500" step="0.1" value="60"></label>
      <p role="status" data-n3-moon>月：約10.0 kg相当</p><p lang="vi">Khối lượng không đổi; trọng lượng trên Mặt Trăng khoảng 1/6 Trái Đất.</p></details>
  </section>`
}
function mountActivities(root) {
  for (const form of root.querySelectorAll('[data-n3-activity]')) {
    const a = activities.find(x=>x.id===form.dataset.n3Activity)
    const feedback = form.parentElement.querySelector('[data-activity-feedback]')
    const input = form.elements.answer
    try { if(a.writing) input.value=JSON.parse(localStorage.getItem(activityKey)||'{}')[a.id]||'' } catch {}
    form.addEventListener('submit',event=>{
      event.preventDefault()
      const answer=input.value.trim().normalize('NFKC')
      if(!answer) return
      if(a.writing) {
        feedback.textContent='自己チェック：例文と比べて、意味と文法を確認しよう。'
        try { localStorage.setItem(activityKey,JSON.stringify({...JSON.parse(localStorage.getItem(activityKey)||'{}'),[a.id]:answer})) } catch { feedback.textContent+=' 保存できませんでした。' }
      } else feedback.textContent=answer===a.answer.normalize('NFKC')?'正解！':'もう一度考えてみよう。'
    })
  }
  const mass=root.querySelector('[data-n3-mass]')
  if(mass) mass.addEventListener('input',()=>{
    const n=mass.valueAsNumber
    root.querySelector('[data-n3-moon]').textContent=Number.isFinite(n)&&n>=0&&n<=500?'月：約'+(n/6).toFixed(1)+' kg相当':'0〜500の数値を入力してください。'
  })
}

export function n3Materials(installed, items = []) {
  const course = `<section class="panel content-panel unlock-panel" aria-labelledby="n3-curriculum-heading">
    <h2 id="n3-curriculum-heading">N3 学習教材</h2>
    <form class="stack" data-form="unlock-n3">
      <label>パスワード <input type="password" name="access" placeholder="パスワード" required autocomplete="off" spellcheck="false"></label>
      <button class="button primary" type="submit">${installed ? '教材を更新' : 'ロックを解除'}</button>
    </form>
  </section>`
  return course + adventureView(items) + activityView()
}

export function mountN3Materials(root) {
  mountAdventure(root)
  mountActivities(root)
  const urls = new Set()
  for (const form of root.querySelectorAll('[data-n3-material]')) {
    form.addEventListener('submit', async event => {
      event.preventDefault()
      const access = form.elements.access
      const button = form.querySelector('button')
      const status = form.querySelector('[role="status"]')
      const link = form.querySelector('a')
      if (button.disabled || link.href) return
      button.disabled = true
      status.textContent = 'Đang mở tài liệu…'
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}n3-materials/v2/${form.dataset.n3Material}.json`)
        if (!response.ok) throw new Error('Chưa tải được tài liệu. Hãy thử lại.')
        const pdf = await unlockCourseBytes(await response.json(), access.value)
        if (!form.isConnected) return
        access.value = ''
        link.href = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }))
        urls.add(link.href)
        form.querySelector('.actions').hidden = true
        link.hidden = false
        status.textContent = ''
        link.focus()
      } catch (error) {
        status.textContent = error instanceof SyntaxError || error instanceof TypeError
          ? 'Chưa tải được tài liệu. Hãy thử lại.' : error.message
      } finally {
        button.disabled = false
      }
    })
  }
  return () => { for (const url of urls) URL.revokeObjectURL(url) }
}
