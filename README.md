# Learning Atlas · 知识地图

[学习导航](https://samwon.github.io/learning-atlas/) · [MacroPulse](https://samwon.github.io/learning-atlas/macro-pulse/) · [ReasoningLab](https://samwon.github.io/learning-atlas/reasoning-lab/) · [设计文档与教学依据](docs/LEARNING_ATLAS_DESIGN.md)

两个平级应用，各自拥有业务、内容和本机记录。公开站没有模型输入、模型调用、GitHub 登录或写仓库功能。个人笔记、交易、证明草稿不会随浏览自动上传。金融行情和搜索仍需访问外部行情服务。原有公开数据及其 Git 历史仍公开。

- [MacroPulse](apps/macro-pulse/) 保持简报、财报、观察池、概念词典与模拟交易。通过词典和模拟盘设置导出、恢复各自的 JSON 备份。已有本机数据优先。发布版首次打开时仅移除旧同步凭据配置，此操作不能吊销 GitHub 令牌。请在 GitHub 管理不再使用的旧令牌。
- [ReasoningLab](apps/reasoning-lab/) 已切换为 **1:1 零精简原版课程体系（共 112 节完整规划）**：概率论严格对标 **MIT 6.041SC (Fall 2013)** 完整 4 单元 25 讲、统计学严格对标 **OpenIntro IMS (2e)** 完整 6 篇 27 章、逻辑学严格对标 **forall x: Calgary** 完整 9 篇 46 章、决策理论严格对标 **Martin Peterson《An Introduction to Decision Theory (2e)》** 完整 14 章，并在对应知识点融入其他经典教材精华补充。目前已累计上线三批共 **60 / 112 节（53.6%，已过半程）**（概率 14/25 完结 Unit I–II 并开启随机过程、统计 15/27 完结 Part I–IV 回归与推断基础全篇、逻辑 23/46 完结 Part I–IV 全部 TFL 并开启一阶逻辑 FOL、决策 8/14 完结矩阵/无知/风险/效用公理/概率哲学与贝叶斯荷兰赌；含中英双语精读、保留 MIT 18.05 Reading 3 原版 PDF 与 OpenIntro 第 2 章插图、大学课本深度中文精讲、60 套专属交互实验、独立证明草稿与 360 道分级习题），其余 52 节均在目录与课程规划中完整展示并支持预览原版章节信息。新版目录全面支持 PC 端可折叠侧边栏（4 学科切换、Part/Unit 折叠分组、关键词搜索、已上线筛选）与移动端顶部课程条 + 侧滑抽屉导航。打开学习记录可备份和恢复（平滑兼容旧版备份）。浏览器不会自动认证自由证明。清理站点数据或换设备前先备份。
- 从金融简报进入概率实验时仅传公开案例 ID。目录由构建脚本提取标题和已发布涨跌数字。可回到原简报。没有案例时仍能完整学习。实验参数为教学假设。

## 独立运行

使用 Node 22、pnpm 10 和 Python 3.11。在仓库根目录分别运行以下命令。

~~~powershell
pnpm --dir apps/macro-pulse/web install --frozen-lockfile
pnpm --dir apps/macro-pulse/web dev
~~~

默认开发模式个人数据只存浏览器。需要主动编辑将来要公开的金融文件时才运行 `pnpm --dir apps/macro-pulse/web manage`，只在本机回环地址操作。提交前检查变更。公开版不包含管理工具。

~~~powershell
python -m http.server 8100 --bind 127.0.0.1 --directory apps/reasoning-lab
node --test apps/reasoning-lab/test/book.test.mjs
~~~

## 合并预览与发布

~~~powershell
$env:VITE_ATLAS='1'
$env:VITE_BASE_PATH='/macro-pulse/'
pnpm --dir apps/macro-pulse/web run build
node scripts/assemble.mjs
python -m http.server 8200 --bind 127.0.0.1 --directory .site
~~~

仅发布 `.site`。GitHub Actions 自动将项目仓库名加到静态资源路径。主分支推动 Pages 部署。定时金融任务在只读作业中生成内容，校验后交给无模型密钥的独立提交作业。若主分支已前移，推送失败时需要基于最新版本重跑，不强制覆盖。已有 AI_PROVIDER、模型变量和 Secrets 沿用。每次金融生成限制输入长度、输出令牌、供应商尝试次数和运行时长，实际消费上限还需由模型供应商账户控制。

## 内容维护

教材元数据位于 `apps/reasoning-lab/content/book.mjs`，分学科中文深度精讲见 `content/lessons/`，课后阶梯习题见 `content/exercises.mjs`，权威教材路线图见 `content/roadmap.mjs`。各份开放教材的作者、原始链接、许可与中英双语译注范围见 [原文目录](apps/reasoning-lab/content/sources.mjs)。`readings/` 内的英文原文、中文译文（`*-zh.json`）、原版 PDF 及图表分别遵循所列 CC 许可（MIT 与 CMU 材料仅限非商业使用）。新增章节应提供稳定 ID、前置概念、适用条件、证明、反例、习题集与出处。先执行数学与资产测试再发布。不得把个人问题、未经审核的生成证明、凭据或原始抓取材料加入公开产物。
