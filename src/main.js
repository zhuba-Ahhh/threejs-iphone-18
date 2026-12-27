import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { products, createProduct } from './products.js'
import { finishes } from './finishes.js'
import { thumbnail } from './thumbnails.js'
import { texture } from './textures.js'

const canvas = document.querySelector('canvas')
const shadow = document.querySelector('#shadow')
const buttons = document.querySelectorAll('nav button')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
const scene = new THREE.Scene()
const room = new RoomEnvironment()
// 两侧的窄灯带在铝框上形成随视角变化的高光。
for (const side of [-1, 1]) {
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, side < 0 ? 3.2 : 1.05, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.9, 4.06, 4.2) }))
  strip.position.set(side * 8, 1.7, 0)
  strip.rotation.x = side * 0.32
  room.add(strip)
}
// 斜置柔光板只进入环境贴图，息屏后玻璃上的亮带随观察方向滑动。
const softbox = texture(128, 2, ctx => {
  const falloff = ctx.createLinearGradient(0, 0, 128, 0)
  falloff.addColorStop(0, '#37383b')
  falloff.addColorStop(0.76, '#fff')
  falloff.addColorStop(1, '#34363b')
  ctx.fillStyle = falloff
  ctx.fillRect(0, 0, 128, 2)
})
const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 9),
  new THREE.MeshBasicMaterial({ map: softbox, color: new THREE.Color(2.4, 2.54, 2.7) }))
panel.position.set(-1.6, 0.35, 4.2)
panel.lookAt(0, 0, 0)
panel.rotateZ(-0.54)
room.add(panel)
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(room, 0.025).texture
scene.environmentIntensity = 1.04
room.dispose()
softbox.dispose()
pmrem.dispose()
const key = new THREE.DirectionalLight(0xfffaff, 1.15)
key.position.set(-4, 6, 3)
const fill = new THREE.DirectionalLight(0xf5f8ff, 1.75)
fill.position.set(1.5, 5, -5)
const rim = new THREE.PointLight(0xfffcf8)
scene.add(key, fill, rim)
const model = new THREE.Group()
scene.add(model)
const camera = new THREE.PerspectiveCamera(23, 1, 1, 8000)
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 8000)
const transition = new THREE.PerspectiveCamera()
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let alignment = 0, releaseEnd
const views = [null, [0, 0, 0], [Math.PI, 0, 0], [Math.PI / 2, 0, 0]]
let product = products[0]
const lid = document.querySelector('#lid')
const actions = document.querySelector('#actions')
const angle = document.querySelector('#angle')
const tilt = document.querySelector('#tilt')
const power = document.querySelector('#power')
const dial = document.querySelector('#dial')
const strap = document.querySelector('#band')
const buds = document.querySelector('#buds')
const palette = document.querySelector('#palette')
const preferences = new Map()
const savedViews = new Map()
let detail, frame
let closed = false
let body, active, band, off, targetPosition
let computer = false
let distance, frameWidth, frameHeight, size, selected
camera.position.z = 450
let compare = false
const controls = new OrbitControls(camera, canvas)
controls.zoomToCursor = true
controls.rotateSpeed = 0.87
controls.zoomSpeed = 1.15

// 同一帧内的触摸、滚轮和相机更新只绘制最后一个位置。
let pending
function requestRender() {
  pending ??= requestAnimationFrame(render)
}

