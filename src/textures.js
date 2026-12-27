import * as THREE from 'three'
import { dimensions } from './iphone.js'

export function texture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  if (draw) draw(canvas.getContext('2d'))
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function ellipse(ctx, x, y, rx, ry, angle, stops, offset = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(rx, ry)
  const fill = ctx.createRadialGradient(offset, 0, 0, 0, 0, 1)
  for (const [t, color] of stops) fill.addColorStop(t, color)
  ctx.fillStyle = fill
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

export function themedTexture(width, height, draw) {
  const map = texture(width, height)
  const ctx = map.image.getContext('2d')
  map.repaint = color => {
    ctx.save()
    ctx.clearRect(0, 0, width, height)
    draw(ctx, color)
    ctx.restore()
    map.needsUpdate = true
  }
  return map
}

function wallpaper(ctx, color) {
  ctx.scale(1.28, 2780 / 2170)
  if (color.screen) return proScreen(ctx, color)
  const sky = ctx.createLinearGradient(0, 0, 1000, 2170)
  for (const [t, color] of [[0, '#85cdfa'], [0.27, '#c8dfff'], [0.5, '#708be9'],
    [0.76, '#222159'], [1, '#090f27']]) sky.addColorStop(t, color)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1000, 2175)
  const wave = [
    [0, '#020e37'], [0.33, '#011b63'], [0.55, '#063282'], [0.67, '#007bdf'],
    [0.765, '#56c6ff'], [0.797, '#c1f9ff'], [0.815, '#edfaff'], [0.85, '#bcd4ff'],
    [0.91, '#8ca4f4'], [0.955, '#5c76dc'], [0.977, '#758fe8'], [0.999, '#ebfaff'], [1, '#efffff00']
  ]
  ellipse(ctx, -120, 262, 1090, 735, -0.79, wave, -0.35)
  ellipse(ctx, 1160, 1470, 1470, 855, -1.04, wave, -0.25)
  ellipse(ctx, -65, 2175, 1390, 656, -0.74, [
    [0, '#020622'], [0.45, '#041151'], [0.62, '#0b2e84'], [0.76, '#0354d8'],
    [0.914, '#0b9afa'], [0.968, '#56e0ff'], [0.99, '#aff3ff'], [0.998, '#ffffff'], [1, '#ffffff00']
  ], 0.32)
  ctx.globalCompositeOperation = 'screen'
  ellipse(ctx, 34, 696, 904, 845, -0.63, [[0, '#ff906b'], [0.42, '#f54fa1bc'], [1, '#512bfd00']])
  ellipse(ctx, 949, 36, 984, 898, 0, [[0, '#fff4db'], [0.4, '#ffe6c59e'], [1, '#eab6dc00']])
  ellipse(ctx, 161, 1778, 1135, 410, -0.8, [[0, '#9a63ff'], [0.58, '#8c51ee80'], [1, '#4119ff00']])
}

function lens(ctx) {
  ellipse(ctx, 128, 128, 129, 129, 0, [
    [0, '#010208'], [0.19, '#050718'], [0.25, '#232540'], [0.265, '#090b1b'],
    [0.29, '#292d46'], [0.32, '#02030a'], [0.47, '#101328'], [0.81, '#090912'], [1, '#030409']
  ])
  ctx.globalCompositeOperation = 'screen'
  ellipse(ctx, 111, 110, 30, 13, -0.65, [[0, '#abb9ff'], [0.45, '#544bca'], [1, '#3e27b900']])
  ellipse(ctx, 150, 146, 17, 10, -0.65, [[0, '#b0f0ff'], [0.43, '#136dbc'], [1, '#163b9800']])
  ellipse(ctx, 129, 134, 6, 6, 0, [[0, '#9b91ff'], [1, '#28168200']])
  ellipse(ctx, 56, 51, 103, 119, 0, [[0, '#252338'], [1, '#18203900']])
}

function frost(ctx) {
  const { width, height, cameraWidth, cameraInset, lensSpacing } = dimensions
  const gradient = ctx.createLinearGradient(0, 0, 768, 1632)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(1, '#d2d8e6')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 768, 1632)
  ctx.scale(768 / (width - 1.84), 1632 / (height - 1.84))
  const start = cameraInset - 0.92 - cameraWidth / 2
  ctx.beginPath()
  ctx.roundRect(start, start, cameraWidth, cameraWidth + lensSpacing, cameraWidth / 2)
  ctx.shadowColor = '#101637c9'
  ctx.shadowOffsetX = 6
  ctx.shadowOffsetY = 12
  ctx.shadowBlur = 22
  ctx.fill()
}

