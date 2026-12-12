import test from 'node:test'
import assert from 'node:assert/strict'
import { feedingIssues } from '../scripts/check-kitsune-feeding.mjs'

function manifest() {
  const phases = { idleIn: 4, notice: 8, lowerHead: 12, eat: 8, chew: 16, swallow: 6, happy: 10, idleOut: 4 }
  let index = 0
  return {
    format: 'kitsune-feeding-v1', stage: 'baby', fps: 24, plateGround: [152, 295], bitePoint: [152, 280],
    frames: Object.entries(phases).flatMap(([phase, frames]) => Array.from({ length: frames }, (_, i) => {
      const neutral = phase === 'idleIn' || phase === 'idleOut'
      const cell = neutral ? 0 : ++index
      const y = phase === 'lowerHead' ? 226 + 4.5 * i : phase === 'eat' ? 280 : 226
      return { sprite: 'baby-eat-' + Math.floor(cell / 16) + '.webp#' + cell % 16, phase, ground: [160, 295],
        mouth: [152, y], plantedPaws: { frontLeft: [145, 295] }, foodContact: phase === 'eat' && i < 2 }
    })),
  }
}

test('accepts a complete anchored feeding manifest', () => {
  assert.deepEqual(feedingIssues(manifest()), [])
})

test('rejects duplicated poses, floor movement, and a sliding paw', () => {
  const clip = manifest()
  clip.frames[5].sprite = clip.frames[4].sprite
  clip.frames[5].ground = [160, 288]
  clip.frames[5].plantedPaws.frontLeft = [150, 295]
  const issues = feedingIssues(clip).join('\n')
  for (const reason of [/repeated active sprite/, /ground anchor moved/, /sliding planted paw/]) assert.match(issues, reason)
})

test('rejects a fixed head, a misplaced bite, and missing contact frames', () => {
  const clip = manifest()
  clip.bitePoint = [177, 280]
  for (const frame of clip.frames) if (frame.phase === 'lowerHead') frame.mouth = [152, 226]
  const issues = feedingIssues(clip).join('\n')
  for (const reason of [/same floor position/, /continuous steps/, /must make contact/]) assert.match(issues, reason)
})
