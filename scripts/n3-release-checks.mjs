import assert from 'node:assert/strict'

const base = 'http://localhost:3000/'

export async function checkPersistence(browser) {
  const page = await browser.newPage()
  try {
    await page.goto(base + '#adventure/activity/story-sequence')
    await page.locator('[data-n3-adventure]').waitFor()
    assert.equal(await page.locator('[data-n3-task]').count(), 0)
    const before = await page.evaluate(async () => {
      const { enroll } = await import('/src/model.js')
      const { update, readSyncState, writeSyncState } = await import('/src/storage.js')
      await update(data => {
        enroll(data, 'fixture-word', new Date('2026-06-01T02:00:00Z'))
        data.events.push({ id: 'fixture-review', type: 'review', itemId: 'fixture-word', dimension: 'recognition',
          rating: 'Good', at: '2026-06-01T04:00:00Z' })
        data.game.name = 'Fixture Companion'
        data.game.credit['review:fixture'] = { xp: 3, at: '2026-06-01T04:00:00Z' }
      })
      const { revision } = await readSyncState()
      if (!await writeSyncState(revision, { remoteId: 'fixture-sync' })) throw Error('Could not save sync metadata')
      localStorage.setItem('kitsune-n3-adventure-v2',
        JSON.stringify(Object.fromEntries(Array.from({ length: 7 }, (_, i) => ['school-' + (i + 1), true]))))
      localStorage.setItem('kitsune-n3-activities-v1', JSON.stringify({ 'grammar-diary': '地図を持ったまま森に入った。' }))
      const { data, meta } = await readSyncState()
      return { cards: data.cards, events: data.events, game: data.game, meta }
    })
    await page.reload()
    await page.locator('[data-n3-task]').first().waitFor()
    const migrated = await page.evaluate(async () => (await (await import('/src/storage.js')).load()).adventure)
    assert.equal(Object.values(migrated.episodes).filter(record => record.completed && record.legacy).length, 7)
    assert.deepEqual(migrated.activities['grammar-diary'].draft, ['地図を持ったまま森に入った。'])
    await page.goto(base + '#adventure/activity/grammar-diary')
    assert.equal(await page.locator('[data-n3-draft="0"]').inputValue(), '地図を持ったまま森に入った。')

    await page.goto(base + '#adventure/activity/what-if')
    const consequences = await page.evaluate(async () => (await import('/src/n3-adventure-content.js')).activities
      .find(item => item.id === 'what-if').tasks[0].consequences)
    const form = page.locator('.n3-task-branch')
    for (const [branch, actions] of consequences.entries()) {
      for (const [action, consequence] of actions.entries()) {
        await form.locator('[name=branch]').selectOption(String(branch))
        await form.locator('[name=branch-action]').selectOption(String(action))
        await form.locator('button[type=submit]').click()
        await page.waitForFunction(async ([branch, action]) => {
          const { load } = await import('/src/storage.js')
          const answer = (await load()).adventure?.activities['what-if']?.answers?.[0]
          return answer?.[0] === branch && answer?.[1] === action
        }, [branch, action])
        await page.reload()
        assert.equal(await form.locator('[name=branch]').inputValue(), String(branch))
        assert.equal(await form.locator('[name=branch-action]').inputValue(), String(action))
        assert.ok((await form.locator('[data-n3-feedback]').textContent()).includes(consequence))
      }
    }
    const after = await page.evaluate(async () => {
      const { data, meta } = await (await import('/src/storage.js')).readSyncState()
      return { adventure: data.adventure, protectedState: { cards: data.cards, events: data.events, game: data.game, meta } }
    })
    assert.deepEqual(after.adventure.episodes, migrated.episodes)
    assert.deepEqual(after.adventure.activities['grammar-diary'], migrated.activities['grammar-diary'])
    assert.deepEqual(after.protectedState, before)
    console.log('PASS browser reload: seven legacy completions, writing draft, four What-if pairs, sequence gate, FSRS, events, Companion, XP and sync metadata')
  } finally {
    await page.close()
  }
}

function textPdf() {
  const content = 'BT /F1 12 Tf 10 40 Td (Kitsune PDF check) Tj ET'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 180 80] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ]
  let source = '%PDF-1.4\n'
  const offsets = objects.map((value, index) => {
    const offset = source.length
    source += `${index + 1} 0 obj\n${value}\nendobj\n`
    return offset
  })
  return source + `xref\n0 6\n0000000000 65535 f \n${offsets.map(value => String(value).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${source.length}\n%%EOF\n`
}

