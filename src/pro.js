import * as THREE from 'three'
import { coating, finishModel } from './finishes.js'
import { add, disc, group, mark, ring, slab, surface } from './geometry.js'
import { bottom, front, sideKey } from './iphone.js'

// 外廓来自国行规格页，其余单位为毫米，按同尺度技术图估计。
const shared = {
  thickness: 8.75, corner: 14.55, roundness: 0.885, bevel: 1.52, bezel: 2.51,
  islandWidth: 15.9, islandHeight: 6.1, islandTop: 4.78, speaker: 25.6,
  portWidth: 9.4, portHeight: 3.3, holeRadius: 0.71, leftHoles: 5,
  inset: 3.98, shelfHeight: 40.32, shelfRise: 1.72, lensRise: 1.96,
  lensX: 14.35, lensY: 14.3, lensSpacing: 19.35, lensOffset: 18.3, lensRadius: 8.07
}
export const phones = [
  { ...shared, id: 'pro', name: 'iPhone 18 Pro', detail: '6.3 英寸',
    width: 71.9, height: 150 },
  { ...shared, id: 'max', name: 'iPhone 18 Pro Max', detail: '6.9 英寸',
    width: 78, height: 163.4 }
]

export function createPro(d, maps = {}) {
  const phone = new THREE.Group()
  phone.name = d.name
  const { width: w, height: h, thickness: t, corner, bevel } = d
  const metal = coating('metal', 0.36, 0.62)
  const trim = coating('metal', 0.21, 0.86)
  const black = surface(0x0a0a10, 0.39, 0.36, { envMapIntensity: 0.33 })
  const chassis = group(phone, 0, 0, -0.155)
  const depth = t - 0.31
  const finish = coating('metal', 0.39, 0.64, { map: maps.shell ?? null, roughnessMap: maps.satin ?? null })
  add(chassis, slab(w, h, depth, corner, bevel, [2], bevel, d.roundness), finish, 0, 0, 0).name = '中框'
  bottom(chassis, w - 2 * corner, depth - 2 * bevel, metal, trim, black, d)
  sides(chassis, d, depth, metal, trim, black)
  front(phone, d, black, maps.wallpaper, maps.lens)
  const rear = group(phone, 0, 0, -t / 2)
  rear.rotation.y = Math.PI
  const pane = new THREE.MeshPhysicalMaterial({
    name: 'glass', map: maps.frost ?? null, metalness: 0.36, roughness: 0.49,
    clearcoat: 0.25, clearcoatRoughness: 0.38, envMapIntensity: 0.75, roughnessMap: maps.satin ?? null
  })
  const inset = 3.65
  const glassHeight = h - 49 - inset
  const y = (inset - 49) / 2
  add(rear, slab(w - 2 * inset + 0.28, glassHeight + 0.28, 0.21, 9.64, 0.09),
    coating('seam', 0.55), 0, y, -0.089)
  add(rear, slab(w - 2 * inset, glassHeight, 0.26, 9.5, 0.12), pane, 0, y, -0.09).name = '玻璃背板'
  mark(rear, coating('logo', 0.23, 0.25, { map: maps.logo ?? null }), 20.5, y + 5.1, 0.055)
  plateau(rear, d, metal, trim, black, maps)
  return finishModel(phone, d.id)
}

