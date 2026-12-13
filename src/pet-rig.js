import { mealTiming, lickAmount } from './pet-motion.js'
import { petSize, posePlacement } from './pet-alignment.js'
import torso from './assets/kitsune/rig/body.webp?url'
import headArt from './assets/kitsune/rig/head.webp?url'
import closedEyes from './assets/kitsune/rig/blink.webp?url'
import loweredHead from './assets/kitsune/rig/feeding-head.webp?url'
import emptyPlate from './assets/kitsune/rig/plate.webp?url'
import foodArt from './assets/kitsune/item-taiyaki.webp?url'
import toyArt from './assets/kitsune/item-toy.webp?url'

const side = 420
const placement = posePlacement('fox-baby')
function project(x, y) {
  const scale = (placement.scale * petSize) / side
  return [(placement.x + x * scale) / petSize, (placement.y + y * scale) / petSize]
}
const smooth = (a, b, x) => {
  const z = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return z * z * (3 - 2 * z)
}
const radians = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0])
const distance = (a, b) => Math.hypot(b[1] - a[1], b[0] - a[0])
const mix = (a, b, weight) => a.map((value, i) => value + (b[i] - value) * weight)
const mat = (pivot, target, angle) => {
  const c = Math.cos(angle), s = Math.sin(angle)
  return [c, s, target[0] - c * pivot[0] + s * pivot[1], target[1] - s * pivot[0] - c * pivot[1]]
}
const apply = ([c, s, tx, ty], [x, y]) => [c * x - s * y + tx, s * x + c * y + ty]
const bone = (parent, pivot, angle = 0, offset = [0, 0]) =>
  mat(pivot, apply(parent, [pivot[0] + offset[0], pivot[1] + offset[1]]), Math.atan2(parent[1], parent[0]) + angle)
const rest = [1, 0, 0, 0]
// The neutral and lowered artwork are 420px square. The previous marker
// at [144, 213] was on the lowered fox's nose, above the lips.
const feedingMouth = [145, 229]
const shoulder = [91, 302], elbow = [86, 347], leftPaw = [111, 378]
const toyTarget = [47, 352]
let feedDrop = 0
const ground = 386
const dishGround = ground + 8
const dishSize = 54
const dishCenterAhead = 25
const pose = (t, kind, d) => {
  const greeting = ['greet','wag'].includes(kind) ? Math.sin(Math.PI * Math.min(1,d / 1550)) : 0
  const reaction = Math.sin(Math.PI * Math.min(1, d / 1550))
  const earFlutter = reaction * Math.sin(d / 87)
  const leftEarTouch = ['ears', 'earLeft', 'twitch'].includes(kind) ? earFlutter : 0
  const rightEarTouch = ['ears', 'earRight', 'twitch'].includes(kind) ? earFlutter : 0
  const tailTouch = kind === 'tail' ? reaction : 0
  const bellyTouch = kind === 'belly' ? reaction * Math.sin(d / 136) : 0
  const lookDirection = kind === 'lookLeft' ? -1 : kind === 'lookRight' ? 1 : 0
  const look = lookDirection * Math.sin(Math.PI * Math.min(1,d / 1550)) +
    (kind === 'look' || kind === 'tilt' ? Math.sin(2 * Math.PI * d / 1550) * .45 : 0)
  const food = kind === 'eat'
  const feeding = food ? smooth(110, 600, d) * (1 - smooth(710, 1150, d)) : 0
  const notice = food ? smooth(20, 140, d) * (1 - smooth(155, 360, d)) : 0
  const pet = kind === 'pet' ? Math.sin(Math.PI * Math.min(1, d / 1550)) : 0
  const gaze = kind === 'play' ? smooth(120, 690, d) * (1 - smooth(1330, 1950, d)) : 0
  const still = 1 - Math.max(feeding, gaze * .5)
  const chest = bone(rest, [174, 353], -.12 * feeding + .038 * bellyTouch,
    [-13 * feeding + 2 * bellyTouch, 34 * feeding + Math.sin(t / 740) * 2.0 * still + bellyTouch])
  const head = bone(chest, [150, 259], -.17 * feeding - .06 * notice - .09 * pet - .10 * gaze + .065 * look,
     [-15 * feeding - 3 * notice - 11 * gaze + 4 * look, 85 * feeding + 4 * pet + 15 * gaze])
  head[3] += feedDrop * feeding
  const earA = bone(head, [104, 129], (Math.sin(t / 490 + 1.3) * .026 + .16 * Math.pow(Math.max(0, Math.sin(t / 1350)), 12)) * still + .17 * leftEarTouch)
  const earB = bone(head, [251, 170], (Math.sin(t / 437) * -.025 - .12 * Math.pow(Math.max(0, Math.sin(t / 1700 + 2)), 14)) * still - .15 * rightEarTouch)
  const tail = bone(rest, [226, 343], Math.sin(t / 650) * .07 + Math.sin(d / 100) * (.035 * greeting + .13 * tailTouch))
  const tailTip = bone(tail, [331, 204], Math.sin(t / 580 - 1.4) * .053 + Math.sin(d / 113 - .5) * tailTouch * .11)
  const reach = kind === 'play' ? smooth(480, 970, d) * (1 - smooth(1150, 1680, d)) : 0
  const grip = mix(leftPaw, toyTarget, reach)
  const armStart = mix(shoulder, apply(chest, shoulder), .21)
  const armLength = distance(shoulder, elbow), handLength = distance(elbow, leftPaw)
  const armAim = radians(armStart, grip)
  const span = Math.max(Math.abs(armLength - handLength) + .01, Math.min(armLength + handLength - .01, distance(armStart, grip)))
  const limbAngle = armAim + Math.acos((span * span + armLength * armLength - handLength * handLength) / (2 * span * armLength))
  const joint = [armStart[0] + Math.cos(limbAngle) * armLength, armStart[1] + Math.sin(limbAngle) * armLength]
  const arm = mat(shoulder, armStart, limbAngle - radians(shoulder, elbow))
  const paw = mat(elbow, joint, radians(joint, grip) - radians(elbow, leftPaw))
  return { rig: [rest, chest, head, earA, earB, tail, tailTip, arm, paw], grip, feeding, pet }
}

