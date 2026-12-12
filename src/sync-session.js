import { synchronize } from './sync-state.js'

export function createSyncSession({ local, notify, onDownload, online, available = () => true }) {
  let connection
  let running = false
  let again = false
  let timer
  let failures = 0

  async function run() {
    clearTimeout(timer)
    if (!connection) return
    if (!online()) return notify('offline')
    if (!available()) return
    if (running) {
      again = true
      return
    }

    const current = connection
    running = true
    notify('syncing')
    try {
      const status = await synchronize({ local, ...current, onApply: () => connection === current && onDownload() })
      if (connection !== current) return
      notify(status === 'downloaded' ? 'synced' : status)
      failures = 0
    } catch (error) {
      if (connection !== current) return
      if ([401, 403, 404].includes(error.status)) {
        connection = undefined
        notify('reauthorize')
      } else if (error.name === 'OperationError') {
        notify('lockedData')
      } else if (error.message === 'size') {
        notify('tooLarge')
      } else if (error instanceof TypeError || !online()) {
        notify('offline')
        if (online() && failures++ < 2) timer = setTimeout(run, 3000 * failures)
      } else {
        notify(error.message === 'invalid' || error.message === 'file' || error instanceof SyntaxError ? 'invalidData' : 'pending')
        if (failures++ < 2 && (error instanceof TypeError || error.status >= 500)) timer = setTimeout(run, 3000 * failures)
      }
    } finally {
      running = false
      if (again) {
        again = false
        if (connection) timer = setTimeout(run, 50)
      }
    }
  }

  return {
    connect(settings) {
      connection = settings
      failures = 0
      void run()
    },
    disconnect() { clearTimeout(timer); connection = undefined },
    resume() { void run() },
    changed() {
      if (!connection) return
      notify(online() ? 'pending' : 'offline')
      clearTimeout(timer)
      timer = setTimeout(run, 300)
    },
  }
}
