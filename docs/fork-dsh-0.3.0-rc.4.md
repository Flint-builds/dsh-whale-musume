# Flint-builds 社区分支：DSH 0.3.0-rc.4 兼容修复

> 本仓库是 [Sutera-Diffusus/dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume) 的社区 fork。
> **原作者：Sutera-Diffusus 与各位贡献者**。鲸鱼娘的角色、立绘、原始设计与原代码的版权和 MIT 许可归原作者所有；
> 本分支只追加 DSH 0.3.x 的兼容修复，与原作者无从属关系，也不代表原作者认可或背书。
> 原项目：<https://github.com/Sutera-Diffusus/dsh-whale-musume> · 许可证：[MIT](../LICENSE)（未改动）。

## 为什么有这个分支

截至 **2026-12-19**，上游最新发布仍是 `v2.5.4`（2026-12-17），npm 的 `dsh-whale-musume` 最新版仍是 2.5.4，
主分支最新提交 `05ad8574` 只是自动刷新下载量徽章；上游 issue
[#46「无法兼容 0.3.0-rc.4 deepseek harness」](https://github.com/Sutera-Diffusus/dsh-whale-musume/issues/46)
仍为 open、没有评论。

上游 2.5.4 的 `engines.dsh` 是 `>=0.1.0-rc.6 <0.3.0-0`，DSH 0.3.0-rc.4 启动时会把整个包跳过
（`incompatible-version`）。因此这里基于上游 `v2.5.4` 做了一个可以直接在 DSH 0.3.0-rc.4 上用的分支。
如果上游以后发布了官方 0.3.x 兼容版，请优先回到上游。

## 版本

- 版本号：`2.5.5-dsh.1`；GitHub Release：`v2.5.5-dsh.1`。
- 基线：上游 `v2.5.4`（提交 `05ad8574`）。
- 兼容范围：DSH `>=0.3.0-rc.4 <0.4.0-0`（当前实测的是 `0.3.0-rc.4`）。旧版 0.1.x / 0.2.x 不在这个分支的放行范围内。

## 相对上游 2.5.4 改了什么

只改了这些，没有改玩法、美术资源和 `lib/client.js`：

1. **`package.json` → `engines.dsh`**：`>=0.1.0-rc.6 <0.3.0-0` → `>=0.3.0-rc.4 <0.4.0-0`；
   `dsh.compatibility.dshReleases` 增加 `"0.3.0-rc.4": "compatible"`。
2. **`lib/index.js` → `webServer.register({...})` 加 `auth: "anonymous"`**。
   DSH 0.2.2-rc.2 起 WebServer 路由默认 `auth: 'required'`；这里只提供包内的只读静态资源
   （脚本、样式、立绘），按升级指南显式声明匿名。来源检查仍由 `webserver/authorize` 负责。
3. **`assets/dsh-whale-moe.js` → `isVisible()` 适配 DSH 0.3.0 的 `display: contents` 槽位挂载点**。
   0.3.0 里 `[data-slot="conversation.chat.node"]` 等挂载点自己不再有盒子（`getBoundingClientRect()`
   为 0×0），旧代码因此把打开的会话误判成 `view: "home"`，`view === "workbench"` 的工作态联动、
   工作台词和消息计数都静默失效。现在 `visibleBoxOf()` 会沿 `display: contents` 的挂载点向下找第一个
   有盒子的后代再判断可见；普通元素的行为不变。
4. **`assets/dsh-whale-moe.js` → 右键「打开看板娘设置」适配 0.3.0 的账号菜单**。
   原来的 `[data-slot="sidebar.settings"] button` 现在是「账号菜单」，设置项收在它弹出的菜单里。
   点击后若设置页没直接出现，会在 2 秒内等菜单项出来，并点击「设置」。
5. **`assets/dsh-whale-moe.js` → 删掉预加载清单里不存在的 `joy`**（上游 2.5.3 / 2.5.4 都没有
   `dsh-whale-state-joy.webp`，只在空闲预取时产生一个静默 404）。
6. **版本号** `2.5.4` → `2.5.5-dsh.1`（`__dshWhaleMoeVersion` 同步）。
7. `test/dsh-engines.test.mjs`、`test/presenter-layout.test.mjs`、`test/v250-wiring.test.mjs`
   跟着改了断言，并新增了 `display:contents` 可见性回归用例；`README.md` / `README.en.md` /
   `CHANGELOG.md` / 本文件是分支说明。

## 安装

在 DSH 桌面端可用的终端里（安装位置按本机实际路径换）：

```powershell
dsh plugin --profile desktop add github:Flint-builds/dsh-whale-musume
```

装完重启 DSH（或按插件管理器的提示刷新窗口）。也可以在
[Releases](https://github.com/Flint-builds/dsh-whale-musume/releases) 下载 `v2.5.5-dsh.1` 的
`dsh-whale-musume-2.5.5-dsh.1.tgz` 后，用本地路径安装。

> 本分支没有发布到 npm 的 `dsh-whale-musume` 包名。若你本机以前装过 npm 的 2.5.3 / 2.5.4，
> 用上面的 `add github:…` 覆盖安装即可，养成数据存在宿主 origin 的 `localStorage` 里，不会丢。

## 验证（2026-12-19）

- **单元测试**：`npm test` → **216 / 216 通过**。
- **DSH 0.3.0-rc.4 隔离 web profile + Chrome 159 headless/CDP（1378×802）**：
  `__dshWhaleMusumeBooted === true`，`[data-dsh-whale-root]` 1 个（200×200，悬浮在右下），
  `style[data-dsh-whale-musume]` 1 个 / `script[data-dsh-whale-musume]` 2 个；
  打开真实会话后 `__dshWhaleMoeDebug.view === "workbench"`（修复前是 `"home"`，尽管
  `chat.node` 有 104 个且 rect 全是 0×0）；
  右键 →「打开看板娘设置」→ 设置弹窗 →「看板娘」→ 全部开关与养成面板正常显示；
  鲸鱼娘相关资源请求 0 失败。
- **现役 desktop profile**：将依赖改为本地 `link:` 后 `plugin_manager` 显示
  `dsh-whale-musume@2.5.5-dsh.1`、`enabled: true`、无 error；宿主静态资源路由返回 200；
  client Slots 的 `settings.section` / `mascot` 与 `settings.mascot.item` / `mascot-prefs` 为 active。
- **GitHub Actions**：fork 的 `Tests` workflow（Node 18 / 22 双版本）通过
  （[run 50454259044](https://github.com/Flint-builds/dsh-whale-musume/actions/runs/50454259044)）。
- **从 GitHub 公开安装**：全新隔离 web profile 用
  `dsh plugin --profile … add github:Flint-builds/dsh-whale-musume` 装到 `2.5.5-dsh.1` 并启动；
  Chrome headless 检查 `__dshWhaleMusumeBooted === true`、1 个 200×200 root、
  `__dshWhaleMoeVersion === "2.5.5-dsh.1"`（新会话首页 `view: "home"`）。

## 归因与许可

- 原始项目与作者：[Sutera-Diffusus/dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume)，
  作者 **Sutera-Diffusus** 与各位贡献者（完整名单见上游仓库与贡献记录）。
- 许可证：[MIT](../LICENSE)。`LICENSE` 中的版权行保持原样（`Copyright (c) 2026 Sutera-Diffusus`）。
- 本分支由 **Flint-builds** 维护，仅包含上面列出的 0.3.x 兼容改动。
- 本分支不是上游官方发布；有问题请在本分支的
  [Issues](https://github.com/Flint-builds/dsh-whale-musume/issues) 反馈，玩法和美术的原始需求请找上游。
