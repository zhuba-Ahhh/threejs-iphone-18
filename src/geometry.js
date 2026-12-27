import * as THREE from 'three'

// 逐圈连接横截面，让平面和倒角共用一条光滑的边。开口索引依次为上、左、下、右、背面。
export function slab(width, height, depth, radius, bevel, openEdges = [], lowerBevel = bevel, roundness = 0.82) {
  const vertices = [], normals = [], uv = [], indices = []
  // 弧线半径越小，同样的轮廓误差需要的分段越少。
  const steps = Math.min(20, Math.max(6, Math.ceil(6 * Math.sqrt(radius))))
  const count = 4 * (steps + 1)
  const arc = Math.PI / 2
  const curve = Math.min(width, height) > 2 * radius ? roundness : 1
  const power = (n, p) => Math.sign(n) * Math.abs(n) ** p

  for (const side of [-1, 1]) {
    // 负的底部圆角向外展开，让凸台平滑接入机身。
    const fillet = side < 0 ? lowerBevel : bevel
    const b = Math.abs(fillet)
    const rows = Math.min(6, Math.max(2, Math.ceil(5 * Math.sqrt(b))))
    for (let row = 0; row <= rows; row++) {
      const angle = (row / rows - (side < 0 ? 1 : 0)) * arc
      const r = radius - fillet * (1 - Math.cos(angle))
      const z = side * (depth / 2 - b) + b * Math.sin(angle)
      const start = vertices.length / 3
      for (let i = 0; i < count; i++) {
        const corner = Math.floor(i / (steps + 1))
        const a = (corner + i % (steps + 1) / steps) * arc
        const c = Math.cos(a), s = Math.sin(a)
        const x = (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius) + r * power(c, curve)
        const y = (corner < 2 ? 1 : -1) * (height / 2 - radius) + r * power(s, curve)
        const nx = power(c, 2 - curve), ny = power(s, 2 - curve)
        const scale = Math.cos(angle) / Math.hypot(nx, ny)
        vertices.push(x, y, z)
        normals.push(nx * scale, ny * scale, fillet < 0 ? -Math.sin(angle) : Math.sin(angle))
        // 机身侧边沿厚度展开纹理，避免在直边上把一列砂纹拉成横条。
        const wrap = openEdges.includes(4) ? Math.max(0, depth / 2 - z - bevel) :
          openEdges.length ? Math.max(0, z + depth / 2 - b) : 0
        uv.push((x - nx * wrap) / width + 0.5, (y - ny * wrap) / height + 0.5)

        if (!start || (side === 1 && row === 0 && i % (steps + 1) === steps && openEdges.includes(corner))) continue
        const cur = start + i, next = start + (i + 1) % count
        indices.push(cur - count, next - count, cur, next - count, next, cur)
      }
    }
  }
  const last = vertices.length / 3 - count
  for (let i = 1; i < count - 1; i++) {
    if (!openEdges.includes(4)) indices.push(0, i + 1, i)
    indices.push(last, last + i, last + i + 1)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return geometry
}

export function add(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

export function instances(parent, geometry, material, positions) {
  const mesh = new THREE.InstancedMesh(geometry, material, positions.length)
  const matrix = new THREE.Matrix4()
  positions.forEach(({ x, y, z }, i) => mesh.setMatrixAt(i, matrix.makeTranslation(x, y, z)))
  parent.add(mesh)
  return mesh
}

export function disc(radius, depth) {
  const segments = radius < 1.5 ? 32 : radius < 3 ? 48 : 80
  return new THREE.CylinderGeometry(radius, radius, depth, segments).rotateX(Math.PI / 2)
}

export function ring(profile, segments = 96) {
  const points = profile.map(([r, z]) => new THREE.Vector2(r, z))
  return new THREE.LatheGeometry(points, segments).rotateX(Math.PI / 2)
}

export const surface = (color, roughness, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })

export function group(parent, x = 0, y = 0, z = 0) {
  const node = new THREE.Group()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

export function display(map, envMapIntensity = 0.24) {
  return surface(0x010207, 0.115, 0, {
    emissive: 0xffffff, emissiveMap: map, envMapIntensity
  })
}

export function mark(rear, material = surface(0x92b2da, 0.31, 0.38), size = 18.1, y = 0, z = 0.015) {
  const body = new THREE.Shape()
  body.moveTo(0, 4.4)
  body.bezierCurveTo(-2, 4.4, -3.6, 6.7, -6.45, 4.15)
  body.bezierCurveTo(-10.32, 0.68, -5.24, -8.48, -2.78, -8.48)
  body.bezierCurveTo(-1.6, -8.48, -1.16, -7.78, 0.15, -7.78)
  body.bezierCurveTo(1.54, -7.78, 1.9, -8.48, 3.17, -8.48)
  body.bezierCurveTo(4.9, -8.48, 6.7, -5.4, 7.26, -3.68)
  body.bezierCurveTo(4.4, -2.42, 3.82, 1.55, 6.57, 3.45)
  body.bezierCurveTo(4.26, 6.81, 1.2, 4.4, 0, 4.4)
  const leaf = new THREE.Shape()
  leaf.moveTo(-0.27, 5.32)
  leaf.bezierCurveTo(-0.54, 7.31, 1.7, 9.58, 3.72, 9.62)
  leaf.bezierCurveTo(3.9, 7.63, 1.87, 5.22, -0.27, 5.32)
  const logo = add(rear, new THREE.ShapeGeometry([body, leaf], 28), material, 0, y, z)
  logo.scale.setScalar(size / 18.1)
  return logo
}
