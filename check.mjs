import assert from 'node:assert/strict'
import { Box3, Raycaster, Vector3 } from 'three'
import { finishes } from './src/finishes.js'
import { createProduct, products } from './src/products.js'
import { thumbnail } from './src/thumbnails.js'
import { createIPhone18, dimensions as d } from './src/iphone.js'
import { createPro, phones } from './src/pro.js'
import { createBook, books } from './src/macbook.js'
import { createTablet, tablets } from './src/ipad.js'
import { computers, createDesktop, createIMac, imac } from './src/desktops.js'

assert.equal(new Set(products.map(d => d.id)).size, products.length)
let previewCount = 0
for (const { id, family, bud } of products) {
  const combinations = id === 'pair'
    ? finishes.pro.flatMap(a => finishes.max.map(b => new Map([['pro', a.name], ['max', b.name]])))
    : finishes[id]?.map(c => new Map([[id, c.name]])) ?? [new Map()]
  const modes = bud || family === 'Apple Watch' || family === 'MacBook Pro' ? [false, true] : [false]
  const seen = new Set()
  for (const colors of combinations) for (const closed of modes) {
    const data = thumbnail(id, colors, closed)
    assert.ok(data?.startsWith('data:image/webp;base64,'), id)
    assert.equal(Buffer.from(data.split(',')[1], 'base64').toString('ascii', 8, 12), 'WEBP')
    seen.add(data)
    previewCount++
  }
  assert.equal(seen.size, combinations.length * modes.length, id)
  assert.ok(seen.has(thumbnail(id, new Map(), false)), id)
}
console.log('通过', products.length, '个机型入口的', previewCount, '种配色和开合缩略图检查。')

const phone = createIPhone18()
phone.updateMatrixWorld()
const bounds = name => new Box3().setFromObject(phone.getObjectByName(name), true)
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.001, `${actual} ≠ ${expected}`)

const frame = bounds('中框').getSize(new Vector3())
near(frame.x, d.width)
near(frame.y, d.height)
near(bounds('显示屏').max.z - bounds('玻璃背板').min.z, d.thickness)
const upper = bounds('上镜头'), lower = bounds('下镜头')
assert.ok(upper.min.y > lower.max.y)
near(upper.max.y - lower.max.y, d.lensSpacing)
near(bounds('玻璃背板').min.z - upper.min.z, d.cameraRise + d.lensRise)

// 从机底投射射线，接口和两排孔应该凹进边框。
function depth(x, z) {
  const ray = new Raycaster(new Vector3(x, -d.height, z), new Vector3(0, 1, 0))
  return ray.intersectObject(phone)[0].point.y + d.height / 2
}
near(depth(5, 0), 0)
assert.equal(phone.getObjectByName('底部孔沿').count, 8)
assert.ok(depth(0, 1) > depth(0, 0) && depth(0, 0) > 0)
for (const x of [-15.98, -13.74, -11.5, 11.5, 13.74, 15.98, 18.22, 20.46]) {
  assert.ok(depth(x, 0) > 1)
}
console.log('通过机身尺寸、双摄间距与高度、底部接口和八个开孔检查。')

function checkSize(name, actual, expected) {
  actual.forEach((value, i) => near(value, expected[i]))
  console.log(name, actual.map(v => +v.toFixed(2)).join(' × '), 'mm')
}

