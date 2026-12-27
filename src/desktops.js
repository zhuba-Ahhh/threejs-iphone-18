import * as THREE from 'three'
import { coating, finishModel } from './finishes.js'
import { add, disc, display, group, mark, ring, slab, surface } from './geometry.js'
import { grille, panel, rectangle } from './ports.js'
import { satin, texture, themedTexture } from './textures.js'

export const computers = [
  { id: 'macmini', name: 'Mac mini', detail: 'M6 · 银色', width: 127, height: 49.7, foot: 6.06, radius: 20.63,
    front: [['vertical', -36.83], ['vertical', -22.04], ['jack', 36.44]],
    back: [['ac2', -31.87], ['ethernet', -10.27], ['hdmi', 8.69], ['vertical', 23.15], ['vertical', 31.62], ['vertical', 40.19]],
    icons: [['ac', -31.87], ['ethernet', -10.27], ['HDMI', 8.69], ['thunderbolt', 31.62]] },
  { id: 'studio', name: 'Mac Studio', detail: 'M5 Ultra · 银色', width: 197, height: 95, foot: 7.46, radius: 19.84,
    front: [['vertical', -65.38], ['vertical', -50.57], ['sd', -24.24]],
    back: [['vertical', -67.58], ['vertical', -57.96], ['vertical', -48.35], ['vertical', -38.73],
      ['ethernet', -24.46], ['ac3', 0], ['usbA', 20.75], ['usbA', 33.33], ['hdmi', 50.39], ['jack', 67]],
    icons: [['thunderbolt', -53.16], ['ethernet', -24.46], ['usb', 26.94], ['HDMI', 50.39], ['headphones', 67]] }
]

// 端口丝印按毫米绘制，避免系统字体替换符号。
const symbols = {
  ac: 'M-1.4 0 Q-0.7 -0.91 0 0 T1.4 0',
  ethernet: 'M-1.2 -0.89L-1.78 0 -1.2 0.89 M1.2 -0.89L1.78 0 1.2 0.89 M-0.72 0h0.09 M0 0h0.09 M0.72 0h0.09',
  thunderbolt: 'M0 -1.5H0.61L0 -0.22H0.58L-0.4 1.49 -0.38 0.79 -0.03 0.78 0.14 0.21H-0.56Z',
  headphones: 'M-1.15 0.63C-1.89 -1.95 1.89 -1.95 1.15 0.63 M-0.99 0.2l0.19 0.93h-0.28l-0.17 -0.9Z M0.99 0.2l-0.19 0.93h0.28l0.17 -0.9Z',
  usb: 'M0 1.2V-1.34L-0.19 -1H0.19L0 -1.34 M0 0.66L-0.78 0V-0.67 M0 0.25L0.72 -0.28V-0.71h0.27v0.28h-0.43v-0.28Z M0 1.2a0.19 0.19 0 1 0 0.01 0 M-0.78 -0.67a0.16 0.16 0 1 0 0.01 0'
}

function print(parent, w, h, entries, y, z) {
  const map = texture(Math.ceil(w * 16), Math.ceil(h * 16), ctx => {
    ctx.scale(16, 16)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = ctx.strokeStyle = '#303034'
    ctx.lineWidth = 0.22
    ctx.lineJoin = ctx.lineCap = 'round'
    for (const [label, x] of entries) {
      ctx.save()
      ctx.translate(w / 2 + x, h / 2)
      if (symbols[label]) {
        const path = new Path2D(symbols[label])
        ctx.stroke(path)
        if (label === 'thunderbolt') ctx.fill(path)
      } else {
        ctx.font = (label === 'HDMI' ? 2.45 : h * 0.69) + 'px Arial'
        ctx.fillText(label, 0, 0)
      }
      ctx.restore()
    }
  })
  add(parent, new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false
  }), 0, y, z)
}

function power(parent, x, y, z, metal, dark) {
  const key = group(parent, x, y, z)
  add(key, disc(4.6, 0.21), dark, 0, 0, 0)
  add(key, disc(4.34, 0.24), metal, 0, 0, 0.03).name = '电源键'
  const icon = add(key, new THREE.TorusGeometry(1.76, 0.2, 8, 42, 5.02), dark, 0, 0, 0.16)
  icon.rotation.z = 2.2
  add(key, slab(0.42, 1.97, 0.24, 0.2, 0.1), dark, 0, 1.32, 0.2)
  return key
}