export function createTextures() {
  return {
    wallpaper: themedTexture(1280, 2780, wallpaper),
    lens: texture(256, 256, lens),
    frost: texture(768, 1632, frost)
  }
}

// 复用小块颗粒纹理，避免每次换色都从画布读回数百万个像素。
let noise
export function grain(ctx, amount, blend = 'overlay', stretch = 1) {
  if (!noise) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 256
    const surface = tile.getContext('2d')
    const pixels = surface.createImageData(256, 256)
    const data = pixels.data
    let seed = 42
    for (let i = 0; i < data.length; i += 4) {
      seed = Math.imul(seed, 1664525) + 1013904223
      data[i] = data[i + 1] = data[i + 2] = seed >>> 24
      data[i + 3] = 255
    }
    surface.putImageData(pixels, 0, 0)
    noise = ctx.createPattern(tile, 'repeat')
  }
  ctx.save()
  ctx.resetTransform()
  ctx.scale(stretch, 1)
  ctx.shadowColor = 'transparent'
  ctx.globalCompositeOperation = blend
  ctx.globalAlpha = amount / 255
  ctx.fillStyle = noise
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.restore()
}

// 粗糙度是线性数据。纹理只调制反射，不给浅色金属染色。
export function satin(brushed = false) {
  const map = texture(256, 256, ctx => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 256, 256)
    grain(ctx, brushed ? 126 : 87, 'source-over', brushed ? 16 : 1)
  })
  map.colorSpace = THREE.NoColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(4, 6)
  return map
}

// 两处回折与中央的圆角交界分别画，亮边沿实际曲线延伸。
function proScreen(ctx, { screen: colors }) {
  const [light, glow, mid, base, shade] = colors
  const fill = ctx.createLinearGradient(0, 0, 1000, 120)
  fill.addColorStop(0, base)
  fill.addColorStop(0.54, shade)
  fill.addColorStop(1, base)
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 1000, 2170)
  function edge(line, x, y, length) {
    const path = new Path2D(line)
    const shine = ctx.createLinearGradient(x - length, y, x + length, y)
    for (const [stop, color] of [[0, mid], [0.5, light], [1, mid]]) shine.addColorStop(stop, color)
    ctx.strokeStyle = shine
    ctx.shadowColor = glow
    for (const [width, blur, alpha] of [[12, 50, 0.09], [4, 20, 0.23], [1.45, 7, 1]]) {
      ctx.lineWidth = width
      ctx.shadowBlur = blur
      ctx.globalAlpha = alpha
      ctx.stroke(path)
    }
    ctx.globalAlpha = 1
    ctx.shadowBlur = 0
  }
  for (const offset of [0, 1480]) {
    ctx.save()
    ctx.translate(0, offset)
    ellipse(ctx, 376, 338, 690, 212, 0, [[0, glow], [0.18, mid], [1, base + '00']])
    const far = new Path2D('M380 365 H720 Q1000 365 1000 92 V690 H704 Q380 690 380 365')
    ctx.fillStyle = fill
    ctx.fill(far)
    const fold = new Path2D('M-5 0 H305 Q620 0 620 318 H310 Q0 318 -5 648 Z')
    ctx.fill(fold)
    ellipse(ctx, 466, 320, 490, 215, -0.5, [[0, mid], [0.5, base + '52'], [1, base + '00']])
    edge('M-6 670 Q-6 318 310 318 H620 Q620 365 572 365', 480, 318, 440)
    edge('M1000 92 Q1000 365 720 365 H380 Q380 318 425 318', 526, 365, 392)
    edge('M305 0 Q620 0 620 318 M380 365 Q380 690 704 690', 506, 170, 344)
    ctx.restore()
  }
  for (const y of [690, 1085, 1480]) {
    ellipse(ctx, 495, y, 518, 146, 0, [[0, glow], [0.23, mid], [1, base + '00']])
  }
  edge('M-4 1001 Q-4 690 310 690 H837 Q1000 690 1000 527', 374, 690, 525)
  edge('M-4 1264 Q-4 1085 180 1085 H820 Q1004 1085 1004 1264', 500, 1085, 576)
  edge('M820 1085 Q1004 1085 1004 906', 920, 1085, 152)
  edge('M-4 1659 Q-4 1480 180 1480 H820 Q1004 1480 1004 1659', 565, 1480, 552)
  grain(ctx, 22)
}