for (const [i, spec] of phones.entries()) {
  const model = createPro(spec)
  model.updateMatrixWorld()
  const box = name => new Box3().setFromObject(model.getObjectByName(name), true)
  const body = box('中框').union(box('显示屏')).getSize(new Vector3())
  checkSize(spec.name, body.toArray(), [[71.9, 150, 8.75], [78, 163.4, 8.75]][i])
  // 以官网背视图的顶边为基准，检查圆角在不同高度的内缩量。
  for (const [offset, inset] of [[1, 8.3], [3, 4.7], [7, 1.6], [11, 0.3]]) {
    const ray = new Raycaster(new Vector3(body.x, body.y / 2 - offset, 0), new Vector3(-1, 0, 0))
    const edge = ray.intersectObject(model.getObjectByName('中框'))[0].point.x
    assert.ok(Math.abs(body.x / 2 - edge - inset) < 0.25, spec.name + ' 圆角 ' + offset)
  }
  near(spec.height / 2 - box('侧边按钮').getCenter(new Vector3()).y, 55.6)
  assert.equal(model.getObjectByName('防尘网').count, 10)
  for (const key of ['侧边按钮', '相机控制', '操作按钮', '音量加', '音量减']) {
    const center = box(key).getCenter(new Vector3())
    const direction = new Vector3(-Math.sign(center.x), 0, 0)
    const ray = new Raycaster(center.addScaledVector(direction, -4), direction)
    const hit = ray.intersectObject(model)[0].object
    assert.ok(hit.name === key || hit.parent.name === key, key)
  }
  const lenses = ['主摄', '超广角', '长焦'].map(name => box(name).getCenter(new Vector3()))
  near(lenses[0].distanceTo(lenses[1]), spec.lensSpacing)
  assert.ok(lenses[1].distanceTo(lenses[2]) > 2 * spec.lensRadius)
  near(-box('主摄').min.z - body.z / 2, spec.shelfRise + spec.lensRise)
  const platform = box('相机平台')
  near(-platform.min.z - body.z / 2, spec.shelfRise)
  const blades = model.getObjectByName('主摄').getObjectByName('光圈叶片')
  assert.equal(blades?.count, 6)
  const opening = model.getObjectByName('主摄').localToWorld(new Vector3(0, 0, 1))
  const light = new Raycaster(opening, new Vector3(0, 0, 1))
  assert.equal(light.intersectObject(blades).length, 0)
  light.ray.origin.x += 2.2
  assert.ok(light.intersectObject(blades).length)
  assert.equal(model.getObjectByName('底部孔沿').count, 10)
  assert.equal(model.getObjectByName('USB-C 触点').count, 24)
  for (const sign of [-1, 1]) for (let j = 0; j < 5; j++) {
    const ray = new Raycaster(new Vector3(sign * (11.5 + j * 2.24), -body.y, 0), new Vector3(0, 1, 0))
    assert.ok(ray.intersectObject(model)[0].point.y + body.y / 2 > 1)
  }
}

for (const [i, spec] of books.entries()) {
  const book = createBook(spec, false, 0)
  const closed = new Box3().setFromObject(book, true).getSize(new Vector3())
  assert.ok(book.getObjectByName(i ? '灵动岛' : '屏幕开口'))
  assert.equal(book.getObjectsByProperty('name', 'usb').length, 3)
  const caps = book.getObjectsByProperty('name', '键帽')
  assert.equal(caps.reduce((n, batch) => n + batch.count, 0), 78)
  assert.equal(book.getObjectByName('定位凸条').count, 2)
  for (const sign of [-1, 1]) {
    const from = new Vector3(sign * spec.width, i ? 8.1 : 7.67, (i ? 50.9 : 45.9) - spec.depth / 2)
    const hit = new Raycaster(from, new Vector3(-sign, 0, 0)).intersectObject(book)[0]
    assert.ok(hit.distance - spec.width / 2 > 0.28)
  }
  checkSize(spec.name + ' 合盖', [closed.x, closed.z, closed.y],
    [[312.6, 221.2, 15.5], [355.5, 244.2, 16]][i])
  const lid = book.getObjectByName('上盖')
  for (const angle of [0, 16, 57, 107, 135, 0]) {
    book.setAngle(angle)
    near(lid.rotation.x, (90 - angle) * Math.PI / 180)
    near(lid.position.z, -spec.depth / 2)
    if (!angle || angle > 22) near(book.getObjectByName('显示屏').material.emissiveIntensity, angle ? 1 : 0)
  }
  assert.equal(book.getObjectByName('hdmi 触点').count, 19)
}

for (const [i, spec] of tablets.entries()) {
  const model = createTablet(spec)
  model.updateMatrixWorld()
  const body = new Box3()
  for (const name of ['中框', '显示屏']) body.expandByObject(model.getObjectByName(name), true)
  checkSize(spec.name, body.getSize(new Vector3()).toArray(),
    [[179.5,248.6,7], [132.6,195.3,5.4], [178.5,247.6,6.1], [215.5,281.6,5.1]][i])
  const camera = model.getObjectByName('后摄').getWorldPosition(new Vector3())
  const inset = [15.05,14.55,12.6,14.05][i]
  near(spec.width / 2 - camera.x, inset)
  near(spec.height / 2 - camera.y, inset)
  const ray = new Raycaster(new Vector3(0, -spec.height, 0.88), new Vector3(0, 1, 0))
  assert.ok(ray.intersectObject(model)[0].point.y + spec.height / 2 > 1)
  ray.ray.origin.set(spec.width * 0.15, -spec.height, -0.135)
  const depth = ray.intersectObject(model)[0].point.y + spec.height / 2
  assert.ok(spec.id === 'mini' ? depth < 0.01 : depth > 1)
  assert.equal(model.getObjectsByProperty('name', '智能接点').length, i === 1 ? 0 : 3)
}

