import test from 'node:test'
import assert from 'node:assert/strict'
import geometry from '../src/pet-geometry.json' with { type: 'json' }
import { atlasPlacements, petFloor, petSize, posePlacement } from '../src/pet-alignment.js'

const stages = ['baby', 'little', 'growing', 'magical', 'legendary']
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01)

function assertOnStage(bounds, { x, y, scale }, floor) {
  const [left, top, right, bottom] = bounds
  near(bottom * scale + y, floor)
  assert.ok(left * scale + x > 0)
  assert.ok(right * scale + x < petSize)
  assert.ok(top * scale + y > 0)
}

test('all source poses stand on the same floor inside the actor', () => {
  for (const [name, bounds] of Object.entries(geometry.poses)) {
    assertOnStage(bounds, posePlacement(name), petFloor)
  }
})

test('each atlas preserves frame scale and the intended jump clearance', () => {
  for (const [stage, cells] of geometry.atlases.entries()) {
    const sequence = cells.flatMap((bounds, cell) => bounds ? [cell] : [])
    const samples = atlasPlacements(stage, sequence, 'fox-' + stages[stage])
    for (const sample of samples) {
      const lift = sample.cell === 23 ? 18 : sample.cell === 21 ? 8 : 0
      near(sample.scale, samples[0].scale)
      assertOnStage(cells[sample.cell], sample, petFloor - lift)
    }
  }
})