// 阴影跟随机身下沿的投影，水平观察顶部或底部时淡出。
const foot = new THREE.Vector3()
function render(now) {
  pending = null
  if (!camera.view) return
  if (selected === -1 && alignment > 0 && !animation) {
    alignment = THREE.MathUtils.clamp((releaseEnd - now) / 160, 0, alignment)
    if (alignment > 0) requestRender()
  }
  active = camera
  if (alignment > 0) camera.updateMatrixWorld()
  if (alignment === 1) {
    ortho.position.copy(camera.position)
    ortho.quaternion.copy(camera.quaternion)
    active = ortho
  } else if (alignment > 0) {
    // 同步拉远镜头和增加焦距，保持中心平面大小，避免切入正交时轮廓跳变。
    const zoom = 1 / (1 - 0.995 * alignment)
    const shift = controls.getDistance() * (zoom - 1)
    transition.copy(camera)
    transition.translateZ(shift)
    transition.zoom = zoom
    transition.near += shift
    transition.far += shift
    transition.updateProjectionMatrix()
    active = transition
  }
  renderer.render(scene, active)
  document.body.classList.toggle('close-up', controls.getDistance() < distance * 0.9)
  const { width: w, height: h } = camera.view
  const pixelsPerMm = h * camera.projectionMatrix.elements[5] / (2 * controls.getDistance())
  const extent = size.x * (computer ? 0.13 : 0.33)
  let lowest = 0, center = 0
  for (const x of [-extent, extent]) {
    foot.set(x, -size.y / 2, size.z * (computer ? 0.15 : 0.28)).applyMatrix4(model.matrixWorld).project(active)
    lowest = Math.max(lowest, (1 - foot.y) * h / 2)
    center += (1 + foot.x) * w / 4
  }
  shadow.style.left = `${center}px`
  shadow.style.top = `${lowest + size.y * 0.023 * pixelsPerMm}px`
  const spread = 0.5 * size.x + 0.82 * Math.hypot(size.x * Math.cos(controls.getAzimuthalAngle()), size.z * Math.sin(controls.getAzimuthalAngle()))
  const stand = product.id === 'imac'
  shadow.style.aspectRatio = stand ? 5 : computer ? 4.1 : 7.5
  shadow.style.width = `${spread * (stand ? 0.45 : 1) * pixelsPerMm}px`
  shadow.style.opacity = Math.sin(controls.getPolarAngle()) ** 4
}

function resize() {
  const { width, height, left, top } = canvas.parentElement.getBoundingClientRect()
  const w = canvas.clientWidth, h = canvas.clientHeight
  if (!w || !h || width <= 0 || height <= 0) return
  const ratio = Math.min(Math.max(window.devicePixelRatio, 1.5), 2, Math.sqrt(4000000 / (w * h)))
  if (w !== camera.view?.width || h !== camera.view?.height || ratio !== renderer.getPixelRatio()) {
    renderer.setDrawingBufferSize(w, h, ratio)
  }
  frame = Math.max(frameHeight, frameWidth * height / width)
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(frame / (2 * distance)))
  // 默认取景避开工具栏，放大后仍可绘制到窗口边缘。
  camera.setViewOffset(width, height, -left, -top, w, h)
  ortho.top = frame / 2
  ortho.bottom = -frame / 2
  ortho.right = frame * width / height / 2
  ortho.left = -ortho.right
  ortho.setViewOffset(width, height, -left, -top, w, h)
  if (selected === 4) showView(4, true)
  else requestRender()
}

let animation
function alignmentFor(index) {
  return (index > 0 && index < 4) || (compare && index === 0) ? 1 : 0
}

function select(index) {
  selected = index
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
}

// 特写的目标点和取景范围以毫米表示，屏幕比例变化时仍保留同一处细节。
function closeUp(d) {
  const { x: w, y: h, z: depth } = size
  const at = (label, yaw, tilt, x, y, z, width, height) =>
    ({ label, view: [yaw, tilt, 0], target: new THREE.Vector3(x, y, z), width, height })
  if (compare) return at('镜头', Math.PI, -0.06, 0, h / 2 - 28, -5, w * 1.15, 77)
  if (d.family === 'iPhone') return at('镜头', 3.48, -0.13, 0, h / 2 - 25, -5, w * 1.12, 73)
  if (d.family === 'iPad') return at('镜头', 3.58, -0.2, w / 2 - 22, h / 2 - 22, -4, 80, 80)
  if (d.family === 'Apple Watch') return at('表冠',0.97,-0.18,w/2-4,5,depth/2-6,35,35)
  if (d.id === 'podsmax') return at('旋钮',1.28,-0.245,75,0,10,48,31)
  if (d.bud) return closed ? at('接口',0,1.37,0,-h/2,0,w*1.02,32)
    : at('耳机',-0.07,-0.03,0,h/2-17,0,w*1.06,41)
  if (body.angle < 60) return at('接口', -1.39, -0.14, -w / 2, body.position.y + 8, body.position.z - d.depth / 2 + 54, 121, 65)
  if (d.family === 'MacBook Pro') return at('键盘', -0.055, -1.33, 0, -h / 2 + d.height, 0, 316, 167)
  if (d.id === 'imac') return at('接口', 3.51, -0.08, 162, -116, 7, 221, 148)
  return at('接口', 3.3, -0.08, 0, 23 - h / 2, -depth / 2, w * 1.04, h * 0.82)
}

