import { availableIdleMove, idleDelay, mealTiming, nextPetMove } from './pet-motion.js'
import { petJa } from './ui-ja.js'
import { petArt, petPoseName } from './kitsune-views.js'
import { poseStyle } from './pet-alignment.js'
import { createPetRenderer } from './pet-renderer.js'
import { petClip } from './pet-frames.js'
import emptyPlate from './assets/kitsune/rig/plate.webp?url'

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
  const renderer = createPetRenderer(now)
  let rig
  let rigModule
  let rigFailed = false
  let roomOffset = 0
  let spriteKey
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
      renderer.pause()
      rig?.pause()
    } else {
      renderer.resume()
      rig?.resume()
      mountRig()
      paint()
      schedule()
    }
  }

  let rigTarget
  function mountRig() {
    const target = scene
    if (reduced() || paused() || rigFailed || rigTarget === target || !target?.querySelector('[data-pet-rig]')) return
    rigTarget = target
    void import('./pet-rig.js').then(module => {
      if (target !== scene) return null
      rigModule = module
      return module.createBabyRig(target, () => {
        if (scene !== target) return
        rig?.destroy()
        rig = undefined
        rigFailed = true
        spriteKey = undefined
        paint()
      })
    }).then(player => {
      if (target !== scene) return player?.destroy()
      rig = player
      rigFailed = !player
      if (paused()) rig?.pause()
      paint()
    }).catch(() => {
      if (target === scene) {
        rigFailed = true
        paint()
      }
    })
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
    const spriteMeal = state?.name === 'feed' && !state.mealUsesRig
    if (rig && !reduced() && !spriteMeal && rigModule.rigCanPlay(state?.name ?? 'idle')) {
      if (spriteKey !== null) renderer.stop(layer)
      spriteKey = null
      scene.querySelector('[data-pet-object]').hidden = true
      rig.show(state ?? { name: 'idle' })
      return
    }
    if (!reduced() && rigTarget === scene && !rig && !rigFailed && state?.name === 'greet') return
    rig?.stop()
    const clip = reduced() ? null : petClip(config.stage, name)
    const move = state
    const key = clip ? move : null
    if (key === spriteKey) return
    spriteKey = key
    if (!clip) {
      renderer.stop(layer)
      return
    }
    const base = config.pose
    renderer.show({ canvas: layer, clip, stage: config.stage,
      art: petArt(config.stage, base), name: petPoseName(config.stage, base),
      neutral: petPoseName(config.stage, 'sitting'),
      hold: !move.duration, mirror: move.mirror, duration: move.duration,
      onStart() {
        if (move !== state || !move.duration) return
        const start = now()
        move.ends = start + move.duration
        if (move.name === 'feed' && !move.mealEaten) move.mealAt = start + mealTiming.contact
        schedule()
      },
    })
  }

  function fallbackPose(move) {
    if (move?.name === 'feed') return config.pose === 'eating' ? 'sitting' : config.pose
    return !reduced() && petClip(config.stage, move?.cue) ? config.pose : (move?.pose ?? config.pose)
  }

  function paint() {
    if (!scene) return
    const move = state ?? { name: 'idle' }
    const pose = move.pose ?? config.pose
    const fallback = fallbackPose(move)
    const art = petArt(config.stage, fallback)
    const images = scene.querySelectorAll('[data-pet-pose]')
    const active = scene.querySelector('[data-pet-pose].is-active')
    if (active.getAttribute('src') !== art && !Array.from(images).some(image => image.dataset.pending === art)) {
      const incoming = Array.from(images).find(image => image !== active)
      incoming.dataset.pending = art
      incoming.src = art
      incoming.style.cssText = poseStyle(petPoseName(config.stage, fallback))
      const finish = () => {
        if (incoming.dataset.pending !== art) return
        delete incoming.dataset.pending
        if (!incoming.isConnected) return
        const current = fallbackPose(state)
        if (petArt(config.stage, current) !== art) return
        active.classList.remove('is-active')
        incoming.classList.add('is-active')
      }
      incoming.decode().then(finish, () => { if (incoming.dataset.pending === art) delete incoming.dataset.pending })
    }
    const object = scene.querySelector('[data-pet-object]')
    const propInPose = move.name === 'play' && (reduced() || !petClip(config.stage, move.cue))
    object.hidden = !move.object || propInPose
    if (!object.hidden) {
      const empty = move.name === 'feed' && move.mealEaten
      const url = empty ? emptyPlate : petArt(config.stage, 'object', move.object)
      if (object.getAttribute('src') !== url) object.src = url
    }
    const words = scene.querySelector('[data-pet-words]')
    const message = petJa[move.name] ?? words.dataset.default
    if (words.textContent !== message) words.textContent = message
    scene.dataset.petState = move.name
    scene.dataset.petEffect = move.effect ?? ''
    scene.dataset.petPose = pose
    const activeControl = move.name === 'earLeft' || move.name === 'earRight' ? 'ears' : move.name
    const controls = scene.closest('[data-pet-home]')?.querySelectorAll('.pet-items button') ?? []
    for (const control of controls) control.toggleAttribute('data-active', control.dataset.petAction === activeControl)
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
      const mealPending = state.name === 'feed' && time < state.mealAt
      const deadline = mealPending ? Math.min(state.mealAt, state.ends) : state.ends
      if (state.name === 'feed' && !mealPending && !state.mealEaten) {
        state.mealEaten = true
        paint()
      }
      timer = setTimeout(schedule, Math.max(10, deadline - time))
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
    if (name === 'feed') {
      next.mealAt = time + mealTiming.contact
      next.mealUsesRig = Boolean(rig && !reduced())
    }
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
    renderer.stop()
    rig?.destroy()
    rig = undefined
    rigTarget = undefined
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
    if (!reduced() && (rigFailed || !scene.querySelector('[data-pet-rig]'))) {
      renderer.preload(petClip(config.stage, 'blink'), petArt(config.stage, config.pose))
    }
    if (paused()) renderer.pause()
    else renderer.resume()
    applyMotionSettings(paused())
    mountRig()
    if (!event || !play(event.name, event.source, event.object)) {
      paint()
      schedule()
    }
  }

  function touch(control) {
    if (!control || !scene?.closest('[data-pet-home]')?.contains(control)) return false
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
