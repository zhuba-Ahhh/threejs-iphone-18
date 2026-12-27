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
  if (color.screen) {
    ctx.scale(1.28, 1.28)
    return proScreen(ctx, color)
  }
  ctx.scale(1.28, 1.28)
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
export function grain(ctx, amount) {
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
  ctx.shadowColor = 'transparent'
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = amount / 255
  ctx.fillStyle = noise
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.restore()
}

function proScreen(ctx, { screen: colors }) {
  ctx.fillStyle = colors[4]
  ctx.fillRect(0, 0, 1000, 2170)
  for (const [x, y, width, height, radius] of [
    [-260, -330, 1180, 1430, 275], [-220, 370, 1340, 1280, 430],
    [354, -140, 870, 1175, 355], [-10, 981, 1160, 1280, 362],
    [-540, 1430, 1310, 1090, 400], [310, 1640, 1180, 1110, 460]
  ]) {
    const g = ctx.createLinearGradient(x + width * 0.2, y, x + width * 0.56, y + height)
    for (const [t, i] of [[0, 0], [0.034, 1], [0.16, 2], [0.49, 3], [0.72, 4], [1, 2]]) g.addColorStop(t, colors[i])
    ctx.fillStyle = g
    ctx.lineWidth = 2
    ctx.strokeStyle = colors[0]
    ctx.shadowBlur = 58
    ctx.shadowColor = colors[1]
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, radius)
    ctx.fill()
    ctx.stroke()
  }
  grain(ctx, 9)
}

export function opticalGlass(ctx) {
  ellipse(ctx, 128, 128, 132, 132, 0, [
    [0, '#030306'], [0.35, '#080917'], [0.5, '#151528'], [0.55, '#292538'],
    [0.6, '#12121b'], [0.7, '#03040a'], [0.9, '#111219'], [1, '#080910']
  ])
  ctx.globalCompositeOperation = 'screen'
  ellipse(ctx, 98, 89, 68, 29, -0.68, [[0, '#988dad'], [0.36, '#53538b'], [1, '#313e7600']])
  ellipse(ctx, 188, 186, 53, 15, -0.79, [[0, '#beaf9d'], [0.45, '#745f80'], [1, '#47335c00']])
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
  return {
    wallpaper: themedTexture(1000, 2170, proScreen),
    lens: texture(256, 256, opticalGlass),
    flash: texture(256, 256, flashGlass),
    shell: texture(750, 1530, ctx => {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, 750, 1530)
      ctx.scale(750 / d.width, 1530 / d.height)
      ctx.shadowColor = '#130e1bc0'
      ctx.shadowOffsetX = -7
      ctx.shadowOffsetY = 11
      ctx.shadowBlur = 20
      ctx.beginPath()
      ctx.roundRect(d.inset, d.inset, d.width - 2 * d.inset, d.shelfHeight, 9.64)
      ctx.fill()
    }),
    frost: texture(740, 1150, ctx => {
      const g = ctx.createLinearGradient(0, 0, 680, 1150)
      g.addColorStop(0, '#fcfcfc')
      g.addColorStop(1, '#c1c1c1')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 740, 1150)
      grain(ctx, 16)
    }),
    plate: texture(1024, 600, ctx => {
      const g = ctx.createLinearGradient(0, 0, 740, 600)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(1, '#d6d6d6')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 1024, 600)
      ctx.scale(1024 / (d.width - d.inset * 2), 600 / d.shelfHeight)
      const x = d.lensX - d.inset
      for (const [cx, cy] of [[x, x], [x, x + d.lensSpacing], [x + 18.3, d.shelfHeight / 2]]) {
        ellipse(ctx, cx + 0.45, cy + 0.77, 11.7, 11.7, 0,
          [[0, '#17131b'], [0.65, '#211622ed'], [0.8, '#3525374c'], [1, '#16122200']])
      }
      grain(ctx, 14)
    })
  }
}
