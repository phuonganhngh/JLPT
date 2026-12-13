import { mealTiming } from './pet-motion.js'

const columns = 4
const rows = 10
const frames = import.meta.glob('./assets/kitsune/motion/*-atlas.webp', { eager: true, query: '?url', import: 'default' })
export const foxStages = ['baby', 'little', 'growing', 'magical', 'legendary']

function poses(stage) {
  const baby = stage === 0
  const half = 1, closed = 2
  const earA = baby ? 4 : 3, earB = baby ? 5 : 4
  const tailA = baby ? 6 : 5, tailB = baby ? 7 : 6
  const tiltA = baby ? 8 : 7, tiltB = baby ? 9 : 8
  const left = baby ? 10 : 9, right = baby ? 11 : 10
  const stretch = baby ? 29 : 11
  const curl = baby ? 30 : 12, sleep = baby ? 31 : 13, awake = baby ? 33 : 14
  const raise = baby ? 39 : 15
  const alert = baby ? 34 : 0, happy = baby ? 35 : 15
  const play = baby ? 38 : 27
  const [approach, lick] = baby ? [36, 37] : [28, 29]
  return {
    blink: [430, [0, 0, half, closed, half, 0, 0]],
    'ear-twitch': [700, [0, earA, earA, 0, earB, 0]],
    'ear-left': [720, [0, earA, earA, 0, earA, 0]],
    'ear-right': [720, [0, earB, earB, 0, earB, 0]],
    'tail-wag': [1120, [0, tailA, 0, tailB, 0, tailA, 0, tailB, 0]],
    look: [1350, [0, left, left, 0, right, right, 0]],
    'look-left': [1300, [0, left, left, left, left, 0]],
    'look-right': [1300, [0, right, right, right, right, 0]],
    'head-tilt': [1350, [0, tiltA, tiltA, 0, tiltB, tiltB, 0]],
    'lie-down': [1500, [0, stretch, curl, curl, sleep, sleep]],
    wake: [1320, [sleep, baby ? 32 : 14, awake, awake, alert, 0]],
    stretch: [1550, [0, 22, stretch, stretch, stretch, 22, 0]],
    turn: [1280, [0, 16, 25, 25, 25, 16, 0]],
    'roll-over': [1520, [0, curl, 26, 26, 26, curl, 0]],
    walk: [1180, [16, 17, 18, 19, 17, 18, 19, 16]],
    run: [950, [16, 20, 21, 20, 21, 20, 21, 16]],
    jump: [1150, [0, 22, 23, 23, 24, 22, 0]],
    play: [2000, [0, 22, play, play, 22, play, play, 0]],
    eat: [mealTiming.duration, [0, approach, lick, approach, 0]],
    study: [1800, [0, left, left, tiltA, left, 0]],
    celebrate: [1920, [0, alert, raise, raise, happy, raise, happy, 0]],
    'level-up': [2280, [0, 22, 23, 24, raise, raise, happy, raise, happy, 0]],
    curious: [1350, [0, tiltA, tiltA, tiltB, tiltB, 0]],
  }
}

const stagePoses = foxStages.map((_, index) => poses(index))

export function petClip(stage, cue) {
  const url = frames[`./assets/kitsune/motion/${foxStages[stage]}-atlas.webp`]
  if (!url || !cue) return null
  const clip = stagePoses[stage][cue]
  if (!clip) return null
  const [duration, sequence] = clip
  return { url, columns, rows, duration, sequence }
}
