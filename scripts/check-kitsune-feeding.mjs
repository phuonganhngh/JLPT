import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const stages = ['baby', 'little', 'growing', 'magical', 'legendary']
const phases = { idleIn: 4, notice: 8, lowerHead: 12, eat: 8, chew: 16, swallow: 6, happy: 10, idleOut: 4 }
const names = Object.keys(phases)
const floor = [160, 295]
const point = value => Array.isArray(value) && value.length === 2 && value.every(n => Number.isFinite(n) && n >= 0 && n < 320)
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

export function feedingIssues(clip) {
  if (clip?.format !== 'kitsune-feeding-v1' || !stages.includes(clip.stage) || clip.fps !== 24 ||
      !Array.isArray(clip.frames) || !clip.frames.length) return ['Invalid format, stage, frame rate or frame list.']
  const issues = []
  const { plateGround, bitePoint } = clip
  const validFood = point(plateGround) && point(bitePoint)
  if (!validFood || Math.abs(plateGround[1] - floor[1]) > 2 || Math.abs(plateGround[0] - bitePoint[0]) > 8 ||
      plateGround[1] - bitePoint[1] < 3 || plateGround[1] - bitePoint[1] > 36) {
    issues.push('Align the plate and bite anchors on the same floor position.')
  }

  let previousPhase = -1
  let contact = 0
  let maxContact = 0
  const counts = names.map(() => 0)
  const active = new Set()
  const lowering = []
  for (const [i, frame] of clip.frames.entries()) {
    const mark = 'Frame ' + (i + 1) + ': '
    const phase = names.indexOf(frame?.phase)
    if (phase === -1 || phase < previousPhase) issues.push(mark + 'feeding phases are out of order.')
    else {
      previousPhase = phase
      counts[phase]++
    }
    if (typeof frame?.sprite !== 'string' || !/^[a-z0-9-]+\.webp#[0-9]+$/.test(frame.sprite)) issues.push(mark + 'invalid sprite reference.')
    else if (phase > 0 && phase < names.length - 1) {
      if (active.has(frame.sprite)) issues.push(mark + 'repeated active sprite cell.')
      active.add(frame.sprite)
    }

    if (!point(frame?.ground) || distance(frame.ground, floor) > 1) issues.push(mark + 'ground anchor moved.')
    if (!point(frame?.mouth)) issues.push(mark + 'mouth anchor missing.')
    else if (frame.phase === 'lowerHead') lowering.push(frame.mouth)
    const paws = Object.entries(frame?.plantedPaws ?? {})
    if (!paws.length) issues.push(mark + 'no planted paws.')
    for (const [name, paw] of paws) {
      const prev = clip.frames[i - 1]?.plantedPaws?.[name]
      if (!point(paw) || Math.abs(paw[1] - floor[1]) > 2 || (point(prev) && distance(paw, prev) > 2)) {
        issues.push(mark + 'invalid or sliding planted paw.')
      }
    }

    if (frame?.foodContact === true) {
      if (frame.phase === 'eat' && point(frame.mouth) && validFood && distance(frame.mouth, bitePoint) <= 3) {
        maxContact = Math.max(maxContact, ++contact)
        continue
      }
      issues.push(mark + 'mouth misses the bite point.')
    }
    contact = 0
  }

  for (const [i, name] of names.entries()) if (counts[i] < phases[name]) issues.push(name + ' needs at least ' + phases[name] + ' frames.')
  if (lowering.length && validFood && (lowering.at(-1)[1] - lowering[0][1] < 12 ||
      distance(lowering.at(-1), bitePoint) > 12 || lowering.some((mouth, i) => i && distance(mouth, lowering[i - 1]) > 12))) {
    issues.push('Lowering must move the mouth toward the bite in continuous steps.')
  }
  if (maxContact < 2) issues.push('Two consecutive eat frames must make contact.')
  if (clip.frames[0]?.sprite !== clip.frames.at(-1)?.sprite) issues.push('Start and finish on the same neutral sprite.')
  return issues
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.length < 3) {
    console.error('Usage: node scripts/check-kitsune-feeding.mjs <eat.json> [...]')
    process.exitCode = 1
  }
  for (const file of process.argv.slice(2)) {
    try {
      const issues = feedingIssues(JSON.parse(await readFile(file, 'utf8')))
      if (issues.length) {
        console.error(file + '\n' + issues.join('\n'))
        process.exitCode = 1
      } else console.log(file + ' passed feeding metadata checks.')
    } catch (error) {
      console.error(file + ' · ' + error.message)
      process.exitCode = 1
    }
  }
}
