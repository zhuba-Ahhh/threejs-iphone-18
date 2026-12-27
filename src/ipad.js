import * as THREE from 'three'
import { coating, finishModel } from './finishes.js'
import { add, disc, display, group, mark, ring, slab, surface } from './geometry.js'
import { panel } from './ports.js'
import { ellipse, flashGlass, grain, opticalGlass, texture, themedTexture } from './textures.js'

// 竖向拿持，屏幕朝 +Z，尺寸为毫米。可视区按分辨率与像素密度推算。
export const tablets = [
  { id: 'ipad', name: 'iPad 11 英寸', detail: 'A16', width: 179.5, height: 248.6,
    thickness: 7, corner: 13.8, screen: [157.8, 227.1, 4.45], holes: 11 },
  { id: 'mini', name: 'iPad mini', detail: '8.5 英寸 · A20 Pro', width: 132.6, height: 195.3,
    thickness: 5.4, corner: 12.5, screen: [117.8, 180.5, 6.84], holes: 0 },
  { id: 'air', name: 'iPad Air 11 英寸', detail: 'M4', width: 178.5, height: 247.6,
    thickness: 6.1, corner: 13.4, screen: [157.8, 227.1, 4.4], holes: 11 },
  { id: 'ipadpro', name: 'iPad Pro 13 英寸', detail: 'M5', width: 215.5, height: 281.6,
    thickness: 5.1, corner: 14.2, screen: [198.6, 264.8, 6.55], holes: 14 }
]

function artwork(id) {
  return themedTexture(1350, 1870, (ctx, finish) => {
    ctx.scale(1.35, 1.35)
    if (id === 'ipad') {
      const colors = [['#fbeef5', '#ff8a9f', '#d81054'], ['#fff1b6', '#ffcf32', '#f88400'],
        ['#ffffff', '#c4d6e3', '#6a879a'], ['#7edbff', '#2989f2', '#002193']]
      ctx.fillStyle = colors[finish.band][1]
      ctx.fillRect(0, 0, 1000, 1400)
      for (let i = 0; i < 4; i++) {
        const [a, b, c] = colors[(i + finish.band) % 4]
        ellipse(ctx, i % 2 ? 525 : 470, 103 + i * 383, 682, 304, -0.21,
          [[0, a], [0.57, b], [0.93, c], [0.998, b], [1, '#ffffff00']], -0.44)
      }
      return
    }
    if (id === 'air') {
      const light = [0, 0.51, 0.81, 0.95, 0.975].map((t, i) => [t, finish.screen[i]])
      light.push([0.993, '#ffffff'], [1, '#ffffff00'])
      ctx.fillStyle = finish.screen[3]
      ctx.fillRect(0, 0, 1000, 1400)
      for (const [x,y,rx,ry,r] of [[-125,170,788,1540,0.32], [580,317,1070,484,-1.07],
        [688,905,848,310,-0.71], [903,1310,998,273,-0.28], [350,1589,765,237,0.2]]) {
        ellipse(ctx, x, y, rx, ry, r, light, 0.16)
      }
      return
    }
    ctx.fillStyle = '#020306'
    ctx.fillRect(0, 0, 1000, 1400)
    const mini = id === 'mini'
    const path = new Path2D(mini
      ? 'M 170 140 L 170 141 M 405 150 L 808 406 C 930 474 946 299 808 150 M 793 746 L 222 389 C 91 323 106 503 236 625 L 727 938 C 913 1040 940 887 793 746 M 155 874 L 155 875 M 174 1153 C 126 1002 257 1010 426 1132 L 647 1274 M 520 765 L 829 1154'
      : 'M 52 412 V 182 Q 52 52 204 52 H 809 Q 950 52 950 188 Q 950 335 802 335 H 251 M 49 839 V 624 Q 49 510 181 510 H 839 Q 949 510 949 614 Q 949 699 818 701 L 955 797 M 222 927 H 772 Q 948 927 948 1122 Q 948 1323 772 1323 H 222 Q 53 1323 53 1122 Q 53 927 222 927 Z')
    const color = ctx.createLinearGradient(0, 0, 970, 1320)
    const palette = mini ? finish.screen : ['#f6680a','#ffdc2c','#5bddff','#1c459c','#dcf9ff','#ff9600']
    palette.forEach((c, i) => color.addColorStop(i / (palette.length - 1), c))
    ctx.lineJoin = ctx.lineCap = 'round'
    for (let i = 0; i < 90; i++) {
      const t = i / 90
      ctx.lineWidth = (1 - t) * (mini ? 168 : 113)
      ctx.globalAlpha = mini ? 0.03 + 0.13 * t ** 3 : 0.02 + t ** 3 * 0.24
      ctx.strokeStyle = t > 0.86 ? (mini ? '#08254d' : '#030304') : t < 0.59 || t > 0.74 ? color : '#f3fcff'
      ctx.stroke(path)
    }
  })
}

