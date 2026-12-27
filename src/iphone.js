import * as THREE from 'three'
import { coating, finishModel } from './finishes.js'
import { add, disc, display, instances, mark, ring, slab, surface } from './geometry.js'
import { usbInsert } from './ports.js'

// 毫米。前三项参考 iPhone 17 标准版，局部尺寸按外观图估算。
export const dimensions = {
  height: 149.6, width: 71.5, thickness: 7.95,
  corner: 13.8, bevel: 0.96, bezel: 2.38,
  islandWidth: 20.6, islandHeight: 6.05, islandTop: 4.78,
  cameraInset: 13.65, cameraWidth: 21.15, lensSpacing: 17.65, lensRadius: 8.22,
  cameraRise: 1.48, lensRise: 1.73,
  portWidth: 9.34, portHeight: 3.26, holeRadius: 0.71
}

// 原点位于机身中心，屏幕朝 +Z，顶部朝 +Y。
export function createIPhone18({ wallpaper = null, lens = null, frost = null } = {}) {
  const { width: w, height: h, thickness: t, corner: r, bevel } = dimensions
  const phone = new THREE.Group()
  phone.name = 'iPhone 18 · 概念模型'
  const metal = coating('metal', 0.33, 0.79)
  const edge = coating('edge', 0.18, 0.93)
  const dark = surface(0x10141e, 0.45, 0.45)
  const frame = t - 0.62
  add(phone, slab(w, h, frame, r, bevel, [2]), metal, 0, 0, 0).name = '中框'
  bottom(phone, w - 2 * r, frame - 2 * bevel, metal, edge, dark)
  sides(phone, frame, metal, edge, dark)

  const cover = front(phone, dimensions, dark, wallpaper, lens)
  const rear = new THREE.Group()
  rear.position.z = -t / 2
  rear.rotation.y = Math.PI
  phone.add(rear)
  const back = new THREE.MeshPhysicalMaterial({
    name: 'glass', roughness: 0.49, metalness: 0.16,
    clearcoat: 0.42, clearcoatRoughness: 0.31, map: frost
  })
  add(rear, cover, back, 0, 0, -0.31).name = '玻璃背板'
  mark(rear, coating('logo', 0.31, 0.38))
  cameras(rear, metal, edge, dark, lens)
  return finishModel(phone, 'concept')
}

export function front(phone, d, dark, wallpaper = null, lens = null) {
  const { width: w, height: h, thickness: t, corner: r, bezel } = d
  const glass = surface(0x070811, 0.16, 0.1, { envMapIntensity: 0.22 })
  const cover = slab(w - 1.84, h - 1.84, 0.62, r - 0.92, 0.29)
  add(phone, cover, glass, 0, 0, t / 2 - 0.34).name = '前玻璃'
  const panel = slab(w - 2 * bezel, h - 2 * bezel, 0.06, r - bezel, 0.025)
  add(phone, panel, display(wallpaper), 0, 0, t / 2 - 0.03).name = '显示屏'

  const { islandWidth: iw, islandHeight: ih, islandTop } = d
  const y = h / 2 - islandTop - ih / 2
  add(phone, slab(iw, ih, 0.04, ih / 2, 0.018), glass, 0, y, t / 2).name = '灵动岛'
  add(phone, disc(1.23, 0.035), dark, iw / 2 - 3.02, y, t / 2 + 0.015)
  add(phone, disc(0.98, 0.04), surface(0x192242, 0.23, 0.6, { map: lens }), iw / 2 - 3.02, y, t / 2 + 0.03)
  add(phone, slab(d.speaker ?? 11.8, 0.4, 0.15, 0.2, 0.055), dark, 0, h / 2 - 1.12, t / 2 - 0.086)

  return cover
}

function sides(phone, frame, metal, edge, dark) {
  const { width, height, bevel } = dimensions
  const seam = coating('seam', 0.51, 0.23)
  for (const sign of [-1, 1]) {
    const side = new THREE.Group()
    side.rotation.y = sign * Math.PI / 2
    side.position.x = sign * width / 2
    phone.add(side)
    for (const y of [-1, 1]) {
      add(side, slab(frame - 2 * bevel + 0.25, 1, 0.08, 0.12, 0.03), seam,
        0, y * (height / 2 - (y > 0 ? 19.5 : 16.7)), -0.021)
    }
    const keys = sign < 0 ? [[40.8, 6.95], [26.55, 11.25], [12.28, 11.25]]
      : [[19.55, 17.65], [-47.1, 16.35]]
    for (const [y, length] of keys) {
      const touch = y < 0
      const w = touch ? 4.15 : 2.78
      add(side, slab(w + 0.34, length + 0.34, 0.13, (w + 0.34) / 2, 0.055), dark, 0, y, -0.032)
      add(side, slab(w, length, touch ? 0.2 : 0.65, w / 2, touch ? 0.09 : 0.22),
        touch ? edge : metal, 0, y, touch ? 0 : 0.17)
      if (touch) {
        add(side, slab(w - 0.46, length - 0.46, 0.14, (w - 0.46) / 2, 0.06),
          coating('seam', 0.22, 0.34), 0, y, 0.055)
      }
    }
  }
}

