# taipei-main-station 开源复用优化报告（2027-01-02）

## 1. 项目基线与约束

| 项 | 核实结果 |
| --- | --- |
| 基线提交 | `6fff60151cd8fcc1c134ed79683447eeab8d64e3`（`jason195421/taipei-main-station` 公开仓库，2027-01-02 13:42 +0800） |
| 性质 | **部署产物快照**：`index.html` 注释引用 `src/sweep.ts`、`src/quality.ts`、`vite.config.js`、`tools/pages/_headers`，但这些上游源码目录不在仓库中；可改范围限于入口文件、`build.mjs`、`server.mjs`、工作流与静态资源 |
| 运行时 | 零依赖纯静态站点，Node.js 24（实测环境 Node.js 22.22.3），WebGL 2 + Basis Universal KTX2 + Zstandard WASM 解压 + Web Audio |
| 资源规模 | 3234 文件 / 644 MB：`.ktx2` 161.9 MB（271）、`.webp` 63.3 MB（436）、`.bin` 42.3 MB（191）、`.m4a` 37.4 MB（2052，其中 `sound/voice/` 1904 个共 31.6 MB）、`.mp3` 10.2 MB（10）、`.js` 6.2 MB（185） |
| 已有优化 | `index.html` 预加载关键 `riders.bin` 与 `b3.glb.bin`、首屏 early fetch、启动看门狗、Safari 内存/音频会话处理；Vite 分包与指纹文件名；KTX2/BasisLZ + WebP 回退；zstd WASM + Worker 解压；`server.mjs` 的 br/gzip、ETag、Range/206、304、nosniff；`build.mjs` 样式合并与 boot CSS 内联 |

约束：站点本身保持**零运行时依赖**；新增的 `package.json` 仅含 `devDependencies` 审计工具，`build.mjs` 的白名单拷贝不包含它、`node_modules` 或 `.cache`，因此不改变部署产物。

**方法论**：先从主数据流找真实缺口，再用 GitHub 官方接口按具体能力检索可复用实现，核对实现/许可/维护状态，最后只对收益明确、改动小的项做集成、负向回归与验证。**没有为了「复用」而替换项目已经做对的组件。**

## 2. 缺口与复用判断

| 缺口（本地证据） | 希望复用的能力 | 决定 |
| --- | --- | --- |
| `server.mjs` 原版使用 `brotliCompressSync`/`gzipSync` 与 `statSync`；2.8 MB 主入口 br 压缩单次要 ~90 ms，同步调用阻塞整个事件循环 | `lukeed/sirv` 的 stat/headers 缓存与预压缩思路；Node.js 原生异步 `zlib` | **已接入**：异步 `stat` + 异步 br/gzip + in-flight 去重 + 64 MB 有界缓存，保持零依赖 |
| `build.mjs` 不产出 `_headers`，而 `index.html:101-102` 注明线上依赖 `tools/pages/_headers: no-store` 防止 Safari 保留旧页面导致双份内存 | Cloudflare Pages 官方 `_headers` 规则（文档 2026-12-22 更新） | **已接入**：`build.mjs` 按 base 生成 `dist/_headers` |
| `build.mjs:77-80` 通过 3 处字符串替换重写子路径，Vite bundle 变动时会静默产出坏包 | 构建后完整性断言 | **已接入**：检查残留根路径字面量，构建即失败 |
| 271 个 KTX2 全部 `supercompression=0`、`vkFormat=0`（BasisLZ）；`basis/basis_transcoder.wasm` 无 `zstd` 符号 | `KhronosGroup/KTX-Software` 的 Zstandard 超压缩与 `ktx validate` | 超压缩**不采用**（解码器不兼容）；**已接入** `ktx validate` 离线审计 |
| 无首屏性能预算、无 JS 体积门禁、无纹理规范审计 | `GoogleChrome/lighthouse`、`ai/size-limit`、`KhronosGroup/KTX-Software` | **已接入**：`.github/workflows/audit.yml` 与 3 个本地脚本 |
| 47 份完全重复文件（13.7 MB，占 2.1%） | 资源去重 | **暂不采用**：路径写死在 Vite bundle 中，收益低于风险 |

