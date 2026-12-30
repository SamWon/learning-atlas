# Firebase 多端云同步配置与新领域接入指南

本仓库的全站划线高亮笔记（黄色高亮 + 备注 + 禁止重叠）、ReasoningLab 学习进度与证明草稿、MacroPulse 模拟炒股账本/概念词典/自定义日报财报，均统一使用 **Firebase Authentication（Google 一键登录）+ Cloud Firestore Lite（无本地缓存）** 实现多端实时互通。

无需申请审批，无需绑定信用卡（Spark 免费套餐：1 GiB 存储、每日 5 万次读 / 2 万次写 / 2 万次删，且不会因 7 天无访问而休眠）。

---

## 一、2 分钟开通 Firebase（仅需操作一次）

1. **创建项目**
   - 打开 [Firebase Console](https://console.firebase.google.com/)，使用你的 Google 账号登录。
   - 点击 **Add project / 创建项目**，填一个名字（如 `learning-atlas`），Google Analytics 可直接关闭，点击创建。
2. **开启 Google 一键登录 & 授权域名**
   - 左侧进入 **Build → Authentication → Get started**。
   - 在 **Sign-in method** 中选择 **Google** → 开启开关 → 填写你的邮箱作为项目支持邮箱 → **Save**。
   - 切换到 **Authentication → Settings → Authorized domains**，点击 **Add domain**，加入你的 GitHub Pages 域名：`samwon.github.io`（`localhost` 默认已存在；若本地用 `127.0.0.1` 调试也可一并加入）。
3. **创建 Firestore 数据库 & 发布安全规则**
   - 左侧进入 **Build → Firestore Database → Create database**。
   - 位置选一个亚太区（如 `asia-east1` 台湾或 `asia-southeast1` 新加坡），模式任选（下一步立即替换为严格规则），点击创建。
   - 进入 Firestore 的 **Rules（规则）** 标签页，将仓库中 [shared/firestore.rules](../shared/firestore.rules) 的完整内容复制粘贴覆盖，点击 **Publish（发布）**。
   - 规则生效后，任何访客都无法读写你的数据，只有你本人登录 Google 账号后可访问 `users/{你的UID}/**`。
4. **把 6 项公开配置填入仓库**
   - 左侧点齿轮图标进入 **Project settings → General → Your apps**，点击 Web 图标 `</>` 注册一个 Web App（名称如 `learning-atlas-web`，不需要勾选 Firebase Hosting）。
   - 页面会显示一段 `firebaseConfig`（共 6 个公开字段），把它们填进仓库的 [shared/firebase-config.mjs](../shared/firebase-config.mjs)：
     ```js
     export const FIREBASE_CONFIG = {
       apiKey: 'AIzaSy...',
       authDomain: '你的项目.firebaseapp.com',
       projectId: '你的项目',
       storageBucket: '你的项目.firebasestorage.app',
       messagingSenderId: '1234567890',
       appId: '1:1234567890:web:abcdef...'
     }
     ```
   - 提交并推送到 `main`，GitHub Actions 自动部署到 Pages 后，所有设备打开网页点击顶部 **「☁ 登录同步」** 即可互通。

> **已有本机旧数据迁移**：如果你当前浏览器的 `localStorage` 里已经有历史模拟炒股交易、概念词典笔记或 ReasoningLab 做题进度，登录 Google 后再次点击顶部 **「● 云端已同步」**，弹窗会自动检测到本机旧数据并提供 **「一键迁移到云端并清理本机缓存」**。

---

## 二、云端数据结构总览

全部用户数据严格隔离在 `users/{uid}/` 下：

| Firestore 路径 | 用途 |
| --- | --- |
| `users/{uid}/notes/{noteId}` | 全站通用划词黄色高亮与备注（按 `scopeKey = "${appId}::${docId}"` 查询，无需建复合索引） |
| `users/{uid}/appData/reasoning-lab-progress` | ReasoningLab 112 节习题进度、证明草稿、上次阅读章节与字号 |
| `users/{uid}/appData/macro-pulse-portfolio` | MacroPulse 模拟炒股账本（配置、资金流水、成交记录、挂单、分红、税账） |
| `users/{uid}/appData/macro-pulse-concepts` | MacroPulse 个人政经商概念词典（掌握度与个人理解备注） |
| `users/{uid}/macroPulseDaily/{date}` | MacroPulse 手动导入的自定义日报覆盖（公开日报仍由 GitHub Actions 自动发布） |
| `users/{uid}/macroPulseWeekly/{id}` | MacroPulse 手动导入的自定义周末财报覆盖 |

---

## 三、以后新增任何学科/领域如何接入（10 行代码）

无论是纯静态 HTML/ESM 应用还是 React/Vite 应用，只需复用仓库顶层的 `shared/` 基础设施：

### 1. 纯静态 ESM 新领域（类似 ReasoningLab）
1. 在新应用的 `<head>` CSP 中放行 Firebase 官方域名（直接参考 `apps/reasoning-lab/index.html` 的 `<meta http-equiv="Content-Security-Policy">`）。
2. 在导航栏放一个 `<button type="button" id="cloud-sync-btn">☁ 登录同步</button>`。
3. 在入口 JS 中引入共享样式与模块：
   ```js
   const SHARED = document.documentElement.hasAttribute('data-atlas') ? '../shared/' : '../../shared/'
   const link = document.createElement('link')
   link.rel = 'stylesheet'
   link.href = SHARED + 'notes.css'
   document.head.append(link)

   const [{ mountCloudAccountWidget }, { createNotesController }] = await Promise.all([
     import(SHARED + 'cloud-ui.mjs'),
     import(SHARED + 'notes-engine.mjs')
   ])

   const cloudWidget = mountCloudAccountWidget({
     buttonEl: document.getElementById('cloud-sync-btn'),
     appLabel: '你的新领域名称'
   })

   const notes = createNotesController({
     appId: 'your-new-domain',                 // 全站唯一应用 ID
     getDocId: () => currentArticleId,          // 当前文档/章节 ID
     getContainers: () => [{ id: 'body', el: document.getElementById('article') }],
     onRequestCloudSetup: () => cloudWidget.open()
   })
   // 切换文章/章节时调用：notes.refresh()
   ```

### 2. React / Vite 新领域（类似 MacroPulse）
1. 在 `vite.config.ts` 中配置 `@atlas-shared` 指向 `../../../shared` 并放开 `server.fs.allow: ['../../..']`。
2. 在 `main.tsx` 引入 `@atlas-shared/notes.css`，在根组件挂载 `mountCloudAccountWidget` 与 `createNotesController`（直接参考 `apps/macro-pulse/web/src/App.tsx`）。
