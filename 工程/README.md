# 复现《梅娅》

从仓库根目录打开「逐笔研习室.html」即可离线回看。只有重建或改画才需要以下环境。请在工程副本中执行，构建会改写同名生成文件。下文命令使用 Windows PowerShell。

## 先看预览，再生成静态文件

测试环境为 Windows、Node.js 26.4.0、@napi-rs/canvas 1.2.1 和 ag-psd 34.2.8。首次安装 npm 依赖需要联网。

```powershell
Set-Location 工程
npm ci
npm run preview
node detail.js 350 540 246 170 4
npm run build
npm test
```

预览和放大图分别写到仓库的 `work/check.png`、`work/detail.png`。局部命令接受设计坐标的左上角 x、y、宽、高与放大倍率。示例覆盖下颌和立领。

构建会重新生成根目录的 PNG、PSD、18 张步骤图、研习室和工程内的 events.json。它不编码视频。运行 `npm run cover` 可生成 4:3 纯界面封面，保留 PS 菜单和图层面板，不叠加标题。界面需要微软雅黑 UI 和 Consolas，换字体会影响排版。

## 改哪里

| 文件 | 用途 |
| --- | --- |
| [art.js](art.js) | 1365 × 2048 设计坐标。编辑层序、路径、压力、色标、镜头和教学文字。衣料用多次裁切笔触铺色 |
| [core.js](core.js) | 把绘制定义转换成带时间的事件，处理取色、绘制与合成 |
| [export.js](export.js) | 按两倍设计尺寸重画每层并导出。PSD 保存像素层，曲线保留在 JS 中 |
| [study.html](study.html) · [pack.js](pack.js) | 研习室模板、内嵌脚本和事件数据 |
| [photoshop.js](photoshop.js) · [layers-panel.js](layers-panel.js) · [layer-preview.js](layer-preview.js) | 模拟工作区、图层面板、图层实际像素缩略图 |

修改源文件后重新构建。直接改 PSD 不会同步到回放。若增删笔画，应复核依赖编号的定位按钮、时钟测试和视频抽帧时间。仓库中的六张局部图和两张面板图是定稿快照，不随静态构建刷新。

## 视频和配乐

准备支持 H.264 的 FFmpeg，可执行文件放在 PATH，或把 `FFMPEG` 设为其绝对路径。默认使用 NVIDIA NVENC，无可用显卡时执行 `$env:CPU='1'` 切换到 libx264。保持在工程目录。

```powershell
node --expose-gc video.js demo
node speed.js test
```

这两条只生成 work 下的试片。正式输出在仓库的「视频」目录。

```powershell
node --expose-gc video.js ps
node --expose-gc video.js canvas
node speed.js ps
node speed.js canvas
node verify-video.js
```

全程版共 35319 帧。2 分钟版从全程取样到 7200 帧，末尾保留 2 秒观察时间。纯画布命令另生成 3600 帧的一分钟版。验证脚本检查五个无声文件，抽帧拼图位于 `work/videoqa6.jpg`。视频仅保存在本地，不上传至 Release。

如有可用音乐，可在生成 2 分钟 PS 版后另做配乐版。示例参数按顺序为文件路径、起点秒数、艺人、曲名，后两项用于署名。替换为实际文件和相应署名。

```powershell
node music.js "路径/音乐.flac" 0.75 "忍" "同じ星に生まれて"
```

脚本复制视频流，音频取 120 秒，降低 3 dB，淡入 0.15 秒，最后 3.5 秒淡出。请确保音乐余量足够。若目标文件存在，脚本会拒绝覆盖。

## 验收

- `npm test` 对比 25 段绘制在正常速度和四分之一速度下的终点像素，并检查 103 张图层缩略图与空白棋盘格的差异。
- 可选的进一步检查使用 Python 和本机 Edge。安装依赖后重读 PSD 并比较合成结果，测试网页跳转、切层、取色、试画与撤回。它不启动 Photoshop。

```powershell
python -m pip install -r requirements.txt
python -X utf8 verify.py psd html
```

[返回项目首页](../README.md)
