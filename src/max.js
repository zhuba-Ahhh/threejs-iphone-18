import * as THREE from 'three'
import { add, disc, group, slab, surface } from './geometry.js'
import { coating, finishModel } from './finishes.js'
import { texture } from './textures.js'
import { crown, signed, sweep } from './wear.js'

export const podsMax = { id: 'podsmax', name: 'AirPods Max 2', detail: '头戴式耳机 · USB-C',
  family: 'AirPods', width: 168.6, height: 187.3, depth: 83.4, view: [0.64,-0.155,-0.04] }

function fabric(open) {
  const map = texture(256,256,ctx => {
    if (!open) {
      ctx.fillStyle = '#717171'
      ctx.fillRect(0,0,256,256)
    }
    for (let j = -1; j < 17; j++) for (let i = -1; i < 17; i++) {
      const x = i*16+(j%2)*8, y = j*16
      ctx.beginPath()
      ctx.moveTo(x-8,y-8)
      ctx.quadraticCurveTo(x-7,y+5,x,y+7)
      ctx.quadraticCurveTo(x+7,y+5,x+8,y-8)
      ctx.lineWidth = open ? 4.5 : 7
      ctx.strokeStyle = open ? '#fafafa' : '#dedede'
      ctx.stroke()
      ctx.lineWidth = 2.5
      ctx.strokeStyle = '#ffffff'
      ctx.stroke()
    }
  })
  map.anisotropy = 2
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(open ? 3.5 : 24,open ? 10 : 6)
  return map
}

function canopy(parent,d,band,mesh) {
  const radius = 3.12
  const width = d.width/2-5.39
  const rise = d.height/2-8-radius
  function arc(t,side) {
    const a = (t-0.5)*Math.PI
    const split = Math.sqrt(THREE.MathUtils.smoothstep(Math.cos(a),0.41,0.91))
    return new THREE.Vector3(width*Math.sin(a),8 + rise*Math.cos(a),side*17.74*split)
  }
  for (const side of [-1,1]) {
    const path = new THREE.CatmullRomCurve3(Array.from({length: 81},(_,i) => arc(i/80,side)))
    add(parent,new THREE.TubeGeometry(path,144,radius,32,false),band,0,0,0)
  }
  add(parent,sweep(42,112,(u,v) => {
    const side = 2*u-1
    const p = arc(0.145+0.71*v,side)
    p.y -= 16.45*(1-side**2)*Math.sin(v*Math.PI)**1.6
    return p.toArray()
  },false),mesh,0,0,0)
  // 伸缩杆外套从两侧合拢处收至圆形金属轴。
  for (const side of [-1,1]) {
    add(parent,sweep(52,50,(u,v) => {
      const p = arc((side < 0 ? 0 : 1)-side*v*0.166,0)
      const angle = 2*u*Math.PI
      const r = 5.39-2.27*v*v
      return [p.x+r*Math.cos(angle),p.y,-r*Math.sin(angle)]
    }),band,0,0,0)
  }
}

function cushion(cup,outer,inner,gasket,r) {
  // 同一截面绕耳罩轴扫掠，外侧为连续铝壳，内侧保留耳垫中孔。
  const profile = (rows,mat) => {
    const curve = new THREE.CatmullRomCurve3(rows.map(p => new THREE.Vector3(...p)))
    const point = new THREE.Vector3()
    const shell = sweep(112,(rows.length-1)*6,(u,v) => {
      if (u === 0) curve.getPoint(v,point)
      const {x,y,z} = point
      return [x,y*signed(Math.cos(u*2*Math.PI),0.76),Math.min(r,z)*signed(Math.sin(u*2*Math.PI),0.76)]
    })
    // 耳罩内网是平面织物，按毫米投影，避免经纬线在圆心收束。
    if (mat === gasket) {
      const { position, uv } = shell.attributes
      for (let i = 0; i < position.count; i++) {
        uv.setXY(i,position.getZ(i)/192,position.getY(i)/48)
      }
    }
    add(cup,shell,mat,0,0,0)
  }
  profile([[-8.3,0,0],[-8.3,43,36],[-8.26,46.5,39.4],[-8.1,47.5,40.2],[-7.1,48.48,41.03],
    [-4.6,49.19,r-0.18],[-1.38,49.41,r],[2.62,49.15,r-0.36],[6.1,47.63,40.21],[9.58,43.81,37.2],
    [12.07,37.2,32.35],[13.52,27.47,24.19],[14.3,15.11,13.28],[14.62,0,0]],outer)
  profile([[-10.8,0,0],[-10.8,32,26],[-10.62,43,36.75],[-10,44,37.3],[-8.2,44.15,37.46]],gasket)
  profile([[-9.9,43.74,36.7],[-11.8,47.09,39.8],[-15.7,48.5,41.16],[-21.45,47.9,40.5],
    [-26.6,45.21,37.83],[-29.34,39.56,32.18],[-29.55,34.86,27.84],[-27.32,30.8,23.24],
    [-23.38,28.83,21.38],[-18.11,28.2,20.71],[-12.61,28.36,20.96],[-10.5,29.4,22.7]].reverse(),inner)
}

