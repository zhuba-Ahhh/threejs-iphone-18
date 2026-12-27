import * as THREE from 'three'
import { add, disc, group, ring, surface } from './geometry.js'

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

export function crown(parent, metal, radius, length, ultra = false) {
  const wheel = group(parent)
  wheel.name = '数码表冠'
  const dark = surface(0x191a1d, 0.42, 0.45)
  const edge = ultra ? dark : metal
  add(wheel, disc(radius * 0.82, 0.52), dark, 0, 0, 0)
  add(wheel, ring([[0,0.08], [radius-0.27,0.08], [radius-0.08,0.23],
    [radius-0.08,length-0.2], [radius-0.22,length-0.05], [0,length-0.05]]), edge, 0, 0, 0)
  const count = ultra ? 44 : 68
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.13, length - 0.52), edge, count)
  const transform = new THREE.Matrix4()
  for (let i = 0; i < count; i++) {
    const a = 2 * Math.PI * i / count
    transform.makeRotationZ(a).setPosition((radius - 0.085) * Math.cos(a), (radius - 0.085) * Math.sin(a), length / 2)
    teeth.setMatrixAt(i, transform)
  }
  wheel.add(teeth)
  add(wheel, disc(radius * 0.81, 0.08), ultra ? surface(0xf36217, 0.35) : dark, 0, 0, length - 0.03)
  add(wheel, disc(radius * (ultra ? 0.69 : 0.775), 0.06), metal, 0, 0, length + 0.01)
  return wheel
}