## 3. 候选开源项目对照

| 仓库与固定提交 / 发布包 | 具体复用内容 | 许可 | 验证层级 | 采用决定 |
| --- | --- | --- | --- | --- |
| [`lukeed/sirv` @ `c31d15f`](https://github.com/lukeed/sirv/tree/c31d15f84348a7b7976e32197314599bd4216e80) `packages/sirv/index.mjs` | 第 116 行 ETag `W/"<size>-<mtime>"` 与本项目一致；第 128-129 行 `.br`/`.gz` 预压缩、第 156-163 行目录 stat/headers 预缓存 | MIT | **1 + 2 + 3** | 借鉴设计，不引入依赖 |
| [`KhronosGroup/KTX-Software` v4.4.2](https://github.com/KhronosGroup/KTX-Software/releases/tag/v4.4.2)（`1b10f57`，SHA1 `c6b08c817f8c8dd299deccae4f2fbb8d55e9acd2`） | 官方 `ktx validate` CLI（Linux x86_64 tar.bz2，校验 SHA1 后解压到 `.cache/ktx`） | 主 Apache-2.0，`LICENSE.md` 含第三方许可及 `external/etcdec` Ericsson 非开源例外；仅作离线 CLI，不随站点分发 | **1 + 2 + 3** | `ktx validate` **已接入**；zstd 超压缩**不采用** |
| `lighthouse@13.9.1`（[`GoogleChrome/lighthouse` @ `bae573f`](https://github.com/GoogleChrome/lighthouse/tree/bae573ffaf7a096377d67e3d21f8cdaaf165a51d)） | 官方 CLI 生成性能 JSON | Apache-2.0 | **1 + 2 + 3** | **已接入**，预算断言由本地脚本实现（见下） |
| `size-limit@14.3.0` + `@size-limit/file@14.3.0`（[`ai/size-limit` @ `be95cd6`](https://github.com/ai/size-limit/tree/be95cd6a78fbb8ff51a121eb5692b306cfa58773)） | 按 brotli quality 11 对产物设体积门禁 | MIT | **1 + 2 + 3** | **已接入** |

> 验证层级：**1 源码核查** / **2 局部实测** / **3 集成验证（含负向回归）**。

### 关键不兼容与适配证据

- **KTX2 zstd 超压缩不适配**：271 个 `.ktx2` 的 `supercompressionScheme = 0`、`vkFormat = 0`；`strings basis/basis_transcoder.wasm | grep -i zstd` 无输出。浏览器端 Basis 转码器不支持 zstd supercompression，强行加入会导致无法解码；gzip/br 对这些纹理均为 100%（无收益）。
- **Lighthouse 13 已移除内置预算**：`node_modules/lighthouse/cli/cli-flags.js` 中无 `--budget-path`，包内仅 `changelog-pre10.md` 提及 `resourceSizes`。因此改用官方 CLI 产出 JSON，再由 `tools/lighthouse-audit.mjs` 对照 `lighthouse-budget.json` 断言并决定退出码。
- **headless Chrome 在无可用 X display 时 WebGL2 初始化失败**：默认 flags 下页面会停在「無法啟動 3D 畫面」错误页，但 Lighthouse 仍给出 performance 92、3.84 MiB / 62 请求——即此前 CI 测的是错误页而非真实 3D 首屏。实测 `xvfb-run` + `--enable-unsafe-swiftshader --use-angle=swiftshader --ozone-platform=headless` 可在无 GPU 环境下创建 WebGL2 上下文，约 17–19 s 进入 `body.ready`；因此门禁统一经 `xvfb-run` 执行，并在信任任何指标前用 `puppeteer-core` 断言 `body.ready`、无 `loader.error` 与失败文案。
- `--gltf-basisu` 不适用于本项目：自定义 WebGL 加载器不走 glTF/KHR_texture_basisu，该模式会对 3 个纹理报色彩空间 `error-6304`；采用默认 `ktx validate` 校验 KTX2 规范本身。

## 4. 已落地改动

| 文件 | 内容 |
| --- | --- |
| `server.mjs` | 异步 `stat`、异步 br/gzip、in-flight 压缩去重、generation 防串写、64 MB 缓存上限、`ENOTDIR` → 404；HTTP 语义不变 |
| `build.mjs` | 生成 `dist/_headers`；子路径构建后校验根绝对路径残留 |
| `package.json` / `package-lock.json` | 仅 `devDependencies`（4 个审计工具，含 `puppeteer-core`）+ `size-limit` 5 项配置 + `audit*` 脚本 |
| `lighthouse-budget.json` / `tools/lighthouse-audit.mjs` | 自动 `xvfb-run` 包裹、真实 3D 可渲染性断言、启动本地 server、运行官方 CLI 并按真实首屏预算断言 |
| `tools/ktx-audit.mjs` / `tools/ktx-known-warnings.json` | 官方 CLI 下载校验、4 路并发审计 271 个纹理、已知存量警告清单、`--strict` 选项 |
| `.github/workflows/audit.yml` | CI：`npm ci` → size-limit → ktx validate（缓存 `.cache/ktx`）→ 安装 Xvfb → 定位 Chrome → Lighthouse |
| `.gitignore` | 追加 `/.cache/` |

## 5. 实测与负向回归

### 服务端并发对照（Node.js 22.22.3，冷缓存，1 个未缓存大入口 + 12 个并发小文件）

| 版本 | 大入口 br 首次响应 | 并发小文件最小/最大延迟 |
| --- | --- | --- |
| 原版（同步压缩） | 90.8 ms | 91.0 ms / **94.9 ms** |
| 优化版（异步 zlib + 去重） | 105.3 ms | 7.5 ms / **11.0 ms** |

HTTP 语义回归：ETag `W/"42156-1798875858569.733"` + `If-None-Match` → 304；`Range: bytes=0-99` → 206；越界 Range → 416；`/../server.mjs` → 404；`br`/`gzip`/`HEAD` 正常。`node build.mjs` 根路径与子路径均通过，子路径残留根绝对路径 0 处。

### Lighthouse 真实 3D 首屏基线与预算（`lighthouse@13.9.1`，Chrome 156 + Xvfb + SwiftShader）

在 `xvfb-run -a -s '-screen 0 1280x1024x24'` 与 `--enable-unsafe-swiftshader --use-angle=swiftshader --ozone-platform=headless` 下，页面约 17–19 s 进入 `body.ready`，Lighthouse 请求中出现 1.55 MiB `.ktx2` 与 1.42 MiB `.webp`、97 个请求，确认为真实 3D 首屏。

| 指标 | 实测（多次） | 预算 | 结果 |
| --- | --- | --- | --- |
| 可渲染性（`body.ready`） | 17.6–19.1 s | ≤ 120 s，且无 `loader.error` / 失败文案 | PASS |
| Performance 分数 | 36–41 | 观测 | — |
| First Contentful Paint | 1.2–7.9 s | 观测（软件渲染，不硬卡） | INFO |
| Total byte weight | 8103–8127 KiB（97 请求） | ≤ 10240 KiB / ≤ 120 请求 | PASS |
| Transfer `*.bin` / `*.js` | 3676.7 / 1121.9 KiB | ≤ 4608 / ≤ 1536 KiB | PASS |
| Transfer `*.ktx2` / `*.webp` | 1582.0 / 1421–1445 KiB | ≤ 3072 / ≤ 3072 KiB | PASS |
| Total Blocking Time | 12,580–17,550 ms | 观测（软件渲染，不硬卡） | INFO |
| Largest Contentful Paint | 42.8 s | 观测（软件渲染，不硬卡） | INFO |

**为什么 FCP / TBT 改观测项**：SwiftShader 在 CPU 上软件光栅化整座车站，主线程长任务（如 5.3 s 的「Unattributable」和 ~8.7 s 的入口脚本）会直接推迟首次绘制，FCP 在同机多次运行中出现 1.2–7.9 s 的 6 倍波动；TBT 在默认 simulated throttling 下 ~17 s、在 `--throttling-method=provided` 下 4.4 s。这些数值取决于 runner CPU 与软件光栅化，硬卡会导致 CI flaky。因此门禁聚焦在稳定的**可渲染性**（`body.ready`、无错误页）+ **网络资源预算**（总字节、请求数、按扩展名字节），并保留 `long-tasks` / `bootup-time` 热点输出用于诊断。

**历史误判记录**：此前未使用 Xvfb 时，headless Chrome 因 `eglInitialize SwANGLE failed / xcb_connect failed` 停在「無法啟動 3D 畫面」错误页，Lighthouse 仍给出 performance 92、FCP 1212 ms、3.84 MiB / 62 请求、CI TBT 300 ms 并全部通过（当时还把 TBT 预算从 200 ms 校准到 450 ms）。这些数值来自错误页，不能作为真实 3D 首屏基线；新门禁会直接拒绝该页面。

### size-limit 体积门禁（brotli quality 11）

| 项 | 实际 | 限额 |
| --- | --- | --- |
| `assets/index-*.js` | 807.01 kB | 921.6 kB |
| `assets/*.js`（全部 144 个 chunk） | 1.94 MB | 2.2 MB |
| `station.css` | 4.86 kB | 6.14 kB |
| `index.html` | 10.44 kB | 12.29 kB |
| `station.js` | 13.25 kB | 15.36 kB |

### KTX2 离线审计与真实发现

`ktx validate 4.4.2`：271 个纹理、0 个失败、3 个存量警告、3.2 s（4 路并发）。
- **发现**：`art/steel.ktx2`、`art/wear.ktx2`、`art/Patina-full.ktx2` 报 `warning-6030`：KTX2 2.0.4 起 BASIS_LZ 纹理的 `bytesPlanes0` 必须非零；libktx 仍接受，但不符合现行规范。已登记到 `tools/ktx-known-warnings.json`，新警告或任何 error 会令审计失败；`--strict` 可切换为严格模式。

### 负向回归（确认三项门禁均可拦截回归）

| 注入故障 | 结果 |
| --- | --- |
| 损坏的 `.ktx2` 副本 | `FAIL ... error-4002, error-4004`，退出码 1 |
| 额外的大 `assets/index-*.js` | size-limit 超 921.6 kB / 2.2 MB，退出码 1 |
| 将 `total-byte-weight` 阈值临时改为 1 KiB | `FAIL total-byte-weight ... / 1.0 KiB`，退出码 1 |
| 临时注入 `--disable-webgl` 模拟错误页 | `FAIL renderable (body.ready) · no WebGL2 context`，打印 `loaderError: true` 与 `無法啟動 3D 畫面`，退出码 1，Lighthouse 未运行 |

四项测试后均已恢复现场。

## 6. 未验证范围与后续工作

**未验证**：真实移动设备 WebGL/音频体验；`dist/_headers` 在 Cloudflare Pages 线上生效（需部署后 `curl -I`）；GitHub Actions 安装 Xvfb 后真实 3D 首屏指标（本地已验证，CI 待实跑）；1904 个语音文件的听感/码率 A/B。

**后续工作（按收益 / 成本排序）**：
1. 部署后核对 `_headers` 线上生效情况，并在下一次 CI 运行中确认 `body.ready` 与真实 3D 首屏字节数稳定。
2. 取得上游 `src/` 后重编码 3 个 `warning-6030` 纹理并清空已知警告清单（可启用 `--strict`）。
3. 评估 47 份重复文件去重（13.7 MB），需先能修改前端资源引用。
4. 语音/纹理重编码仅在小样本质量与体积 A/B 之后再决定。
