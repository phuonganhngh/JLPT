import geometry from './pet-geometry.json' with { type: 'json' }

export const petSize = 256
export const petFloor = 236
const edge = 5
const liftFor = cell => cell === 23 ? 18 : cell === 21 ? 8 : 0

function fit(bounds, desired, lift) {
  const [left, top, right, bottom] = bounds
  const scale = Math.min(desired, (petFloor - lift - edge) / (bottom - top), (petSize - edge * 2) / (right - left))
  const center = (left + right) / 2
  return {
    scale,
    x: petSize / 2 - center * scale,
    y: petFloor - lift - bottom * scale,
  }
}

export function posePlacement(name) {
  return fit(geometry.poses[name], 1, 0)
}

export function atlasPlacements(stage, sequence, neutralName) {
  const neutral = geometry.poses[neutralName]
  const first = geometry.atlases[stage][0]
  const extent = bounds => Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1])
  const neutralScale = posePlacement(neutralName).scale
  const ratio = Math.min(extent(neutral) * neutralScale / extent(first), ...sequence.map(cell => fit(
    geometry.atlases[stage][cell], Infinity, liftFor(cell),
  ).scale))
  return sequence.map(cell => ({ ...fit(geometry.atlases[stage][cell], ratio, liftFor(cell)), cell }))
}

export function poseStyle(name) {
  const { x, y, scale } = posePlacement(name)
  return `--pose-x:${x * 100 / petSize}%;--pose-y:${y * 100 / petSize}%;--pose-scale:${scale}`
}
