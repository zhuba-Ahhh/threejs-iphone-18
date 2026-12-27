import * as THREE from 'three'
import { add, disc, display, group, instances, ring, slab, surface } from './geometry.js'
import { coating, finishModel } from './finishes.js'
import { rectangle } from './ports.js'
import { satin, texture, themedTexture } from './textures.js'
import { crown, signed, sweep } from './wear.js'

export const watches = [
  { id: 'series12', name: 'Apple Watch Series 12', detail: '46 / 47 毫米', width: 40, height: 46, thickness: 9.7, ceramic: [41,47,9.85], pixels: [416,496] },
  { id: 'series42', name: 'Apple Watch Series 12', detail: '42 / 43 毫米', width: 37, height: 42, thickness: 9.7, ceramic: [37,43,9.85], pixels: [374,446] },
  { id: 'ultra4', name: 'Apple Watch Ultra 4', detail: '49 毫米', width: 44, height: 49, thickness: 12, pixels: [422,514] },
  { id: 'se3', name: 'Apple Watch SE 3', detail: '44 毫米', width: 38, height: 44, thickness: 10.7, pixels: [368,448] },
  { id: 'se40', name: 'Apple Watch SE 3', detail: '40 毫米', width: 34, height: 40, thickness: 10.7, pixels: [324,394] }
]

