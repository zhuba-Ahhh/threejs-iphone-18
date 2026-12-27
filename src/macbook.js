import * as THREE from 'three'
import { coating, finishModel } from './finishes.js'
import { add, disc, display, group, instances, mark, slab, surface } from './geometry.js'
import { grille, panel } from './ports.js'
import { satin, texture } from './textures.js'

export const books = [
  { id: 'liquid', name: 'MacBook Pro 14 英寸', detail: 'M6 · Liquid 视网膜 XDR',
    width: 312.6, depth: 221.2, height: 15.5, size: [302.4, 196.4], lid: 3.56, track: [130, 80.9] },
  { id: 'oled', name: 'MacBook Pro 16 英寸', detail: 'M5 Max · PROLED XDR',
    width: 355.5, depth: 244.2, height: 16, size: [347.2, 226.6], lid: 3.14, track: [159, 99.7] }
]

const rows = [
  ['esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), ''],
  [...'`1234567890-=', '⌫'],
  ['⇥', ...'QWERTYUIOP[]', '∖'],
  ['中/英', ...'ASDFGHJKL', ';', '’', '↵'],
  ['⇧', ...'ZXCVBNM,./', '⇧'],
  ['fn', 'control', 'option', 'command', '', 'command', 'option', '◀', '▼', '▶']
]
const symbols = ['☼', '☼', '', '', '', '☾', '◁◁', '▷Ⅱ', '▷▷', '◁', '◁)', '◁))']
const punctuation = { '[': '「 {', ']': '」 }', '∖': '|', ';': ':', '’': '”', ',': '《 <', '.': '》 >', '/': '?' }
const units = [[1.5,1.5], [1,2], [1.5,1.5], [1.75,2.25], [2.25,2.75], [1,1,1,1.25,5.5,1.25,1,1,1,1]]

function keyboard(deck, first, maps) {
  const well = surface(0x030305, 0.72, 0, { envMapIntensity: 0.04 })
  const capMap = maps ? texture(128, 128, ctx => {
    const light = ctx.createRadialGradient(64, 86, 16, 64, 70, 85)
    light.addColorStop(0, '#fff')
    light.addColorStop(0.73, '#b7b7b7')
    light.addColorStop(1, '#888')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 128, 128)
  }) : null
  const graphite = surface(0x232328, 0.51, 0.21, { envMapIntensity: 0.16, map: capMap })
  const kb = group(deck, 0, first - 47.5, 0.008)
  kb.scale.z = 0.5
  add(kb, slab(280, 114.5, 0.28, 4.05, 0.13), well, 0, 0, 0.015)
  const shapes = new Map()
  const guides = []
  const pitch = 18.5
  for (const [row, keys] of rows.entries()) {
    let left = -15 * pitch / 2
    for (const [col, label] of keys.entries()) {
      const u = row === 5 ? units[row][col] : col === 0 ? units[row][0] : col === keys.length - 1 ? units[row][1] : 1
      const x = left + u * pitch / 2
      const y = 47.5 - row * 19
      const w = u * pitch - 1.78
      const h = row === 5 && col >= 7 ? 7.95 : 17.2
      const key = w + '/' + h
      if (!shapes.has(key)) shapes.set(key, { geometry: slab(w, h, 0.81, 1.87, 0.385), caps: [] })
      const cap = (dy, text) => shapes.get(key).caps.push({ x, y: y + dy, z: 0.511, text, row, col })
      cap(h < 10 ? -4.62 : 0, label)
      if (label === 'F' || label === 'J') guides.push({ x, y: y - 5.3, z: 0.98 })
      if (row === 5 && col === 8) cap(4.62, '▲')
      if (row === 0 && col === 13) {
        add(kb, disc(5.91, 0.12), surface(0x55545b, 0.24, 0.78), x, y, 0.93)
        add(kb, disc(5.36, 0.12), well, x, y, 0.98).name = '触控 ID'
      }
      left += u * pitch
    }
  }
  for (const { geometry, caps } of shapes.values()) {
    instances(kb, geometry, graphite, caps).name = '键帽'
  }
  instances(kb, slab(3.53, 0.59, 0.24, 0.28, 0.1), graphite, guides).name = '定位凸条'
  if (!maps) return
  const legends = texture(2240, 920, ctx => {
    ctx.scale(8, 8)
    ctx.translate(140, 57.5)
    ctx.fillStyle = '#f7f7fb'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    function label(text, x, y, size) {
      ctx.font = size + 'px -apple-system, Arial, sans-serif'
      ctx.fillText(text, x, -y)
    }
    ctx.lineWidth = 0.32
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.strokeStyle = ctx.fillStyle
    const glyph = (x, y, d) => {
      ctx.save()
      ctx.translate(x, -y)
      ctx.stroke(new Path2D(d))
      ctx.restore()
    }
    for (const { caps } of shapes.values()) for (const { x, y, text, row, col } of caps) {
      if (row === 0 && col > 0 && col < 13) {
        if (col === 3) glyph(x, y + 2, 'M-2 -1.4h2.5v1.1H-2Z M-2 0.3h2.5v1.1H-2Z M1 -1.4h1V1.4H1Z')
        else if (col === 4) glyph(x, y + 2, 'M1 0A1.23 1.23 0 1 1 0.99 -0.1 M0.6 0.8l1.2 1.2')
        else if (col === 5) glyph(x, y + 2, 'M-0.58 -1.3a0.58 0.58 0 0 1 1.16 0V0a0.58 0.58 0 0 1 -1.16 0Z M-1.2 0a1.2 1.2 0 0 0 2.4 0 M0 1.2v0.65 M-0.54 1.85h1.08')
        else label(symbols[col - 1], x, y + 2.4, col === 2 ? 5.3 : 4)
        label(text, x, y - 4.9, 2.55)
      } else if (row === 1 && col < 13) {
        label('~!@#$%^&*()_+'[col], x, y + 3.4, 3.8)
        label(text, x, y - 3.1, 4.7)
      } else if (punctuation[text]) {
        label(punctuation[text], x, y + 3.4, 4)
        label(text, x, y - 3.1, 4.65)
      } else if (row < 5 && (col === 0 || col === rows[row].length - 1)) {
        const side = col ? 1 : -1
        const tx = x + side * (pitch * units[row][col ? 1 : 0] / 2 - 6.7)
        if (row === 3 && !col) label('●', tx - 2.8, y + 4.2, 1.7)
        label(text, tx, y - 3.95, text.length > 1 ? 3.5 : 4.6)
      } else if (row === 5 && col < 7) {
        label(['◎', '⌃', '⌥', '⌘', '', '⌘', '⌥'][col], x + (col < 4 ? -4 : 4), y + (col ? 3.3 : -3.4), 4.6)
        label(text, x + (col ? 0 : 4), y - 4, 3.13)
      } else label(text, x, y, row === 5 ? 2.64 : 5.25)
    }
  })
  add(kb, new THREE.PlaneGeometry(280, 115), new THREE.MeshBasicMaterial({
    map: legends, transparent: true, depthWrite: false
  }), 0, 0, 0.932)
}