function sides(body, d, depth, metal, trim, black) {
  const { width, height, bevel } = d
  const seam = coating('seam', 0.49, 0.31)
  for (const sign of [-1, 1]) {
    const side = group(body, sign * width / 2)
    side.rotation.y = sign * Math.PI / 2
    for (const y of [height / 2 - 15.9, 15.7 - height / 2]) {
      add(side, new THREE.PlaneGeometry(depth - 2 * bevel, 1.16), seam, 0, y, 0.009)
      for (const end of [-1, 1]) {
        const arc = new THREE.CylinderGeometry(bevel + 0.012, bevel + 0.012, 1.16,
          20, 1, true, end === 1 ? 0 : -Math.PI / 2, Math.PI / 2)
        add(side, arc, seam, end * (depth / 2 - bevel), y, -bevel)
      }
      add(side, new THREE.PlaneGeometry(2.3, 1.16), seam,
        sign * (depth / 2 + 0.009), y, -bevel - 1.15).rotation.y = sign * Math.PI / 2
    }
    if (sign < 0) {
      sideKey(side, '操作按钮', height / 2 - 34.3, 2.86, 6.65, metal, black)
      sideKey(side, '音量加', height / 2 - 48.5, 2.86, 10.65, metal, black)
      sideKey(side, '音量减', height / 2 - 62.6, 2.86, 10.65, metal, black)
      const y = 43 - height / 2
      add(side, slab(3.33, 18.42, 0.08, 1.66, 0.035), black, 0, y, -0.026)
      add(side, slab(3.08, 18.17, 0.1, 1.54, 0.045), metal, 0, y, -0.018).name = '卡托'
      add(side, disc(0.48, 0.04), black, 0, y - 7.36, 0.035)
    } else {
      sideKey(side, '侧边按钮', height / 2 - 55.6, 2.86, 17.35, metal, black)
      sideKey(side, '相机控制', 27.7 - height / 2, 4.35, 16.65, trim, black, coating('key', 0.22, 0.45))
    }
  }
}

function plateau(rear, d, metal, trim, dark, maps) {
  const { width, height, inset, shelfHeight, shelfRise, lensSpacing, lensX, lensY } = d
  const y = height / 2 - inset - shelfHeight / 2
  const widthTop = width - 2 * inset
  const shelf = group(rear, 0, y)
  const plate = coating('metal', 0.4, 0.59, { map: maps.plate ?? null, roughnessMap: maps.satin ?? null })
  add(shelf, slab(widthTop, shelfHeight, shelfRise + 0.02, 9.64, 0.33, [4], -1.38),
    plate, 0, 0, (shelfRise - 0.02) / 2).name = '相机平台'
  const x = lensX - width / 2
  const top = height / 2 - lensY - y
  for (const [i, [cx, cy]] of [[x, top], [x, top - lensSpacing], [x + d.lensOffset, 0]].entries()) {
    const mount = group(shelf, cx, cy, shelfRise + d.lensRise)
    mount.name = ['超广角', '主摄', '长焦'][i]
    camera(mount, d, i, metal, trim, maps.lens)
  }
  const edgeX = width / 2 - 13.6
  const flash = group(shelf, edgeX, 10.2, shelfRise)
  add(flash, disc(3.47, 0.07), trim, 0, 0, 0)
  add(flash, disc(3.21, 0.095), surface(0xefece4, 0.24, 0.1, { map: maps.flash ?? null }), 0, 0, 0.025)
  add(flash, ring([[3.34, 0.01], [3.24, 0.14], [3.01, 0.075]]), surface(0xcecacf, 0.24, 0.67), 0, 0, 0)
  const lidar = group(shelf, edgeX, -10.2, shelfRise)
  add(lidar, disc(3.56, 0.07), trim, 0, 0, 0.004)
  add(lidar, disc(3.36, 0.099), surface(0x151517, 0.22, 0.12, { envMapIntensity: 0.23 }), 0, 0, 0.01).name = '激光雷达'
  add(lidar, ring([[3.34, 0.06], [3.21, 0.09], [3.11, 0.068]]), dark, 0, 0, 0)
  add(lidar, disc(1.11, 0.065), surface(0x090914, 0.21, 0.31, { envMapIntensity: 0.13 }), 0, 1.06, 0.043)
  add(shelf, disc(0.7, 0.08), trim, edgeX, 0, shelfRise)
  add(shelf, disc(0.48, 0.08), dark, edgeX, 0, shelfRise + 0.012).name = '麦克风'
}

