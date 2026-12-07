import { unlockCourseBytes } from './hosted-course.js'
import { escape } from './markup.js'

const materials = [
  { id: 'mimikara-1-100', title: 'Mimikara Oboeru từ vựng N3 · Trang 1–100', category: '語彙' },
  { id: 'mimikara-101-270', title: 'Mimikara Oboeru từ vựng N3 · Trang 101–270', category: '語彙' },
  { id: 'riki-bunpou', title: 'Riki Online – Ebook Bunpou N3', category: '文法' },
]

export function n3Materials() {
  return `<section class="panel content-panel n3-materials" aria-labelledby="n3-materials-heading">
    <h2 id="n3-materials-heading">N3 PDF教材</h2>
    ${materials.map(({ id, title, category }) => `<form data-n3-material="${id}">
      <h3><span class="pill green">${category}</span> <span lang="vi">${escape(title)}</span></h3>
      <p lang="vi">Dùng mã hoặc mật khẩu mở giáo trình Kitsune.</p>
      <div class="actions"><input type="password" name="access" aria-label="教材のパスワード" placeholder="教材のパスワード" required>
        <button class="button secondary" type="submit">ロックを解除</button></div>
      <p role="status" lang="vi"></p>
      <a class="button primary" target="_blank" rel="noopener" hidden>PDFを開く</a>
    </form>`).join('')}
  </section>`
}

export function mountN3Materials(root) {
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
        const response = await fetch(`${import.meta.env.BASE_URL}n3-materials/${form.dataset.n3Material}.json`)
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
