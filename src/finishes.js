import { surface } from './geometry.js'

// 色名按 Apple 中国大陆规格页，色值为展示灯光下的目测近似。标准版为概念配色。
const pro = [
  { name: '勃艮第酒红色', metal: 0x733844, glass: 0x5c2533, logo: 0x985863, seam: 0x512633, key: 0x5a2a34,
    screen: ['#ffbecb', '#d896a3', '#864154', '#491b27', '#240d17'] },
  { name: '冰川蓝色', metal: 0xc5d6ef, glass: 0xb5c6e3, logo: 0x839bc0, seam: 0x91a3be, key: 0x9fb0c9,
    screen: ['#b9e9ff', '#95b4e1', '#496894', '#20314f', '#0e182c'] },
  { name: '银色', metal: 0xe7e6e4, glass: 0xf5f4f2, logo: 0xb8b7b4, seam: 0xb3b2b1, key: 0xc8c7c5,
    screen: ['#fffffa', '#ebe9e4', '#aaa8a7', '#68666a', '#29292e'] },
  { name: '黑色', metal: 0x34353b, glass: 0x29292e, logo: 0x58575d, seam: 0x18191f, key: 0x242329,
    screen: ['#e2e4ed', '#b2b3c5', '#4c4e5b', '#1e2028', '#040408'] }
]
const books = [
  { name: '银色', metal: 0xbcbec2, cut: 0x969699 },
  { name: '深空黑色', metal: 0x393a3d, cut: 0x25252a }
]

const series = [
  { name: '深古铜色', type: '铝金属', metal: 0x76594a, band: 0x513e36, dial: '#f2bc92' },
  { name: '浅金色', type: '铝金属', metal: 0xe5ccad, band: 0xe7dac5, dial: '#ffe0a6' },
  { name: '黑色', type: '铝金属', metal: 0x292828, band: 0x252426, dial: '#e1e3e6' },
  { name: '深空灰色', type: '铝金属', metal: 0x636267, band: 0x444348, dial: '#e8e6e5' },
  { name: '炫金色', type: '钛金属', metal: 0xe8c081, band: 0x947352, dial: '#ffdc91' },
  { name: '原色', type: '钛金属', metal: 0xc8bcaf, band: 0x827364, dial: '#eddaca' },
  { name: '珍珠白色', type: '陶瓷', metal: 0xf3f2ec, band: 0xeceae6, dial: '#edeff2' },
  { name: '夜蓝色', type: '陶瓷', metal: 0x283655, band: 0x242f47, dial: '#a6c3ea' }
]
const se = [
  { name: '午夜色', type: '铝金属', metal: 0x303745, band: 0x293140, dial: '#77e9fb' },
  { name: '星光色', type: '铝金属', metal: 0xe1d4c5, band: 0xe8dfca, dial: '#ff646a' }
]