function showView(index, immediate = false, hit) {
  if (!immediate && !hit && index === selected) return
  cancelAnimationFrame(animation)
  select(index)
  const focus = index === 4
  const target = controls.target.clone()
  const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target))
  const fromRoll = model.rotation.z
  const [azimuth, tilt, roll] = hit ? [from.theta, from.phi - Math.PI / 2, fromRoll] : focus ? detail.view : views[index]
  const end = hit ?? (focus ? detail.target : new THREE.Vector3())
  const zoom = hit ? from.radius / distance * 0.4 : focus ? Math.max(detail.height, detail.width / camera.aspect) / frame : 1
  const fromAlignment = alignment
  const delta = azimuth - from.theta
  const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
  const start = performance.now()
  const reduced = immediate || reduceMotion.matches
  function move(now) {
    const t = reduced ? 1 : THREE.MathUtils.smootherstep(now - start, 0, 560)
    controls.target.lerpVectors(target, end, t)
    camera.position.setFromSphericalCoords(
      THREE.MathUtils.lerp(from.radius, distance * Math.min(zoom, 1), t),
      THREE.MathUtils.lerp(from.phi, Math.PI / 2 + tilt, t),
      from.theta + turn * t).add(controls.target)
    model.rotation.z = THREE.MathUtils.lerp(fromRoll, roll, t)
    alignment = THREE.MathUtils.lerp(fromAlignment, alignmentFor(index), t)
    animation = t < 1 ? requestAnimationFrame(move) : null
    controls.update()
    requestRender()
  }
  if (reduced) move(start)
  else animation = requestAnimationFrame(move)
}

function manualView() {
  if (selected === -1 && !animation) return
  cancelAnimationFrame(animation)
  animation = null
  if (reduceMotion.matches) alignment = 0
  releaseEnd = performance.now() + 160 * alignment
  select(-1)
}

// 轨道控制器收到按下事件时还不能判断用户会点选还是拖动。
let interacting = false
controls.addEventListener('start', () => { interacting = true })
controls.addEventListener('end', () => { interacting = false })
controls.addEventListener('change', () => {
  if (interacting) manualView()
  requestRender()
})
canvas.addEventListener('keydown', event => {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
  switch (event.key) {
    case 'ArrowLeft': s.theta += 0.12; break
    case 'ArrowRight': s.theta -= 0.12; break
    case 'ArrowUp': s.phi += 0.12; break
    case 'ArrowDown': s.phi -= 0.12; break
    case '+': case '=': s.radius /= 1.1; break
    case '-': s.radius *= 1.1; break
    default: return
  }
  event.preventDefault()
  manualView()
  camera.position.setFromSpherical(s.makeSafe()).add(controls.target)
  controls.update()
})
buttons.forEach((button, i) => button.addEventListener('click', () => showView(i)))
document.querySelector('#reset').addEventListener('click', () => showView(0))

function addPalette(device, id, prefix = '') {
  if (!finishes[id]) return
  const last = preferences.get(id)
  if (last && last !== device.finish) device.setFinish(last)
  const field = document.createElement('fieldset')
  const legend = document.createElement('legend')
  legend.textContent = prefix + device.finish
  field.append(legend)
  const hex = n => '#' + n.toString(16).padStart(6, '0')
  for (const color of finishes[id]) {
    const radio = document.createElement('input')
    radio.type = 'radio'
    radio.name = id
    radio.value = radio.title = color.name
    radio.setAttribute('aria-label', color.name)
    radio.checked = color.name === device.finish
    radio.style.setProperty('--finish', hex(color.metal))
    if (color.light) radio.style.setProperty('--face', hex(color.light))
    radio.addEventListener('change', () => {
      device.setFinish(color.name)
      preferences.set(id, color.name)
      if (device.detail) document.querySelector('#detail').textContent = device.detail
      legend.textContent = prefix + color.name
      requestRender()
    })
    field.append(radio)
  }
  palette.append(field)
}