function base(body, d, maps, metal, dark) {
  const studio = d.id === 'studio'
  const foot = group(body)
  foot.rotation.x = -Math.PI / 2
  const height = d.foot
  const r = studio ? 74.3 : 46.7
  const rise = studio ? 10.8 : 7.3
  const rim = surface(0x25262b, 0.55, 0.25)
  add(foot, disc(r, height), rim, 0, 0, height / 2).name = '底座'
  add(foot, ring([[r - 3.2, 0], [r, 0.32], [r + rise, height], [r + rise, height + 0.1]]),
    studio ? metal : dark, 0, 0, 0)
  const n = studio ? 348 : 112, rows = studio ? 9 : 1
  const slots = new THREE.InstancedMesh(studio
    ? new THREE.CircleGeometry(0.48, 10)
    : new THREE.BoxGeometry(0.97, 9.42, 0.26), studio ? dark : rim, n * rows)
  const slot = new THREE.Object3D()
  for (let j = 0; j < rows; j++) {
    const t = (j + 0.5) / rows
    const radius = r + rise * t + (studio ? 0.12 : 0.025)
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * (i + 0.5 * (j % 2)) / n
      slot.position.set(radius * Math.sin(a), -radius * Math.cos(a), 0.32 + (height - 0.32) * t)
      slot.rotation.set(Math.PI - Math.atan((height - 0.32) / rise), 0, a, 'ZXY')
      slot.updateMatrix()
      slots.setMatrixAt(j * n + i, slot.matrix)
    }
  }
  foot.add(slots)
  const underside = group(body, 0, 0.005)
  underside.rotation.x = Math.PI / 2
  if (maps) print(underside, r * 1.5, 10.1, [[d.name, 0]], 0, 0.038)
  if (!studio) power(underside, -49.9, -49.9, -height, metal, dark)
}

export function createDesktop(d, maps = false) {
  const { width: w, height: h, foot, radius } = d
  const studio = d.id === 'studio'
  const body = new THREE.Group()
  const metal = surface(0xe4e5e8, 0.47, 0.58, { envMapIntensity: 0.84, roughnessMap: maps ? satin() : null })
  const dark = surface(0x090a0c, 0.62, 0.17, { envMapIntensity: 0.15 })
  const mid = (foot + h) / 2
  const bevel = 0.66
  const shell = add(body, slab(w, w, h - foot, radius, bevel, [0,2]), metal, 0, mid, 0)
  shell.rotation.x = -Math.PI / 2
  shell.name = '机壳'
  const top = group(body, 0, h)
  top.rotation.x = -Math.PI / 2
  mark(top, surface(0x17171c, 0.15, 0.75, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 }),
    studio ? 61.8 : 39.36, 0, 0)
  const front = group(body, 0, mid, w / 2)
  const back = group(body, 0, mid, -w / 2)
  back.rotation.y = Math.PI
  const y = (studio ? 23.26 : 21.88) - mid
  for (const [side, ports] of [[front, d.front], [back, d.back]]) {
    panel(side, w - 2 * radius, h - foot - bevel * 2, metal, ports.map(([type, x]) => [type, x, y]))
  }
  add(front, disc(studio ? 1.48 : 0.88, 0.1), new THREE.MeshBasicMaterial({ color: 0xfaffff }),
    studio ? 65.96 : 24.37, y, 0).name = '状态灯'
  if (maps) print(back, w - radius * 2, 5.97, d.icons, y + (studio ? 11.5 : 9.02), 0.062)
  if (studio) {
    power(back, 80.54, y, -0.072, metal, dark).rotation.y = 0.136
    // 背部两端的网孔沿铝壳圆角收进去，避免斜视时悬在空中。
    const vents = grille(back, 95, 31, 1.807, 0.74, -0.43, 65.27 - mid, 0.059, true)
    const m = new THREE.Matrix4()
    for (let i = 0; i < vents.count; i++) {
      vents.getMatrixAt(i, m)
      const x = m.elements[12], y = m.elements[13], u = (Math.abs(x - 0.43) - w / 2 + radius) / radius
      if (u <= 0) continue
      const z = radius * ((1 - u ** 2.44) ** 0.41 - 1)
      m.makeRotationY(Math.sign(x) * u ** 1.44).setPosition(x, y, z)
      vents.setMatrixAt(i, m)
    }
  }
  base(body, d, maps, metal, dark)
  return body
}

export const imac = {
  id: 'imac', name: 'iMac 24 英寸', detail: 'M6 · 四个雷雳端口',
  width: 547, height: 461, depth: 147, stand: 130, displayHeight: 375.8, thickness: 11.5
}

