import * as THREE from 'three'
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'
import { add, disc, group, ring, slab, surface } from './geometry.js'
import { panel, rectangle } from './ports.js'
import { texture } from './textures.js'
import { signed, sweep } from './wear.js'

const fifth = { name: 'AirPods 5', width: 50.1, height: 46.2, depth: 21.2, bud: [18.3,30.2,18.1] }
export const airpods = [
  { ...fifth, id: 'pods5', detail: '无线充电盒', speaker: true },
  { ...fifth, id: 'pods5usb', detail: 'USB-C 充电盒', speaker: false },
  { id: 'podspro', name: 'AirPods Pro 3', detail: 'MagSafe 充电盒', speaker: true,
    width: 62.2, height: 47.2, depth: 21.8, bud: [19.2,30.9,27] }
]

// 同一个光滑曲面连接耳柄和耳塞。按曲面位置投影网罩和传感器，避免平面贴片翘边。
function earpiece(d, plastic, withTextures) {
  const pro = d.id === 'podspro'
  const bud = new THREE.Group()
  const stem = pro ? -5.96 : -5.72
  const bottom = pro ? -22.2 : -21.47
  const mesh = surface(0x14151a,0.7,0.31)
  const sensor = surface(0x101115,0.24,0.1,{ envMapIntensity: 0.23 })
  const metal = surface(0xadaeb3,0.32,0.77)
  if (withTextures) {
    mesh.color.setHex(0xffffff)
    mesh.map = texture(256,256,ctx => {
      ctx.fillStyle = '#3f4042'
      ctx.fillRect(0,0,256,256)
      ctx.fillStyle = '#080809'
      for (let y = 0; y <= 32; y++) for (let x = 0; x <= 32; x++) {
        ctx.beginPath()
        ctx.arc(8*x+4*(y%2),y*8,3.43,0,Math.PI*2)
        ctx.fill()
      }
    })
  }
  const headW = pro ? 9.6 : 9.15
  function distance(x,y,z) {
    const head = (Math.sqrt((x/headW)**2 + ((y+0.17*z)/8.53)**2 + (z/9.25)**2) - 1)*8.6
    const shaft = Math.sqrt(x*x + ((z-stem)*0.94)**2 + Math.max(0,y,bottom+1.54-y)**2) - 3.12
    const blend = Math.max(3.5 - Math.abs(head-shaft),0)
    return Math.max(bottom-y,Math.min(head,shaft)-blend*blend/14)
  }
  const n = 82
  const field = new MarchingCubes(n,plastic,false,false,81000)
  field.isolation = 0
  let i = 0
  for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    field.field[i++] = -distance((x/n-0.5)*23,(y/n-0.5)*35-6.5,(z/n-0.5)*23)
  }
  field.update()
  const body = new THREE.BufferGeometry()
  for (const name of ['position','normal']) {
    body.setAttribute(name,new THREE.BufferAttribute(field.geometry.attributes[name].array.slice(0,field.count*3),3))
  }
  body.scale(11.5,17.5,11.5)
  add(bud,body,plastic,0,-6.5,0)

  function vent(direction, w, h, angle, material, offset = 0.034) {
    const n = new THREE.Vector3(...direction).normalize()
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),n).normalize().applyAxisAngle(n,angle)
    const up = new THREE.Vector3().crossVectors(n,right)
    const p = new THREE.Vector3()
    const geometry = sweep(24,32,(u,v) => {
      const t = (v-0.5)*4
      const edge = THREE.MathUtils.clamp(t,-1,1)
      const a = (t-edge)*Math.PI/2
      const x = (u-0.5)*w*Math.cos(a)
      const y = ((h-w)*edge + w*Math.sin(a))/2
      let low = 0, high = 13
      for (let k = 0; k < 14; k++) {
        const r = (low+high)/2
        p.copy(n).multiplyScalar(r).addScaledVector(right,x).addScaledVector(up,y)
        if (distance(p.x,p.y,p.z) > 0) high = r
        else low = r
      }
      return p.addScaledVector(n,offset).toArray()
    },false)
    add(bud,geometry,material,0,0,0)
  }
  vent([0,0.18,-1],3.41,6.53,0,mesh)
  vent([-1,0.06,0.12],2.39,3.91,1.04,sensor)
  if (pro) {
    vent([-0.9,-0.27,0.72],1.56,5.66,0.02,mesh)
    const tip = group(bud,0,-1.23,7.46)
    tip.rotation.x = 0.166
    const silicone = surface(0xdcdde2,0.53,0,{ vertexColors: true })
    const profile = [[3.42,-0.15],[4.16,0.25],[6.76,0.38],[7.16,0.51],[7.37,0.89],[7.43,1.52],
      [7.28,3.54],[6.84,5.5],[6.15,7.05],[5.42,8.12],[4.64,8.81],[3.88,9.17],[3.37,9.21],[3.09,9.07],
      [2.93,8.65],[2.88,7.98],[2.83,4.47],[2.33,4.27],[2.33,3.41],[3.21,3.23],[3.42,-0.15]]
    const lip = ring(profile)
    const colors = []
    for (let i = 0; i < lip.attributes.position.count; i++) {
      const j = i % profile.length
      const shade = j >= 13 ? Math.max(0.13,0.83-(j-13)*0.19) : j < 4 ? 0.68 : 1
      colors.push(shade,shade,shade)
    }
    lip.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    add(tip,lip,silicone,0,0,0).scale.y = 0.915
    add(tip,disc(2.88,0.17),mesh,0,0,4.81)
  } else {
    vent([0,1,-0.18],2.03,7.24,Math.PI/2,mesh)
    vent([0,-0.44,1],5.54,9.78,0,surface(0x8e8f91,0.35,0.43))
    vent([0,-0.44,1],5.21,9.43,0,mesh,0.087)
  }
  const base = group(bud,0,bottom,stem)
  base.rotation.x = Math.PI/2
  add(base,slab(4.97,2.36,0.26,1.17,0.1),metal,0,0,0)
  add(base,slab(3.05,1.26,0.24,0.62,0.08),mesh,0,0,0.11)
  const key = group(bud,-3.04,-13.69,stem)
  key.rotation.y = -Math.PI/2
  add(key,slab(1.89,8.93,0.19,0.94,0.08),surface(0xbbbdc1,0.41),0,0,0)
  add(key,slab(1.73,8.72,0.2,0.86,0.09),plastic,0,0,0.023)
  const bounds = new THREE.Box3().setFromObject(bud,true)
  bud.scale.set(...d.bud).divide(bounds.getSize(new THREE.Vector3()))
  return bud
}