for (const [i, spec] of computers.entries()) {
  const model = createDesktop(spec)
  model.updateMatrixWorld()
  const body = new Box3()
  for (const name of ['机壳', '底座']) body.expandByObject(model.getObjectByName(name), true)
  const size = body.getSize(new Vector3())
  assert.equal(model.getObjectsByProperty('name', 'vertical').length, i ? 6 : 5)
  assert.equal(model.getObjectByName('hdmi 触点').count, 19)
  assert.equal(model.getObjectsByProperty('name','usbA 触点').length, i ? 2 : 0)
  for (const sign of [-1, 1]) {
    const y = i ? 23.26 : 21.88
    const ray = new Raycaster(new Vector3(0, y, sign * size.z), new Vector3(0, 0, -sign))
    for (const [, x] of sign === 1 ? spec.front : spec.back) {
      ray.ray.origin.x = sign * x
      assert.ok(ray.intersectObject(model)[0].distance - size.z / 2 > 0.2)
    }
  }
  checkSize(spec.name, [size.x, size.z, size.y], [[127,127,49.7], [197,197,95]][i])
}
const desktop = createIMac(imac)
const size = new Box3().setFromObject(desktop, true).getSize(new Vector3())
checkSize(imac.name + ' 含支架', size.toArray(), [547,461,147])
assert.equal(desktop.getObjectsByProperty('name', 'vertical').length, 4)
const inlet = desktop.getObjectByName('inlet').getWorldPosition(new Vector3())
const cable = new Raycaster(new Vector3(0, inlet.y, -147), new Vector3(0, 0, 1))
assert.ok(cable.intersectObject(desktop)[0].point.z >= inlet.z - 0.1)

// 换色只更新饰面。同一批几何与机身外廓应保持不变。
const counts = { pro: 4, max: 4, concept: 5, liquid: 2, oled: 2, ipad: 4, mini: 2, air: 4, ipadpro: 2, imac: 7 }
for (const [id, count] of Object.entries(counts)) {
  const colors = finishes[id]
  assert.equal(new Set(colors.map(c => c.name)).size, count)
  const model = createProduct(products.find(d => d.id === id))
  const before = new Box3().setFromObject(model, true)
  const parts = new Set()
  model.traverse(node => {
    if (node.isMesh) for (const mat of [node.material].flat()) {
      if (mat.name) parts.add(mat)
    }
  })
  assert.ok([...parts].some(mat => mat.name === 'metal'))
  for (const color of colors) {
    model.setFinish(color.name)
    for (const mat of parts) assert.equal(mat.color.getHex(), color[mat.name])
    assert.ok(new Box3().setFromObject(model, true).equals(before))
  }
  assert.throws(() => model.setFinish('无效配色'), RangeError)
}
const [pro, max] = createProduct(products.find(d => d.id === 'pair')).children
assert.equal(pro.finish, '勃艮第酒红色')
assert.equal(max.finish, '冰川蓝色')
pro.setFinish('银色')
assert.equal(max.finish, '冰川蓝色')
assert.equal(finishes.macmini, undefined)
assert.equal(finishes.studio, undefined)
console.log('通过 10 款机型的 36 种换色组合、外廓与独立配色检查。')

