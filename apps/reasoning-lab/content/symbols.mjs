// Unified mathematical symbol & notation glossary for ReasoningLab.
// Pure data + lookup helpers (no DOM dependencies so Node tests can validate directly).

export const SYMBOL_CATEGORIES = [
  { id: 'set', label: '集合语言', desc: '样本空间、事件、子集、交并补与常见数集' },
  { id: 'prob', label: '概率与分布', desc: '概率律、条件概率、随机变量、期望方差与分布' },
  { id: 'ops', label: '求和、求积与映射', desc: '求和号、连乘号、组合阶乘、比例与关系符号' },
  { id: 'calc', label: '微积分与极限', desc: '积分、偏导、极小量与高阶无穷小' },
  { id: 'process', label: '随机过程与矩阵', desc: '马尔可夫链状态转移、步数上标与平稳分布' },
  { id: 'logic', label: '逻辑与量词', desc: '推出、充要、全称存在量词与逻辑连接词' },
  { id: 'stat', label: '统计与估计', desc: '样本均值、估计量帽子记号、去均值与收敛' },
  { id: 'dec', label: '决策与偏好', desc: '严格偏好、弱偏好与无差异关系' }
]

export const SYMBOLS = [
  // ==================== Set Language ====================
  {
    id: 'sample-space',
    glyph: 'Ω',
    inlineTokens: ['Ω'],
    name: '样本空间 / 全集',
    readAs: '读作“欧米伽（Omega）”',
    meaning: '一次随机实验全部可能基本结果构成的集合；集合论中也用来表示全集。',
    example: '抛一枚硬币时 Ω = {正, 反}，且 P(Ω) = 1。',
    category: 'set',
    firstSeen: { prob: 'prob-01', dec: 'dec-06' }
  },
  {
    id: 'outcome',
    glyph: 'ω',
    inlineTokens: ['ω'],
    name: '基本结果（样本点）',
    readAs: '读作“小写欧米伽（omega）”',
    meaning: '样本空间 Ω 中的单个具体结果（元素），与由结果组成的“事件（子集）”相区分。',
    example: 'ω ∈ Ω 表示 ω 是实验可能出现的一个具体结果。',
    category: 'set',
    firstSeen: { prob: 'prob-01' }
  },
  {
    id: 'in',
    glyph: '∈',
    inlineTokens: ['∈'],
    name: '属于',
    readAs: '读作“属于”',
    meaning: '表示左边是右边集合里的一个元素（成员关系）。',
    example: 'ω ∈ A 表示结果 ω 落在事件 A 之中。',
    category: 'set',
    firstSeen: { prob: 'prob-01', stat: 'stat-06', logic: 'logic-05', dec: 'dec-02' }
  },
  {
    id: 'not-in',
    glyph: '∉',
    inlineTokens: ['∉'],
    name: '不属于',
    readAs: '读作“不属于”',
    meaning: '表示左边的元素不在右边的集合里。',
    example: 'ω ∉ A 表示结果 ω 不属于事件 A（等价于 ω ∈ Aᶜ）。',
    category: 'set',
    firstSeen: { prob: 'prob-01' }
  },
  {
    id: 'subset',
    glyph: '⊆',
    inlineTokens: ['⊆'],
    name: '子集（包含于）',
    readAs: '读作“包含于”或“是……的子集”',
    meaning: '左边集合中的每一个元素都在右边集合中，允许两个集合完全相等。',
    example: 'A ⊆ Ω 表示事件 A 是样本空间 Ω 的子集。',
    category: 'set',
    firstSeen: { prob: 'prob-01', logic: 'logic-23' }
  },
  {
    id: 'proper-subset',
    glyph: '⊂',
    inlineTokens: ['⊂'],
    name: '真子集（部分教材泛指子集）',
    readAs: '读作“真包含于”或“包含于”',
    meaning: '严格用法指“是子集且不相等”；但部分原版教材（如 MIT 18.05）也用 ⊂ 表示普通子集 ⊆。',
    example: '若 A ⊂ B，则 A 发生必然导致 B 发生，从而 P(A) ≤ P(B)。',
    category: 'set',
    firstSeen: { prob: 'prob-02' }
  },
  {
    id: 'empty-set',
    glyph: '∅',
    inlineTokens: ['∅'],
    name: '空集',
    readAs: '读作“空集”',
    meaning: '不含任何元素的集合；在概率论中代表“不可能事件”，概率恒为 P(∅) = 0。',
    example: 'A ∩ B = ∅ 表示 A 与 B 没有公共元素，即两事件互斥。',
    category: 'set',
    firstSeen: { prob: 'prob-01', logic: 'logic-05', dec: 'dec-06' }
  },
  {
    id: 'union',
    glyph: '∪',
    inlineTokens: ['∪'],
    name: '并集',
    readAs: '读作“并”',
    meaning: '由属于 A 或属于 B（或同时属于两者）的全部元素组成的集合；在事件中表示“至少发生其一”。',
    example: 'A ∪ B 表示事件 A 与事件 B 至少有一个发生。',
    category: 'set',
    firstSeen: { prob: 'prob-01', logic: 'logic-03', dec: 'dec-06' }
  },
  {
    id: 'intersection',
    glyph: '∩',
    inlineTokens: ['∩'],
    name: '交集',
    readAs: '读作“交”',
    meaning: '由同时属于 A 和 B 的公共元素组成的集合；在事件中表示“同时发生”。',
    example: 'A ∩ B 表示事件 A 与事件 B 同时发生。',
    category: 'set',
    firstSeen: { prob: 'prob-01', dec: 'dec-06' }
  },
  {
    id: 'big-union',
    glyph: '⋃',
    inlineTokens: ['⋃'],
    name: '多集合并集（大并集）',
    readAs: '读作“……的并集”',
    meaning: '把一族（有限个或可数无穷个）集合合并在一起的简写记号，相当于 A₁ ∪ A₂ ∪ …。',
    example: '⋃ᵢ₌₁^∞ Aᵢ 表示事件序列 A₁, A₂, … 中至少有一个发生。',
    category: 'set',
    firstSeen: { prob: 'prob-01', stat: 'stat-14', dec: 'dec-06' }
  },
  {
    id: 'big-intersection',
    glyph: '⋂',
    inlineTokens: ['⋂'],
    name: '多集合交集（大交集）',
    readAs: '读作“……的交集”',
    meaning: '把一族集合取公共部分的简写记号，相当于 A₁ ∩ A₂ ∩ …（全部同时发生）。',
    example: '⋂ᵢ₌₁ⁿ Aᵢ 表示 n 个事件全部同时发生。',
    category: 'set',
    firstSeen: { prob: 'independence' }
  },
  {
    id: 'complement',
    glyph: 'Aᶜ',
    inlineTokens: ['ᶜ'],
    name: '补集（补事件）',
    readAs: '读作“A 的补集”或“非 A”',
    meaning: '全集 Ω 中所有不属于 A 的元素构成的集合，即 Aᶜ = Ω \\ A；事件上表示“A 不发生”。',
    example: 'P(Aᶜ) = 1 − P(A)。',
    category: 'set',
    firstSeen: { prob: 'prob-01' }
  },
  {
    id: 'set-diff',
    glyph: 'B \\ A',
    inlineTokens: ['∖'],
    name: '集合差',
    readAs: '读作“B 减去 A”或“B 差 A”',
    meaning: '属于 B 但不属于 A 的全部元素构成的集合（等价于 B ∩ Aᶜ）；正式排版中也写作集合差算子 ∖。',
    example: '若 A ⊆ B，则 B 可拆为互斥的两块：B = A ∪ (B \\ A)；自由变元去除写作 FV(A) ∖ {x}。',
    category: 'set',
    firstSeen: { prob: 'prob-01', logic: 'logic-26' }
  },
  {
    id: 'set-builder',
    glyph: '{x : 条件}',
    inlineTokens: [],
    name: '集合描述法',
    readAs: '读作“满足……的所有 x 构成的集合”',
    meaning: '大括号内冒号（或竖线）左边写出元素形式，右边写出元素需满足的条件。',
    example: '{(i, j) : 1 ≤ i, j ≤ 4} 表示两枚四面体骰子的全部 16 个有序点数对。',
    category: 'set',
    firstSeen: { prob: 'prob-01', stat: 'stat-14', dec: 'dec-06' }
  },
  {
    id: 'cartesian',
    glyph: '×',
    inlineTokens: ['×'],
    name: '笛卡尔积 / 乘号',
    readAs: '集合间读作“叉乘（笛卡尔积）”，数值间读作“乘以”',
    meaning: '用于两个集合时，A × B 表示所有有序对 (a, b)（a ∈ A, b ∈ B）的集合；用于数字时表示普通乘法。',
    example: '[0, 1] × [0, 1] 表示横纵坐标都在 [0, 1] 内的单位正方形区域。',
    category: 'set',
    firstSeen: { prob: 'prob-01', stat: 'stat-01' }
  },
  {
    id: 'cardinality',
    glyph: '|A|',
    inlineTokens: [],
    name: '集合元素个数（基数）/ 绝对值',
    readAs: '读作“集合 A 的元素个数”或“绝对值”',
    meaning: '竖线包住集合时表示其中包含的元素总数；包住实数时表示绝对值（非负大小）。',
    example: '有限等可能模型下 P(A) = |A| / |Ω|；变量变换公式里 |g′(x)| 表示导数的绝对值。',
    category: 'set',
    firstSeen: { prob: 'prob-01', stat: 'stat-05', dec: 'dec-07' }
  },
  {
    id: 'naturals',
    glyph: 'ℕ',
    inlineTokens: ['ℕ'],
    name: '自然数（正整数）集',
    readAs: '读作“自然数集”',
    meaning: '本课程中指全体正整数 {1, 2, 3, …}（最基本的可数无穷集）。',
    example: '不能在 ℕ 上定义“每个整数严格等可能”的合法概率律。',
    category: 'set',
    firstSeen: { prob: 'prob-01', dec: 'dec-06' }
  },
  {
    id: 'integers',
    glyph: 'ℤ',
    inlineTokens: ['ℤ'],
    name: '整数集',
    readAs: '读作“整数集”',
    meaning: '全体正整数、零与负整数的集合 {…, −2, −1, 0, 1, 2, …}。',
    example: '随机游走的位置常取值于 ℤ。',
    category: 'set',
    firstSeen: { logic: 'logic-22' }
  },
  {
    id: 'rationals',
    glyph: 'ℚ',
    inlineTokens: ['ℚ'],
    name: '有理数集',
    readAs: '读作“有理数集”',
    meaning: '所有能写成两个整数之比 p/q（q ≠ 0）的数构成的集合；尽管稠密，但仍是可数无穷集。',
    example: '在 [0, 1] 均匀取点时，落到有理数集合 ℚ ∩ [0, 1] 的概率严格为 0。',
    category: 'set',
    firstSeen: { prob: 'prob-01', logic: 'logic-22' }
  },
  {
    id: 'reals',
    glyph: 'ℝ',
    inlineTokens: ['ℝ'],
    name: '实数集',
    readAs: '读作“实数集”',
    meaning: '数轴上全部有理数与无理数构成的不可数集合；ℝ² 表示二维实平面（有序实数对 (x, y)）。',
    example: '实值随机变量本质上是从样本空间到实数集的函数 X: Ω → ℝ。',
    category: 'set',
    firstSeen: { prob: 'prob-05', logic: 'logic-22', dec: 'dec-05' }
  },

  // ==================== Probability & Random Variables ====================
  {
    id: 'cond-bar',
    glyph: 'P(A∣B)',
    inlineTokens: ['∣'],
    name: '条件概率（给定竖线）',
    readAs: '竖线“∣”读作“在……条件下”或“给定”',
    meaning: '在已知事件 B 已经发生的前提下，事件 A 发生的概率：P(A∣B) = P(A ∩ B) / P(B)（要求 P(B) > 0）。',
    example: 'P(D⁺∣T⁺) 表示“已知检测呈阳性时，确实患病的概率”。',
    category: 'prob',
    firstSeen: { prob: 'prob-02', stat: 'stat-04', dec: 'dec-06' }
  },
  {
    id: 'distributed-as',
    glyph: '~',
    inlineTokens: ['~'],
    name: '服从某分布',
    readAs: '读作“服从”',
    meaning: '表示左边的随机变量遵循右边指定的概率分布规律（PMF 或 PDF）。',
    example: 'X ~ Bin(n, p) 表示随机变量 X 服从参数为 (n, p) 的二项分布。',
    category: 'prob',
    firstSeen: { prob: 'prob-05', stat: 'stat-12', dec: 'dec-07' }
  },
  {
    id: 'expectation',
    glyph: 'E[X]',
    inlineTokens: [],
    name: '数学期望',
    readAs: '读作“X 的期望”',
    meaning: '随机变量所有可能取值按概率加权的平均中心，反映大量独立重复试验的长期均值。',
    example: '离散情形 E[X] = ∑ x · p_X(x)；连续情形 E[X] = ∫ x f_X(x) dx。',
    category: 'prob',
    firstSeen: { prob: 'prob-05', stat: 'stat-02', dec: 'dec-02' }
  },
  {
    id: 'variance',
    glyph: 'Var(X)',
    inlineTokens: [],
    name: '方差',
    readAs: '读作“X 的方差”',
    meaning: '随机变量偏离其期望的平方平均：Var(X) = E[(X − E[X])²] = E[X²] − (E[X])²，用来刻画波动大小。',
    example: '常数随机变量的方差为 0；独立随机变量之和的方差等于方差之和。',
    category: 'prob',
    firstSeen: { prob: 'prob-05', stat: 'stat-02' }
  },
  {
    id: 'sigma',
    glyph: 'σ',
    inlineTokens: ['σ'],
    name: '标准差（总体标准差）',
    readAs: '读作“小写西格玛（sigma）”',
    meaning: '方差的算术平方根 σ = √Var(X)，与原随机变量保持相同量纲；在 L01 中“σ-代数”是测度论专名（合法事件族）。',
    example: '正态分布 N(μ, σ²) 的 1σ 区间 [μ − σ, μ + σ] 覆盖约 68.3% 概率质量。',
    category: 'prob',
    firstSeen: { prob: 'prob-05', stat: 'stat-05', dec: 'dec-06' }
  },
  {
    id: 'mu',
    glyph: 'μ',
    inlineTokens: ['μ'],
    name: '均值 / 期望参数',
    readAs: '读作“缪（mu）”',
    meaning: '常用来简记随机变量或总体的真实期望值 μ = E[X]。',
    example: 'N(μ, σ²) 表示均值为 μ、方差为 σ² 的正态分布。',
    category: 'prob',
    firstSeen: { prob: 'prob-05', stat: 'stat-02' }
  },
  {
    id: 'lambda',
    glyph: 'λ',
    inlineTokens: ['λ'],
    name: '速率 / 到达率参数',
    readAs: '读作“兰姆达（lambda）”',
    meaning: '泊松分布、指数分布与泊松过程中的核心正参数，表示单位时间（或区间）内的平均发生次数。',
    example: '若顾客平均每小时来 λ = 6 人，则相邻到达间隔服从 Exp(6)，平均间隔 1/6 小时。',
    category: 'prob',
    firstSeen: { prob: 'prob-06', logic: 'logic-15', dec: 'dec-07' }
  },
  {
    id: 'iid',
    glyph: 'i.i.d.',
    inlineTokens: ['i.i.d.'],
    name: '独立同分布',
    readAs: '英文 independent and identically distributed 的缩写',
    meaning: '一组随机变量既彼此相互独立，又全部服从完全相同的概率分布。',
    example: '独立重复抛同一枚硬币 n 次得到的结果 X₁, …, Xₙ 是 i.i.d. 伯努利随机变量。',
    category: 'prob',
    firstSeen: { prob: 'prob-07', stat: 'stat-13' }
  },
  {
    id: 'phi-cdf',
    glyph: 'Φ(z)',
    inlineTokens: ['Φ'],
    name: '标准正态累积分布函数',
    readAs: '读作“大写斐（Phi）of z”',
    meaning: '标准正态变量 Z ~ N(0, 1) 不超过 z 的概率：Φ(z) = P(Z ≤ z) = ∫₋∞^z (1/√(2π)) e^(−t²/2) dt。',
    example: '任意正态变量 X ~ N(μ, σ²) 都可标准化：P(X ≤ x) = Φ((x − μ)/σ)。',
    category: 'prob',
    firstSeen: { prob: 'prob-08' }
  },
  {
    id: 'theta',
    glyph: 'Θ / θ',
    inlineTokens: ['Θ', 'θ'],
    name: '随机角度 / 未知参数',
    readAs: '读作“西塔（theta）”',
    meaning: '希腊字母 theta；大写 Θ 常表示随机角度或随机参数，小写 θ 表示它的某个具体取值。',
    example: '布丰投针中用 Θ ~ Uniform(0, π/2) 表示针与平行线的夹角。',
    category: 'prob',
    firstSeen: { prob: 'prob-09', stat: 'stat-12', dec: 'dec-01' }
  },
  {
    id: 'indicator',
    glyph: '1_{条件}',
    inlineTokens: [],
    name: '条件指示函数',
    readAs: '读作“……的指示函数”',
    meaning: '当下标中的条件成立时函数值为 1，条件不成立时为 0，用来把密度函数精确限制在有效支集区域内。',
    example: 'f_{X,Y}(x, y) = 2 · 1_{0 ≤ x ≤ y ≤ 1} 表示在三角形区域内密度为 2、区域外为 0。',
    category: 'prob',
    firstSeen: { prob: 'prob-09' }
  },
  {
    id: 'covariance',
    glyph: 'Cov(X, Y)',
    inlineTokens: [],
    name: '协方差',
    readAs: '读作“X 与 Y 的协方差”',
    meaning: 'Cov(X, Y) = E[(X − E[X])(Y − E[Y])] = E[XY] − E[X]E[Y]，衡量两个随机变量同向或反向偏离均值的协同趋势。',
    example: '若 X 与 Y 独立，则必有 Cov(X, Y) = 0；但反过来 Cov = 0 不一定独立。',
    category: 'prob',
    firstSeen: { prob: 'prob-11', stat: 'stat-17' }
  },
  {
    id: 'rho',
    glyph: 'ρ',
    inlineTokens: ['ρ'],
    name: '相关系数（L17 复用为负载比）',
    readAs: '读作“柔（rho）”',
    meaning: 'L11 中表示去量纲的皮尔逊相关系数 ρ(X, Y) = Cov(X, Y)/(σ_X σ_Y) ∈ [−1, 1]；在 L17 生灭马尔可夫链中复用为负载比 ρ = b/d。',
    example: '|ρ(X, Y)| = 1 当且仅当 Y 与 X 几乎必然满足线性关系。',
    category: 'prob',
    firstSeen: { prob: 'prob-11' }
  },
  {
    id: 'tau',
    glyph: 'τ',
    inlineTokens: ['τ'],
    name: '时间窗口长度',
    readAs: '读作“陶（tau）”',
    meaning: '希腊字母 tau，泊松过程中常表示一段观测时间的长度。',
    example: '时长为 τ 的窗口内到达次数 N_τ ~ Poisson(λτ)。',
    category: 'prob',
    firstSeen: { prob: 'prob-14', stat: 'stat-09' }
  },

  // ==================== Operators, Sums & Maps ====================
  {
    id: 'sum',
    glyph: '∑',
    inlineTokens: ['∑'],
    name: '求和号',
    readAs: '读作“求和（西格玛）”',
    meaning: '把下标和上标（或集合条件）范围内所有项依次相加的简写记号。',
    example: '∑ᵢ₌₁ⁿ aᵢ = a₁ + a₂ + … + aₙ；∑_{ω∈A} P({ω}) 表示对事件 A 中所有结果的概率求和。',
    category: 'ops',
    firstSeen: { prob: 'prob-01', stat: 'stat-05', logic: 'logic-22', dec: 'dec-02' }
  },
  {
    id: 'prod',
    glyph: '∏',
    inlineTokens: ['∏'],
    name: '连乘号',
    readAs: '读作“连乘（大写派）”',
    meaning: '把指标范围内所有项依次相乘的简写记号。',
    example: '∏ᵢ₌₁ⁿ (1 − pᵢ) = (1 − p₁)(1 − p₂)⋯(1 − pₙ)。',
    category: 'ops',
    firstSeen: { prob: 'independence' }
  },
  {
    id: 'mapsto',
    glyph: '↦',
    inlineTokens: ['↦'],
    name: '映射到（元素对应规则）',
    readAs: '读作“映射到”',
    meaning: '写明单个输入对象如何对应到输出值（区别于集合间的定义域箭头 →）。',
    example: 'A ↦ P(A∣B) 表示把每个事件 A 映到它的条件概率值 P(A∣B)。',
    category: 'ops',
    firstSeen: { prob: 'prob-02', logic: 'logic-11' }
  },
  {
    id: 'factorial',
    glyph: 'n!',
    inlineTokens: [],
    name: '阶乘',
    readAs: '读作“n 的阶乘”',
    meaning: '从 1 到 n 的所有正整数连乘：n! = n(n−1)⋯2·1，并规定 0! = 1；表示 n 个不同元素的全排列数。',
    example: '4! = 4 × 3 × 2 × 1 = 24。',
    category: 'ops',
    firstSeen: { prob: 'prob-04', stat: 'stat-18' }
  },
  {
    id: 'comb',
    glyph: 'C(n, k)',
    inlineTokens: [],
    name: '组合数（二项式系数）',
    readAs: '读作“n 选 k”或“C n k”',
    meaning: '从 n 个不同元素中不计顺序选出 k 个子集的方案数，等于 n! / [k!(n−k)!]；在公式中也常竖写为 (n / k)。',
    example: 'C(5, 2) = 5×4 / 2 = 10。',
    category: 'ops',
    firstSeen: { prob: 'prob-04', stat: 'stat-11' }
  },
  {
    id: 'propto',
    glyph: '∝',
    inlineTokens: ['∝'],
    name: '正比于',
    readAs: '读作“正比于”',
    meaning: '左右两边只差一个与当前变量无关的正常数因子；贝叶斯推断中常先写“后验 ∝ 先验 × 似然”，最后统一归一化。',
    example: '若 f(p) ∝ p³(1−p)，说明 f(p) = c · p³(1−p)，常数 c 由总积分为 1 唯一确定。',
    category: 'ops',
    firstSeen: { prob: 'prob-10', stat: 'stat-13' }
  },
  {
    id: 'approx',
    glyph: '≈',
    inlineTokens: ['≈'],
    name: '约等于',
    readAs: '读作“约等于”',
    meaning: '两边在数值或渐近意义下近似相等。',
    example: '1 − (1 − 0.01)¹⁰⁰ ≈ 0.634。',
    category: 'ops',
    firstSeen: { prob: 'prob-02', stat: 'stat-01' }
  },
  {
    id: 'neq',
    glyph: '≠',
    inlineTokens: ['≠'],
    name: '不等于',
    readAs: '读作“不等于”',
    meaning: '左右两边的数值、下标或对象不相同。',
    example: '∑_{i≠j} 表示对所有不相等的下标对 (i, j) 求和。',
    category: 'ops',
    firstSeen: { prob: 'independence', stat: 'stat-03', logic: 'logic-07', dec: 'dec-01' }
  },
  {
    id: 'leq',
    glyph: '≤',
    inlineTokens: ['≤'],
    name: '小于等于',
    readAs: '读作“小于等于”',
    meaning: '左边小于或等于右边。',
    example: '任意事件的概率满足 0 ≤ P(A) ≤ 1。',
    category: 'ops',
    firstSeen: { prob: 'prob-01', stat: 'stat-05' }
  },
  {
    id: 'geq',
    glyph: '≥',
    inlineTokens: ['≥'],
    name: '大于等于',
    readAs: '读作“大于等于”',
    meaning: '左边大于或等于右边。',
    example: '非负性公理要求对任意事件 A 都有 P(A) ≥ 0。',
    category: 'ops',
    firstSeen: { prob: 'prob-01', stat: 'stat-05' }
  },
  {
    id: 'pm',
    glyph: '±',
    inlineTokens: ['±'],
    name: '正负号',
    readAs: '读作“正负”',
    meaning: '同时表示加号与减号两种情形，或表示误差/波动范围。',
    example: 'μ ± 2σ 表示区间 [μ − 2σ, μ + 2σ]。',
    category: 'ops',
    firstSeen: { prob: 'prob-08', stat: 'stat-12' }
  },
  {
    id: 'mp',
    glyph: '∓',
    inlineTokens: ['∓'],
    name: '负正好（与 ± 相反配对）',
    readAs: '读作“负正”',
    meaning: '与同一等式中的 ± 配对使用：当 ± 取“+”时 ∓ 取“−”，当 ± 取“−”时 ∓ 取“+”。',
    example: 'Var(X ± Y) = Var(X) + Var(Y) ± 2Cov(X, Y)；若左边换号则反向联动。',
    category: 'ops',
    firstSeen: { prob: 'prob-11' }
  },
  {
    id: 'defeq',
    glyph: ':=',
    inlineTokens: [':='],
    name: '定义为',
    readAs: '读作“定义为”',
    meaning: '冒号所在的一侧是被新引入的记号，由另一侧的表达式给出定义。',
    example: 'Odds(A) := P(A) / P(Aᶜ)。',
    category: 'ops',
    firstSeen: { logic: 'logic-11', dec: 'dec-06' }
  },
  {
    id: 'gcd',
    glyph: 'gcd',
    inlineTokens: ['gcd'],
    name: '最大公约数',
    readAs: '英文 greatest common divisor 的缩写',
    meaning: '能同时整除集合中所有正整数的最大正整数。',
    example: '马尔可夫链中状态 i 的周期 d(i) = gcd{n ≥ 1 : r_ii(n) > 0}，d(i)=1 表示非周期。',
    category: 'ops',
    firstSeen: { prob: 'prob-16' }
  },
  {
    id: 'much-lt-gt',
    glyph: '≪ / ≫',
    inlineTokens: ['≪', '≫'],
    name: '远小于 / 远大于',
    readAs: '≪ 读作“远小于”，≫ 读作“远大于”',
    meaning: '表示左侧数值比右侧小（或大）一个以上数量级，常用于写明渐近近似或主导项成立的条件。',
    example: '仅当基准发病率 p₀, p₁ ≪ 1（罕见结局）时，优势比 OR 才近似等于相对风险 RR。',
    category: 'ops',
    firstSeen: { stat: 'stat-09', dec: 'dec-09' }
  },

  // ==================== Calculus & Analysis ====================
  {
    id: 'infty',
    glyph: '∞',
    inlineTokens: ['∞'],
    name: '无穷大',
    readAs: '读作“无穷大”',
    meaning: '表示无上界地持续增大；在级数或积分上下限中表示沿无穷多项或整条实轴展开。',
    example: '∫₋∞^∞ f_X(x) dx = 1 表示密度函数在整条实轴下的总面积为 1。',
    category: 'calc',
    firstSeen: { prob: 'prob-01', stat: 'stat-09', dec: 'dec-04' }
  },
  {
    id: 'integral',
    glyph: '∫',
    inlineTokens: ['∫'],
    name: '定积分 / 广义积分',
    readAs: '读作“积分”',
    meaning: '连续模型下“把无限多极窄小条的面积累加起来”的运算，是连续版的求和号 ∑。',
    example: 'P(a ≤ X ≤ b) = ∫_a^b f_X(x) dx。',
    category: 'calc',
    firstSeen: { prob: 'prob-08' }
  },
  {
    id: 'double-integral',
    glyph: '∬',
    inlineTokens: ['∬'],
    name: '二重积分',
    readAs: '读作“二重积分”',
    meaning: '在二维平面区域 B 上对二元函数积分（直观上就是求曲面下方的体积）。',
    example: 'P((X, Y) ∈ B) = ∬_B f_{X,Y}(x, y) dx dy。',
    category: 'calc',
    firstSeen: { prob: 'prob-09' }
  },
  {
    id: 'partial',
    glyph: '∂',
    inlineTokens: ['∂'],
    name: '偏导数符号',
    readAs: '读作“偏（partial）”',
    meaning: '对多变量函数求导时，只让指定变量变化而把其余变量暂时看作常数。',
    example: '联合密度等于联合 CDF 的混合二阶偏导：f_{X,Y}(x, y) = ∂²F_{X,Y} / (∂x ∂y)。',
    category: 'calc',
    firstSeen: { prob: 'prob-09', stat: 'stat-07' }
  },
  {
    id: 'delta-small',
    glyph: 'δ',
    inlineTokens: ['δ'],
    name: '极小步长 / 微小区间宽度',
    readAs: '读作“小写德尔塔（delta）”',
    meaning: '常用来表示趋近于 0 的微小时间步长或小区间宽度。',
    example: 'P(x ≤ X ≤ x + δ) ≈ f_X(x) · δ（当 δ 很小时）。',
    category: 'calc',
    firstSeen: { prob: 'prob-08', stat: 'stat-15', logic: 'logic-24', dec: 'dec-01' }
  },
  {
    id: 'epsilon',
    glyph: 'ε',
    inlineTokens: ['ε'],
    name: '任意小的正数',
    readAs: '读作“艾普西隆（epsilon）”',
    meaning: '数学分析中习惯用 ε > 0 表示可以任意调小的正误差或正阈值。',
    example: '即使给每项分配极小正概率 ε > 0，无穷项之和仍会发散。',
    category: 'calc',
    firstSeen: { prob: 'prob-01', stat: 'stat-08', logic: 'logic-24', dec: 'dec-05' }
  },
  {
    id: 'little-o',
    glyph: 'o(δ)',
    inlineTokens: ['o(δ)'],
    name: '高阶无穷小（小 o 记号）',
    readAs: '读作“δ 的高阶无穷小”或“小 o delta”',
    meaning: '代表当 δ → 0 时，比 δ 更快趋近于 0 的量，严格定义是 lim_{δ→0} o(δ)/δ = 0（例如 δ²）。',
    example: '泊松过程在极短时间 δ 内发生 ≥ 2 次的概率为 o(δ)，小到除以 δ 后依然趋于 0。',
    category: 'calc',
    firstSeen: { prob: 'prob-14' }
  },
  {
    id: 'limit',
    glyph: 'lim',
    inlineTokens: [],
    name: '极限',
    readAs: '读作“……的极限”',
    meaning: '当变量无限逼近某个数或趋向无穷大时，表达式稳定趋近的目标值。',
    example: 'lim_{n→∞} (1 + x/n)ⁿ = eˣ。',
    category: 'calc',
    firstSeen: { prob: 'prob-14', stat: 'stat-12', dec: 'dec-07' }
  },

  // ==================== Processes & Matrices ====================
  {
    id: 'step-super',
    glyph: 'q⁽ⁿ⁾',
    inlineTokens: [],
    name: '带括号步数上标',
    readAs: '读作“第 n 步的分布向量 q”',
    meaning: '给上标加圆括号 (n) 是为了强调它表示“时间步数 / 迭代次数”，而不是 n 次幂，也不是 n 阶导数。',
    example: 'q⁽ⁿ⁾ = q⁽⁰⁾ Pⁿ 表示从初始分布 q⁽⁰⁾ 出发走 n 步后的状态分布。',
    category: 'process',
    firstSeen: { prob: 'prob-16' }
  },
  {
    id: 'stationary-pi',
    glyph: 'π',
    inlineTokens: ['π'],
    name: '圆周率 / 平稳分布向量',
    readAs: '读作“派（pi）”',
    meaning: '在几何与正态密度（L08–L09）中表示圆周率 π ≈ 3.14159；在马尔可夫链（L17）中习惯复用 π = (π₁, π₂, …) 表示满足 πP = π 的长期稳态分布。',
    example: 'L09：布丰投针概率 2l/(πd)；L17：稳态满足 πP = π 且 ∑ π_j = 1。',
    category: 'process',
    firstSeen: { prob: 'prob-08', stat: 'stat-16', dec: 'dec-07' }
  },
  {
    id: 'first-return',
    glyph: 'T_j⁺',
    inlineTokens: [],
    name: '首次返回时间',
    readAs: '读作“状态 j 的首次返回时间”',
    meaning: '从状态 j 出发后，至少走 1 步（上标 + 的含义，排除第 0 步）首次再次回到状态 j 所需的步数。',
    example: '常返链平稳概率满足 π_j = 1 / E[T_j⁺∣X₀ = j]。',
    category: 'process',
    firstSeen: { prob: 'prob-17' }
  },
  {
    id: 'accessible-set',
    glyph: 'A(i)',
    inlineTokens: [],
    name: '可达状态集合',
    readAs: '读作“从状态 i 可达的集合”',
    meaning: '从状态 i 出发，存在有限步 n ≥ 0 使转移概率 r_ij(n) > 0 的所有状态 j 组成的集合。',
    example: '若对所有 j ∈ A(i) 都有 i ∈ A(j)，则状态 i 是常返态。',
    category: 'process',
    firstSeen: { prob: 'prob-16' }
  },

  // ==================== Logic & Quantifiers ====================
  {
    id: 'implies-meta',
    glyph: '⇒',
    inlineTokens: ['⇒'],
    name: '逻辑推出',
    readAs: '读作“推出”或“则必有”',
    meaning: '表示“如果左边条件成立，那么必然可以推导出右边结论成立”。',
    example: 'A ⊆ B ⇒ P(A) ≤ P(B)（若 A 包含于 B，则 A 的概率不超过 B）。',
    category: 'logic',
    firstSeen: { prob: 'prob-01', stat: 'stat-01', logic: 'logic-02', dec: 'dec-02' }
  },
  {
    id: 'reverse-implies',
    glyph: '⇐',
    inlineTokens: ['⇐'],
    name: '反向推出（逆向证明方向）',
    readAs: '读作“由右边推出左边”',
    meaning: '与 ⇒ 方向相反：A ⇐ B 表示“若右边 B 成立则左边 A 成立”；证明双向充要定理（⇔）时常用 (⇒) 与 (⇐) 标明两个方向。',
    example: '证明归谬等价 (Γ ⊢ 𝒜) ⇔ (Γ, ¬𝒜 ⊢ ⊥) 时分别写出 (⇒) 与 (⇐) 两段推导。',
    category: 'logic',
    firstSeen: { logic: 'logic-16' }
  },
  {
    id: 'not-implies',
    glyph: '⇏',
    inlineTokens: ['⇏'],
    name: '不能推出',
    readAs: '读作“推不出”或“不蕴含”',
    meaning: '逻辑推出 ⇒ 的否定，表示左边条件成立不足以保证右边必然成立（存在反例）。',
    example: '统计显著（p < α）⇏ 现实效应重大，也 ⇏ 因果关系成立。',
    category: 'logic',
    firstSeen: { stat: 'stat-15', logic: 'logic-21' }
  },
  {
    id: 'iff',
    glyph: '⇔',
    inlineTokens: ['⇔', '⟺'],
    name: '当且仅当（等价）',
    readAs: '读作“当且仅当”或“等价于”',
    meaning: '左右两边双向互推：左边成立能推出右边，右边成立也能推回左边（充要条件）；长双箭头 ⟺ 与 ⇔ 同义。',
    example: 'Y_k ≤ n ⇔ S_n ≥ k；逻辑回归中 ln[p/(1−p)] = η ⇔ p = 1/(1 + e^(−η))。',
    category: 'logic',
    firstSeen: { prob: 'prob-13', stat: 'stat-09', logic: 'logic-02', dec: 'dec-03' }
  },
  {
    id: 'forall',
    glyph: '∀',
    inlineTokens: ['∀'],
    name: '全称量词',
    readAs: '读作“对任意”或“对所有”',
    meaning: '表示后面的断言对指定论域或范围内的每一个对象无一例外都成立（倒写的 A，源自 All）。',
    example: '∀(x, y) ∈ ℝ²；一阶逻辑中 ∀x(Fx → Gx) 表示“所有 F 都是 G”。',
    category: 'logic',
    firstSeen: { prob: 'prob-07', logic: 'logic-22', dec: 'dec-02' }
  },
  {
    id: 'exists',
    glyph: '∃',
    inlineTokens: ['∃'],
    name: '存在量词',
    readAs: '读作“存在（至少一个）”',
    meaning: '表示指定论域或范围内至少能找到一个对象使后面的性质成立（反写的 E，源自 Exists）。',
    example: '∃x(Fx ∧ Gx) 表示“存在至少一个对象既是 F 又是 G”。',
    category: 'logic',
    firstSeen: { logic: 'logic-22', dec: 'dec-05' }
  },
  {
    id: 'exists-unique',
    glyph: '∃!',
    inlineTokens: ['∃!'],
    name: '唯一存在量词',
    readAs: '读作“存在且仅存在唯一一个”',
    meaning: '“至少有一个且至多有一个”的紧凑缩写：∃!x Fx ⇔ ∃x(Fx ∧ ∀y(Fy → y = x))，广泛用于同一性与确定摹状词分析。',
    example: '∃!x(Kx ∧ Bx) 表示“恰有一位现任国王，且他是秃头”。',
    category: 'logic',
    firstSeen: { logic: 'logic-25' }
  },
  {
    id: 'arrow',
    glyph: '→',
    inlineTokens: ['→'],
    name: '映射 / 趋近 / 状态可达 / 蕴含',
    readAs: '依语境读作“映射到 / 趋近于 / 可达 / 蕴含”',
    meaning: '多场景箭头：函数中 X: Ω → ℝ 表定义域到值域；极限中 δ → 0 表趋近；马尔可夫链中 i → j 表一步或多步可达；逻辑中 A → B 表“若 A 则 B”。',
    example: 'X: Ω → ℝ（函数映射）；δ → 0（极限趋近）；i → j（状态图有向边）。',
    category: 'logic',
    firstSeen: { prob: 'prob-05', stat: 'stat-02', logic: 'logic-05', dec: 'dec-01' }
  },
  {
    id: 'biconditional',
    glyph: '↔',
    inlineTokens: ['↔'],
    name: '双向箭头（互通 / 双条件）',
    readAs: '马尔可夫链中读作“互相可达”，逻辑中读作“当且仅当”',
    meaning: '马尔可夫链中 i ↔ j 表示 i 可达 j 且 j 也可达 i（属于同一互通类）；逻辑中表示语句双条件连接词。',
    example: '若所有状态都满足 i ↔ j，则马尔可夫链不可约。',
    category: 'logic',
    firstSeen: { prob: 'prob-16', logic: 'logic-05' }
  },
  {
    id: 'indep-or-bottom',
    glyph: '⊥',
    inlineTokens: ['⊥'],
    name: '矛盾 / 相互独立 / 正交',
    readAs: '逻辑中读作“矛盾（假）”，概率中读作“独立于”，线性回归与几何中读作“正交/垂直”',
    meaning: '在形式逻辑（Ch.03 / Ch.16）中表示永假矛盾符号；在概率论（L15）中 X ⊥ Y 表示相互独立；在统计学线性回归（Ch.07）中 e ⊥ x 表示残差向量与预测向量正交。',
    example: '逻辑：𝒜, ¬𝒜 ⊢ ⊥；概率：Pois(pλ) ⊥ Pois((1−p)λ)；回归：e ⊥ x。',
    category: 'logic',
    firstSeen: { prob: 'prob-15', stat: 'stat-07', logic: 'logic-03', dec: 'dec-06' }
  },
  {
    id: 'not',
    glyph: '¬',
    inlineTokens: ['¬'],
    name: '逻辑否定',
    readAs: '读作“非”',
    meaning: '反转命题的真假值：A 为真则 ¬A 为假，A 为假则 ¬A 为真。',
    example: '¬(A ∧ B) 表示“A 和 B 不同时成立”。',
    category: 'logic',
    firstSeen: { logic: 'logic-05', dec: 'dec-06' }
  },
  {
    id: 'and',
    glyph: '∧',
    inlineTokens: ['∧'],
    name: '逻辑合取',
    readAs: '读作“且”',
    meaning: '只有当左右两个命题同时为真时，A ∧ B 才为真。',
    example: 'A ∧ B 对应集合中的交集 A ∩ B。',
    category: 'logic',
    firstSeen: { stat: 'stat-03', logic: 'logic-05', dec: 'dec-04' }
  },
  {
    id: 'big-conj',
    glyph: '⋀',
    inlineTokens: ['⋀'],
    name: '多语句合取（大合取）',
    readAs: '读作“全部前提的合取”',
    meaning: '把有限前提集 Γ = {P₁, …, Pₙ} 中所有语句用“且 ∧”连成一条长合取句 P₁ ∧ … ∧ Pₙ 的简写。',
    example: '语义演绎定理：(Γ ⊨ 𝒞) ⇔ (⊨ ⋀Γ → 𝒞)。',
    category: 'logic',
    firstSeen: { logic: 'logic-12' }
  },
  {
    id: 'or',
    glyph: '∨',
    inlineTokens: ['∨'],
    name: '逻辑析取',
    readAs: '读作“或”',
    meaning: '只要左右命题至少有一个为真，A ∨ B 就为真（包含式“或”）。',
    example: 'A ∨ B 对应集合中的并集 A ∪ B。',
    category: 'logic',
    firstSeen: { logic: 'logic-05', dec: 'dec-06' }
  },
  {
    id: 'sheffer-nand',
    glyph: '↑',
    inlineTokens: ['↑'],
    name: '与非算子（Sheffer 竖杠 / NAND）',
    readAs: '读作“与非（NAND）”',
    meaning: '定义为 A ↑ B := ¬(A ∧ B)，仅当 A、B 同真时为假；单凭这一个联结词即可表达全部真值函项（功能完备）。',
    example: '¬A ⇔ (A ↑ A)，A ∧ B ⇔ (A ↑ B) ↑ (A ↑ B)。',
    category: 'logic',
    firstSeen: { logic: 'logic-11' }
  },
  {
    id: 'metavar',
    glyph: '𝒜, ℬ, 𝒞',
    inlineTokens: ['𝒜', 'ℬ', '𝒞', '𝒟', '𝒳'],
    name: '元语言语句变元（花体字母）',
    readAs: '读作“元变元 A / B / C（任意语句）”',
    meaning: 'forall x 专用的花体字母，属于谈论逻辑语言本身的“元语言”，可代指任意简单或复杂的合式语句（区别于对象语言中的具体原子句 A, B, C）。',
    example: '规则 𝒜, 𝒜 → ℬ ⊢ ℬ 对任意复杂语句 𝒜、ℬ 一律适用。',
    category: 'logic',
    firstSeen: { logic: 'logic-06' }
  },
  {
    id: 'formal-lang',
    glyph: 'ℒ',
    inlineTokens: ['ℒ'],
    name: '形式语言 / 命题代数',
    readAs: '读作“花体 L（语言 / 命题代数）”',
    meaning: '指在给定逻辑联结词（¬, ∧, ∨）下封闭的全部语句或事件构成的代数集合，作为概率函数 P: ℒ → ℝ 的定义域。',
    example: '设 ℒ 为命题布尔代数，则概率函数是从 ℒ 映射到实数集 ℝ 的函数。',
    category: 'logic',
    firstSeen: { dec: 'dec-06' }
  },
  {
    id: 'gamma-set',
    glyph: 'Γ',
    inlineTokens: ['Γ'],
    name: '前提语句集合（Gamma）',
    readAs: '读作“伽马（Gamma）”',
    meaning: '逻辑学元语言中习惯用大写希腊字母 Γ（有时并列用 Δ）代表由零条、有限条或无穷条前提语句组成的集合。',
    example: 'Γ ⊨ 𝒞 表示前提集 Γ 语义蕴含结论 𝒞；Γ ∪ {¬𝒞} 表示将结论否定并入前提集。',
    category: 'logic',
    firstSeen: { logic: 'logic-03' }
  },
  {
    id: 'therefore',
    glyph: '∴',
    inlineTokens: ['∴'],
    name: '因此',
    readAs: '读作“因此 / 所以”',
    meaning: '标示前面若干前提所推出的结论。',
    example: 'P₁, P₂ ∴ C。',
    category: 'logic',
    firstSeen: { logic: 'logic-01' }
  },
  {
    id: 'entails',
    glyph: '⊨',
    inlineTokens: ['⊨'],
    name: '语义蕴含（双旋转门）',
    readAs: '读作“语义蕴含”或“逻辑推出”',
    meaning: '左边前提全真的每一种真值赋值（或模型解释）下，右边结论都必然为真；左侧为空的 ⊨ 𝒜 表示 𝒜 是永真重言式。',
    example: 'A, A → B ⊨ B；⊨ A ∨ ¬A。',
    category: 'logic',
    firstSeen: { logic: 'logic-12', dec: 'dec-06' }
  },
  {
    id: 'not-entails',
    glyph: '⊭',
    inlineTokens: ['⊭'],
    name: '不语义蕴含（存在反例）',
    readAs: '读作“不语义蕴含”',
    meaning: '语义蕴含 ⊨ 的否定：存在至少一种赋值或解释令全部前提为真而结论为假（即论证无效）。',
    example: 'A → B, B ⊭ A（取 A=F, B=T 为反例）；∀x∃y Rxy ⊭ ∃y∀x Rxy。',
    category: 'logic',
    firstSeen: { logic: 'logic-04' }
  },
  {
    id: 'proves',
    glyph: '⊢',
    inlineTokens: ['⊢'],
    name: '语法可证（单旋转门）',
    readAs: '读作“可推导出”或“可证”',
    meaning: '在自然演绎规则系统内，可由左边前提经有限步合法 Fitch 推导得出右边结论（纯符号推演，不依赖真值表）；左侧为空的 ⊢ 𝒜 表示 𝒜 是系统定理。',
    example: 'A ∧ B ⊢ A；⊢ A ∨ ¬A（零前提定理）。',
    category: 'logic',
    firstSeen: { logic: 'logic-15' }
  },
  {
    id: 'not-proves',
    glyph: '⊬',
    inlineTokens: ['⊬'],
    name: '不可语法推导',
    readAs: '读作“不可推导出”',
    meaning: '语法可证 ⊢ 的否定：在当前证明系统内不存在任何有限步合法证明能由左边前提推得右边结论。',
    example: '可靠性逆否式：Γ ⊭ 𝒜 ⇒ Γ ⊬ 𝒜（一条语义反例即彻底排除一切 Fitch 证明）。',
    category: 'logic',
    firstSeen: { logic: 'logic-18' }
  },
  {
    id: 'interderivable',
    glyph: '⊣⊢',
    inlineTokens: ['⊣⊢', '⇄'],
    name: '语法可互推（证明等价）',
    readAs: '读作“互相可推导”或“证明等价”',
    meaning: '两个语句在自然演绎系统中双向可证，即同时满足 𝒜 ⊢ ℬ 与 ℬ ⊢ 𝒜。',
    example: '德摩根互推规则：¬(𝒜 ∧ ℬ) ⊣⊢ ¬𝒜 ∨ ¬ℬ。',
    category: 'logic',
    firstSeen: { logic: 'logic-18' }
  },
  {
    id: 'subproof-leads',
    glyph: '⇝',
    inlineTokens: ['⇝'],
    name: '子证明推导链',
    readAs: '读作“在子证明中推导出”',
    meaning: '自然演绎规则速记中，[𝒜 ⇝ ℬ] 表示“假设 𝒜 开启子证明，在子证明内合法推得 ℬ”。',
    example: '条件引入 →I：[𝒜 ⇝ ℬ] ⊢ 𝒜 → ℬ；间接证明 IP：[¬𝒜 ⇝ ⊥] ⊢ 𝒜。',
    category: 'logic',
    firstSeen: { logic: 'logic-16' }
  },
  {
    id: 'equiv-meta',
    glyph: '≡ / ≢',
    inlineTokens: ['≡', '≢', '⇎'],
    name: '逻辑等价 / 不等价',
    readAs: '≡ 读作“等价于 / 恒等于”，≢ 与 ⇎ 读作“不等价于”',
    meaning: '元语言中表示两个公式或公理系统完全等价（≢ 与 ⇎ 表示存在赋值使其真值不同）；Ch.26 中 ≡_α 特指仅差约束变元安全重命名的 α-等价。',
    example: '∀x(Fx → Gx) ≢ ∀x(Fx ∧ Gx)；∀x Fx ≡_α ∀y Fy。',
    category: 'logic',
    firstSeen: { logic: 'logic-07' }
  },
  {
    id: 'top',
    glyph: '⊤',
    inlineTokens: ['⊤'],
    name: '永真式',
    readAs: '读作“永真”',
    meaning: '在一切可能情形下恒为真的逻辑常量（与矛盾 ⊥ 相对）。',
    example: '任意概率函数都满足 P(⊤) = 1。',
    category: 'logic',
    firstSeen: { dec: 'dec-06' }
  },
  {
    id: 'qed',
    glyph: '∎',
    inlineTokens: ['∎'],
    name: '证毕符号',
    readAs: '读作“证毕（Q.E.D.）”',
    meaning: '放在数学证明的最后一行末尾，标志着严格推导已经完整结束。',
    example: '由此得 P(Aᶜ) = 1 − P(A)。∎',
    category: 'logic',
    firstSeen: { prob: 'prob-01', stat: 'stat-01', logic: 'logic-01', dec: 'dec-01' }
  },

  // ==================== Statistics & Estimation ====================
  {
    id: 'hat-est',
    glyph: 'p̂ / ŷ / β̂',
    inlineTokens: [],
    name: '估计量 / 预测值（帽子记号）',
    readAs: '读作“……帽（hat）”',
    meaning: '字母头顶加尖帽 ^ 表示由观测样本算出的统计估计值或模型预测值，以严格区分于未知总体真值（如 p̂ 对应 p，ŷ 对应 y，β̂ 对应 β）。',
    example: '样本比例 p̂ = k/n；回归预测值 ŷ = b₀ + b₁x；布丰投针中 π̂ 表圆周率估计值。',
    category: 'stat',
    firstSeen: { prob: 'prob-09', stat: 'stat-01' }
  },
  {
    id: 'xbar',
    glyph: 'x̄ / X̄ / ȳ',
    inlineTokens: [],
    name: '样本均值 / 汇总平均（横杠记号）',
    readAs: '读作“x bar（样本均值）”',
    meaning: '字母上方加横线表示观测值的算术平均 (x₁ + … + xₙ)/n（如 x̄, ȳ, X̄），或加权汇总率 R̄、基准均值 p̄。',
    example: '样本回归直线必过样本均值点 (x̄, ȳ)；样本量 n 增大时 X̄ 趋向总体均值 μ。',
    category: 'stat',
    firstSeen: { stat: 'stat-02' }
  },
  {
    id: 'delta-diff',
    glyph: 'Δ',
    inlineTokens: ['Δ'],
    name: '差值 / 改变量（Delta）',
    readAs: '读作“大写德尔塔（Delta）”',
    meaning: '统计学与决策理论中表示两个量之差或变化幅度（如两组比例差 Δp̂ = p̂₁ − p̂₂、单点扰动 Δ、最小可检提升 MDE）；在逻辑学 Ch.19 中可与 Γ 并列表示另一组前提语句集。',
    example: '临床试验风险差 Δp̂ = p̂_处理 − p̂_对照；A/B 实验待检提升 Δ = |p₁ − p₂|。',
    category: 'stat',
    firstSeen: { stat: 'stat-01', logic: 'logic-19', dec: 'dec-08' }
  },
  {
    id: 'order-stat',
    glyph: 'x₍ᵢ₎',
    inlineTokens: [],
    name: '次序统计量（括号下标）',
    readAs: '读作“排序后的第 i 小观测值”',
    meaning: '把样本按从小到大排好序后的第 i 项：x₍₁₎ ≤ x₍₂₎ ≤ … ≤ x₍ₙ₎；给下标加括号是为了与原始采集顺序 x₁, …, xₙ 区分。',
    example: '中位数取决于排序中间项；多重检验 BH 流程将 p 值从小到大记为 p₍₁₎ ≤ … ≤ p₍ₘ₎。',
    category: 'stat',
    firstSeen: { stat: 'stat-05' }
  },
  {
    id: 'r-squared',
    glyph: 'R²',
    inlineTokens: ['R²'],
    name: '决定系数（拟合优度）',
    readAs: '读作“R 平方（R-squared）”',
    meaning: '线性回归模型所解释的响应变量总方差占比：R² = 1 − SSE/SST ∈ [0, 1]（一元回归中等于相关系数平方 r²）；多元回归改用调整决定系数 R²_adj 惩罚冗余特征。',
    example: 'R² = 0.64 表示自变量线性解释了因变量 64% 的变异。',
    category: 'stat',
    firstSeen: { stat: 'stat-07' }
  },
  {
    id: 'se-stat',
    glyph: 'SE',
    inlineTokens: [],
    name: '标准误（Standard Error）',
    readAs: '英文 Standard Error 的缩写，读作“标准误”',
    meaning: '抽样分布的标准差，度量样本统计量（如 x̄、p̂、b₁）在反复随机抽样间的典型波动大小，通常按 1/√n 随样本量缩小。',
    example: '单比例标准误 SE = √[p(1−p)/n]；近似 95% 置信区间写作 点估计 ± 1.96 × SE。',
    category: 'stat',
    firstSeen: { stat: 'stat-02' }
  },
  {
    id: 'df-stat',
    glyph: 'df',
    inlineTokens: [],
    name: '自由度（Degrees of Freedom）',
    readAs: '英文 degrees of freedom 的缩写，读作“自由度”',
    meaning: '在满足给定统计约束（如样本均值固定或列联表边际固定）后，可自由独立变动的维度数，决定 t 分布与 χ² 分布的精确形态。',
    example: 'r × c 独立性卡方检验 df = (r − 1)(c − 1)；一元线性回归残差 df = n − 2。',
    category: 'stat',
    firstSeen: { stat: 'stat-05' }
  },
  {
    id: 'null-hyp',
    glyph: 'H₀ / H_A',
    inlineTokens: ['H₀'],
    name: '原假设与备择假设',
    readAs: 'H₀ 读作“H 零（原假设）”，H_A 读作“H A（备择假设）”',
    meaning: '假设检验的对立命题对：H₀ 代表“无差异、无效应或基线基准”的待检默认立场；H_A（他书也记作 H₁）代表希望用数据证实的新效应主张。',
    example: 'H₀: p₁ = p₂（两组转化率无差异）vs. H_A: p₁ ≠ p₂（双侧检验）。',
    category: 'stat',
    firstSeen: { stat: 'stat-11' }
  },
  {
    id: 'alpha',
    glyph: 'α',
    inlineTokens: ['α'],
    name: '显著性水平 / 乐观系数 / Beta 参数',
    readAs: '读作“阿尔法（alpha）”',
    meaning: '统计检验中预先设定的第一类错误率上限（常取 α = 0.05），也是 Beta(α, β) 分布的第一参数；决策理论 Hurwicz 准则复用 α ∈ [0, 1] 表乐观系数；逻辑学中 α-等价指约束变元重命名。',
    example: 'p < α 拒绝 H₀；Hurwicz 得分 = α·max + (1−α)·min。',
    category: 'stat',
    firstSeen: { stat: 'stat-11', logic: 'logic-22', dec: 'dec-02' }
  },
  {
    id: 'beta',
    glyph: 'β',
    inlineTokens: ['β'],
    name: '总体回归系数 / 第二类错误率',
    readAs: '读作“贝塔（beta）”',
    meaning: '回归分析（Ch.08）中 β₀, β₁, …, βₖ 表示未知总体截距与斜率（样本估计写作 bⱼ 或 β̂ⱼ）；假设检验（Ch.14）中复用 β 表示漏报真效应的第二类错误率（功效 Power = 1 − β）；亦作 Beta(α, β) 第二参数。',
    example: '回归模型 y = β₀ + β₁x + ε；统计功效 80% 对应 β = 0.20。',
    category: 'stat',
    firstSeen: { stat: 'stat-08', dec: 'dec-02' }
  },
  {
    id: 'eta',
    glyph: 'η',
    inlineTokens: ['η'],
    name: '线性预测子 / 信息效率',
    readAs: '读作“伊塔（eta）”',
    meaning: '逻辑回归（Ch.09）中记 η = b₀ + ∑ bⱼxⱼ 为对数优势（Logit）对应的线性预测子；决策理论（Ch.08）中复用 η = EVSI / EVPI 表示样本信息效率。',
    example: 'ln[p̂ / (1 − p̂)] = η ⇔ p̂ = 1 / (1 + e^(−η))。',
    category: 'stat',
    firstSeen: { stat: 'stat-09', dec: 'dec-08' }
  },
  {
    id: 'tilde-center',
    glyph: 'X̃ / x̃',
    inlineTokens: [],
    name: '去均值 / 残差化变量（波浪帽）',
    readAs: '读作“X tilde”',
    meaning: '概率论中表示中心化（去均值）变量 X̃ = X − E[X]；多元回归 FWL 定理（Ch.08）中表示把变量对其他自变量回归后取出的净残差 x̃ⱼ, ỹ。',
    example: 'Cov(X, Y) = E[X̃ Ỹ]；偏斜率等于残差 ỹ 对残差 x̃ⱼ 的一元回归斜率。',
    category: 'stat',
    firstSeen: { prob: 'prob-07', stat: 'stat-08' }
  },
  {
    id: 'chi-square',
    glyph: 'χ²',
    inlineTokens: ['χ²', 'χ'],
    name: '卡方统计量与卡方分布',
    readAs: '读作“卡方（chi-square）”',
    meaning: '自由度为 k 的卡方分布 χ²_k 是 k 个独立标准正态变量平方和的分布；列联表检验中卡方统计量 χ² = ∑ (O − E)² / E 汇总各格观测频数与期望频数的标准化偏离。',
    example: '若 X ~ N(0,1) 则 X² ~ χ²₁；2×2 列联表的 χ² 恒等于双比例 z 统计量的平方 Z²。',
    category: 'stat',
    firstSeen: { prob: 'prob-10', stat: 'stat-18' }
  },
  {
    id: 'conv-dist',
    glyph: '→ᵈ',
    inlineTokens: ['→ᵈ'],
    name: '依分布收敛',
    readAs: '读作“依分布收敛于”',
    meaning: '当样本量 n → ∞ 时，随机变量序列的累积分布函数逐点逼近目标分布的 CDF。',
    example: '中心极限定理写作标准化和 Zₙ →ᵈ N(0, 1)。',
    category: 'stat',
    firstSeen: { stat: 'stat-13' }
  },

  // ==================== Decision & Preference ====================
  {
    id: 'strict-pref',
    glyph: '≻',
    inlineTokens: ['≻'],
    name: '严格偏好',
    readAs: '读作“严格偏好于”',
    meaning: '决策理论中 A ≻ B 表示决策者严格更喜欢选项 A 而非 B。',
    example: '若同时出现 A ≻ B ≻ C ≻ A，则违反传递性（可能被构造“抽水泵”循环套利）。',
    category: 'dec',
    firstSeen: { dec: 'dec-01' }
  },
  {
    id: 'strict-less-pref',
    glyph: '≺',
    inlineTokens: ['≺'],
    name: '严格劣于',
    readAs: '读作“严格不如 / 严格劣于”',
    meaning: '严格偏好 ≻ 的反方向记号：A ≺ B 等价于 B ≻ A，表示决策者严格更偏好 B 而非 A。',
    example: '标定中间结果时写 x_min ≺ x ≺ x_max。',
    category: 'dec',
    firstSeen: { dec: 'dec-05' }
  },
  {
    id: 'weak-pref',
    glyph: '≽',
    inlineTokens: ['≽'],
    name: '弱偏好',
    readAs: '读作“至少同样偏好于”',
    meaning: 'A ≽ B 表示决策者认为 A 至少和 B 一样好（严格偏好或无差异）。',
    example: '理性偏好公理通常直接建立在弱偏好关系 ≽ 之上。',
    category: 'dec',
    firstSeen: { dec: 'dec-05' }
  },
  {
    id: 'indiff',
    glyph: '∼',
    inlineTokens: ['∼'],
    name: '无差异',
    readAs: '读作“无差异于”',
    meaning: '决策理论中 A ∼ B 表示决策者对 A 与 B 的满意程度完全相同（即 A ≽ B 且 B ≽ A）。注：概率统计中的“服从分布”请用半角波浪号 ~ 区分。',
    example: '确定性等价 CE 满足：稳拿 CE 现金 ∼ 参与该风险彩票。',
    category: 'dec',
    firstSeen: { dec: 'dec-05' }
  },
  {
    id: 'tree-nodes',
    glyph: '□ / ○ / △',
    inlineTokens: [],
    name: '决策树三类节点',
    readAs: '方块 □ 为决策节点，圆圈 ○ 为机会节点，三角 △ 为终点节点',
    meaning: '序贯决策树标准图形记号：方块 □ 处由决策者自主择优，圆圈 ○ 处由自然按概率展开，三角 △ 处标出最终收益或效用。',
    example: '逆向归纳法在 ○ 处求期望、在 □ 处取最大值。',
    category: 'dec',
    firstSeen: { dec: 'dec-02' }
  },
  {
    id: 'causal-arrow',
    glyph: '←',
    inlineTokens: ['←'],
    name: '反向因果箭头（DAG 有向边）',
    readAs: '读作“由……因果导致”（箭头指向结果）',
    meaning: '在有向无环图（DAG）中箭头从原因指向结果：X ← Z → Y 为混杂叉（Z 同致 X 与 Y），X → Z ← Y 为碰撞点（X 与 Y 同致 Z）。',
    example: '假想吸烟基因病变模型 S ← G → C 中，基因 G 是吸烟 S 与癌症 C 的共同混杂原因。',
    category: 'dec',
    firstSeen: { stat: 'stat-03', dec: 'dec-09' }
  },
  {
    id: 'counterfactual',
    glyph: '□→',
    inlineTokens: ['□→'],
    name: '反事实条件句（Stalnaker–Lewis 算子）',
    readAs: '读作“若采取行动……就会因果导致……”',
    meaning: '因果决策论（Ch.09）中 a □→ s 表示“如果我实施行动 a，世界状态 s 就会因果地出现”，用于区分真实因果效力与纯统计相关的条件概率 P(s ∣ a)。',
    example: 'EU_CDT(a) = ∑ P(a □→ s) u(a, s)。',
    category: 'dec',
    firstSeen: { dec: 'dec-09' }
  },
  {
    id: 'do-op',
    glyph: 'do(a)',
    inlineTokens: [],
    name: '因果干预算子（Pearl do-演算）',
    readAs: '读作“干预设定为 a（do a）”',
    meaning: 'Judea Pearl 因果推断核心记号：P(s ∣ do(a)) 表示通过外部手术干预强制把行动定为 a（切除一切指向 a 的混杂入边）后状态 s 的概率，区别于观测条件概率 P(s ∣ a)。',
    example: '在混杂叉 S ← G → C 中，观测 P(C ∣ S) 偏高，而干预 P(C ∣ do(S)) = P(C)。',
    category: 'dec',
    firstSeen: { dec: 'dec-09' }
  },
  {
    id: 'conv-prob',
    glyph: '→ᵖ',
    inlineTokens: ['→ᵖ'],
    name: '依概率收敛',
    readAs: '读作“依概率收敛于”',
    meaning: '对任意给定容差 ε > 0，随机变量序列偏离极限超过 ε 的概率随样本量 n → ∞ 趋近于 0：lim P(|Yₙ − a| ≥ ε) = 0。',
    example: '弱大数定律写作样本均值 Mₙ →ᵖ μ。',
    category: 'stat',
    firstSeen: { prob: 'prob-19' }
  },
  {
    id: 'modal-box',
    glyph: '□',
    inlineTokens: ['□'],
    name: '必然模态算子（Box）',
    readAs: '读作“必然……（在认知/道义逻辑中亦可读作知道/应当）”',
    meaning: '模态逻辑一元内涵算子：在 Kripke 可能世界语义中，ℳ, w ⊨ □𝒜 当且仅当从世界 w 可达的一切可能世界 v 均满足 𝒜。',
    example: '公理 T：□𝒜 → 𝒜（必然为真者在现实必真）；对偶 ◇𝒜 ⇔ ¬□¬𝒜。',
    category: 'logic',
    firstSeen: { logic: 'logic-40' }
  },
  {
    id: 'modal-diamond',
    glyph: '◇',
    inlineTokens: ['◇'],
    name: '可能模态算子（Diamond）',
    readAs: '读作“可能……（亦可读作相容/允许）”',
    meaning: '必然算子 □ 的对偶算子（◇𝒜 ⇔ ¬□¬𝒜）：在 Kripke 语义中，ℳ, w ⊨ ◇𝒜 当且仅当存在至少一个从 w 可达的可能世界 v 满足 𝒜。',
    example: '公理 5（负内省）：◇𝒜 → □◇𝒜。',
    category: 'logic',
    firstSeen: { logic: 'logic-40' }
  },
  {
    id: 'interp-I',
    glyph: 'ℐ',
    inlineTokens: ['ℐ'],
    name: '一阶外延解释（模型结构）',
    readAs: '读作“花体 I（解释 / 模型）”',
    meaning: '一阶逻辑模型论中指由非空论域 𝒟、常元指称 cᴵ ∈ 𝒟 与谓词外延集合 Pᴵ ⊆ 𝒟ⁿ 构成的数学解释结构 ℐ = ⟨𝒟, ·ᴵ⟩。',
    example: '塔斯基满足关系写作 ℐ, g ⊨ 𝒜；一阶有效 ⊨ 𝒜 表示对一切 ℐ 皆有 ℐ ⊨ 𝒜。',
    category: 'logic',
    firstSeen: { logic: 'logic-29' }
  }
]

