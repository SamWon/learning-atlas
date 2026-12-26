// Authoritative university-textbook-backed curriculum roadmap and cross-disciplinary learning plan.

export const stages = [
  {
    id: 'stage-1',
    code: '阶段 01',
    title: '推理骨架、数据探索与概率地基',
    hours: '16–20 小时',
    summary: '先同步打通“论证有效性、样本空间与概率公理、数据变量与稳健探索”三大地基，再切入独立性、条件概率与蕴含反例。',
    steps: [
      { chapterId: 'arguments', why: '厘清论证结构、演绎有效性 vs 健全性，学会符号化联结词' },
      { chapterId: 'axioms', why: '从 Kolmogorov 公理与计数原理出发，掌握容斥律与古典等可能边界' },
      { chapterId: 'eda', why: '建立变量类型直觉、箱线图分位数与中位数/IQR 稳健统计量观' },
      { chapterId: 'implication', why: '打通充分/必要条件、逆否等价与“构造反例推翻论证”的基本功' }
    ]
  },
  {
    id: 'stage-2',
    code: '阶段 02',
    title: '条件概率、贝叶斯更新与研究设计',
    hours: '18–22 小时',
    summary: '在核心概率工具（独立性、全概率、贝叶斯）与统计研究设计（抽样、因果）之间建立双向桥梁，免疫基率谬误与混杂错觉。',
    steps: [
      { chapterId: 'independence', why: '用样本空间与德摩根律区分独立与互斥，识破“多看必遇小概率”错觉' },
      { chapterId: 'conditional', why: '掌握样本空间缩减、乘法法则、概率树与全概率划分' },
      { chapterId: 'bayes', why: '掌握先验/似然/后验、似然比赔率更新，彻底免疫基率谬误' },
      { chapterId: 'sampling', why: '看清大样本救不了坏抽样，掌握事后分层加权与偏差-方差分解' },
      { chapterId: 'causal', why: '区分观测关联与干预效应，识别混杂、辛普森悖论与因果图结构' }
    ]
  },
  {
    id: 'stage-3',
    code: '阶段 03',
    title: '离散分布、重抽样推断与形式证明',
    hours: '20–24 小时',
    summary: '进入大学本科核心主力模块：从随机变量分布族与 Bootstrap 重抽样，到自然演绎、嵌套量词与数学归纳法严格证明。',
    steps: [
      { chapterId: 'discrete', why: '掌握四大离散分布族、期望线性性与指示变量法，厘清方差可加前提' },
      { chapterId: 'resampling', why: '通过随机化检验与 Bootstrap 直观吃透 p 值、抽样分布与置信区间' },
      { chapterId: 'deduction', why: '掌握 Fitch 自然演绎引入/消去规则与子证明作用域管理' },
      { chapterId: 'quantifiers', why: '掌握多重一般性、量词否定与 ε-δ 证明背后的逻辑依赖顺序' },
      { chapterId: 'proofs', why: '融会直接、逆否、反证、强/普通归纳与良序原理，识破伪归纳陷阱' }
    ]
  },
  {
    id: 'stage-4',
    code: '阶段 04',
    title: '连续与联合概率、极限定理与一阶模型',
    hours: '26–30 小时',
    summary: '把概率从离散跃迁至连续分布、多维联合与条件期望，借助集中不等式与中心极限定理打通大样本渐近基石，并完成形式逻辑模型论收官。',
    steps: [
      { chapterId: 'continuous', why: '打通 PDF/CDF、正态/指数/Beta 分布族、无记忆性与单调/非单调变量变换' },
      { chapterId: 'joint', why: '掌握联合/边缘/条件分布、协方差与零相关反例，精通亚当与夏娃定律' },
      { chapterId: 'limits', why: '打通马尔可夫/切比雪夫/Hoeffding 不等式、LLN/CLT 与马尔可夫链平稳分布' },
      { chapterId: 'models', why: '学会构造一阶逻辑有限反例模型、剖析等价/偏序关系与科学归纳边界' }
    ]
  },
  {
    id: 'stage-5',
    code: '阶段 05',
    title: '参数估计、假设检验与回归因果进阶',
    hours: '20–24 小时',
    summary: '进入大学数理统计与现代计量核心：全面掌握极大似然与共轭贝叶斯估计、参数检验功效与多重比较控制，以及回归诊断与工具变量因果识别。',
    steps: [
      { chapterId: 'estimation', why: '掌握对数似然求导 MLE、Fisher 信息下界、Beta–Binomial 共轭与可信区间' },
      { chapterId: 'hypothesis', why: '吃透 Neyman–Pearson 最优功效、置信区间对偶与 Bonferroni / BH-FDR 多重检验控制' },
      { chapterId: 'regression', why: '掌握 OLS 正交几何与高杠杆诊断、逻辑回归优势比，以及 IPW 与工具变量（IV）' }
    ]
  },
  {
    id: 'stage-6',
    code: '阶段 06（全 25 节 100% 完结）',
    title: '统计决策、风险效用、决策树与博弈',
    hours: '21–25 小时',
    summary: '全套 25 节逻辑统计规划课程已 100% 上线！本阶段将概率、统计推断与严谨逻辑融会贯通，直击真实世界的非对称决策、序贯调研、在线学习与战略博弈。',
    steps: [
      { chapterId: 'decision', why: '把后验概率与非对称代价结合，推导决策阈值、风险权衡与 EVPI 信息价值' },
      { chapterId: 'utility', why: '掌握无知下支配/Maximin/遗憾矩阵、圣彼得堡悖论与 Jensen 风险厌恶定理' },
      { chapterId: 'trees', why: '精通序贯决策树逆向归纳回推、龙卷风敏感性图与 EVSI 实验预算估值' },
      { chapterId: 'bandits', why: '打通多臂老虎机探索-利用权衡（UCB1/汤普森采样）与纯/混合策略纳什均衡' }
    ]
  }
]