function controls(cup,side,metal,black,chrome) {
  const mount = group(cup,-1.33,49.16,0)
  mount.rotation.x = -Math.PI/2
  add(mount,disc(4.47,0.75),black,0,0,0)
  add(mount,disc(3.9,0.93),chrome,0,0,0.17)
  for (const sign of [-1,1]) {
    const mic = group(cup,4.4,sign*37.05,31.61)
    mic.rotation.x = -sign*0.76
    mic.rotation.y = 0.34
    add(mic,slab(1.46,8.3,0.57,0.71,0.24),black,0,0,0)
  }
  if (side < 0) return
  const wheel = crown(cup,metal,4.88,2.59,'headphones')
  wheel.position.set(-1.3,46.54,17.15)
  wheel.rotation.x = -1.316
  const key = group(cup,-1.3,46.88,-17.74)
  key.rotation.x = -1.85
  add(key,slab(4.87,11.42,1.65,2.41,0.68),black,0,0,-0.54)
  add(key,slab(4.43,11.08,2.19,2.2,0.77),metal,0,0,-0.21)
  const port = group(cup,-0.91,-49.33,0)
  port.rotation.x = Math.PI/2
  add(port,slab(3.55,9.19,0.59,1.72,0.28),chrome,0,0,0)
  add(port,slab(3.03,8.8,0.6,1.49,0.27),black,0,0,0.1).name = 'USB-C'
  add(port,slab(0.63,6.64,0.63,0.31,0.25),metal,0,0,0.15)
  add(port,disc(0.53,0.21),surface(0x62ba75,0.47),0,7.23,-0.26)
}

export function createPodsMax(d,withTextures = false) {
  const model = new THREE.Group()
  const metal = coating('metal',0.49,0.64)
  const band = coating('band',0.56,0.06)
  const foam = coating('pad',0.93,0,{ map: withTextures ? fabric(false) : null })
  const net = coating('band',0.82,0,{ map: withTextures ? fabric(true) : null, side: THREE.DoubleSide, alphaTest: 0.31 })
  const dark = surface(0x292b33,0.57,0.26)
  const chrome = surface(0xd9d9d9,0.2,0.94)
  const inside = surface(0x253249,0.88,0,{ map: foam.map })
  canopy(model,d,band,net)
  const pad = new THREE.Group()
  cushion(pad,metal,foam,inside,d.depth/2)
  for (const side of [-1,1]) {
    const cup = group(model)
    cup.name = side > 0 ? '右耳罩' : '左耳罩'
    cup.scale.x = side
    cup.rotation.z = -side*0.485
    cup.add(pad.clone())
    if (withTextures) {
      const label = texture(128,128,ctx => {
        ctx.textAlign = 'center'
        ctx.font = '500 100px Arial'
        ctx.fillStyle = '#97a4b757'
        ctx.fillText(side > 0 ? 'R' : 'L',64,99)
      })
      const print = add(cup,new THREE.PlaneGeometry(26,26),
        new THREE.MeshBasicMaterial({ map: label,transparent: true,depthWrite: false }),-10.93,0,0)
      print.rotation.y = -Math.PI/2
      print.scale.x = side
    }
    controls(cup,side,metal,dark,chrome)
    const box = new THREE.Box3().setFromObject(cup,true)
    const x = d.width/2-5.39
    cup.position.set(side*(x-24.0),-d.height/2-box.min.y,0)
    const joint = cup.localToWorld(new THREE.Vector3(-1.33,49.5,0))
    const rod = group(model,side*x,8,0)
    rod.rotation.x = -Math.PI/2
    add(rod,disc(5.39,1.26),band,0,0,0.57)
    add(rod,disc(5.15,2.4),chrome,0,0,-1.15)
    const shaft = new THREE.LineCurve3(joint,new THREE.Vector3(side*x,6,0))
    add(model,new THREE.TubeGeometry(shaft,2,2.56,32,false),chrome,0,0,0)
    add(model,new THREE.SphereGeometry(2.92,32,20),chrome,joint.x,joint.y,0)
  }
  return finishModel(model,d.id)
}