export function createTablet(d, maps = false) {
  const { id, width: w, height: h, thickness: t, corner: r, screen: [sw, sh, sr] } = d
  const pro = id === 'ipadpro', mini = id === 'mini'
  const body = new THREE.Group()
  const metal = coating('metal', 0.42, 0.69)
  const rim = coating('metal', 0.26, 0.85)
  const black = surface(0x09090e, 0.29, 0.38, { envMapIntensity: 0.2 })
  const lens = surface(maps ? 0xffffff : 0x131320, 0.125, 0.11,
    { map: maps ? texture(256, 256, opticalGlass) : null, envMapIntensity: 0.35 })
  const bevel = 0.5, frame = t - 0.27
  const chassis = group(body, 0, 0, -0.135)
  const inset = pro ? 14.05 : mini ? 10.98 : 11.63
  const satin = maps ? texture(860, 1200, ctx => {
    ctx.fillStyle = '#fcfcfc'
    ctx.fillRect(0, 0, 860, 1200)
    ctx.scale(860 / w, 1200 / h)
    ctx.shadowColor = '#20202d99'
    ctx.shadowOffsetX = 2
    ctx.shadowOffsetY = 4
    ctx.shadowBlur = 9
    ctx.beginPath()
    if (pro) ctx.roundRect(w - 33.86, 6.35, 27.54, 27.54, 7.85)
    else ctx.arc(w - inset, inset, 6.25, 0, 2 * Math.PI)
    ctx.fill()
    grain(ctx, 17)
  }) : null
  const back = coating('metal', 0.43, 0.62, { map: satin })
  add(chassis, slab(w, h, frame, r, bevel, [0,2]), back, 0, 0, 0).name = '中框'
  add(body, slab(w - 1.5, h - 1.5, 0.37, r - 0.75, 0.18), black, 0, 0, t / 2 - 0.245)
  add(body, slab(sw, sh, 0.118, sr, 0.052), display(maps ? artwork(id) : null),
    0, 0, t / 2 - 0.059).name = '显示屏'
  const fx = (w + sw) / 4
  add(body, disc(1.97, 0.07), lens, fx, pro ? 8.2 : 0, t / 2 - 0.014).name = '横向前摄'
  add(body, disc(0.54, 0.07), rim, fx, -6.22, t / 2 - 0.014)
  if (pro) for (const y of [0, -13.2, -21.7]) add(body, disc(1.57, 0.055), lens, fx, y, t / 2 - 0.025)

  const contact = surface(0xcaae8c, 0.34, 0.72)
  const rear = group(body, 0, 0, -t / 2)
  rear.rotation.y = Math.PI
  mark(rear, surface(0x282930, 0.2, 0.81), mini ? 31.5 : 39.3, 0, 0.05)
  const right = group(chassis, w / 2)
  right.rotation.y = Math.PI / 2
  if (id !== 'ipad') add(right, slab(2.63, mini ? 17.7 : 26, 0.17, 1.31, 0.078),
    coating('metal', 0.66, 0.15), 0, 0, -0.034).name = '磁力接点'
  if (!mini) {
    const left = group(chassis, -w / 2)
    left.rotation.y = -Math.PI / 2
    for (const i of [-1, 0, 1]) {
      const edge = id === 'ipad'
      const parent = edge ? left : rear
      const x = edge ? 0 : i * 6.05
      const y = edge ? i * 6.05 : 11.7 - h / 2
      add(parent, disc(1.55, 0.1), black, x, y, 0)
      add(parent, disc(1.22, 0.12), contact, x, y, 0.024).name = '智能接点'
    }
  }
  const key = (side, x, y, vertical, length, diameter) => {
    const face = group(side, x, y)
    if (vertical) face.rotation.z = Math.PI / 2
    add(face, slab(length + 0.36, diameter + 0.36, 0.16, diameter / 2 + 0.18, 0.06), black, 0, 0, -0.049)
    add(face, slab(length, diameter, 0.67, diameter / 2, 0.21), metal, 0, 0, 0.15)
  }
  for (const sign of [-1, 1]) {
    const end = group(chassis, 0, sign * h / 2)
    end.rotation.x = -sign * Math.PI / 2
    const holes = sign < 0 ? [['usb', 0]] : pro ? [['mic', 0]] : []
    for (const s of [-1,1]) {
      for (let i = 0; i < d.holes; i++) holes.push(['speaker', s * (w * 0.15 + i * 2.33)])
    }
    panel(end, w - 2 * r, frame - 2 * bevel, metal, holes)
    if (sign > 0) {
      key(end, w / 2 - 22.15, 0, false, pro ? 11.6 : 14.5, pro ? 2.25 : 3.08)
      for (let i = 0; i < 2; i++) {
        if (mini) key(end, -w / 2 + 19.2 + 12.6 * i, 0, false, 9.88, 2.21)
        else key(right, 0, h / 2 - 24.03 - 12.64 * i, true, 10.44, 2.24)
      }
    }
    if (pro) {
      add(right, new THREE.BoxGeometry(frame - 1, 1.56, 0.078), coating('seam', 0.54), 0, sign * (h / 2 - 14.95), 0)
    }
  }
  if (pro) add(right, disc(0.52, 0.17), black, 0, -98, 0)
  const cam = group(rear, inset - w / 2, h / 2 - inset, pro ? 1.66 : 0)
  if (pro) {
    add(cam, slab(27.54, 27.54, 1.81, 7.85, 0.87), rim, 6.35, -6.08, -0.839)
    add(cam, slab(26.38, 26.38, 0.36, 7.35, 0.16), metal, 6.35, -6.08, 0.018)
    add(cam, disc(4.27, 0.23), black, 0, -12.2, 0.168).name = '激光雷达'
    add(cam, disc(1.72, 0.25), lens, 12.76, 2.13, 0.155)
  }
  const lift = pro ? 1.5 : mini ? 1.52 : 2.02
  add(cam, ring([[7, -0.1], [6.6, 0.2], [6.17, 0.37], [5.96, lift - 0.3], [5.69, lift], [5.37, lift]]), rim, 0, 0, 0)
  add(cam, disc(5.43, lift), black, 0, 0, lift / 2)
  add(cam, disc(3.72, 0.16), lens, 0, 0, lift - 0.04).name = '后摄'
  add(cam, disc(0.75, 0.37), black, pro ? 12.76 : 0, pro ? -13.8 : -11.46, 0.062)
  if (mini || pro) add(cam, disc(2.85, 0.39),
    surface(0xfff8ee, 0.21, 0.1, { map: maps ? texture(256, 256, flashGlass) : null }),
    pro ? 12.76 : 0, pro ? -6 : -17.18, 0.1).name = '闪光灯'
  return finishModel(body, id)
}
