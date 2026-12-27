# Apple 产品外观模型 · Three.js

用 Three.js 构建的非官方三维模型，涵盖 iPhone、iPad、Mac、Apple Watch 和 AirPods。可自由旋转、缩放、换色，或在同一比例下对照 iPhone 18 Pro 与 Pro Max。

[**打开在线预览**](https://zhuba-ahhh.github.io/threejs-iphone-18/) · [查看交互示例](./preview/interactive.png) · [查看九组模型细节](./preview/detail-views.png)

[![iPhone 18 Pro 与 Pro Max 同尺度背面对照](./preview/quick-pair.png)](https://zhuba-ahhh.github.io/threejs-iphone-18/)

## 离线预览

在 GitHub 上点 **Code → Download ZIP**，解压后双击根目录的 [index.html](./index.html)，用支持 WebGL 2 的浏览器打开。这个文件已包含 Three.js、模型和贴图，可单独复制。默认打开酒红色 iPhone 18 Pro。

**点画面两侧的箭头**，或按 Page Up、Page Down，在同一系列内循环切换。首次切到外形相似的机型时，沿用当前视角和开合状态。比如在 iPhone 18 Pro 上点「镜头」，再点右箭头，就能直接看 Pro Max 的镜头。

**点左上角机型名**，选择 iPhone、iPad、Mac、Watch 或 AirPods，再点机型。MacBook Pro 和台式机都在 Mac 下。面板内用左右键切换系列，上下键浏览机型，回车确认。点当前机型、面板外部或按 Esc 返回。

切回看过的机型时，会恢复配色、视角、亮屏状态、开合角度、耳机位置、表带和表盘。刷新或重新打开页面后恢复默认设置。面板里的[缩略图](./src/thumbnails.js)跟随配色和开合、拆带状态更新，选定机型后才创建三维模型。

[竖屏预览](./preview/quick-mobile.png) · [横屏预览](./preview/quick-landscape.png) · [同尺度对照](./preview/quick-pair.png) · [换色后的菜单](./preview/quick-menu.png) · [竖屏菜单](./preview/picker-mobile.png) · [横屏菜单](./preview/picker-landscape.png) · [桌面菜单](./preview/picker-desktop.png)

[Apple Watch 与 AirPods](./preview/wearables.png) · [配色一览](./preview/colors.png) · [双机对照](./preview/pro-comparison.png) · [手机窄屏](./preview/colors-mobile.png) · [Mac 与 iPad 合集](./preview/collection.png)

- 点色样切换外观，或用 Tab 聚焦后按左右键。换色会保留视角和开合状态。
- 点按普通部件会以触点为中心放大，再点可进一步看细节。拖动或单指旋转，滚轮或双指缩放。放大后可右键拖动或双指平移。手机横屏时，左侧换色，右侧切换视角。也可聚焦画布后用方向键、加减键。
- 「概览」和「重置视角」恢复取景。「正面」「背面」「侧面」停稳后为正交视图。「镜头」「键盘」或「接口」可直达细节。系统开启减少动态效果后，按钮直接切到目标状态。
- 两款 Pro 在同尺度对照中底边对齐，背面左侧是 Pro。两组色样可独立切换，与单机视图共享选择。其他单款预览与合集各自适应画面大小。

## 直接操作模型

| 机型 | 操作 |
| --- | --- |
| iPhone | 切到「侧面」点按侧边按钮开关屏幕，点相机控制进入镜头特写。音量键与操作按钮演示按压回弹。顶部「息屏」「亮屏」会转到正面，iPad 和 iMac 也能切换屏幕。 |
| MacBook Pro | 在上盖或屏幕上竖拖调整角度，横拖旋转整机。也可拖动角度滑杆，或聚焦滑杆用方向键微调。合盖会熄屏，展开后恢复。0° 至 135° 是展示范围。 |
| Apple Watch | 点「表冠」，在表冠上拖动或轻点，切换三种表盘。用「换表带」轮换原配、蓝色编织、金属网带。也可以拆下表带看背部。 |
| AirPods 5、AirPods Pro 3 | 点耳机或「放回」「取出」让两只耳机一起进出充电槽。合盖前耳机会先归位，重新开盖后再点「取出」。 |

![模型交互状态示例](./preview/interactive.png)

## Apple Watch 和 AirPods

参考 [Apple Watch](https://www.apple.com.cn/watch/) 和 [AirPods](https://www.apple.com.cn/airpods/) 中国大陆产品页与下列技术规格图，按 2026 年 12 月 27 日在售的 6 个系列建模。型号菜单中按尺寸和充电盒分成 9 项。查看[六款合影](./preview/wearables.png)、[局部细节](./preview/wearables-details.png)、[手表窄屏](./preview/watch-mobile.png)和[耳机窄屏](./preview/airpods-mobile.png)。

| 官网规格 | 实测外廓，宽 × 高 × 厚或深，毫米 | 预览与配色 |
| --- | --- | --- |
| [Apple Watch Series 12](https://www.apple.com.cn/apple-watch-series-12/specs/) | 铝金属、钛金属 40 × 46 × 9.7 或 37 × 42 × 9.7。陶瓷 41 × 47 × 9.85 或 37 × 43 × 9.85 | [深古铜色](./preview/watch-series-12.png)、浅金色、黑色、深空灰色，钛金属炫金色、原色，陶瓷珍珠白色、夜蓝色 |
| [Apple Watch Ultra 4](https://www.apple.com.cn/apple-watch-ultra-4/specs/) | 44 × 49 × 12 | [原色](./preview/watch-ultra-4.png)、黑色。表冠护边、橙色操作按钮、波纹表带 |
| [Apple Watch SE 3](https://www.apple.com.cn/apple-watch-se-3/specs/) | 38 × 44 × 10.7 或 34 × 40 × 10.7 | [午夜色](./preview/watch-se-3.png)、星光色 |
| [AirPods 5](https://www.apple.com.cn/airpods-5/specs/) | 单耳 18.3 × 30.2 × 18.1，充电盒 50.1 × 46.2 × 21.2 | 白色。[无线充电盒](./preview/airpods-5.png)底部有扬声器，另有 USB-C 有线充电盒 |
| [AirPods Pro 3](https://www.apple.com.cn/airpods-pro/specs/) | 单耳 19.2 × 30.9 × 27，充电盒 62.2 × 47.2 × 21.8 | [白色](./preview/airpods-pro-3.png)。硅胶耳塞、MagSafe 充电盒、挂绳孔 |
| [AirPods Max 2](https://www.apple.com.cn/airpods-max/specs/) | 整机 168.6 × 187.3 × 83.4 | [蓝色](./preview/airpods-max-2.png)、午夜色、星光色、紫色、橙色 |

- 手表先选尺寸，再切换配色。Series 12 改为陶瓷后会更新实际外廓和尺寸文字。点「拆带」后切到「背面」看传感器，点「表冠」查看侧键。表壳测量含表镜，排除表带、冠钮、侧键与背部传感器凸起。
- AirPods 5 和 Pro 3 默认悬浮展示，点「耳机」看近景，合盖后点「接口」看底部。分别在左右耳机各自的坐标系和盒盖闭合时测量。Max 2 按图中佩戴角度确定外廓，点「旋钮」看右耳罩。
- 原配表带跟随表壳换色。编织和金属网带是外观示意，未核实实物兼容性。表盘图案自行绘制，时间与读数仅作示意。表带弧度、孔位、传感器分布、耳机曲面、耳塞、充电槽、转轴、网面和耳垫都是看图估算。未模拟佩戴、充电、传感或声学功能。

## iPhone、iPad 和 Mac 配色

10 款机型共 36 种机型与颜色组合。色名按下表链接的 Apple 中国大陆规格页核对。具体色值由官网外观图估计，屏幕图案为原创。Mac mini 与 Mac Studio 只展示银色。

| 机型 | 可选外观 |
| --- | --- |
| iPhone 18 Pro、Pro Max | 勃艮第酒红色、冰川蓝色、银色、黑色 |
| iPhone 18 · 概念模型 | 青雾蓝色、鼠尾草绿色、薰衣草紫色、白色、黑色，参考 [iPhone 17](https://www.apple.com.cn/iphone-17/specs/) |
| 两款 MacBook Pro、iPad Pro | 银色、深空黑色 |
| iPad | 粉色、黄色、银色、蓝色 |
| iPad mini | 午夜色、星光色 |
| iPad Air | 紫色、蓝色、星光色、深空灰色 |
| iMac | 蓝色、紫色、粉色、橙色、黄色、绿色、银色 |

## iPhone、iPad 和 Mac 规格与建模结果

尺寸单位为毫米。表中每一行的模型实测外廓均与所链接的 Apple 中国大陆规格相符，检查的是几何包围盒，数值容差为 0.001 毫米。此容差只用于检查建模代码。手机和平板量机身，按键和摄像头突出部分另计。

| 机型与官网规格 | 模型实测 | 核对重点与预览 |
| --- | --- | --- |
| [iPhone 18 Pro](https://www.apple.com.cn/iphone-18-pro/specs/) · 6.3 英寸 | 高 150 × 宽 71.9 × 厚 8.75 | 勃艮第酒红色 · [正面](./preview/pro-front.png) · [背面](./preview/pro-back.png) · [三摄近景](./preview/pro-camera.png) |
| [iPhone 18 Pro Max](https://www.apple.com.cn/iphone-18-pro/specs/) · 6.9 英寸 | 高 163.4 × 宽 78 × 厚 8.75 | 冰川蓝色 · [正面](./preview/max-front.png) · [背面](./preview/max-back.png) · [三摄近景](./preview/max-camera.png) |
| [MacBook Pro 14 英寸 M6](https://www.apple.com.cn/macbook-pro/liquid-retina-xdr-display/specs/) | 宽 312.6 × 深 221.2 × 合盖高 15.5 | [Liquid 视网膜 XDR、屏幕开口、银色机身](./preview/liquid.png) |
| [MacBook Pro 16 英寸 M5 Max](https://www.apple.com.cn/macbook-pro/proled-xdr-display/specs/) | 宽 355.5 × 深 244.2 × 合盖高 16 | [PROLED XDR、灵动岛、加宽扬声器与触控板](./preview/oled.png) |
| [iPad 11 英寸 A16](https://www.apple.com.cn/ipad-11/specs/) | 高 248.6 × 宽 179.5 × 厚 7 | [粉色、左侧智能接点、右侧音量键](./preview/ipad.png) |
| [iPad mini A20 Pro](https://www.apple.com.cn/ipad-mini/specs/) | 高 195.3 × 宽 132.6 × 厚 5.4 | [8.5 英寸、顶部音量键、屏幕发声，无扬声器孔排](./preview/mini.png) |
| [iPad Air 11 英寸 M4](https://www.apple.com.cn/ipad-air/specs/) | 高 247.6 × 宽 178.5 × 厚 6.1 | [紫色、右侧磁力接点与背面三触点](./preview/air.png) |
| [iPad Pro 13 英寸 M5](https://www.apple.com.cn/ipad-pro/specs/) | 高 281.6 × 宽 215.5 × 厚 5.1 | [横向前摄、方形后摄模组与激光雷达](./preview/ipadpro.png) |
| [iMac 24 英寸 M6](https://www.apple.com.cn/imac/specs/) | 含支架宽 547 × 高 461 × 深 147 | [双色蓝色机身](./preview/imac.png) · [四个雷雳端口与支架走线孔](./preview/imac-back.png) |
| [Mac mini M6](https://www.apple.com.cn/mac-mini/specs/) | 宽 127 × 深 127 × 高 49.7 | [前方双 USB-C 和耳机孔](./preview/macmini.png) · [背部三雷雳端口](./preview/macmini-back.png)，电源键在底部 |
| [Mac Studio M5 Ultra](https://www.apple.com.cn/mac-studio/specs/) | 宽 197 × 深 197 × 高 95 | [前方双雷雳 5 和 SDXC 卡槽](./preview/studio.png) · [背面接口和散热孔阵列](./preview/studio-back.png) |

两款 Pro 对照 [Apple 外观图](https://www.apple.com.cn/iphone-18-pro/) 和 [机型识别页](https://support.apple.com/zh-cn/108044) 制作。机身和相机平台分别定宽，镜组相对左上角定位。平台凸起约 1.72 毫米，镜头再高约 1.96 毫米，合计约 3.68 毫米，均为估计。另参考 [Mac 产品页](https://www.apple.com.cn/mac/) 和 [iPad 产品页](https://www.apple.com.cn/ipad/) 的各款外观图，平板按无线局域网版表现。

近景按 [iPhone 配色图](https://www.apple.com.cn/shop/buy-iphone/iphone-18-pro) 和 [iPad](https://www.apple.com.cn/shop/buy-ipad/ipad)、[mini](https://www.apple.com.cn/shop/buy-ipad/ipad-mini)、[Air](https://www.apple.com.cn/shop/buy-ipad/ipad-air)、[Pro](https://www.apple.com.cn/shop/buy-ipad/ipad-pro) 的机身比例校准。镜片深度、主摄六片光圈、键盘刻字、触点、表冠凹槽和耳机盒指槽均为看图估计。光圈固定在一个开度。壁纸与表盘用代码绘制，官网照片仅供比对。

**iPhone 18 · 概念模型** 保留原版 [正面](./preview/overview.png)、[背面](./preview/back.png) 和 [窄屏图](./preview/mobile.png)。截至 2026 年 12 月 27 日，未在 [Apple 机型列表](https://www.apple.com.cn/iphone/) 查到标准版正式规格。沿用 [iPhone 17 标准版](https://www.apple.com.cn/iphone-17/specs/) 的高 149.6、宽 71.5、厚 7.95 毫米和竖排双摄作参考。

## 编辑与验证

编辑源码时，安装 Node.js 22 或更高版本并在项目目录执行 `npm ci`。离线预览无需安装依赖。

- `npm run dev` 启动 [本地预览](http://127.0.0.1:5180/)，修改后刷新。
- `npm test` 测量各机身、合盖笔记本、主机、带支架 iMac、表壳与表镜、耳机及合盖充电盒。另检查圆角轮廓、侧键点选、镜头和光圈、键帽与定位凸条、接口与开孔、换色、上盖角度、表带和表盘、耳机归位与开合。
- `npm run build` 将 [页面模板](./src/index.html) 和源码打包到根目录的 `index.html`。

推送到 `main` 或向 `main` 提交拉取请求时，[GitHub Actions](./.github/workflows/pages.yml) 会依次执行 `npm ci`、`npm test` 和 `npm run build`。只有推送到 `main` 且全部检查通过，才会把本次生成的 `index.html` 发布到 GitHub Pages。[查看运行记录](https://github.com/zhuba-Ahhh/threejs-iphone-18/actions/workflows/pages.yml)

只需提交源码。部署成功后，GitHub Actions 会将同一份页面同步到 `main` 根目录的 `index.html`，内容不变时跳过提交。等同步完成再下载源码 ZIP 即可获得新版离线预览。下一次开发前，先用 `git pull --ff-only` 取回自动提交。

[机型清单与入口](./src/products.js) 按选择创建模型。[手机](./src/pro.js)、[标准版](./src/iphone.js)、[平板](./src/ipad.js)、[笔记本](./src/macbook.js)、[台式机](./src/desktops.js)、[手表](./src/watch.js)、[耳机和盒子](./src/airpods.js) 与 [Max 2](./src/max.js) 分别定义尺寸。[配色表](./src/finishes.js) 控制金属、玻璃等材质和对应壁纸。每单位为 1 毫米，+Y 向上，正面朝 +Z。浏览器中的 Three.js 场景可直接复用模型，另配灯光和环境反射。

```js
import { products, createProduct } from './src/products.js'

const device = products.find(item => item.id === 'max')
const model = createProduct(device, true)
model.setFinish('银色')
scene.add(model)
```

两款笔记本可调用 `model.setAngle(68)` 直接调整上盖角度。带充电盒的耳机支持 `model.setPose(0)` 合盖、`model.setPose(1)` 开盖入盒、`model.setPose(2)` 取出，允许连续取值。手表用 `createProduct(device, true, false, 1)` 创建编织带版本，最后一个参数 0、1、2 对应原配、编织、金属网带。调用 `model.setFace(1)` 可切换彩色表盘。

**交互复核** 离线 Chrome 在 1280 × 850、320 × 568、440 × 956 和 568 × 320 下检查 22 个入口的概览、特写、按钮与点选范围。另用模拟触控操作上盖、表冠、耳机、侧键和双指缩放，检查快速反向操作和静止后停止绘制。WebKit 中抽查了 16 个入口。测试文件只加载自身，控制台没有错误或警告。

**轮廓复核** 以 [Apple 购买页](https://www.apple.com.cn/shop/buy-iphone/iphone-18-pro) 的酒红色背视图为参照，按机身高度对齐模型正交渲染，在左上角距顶边 1 至 13 毫米处各取一行。Pro 和 Pro Max 的横向边缘偏差绝对值平均约 0.15 和 0.10 毫米。这只反映两张图中该处的轮廓吻合度，不能作为整机或加工精度。

**移动端与性能** 画布按需绘制，同一帧内只渲染最后一次操作。为控制高分屏开销，画布最高按 2 倍像素密度绘制，总像素不超过 400 万。Chrome 模拟了 12 种窗口和安全区组合，在 8 个机型入口分别检查概览与特写，未发现控件相互重叠或超出安全区。

**切换检查** 离线 Chrome 在 440 × 956 和 568 × 320 下模拟触控，在 1280 × 850 和 320 × 568 下用鼠标，逐一选择 22 项并检查勾选状态、特写与复位。横竖屏共测试 88 次同位置前后切换，检查 13 种窗口尺寸的面板布局，逐一加载并核对 113 种缩略图。另测了键盘切换、切回后的视角和开合状态、模拟双指缩放与刷新复位。页面只请求本地 HTML，无控制台警告或错误。

**模型检查** 本机构建与几何自检通过。在离线 Chrome 中以 1220 × 900 和 390 × 844 两种尺寸逐项操作 22 个菜单项，包括原有产品与对照、5 项手表和 4 项耳机。验证正交与细节视角、旋转、平移、滚轮、复位、拆装表带、开合盖，以及模拟单指旋转、双指缩放和触屏点选。新增的可换色设备逐一验证 27 种尺寸与配色组合。在 11 种窗口尺寸下抽查 Series 12、Pro 3 和 Max 2 控件位置。页面只请求本地 HTML，未出现控制台警告或错误。

**精度边界** 外观按公开图估测，未用实物测绘。边框、倒角、按键、孔位、镜片、支架倾角、配色和反射存在近似。屏幕使用原创图案，键帽标识简化，密集网孔用重复的表面几何表示。项目只展示外观，不适用于加工或配件配合验证。窄屏和触控为浏览器模拟，未在实体 iPhone、iPad 或 Safari 上验证。

## 开源许可

本项目的原创代码按 [MIT 许可证](./LICENSE) 发布。离线文件保留了项目和 Three.js 的许可声明。Apple 及相关产品名称、标志归各自权利人所有。本项目由社区独立制作，与 Apple 无隶属关系。
