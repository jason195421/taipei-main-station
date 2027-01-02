<p align="center">
  <img src="favicon.ico" width="72" alt="台北車站 BL12 图标">
</p>

<p align="center">
  <b>台北車站 BL12</b> · 板南線月台漫遊
</p>

<p align="center">
  第一人称走进台北车站 B3，在板南线第 3、4 月台等车。末班车离站后，打开手机手电筒，走过寂静的月台，沿扶梯前往 B2 站厅。
</p>

<p align="center">
  <a href="https://taipei-main-station-crx.pages.dev/"><img alt="在线体验" src="https://img.shields.io/badge/%E5%9C%A8%E7%B7%9A%E9%AB%94%E9%A9%97-taipei--main--station--crx.pages.dev-4B67B4?style=flat-square&logo=googlechrome&logoColor=white&labelColor=2B3245"></a>
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-4B67B4?style=flat-square&logo=nodedotjs&logoColor=white&labelColor=2B3245">
  <img alt="WebGL 2" src="https://img.shields.io/badge/WebGL-2.0-4B67B4?style=flat-square&logo=webgl&logoColor=white&labelColor=2B3245">
  <img alt="移动端触控" src="https://img.shields.io/badge/%E7%A7%BB%E5%8B%95%E7%AB%AF-%E8%A7%B8%E6%8E%A7-4B67B4?style=flat-square&labelColor=2B3245">
</p>

<p align="center">
  <a href="https://taipei-main-station-crx.pages.dev/"><img alt="开始漫游" src="https://img.shields.io/badge/%E9%96%8B%E5%A7%8B%E6%BC%AB%E9%81%8A-%E5%9C%A8%E7%B7%9A%E7%89%88-4B67B4?style=for-the-badge&logo=googlechrome&logoColor=white&labelColor=2B3245"></a>&emsp;<a href="#%E6%9C%AC%E5%9C%B0%E8%BF%90%E8%A1%8C"><img alt="本地运行" src="https://img.shields.io/badge/%E6%9C%AC%E5%9C%B0%E9%81%8B%E8%A1%8C-node%20server.mjs-4B67B4?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=2B3245"></a>
</p>

<p align="center">
  <sub>车站、人物、贴图和音频全部从本站加载，无任何第三方服务。</sub>
</p>

<br>

<h3 align="center">末班车离站之后</h3>

<p align="center">
  收班后的北車只剩你一个：列车停在月台边，灯箱熄了大半。<br>
  白天再来时，乘客回到候车线上，列车时刻表、灯箱和照明都跟着台北时间走。
</p>

<p align="center">
  <img src="bl12-b3.jpg" width="100%" alt="台北车站板南线月台的游戏画面：列车停在月台边，车门开著，乘客在候车线上等车。">
</p>

<br>

<h3 align="center">手机里装下整个车站</h3>

<p align="center">
  按 <code>P</code> 或 <code>Tab</code> 打开手机：音樂里有 10 首器乐曲，還有遊戲、照片、電話、訊息、瀏覽器、擲筊等应用。<br>
  控制中心調亮度与音量，手电筒照亮收班后的月台，時光機在營運中与收班後之间切换。
</p>

<br>

## 还有这些

- **两个场景：** B3 第 3、4 月台与 B2 站厅，由上行扶梯连接，扶梯上楼时可以回头看月台。
- **昼夜双时段：** 时钟自动跟随台北时间，列车时刻表、站内屏幕、灯光和手机上的时间保持一致。
- **触控支持：** 移动端自带虚拟摇杆与屏幕按钮，手机界面同样可以点按操作。
- **零依赖部署：** 纯静态站点，`node server.mjs` 本地起站，`node build.mjs` 构建任意子路径。

## 本地运行

需要 Node.js 24 和支持 WebGL 2 的浏览器。在仓库根目录运行：

```sh
node server.mjs
```

