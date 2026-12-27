import * as THREE from 'three'
import { createDesktop, computers, createIMac, imac } from './desktops.js'
import { createTablet, tablets } from './ipad.js'
import { createBook, books } from './macbook.js'
import { createIPhone18 } from './iphone.js'
import { createPro, phones } from './pro.js'
import { createTextures, proTextures } from './textures.js'
import { watches, createWatch } from './watch.js'
import { airpods, createAirPods } from './airpods.js'
import { podsMax, createPodsMax } from './max.js'

export const products = [
  ...phones.map(d => ({ ...d, family: 'iPhone', view: [2.59, -0.105, 0.18] })),
  { id: 'pair', family: 'iPhone', name: 'Pro 与 Pro Max', detail: '同尺度对照 · 6.3 与 6.9 英寸', view: [Math.PI, 0, 0] },
  { id: 'concept', family: 'iPhone', name: 'iPhone 18 · 概念模型', detail: '参考 iPhone 17 标准版', view: [-0.58, 0.205, -0.24] },
  ...books.map(d => ({ ...d, family: 'MacBook Pro', view: [-0.42, -0.36, 0] })),
  ...tablets.map(d => ({ ...d, family: 'iPad', view: [-0.43, 0.12, -0.1] })),
  { ...imac, family: 'Mac', view: [-0.36, -0.093, 0] },
  ...computers.map(d => ({ ...d, family: 'Mac', view: [-0.49, -0.447, 0] })),
  ...watches.map(d => ({ ...d, family: 'Apple Watch', view: [0.59, -0.17, -0.13] })),
  ...airpods.map(d => ({ ...d, family: 'AirPods', view: [0.31,-0.235,0] })),
  podsMax
]

export function createProduct(d, withTextures = false, closed = false, band = 0) {
  if (d.id === 'podsmax') return createPodsMax(d, withTextures)
  if (d.bud) return createAirPods(d, withTextures, closed)
  if (d.family === 'Apple Watch') return createWatch(d, withTextures, closed, band)
  if (d.id === 'imac') return createIMac(d, withTextures)
  if (d.family === 'Mac') return createDesktop(d, withTextures)
  if (d.family === 'iPad') return createTablet(d, withTextures)
  if (d.family === 'MacBook Pro') return createBook(d, withTextures, closed ? 0 : 107)
  if (d.id === 'concept') return createIPhone18(withTextures ? createTextures() : {})
  if (d.id === 'pair') {
    const pair = new THREE.Group()
    for (const p of phones) {
      const item = createPro(p, withTextures ? proTextures(p) : {})
      item.position.set((p.id === 'max' ? -1 : 1) * (p.width / 2 + 6), p.height / 2, 0)
      pair.add(item)
    }
    return pair
  }
  return createPro(d, withTextures ? proTextures(d) : {})
}