function drawDial(ctx, color, ultra, se, face) {
  const { type } = color
  const light = color.name === '夜蓝色'
  const dial = light ? '#222632' : color.dial
  ctx.scale(2, 2)
  ctx.fillStyle = light ? '#b0c1e1' : '#030305'
  ctx.fillRect(0, 0, 416, 496)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const text = (label, x, y, font, ink = dial, scale = 1) => {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(scale,1)
    ctx.fillStyle = ink
    ctx.font = font
    ctx.fillText(label, 0, 0)
    ctx.restore()
  }
  const arc = (x,y,r,ink,width,amount = 1) => {
    ctx.beginPath()
    ctx.arc(x, y, r, -Math.PI/2, (amount * 2 - 0.5) * Math.PI)
    ctx.strokeStyle = ink
    ctx.lineWidth = width
    ctx.stroke()
  }
  const subdial = (x,y,i) => {
    arc(x,y,24,light ? '#1a1b24' : dial + '20',45)
    const accent = light ? '#dde2fa' : dial
    if (i === 1) {
      for (let j = 0; j < 3; j++) arc(x,y,29-9*j,ultra ? ['#ff4363','#aeef28','#12dcdd'][j] : accent,6,0.86-j*0.11)
    } else if (i === 2) {
      const ink = ultra ? '#abdf44' : accent
      arc(x,y,31,ink,3,0.77)
      text('12',x,y-3,'600 27px Arial',ink)
      text('16',x,y+17,'500 12px Arial',ink)
    } else {
      ctx.save()
      ctx.translate(x,y)
      ctx.strokeStyle = ultra ? '#ff5363' : accent
      ctx.lineWidth = 5
      ctx.stroke(new Path2D('M-28 0H-15L-8 -14L1 17L9 -23L16 0H28'))
      ctx.restore()
    }
  }
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (face === 1) {
    // 彩色轨道与三根指针共用同一圆心。
    ctx.fillStyle = '#070911'
    ctx.fillRect(0,0,416,496)
    const glow = ctx.createConicGradient(-Math.PI/2,208,248)
    for (const [j,ink] of ['#ff9278','#ffcc7f','#d8f7b4','#7fe6ec','#9793ff','#f89ac5','#ff9278'].entries()) {
      glow.addColorStop(j/6,ink)
    }
    for (let i = 0; i < 60; i++) {
      ctx.save()
      ctx.translate(208,248)
      ctx.rotate(i*Math.PI/30)
      ctx.fillStyle = i%5 ? '#737684' : '#e6ecff'
      ctx.fillRect(-1.5,-190,3,i%5 ? 6 : 14)
      ctx.restore()
    }
    for (const [i,amount] of [0.846,0.15,0.5].entries()) {
      const r = 149-i*26
      arc(208,248,r,'#202431',18)
      arc(208,248,r,glow,18,amount)
      const a = amount*Math.PI*2
      arc(208+Math.sin(a)*r,248-Math.cos(a)*r,5,'#fff',5)
    }
    text('10:09',208,243,'600 54px Arial','#ffffff')
    text('星期三',208,287,'500 20px sans-serif','#b6bbd2')
    return
  }
  if (face === 2) ultra = !ultra && type !== '铝金属'
  if (face === 2 || ultra || type !== '铝金属') {
    const analog = !ultra
    const count = ultra ? 160 : 60
    for (let i = 0; i < count; i++) {
      if (type === '陶瓷' && i % 5) continue
      const a = 2 * Math.PI * i / count
      const c = Math.cos(a), s = Math.sin(a)
      const t = (Math.abs(c/198)**4 + Math.abs(s/237)**4) ** -0.25
      ctx.save()
      ctx.translate(208,248)
      ctx.rotate(a)
      ctx.strokeStyle = ultra ? (i % 10 ? '#a0a3ab' : dial) : dial
      ctx.lineWidth = ultra ? 2.5 : i % 5 ? 4 : 7
      ctx.beginPath()
      ctx.moveTo(t,0)
      ctx.lineTo(t - (ultra ? (i % 5 ? 6 : 14) : i % 5 ? 11 : 27),0)
      ctx.stroke()
      ctx.restore()
    }
    if (analog) {
      text('1 星期三',208,163,'600 25px sans-serif')
      subdial(129,252,0)
      subdial(287,252,2)
      subdial(208,334,1)
      for (const [angle, len, width, ink] of [[-1,109,14,'#fff'],[0.94,157,11,'#fff'],[3.25,202,3,dial]]) {
        ctx.save()
        ctx.translate(208,248)
        ctx.rotate(angle)
        ctx.fillStyle = ink
        ctx.beginPath()
        ctx.roundRect(-width/2,-len,width,len+16,width/2)
        ctx.fill()
        if (width > 3) {
          ctx.fillStyle = '#18191f'
          ctx.fillRect(-width/4,-len+6,width/2,len-43)
        }
        ctx.restore()
      }
      arc(208,248,6,dial,5)
      return
    }
  }
  text('4月1日星期三',208,ultra ? 68 : 51,'500 24px sans-serif',ultra ? 'white' : dial)
  if (ultra) {
    text('10:09',208,148,'bold 116px Arial','white',0.89)
    ctx.fillStyle = '#1e1e22'
    ctx.beginPath()
    ctx.roundRect(37,218,342,123,25)
    ctx.fill()
    text('62 次/分',110,246,'600 23px sans-serif','#ff5c59')
    text('静息心率',303,246,'500 20px sans-serif','#bcbcc6')
    for (let i = 0; i < 44; i++) {
      const y = 302 + 9 * Math.sin(i * 0.42) + 6 * Math.sin(i * 1.3) - (i % 7 === 0 ? 12 : 0)
      ctx.fillStyle = i > 27 ? '#ff9067' : '#ff5551'
      ctx.beginPath()
      ctx.roundRect(56 + i*6.95,y-9,4,18,2)
      ctx.fill()
    }
  } else if (se) {
    ctx.strokeStyle = dial
    ctx.lineWidth = 13
    ctx.stroke(new Path2D('M37 99H54V329'))
    for (const x of [86,236,322]) {
      ctx.beginPath()
      ctx.roundRect(x,99,57,x === 322 ? 116 : 230,24)
      ctx.stroke()
    }
    ctx.stroke(new Path2D('M379 159V305Q379 329 354 329H331'))
    for (const y of [167,265]) arc(190,y,5,dial,8)
  } else {
    text('10:09',204,222,'320px "Times New Roman"',dial,0.526)
  }
  for (let i = 0; i < 3; i++) subdial(208 + (i-1)*(ultra ? 108 : 120),ultra ? 403 : 420,i)
}