export function opticalGlass(ctx) {
  ellipse(ctx, 128, 128, 132, 132, 0, [
    [0, '#030306'], [0.35, '#080917'], [0.5, '#151528'], [0.55, '#292538'],
    [0.6, '#12121b'], [0.7, '#03040a'], [0.9, '#111219'], [1, '#080910']
  ])
  ctx.globalCompositeOperation = 'screen'
  ellipse(ctx, 97, 76, 70, 28, -0.68, [[0, '#958ca0'], [0.36, '#535373'], [1, '#313e7600']])
  ellipse(ctx, 182, 184, 53, 15, -0.79, [[0, '#b4a693'], [0.45, '#745f80'], [1, '#47335c00']])
  ellipse(ctx, 165, 167, 20, 9, -0.8, [[0, '#8dceff'], [1, '#17298600']])
  ellipse(ctx, 100, 116, 12, 10, 0, [[0, '#dcd8ff'], [1, '#3e47b900']])
}

export function flashGlass(ctx) {
  ellipse(ctx, 128, 128, 130, 130, 0, [[0, '#c1ab99'], [0.24, '#fff2d9'], [0.31, '#e0d1c0'],
    [0.44, '#faf6ef'], [0.74, '#c3bcc0'], [0.89, '#f9f8ff'], [1, '#aaa9ae']])
  for (let i = 18; i <= 119; i += 5) {
    ctx.strokeStyle = '#ffffffaa'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(128, 128, i, 0, Math.PI * 2)
    ctx.stroke()
  }
}

export function proTextures(d) {
  const logo = texture(128, 128, ctx => {
    const g = ctx.createLinearGradient(24, 0, 104, 128)
    g.addColorStop(0, '#fff')
    g.addColorStop(1, '#d1d1d1')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
  // 标志的 ShapeGeometry 纹理坐标是局部毫米值。
  logo.repeat.set(1 / 18.1, 1 / 18.1)
  logo.offset.set(0.5, 0.5)
  return {
    logo,
    wallpaper: themedTexture(1280, 2780, wallpaper),
    satin: satin(),
    lens: texture(256, 256, opticalGlass),
    flash: texture(256, 256, flashGlass),
    shell: texture(750, 1530, ctx => {
      const g = ctx.createLinearGradient(0, 0, 370, 1530)
      g.addColorStop(0, '#fafafa')
      g.addColorStop(1, '#e1e1e1')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 750, 1530)
      ctx.scale(750 / d.width, 1530 / d.height)
      ctx.shadowColor = '#130e1bc0'
      ctx.shadowOffsetX = -9
      ctx.shadowOffsetY = 17
      ctx.shadowBlur = 20
      ctx.beginPath()
      ctx.roundRect(d.inset, d.inset, d.width - 2 * d.inset, d.shelfHeight, 9.64)
      ctx.fill()
      grain(ctx, 34, 'source-over')
    }),
    frost: texture(740, 1150, ctx => {
      const g = ctx.createLinearGradient(0, 0, 680, 1150)
      g.addColorStop(0, '#fcfcfc')
      g.addColorStop(1, '#b3b3b3')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 740, 1150)
      grain(ctx, 29, 'source-over')
    }),
    plate: texture(1024, 600, ctx => {
      const g = ctx.createLinearGradient(0, 0, 740, 600)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(1, '#cccccc')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 1024, 600)
      ctx.scale(1024 / (d.width - d.inset * 2), 600 / d.shelfHeight)
      const x = d.lensX - d.inset, y = d.lensY - d.inset
      for (const [cx, cy] of [[x, y], [x, y + d.lensSpacing], [x + d.lensOffset, d.shelfHeight / 2]]) {
        ellipse(ctx, cx + 0.68, cy + 0.95, 12.2, 12.2, 0,
          [[0, '#17131b'], [0.62, '#150e16fa'], [0.77, '#2b172495'], [1, '#16122200']])
      }
      grain(ctx, 37, 'source-over')
    })
  }
}