// 只保存视角数据。按取景距离归一化，方便在相似机型间沿用角度和缩放。
function currentView() {
  return {
    selected, closed, band, off, face: body.face, position: targetPosition, roll: model.rotation.z,
    eye: camera.position.clone().sub(controls.target).divideScalar(distance),
    target: controls.target.clone().divideScalar(distance)
  }
}

function loadProduct(view) {
  cancelAnimationFrame(animation)
  animation = null
  stopMotion()
  pointer = null
  const resources = new Set()
  model.traverse(node => {
    if (!node.isMesh) return
    if (node.isInstancedMesh) resources.add(node)
    resources.add(node.geometry)
    for (const mat of [node.material].flat()) {
      resources.add(mat)
      if (mat.map) resources.add(mat.map)
      if (mat.emissiveMap) resources.add(mat.emissiveMap)
      if (mat.roughnessMap) resources.add(mat.roughnessMap)
    }
  })
  model.clear()
  for (const resource of resources) resource.dispose()
  computer = product.family === 'Mac'
  const book = product.family === 'MacBook Pro'
  document.body.classList.toggle('wide', computer || book || !!product.bud || product.id === 'pair')
  // 水平的金属大面会正对上方柔光箱，降低直射光以保留反射层次。
  const flat = book || (computer && product.id !== 'imac')
  const watch = product.family === 'Apple Watch'
  const wearable = watch || product.family === 'AirPods'
  renderer.toneMapping = product.bud || watch || computer ? THREE.NeutralToneMapping : THREE.NoToneMapping
  scene.environmentIntensity = wearable ? 0.72 : 1.04
  key.intensity = flat || wearable ? 0.63 : 1.15
  fill.intensity = flat || wearable ? 0.48 : 1.75
  compare = product.id === 'pair'
  band = view?.band ?? 0
  off = view?.off ?? false
  body = createProduct(product, true, closed, band)
  targetPosition = view?.position ?? body.angle ?? body.pose
  if (book) {
    body.setAngle(targetPosition)
    showAngle()
  }
  if (product.bud) body.setPose(targetPosition)
  if (watch && view?.face) body.setFace(view.face)
  angle.hidden = !book
  lid.hidden = !book && !watch && !product.bud
  power.hidden = !['iPhone', 'iPad'].includes(product.family) && product.id !== 'imac'
  power.title = product.family === 'iPhone' ? '按下侧边按钮' : '切换屏幕'
  dial.hidden = strap.hidden = !watch
  actions.hidden = lid.hidden && power.hidden
  actions.classList.toggle('single', !power.hidden)
  if (!power.hidden) setScreen(off ? 0 : 1)
  updateActions()
  palette.replaceChildren()
  if (compare) {
    addPalette(body.children[0], 'pro', 'Pro · ')
    addPalette(body.children[1], 'max', 'Pro Max · ')
  } else addPalette(body, product.id)
  body.traverse(({ material }) => {
    if (material?.envMapIntensity < 1) material.envMap = scene.environment
  })
  centerBody()
  model.add(body)
  document.querySelector('#name').textContent = product.name
  document.querySelector('#detail').textContent = body.detail || product.detail
  document.title = product.name
  const span = product.bud ? product.width * 1.22 : book ? product.width : Math.max(size.x, size.y, size.z)
  if (product.id === 'podsmax') {
    rim.position.set(size.x, 0.24 * size.y, 0.55 * size.z)
    rim.intensity = span ** 2 * 0.74
  } else if (product.family === 'iPhone') {
    rim.position.set(0.75 * size.x, 0.64 * size.y, -0.4 * span)
    rim.intensity = span ** 2 * (compare ? 0.055 : 0.095)
  } else {
    rim.position.set(-0.55 * size.x, 0.67 * size.y, -span)
    rim.intensity = span ** 2 * (product.family === 'iPad' || product.id === 'imac' ? 0.95 : 0.21)
  }
  distance = span * 3.15
  // 将深度精度留给相隔不到 0.1 毫米的玻璃、刻线和金属表面。
  camera.near = span * 0.2
  camera.far = span * 8
  detail = closeUp(product)
  document.querySelector('#focus').textContent = detail.label
  controls.minDistance = distance * 0.24
  controls.maxDistance = distance * 1.65
  if (['studio', 'macmini'].includes(product.id)) {
    frameWidth = span * 1.58
    frameHeight = span * 1.33
  }
  if (watch && !closed) {
    frameWidth = Math.max(size.z * 1.24, size.x * 1.67)
    frameHeight = size.y * 1.32
  }
  select(view?.selected ?? 0)
  alignment = alignmentFor(selected)
  if (selected === -1) {
    model.rotation.z = view.roll
    controls.target.copy(view.target).multiplyScalar(distance)
    camera.position.copy(view.eye).multiplyScalar(distance).add(controls.target)
  } else {
    // 特写在 resize 中按当前窗口和新机身的细节位置重新取景。
    const [azimuth, tilt, roll] = views[selected] ?? views[0]
    model.rotation.z = roll
    controls.target.set(0, 0, 0)
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 + tilt, azimuth)
  }
  controls.update()
  resize()
}