// Minimal OOXML document containing a single plain-text paragraph.
const docx = 'UEsDBBQAAAAIAEhRnV2sbhJangAAANwAAAATAAAAW0NvbnRlbnRfVHlwZXNdLnhtbF2PsQ7CMBBDf6XKitqrGBhQ24UdGPiBU3JtI5pLlBwF/p4EpA6Mlu1nubu9A6Xq5RZOvZpFwhEg6ZkcpsYH4uyMPjqULOMEAfUdJ4J92x5AexZiqaUw1NBdVorRGqquGOWMjnoFTx8NGK8fLiebTFPV6Vcry73CEBarUaxnWNn8bdZ+HK2mrV9oIXpNKVme3NJsjkPLu4KHoYPvqeEDUEsDBBQAAAAIAEhRnV1hey9DiQAAAPIAAAALAAAAX3JlbHMvLnJlbHONzzsOAiEQBuCrEA6ws1pYGKCy2dZ4AQLDIy6PDBj19lJYrMbCcuaffH9GnHHVPZbcQqyNPdKam+Sh93oEaCZg0m0qFfNIXKGk+xjJQ9Xmqj3Cfp4PQFuDK7E12WIlp8XuOLs8K/5jF+eiwVMxt4S5/6j4uhiyJo9d8nshC/a9ngbLQQn4eFG9AFBLAwQUAAAACABIUZ1dS5L9h4AAAACkAAAAEQAAAHdvcmQvZG9jdW1lbnQueG1sRc6xDgIhDAbgVyH3APbi4ECQRTcH11sR8I54bQlwQd9eOAeXr+nftKmq0rHd0FMRb1wpy3oellKiBMh28WjygaOnNntyQlNam2aonFxMbH3OgWZc4TiOJ0ATaNCqyge7T6+xkzpF30LJG3lxvV8m0S7bl4Ked9Nu3P3twv8v/QVQSwECFAMUAAAACABIUZ1drG4SWp4AAADcAAAAEwAAAAAAAAAAAAAAgAEAAAAAW0NvbnRlbnRfVHlwZXNdLnhtbFBLAQIUAxQAAAAIAEhRnV1hey9DiQAAAPIAAAALAAAAAAAAAAAAAACAAc8AAABfcmVscy8ucmVsc1BLAQIUAxQAAAAIAEhRnV1Lkv2HgAAAAKQAAAARAAAAAAAAAAAAAACAAYEBAAB3b3JkL2RvY3VtZW50LnhtbFBLBQYAAAAAAwADALkAAAAwAgAAAAA='

export async function checkDocumentImport(browser) {
  const page = await browser.newPage()
  try {
    const workers = []
    page.on('response', response => {
      if (response.ok() && response.url().includes('pdf.worker.min.mjs')) workers.push(response.url())
    })
    await page.goto(base)
    const result = await page.evaluate(async ({ source, docx }) => {
      const { extractFile, loadReadingPdf } = await import('/src/reading.js')
      const pdfText = await extractFile(new File([source], 'sample.pdf'))
      const docxBytes = Uint8Array.from(atob(docx), char => char.charCodeAt(0))
      const docxText = await extractFile(new File([docxBytes], 'sample.docx'))
      const task = await loadReadingPdf(new TextEncoder().encode(source))
      let painted
      try {
        const pdf = await task.promise
        const page = await pdf.getPage(1)
        const viewport = page.getViewport({ scale: 1 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        await page.render({ canvas, viewport }).promise
        painted = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
          .some((value, index) => index % 4 === 0 && value < 220)
      } finally {
        await task.destroy()
      }
      return { pdfText: pdfText.trim(), docxText: docxText.trim(), painted }
    }, { source: textPdf(), docx })
    assert.deepEqual(result, { pdfText: 'Kitsune PDF check', docxText: 'Kitsune DOCX check', painted: true })
    assert.ok(workers.length, 'PDF worker was fetched')
    for (const level of ['N1', 'N3']) {
      await page.goto(base + '#reading')
      await page.evaluate(level => sessionStorage.setItem('kitsune-active-level', level), level)
      await page.reload()
      await page.locator(`[data-action=level][data-value=${level}][aria-pressed=true]`).waitFor()
      const upload = page.locator('#article-file')
      const text = page.locator('form[data-form=article] textarea[name=text]')
      for (const [name, mimeType, buffer, expected] of [
        ['sample.pdf', 'application/pdf', Buffer.from(textPdf()), 'Kitsune PDF check'],
        ['sample.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          Buffer.from(docx, 'base64'), 'Kitsune DOCX check'],
      ]) {
        await upload.setInputFiles({ name, mimeType, buffer })
        await page.waitForFunction(expected => document.querySelector('form[data-form=article] textarea[name=text]')?.value === expected, expected)
        assert.equal(await text.inputValue(), expected)
      }
    }
    await page.evaluate(() => sessionStorage.setItem('kitsune-active-level', 'N2'))
    await page.reload()
    await page.locator('[data-action=level][data-value=N2][aria-pressed=true]').waitFor()
    await page.locator('[data-dokkai]').waitFor()
    assert.equal(await page.locator('#article-file').count(), 0)
    console.log('PASS PDF worker, canvas rendering, N1/N3 PDF and DOCX import, and N2 Dokkai route')
  } finally {
    await page.close()
  }
}
