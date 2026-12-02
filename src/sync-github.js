const root = 'https://api.github.com'
const ownerPattern = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/
const repository = 'kitsune-progress'
const maxFileSize = 850000

export function githubProgress({ owner, token, fetcher = fetch, signal, preview = false }) {
  if (!ownerPattern.test(owner) || !/^github_pat_[A-Za-z0-9_]{30,}$/.test(token)) throw new Error('credentials')
  const target = owner + '/' + repository
  const base = '/repos/' + target
  const contents = base + '/contents/' + (preview ? 'progress-v1.preview.json' : 'progress-v1.json')
  let branch

  async function api(path, body) {
    const response = await fetcher(root + path, {
      method: body ? 'PUT' : 'GET',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer', signal,
    })
    if (!response.ok) throw Object.assign(new Error('github'), { status: response.status })
    return response.json()
  }

  async function verifyPrivate() {
    if (branch) return
    const repo = await api(base)
    if (repo.private !== true || repo.full_name?.toLowerCase() !== target ||
        typeof repo.default_branch !== 'string' || !repo.default_branch) throw Object.assign(new Error('private'), { status: 403 })
    await api(base + '/readme?ref=' + encodeURIComponent(repo.default_branch))
    branch = repo.default_branch
  }

  return {
    target,
    async read() {
      await verifyPrivate()
      let file
      try {
        file = await api(contents + '?ref=' + encodeURIComponent(branch))
      } catch (error) {
        if (error.status === 404) return null
        throw error
      }
      if (file.size > maxFileSize) throw new Error('size')
      if (file.type !== 'file' || file.encoding !== 'base64' || typeof file.sha !== 'string' ||
          typeof file.content !== 'string') throw new Error('file')
      return { sha: file.sha, text: atob(file.content.replace(/\s/g, '')) }
    },
    async write(sha, text) {
      await verifyPrivate()
      if (text.length > maxFileSize) throw new Error('size')
      await api(contents, {
        message: 'Save encrypted Kitsune progress',
        content: btoa(text),
        branch,
        ...(sha ? { sha } : {}),
      })
    },
  }
}
