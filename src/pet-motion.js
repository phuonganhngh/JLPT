// Presentation states are deliberately independent of learning records and game progression.
export const mealTiming = { duration: 1320, contact: 660 }

export function lickAmount(elapsed) {
  const progress = Math.max(0, 1 - Math.abs(elapsed - mealTiming.contact) / 95)
  return progress * progress * (3 - 2 * progress)
}

export const petMoves = {
  idle: { duration: 0 },
  greet: { pose: 'sitting', duration: 1600, effect: 'warm', cue: 'tail-wag' },
  look: { pose: 'sitting', duration: 1500, cue: 'look' },
  lookLeft: { pose: 'sitting', duration: 1350, cue: 'look-left' },
  lookRight: { pose: 'sitting', duration: 1350, cue: 'look-right' },
  blink: { pose: 'sitting', duration: 900, cue: 'blink' },
  twitch: { pose: 'sitting', duration: 1100, cue: 'ear-twitch' },
  wag: { pose: 'sitting', duration: 1250, cue: 'tail-wag' },
  tilt: { pose: 'sitting', duration: 1550, cue: 'head-tilt' },
  stretch: { pose: 'sitting', duration: 1700, cue: 'stretch' },
  rest: { pose: 'sleeping', duration: 0, cue: 'lie-down' },
  wake: { pose: 'sitting', duration: 1300, effect: 'warm', cue: 'wake' },
  pet: { pose: 'sitting', duration: 1450, effect: 'warm', cue: 'head-tilt' },
  ears: { pose: 'sitting', duration: 1300, effect: 'warm', cue: 'ear-twitch' },
  earLeft: { pose: 'sitting', duration: 1300, effect: 'warm', cue: 'ear-left' },
  earRight: { pose: 'sitting', duration: 1300, effect: 'warm', cue: 'ear-right' },
  tail: { pose: 'sitting', duration: 1450, effect: 'warm', cue: 'tail-wag' },
  belly: { pose: 'sitting', duration: 1600, effect: 'warm', cue: 'roll-over' },
  play: { pose: 'playing', duration: 2300, effect: 'warm', object: 'toy', cue: 'play' },
  feed: { pose: 'eating', duration: mealTiming.duration, object: 'taiyaki', cue: 'eat' },
  turn: { pose: 'sitting', duration: 1400, cue: 'turn' },
  walk: { pose: 'sitting', duration: 1300, cue: 'walk' },
  run: { pose: 'sitting', duration: 1100, cue: 'run' },
  jump: { pose: 'celebrating', duration: 1450, effect: 'warm', cue: 'jump' },
  study: { pose: 'sitting', duration: 3200, object: 'book', cue: 'study' },
  correct: { pose: 'celebrating', duration: 2850, effect: 'warm', cue: 'celebrate' },
  encourage: { pose: 'sitting', duration: 3100, effect: 'warm' },
  review: { pose: 'celebrating', duration: 3150, effect: 'sparkle', cue: 'jump' },
  unit: { pose: 'celebrating', duration: 3500, effect: 'sparkle', cue: 'celebrate' },
  level: { pose: 'celebrating', duration: 3800, effect: 'sparkle', cue: 'level-up' },
  reward: { pose: 'sitting', duration: 3100, effect: 'warm', cue: 'curious' },
}

const priorities = { idle: 0, pointer: 1, opening: 1, touch: 2, learning: 3 }
export const idleDelay = random => 7500 + Math.floor(random() * 8000)
export const availableIdleMove = (hasClip, random) => {
  const choices = ['look', ...['blink', 'twitch', 'wag', 'tilt', 'stretch'].filter(move => hasClip(petMoves[move].cue))]
  return choices[Math.floor(random() * choices.length)]
}

export function nextPetMove(current, name, source, now, object) {
  if (!Object.hasOwn(petMoves, name) || !Object.hasOwn(priorities, source)) return current
  const priority = priorities[source]
  if (current?.ends > now && (current.priority > priority || (current.name === name && (source === 'touch' || source === 'pointer')))) return current
  const move = petMoves[name]
  return { name, ...move, object: object || move.object, priority, started: now, ends: move.duration ? now + move.duration : 0 }
}