function wallpaper(oled) {
  return texture(2188, 1413, ctx => {
    ctx.scale(1.25, 1.25)
    ctx.fillStyle = '#030407'
    ctx.fillRect(0, 0, 1750, 1130)
    if (oled) {
      const bands = [[0,0,1130], [1,0,849], [2,0,1130], [3,0,565], [3,565,565], [4,0,1130], [5,0,1130]]
      for (const [i, y, h] of bands) {
        const x = i * 292
        ctx.save()
        ctx.translate(x, y)
        if (i === 1 || i === 5 || (i === 3 && y === 0)) {
          ctx.translate(0, h)
          ctx.scale(1, -1)
        }
        ctx.beginPath()
        ctx.roundRect(1, 0, 290, h, 34)
        ctx.clip()
        const g = ctx.createLinearGradient(0, 0, 0, h)
        for (const [p, c] of [[0, '#ffffff'], [0.095, '#cce1f8'], [0.36, '#7696b6'], [0.68, '#293649'], [1, '#0b0c14']]) g.addColorStop(p, c)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 292, h)
        for (let j = 0; j < 8; j++) {
          const shade = ctx.createLinearGradient(36.5 * j, 0, 36.5 * (j + 1), 0)
          for (const [p, c] of [[0, '#14182542'], [0.25, '#17243a1b'], [0.76, '#e2edff21'], [1, '#fff6ec99']]) shade.addColorStop(p, c)
          ctx.fillStyle = shade
          ctx.beginPath()
          ctx.roundRect(36.5 * j, 0, 36.5, h, 18)
          ctx.fill()
        }
        if (i % 2) {
          ctx.fillStyle = g
          ctx.globalAlpha = 0.32
          ctx.globalCompositeOperation = 'screen'
          ctx.fillRect(0, 0, 292, h)
        }
        ctx.restore()
      }
    } else {
      const bars = ['M -40 40 H 1000 A 151 151 0 0 1 1000 342 H 432 A 271 271 0 0 0 161 613 V 1200',
        'M 492 1210 V 816 Q 492 636 670 636 H 1070 A 141 141 0 0 1 1070 918 H 946 A 106 106 0 0 0 946 1130 H 1880',
        'M 1840 686 H 1690 Q 1435 686 1435 439 V 206 A 130 130 0 0 1 1695 206 V 376 H 1840']
      const g = ctx.createLinearGradient(0, 0, 1700, 850)
      for (const [t,c] of [[0,'#3b4456'],[0.35,'#e9e6ea'],[0.62,'#7a8092'],[0.85,'#161d2a'],[1,'#c3cde5']]) g.addColorStop(t,c)
      ctx.strokeStyle = g
      for (const path of bars) {
        const line = new Path2D(path)
        for (let w = 195; w > 0; w -= 4) {
          ctx.globalAlpha = 0.02 + (1 - w / 195) ** 3 * 0.29
          ctx.lineWidth = w
          ctx.stroke(line)
        }
        ctx.strokeStyle = '#050608'
        ctx.globalAlpha = 1
        ctx.lineWidth = 46
        ctx.stroke(line)
        ctx.strokeStyle = g
      }
    }
  })
}

