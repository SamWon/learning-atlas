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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-01', logic: 'logic-05' }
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
    firstSeen: { prob: 'prob-01', logic: 'logic-03' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-01', dec: 'dec-06' }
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
    inlineTokens: [],
    name: '集合差',
    readAs: '读作“B 减去 A”或“B 差 A”',
    meaning: '属于 B 但不属于 A 的全部元素构成的集合（等价于 B ∩ Aᶜ）。',
    example: '若 A ⊆ B，则 B 可拆为互斥的两块：B = A ∪ (B \\ A)。',
    category: 'set',
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-02' }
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
    firstSeen: { prob: 'prob-05' }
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
    firstSeen: { prob: 'prob-05', stat: 'stat-02' }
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
    firstSeen: { prob: 'prob-05', stat: 'stat-05' }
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
    firstSeen: { prob: 'prob-06' }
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
    firstSeen: { prob: 'prob-07' }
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
    firstSeen: { prob: 'prob-09' }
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
    firstSeen: { prob: 'prob-11' }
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
    firstSeen: { prob: 'prob-14' }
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
    firstSeen: { prob: 'prob-01', stat: 'stat-05', dec: 'dec-04' }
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
    firstSeen: { prob: 'prob-02' }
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
    firstSeen: { prob: 'prob-04' }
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
    firstSeen: { prob: 'prob-04' }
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
    firstSeen: { prob: 'prob-02' }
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
    firstSeen: { prob: 'independence' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-08' }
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
    firstSeen: { dec: 'dec-06' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-09' }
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
    firstSeen: { prob: 'prob-08' }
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
    firstSeen: { prob: 'prob-01' }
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
    firstSeen: { prob: 'prob-14' }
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
    firstSeen: { prob: 'prob-08' }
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
    firstSeen: { prob: 'prob-01', logic: 'logic-02' }
  },
  {
    id: 'iff',
    glyph: '⇔',
    inlineTokens: ['⇔'],
    name: '当且仅当（等价）',
    readAs: '读作“当且仅当”或“等价于”',
    meaning: '左右两边双向互推：左边成立能推出右边，右边成立也能推回左边（充要条件）。',
    example: 'Y_k ≤ n ⇔ S_n ≥ k（第 k 次成功不晚于第 n 步，当且仅当前 n 步至少成功 k 次）。',
    category: 'logic',
    firstSeen: { prob: 'prob-13', logic: 'logic-12', dec: 'dec-03' }
  },
  {
    id: 'forall',
    glyph: '∀',
    inlineTokens: ['∀'],
    name: '全称量词',
    readAs: '读作“对任意”或“对所有”',
    meaning: '表示后面的断言对指定范围内的每一个对象无一例外都成立（倒写的 A，源自 All）。',
    example: '∀(x, y) ∈ ℝ² 表示“对二维平面上的任意实数对 (x, y)”。',
    category: 'logic',
    firstSeen: { prob: 'prob-07', logic: 'logic-22', dec: 'dec-02' }
  },
  {
    id: 'exists',
    glyph: '∃',
    inlineTokens: ['∃'],
    name: '存在量词',
    readAs: '读作“存在（至少一个）”',
    meaning: '表示指定范围内至少能找到一个对象使后面的性质成立（反写的 E，源自 Exists）。',
    example: '∃ n ≥ 1 使得 r_ij(n) > 0 表示从状态 i 存在有限步能到达 j。',
    category: 'logic',
    firstSeen: { logic: 'logic-22', dec: 'dec-05' }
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
    firstSeen: { prob: 'prob-05', logic: 'logic-05' }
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
    name: '相互独立 / 矛盾 / 正交',
    readAs: '概率统计中读作“独立于”，逻辑中读作“矛盾”，几何线代中读作“正交/垂直”',
    meaning: '在概率论（L15）中写 X ⊥ Y 表示两个随机变量或随机过程相互独立；在形式逻辑中表示永假矛盾；在线性代数中表示向量垂直。',
    example: '泊松过程随机稀疏后，两股子流满足 Pois(pλ) ⊥ Pois((1−p)λ)（彼此独立）。',
    category: 'logic',
    firstSeen: { prob: 'prob-15', stat: 'stat-07', logic: 'logic-16' }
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
    firstSeen: { logic: 'logic-05' }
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
    firstSeen: { logic: 'logic-05' }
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
    firstSeen: { logic: 'logic-05' }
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
    name: '语义蕴含（逻辑后承）',
    readAs: '读作“语义蕴含”',
    meaning: '左边前提全真的每一种真值赋值下，右边结论都必然为真。',
    example: 'A, A → B ⊨ B。',
    category: 'logic',
    firstSeen: { logic: 'logic-12' }
  },
  {
    id: 'proves',
    glyph: '⊢',
    inlineTokens: ['⊢'],
    name: '语法可证',
    readAs: '读作“可推导出”',
    meaning: '在自然演绎规则系统内，可由左边前提经有限步严格推导出右边结论。',
    example: 'A ∧ B ⊢ A。',
    category: 'logic',
    firstSeen: { logic: 'logic-15' }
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
    firstSeen: { prob: 'prob-01' }
  },

  // ==================== Statistics & Estimation ====================
  {
    id: 'hat-est',
    glyph: 'π̂ / X̂',
    inlineTokens: [],
    name: '估计量 / 预测值（帽子记号）',
    readAs: '读作“……帽（hat）”',
    meaning: '字母头顶加尖帽 ^ 表示由观测数据构造出的估计值或最优预测值，以区别于未知真值。',
    example: '布丰投针模拟中用 π̂ 表示对圆周率 π 的估计；L12 中 X̂ 表示对 X 的预测。',
    category: 'stat',
    firstSeen: { prob: 'prob-09', stat: 'stat-01' }
  },
  {
    id: 'xbar',
    glyph: 'x̄ / X̄',
    inlineTokens: [],
    name: '样本均值（横杠记号）',
    readAs: '读作“x bar（样本均值）”',
    meaning: '字母上方加横线表示 n 个观测值的算术平均 (x₁ + … + xₙ)/n。',
    example: '随着样本量 n 增大，样本均值 X̄ 逐渐向总体均值 μ 收拢。',
    category: 'stat',
    firstSeen: { stat: 'stat-02' }
  },
  {
    id: 'tilde-center',
    glyph: 'X̃',
    inlineTokens: [],
    name: '去均值变量（波浪帽）',
    readAs: '读作“X tilde”',
    meaning: '把随机变量减去其均值得到的中心化变量 X̃ = X − E[X]，满足 E[X̃] = 0，便于简化方差与协方差推导。',
    example: 'Cov(X, Y) = E[X̃ Ỹ]。',
    category: 'stat',
    firstSeen: { prob: 'prob-07', stat: 'stat-08' }
  },
  {
    id: 'chi-square',
    glyph: 'χ²',
    inlineTokens: ['χ²'],
    name: '卡方分布',
    readAs: '读作“卡方（chi-square）”',
    meaning: '自由度为 k 的卡方分布 χ²_k 是 k 个独立标准正态变量平方和的分布；例如若 X ~ N(0,1)，则 X² ~ χ²₁。',
    example: 'L10 中 Y = X² 的导出分布正是自由度为 1 的卡方分布 χ²₁。',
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
    meaning: '决策理论中 A ∼ B 表示决策者对 A 与 B 的满意程度完全相同（即 A ≽ B 且 B ≽ A）。',
    example: '确定性等价 CE 满足：稳拿 CE 现金 ∼ 参与该风险彩票。',
    category: 'dec',
    firstSeen: { dec: 'dec-05' }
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
  ]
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
  'prob-17': ['prob-16']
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
  { glyph: '⇒', symId: 'implies-meta' },
  { glyph: '⇔', symId: 'iff' },
  { glyph: '≠', symId: 'neq' },
  { glyph: '≤', symId: 'leq' },
  { glyph: '≥', symId: 'geq' },
  { glyph: '≈', symId: 'approx' },
  { glyph: '∝', symId: 'propto' },
  { glyph: '~', symId: 'distributed-as' },
  { glyph: '∣', symId: 'cond-bar' },
  { glyph: '⊥', symId: 'indep-or-bottom' },
  { glyph: '∑', symId: 'sum' },
  { glyph: '∏', symId: 'prod' },
  { glyph: '∫', symId: 'integral' },
  { glyph: '∬', symId: 'double-integral' },
  { glyph: '∂', symId: 'partial' },
  { glyph: '∞', symId: 'infty' },
  { glyph: 'Ω', symId: 'sample-space' },
  { glyph: 'ℝ', symId: 'reals' },
  { glyph: 'ᶜ', symId: 'complement' },
  { glyph: 'λ', symId: 'lambda' },
  { glyph: 'μ', symId: 'mu' },
  { glyph: 'σ', symId: 'sigma' },
  { glyph: 'ρ', symId: 'rho' },
  { glyph: 'π', symId: 'stationary-pi' },
  { glyph: 'Φ', symId: 'phi-cdf' },
  { glyph: '×', symId: 'cartesian' },
  { glyph: '±', symId: 'pm' },
  { glyph: '∴', symId: 'therefore' },
  { glyph: '⊨', symId: 'entails' },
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
