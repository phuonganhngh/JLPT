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
  ]},
  {title:'火星での30日間',vi:'30 ngày trên sao Hỏa',world:'科学シミュレーション',episodes:[
    {title:'月の重力：出発前の実験',passage:'月の重力は地球の約6分の1です。同じ力でジャンプすると、地球より高く跳べます。火星へ行く前に、重力について勉強しましょう。',translation:'Trọng lực Mặt Trăng bằng khoảng 1/6 Trái Đất. Nếu nhảy với cùng lực trong điều kiện tương đương, có thể nhảy cao hơn. Trước khi đi sao Hỏa, hãy học về trọng lực.',question:'月ではどうなるか。',options:['地球より高く跳べる。','体が重くなる。','全く動けなくなる。'],answer:0,explanation:'地球より高く跳べる: có thể nhảy cao hơn trên Trái Đất.',words:'重力（じゅうりょく）: trọng lực・約（やく）: khoảng・実験（じっけん）: thí nghiệm',bridge:'N4 ～より・～前に: ôn cấu trúc so sánh và trình tự.'}
  ]},
  {title:'消えた古代都市',vi:'Thành phố cổ biến mất',world:'冒険・探検',episodes:[]},
  {title:'妖怪の秘密',vi:'Bí mật Yōkai',world:'文化・伝説',episodes:[]},
  {title:'100年後の世界',vi:'Thế giới sau 100 năm',world:'空想・異世界',episodes:[]},
  {title:'時間旅行者の日記',vi:'Nhật ký người du hành thời gian',world:'空想・異世界',episodes:[]},
  {title:'無人島からの脱出',vi:'Thoát khỏi đảo hoang',world:'冒険・探検',episodes:[]}
]
const adventureKey = 'kitsune-n3-adventure-v1'
function adventureProgress() {
  try { return JSON.parse(localStorage.getItem(adventureKey) || '{}') || {} } catch { return {} }
}
function adventureView() {
  const progress = adventureProgress()
  return `<section class="panel content-panel" aria-labelledby="n3-adventure-heading">
    <h2 id="n3-adventure-heading">未知の世界へ · N3 Adventure</h2>
    <p lang="vi">N4 → N3 · 15–20 phút/ngày. Bài mẫu độc lập, chưa đối chiếu từng trang giáo trình.</p>
    <h3>今日のミッション</h3><p lang="vi">Ôn 3 phút → Từ vựng 4 phút → Ngữ pháp 3 phút → Đọc và thử thách 5 phút.</p>
    ${adventures.map((series,i)=>`<details style="margin-block:12px"><summary><strong>${escape(series.title)}</strong> · ${escape(series.world)} · ${series.episodes.length ? series.episodes.filter((_,j)=>progress[i+'-'+j]).length+'/'+series.episodes.length : '準備中'}</summary><p lang="vi">${escape(series.vi)}</p>
      ${series.episodes.map((ep,j)=>`<article data-n3-episode="${i}-${j}"><h3>${escape(ep.title)}</h3><p>${escape(ep.passage)}</p>
        <details><summary>ベトナム語訳</summary><p lang="vi">${escape(ep.translation)}</p></details>
        <p><strong>${escape(ep.question)}</strong></p>
        <fieldset style="border:0;padding:0"><legend>答えを選ぶ</legend>${ep.options.map((opt,k)=>`<label style="display:block;margin-block:8px"><input type="radio" name="n3-${i}-${j}" value="${k}"> ${escape(opt)}</label>`).join('')}</fieldset>
        <button type="button" class="button secondary" data-n3-check>答えを確認</button><p role="status" data-n3-feedback lang="vi">${progress[i+'-'+j]?'完了 · Đã hoàn thành':''}</p>
        <details><summary>学習ポイント・N4–N3 Bridge</summary><p lang="vi">${escape(ep.words)}</p><p lang="vi">${escape(ep.bridge)}</p></details>
      </article>`).join('')}
    </details>`).join('')}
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
      try { localStorage.setItem(adventureKey,JSON.stringify({...adventureProgress(),[article.dataset.n3Episode]:true})) } catch { feedback.textContent+=' (Không lưu được tiến độ.)' }
    })
  }
}

export function n3Materials(installed) {
  const course = `<section class="panel content-panel n3-materials" aria-labelledby="n3-curriculum-heading">
    <h2 id="n3-curriculum-heading">N3 学習教材</h2>
    <p lang="vi">Gói hiện có gồm ngữ pháp Riki và các mục Mimikara đã đối chiếu.</p>
    <form data-form="unlock-n3">
      <div class="actions"><input type="password" name="access" aria-label="N3学習教材のパスワード" placeholder="N3のパスワード" autocomplete="current-password" required>
        <button class="button primary" type="submit">${installed ? '教材を更新' : '教材を読み込む'}</button></div>
    </form>
  </section>`
  return course + adventureView() + `<section class="panel content-panel n3-materials" aria-labelledby="n3-materials-heading">
    <h2 id="n3-materials-heading">N3 PDF教材</h2>
    <p lang="vi">Dùng mật khẩu riêng của N3 để mở tài liệu.</p>
    ${materials.map(({ id, title, category }) => `<form data-n3-material="${id}">
      <h3><span class="pill green">${category}</span> <span lang="vi">${escape(title)}</span></h3>
      <div class="actions"><input type="password" name="access" aria-label="N3のパスワード" placeholder="N3のパスワード" required>
        <button class="button secondary" type="submit">ロックを解除</button></div>
      <p role="status" lang="vi"></p>
      <a class="button primary" target="_blank" rel="noopener" hidden>PDFを開く</a>
    </form>`).join('')}
  </section>`
}

export function mountN3Materials(root) {
  mountAdventure(root)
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
