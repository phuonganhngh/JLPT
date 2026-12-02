import { githubProgress } from './sync-github.js'
import { createSyncSession } from './sync-session.js'
import { generateSyncKey, importSyncKey } from './sync-state.js'
import { enrollSyncVault, forgetSyncVault, openSyncVault, savedSyncCredentials } from './sync-vault.js'

const labels = {
  idle: '未接続', locked: '同期のロック中', syncing: '同期中', synced: '同期済み',
  pending: '未同期', offline: 'オフライン', conflict: '同期の確認が必要', reauthorize: 'アクセスの再設定が必要',
  invalid: '入力内容を確認', lockedData: '連携コードを確認', tooLarge: '同期できる容量を超えています',
}
const details = {
  idle: 'Thiết lập một lần cho mỗi thiết bị. Chọn thiết bị có tiến độ bạn muốn dùng làm bản đầu tiên.',
  locked: 'Xác thực bằng thiết bị để tự đồng bộ trong phiên này.',
  pending: 'Tiến độ vẫn nằm trên thiết bị. Trang sẽ thử lại khi bạn quay về web hoặc có mạng.',
  offline: 'Tiến độ vẫn được lưu trên thiết bị và sẽ gửi khi mạng trở lại.',
  conflict: 'Kho và thiết bị có hai bản tiến độ khác nhau. Cả hai bản được giữ nguyên. Chức năng đồng bộ tạm dừng.',
  reauthorize: 'Kiểm tra quyền trên kho hoặc thay mã hết hạn. Dùng lại cùng mã ghép thiết bị để tiếp tục.',
  invalid: 'Kiểm tra tên GitHub, mã truy cập fine-grained và mã ghép thiết bị.',
  lockedData: 'Dùng mã ghép đã tạo trên thiết bị đầu tiên để mở bản lưu. Cả hai bản hiện vẫn được giữ.',
  tooLarge: 'Bản lưu vượt dung lượng đồng bộ hiện có. Tiến độ vẫn còn trên thiết bị và có thể sao lưu trong cài đặt.',
}

export const syncPanel = `
  <section class="panel content-panel" aria-labelledby="sync-title">
    <h2 id="sync-title">学習進捗の同期</h2>
    <p lang="vi">Kitsune mã hóa tiến độ, bài đọc và ví dụ trước khi ghi vào kho GitHub riêng. Giáo trình lưu riêng trên từng thiết bị.</p>
    <p role="status" id="sync-status-message" lang="vi"></p>
    <div class="actions">
      <button type="button" class="button secondary" data-sync="unlock">端末でロック解除</button>
      <button type="button" class="button secondary" data-sync="resume">今すぐ同期</button>
      <button type="button" class="button secondary" data-sync="remember">端末に安全に保存</button>
      <button type="button" class="button secondary" data-sync="forget">保存した認証を削除</button>
      <button type="button" class="button secondary" data-sync="disconnect">接続を解除</button>
    </div>
    <form id="sync-settings-form" class="stack" autocomplete="off">
      <label>GitHubユーザー名<input id="sync-owner" required autocapitalize="none" autocomplete="off" maxlength="39"></label>
      <label>アクセストークン<input id="sync-token" type="password" required autocomplete="off" spellcheck="false"></label>
      <label>端末をつなぐコード<input id="sync-key" type="password" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>
      <p lang="vi">Chỉ tạo mã ghép trên thiết bị đầu tiên. Sau đó nhập cùng mã trên các thiết bị còn lại và lưu mã ở nơi riêng tư.</p>
      <div class="actions">
        <button type="button" class="button secondary" data-sync="key">初回の連携コードを作成</button>
        <button type="submit" class="button primary">同期を接続</button>
      </div>
    </form>
  </section>`

export function createSyncPanel(root, { local, onDownload, available, preview = false }) {
  let status = savedSyncCredentials() ? 'locked' : 'idle'
  let message
  let settings
  let enrollment
  let request
  const session = createSyncSession({
    local, available, onDownload, online: () => navigator.onLine,
    notify(next) {
      if (next === 'reauthorize') settings = undefined
      status = next
      message = ''
      paint()
    },
  })

  function paint() {
    const badge = root.querySelector('[data-sync-status]')
    if (badge) badge.textContent = '同期 · ' + labels[status]
    const description = root.querySelector('#sync-status-message')
    if (description) description.textContent = message || details[status] || ''
    const controls = root.querySelectorAll('button[data-sync]')
    for (const button of controls) {
      switch (button.dataset.sync) {
        case 'unlock': button.hidden = !savedSyncCredentials() || status === 'synced'; break
        case 'remember':
          button.hidden = !settings || status !== 'synced' || !window.PublicKeyCredential
          button.textContent = enrollment ? '保存を確認' : '端末に安全に保存'
          break
        case 'forget': button.hidden = !savedSyncCredentials(); break
        case 'resume':
        case 'disconnect': button.hidden = !settings; break
      }
    }
  }

  async function connect(candidate) {
    try {
      const key = await importSyncKey(candidate.code)
      const abort = new AbortController()
      const remote = githubProgress({ ...candidate, preview, signal: abort.signal })
      request?.abort()
      request = abort
      settings = candidate
      session.connect({ key, remote, target: remote.target })
    } catch {
      status = 'invalid'
      paint()
    }
  }

  root.addEventListener('submit', event => {
    if (event.target.id !== 'sync-settings-form') return
    event.preventDefault()
    const owner = root.querySelector('#sync-owner').value.trim().toLowerCase()
    const token = root.querySelector('#sync-token')
    const code = root.querySelector('#sync-key')
    void connect({ owner, token: token.value.trim(), code: code.value.trim() })
    token.value = ''
    code.value = ''
    code.type = 'password'
  })

  function disconnect() {
    request?.abort()
    session.disconnect()
    settings = undefined
    enrollment = undefined
    message = ''
    status = savedSyncCredentials() ? 'locked' : 'idle'
  }

  root.addEventListener('click', async event => {
    const control = event.target.closest('button[data-sync]')
    if (!control) return
    switch (control.dataset.sync) {
      case 'key': {
        const field = root.querySelector('#sync-key')
        if (!field.value) field.value = generateSyncKey()
        field.type = 'text'
        field.select()
        return
      }
      case 'resume': session.resume(); return
      case 'disconnect':
        disconnect()
        paint()
        return
      case 'forget':
        try {
          forgetSyncVault()
          disconnect()
          message = 'Thông tin đăng nhập lưu trên thiết bị đã được xóa. Tiến độ học vẫn còn.'
        } catch { message = 'Thiết bị chưa xóa được thông tin đăng nhập đã lưu.' }
        paint()
        return
      case 'unlock':
      case 'remember': {
        control.disabled = true
        try {
          if (control.dataset.sync === 'unlock') {
            await connect(await openSyncVault())
          } else {
            enrollment = await enrollSyncVault(enrollment, settings)
            message = enrollment
              ? 'Bấm 保存を確認 để hoàn tất.'
              : 'Đã bảo vệ mã trên thiết bị. Lần sau chỉ cần bấm 端末でロック解除.'
          }
        } catch {
          enrollment = undefined
          message = 'Thiết bị chưa mở khóa hoặc bảo vệ được mã. Bạn có thể nhập mã để tiếp tục phiên này.'
        } finally {
          control.disabled = false
          paint()
        }
        return
      }
    }
  })
  for (const type of ['focus', 'pageshow', 'online']) window.addEventListener(type, () => session.resume())
  document.addEventListener('visibilitychange', () => { if (!document.hidden) session.resume() })
  return { paint, changed: session.changed }
}