export function bottom(phone, width, height, metal, edge, dark, d = dimensions) {
  const { portWidth: w, portHeight: h, holeRadius } = d
  const base = new THREE.Group()
  base.position.y = -d.height / 2
  base.rotation.x = Math.PI / 2
  phone.add(base)
  const plate = new THREE.Shape()
  plate.moveTo(-width / 2, -height / 2)
  plate.lineTo(width / 2, -height / 2)
  plate.lineTo(width / 2, height / 2)
  plate.lineTo(-width / 2, height / 2)
  plate.closePath()
  const capsule = (w, h) => new THREE.Shape()
    .absarc((w - h) / 2, 0, h / 2, -Math.PI / 2, Math.PI / 2)
    .absarc((h - w) / 2, 0, h / 2, Math.PI / 2, Math.PI * 1.5)
  plate.holes.push(capsule(w, h))
  const holes = []
  const screw = new THREE.Shape()
  for (let i = 0; i < 40; i++) {
    const angle = i * Math.PI / 20
    const r = 0.265 + 0.062 * Math.cos(5 * angle)
    screw[i ? 'lineTo' : 'moveTo'](r * Math.cos(angle), r * Math.sin(angle))
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < (sign < 0 ? d.leftHoles ?? 3 : 5); i++) {
      const x = sign * (11.5 + 2.24 * i)
      plate.holes.push(new THREE.Path().absarc(x, 0, holeRadius, 0, 2 * Math.PI))
      holes.push({ x, y: 0, z: 0 })
    }
    const x = sign * 6.86
    add(base, disc(0.8, 0.05), dark, x, 0, -0.009)
    add(base, disc(0.68, 0.06), metal, x, 0, 0.003)
    add(base, new THREE.ShapeGeometry(screw), dark, x, 0, 0.04)
  }
  const lip = ring([[holeRadius + 0.11, 0.006], [holeRadius, 0.012], [holeRadius, -0.16]], 48)
  instances(base, lip, edge, holes).name = '底部孔沿'
  const cut = new THREE.ExtrudeGeometry(plate, { depth: 1.3, bevelEnabled: false })
  add(base, cut, [metal, dark], 0, 0, -1.3).name = '底部开孔'
  add(base, new THREE.PlaneGeometry(width, height), dark, 0, 0, -1.31)
  const rim = capsule(w, h)
  rim.holes.push(capsule(w - 0.55, h - 0.55))
  add(base, new THREE.ShapeGeometry(rim), edge, 0, 0, 0.012)
  usbInsert(base)
}

function cameras(rear, metal, edge, dark, lens) {
  const { width, height, cameraInset, cameraWidth: w, lensSpacing: gap,
    cameraRise: rise, lensRadius: r, lensRise } = dimensions
  const x = cameraInset - width / 2
  const y = height / 2 - cameraInset - gap / 2
  const bump = new THREE.MeshPhysicalMaterial({
    name: 'mount', metalness: 0.33, roughness: 0.35, clearcoat: 0.45, clearcoatRoughness: 0.2
  })
  add(rear, slab(w, w + gap, rise + 0.5, w / 2, 0.97), bump, x, y, (rise - 0.5) / 2).name = '双摄底座'
  const barrel = surface(0x11131c, 0.35, 0.5)
  const optics = surface(0x080816, 0.14, 0.1, {
    emissive: lens ? 0xffffff : 0x101428, emissiveMap: lens, envMapIntensity: 0.3
  })
  for (const sign of [-1, 1]) {
    const mount = new THREE.Group()
    mount.name = sign === 1 ? '上镜头' : '下镜头'
    mount.position.set(x, y + sign * gap / 2, rise + lensRise)
    rear.add(mount)
    add(mount, disc(r + 0.5, 0.11), barrel, 0, 0, -lensRise + 0.022)
    add(mount, ring([[r + 0.45, -lensRise - 0.02], [r + 0.12, -lensRise + 0.15],
      [r, -lensRise + 0.36], [r, -0.24], [r - 0.08, -0.13]]), metal, 0, 0, 0)
    add(mount, ring([[r - 0.08, -0.13], [r - 0.27, 0], [r - 0.82, 0], [r - 0.97, -0.14]]), edge, 0, 0, 0)
    add(mount, disc(r - 0.93, 0.28), barrel, 0, 0, -0.26)
    add(mount, ring([[r - 1.27, -0.13], [r - 1.51, -0.058], [r - 1.7, -0.13]]), dark, 0, 0, 0)
    add(mount, disc(r - 1.62, 0.09), optics, 0, 0, -0.135).rotation.z = sign * 0.25
  }
  add(rear, disc(0.57, 0.09), dark, x + 6.95, y, rise)
  const flashX = x + 16.75
  add(rear, disc(2.98, 0.08), metal, flashX, y, 0.01)
  add(rear, disc(2.77, 0.1), surface(0xf2f2ef, 0.41), flashX, y, 0.06)
  add(rear, disc(2.14, 0.09), surface(0xfce9c9, 0.31), flashX, y, 0.09)
  add(rear, disc(1.39, 0.1), surface(0xfffcf1, 0.18), flashX, y, 0.12)
}