const startingReach = apply(pose(0, 'eat', mealTiming.contact).rig[2], feedingMouth)
const foodTarget = [startingReach[0], dishGround - 27]
feedDrop = foodTarget[1] - startingReach[1]

const vertices = [], indices = [], grid = 35
for (let row = 0; row <= grid; row++) for (let col = 0; col <= grid; col++) {
  const x = col * 420 / grid, y = row * 420 / grid
  const tail = smooth(239, 282, x) * (1 - smooth(87, 151, y) * (1 - smooth(273, 298, x)))
  const tip = 1 - smooth(128, 300, y)
  const front = 1 - tail
  const face = (1 - smooth(235 + Math.max(0, 141 - x) * .20, 301, y)) * front
  const left = (1 - smooth(108, 163, x)) * (1 - smooth(112, 151, y))
  const rightRidge = 115 - Math.max(0, x - 210) * .59
  const right = smooth(199, 235, x) * (1 - smooth(272, 305, x)) * smooth(rightRidge - 16, rightRidge + 28, y) *
    (1 - smooth(144 + Math.max(0, 264 - x) * .48, 190, y))
  const moveArm = smooth(277, 326, y) * (1 - smooth(125, 149, x)) * smooth(38, 64, x) * front
  const hand = smooth(327, 361, y)
  const fixedPaw = smooth(314, 369, y) * (1 - moveArm) * (1 - tail)
  const middle = (1 - face) * front * (1 - moveArm) * (1 - fixedPaw)
  const weight = list => {
    const total = list.reduce((a,b) => a+b, 0)
    return list.map(value => value / total)
  }
  const bodyWeights = weight([fixedPaw, middle + face, 0, 0, 0, tail * (1 - tip), tail * tip,
    moveArm * (1 - hand), moveArm * hand])
  const headWeights = weight([0, 0, (1 - left) * (1 - right), left, (1 - left) * right, 0, 0, 0, 0])
  vertices.push({x, y, bodyWeights, headWeights})
  if (row < grid && col < grid) {
    const i = row * (grid + 1) + col
    indices.push(i,i+1,i+grid+1,i+1,i+grid+2,i+grid+1)
  }
}
const coordinates = new Float32Array(vertices.flatMap(({x,y}) => [x / side, y / side]))
const triangles = new Uint16Array(indices)
const motion = new Set(['idle', 'greet', 'pet', 'ears', 'earLeft', 'earRight', 'belly', 'tail', 'blink', 'twitch', 'wag', 'look', 'lookLeft', 'lookRight', 'tilt', 'feed', 'play'])
export function rigCanPlay(name) { return motion.has(name) }

