import { atlasPlacements, petSize, posePlacement } from './pet-alignment.js'

const ease = fraction => fraction * fraction * (3 - 2 * fraction)

export function createPetRenderer(now) {
  const images = new Map()
  let request = 0
  let animation
  let serial = 0
  let pausedAt
  let frame

  function decode(url) {
    if (!images.has(url)) {
      const image = new Image()
      image.src = url
      images.set(url, image.decode().then(() => image).catch(() => {
        images.delete(url)
        return null
      }))
    }
    return images.get(url)
  }

  function cancel() {
    ++serial
    cancelAnimationFrame(request)
    animation = undefined
  }

  function paint() {
    if (!animation || pausedAt !== undefined) return
    const { canvas, atlas, artwork, base, mid, start, duration, hold, previous } = animation
    const output = canvas.getContext('2d')
    if (!output || !canvas.isConnected) return
    const elapsed = Math.min(duration, now() - start)
    const bridge = Math.min(140, duration * .18)
    const bodyTime = duration - bridge * (hold ? 1 : 2)
    const cursor = Math.max(0, Math.min(1, (elapsed - bridge) / bodyTime)) * (mid.length - 1)
    const index = Math.floor(cursor)
    let a = mid[index]
    let b = mid[Math.min(index + 1, mid.length - 1)]
    let blend = ease(cursor - index)
    // Keep the cadence authored by the poses and soften the cut only near each change.
    blend = Math.max(0, Math.min(1, (blend - .28) / .44))
    if (elapsed < bridge) {
      a = previous ?? base
      b = mid[0]
      blend = ease(elapsed / bridge)
    } else if (!hold && elapsed > duration - bridge) {
      a = mid.at(-1)
      b = base
      blend = ease((elapsed - (duration - bridge)) / bridge)
    }

    output.clearRect(0, 0, petSize, petSize)
    const draw = (item, alpha) => {
      output.globalAlpha = alpha
      if (item.snapshot) {
        output.drawImage(item.snapshot, 0, 0)
        return
      }
      const { x, y, scale } = item
      if (item.cell === undefined) output.drawImage(artwork, x, y, petSize * scale, petSize * scale)
      else {
        output.save()
        if (item.mirror) {
          output.translate(petSize, 0)
          output.scale(-1, 1)
        }
        output.drawImage(atlas, item.cell % 4 * petSize, Math.floor(item.cell / 4) * petSize,
          petSize, petSize, x, y, petSize * scale, petSize * scale)
        output.restore()
      }
    }
    // Add premultiplied layers so overlapped fur stays opaque through a dissolve.
    output.globalCompositeOperation = 'source-over'
    draw(a, 1 - blend)
    if (blend > 0) {
      output.globalCompositeOperation = 'lighter'
      draw(b, blend)
    }
    output.globalAlpha = 1
    output.globalCompositeOperation = 'source-over'
    canvas.hidden = false
    canvas.dataset.petFrame = String(blend > .5 ? b.cell ?? 'base' : a.cell ?? 'base')
    frame = canvas
    if (elapsed < duration) request = requestAnimationFrame(paint)
  }

  return {
    preload(clip, art) {
      if (clip) void decode(clip.url)
      void decode(art)
    },
    stop(canvas) {
      cancel()
      if (canvas) canvas.hidden = true
      frame = undefined
    },
    pause() {
      if (pausedAt !== undefined) return
      pausedAt = now()
      cancelAnimationFrame(request)
    },
    resume() {
      if (pausedAt === undefined) return
      if (animation) animation.start += now() - pausedAt
      pausedAt = undefined
      paint()
    },
    show({ canvas, clip, art, name, neutral, stage, hold, mirror, duration, onStart }) {
      cancel()
      const current = serial
      const previous = frame === canvas && !canvas.hidden ? document.createElement('canvas') : null
      if (previous) {
        previous.width = previous.height = petSize
        previous.getContext('2d').drawImage(canvas, 0, 0)
      }
      void Promise.all([decode(clip.url), decode(art)]).then(([atlas, artwork]) => {
        if (serial !== current || !canvas.isConnected || !atlas || !artwork) return
        const start = now()
        animation = { canvas, atlas, artwork, base: posePlacement(name), start, hold,
          duration: Math.min(duration || Infinity, clip.duration + 240),
          previous: previous ? { snapshot: previous } : null,
          mid: atlasPlacements(stage, clip.sequence, neutral).map(sample => ({ ...sample, mirror })),
        }
        if (pausedAt !== undefined) pausedAt = start
        onStart()
        paint()
      })
    },
  }
}
