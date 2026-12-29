// Complete 1:1 university-course curriculum roadmap (112 total units, zero trimming).
// Each track follows one canonical original course/textbook chapter-by-chapter,
// supplemented at matching concepts with highlights from other classic textbooks.

const MIT6041 = 'https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/'
const IMS = 'https://openintro-ims.netlify.app/'
const FORALLX = 'https://forallx.openlogicproject.org/forallxyyc.html#'
const PETERSON = 'https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40'

export const tracks = [
  {
    group: '概率论',
    shortLabel: '概率论',
    en: 'Probability Theory',
    templateName: 'MIT 6.041SC (Fall 2013) · 完整 25 讲',
    tagline: '1:1 严格遵循 MIT 6.041SC《概率系统分析与应用概率》全部 4 单元 25 讲节奏，并在对应知识点补充 Harvard Stat 110 故事直觉与 MIT 18.05 经典图解。',
    books: [
      {
        title: 'MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability',
        author: 'John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)',
        license: 'CC BY-NC-SA 4.0（1:1 主模版课程，完整 4 单元 25 讲）',
        url: 'https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/',
        role: '本站概率论 1:1 章节骨架：从概率公理、条件概率、离散/连续变量一直完整覆盖伯努利/泊松过程、马尔可夫链、大数定律、CLT 与贝叶斯/古典统计推断。'
      },
      {
        title: 'Harvard Stat 110 · Introduction to Probability (2nd ed.)',
        author: 'Joseph K. Blitzstein & Jessica Hwang',
        license: '对应知识点精华补充（作者官方免费在线阅读）',
        url: 'https://probabilitybook.net/',
        role: '在对应讲次补充 Pebble World 样本空间直觉、故事证明（Story Proof）、检察官谬误与经典条件概率悖论。'
      },
      {
        title: 'MIT 18.05 · Introduction to Probability and Statistics',
        author: 'Jeremy Orloff & Jonathan Bloom (Spring 2022)',
        license: 'CC BY-NC-SA 4.0（对应讲次附双语精读与原版 PDF 课件）',
        url: 'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
        role: '在 Lecture 2–3 等对应讲次提供原版 Reading 3 概率树、面积图、基率谬误与逐页课件补充。'
      }
    ],
    parts: [
      { id: 'prob-u1', code: 'Unit I', title: '概率模型与离散随机变量', en: 'Probability Models and Discrete Random Variables' },
      { id: 'prob-u2', code: 'Unit II', title: '一般随机变量', en: 'General Random Variables' },
      { id: 'prob-u3', code: 'Unit III', title: '随机过程', en: 'Random Processes' },
      { id: 'prob-u4', code: 'Unit IV', title: '大数定律与统计推断', en: 'Laws of Large Numbers and Inference' }
    ],
    modules: [
      // Unit I (Lectures 1-7)
      { id: 'prob-01', code: 'L01', partId: 'prob-u1', title: '概率模型与公理', enTitle: 'Probability Models and Axioms', status: 'published', hours: '3h', ref: 'MIT 6.041SC Lec 1 · Bertsekas §1.1–1.2', url: MIT6041 + 'unit-i/lecture-1/', prereq: '集合基本运算', topics: '样本空间、事件、离散/连续概率律、Kolmogorov 三公理及其推论、容斥原理与 Bonferonni 界', supplement: 'Stat 110 §1.2/1.6 Pebble World 与非朴素公理 · MIT 18.05 Reading 2' },
      { id: 'prob-02', code: 'L02', partId: 'prob-u1', title: '条件概率与贝叶斯法则', enTitle: 'Conditioning and Bayes’ Rule', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 2 · Bertsekas §1.3–1.4', url: MIT6041 + 'unit-i/lecture-2/', prereq: 'L01', topics: '条件概率定义、概率树与乘法法则、全概率定理、贝叶斯法则与赔率更新、基率谬误', supplement: 'MIT 18.05 Reading 3 §1–5 & §7（含原版 PDF）· Stat 110 §2.3 检察官谬误' },
      { id: 'independence', code: 'L03', partId: 'prob-u1', title: '独立性', enTitle: 'Independence', status: 'published', hours: '3h', ref: 'MIT 6.041SC Lec 3 · Bertsekas §1.5', url: MIT6041 + 'unit-i/lecture-3/', prereq: 'L02', topics: '两事件独立 vs 互斥、条件独立、事件族相互独立 vs 两两独立、系统可靠性与“至少一次”公式', supplement: 'MIT 18.05 Reading 3 §6–6.1（含原版 PDF）· Stat 110 §2.5 条件独立反例' },
      { id: 'prob-04', code: 'L04', partId: 'prob-u1', title: '计数原理', enTitle: 'Counting', status: 'published', hours: '3h', ref: 'MIT 6.041SC Lec 4 · Bertsekas §1.6', url: MIT6041 + 'unit-i/lecture-4/', prereq: 'L01–L03', topics: '计数乘法法则、排列、k-排列、组合数、多项式系数与划分为子集', supplement: 'Stat 110 §1.4–1.5 故事证明（Story Proofs）与 Vandermonde 恒等式' },
      { id: 'prob-05', code: 'L05', partId: 'prob-u1', title: '离散随机变量、质量函数与期望', enTitle: 'Discrete Random Variables; Probability Mass Functions; Expectations', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 5 · Bertsekas §2.1–2.4', url: MIT6041 + 'unit-i/lecture-5/', prereq: 'L04', topics: '随机变量定义、PMF、伯努利/二项/几何分布、期望定义、无意识统计学家法则（LOTUS）与线性性', supplement: 'Stat 110 Ch. 3–4 指示变量法（帽子匹配问题）' },
      { id: 'prob-06', code: 'L06', partId: 'prob-u1', title: '离散随机变量实例与联合 PMF', enTitle: 'Discrete Random Variable Examples; Joint PMFs', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 6 · Bertsekas §2.4–2.5', url: MIT6041 + 'unit-i/lecture-6/', prereq: 'L05', topics: '方差与标准差、条件 PMF 与条件期望、全期望定理、几何分布无记忆性、联合与边缘 PMF', supplement: 'MIT 18.05 Reading 4b/5a 泊松分布与二项近似' },
      { id: 'prob-07', code: 'L07', partId: 'prob-u1', title: '多个离散随机变量', enTitle: 'Multiple Discrete Random Variables', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 7 · Bertsekas §2.5–2.7', url: MIT6041 + 'unit-i/lecture-7/', prereq: 'L06', topics: '多变量函数期望、独立离散随机变量、独立和的方差、均值与方差在抽样中的应用', supplement: 'Stat 110 Ch. 7 离散联合与多项分布直觉' },

      // Unit II (Lectures 8-12)
      { id: 'prob-08', code: 'L08', partId: 'prob-u2', title: '连续随机变量', enTitle: 'Continuous Random Variables', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 8 · Bertsekas §3.1–3.3', url: MIT6041 + 'unit-ii/lecture-8/', prereq: '微积分 · L07', topics: '概率密度函数 PDF、累积分布函数 CDF、均匀/指数/正态分布、连续期望与方差', supplement: 'Stat 110 Ch. 5 均匀分布普适性（Universality of Uniform）' },
      { id: 'prob-09', code: 'L09', partId: 'prob-u2', title: '多个连续随机变量', enTitle: 'Multiple Continuous Random Variables', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 9 · Bertsekas §3.4–3.5', url: MIT6041 + 'unit-ii/lecture-9/', prereq: '多元微积分 · L08', topics: '联合 PDF 与边缘 PDF、条件 PDF、连续随机变量独立性、二维几何概型（布丰投针）', supplement: 'MIT 18.05 Reading 7 连续联合分布可视化' },
      { id: 'prob-10', code: 'L10', partId: 'prob-u2', title: '连续贝叶斯法则与导出分布', enTitle: 'Continuous Bayes’ Rule; Derived Distributions', status: 'published', hours: '4h', ref: 'MIT 6.041SC Lec 10 · Bertsekas §3.5 & §4.1', url: MIT6041 + 'unit-ii/lecture-10/', prereq: 'L09', topics: '连续/混合型贝叶斯更新、随机变量单调与非单调函数变换（CDF 两步法与雅可比公式）', supplement: 'Stat 110 Ch. 8 变量变换与 Beta–Gamma 联系' },
      { id: 'prob-11', code: 'L11', partId: 'prob-u2', title: '导出分布、卷积、协方差与相关系数', enTitle: 'Derived Distributions; Convolution; Covariance and Correlation', status: 'published', hours: '4h', ref: 'MIT 6.041SC Lec 11 · Bertsekas §4.1–4.2', url: MIT6041 + 'unit-ii/lecture-11/', prereq: 'L10', topics: '独立随机变量之和与卷积积分、协方差性质、皮尔逊相关系数与零相关不独立反例', supplement: 'Stat 110 §7.3–7.4 协方差双线性性与多元正态特例' },
      { id: 'prob-12', code: 'L12', partId: 'prob-u2', title: '迭代期望与随机个随机变量之和', enTitle: 'Iterated Expectations; Sum of a Random Number of Random Variables', status: 'published', hours: '4h', ref: 'MIT 6.041SC Lec 12 · Bertsekas §4.3–4.5', url: MIT6041 + 'unit-ii/lecture-12/', prereq: 'L11', topics: '条件期望作为随机变量、全期望定律（亚当定律）、全方差定律（夏娃定律）、随机和的均值与方差', supplement: 'Stat 110 Ch. 9 条件期望投影解释与最优均方预测' },

      // Unit III (Lectures 13-18)
      { id: 'prob-13', code: 'L13', partId: 'prob-u3', title: '伯努利过程', enTitle: 'Bernoulli Process', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 13 · Bertsekas §6.1', url: MIT6041 + 'unit-iii/lecture-13/', prereq: 'L07, L12', topics: '离散时间无记忆到达过程、间隔时间（几何分布）、第 k 次到达（帕斯卡/负二项）、分裂与合并', supplement: 'Stat 110 §4.3 负二项分布故事' },
      { id: 'prob-14', code: 'L14', partId: 'prob-u3', title: '泊松过程 I', enTitle: 'Poisson Process - I', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 14 · Bertsekas §6.2', url: MIT6041 + 'unit-iii/lecture-14/', prereq: 'L08, L13', topics: '连续时间泊松过程公理、伯努利过程极限逼近、到达间隔的指数分布与无记忆性、爱尔朗分布', supplement: 'Stat 110 Ch. 13 泊松过程计数与时间双视角' },
      { id: 'prob-15', code: 'L15', partId: 'prob-u3', title: '泊松过程 II', enTitle: 'Poisson Process - II', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 15 · Bertsekas §6.2', url: MIT6041 + 'unit-iii/lecture-15/', prereq: 'L14', topics: '泊松过程的独立合并与随机稀疏（分裂）、竞争指数时钟、随机切入悖论（等待时间悖论）', supplement: 'Stat 110 §13.3 鸡鸡蛋故事（Chicken–Egg Story）' },
      { id: 'prob-16', code: 'L16', partId: 'prob-u3', title: '马尔可夫链 I', enTitle: 'Markov Chains - I', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 16 · Bertsekas §7.1–7.2', url: MIT6041 + 'unit-iii/lecture-16/', prereq: '线性代数 · L13', topics: '马尔可夫性、转移概率矩阵、Chapman–Kolmogorov 方程、状态分类（常返态/非常返态/周期性）', supplement: 'Stat 110 Ch. 11 马尔可夫链图结构直觉' },
      { id: 'prob-17', code: 'L17', partId: 'prob-u3', title: '马尔可夫链 II', enTitle: 'Markov Chains - II', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 17 · Bertsekas §7.3', url: MIT6041 + 'unit-iii/lecture-17/', prereq: 'L16', topics: '稳态收敛定理、平稳分布平衡方程 πP = π、生灭链与细致平衡、长期频率解释', supplement: 'Stat 110 Ch. 12 MCMC 与 Metropolis–Hastings 预告' },
      { id: 'prob-18', code: 'L18', partId: 'prob-u3', title: '马尔可夫链 III', enTitle: 'Markov Chains - III', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 18 · Bertsekas §7.4', url: MIT6041 + 'unit-iii/lecture-18/', prereq: 'L17', topics: '吸收概率方程、首达时间与期望吸收步数、赌徒破产问题的一步分析法', supplement: 'Stat 110 §11.4 赌徒破产鞅与首步分析对照' },

      // Unit IV (Lectures 19-25)
      { id: 'prob-19', code: 'L19', partId: 'prob-u4', title: '弱大数定律', enTitle: 'Weak Law of Large Numbers', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 19 · Bertsekas §5.1–5.3', url: MIT6041 + 'unit-iv/lecture-19/', prereq: 'L12', topics: '马尔可夫不等式、切比雪夫不等式、依概率收敛、弱大数定律（WLLN）及其频率解释', supplement: 'Stat 110 Ch. 10 Jensen 与 Hoeffding 集中不等式补充' },
      { id: 'prob-20', code: 'L20', partId: 'prob-u4', title: '中心极限定理', enTitle: 'Central Limit Theorem', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 20 · Bertsekas §5.4–5.5', url: MIT6041 + 'unit-iv/lecture-20/', prereq: 'L19', topics: '中心极限定理（CLT）精确表述、标准化和、二项分布的 De Moivre–Laplace 正态近似与半整数连续性修正', supplement: 'MIT 18.05 Reading 6b 重尾柯西分布失效反例' },
      { id: 'prob-21', code: 'L21', partId: 'prob-u4', title: '贝叶斯统计推断 I', enTitle: 'Bayesian Statistical Inference - I', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 21 · Bertsekas §8.1–8.2', url: MIT6041 + 'unit-iv/lecture-21/', prereq: 'L10, L20', topics: '贝叶斯推断框架、最大后验估计（MAP）、条件期望最小均方误差估计（LMS）', supplement: 'MIT 18.05 Class 12–15 Beta–Binomial 与正态共轭先验' },
      { id: 'prob-22', code: 'L22', partId: 'prob-u4', title: '贝叶斯统计推断 II', enTitle: 'Bayesian Statistical Inference - II', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 22 · Bertsekas §8.3–8.4', url: MIT6041 + 'unit-iv/lecture-22/', prereq: 'L21', topics: '正态先验与正态观测的精确 LMS、线性最小均方估计（LLMS）与正交性原理、贝叶斯假设检验', supplement: 'Berkeley Data 102 Ch. 2 贝叶斯层级模型预告' },
      { id: 'prob-23', code: 'L23', partId: 'prob-u4', title: '古典统计推断 I', enTitle: 'Classical Statistical Inference - I', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 23 · Bertsekas §9.1', url: MIT6041 + 'unit-iv/lecture-23/', prereq: 'L20', topics: '频率派参数估计、极大似然估计（MLE）、无偏性/一致性/均方误差、样本均值与样本方差估计量', supplement: 'Wasserman《All of Statistics》Ch. 9 Fisher 信息与 Cramér–Rao 下界' },
      { id: 'prob-24', code: 'L24', partId: 'prob-u4', title: '古典推断 II', enTitle: 'Classical Inference - II', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 24 · Bertsekas §9.1–9.3', url: MIT6041 + 'unit-iv/lecture-24/', prereq: 'L23', topics: '置信区间构造与频率解释、经典线性回归（OLS）的极大似然视角、简单二元假设检验框架', supplement: 'MIT 18.05 Class 20 频率派置信区间 vs 贝叶斯可信区间' },
      { id: 'prob-25', code: 'L25', partId: 'prob-u4', title: '古典推断 III 与课程总览', enTitle: 'Classical Inference - III', status: 'published', hours: '3.5h', ref: 'MIT 6.041SC Lec 25 · Bertsekas §9.3–9.4', url: MIT6041 + 'unit-iv/lecture-25/', prereq: 'L24', topics: '显著性水平与两类错误、复合假设检验、拟合优度检验（卡方）与全课知识体系串联', supplement: 'MIT 18.650 Neyman–Pearson 引理与似然比检验补充' }
    ]
  },

  {
    group: '统计学',
    shortLabel: '统计学',
    en: 'Modern Statistics',
    templateName: 'OpenIntro IMS (2nd ed.) · 完整 27 章',
    tagline: '1:1 严格遵循 OpenIntro《Introduction to Modern Statistics (2nd ed.)》全部 6 篇 27 章节奏，并在对应章节补充 Wasserman 数理推导与 Hernán & Robins 因果推断精讲。',
    books: [
      {
        title: 'OpenIntro · Introduction to Modern Statistics (2nd ed.)',
        author: 'Mine Çetinkaya-Rundel & Johanna Hardin (2024)',
        license: 'CC BY-SA 3.0（1:1 主模版教材，完整 6 篇 27 章）',
        url: 'https://openintro-ims.netlify.app/',
        role: '本站统计学 1:1 章节骨架：完整走通数据基础、研究设计、EDA、回归建模、模拟推断、参数推断与回归推断全部 27 章。'
      },
      {
        title: 'All of Statistics / MIT 18.650',
        author: 'Larry Wasserman · MIT OCW (Fall 2016)',
        license: '对应章节数理补充（MIT 18.650 OCW · CC BY-NC-SA）',
        url: 'https://ocw.mit.edu/courses/18-650-statistics-for-applications-fall-2016/',
        role: '在抽样误差、估计理论、假设检验与回归章节补充严格证明（如 MSE 偏差-方差分解、MLE 渐近性与 Neyman–Pearson 框架）。'
      },
      {
        title: 'Causal Inference: What If',
        author: 'Miguel A. Hernán & James M. Robins',
        license: '对应章节因果补充（作者官方免费 PDF）',
        url: 'https://www.hsph.harvard.edu/miguel-hernan/causal-inference-book/',
        role: '在研究设计（Ch. 2）、辛普森悖论（Ch. 3）与多元回归（Ch. 8）补充潜在结果、因果图 DAG（叉/链/碰撞）与混杂识别。'
      }
    ],
    parts: [
      { id: 'stat-p1', code: 'Part I', title: '数据导论', en: 'Introduction to data' },
      { id: 'stat-p2', code: 'Part II', title: '探索性数据分析', en: 'Exploratory data analysis' },
      { id: 'stat-p3', code: 'Part III', title: '回归建模', en: 'Regression modeling' },
      { id: 'stat-p4', code: 'Part IV', title: '统计推断基础', en: 'Foundations of inference' },
      { id: 'stat-p5', code: 'Part V', title: '统计推断方法', en: 'Statistical inference' },
      { id: 'stat-p6', code: 'Part VI', title: '推断性回归建模', en: 'Inferential modeling' }
    ],
    modules: [
      // Part I (Ch 1-3)
      { id: 'stat-01', code: 'Ch.01', partId: 'stat-p1', title: '初识数据', enTitle: 'Hello data', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 1', url: IMS + 'data-hello', prereq: '无', topics: '支架预防中风临床案例、观测单元/变量/数据矩阵、数值型与分类型变量细分、变量关联与解释/响应变量、观测研究 vs 实验', supplement: 'Tukey EDA 纪律与 Hernán–Robins 潜在结果初探' },
      { id: 'stat-02', code: 'Ch.02', partId: 'stat-p1', title: '研究设计', enTitle: 'Study design', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 2', url: IMS + 'data-design', prereq: 'Ch.01', topics: '总体/样本/参数/统计量、轶事证据、四大概率抽样（简单随机/分层/整群/多阶段）、实验四原则与盲法、观测研究与混杂', supplement: 'Wasserman MSE 偏差-方差分解 · Xiao-Li Meng 大数据悖论 · Hernán–Robins DAG' },
      { id: 'stat-03', code: 'Ch.03', partId: 'stat-p1', title: '数据应用专题', enTitle: 'Applications: Data', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 3', url: IMS + 'data-applications', prereq: 'Ch.01–02', topics: '奥运 1500 米速度演变案例、辛普森悖论的数学机制与真实案例（医疗/录取/收入）、分层分析与因果结构判定', supplement: 'Judea Pearl《Causal Inference: A Primer》混杂叉 vs 中介链区分法则' },

      // Part II (Ch 4-6)
      { id: 'stat-04', code: 'Ch.04', partId: 'stat-p2', title: '探索分类型数据', enTitle: 'Exploring categorical data', status: 'published', hours: '2.5h', ref: 'OpenIntro IMS 2e · Ch. 4', url: IMS + 'explore-categorical', prereq: 'Ch.01', topics: 'Lending Club 列联表、行/列比例、堆叠与标准化条形图、马赛克图、跨组比例比较', supplement: 'Tufte 数据墨水比可视化原则' },
      { id: 'stat-05', code: 'Ch.05', partId: 'stat-p2', title: '探索数值型数据', enTitle: 'Exploring numerical data', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 5', url: IMS + 'explore-numerical', prereq: 'Ch.01', topics: '散点图、点图与直方图、均值/方差/标准差、中位数/四分位数/IQR、箱线图与稳健统计量、对数变换', supplement: 'Anscombe 四重奏与均值/中位数的最优化证明' },
      { id: 'stat-06', code: 'Ch.06', partId: 'stat-p2', title: '探索分析应用专题', enTitle: 'Applications: Explore', status: 'published', hours: '2.5h', ref: 'OpenIntro IMS 2e · Ch. 6 (§6.1.1–6.1.7)', url: IMS + 'explore-applications', prereq: 'Ch.04–05', topics: '探索结果高效视觉沟通七原则（化繁为简、战略高亮、叙事标题、数值排序、易读标签、明确用途、语义色盲安全配色）', supplement: 'Cleveland & McGill 视觉感知精度排序 · Tufte 谎言因子与截断基线排雷' },

      // Part III (Ch 7-10)
      { id: 'stat-07', code: 'Ch.07', partId: 'stat-p3', title: '一元线性回归', enTitle: 'Linear regression with a single predictor', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 7', url: IMS + 'model-slr', prereq: 'Ch.05', topics: '线性模型拟合、残差、相关系数 r、最小二乘（OLS）直线、R² 决定系数、离群值与高杠杆点', supplement: 'ISLR Ch. 3 OLS 几何投影与 Cook 距离' },
      { id: 'stat-08', code: 'Ch.08', partId: 'stat-p3', title: '多元线性回归', enTitle: 'Linear regression with multiple predictors', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 8', url: IMS + 'model-mlr', prereq: 'Ch.07', topics: '指示变量与交互项、调整后 R²、共线性诊断、逐步变量选择与过拟合警示', supplement: 'Frisch–Waugh–Lovell 偏斜率定理与 VIF' },
      { id: 'stat-09', code: 'Ch.09', partId: 'stat-p3', title: '逻辑回归', enTitle: 'Logistic regression', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 9', url: IMS + 'model-logistic', prereq: 'Ch.08', topics: '二元响应建模、Logit 联结函数与 S 型概率曲线、对数优势比（OR）与分类评估', supplement: '优势比 OR vs 相对风险 RR 常见误读辨析' },
      { id: 'stat-10', code: 'Ch.10', partId: 'stat-p3', title: '回归建模应用专题', enTitle: 'Applications: Model', status: 'published', hours: '2.5h', ref: 'OpenIntro IMS 2e · Ch. 10', url: IMS + 'model-applications', prereq: 'Ch.07–09', topics: '交叉验证评估预测误差、过拟合与简约模型权衡、真实回归建模案例', supplement: 'ISLR Ch. 5 k-折交叉验证与偏差-方差权衡' },

      // Part IV (Ch 11-15)
      { id: 'stat-11', code: 'Ch.11', partId: 'stat-p4', title: '随机化假设检验', enTitle: 'Hypothesis testing with randomization', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 11', url: IMS + 'foundations-randomization', prereq: 'Ch.02', topics: '银行性别歧视随机置换案例、原假设与备择假设、零分布模拟、p 值严格定义', supplement: 'MIT 18.05 Class 17 频率派检验逻辑对照' },
      { id: 'stat-12', code: 'Ch.12', partId: 'stat-p4', title: 'Bootstrap 置信区间', enTitle: 'Confidence intervals with bootstrapping', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 12', url: IMS + 'foundations-bootstrapping', prereq: 'Ch.11', topics: '有放回重抽样原理、Bootstrap 标准误、百分位置信区间、置信水平的正确频率解读', supplement: 'Efron & Hastie Bootstrap 失效边界（极值/偏样本）' },
      { id: 'stat-13', code: 'Ch.13', partId: 'stat-p4', title: '基于数学模型的推断', enTitle: 'Inference with mathematical models', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 13', url: IMS + 'foundations-mathematical', prereq: 'Ch.11–12', topics: '中心极限定理与抽样分布、标准误公式、正态模型下的假设检验与置信区间', supplement: 'MIT 6.041SC Lec 20 CLT 严格条件衔接' },
      { id: 'stat-14', code: 'Ch.14', partId: 'stat-p4', title: '决策错误与统计功效', enTitle: 'Decision Errors', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 14', url: IMS + 'foundations-errors', prereq: 'Ch.13', topics: '显著性水平 α、第一类与第二类错误、统计功效（Power）、样本量规划与多重比较警示', supplement: 'Benjamini–Hochberg FDR 与 Neyman–Pearson 权衡' },
      { id: 'stat-15', code: 'Ch.15', partId: 'stat-p4', title: '推断基础应用专题', enTitle: 'Applications: Foundations', status: 'published', hours: '2.5h', ref: 'OpenIntro IMS 2e · Ch. 15', url: IMS + 'foundations-applications', prereq: 'Ch.11–14', topics: '医疗咨询案例整合对比：置换检验、Bootstrap 与正态数学模型的一致性与差异', supplement: 'p 值滥用与 ASA 声明核心要点' },

      // Part V (Ch 16-23)
      { id: 'stat-16', code: 'Ch.16', partId: 'stat-p5', title: '单比例推断', enTitle: 'Inference for a single proportion', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 16', url: IMS + 'inference-one-prop', prereq: 'Ch.13–14', topics: '单样本比例的随机化、Bootstrap 与正态 z 推断、成功-失败检验条件与误差界限', supplement: 'Wilson 区间与 Beta–Binomial 贝叶斯共轭对照' },
      { id: 'stat-17', code: 'Ch.17', partId: 'stat-p5', title: '双比例比较推断', enTitle: 'Inference for comparing two proportions', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 17', url: IMS + 'inference-two-props', prereq: 'Ch.16', topics: '两组比例差的置换检验、Bootstrap 区间、合并比例标准误与 A/B 测试样本量计算', supplement: '互联网 A/B 实验 Peeking 谬误' },
      { id: 'stat-18', code: 'Ch.18', partId: 'stat-p5', title: '二维列联表推断', enTitle: 'Inference for two-way tables', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 18', url: IMS + 'inference-tables', prereq: 'Ch.17', topics: '卡方统计量 χ²、独立性检验与拟合优度检验、自由度 (r−1)(c−1) 与期望频数条件', supplement: 'Fisher 精确检验（小样本情形）' },
      { id: 'stat-19', code: 'Ch.19', partId: 'stat-p5', title: '单均值推断', enTitle: 'Inference for a single mean', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 19', url: IMS + 'inference-one-mean', prereq: 'Ch.13', topics: '未知总体方差与 Student t 分布、自由度 n−1、单样本 t 检验与 t 置信区间', supplement: 'Wasserman 对 t 分布重尾推导' },
      { id: 'stat-20', code: 'Ch.20', partId: 'stat-p5', title: '双独立均值比较推断', enTitle: 'Inference for comparing two independent means', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 20', url: IMS + 'inference-two-means', prereq: 'Ch.19', topics: '两独立样本均值差的随机化、Bootstrap 与 Welch t 检验、方差不等情形处理', supplement: '非参数 Wilcoxon / Mann–Whitney 秩和检验对照' },
      { id: 'stat-21', code: 'Ch.21', partId: 'stat-p5', title: '配对均值比较推断', enTitle: 'Inference for comparing paired means', status: 'published', hours: '2.5h', ref: 'OpenIntro IMS 2e · Ch. 21', url: IMS + 'inference-paired-means', prereq: 'Ch.20', topics: '配对数据结构、差值单样本化、配对设计为何显著降低标准误与提升功效', supplement: '实验设计区组化（Blocking）数学机理' },
      { id: 'stat-22', code: 'Ch.22', partId: 'stat-p5', title: '多组均值比较（方差分析）', enTitle: 'Inference for comparing many means', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 22', url: IMS + 'inference-many-means', prereq: 'Ch.20', topics: '单因素方差分析（ANOVA）、组间均方 MSG 与组内均方 MSE、F 分布检验、成对多重比较 Bonferroni 校正', supplement: 'ANOVA 与线性回归的等价性' },
      { id: 'stat-23', code: 'Ch.23', partId: 'stat-p5', title: '统计推断应用专题', enTitle: 'Applications: Infer', status: 'published', hours: '2.5h', ref: 'OpenIntro IMS 2e · Ch. 23', url: IMS + 'inference-applications', prereq: 'Ch.16–22', topics: '综合判断变量类型与抽样设计、按场景精准选择检验与区间方法的决策地图', supplement: '从统计显著性到实际效应量（Effect Size）' },

      // Part VI (Ch 24-27)
      { id: 'stat-24', code: 'Ch.24', partId: 'stat-p6', title: '一元线性回归推断', enTitle: 'Inference for linear regression with a single predictor', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 24', url: IMS + 'inf-model-slr', prereq: 'Ch.07, Ch.19', topics: '斜率 β₁ 的随机化检验、Bootstrap 区间与 t 推断、LINE 残差技术条件检查、均值置信带 vs 预测区间', supplement: 'Huber–White 稳健异方差标准误' },
      { id: 'stat-25', code: 'Ch.25', partId: 'stat-p6', title: '多元线性回归推断', enTitle: 'Inference for linear regression with multiple predictors', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 25', url: IMS + 'inf-model-mlr', prereq: 'Ch.08, Ch.24', topics: '偏斜率系数检验、共线性对标准误的放大、交叉验证与多元模型残差诊断', supplement: 'Gauss–Markov 定理与逆概率加权（IPW）因果延伸' },
      { id: 'stat-26', code: 'Ch.26', partId: 'stat-p6', title: '逻辑回归推断', enTitle: 'Inference for logistic regression', status: 'published', hours: '3.5h', ref: 'OpenIntro IMS 2e · Ch. 26', url: IMS + 'inf-model-logistic', prereq: 'Ch.09, Ch.25', topics: '逻辑回归系数显著性、模型校准与交叉验证 AUC/ROC、不平衡分类陷阱', supplement: '极大似然 IRLS 求解与完全分离问题' },
      { id: 'stat-27', code: 'Ch.27', partId: 'stat-p6', title: '建模与推断综合应用', enTitle: 'Applications: Model and infer', status: 'published', hours: '3h', ref: 'OpenIntro IMS 2e · Ch. 27', url: IMS + 'inf-model-applications', prereq: 'Ch.24–26', topics: '端到端真实数据建模、残差诊断、模型比较与严谨结论边界汇报', supplement: 'Hernán & Robins 工具变量（IV）与观测研究因果边界' }
    ]
  },

  {
    group: '逻辑学',
    shortLabel: '逻辑学',
    en: 'Formal Logic',
    templateName: 'forall x: Calgary · 完整 46 章',
    tagline: '1:1 严格遵循 Open Logic Project 开源名著《forall x: Calgary》全部 9 篇 46 章节奏（TFL → 真值表 → 自然演绎 → FOL → 语义模型 → 模态逻辑 → 元理论），并按需补充 Velleman 与 MIT 6.042J 数学证明精华。',
    books: [
      {
        title: 'forall x: Calgary · An Introduction to Formal Logic',
        author: 'P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach',
        license: 'CC BY 4.0（1:1 主模版教材，完整 9 篇 46 章）',
        url: 'https://forallx.openlogicproject.org/forallxyyc.html',
        role: '本站逻辑学 1:1 章节骨架：不删减任何章节，完整走通现代符号形式逻辑、自然演绎、一阶语义、模态逻辑与元理论。'
      },
      {
        title: 'How to Prove It: A Structured Approach (3rd ed.)',
        author: 'Daniel J. Velleman',
        license: '对应章节数学证明补充（经典参考书）',
        url: 'https://www.cambridge.org/core/books/how-to-prove-it/6D2965D625C6836CD4A785A2C843B3DA',
        role: '在联结词、量词与证明策略章节补充微积分/集合论中的真实数学证明模板与反例技巧。'
      },
      {
        title: 'MIT 6.042J · Mathematics for Computer Science',
        author: 'Eric Lehman, F. Thomson Leighton & Albert R. Meyer',
        license: 'CC BY-NC-SA 4.0（对应章节数学证明与归纳法补充）',
        url: 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/',
        role: '在蕴含、等价与推导章节补充良序原理、数学归纳法与形式规范案例。'
      }
    ],
    parts: [
      { id: 'logic-p1', code: 'Part I', title: '逻辑学核心概念', en: 'Key notions of logic' },
      { id: 'logic-p2', code: 'Part II', title: '真值函项逻辑（TFL）', en: 'Truth-functional logic' },
      { id: 'logic-p3', code: 'Part III', title: '真值表', en: 'Truth tables' },
      { id: 'logic-p4', code: 'Part IV', title: 'TFL 自然演绎', en: 'Natural deduction for TFL' },
      { id: 'logic-p5', code: 'Part V', title: '一阶逻辑（FOL）', en: 'First-order logic' },
      { id: 'logic-p6', code: 'Part VI', title: '语义解释与模型', en: 'Interpretations' },
      { id: 'logic-p7', code: 'Part VII', title: 'FOL 自然演绎', en: 'Natural deduction for FOL' },
      { id: 'logic-p8', code: 'Part VIII', title: '模态逻辑', en: 'Modal logic' },
      { id: 'logic-p9', code: 'Part IX', title: '元理论', en: 'Metatheory' }
    ],
    modules: [
      // Part I (Ch 1-3)
      { id: 'logic-01', code: 'Ch.01', partId: 'logic-p1', title: '论证', enTitle: 'Arguments', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 1', url: FORALLX + 'Ch1', prereq: '无', topics: '什么是论证、前提与结论的识别、陈述句（Sentences）与非陈述句的区别、标准论证格式', supplement: 'Peter Smith 隐含前提重构与论证拆解' },
      { id: 'logic-02', code: 'Ch.02', partId: 'logic-p1', title: '逻辑学的范围', enTitle: 'The scope of logic', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 2', url: FORALLX + 'Ch2', prereq: 'Ch.01', topics: '逻辑后承与演绎有效性、可能情形与反例、形式有效性、健全论证（Soundness）、归纳论证与演绎边界', supplement: 'MIT 6.042J 数学证明标准 vs 科学归纳实证' },
      { id: 'logic-03', code: 'Ch.03', partId: 'logic-p1', title: '其他逻辑概念', enTitle: 'Other logical notions', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 3', url: FORALLX + 'Ch3', prereq: 'Ch.02', topics: '联合可能性（一致性/不一致）、必然真/必然假/偶然句、必然等价、逻辑概念间的相互转化关系', supplement: 'Velleman §1.2 矛盾与反证法（归谬）的语义地基' },

      // Part II (Ch 4-8)
      { id: 'logic-04', code: 'Ch.04', partId: 'logic-p2', title: '符号化的第一步', enTitle: 'First steps to symbolization', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 4', url: FORALLX + 'Ch4', prereq: 'Ch.03', topics: '凭形式有效（Validity in virtue of form）、因特殊词义有效的局限、原子句（Atomic sentences）与符号化对照表', supplement: 'Velleman §1.1 数学语句的逻辑骨架提取' },
      { id: 'logic-05', code: 'Ch.05', partId: 'logic-p2', title: '联结词', enTitle: 'Connectives', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 5', url: FORALLX + 'Ch5', prereq: 'Ch.04', topics: '否定 ¬、合取 ∧、析取 ∨（相容 vs 排斥）、条件句 →（充分/必要条件）、双条件 ↔、“除非（unless）”的精确符号化', supplement: 'MIT 6.042J 空真原理、逆否命题与充要条件辨析' },
      { id: 'logic-06', code: 'Ch.06', partId: 'logic-p2', title: 'TFL 的合式语句', enTitle: 'Sentences of TFL', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 6', url: FORALLX + 'Ch6', prereq: 'Ch.05', topics: 'TFL 递归语法定义、主逻辑算子（Main logical operator）、括号约定与语法解析树', supplement: '递归归纳定义思想（MIT 6.042J Ch. 6）' },
      { id: 'logic-07', code: 'Ch.07', partId: 'logic-p2', title: '歧义', enTitle: 'Ambiguity', status: 'published', hours: '1.5h', ref: 'forall x: Calgary · Ch. 7', url: FORALLX + 'Ch7', prereq: 'Ch.06', topics: '词汇歧义与结构歧义、用 TFL 括号与联结词消除自然语言作用域歧义', supplement: '法律与技术规格书中的歧义案例' },
      { id: 'logic-08', code: 'Ch.08', partId: 'logic-p2', title: '使用与提及', enTitle: 'Use and mention', status: 'published', hours: '1.5h', ref: 'forall x: Calgary · Ch. 8', url: FORALLX + 'Ch8', prereq: 'Ch.06', topics: '对象语言与元语言、引号的使用与提及区分、元变量（Metavariables）', supplement: '形式系统与元定理表述规范' },

      // Part III (Ch 9-14)
      { id: 'logic-09', code: 'Ch.09', partId: 'logic-p3', title: '特征真值表', enTitle: 'Characteristic truth tables', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 9', url: FORALLX + 'Ch9', prereq: 'Ch.05–06', topics: '五大联结词的特征真值表、实质条件句为什么在假前件时为真', supplement: 'Velleman §1.5 条件句真值表的数学证明直觉' },
      { id: 'logic-10', code: 'Ch.10', partId: 'logic-p3', title: '真值函项联结词', enTitle: 'Truth-functional connectives', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 10', url: FORALLX + 'Ch10', prereq: 'Ch.09', topics: '什么是真值函项性、非真值函项自然语言连接词（如“因为”“必然”）的边界', supplement: '因果句与实质蕴含的本质区别' },
      { id: 'logic-11', code: 'Ch.11', partId: 'logic-p3', title: '完整真值表', enTitle: 'Complete truth tables', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 11', url: FORALLX + 'Ch11', prereq: 'Ch.09', topics: '按主算子逐列构建 2ⁿ 行完整真值表、指派（Valuation）的定义', supplement: '布尔函数与数字电路门对照' },
      { id: 'logic-12', code: 'Ch.12', partId: 'logic-p3', title: '语义概念', enTitle: 'Semantic concepts', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 12', url: FORALLX + 'Ch12', prereq: 'Ch.11', topics: '重言式（Tautology）、矛盾式、等价（⇔）、联合可满足性与语义蕴涵（⊨）', supplement: '德摩根律、逆否等价与爆炸原理' },
      { id: 'logic-13', code: 'Ch.13', partId: 'logic-p3', title: '真值表捷径', enTitle: 'Truth table shortcuts', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 13', url: FORALLX + 'Ch13', prereq: 'Ch.12', topics: '按目标状态直接反推指派、快速判定重言式与有效性的方法', supplement: 'SAT 可满足性搜索直觉' },
      { id: 'logic-14', code: 'Ch.14', partId: 'logic-p3', title: '局部真值表', enTitle: 'Partial truth tables', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 14', url: FORALLX + 'Ch14', prereq: 'Ch.13', topics: '用单行反例构造局部真值表证伪有效性、等价性与重言式', supplement: '反例驱动的证明习惯' },

      // Part IV (Ch 15-21)
      { id: 'logic-15', code: 'Ch.15', partId: 'logic-p4', title: '自然演绎的基本思想', enTitle: 'The very idea of natural deduction', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 15', url: FORALLX + 'Ch15', prereq: 'Ch.12', topics: '语法推导（⊢）与语义蕴涵（⊨）的分野、Fitch 证明格式、假设与子证明', supplement: 'Gentzen 自然演绎历史脉络' },
      { id: 'logic-16', code: 'Ch.16', partId: 'logic-p4', title: 'TFL 基本推导规则', enTitle: 'Basic rules for TFL', status: 'published', hours: '3.5h', ref: 'forall x: Calgary · Ch. 16', url: FORALLX + 'Ch16', prereq: 'Ch.15', topics: '重申 R、∧I/∧E、→I/→E、⊥I/⊥E、¬I/¬E、∨I/∨E、↔I/↔E 与间接证明 IP', supplement: 'Velleman Ch. 3 直接证法与反证法结构对应' },
      { id: 'logic-17', code: 'Ch.17', partId: 'logic-p4', title: '构造证明的策略', enTitle: 'Constructing proofs', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 17', url: FORALLX + 'Ch17', prereq: 'Ch.16', topics: '自顶向下与自底向上结合的证明策略、处理析取消去与归谬的技巧', supplement: 'MIT 6.042J Ch. 1 证明架构规划' },
      { id: 'logic-18', code: 'Ch.18', partId: 'logic-p4', title: 'TFL 附加规则', enTitle: 'Additional rules for TFL', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 18', url: FORALLX + 'Ch18', prereq: 'Ch.16', topics: '选言三段论 DS、否定后件 MT、双重否定 DNE、德摩根律 DeM 与排中律 LEM', supplement: '直觉主义逻辑 vs 古典逻辑（LEM 的地位）' },
      { id: 'logic-19', code: 'Ch.19', partId: 'logic-p4', title: '证明论概念', enTitle: 'Proof-theoretic concepts', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 19', url: FORALLX + 'Ch19', prereq: 'Ch.18', topics: '定理（⊢ A）、可证明等价、证明论不一致与语法推演性质', supplement: '证明论概念与语义概念对照表' },
      { id: 'logic-20', code: 'Ch.20', partId: 'logic-p4', title: '导出规则', enTitle: 'Derived rules', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 20', url: FORALLX + 'Ch20', prereq: 'Ch.19', topics: '如何由基本规则严格推导出附加规则、模块化证明复用', supplement: '数学引理（Lemma）封装思想' },
      { id: 'logic-21', code: 'Ch.21', partId: 'logic-p4', title: '可靠性与完备性', enTitle: 'Soundness and completeness', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 21', url: FORALLX + 'Ch21', prereq: 'Ch.12, Ch.19', topics: '可靠（⊢ ⇒ ⊨）与完备（⊨ ⇒ ⊢）的精确定义、为何证明系统与真值表恰好重合', supplement: '形式系统设计的两大黄金标准' },

      // Part V (Ch 22-28)
      { id: 'logic-22', code: 'Ch.22', partId: 'logic-p5', title: '一阶逻辑的构件', enTitle: 'Building blocks of FOL', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 22', url: FORALLX + 'Ch22', prereq: 'Ch.12', topics: 'TFL 表达力局限、个体常元、一元与多元谓词、论域（UD）与量词 ∀/∃', supplement: 'Velleman §2.1 自由变元与约束变元' },
      { id: 'logic-23', code: 'Ch.23', partId: 'logic-p5', title: '单量词语句', enTitle: 'Sentences with one quantifier', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 23', url: FORALLX + 'Ch23', prereq: 'Ch.22', topics: '全称 ∀ 配 → 与存在 ∃ 配 ∧ 铁律、亚里士多德四类直言命题符号化、量词否定与作用域', supplement: 'Velleman §2.2 集合子集与空集上的全称空真' },
      { id: 'logic-24', code: 'Ch.24', partId: 'logic-p5', title: '多重一般性', enTitle: 'Multiple generality', status: 'published', hours: '3.5h', ref: 'forall x: Calgary · Ch. 24', url: FORALLX + 'Ch24', prereq: 'Ch.23', topics: '嵌套量词顺序（∀x∃y vs ∃y∀x）、多目关系符号化、逐步去英文化技巧', supplement: '微积分连续 vs 一致连续的 ε-δ 量词顺序实战' },
      { id: 'logic-25', code: 'Ch.25', partId: 'logic-p5', title: '同一性', enTitle: 'Identity', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 25', url: FORALLX + 'Ch25', prereq: 'Ch.24', topics: '同一性谓词 =、“至少 n 个”“至多 n 个”“恰好 n 个”的数量表达与唯一存在 ∃!', supplement: '数学中的唯一性证明模板（Velleman §3.6）' },
      { id: 'logic-26', code: 'Ch.26', partId: 'logic-p5', title: 'FOL 的合式语句', enTitle: 'Sentences of FOL', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 26', url: FORALLX + 'Ch26', prereq: 'Ch.25', topics: '项、原子公式、公式与闭语句的递归定义、作用域、约束与自由出现', supplement: '变量捕获与 alpha-等价' },
      { id: 'logic-27', code: 'Ch.27', partId: 'logic-p5', title: '确定摹状词', enTitle: 'Definite descriptions', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 27', url: FORALLX + 'Ch27', prereq: 'Ch.25–26', topics: '罗素确定摹状词理论（“当今法国国王是秃头”）、宽作用域 vs 窄作用域否定', supplement: '分析哲学与形式语义学经典案例' },
      { id: 'logic-28', code: 'Ch.28', partId: 'logic-p5', title: '一阶逻辑中的歧义', enTitle: 'Ambiguity', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 28', url: FORALLX + 'Ch28', prereq: 'Ch.24–27', topics: '量词作用域歧义与自然语言多解消歧训练', supplement: '数学定理常见含混表述的严格化' },

      // Part VI (Ch 29-33)
      { id: 'logic-29', code: 'Ch.29', partId: 'logic-p6', title: '外延性', enTitle: 'Extensionality', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 29', url: FORALLX + 'Ch29', prereq: 'Ch.26', topics: '符号化对照表与数学外延解释、谓词的外延（集合/有序对集合）、常元的指称', supplement: 'Velleman Ch. 4 关系作为笛卡尔积子集' },
      { id: 'logic-30', code: 'Ch.30', partId: 'logic-p6', title: 'FOL 中的真值定义', enTitle: 'Truth in FOL', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 30', url: FORALLX + 'Ch30', prereq: 'Ch.29', topics: '塔斯基真值定义、变元指派（Variable assignment）与满足关系、量化公式的递归求值', supplement: '一阶模型论核心基础' },
      { id: 'logic-31', code: 'Ch.31', partId: 'logic-p6', title: 'FOL 语义概念', enTitle: 'Semantic concepts', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 31', url: FORALLX + 'Ch31', prereq: 'Ch.30', topics: '一阶逻辑有效性（逻辑真）、矛盾式、逻辑等价、可满足性与语义蕴涵', supplement: '一阶有效性不可判定性（Church 定理）预告' },
      { id: 'logic-32', code: 'Ch.32', partId: 'logic-p6', title: '使用解释构造反例', enTitle: 'Using interpretations', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 32', url: FORALLX + 'Ch32', prereq: 'Ch.31', topics: '构造有限论域模型证伪一阶论证有效性与等价性、最小反模型技巧', supplement: '等价关系/偏序关系的有限反例构造（Velleman Ch. 4）' },
      { id: 'logic-33', code: 'Ch.33', partId: 'logic-p6', title: '关于解释的推理', enTitle: 'Reasoning about interpretations', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 33', url: FORALLX + 'Ch33', prereq: 'Ch.32', topics: '为何无法穷举无穷多解释、用严格元语言论证证明所有解释下蕴涵必成立', supplement: '数学证明中“任取模型/结构”的一般化推理' },

      // Part VII (Ch 34-39)
      { id: 'logic-34', code: 'Ch.34', partId: 'logic-p7', title: 'FOL 基本推导规则', enTitle: 'Basic rules for FOL', status: 'published', hours: '3.5h', ref: 'forall x: Calgary · Ch. 34', url: FORALLX + 'Ch34', prereq: 'Ch.16, Ch.26', topics: '∀E、∀I、∃I、∃E 四大规则及其本征变元（任意常元）限制条件', supplement: '为什么任意常元限制防止了非法泛化' },
      { id: 'logic-35', code: 'Ch.35', partId: 'logic-p7', title: '带量词的证明', enTitle: 'Proofs with quantifiers', status: 'published', hours: '3.5h', ref: 'forall x: Calgary · Ch. 35', url: FORALLX + 'Ch35', prereq: 'Ch.34', topics: '一阶自然演绎综合实战、∃E 与 ∀I 的先后顺序策略、避免非法常元泄露', supplement: 'MIT 6.042J Ch. 5 数学归纳与良序原理证明补充' },
      { id: 'logic-36', code: 'Ch.36', partId: 'logic-p7', title: '量词转换规则', enTitle: 'Conversion of quantifiers', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 36', url: FORALLX + 'Ch36', prereq: 'Ch.35', topics: 'CQ 规则（¬∀xA ⊣⊢ ∃x¬A 等）的推导与应用、前束范式雏形', supplement: '复杂数学命题否定的机械化转换' },
      { id: 'logic-37', code: 'Ch.37', partId: 'logic-p7', title: '同一性规则', enTitle: 'Rules for identity', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 37', url: FORALLX + 'Ch37', prereq: 'Ch.25, Ch.35', topics: '同一性引入 =I（自反性）与同一性消去 =E（莱布尼茨不可分辨替换）、对称与传递性证明', supplement: '代数等式推演的逻辑本质' },
      { id: 'logic-38', code: 'Ch.38', partId: 'logic-p7', title: 'FOL 导出规则', enTitle: 'Derived rules', status: 'published', hours: '2h', ref: 'forall x: Calgary · Ch. 38', url: FORALLX + 'Ch38', prereq: 'Ch.36–37', topics: '把量词转换与同一性对称/传递打包为可复用导出规则', supplement: '定理证明器中的策略封装' },
      { id: 'logic-39', code: 'Ch.39', partId: 'logic-p7', title: '证明与语义的汇合', enTitle: 'Proofs and semantics', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 39', url: FORALLX + 'Ch39', prereq: 'Ch.33, Ch.38', topics: '一阶逻辑可靠性与哥德尔完备性定理意义、何时找证明 vs 何时找反模型', supplement: '一阶逻辑的紧致性与 Löwenheim–Skolem 定理导览' },

      // Part VIII (Ch 40-42)
      { id: 'logic-40', code: 'Ch.40', partId: 'logic-p8', title: '模态逻辑导论', enTitle: 'Introducing modal logic', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 40', url: FORALLX + 'Ch40', prereq: 'Ch.21', topics: '必然 □ 与可能 ◇ 算子、真势/认知/道义/时态模态解释、常见模态公理（K, T, 4, B, 5）', supplement: '概率信念与认知逻辑（Epistemic Logic）联系' },
      { id: 'logic-41', code: 'Ch.41', partId: 'logic-p8', title: '模态逻辑自然演绎', enTitle: 'Natural deduction for ML', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 41', url: FORALLX + 'Ch41', prereq: 'Ch.40', topics: '严格子证明（Strict subproofs）、□I/□E 与 ◇ 转换规则、系统 K/T/S4/S5 的推导差异', supplement: 'S5 在博弈论共同知识中的角色' },
      { id: 'logic-42', code: 'Ch.42', partId: 'logic-p8', title: '模态逻辑语义', enTitle: 'Semantics for ML', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 42', url: FORALLX + 'Ch42', prereq: 'Ch.41', topics: '克里普克（Kripke）可能世界模型与可达关系、框架性质（自反/对称/传递）与模态公理对应', supplement: '用 Kripke 反模型证伪模态有效式' },

      // Part IX (Ch 43-46)
      { id: 'logic-43', code: 'Ch.43', partId: 'logic-p9', title: '范式', enTitle: 'Normal forms', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 43', url: FORALLX + 'Ch43', prereq: 'Ch.12', topics: '文字、析取范式（DNF）与合取范式（CNF）、任意布尔函数化为范式的构造性证明', supplement: 'SAT 求解器与 3-CNF 规约' },
      { id: 'logic-44', code: 'Ch.44', partId: 'logic-p9', title: '函项完备性', enTitle: 'Functional completeness', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 44', url: FORALLX + 'Ch44', prereq: 'Ch.43', topics: '联结词集合的表达完备性、{¬, ∧} 与 {¬, →} 完备性、Sheffer 竖线（NAND）与不完备性归纳证法', supplement: '逻辑门最小完备集' },
      { id: 'logic-45', code: 'Ch.45', partId: 'logic-p9', title: '等价性的结构归纳证明', enTitle: 'Proving equivalences', status: 'published', hours: '2.5h', ref: 'forall x: Calgary · Ch. 45', url: FORALLX + 'Ch45', prereq: 'Ch.44', topics: '公式复杂度的结构归纳法（Structural Induction）、替换定理与等值变形的严格元证明', supplement: 'MIT 6.042J Ch. 6 结构归纳法严格模板' },
      { id: 'logic-46', code: 'Ch.46', partId: 'logic-p9', title: '可靠性定理证明', enTitle: 'Soundness', status: 'published', hours: '3h', ref: 'forall x: Calgary · Ch. 46', url: FORALLX + 'Ch46', prereq: 'Ch.21, Ch.45', topics: '对推导长度做强归纳严格证明 TFL 自然演绎可靠性（若 Γ ⊢ A 则 Γ ⊨ A）', supplement: '从语法可靠性走向完备性（Henkin 构造思路）' }
    ]
  },

  {
    group: '决策理论',
    shortLabel: '决策理论',
    en: 'Decision Theory',
    templateName: 'Martin Peterson (2nd ed.) · 完整 14 章',
    tagline: '1:1 严格遵循剑桥名著 Martin Peterson《An Introduction to Decision Theory (2nd ed., 2017)》全部 14 章顺序编写原创双语讲义，并在对应章节融入 Berkeley Data 102 统计决策与 Clemen & Reilly 决策树精华。',
    books: [
      {
        title: 'An Introduction to Decision Theory (2nd ed., 2017)',
        author: 'Martin Peterson · Cambridge University Press',
        license: '商业版权教材（按原书 14 章 1:1 编写原创双语讲义并附官方链接）',
        url: PETERSON,
        role: '本站决策理论 1:1 章节骨架：纯粹、系统地涵盖决策矩阵、无知、风险、效用公理、概率哲学、贝叶斯/因果决策、风险厌恶、博弈论、社会选择与描述性理论全部 14 章。'
      },
      {
        title: 'UC Berkeley Data 102 · Data, Inference, and Decisions',
        author: 'UC Berkeley Data Science Faculty',
        license: 'CC BY-SA 4.0（对应章节补充统计损失、风险与在线决策）',
        url: 'https://data102.org/ds-102-book/',
        role: '在 Ch. 2/4/8 补充统计损失函数（0-1/非对称/ℓ₂/ℓ₁）、频率派 vs 贝叶斯风险及多臂老虎机探索-利用。'
      },
      {
        title: 'Making Hard Decisions (3rd ed.)',
        author: 'Robert T. Clemen & Terence Reilly',
        license: '对应章节补充决策树、龙卷风敏感性图与 EVPI/EVSI',
        url: 'https://www.cengage.com/c/making-hard-decisions-with-decisiontools-3e-clemen-reilly/9780538797573/',
        role: '在 Ch. 2（竞争形式化）与 Ch. 8（信息价值）补充序贯决策树逆向归纳与不完全信息价值（EVSI）。'
      }
    ],
    parts: [
      { id: 'dec-g1', code: 'Ch. 1–4', title: '决策框架：无知与风险', en: 'Foundations, Matrix, Ignorance & Risk' },
      { id: 'dec-g2', code: 'Ch. 5–9', title: '效用公理、概率与贝叶斯/因果决策', en: 'Utility, Probability & Bayesian/Causal Decision' },
      { id: 'dec-g3', code: 'Ch. 10–12', title: '风险厌恶与博弈论', en: 'Risk Aversion & Game Theory' },
      { id: 'dec-g4', code: 'Ch. 13–14', title: '社会选择与描述性决策理论', en: 'Social Choice & Descriptive Theory' }
    ],
    modules: [
      // Ch 1-4
      { id: 'dec-01', code: 'Ch.01', partId: 'dec-g1', title: '导论', enTitle: 'Introduction', status: 'published', hours: '3h', ref: 'Peterson 2e · Ch. 1 (§1.1–1.5)', url: PETERSON, prereq: '无', topics: '规范性 vs 描述性决策理论、理性决策 vs 正确决策、风险/无知/不确定性三分法、社会选择与博弈概览、决策理论简史', supplement: 'Berkeley Data 102 统计决策框架与 Knightian 不确定性对照' },
      { id: 'dec-02', code: 'Ch.02', partId: 'dec-g1', title: '决策矩阵', enTitle: 'The decision matrix', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 2 (§2.1–2.4)', url: PETERSON, prereq: 'Ch.01', topics: '自然状态（互斥完备与独立于行动）、结果与后果粒度、行动作为状态到结果的函数、决策树与竞争形式化比较', supplement: 'Berkeley Data 102 损失函数/风险矩阵等价性 · Clemen & Reilly 决策树建模' },
      { id: 'dec-03', code: 'Ch.03', partId: 'dec-g1', title: '无知下的决策', enTitle: 'Decisions under ignorance', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 3', url: PETERSON, prereq: 'Ch.02', topics: '严格/弱支配原则、Maximin 与 Leximin、Maximax、乐观-悲观指数（Hurwicz）、极小极大遗憾与 IIA 违背、不充分理由原则', supplement: 'John Milnor (1954) 公理化不可能性定理与 Arrow–Hurwicz 刻画' },
      { id: 'dec-04', code: 'Ch.04', partId: 'dec-g1', title: '风险下的决策', enTitle: 'Decisions under risk', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 4', url: PETERSON, prereq: 'Ch.02–03 · 概率期望', topics: '最大化期望价值（EV）的辩护与反例、圣彼得堡悖论、阿莱（Allais）悖论与埃尔斯伯格（Ellsberg）悖论', supplement: 'Berkeley Data 102 高频贝叶斯期望风险边界' },

      // Ch 5-9
      { id: 'dec-05', code: 'Ch.05', partId: 'dec-g2', title: '效用理论', enTitle: 'Utility', status: 'published', hours: '4h', ref: 'Peterson 2e · Ch. 5', url: PETERSON, prereq: 'Ch.04', topics: '序数效用 vs 基数效用、冯·诺依曼-摩根斯坦（vNM）公理体系与期望效用表示定理、正仿射唯一性', supplement: '偏好完备性、传递性与独立性公理的哲学争议' },
      { id: 'dec-06', code: 'Ch.06', partId: 'dec-g2', title: '概率的数学基础', enTitle: 'The mathematics of probability', status: 'published', hours: '3h', ref: 'Peterson 2e · Ch. 6', url: PETERSON, prereq: 'Ch.04', topics: 'Kolmogorov 概率公理、条件概率与贝叶斯定理在决策中的公理角色、有限可加性 vs 可数可加性', supplement: '衔接 MIT 6.041SC Lec 1–2 公理体系' },
      { id: 'dec-07', code: 'Ch.07', partId: 'dec-g2', title: '概率的哲学解释', enTitle: 'The philosophy of probability', status: 'published', hours: '3h', ref: 'Peterson 2e · Ch. 7', url: PETERSON, prereq: 'Ch.06', topics: '古典解释、频率解释、倾向解释、逻辑解释与主观贝叶斯解释的对比与适用边界', supplement: '参考类问题（Reference Class Problem）' },
      { id: 'dec-08', code: 'Ch.08', partId: 'dec-g2', title: '贝叶斯主义与实用论证', enTitle: 'Bayesianism and pragmatic arguments', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 8', url: PETERSON, prereq: 'Ch.05–07', topics: '荷兰赌定理（Dutch Book）、动态一致性与条件化更新、Savage 主观期望效用与信息价值（EVPI/EVSI）', supplement: 'Clemen & Reilly Ch. 12 EVSI 实验预算估值' },
      { id: 'dec-09', code: 'Ch.09', partId: 'dec-g2', title: '因果决策论 vs 证据决策论', enTitle: 'Causal vs. evidential decision theory', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 9', url: PETERSON, prereq: 'Ch.08', topics: '纽科姆问题（Newcomb’s Problem）、吸烟基因病变案例、条件概率 vs 干预反事实概率', supplement: '衔接 Judea Pearl do-算子与统计因果推断' },

      // Ch 10-12
      { id: 'dec-10', code: 'Ch.10', partId: 'dec-g3', title: '风险厌恶', enTitle: 'Risk aversion', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 10', url: PETERSON, prereq: 'Ch.05', topics: 'Jensen 不等式与凹效用函数、确定性等价与风险溢价、Arrow–Pratt 绝对/相对风险厌恶系数（CRRA/CARA）、Rabin 校准定理', supplement: '凯利公式（对数效用）与投资仓位直觉' },
      { id: 'dec-11', code: 'Ch.11', partId: 'dec-g3', title: '博弈论 I：基本概念与零和博弈', enTitle: 'Game theory I: basic concepts and zero-sum games', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 11', url: PETERSON, prereq: 'Ch.02, Ch.05', topics: '策略式与展开式博弈、严格占优迭代消去、两人零和博弈与冯·诺依曼极小极大定理、混合策略均衡', supplement: 'Berkeley Data 102 多臂老虎机探索-利用在线决策拓展' },
      { id: 'dec-12', code: 'Ch.12', partId: 'dec-g3', title: '博弈论 II：非零和博弈与合作博弈', enTitle: 'Game theory II: nonzero-sum and cooperative games', status: 'published', hours: '4h', ref: 'Peterson 2e · Ch. 12', url: PETERSON, prereq: 'Ch.11', topics: '囚徒困境、猎鹿博弈与胆小鬼博弈、纯/混合纳什均衡、重复博弈与子博弈精炼、纳什讨价还价解', supplement: '机制设计与激励相容导览' },

      // Ch 13-14
      { id: 'dec-13', code: 'Ch.13', partId: 'dec-g4', title: '社会选择理论', enTitle: 'Social choice theory', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 13', url: PETERSON, prereq: 'Ch.05, Ch.12', topics: '孔多塞投票悖论、波达计数与多数决、阿罗不可能定理（Arrow’s Impossibility Theorem）、Sen 自由悖论', supplement: '群决策机制的公理化权衡' },
      { id: 'dec-14', code: 'Ch.14', partId: 'dec-g4', title: '描述性决策理论概览', enTitle: 'Overview of descriptive decision theory', status: 'published', hours: '3.5h', ref: 'Peterson 2e · Ch. 14', url: PETERSON, prereq: 'Ch.04–05, Ch.10', topics: '卡尼曼-特沃斯基前景理论（Prospect Theory）、损失厌恶与参考点依赖、权重函数、启发式与认知偏差', supplement: '规范性基准与真实行为偏差的校准方法' }
    ]
  }
]

export const allModules = tracks.flatMap(t => t.modules.map(m => ({ ...m, group: t.group, track: t })))
export const findModule = id => allModules.find(m => m.id === id)
export const getTrackByGroup = group => tracks.find(t => t.group === group)

export const stages = [
  {
    id: 'stage-1',
    code: '第一批（已上线 · 13 / 112 节 · 11.6%）',
    title: '四大原版课程开篇地基（1:1 零精简启动）',
    hours: '约 39 小时',
    summary: '同步打通四门 1:1 模版课程的开篇核心：MIT 6.041SC Unit I 前三讲（公理、条件/贝叶斯、独立性）、OpenIntro IMS 2e Part I 全三章（数据基础、研究设计、辛普森悖论）、forall x: Calgary Part I–II 前五章（论证、有效性、逻辑概念、符号化、联结词）与 Peterson 2e 前两章（导论、决策矩阵）。',
    steps: [
      { chapterId: 'prob-01', why: 'MIT 6.041SC Lec 1：建立样本空间、概率公理与推论体系（补 Stat 110 直觉）' },
      { chapterId: 'prob-02', why: 'MIT 6.041SC Lec 2：打通条件概率、全概率与贝叶斯法则（补 MIT 18.05 原版 PDF）' },
      { chapterId: 'independence', why: 'MIT 6.041SC Lec 3：厘清独立、条件独立、两两/相互独立与可靠性（跨接 MacroPulse 案例）' },
      { chapterId: 'stat-01', why: 'OpenIntro Ch. 1：以真实医学试验切入观测矩阵、变量类型与研究分类' },
      { chapterId: 'stat-02', why: 'OpenIntro Ch. 2：打通抽样策略、随机对照实验设计与混杂（补 MSE 分解与 DAG）' },
      { chapterId: 'stat-03', why: 'OpenIntro Ch. 3：借奥运 1500m 与辛普森悖论吃透分层分析与因果结构' },
      { chapterId: 'logic-01', why: 'forall x Ch. 1：厘清论证结构、前提/结论与陈述句界定' },
      { chapterId: 'logic-02', why: 'forall x Ch. 2：严格区分演绎有效性、形式有效性、健全性与归纳论证' },
      { chapterId: 'logic-03', why: 'forall x Ch. 3：打通联合可能性、必然真/假/偶然与必然等价' },
      { chapterId: 'logic-04', why: 'forall x Ch. 4：迈出符号化第一步，掌握逻辑形式与原子句抽象' },
      { chapterId: 'logic-05', why: 'forall x Ch. 5：彻底吃透 ¬、∧、∨、→、↔ 与 unless（补数学充要条件与空真）' },
      { chapterId: 'dec-01', why: 'Peterson Ch. 1：分清规范/描述、理性/正确，与风险/无知/不确定性三分法' },
      { chapterId: 'dec-02', why: 'Peterson Ch. 2：掌握自然状态、结果、行动函数与决策矩阵（补 Data 102 风险矩阵与决策树）' }
    ]
  },
  {
    id: 'stage-2',
    code: '第二批（已上线 · +13 节 → 累计 26 / 112 节 · 23.2%）',
    title: '计数与离散随机变量、EDA 全篇、TFL 语法/真值基础与无知/风险决策',
    hours: '约 35 小时',
    summary: '完成第二批 13 节原版课程：MIT 6.041SC Lec 4–6（计数、离散随机变量/PMF/期望与联合 PMF）、OpenIntro Part II 全三章 Ch. 4–6（分类型/数值型 EDA 与七原则视觉沟通）、forall x Ch. 6–10（完结 Part II 语法/歧义/使用与提及，开启 Part III 特征真值表与真值函项）及 Peterson Ch. 3–4（完结无知/风险决策与三大悖论）。',
    steps: [
      { chapterId: 'prob-04', why: 'MIT 6.041SC Lec 4：系统打通计数乘法原理、排列组合、多项式划分与 Stat 110 故事证明' },
      { chapterId: 'prob-05', why: 'MIT 6.041SC Lec 5：建立离散随机变量、PMF、LOTUS 与期望线性性（补帽子匹配指示变量法）' },
      { chapterId: 'prob-06', why: 'MIT 6.041SC Lec 6：掌握方差、条件/联合 PMF、几何无记忆性、全期望定理与泊松近似' },
      { chapterId: 'stat-04', why: 'OpenIntro Ch. 4：吃透 Lending Club 列联表行/列比例、标准化条形图与马赛克图' },
      { chapterId: 'stat-05', why: 'OpenIntro Ch. 5：掌握数值分布形态、均值/SD vs 中位数/IQR 稳健对比、箱线图与对数变换' },
      { chapterId: 'stat-06', why: 'OpenIntro Ch. 6：收官 Part II，精通探索结果视觉沟通七原则、Cleveland–McGill 与 Tufte 谎言因子' },
      { chapterId: 'logic-06', why: 'forall x Ch. 6：以递归语法定义 TFL 合式语句并精准识别主逻辑算子（补 MIT 6.042J 递归类型）' },
      { chapterId: 'logic-07', why: 'forall x Ch. 7：区分词汇歧义、结构歧义与模糊性，用括号根除作用域真值分叉' },
      { chapterId: 'logic-08', why: 'forall x Ch. 8：收官 Part II，严格分层使用/提及与对象语言/元语言，看懂花体元变量 𝒜, ℬ' },
      { chapterId: 'logic-09', why: 'forall x Ch. 9：开启 Part III 语义，吃透五大联结词特征真值表与 Velleman 条件句唯一性论证' },
      { chapterId: 'logic-10', why: 'forall x Ch. 10：界定真值函项性外延本质，用反证法划清模态/因果/认知/时态算子边界' },
      { chapterId: 'dec-03', why: 'Peterson Ch. 3：贯通强/弱支配、Maximin、Hurwicz、极小极大遗憾 IIA 违背与 Milnor 不可能性定理' },
      { chapterId: 'dec-04', why: 'Peterson Ch. 4：收官 Ch. 1–4 板块，深剖期望货币 vs 期望效用及圣彼得堡、阿莱、埃尔斯伯格三大悖论' }
    ]
  },
  {
    id: 'stage-3',
    code: '第三批（已上线 · +34 节 → 累计 60 / 112 节 · 53.6%）',
    title: '连续变量与到达过程、回归与推断基础全篇、TFL 完结与 FOL 启程、效用公理与贝叶斯荷兰赌',
    hours: '约 105 小时',
    summary: '全站突破半程！同步完结 MIT 6.041SC Unit I–II 并开启 Unit III（L07–L14 连续分布/卷积/迭代期望/伯努利与泊松过程）、完结 OpenIntro Part III 回归建模全篇与 Part IV 推断基础全篇（Ch. 7–15）、完结 forall x Part III 真值表与 Part IV TFL 自然演绎全篇并开启 Part V 一阶逻辑（Ch. 11–23）、以及 Peterson Ch. 5–8（vNM 效用公理、概率哲学与荷兰赌贝叶斯论证）。',
    steps: [
      { chapterId: 'prob-07', why: 'MIT 6.041SC Lec 7：完结 Unit I，掌握多离散变量独立性与独立和方差' },
      { chapterId: 'prob-08', why: 'MIT 6.041SC Lec 8：开启 Unit II，建立连续 PDF/CDF、均匀/指数/正态分布' },
      { chapterId: 'prob-09', why: 'MIT 6.041SC Lec 9：二维连续联合/边缘/条件密度与布丰投针几何概型' },
      { chapterId: 'prob-10', why: 'MIT 6.041SC Lec 10：连续/混合贝叶斯法则与导出分布 CDF 两步法/雅可比' },
      { chapterId: 'prob-11', why: 'MIT 6.041SC Lec 11：独立和卷积积分、协方差与零相关不独立反例' },
      { chapterId: 'prob-12', why: 'MIT 6.041SC Lec 12：完结 Unit II，精通亚当/夏娃定律与复合随机和' },
      { chapterId: 'prob-13', why: 'MIT 6.041SC Lec 13：开启 Unit III，打通伯努利过程、帕斯卡分布与稀疏合并' },
      { chapterId: 'prob-14', why: 'MIT 6.041SC Lec 14：泊松过程公理、指数无记忆等待与 Erlang-k 到达时间' },
      { chapterId: 'stat-07', why: 'OpenIntro Ch. 7：开启 Part III，精通一元 OLS、R² 与高杠杆离群点诊断' },
      { chapterId: 'stat-08', why: 'OpenIntro Ch. 8：多元回归指示变量、交互项、调整 R² 与共线性 VIF' },
      { chapterId: 'stat-09', why: 'OpenIntro Ch. 9：逻辑回归 Sigmoid 联结、对数优势比与 OR/RR 误读排雷' },
      { chapterId: 'stat-10', why: 'OpenIntro Ch. 10：完结 Part III，k-折交叉验证与过拟合偏差-方差权衡' },
      { chapterId: 'stat-11', why: 'OpenIntro Ch. 11：开启 Part IV，以 48 份档案置换检验建立零分布与 p 值' },
      { chapterId: 'stat-12', why: 'OpenIntro Ch. 12：Bootstrap 重抽样标准误、百分位置信区间与频率解读' },
      { chapterId: 'stat-13', why: 'OpenIntro Ch. 13：CLT 抽样分布、正态数学模型检验与成功-失败技术条件' },
      { chapterId: 'stat-14', why: 'OpenIntro Ch. 14：α/β 两类错误、统计功效、样本量规划与 BH-FDR 多重比较' },
      { chapterId: 'stat-15', why: 'OpenIntro Ch. 15：完结 Part IV，横评置换、Bootstrap 与正态模型并重温 ASA 声明' },
      { chapterId: 'logic-11', why: 'forall x Ch. 11：构造 2ⁿ 行完整真值表与自底向上指派求值' },
      { chapterId: 'logic-12', why: 'forall x Ch. 12：用真值表严格判定重言式、矛盾、等价、可满足与蕴涵 ⊨' },
      { chapterId: 'logic-13', why: 'forall x Ch. 13：反向强迫赋值真值表捷径与 SAT 单元传播直觉' },
      { chapterId: 'logic-14', why: 'forall x Ch. 14：完结 Part III，用单行局部真值表精准证伪无效论证' },
      { chapterId: 'logic-15', why: 'forall x Ch. 15：开启 Part IV，区分 ⊢ 与 ⊨ 并掌握 Fitch 子证明作用域' },
      { chapterId: 'logic-16', why: 'forall x Ch. 16：全面掌握 TFL 十三条基本自然演绎规则（含 IP 间接证明）' },
      { chapterId: 'logic-17', why: 'forall x Ch. 17：双向证明规划策略（∨E 分情况、→I、¬I 与反证破局）' },
      { chapterId: 'logic-18', why: 'forall x Ch. 18：掌握 DS/MT/DNE/DeM/LEM 附加规则与古典/直觉主义分界' },
      { chapterId: 'logic-19', why: 'forall x Ch. 19：建立证明论概念（定理 ⊢ A、可证等价 ⊣⊢ 与语法不一致）' },
      { chapterId: 'logic-20', why: 'forall x Ch. 20：将全部附加规则还原展开为纯基本规则（保守扩张与引理封装）' },
      { chapterId: 'logic-21', why: 'forall x Ch. 21：完结 Part IV，吃透形式系统的可靠性（⊢⇒⊨）与完备性（⊨⇒⊢）' },
      { chapterId: 'logic-22', why: 'forall x Ch. 22：开启 Part V 一阶逻辑（FOL），掌握论域 UD、常元、谓词与量词' },
      { chapterId: 'logic-23', why: 'forall x Ch. 23：单量词符号化铁律（∀ 配 →、∃ 配 ∧）与亚里士多德四类命题' },
      { chapterId: 'dec-05', why: 'Peterson Ch. 5：vNM 效用公理体系、期望效用表示定理与正仿射唯一性' },
      { chapterId: 'dec-06', why: 'Peterson Ch. 6：决策论中的概率公理代数、条件化与有限/可数可加性之争' },
      { chapterId: 'dec-07', why: 'Peterson Ch. 7：横向剖解古典/频率/倾向/逻辑/主观贝叶斯五大概率哲学与参考类问题' },
      { chapterId: 'dec-08', why: 'Peterson Ch. 8：Ramsey–de Finetti 同步/历时荷兰赌定理与 EVPI/EVSI 信息价值' }
    ]
  },
  {
    id: 'stage-4',
    code: '第四批（已上线 · +12 节 → 累计 72 / 112 节 · 64.3%）',
    title: '泊松过程与马尔可夫链、比例与列联表推断、一阶逻辑符号化、因果决策论',
    hours: '约 36 小时',
    summary: 'MIT 6.041SC L15–L17 从到达过程进入有限马尔可夫链，OpenIntro Ch. 16–18 比较分类数据的推断方法，forall x Ch. 24–28 完成第五篇一阶逻辑，Peterson Ch. 9 比较因果与证据决策。',
    steps: [
      { chapterId: 'prob-15', why: '从两路公交的合并与分流解释竞争时钟和随机到站时看到的发车间隔。' },
      { chapterId: 'prob-16', why: '计算多步转移矩阵，识别常返、吸收和周期现象。' },
      { chapterId: 'prob-17', why: '求解生灭链的平稳分布，区分长期频率和逐步收敛。' },
      { chapterId: 'stat-16', why: '比较单比例检验和区间估计，按目标误差规划样本量。' },
      { chapterId: 'stat-17', why: '用两组比例差区分置换检验、合并标准误和非合并区间。' },
      { chapterId: 'stat-18', why: '从列联合计计算期望频数，判断何时适合使用卡方近似。' },
      { chapterId: 'logic-24', why: '在关系矩阵中比较逐个见证与共同见证，辨析连续与一致连续。' },
      { chapterId: 'logic-25', why: '用同一性表达数量上下界，分步证明存在性与唯一性。' },
      { chapterId: 'logic-26', why: '追踪变元的自由和约束出现，练习避免变量捕获的代换。' },
      { chapterId: 'logic-27', why: '用罗素分析检验确定摹状词的存在、唯一性和否定范围。' },
      { chapterId: 'logic-28', why: '用小模型区分歧义读法，写清数学命题的量词依赖。' },
      { chapterId: 'dec-09', why: '用纽科姆问题比较条件概率与干预概率对选择的影响。' }
    ]
  },
  {
    id: 'stage-5',
    code: '第五批（已上线 · +15 节 → 累计 87 / 112 节 · 77.7%）',
    title: '马尔可夫吸收与极限定理、均值与 ANOVA 推断、一阶逻辑语义与风险零和博弈',
    hours: '约 46 小时',
    summary: 'MIT 6.041SC L18–L20（吸收马尔可夫链、弱大数定律与中心极限定理）、OpenIntro Part V 收官 Ch. 19–23（单/双/配对 t 检验、单因素 ANOVA 与统计方法导航）、forall x Part VI 全篇 Ch. 29–33（外延解释、塔斯基真值、反模型与元论证）及 Peterson Ch. 10–11（风险厌恶/凯利公式与零和极小极大博弈）。',
    steps: [
      { chapterId: 'prob-18', why: "用一步分析法建立吸收概率与期望首达时间线性方程组，并严格求解赌徒破产问题。" },
      { chapterId: 'prob-19', why: "用马尔可夫与切比雪夫不等式严格证明弱大数定律，并补充 Jensen 与 Hoeffding 指数集中界。" },
      { chapterId: 'prob-20', why: "精通中心极限定理的标准化缩放与二项分布半整数连续性修正，并用柯西重尾反例标定失效边界。" },
      { chapterId: 'stat-19', why: "从未知总体方差引出重尾 Student t 分布（df = n−1），精通单均值 Bootstrap 与 t 检验/置信区间。" },
      { chapterId: 'stat-20', why: "精通两独立组均值差的置换、Bootstrap 与 Welch t 推断，并对比非参数 Wilcoxon / Mann–Whitney 秩和检验。" },
      { chapterId: 'stat-21', why: "精通配对差值单样本化技巧，用方差协方差公式证明配对与区组化如何大幅削减标准误、倍增检验功效。" },
      { chapterId: 'stat-22', why: "精通单因素方差分析（ANOVA）的方差拆解 MSG/MSE 与 F 检验、Bonferroni 多重比较校正，并贯通其与线性回归的等价性。" },
      { chapterId: 'stat-23', why: "整合第五篇全部 7 大统计推断方法的场景决策地图，并厘清统计显著性、置信区间与实际效应量的界限。" },
      { chapterId: 'logic-29', why: "从自然语言符号化对照表跃升为纯数学外延解释 ℐ，将谓词与关系严格定义为论域上的集合与笛卡尔积子集。" },
      { chapterId: 'logic-30', why: "精通塔斯基递归真值定义、变元指派 g 与 x-变体 g[x ↦ d]，从原子公式严格定义出一切量化语句的满足与真假。" },
      { chapterId: 'logic-31', why: "跨越全部非空解释定义一阶逻辑有效、矛盾、等价、可满足与语义蕴涵，并揭示 Church 不可判定性定理与 TFL 真值表的本质鸿沟。" },
      { chapterId: 'logic-32', why: "精通构造极简有限论域反模型的系统策略，一举证伪无效一阶论证、不等价式与非有效句，并补充 Velleman 关系反例库。" },
      { chapterId: 'logic-33', why: "掌握针对“任意非空解释 ℐ”的元语言严格语义证明技巧，完结第六篇并为第七篇一阶自然演绎做好完美铺垫。" },
      { chapterId: 'dec-10', why: "精通凹效用与 Jensen 不等式、确定性等价与风险溢价、Arrow–Pratt 风险厌恶系数（CARA/CRRA）、Rabin 校准定理及凯利公式。" },
      { chapterId: 'dec-11', why: "精通策略式/展开式博弈、严格占优迭代消去、两人零和博弈与冯·诺依曼极小极大定理及混合策略均衡，并拓展 Berkeley Data 102 多臂老虎机探索-利用权衡。" }
    ]
  },
  {
    id: 'stage-6',
    code: '第六批（已上线 · +25 节 → 累计 112 / 112 节 · 100%）',
    title: '贝叶斯与古典统计推断、推断性回归建模、FOL 自然演绎/模态/元理论与博弈/社会选择/前景理论',
    hours: '约 80 小时',
    summary: '全站 112 节 100% 圆满收官！MIT 6.041SC L21–L25（贝叶斯 MAP/LMS/LLMS 与古典 MLE/置信区间/Neyman–Pearson 检验）、OpenIntro Part VI 全篇 Ch. 24–27（一元/多元/逻辑回归推断与工具变量因果收官）、forall x Part VII–IX 全篇 Ch. 34–46（FOL 自然演绎、模态 Kripke 语义、DNF/CNF/NAND 与可靠性强归纳证明）及 Peterson Ch. 12–14（非零和博弈、阿罗不可能定理与卡尼曼-特沃斯基前景理论）。',
    steps: [
      { chapterId: 'prob-21', why: "从贝叶斯框架统一最大后验估计（MAP）与最小均方误差估计（LMS），并掌握 Beta–二项共轭更新。" },
      { chapterId: 'prob-22', why: "精通正态-正态精确后验收缩、线性最小均方估计（LLMS）与正交投影原理，并拓展贝叶斯假设检验与层级模型。" },
      { chapterId: 'prob-23', why: "切换古典频率派视角，精通极大似然估计（MLE）、无偏性/一致性/MSE 评价准则与 Fisher 信息 Cramér–Rao 下界。" },
      { chapterId: 'prob-24', why: "建立频率派置信区间的枢轴构造与正确解读，贯通高斯噪声下 OLS 与 MLE 的等价性及二元假设检验框架。" },
      { chapterId: 'prob-25', why: "精通 Neyman–Pearson 最优似然比检验、显著性水平与 p 值、卡方拟合优度检验，并完成 MIT 6.041SC 全 25 讲体系合龙。" },
      { chapterId: 'stat-24', why: "掌握一元线性回归斜率 β_1 的置换/Bootstrap/t 推断、LINE 残差技术条件、均值置信带与单点预测区间及稳健异方差标准误。" },
      { chapterId: 'stat-25', why: "精通多元回归偏斜率 t 检验、共线性 VIF 对标准误的爆炸放大效应、交叉验证与残差诊断，并补充 Gauss–Markov 定理与 IPW 因果延伸。" },
      { chapterId: 'stat-26', why: "精通逻辑回归系数 Wald 检验与优势比置信区间、交叉验证校准与 ROC/AUC 评估，并补充 IRLS 极大似然与完全分离陷阱。" },
      { chapterId: 'stat-27', why: "走通端到端统计建模、残差审计与严谨结论边界汇报，并补充 Hernán & Robins 工具变量（IV / LATE）收官统计学全 27 章。" },
      { chapterId: 'logic-34', why: "掌握一阶 Fitch 自然演绎四大核心量词规则（∀E、∀I、∃I、∃E）及其本征变元（任意常元）限制，从根源阻断非法泛化与见证泄露。" },
      { chapterId: 'logic-35', why: "精通多层嵌套量词自然演绎战略顺序（先拆 ∃E 再用 ∀E 匹配、反向规划 ∀I），并融合 MIT 6.042J Ch. 5 数学归纳与良序原理。" },
      { chapterId: 'logic-36', why: "精通四大 CQ 量词转换规则（¬∀x𝒜 ⊣⊢ ∃x¬𝒜 等）的互推证明与前束范式雏形，彻底实现复杂数学命题否定的机械化零失误转换。" },
      { chapterId: 'logic-37', why: "掌握同一性引入 =I（零前提自反性）与同一性消去 =E（莱布尼茨不可分辨替换），严格推导出对称性、传递性与代数等式推演的逻辑本质。" },
      { chapterId: 'logic-38', why: "将量词转换、同一性对称/传递等高频模式打包为保守可复用的 FOL 导出规则，并衔接现代交互式定理证明器（Lean/Coq）的策略封装思想。" },
      { chapterId: 'logic-39', why: "贯通一阶逻辑可靠性与哥德尔完备性定理（Γ ⊢ 𝒞 ⇔ Γ ⊨ 𝒞），并俯瞰紧致性与 Löwenheim–Skolem 两大震撼现代数学的元定理。" },
      { chapterId: 'logic-40', why: "跨越纯外延真值，引入必然 □ 与可能 ◇ 模态算子、四大模态语义家族及 K/T/4/B/5 公理谱系，并连接认知逻辑与概率信念。" },
      { chapterId: 'logic-41', why: "精通模态 Fitch 自然演绎的严格子证明（Strict Subproofs）、□I/□E/◇ 转换规则与 K/T/S4/S5 推导差异，并揭示 S5 在博弈论共同知识中的核心地位。" },
      { chapterId: 'logic-42', why: "精通索尔·克里普克（Kripke）可能世界模型与可达关系，揭示框架几何性质（自反/对称/传递/等价）与模态公理 T/B/4/S5 的神奇对应，并用 Kripke 反模型精准证伪模态有效式。" },
      { chapterId: 'logic-43', why: "精通析取范式（DNF）与合取范式（CNF）的真值表构造性证明，打通元逻辑表达定理并无缝衔接现代 SAT 求解器与 3-CNF 规约。" },
      { chapterId: 'logic-44', why: "精通布尔联结词集合的函项完备性证明（{¬, ∧}、{¬, ∨}、{¬, →} 与单符号 NAND/NOR）以及用保真不变量归纳法严格证伪不完备集合（如 {∧, ∨, →}），贯通数字芯片最小逻辑门集。" },
      { chapterId: 'logic-45', why: "掌握基于公式复杂度与抽象语法树的结构归纳法（Structural Induction），严格证明核心替换定理（Replacement Theorem），并衔接 MIT 6.042J Ch. 6 递归数据结构证明模板。" },
      { chapterId: 'logic-46', why: "对 Fitch 推导长度实施强归纳，亲手严格证明 TFL 自然演绎系统的可靠性定理（Γ ⊢ 𝒜 ⇒ Γ ⊨ 𝒜），并导览 Henkin 完备性构造思路，圆满收官逻辑学全 46 章。" },
      { chapterId: 'dec-12', why: "精通囚徒困境/猎鹿/胆小鬼博弈、纯与混合纳什均衡、重复博弈无名氏定理与子博弈精炼、纳什讨价还价公理化解及机制设计激励相容（VCG 拍卖）。" },
      { chapterId: 'dec-13', why: "精通孔多塞投票悖论、多数决与波达计数操纵、阿罗不可能定理（Arrow 1951）五大公理冲突及 Sen 自由悖论，洞悉群决策制度的公理化权衡。" },
      { chapterId: 'dec-14', why: "精通卡尼曼-特沃斯基前景理论（参考点依赖、损失厌恶 λ≈2.25、风险四重模式与概率权重曲线）及启发式偏差校准，圆满合龙全站 112 节课程。" }
    ]
  }
]