const trigger = document.querySelector('#model')
const picker = document.querySelector('#picker')
const tabs = [...picker.querySelectorAll('[role=tab]')]
const choices = document.querySelector('#choices')
const choice = document.querySelector('#choice').content.firstElementChild
const familyOf = d => d.family === 'MacBook Pro' ? 'Mac' : d.family
const shapeOf = d => ['pair', 'imac', 'podsmax'].includes(d.id) ? d.id : d.family
const steps = document.querySelectorAll('#stepper button')

function switchProduct(next, quick = false) {
  if (next === product) return
  const current = currentView()
  savedViews.set(product.id, current)
  const inherit = quick && shapeOf(product) === shapeOf(next)
  const view = savedViews.get(next.id) ?? (inherit ? current : undefined)
  product = next
  closed = view?.closed ?? false
  loadProduct(view)
  updateSteps()
}

function updateSteps() {
  const family = products.filter(d => familyOf(d) === familyOf(product))
  const index = family.indexOf(product)
  steps.forEach((button, i) => {
    const next = family[(index + (i ? 1 : -1) + family.length) % family.length]
    button.title = [i ? '下一款' : '上一款', next.name, next.detail].join(' · ')
    button.setAttribute('aria-label', button.title)
    button.onclick = () => switchProduct(next, true)
  })
}

