<div align="center">

# 🐾 Animal Cup — AI 动物足球模拟器

**AI Animal Football Simulator**

从 8 支动物国家队中挑选你的队伍，排布阵型，观看或亲自操控 7v7 足球赛事，并通过局域网或公网与朋友对战。

Pick from 8 animal national teams, set your formation, watch or control a 7v7 match, and play with friends over LAN or the public internet.

[English](#english) · [中文](#中文)

</div>

---

<a name="中文"></a>

## 中文

> **本仓库**
> 动物足球（Animal Cup）由本团队**独立研发、持续调试、打包并对外发布**。
> 本仓库是作品的正式源码仓库：Windows 桌面安装包由本仓库的
> [Releases](https://github.com/zhaosenlin12-creator/animal-world-cup/releases) 统一发布，
> 开发、调试、版本管理与发版流程全部在这里完成。

### 🎮 简介

Animal Cup 灵感来自经典街机足球游戏。你可以从 8 支动物国家队中选择队伍、设置阵型，观看 AI 模拟比赛，也可以使用键盘、触屏或手机手柄亲自操控。游戏支持本地单人、局域网手机手柄对战，以及两种邀请制公网联机模式。

### 🚀 技术栈

- **框架**：Next.js 15（App Router）+ React 19
- **比赛引擎**：预构建的 Pixi.js 运行时（`public/match-runtime-min/`）
- **部署**：Cloudflare Workers（通过 OpenNext）+ Durable Objects
- **多人对战**：局域网 WebSocket 中继 + 主机权威的公网房间与帧同步
- **国际化**：内置多语言支持（`app/i18n/`）

### 📂 项目结构

```text
app/
├── api/          # 后端 API 路由
├── data/         # 队伍、球员等游戏数据
├── i18n/         # 多语言文案
├── lan/          # 局域网对战页面
├── lobby/        # 大厅（选队、排阵型）
├── match/        # 比赛页面
├── online/       # 公网房间和客户端协议
├── online-pad/   # 公网手机手柄入口
├── pad/          # 手机手柄页面
├── ui/           # UI 组件
├── GameClient.jsx  # 游戏客户端入口
├── Landing.jsx     # 落地页
└── layout.jsx      # 全局布局
public/
└── match-runtime-min/   # 预构建的比赛引擎（Pixi 运行时）
cloudflare/       # Durable Object 公网房间服务
online/           # Node / Worker 共用的协议与数据校验
script/           # 构建、校验和本地中继脚本
```

### 🕹 快速开始

推荐使用 pnpm（仓库已附带 `pnpm-lock.yaml`）：

```bash
# 安装依赖
pnpm install

# 启动开发服务器（端口 13000）
pnpm dev
```

打开 `http://localhost:13000` 即可。

**局域网多人对战：**

```bash
pnpm dev:lan
```

比赛在共享大屏上运行，手机扫码后作为无线手柄接入。

#### Windows 当前横屏手机手柄版本（推荐）

当前横屏手柄代码已经合并到主目录 `C:\kaifa_senlin\soccer-game`，请直接在该目录启动。

打开两个 PowerShell 窗口，分别运行：

```powershell
# 窗口 1：最新网页和横屏手柄页面
cd C:\kaifa_senlin\soccer-game
node script/clean.mjs .next
pnpm.cmd exec next dev --hostname 0.0.0.0 -p 13000

# 窗口 2：局域网手机手柄中继
cd C:\kaifa_senlin\soccer-game
node script/lan-server.mjs
```

需要公网房间功能时，再打开第三个窗口运行：

```powershell
cd C:\kaifa_senlin\soccer-game
node script/online-server.mjs
```

电脑打开 `http://localhost:13000`，同一 Wi-Fi 下手机打开
`http://<电脑局域网 IP>:13000/lobby` 并扫描大厅二维码。当前横屏手柄布局为
左侧摇杆、左下操作键，摇杆输入已针对手机横放方向旋转 90°；电脑局域网 IP
可用 `ipconfig` 查看。每次切换版本后，先执行上面的 `node script/clean.mjs .next`，避免加载旧缓存。

**公网多人对战：**

```bash
pnpm dev:online
```

公网模式共用一套主机权威房间系统：

- **直接操控对战**：房主和对手分别在自己的浏览器中使用键盘或触屏操作。
- **在线手机手柄对战**：两边各使用一块比赛屏幕，并用各自手机扫码作为 P1 / P2 手柄。

创建者浏览器运行唯一的比赛模拟，对手屏幕接收约 30 FPS 的二进制比赛帧；公网服务只负责房间、鉴权、输入和帧中继。房间使用 6 位邀请码，并为房主、对手屏幕和 P1/P2 手柄分别保存恢复令牌。

本地开发时，Next.js 运行在 `13000`，公网房间中继运行在 `13002`。生产环境使用 Cloudflare Durable Objects，部署顺序如下：

```bash
# 1. 将 wrangler-online.toml 的 ALLOWED_ORIGINS 改为正式网页域名
# 2. 部署公网房间 Worker
pnpm deploy:online

# 3. 将返回的 Worker 地址写入 .env.local
cp .env.example .env.local
# NEXT_PUBLIC_ONLINE_SERVICE_URL=https://<your-worker>.workers.dev

# 4. 重新构建并部署网页
pnpm build
```

公网房间是邀请制休闲对战，目前不包含账号、自动匹配、排行榜或服务端防作弊。

### 🛠 常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器（端口 13000） |
| `pnpm dev:lan` | 启动带局域网对战的开发服务器 |
| `pnpm lan` | 单独启动局域网中继服务 |
| `pnpm dev:online` | 启动网页和本地公网房间中继 |
| `pnpm online` | 单独启动本地公网房间中继 |
| `pnpm test:online` | 验证公网房间、输入和帧转发协议 |
| `pnpm test:online:browser` | 使用 Chrome 验证双屏、触控、手柄和画布渲染 |
| `pnpm deploy:online` | 部署 Cloudflare Durable Object 房间服务 |
| `pnpm build` | 生产构建 |
| `pnpm build:worker` | 构建 Cloudflare Workers 版本 |
| `pnpm start` | 运行生产构建 |

### 📦 打包与发布（Windows 桌面版）

桌面安装包的「构建 → 组装 → 打包 → 上传 → 校验」全流程都在 `pack/` 目录里：

| 脚本 | 说明 |
| --- | --- |
| `pack/assemble.mjs` | 把 standalone Next 构建产物与局域网 / 公网中继组装成 electron-builder 载荷 |
| `pack/package.mjs` | 调用 electron-builder 产出 NSIS 安装包与免安装版 exe |
| `pack/make-icon.mjs` | 生成多尺寸 Windows `.ico`，保证任务栏在各缩放比例下都清晰 |
| `pack/prepare-tools.mjs` | 在没有符号链接权限的 Windows 上准备 electron-builder 依赖 |
| `pack/verify.mjs` | 启动打包出的 exe，验证内置服务与游戏可正常访问 |
| `pack/upload-full.cjs`、`pack/serial-upload.cjs` | 单连接串行上传完整安装包到 Release，并以服务端状态与大小为准判定成功 |
| `pack/verify-release.cjs` | 双层校验 Release 资产的服务端摘要与大小 |
| `pack/gen-notes.cjs` | 生成 Release 说明与 SHA-256 校验值 |

云端重组安装包的 GitHub Actions 工作流保存在 `pack/ci/assemble-installers.yml`。
把它复制到 `.github/workflows/assemble-installers.yml` 即可启用；
若用 GitHub CLI 推送该文件，需要先执行 `gh auth refresh -s workflow` 授予工作流写入权限。

### 📄 许可证与致谢

本项目基于 [Apache License 2.0](./LICENSE) 开源。

致谢：本作的初始原型由 [NeoXu954](https://github.com/NeoXu954/animal-world-cup) 原创并首发，
其后由本团队接手独立开发、调试、打包与发布至本仓库。原作署名与 Apache-2.0
许可声明完整保留于 [LICENSE](./LICENSE)。

---

<a name="english"></a>

## English

> **This repository**
> Animal Cup is independently developed, debugged, packaged and released by
> our own team. This repository is the official source of the game: the
> Windows desktop installers are published from its
> [Releases](https://github.com/zhaosenlin12-creator/animal-world-cup/releases),
> and the whole development, debugging, versioning and release pipeline lives here.

### 🎮 Overview

Animal Cup is inspired by classic arcade football games. Pick from 8 animal
national teams, set your formation, watch an AI-simulated 7v7 match, or take
control with a keyboard, touchscreen, or phone gamepad. It supports local
single-player, LAN phone-controller matches, and two invite-only public online
modes.

### 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19
- **Match Engine**: Pre-built Pixi.js runtime (`public/match-runtime-min/`)
- **Deployment**: Cloudflare Workers (via OpenNext) + Durable Objects
- **Multiplayer**: LAN WebSocket relay + host-authoritative public rooms and frame sync
- **i18n**: Built-in multi-language support (`app/i18n/`)

### 📂 Project Structure

```text
app/
├── api/          # Backend API routes
├── data/         # Game data (teams, players, etc.)
├── i18n/         # Localized strings
├── lan/          # LAN multiplayer pages
├── lobby/        # Lobby (team select, formation setup)
├── match/        # Match page
├── online/       # Public room UI and client protocol
├── online-pad/   # Public phone-controller entry
├── pad/          # Phone gamepad page
├── ui/           # UI components
├── GameClient.jsx  # Game client entry
├── Landing.jsx     # Landing page
└── layout.jsx      # Global layout
public/
└── match-runtime-min/   # Pre-built match engine (Pixi runtime)
cloudflare/       # Durable Object public-room service
online/           # Protocol and validation shared by Node and Workers
script/           # Build, verification, and local relay scripts
```

### 🕹 Quick Start

pnpm is recommended (a `pnpm-lock.yaml` is shipped):

```bash
# Install dependencies
pnpm install

# Start the dev server (port 13000)
pnpm dev
```

Open `http://localhost:13000`.

**LAN multiplayer:**

```bash
pnpm dev:lan
```

The match runs on a shared big screen; phones scan a QR code to join as
wireless gamepads.

#### Windows current landscape phone-controller build (recommended)

The landscape controller is now merged into the main checkout:
`C:\kaifa_senlin\soccer-game`.

Open two PowerShell windows:

```powershell
# Window 1: latest web app and landscape controller page
cd C:\kaifa_senlin\soccer-game
node script/clean.mjs .next
pnpm.cmd exec next dev --hostname 0.0.0.0 -p 13000

# Window 2: LAN phone-controller relay
cd C:\kaifa_senlin\soccer-game
node script/lan-server.mjs
```

For public-room features, open a third window:

```powershell
cd C:\kaifa_senlin\soccer-game
node script/online-server.mjs
```

Open `http://localhost:13000` on the computer. On the same Wi-Fi, open
`http://<computer-LAN-IP>:13000/lobby` on the phone and scan the lobby QR code.
The current landscape controller keeps the stick on the left and the action
buttons at lower-left, with joystick input rotated 90° for the phone's physical
landscape orientation. Find the computer LAN IP with `ipconfig`. After switching
versions, run `node script/clean.mjs .next` before starting Next so an old bundle
cannot be reused.

**Public online multiplayer:**

```bash
pnpm dev:online
```

Both public modes share one host-authoritative room service:

- **Direct controls**: the host and guest use keyboard or touch controls in their own browsers.
- **Online phone controllers**: each side has a match screen and pairs a phone as its P1 / P2 controller.

The creator's browser runs the only match simulation. The opponent screen
receives binary match frames at about 30 FPS, while the public service only
relays room state, authenticated input, and frames. Six-character room codes
are backed by separate recovery tokens for the host, opponent screen, and P1/P2
controllers.

Local development uses ports `13000` and `13002`. For production:

1. Set `ALLOWED_ORIGINS` in `wrangler-online.toml` to the deployed web origin.
2. Run `pnpm deploy:online` to deploy the Durable Object room service.
3. Put the returned Worker URL in `.env.local` as `NEXT_PUBLIC_ONLINE_SERVICE_URL`.
4. Run `pnpm build`, then deploy the web application.

Public rooms are intended for invite-only casual play. Accounts, automatic
matchmaking, rankings, and server-side anti-cheat are not included.

### 🛠 Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server (port 13000) |
| `pnpm dev:lan` | Dev server with LAN multiplayer |
| `pnpm lan` | Start the LAN relay server standalone |
| `pnpm dev:online` | Dev server with public online rooms |
| `pnpm online` | Start the local public-room relay |
| `pnpm test:online` | Verify room, input, and frame relay behavior |
| `pnpm test:online:browser` | Verify dual screens, touch, controllers, and canvas rendering in Chrome |
| `pnpm deploy:online` | Deploy the Durable Object room service |
| `pnpm build` | Production build |
| `pnpm build:worker` | Build for Cloudflare Workers |
| `pnpm start` | Run the production build |

### 📦 Packaging and release (Windows desktop)

The whole "build → assemble → package → upload → verify" pipeline for the
desktop installer lives in `pack/`:

| Script | Purpose |
| --- | --- |
| `pack/assemble.mjs` | Turn the standalone Next build plus the LAN / online relays into an electron-builder payload |
| `pack/package.mjs` | Run electron-builder to produce the NSIS installer and the portable exe |
| `pack/make-icon.mjs` | Build a multi-size Windows `.ico` that stays crisp at every UI scale |
| `pack/prepare-tools.mjs` | Prepare the electron-builder dependencies on Windows without symlink privileges |
| `pack/verify.mjs` | Boot the built exe and verify the bundled services and the game |
| `pack/upload-full.cjs`, `pack/serial-upload.cjs` | Upload the full installers to the Release over a single serial connection, treating server-side state and size as the only success signal |
| `pack/verify-release.cjs` | Two-layer verification of the Release asset digests and sizes |
| `pack/gen-notes.cjs` | Generate the release notes and SHA-256 checksums |

The GitHub Actions workflow that reassembles the installers in the cloud is kept
at `pack/ci/assemble-installers.yml`. Copy it to
`.github/workflows/assemble-installers.yml` to enable it; pushing that file with
the GitHub CLI requires `gh auth refresh -s workflow` first.

### 📄 License and Credits

Released under the [Apache License 2.0](./LICENSE).

Credits: the initial prototype of this game was originally created and released
by [NeoXu954](https://github.com/NeoXu954/animal-world-cup); our team then took over
the independent development, debugging, packaging and release work now carried out
in this repository. The original authorship notice and the Apache-2.0 license
statement are preserved in full in [LICENSE](./LICENSE).