// 盒体和盖子共用接缝截面，盒底保留平面以便开出实际的 USB-C 孔。
function caseHalf(parent,d,lid,plastic,lining) {
  const { width: w,depth, height: h } = d
  const pro = d.id === 'podspro'
  const length = (lid ? 0.315 : 0.685)*h
  const edge = 8.55
  const rx = pro ? 15 : 12.55
  const rz = depth/2-2.64
  const shell = group(parent)
  if (lid) shell.scale.y = -1
  // 前沿增加采样点，盒盖和盒身共用内凹的开盖槽截面。
  const cornerSteps = 33, front = 3*cornerSteps-1
  const extra = 40, columns = 4*cornerSteps+extra
  const outline = []
  const curve = sweep(columns,30,(u,v) => {
    const row = Math.round(30*v)
    const a = Math.min(1,row/24)*Math.PI/2
    const shrink = 1-Math.sin(a)
    const seam = Math.max(0,(row-27)/3)
    const y = row <= 24 ? -length+(lid ? 13.12 : rx)*(1-Math.cos(a)) : [-1.27,-1.04,-0.75,-0.43,-0.18,-0.085][row-25]
    const i = Math.round(u*columns)
    const b = (i - THREE.MathUtils.clamp(i-front,0,extra)) % (4*cornerSteps)
    const corner = Math.floor(b/cornerSteps)
    const theta = (corner + (b%cornerSteps)/(cornerSteps-1))*Math.PI/2
    const c = Math.cos(theta), s = Math.sin(theta)
    const r = edge-(edge-0.48)*shrink-0.16*seam**2
    const side = w/2-edge-(rx-edge+0.48)*shrink
    const x = b === front ? side*(2*(i-front)/(extra+1)-1) : (corner === 0 || corner === 3 ? side : -side) + r*c
    let z = -(depth/2-edge-(rz-edge+0.48)*shrink)*(corner < 2 ? 1 : -1)-r*s
    if (b === front && row >= 24) {
      const distance = Math.hypot(Math.max(0,Math.abs(x)-w*0.196),y)
      z -= 0.89*(1-THREE.MathUtils.smoothstep(distance,0.17,1.42))
    }
    if (row === 30 && i < columns) outline.push(new THREE.Vector2(x,-z))
    // 给齐平的指示灯和挂绳孔留出凹位，合盖外廓仍由塑料壳决定。
    const recess = !lid && row >= 24 && row <= 25 ? 1 : 0
    return [x-(pro && x > w/2-1 ? 0.19*recess : 0),y,z-(z > depth/2-1 ? 0.067*recess : 0)]
  })
  add(shell,curve,plastic,0,0,0)
  const base = group(shell,0,-length)
  base.rotation.x = Math.PI/2
  if (lid) {
    add(base,new THREE.ShapeGeometry(rectangle(0,0,w-2*rx,depth-2*rz,0.48)),plastic,0,0,0)
  } else {
    const holes = [['usb',0]]
    if (d.speaker) for (const x of [-7.36,6.96,9.2,11.44]) holes.push(['speaker',x])
    panel(base,w-2*rx,depth-2*rz,plastic,holes,0.48)
  }
  const deck = new THREE.Shape(outline)
  // 充电槽沿耳柄下沉，外圈和壳顶的开孔取同一组点。
  const stem = pro ? 8.84 : 5.34
  const mouth = []
  const pocket = sweep(96,32,(u,v) => {
    const angle = u*2*Math.PI, c = Math.cos(angle), s = Math.sin(angle)
    const x = (pro ? 14.49 : 10.66)*signed(c,0.77)
    const z = (pro ? 9.96 : 9.58)*signed(s,0.77)
    if (v === 1) mouth.push(new THREE.Vector2(x,-z))
    if (lid) {
      const t = v*Math.PI/2, k = Math.sin(t)**0.56
      return [x*k,-9.1*Math.cos(t),z*k]
    }
    const k = Math.sin(THREE.MathUtils.clamp((v-0.25)*2,0,1)*Math.PI/2)
    const y = v < 0.25 ? -24.5+v*50 : v < 0.75 ? -12+3.4*(2*v-0.5)**3 : (v-1)*34.4
    return [THREE.MathUtils.lerp(stem+3.62*c,x,k),y,THREE.MathUtils.lerp(3.62*s,z,k)]
  })
  for (const sign of [-1,1]) {
    const x = sign*w/4
    deck.holes.push(new THREE.Path(mouth.map(p => new THREE.Vector2(x+p.x,p.y))))
    add(shell,pocket,lining,x,-0.085,0).scale.x = sign
    if (!lid) {
      const well = group(shell,x+sign*stem,-24.6,0)
      well.rotation.x = -Math.PI/2
      add(well,disc(3.64,0.27),surface(0x42444b,0.51),0,0,0)
      for (const dz of [-1.33,1.33]) add(well,disc(0.81,0.48),surface(0xe7cc96,0.29,0.78),0,dz,0.32)
    }
  }
  add(shell,new THREE.ShapeGeometry(deck,48),plastic,0,-0.085,0).rotation.x = -Math.PI/2
}