document.addEventListener('keydown', event => {
  if (picker.open || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
  if (event.key !== 'PageUp' && event.key !== 'PageDown') return
  event.preventDefault()
  if (!event.repeat) steps[event.key === 'PageUp' ? 0 : 1].click()
})

function showFamily(tab) {
  for (const item of tabs) {
    item.setAttribute('aria-selected', item === tab)
    item.tabIndex = item === tab ? 0 : -1
  }
  choices.setAttribute('aria-labelledby', tab.id)
  choices.replaceChildren()
  for (const d of products) {
    if (familyOf(d) !== tab.value) continue
    const button = choice.cloneNode(true)
    button.value = d.id
    const folded = d === product ? closed : savedViews.get(d.id)?.closed
    button.querySelector('img').src = thumbnail(d.id, preferences, folded)
    button.querySelector('strong').textContent = d.name
    button.querySelector('small').textContent = d.ceramic
      ? `${d.height} 毫米 · 陶瓷款 ${d.ceramic[1]} 毫米` : d.detail
    if (d === product) button.setAttribute('aria-current', 'true')
    button.addEventListener('click', () => {
      picker.close()
      switchProduct(d)
    })
    choices.append(button)
  }
  choices.scrollTop = 0
  choices.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
}

trigger.addEventListener('click', () => {
  const tab = tabs.find(item => item.value === familyOf(product))
  trigger.setAttribute('aria-expanded', 'true')
  picker.showModal()
  showFamily(tab)
  tab.focus()
})
picker.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'))
picker.addEventListener('click', event => {
  if (event.target === picker) picker.close()
})
document.querySelector('#dismiss').addEventListener('click', () => picker.close())
tabs.forEach(tab => tab.addEventListener('click', () => showFamily(tab)))
picker.addEventListener('keydown', event => {
  const i = tabs.indexOf(event.target)
  const { key } = event
  if (i !== -1 && (key === 'ArrowLeft' || key === 'ArrowRight')) {
    const next = tabs[(i + (key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]
    showFamily(next)
    next.focus()
  } else if (key === 'ArrowDown') {
    if (i !== -1) choices.firstElementChild.focus()
    else if (choices.contains(event.target)) event.target.nextElementSibling?.focus()
  } else if (key === 'ArrowUp' && choices.contains(event.target)) {
    const previous = event.target.previousElementSibling || tabs.find(tab => tab.tabIndex === 0)
    previous.focus()
  } else return
  event.preventDefault()
})
// 转轴运动期间只更新各部件包围盒的角点，避免逐帧扫描顶点和重建材质。
function centerBody() {
  body.position.set(0, 0, 0)
  const box = new THREE.Box3().setFromObject(body, !body.setAngle && !body.setPose)
  size = box.getSize(new THREE.Vector3())
  body.position.copy(box.getCenter(new THREE.Vector3())).negate()
  frameWidth = Math.max(size.x * 1.28, size.y * 0.77)
  frameHeight = size.y * 1.22
  if (product.bud) {
    frameWidth = size.x * 1.39
    frameHeight = size.y * 1.36
  }
  views[0] = product.view
  if (body.setAngle) {
    const t = THREE.MathUtils.smoothstep(body.angle, 0, 91)
    frameWidth = product.width * 1.55
    frameHeight = product.width * (0.97 + 0.37 * t)
    views[0] = [-0.42, -0.86 + 0.5 * t, 0]
  }
}

function updateActions() {
  lid.textContent = body.setFace ? (closed ? '装带' : '拆带') : closed ? (body.setAngle ? '展开' : '开盖') : '合盖'
  if (body.setFace) strap.hidden = closed
  buds.hidden = !product.bud || closed
  buds.textContent = targetPosition === 2 ? '放回' : '取出'
  power.querySelector('span').textContent = off ? '亮屏' : '息屏'
}

let motion, finishMotion
function stopMotion() {
  cancelAnimationFrame(motion)
  finishMotion?.()
  finishMotion = null
}

function animate(duration, draw, finish) {
  stopMotion()
  finishMotion = finish
  const start = performance.now()
  function tick(now) {
    const t = reduceMotion.matches ? 1 : THREE.MathUtils.clamp((now - start) / duration, 0, 1)
    draw(t)
    requestRender()
    if (t < 1) motion = requestAnimationFrame(tick)
    else stopMotion()
  }
  tick(start)
}

function showAngle() {
  tilt.value = Math.round(body.angle)
  angle.querySelector('output').value = tilt.value + '°'
}

function positionBody(value) {
  if (body.setAngle) {
    body.setAngle(value)
    showAngle()
  } else body.setPose(value)
  centerBody()
  detail = closeUp(product)
  document.querySelector('#focus').textContent = detail.label
  if (selected === 0 && body.setAngle) showView(0, true)
  resize()
}

function moveParts(to, immediate = false) {
  const from = body.angle ?? body.pose
  targetPosition = to
  closed = to === 0
  updateActions()
  if (selected === 4) showView(0, true)
  if (immediate) {
    stopMotion()
    positionBody(to)
    return
  }
  animate(body.setPose ? Math.max(340, 440 * Math.abs(to - from)) : 570, t => {
    positionBody(THREE.MathUtils.lerp(from, to, THREE.MathUtils.smootherstep(t, 0, 1)))
  })
}

function setScreen(level) {
  for (const panel of body.getObjectsByProperty('name', '显示屏')) {
    panel.material.emissiveIntensity = level
    panel.material.envMapIntensity = 0.48 - 0.24 * level
  }
}

function press(key) {
  const toggle = !key || key.name === '侧边按钮'
  const keys = key ? [key] : body.getObjectsByProperty('name', '侧边按钮')
  stopMotion()
  const rest = keys.map(k => k.position.z)
  const turn = toggle && !key && selected !== 1
  if (toggle) {
    off = !off
    updateActions()
    if (!key) showView(1)
  }
  if (key?.name === '相机控制') showView(4)
  animate(turn ? 660 : 310, t => {
    keys.forEach((k, i) => {
      k.position.z = rest[i] - (k.name === '相机控制' ? 0.07 : 0.28) * Math.sin(Math.PI * t)
    })
    const brightness = THREE.MathUtils.smoothstep(t, turn ? 0.65 : 0, 1)
    if (toggle) setScreen(off ? 1 - brightness : brightness)
  }, () => {
    keys.forEach((k, i) => { k.position.z = rest[i] })
    if (toggle) setScreen(off ? 0 : 1)
  })
}

function nextFace() {
  const wheel = body.getObjectByName('数码表冠')
  const start = wheel.rotation.z
  body.setFace(body.face + 1)
  animate(330, t => { wheel.rotation.z = start + 0.68 * THREE.MathUtils.smootherstep(t, 0, 1) })
}

lid.addEventListener('click', () => {
  if (body.setFace) {
    const view = currentView()
    view.target.set(0, 0, 0)
    closed = !closed
    loadProduct(view)
  } else moveParts(closed ? (body.setAngle ? 107 : 1) : 0)
})
tilt.addEventListener('input', () => moveParts(tilt.valueAsNumber, true))
buds.addEventListener('click', () => moveParts(targetPosition === 2 ? 1 : 2))
power.addEventListener('click', () => press())
dial.addEventListener('click', nextFace)
strap.addEventListener('click', () => loadProduct({ ...currentView(), band: (band + 1) % 3 }))

// 点击以实际绘制的相机投射。透明键帽标识和隐藏的耳机不拦截点选。
const ray = new THREE.Raycaster()
const sideKeys = ['侧边按钮', '操作按钮', '音量加', '音量减', '相机控制']
let pointer
canvas.addEventListener('pointerdown', event => {
  pointer = null
  if (!active || event.button !== 0 || !event.isPrimary || event.ctrlKey) return
  ray.setFromCamera(new THREE.Vector2(event.clientX / canvas.clientWidth * 2 - 1,
    1 - event.clientY / canvas.clientHeight * 2), active)
  const hit = ray.intersectObject(body).find(({ object }) => {
    for (let node = object; node; node = node.parent) if (!node.visible) return false
    return !object.material.isMeshBasicMaterial || !object.material.transparent
  })
  if (!hit) return
  const pressable = product.family === 'iPhone'
  let key, wheel, cover, ear
  for (let node = hit.object; node; node = node.parent) {
    if (pressable && sideKeys.includes(node.name)) key = node
    if (node.name === '数码表冠') wheel = node
    if (node.name === '上盖') cover = node
    if (node.name === '左耳机' || node.name === '右耳机') ear = node
  }
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, point: hit.point, key, ear,
    wheel, rotation: wheel?.rotation.z, face: body.face, angle: cover && body.angle }
}, true)

canvas.addEventListener('pointermove', event => {
  const p = pointer
  if (!p || p.id !== event.pointerId) return
  const dx = event.clientX - p.x, dy = p.y - event.clientY
  if (!p.dragging) {
    if (Math.hypot(dx, dy) < 5) {
      event.stopImmediatePropagation()
      return
    }
    if (!p.wheel && (p.angle === undefined || Math.abs(dx) > Math.abs(dy))) {
      pointer = null
      return
    }
    p.dragging = true
    interacting = false
    stopMotion()
  }
  event.stopImmediatePropagation()
  if (p.wheel) {
    const delta = dy + dx
    p.wheel.rotation.z = p.rotation + delta * 0.025
    const face = p.face + Math.round(delta / 52)
    if ((face % 3 + 3) % 3 !== body.face) body.setFace(face)
    requestRender()
  } else {
    const degrees = dy * 220 / Math.min(canvas.clientHeight, canvas.clientWidth)
    moveParts(THREE.MathUtils.clamp(Math.round(p.angle + degrees), 0, 135), true)
  }
}, true)
canvas.addEventListener('pointercancel', () => { pointer = null })
canvas.addEventListener('pointerup', event => {
  const p = pointer
  pointer = null
  if (!p || p.id !== event.pointerId || p.dragging || Math.hypot(event.clientX - p.x, event.clientY - p.y) >= 5) return
  interacting = false
  if (p.key) press(p.key)
  else if (p.wheel) nextFace()
  else if (p.ear) moveParts(targetPosition === 2 ? 1 : 2)
  else showView(-1, false, p.point)
})
window.addEventListener('resize', resize)
loadProduct()
updateSteps()