export function createBook(d, maps = false, angle = 107) {
  const { width: w, depth, height, lid, size: [sw, sh], track } = d
  const oled = d.id === 'oled'
  const body = new THREE.Group()
  const metal = coating('metal', 0.62, 0.72, { envMapIntensity: 0.51, roughnessMap: maps ? satin() : null })
  const black = surface(0x0d0e12, 0.41, 0.28, { envMapIntensity: 0.3 })
  const foot = 1.04, seam = 0.6, top = height - lid - seam
  const r = 10.2, lower = 3.45, upper = 0.49
  const deck = group(body, 0, top)
  deck.rotation.x = -Math.PI / 2
  add(deck, slab(w, depth, top - foot, r, upper, [1,3], lower), metal, 0, 0, (foot - top) / 2).name = '底壳'
  const ports = oled ? [32, 50.9, 65.7, 78.3] : [27.4, 45.9, 60.6, 73.5]
  for (const sign of [-1, 1]) {
    const side = group(body, sign * w / 2, (top + foot + lower - upper) / 2)
    side.rotation.y = sign * Math.PI / 2
    const left = [['mag', ports[0]], ['usb', ports[1]], ['usb', ports[2]], ['jack', ports[3]]]
    const right = [['hdmi', ports[0]], ['usb', ports[1]], ['sd', oled ? 73.6 : 69.4]]
    panel(side, depth - r * 2, top - foot - lower - upper, metal,
      (sign === -1 ? left : right).map(([type, pos]) => [type, sign * (depth / 2 - pos)]))
    const vent = add(side, slab(depth * 0.45, 1.02, 0.48, 0.51, 0.22), black,
      sign * depth * 0.018, -(top - foot - lower - upper) / 2 - 0.65, -0.32)
    vent.rotation.x = 0.25
    for (const end of [-1, 1]) {
      add(deck, disc(10.12, foot), black, sign * (w / 2 - 25.6), end * (depth / 2 - 25.6), foot / 2 - top)
      add(deck, disc(0.9, 0.04), black, sign * (w / 2 - 15.4), end * (depth / 2 - 10.2), foot - top)
    }
  }
  const row = depth / 2 - (oled ? 31.5 : 26.4)
  keyboard(deck, row, maps)
  for (const sign of [-1, 1]) {
    grille(deck, oled ? 24 : 11, 87, 1.22, 0.295, sign * (w / 4 + 70), row - 47.5, 0.04)
  }
  const ty = -depth / 2 + track[1] / 2 + 5.18
  add(deck, slab(track[0], track[1], 0.2, 4.68, 0.09), black, 0, ty, -0.081)
  add(deck, slab(track[0] - 0.58, track[1] - 0.58, 0.3, 4.48, 0.13), metal, 0, ty, -0.074).name = '触控板'
  add(deck, slab(54.5, 3.8, 0.66, 1.87, 0.3), coating('cut', 0.38, 0.7), 0, -depth / 2 + 1.92, -0.266)
  const hinge = group(body, 0, top - 0.21, -depth / 2 + 2.42)
  hinge.rotation.y = Math.PI / 2
  const hingeWidth = w - 75
  add(hinge, disc(2.13, hingeWidth), black, 0, 0, 0)
  for (const sign of [-1,1]) add(hinge, disc(2.16, 14), metal, 0, 0, sign * (hingeWidth / 2 - 7))

  const screen = group(body, 0, height - lid / 2, -depth / 2)
  screen.name = '上盖'
  add(screen, slab(w, depth, lid - 0.37, r, 0.84), metal, 0, depth / 2, -0.185)
  add(screen, slab(w - 1.15, depth - 1.15, 0.49, r - 0.55, 0.2), black, 0, depth / 2, lid / 2 - 0.27)
  const back = group(screen, 0, depth / 2, -lid / 2)
  back.rotation.y = Math.PI
  mark(back, surface(0x232426, 0.18, 0.84, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 }), 46.3, 0, 0)
  const margin = (w - sw) / 2, front = lid / 2
  const panelGlass = display(maps ? wallpaper(oled) : null, 0.083)
  add(screen, slab(sw, sh, 0.08, oled ? 6.4 : 5.51, 0.039),
    panelGlass, 0, depth - margin - sh / 2, front - 0.04).name = '显示屏'
  const camY = depth - margin - (oled ? 5.2 : 3.57)
  add(screen, slab(oled ? 12.21 : 35.4, oled ? 6.92 : 8.11, 0.056, oled ? 3.46 : 2.32, 0.023),
    black, 0, camY, front + 0.005).name = oled ? '灵动岛' : '屏幕开口'
  add(screen, disc(1.45, 0.046), surface(0x1c2332, 0.17, 0.67), 0, camY, front + 0.04)
  body.setAngle = degrees => {
    body.angle = THREE.MathUtils.clamp(degrees, 0, 135)
    const tilt = THREE.MathUtils.degToRad(body.angle)
    screen.rotation.x = Math.PI / 2 - tilt
    screen.position.y = height - lid / 2 - 1.29 * Math.sin(tilt)
    panelGlass.emissiveIntensity = THREE.MathUtils.smoothstep(body.angle, 6, 22)
  }
  body.setAngle(angle)
  return finishModel(body, d.id)
}