export function createAirPods(d,withTextures = false,closed = false) {
  const { width: w,depth, height: h } = d
  const pro = d.id === 'podspro'
  const model = new THREE.Group()
  const plastic = surface(0xe3e4e9,0.19,0.018)
  const lining = surface(0xc3c4ca,0.46,0.012)
  const aluminum = surface(0xbcbcc3,0.27,0.75)
  const seam = h*0.185
  const body = group(model,0,seam,0)
  body.name = '充电盒'
  caseHalf(body,d,false,plastic,lining)
  const hinge = group(body,0,0,-depth/2+1.2)
  const lid = group(hinge,0,0,depth/2-1.2)
  caseHalf(lid,d,true,plastic,lining)
  hinge.name = '盒盖转轴'
  const hingeWidth = w*0.54
  add(body,slab(hingeWidth,3.47,0.84,1.42,0.36),aluminum,0,-1.71,-depth/2+0.43)
  for (const i of [-1,0,1]) {
    const pivot = add(body,disc(0.46,hingeWidth/3-0.12),aluminum,hingeWidth*i/3,0.12,-depth/2+0.49)
    pivot.rotation.y = Math.PI/2
  }
  add(body,disc(0.68,0.084),surface(0x57c78f,0.53,0,{ emissive: 0x299354 }),0,-5.12,depth/2-0.042)
  if (pro) {
    const loop = group(body,w/2-0.39,-7.21,0)
    loop.rotation.y = Math.PI/2
    add(loop,slab(4.35,8.92,0.67,2.16,0.29),aluminum,0,0,0)
    for (const side of [-1,1]) add(loop,disc(1.53,0.16),surface(0x323236,0.5),0,side*1.97,0.31)
  }
  const bud = earpiece(d,plastic,withTextures)
  const right = bud.clone()
  const holders = []
  for (const side of [-1,1]) {
    const holder = group(model)
    holders.push({ holder, side })
    const item = side === -1 ? bud : right
    item.name = side === -1 ? '左耳机' : '右耳机'
    item.scale.x *= -side
    if (withTextures) {
      const mark = texture(96,112,ctx => {
        ctx.font = '500 86px Arial'
        ctx.fillStyle = '#999ba2'
        ctx.textAlign = 'center'
        ctx.fillText(side < 0 ? 'L' : 'R',48,88)
      })
      const label = sweep(12,1,(u,v) => {
        const angle = -side*(u-0.5)*0.63
        return [3.14*Math.sin(angle),-17.4+v*2.31,(pro ? -5.96 : -5.72)+3.35*Math.cos(angle)]
      },false)
      add(item,label,surface(0xffffff,0.4,0,{ map: mark, transparent: true, side: THREE.DoubleSide }),0,0,0)
    }
    holder.add(item)
  }
  // 0 合盖，1 开盖在盒内，2 取出。耳柄离开充电槽后才向外转动。
  model.setPose = pose => {
    model.pose = THREE.MathUtils.clamp(pose,0,2)
    hinge.rotation.x = -1.845*Math.min(1,model.pose)
    const lift = Math.max(0,model.pose-1)
    const turn = THREE.MathUtils.smoothstep(lift,0.52,1)
    for (const { holder, side } of holders) {
      holder.visible = model.pose > 0
      holder.position.set(side * THREE.MathUtils.lerp(w/4+(pro ? 2.95 : 0),w*0.262,turn),
        seam + THREE.MathUtils.lerp(-1.15,29.3+side*2.41,lift),0.86*turn)
      holder.rotation.y = -side * THREE.MathUtils.lerp(Math.PI/2,pro ? 0.815 : 0.835,turn)
      holder.rotation.z = side*0.048*turn
    }
  }
  model.setPose(closed ? 0 : 2)
  return model
}