// 表壳只计外框、表镜和显示屏，不把旋钮、传感器凸起和表带计入官网尺寸。
const watchCases = {
  series12: [[40,46,9.7],[41,47,9.85]], series42: [[37,42,9.7],[37,43,9.85]],
  ultra4: [[44,49,12]], se3: [[38,44,10.7]], se40: [[34,40,10.7]]
}
for (const [id, sizes] of Object.entries(watchCases)) {
  const model = createProduct(products.find(d => d.id === id))
  assert.equal(finishes[id].length, sizes.length === 2 ? 8 : 2)
  assert.ok(model.getObjectByName('数码表冠'))
  assert.ok(model.getObjectByName('旋钮滚花'))
  assert.equal(Boolean(model.getObjectByName('操作按钮')),id === 'ultra4')
  if (id === 'ultra4') assert.equal(model.getObjectByName('表带开孔')?.count, 52)
  for (const [band, name] of ['原配表带','编织表带','金属网带'].entries()) {
    const watch = createProduct(products.find(d => d.id === id), false, false, band)
    assert.ok(watch.getObjectByName(name))
    const wheel = watch.getObjectByName('数码表冠')
    assert.deepEqual([1,2,3,-1].map(index => {
      watch.setFace(index)
      return watch.face
    }), [1,2,0,2])
    assert.equal(watch.getObjectByName('数码表冠'), wheel)
  }
  for (const color of finishes[id]) {
    model.setFinish(color.name)
    model.updateMatrixWorld()
    const box = new Box3().setFromObject(model.getObjectByName('表壳'),true)
    box.expandByObject(model.getObjectByName('显示屏'),true)
    const size = box.getSize(new Vector3()).toArray()
    size.forEach((n,i) => near(n,sizes[color.type === '陶瓷' ? 1 : 0][i]))
    const ray = new Raycaster(new Vector3(0,0,25),new Vector3(0,0,-1))
    assert.equal(ray.intersectObject(model)[0].object.name,'显示屏')
  }
  console.log(id, sizes.map(s => s.join(' × ')).join(' / '),'mm')
}

for (const d of products.filter(d => d.bud)) {
  const pro = d.id === 'podspro'
  const closed = createProduct(d,false,true)
  checkSize(d.name + ' ' + d.detail,new Box3().setFromObject(closed,true).getSize(new Vector3()).toArray(),
    pro ? [62.2,47.2,21.8] : [50.1,46.2,21.2])
  const depth = x => new Raycaster(new Vector3(x,-35,0),new Vector3(0,1,0))
    .intersectObject(closed)[0].point.y+d.height/2
  assert.ok(depth(0) > 0.25)
  assert.equal(depth(6.96) > 1,d.id !== 'pods5usb')
  for (const offset of [-0.45,0.45]) {
    const finger = new Raycaster(new Vector3(0,d.height*0.185+offset,30),new Vector3(0,0,-1))
    const z = finger.intersectObject(closed)[0].point.z
    assert.ok(z < d.depth/2-0.5 && z > d.depth/2-1.2)
  }
  const open = createProduct(d)
  for (const pose of [0, 0.5, 1, 1.5, 2]) {
    open.setPose(pose)
    near(open.getObjectByName('盒盖转轴').rotation.x, -1.845 * Math.min(pose, 1))
    const ears = ['左耳机','右耳机'].map(name => new Box3().setFromObject(open.getObjectByName(name).parent, true))
    assert.ok(ears[0].max.x < ears[1].min.x)
    if (pose === 2) assert.ok(ears.every(b => b.min.y > d.height*0.185))
    if (pose <= 1) for (const b of ears) {
      assert.ok(b.max.y < d.height/2 && b.min.y > -d.height/2)
      assert.ok(b.max.z < d.depth/2 && b.min.z > -d.depth/2)
    }
  }
  open.updateMatrixWorld()
  const left = open.getObjectByName('左耳机'), right = open.getObjectByName('右耳机')
  assert.ok(!new Box3().setFromObject(left,true).intersectsBox(new Box3().setFromObject(right,true)))
  for (const ear of [left,right]) {
    // 取下耳机以消除展示角度，保留耳机自身的缩放与外形。
    checkSize(d.name + ' ' + ear.name,new Box3().setFromObject(ear.clone(),true).getSize(new Vector3()).toArray(),
      pro ? [19.2,30.9,27] : [18.3,30.2,18.1])
  }
}
const headset = createProduct(products.find(d => d.id === 'podsmax'))
checkSize('AirPods Max 2',new Box3().setFromObject(headset,true).getSize(new Vector3()).toArray(),[168.6,187.3,83.4])
assert.equal(headset.getObjectsByProperty('name','数码旋钮').length,1)
assert.equal(headset.getObjectsByProperty('name','USB-C').length,1)
assert.equal(finishes.podsmax.length,5)
console.log('通过侧键点选、上盖角度、接口触点、手表尺寸及表带表盘、耳机出入盒与开合检查。')