// 编织带保留两侧收边和独立的后扣，网眼按表带曲面展开。
function wovenBand(parent, h, mesh, withTextures) {
  const w = h < 44 ? 20 : 22
  const reach = h < 44 ? 54 : 59
  const map = withTextures ? texture(128,128,ctx => {
    ctx.fillStyle = mesh ? '#787878' : '#3a3b4b'
    ctx.fillRect(0,0,128,128)
    ctx.lineCap = 'round'
    for (let j = -1; j < 9; j++) for (let i = -1; i < 9; i++) {
      const x = i*16, y = j*16, flip = j%2 ? -1 : 1
      for (const [dy,width,color] of [[2,13,'#15141e'],[0,11,'#bababe'],[-2,4,'#ffffff']]) {
        ctx.beginPath()
        ctx.moveTo(x,y+dy)
        ctx.lineTo(x+12,y+flip*9+dy)
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.stroke()
      }
    }
  }) : null
  if (map) {
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(mesh ? 15 : 9, mesh ? 27 : 14)
  }
  const fabric = surface(mesh ? 0xd4cec4 : 0x4c608a,mesh ? 0.36 : 0.82,mesh ? 0.65 : 0,{ map })
  const path = new THREE.CubicBezierCurve3(new THREE.Vector3(0,h/2-2,-1),
    new THREE.Vector3(0,h/2+20,-12),new THREE.Vector3(0,h/2+18,-reach),new THREE.Vector3(0,9,-reach))
  const p = new THREE.Vector3(), t = new THREE.Vector3()
  const loop = sweep(56,80,(u,v) => {
    if (!u) {
      path.getPointAt(v,p)
      path.getTangentAt(v,t)
    }
    const a = 2*Math.PI*u
    const x = (w/2+4*Math.max(0,1-v*9)**2)*signed(Math.cos(a),0.31)
    const z = (mesh ? 0.9 : 1.45)*signed(Math.sin(a),0.48)
    return [x,p.y+t.z*z,p.z-t.y*z]
  })
  // 横向按实际宽度分配经线，避免表带中部被拉伸。
  const { position, uv } = loop.attributes
  for (let i = 0; i < uv.count; i++) {
    const half = w/2 + 4*Math.max(0,1-uv.getY(i)*9)**2
    const u = (1-position.getX(i)/half)/4
    uv.setX(i,uv.getX(i) < 0.5 ? u : 1-u)
  }
  for (const sign of [-1,1]) add(parent,loop,fabric,0,0,0).scale.y = sign
  const clasp = group(parent,0,0,-reach)
  const metal = surface(0xc8c2b9,0.34,0.78)
  add(clasp,slab(w+0.6,21,3.5,3.2,1.06),mesh ? metal : surface(0x303951,0.65),0,0,0)
  add(clasp,slab(w-1.1,16.8,0.98,2.44,0.44),mesh ? metal : fabric,0,0,-1.66)
  add(clasp,slab(w-5.4,0.74,0.27,0.35,0.13),surface(0x1d222a,0.6),0,-6,-2.1)
}

function strap(parent, h, ultra, metal) {
  const material = coating('band',0.72,0.02)
  const width = ultra ? 23 : h < 44 ? 20 : 22
  const half = width / 2, r = ultra ? 1.8 : 1.28
  const reach = h < 44 ? 54 : 59
  const rear = group(parent,0,0,-reach)
  rear.rotation.y = Math.PI
  const buckle = rectangle(0,0,width-0.3,34.6,0.3)
  for (let i = -2; i <= 2; i++) buckle.holes.push(rectangle(0,i*6.6,ultra ? 5.5 : 3.3,3.3,1.6))
  add(rear,new THREE.ExtrudeGeometry(buckle, { bevelSize: 0.15, bevelThickness: 0.16, depth: 2*r-0.32,
    bevelSegments: 4, curveSegments: 10 }),material,0,0,-r+0.16)
  if (ultra) {
    const path = rectangle(0,0,width+3.6,8.2,3.8).getSpacedPoints(88)
    const loop = new THREE.CatmullRomCurve3(path.slice(0,-1).map(p => new THREE.Vector3(p.x,0,p.y)),true)
    for (const y of [-12,9.9]) add(rear,new THREE.TubeGeometry(loop,112,1.1,16,true),metal,0,y,0)
    add(rear,slab(2.68,11.2,1.8,1.31,0.72),metal,0,-7.55,4.1).rotation.x = -0.19
  } else {
    add(rear,slab(width+0.26,18,1.9,6.2,0.9),material,0,-9,r+0.87)
    add(rear,disc(3.95,0.57),metal,0,-6.6,r+1.94)
  }
  const path = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0,h/2-2,-1.1), new THREE.Vector3(0,h/2+19,-10),
    new THREE.Vector3(0,h/2+18,-reach), new THREE.Vector3(0,17.26,-reach))
  const p = new THREE.Vector3(), t = new THREE.Vector3()
  const loop = sweep(48,ultra ? 224 : 64,(u,v) => {
    if (u === 0) {
      path.getPointAt(v,p)
      path.getTangentAt(v,t)
    }
    const a = 2*Math.PI*u
    const flare = (ultra ? 2.4 : 4.5) * Math.max(0,1-7*v)**2
    const x = (half+flare)*signed(Math.cos(a),0.19)
    const radius = ultra ? 1.83+0.56*Math.cos(2*Math.PI*14*v) : r
    const z = -radius*signed(Math.sin(a),0.7)
    return [x,p.y-t.z*z,p.z+t.y*z]
  })
  for (const side of [-1,1]) add(parent,loop,material,0,0,0).scale.y = side
  if (ultra) {
    const ports = []
    for (let i = 1; i <= 13; i++) {
      path.getPointAt(i/14,p)
      for (const x of [-half-0.01,half+0.01]) for (const y of [-p.y,p.y]) ports.push({ x, y, z: p.z })
    }
    instances(parent,disc(0.86,0.1).rotateY(Math.PI/2),surface(0x4b4945,0.81),ports).name = '表带开孔'
  }
}

