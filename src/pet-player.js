import { availableIdleMove, idleDelay, nextPetMove } from './pet-motion.js'
import { petJa } from './ui-ja.js'
import { petArt } from './kitsune-views.js'
import { petClip } from './pet-frames.js'

const motionKey = 'kitsune-pet-reduced-motion'
const defaultTiming = { now: () => performance.now(), random: Math.random }
const sleepAfter = 50000

export function createPetPlayer(root, { now, random } = defaultTiming) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let preference = false
  try { preference = localStorage.getItem(motionKey) === '1' } catch { /* browser storage may be disabled */ }

  let scene
  let state
  let config
  let timer
  let visible = true
  let lastInteraction = now()
  let lastLook = 0
  let stroke
  let animation
  let roomOffset = 0
  const atlases = new Map()
  let spriteKey
  let paintId = 0
  let nextIdle = 0

  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([entry]) => {
      if (entry.target !== scene) return
      visible = entry.isIntersecting
      updatePause()
    })
    : null

  function paused() {
    return document.hidden || !visible || root.querySelector('dialog[open]') !== null
  }

  function applyMotionSettings(isPaused) {
    const layer = scene.closest('.fox-world') ?? scene
    layer.toggleAttribute('data-pet-paused', isPaused)
    layer.toggleAttribute('data-motion-off', reduced())
  }

  function updatePause() {
    if (!scene) return
    const isPaused = paused()
    applyMotionSettings(isPaused)
    if (isPaused) {
      clearTimeout(timer)
      animation?.pause()
    } else {
      animation?.play()
      paint()
      schedule()
    }
  }

  function reduced() { return preference || media.matches }

  function setReduced(value) {
    preference = value
    try { localStorage.setItem(motionKey, value ? '1' : '0') } catch { /* the toggle still works for this session */ }
    if (scene) {
      updatePause()
    }
  }

  function sprite(name) {
    const layer = scene.querySelector('[data-pet-sprite]')
    const clip = reduced() ? null : petClip(config.stage, name)
    const key = clip ? `${clip.url}:${state?.started}` : ''
    if (key === spriteKey) return
    spriteKey = key
    const index = ++paintId
    layer.hidden = true
    animation?.cancel()
    animation = undefined
    layer.style.removeProperty('background-image')
    if (!clip) return
    if (!atlases.has(clip.url)) {
      const image = new Image()
      image.src = clip.url
      atlases.set(clip.url, image.decode().catch(() => false))
    }
    void atlases.get(clip.url).then(loaded => {
      if (loaded === false || index !== paintId || !scene?.isConnected || reduced()) return
      if (state?.ends && state.ends <= now()) return
      layer.style.backgroundImage = `url("${clip.url}")`
      layer.style.backgroundSize = `${clip.columns * 100}% ${clip.rows * 100}%`
      const positions = clip.sequence.map((cell, i) => ({
        backgroundPosition: `${cell % clip.columns * 100 / (clip.columns - 1)}% ${Math.floor(cell / clip.columns) * 100 / (clip.rows - 1)}%`,
        offset: i / clip.sequence.length, easing: 'steps(1, end)',
      }))
      positions.push({ ...positions.at(-1), offset: 1 })
      layer.hidden = false
      animation = layer.animate(positions, { duration: clip.duration, fill: 'both' })
      animation.currentTime = Math.min(clip.duration, now() - (state?.started ?? now()))
      if (paused()) animation.pause()
    })
  }

  function paint() {
    if (!scene) return
    const move = state ?? { name: 'idle' }
    const pose = move.pose ?? config.pose
    const art = petArt(config.stage, pose)
    const images = scene.querySelectorAll('[data-pet-pose]')
    const active = scene.querySelector('[data-pet-pose].is-active')
    if (active.getAttribute('src') !== art && !Array.from(images).some(image => image.dataset.pending === art)) {
      const incoming = Array.from(images).find(image => image !== active)
      incoming.dataset.pending = art
      incoming.src = art
      const finish = () => {
        if (incoming.dataset.pending !== art) return
        delete incoming.dataset.pending
        if (!incoming.isConnected || petArt(config.stage, state?.pose ?? config.pose) !== art) return
        active.classList.remove('is-active')
        incoming.classList.add('is-active')
      }
      incoming.decode().then(finish, () => { if (incoming.dataset.pending === art) delete incoming.dataset.pending })
    }
    const object = scene.querySelector('[data-pet-object]')
    const propInPose = ['play', 'feed'].includes(move.name) && (reduced() || !petClip(config.stage, move.cue))
    object.hidden = !move.object || propInPose
    if (!object.hidden) object.src = petArt(config.stage, 'object', move.object)
    const words = scene.querySelector('[data-pet-words]')
    const message = petJa[move.name] ?? words.dataset.default
    if (words.textContent !== message) words.textContent = message
    scene.dataset.petState = move.name
    scene.dataset.petEffect = move.effect ?? ''
    scene.dataset.petPose = pose
    scene.toggleAttribute('data-pet-mirror', Boolean(move.mirror))
    scene.style.setProperty('--pet-room-offset', `${roomOffset}%`)
    if (config.route !== 'today') scene.hidden = move.name === 'idle'
    sprite(move.cue)
  }

  function schedule() {
    clearTimeout(timer)
    if (!scene || paused()) return
    const time = now()
    if (state?.ends && state.ends <= time) {
      state = null
      paint()
    }
    if (state?.ends) {
      timer = setTimeout(schedule, Math.max(10, state.ends - time))
    } else if (config.route === 'today' && config.pose === 'sitting' && state?.name !== 'rest' && !reduced()) {
      nextIdle = nextIdle > time ? nextIdle : time + idleDelay(random)
      timer = setTimeout(() => {
        nextIdle = 0
        const name = now() - lastInteraction >= sleepAfter ? 'rest'
          : availableIdleMove(cue => Boolean(petClip(config.stage, cue)), random)
        play(name, 'idle')
      }, nextIdle - time)
    }
  }

  function play(name, source = 'learning', object) {
    if (!scene || paused()) return false
    const time = now()
    const next = nextPetMove(state, name, source, time, object)
    if (next === state) return false
    if (source !== 'idle') lastInteraction = time
    if (name === 'walk' || name === 'run') {
      const distance = name === 'run' ? 10 : 6
      const limit = 11
      const nextOffset = roomOffset <= -distance ? Math.min(limit, roomOffset + distance) : Math.max(-limit, roomOffset - distance)
      next.mirror = (nextOffset > roomOffset) !== (config.stage === 1)
      roomOffset = nextOffset
    }
    state = next
    paint()
    schedule()
    return true
  }

  function mount(target, nextConfig, event) {
    const previous = config
    observer?.disconnect()
    clearTimeout(timer)
    ++paintId
    animation?.cancel()
    animation = undefined
    spriteKey = undefined
    scene = target
    config = nextConfig
    visible = true
    if (!scene) {
      state = null
      stroke = null
      return
    }
    if (!previous || previous.route !== config.route || previous.pose !== config.pose) {
      state = null
      nextIdle = 0
      lastInteraction = now()
      roomOffset = 0
    }
    observer?.observe(scene)
    applyMotionSettings(paused())
    if (!event || !play(event.name, event.source, event.object)) {
      paint()
      schedule()
    }
  }

  function touch(control) {
    if (!control || !scene?.closest('.fox-world')?.contains(control)) return false
    const action = control.dataset.petAction
    const waking = action !== 'feed' && action !== 'play' && (state?.name === 'rest' || (!state && config.pose === 'sleeping'))
    return play(waking ? 'wake' : action, 'touch')
  }

  root.addEventListener('click', event => {
    touch(event.target.closest('[data-pet-action]'))
  })
  root.addEventListener('pointerdown', event => {
    const control = event.target.closest('.pet-hit')
    if (control) stroke = { control, pointer: event.pointerId, x: event.clientX, y: event.clientY }
  })
  const releaseStroke = event => { if (stroke?.pointer === event.pointerId) stroke = null }
  window.addEventListener('pointerup', releaseStroke)
  window.addEventListener('pointercancel', releaseStroke)
  root.addEventListener('pointermove', event => {
    if (stroke?.pointer === event.pointerId && Math.hypot(event.clientX - stroke.x, event.clientY - stroke.y) > 12) {
      touch(stroke.control)
      stroke = null
    }
    if (!scene || config.route !== 'today' || reduced() || paused() || (state?.pose ?? config.pose) === 'sleeping') return
    if (!event.target.closest('.fox-world') || now() - lastLook < 380) return
    lastLook = now()
    const bounds = scene.getBoundingClientRect()
    const factor = (event.clientX - bounds.left) / bounds.width
    if (factor < .4 || factor > .6) {
      lastInteraction = lastLook
      play(factor < .4 ? 'lookLeft' : 'lookRight', 'pointer')
    }
  }, { passive: true })
  document.addEventListener('visibilitychange', updatePause)
  media.addEventListener('change', updatePause)

  return { mount, updatePause, setReduced, preference: () => preference }
}
