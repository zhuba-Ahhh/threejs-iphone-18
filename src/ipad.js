import * as THREE from 'three'
import { coating, finishModel } from './finishes.js'
import { add, disc, display, group, mark, ring, slab, surface } from './geometry.js'
import { panel } from './ports.js'
import { ellipse, flashGlass, grain, opticalGlass, texture, themedTexture } from './textures.js'

// 竖向拿持，屏幕朝 +Z，尺寸为毫米。可视区按分辨率与像素密度推算。
export const tablets = [
  { id: 'ipad', name: 'iPad 11 英寸', detail: 'A16', width: 179.5, height: 248.6,
    thickness: 7, corner: 13.8, screen: [157.8, 227.1, 4.45], holes: 11, inset: 15.05, mic: 14.9 },
  { id: 'mini', name: 'iPad mini', detail: '8.5 英寸 · A20 Pro', width: 132.6, height: 195.3,
    thickness: 5.4, corner: 12.5, screen: [117.8, 180.5, 6.84], holes: 0, inset: 14.55, mic: 10.35 },
  { id: 'air', name: 'iPad Air 11 英寸', detail: 'M4', width: 178.5, height: 247.6,
    thickness: 6.1, corner: 13.4, screen: [157.8, 227.1, 4.4], holes: 11, inset: 12.6, mic: 14.9 },
  { id: 'ipadpro', name: 'iPad Pro 13 英寸', detail: 'M5', width: 215.5, height: 281.6,
    thickness: 5.1, corner: 14.2, screen: [198.6, 264.8, 6.55], holes: 14, inset: 14.05, mic: 13.8 }
]