export const tracks = [
  {
    group: '概率论',
    en: 'Probability Theory',
    tagline: '从样本空间与概率公理出发，掌握不确定性的严格建模与极限规律。',
    books: [
      {
        title: 'MIT 18.05 · Introduction to Probability and Statistics',
        author: 'Jeremy Orloff & Jonathan Bloom (Spring 2022)',
        license: 'CC BY-NC-SA 4.0（站内主干译注来源）',
        url: 'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
        role: '结构清晰、例题与图解极佳，适合作为概率到贝叶斯/频率派统计的主干讲义。'
      },
      {
        title: 'Harvard Stat 110 · Introduction to Probability (2nd ed.)',
        author: 'Joseph K. Blitzstein & Jessica Hwang',
        license: '作者官方免费在线阅读',
        url: 'https://probabilitybook.net/',
        role: '公认最擅长培养概率直觉与“故事证明”的本科名著，重点参考其条件概率、分布故事与对称性例题。'
      },
      {
        title: 'Introduction to Probability (2nd ed.)',
        author: 'Dimitri P. Bertsekas & John N. Tsitsiklis (MIT 6.041)',
        license: '经典教材参考',
        url: 'https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/',
        role: '公理体系与推导严密，适合作为马尔可夫链与极限定理对标。'
      }
    ],
    modules: [
      { id: 'axioms', code: 'P0', title: '样本空间、概率公理与计数原理', status: 'published', hours: '4h', ref: 'MIT 18.05 Class 1b–2 · Stat 110 Ch.1', prereq: '集合基本运算', topics: 'Kolmogorov 三公理、容斥原理、排列组合、故事证明、古典概型' },
      { id: 'independence', code: 'P1', title: '独立事件与补事件', status: 'published', hours: '3h', ref: 'MIT 18.05 Class 3 §6–6.1 · Stat 110 §2.5', prereq: 'P0 集合与德摩根律', topics: '独立 vs 互斥、零概率悖论、两两独立 vs 相互独立、至少一次公式、泊松近似' },
      { id: 'conditional', code: 'P2', title: '条件概率、乘法法则与全概率', status: 'published', hours: '4h', ref: 'MIT 18.05 Class 3 §1–5.1 · OpenIntro §11.1', prereq: 'P1', topics: '样本空间缩减、链式法则、样本空间划分、概率树、坛子模型与置换模拟' },
      { id: 'bayes', code: 'P3', title: '贝叶斯定理、赔率更新与基率谬误', status: 'published', hours: '4h', ref: 'MIT 18.05 Class 3 §7–7.2 & Class 12 · Stat 110 §2.3', prereq: 'P2', topics: '先验/似然/后验、自然频率表与面积图、贝叶斯因子与赔率、序贯更新与条件独立' },
      { id: 'discrete', code: 'P4', title: '离散随机变量、分布族与期望方差', status: 'published', hours: '6h', ref: 'MIT 18.05 Class 4–5a · Stat 110 Ch.3–4', prereq: 'P0–P3', topics: 'PMF/CDF、伯努利/二项/几何/泊松分布、期望线性性、指示变量法、方差性质' },
      { id: 'continuous', code: 'P5', title: '连续随机变量、正态分布与变换', status: 'published', hours: '6h', ref: 'MIT 18.05 Class 5b–6a · Stat 110 Ch.5', prereq: '微积分 · P4', topics: 'PDF/CDF、均匀/指数/正态/Beta 分布、分位数与变量变换公式' },
      { id: 'joint', code: 'P6', title: '联合分布、协方差与条件期望', status: 'published', hours: '6h', ref: 'MIT 18.05 Class 7 · Stat 110 Ch.7 & Ch.9', prereq: '多元微积分 · P5', topics: '边缘与条件分布、协方差/相关系数、全期望定律（亚当定律）与全方差定律' },
      { id: 'limits', code: 'P7', title: '概率不等式、大数定律、中心极限定理与马尔可夫链', status: 'published', hours: '8h', ref: 'MIT 18.05 Class 6b · Stat 110 Ch.10–11', prereq: '线性代数 · P6', topics: '马尔可夫/切比雪夫/Jensen/Hoeffding 不等式、LLN、CLT、平稳分布' }
    ]
  },
  {
    group: '统计学',
    en: 'Statistics & Causal Inference',
    tagline: '从抽样机制与数据探索起步，建立频率派、贝叶斯推断与因果识别的完整框架。',
    books: [
      {
        title: 'OpenIntro · Introduction to Modern Statistics (2nd ed.)',
        author: 'Mine Çetinkaya-Rundel & Johanna Hardin (2024)',
        license: 'CC BY-SA 3.0（站内主干译注来源）',
        url: 'https://openintro-ims.netlify.app/',
        role: '现代统计教学标杆，以真实数据案例、研究设计与模拟推断（随机化/Bootstrap）著称。'
      },
      {
        title: 'All of Statistics: A Concise Course in Statistical Inference',
        author: 'Larry Wasserman · 配套 MIT 18.650',
        license: '经典教材参考 / MIT 18.650 OCW (CC BY-NC-SA)',
        url: 'https://ocw.mit.edu/courses/18-650-statistics-for-applications-fall-2016/',
        role: '面向数学/理工背景的高密度数理统计名著，补强估计理论、MLE、渐近正态与检验严格证明。'
      },
      {
        title: 'Causal Inference: What If',
        author: 'Miguel A. Hernán & James M. Robins',
        license: '作者官方免费完整 PDF',
        url: 'https://www.hsph.harvard.edu/miguel-hernan/causal-inference-book/',
        role: '因果推断领域公认权威教材，系统讲清潜在结果、混杂、选择偏差、DAG 与标准化。'
      }
    ],
    modules: [
      { id: 'eda', code: 'S0', title: '数据变量类型与探索性数据分析（EDA）', status: 'published', hours: '4h', ref: 'OpenIntro IMS Ch.1 & Ch.5', prereq: '无', topics: '观测单元与变量、稳健统计量（中位数/IQR）、偏态、箱线图与 Anscombe 警示' },
      { id: 'sampling', code: 'S1', title: '样本偏差、抽样策略与加权估计', status: 'published', hours: '4h', ref: 'OpenIntro IMS §2.1 · Wasserman Ch.7', prereq: 'S0 · P4 期望线性性', topics: '目标总体/抽样框/样本、四类概率抽样、无应答与选择偏差、事后加权与 MSE 偏差-方差分解' },
      { id: 'causal', code: 'S2', title: '相关、混杂、实验设计与因果推断', status: 'published', hours: '5h', ref: 'OpenIntro IMS §2.2–2.3 · Hernán & Robins Ch.1–3,6', prereq: 'P2 · S1', topics: '潜在结果与 ATE、链/叉/碰撞因果图、辛普森悖论、RCT 四原则与盲法、do-干预反例' },
      { id: 'resampling', code: 'S3', title: '抽样分布、随机化检验与 Bootstrap', status: 'published', hours: '5h', ref: 'OpenIntro IMS Ch.11–12 · MIT 18.05 Class 24', prereq: 'P4 · S1', topics: '置换检验与 p 值本质、Bootstrap 置信区间、两类错误与统计功效' },
      { id: 'estimation', code: 'S4', title: '点估计、极大似然（MLE）与贝叶斯推断', status: 'published', hours: '6h', ref: 'MIT 18.05 Class 10–16 · Wasserman Ch.9,11', prereq: '微积分 · P3,P5', topics: '似然函数、MLE 与 Fisher 信息、共轭先验（Beta-Binomial）、可信区间 vs 置信区间' },
      { id: 'hypothesis', code: 'S5', title: '参数假设检验、置信区间与多重检验', status: 'published', hours: '6h', ref: 'MIT 18.05 Class 17–23 · Wasserman Ch.10', prereq: 'P7 · S4', topics: 'Neyman-Pearson 引理、Wald/似然比检验、多重比较与 Bonferroni/BH-FDR 控制' },
      { id: 'regression', code: 'S6', title: '线性回归、逻辑回归与因果识别进阶', status: 'published', hours: '8h', ref: 'OpenIntro IMS Ch.7–9 · Hernán & Robins Ch.11–16', prereq: '线性代数 · S2,S5', topics: 'OLS 几何解释、残差诊断、广义线性模型、逆概率加权（IPW）与工具变量' }
    ]
  },
  {
    group: '逻辑学',
    en: 'Formal Logic & Mathematical Proof',
    tagline: '打通符号形式逻辑（TFL/FOL）与大学数学严格证明方法，学会精准表达与构造反例。',
    books: [
      {
        title: 'forall x: Calgary · An Introduction to Formal Logic',
        author: 'P. D. Magnus, Tim Button, Richard Zach 等 (Open Logic Project)',
        license: 'CC BY 4.0（站内主干译注来源，官方 PDF 开放）',
        url: 'https://forallx.openlogicproject.org/',
        role: '英语世界最受欢迎的开源形式逻辑教材，从真值表到自然演绎、一阶逻辑与语义解释一气呵成。'
      },
      {
        title: 'MIT 6.042J · Mathematics for Computer Science',
        author: 'Eric Lehman, F. Thomson Leighton & Albert R. Meyer',
        license: 'CC BY-NC-SA 4.0（MIT OCW 免费 PDF，站内译注来源）',
        url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/',
        role: 'MIT 经典离散数学与证明教材，将逻辑、归纳法、集合关系与离散概率紧密结合。'
      },
      {
        title: 'How to Prove It (3rd ed.) & Book of Proof (3rd ed.)',
        author: 'Daniel J. Velleman / Richard Hammack',
        license: '经典教材参考（Book of Proof 提供免费官方阅读 PDF，CC BY-NC-ND）',
        url: 'https://www.people.vcu.edu/~rhammack/BookOfProof/',
        role: '本科数学“如何写证明”双璧，重点参考其证明结构拆解、量词否定与微积分 ε-δ 实战。'
      }
    ],
    modules: [
      { id: 'arguments', code: 'L0', title: '论证结构、演绎有效性与联结词语法', status: 'published', hours: '3h', ref: 'forall x Ch.1–2, 4 · Velleman §1.1', prereq: '无', topics: '有效性 vs 健全性、原子命题与复合命题、歧义消解、爆炸原理与使用/提及' },
      { id: 'implication', code: 'L1', title: '实质蕴含、真值表、等价与反例', status: 'published', hours: '4h', ref: 'forall x §5.4, Ch.9, §12.2, §12.4 · Velleman §1.2,1.5', prereq: 'L0', topics: '充分与必要条件、空真原理、逆/否/逆否四命题、德摩根律、四大推理形式与谬误反例' },
      { id: 'deduction', code: 'L2', title: '命题逻辑自然演绎（Natural Deduction）', status: 'published', hours: '5h', ref: 'forall x Ch.15–16, 18', prereq: 'L1', topics: '引入与消去规则、Fitch 子证明结构、归谬法（RAA）、导出规则、可靠性与完备性' },
      { id: 'quantifiers', code: 'L3', title: '一阶谓词逻辑、量词作用域与嵌套否定', status: 'published', hours: '5h', ref: 'forall x §22.4, §23.5, Ch.24 · Velleman Ch.2', prereq: 'L1', topics: '论域与多目谓词、∀配→与∃配∧铁律、作用域与变量冲突、量词顺序与博弈直觉、一致连续反例' },
      { id: 'proofs', code: 'L4', title: '数学证明核心方法：直接、逆否、反证与归纳', status: 'published', hours: '6h', ref: 'MIT 6.042J Ch.1 & Ch.5 · Velleman Ch.3,6', prereq: 'L1, L3', topics: '直接/逆否/反证法、普通归纳与强归纳、良序原理等价性、全马同色伪归纳分析' },
      { id: 'models', code: 'L5', title: '一阶语义模型、关系性质与科学归纳推理', status: 'published', hours: '6h', ref: 'forall x Part VI–VII · Velleman Ch.4', prereq: 'L2–L4', topics: '有限反例模型构造、等价关系与偏序、演绎与归纳的边界' }
    ]
  },
  {
    group: '决策理论',
    en: 'Statistical & Rational Decision Theory',
    tagline: '在不确定性与非对称代价下形式化“什么叫最优行动”，把概率、统计与逻辑转化为行动准则。',
    books: [
      {
        title: 'UC Berkeley Data 102 · Data, Inference, and Decisions',
        author: 'UC Berkeley Data Science Faculty',
        license: 'CC BY-SA 4.0（站内主干译注来源）',
        url: 'https://data102.org/ds-102-book/',
        role: '将现代统计推断、损失函数、频率/贝叶斯风险、多重检验与在线决策（Bandit）贯通的前沿教材。'
      },
      {
        title: 'An Introduction to Decision Theory (2nd ed.)',
        author: 'Martin Peterson (Cambridge University Press)',
        license: '经典教材参考',
        url: 'https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40',
        role: '清晰涵盖决策矩阵、无知下决策（支配/极小极大）、效用理论、风险厌恶与博弈基础。'
      },
      {
        title: 'Making Hard Decisions / Statistical Decision Theory',
        author: 'Robert Clemen & Terence Reilly / James O. Berger',
        license: '经典教材参考',
        url: 'https://link.springer.com/book/10.1007/978-1-4757-4286-2',
        role: '分别代表商业决策树/信息价值（EVPI/EVSI）与数理贝叶斯决策理论的经典标准。'
      }
    ],
    modules: [
      { id: 'decision', code: 'D1', title: '损失函数、期望风险、决策阈值与信息价值', status: 'published', hours: '5h', ref: 'Berkeley Data 102 Ch.1.5 · Peterson Ch.2,4', prereq: 'P3 贝叶斯定理 · S1 偏差-方差', topics: '0-1/非对称/ℓ₂/ℓ₁ 损失、贝叶斯最优阈值、频率派风险 vs 贝叶斯后验风险、EVPI 完全信息价值' },
      { id: 'utility', code: 'D2', title: '无知下决策与效用理论（风险厌恶）', status: 'published', hours: '5h', ref: 'Peterson Ch.3,5,10 · 原创双语导读', prereq: 'D1 · P4', topics: '严格支配、Maximin / Minimax Regret、圣彼得堡悖论、vNM 期望效用与 Jensen 凹效用风险厌恶' },
      { id: 'trees', code: 'D3', title: '决策树、敏感性分析与不完全信息价值（EVSI）', status: 'published', hours: '5h', ref: 'Clemen & Reilly Ch.3–5,12', prereq: 'P2, P3, D1', topics: '序贯决策树回推、龙卷风敏感性图、EVSI 计算与实验预算评估' },
      { id: 'bandits', code: 'D4', title: '多臂老虎机、在线决策与博弈论入门', status: 'published', hours: '6h', ref: 'Berkeley Data 102 Bandits · Peterson Ch.11–12', prereq: 'P7, D1–D2', topics: '探索与利用权衡（UCB/汤普森采样）、纳什均衡、零和与非零和博弈、蒙特卡洛策略评估' }
    ]
  }
]