export const finishes = {
  series12: series, series42: series, se3: se, se40: se,
  ultra4: [
    { name: '原色', type: '钛金属', metal: 0xc4b8a8, band: 0xd3cbbf, dial: '#ff9941' },
    { name: '黑色', type: '钛金属', metal: 0x3f4043, band: 0x313339, dial: '#ff7836' }
  ],
  podsmax: [
    { name: '蓝色', metal: 0x96aabb, band: 0x627686, pad: 0x758fa0 },
    { name: '午夜色', metal: 0x38404c, band: 0x222934, pad: 0x2a313d },
    { name: '星光色', metal: 0xe7dbcd, band: 0xd8cfbb, pad: 0xd5c8b8 },
    { name: '紫色', metal: 0xcdc3df, band: 0xe1d9ee, pad: 0xb6add0 },
    { name: '橙色', metal: 0xeab49b, band: 0xffb492, pad: 0xfca486 }
  ],
  pro, max: pro, liquid: books, oled: books,
  concept: [
    { name: '青雾蓝色', metal: 0xb0c8ed, glass: 0xc0d5f4, edge: 0xd8e5fb, logo: 0x92b2da, seam: 0x8096b8, mount: 0x7b99ca },
    { name: '鼠尾草绿色', metal: 0xb3c9ad, glass: 0xc7d7bf, edge: 0xe0efdb, logo: 0x8fa98a, seam: 0x7c9376, mount: 0x93ad8c,
      screen: ['#eff9b4', '#c7e5b4', '#72ad97', '#205c54', '#0c252e'] },
    { name: '薰衣草紫色', metal: 0xc2b3db, glass: 0xd9ceef, edge: 0xeae4fa, logo: 0xa08cbb, seam: 0x88799f, mount: 0x9983be,
      screen: ['#fff6fd', '#ebc6ed', '#b286db', '#633897', '#2b124f'] },
    { name: '白色', metal: 0xe5e4e1, glass: 0xfbfaf8, edge: 0xfdfbf5, logo: 0xb9b7b6, seam: 0xb7b6b4, mount: 0xd3d2cd, screen: pro[2].screen },
    { name: '黑色', metal: 0x38383d, glass: 0x29292d, edge: 0x656569, logo: 0x52535a, seam: 0x1a191d, mount: 0x25252b, screen: pro[3].screen }
  ],
  ipad: [
    { name: '粉色', metal: 0xf2809e, band: 0 },
    { name: '黄色', metal: 0xf8d04f, band: 1 },
    { name: '银色', metal: 0xe1e2e4, band: 2 },
    { name: '蓝色', metal: 0x8bb2da, band: 3 }
  ],
  mini: [
    { name: '午夜色', metal: 0x434955, screen: ['#34f3ff','#1ea7ff','#2363e3','#a283ff'] },
    { name: '星光色', metal: 0xe7dfd2, screen: ['#fff6b8','#ffb884','#ef6e9a','#a69cff'] }
  ],
  air: [
    { name: '紫色', metal: 0xd1c6df, screen: ['#fff6ff','#dacdfa','#9680d1','#27115d','#7258bf'] },
    { name: '蓝色', metal: 0xbad9de, screen: ['#efffff','#b7ebf4','#6da3dc','#0a1c65','#3976cf'] },
    { name: '星光色', metal: 0xe8dfd2, screen: ['#fffbf2','#ffdfbf','#db956c','#631e21','#b05d4d'] },
    { name: '深空灰色', metal: 0x74747c, screen: ['#f2f3fb','#c3c8e3','#7884aa','#131633','#323d71'] }
  ],
  ipadpro: [
    { name: '深空黑色', metal: 0x45454a, seam: 0x27252b },
    { name: '银色', metal: 0xe1e1e4, seam: 0xadaeb4 }
  ],
  imac: [
    { name: '蓝色', metal: 0x5284b4, light: 0xb8d0ee, screen: ['#e0f9ff','#b2d2ff','#82aff0','#5684d3','#3464b8'] },
    { name: '紫色', metal: 0x8174b4, light: 0xd1c7ec, screen: ['#fbf1ff','#ddd0ff','#beaff3','#927ed9','#6253af'] },
    { name: '粉色', metal: 0xf15c82, light: 0xfbc2d3, screen: ['#fff5f8','#ffceda','#ff98ae','#fb647d','#d43b66'] },
    { name: '橙色', metal: 0xe47c54, light: 0xf7ceb9, screen: ['#fff9ee','#ffdab8','#ffa889','#f47756','#d84438'] },
    { name: '黄色', metal: 0xffda3b, light: 0xffe7a5, screen: ['#ffffe6','#fff5b2','#ffda61','#ffb329','#e77714'] },
    { name: '绿色', metal: 0x4aa26b, light: 0xb4dec4, screen: ['#f6ffed','#bcecd1','#86d3a6','#44b27c','#18834e'] },
    { name: '银色', metal: 0xc6c7cd, light: 0xe0e1e5, screen: ['#ffffff','#e7eff7','#c0c8d4','#929ba9','#6b707f'] }
  ]
}

export function coating(name, roughness, metalness, extra) {
  return surface(0xffffff, roughness, metalness, { name, ...extra })
}

export const defaultFinish = id => finishes[id]?.[id === 'max' || id === 'oled' ? 1 : 0].name

// 只改变饰面与屏幕纹理，保留几何、镜头玻璃及当前视角。
export function finishModel(model, id, applyFinish) {
  const options = finishes[id]
  const materials = new Set()
  model.traverse(node => {
    if (!node.isMesh) return
    for (const mat of [node.material].flat()) {
      if (mat.name in options[0]) materials.add(mat)
    }
  })
  const screen = model.getObjectByName('显示屏')?.material.emissiveMap
  model.setFinish = name => {
    const color = options.find(item => item.name === name)
    if (!color) throw new RangeError(id + ' 没有此配色 ' + name)
    for (const mat of materials) mat.color.setHex(color[mat.name])
    applyFinish?.(color)
    screen?.repaint?.(color)
    model.finish = name
  }
  model.setFinish(defaultFinish(id))
  return model
}
