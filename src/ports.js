import * as THREE from 'three'
import { add, disc, group, instances, slab, surface } from './geometry.js'

export function rectangle(x, y, width, height, r) {
  const l = x - width / 2, b = y - height / 2, t = y + height / 2, a = x + width / 2
  return new THREE.Shape()
    .absarc(a - r, t - r, r, 0, Math.PI / 2)
    .absarc(l + r, t - r, r, Math.PI / 2, Math.PI)
    .absarc(l + r, b + r, r, Math.PI, 1.5 * Math.PI)
    .absarc(a - r, b + r, r, 1.5 * Math.PI, 2 * Math.PI)
}

const ports = {
  usb: [8.8, 2.98, 1.49], vertical: [2.96, 8.8, 1.48], mag: [17.4, 3.72, 1.86],
  sd: [26.57, 2.6, 1.3], ethernet: [12.45, 10.6, 0.94], usbA: [5.3, 12.7, 0.4],
  inlet: [16, 16, 8], ac2: [20.4, 12.24, 6.12], jack: [3.88, 3.88, 1.94], mic: [1.08, 1.08, 0.54],
  speaker: [1.58, 1.58, 0.79]
}

// 插芯两面各一排触点，保留插芯上下的实际空隙。
export function usbInsert(socket) {
  const resin = surface(0x302f34, 0.43, 0.12)
  add(socket, slab(6.64, 0.67, 1.74, 0.3, 0.16), resin, 0, 0, -1.26)
  const pads = []
  for (const sign of [-1, 1]) for (let i = 0; i < 12; i++) {
    pads.push({ x: (i - 5.5) * 0.5, y: sign * 0.332, z: -1.18 })
  }
  instances(socket, new THREE.BoxGeometry(0.21, 0.032, 1.16),
    surface(0xe3cb98, 0.27, 0.79), pads).name = 'USB-C 触点'
}