function sensor(parent, t, se, ultra, metal) {
  const back = group(parent,0,0,-t/2)
  back.rotation.y = Math.PI
  const glass = surface(0x1e202a,0.17,0.38,{ envMapIntensity: 0.54 })
  const dark = surface(0x101119,0.27,0.29)
  const sapphire = surface(0x21465d,0.11,0.46)
  const dome = [[13.35,-0.19],[13.3,0.09],[12.87,0.36],[11.7,0.83],[10.2,1.19],[8,1.48],[5.8,1.57],[0,1.57]]
  add(back,ring(dome),glass,0,0,0)
  for (const [radius,z] of [[12.95,0.35],[9.3,1.33],[5.85,1.58]]) {
    add(back,new THREE.TorusGeometry(radius,0.075,8,100),metal,0,0,z)
  }
  for (let i = 0; i < 4; i++) {
    const quadrant = group(back)
    quadrant.rotation.z = i*Math.PI/2
    add(quadrant,disc(1.55,0.07),dark,0,3.52,1.57)
    add(quadrant,ring([[1.12,0],[1.04,0.044],[0.74,0.088],[0,0.105]]),sapphire,0,3.52,1.605)
    add(quadrant,disc(0.69,0.07),surface(0x257561,0.13,0.2),2.17,2.17,1.58)
  }
  if (se) {
    for (const [r,z] of [[6.6,1.54],[7.2,1.52],[7.9,1.49],[8.6,1.41],[9.8,1.25],[10.4,1.15],[11,1.01]]) {
      add(back,new THREE.TorusGeometry(r,0.054,8,96),dark,0,0,z)
    }
    add(back,disc(2.13,0.08),sapphire,0,0,1.61)
  } else {
    // 径向刻线贴合后盖弧面，侧看时也不会悬空。
    const grooves = dome.slice(2,7).map(([r,z]) => new THREE.Vector2(r,z+0.018))
    const strip = new THREE.LatheGeometry(grooves,1,0,0.011).rotateX(Math.PI/2)
    const ticks = new THREE.InstancedMesh(strip,metal,36)
    for (let i = 0; i < ticks.count; i++) {
      const a = 2*Math.PI*i/ticks.count
      ticks.setMatrixAt(i,new THREE.Matrix4().makeRotationZ(a))
    }
    back.add(ticks)
  }
  if (ultra) {
    const star = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = i*Math.PI/5, r = i%2 ? 0.42 : 0.74
      star[i ? 'lineTo' : 'moveTo'](r*Math.cos(a),r*Math.sin(a))
    }
    for (const x of [-12.8,12.8]) for (const y of [-17.1,17.1]) {
      add(back,disc(1.48,0.13),dark,x,y,0)
      add(back,disc(1.29,0.16),metal,x,y,0.031)
      add(back,new THREE.ShapeGeometry(star),dark,x,y,0.13)
    }
  }
}