function glassWallpaper() {
  return themedTexture(2400, 1350, (ctx, { screen }) => {
    ctx.scale(1.25, 1.25)
    ctx.fillStyle = screen[1]
    ctx.fillRect(0, 0, 1920, 1080)
    ctx.transform(1, 0, -0.18, 1, 0, 0)
    for (let i = 0; i < 11; i++) {
      const x = i * 217 - 54
      const gradient = ctx.createLinearGradient(x, 0, x + 257, 0)
      screen.forEach((color, j) => gradient.addColorStop([0, 0.12, 0.5, 0.91, 1][j], color))
      ctx.fillStyle = gradient
      const cut = [275, -20, 1240, 1040, -90, 360, 1115, -100, 499, 912, 1010][i]
      for (const [y, h] of [[-378, cut + 378], [cut, 1570 - cut]]) {
        ctx.beginPath()
        ctx.roundRect(x, y, 250, h, 122)
        ctx.fill()
      }
    }
    ctx.setTransform(1.25, 0, 0, 1.25, 0, 0)
    const light = ctx.createLinearGradient(248, 0, 1660, 1080)
    light.addColorStop(0, '#ffffff67')
    light.addColorStop(0.63, screen[4] + '1f')
    light.addColorStop(1, screen[1] + '6b')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 1920, 1080)
  })
}

export function createIMac(d, maps = false) {
  const { width: w, height, depth, stand, displayHeight: h, thickness: t } = d
  const body = new THREE.Group()
  const shell = coating('metal', 0.47, 0.6, { roughnessMap: maps ? satin() : null })
  const light = coating('light', 0.51, 0.56, { envMapIntensity: 0.56 })
  const white = surface(0xfafafa, 0.41, 0.1, { envMapIntensity: 0.65 })
  const dark = surface(0x0f1720, 0.36, 0.42, { envMapIntensity: 0.18 })
  const steel = surface(0x9698a1, 0.26, 0.87)
  const screen = group(body)
  screen.rotation.x = -THREE.MathUtils.degToRad(8)
  const r = 7.63, b = 1.05
  add(screen, slab(w, h, t, r, b, [1,4]), shell, 0, 0, 0).name = '一体机外壳'
  const left = group(screen, -w / 2)
  left.rotation.y = -Math.PI / 2
  left.rotation.z = Math.PI / 2
  panel(left, h - 2 * r, t - 2 * b, shell, [['jack', -h / 2 + 19.43]])
  const rear = group(screen, 0, 0, -t / 2)
  rear.rotation.y = Math.PI
  const io = [-192.7, -177.5, -162.3, -147.1].map(x => ['vertical', x, 27.4 - h / 2])
  panel(rear, w - 2 * b, h - 2 * b, shell, [...io, ['inlet', 0, 26.9 - h / 2]], 5.6)
  mark(rear, coating('light', 0.39, 0.28), 86.5, 46.7, 0.092)
  power(rear, 244.6, 27.4 - h / 2, 0.07, shell, dark).scale.setScalar(1.36)
  const front = t / 2, chin = 54.98
  add(screen, slab(w - 1.35, h - 1.37, 0.5, r - 0.64, 0.2), light, 0, 0, front - 0.07).name = '下巴'
  add(screen, slab(w - 1.39, h - chin - 1.04, 0.5, r - 0.67, 0.2), white, 0, chin / 2, front)
  add(screen, slab(522.33, 294.24, 0.29, 1.07, 0.13), dark, 0, chin / 2, front + 0.194)
  add(screen, new THREE.PlaneGeometry(521.1, 293.1),
    display(maps ? glassWallpaper() : null), 0, chin / 2, front + 0.42).name = '显示屏'
  add(screen, disc(3.11, 0.26), dark, 0, h / 2 - 7.4, front + 0.31)
  add(screen, disc(1.75, 0.32), steel, 0, h / 2 - 7.4, front + 0.35)
  screen.position.y = height - new THREE.Box3().setFromObject(screen, true).max.y

  const foot = group(body)
  foot.rotation.x = -Math.PI / 2
  add(foot, slab(stand, depth, 6.25, 6.72, 1.45), light, 0, 0, 3.87).name = '支架底板'
  for (const x of [-57.7, 57.7]) add(foot, slab(9, 132, 0.86, 3.1, 0.34), steel, x, 0, 0.43)
  const support = rectangle(0, 0, stand - 1.58, 183, 2.5)
  support.holes.push(rectangle(0, 18.3, 28.2, 50.5, 14.1))
  const plate = new THREE.ExtrudeGeometry(support,
    { depth: 4.96, bevelThickness: 0.83, bevelSize: 0.79, bevelSegments: 5, curveSegments: 12 })
  plate.translate(0, 0, -2.48)
  const neck = add(body, plate, light, 0, 95, -22.12)
  neck.rotation.x = 0.236
  neck.name = '带走线孔的支架'
  const hinge = group(body, 0, 183.3, -0.93)
  hinge.rotation.y = Math.PI / 2
  add(hinge, disc(7.79, stand), light, 0, 0, 0)
  for (const side of [-1,1]) add(hinge, disc(6.18, 0.82), steel, 0, 0, side * stand / 2)
  return finishModel(body, d.id)
}
