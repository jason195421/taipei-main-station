# 台北車站 BL12

从板南线 B3 月台出发，沿上行扶梯前往 B2 站厅。按 `P` 打开游戏里的手机，点「音樂」即可播放 10 首器乐曲。车站、人物、贴图和音频都从本站加载。

![台北车站板南线月台](./bl12-b3.jpg)

## 本地运行

使用 Node.js 24 和支持 WebGL 2 的浏览器。在仓库根目录运行下面的命令，然后打开 [本地车站](http://127.0.0.1:4173/)。

```sh
node server.mjs
```

| 操作 | 键盘与鼠标 |
| --- | --- |
| 移动 | `W A S D` 或方向键 |
| 转动视角 | 点击画面后移动鼠标，或按 `Q` / `E` 左右转向 |
| 打开或收起手机 | `P` 或 `Tab` |
| 静音、全屏 | `V`、`F` |

播放音乐时若出现「請先點右上角開啟聲音」，按 `V` 打开声音，再点播放。

当前资源包缺少部分站内屏幕视频、乘客语音和动作数据，例如 `show/loops/quiet.mp4`、`sound/voice/j03.m4a` 和 `motion/index.json`。这些请求会返回 404。手机曲目保存在 `phone/sound/`，B2 环境音保存在 `sound/upper/`。

## 静态部署

两个工作流都从 `main` 构建，只发布 `dist/`。可以单独启用任一平台，也可以同时启用。首次配置完成后，在仓库的 **Actions** 中选择对应工作流，点击 **Run workflow**，选择 `main`。后续推送到 `main` 时自动运行。

### GitHub Pages

1. 打开仓库 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**。GitHub Free 的 Pages 适用于公开仓库，私有仓库需要支持 Pages 的套餐。[GitHub Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
2. 运行 [GitHub Pages 工作流](.github/workflows/github-pages.yml)。部署完成后，在 `github-pages` 环境查看访问地址。

工作流从 GitHub 读取实际站点地址，自动处理 `/taipai/` 这样的项目路径和自定义域名。开启 Pages 前，推送只执行构建检查。

### Cloudflare Pages

1. 在 Cloudflare **Workers & Pages** 下创建 **Pages → Direct Upload** 项目，生产分支设为 `main`，记下项目名和实际域名。[Direct Upload 文档](https://developers.cloudflare.com/pages/get-started/direct-upload/)
2. 在对应 Cloudflare 账号创建具有 **Account → Cloudflare Pages → Edit** 权限的 API 令牌。[令牌配置文档](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
3. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中添加以下仓库级配置。

| 名称 | 类型 | 值 |
| --- | --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Cloudflare 账号 ID |
| `CLOUDFLARE_API_TOKEN` | Secret | 上一步生成的令牌 |
| `CLOUDFLARE_PAGES_PROJECT_NAME` | Variable | Pages 项目名，例如 `taipai` |
| `CLOUDFLARE_PAGES_URL` | Variable，可选 | 实际站点地址。默认使用 `https://项目名.pages.dev/`，域名带后缀或绑定了自定义域名时填写 |

配置好项目名后，运行 [Cloudflare Pages 工作流](.github/workflows/cloudflare-pages.yml)。Wrangler 会将构建结果上传到指定项目，部署链接显示在 `cloudflare-pages` 环境中。项目名留空时，工作流跳过部署。

## 在本地检查部署包

以下命令模拟 GitHub 项目站。打开 [子路径预览](http://127.0.0.1:4173/taipai/)，检查月台载入、扶梯上楼和手机切歌。

```sh
node build.mjs https://jason195421.github.io/taipai/
node server.mjs --dist
```

模拟根路径时，先按 `Ctrl+C` 停止预览，再执行以下命令，打开 [根路径预览](http://127.0.0.1:4173/)。

```sh
node build.mjs
node server.mjs --dist
```

每次构建都会重新生成 `dist/`。`build.mjs` 根据站点地址设置入口、动态模块、Worker、WebAssembly、模型和图标路径，并核对 B3、B2 模型大小及 10 个音轨文件。修改站点时请编辑仓库里的原文件。