// 面板朝局部 +Z，孔壁向内延伸。端口左右顺序从面板外侧看。
export function panel(parent, width, height, material, holes, corner = 0) {
  const shape = corner ? rectangle(0, 0, width, height, corner) : new THREE.Shape()
  if (!corner) {
    shape.moveTo(-width / 2, -height / 2)
    shape.lineTo(width / 2, -height / 2)
    shape.lineTo(width / 2, height / 2)
    shape.lineTo(-width / 2, height / 2)
    shape.closePath()
  }
  const black = surface(0x090a0d, 0.58, 0.3, { envMapIntensity: 0.34 })
  const steel = surface(0x686970, 0.32, 0.63)
  const contact = surface(0xe2c99a, 0.36, 0.68)
  for (const [type, x, y = 0] of holes) {
    if (type === 'hdmi') {
      const points = [[-7.32, 2.52], [-7.32, -0.69], [-5.42, -2.52], [5.42, -2.52], [7.32, -0.69], [7.32, 2.52]]
      shape.holes.push(new THREE.Path(points.map(([u, v]) => new THREE.Vector2(x + u, y + v))))
    } else if (type === 'ac3') {
      const p = new THREE.Path()
      p.absarc(x - 5.04, y + 2.3, 5.6, -Math.PI / 2, Math.PI * 0.35, true)
      p.lineTo(x, y + 5.8)
      p.absarc(x + 5.04, y + 2.3, 5.6, Math.PI * 0.65, -Math.PI / 2, true)
      p.absarc(x, y - 2.38, 5.22, -0.18, Math.PI + 0.18, true)
      shape.holes.push(p)
    } else {
      shape.holes.push(rectangle(x, y, ...ports[type]))
    }
    if (type === 'mic' || type === 'speaker') continue
    const socket = group(parent, x, y)
    socket.name = type
    if (type === 'vertical' || type === 'usb') {
      if (type === 'vertical') socket.rotation.z = Math.PI / 2
      const edge = rectangle(0, 0, 8.88, 3.06, 1.53)
      edge.holes.push(rectangle(0, 0, 8.53, 2.71, 1.355))
      add(socket, new THREE.ShapeGeometry(edge, 9), steel, 0, 0, -0.04)
      usbInsert(socket)
    } else if (type === 'usbA' || type === 'hdmi') {
      const plug = add(socket, slab(11.42, 1.1, 1.8, 0.2, 0.1), steel, type === 'usbA' ? -1.43 : 0, 0, -1.31)
      if (type === 'usbA') plug.rotation.z = Math.PI / 2
      const pads = []
      const usb = type === 'usbA'
      for (let i = 0; i < (usb ? 4 : 19); i++) {
        pads.push({ x: usb ? (i - 1.5) * 2.4 : (i - 9) * 0.52, y: usb || i % 2 ? -0.55 : 0.55, z: 0.14 })
      }
      instances(plug, new THREE.BoxGeometry(usb ? 0.84 : 0.26, 0.04, 1.34), contact, pads).name = type + ' 触点'
    } else if (type === 'mag' || type === 'ethernet') {
      const n = type === 'mag' ? 5 : 8
      if (n === 5) add(socket, slab(17.36, 3.69, 0.45, 1.84, 0.15), steel, 0, 0, -0.86)
      for (let i = 0; i < n; i++) {
        if (n === 5) add(socket, disc(0.52, 0.36), contact, (i - 2) * 2.26, 0, -0.51)
        else add(socket, new THREE.BoxGeometry(0.36, 3.15, 0.66), contact, (i - 3.5) * 1.12, -3.7, -1.7)
      }
    } else if (type === 'inlet') {
      add(socket, disc(5.42, 0.8), steel, 0, 0, -1.31)
      add(socket, disc(4.44, 0.82), black, 0, 0, -1.18)
      for (let i = -1; i <= 1; i++) add(socket, disc(0.62, 0.54), contact, i * 2.06, 0, -0.51)
    } else if (type.startsWith('ac')) {
      if (type === 'ac2') {
        const lip = rectangle(0, 0, 20.65, 12.48, 6.24)
        for (const sign of [-1, 1]) lip.holes.push(new THREE.Path().absarc(sign * 4.18, 0, 3.97, 0, Math.PI * 2))
        add(socket, new THREE.ShapeGeometry(lip), surface(0x353538, 0.48), 0, 0, -0.34)
      }
      for (const [u, v] of type === 'ac2' ? [[-4.18, 0], [4.18, 0]] : [[-5.04, 2.3], [5.04, 2.3], [0, -2.38]]) {
        add(socket, disc(4.06, 0.42), steel, u, v, -1.54)
        add(socket, disc(3.56, 1.1), black, u, v, -1.77)
        add(socket, new THREE.CapsuleGeometry(1.24, 0.88, 6, 20).rotateX(Math.PI / 2),
          surface(0xe6dfd6, 0.27, 0.83), u, v, -1.96)
      }
    }
  }
  const face = new THREE.ExtrudeGeometry(shape, { bevelEnabled: false, depth: 2.45, curveSegments: 6 })
  add(parent, face, [material, black], 0, 0, -2.45)
  add(parent, corner ? new THREE.ShapeGeometry(rectangle(0, 0, width, height, corner)) :
    new THREE.PlaneGeometry(width, height), black, 0, 0, -2.47)
}

export function grille(parent, cols, rows, pitch, radius, x, y, z, stagger = false) {
  const mat = surface(0x101116, 0.72, 0.15, { envMapIntensity: 0.19 })
  const holes = new THREE.InstancedMesh(new THREE.CircleGeometry(radius, 10), mat, cols * rows)
  const m = new THREE.Matrix4()
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const shift = stagger && j % 2 ? 0.5 : 0
      holes.setMatrixAt(j * cols + i, m.makeTranslation(
        (i + shift - (cols - 1) / 2) * pitch, (j - (rows - 1) / 2) * pitch * (stagger ? 0.866 : 1), 0))
    }
  }
  parent.add(holes)
  holes.position.set(x, y, z)
  return holes
}