export const SYMBOL_BY_ID = Object.fromEntries(SYMBOLS.map(s => [s.id, s]))

// Fast token -> symbolId lookup for unambiguous inline text / MathML symbols
export const INLINE_SYMBOL_MAP = {}
for (const sym of SYMBOLS) {
  for (const tok of sym.inlineTokens || []) {
    INLINE_SYMBOL_MAP[tok] = sym.id
  }
}

// Per-chapter ordered new / noteworthy symbol cards + optional context-specific reuse alerts
// Each entry is either a symbolId string or { id, badge?, contextNote? }.
export const CHAPTER_SYMBOLS = {
  'prob-01': [
    'sample-space', 'outcome', 'in', 'subset', 'empty-set',
    'union', 'intersection', 'complement', 'set-diff', 'set-builder',
    'cartesian', 'cardinality', 'big-union', 'sum', 'implies-meta',
    'naturals', 'rationals', 'epsilon', 'qed'
  ],
  'prob-02': [
    'cond-bar', 'mapsto', 'approx',
    { id: 'proper-subset', badge: '他书记号差异', contextNote: '本节随附的 MIT 18.05 原版补充讲义用 ⊂ 表示普通子集，与主讲义中的 ⊆ 含义一致。' }
  ],
  'independence': [
    'big-intersection', 'prod', 'neq'
  ],
  'prob-04': [
    'factorial', 'comb'
  ],
  'prob-05': [
    'reals',
    { id: 'arrow', badge: '本节用法', contextNote: '在 X: Ω → ℝ 中表示“从样本空间到实数集的函数映射”。' },
    'distributed-as', 'expectation', 'variance', 'sigma', 'mu'
  ],
  'prob-06': [
    'lambda',
    { id: 'intersection', badge: '简写约定', contextNote: '多随机变量中常用逗号 P(X=x, Y=y) 简写交集事件 {X=x} ∩ {Y=y}。' }
  ],
  'prob-07': [
    'forall', 'iid', 'tilde-center',
    { id: 'reals', badge: '二维扩展', contextNote: 'ℝ² 表示二维实平面，即所有实数有序对 (x, y) 构成的集合。' }
  ],
  'prob-08': [
    'integral', 'infty', 'delta-small', 'phi-cdf', 'pm',
    { id: 'stationary-pi', badge: '本节用法', contextNote: '本节正态密度中的 π 指圆周率 π ≈ 3.14159。' }
  ],
  'prob-09': [
    'double-integral', 'partial', 'indicator', 'theta', 'hat-est'
  ],
  'prob-10': [
    'propto', 'chi-square',
    { id: 'cardinality', badge: '本节用法', contextNote: '在变量变换公式 f_Y(y) = f_X(h(y)) |dh/dy| 中，竖线表示导数的绝对值而非集合元素个数。' }
  ],
  'prob-11': [
    'covariance', 'rho', 'mp'
  ],
  'prob-12': [
    { id: 'hat-est', badge: '本节用法', contextNote: '本节中 X̂ 与 g*(Y) 表示基于观测 Y 对未知量 X 的最优估计/预测。' }
  ],
  'prob-13': [
    'iff'
  ],
  'prob-14': [
    'little-o', 'limit', 'tau'
  ],
  'prob-15': [
    { id: 'indep-or-bottom', badge: '本节用法', contextNote: '在概率论中 X ⊥ Y 表示两个随机变量或随机过程相互独立（区别于几何垂直与逻辑矛盾）。' }
  ],
  'prob-16': [
    'step-super', 'gcd', 'accessible-set',
    { id: 'arrow', badge: '本节复用', contextNote: '状态图中 i → j 表示从状态 i 出发经有限步以正概率可达状态 j。' },
    { id: 'biconditional', badge: '本节复用', contextNote: '状态图中 i ↔ j 表示 i 与 j 互相可达（属于同一互通类）。' }
  ],
  'prob-17': [
    'first-return',
    { id: 'stationary-pi', badge: '符号复用提醒', contextNote: '本节 π = (π₁, π₂, …) 表示平稳分布向量（满足 πP = π），不是圆周率 3.14159！' },
    { id: 'rho', badge: '符号复用提醒', contextNote: '生灭链中习惯用 ρ = b/d 表示出生/死亡负载比，不是第 11 讲的皮尔逊相关系数！' }
  ],

  // ==================== Statistics (Ch.01–Ch.18) ====================
  'stat-01': [
    'hat-est', 'delta-diff', 'approx', 'implies-meta',
    { id: 'cartesian', badge: '本节用法', contextNote: 'n × p 数据矩阵中，× 表示“n 行（观测单元）乘以 p 列（变量）”的维度记号。' },
    'qed'
  ],
  'stat-02': [
    'mu', 'xbar', 'expectation', 'variance', 'se-stat',
    { id: 'hat-est', badge: '本节用法', contextNote: 'μ̂ 表示基于样本对未知总体均值 μ 的加权估计量（与固定未知真值 μ 严格区分）。' },
    { id: 'arrow', badge: '符号复用提醒', contextNote: '在因果图（DAG）中如“日晒 → 皮肤癌”表示有向因果箭头（从原因指向结果），区别于函数映射或趋近极限。' }
  ],
  'stat-03': [
    { id: 'causal-arrow', badge: '本节用法', contextNote: '反向因果箭头 ← 用于表示 DAG 有向边：混杂叉 X ← Z → Y 须分层控制，碰撞点 X → Z ← Y 绝不可按 Z 筛选。' },
    { id: 'arrow', badge: '本节用法', contextNote: '与 ← 共同刻画因果图方向：中介链 X → Z → Y 中 Z 是处理后因果通路，分层会截断真实效应，应看汇总。' },
    { id: 'xbar', badge: '本节用法', contextNote: 'R̄_A、R̄_B 用横杠表示跨分层按样本权重加权汇总后的总体成功率。' },
    'neq'
  ],
  'stat-04': [
    { id: 'cond-bar', badge: '本节用法', contextNote: '列联表中行比例 P̂(列 j ∣ 行 i) 与列比例 P̂(行 i ∣ 列 j) 是方向相反的条件比例，切勿颠倒竖线左右的条件基准！' },
    { id: 'hat-est', badge: '本节用法', contextNote: 'P̂(· ∣ ·) 加帽表示由样本列联表频数算出的经验条件比例。' }
  ],
  'stat-05': [
    'order-stat', 'sum', 'sigma', 'df-stat', 'leq',
    'geq',
    { id: 'cardinality', badge: '本节用法', contextNote: '在绝对误差和 ∑|xᵢ − c| 中，竖线表示实数绝对值（样本中位数唯一最小化该目标），而非集合元素个数。' }
  ],
  'stat-06': [
    'in',
    { id: 'approx', badge: '本节用法', contextNote: 'Tufte 图形诚实标准要求谎言因子 Lie Factor ≈ 1（通常落在 [0.95, 1.05] 区间内）。' }
  ],
  'stat-07': [
    'r-squared', 'partial',
    { id: 'indep-or-bottom', badge: '符号复用提醒', contextNote: '在回归几何中 e ⊥ 1、e ⊥ x 表示残差向量与设计矩阵列向量正交（内积为零），不是概率论的“相互独立”，也不是逻辑学的“矛盾”！' },
    { id: 'hat-est', badge: '本节用法', contextNote: 'ŷ（以及 head_l̂、pricê、aid̂）表示由 OLS 拟合直线算出的响应预测值，残差为 eᵢ = yᵢ − ŷᵢ。' },
    { id: 'xbar', badge: '本节用法', contextNote: 'x̄ 与 ȳ 分别表示解释变量与响应变量的样本均值，OLS 拟合直线必过样本质心 (x̄, ȳ)。' }
  ],
  'stat-08': [
    { id: 'beta', badge: '本节用法', contextNote: '多元回归中 β₀, β₁, …, βₖ 表示未知总体回归系数，与样本估计量 bⱼ（或 β̂ⱼ）严格区分；注意第 14 章会复用 β 表示第二类错误率！' },
    { id: 'tilde-center', badge: '符号复用提醒', contextNote: 'FWL 定理中 x̃ⱼ、ỹ 表示将变量对其他预测变量 X_{−j} 回归后取出的“残差化变量”，扩展了概率论 L07 中单纯去均值的用法。' },
    { id: 'epsilon', badge: '符号复用提醒', contextNote: '回归模型 y = β₀ + ∑βⱼxⱼ + ε 中，ε 表示不可观测的随机误差项，区别于数学分析中的“任意小正数”！' }
  ],
  'stat-09': [
    'eta', 'iff', 'much-lt-gt', 'infty',
    { id: 'tau', badge: '符号复用提醒', contextNote: '逻辑回归中 τ 表示将连续预测概率 p̂ 转为 0/1 分类标签的判定阈值（p̂ ≥ τ 判为 1），区别于概率论 L14 的时间窗口长度！' }
  ],
  'stat-10': [
    { id: 'hat-est', badge: '本节用法', contextNote: 'f̂(x₀) 与 ŷᵢ^{(−k)} 分别表示由训练集学得的预测函数以及第 k 折被留出时的折外预测值。' },
    { id: 'epsilon', badge: '本节用法', contextNote: '测试误差分解 Y₀ = f(x₀) + ε 中，ε 是独立于训练集的新测试点不可约随机噪声，其方差 σ² 锁死了任何模型的理论最优下界。' },
    { id: 'sigma', badge: '本节用法', contextNote: 'σ² 表示不可约噪声方差，期望测试均方误差恒满足 E[(Y₀ − f̂(x₀))²] ≥ σ²。' }
  ],
  'stat-11': [
    'null-hyp', 'alpha', 'comb',
    { id: 'delta-diff', badge: '本节用法', contextNote: 'Δp̂ 与 Δp̂_sim 分别表示两组观测比例差与随机化置换模拟比例差。' },
    { id: 'cond-bar', badge: '符号复用提醒', contextNote: 'p 值 = P(统计量达到观测极端度或更极端 ∣ H₀ 为真) 是以原假设成立为条件的尾概率，绝非逆条件概率 P(H₀ 为真 ∣ 数据)！' }
  ],
  'stat-12': [
    'theta', 'pm', 'distributed-as', 'limit',
    { id: 'hat-est', badge: '本节用法', contextNote: 'θ̂ 表示通用未知总体参数 θ（如均值 μ、中位数或比例 p）的样本点估计量。' },
    { id: 'se-stat', badge: '本节用法', contextNote: 'SE_boot 表示 B 次有放回 Bootstrap 重抽统计量的样本标准差，用于构造对称区间 θ̂ ± z*·SE_boot。' },
    { id: 'alpha', badge: '本节用法', contextNote: '置信区间中 1 − α 为置信水平（α = 0.05 对应 95% CI），百分位法取重抽分布的双尾分位 q_{α/2} 与 q_{1−α/2}。' }
  ],
  'stat-13': [
    'conv-dist', 'iid', 'propto',
    { id: 'distributed-as', badge: '本节用法', contextNote: 'p̂ ~ N(p, SE) 与 Xᵢ ~ Bernoulli(p) 中一律使用半角波浪号 ~ 表示“服从某分布”，切勿与决策理论的无差异符号 ∼（U+223C）混淆！' }
  ],
  'stat-14': [
    'set-builder', 'big-union',
    { id: 'beta', badge: '符号复用提醒', contextNote: '本章 β 复用为“第二类错误率（假阴性概率）”，统计功效 Power = 1 − β——不再是第 8 章的回归斜率！' },
    { id: 'alpha', badge: '本节用法', contextNote: 'α 为第一类错误率（假阳性概率）上限；多重比较下 Bonferroni 校正将单次阈值压低为 α* = α / m。' },
    { id: 'order-stat', badge: '本节用法', contextNote: 'Benjamini–Hochberg（BH）流程中 p₍₁₎ ≤ p₍₂₎ ≤ … ≤ p₍ₘ₎ 用括号下标表示按升序排列后的第 k 个 p 值。' }
  ],
  'stat-15': [
    'not-implies',
    { id: 'delta-small', badge: '符号复用提醒', contextNote: '本章 δ = p − p₀ 表示真实效应量（非零差距），区别于微积分与概率论中的极小步长；哪怕 δ 极微，巨样本下仍会刷出 p < 0.001。' },
    { id: 'beta', badge: '本节用法', contextNote: '延续第 14 章用法：小样本未达统计显著（p ≥ α）往往源于统计功效 1 − β 不足，绝不代表“证明无效应”。' }
  ],
  'stat-16': [
    { id: 'alpha', badge: '符号复用提醒', contextNote: 'Beta 共轭先验 Beta(α, β) 中的 α 表示“先验虚拟成功次数”（形状参数），不是第 14 章的第一类错误率！' },
    { id: 'beta', badge: '符号复用提醒', contextNote: 'Beta 共轭先验 Beta(α, β) 中的 β 表示“先验虚拟失败次数”（形状参数），既不是第 8 章回归斜率，也不是第 14 章第二类错误率！' },
    { id: 'stationary-pi', badge: '符号复用提醒', contextNote: '贝叶斯推导中 π(p) 与 π(p ∣ k) 复用为未知参数 p 的先验/后验密度函数，不是圆周率 3.14159，也不是概率论 L17 的平稳分布！' },
    { id: 'delta-diff', badge: '符号复用提醒', contextNote: 'Wilson 得分区间推导中，Δ 临时复用为一元二次方程的判别式（b² − 4ac），区别于比例差 Δp̂。' },
    { id: 'propto', badge: '本节用法', contextNote: '贝叶斯后验核推导写作 π(p ∣ k) ∝ p^{α+k−1}(1−p)^{β+n−k−1}，省略与 p 无关的归一化常数。' }
  ],
  'stat-17': [
    'covariance',
    { id: 'xbar', badge: '本节用法', contextNote: 'p̄ = (p₁ + p₂)/2 表示 A/B 两组基准转化率的平均值，用于 16 倍样本量速算公式。' },
    { id: 'hat-est', badge: '本节用法', contextNote: 'p̂_pool = (k₁ + k₂)/(n₁ + n₂) 是 H₀: p₁ = p₂ 下的合并比例极大似然估计，专用于假设检验标准误 SE₀（不可用于置信区间 SE_CI）。' },
    { id: 'delta-diff', badge: '本节用法', contextNote: 'A/B 实验规划中 Δ = |p₁ − p₂| 表示最小可检提升（MDE），每组所需样本量按 1/Δ² 平方缩放。' },
    { id: 'delta-small', badge: '本节用法', contextNote: '若检验非零差值原假设 H₀: p₁ − p₂ = δ₀ ≠ 0，则不可使用合并比例 p̂_pool。' }
  ],
  'stat-18': [
    'chi-square', 'factorial',
    { id: 'df-stat', badge: '本节用法', contextNote: 'r × c 二维列联表独立性检验自由度 df = (r−1)(c−1)；k 类一维拟合优度检验自由度 df = k−1。' },
    { id: 'delta-small', badge: '本节用法', contextNote: '在 2 × 2 表 χ² = Z² 代数等价证明中，δ = a − R₁C₁/N 表示单个单元格的观测与期望频数偏差。' }
  ],

  // ==================== Logic (Ch.01–Ch.28) ====================
  'logic-01': [
    'therefore', 'qed'
  ],
  'logic-02': [
    'implies-meta', 'iff',
    { id: 'not', badge: '本节预告', contextNote: '公式与证明中提前借用 ¬（非）、∧（且）、→（如果…那么）与 ∀/∃（所有/存在）作为紧凑速记；五大真值函项联结词将在第 5 章系统定义，量词将在第 22 章正式展开。' }
  ],
  'logic-03': [
    'gamma-set', 'entails', 'union',
    { id: 'indep-or-bottom', badge: '本节用法', contextNote: '在逻辑学中 ⊥ 表示逻辑矛盾/恒假（联合不可能导出矛盾）；注意区别于概率论中的“相互独立”与统计学中的“正交”。' }
  ],
  'logic-04': [
    'not-entails',
    { id: 'arrow', badge: '本节预告', contextNote: '本节初见条件记号 B → U（表示“若 B 则 U”），用于显式补写词义定义前提；大写正体字母 A, B, …, Z 是对象语言原子句，第 5 章将系统定义五大联结词。' }
  ],
  'logic-05': [
    'not', 'and', 'or',
    { id: 'arrow', badge: '对象 vs 元语言', contextNote: '→ 是 TFL 对象语言的条件联结词（“如果…那么”），严格区别于元语言推出符号 ⇒（也区别于概率论中的函数映射）。' },
    { id: 'biconditional', badge: '对象 vs 元语言', contextNote: '↔ 是 TFL 对象语言的双条件联结词（“当且仅当”），严格区别于元语言逻辑等价符号 ⇔。' },
    'empty-set', 'in'
  ],
  'logic-06': [
    { id: 'metavar', badge: '核心区分', contextNote: '花体 𝒜, ℬ, 𝒞 是元语言中的语句变元，用来代指任意简单或复合的 TFL 公式；绝不同于正体对象语言里的具体原子句字母 A, B, C！' }
  ],
  'logic-07': [
    'equiv-meta',
    { id: 'neq', badge: '本节用法', contextNote: '本节用 ≠（或 ≢）对照说明不同括号划分（如 (C∧I)∨P 与 C∧(I∨P)）对应截然不同的真值函数，绝不等价。' }
  ],
  'logic-08': [
    { id: 'proves', badge: '元语言预告', contextNote: '单旋转门 ⊢（语法可证）与双旋转门 ⊨（语义蕴涵）均属于谈论 TFL 的元语言符号，绝不能写进 TFL 对象语句的括号内部；⊢ 将在第 15 章正式启用。' },
    { id: 'metavar', badge: '概念深化', contextNote: '本章从“使用与提及”正式阐明：花体 𝒜, ℬ 属于元语言，(𝒜 ∧ ℬ) 是语句模式（Schema），代入具体 TFL 语句后才成为对象语言语句。' }
  ],
  'logic-09': [
    { id: 'metavar', badge: '特征表用法', contextNote: '特征真值表中的 𝒜, ℬ 代表任意子句，每条子句在二值语义下取值 T（真）或 F（假）。' },
    { id: 'arrow', badge: '非对称提醒', contextNote: '四个二元联结词中唯有条件句 → 左右非对称：仅在 (T, F) 取假，交换左右即变为不等价的逆命题。' }
  ],
  'logic-10': [
    { id: 'implies-meta', badge: '外延性判据', contextNote: '记赋值函数 v(·) 把语句映射到 {T, F}：若 v(𝒜₁)=v(𝒜₂) 却有 v(★𝒜₁)≠v(★𝒜₂)，即可证算子 ★（如模态必然 □、相信、因为）非真值函项。' }
  ],
  'logic-11': [
    'sheffer-nand', 'defeq', 'mapsto'
  ],
  'logic-12': [
    'big-conj',
    { id: 'entails', badge: '正式定义', contextNote: '本节用完整真值表正式定义双旋转门 ⊨：Γ ⊨ 𝒞 表示不存在令 Γ 全 T 而 𝒞 为 F 的行；左侧留空写 ⊨ 𝒜 专指 𝒜 是重言式。' },
    { id: 'not-entails', badge: '反例记号', contextNote: 'Γ ⊭ 𝒞 表示至少存在一行指派使前提 Γ 全为 T 而结论 𝒞 为 F。' }
  ],
  'logic-13': [
    { id: 'implies-meta', badge: '逆向强制传播', contextNote: '本节用 ⇒ 表示逆向反推中的唯一强制赋值链（如 (𝒜→ℬ)=F ⇒ 𝒜=T, ℬ=F）；短路记号 F∧_、T∨_ 中的下划线 _ 表示无需计算的任意子句。' }
  ],
  'logic-14': [
    { id: 'not-entails', badge: '单行证伪', contextNote: '局部真值表专攻存在型语义断言：只需 1 行反例即可证伪 ⊭ 或 ⇎；不影响结论真值的无关原子用短横 – 标示。' },
    { id: 'equiv-meta', badge: '不等价记号', contextNote: '⇎ 表示两语句不 TFL 等价（存在至少一行主列真值一 T 一 F）。' },
    { id: 'exists', badge: '元语言预告', contextNote: '本节公式用 ∃v / ∀v 简洁表达“存在反例指派 vs 遍历所有指派”的量词不对称性；∀ 与 ∃ 将在第 22 章作为对象语言量词正式登场。' }
  ],
  'logic-15': [
    { id: 'proves', badge: '正式登场', contextNote: '单旋转门 Γ ⊢ 𝒞 正式定义纯语法可推导性（存在有限步 Fitch 推导，全程不触碰 T/F 真值），请与第三篇语义双旋转门 Γ ⊨ 𝒞 严格区分！' },
    { id: 'entails', badge: '对照提醒', contextNote: '⊨ 属于真值表语义世界，⊢ 属于自然演绎语法世界；第 21 章将通过可靠性与完备性证明二者在 TFL 中重合。' },
    { id: 'lambda', badge: '延伸复用', contextNote: '精讲 Curry–Howard 同构延伸中 λx.body 是函数式编程的匿名函数抽象记号，不是概率论的泊松速率参数 λ！' }
  ],
  'logic-16': [
    'subproof-leads', 'reverse-implies',
    { id: 'indep-or-bottom', badge: '矛盾常量与爆炸', contextNote: '⊥ 在 Fitch 证明中作为矛盾常量：由 ¬E（𝒜, ¬𝒜）推出 ⊥，再由爆炸规则 ⊥E（亦记作 X）从 ⊥ 推出任意语句 ℬ。' },
    { id: 'metavar', badge: '规则模式', contextNote: '规则模板中的 𝒜, ℬ, 𝒞, 𝒳 均为元变量，只匹配可访问整行的主逻辑算子，严禁伸入括号内部子公式！' }
  ],
  'logic-17': [
    { id: 'proves', badge: '策略目标', contextNote: '双引擎证明策略围绕目标主算子（逆向搭架）与前提主算子（正向拆解）推进；零前提写 ⊢ A ∨ ¬A 表定理。' },
    { id: 'indep-or-bottom', badge: 'IP 破局靶心', contextNote: '面对无法单证任一支的析取目标时，果断开启间接证明 IP 假设 ¬(𝒜∨ℬ) 并全力猎捕矛盾 ⊥。' }
  ],
  'logic-18': [
    'interderivable', 'not-proves',
    { id: 'equiv-meta', badge: '系统等价', contextNote: '本节用 ≡ 表示证明系统等价（IPC + IP ≡ Classical TFL）；用 ⊣⊢ 或 ⇄ 表示双向可证等价。' }
  ],
  'logic-19': [
    { id: 'delta-diff', badge: '符号复用提醒', contextNote: '本节大写 Δ 与 Γ 并列表示另一组前提语句集合（如单调性 Γ ∪ Δ ⊢ 𝒞），不是统计学中的差值/改变量！' },
    { id: 'proves', badge: '零前提定理', contextNote: '⊢ 𝒜（左侧留空）表示 𝒜 是 TFL 定理；Γ ⊢ ⊥ 表示证明论不一致；Γ ⊬ ⊥ 表示证明论一致。' },
    { id: 'interderivable', badge: '双向可证', contextNote: '确立可证明等价 𝒜 ⊣⊢ ℬ 必须同时证成 𝒜 ⊢ ℬ 与 ℬ ⊢ 𝒜 两个方向。' }
  ],
  'logic-20': [
    { id: 'proves', badge: '下标系统区分', contextNote: '⊢_basic 与 ⊢_full 分别表示“仅用第 16 章基本规则可证”与“含第 18 章附加规则可证”。' },
    { id: 'iff', badge: '保守扩张等价', contextNote: '长双箭头 ⟺ 与 ⇔ 同义，此处标示保守扩张等价 Γ ⊢_basic 𝒜 ⟺ Γ ⊢_full 𝒜（双向分别用 ⇐ 与 ⇒ 证成）。' }
  ],
  'logic-21': [
    'not-implies',
    { id: 'proves', badge: '可靠与完备合龙', contextNote: '可靠性（Γ ⊢ 𝒜 ⇒ Γ ⊨ 𝒜）与完备性（Γ ⊨ 𝒜 ⇒ Γ ⊢ 𝒜）共同使语法 ⊢ 与语义 ⊨ 彻底重合；逆否式 Γ ⊭ 𝒜 ⇒ Γ ⊬ 𝒜 让单行反例一票否决一切证明。' }
  ],
  'logic-22': [
    'forall', 'exists', 'integers', 'rationals', 'reals',
    { id: 'alpha', badge: '本节预告', contextNote: '精讲末尾提及“Alpha-重命名”（将 ∀x Fx 改写为 ∀y Fy 而不改变语义），第 26 章将正式定义为 α-等价，不同于统计学的显著性水平 α！' },
    { id: 'sum', badge: '哑元类比', contextNote: '约束变元如同求和号 ∑ 与定积分 ∫ 中的局部哑元，统一重命名绝不改变语义。' }
  ],
  'logic-23': [
    'subset',
    { id: 'forall', badge: '受限量化铁律', contextNote: '全称受限量化必须配条件句 ∀x(Fx → Gx)；当 F 为空谓词（如 x ∈ ∅）时恒空真成立。' },
    { id: 'exists', badge: '受限量化铁律', contextNote: '存在受限量化必须配合取 ∃x(Fx ∧ Gx)，绝不可错配条件句 →（否则因空真失效）！' },
    { id: 'equiv-meta', badge: '不等价警示', contextNote: '现代 FOL 中 A 型 ∀x(Fx→Gx) ⊭ I 型 ∃x(Fx∧Gx)，且“并非所有”¬∀ 对应 O 型而非 E 型。' }
  ],
  'logic-24': [
    { id: 'forall', badge: '量词次序不对易', contextNote: '∃y∀x Rxy ⊨ ∀x∃y Rxy 成立，但反向 ∀x∃y Rxy ⊭ ∃y∀x Rxy（共同见证强于逐个见证）。' },
    { id: 'epsilon', badge: '分析学例证', contextNote: '精讲例 24.2 用微积分 ε–δ 语言对比逐点连续（∀x∀ε∃δ）与一致连续（∀ε∃δ∀x），ε 表示任意给定的正精度。' },
    { id: 'delta-small', badge: '分析学例证', contextNote: '此处 δ 表示对应精度 ε 的微小邻域半径，用以展示内层存在量词对前序全称量词的依赖关系。' }
  ],
  'logic-25': [
    'exists-unique',
    { id: 'neq', badge: '互异约束', contextNote: 'FOL 允许不同常元或变元指称同一对象；表达“至少 n 个”必须显式写明两两互异 x ≠ y（即 ¬(x=y)）。' }
  ],
  'logic-26': [
    'set-diff',
    { id: 'alpha', badge: '符号复用提醒', contextNote: '本节 α-等价 / α-改名指约束变元无冲突重命名（源自 λ-演算传统），不是统计学的显著性水平 α 或决策论的乐观系数！' },
    { id: 'lambda', badge: '符号复用提醒', contextNote: '读物延伸中的 λ-演算函数抽象 λx.e 用 λ 绑定形参（与 ∀x 绑定机制同构），不是概率论的泊松到达率 λ！' }
  ],
  'logic-27': [
    { id: 'exists-unique', badge: '罗素确定摹状词', contextNote: '罗素将“那个唯一的 F 是 G”展开为 ∃x(Fx ∧ ∀y(Fy → y=x) ∧ Gx)，把唯一存在 ∃!x Fx 直接编入命题真值条件。' },
    { id: 'not', badge: '宽/窄作用域否定', contextNote: '宽否定 ¬∃x(U(x)∧Gx) 与窄否定 ∃x(U(x)∧¬Gx) 在 F 为空或 ≥2 时真值分叉！' }
  ],
  'logic-28': [
    { id: 'not-entails', badge: '区分模型消歧', contextNote: '构造令两种读法一真一假的区分模型即可确立不等价（⊭ / ≢），是消除自然语言作用域歧义的核心方法。' },
    { id: 'epsilon', badge: '数列极限例证', contextNote: '例 28.2 用 ∀ε>0 ∃N 与 ∃N ∀ε>0 对比收敛与最终恒等，展示量词次序在分析学中的决定性差异。' }
  ],

  // ==================== Decision Theory (Ch.01–Ch.09) ====================
  'dec-01': [
    'strict-pref', 'neq',
    { id: 'arrow', badge: '本节用法', contextNote: '本节中 → 用于表示章节阶梯路线图与案例诊断推导（如“事前最优但撞小概率不利 → 理性但不正确”）；第 2 章起用于行动函数映射 a: S → O。' },
    { id: 'delta-small', badge: '符号复用提醒', contextNote: '本节双语读物 Data 102 统计决策补充中的 δ(X) 表示把观测数据映射为行动的“统计决策规则”，区别于概率微积分中的极小步长 δ！' },
    { id: 'theta', badge: '本节用法', contextNote: '本节双语读物 Data 102 补充的期望损失 E[L(θ, a)] 中，θ 表示待决策的未知真实状态/总体参数。' },
    'qed'
  ],
  'dec-02': [
    'in',
    { id: 'arrow', badge: '本节用法', contextNote: '本节中 a: S → O 表示行动是从自然状态集合 S 到结果集合 O 的函数映射（对应决策矩阵的每一行）。' },
    'tree-nodes', 'expectation', 'forall', 'implies-meta', 'sum',
    { id: 'alpha', badge: '符号复用提醒', contextNote: '本节正仿射变换 u′ = α·u + β 中的 α > 0 是正缩放常数，不是统计学假设检验的显著性水平，也不是第 3 章 Hurwicz 乐观指数！' },
    { id: 'beta', badge: '符号复用提醒', contextNote: '本节正仿射变换 u′ = α·u + β 中的 β 是任意实数平移常数，不是统计学回归斜率或第二类错误率！' }
  ],
  'dec-03': [
    { id: 'alpha', badge: '符号复用提醒', contextNote: '本节 Hurwicz 准则 α·max + (1−α)·min 中的 α ∈ [0, 1] 表示决策者的乐观指数（α=0 退化为 Maximin，α=1 退化为 Maximax），区别于统计学显著性水平与第 2 章正仿射缩放常数！' },
    'iff'
  ],
  'dec-04': [
    'infty', 'and',
    { id: 'sum', badge: '本节用法', contextNote: '本节中 ∑_{n=1}^∞ 2^(−n)·2ⁿ 表示圣彼得堡赌局的无穷级数期望货币值（发散至 +∞），对比有限期望效用 EU = ∑ pᵢ u(xᵢ)。' },
    { id: 'strict-pref', badge: '本节用法', contextNote: '本节阿莱与埃尔斯伯格悖论中用 A ≻ B 表示对彩票/赌局 A 的严格偏好（例如 A ≻ B ∧ D ≻ C 无法在任何期望效用函数下共存）。' }
  ],
  'dec-05': [
    'weak-pref', 'strict-less-pref',
    { id: 'indiff', badge: '易混记号提醒', contextNote: '本节 A ∼ B（Unicode U+223C）表示主体对彩票 A 与 B 无差异（即 A ≽ B 且 B ≽ A），请注意与概率统计中表“服从某分布”的半角波浪号 ~ 严格区分！' },
    'reals', 'exists', 'epsilon'
  ],
  'dec-06': [
    'formal-lang', 'top',
    { id: 'indep-or-bottom', badge: '本节用法', contextNote: '本节命题概率公理中 ⊥ 表示逻辑矛盾（永假式，A ∧ B ⊨ ⊥ 即两命题互斥），区别于概率论中的“相互独立”与几何垂直！' },
    'entails', 'not', 'or', 'defeq', 'sample-space',
    'empty-set', 'union', 'intersection', 'big-union', 'naturals',
    'set-builder',
    { id: 'sigma', badge: '符号复用提醒', contextNote: '本节“σ-可加性 / σ-代数”中的 σ 沿用测度论专名（指对可数无穷并封闭），不是概率统计中的总体标准差 σ！' }
  ],
  'dec-07': [
    'cardinality', 'limit',
    { id: 'arrow', badge: '本节复用', contextNote: '本节中 n → ∞ 表示试验次数趋于无穷（频率派极限），而“发射 → 击中”表示单向物理因果倾向（汉弗莱斯悖论）。' },
    { id: 'stationary-pi', badge: '本节用法', contextNote: '本节贝特朗悖论面积法 π(R/2)² / (πR²) = 1/4 中的 π 指几何圆周率 π ≈ 3.14159，不是马尔可夫链的平稳分布向量！' },
    { id: 'lambda', badge: '符号复用提醒', contextNote: '本节双语读物表格提及的 λ 指卡尔纳普（Carnap）归纳逻辑确认函数连续统中的先验权重参数 λ，不是概率论泊松/指数分布的到达率参数！' },
    { id: 'distributed-as', badge: '本节用法', contextNote: '例 7.1 中 d ~ Uniform[0, R] 的半角波浪号 ~ 表示“服从均匀分布”，区别于第 5 章决策无差异的数学波浪号 ∼。' }
  ],
  'dec-08': [
    'delta-diff',
    { id: 'eta', badge: '符号复用提醒', contextNote: '本节 η = EVSI / EVPI 表示含噪实验的样本信息效率（取值 ∈ [0, 1]），不是统计学第 9 章逻辑回归里的线性预测子 η！' },
    { id: 'cond-bar', badge: '本节用法', contextNote: '本节历时荷兰赌与信息价值中 P(H ∣ E)、E[u(a, S) ∣ Z] 的竖线 ∣ 表示给定新证据或实验信号后的贝叶斯条件化更新。' }
  ],
  'dec-09': [
    'counterfactual', 'do-op', 'causal-arrow', 'much-lt-gt',
    { id: 'cond-bar', badge: '本节核心对比', contextNote: '本节核心分水岭在于区分被动观测条件概率 P(s ∣ a)（EDT）与外部手术干预分布 P(s ∣ do(a))（CDT / Pearl do-演算）！' },
    { id: 'arrow', badge: '本节复用', contextNote: '本节因果有向无环图（DAG）中 G → C 与 G → T → S 的箭头 → 表示直接因果作用方向，与第 2 章函数映射区分。' }
  ],

  // ==================== Batches 5–6 (Remaining 40 Chapters) ====================
  'prob-18': [{"id":"rho","badge":"本节用法","contextNote":"在赌徒破产问题中 ρ = (1−p)/p = q/p 表示输赢赔率比（与 L17 生灭链负载比同源，区别于 L11 相关系数）。"},"first-return",{"id":"mu","badge":"本节复用","contextNote":"本节 μ_i = E[T ∣ X_0 = i] 沿用 Bertsekas & Tsitsiklis §7.4 记号表示从状态 i 出发的期望吸收步数。"},"expectation","cond-bar"],
  'prob-19': [{"id":"conv-prob","badge":"本节新符号","contextNote":"M_n →ᵖ μ 读作“依概率收敛于 μ”，严格定义为对一切 ε > 0 都有 lim_{n→∞} P(|M_n − μ| ≥ ε) = 0。"},"epsilon","variance","iid","xbar"],
  'prob-20': [{"id":"conv-dist","badge":"本节核心","contextNote":"Z_n →ᵈ N(0, 1) 表示依分布收敛（CDF 逐点收敛于标准正态 Φ(z)），弱于第 19 讲的依概率收敛 →ᵖ。"},"phi-cdf","iid","mu","sigma"],
  'prob-21': ["theta","hat-est","propto",{"id":"alpha","badge":"符号复用提醒","contextNote":"Beta(α, β) 共轭先验中 α 表示虚拟先验成功数，区别于假设检验的显著性水平 α。"},{"id":"beta","badge":"符号复用提醒","contextNote":"Beta(α, β) 共轭先验中 β 表示虚拟先验失败数，区别于回归斜率与第二类错误率 β。"}],
  'prob-22': ["covariance","rho","tilde-center",{"id":"tau","badge":"符号复用提醒","contextNote":"正态共轭更新中常用 τ = 1/σ² 表示精度（方差倒数），区别于第 14 讲泊松过程的时间窗口长度 τ。"},"hat-est"],
  'prob-23': ["hat-est","xbar","theta","variance",{"id":"conv-prob","badge":"本节用法","contextNote":"一致性定义为估计量序列随样本量依概率收敛于固定真参数：θ̂_n →ᵖ θ。"}],
  'prob-24': ["alpha","se-stat","phi-cdf","null-hyp",{"id":"beta","badge":"符号复用提醒","contextNote":"假设检验中 β = P(X ∉ R ∣ H_1) 复用为第二类错误率，区别于 Beta 先验参数与回归系数。"}],
  'prob-25': ["chi-square","alpha","beta","df-stat","conv-dist"],
  'stat-19': ["xbar","se-stat",{"id":"df-stat","badge":"本节用法","contextNote":"单样本均值 t 分布的自由度为 df = n − 1（因用样本均值 x̄ 估算偏差平方和消耗 1 个自由度）。"},"distributed-as","chi-square"],
  'stat-20': ["xbar","se-stat","df-stat","delta-diff","null-hyp"],
  'stat-21': ["xbar","covariance","rho","df-stat","se-stat"],
  'stat-22': ["df-stat","r-squared","null-hyp",{"id":"alpha","badge":"本节用法","contextNote":"ANOVA 事后成对比较中用 Bonferroni 校正阈值 α* = α / C(k, 2) 控制整体族错误率 FWER。"},"se-stat"],
  'stat-23': ["se-stat","alpha","beta","delta-diff","r-squared"],
  'stat-24': ["beta","hat-est","se-stat","df-stat","r-squared"],
  'stat-25': ["beta","se-stat","df-stat","r-squared","tilde-center"],
  'stat-26': ["eta","hat-est","beta","alpha","se-stat"],
  'stat-27': ["do-op","causal-arrow","r-squared","se-stat",{"id":"delta-diff","badge":"本节用法","contextNote":"工具变量中 Δ = P(D=1∣Z=1) − P(D=1∣Z=0) 表示一阶段依从增量，作为 Wald 估计量的分母。"}],
  'logic-29': [{"id":"interp-I","badge":"本节新符号","contextNote":"ℐ 表示一阶逻辑的数学外延解释结构 ⟨𝒟, ·ᴵ⟩，取代自然语言符号化对照表。"},{"id":"metavar","badge":"本节用法","contextNote":"花体 𝒟 在第六篇中专指一阶解释 ℐ 的非空论域（Domain / UD）。"},"cartesian","subset","empty-set"],
  'logic-30': ["interp-I","entails","not-entails","mapsto","forall","exists"],
  'logic-31': ["entails","not-entails","equiv-meta","gamma-set","interp-I"],
  'logic-32': ["not-entails","equiv-meta","interp-I","empty-set","neq"],
  'logic-33': ["interp-I","entails","equiv-meta","forall","exists"],
  'logic-34': ["forall","exists","proves","subproof-leads","metavar"],
  'logic-35': ["forall","exists","proves","naturals","indep-or-bottom"],
  'logic-36': ["interderivable","forall","exists","not","equiv-meta"],
  'logic-37': ["proves","forall","exists-unique","neq","indep-or-bottom"],
  'logic-38': ["proves","interderivable","gamma-set","forall","exists"],
  'logic-39': ["proves","not-proves","entails","not-entails","gamma-set","interp-I"],
  'logic-40': [{"id":"modal-box","badge":"本节新符号","contextNote":"□（Box）表示模态“必然”算子（在不同模态体系中亦可读作知道、应当或永远）。"},{"id":"modal-diamond","badge":"本节新符号","contextNote":"◇（Diamond）表示模态“可能”算子，与 □ 严格满足对偶 ◇𝒜 ⇔ ¬□¬𝒜。"},"equiv-meta","not","arrow"],
  'logic-41': ["modal-box","modal-diamond","proves","subproof-leads","interderivable"],
  'logic-42': ["modal-box","modal-diamond","entails","not-entails","cartesian"],
  'logic-43': ["and","or","not","equiv-meta","big-conj"],
  'logic-44': ["sheffer-nand","not","and","or","equiv-meta","indep-or-bottom"],
  'logic-45': ["equiv-meta","interderivable","proves","metavar","arrow","not"],
  'logic-46': ["proves","entails","gamma-set","indep-or-bottom","subproof-leads","qed"],
  'dec-10': ["expectation","variance","strict-pref","indiff","approx"],
  'dec-11': ["expectation","strict-pref","weak-pref","tree-nodes","leq"],
  'dec-12': ["weak-pref","strict-pref","geq","forall","tree-nodes"],
  'dec-13': ["strict-pref","weak-pref","forall","exists","implies-meta"],
  'dec-14': ["alpha","beta","lambda","expectation","strict-pref","approx"]
}

