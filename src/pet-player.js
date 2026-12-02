import { availableIdleMove, idleDelay, nextPetMove } from './pet-motion.js'
import { petJa } from './ui-ja.js'
import { petArt, petClip } from './kitsune-views.js'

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
    if (isPaused) clearTimeout(timer)
    else {
      paint()
      schedule()
    }
  }

  function reduced() { return preference || media.matches }

  function setReduced(value) {
    preference = value
    try { localStorage.setItem(motionKey, value ? '1' : '0') } catch { /* the toggle still works for this session */ }
    if (scene) {
      scene.style.removeProperty('--pet-look')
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
    layer.style.removeProperty('background-image')
    if (!clip) return
    const image = new Image()
    image.onload = () => {
      if (index !== paintId || !scene?.isConnected || reduced()) return
      layer.style.backgroundImage = `url("${clip.url}")`
      layer.style.setProperty('--pet-frames', clip.frames)
      layer.style.setProperty('--pet-cel-time', `${clip.duration}ms`)
      layer.hidden = false
    }
    image.onerror = () => { if (index === paintId) layer.hidden = true }
    image.src = clip.url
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
    spriteKey = undefined
    scene = target
    config = nextConfig
    visible = true
    if (!scene) {
      state = null
      return
    }
    if (!previous || previous.route !== config.route || previous.pose !== config.pose) {
      state = null
      nextIdle = 0
      lastInteraction = now()
    }
    observer?.observe(scene)
    applyMotionSettings(paused())
    if (!event || !play(event.name, event.source, event.object)) {
      paint()
      schedule()
    }
  }

  root.addEventListener('click', event => {
    const control = event.target.closest('[data-pet-action]')
    if (!control || !scene?.closest('.fox-world')?.contains(control)) return
    const action = control.dataset.petAction
    const waking = action !== 'feed' && action !== 'play' && (state?.name === 'rest' || (!state && config.pose === 'sleeping'))
    play(waking ? 'wake' : action, 'touch')
  })
  root.addEventListener('pointermove', event => {
    if (!scene || config.route !== 'today' || reduced() || paused() || (state?.pose ?? config.pose) === 'sleeping') return
    if (!event.target.closest('.fox-world') || now() - lastLook < 60) return
    lastLook = now()
    const bounds = scene.getBoundingClientRect()
    const factor = (event.clientX - bounds.left) / bounds.width - .5
    scene.style.setProperty('--pet-look', `${Math.max(-4, Math.min(4, factor * 8))}px`)
    lastInteraction = lastLook
  }, { passive: true })
  root.addEventListener('pointerout', event => {
    if (event.target.closest('.fox-world') && !event.relatedTarget?.closest?.('.fox-world')) {
      scene?.style.removeProperty('--pet-look')
    }
  })
  document.addEventListener('visibilitychange', updatePause)
  media.addEventListener('change', updatePause)

  return { mount, updatePause, setReduced, preference: () => preference }
}