let textures
async function decodeImage(source) {
  const image = new Image()
  image.src = source
  await image.decode()
  return image
}

function loadTextures() {
  const resources = [torso, headArt, closedEyes, loweredHead, emptyPlate, foodArt, toyArt]
  textures ??= Promise.all(resources.map(decodeImage)).then(images => images.slice(0, 4)).catch(error => {
    textures = undefined
    throw error
  })
  return textures
}

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    throw new Error('The Kitsune shader could not compile')
  }
  return shader
}

function createProgram(gl) {
  const program = gl.createProgram()
  const vertex = compile(gl, gl.VERTEX_SHADER, 'attribute vec2 position, uv; varying vec2 pixel; void main(){pixel=uv;gl_Position=vec4(position,0.,1.);}')
  const fragment = compile(gl, gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec2 pixel;
    uniform sampler2D body, head, lids, feedingHead;
    uniform float blink, lick, upper, low;
    void main() {
      if (upper < 0.5) { gl_FragColor = texture2D(body, pixel); return; }
      vec4 a = texture2D(head, pixel);
      vec4 b = texture2D(lids, pixel);
      a.rgb = mix(a.rgb, b.rgb, b.a * blink);
      vec4 d = texture2D(feedingHead, pixel);
      float alpha = mix(a.a, d.a, low);
      vec3 color = mix(a.rgb * a.a, d.rgb * d.a, low);
      // A small rounded tongue at the lowered muzzle. One pulse per meal.
      vec2 local = pixel * 420.0 - vec2(145.0, 229.0);
      vec2 oval = (local - vec2(0.0, 3.5 * lick)) / vec2(4.0, 1.0 + 4.5 * lick);
      float tongue = (1.0 - smoothstep(.73, 1.0, dot(oval, oval))) * lick * low;
      color = mix(color, vec3(.80, .41, .43), tongue);
      alpha = mix(alpha, 1.0, tongue);
      gl_FragColor = vec4(color / max(.00001, alpha), alpha);
    }`)
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('The Kitsune shader could not link')
  return program
}

export async function createBabyRig(scene, onLoss) {
  const canvas = scene.querySelector('[data-pet-rig]')
  if (!canvas) return null
  const images = await loadTextures()
  if (!scene.isConnected) return null
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  const resources = []
  let program
  const cleanup = () => {
    if (program) gl.deleteProgram(program)
    for (const [remove, resource] of resources) gl[remove](resource)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  const hold = (remove, resource) => {
    resources.push([remove, resource])
    return resource
  }
  try {
    program = createProgram(gl)
    gl.useProgram(program)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const attributes = ['position', 'uv']
    const position = new Float32Array(vertices.length * 2)
    const positionBuffer = hold('deleteBuffer', gl.createBuffer())
    const coordBuffer = hold('deleteBuffer', gl.createBuffer())
    const indexBuffer = hold('deleteBuffer', gl.createBuffer())
    for (const [i, buffer] of [positionBuffer, coordBuffer].entries()) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, i === 0 ? position.byteLength : coordinates, i === 0 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW)
      const location = gl.getAttribLocation(program, attributes[i])
      gl.enableVertexAttribArray(location)
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    const samplers = ['body', 'head', 'lids', 'feedingHead']
    images.forEach((image, index) => {
      gl.activeTexture(gl.TEXTURE0 + index)
      gl.bindTexture(gl.TEXTURE_2D, hold('deleteTexture', gl.createTexture()))
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.uniform1i(gl.getUniformLocation(program, samplers[index]), index)
    })
    const uniforms = Object.fromEntries(['blink', 'lick', 'upper', 'low'].map(name => [name, gl.getUniformLocation(program, name)]))
    const prop = scene.querySelector('[data-pet-rig-prop]')
    const container = canvas.closest('.pet-body')
    let frame = 0, action, active = false, paused = false, clock = 0, last, lastPose, entered, startingPose
    let closed = false
    const width = project(side, 0)[0] - project(0, 0)[0]

    const place = (image, x, y, size, turn) => {
      const [left, top] = project(x, y)
      if (prop.getAttribute('src') !== image) prop.src = image
      prop.hidden = false
      prop.style.left = left * 100 + '%'
      prop.style.top = top * 100 + '%'
      prop.style.width = (width * size / side) * 100 + '%'
      prop.style.rotate = turn + 'deg'
    }

    function draw(bones, face) {
      let i = 0
      for (const { x, y, bodyWeights, headWeights } of vertices) {
        const weights = face ? headWeights : bodyWeights
        let px = 0, py = 0
        for (let j = 0; j < weights.length; j++) {
          const weight = weights[j]
          if (!weight) continue
          const [c, s, tx, ty] = bones[j]
          px += (c * x - s * y + tx) * weight
          py += (s * x + c * y + ty) * weight
        }
        const [u, v] = project(px, py)
        position[i++] = u * 2 - 1
        position[i++] = 1 - v * 2
      }
      gl.uniform1f(uniforms.upper, face ? 1 : 0)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, position)
      gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0)
    }

    function size() {
      const rect = container.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr)
      if (w && h && (w !== canvas.width || h !== canvas.height)) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }

    function tick(timestamp) {
      frame = 0
      if (!active || paused || closed || !scene.isConnected) return
      if (last !== undefined) clock += timestamp - last
      last = timestamp
      const name = action.name === 'feed' ? 'eat' : action.name
      const fullDuration = name === 'eat' ? mealTiming.duration : name === 'play' ? 2200 : 1550
      const elapsed = clock - entered
      const d = action.duration ? Math.min(fullDuration, elapsed / action.duration * fullDuration) : 0
      const sample = pose(clock, name, d)
      if (startingPose && elapsed < 175) {
        const weight = smooth(0, 175, elapsed)
        sample.rig = sample.rig.map((matrix, i) => mix(startingPose[i], matrix, weight))
      }
      lastPose = sample.rig
      gl.clear(gl.COLOR_BUFFER_BIT)
      const cycle = clock % 4130
      const autoBlink = smooth(3190, 3260, cycle) * (1 - smooth(3320, 3420, cycle))
      const requestedBlink = name === 'blink' ? smooth(120, 220, d) * (1 - smooth(285, 415, d)) : 0
      gl.uniform1f(uniforms.blink, Math.max(autoBlink, requestedBlink))
      gl.uniform1f(uniforms.lick, name === 'eat' ? lickAmount(d) : 0)
      gl.uniform1f(uniforms.low, smooth(.46, .95, sample.feeding))
      draw(sample.rig, false)
      draw(sample.rig, true)

      if (name === 'eat') {
        place(d >= mealTiming.contact ? emptyPlate : foodArt, foodTarget[0] - dishCenterAhead, dishGround, dishSize, 0)
        if (d >= mealTiming.contact && d < mealTiming.contact + 50 && distance(apply(sample.rig[2], feedingMouth), foodTarget) < 2) scene.dataset.petContact = 'mouth'
      } else if (name === 'play') {
        const roll = d < 970 ? 0 : -25 * smooth(970, 1510, d)
        place(toyArt, toyTarget[0] - 23 + roll, ground, 47, roll * 1.2)
        if (d >= 970 && d < 1150 && distance(apply(sample.rig[8], leftPaw), toyTarget) < 2) scene.dataset.petContact = 'paw'
      }
      canvas.hidden = false
      scene.dataset.petRigActive = ''
      frame = requestAnimationFrame(tick)
    }

    function start() {
      if (active && !paused && !closed && !frame) {
        size()
        frame = requestAnimationFrame(tick)
      }
    }

    function stop() {
      active = false
      cancelAnimationFrame(frame)
      frame = 0
      last = undefined
      canvas.hidden = true
      prop.hidden = true
      delete scene.dataset.petRigActive
      delete scene.dataset.petContact
    }

    const resized = typeof ResizeObserver === 'function' ? new ResizeObserver(size) : null
    resized?.observe(container)
    const lost = () => {
      stop()
      onLoss()
    }
    canvas.addEventListener('webglcontextlost', lost)
    return {
      show(move) {
        if (!active || action?.name !== move.name || action.started !== move.started) {
          startingPose = lastPose
          action = move
          entered = clock
          last = undefined
          prop.hidden = true
          delete scene.dataset.petContact
        }
        active = true
        start()
      },
      pause() {
        paused = true
        cancelAnimationFrame(frame)
        frame = 0
        last = undefined
      },
      resume() { paused = false; start() },
      stop,
      destroy() {
        if (closed) return
        closed = true
        stop()
        resized?.disconnect()
        canvas.removeEventListener('webglcontextlost', lost)
        cleanup()
      },
    }
  } catch {
    cleanup()
    return null
  }
}
