import { githubProgress } from './sync-github.js'
import { createSyncSession } from './sync-session.js'
import { generateSyncKey, importSyncKey, restoreSyncCopy } from './sync-state.js'
import { enrollSyncVault, forgetSyncVault, openSyncVault, savedSyncCredentials } from './sync-vault.js'

const labels = {
  idle: '未接続', locked: '同期のロック中', syncing: '同期中', synced: '同期済み',
  pending: '未同期', offline: 'オフライン', conflict: '同期の確認が必要', reauthorize: 'アクセスの再設定が必要',
  invalidData: '保存データを確認', invalid: '入力内容を確認', lockedData: '連携コードを確認', tooLarge: '同期できる容量を超えています',
}
const details = {
  idle: 'Thiết lập một lần cho mỗi thiết bị. Chọn thiết bị có tiến độ bạn muốn dùng làm bản đầu tiên.',
  locked: 'Xác thực bằng thiết bị để tự đồng bộ trong phiên này.',
  pending: 'Tiến độ vẫn nằm trên thiết bị. Trang sẽ thử lại khi bạn quay về web hoặc có mạng.',
  offline: 'Kitsune chưa truy cập được mạng. Tiến độ được giữ trên thiết bị và sẽ đồng bộ khi kết nối lại.',
  conflict: 'Hai bản có dữ liệu cần đối chiếu. Kitsune giữ cả hai. Bạn có thể tải bản sao mã hóa để phục hồi an toàn.',
  invalidData: 'Bản lưu có định dạng không hợp lệ. Tiến độ trên thiết bị được giữ nguyên.',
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
    <p id="sync-last-success" hidden></p>
    <div id="sync-recovery-actions" class="actions" hidden>
      <button type="button" class="button secondary" data-sync="backup">暗号化バックアップを保存</button>
      <label>復元するデータ<select id="sync-recovery-source"><option value="device">端末</option><option value="github">GitHub</option></select></label>
      <label>暗号化バックアップから復元<input type="file" id="sync-recovery-file" accept=".json,application/json"></label>
    </div>
    <div id="sync-parked" class="actions" hidden></div>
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

export function createSyncPanel(root, { local, onDownload, available, download, resumeParked, preview = false }) {
  const lastKey = preview ? 'kitsune-sync-preview-last-success' : 'kitsune-sync-last-success'
  let lastSuccess
  try { lastSuccess = localStorage.getItem(lastKey) } catch { /* optional browser storage */ }
  let activeConnection
  let recovering = false
  let recoveryCopies = []
  let parked = []
  let refreshToken = 0
  let status = savedSyncCredentials() ? 'locked' : 'idle'
  let message
  let settings
  let enrollment
  let unlockedFromVault = false
  let request
  const session = createSyncSession({
    local, available, onDownload, online: () => navigator.onLine,
    notify(next) {
      if (next === 'reauthorize') {
        settings = undefined
        activeConnection = undefined
      }
      if (next === 'synced') {
        lastSuccess = new Date().toISOString()
        try { localStorage.setItem(lastKey, lastSuccess) } catch { /* optional browser storage */ }
      }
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
    const last = root.querySelector('#sync-last-success')
    if (last) {
      last.hidden = !lastSuccess
      last.textContent = lastSuccess ? '最終同期成功 · ' + new Date(lastSuccess).toLocaleString('ja-JP') : ''
    }
    const form = root.querySelector('#sync-settings-form')
    if (form) form.hidden = Boolean(settings) && status !== 'lockedData'
    const recovery = root.querySelector('#sync-recovery-actions')
    if (recovery) {
      recovery.hidden = !activeConnection && !recoveryCopies.length
      root.querySelector('[data-sync="backup"]').hidden = !recoveryCopies.length
      root.querySelector('#sync-recovery-file').disabled = !activeConnection || recovering || status === 'syncing'
      void refreshRecovery()
    }
    const controls = root.querySelectorAll('button[data-sync]')
    for (const button of controls) {
      switch (button.dataset.sync) {
        case 'unlock': button.hidden = Boolean(settings) || !savedSyncCredentials(); break
        case 'key': button.hidden = status !== 'idle' || Boolean(savedSyncCredentials()); break
        case 'remember':
          button.hidden = !settings || status !== 'synced' || !window.PublicKeyCredential || unlockedFromVault
          button.textContent = enrollment ? '保存を確認' : '端末に安全に保存'
          break
        case 'forget': button.hidden = !savedSyncCredentials(); break
        case 'resume': button.hidden = !settings || status === 'lockedData'; break
        case 'disconnect': button.hidden = !settings; break
      }
    }
  }

  async function refreshRecovery() {
    const version = ++refreshToken
    try {
      const [copies, snapshot] = await Promise.all([local.recovery(), local.read()])
      const actions = root.querySelector('#sync-recovery-actions')
      const container = root.querySelector('#sync-parked')
      if (version !== refreshToken || !actions || !container) return
      recoveryCopies = copies
      actions.hidden = !activeConnection && !copies.length
      root.querySelector('[data-sync="backup"]').hidden = !copies.length
      parked = Object.entries(snapshot.data.flashcards?.study ?? {}).flatMap(([deck, modes]) =>
        Object.entries(modes).flatMap(([mode, profile]) => Object.values(profile.parked ?? {}).map(item => ({ deck, mode, item }))))
      container.hidden = !parked.length
      container.replaceChildren(...parked.map(({ deck, mode, item }, index) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'button secondary'
        button.dataset.sync = 'parked'
        button.dataset.sessionIndex = String(index)
        button.textContent = '保存した学習を再開 · ' + (snapshot.data.flashcards.decks?.[deck]?.title ?? '面接 01')
          + ' · ' + mode.toUpperCase() + ' · ' + item.index + '/' + item.ids.length
        return button
      }))
    } catch { /* a storage failure must not interrupt the sync panel */ }
  }

  async function connect(candidate, fromVault = false) {
    let key
    try { key = await importSyncKey(candidate.code) } catch {
      status = 'lockedData'
      paint()
      return
    }
    try {
      const abort = new AbortController()
      const remote = githubProgress({ ...candidate, preview, signal: abort.signal })
      request?.abort()
      request = abort
      settings = candidate
      unlockedFromVault = fromVault
      activeConnection = { key, remote, target: remote.target }
      session.connect(activeConnection)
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
    activeConnection = undefined
    enrollment = undefined
    unlockedFromVault = false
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
      case 'backup':
        if (recoveryCopies.length) download('kitsune-sync-recovery.json', recoveryCopies[0])
        return
      case 'parked': {
        const selected = parked[Number(control.dataset.sessionIndex)]
        if (selected) await resumeParked(selected)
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
            await connect(await openSyncVault(), true)
          } else {
            enrollment = await enrollSyncVault(enrollment, settings)
            if (!enrollment) unlockedFromVault = true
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
  root.addEventListener('change', async event => {
    if (event.target.id !== 'sync-recovery-file' || !activeConnection || recovering || status === 'syncing') return
    const backupFile = event.target.files?.[0]
    if (!backupFile) return
    const source = root.querySelector('#sync-recovery-source').value
    const connection = activeConnection
    recovering = true
    session.disconnect()
    try {
      const backup = JSON.parse(await backupFile.text())
      const outcome = await restoreSyncCopy({ local, ...connection, backup, source, onApply: onDownload })
      if (outcome === 'downloaded' || outcome === 'synced') {
        disconnect()
        message = 'Đã nhập bản sao vào thiết bị. Kết nối lại khi bạn sẵn sàng đồng bộ.'
      } else {
        status = outcome
        message = 'Bản sao có dữ liệu cần đối chiếu hoặc thiết bị đang ghi tiến độ. Hai bản vẫn được giữ.'
      }
    } catch (error) {
      status = error.name === 'OperationError' ? 'lockedData' : 'invalidData'
    } finally {
      recovering = false
      event.target.value = ''
      paint()
    }
  })
  for (const type of ['focus', 'pageshow', 'online']) window.addEventListener(type, () => session.resume())
  document.addEventListener('visibilitychange', () => { if (!document.hidden) session.resume() })
  return { paint, changed: session.changed }
}