function artwork(id) {
  return themedTexture(1620, 2244, (ctx, finish) => {
    ctx.scale(1.62, 1.62)
    if (id === 'ipad') {
      const colors = [['#ffaad6', '#ff5ead', '#ef005f'], ['#fff28b', '#ffdb16', '#fc8536'],
        ['#fff7f8', '#dfdce6', '#908f99'], ['#70d8ff', '#0595fa', '#171990']]
      ctx.fillStyle = colors[finish.band][0]
      ctx.fillRect(0, 0, 1000, 1400)
      const bubbles = [[500,449,569,433,-0.38], [246,780,592,254,0.11],
        [736,1024,535,173,-0.06], [500,1241,475,119,0]]
      bubbles.forEach(([x,y,w,h,r], i) => {
        const [a,b,c] = colors[(finish.band + 4 - i) % 4]
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(r)
        ctx.beginPath()
        ctx.ellipse(0, 0, w, h, 0, 0, 2 * Math.PI)
        ctx.clip()
        const g = ctx.createLinearGradient(-w * 0.17, -h, w * 0.21, h)
        g.addColorStop(0, i ? c : b)
        g.addColorStop(0.67, i ? b : c)
        g.addColorStop(1, i ? a : c)
        ctx.globalAlpha = i === 2 ? 0.88 : 1
        ctx.fillStyle = g
        ctx.fill()
        ctx.strokeStyle = '#ffffffcb'
        ctx.lineWidth = 4
        ctx.stroke()
        ctx.restore()
      })
      return
    }
    if (id === 'air') {
      const [light, tint, mid, deep, edge] = finish.screen
      ctx.fillStyle = mid
      ctx.fillRect(0, 0, 1000, 1400)
      // 各层的边缘共用折线，借明暗反差表现玻璃折射。
      for (const [x,y,path] of [
        [215,550,'M0 1387 L0 0 H510 Q547 705 0 1387'],
        [93,858,'M0 1387 V561 Q0 292 129 350 Q520 435 0 1387'],
        [267,244,'M129 350 C65 114 238 64 188 246 Q135 374 319 471 Q369 529 273 466 Z'],
        [683,510,'M0 1387 Q560 744 510 0 H1000 V432 Q931 791 0 1387'],
        [859,808,'M0 1387 Q938 800 1000 432 V951 Q989 1068 716 965 Q645 936 600 983 Z'],
        [389,1189,'M0 1387 Q387 1195 600 983 Q731 902 750 1303 Q760 1387 660 1387 Z'],
        [880,1206,'M600 983 Q700 920 798 1030 Q977 1100 1000 951 V1387 H750 Q800 1170 600 983']
      ]) {
        const face = new Path2D(path)
        const g = ctx.createRadialGradient(x,y,0,x,y,x > 800 || y > 1100 ? 228 : 522)
        g.addColorStop(0, light)
        g.addColorStop(0.6, tint)
        g.addColorStop(1, mid)
        ctx.save()
        ctx.clip(face)
        ctx.fillStyle = g
        ctx.fill(face)
        for (const [width, ink] of [[89, mid],[45, edge],[18, deep],[9, light],[4, deep]]) {
          ctx.shadowBlur = 28
          ctx.strokeStyle = ctx.shadowColor = ink
          ctx.lineWidth = width
          ctx.stroke(face)
        }
        ctx.restore()
      }
      return
    }
    ctx.fillStyle = '#020306'
    ctx.fillRect(0, 0, 1000, 1400)
    const mini = id === 'mini'
    const path = new Path2D(mini
      ? 'M113 98h1 M329 148 L809 314 C938 356 960 231 696 94 M884 431 L240 274 C35 219 -5 378 215 471 L799 693 C998 767 983 546 740 476 L147 385 M112 731h1 M325 797 L796 958 Q991 1014 831 813 M126 1273 Q42 1022 490 1277 M114 940 L888 1267'
      : 'M 52 412 V 182 Q 52 52 204 52 H 809 Q 950 52 950 188 Q 950 335 802 335 H 251 M 49 839 V 624 Q 49 510 181 510 H 839 Q 949 510 949 614 Q 949 699 818 701 L 955 797 M 222 927 H 772 Q 948 927 948 1122 Q 948 1323 772 1323 H 222 Q 53 1323 53 1122 Q 53 927 222 927 Z')
    const color = ctx.createLinearGradient(0, 0, mini ? 80 : 970, 1320)
    const palette = mini ? finish.screen : ['#f6680a','#ffdc2c','#5bddff','#1c459c','#dcf9ff','#ff9600']
    palette.forEach((c, i) => color.addColorStop(i / (palette.length - 1), c))
    ctx.lineJoin = ctx.lineCap = 'round'
    for (let i = 0; i < 90; i++) {
      const t = i / 90
      ctx.lineWidth = (1 - t) * (mini ? 163 : 112)
      ctx.globalAlpha = mini ? 0.26 * (1 - t) ** 3 + 0.018 : 0.02 + t ** 3 * 0.24
      ctx.strokeStyle = mini ? (t < 0.06 ? '#fff' : t < 0.32 ? color : '#000')
        : t > 0.63 ? '#030304' : t < 0.32 ? color : '#f3fcff'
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
  const { inset } = d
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
    grain(ctx, 19, 'source-over')
  }) : null
  const back = coating('metal', 0.41, 0.49, { map: satin })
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
    add(cam, slab(27.54, 27.54, 1.81, 7.85, 0.64, [4], -1.04), rim, 6.35, -6.08, -0.839)
    add(cam, slab(26.38, 26.38, 0.36, 7.35, 0.16), metal, 6.35, -6.08, 0.018)
    add(cam, disc(4.27, 0.23), black, 0, -12.2, 0.168).name = '激光雷达'
    add(cam, disc(1.72, 0.25), lens, 12.76, 2.13, 0.155)
  }
  const lift = pro ? 1.5 : mini ? 1.52 : 2.02
  const radius = mini ? 6.08 : 5.33
  add(cam, ring([[radius + 1.4, -0.07], [radius + 0.97, 0.12], [radius + 0.71, 0.43],
    [radius + 0.6, lift - 0.26], [radius + 0.36, lift], [radius, lift]]), rim, 0, 0, 0)
  add(cam, ring([[radius, lift], [radius - 0.27, lift - 0.1], [2.4, lift - 0.13],
    [1.85, lift - 0.36], [1.85, lift - 0.75], [0, lift - 0.75]]), black, 0, 0, 0)
  add(cam, disc(1.85, 0.16), lens, 0, 0, lift - 0.52).name = '后摄'
  add(cam, ring([[radius, -0.09], [radius - 0.18, -0.04], [2.4, -0.02], [0, -0.01]]),
    new THREE.MeshPhysicalMaterial({ color: 0x21222a, roughness: 0.103, specularColor: 0x9897ff,
      iridescence: 0.36, transparent: true, opacity: 0.24, depthWrite: false }), 0, 0, lift)
  add(cam, disc(mini ? 0.41 : pro ? 0.75 : 1.02, 0.37), black, pro ? 12.76 : 0, -d.mic, 0.062)
  if (mini || pro) add(cam, disc(2.85, 0.39),
    surface(0xfff8ee, 0.21, 0.1, { map: maps ? texture(256, 256, flashGlass) : null }),
    pro ? 12.76 : 0, pro ? -6 : -17.18, 0.1).name = '闪光灯'
  return finishModel(body, id)
}