然后打开 [本地车站](http://127.0.0.1:4173/)。

| 操作 | 键盘与鼠标 |
| --- | --- |
| 移动 | `W A S D` 或方向键 |
| 转动视角 | 点击画面后移动鼠标，或按 `Q` / `E` 左右转向 |
| 打开或收起手机 | `P` 或 `Tab` |
| 互动（坐下、吃、扔） | `C`、空格、`T` |
| 静音、全屏 | `V`、`F` |

<details>
<summary><b>构建部署包</b></summary>
<br>

`build.mjs` 把站点复制到 `dist/`，按目标地址改写入口、动态模块、Worker、WebAssembly、模型和图标路径，把手机样式表合并成单个 `bundle.css` 并将 `station.css` 内联进 HTML（本地开发不受影响，源文件仍是独立样式表），再核对 B3、B2 模型大小及 10 个音轨文件。每次构建都会重新生成 `dist/`，修改站点请编辑仓库里的原文件。

```sh
node build.mjs                                        # 根路径
node build.mjs https://jason195421.github.io/taipei-main-station/  # 子路径
```

</details>

<details>
<summary><b>部署到自己的地址</b></summary>
<br>

两个工作流都从 `main` 分支构建、只发布 `dist/`，可单独或同时启用。首次配置后，在仓库的 **Actions** 中选择对应工作流并点击 **Run workflow**，选择 `main`；后续推送到 `main` 时自动运行。

**GitHub Pages**

1. 打开仓库 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。GitHub Free 的 Pages 适用于公开仓库，私有仓库需要支持 Pages 的套餐。[GitHub Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
2. 运行 [GitHub Pages 工作流](.github/workflows/github-pages.yml)。部署完成后，在 `github-pages` 环境查看访问地址。

工作流会从 GitHub 读取实际站点地址，自动处理 `/taipei-main-station/` 这样的项目路径和自定义域名。开启 Pages 前，推送只执行构建检查。

**Cloudflare Pages**

1. 在 Cloudflare **Workers & Pages** 下创建 **Pages → Direct Upload** 项目，生产分支设为 `main`，记下项目名和实际域名。[Direct Upload 文档](https://developers.cloudflare.com/pages/get-started/direct-upload/)
2. 在对应 Cloudflare 账号创建具有 **Account → Cloudflare Pages → Edit** 权限的 API 令牌。[令牌配置文档](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
3. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中添加以下仓库级配置。

| 名称 | 类型 | 值 |
| --- | --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Cloudflare 账号 ID |
| `CLOUDFLARE_API_TOKEN` | Secret | 上一步生成的令牌 |
| `CLOUDFLARE_PAGES_PROJECT_NAME` | Variable | Pages 项目名，例如 `taipei-main-station-crx` |
| `CLOUDFLARE_PAGES_URL` | Variable，可选 | 实际站点地址。默认使用 `https://项目名.pages.dev/`，域名带后缀或绑定了自定义域名时填写 |

配置好项目名后，运行 [Cloudflare Pages 工作流](.github/workflows/cloudflare-pages.yml)。Wrangler 会将构建结果上传到指定项目，部署链接显示在 `cloudflare-pages` 环境中。项目名留空时，工作流跳过部署。

**在本地检查部署包**：模拟 GitHub 项目站，打开 [子路径预览](http://127.0.0.1:4173/taipei-main-station/)，检查月台载入、扶梯上楼和手机切歌。

```sh
node build.mjs https://jason195421.github.io/taipei-main-station/
node server.mjs --dist
```

模拟根路径时，先按 `Ctrl+C` 停止预览，再运行 `node build.mjs` 与 `node server.mjs --dist`，打开 [根路径预览](http://127.0.0.1:4173/)。

</details>

<details>
<summary><b>常见问题</b></summary>
<br>

- **乘客语音和音乐保存在哪里？** 站内屏幕视频保存在 `show/loops/`，乘客语音保存在 `sound/voice/`，手机曲目保存在 `phone/sound/`，B2 环境音保存在 `sound/upper/`。
- **播放音乐时提示「請先點右上角開啟聲音」？** 按 `V` 打开声音，再点播放。浏览器手势会自己掌握声音开关。
- **怎么切换昼夜？** 打开手机，进入時光機选择營運中或收班後；不选择时跟随台北真实时间。
- **需要什么配置？** Node.js 24（仅本地运行与构建需要，在线版无需安装任何东西）和一台支持 WebGL 2 的浏览器即可，桌面与移动端均可游玩。

</details>