export function createWatch(d, withTextures = false, bare = false, band = 0) {
  const { width: w,height: h,thickness: t } = d
  const ultra = d.id === 'ultra4', se = d.id.startsWith('se')
  const model = new THREE.Group()
  const head = group(model)
  const shell = group(head)
  shell.name = '表壳'
  const metal = coating('metal',0.27,0.73)
  const brushed = withTextures && !se ? satin(true) : null
  if (brushed) metal.addEventListener('dispose', () => {
    if (!metal.roughnessMap) brushed.dispose()
  })
  const seal = surface(0x121116,0.51,0.14)
  const glass = surface(0x050509,0.135,0.16,{ envMapIntensity: 0.34 })
  const r = w * (ultra ? 0.305 : 0.316)
  const lip = ultra ? 0.48 : 2.66
  add(shell,slab(w,h,t-lip,r,ultra ? 1.75 : 1.12,[],ultra ? 1.93 : 3.36),metal,0,0,-lip/2)
  if (ultra) {
    const guard = rectangle(0,0,w-2.26,h-1.65,r-1.83)
    guard.holes.push(rectangle(0,0,w-4.2,h-4.2,r-2.85))
    const rim = new THREE.ExtrudeGeometry(guard,{ depth: 0.65, bevelThickness: 0.18,
      bevelSize: 0.18, bevelSegments: 5, curveSegments: 24 })
    add(shell,rim,metal,0,0,t/2-0.83)
  }
  const border = ultra ? 3.8 : 0.49
  const front = t/2-(ultra ? 0.14 : 0.04)
  add(shell,slab(w-border,h-border,lip+0.4,r-border/2,ultra ? 0.31 : 2.92,[],0.09),glass,0,0,front-(lip+0.4)/2)
  const [dw, dh] = d.pixels.map(n => n * 25.4/326)
  model.face = 0
  const map = withTextures ? themedTexture(832,992,(ctx,c) => drawDial(ctx,c,ultra,se,model.face)) : null
  const screen = add(model,slab(dw,dh,0.045,dw*0.286,0.019),map ? display(map,0.09) : glass,0,0,front+0.0175)
  screen.name = '显示屏'
  const right = group(head,w/2,0,-0.42)
  right.rotation.y = Math.PI/2
  const left = group(head,-w/2,0,-0.42)
  left.rotation.y = -Math.PI/2
  const cy = h*0.184
  if (ultra) {
    add(right,slab(8.53,29.8,2.57,4.25,1.14),metal,0,-0.17,0.52)
    add(right,slab(9.1,12.4,3.36,4.54,1.29),metal,0,cy,0.75)
    add(left,slab(4.4,13.5,0.29,2.19,0.12),seal,0,-3.5,0)
    add(left,slab(3.96,13,0.82,1.97,0.28),surface(0xf85807,0.29,0.46),0,-3.5,0.22).name = '操作按钮'
    for (let i = -1; i <= 1; i++) {
      const count = i ? 3 : 2
      for (let j = 0; j < count; j++) add(left,disc(0.71,0.22),seal,i*1.85,9+(j-(count-1)/2)*2.12,0)
    }
    for (const side of [left,right]) {
      for (const y of [-17.7,17.7]) {
        add(side,disc(0.6,0.24),seal,0,y,-1.13).rotation.x = -Math.sign(y)*0.386
      }
    }
    add(left,disc(0.86,0.23),seal,0,-13.64,-0.17).rotation.x = 0.096
  } else {
    add(left,slab(1.12,9.5,0.16,0.55,0.06),seal,0,1,0)
  }
  const wheel = crown(right,metal,ultra ? 4.97 : 3.7,ultra ? 2.47 : 2.52,ultra ? 'ultra' : 'watch')
  wheel.position.set(0,cy,ultra ? 2.18 : -0.01)
  const base = ultra ? 1.8 : 0
  add(right,disc(0.54,0.14),seal,0,0.62,base)
  add(right,slab(3.54,13.5,0.19,1.76,0.07),seal,0,-7.46,base)
  add(right,slab(3.17,13.05,0.52,1.57,0.18),metal,0,-7.46,base+0.14)
  for (const sign of [-1,1]) {
    const release = group(head,0,sign*(h/2-4.15),-t/2)
    add(release,slab(9.38,2.05,0.14,1.02,0.05),seal,0,0,0)
    add(release,slab(9.04,1.78,0.22,0.88,0.07),metal,0,0,-0.04)
    const slot = group(head,0,sign*(h/2-0.38),-1.03)
    slot.rotation.x = -sign*Math.PI/2
    add(slot,slab(w*0.59,2.49,0.84,1.24,0.38),seal,0,0,0)
  }
  sensor(head,t,se,ultra,metal)
  const bandName = ['原配表带','编织表带','金属网带'][band]
  if (!bare) {
    const loop = group(model)
    loop.name = bandName
    if (band) wovenBand(loop,h,band === 2,withTextures)
    else strap(loop,h,ultra,metal)
  }
  let finish
  model.setFace = index => {
    model.face = (index % 3 + 3) % 3
    map?.repaint(finish)
  }
  return finishModel(model,d.id,color => {
    finish = color
    const ceramic = color.type === '陶瓷'
    const [width,height,depth] = ceramic ? d.ceramic : [w,h,t]
    head.scale.set(width/w,height/h,depth/t)
    screen.position.z = depth/2 - (ultra ? 0.14 : 0.04) + 0.0175
    metal.metalness = ceramic ? 0.04 : 0.74
    const titanium = color.type === '钛金属'
    metal.roughness = ceramic ? 0.13 : titanium ? (ultra ? 0.44 : 0.25) : 0.35
    if (brushed && !!metal.roughnessMap !== titanium) {
      metal.roughnessMap = titanium ? brushed : null
      metal.needsUpdate = true
    }
    model.detail = height + ' 毫米 · ' + color.type + (bare ? '' : ' · ' + bandName)
  })
}