// Per-chapter prerequisite chapter quick links (clickable navigation pills in #prereq)
export const CHAPTER_PREREQ_LINKS = {
  'prob-01': [],
  'prob-02': ['prob-01'],
  'independence': ['prob-01', 'prob-02'],
  'prob-04': ['prob-01'],
  'prob-05': ['prob-01', 'prob-04'],
  'prob-06': ['prob-02', 'prob-05'],
  'prob-07': ['prob-05', 'prob-06'],
  'prob-08': ['prob-05', 'prob-06'],
  'prob-09': ['prob-08'],
  'prob-10': ['prob-02', 'prob-08', 'prob-09'],
  'prob-11': ['prob-07', 'prob-09', 'prob-10'],
  'prob-12': ['prob-06', 'prob-07', 'prob-11'],
  'prob-13': ['prob-05', 'prob-06', 'prob-07'],
  'prob-14': ['prob-08', 'prob-13'],
  'prob-15': ['prob-13', 'prob-14'],
  'prob-16': ['prob-02', 'prob-13'],
  'prob-17': ['prob-16'],

  // Statistics (Ch.01–Ch.18)
  'stat-01': [],
  'stat-02': ['stat-01'],
  'stat-03': ['stat-01', 'stat-02'],
  'stat-04': ['stat-01', 'prob-02'],
  'stat-05': ['stat-01'],
  'stat-06': ['stat-04', 'stat-05'],
  'stat-07': ['stat-05'],
  'stat-08': ['stat-07'],
  'stat-09': ['stat-08'],
  'stat-10': ['stat-02', 'stat-07', 'stat-08', 'stat-09'],
  'stat-11': ['stat-01', 'stat-02', 'prob-02', 'prob-04'],
  'stat-12': ['stat-02', 'stat-05', 'stat-11'],
  'stat-13': ['stat-11', 'stat-12', 'prob-05', 'prob-07'],
  'stat-14': ['stat-11', 'stat-13', 'independence'],
  'stat-15': ['stat-11', 'stat-12', 'stat-13', 'stat-14'],
  'stat-16': ['stat-11', 'stat-12', 'stat-13', 'stat-14'],
  'stat-17': ['stat-14', 'stat-16', 'prob-07'],
  'stat-18': ['stat-04', 'stat-14', 'stat-17'],

  // Logic (Ch.01–Ch.28)
  'logic-01': [],
  'logic-02': ['logic-01'],
  'logic-03': ['logic-02'],
  'logic-04': ['logic-01', 'logic-02', 'logic-03'],
  'logic-05': ['logic-04'],
  'logic-06': ['logic-04', 'logic-05'],
  'logic-07': ['logic-06'],
  'logic-08': ['logic-06'],
  'logic-09': ['logic-05', 'logic-06'],
  'logic-10': ['logic-03', 'logic-09'],
  'logic-11': ['logic-06', 'logic-09'],
  'logic-12': ['logic-03', 'logic-08', 'logic-11'],
  'logic-13': ['logic-11', 'logic-12'],
  'logic-14': ['logic-12', 'logic-13'],
  'logic-15': ['logic-08', 'logic-12'],
  'logic-16': ['logic-06', 'logic-15'],
  'logic-17': ['logic-14', 'logic-16'],
  'logic-18': ['logic-16', 'logic-17'],
  'logic-19': ['logic-12', 'logic-16', 'logic-18'],
  'logic-20': ['logic-16', 'logic-18', 'logic-19'],
  'logic-21': ['logic-12', 'logic-14', 'logic-19', 'logic-20'],
  'logic-22': ['logic-04', 'logic-05', 'logic-06', 'logic-12'],
  'logic-23': ['logic-05', 'logic-18', 'logic-22'],
  'logic-24': ['logic-22', 'logic-23'],
  'logic-25': ['logic-24'],
  'logic-26': ['logic-06', 'logic-22', 'logic-25'],
  'logic-27': ['logic-25', 'logic-26'],
  'logic-28': ['logic-24', 'logic-25', 'logic-26', 'logic-27'],

  // Decision Theory (Ch.01–Ch.09)
  'dec-01': [],
  'dec-02': ['dec-01'],
  'dec-03': ['dec-02'],
  'dec-04': ['dec-02', 'dec-03', 'prob-05'],
  'dec-05': ['dec-04'],
  'dec-06': ['dec-04', 'prob-01', 'prob-02', 'logic-12'],
  'dec-07': ['dec-06'],
  'dec-08': ['dec-05', 'dec-06', 'dec-07'],
  'dec-09': ['dec-02', 'dec-05', 'dec-08', 'stat-02', 'stat-03'],

  // Batches 5–6 (Remaining 40 Chapters)
  'prob-18': ["prob-12","prob-16","prob-17"],
  'prob-19': ["prob-07","prob-12"],
  'prob-20': ["prob-08","prob-19"],
  'prob-21': ["prob-10","prob-12","prob-20"],
  'prob-22': ["prob-11","prob-12","prob-21"],
  'prob-23': ["prob-19","prob-20","prob-21"],
  'prob-24': ["prob-20","prob-23"],
  'prob-25': ["prob-22","prob-23","prob-24"],
  'stat-19': ["stat-05","stat-12","stat-13"],
  'stat-20': ["stat-19","prob-07"],
  'stat-21': ["stat-19","stat-20","prob-11"],
  'stat-22': ["stat-08","stat-14","stat-20"],
  'stat-23': ["stat-16","stat-17","stat-18","stat-19","stat-20","stat-21","stat-22"],
  'stat-24': ["stat-07","stat-19","prob-24"],
  'stat-25': ["stat-08","stat-10","stat-24"],
  'stat-26': ["stat-09","stat-25","prob-23"],
  'stat-27': ["stat-02","stat-03","stat-24","stat-25","stat-26"],
  'logic-29': ["logic-22","logic-25","logic-26"],
  'logic-30': ["logic-26","logic-29"],
  'logic-31': ["logic-12","logic-29","logic-30"],
  'logic-32': ["logic-29","logic-30","logic-31"],
  'logic-33': ["logic-30","logic-31","logic-32"],
  'logic-34': ["logic-16","logic-26","logic-33"],
  'logic-35': ["logic-17","logic-34"],
  'logic-36': ["logic-19","logic-34","logic-35"],
  'logic-37': ["logic-25","logic-34","logic-35"],
  'logic-38': ["logic-19","logic-36","logic-37"],
  'logic-39': ["logic-21","logic-33","logic-38"],
  'logic-40': ["logic-12","logic-21","logic-29"],
  'logic-41': ["logic-16","logic-40"],
  'logic-42': ["logic-29","logic-40","logic-41"],
  'logic-43': ["logic-11","logic-12","logic-19"],
  'logic-44': ["logic-11","logic-43"],
  'logic-45': ["logic-11","logic-35","logic-44"],
  'logic-46': ["logic-16","logic-21","logic-38","logic-45"],
  'dec-10': ["dec-05","prob-19"],
  'dec-11': ["dec-02","dec-05","logic-41"],
  'dec-12': ["dec-10","dec-11"],
  'dec-13': ["dec-04","dec-05","dec-12"],
  'dec-14': ["dec-04","dec-05","dec-10","prob-02"]
}

