# 澄屿智慧能源园区 · 航拍版 1.1

面向展厅的独立能源数据大屏，提供三维园区巡航、动态能流、能碳分析、节能成效和经济收益五个场景。园区和数据均为仿真演示。

![澄屿智慧能源园区总览](docs/overview.png)

## 快速开始

- **展厅演示**　打开 [单文件离线版](dist/chengyu-energy-dashboard.html)，在 GitHub 文件页点击「Download raw file」下载。将这一个 HTML 文件复制到展厅电脑，用桌面版 Chrome 或 Edge 打开即可。无需联网、登录或安装服务。
- **本地开发**　克隆仓库或解压源码包后，保留目录结构，直接打开根目录的 `index.html`。建议采用 16:9 横屏，分辨率 1920 × 1080 或更高。

<details>
<summary>查看巡航中的充电站近景</summary>

![充电站近景](docs/charging.png)

</details>

## 展示操作

- 按 F 进入全屏，点右下角「自动轮播」。每轮约 60 秒，按园区总览 20 秒、能源流向 11 秒、能碳分析 10 秒、节能成效 10 秒、经济收益 9 秒依次展示。轮播保持所选模拟时刻，便于跨页对照。
- 在总览点「园区巡航」，镜头依次靠近光伏屋顶、储能站和充电车位。也可拖拽旋转、滚轮缩放、点击复位。若电脑不支持 WebGL，则保留预渲染园区、动态线路与图表，停用自由视角和巡航。
- 点底部播放键或拖动时间轴看 24 小时变化。12:45 有余电上网，13:45 为光伏发电、储能充电和电网购电，19:30 为储能放电。每个时段显示结束时间，功率为该时段的仿真值，累计量包括该时段。
- 点击设备或分区标签查看日内曲线，悬停曲线可读数。左右方向键切换场景。右上角信息按钮显示仿真假设。

## 数据边界

澄屿为虚构园区。全部图形源自本地确定性仿真，场景内没有现场网关、用户账号、控制写入或外部请求。七天各自独立初始化，每天有 96 个 15 分钟时段。D1 到 D6 为前六个展示日，今日为第七日，日间对比截取同样时长。

- 功率核对采用交流母线。光伏加购电加放电等于终端负荷加充电加上网。桑基图统计母线两侧电量，不能将储能吞吐计作新增终端用电。
- 购电排放和自用光伏替代减排分别乘示例因子 0.52 kg CO₂/kWh。分区购电排放按时段内建筑、车辆、储能充电功率比例分摊。绿电占比展示光伏自用在光伏自用与购电总量中的份额。
- 节电来自假设基准与仿真负荷的差值。照明、空调及其他分项为演示分配。综合净收益相对基准购电成本估算，计入上网收入与储能充电支出，未计折旧、税费及运维。结果仅供演示，不能作为现场核算证据。

## 维护

修改 data.js 中的模拟参数、campus.js 中的场景几何、view.js 中的镜头与能流、charts.js 中的图表或 app.js 中的交互。使用 Node.js 执行以下命令，无需安装 npm 依赖。

```sh
node verify.cjs
node build.cjs
```

构建会更新 `dist/chengyu-energy-dashboard.html`。修改源码后，请将重新生成的离线文件一同提交。使用 npm 时也可以执行 `npm test` 和 `npm run build`。

`vendor/overview.webp` 是默认机位的三维静帧，变更模型后须同步更新。展示截图保存在 `docs/`。

## 资源与参考

园区模型由本项目代码生成。[Three.js 0.160.1](vendor/THREE-LICENSE.txt) 和 [Inter 字体](vendor/Inter-LICENSE.txt) 的许可证随 vendor 目录与离线 HTML 一并提供。

视觉研究参考了 [VIZ / LAB](https://github.com/yinweinidongle/screen-picture-demo)、[Power Flux](https://github.com/jayjojayson/power-flux-card)、[Sankey Chart](https://github.com/MindFreeze/ha-sankey-chart) 与 [Wattnet](https://github.com/wattnet/wattnet-dashboard) 等项目。
