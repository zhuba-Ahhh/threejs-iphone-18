import * as THREE from 'three'
import { add, disc, group, surface } from './geometry.js'

// u 沿横截面，v 沿轮廓线。首尾保留不同的纹理坐标，但共用法线。
export function sweep(columns, rows, point, closed = true) {
  const positions = [], uv = [], indices = []
  const stride = columns + 1
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= columns; i++) {
      const u = i / columns, v = j / rows
      positions.push(...point(u, v))
      uv.push(u, v)
      if (i === columns || j === rows) continue
      const a = j * stride + i, b = a + stride
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const mesh = new THREE.BufferGeometry()
  mesh.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  mesh.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  if (closed) {
    const normals = mesh.attributes.normal
    const left = new THREE.Vector3(), right = new THREE.Vector3()
    for (let j = 0; j <= rows; j++) {
      const a = j * stride, b = a + columns
      left.fromBufferAttribute(normals, a).add(right.fromBufferAttribute(normals, b)).normalize()
      normals.setXYZ(a, left.x, left.y, left.z)
      normals.setXYZ(b, left.x, left.y, left.z)
    }
  }
  return mesh
}

export const signed = (n, exponent) => Math.sign(n) * Math.abs(n) ** exponent

export function crown(parent, metal, radius, length, kind = 'watch') {
  const ultra = kind === 'ultra', max = kind === 'headphones'
  const wheel = group(parent)
  wheel.name = max ? '数码旋钮' : '数码表冠'
  const dark = surface(0x191a1d, 0.42, 0.45)
  add(wheel, disc(radius * 0.82, 0.52), dark, 0, 0, 0)
  // 连续的凹槽从侧壁逐渐收进端面。Ultra 的齿距比普通表冠宽。
  const count = ultra ? 24 : 68
  const depth = ultra ? 0.31 : 0.097
  const profile = [[0, 0.08, 0], [radius - 0.36, 0.08, 0], [radius - 0.09, 0.23, 0.6],
    [radius, 0.52, 1], [radius, length - 0.52, 1], [radius - 0.09, length - 0.22, 0.81],
    [radius - 0.32, length - 0.08, 0.29], [radius - 0.62, length, 0], [0, length, 0]]
  const knurl = sweep(count * (ultra ? 8 : 4), profile.length - 1, (u, v) => {
    const a = 2 * Math.PI * u
    const [r, z, scale] = profile[Math.round(v * (profile.length - 1))]
    const size = r - depth * scale * (0.5 + 0.5 * Math.cos(count * a))
    return [size * Math.cos(a), size * Math.sin(a), z]
  })
  add(wheel, knurl, metal, 0, 0, 0).name = '旋钮滚花'
  if (!max) {
    add(wheel, disc(radius * 0.81, 0.07), ultra ? surface(0xff6417, 0.35) : dark, 0, 0, length - 0.015)
    add(wheel, disc(radius * (ultra ? 0.702 : 0.771), 0.06), metal, 0, 0, length + 0.012)
  }
  return wheel
}