// Proof studio symbol keyboard buttons (ordered, every button linked to glossary metadata)
export const PROOF_KEYBOARD = [
  { glyph: '∀', symId: 'forall' },
  { glyph: '∃', symId: 'exists' },
  { glyph: '∈', symId: 'in' },
  { glyph: '∉', symId: 'not-in' },
  { glyph: '∩', symId: 'intersection' },
  { glyph: '∪', symId: 'union' },
  { glyph: '⋂', symId: 'big-intersection' },
  { glyph: '⋃', symId: 'big-union' },
  { glyph: '⊆', symId: 'subset' },
  { glyph: '∅', symId: 'empty-set' },
  { glyph: '¬', symId: 'not' },
  { glyph: '∧', symId: 'and' },
  { glyph: '∨', symId: 'or' },
  { glyph: '→', symId: 'arrow' },
  { glyph: '↔', symId: 'biconditional' },
  { glyph: '⇒', symId: 'implies-meta' },
  { glyph: '⇔', symId: 'iff' },
  { glyph: '≡', symId: 'equiv-meta' },
  { glyph: '≠', symId: 'neq' },
  { glyph: '≤', symId: 'leq' },
  { glyph: '≥', symId: 'geq' },
  { glyph: '≈', symId: 'approx' },
  { glyph: '∝', symId: 'propto' },
  { glyph: '~', symId: 'distributed-as' },
  { glyph: '∣', symId: 'cond-bar' },
  { glyph: '⊥', symId: 'indep-or-bottom' },
  { glyph: '⊤', symId: 'top' },
  { glyph: '∑', symId: 'sum' },
  { glyph: '∏', symId: 'prod' },
  { glyph: '∫', symId: 'integral' },
  { glyph: '∬', symId: 'double-integral' },
  { glyph: '∂', symId: 'partial' },
  { glyph: '∞', symId: 'infty' },
  { glyph: 'Ω', symId: 'sample-space' },
  { glyph: 'ℝ', symId: 'reals' },
  { glyph: 'ᶜ', symId: 'complement' },
  { glyph: 'α', symId: 'alpha' },
  { glyph: 'β', symId: 'beta' },
  { glyph: 'Δ', symId: 'delta-diff' },
  { glyph: 'λ', symId: 'lambda' },
  { glyph: 'μ', symId: 'mu' },
  { glyph: 'σ', symId: 'sigma' },
  { glyph: 'ρ', symId: 'rho' },
  { glyph: 'π', symId: 'stationary-pi' },
  { glyph: 'Φ', symId: 'phi-cdf' },
  { glyph: 'χ²', symId: 'chi-square' },
  { glyph: '×', symId: 'cartesian' },
  { glyph: '±', symId: 'pm' },
  { glyph: '≻', symId: 'strict-pref' },
  { glyph: '≽', symId: 'weak-pref' },
  { glyph: '∼', symId: 'indiff' },
  { glyph: '□→', symId: 'counterfactual' },
  { glyph: '∴', symId: 'therefore' },
  { glyph: '⊨', symId: 'entails' },
  { glyph: '⊭', symId: 'not-entails' },
  { glyph: '⊢', symId: 'proves' },
  { glyph: '→ᵖ', symId: 'conv-prob' },
  { glyph: 'ℐ', symId: 'interp-I' },
  { glyph: '□', symId: 'modal-box' },
  { glyph: '◇', symId: 'modal-diamond' },
  { glyph: '∎', symId: 'qed' }
]

export function getSymbol(id) {
  return SYMBOL_BY_ID[id] || null
}

export function getChapterSymbols(chapterId) {
  const list = CHAPTER_SYMBOLS[chapterId] || []
  return list
    .map(entry => {
      if (typeof entry === 'string') {
        const sym = SYMBOL_BY_ID[entry]
        return sym ? { ...sym, badge: '', contextNote: '' } : null
      }
      const sym = SYMBOL_BY_ID[entry.id]
      return sym ? { ...sym, badge: entry.badge || '', contextNote: entry.contextNote || '' } : null
    })
    .filter(Boolean)
}

export function getContextNote(chapterId, symId) {
  const list = CHAPTER_SYMBOLS[chapterId] || []
  for (const entry of list) {
    if (typeof entry === 'object' && entry.id === symId && entry.contextNote) {
      return { badge: entry.badge || '本节用法', note: entry.contextNote }
    }
  }
  return null
}