function camera(mount, d, index, metal, trim, lens) {
  const { lensRadius: r, lensRise: dz } = d
  add(mount, ring([[r + 0.52, -dz - 0.02], [r + 0.21, -dz + 0.09], [r + 0.04, -dz + 0.34],
    [r, -0.41], [r - 0.07, -0.23]]), metal, 0, 0, 0)
  add(mount, ring([[r - 0.07, -0.23], [r - 0.19, -0.06], [r - 0.32, 0],
    [r - 0.48, 0], [r - 0.54, -0.04], [r - 0.84, -0.04], [r - 1.03, -0.085]]), trim, 0, 0, 0)

  // 独立的消光筒、光阑和内镜片在斜视时产生视差。
  const iris = [2.14, 3.34, 3.97][index]
  const black = surface(0x101015, 0.4, 0.28, { envMapIntensity: 0.14 })
  add(mount, ring([[r - 0.99, -0.42], [r - 0.99, -0.06], [6.62, -0.06], [6.57, -0.12],
    [6.11, -0.15], [5.86, -0.27], [iris + 0.46, -0.29], [iris, -0.58],
    [iris, -1.16], [0, -1.16]]), black, 0, 0, 0)
  const bezel = surface(0x23232a, 0.26, 0.72, { envMapIntensity: 0.34 })
  add(mount, ring([[6.97, -0.071], [6.89, -0.043], [6.77, -0.064]]), bezel, 0, 0, 0)
  add(mount, ring([[iris + 0.69, -0.29], [iris + 0.48, -0.24],
    [iris + 0.32, -0.29], [iris + 0.04, -0.55]]), bezel, 0, 0, 0)

  const glass = surface(0x131526, 0.1, 0.33, {
    emissive: lens ? 0xffffff : 0x18172b, emissiveMap: lens ?? null, envMapIntensity: 0.34
  })
  const optic = new THREE.SphereGeometry(iris, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)
  const pos = optic.attributes.position
  const pupil = index === 1 ? 1.46 : iris
  for (let j = 0; j < pos.count; j++) {
    optic.attributes.uv.setXY(j, 0.5 + pos.getX(j) / (2 * pupil), 0.5 + pos.getY(j) / (2 * pupil))
  }
  optic.scale(1, 1, 0.32 / iris)
  add(mount, optic, glass, 0, 0, -1.1).rotation.z = [0.3, -0.16, -0.1][index]
  if (index === 1) aperture(mount, iris, pupil)
  const cover = new THREE.MeshPhysicalMaterial({
    color: 0x111622, transparent: true, opacity: 0.21, depthWrite: false,
    roughness: 0.095, clearcoat: 0.85, clearcoatRoughness: 0.1, envMapIntensity: 0.49,
    specularColor: 0x959aff, iridescence: 0.32, iridescenceIOR: 1.38
  })
  add(mount, ring([[6.79, -0.056], [6.63, -0.038], [4.2, -0.021], [0, -0.01]]), cover, 0, 0, 0)
}

function aperture(mount, radius, hole) {
  const turn = Math.PI / 3, sweep = 0.63
  const blade = new THREE.Shape()
  blade.moveTo(hole, 0)
  blade.lineTo(radius * Math.cos(sweep), radius * Math.sin(sweep))
  blade.absarc(0, 0, radius, sweep, sweep + turn - 0.018)
  blade.lineTo(hole * Math.cos(turn), hole * Math.sin(turn))
  blade.closePath()
  const blades = new THREE.InstancedMesh(new THREE.ShapeGeometry(blade, 8),
    surface(0x252537, 0.32, 0.63, { envMapIntensity: 0.42 }), 6)
  blades.name = '光圈叶片'
  for (let i = 0; i < 6; i++) {
    blades.setMatrixAt(i, new THREE.Matrix4().makeRotationZ(turn * i + 0.27))
    blades.setColorAt(i, new THREE.Color().setScalar(0.78 + 0.22 * Math.cos(i * turn)))
  }
  blades.position.z = -0.71
  mount.add(blades)
}
