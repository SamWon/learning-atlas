// Core mathematical functions, simulation helpers, and safe numeric answer parsing.

export const atLeastOne = (p, n) => (p <= 0 ? 0 : p >= 1 ? (n > 0 ? 1 : 0) : -Math.expm1(n * Math.log1p(-p)))
export const poissonApprox = (p, n) => -Math.expm1(-p * n)
export const minTrialsForHalf = (p) => (p <= 0 ? Infinity : p >= 1 ? 1 : Math.ceil(Math.log(0.5) / Math.log1p(-p)))

// P0: Counting, Inclusion-Exclusion, and Birthday Paradox
export function choose(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return 0
  const m = Math.min(k, n - k)
  let res = 1
  for (let i = 1; i <= m; i++) res = (res * (n - m + i)) / i
  return Math.round(res)
}

export function permute(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return 0
  let res = 1
  for (let i = 0; i < k; i++) res *= (n - i)
  return res
}

export function inclusionExclusion(pA, pB, pAB) {
  const minAB = Math.max(0, pA + pB - 1)
  const maxAB = Math.min(pA, pB)
  const clampedAB = Math.min(maxAB, Math.max(minAB, pAB))
  const union = pA + pB - clampedAB
  return {
    pA,
    pB,
    pAB: clampedAB,
    minAB,
    maxAB,
    pAOnly: pA - clampedAB,
    pBOnly: pB - clampedAB,
    pUnion: union,
    pNeither: Math.max(0, 1 - union),
    valid: pAB >= minAB - 1e-12 && pAB <= maxAB + 1e-12
  }
}

export function birthdayMatchProb(n, days = 365) {
  if (n <= 1) return 0
  if (n > days) return 1
  let logNoMatch = 0
  for (let i = 0; i < n; i++) logNoMatch += Math.log((days - i) / days)
  return -Math.expm1(logNoMatch)
}

// P4: Discrete Random Variables (Binomial, Geometric, Poisson)
function logFactorial(n) {
  let s = 0
  for (let i = 2; i <= n; i++) s += Math.log(i)
  return s
}

export function binomPmf(n, k, p) {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n) return 0
  if (p <= 0) return k === 0 ? 1 : 0
  if (p >= 1) return k === n ? 1 : 0
  const logC = logFactorial(n) - logFactorial(k) - logFactorial(n - k)
  return Math.exp(logC + k * Math.log(p) + (n - k) * Math.log1p(-p))
}

// Geometric: number of trials k = 1, 2, ... until first success (MIT 18.05 convention)
export function geomPmf(k, p) {
  if (!Number.isInteger(k) || k < 1 || p <= 0 || p > 1) return 0
  if (p === 1) return k === 1 ? 1 : 0
  return Math.pow(1 - p, k - 1) * p
}

export function poissonPmf(k, lambda) {
  if (!Number.isInteger(k) || k < 0 || lambda < 0) return 0
  if (lambda === 0) return k === 0 ? 1 : 0
  return Math.exp(-lambda + k * Math.log(lambda) - logFactorial(k))
}

export function discreteDistSeries(kind, params = {}) {
  const points = []
  let mean = 0
  let variance = 0
  let cdf = 0
  if (kind === 'binomial') {
    const n = Math.max(1, Math.round(params.n ?? 20))
    const p = Math.min(1, Math.max(0, params.p ?? 0.25))
    mean = n * p
    variance = n * p * (1 - p)
    for (let k = 0; k <= n; k++) {
      const pmf = binomPmf(n, k, p)
      cdf = Math.min(1, cdf + pmf)
      points.push({ k, pmf, cdf, poissonRef: poissonPmf(k, n * p) })
    }
  } else if (kind === 'geometric') {
    const p = Math.min(1, Math.max(0.05, params.p ?? 0.3))
    const maxK = Math.max(12, Math.min(30, Math.ceil(4 / p)))
    mean = 1 / p
    variance = (1 - p) / (p * p)
    for (let k = 1; k <= maxK; k++) {
      const pmf = geomPmf(k, p)
      cdf = Math.min(1, cdf + pmf)
      points.push({ k, pmf, cdf })
    }
  } else {
    const lambda = Math.max(0.2, params.lambda ?? 4)
    const maxK = Math.max(15, Math.min(36, Math.ceil(lambda + 4 * Math.sqrt(lambda) + 3)))
    mean = lambda
    variance = lambda
    for (let k = 0; k <= maxK; k++) {
      const pmf = poissonPmf(k, lambda)
      cdf = Math.min(1, cdf + pmf)
      points.push({ k, pmf, cdf })
    }
  }
  return { points, mean, variance, sd: Math.sqrt(variance) }
}

// S0: Exploratory Data Analysis & Robust Statistics
function quantileSorted(sorted, q) {
  const n = sorted.length
  if (!n) return NaN
  const pos = (n - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  if (lo === hi) return sorted[lo]
  return sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo])
}

export function sampleStats(values) {
  const sorted = [...values].filter(Number.isFinite).sort((a, b) => a - b)
  const n = sorted.length
  if (!n) return null
  const mean = sorted.reduce((s, x) => s + x, 0) / n
  const variance = n > 1 ? sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1) : 0
  const sd = Math.sqrt(variance)
  const q1 = quantileSorted(sorted, 0.25)
  const median = quantileSorted(sorted, 0.5)
  const q3 = quantileSorted(sorted, 0.75)
  const iqr = q3 - q1
  const lowerFence = q1 - 1.5 * iqr
  const upperFence = q3 + 1.5 * iqr
  const outliers = sorted.filter(x => x < lowerFence || x > upperFence)
  const nonOutliers = sorted.filter(x => x >= lowerFence && x <= upperFence)
  return {
    sorted,
    n,
    mean,
    median,
    sd,
    q1,
    q3,
    iqr,
    min: sorted[0],
    max: sorted[n - 1],
    whiskerLow: nonOutliers.length ? nonOutliers[0] : sorted[0],
    whiskerHigh: nonOutliers.length ? nonOutliers[nonOutliers.length - 1] : sorted[n - 1],
    lowerFence,
    upperFence,
    outliers
  }
}

// S3: Bootstrap Resampling & Omission Probability
export const bootstrapOmissionProb = (n) => (n <= 0 ? 1 : Math.pow(1 - 1 / n, n))

export function bootstrapMeans(sample, B = 500, random = Math.random) {
  const n = sample.length
  if (!n) return null
  const origMean = sample.reduce((s, x) => s + x, 0) / n
  const means = []
  for (let b = 0; b < B; b++) {
    let sum = 0
    for (let i = 0; i < n; i++) sum += sample[Math.floor(random() * n)]
    means.push(sum / n)
  }
  const sorted = [...means].sort((a, b) => a - b)
  const meanOfMeans = means.reduce((s, x) => s + x, 0) / B
  const se = Math.sqrt(means.reduce((s, x) => s + (x - meanOfMeans) ** 2, 0) / Math.max(1, B - 1))
  const ciLow = quantileSorted(sorted, 0.025)
  const ciHigh = quantileSorted(sorted, 0.975)
  return { means, sorted, origMean, meanOfMeans, se, ciLow, ciHigh }
}

// P3: Bayes & Sequential Updating
export const posterior = (p, t, f) => (p * t) / (p * t + (1 - p) * f)
export const likelihoodRatio = (t, f) => (f === 0 ? Infinity : t / f)
export function posteriorSequential(p, t, f, k = 1, independent = true) {
  const power = independent ? Math.max(1, k) : 1
  const num = p * Math.pow(t, power)
  const den = num + (1 - p) * Math.pow(f, power)
  return den === 0 ? 0 : num / den
}

// D1: Decision Threshold & EVPI
export const compare = (p, loss, cost) => Math.sign(cost * 100 - p * loss)

export function decisionMetrics(p, loss, cost, detectRate = 1) {
  const releaseLoss = p * loss
  const inspectLoss = cost + p * (1 - detectRate) * loss
  const threshold = detectRate > 0 && loss > 0 ? cost / (detectRate * loss) : Infinity
  const eps = 1e-9
  const bestAction = inspectLoss + eps < releaseLoss ? 'inspect' : releaseLoss + eps < inspectLoss ? 'release' : 'tie'
  const defectOpt = Math.min(cost + (1 - detectRate) * loss, loss)
  const perfectInfoLoss = p * defectOpt
  const noInfoLoss = Math.min(releaseLoss, inspectLoss)
  const evpi = Math.max(0, noInfoLoss - perfectInfoLoss)
  return { releaseLoss, inspectLoss, threshold, bestAction, evpi, noInfoLoss, perfectInfoLoss }
}

// D2: Decisions under Ignorance & Expected Utility / Risk Aversion
export function ignoranceAnalysis(matrix, actNames, stateNames, alpha = 0.5) {
  const rows = matrix.length
  const cols = matrix[0].length
  const colMax = Array.from({ length: cols }, (_, c) => Math.max(...matrix.map(r => r[c])))
  const regret = matrix.map(row => row.map((val, c) => colMax[c] - val))
  const rowMins = matrix.map(r => Math.min(...r))
  const rowMaxs = matrix.map(r => Math.max(...r))
  const hurwicz = matrix.map((_, i) => alpha * rowMaxs[i] + (1 - alpha) * rowMins[i])
  const maxRegrets = regret.map(r => Math.max(...r))
  const laplace = matrix.map(r => r.reduce((s, x) => s + x, 0) / cols)

  // Check strict dominance: act i strictly dominates act j iff matrix[i][c] > matrix[j][c] for all c
  const strictlyDominatedBy = Array(rows).fill(null)
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < rows; i++) {
      if (i === j) continue
      if (matrix[i].every((v, c) => v > matrix[j][c])) {
        strictlyDominatedBy[j] = actNames[i]
        break
      }
    }
  }

  const argMax = arr => arr.indexOf(Math.max(...arr))
  const argMin = arr => arr.indexOf(Math.min(...arr))
  return {
    actNames,
    stateNames,
    matrix,
    colMax,
    regret,
    rowMins,
    rowMaxs,
    hurwicz,
    maxRegrets,
    laplace,
    strictlyDominatedBy,
    winners: {
      maximin: actNames[argMax(rowMins)],
      maximax: actNames[argMax(rowMaxs)],
      hurwicz: actNames[argMax(hurwicz)],
      minimaxRegret: actNames[argMin(maxRegrets)],
      laplace: actNames[argMax(laplace)]
    }
  }
}

export function crraUtility(w, gamma) {
  if (w <= 0) return gamma >= 1 ? -Infinity : 0
  if (Math.abs(gamma - 1) < 1e-9) return Math.log(w)
  return Math.pow(w, 1 - gamma) / (1 - gamma)
}

export function crraInverse(u, gamma) {
  if (Math.abs(gamma - 1) < 1e-9) return Math.exp(u)
  const inner = u * (1 - gamma)
  if (inner <= 0) return 0
  return Math.pow(inner, 1 / (1 - gamma))
}

export function riskMetrics(wLow, wHigh, pHigh, gamma) {
  const expectedWealth = (1 - pHigh) * wLow + pHigh * wHigh
  const uLow = crraUtility(wLow, gamma)
  const uHigh = crraUtility(wHigh, gamma)
  const expectedUtility = (1 - pHigh) * uLow + pHigh * uHigh
  const uOfExpected = crraUtility(expectedWealth, gamma)
  const certaintyEquivalent = crraInverse(expectedUtility, gamma)
  const riskPremium = expectedWealth - certaintyEquivalent
  return {
    expectedWealth,
    uLow,
    uHigh,
    expectedUtility,
    uOfExpected,
    certaintyEquivalent,
    riskPremium
  }
}

// L0: Argument Validity & Soundness Cases
export const argumentCases = [
  {
    id: 'sound-syllogism',
    title: '案例 1 · 经典有效且健全',
    premises: ['所有哺乳动物都有脊椎。', '鲸鱼是哺乳动物。'],
    conclusion: '鲸鱼有脊椎。',
    premisesTrue: true,
    valid: true,
    sound: true,
    explain: '三段论结构严格保真（演绎有效），且两条生物学前提在现实中都为真，因此论证既有效又健全，结论必然为真。'
  },
  {
    id: 'valid-unsound',
    title: '案例 2 · 企鹅悖论（有效但不健全）',
    premises: ['所有的鸟都会飞。', '企鹅是一种鸟。'],
    conclusion: '企鹅会飞。',
    premisesTrue: false,
    valid: true,
    sound: false,
    explain: '逻辑骨架（∀x(B(x)→F(x)), B(p) ∴ F(p)）无可挑剔，不可能出现前提全真而结论假的情形，故严格有效；但第一条前提在现实中为假，故不健全！'
  },
  {
    id: 'all-true-invalid',
    title: '案例 3 · 全真却无效（最易踩坑）',
    premises: ['北京在中国。', '2 + 2 = 4。'],
    conclusion: '地球绕着太阳转。',
    premisesTrue: true,
    valid: false,
    sound: false,
    explain: '三句话在现实中全都千真万确，但前提与结论毫无逻辑推导关系：可以轻松构造一个“北京在中国且 2+2=4，但地球不绕太阳转”的逻辑反例情形，因此无效且不健全！'
  },
  {
    id: 'explosion',
    title: '案例 4 · 矛盾前提爆炸（空真有效、永不健全）',
    premises: ['今天在下雨（R）。', '今天没有下雨（¬R）。'],
    conclusion: '月球是奶酪做的（M）。',
    premisesTrue: false,
    valid: true,
    sound: false,
    explain: '前提 R 与 ¬R 不可能同时为真，因此不存在任何使“前提全真且结论假”的反例！在经典逻辑下它演绎有效（爆炸原理），却因前提矛盾而永远不可能健全。'
  },
  {
    id: 'affirm-consequent-case',
    title: '案例 5 · 肯定后件谬误（无效）',
    premises: ['如果服务器宕机，监控灯就会变红。', '监控灯变红了。'],
    conclusion: '服务器宕机了。',
    premisesTrue: true,
    valid: false,
    sound: false,
    explain: '反例情形：服务器正常运行，但监控线路故障导致红灯亮起——两前提全真而结论为假，故结构无效！'
  },
  {
    id: 'tautology-conc',
    title: '案例 6 · 永真结论（有效且健全）',
    premises: ['上海在亚洲。'],
    conclusion: '明天要么下雨，要么不下雨（R ∨ ¬R）。',
    premisesTrue: true,
    valid: true,
    sound: true,
    explain: '结论 R ∨ ¬R 是重言式（在任何情形下都不可能为假），故永远找不到使结论为假的反例，论证演绎有效；且前提为真，因此在经典逻辑定义下健全。'
  }
]

// L2: Interactive Fitch Natural Deduction Puzzles
export const deductionPuzzles = [
  {
    id: 'hyp-syllogism',
    title: '定理 1 · 假言三段论（→ 引入子证明）',
    goal: 'A → B, B → C ⊢ A → C',
    premises: [
      { line: 1, formula: 'A → B', rule: '前提', depth: 0 },
      { line: 2, formula: 'B → C', rule: '前提', depth: 0 }
    ],
    steps: [
      {
        prompt: '目标结论是条件句 A → C。使用反向工作法，第一步应开启子证明并临时假设什么？',
        options: [
          { formula: 'A', rule: '假设（为证 →I）', depth: 1, ok: true, note: '正确！要引入 A → C，就在子证明首行临时假设前件 A。' },
          { formula: 'C', rule: '假设（为证 →I）', depth: 1, ok: false, note: '假设结论 C 是循环论证，无法合法推出 A → C。' },
          { formula: '¬A', rule: '假设（为证 ¬I）', depth: 1, ok: false, note: '目标不是否定句，先直接假设前件 A 更简洁。' }
        ]
      },
      {
        prompt: '在子证明内部已知 A（第 3 行），结合第 1 行 A → B，应用哪条消去规则？',
        options: [
          { formula: 'B', rule: '→E (1, 3)', depth: 1, ok: true, note: '正确！条件消去（Modus Ponens）由 A → B 与 A 合法推出 B。' },
          { formula: 'C', rule: '→E (2, 3)', depth: 1, ok: false, note: '第 2 行前件是 B 不是 A，尚不能直接与第 3 行配对。' },
          { formula: 'A ∧ B', rule: '∧I (1, 3)', depth: 1, ok: false, note: '第 1 行是 A → B 而不是 B，不能用 ∧I 得到 A ∧ B。' }
        ]
      },
      {
        prompt: '现在子证明内有了 B（第 4 行），结合第 2 行 B → C 推出什么？',
        options: [
          { formula: 'C', rule: '→E (2, 4)', depth: 1, ok: true, note: '正确！再次使用 →E，在子证明内成功到达目标后件 C。' },
          { formula: 'B → C', rule: 'R (2)', depth: 1, ok: false, note: '仅重复前提没有推进到目标 C。' },
          { formula: '⊥', rule: '¬E (2, 4)', depth: 1, ok: false, note: 'B 与 B → C 并不矛盾，不能推出 ⊥。' }
        ]
      },
      {
        prompt: '子证明已从假设 A（第 3 行）推出 C（第 5 行）。现在关闭子证明并卸载假设：',
        options: [
          { formula: 'A → C', rule: '→I (3–5)', depth: 0, ok: true, note: '证明完成！条件引入规则关闭第 3–5 行子证明并输出全局结论 A → C。' },
          { formula: 'C', rule: 'R (5)', depth: 0, ok: false, note: '严重违规！绝不能把已关闭子证明里的第 5 行直接抄到外层！' },
          { formula: 'C → A', rule: '→I (3–5)', depth: 0, ok: false, note: '条件方向写反了：从假设 A 推出 C 得到的是 A → C。' }
        ]
      }
    ]
  },
  {
    id: 'modus-tollens',
    title: '定理 2 · 否定后件（归谬法 ¬I）',
    goal: 'A → B, ¬B ⊢ ¬A',
    premises: [
      { line: 1, formula: 'A → B', rule: '前提', depth: 0 },
      { line: 2, formula: '¬B', rule: '前提', depth: 0 }
    ],
    steps: [
      {
        prompt: '目标结论是否定句 ¬A。使用否定引入（¬I / 归谬法），应临时假设什么？',
        options: [
          { formula: 'A', rule: '假设（为证 ¬I）', depth: 1, ok: true, note: '正确！为证 ¬A，临时假设其反面 A，目标是在子证明内推出矛盾 ⊥。' },
          { formula: '¬A', rule: '假设（为证 ¬I）', depth: 1, ok: false, note: '假设 ¬A 是打算直接用结论，无法导出 ¬A。' },
          { formula: 'B', rule: '假设（为证 ¬I）', depth: 1, ok: false, note: '假设 B 只能导出 ¬B（已给出），无法推出 ¬A。' }
        ]
      },
      {
        prompt: '在子证明内有了 A（第 3 行），结合前提第 1 行 A → B 推出：',
        options: [
          { formula: 'B', rule: '→E (1, 3)', depth: 1, ok: true, note: '正确！推出 B 后，它立刻与前提第 2 行 ¬B 迎头相撞。' },
          { formula: '¬A', rule: '→E (1, 2)', depth: 1, ok: false, note: '基本规则中 →E 不能直接对 ¬B 反向使用，这正是我们要推导的定理！' },
          { formula: '⊥', rule: '¬E (1, 3)', depth: 1, ok: false, note: 'A → B 与 A 并不构成矛盾。' }
        ]
      },
      {
        prompt: '子证明内已有 B（第 4 行），外层有 ¬B（第 2 行）。应用矛盾引入/否定消去规则：',
        options: [
          { formula: '⊥', rule: '¬E (4, 2)', depth: 1, ok: true, note: '正确！同时持有 B 与 ¬B 即可推出逻辑矛盾 ⊥。' },
          { formula: '¬A', rule: '¬E (4, 2)', depth: 1, ok: false, note: '先在子证明内显式写出矛盾 ⊥，再退出子证明引用 ¬I。' },
          { formula: 'B ∧ ¬B', rule: '→E (4, 2)', depth: 1, ok: false, note: '规则写错了（合取引入是 ∧I，且直接用 ¬E 得 ⊥ 更标准）。' }
        ]
      },
      {
        prompt: '从假设 A（第 3 行）已推出矛盾 ⊥（第 5 行），关闭子证明：',
        options: [
          { formula: '¬A', rule: '¬I (3–5)', depth: 0, ok: true, note: '证明完成！这就用最基本的三条规则严格推出了导出规则 Modus Tollens！' },
          { formula: 'A', rule: '⊥E (5)', depth: 0, ok: false, note: '不能跨越关闭的子证明引用第 5 行。' },
          { formula: '¬B', rule: '¬I (3–5)', depth: 0, ok: false, note: '卸载的是子证明首行假设 A，故结论是 ¬A。' }
        ]
      }
    ]
  },
  {
    id: 'conj-comm',
    title: '定理 3 · 合取交换律与条件包装',
    goal: '⊢ (P ∧ Q) → (Q ∧ P)',
    premises: [],
    steps: [
      {
        prompt: '无前提证明重言式 (P ∧ Q) → (Q ∧ P)，第 1 行先开启子证明假设前件：',
        options: [
          { formula: 'P ∧ Q', rule: '假设（为证 →I）', depth: 1, ok: true, note: '正确！零前提证明条件句重言式，直接从假设前件 P ∧ Q 开始。' },
          { formula: 'P', rule: '假设（为证 →I）', depth: 1, ok: false, note: '前件是整个合取式 P ∧ Q，而不是单独的 P。' },
          { formula: 'Q ∧ P', rule: '假设（为证 →I）', depth: 1, ok: false, note: '那是我们要证明的后件，不能直接假设。' }
        ]
      },
      {
        prompt: '使用合取消去 ∧E 拆出右支 Q：',
        options: [
          { formula: 'Q', rule: '∧E (1)', depth: 1, ok: true, note: '正确！∧E 可从 P ∧ Q 中分别提取 P 和 Q。' },
          { formula: 'Q ∧ P', rule: '∧E (1)', depth: 1, ok: false, note: '∧E 每次提取单个合取支，交换律需要拆开再重组。' },
          { formula: 'P ∨ Q', rule: '∨I (1)', depth: 1, ok: false, note: '这不是目标所需的中间步骤。' }
        ]
      },
      {
        prompt: '再使用 ∧E 拆出左支 P（第 3 行），随后按相反顺序重组为 Q ∧ P（第 4 行）：',
        options: [
          { formula: 'P；接着 Q ∧ P', rule: '∧E (1)；∧I (2, 3)', depth: 1, ok: true, note: '正确！先拆出 P，再用 ∧I 按 (Q, P) 顺序拼出 Q ∧ P。' },
          { formula: 'Q ∧ P', rule: '∧I (1, 2)', depth: 1, ok: false, note: '尚未拆出单独的 P，不能直接与 Q 用 ∧I。' },
          { formula: 'P → Q', rule: '→I (1–2)', depth: 1, ok: false, note: '第 1 行假设的是 P ∧ Q 而非 P。' }
        ]
      },
      {
        prompt: '关闭子证明，无前提导出最终重言式：',
        options: [
          { formula: '(P ∧ Q) → (Q ∧ P)', rule: '→I (1–4)', depth: 0, ok: true, note: '证毕！零前提推出了逻辑定理（TFL 定理），证明了合取交换律的语法可证性。' },
          { formula: 'Q ∧ P', rule: 'R (4)', depth: 0, ok: false, note: '严禁把子证明里的行直接拿到外层！' },
          { formula: '(Q ∧ P) → (P ∧ Q)', rule: '→I (1–4)', depth: 0, ok: false, note: '方向与子证明首尾不符。' }
        ]
      }
    ]
  }
]

// L4: Induction Verification & Bogus Proof Diagnostic Data
export function checkInductionProp(kind, n) {
  if (kind === 'odd-sum') {
    let lhs = 0
    for (let i = 1; i <= n; i++) lhs += 2 * i - 1
    const rhs = n * n
    return {
      n,
      lhs,
      rhs,
      holds: lhs === rhs,
      formulaText: `∑ᵢ₌₁ⁿ (2i − 1) = n²`,
      stepText: `n=${n}：前 ${n} 个奇数和 = ${lhs}，n² = ${rhs}；从 k 推到 k+1：k² + (2k+1) = (k+1)² 恒成立。`
    }
  }
  if (kind === 'div3') {
    const val = Math.pow(4, n) - 1
    return {
      n,
      lhs: val,
      rhs: val / 3,
      holds: val % 3 === 0,
      formulaText: `3 ∣ (4ⁿ − 1)`,
      stepText: `n=${n}：4^${n} − 1 = ${val} = 3 × ${val / 3}；归纳步：4^(k+1)−1 = 4(4^k−1) + 3，显然仍被 3 整除。`
    }
  }
  if (kind === 'missing-base') {
    const lhs = (n * (n + 1)) / 2
    const rhs = lhs + 1
    return {
      n,
      lhs,
      rhs,
      holds: false,
      formulaText: `【伪命题】∑ᵢ₌₁ⁿ i = n(n+1)/2 + 1`,
      stepText: `n=${n}：真实和 = ${lhs} ≠ ${rhs}！尽管归纳步 P(k)→P(k+1)（两边同加 k+1）完全正确，但奠基步 n=1 处 1 ≠ 2 失败，整个多米诺从未倒下！`
    }
  }
  // all-horses bogus proof
  const overlap = Math.max(0, n - 2)
  return {
    n,
    lhs: Math.max(1, n - 1),
    rhs: overlap,
    holds: n === 1,
    brokenTransition: n === 2,
    formulaText: `【伪证明】任意 n 匹马同色`,
    stepText: n === 1
      ? 'n=1（奠基步）：集合 {马1} 只有 1 匹马，自然与自身同色——奠基步完全为真！'
      : n === 2
        ? '★ 断口捕获（n=1 → n=2）：前 1 匹 {马1} 与后 1 匹 {马2} 的公共交集为空集 ∅（重叠数 = 0）！不存在中间马匹传递同色关系，归纳步在此彻底断裂！'
        : `n=${n}：前 ${n - 1} 匹与后 ${n - 1} 匹确实有 ${overlap} 匹公共马匹——如果 P(${n - 1}) 真的成立，这一步原本没毛病，但早在 n=2 时链条就已断掉！`
  }
}

// L1 & L3 & S1 & S2: Existing math helpers
export const truthRows = [[true, true], [true, false], [false, true], [false, false]]
export const refutesConverse = (a, b) => (!a || b) && b && !a

export const truthPresets = [
  {
    id: 'converse',
    name: '原命题 vs 逆命题',
    desc: '检查 A → B 是否推出 B → A（寻找前提 A → B 为真但结论 B → A 为假的反例行）。',
    cols: ['A → B', 'B → A'],
    eval: (a, b) => [!a || b, !b || a],
    isCounterexample: (a, b) => (!a || b) && !(!b || a),
    verdict: '不等价 / 推不出。当 A 假、B 真时，A → B 为真而 B → A 为假，这就是唯一反例。'
  },
  {
    id: 'contrapositive',
    name: '原命题 vs 逆否命题',
    desc: '比较 A → B 与 ¬B → ¬A 在全部四种赋值下的真值。',
    cols: ['A → B', '¬B → ¬A'],
    eval: (a, b) => [!a || b, b || !a],
    isCounterexample: (a, b) => (!a || b) !== (b || !a),
    verdict: '严格逻辑等价。四行真值完全一致，不存在任何反例赋值。'
  },
  {
    id: 'affirm-consequent',
    name: '肯定后件谬误',
    desc: '前提：A → B 与 B；结论：A。寻找所有前提为真而结论为假的反例行。',
    cols: ['A → B', 'B', '结论 A'],
    eval: (a, b) => [!a || b, b, a],
    isCounterexample: (a, b) => (!a || b) && b && !a,
    verdict: '论证无效（肯定后件谬误）。第 3 行（A 假、B 真）使全部前提为真而结论 A 为假。'
  },
  {
    id: 'modus-tollens',
    name: '否定后件（有效推理）',
    desc: '前提：A → B 与 ¬B；结论：¬A。检验是否存在反例行。',
    cols: ['A → B', '¬B', '结论 ¬A'],
    eval: (a, b) => [!a || b, !b, !a],
    isCounterexample: (a, b) => (!a || b) && !b && a,
    verdict: '论证有效（Modus Tollens）。唯一同时满足两个前提的是第 4 行，该行结论 ¬A 必为真。'
  },
  {
    id: 'deny-antecedent',
    name: '否定前件谬误',
    desc: '前提：A → B 与 ¬A；结论：¬B。寻找所有前提为真而结论为假的反例行。',
    cols: ['A → B', '¬A', '结论 ¬B'],
    eval: (a, b) => [!a || b, !a, !b],
    isCounterexample: (a, b) => (!a || b) && !a && b,
    verdict: '论证无效（否定前件谬误）。第 3 行（A 假、B 真）使 A → B 与 ¬A 均为真，但 ¬B 为假。'
  },
  {
    id: 'demorgan',
    name: '德摩根律',
    desc: '比较 ¬(A ∨ B) 与 (¬A) ∧ (¬B) 的真值列。',
    cols: ['¬(A ∨ B)', '¬A ∧ ¬B'],
    eval: (a, b) => [!(a || b), !a && !b],
    isCounterexample: (a, b) => !(a || b) !== (!a && !b),
    verdict: '严格逻辑等价。四行真值完全一致，这正是“至少一次”补集公式的逻辑基石。'
  }
]

export const quantifiers = ([a, b, c, d]) => [(a || b) && (c || d), (a && c) || (b && d)]

export function quantifiersGrid(grid, rows = 3, cols = 3) {
  const rowHasTrue = Array.from({ length: rows }, (_, r) => {
    for (let c = 0; c < cols; c++) if (grid[r * cols + c]) return true
    return false
  })
  const colAllTrue = Array.from({ length: cols }, (_, c) => {
    for (let r = 0; r < rows; r++) if (!grid[r * cols + c]) return false
    return true
  })
  const forAllExists = rowHasTrue.every(Boolean)
  const existsForAll = colAllTrue.some(Boolean)
  return {
    rowHasTrue,
    colAllTrue,
    forAllExists,
    existsForAll,
    existsForAllNot: !forAllExists,
    forAllExistsNot: !existsForAll
  }
}

export function mseDecomposition(w, v, mu1 = 0.9, mu2 = 0.4, n = 200) {
  const trueMean = w * mu1 + (1 - w) * mu2
  const sampleMean = v * mu1 + (1 - v) * mu2
  const bias = sampleMean - trueMean
  const variance = (sampleMean * (1 - sampleMean)) / Math.max(1, n)
  const mse = variance + bias * bias
  return { trueMean, sampleMean, bias, variance, mse }
}

export function simpsonRates(highShareTreat, highShareCtrl = 0.2, rateHigh = 0.9, rateLow = 0.4) {
  const treatPooled = highShareTreat * rateHigh + (1 - highShareTreat) * rateLow
  const ctrlPooled = highShareCtrl * rateHigh + (1 - highShareCtrl) * rateLow
  return {
    rateHigh,
    rateLow,
    treatPooled,
    ctrlPooled,
    pooledDiff: treatPooled - ctrlPooled,
    stratumDiff: 0
  }
}

export function simulate(p, n, repetitions, random = Math.random) {
  let hits = 0
  for (let trial = 0; trial < repetitions; trial++) {
    for (let i = 0; i < n; i++) {
      if (random() < p) { hits++; break }
    }
  }
  return hits / repetitions
}

export function permutationTrial(promoted = 35, total = 48, groupA = 24, random = Math.random) {
  const deck = Array.from({ length: total }, (_, i) => (i < promoted ? 1 : 0))
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  let malePromoted = 0
  for (let i = 0; i < groupA; i++) malePromoted += deck[i]
  const femalePromoted = promoted - malePromoted
  const diff = malePromoted / groupA - femalePromoted / (total - groupA)
  return { malePromoted, femalePromoted, diff }
}

export function permutationDistribution(runs = 200, random = Math.random) {
  const observed = 21 / 24 - 14 / 24
  const diffs = []
  let extremeCount = 0
  for (let i = 0; i < runs; i++) {
    const { diff } = permutationTrial(35, 48, 24, random)
    diffs.push(diff)
    if (diff >= observed - 1e-12) extremeCount++
  }
  return { diffs, extremeCount, pValue: extremeCount / runs, observed }
}

// Safe numeric/fraction/percentage parser without eval.
export function parseNumericInput(raw) {
  if (typeof raw !== 'string') return null
  const s = raw.trim().replace(/，/g, ',').replace(/％/g, '%').replace(/\s+/g, '')
  if (!s) return null
  const isPercent = s.endsWith('%')
  const core = isPercent ? s.slice(0, -1) : s
  let value
  const frac = core.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/)
  if (frac) {
    const num = Number(frac[1])
    const den = Number(frac[2])
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null
    value = num / den
  } else if (/^[+-]?\d+(?:\.\d+)?$/.test(core)) {
    value = Number(core)
  } else {
    return null
  }
  if (!Number.isFinite(value)) return null
  return { value, isPercent }
}

export function checkNumericAnswer(raw, expected, { tol = 0.005, unit = '' } = {}) {
  const parsed = parseNumericInput(raw)
  if (!parsed) return { valid: false, correct: false, parsed: null }
  let val = parsed.value
  if (unit === '%') {
    if (!parsed.isPercent && val > 0 && val <= 1 && expected > 1) val *= 100
  } else if (unit === 'prob') {
    if (parsed.isPercent) val /= 100
  } else if (parsed.isPercent) {
    val /= 100
  }
  return { valid: true, correct: Math.abs(val - expected) <= tol, parsed: val }
}

// ============================================================================
// Remaining 9 Advanced Courses Math Engines (P5-P7, S4-S6, L5, D3-D4)
// ============================================================================

// P5: Continuous Random Variables (Normal, Exponential, Beta, Uniform)
export function erfApprox(x) {
  const sign = x < 0 ? -1 : 1
  const ax = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * ax)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax)
  return sign * y
}

export function normalPdf(x, mu = 0, sigma = 1) {
  const z = (x - mu) / sigma
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI))
}

export function normalCdf(x, mu = 0, sigma = 1) {
  return 0.5 * (1 + erfApprox((x - mu) / (sigma * Math.SQRT2)))
}

export function normalQuantile(p) {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  let lo = -8, hi = 8
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi)
    if (normalCdf(mid) < p) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export const expPdf = (x, lambda = 1) => (x < 0 || lambda <= 0 ? 0 : lambda * Math.exp(-lambda * x))
export const expCdf = (x, lambda = 1) => (x < 0 || lambda <= 0 ? 0 : -Math.expm1(-lambda * x))

export function logGamma(z) {
  const g = 7
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ]
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z)
  const zm = z - 1
  let x = p[0]
  for (let i = 1; i < g + 2; i++) x += p[i] / (zm + i)
  const t = zm + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x)
}

export function betaPdf(x, alpha, beta) {
  if (x <= 0 || x >= 1 || alpha <= 0 || beta <= 0) return 0
  const logB = logGamma(alpha) + logGamma(beta) - logGamma(alpha + beta)
  return Math.exp((alpha - 1) * Math.log(x) + (beta - 1) * Math.log1p(-x) - logB)
}

function betaContinuedFraction(x, a, b) {
  const maxIter = 200
  const eps = 3e-12
  const fpMin = 1e-30
  const qab = a + b, qap = a + 1, qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < fpMin) d = fpMin
  d = 1 / d
  let h = d
  for (let m = 1; m <= maxIter; m++) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < fpMin) d = fpMin
    c = 1 + aa / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    h *= d * c
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))
    d = 1 + aa * d
    if (Math.abs(d) < fpMin) d = fpMin
    c = 1 + aa / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < eps) break
  }
  return h
}

export function betaCdf(x, alpha, beta) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const logB = logGamma(alpha) + logGamma(beta) - logGamma(alpha + beta)
  const bt = Math.exp(alpha * Math.log(x) + beta * Math.log1p(-x) - logB)
  if (x < (alpha + 1) / (alpha + beta + 2)) {
    return (bt * betaContinuedFraction(x, alpha, beta)) / alpha
  }
  return 1 - (bt * betaContinuedFraction(1 - x, beta, alpha)) / beta
}

export function betaQuantile(p, alpha, beta) {
  if (p <= 0) return 0
  if (p >= 1) return 1
  let lo = 0, hi = 1
  for (let i = 0; i < 55; i++) {
    const mid = 0.5 * (lo + hi)
    if (betaCdf(mid, alpha, beta) < p) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

export function continuousDistSummary(kind, params = {}, a = 0, b = 1) {
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  let xMin = -4, xMax = 4, mean = 0, variance = 1, pdfFn, cdfFn
  if (kind === 'normal') {
    const mu = params.mu ?? 0
    const sigma = Math.max(0.2, params.sigma ?? 1)
    mean = mu
    variance = sigma * sigma
    xMin = mu - 4 * sigma
    xMax = mu + 4 * sigma
    pdfFn = x => normalPdf(x, mu, sigma)
    cdfFn = x => normalCdf(x, mu, sigma)
  } else if (kind === 'exponential') {
    const lambda = Math.max(0.1, params.lambda ?? 1)
    mean = 1 / lambda
    variance = 1 / (lambda * lambda)
    xMin = 0
    xMax = Math.max(4, 5 / lambda)
    pdfFn = x => expPdf(x, lambda)
    cdfFn = x => expCdf(x, lambda)
  } else if (kind === 'beta') {
    const alpha = Math.max(0.5, params.alpha ?? 2)
    const beta = Math.max(0.5, params.beta ?? 5)
    mean = alpha / (alpha + beta)
    variance = (alpha * beta) / ((alpha + beta) ** 2 * (alpha + beta + 1))
    xMin = 0
    xMax = 1
    pdfFn = x => betaPdf(Math.min(0.996, Math.max(0.004, x)), alpha, beta)
    cdfFn = x => betaCdf(x, alpha, beta)
  } else {
    const uA = params.uA ?? 0
    const uB = Math.max(uA + 0.1, params.uB ?? 0.5)
    mean = 0.5 * (uA + uB)
    variance = ((uB - uA) ** 2) / 12
    xMin = uA - 0.2 * (uB - uA)
    xMax = uB + 0.2 * (uB - uA)
    pdfFn = x => (x >= uA && x <= uB ? 1 / (uB - uA) : 0)
    cdfFn = x => (x <= uA ? 0 : x >= uB ? 1 : (x - uA) / (uB - uA))
  }
  const steps = 120
  const points = []
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (i / steps) * (xMax - xMin)
    points.push({ x, pdf: pdfFn(x), cdf: cdfFn(x) })
  }
  const probInterval = Math.max(0, Math.min(1, cdfFn(hi) - cdfFn(lo)))
  return { points, xMin, xMax, mean, variance, sd: Math.sqrt(variance), probInterval, lo, hi, pdfFn, cdfFn }
}

// P6: Joint Distributions, Covariance, Correlation, Adam's & Eve's Laws
export function bivariateTableStats(xVals, yVals, rawMatrix) {
  const total = rawMatrix.reduce((s, row) => s + row.reduce((rs, v) => rs + v, 0), 0)
  const matrix = rawMatrix.map(row => row.map(v => (total > 0 ? v / total : 0)))
  const pX = xVals.map((_, r) => matrix[r].reduce((s, v) => s + v, 0))
  const pY = yVals.map((_, c) => matrix.reduce((s, row) => s + row[c], 0))
  const meanX = xVals.reduce((s, x, r) => s + x * pX[r], 0)
  const meanY = yVals.reduce((s, y, c) => s + y * pY[c], 0)
  const varX = xVals.reduce((s, x, r) => s + (x - meanX) ** 2 * pX[r], 0)
  const varY = yVals.reduce((s, y, c) => s + (y - meanY) ** 2 * pY[c], 0)
  let exy = 0
  let maxIndepDiff = 0
  for (let r = 0; r < xVals.length; r++) {
    for (let c = 0; c < yVals.length; c++) {
      exy += xVals[r] * yVals[c] * matrix[r][c]
      maxIndepDiff = Math.max(maxIndepDiff, Math.abs(matrix[r][c] - pX[r] * pY[c]))
    }
  }
  const cov = exy - meanX * meanY
  const sdX = Math.sqrt(Math.max(0, varX))
  const sdY = Math.sqrt(Math.max(0, varY))
  const corr = sdX > 1e-12 && sdY > 1e-12 ? cov / (sdX * sdY) : 0

  const condMeanY = xVals.map((_, r) => {
    if (pX[r] <= 1e-12) return 0
    return yVals.reduce((s, y, c) => s + y * (matrix[r][c] / pX[r]), 0)
  })
  const condVarY = xVals.map((_, r) => {
    if (pX[r] <= 1e-12) return 0
    const m = condMeanY[r]
    return yVals.reduce((s, y, c) => s + (y - m) ** 2 * (matrix[r][c] / pX[r]), 0)
  })
  const eCondMean = xVals.reduce((s, _, r) => s + pX[r] * condMeanY[r], 0) // Adam's Law === meanY
  const eCondVar = xVals.reduce((s, _, r) => s + pX[r] * condVarY[r], 0)
  const varCondMean = xVals.reduce((s, _, r) => s + pX[r] * (condMeanY[r] - eCondMean) ** 2, 0)
  return {
    matrix, pX, pY, meanX, meanY, varX, varY, sdX, sdY, cov, corr,
    independent: maxIndepDiff < 1e-9,
    condMeanY, condVarY, eCondMean, eCondVar, varCondMean
  }
}

export function uncorrelatedNonlinearStats(xs = [-2, -1, 0, 1, 2]) {
  const n = xs.length
  const ys = xs.map(x => x * x)
  const meanX = xs.reduce((s, x) => s + x, 0) / n
  const meanY = ys.reduce((s, y) => s + y, 0) / n
  const cov = xs.reduce((s, x, i) => s + (x - meanX) * (ys[i] - meanY), 0) / n
  const varX = xs.reduce((s, x) => s + (x - meanX) ** 2, 0) / n
  const varY = ys.reduce((s, y) => s + (y - meanY) ** 2, 0) / n
  const corr = varX > 0 && varY > 0 ? cov / Math.sqrt(varX * varY) : 0
  return { xs, ys, meanX, meanY, cov, corr, independent: false }
}

// P7: Inequalities, CLT Simulation, and Markov Chains
export const markovBound = (mean, t) => (t <= 0 ? 1 : Math.min(1, Math.max(0, mean / t)))
export const chebyshevBound = (sd, eps) => (eps <= 0 ? 1 : Math.min(1, (sd * sd) / (eps * eps)))
export const hoeffdingBound = (n, eps, rangeWidth = 1) => (
  eps <= 0 ? 1 : Math.min(1, 2 * Math.exp((-2 * n * eps * eps) / (rangeWidth * rangeWidth)))
)

export function cltSampleMeans(parentKind, n = 20, trials = 400, random = Math.random) {
  let theoMean = 0.5, theoVar = 1 / 12
  let drawOne
  if (parentKind === 'exp') {
    theoMean = 1
    theoVar = 1
    drawOne = () => -Math.log(Math.max(1e-12, 1 - random()))
  } else if (parentKind === 'bernoulli') {
    theoMean = 0.2
    theoVar = 0.16
    drawOne = () => (random() < 0.2 ? 1 : 0)
  } else {
    theoMean = 0.5
    theoVar = 1 / 12
    drawOne = () => random()
  }
  const means = []
  for (let t = 0; t < trials; t++) {
    let s = 0
    for (let i = 0; i < n; i++) s += drawOne()
    means.push(s / n)
  }
  const empMean = means.reduce((s, x) => s + x, 0) / trials
  const empSe = Math.sqrt(means.reduce((s, x) => s + (x - empMean) ** 2, 0) / Math.max(1, trials - 1))
  const theoSe = Math.sqrt(theoVar / n)
  return { means, theoMean, theoSe, empMean, empSe }
}

export function stationary2State(a, b) {
  if (a + b <= 0) return [0.5, 0.5]
  return [b / (a + b), a / (a + b)]
}

export function markovChainTrajectory(P, v0, steps = 15) {
  const m = v0.length
  const history = [[...v0]]
  let cur = [...v0]
  for (let t = 0; t < steps; t++) {
    const next = Array(m).fill(0)
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) next[j] += cur[i] * P[i][j]
    }
    cur = next
    history.push(cur)
  }
  return history
}

// S4: MLE, Fisher Information & Beta-Binomial Conjugate Updating
export function betaBinomialAnalysis(alpha, beta, n, k) {
  const postAlpha = alpha + k
  const postBeta = beta + (n - k)
  const priorMean = alpha / (alpha + beta)
  const mle = n > 0 ? k / n : 0
  const postMean = postAlpha / (postAlpha + postBeta)
  const postMap = postAlpha > 1 && postBeta > 1
    ? (postAlpha - 1) / (postAlpha + postBeta - 2)
    : postAlpha <= 1 && postBeta > 1 ? 0 : postAlpha > 1 && postBeta <= 1 ? 1 : 0.5
  const credLow = betaQuantile(0.025, postAlpha, postBeta)
  const credHigh = betaQuantile(0.975, postAlpha, postBeta)
  const seWald = n > 0 ? Math.sqrt((mle * (1 - mle)) / n) : 0
  const waldLow = mle - 1.96 * seWald
  const waldHigh = mle + 1.96 * seWald
  const fisherInfo = mle > 0 && mle < 1 ? n / (mle * (1 - mle)) : Infinity

  // Curves normalized to comparable peak for clean visualization
  const grid = []
  let maxLik = 0
  for (let i = 1; i <= 99; i++) {
    const th = i / 100
    const logL = k * Math.log(th) + (n - k) * Math.log1p(-th)
    const lik = Math.exp(logL)
    if (lik > maxLik) maxLik = lik
    grid.push({ th, prior: betaPdf(th, alpha, beta), post: betaPdf(th, postAlpha, postBeta), lik })
  }
  // Scale likelihood curve so its integral over [0,1] roughly matches Beta(k+1, n-k+1)
  const likNorm = betaPdf(Math.min(0.98, Math.max(0.02, mle || 0.5)), k + 1, n - k + 1)
  const points = grid.map(pt => ({
    th: pt.th,
    prior: pt.prior,
    post: pt.post,
    likScaled: maxLik > 0 ? (pt.lik / maxLik) * Math.max(1.5, likNorm) : 0
  }))
  return {
    priorMean, mle, postAlpha, postBeta, postMean, postMap,
    credLow, credHigh, waldLow, waldHigh, fisherInfo, points
  }
}

// S5: Parametric Hypothesis Testing Power & Multiple Testing Control (Bonferroni / BH-FDR)
export function zTestPower(delta, sigma, n, alpha = 0.05, twoSided = false) {
  const se = sigma / Math.sqrt(Math.max(1, n))
  const zCrit = twoSided ? normalQuantile(1 - alpha / 2) : normalQuantile(1 - alpha)
  const shift = delta / se
  const power = twoSided
    ? (1 - normalCdf(zCrit - shift)) + normalCdf(-zCrit - shift)
    : 1 - normalCdf(zCrit - shift)
  const z80 = normalQuantile(0.8)
  const requiredN80 = delta > 0 ? Math.ceil(((zCrit + z80) * sigma / delta) ** 2) : Infinity
  return { se, zCrit, power, beta: Math.max(0, 1 - power), requiredN80 }
}

export function multipleTestingAnalysis(items, alpha = 0.05) {
  const m = items.length
  const sorted = items.map((it, origIdx) => ({ ...it, origIdx })).sort((a, b) => a.p - b.p)
  const bonfThreshold = alpha / Math.max(1, m)
  let bhMaxK = 0
  sorted.forEach((row, idx) => {
    const k = idx + 1
    row.rank = k
    row.bhThreshold = (k / m) * alpha
    if (row.p <= row.bhThreshold + 1e-15) bhMaxK = k
  })
  const rows = sorted.map(row => ({
    ...row,
    rejectRaw: row.p <= alpha + 1e-15,
    rejectBonf: row.p <= bonfThreshold + 1e-15,
    rejectBH: row.rank <= bhMaxK
  }))
  return {
    m,
    alpha,
    fwerUncorrected: 1 - Math.pow(1 - alpha, m),
    bonfThreshold,
    bhMaxK,
    rawCount: rows.filter(r => r.rejectRaw).length,
    bonfCount: rows.filter(r => r.rejectBonf).length,
    bhCount: rows.filter(r => r.rejectBH).length,
    rows
  }
}

// S6: OLS Regression, Leverage, Logistic Sigmoid & IV Wald Estimator
export function olsFit(points) {
  const n = points.length
  if (n < 2) return null
  const meanX = points.reduce((s, p) => s + p.x, 0) / n
  const meanY = points.reduce((s, p) => s + p.y, 0) / n
  let sxx = 0, syy = 0, sxy = 0
  for (const p of points) {
    const dx = p.x - meanX
    const dy = p.y - meanY
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }
  const b1 = sxx > 1e-12 ? sxy / sxx : 0
  const b0 = meanY - b1 * meanX
  const r = sxx > 1e-12 && syy > 1e-12 ? sxy / Math.sqrt(sxx * syy) : 0
  const fitted = points.map(p => b0 + b1 * p.x)
  const residuals = points.map((p, i) => p.y - fitted[i])
  const sse = residuals.reduce((s, e) => s + e * e, 0)
  const r2 = syy > 1e-12 ? Math.max(0, 1 - sse / syy) : 0
  const leverages = points.map(p => (sxx > 1e-12 ? 1 / n + ((p.x - meanX) ** 2) / sxx : 1 / n))
  return { n, meanX, meanY, b0, b1, r, r2, sse, sst: syy, fitted, residuals, leverages }
}

export function logisticProb(x, b0, b1) {
  const z = b0 + b1 * x
  return 1 / (1 + Math.exp(-z))
}

export function ivWaldEstimate(pTreatZ1, pTreatZ0, yMeanZ1, yMeanZ0) {
  const firstStage = pTreatZ1 - pTreatZ0
  const itt = yMeanZ1 - yMeanZ0
  const late = Math.abs(firstStage) > 1e-9 ? itt / firstStage : NaN
  return { firstStage, itt, late }
}

// L5: Binary Relations Properties & Finite FOL Countermodel Checker
export function analyzeRelation(grid, labels = ['a', 'b', 'c', 'd']) {
  const n = labels.length
  const has = (i, j) => Boolean(grid[i * n + j])
  let refFail = null, irrefFail = null, symFail = null, antiFail = null, transFail = null
  for (let i = 0; i < n; i++) {
    if (!has(i, i) && !refFail) refFail = `(${labels[i]}, ${labels[i]}) ∉ R`
    if (has(i, i) && !irrefFail) irrefFail = `(${labels[i]}, ${labels[i]}) ∈ R`
    for (let j = 0; j < n; j++) {
      if (has(i, j) && !has(j, i) && !symFail) symFail = `(${labels[i]}, ${labels[j]}) ∈ R 但 (${labels[j]}, ${labels[i]}) ∉ R`
      if (i !== j && has(i, j) && has(j, i) && !antiFail) antiFail = `(${labels[i]}, ${labels[j]}) 与 (${labels[j]}, ${labels[i]}) 同在 R 中且 ${labels[i]} ≠ ${labels[j]}`
      if (has(i, j)) {
        for (let k = 0; k < n; k++) {
          if (has(j, k) && !has(i, k) && !transFail) {
            transFail = `(${labels[i]}, ${labels[j]}) 与 (${labels[j]}, ${labels[k]}) ∈ R，但缺 (${labels[i]}, ${labels[k]})`
          }
        }
      }
    }
  }
  const reflexive = !refFail
  const irreflexive = !irrefFail
  const symmetric = !symFail
  const antisymmetric = !antiFail
  const transitive = !transFail
  return {
    reflexive, irreflexive, symmetric, antisymmetric, transitive,
    isEquivalence: reflexive && symmetric && transitive,
    isPartialOrder: reflexive && antisymmetric && transitive,
    witnesses: { refFail, irrefFail, symFail, antiFail, transFail }
  }
}

export function evalFolCountermodel(caseId, model) {
  // Domain D = [0, 1] represented as {1, 2}
  if (caseId === 'converse-quant') {
    // Premise: ∀x(Fx → Gx), ∃x Gx  ∴ ∃x Fx
    const { F, G } = model
    const p1 = [0, 1].every(x => !F[x] || G[x])
    const p2 = [0, 1].some(x => G[x])
    const conc = [0, 1].some(x => F[x])
    return { premisesHold: p1 && p2, concHolds: conc, isCountermodel: p1 && p2 && !conc, p1, p2 }
  }
  // Case 2: Premise: ∀x∃y R(x,y)  ∴ ∃x R(x,x)
  const { R } = model // 2x2 flat array
  const p1 = [0, 1].every(x => [0, 1].some(y => R[x * 2 + y]))
  const conc = [0, 1].some(x => R[x * 2 + x])
  return { premisesHold: p1, concHolds: conc, isCountermodel: p1 && !conc, p1 }
}

// D3: Sequential Decision Tree Backward Induction, EVSI & Tornado Sensitivity
export function decisionTreeEvsi({ prior = 0.4, payGood = 100, payBad = -40, sens = 0.8, spec = 0.8, testCost = 12 } = {}) {
  const emvLaunch = prior * payGood + (1 - prior) * payBad
  const emvNoTest = Math.max(0, emvLaunch)
  const bestNoTest = emvLaunch > 1e-9 ? 'launch' : emvLaunch < -1e-9 ? 'abort' : 'tie'
  const emvPI = prior * Math.max(0, payGood) + (1 - prior) * Math.max(0, payBad)
  const evpi = Math.max(0, emvPI - emvNoTest)

  const pPos = prior * sens + (1 - prior) * (1 - spec)
  const pNeg = 1 - pPos
  const postGoodPos = pPos > 1e-12 ? (prior * sens) / pPos : prior
  const postGoodNeg = pNeg > 1e-12 ? (prior * (1 - sens)) / pNeg : prior

  const emvLaunchPos = postGoodPos * payGood + (1 - postGoodPos) * payBad
  const emvLaunchNeg = postGoodNeg * payGood + (1 - postGoodNeg) * payBad
  const bestPos = emvLaunchPos >= 0 ? 'launch' : 'abort'
  const bestNeg = emvLaunchNeg >= 0 ? 'launch' : 'abort'
  const emvBranchPos = Math.max(0, emvLaunchPos)
  const emvBranchNeg = Math.max(0, emvLaunchNeg)

  const emvWithFreeTest = pPos * emvBranchPos + pNeg * emvBranchNeg
  const evsi = Math.max(0, emvWithFreeTest - emvNoTest)
  const efficiency = evpi > 1e-12 ? evsi / evpi : 0
  const netValueOfTest = evsi - testCost
  const recommendTest = netValueOfTest > 1e-9

  return {
    emvLaunch, emvNoTest, bestNoTest, emvPI, evpi,
    pPos, pNeg, postGoodPos, postGoodNeg,
    emvLaunchPos, emvLaunchNeg, bestPos, bestNeg, emvBranchPos, emvBranchNeg,
    emvWithFreeTest, evsi, efficiency, netValueOfTest, recommendTest
  }
}

export function tornadoSensitivity(base) {
  const evalBestEmv = p => {
    const r = decisionTreeEvsi(p)
    return Math.max(r.emvNoTest, r.emvWithFreeTest - p.testCost)
  }
  const baseVal = evalBestEmv(base)
  const specs = [
    ['prior', '先验大卖概率 p', Math.max(0.05, base.prior - 0.15), Math.min(0.95, base.prior + 0.15)],
    ['payGood', '大卖净收益 (±30%)', base.payGood * 0.7, base.payGood * 1.3],
    ['payBad', '遇冷净亏损 (±30%)', base.payBad * 1.3, base.payBad * 0.7],
    ['sens', '试销灵敏度 (±12%)', Math.max(0.5, base.sens - 0.12), Math.min(0.98, base.sens + 0.12)],
    ['spec', '试销特异度 (±12%)', Math.max(0.5, base.spec - 0.12), Math.min(0.98, base.spec + 0.12)]
  ]
  const bars = specs.map(([key, label, loP, hiP]) => {
    const vLo = evalBestEmv({ ...base, [key]: loP })
    const vHi = evalBestEmv({ ...base, [key]: hiP })
    return { key, label, low: Math.min(vLo, vHi), high: Math.max(vLo, vHi), swing: Math.abs(vHi - vLo) }
  })
  bars.sort((a, b) => b.swing - a.swing)
  return { baseVal, bars }
}

// D4: Multi-Armed Bandits (Greedy, ε-Greedy, UCB1, Thompson Sampling) & 2x2 Strategic Games
function randNormal(random) {
  const u1 = Math.max(1e-12, random())
  const u2 = random()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

function sampleGamma(shape, random) {
  if (shape < 1) return sampleGamma(shape + 1, random) * Math.pow(Math.max(1e-12, random()), 1 / shape)
  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x, v
    do {
      x = randNormal(random)
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v
    const u = random()
    if (u < 1 - 0.0331 * x * x * x * x) return d * v
    if (Math.log(Math.max(1e-12, u)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}

export function sampleBeta(alpha, beta, random = Math.random) {
  const x = sampleGamma(alpha, random)
  const y = sampleGamma(beta, random)
  return x + y > 0 ? x / (x + y) : 0.5
}

export function simulateBandits(trueMeans = [0.30, 0.50, 0.65], T = 240, epsilon = 0.12, random = Math.random) {
  const K = trueMeans.length
  const bestMean = Math.max(...trueMeans)
  // Pre-generate common random numbers per arm per round for fair variance-reduced comparison
  const outcomes = Array.from({ length: T }, () => trueMeans.map(p => (random() < p ? 1 : 0)))

  function runPolicy(name) {
    const counts = Array(K).fill(0)
    const wins = Array(K).fill(0)
    const cumRegret = []
    let reg = 0
    for (let t = 0; t < T; t++) {
      let arm = 0
      if (name === 'ucb1' && t < K) {
        arm = t
      } else if (name === 'greedy') {
        if (t < K) arm = t
        else {
          let best = -1
          for (let i = 0; i < K; i++) {
            const m = wins[i] / Math.max(1, counts[i])
            if (m > best) { best = m; arm = i }
          }
        }
      } else if (name === 'egreedy') {
        if (t < K) arm = t
        else if (random() < epsilon) arm = Math.floor(random() * K)
        else {
          let best = -1
          for (let i = 0; i < K; i++) {
            const m = wins[i] / Math.max(1, counts[i])
            if (m > best) { best = m; arm = i }
          }
        }
      } else if (name === 'ucb1') {
        let best = -1
        for (let i = 0; i < K; i++) {
          const score = wins[i] / counts[i] + Math.sqrt((2 * Math.log(t + 1)) / counts[i])
          if (score > best) { best = score; arm = i }
        }
      } else {
        // Thompson Sampling with Beta(1,1) prior
        let best = -1
        for (let i = 0; i < K; i++) {
          const draw = sampleBeta(wins[i] + 1, counts[i] - wins[i] + 1, random)
          if (draw > best) { best = draw; arm = i }
        }
      }
      counts[arm]++
      wins[arm] += outcomes[t][arm]
      reg += bestMean - trueMeans[arm]
      cumRegret.push(reg)
    }
    return { cumRegret, counts, wins, finalRegret: reg }
  }

  return {
    greedy: runPolicy('greedy'),
    egreedy: runPolicy('egreedy'),
    ucb1: runPolicy('ucb1'),
    thompson: runPolicy('thompson')
  }
}

export function solveGame2x2(payoffs) {
  // payoffs[r][c] = [rowPayoff, colPayoff] for r, c in {0, 1}
  const [[a00, b00], [a01, b01]] = [payoffs[0][0], payoffs[0][1]]
  const [[a10, b10], [a11, b11]] = [payoffs[1][0], payoffs[1][1]]

  const rowDom0 = a00 > a10 && a01 > a11
  const rowDom1 = a10 > a00 && a11 > a01
  const colDom0 = b00 > b01 && b10 > b11
  const colDom1 = b01 > b00 && b11 > b10

  const pureNash = []
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const otherR = 1 - r
      const otherC = 1 - c
      const rowBR = payoffs[r][c][0] >= payoffs[otherR][c][0]
      const colBR = payoffs[r][c][1] >= payoffs[r][otherC][1]
      if (rowBR && colBR) pureNash.push([r, c])
    }
  }

  // Interior mixed Nash:
  // Row indifferent: q*a00 + (1-q)*a01 = q*a10 + (1-q)*a11 => q*(a00 - a01 - a10 + a11) = a11 - a01
  // Col indifferent: p*b00 + (1-p)*b10 = p*b01 + (1-p)*b11 => p*(b00 - b10 - b01 + b11) = b11 - b10
  const denomQ = a00 - a01 - a10 + a11
  const denomP = b00 - b10 - b01 + b11
  let mixedNash = null
  if (Math.abs(denomQ) > 1e-12 && Math.abs(denomP) > 1e-12) {
    const q = (a11 - a01) / denomQ
    const p = (b11 - b10) / denomP
    if (p > 1e-9 && p < 1 - 1e-9 && q > 1e-9 && q < 1 - 1e-9) {
      const uRow = q * a00 + (1 - q) * a01
      const uCol = p * b00 + (1 - p) * b10
      mixedNash = { p, q, uRow, uCol }
    }
  }

  return {
    rowDominant: rowDom0 ? 0 : rowDom1 ? 1 : null,
    colDominant: colDom0 ? 0 : colDom1 ? 1 : null,
    pureNash,
    mixedNash
  }
}

// ==================== New 1:1 Course Helpers ====================

// OpenIntro Ch. 1: 2x2 Clinical Trial Risk Difference & Relative Risk
export function clinicalTrialMetrics(tEvent, tTotal, cEvent, cTotal) {
  const pT = tTotal > 0 ? tEvent / tTotal : 0
  const pC = cTotal > 0 ? cEvent / cTotal : 0
  const riskDiff = pT - pC
  const relRisk = pC > 0 ? pT / pC : Infinity
  const oddsT = pT < 1 ? pT / (1 - pT) : Infinity
  const oddsC = pC < 1 ? pC / (1 - pC) : Infinity
  const oddsRatio = oddsC > 0 && Number.isFinite(oddsT) ? oddsT / oddsC : Infinity
  return { pT, pC, riskDiff, relRisk, oddsRatio }
}

// forall x Ch. 3: Joint Possibility & Necessary Equivalence over Possible Worlds
export function analyzeWorldSet(sentencesWorlds) {
  // sentencesWorlds: array of boolean arrays (same length W = number of possible worlds)
  if (!sentencesWorlds.length) return { jointlyPossible: true, witnessWorlds: [], pairwisePossible: true }
  const W = sentencesWorlds[0].length
  const witnessWorlds = []
  for (let w = 0; w < W; w++) {
    if (sentencesWorlds.every(s => Boolean(s[w]))) witnessWorlds.push(w)
  }
  let pairwisePossible = true
  for (let i = 0; i < sentencesWorlds.length; i++) {
    for (let j = i + 1; j < sentencesWorlds.length; j++) {
      let ok = false
      for (let w = 0; w < W; w++) {
        if (sentencesWorlds[i][w] && sentencesWorlds[j][w]) { ok = true; break }
      }
      if (!ok) pairwisePossible = false
    }
  }
  return { jointlyPossible: witnessWorlds.length > 0, witnessWorlds, pairwisePossible }
}

export function classifySentenceWorlds(worlds) {
  const allTrue = worlds.every(Boolean)
  const allFalse = worlds.every(v => !v)
  return allTrue ? 'necessary-truth' : allFalse ? 'necessary-falsehood' : 'contingent'
}

// Martin Peterson Ch. 2: Decision Matrix Payoff <-> Loss <-> Regret & Strict Dominance
export function analyzeDecisionMatrix(payoffs, probs = null) {
  const nActs = payoffs.length
  const nStates = payoffs[0]?.length || 0
  const colMax = Array.from({ length: nStates }, (_, j) => Math.max(...payoffs.map(row => row[j])))
  const regrets = payoffs.map(row => row.map((v, j) => colMax[j] - v))
  const losses = payoffs.map(row => row.map(v => -v))
  const strictlyDominated = payoffs.map((row, i) => {
    for (let k = 0; k < nActs; k++) {
      if (k === i) continue
      if (payoffs[k].every((val, j) => val > row[j])) return k
    }
    return null
  })
  let expectedPayoffs = null
  let expectedRegrets = null
  let bestAct = null
  if (probs && probs.length === nStates) {
    const s = probs.reduce((a, b) => a + b, 0) || 1
    const p = probs.map(x => x / s)
    expectedPayoffs = payoffs.map(row => row.reduce((acc, v, j) => acc + v * p[j], 0))
    expectedRegrets = regrets.map(row => row.reduce((acc, v, j) => acc + v * p[j], 0))
    let maxVal = -Infinity
    expectedPayoffs.forEach((v, i) => { if (v > maxVal) { maxVal = v; bestAct = i } })
  }
  return { colMax, regrets, losses, strictlyDominated, expectedPayoffs, expectedRegrets, bestAct }
}

// ==================== Batch 2 Interactive Lab Math Helpers ====================

// MIT 6.041SC L04: Multinomial Partition Coefficient & Stars-and-Bars
export function multinomial(counts) {
  if (!Array.isArray(counts) || !counts.length || counts.some(c => !Number.isInteger(c) || c < 0)) return 0
  let total = 0
  let result = 1
  for (const c of counts) {
    total += c
    result *= choose(total, c)
  }
  return result
}

export function starsAndBars(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n <= 0 || k < 0) return 0
  return choose(n + k - 1, k)
}

// OpenIntro Ch. 4: Contingency Table Proportions (Row / Column / Joint)
export function contingencySummary(matrix) {
  const rowTotals = matrix.map(row => row.reduce((a, b) => a + b, 0))
  const cols = matrix[0]?.length || 0
  const colTotals = Array.from({ length: cols }, (_, c) => matrix.reduce((s, r) => s + r[c], 0))
  const grandTotal = rowTotals.reduce((a, b) => a + b, 0)
  const rowProps = matrix.map((row, i) => row.map(v => (rowTotals[i] > 0 ? v / rowTotals[i] : 0)))
  const colProps = matrix.map(row => row.map((v, j) => (colTotals[j] > 0 ? v / colTotals[j] : 0)))
  const jointProps = matrix.map(row => row.map(v => (grandTotal > 0 ? v / grandTotal : 0)))
  return { rowTotals, colTotals, grandTotal, rowProps, colProps, jointProps }
}

// OpenIntro Ch. 6: Tufte Lie Factor for Truncated Bar Baseline
export function tufteLieFactor(v1, v2, baseline = 0) {
  if (v1 <= 0 || v2 <= 0 || baseline >= Math.min(v1, v2)) {
    return { actualRelChange: 0, visualRelChange: Infinity, lieFactor: Infinity }
  }
  const actualRelChange = (v2 - v1) / v1
  const visualRelChange = ((v2 - baseline) - (v1 - baseline)) / (v1 - baseline)
  const lieFactor = Math.abs(actualRelChange) > 1e-12 ? visualRelChange / actualRelChange : 1
  return { actualRelChange, visualRelChange, lieFactor }
}

// forall x Ch. 6: Strict TFL Recursive Syntax Parser (allows omitted outermost parens & [ ])
export function inspectTflSyntax(raw) {
  const clean = String(raw || '')
    .replace(/\s+/g, '')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/~/g, '¬')
    .replace(/&/g, '∧')
    .replace(/<->/g, '↔')
    .replace(/->/g, '→')
  if (!clean) return { wellFormed: false, normalized: '', reason: '表达式为空。', connectiveCount: 0, atomCount: 0, steps: [] }

  const BIN = new Set(['∧', '∨', '→', '↔'])
  const isAtom = s => /^[A-Z](?:_[0-9]+|[0-9]+)?$/.test(s)
  const steps = []

  function findTopLevelBinaries(s) {
    let depth = 0
    const found = []
    for (let i = 0; i < s.length; i++) {
      const ch = s[i]
      if (ch === '(') depth++
      else if (ch === ')') {
        depth--
        if (depth < 0) return { error: '右括号 “)” 多余或顺序颠倒。', found: [] }
      } else if (depth === 0 && BIN.has(ch)) {
        found.push({ op: ch, idx: i })
      }
    }
    if (depth !== 0) return { error: '圆括号未成对闭合（缺少 “)”）。', found: [] }
    return { error: null, found }
  }

  function isWrapped(s) {
    if (s.length < 2 || s[0] !== '(' || s[s.length - 1] !== ')') return false
    let depth = 0
    for (let i = 0; i < s.length - 1; i++) {
      if (s[i] === '(') depth++
      else if (s[i] === ')') depth--
      if (depth === 0) return false
    }
    return true
  }

  function parse(s, allowOuterBare) {
    if (!s) return { ok: false, reason: '存在空子表达式（例如漏写前件或后件）。' }
    if (isAtom(s)) {
      return { ok: true, kind: 'atom', mainOp: null, connectives: 0, atoms: 1, text: s }
    }
    // Wrapped expression
    if (isWrapped(s)) {
      const inner = s.slice(1, -1)
      if (!inner) return { ok: false, reason: '出现空括号 “()”。' }
      if (isAtom(inner)) return { ok: false, reason: `非法多余括号：原子句 “${inner}” 外面不能单独套括号。` }
      if (inner.startsWith('¬')) {
        const topInner = findTopLevelBinaries(inner)
        if (!topInner.error && topInner.found.length === 0) {
          return { ok: false, reason: `违反 forall x §6.2 条款：一元否定 “${inner}” 外面不可再套括号，应去掉外层括号！` }
        }
      }
      const res = parse(inner, true)
      if (!res.ok) return res
      if (res.kind !== 'binary') return { ok: false, reason: `多余括号：只有二元联结词构造才需要成对括号。` }
      return { ...res, text: s }
    }

    const top = findTopLevelBinaries(s)
    if (top.error) return { ok: false, reason: top.error }

    if (top.found.length > 1) {
      return { ok: false, reason: `缺少内部括号：同一层级出现多个二元联结词（${top.found.map(x => x.op).join('、')}），违反唯一可读性！` }
    }
    if (top.found.length === 1) {
      if (!allowOuterBare) {
        return { ok: false, reason: `子句 “${s}” 缺少包裹括号：二元复合子句必须加圆括号！` }
      }
      const { op, idx } = top.found[0]
      const leftStr = s.slice(0, idx)
      const rightStr = s.slice(idx + 1)
      const left = parse(leftStr, false)
      if (!left.ok) return left
      const right = parse(rightStr, false)
      if (!right.ok) return right
      steps.push(`用二元算子 ${op} 连接 ${leftStr} 与 ${rightStr}`)
      return {
        ok: true,
        kind: 'binary',
        mainOp: op,
        leftSub: leftStr,
        rightSub: rightStr,
        connectives: 1 + left.connectives + right.connectives,
        atoms: left.atoms + right.atoms,
        text: s
      }
    }

    if (s[0] === '¬') {
      const subStr = s.slice(1)
      const sub = parse(subStr, false)
      if (!sub.ok) return sub
      steps.push(`对子句 ${subStr} 施加一元否定 ¬`)
      return {
        ok: true,
        kind: 'unary',
        mainOp: '¬',
        leftSub: subStr,
        rightSub: null,
        connectives: 1 + sub.connectives,
        atoms: sub.atoms,
        text: s
      }
    }

    return { ok: false, reason: `包含非法字符或非法拼接：“${s}”（原子句请用单个大写字母 A–Z）。` }
  }

  const parsed = parse(clean, true)
  if (!parsed.ok) {
    return { wellFormed: false, normalized: clean, reason: parsed.reason, connectiveCount: 0, atomCount: 0, steps: [] }
  }
  return {
    wellFormed: true,
    normalized: clean,
    mainOperator: parsed.mainOp || '无（原子句）',
    leftSub: parsed.leftSub || null,
    rightSub: parsed.rightSub || null,
    connectiveCount: parsed.connectives,
    atomCount: parsed.atoms,
    steps
  }
}

// forall x Ch. 7: Scope Ambiguity Truth Table Comparator
export function compareScopePair(kind) {
  if (kind === 'neg-conj') {
    const rows = [
      { vals: [true, true], left: !(true && true), right: !true && !true },
      { vals: [true, false], left: !(true && false), right: !true && !false },
      { vals: [false, true], left: !(false && true), right: !false && !true },
      { vals: [false, false], left: !(false && false), right: !false && !false }
    ].map(r => ({ ...r, differs: r.left !== r.right }))
    return {
      vars: ['S', 'D'],
      leftLabel: '¬(S ∧ D)（不会既抽烟又喝酒）',
      rightLabel: '¬S ∧ ¬D（既不抽烟也不喝酒）',
      rows,
      diffCount: rows.filter(r => r.differs).length
    }
  }
  const rows = []
  for (const a of [true, false]) {
    for (const b of [true, false]) {
      for (const c of [true, false]) {
        const left = kind === 'cond-chain' ? (!(!a || b) || c) : ((a && b) || c)
        const right = kind === 'cond-chain' ? (!a || (!b || c)) : (a && (b || c))
        rows.push({ vals: [a, b, c], left, right, differs: left !== right })
      }
    }
  }
  return kind === 'cond-chain'
    ? { vars: ['A', 'B', 'C'], leftLabel: '(A → B) → C', rightLabel: 'A → (B → C)', rows, diffCount: rows.filter(r => r.differs).length }
    : { vars: ['C', 'I', 'P'], leftLabel: '(C ∧ I) ∨ P（蛋糕且冰淇淋，或派）', rightLabel: 'C ∧ (I ∨ P)（蛋糕，且冰淇淋或派）', rows, diffCount: rows.filter(r => r.differs).length }
}

// Martin Peterson Ch. 4 (§4.6): St. Petersburg Truncated EV vs. Bernoulli Log-Utility CE
export function stPetersburgMetrics(maxFlips = 20, initialWealth = 10) {
  const N = Math.max(1, Math.min(40, Math.round(maxFlips)))
  const W = Math.max(1, initialWealth)
  let ev = 0
  let euLog = 0
  for (let n = 1; n <= N; n++) {
    const p = Math.pow(2, -n)
    const prize = Math.pow(2, n)
    ev += p * prize // exact 1 per step!
    euLog += p * Math.log(W + prize)
  }
  // Tail probability 2^-N gets 0 additional prize (ends at wealth W)
  euLog += Math.pow(2, -N) * Math.log(W)
  const ceTotalWealth = Math.exp(euLog)
  const ceFairPrice = ceTotalWealth - W
  return { maxFlips: N, initialWealth: W, ev, euLog, ceTotalWealth, ceFairPrice }
}

// ==================== Batch 3 Math Engines (Probability, Stats, Logic, Decision) ====================

// prob-09: Buffon's Needle Theoretical Crossing Probability & Monte Carlo Estimator
export function buffonTheoreticalProb(needleLen, lineSpacing) {
  if (needleLen <= 0 || lineSpacing <= 0) return 0
  if (needleLen <= lineSpacing) return (2 * needleLen) / (Math.PI * lineSpacing)
  const ratio = lineSpacing / needleLen
  return (2 / Math.PI) * ((needleLen / lineSpacing) * (1 - Math.sqrt(1 - ratio * ratio)) + Math.acos(ratio))
}

export function simulateBuffon(needleLen, lineSpacing, drops = 400, random = Math.random) {
  let hits = 0
  for (let i = 0; i < drops; i++) {
    const center = random() * (lineSpacing / 2)
    const theta = random() * (Math.PI / 2)
    if (center <= (needleLen / 2) * Math.sin(theta)) hits++
  }
  const empProb = hits / Math.max(1, drops)
  const piEst = hits > 0 && needleLen <= lineSpacing ? (2 * needleLen) / (lineSpacing * empProb) : NaN
  return { hits, drops, empProb, piEst }
}

// prob-10: Derived Distributions PDFs & Continuous-Discrete Bayes Signal Detection
export function derivedTransformPdf(kind, y, param = 2) {
  if (kind === 'square') {
    // X ~ Uniform(-1, 1), Y = X^2 => f_Y(y) = 1 / (2 sqrt(y)) for y in (0, 1)
    if (y <= 0 || y >= 1) return 0
    return 1 / (2 * Math.sqrt(y))
  }
  if (kind === 'lognormal') {
    // X ~ N(0, 1), Y = exp(X) => f_Y(y) = normalPdf(ln y) / y for y > 0
    if (y <= 0) return 0
    return normalPdf(Math.log(y), 0, 1) / y
  }
  // linear: X ~ Uniform(0, 1), Y = aX + 1, a = param > 0 => f_Y(y) = 1/a on [1, 1+a]
  const a = Math.max(0.2, param)
  return y >= 1 && y <= 1 + a ? 1 / a : 0
}

export function gaussianSignalPosterior(y, priorOne = 0.5, sigma = 1) {
  // S in {-1, +1}, Y = S + N(0, sigma^2)
  const f1 = normalPdf(y, 1, sigma)
  const f0 = normalPdf(y, -1, sigma)
  const num = priorOne * f1
  const den = num + (1 - priorOne) * f0
  return den > 0 ? num / den : 0.5
}

// prob-11: Convolution PDFs (Sum of Two Independent Uniforms or Exponentials)
export function convolutionPdf(kind, z, lambda = 1) {
  if (kind === 'uniform') {
    if (z <= 0 || z >= 2) return 0
    return z <= 1 ? z : 2 - z
  }
  // Sum of two i.i.d. Exp(lambda) => Erlang(2, lambda)
  if (z < 0 || lambda <= 0) return 0
  return lambda * lambda * z * Math.exp(-lambda * z)
}

// prob-12: Law of Iterated Expectations & Total Variance for Compound Random Sum S = X_1 + ... + X_N
export function randomSumStats(meanN, varN, meanX, varX) {
  const meanS = meanN * meanX
  const withinVar = meanN * varX // E[Var(S | N)]
  const betweenVar = varN * meanX * meanX // Var(E[S | N])
  const varS = withinVar + betweenVar
  return { meanS, withinVar, betweenVar, varS, sdS: Math.sqrt(Math.max(0, varS)) }
}

// prob-13: Bernoulli Process — Pascal (Negative Binomial) k-th trial = r-th success
export function negBinomPmf(k, r, p) {
  if (!Number.isInteger(k) || !Number.isInteger(r) || r < 1 || k < r || p <= 0 || p > 1) return 0
  return choose(k - 1, r - 1) * Math.pow(p, r) * Math.pow(1 - p, k - r)
}

// prob-14: Poisson Process — Erlang-k Arrival Time PDF
export function erlangPdf(t, k, lambda) {
  if (t < 0 || !Number.isInteger(k) || k < 1 || lambda <= 0) return 0
  let fact = 1
  for (let i = 2; i < k; i++) fact *= i
  return (Math.pow(lambda, k) * Math.pow(t, k - 1) * Math.exp(-lambda * t)) / fact
}

// stat-08: Multiple Linear Regression Adjusted R^2 & VIF
export function adjustedR2(r2, n, p) {
  if (n <= p + 1) return NaN
  return 1 - ((1 - r2) * (n - 1)) / (n - p - 1)
}

export function vifFromR2(r2j) {
  if (r2j < 0 || r2j >= 1) return Infinity
  return 1 / (1 - r2j)
}

// stat-10: Polynomial Complexity Bias-Variance & 5-Fold CV Curve
export function polyCvDemoMetrics(degree) {
  const d = Math.max(1, Math.min(9, Math.round(degree)))
  // Ground-truth cubic signal + Gaussian noise (sigma = 1.0) on n = 24 points
  const trainTable = [2.45, 1.52, 0.94, 0.90, 0.85, 0.78, 0.68, 0.54, 0.36]
  const cvTable = [2.62, 1.68, 1.08, 1.15, 1.32, 1.65, 2.24, 3.35, 5.40]
  const biasSqTable = [4.90, 1.55, 0.05, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01]
  const varTable = [0.22, 0.35, 0.42, 0.62, 1.05, 1.95, 3.85, 9.60, 26.8]
  const i = d - 1
  return {
    degree: d,
    trainRmse: trainTable[i],
    cvRmse: cvTable[i],
    biasSq: biasSqTable[i],
    modelVar: varTable[i],
    regime: d < 3 ? '欠拟合（高偏差）' : d === 3 ? '★ 最佳折中（CV 误差最低）' : d <= 5 ? '轻度过拟合' : '严重过拟合（高方差）'
  }
}

// stat-13 & stat-15: Single-Proportion Normal Model vs Exact Binomial Comparison
export function proportionCiAndTest(k, n, p0 = 0.1) {
  const pHat = n > 0 ? k / n : 0
  const seNull = n > 0 ? Math.sqrt((p0 * (1 - p0)) / n) : 0
  const seCi = n > 0 ? Math.sqrt((pHat * (1 - pHat)) / n) : 0
  const z = seNull > 0 ? (pHat - p0) / seNull : 0
  const pValNormal = 2 * (1 - normalCdf(Math.abs(z)))
  const ciLow = Math.max(0, pHat - 1.959964 * seCi)
  const ciHigh = Math.min(1, pHat + 1.959964 * seCi)
  // Exact two-sided binomial p-value (sum of outcomes at least as far from p0 as pHat)
  const distObs = Math.abs(pHat - p0)
  let pValExact = 0
  for (let i = 0; i <= n; i++) {
    if (Math.abs(i / n - p0) >= distObs - 1e-12) pValExact += binomPmf(n, i, p0)
  }
  pValExact = Math.min(1, pValExact)
  const sfNullOk = n * p0 >= 10 && n * (1 - p0) >= 10
  const sfCiOk = k >= 10 && n - k >= 10
  return { k, n, p0, pHat, seNull, seCi, z, pValNormal, pValExact, ciLow, ciHigh, sfNullOk, sfCiOk }
}

// logic-11..14: General TFL Recursive-Descent AST & Complete Truth Table Evaluator
export function parseTflAst(raw) {
  const s = String(raw || '')
    .replace(/\s+/g, '')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/~/g, '¬')
    .replace(/&/g, '∧')
    .replace(/<->/g, '↔')
    .replace(/->/g, '→')
  if (!s) return { ok: false, error: '公式为空' }

  let pos = 0
  function peek() { return s[pos] }
  function consume(ch) {
    if (s[pos] === ch) { pos++; return true }
    return false
  }
  // Precedence (lowest to highest): ↔, →, ∨, ∧, ¬ / parens / atom
  function parseIff() {
    let left = parseImp()
    if (!left.ok) return left
    while (peek() === '↔') {
      pos++
      const right = parseImp()
      if (!right.ok) return right
      left = { ok: true, type: 'bin', op: '↔', left, right, text: `(${left.text} ↔ ${right.text})` }
    }
    return left
  }
  function parseImp() {
    const left = parseOr()
    if (!left.ok) return left
    if (peek() === '→') {
      pos++
      const right = parseImp() // right-associative fallback for convenience when user omits outer parens
      if (!right.ok) return right
      return { ok: true, type: 'bin', op: '→', left, right, text: `(${left.text} → ${right.text})` }
    }
    return left
  }
  function parseOr() {
    let left = parseAnd()
    if (!left.ok) return left
    while (peek() === '∨') {
      pos++
      const right = parseAnd()
      if (!right.ok) return right
      left = { ok: true, type: 'bin', op: '∨', left, right, text: `(${left.text} ∨ ${right.text})` }
    }
    return left
  }
  function parseAnd() {
    let left = parseUnary()
    if (!left.ok) return left
    while (peek() === '∧') {
      pos++
      const right = parseUnary()
      if (!right.ok) return right
      left = { ok: true, type: 'bin', op: '∧', left, right, text: `(${left.text} ∧ ${right.text})` }
    }
    return left
  }
  function parseUnary() {
    if (peek() === '¬') {
      pos++
      const sub = parseUnary()
      if (!sub.ok) return sub
      return { ok: true, type: 'neg', sub, text: `¬${sub.text}` }
    }
    if (consume('(')) {
      const inner = parseIff()
      if (!inner.ok) return inner
      if (!consume(')')) return { ok: false, error: '缺少右括号 “)”' }
      return inner
    }
    const ch = peek()
    if (ch && /[A-Z]/.test(ch)) {
      pos++
      let name = ch
      while (peek() && /[0-9]/.test(peek())) { name += peek(); pos++ }
      return { ok: true, type: 'atom', name, text: name }
    }
    return { ok: false, error: `位置 ${pos + 1} 出现非法符号 “${ch || '末尾'}”` }
  }

  const ast = parseIff()
  if (!ast.ok) return ast
  if (pos !== s.length) return { ok: false, error: `尾部存在多余字符 “${s.slice(pos)}”` }
  return ast
}

export function evalTflAst(ast, env) {
  if (ast.type === 'atom') return Boolean(env[ast.name])
  if (ast.type === 'neg') return !evalTflAst(ast.sub, env)
  const l = evalTflAst(ast.left, env)
  const r = evalTflAst(ast.right, env)
  if (ast.op === '∧') return l && r
  if (ast.op === '∨') return l || r
  if (ast.op === '→') return !l || r
  return l === r
}

export function collectTflAtoms(ast, out = new Set()) {
  if (!ast || !ast.ok) return out
  if (ast.type === 'atom') out.add(ast.name)
  else if (ast.type === 'neg') collectTflAtoms(ast.sub, out)
  else { collectTflAtoms(ast.left, out); collectTflAtoms(ast.right, out) }
  return out
}

export function evaluateTflTable(rawFormula) {
  const ast = parseTflAst(rawFormula)
  if (!ast.ok) return { ok: false, error: ast.error }
  const atoms = [...collectTflAtoms(ast)].sort()
  if (atoms.length > 4) return { ok: false, error: '本实验最多支持 4 个原子字母（16 行真值表）。' }
  const total = 1 << atoms.length
  const rows = []
  for (let mask = total - 1; mask >= 0; mask--) {
    const env = {}
    atoms.forEach((a, i) => { env[a] = Boolean(mask & (1 << (atoms.length - 1 - i))) })
    rows.push({ env, val: evalTflAst(ast, env) })
  }
  const trueCount = rows.filter(r => r.val).length
  const kind = trueCount === total ? 'tautology' : trueCount === 0 ? 'contradiction' : 'contingent'
  return { ok: true, atoms, rows, trueCount, total, kind, normalized: ast.text }
}

export function analyzeTflEntailment(premiseStrs, conclusionStr) {
  const pAsts = premiseStrs.map(parseTflAst)
  const cAst = parseTflAst(conclusionStr)
  if (!cAst.ok || pAsts.some(a => !a.ok)) return { ok: false, error: '存在无法解析的 TFL 公式。' }
  const atomSet = new Set()
  pAsts.forEach(a => collectTflAtoms(a, atomSet))
  collectTflAtoms(cAst, atomSet)
  const atoms = [...atomSet].sort()
  if (atoms.length > 4) return { ok: false, error: '原子句数超过 4 个上限。' }
  const total = 1 << atoms.length
  const rows = []
  const counterexamples = []
  let jointlySatisfiable = false
  for (let mask = total - 1; mask >= 0; mask--) {
    const env = {}
    atoms.forEach((a, i) => { env[a] = Boolean(mask & (1 << (atoms.length - 1 - i))) })
    const pVals = pAsts.map(a => evalTflAst(a, env))
    const cVal = evalTflAst(cAst, env)
    const allPremTrue = pVals.every(Boolean)
    if (allPremTrue) jointlySatisfiable = true
    const isCe = allPremTrue && !cVal
    const row = { env, pVals, cVal, isCe }
    rows.push(row)
    if (isCe) counterexamples.push(row)
  }
  return { ok: true, atoms, rows, valid: counterexamples.length === 0, counterexamples, jointlySatisfiable }
}

// dec-05: vNM Positive Affine Transformation Invariance vs Nonlinear Distortion
export function vnmAffineCheck(uVals, pLottery, a = 2, b = 10) {
  // uVals = [uLow, uMid, uHigh] with uLow < uMid < uHigh
  const [u0, u1, u2] = uVals
  const euOrig = pLottery * u2 + (1 - pLottery) * u0
  const aff = x => a * x + b
  const euAff = pLottery * aff(u2) + (1 - pLottery) * aff(u0)
  const u1Aff = aff(u1)
  const sq = x => x * x
  const euSq = pLottery * sq(u2) + (1 - pLottery) * sq(u0)
  const u1Sq = sq(u1)
  const signOrig = Math.sign(euOrig - u1)
  const signAff = Math.sign(euAff - u1Aff)
  const signSq = Math.sign(euSq - u1Sq)
  return {
    euOrig, uMidOrig: u1,
    euAff, uMidAff: u1Aff,
    euSq, uMidSq: u1Sq,
    affinePreserves: signOrig === signAff,
    nonlinearFlips: signOrig !== signSq
  }
}

// dec-08: Ramsey-de Finetti Dutch Book Synthesizer
export function dutchBookAnalysis(qA, qNotA, stake = 100) {
  const sum = qA + qNotA
  const coherent = Math.abs(sum - 1) < 1e-9
  // If sum > 1: bookmaker SELLS both bets (player pays stake*qA + stake*qNotA, wins stake in either world)
  // If sum < 1: bookmaker BUYS both bets (bookmaker pays stake*qA + stake*qNotA, collects stake in either world)
  const direction = sum > 1 ? 'sell' : sum < 1 ? 'buy' : 'none'
  const sureProfit = Math.abs(sum - 1) * stake
  const bookieIfA = direction === 'sell' ? stake * (qA + qNotA) - stake : direction === 'buy' ? stake - stake * (qA + qNotA) : 0
  const bookieIfNotA = bookieIfA
  return { qA, qNotA, sum, coherent, direction, sureProfit, bookieIfA, bookieIfNotA }
}

export function conditionalDutchBook(qAB, qB, qAgivenB, stake = 100) {
  const target = qB * qAgivenB
  const diff = qAB - target
  const coherent = Math.abs(diff) < 1e-9
  // Bet 1: on A∩B (pays 1 if A∩B); Bet 2: conditional bet on A given B (called off if ¬B); Bet 3: on B
  // When qAB > qB*qAgivenB: bookie sells Bet1 (stake S), buys CondBet (stake S), buys Bet3 (stake S*qAgivenB)
  // Net bookie profit in ALL 3 worlds (A∩B, ¬A∩B, ¬B) = S * |qAB - qB * qAgivenB|!
  const sgn = diff > 0 ? 1 : diff < 0 ? -1 : 0
  const profitAB = sgn * stake * ((qAB - 1) - (qAgivenB - 1) - qAgivenB * (qB - 1))
  const profitNotAB = sgn * stake * (qAB - qAgivenB - qAgivenB * (qB - 1))
  const profitNotB = sgn * stake * (qAB - qAgivenB * qB)
  return { qAB, qB, qAgivenB, target, diff, coherent, sureProfit: Math.abs(diff) * stake, profitAB, profitNotAB, profitNotB }
}

// ==================== Batch 4 Math Engines (L15-L17, Ch.16-18, Ch.24-28, Dec.09) ====================

// prob-15: Poisson Process Merging, Thinning, Competing Clocks & Random Incidence Paradox
export function poissonSplitMerge(lambda1, lambda2, keepP = 0.4) {
  const mergedRate = lambda1 + lambda2
  const winProb1 = mergedRate > 0 ? lambda1 / mergedRate : 0.5
  const thinnedRate = lambda1 * keepP
  const typicalGap = mergedRate > 0 ? 1 / mergedRate : Infinity
  const inspectedGap = mergedRate > 0 ? 2 / mergedRate : Infinity // Random Incidence E[L] = 2/lambda
  return { lambda1, lambda2, mergedRate, winProb1, thinnedRate, typicalGap, inspectedGap }
}

// prob-16 & prob-17: Chapman-Kolmogorov Matrix Power & Birth-Death Detailed Balance Stationary Dist
export function matrixPower(P, steps) {
  const n = P.length
  let res = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
  const mul = (A, B) => Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => A[i].reduce((s, a, k) => s + a * B[k][j], 0))
  )
  let base = P.map(r => [...r])
  if (!Number.isSafeInteger(steps) || steps < 0) throw new RangeError('Expected a non-negative integer step count')
  let e = steps
  while (e > 0) {
    if (e % 2) res = mul(res, base)
    base = mul(base, base)
    e = Math.floor(e / 2)
  }
  return res
}

export function birthDeathStationary(pBirth, pDeath, numStates = 4) {
  if (pBirth < 0 || pDeath < 0 || pBirth + pDeath > 1 || pBirth + pDeath === 0) {
    throw new RangeError('Birth and death probabilities must sum to a value in (0, 1]')
  }
  // Normalize from the more likely endpoint to avoid overflowing geometric weights.
  const increasing = pBirth > pDeath
  const ratio = increasing ? pDeath / pBirth : pBirth / pDeath
  const raw = Array.from({ length: numStates }, (_, k) => ratio ** (increasing ? numStates - 1 - k : k))
  const total = raw.reduce((a, b) => a + b, 0)
  return raw.map(v => v / total)
}

// stat-16: Wilson Score CI & Margin-of-Error Sample Size
export function wilsonScoreCi(k, n, z = 1.959964) {
  if (n <= 0) return { low: 0, high: 1, center: 0.5 }
  const p = k / n
  const z2 = z * z
  const denom = 1 + z2 / n
  const center = (p + z2 / (2 * n)) / denom
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom
  return { low: Math.max(0, center - half), high: Math.min(1, center + half), center }
}

export function sampleSizeForMarginOfError(me, pEst = 0.5, z = 1.959964) {
  if (me <= 0) return Infinity
  return Math.ceil(((z / me) ** 2) * pEst * (1 - pEst))
}

// stat-17: Two-Proportion Pooled Hypothesis Test & Unpooled Confidence Interval
export function twoPropTestAndCi(k1, n1, k2, n2) {
  const p1 = n1 > 0 ? k1 / n1 : 0
  const p2 = n2 > 0 ? k2 / n2 : 0
  const diff = p1 - p2
  const pPool = (n1 + n2) > 0 ? (k1 + k2) / (n1 + n2) : 0
  const sePool = Math.sqrt(pPool * (1 - pPool) * (1 / Math.max(1, n1) + 1 / Math.max(1, n2)))
  const seUnpooled = Math.sqrt((p1 * (1 - p1)) / Math.max(1, n1) + (p2 * (1 - p2)) / Math.max(1, n2))
  const z = sePool > 0 ? diff / sePool : null
  const pValue = z === null ? null : Math.min(1, 2 * (1 - normalCdf(Math.abs(z))))
  const testOk = Math.min(n1, n2) * Math.min(pPool, 1 - pPool) >= 10 - 1e-12
  const ciOk = Math.min(k1, n1 - k1, k2, n2 - k2) >= 10
  const ciLow = diff - 1.959964 * seUnpooled
  const ciHigh = diff + 1.959964 * seUnpooled
  return { p1, p2, diff, pPool, sePool, seUnpooled, z, pValue, ciLow, ciHigh, testOk, ciOk }
}

// stat-18: Chi-Square Two-Way Table Test & Upper Incomplete Gamma p-value
function gammaPSeries(a, x) {
  let ap = a, sum = 1 / a, del = sum
  for (let n = 1; n <= 200; n++) {
    ap += 1
    del *= x / ap
    sum += del
    if (Math.abs(del) < Math.abs(sum) * 1e-12) break
  }
  return sum * Math.exp(-x + a * Math.log(x) - logGamma(a))
}

function gammaQContinuedFraction(a, x) {
  const fpMin = 1e-30
  let b = x + 1 - a, c = 1 / fpMin, d = 1 / b, h = d
  for (let i = 1; i <= 200; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < fpMin) d = fpMin
    c = b + an / c
    if (Math.abs(c) < fpMin) c = fpMin
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-12) break
  }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * h
}

export function chiSquarePValue(stat, df) {
  if (stat <= 0 || df <= 0) return 1
  const a = df / 2, x = stat / 2
  const q = x < a + 1 ? 1 - gammaPSeries(a, x) : gammaQContinuedFraction(a, x)
  return Math.max(0, Math.min(1, q))
}

export function chiSquareTableTest(matrix) {
  const r = matrix.length
  const c = matrix[0]?.length || 0
  const rowTotals = matrix.map(row => row.reduce((a, b) => a + b, 0))
  const colTotals = Array.from({ length: c }, (_, j) => matrix.reduce((s, row) => s + row[j], 0))
  const grandTotal = rowTotals.reduce((a, b) => a + b, 0)
  let chi2 = 0
  let minExpected = Infinity
  const expected = matrix.map((row, i) => row.map((obs, j) => {
    const exp = grandTotal > 0 ? (rowTotals[i] * colTotals[j]) / grandTotal : 0
    if (exp < minExpected) minExpected = exp
    if (exp > 0) chi2 += ((obs - exp) ** 2) / exp
    return exp
  }))
  const df = Math.max(1, (r - 1) * (c - 1))
  const pValue = chiSquarePValue(chi2, df)
  return { rowTotals, colTotals, grandTotal, expected, chi2, df, pValue, minExpected, meetsCondition: minExpected >= 5 }
}

// logic-27: Russell's Theory of Definite Descriptions Evaluator
export function russellDescriptionTruth(kingCount, isBald) {
  const existsAndUnique = kingCount === 1
  const positive = existsAndUnique && Boolean(isBald)
  const narrowNeg = existsAndUnique && !Boolean(isBald)
  const wideNeg = !positive
  return { existsAndUnique, positive, narrowNeg, wideNeg }
}

// dec-09: Newcomb's Problem — Evidential (EDT) vs Causal Decision Theory (CDT)
export function newcombAnalysis(accuracy = 0.9, opaquePayoff = 1000000, transparentPayoff = 1000, priorPredictFull = 0.5) {
  // EDT uses conditional probabilities P(Full | OneBox) = accuracy, P(Full | TwoBox) = 1 - accuracy
  const edtOneBox = accuracy * opaquePayoff
  const edtTwoBox = (1 - accuracy) * opaquePayoff + transparentPayoff
  // CDT uses fixed causal probability P(Full) (already locked in the box before you choose!)
  const cdtOneBox = priorPredictFull * opaquePayoff
  const cdtTwoBox = priorPredictFull * opaquePayoff + transparentPayoff
  return {
    accuracy,
    edtOneBox,
    edtTwoBox,
    edtChoice: edtOneBox === edtTwoBox ? 'tie' : edtOneBox > edtTwoBox ? 'one-box' : 'two-box',
    cdtOneBox,
    cdtTwoBox,
    cdtChoice: cdtOneBox === cdtTwoBox ? 'tie' : cdtOneBox > cdtTwoBox ? 'one-box' : 'two-box',
    cdtDominanceGain: transparentPayoff
  }
}

// ==================== Final Batches (5–6) Math Engines (40 Remaining Units → 112/112) ====================

// prob-18: Markov Chains III — Gambler's Ruin Absorption Probabilities & Expected Duration
export function gamblersRuin(start, target, p = 0.5) {
  if (!Number.isSafeInteger(target) || target < 2) throw new RangeError('target N must be an integer >= 2')
  if (!Number.isSafeInteger(start) || start < 0 || start > target) throw new RangeError('start must be in [0, N]')
  if (!(p > 0 && p < 1)) throw new RangeError('p must be strictly in (0, 1)')
  const q = 1 - p
  const h = Array(target + 1).fill(0)
  const mu = Array(target + 1).fill(0)
  const fair = Math.abs(p - 0.5) < 1e-12
  for (let i = 0; i <= target; i++) {
    if (fair) {
      h[i] = i / target
      mu[i] = i * (target - i)
    } else {
      const rho = q / p
      const denom = 1 - rho ** target
      h[i] = (1 - rho ** i) / denom
      // E[T_i] satisfies p*mu[i+1] + q*mu[i-1] - mu[i] = -1 => mu[i] = (i - N*h[i]) / (q - p)
      mu[i] = (i - target * h[i]) / (q - p)
    }
  }
  return {
    start, target, p,
    winProb: h[start],
    ruinProb: 1 - h[start],
    expectedSteps: mu[start],
    h, mu
  }
}

// prob-20: Binomial Exact vs Plain Normal vs De Moivre-Laplace Continuity-Corrected Normal
export function binomNormalApprox(n, p, a, b) {
  const lo = Math.max(0, Math.ceil(Math.min(a, b)))
  const hi = Math.min(n, Math.floor(Math.max(a, b)))
  let exact = 0
  for (let k = lo; k <= hi; k++) exact += binomPmf(n, k, p)
  const mean = n * p
  const sd = Math.sqrt(Math.max(1e-12, n * p * (1 - p)))
  const plain = Math.max(0, normalCdf(hi, mean, sd) - normalCdf(lo, mean, sd))
  const corrected = Math.max(0, normalCdf(hi + 0.5, mean, sd) - normalCdf(lo - 0.5, mean, sd))
  return {
    n, p, lo, hi, mean, sd, exact, plain, corrected,
    errPlain: Math.abs(plain - exact),
    errCorrected: Math.abs(corrected - exact)
  }
}

// prob-22: Normal-Normal Conjugate Posterior (Exact LMS/MAP) & Linear LMS (LLMS)
export function normalNormalBayes(mu0, sigma0, sigma, obsMean, n) {
  const tau0 = 1 / (sigma0 * sigma0)
  const tauData = n / (sigma * sigma)
  const tauPost = tau0 + tauData
  const postVar = 1 / tauPost
  const postSd = Math.sqrt(postVar)
  const wPrior = tau0 / tauPost
  const wData = tauData / tauPost
  const postMean = wPrior * mu0 + wData * obsMean
  return { mu0, sigma0, sigma, obsMean, n, postMean, postVar, postSd, wPrior, wData }
}

export function llmsEstimate(meanX, varX, meanY, varY, covXY, yVal) {
  const slope = varY > 1e-12 ? covXY / varY : 0
  const xHat = meanX + slope * (yVal - meanY)
  const rho = varX > 1e-12 && varY > 1e-12 ? covXY / Math.sqrt(varX * varY) : 0
  const mse = Math.max(0, (1 - rho * rho) * varX)
  return { slope, xHat, rho, mse, r2: rho * rho }
}

// prob-23: Fisher Information & Cramér-Rao Lower Bound (CRLB)
export function fisherCrlb(dist, param, n) {
  let infoOne = 1
  if (dist === 'bernoulli') {
    const p = Math.min(0.999, Math.max(0.001, param))
    infoOne = 1 / (p * (1 - p))
  } else if (dist === 'exponential') {
    const lam = Math.max(1e-6, param)
    infoOne = 1 / (lam * lam)
  } else {
    // normal-mean with known sigma = param
    const sig = Math.max(1e-6, param)
    infoOne = 1 / (sig * sig)
  }
  const fisherN = n * infoOne
  const crlb = 1 / fisherN
  return { dist, param, n, infoOne, fisherN, crlb, asympSe: Math.sqrt(crlb) }
}

// prob-25: Neyman-Pearson Optimal LRT for Normal Mean (H0: mu0 vs H1: mu1 > mu0)
export function neymanPearsonGaussian(mu0, mu1, sigma, n, alpha = 0.05) {
  const se = sigma / Math.sqrt(Math.max(1, n))
  const zCrit = normalQuantile(1 - alpha)
  const dir = mu1 >= mu0 ? 1 : -1
  const thresholdMean = mu0 + dir * zCrit * se
  const power = dir > 0
    ? 1 - normalCdf((thresholdMean - mu1) / se)
    : normalCdf((thresholdMean - mu1) / se)
  return {
    mu0, mu1, sigma, n, alpha, se, zCrit, thresholdMean,
    power: Math.max(0, Math.min(1, power)),
    beta: Math.max(0, Math.min(1, 1 - power))
  }
}

// stat-19: Exact Student t PDF, CDF, Quantile & One-Sample t-Test / CI
export function studentTPdf(t, df) {
  if (df <= 0) return 0
  const logC = logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI)
  return Math.exp(logC - ((df + 1) / 2) * Math.log1p((t * t) / df))
}

export function studentTCdf(t, df) {
  if (df <= 0) return 0.5
  if (t === 0) return 0.5
  const x = df / (df + t * t)
  const ib = betaCdf(x, df / 2, 0.5)
  return t > 0 ? 1 - 0.5 * ib : 0.5 * ib
}

export function studentTQuantile(p, df) {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  if (Math.abs(p - 0.5) < 1e-15) return 0
  const upper = p > 0.5
  const target = upper ? p : 1 - p
  let lo = 0, hi = 1
  while (studentTCdf(hi, df) < target && hi < 1e6) hi *= 2
  for (let i = 0; i < 65; i++) {
    const mid = 0.5 * (lo + hi)
    if (studentTCdf(mid, df) < target) lo = mid
    else hi = mid
  }
  const q = 0.5 * (lo + hi)
  return upper ? q : -q
}

export function oneSampleTTest(sample, mu0 = 0, confLevel = 0.95) {
  const n = sample.length
  if (n < 2) throw new RangeError('Sample needs at least 2 observations')
  const mean = sample.reduce((s, x) => s + x, 0) / n
  const variance = sample.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)
  const sd = Math.sqrt(variance)
  const se = sd / Math.sqrt(n)
  const df = n - 1
  const tStat = se > 0 ? (mean - mu0) / se : 0
  const pValue = se > 0 ? Math.min(1, 2 * (1 - studentTCdf(Math.abs(tStat), df))) : (mean === mu0 ? 1 : 0)
  const tCrit = studentTQuantile(0.5 + confLevel / 2, df)
  return {
    n, mean, sd, se, df, tStat, pValue, tCrit,
    ciLow: mean - tCrit * se,
    ciHigh: mean + tCrit * se
  }
}

// stat-20: Welch Two-Sample Independent t-Test & CI
export function welchTwoSampleT(x1, x2, confLevel = 0.95) {
  const n1 = x1.length, n2 = x2.length
  if (n1 < 2 || n2 < 2) throw new RangeError('Each group needs at least 2 observations')
  const m1 = x1.reduce((s, x) => s + x, 0) / n1
  const m2 = x2.reduce((s, x) => s + x, 0) / n2
  const v1 = x1.reduce((s, x) => s + (x - m1) ** 2, 0) / (n1 - 1)
  const v2 = x2.reduce((s, x) => s + (x - m2) ** 2, 0) / (n2 - 1)
  const s1 = Math.sqrt(v1), s2 = Math.sqrt(v2)
  const diff = m1 - m2
  const a = v1 / n1, b = v2 / n2
  const se = Math.sqrt(a + b)
  const dfWelch = (a + b) > 0 ? ((a + b) ** 2) / ((a * a) / (n1 - 1) + (b * b) / (n2 - 1)) : Math.min(n1, n2) - 1
  const tStat = se > 0 ? diff / se : 0
  const pValue = se > 0 ? Math.min(1, 2 * (1 - studentTCdf(Math.abs(tStat), dfWelch))) : (diff === 0 ? 1 : 0)
  const tCrit = studentTQuantile(0.5 + confLevel / 2, dfWelch)
  const sp = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2))
  const cohenD = sp > 0 ? diff / sp : 0
  return {
    n1, n2, m1, m2, s1, s2, diff, se, dfWelch, tStat, pValue, tCrit, cohenD,
    ciLow: diff - tCrit * se,
    ciHigh: diff + tCrit * se
  }
}

// stat-21: Paired t-Test vs Naive Unpaired Welch t-Test Comparator
export function pairedVsUnpairedT(xs, ys, confLevel = 0.95) {
  if (xs.length !== ys.length || xs.length < 2) throw new RangeError('Paired arrays must have equal length >= 2')
  const diffs = xs.map((x, i) => x - ys[i])
  const paired = oneSampleTTest(diffs, 0, confLevel)
  const unpaired = welchTwoSampleT(xs, ys, confLevel)
  const n = xs.length
  const mx = unpaired.m1, my = unpaired.m2
  let sxy = 0, sxx = 0, syy = 0
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) ** 2
    syy += (ys[i] - my) ** 2
  }
  const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0
  return { diffs, paired, unpaired, r, seReductionRatio: unpaired.se > 0 ? paired.se / unpaired.se : 1 }
}

// stat-22: Exact F-Distribution Tail & One-Way ANOVA
export function fPValue(fStat, d1, d2) {
  if (fStat <= 0 || d1 <= 0 || d2 <= 0) return 1
  const x = d2 / (d2 + d1 * fStat)
  return Math.max(0, Math.min(1, betaCdf(x, d2 / 2, d1 / 2)))
}

export function oneWayAnova(groups, alpha = 0.05) {
  const k = groups.length
  if (k < 2) throw new RangeError('ANOVA requires at least 2 groups')
  const ns = groups.map(g => g.length)
  const N = ns.reduce((a, b) => a + b, 0)
  if (N <= k) throw new RangeError('Total observations must exceed number of groups')
  const means = groups.map(g => g.reduce((s, x) => s + x, 0) / g.length)
  const sds = groups.map((g, i) => Math.sqrt(g.reduce((s, x) => s + (x - means[i]) ** 2, 0) / Math.max(1, g.length - 1)))
  const grandMean = groups.flat().reduce((s, x) => s + x, 0) / N
  let ssg = 0, sse = 0
  for (let i = 0; i < k; i++) {
    ssg += ns[i] * (means[i] - grandMean) ** 2
    for (const x of groups[i]) sse += (x - means[i]) ** 2
  }
  const sst = ssg + sse
  const dfG = k - 1
  const dfE = N - k
  const msg = ssg / dfG
  const mse = sse / dfE
  const fStat = mse > 0 ? msg / mse : Infinity
  const pValue = Number.isFinite(fStat) ? fPValue(fStat, dfG, dfE) : 0
  const pairs = (k * (k - 1)) / 2
  return {
    k, N, ns, means, sds, grandMean,
    ssg, sse, sst, dfG, dfE, msg, mse, fStat, pValue,
    r2: sst > 0 ? ssg / sst : 0,
    pairs, bonfAlpha: alpha / pairs
  }
}

// stat-24: Simple Linear Regression Inference (Slope t-test, Mean CI vs Prediction Interval)
export function slrInference(points, x0 = null, confLevel = 0.95) {
  const fit = olsFit(points)
  if (!fit || fit.n < 3) throw new RangeError('SLR inference requires at least 3 points')
  const df = fit.n - 2
  const sxx = points.reduce((s, p) => s + (p.x - fit.meanX) ** 2, 0)
  const seResid = Math.sqrt(fit.sse / df)
  const seSlope = sxx > 0 ? seResid / Math.sqrt(sxx) : Infinity
  const tSlope = Number.isFinite(seSlope) && seSlope > 0 ? fit.b1 / seSlope : 0
  const pSlope = Number.isFinite(seSlope) && seSlope > 0 ? Math.min(1, 2 * (1 - studentTCdf(Math.abs(tSlope), df))) : 1
  const tCrit = studentTQuantile(0.5 + confLevel / 2, df)
  const slopeCiLow = fit.b1 - tCrit * seSlope
  const slopeCiHigh = fit.b1 + tCrit * seSlope
  const targetX = x0 === null ? fit.meanX : x0
  const yHat = fit.b0 + fit.b1 * targetX
  const lev0 = sxx > 0 ? (1 / fit.n) + ((targetX - fit.meanX) ** 2) / sxx : 1 / fit.n
  const seMean = seResid * Math.sqrt(lev0)
  const sePred = seResid * Math.sqrt(1 + lev0)
  return {
    ...fit, df, sxx, seResid, seSlope, tSlope, pSlope, tCrit,
    slopeCiLow, slopeCiHigh, targetX, yHat, seMean, sePred,
    meanCi: [yHat - tCrit * seMean, yHat + tCrit * seMean],
    predPi: [yHat - tCrit * sePred, yHat + tCrit * sePred]
  }
}

// stat-26: Logistic Classification Threshold, Confusion Matrix, ROC Curve & Exact AUC
export function rocMetrics(scores, labels, threshold = 0.5) {
  let tp = 0, fp = 0, tn = 0, fn = 0
  for (let i = 0; i < scores.length; i++) {
    const pred = scores[i] >= threshold ? 1 : 0
    const y = labels[i] ? 1 : 0
    if (pred === 1 && y === 1) tp++
    else if (pred === 1 && y === 0) fp++
    else if (pred === 0 && y === 0) tn++
    else fn++
  }
  const pos = tp + fn
  const neg = tn + fp
  const tpr = pos > 0 ? tp / pos : 0
  const fpr = neg > 0 ? fp / neg : 0
  const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0
  const accuracy = scores.length > 0 ? (tp + tn) / scores.length : 0
  const f1 = (precision + tpr) > 0 ? (2 * precision * tpr) / (precision + tpr) : 0

  // Exact ROC curve & trapezoidal AUC
  const uniqueTh = [...new Set([Infinity, ...scores, -Infinity])].sort((a, b) => b - a)
  const curve = uniqueTh.map(th => {
    let cTp = 0, cFp = 0
    for (let i = 0; i < scores.length; i++) {
      if (scores[i] >= th) {
        if (labels[i]) cTp++
        else cFp++
      }
    }
    return { th, fpr: neg > 0 ? cFp / neg : 0, tpr: pos > 0 ? cTp / pos : 0 }
  })
  let auc = 0
  for (let i = 1; i < curve.length; i++) {
    auc += (curve[i].fpr - curve[i - 1].fpr) * 0.5 * (curve[i].tpr + curve[i - 1].tpr)
  }
  return { tp, fp, tn, fn, tpr, fpr, precision, accuracy, f1, curve, auc }
}

// logic-42: Finite Kripke Modal Model & Frame Property Analyzer
export function evalKripke(edges, valP) {
  const n = edges.length
  const acc = (i, j) => Boolean(edges[i][j])
  let reflexive = true, symmetric = true, transitive = true, euclidean = true, serial = true
  for (let i = 0; i < n; i++) {
    if (!acc(i, i)) reflexive = false
    if (!edges[i].some(Boolean)) serial = false
    for (let j = 0; j < n; j++) {
      if (acc(i, j) && !acc(j, i)) symmetric = false
      for (let k = 0; k < n; k++) {
        if (acc(i, j) && acc(j, k) && !acc(i, k)) transitive = false
        if (acc(i, j) && acc(i, k) && !acc(j, k)) euclidean = false
      }
    }
  }
  const box = arr => Array.from({ length: n }, (_, i) => {
    for (let j = 0; j < n; j++) if (acc(i, j) && !arr[j]) return false
    return true
  })
  const dia = arr => Array.from({ length: n }, (_, i) => {
    for (let j = 0; j < n; j++) if (acc(i, j) && arr[j]) return true
    return false
  })
  const boxP = box(valP)
  const diaP = dia(valP)
  const boxBoxP = box(boxP)
  const boxDiaP = box(diaP)

  const checkImp = (a, b) => {
    const fails = []
    for (let i = 0; i < n; i++) if (a[i] && !b[i]) fails.push(i)
    return { holds: fails.length === 0, failWorlds: fails }
  }
  return {
    frame: { reflexive, symmetric, transitive, euclidean, serial },
    boxP, diaP, boxBoxP, boxDiaP,
    axioms: {
      T: checkImp(boxP, valP),      // □P → P (Reflexive)
      4: checkImp(boxP, boxBoxP),   // □P → □□P (Transitive)
      B: checkImp(valP, boxDiaP),   // P → □◇P (Symmetric)
      5: checkImp(diaP, boxDiaP)    // ◇P → □◇P (Euclidean)
    }
  }
}

// logic-43: Canonical DNF & CNF Synthesizer from Truth Table
export function buildNormalForms(atoms, outputs) {
  const n = atoms.length
  const total = 1 << n
  if (outputs.length !== total) throw new RangeError('outputs length must equal 2^atoms.length')
  const minterms = []
  const maxterms = []
  for (let idx = 0; idx < total; idx++) {
    const mask = total - 1 - idx
    const env = atoms.map((a, i) => Boolean(mask & (1 << (n - 1 - i))))
    if (outputs[idx]) {
      const lits = atoms.map((a, i) => (env[i] ? a : `¬${a}`))
      minterms.push(lits.length > 1 ? `(${lits.join(' ∧ ')})` : lits[0])
    } else {
      const lits = atoms.map((a, i) => (env[i] ? `¬${a}` : a))
      maxterms.push(lits.length > 1 ? `(${lits.join(' ∨ ')})` : lits[0])
    }
  }
  const dnf = minterms.length ? minterms.join(' ∨ ') : `${atoms[0]} ∧ ¬${atoms[0]}`
  const cnf = maxterms.length ? maxterms.join(' ∧ ') : `${atoms[0]} ∨ ¬${atoms[0]}`
  return { dnf, cnf, mintermCount: minterms.length, maxtermCount: maxterms.length }
}

// logic-44: Sheffer Stroke (NAND) Functional Completeness & T-Preserving Check
export function nandEval(a, b) { return !(a && b) }

export function verifyNandTranslations() {
  const vals = [false, true]
  const checks = {
    not: vals.every(a => nandEval(a, a) === !a),
    and: vals.every(a => vals.every(b => nandEval(nandEval(a, b), nandEval(a, b)) === (a && b))),
    or: vals.every(a => vals.every(b => nandEval(nandEval(a, a), nandEval(b, b)) === (a || b))),
    imp: vals.every(a => vals.every(b => nandEval(a, nandEval(b, b)) === (!a || b)))
  }
  return { ...checks, allVerified: Object.values(checks).every(Boolean) }
}

export function isTPreservingSet(connectives) {
  // On all-true inputs, ∧, ∨, →, ↔ all output T; ¬, ↑ (NAND), ↓ (NOR), ⊥ can output F.
  const breakers = new Set(['¬', '↑', '↓', '⊥'])
  return !connectives.some(c => breakers.has(c))
}

// dec-10: Arrow-Pratt Risk Aversion & Kelly Criterion Growth
export function arrowPrattMeasures(kind, param, w) {
  const wealth = Math.max(1e-6, w)
  if (kind === 'cara') {
    const a = Math.max(1e-6, param)
    return { kind, param: a, wealth, ara: a, rra: a * wealth }
  }
  // CRRA (includes log at gamma = 1)
  const g = Math.max(0, param)
  return { kind: g === 1 ? 'log' : 'crra', param: g, wealth, ara: g / wealth, rra: g }
}

export function kellyCriterion(winProb, netOdds = 1) {
  const edge = winProb * netOdds - (1 - winProb)
  const fStar = netOdds > 0 ? Math.max(0, edge / netOdds) : 0
  const growth = f => {
    if (f <= 0) return 0
    if (f >= 1) return -Infinity
    return winProb * Math.log(1 + f * netOdds) + (1 - winProb) * Math.log(1 - f)
  }
  return { winProb, netOdds, edge, fStar, maxGrowth: growth(fStar), growthAtHalf: growth(fStar / 2), growth }
}

// dec-11: 2x2 Two-Person Zero-Sum Game & von Neumann Minimax Solver
export function zeroSumMinimax2x2(rowPayoffs) {
  const [[a, b], [c, d]] = rowPayoffs
  const rowMins = [Math.min(a, b), Math.min(c, d)]
  const colMaxs = [Math.max(a, c), Math.max(b, d)]
  const maximin = Math.max(...rowMins)
  const minimax = Math.min(...colMaxs)
  const hasSaddle = Math.abs(maximin - minimax) < 1e-12
  if (hasSaddle) {
    let saddle = [0, 0]
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 2; col++) {
        if (rowPayoffs[r][col] === rowMins[r] && rowPayoffs[r][col] === colMaxs[col]) saddle = [r, col]
      }
    }
    return {
      maximin, minimax, hasSaddle: true, saddle,
      value: maximin, pStar: saddle[0] === 0 ? 1 : 0, qStar: saddle[1] === 0 ? 1 : 0
    }
  }
  const denom = a - b - c + d
  const pStar = (d - c) / denom
  const qStar = (d - b) / denom
  const value = (a * d - b * c) / denom
  return { maximin, minimax, hasSaddle: false, saddle: null, value, pStar, qStar }
}

// dec-12: Nash Bargaining Solution over Discrete/Parametric Pareto Frontier
export function nashBargaining(frontierPts, d1 = 0, d2 = 0) {
  let best = null
  let bestProd = -1
  const evaluated = frontierPts.map(pt => {
    const feasible = pt.u1 >= d1 && pt.u2 >= d2
    const prod = feasible ? (pt.u1 - d1) * (pt.u2 - d2) : -1
    if (feasible && prod > bestProd) {
      bestProd = prod
      best = { ...pt, product: prod }
    }
    return { ...pt, feasible, product: Math.max(0, prod) }
  })
  return { d1, d2, best, evaluated }
}

// dec-13: Social Choice Theory — Plurality, Runoff, Borda, Condorcet & IIA Violation Checker
export function socialChoiceAnalysis(profile) {
  // profile = { ABC, ACB, BAC, BCA, CAB, CBA }
  const perms = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
  const cands = ['A', 'B', 'C']
  const totalVoters = perms.reduce((s, k) => s + (profile[k] || 0), 0)

  const plurality = { A: 0, B: 0, C: 0 }
  const borda = { A: 0, B: 0, C: 0 }
  for (const p of perms) {
    const w = profile[p] || 0
    plurality[p[0]] += w
    borda[p[0]] += 2 * w
    borda[p[1]] += 1 * w
  }
  const topKey = obj => {
    const sorted = Object.entries(obj).sort((x, y) => y[1] - x[1])
    return sorted[0][1] === sorted[1][1] ? `${sorted[0][0]}/${sorted[1][0]} 并列` : sorted[0][0]
  }
  const beats = (x, y) => {
    let fx = 0, fy = 0
    for (const p of perms) {
      const w = profile[p] || 0
      if (p.indexOf(x) < p.indexOf(y)) fx += w
      else fy += w
    }
    return { fx, fy, margin: fx - fy }
  }
  const ab = beats('A', 'B'), bc = beats('B', 'C'), ca = beats('C', 'A')
  let condorcetWinner = null
  for (const x of cands) {
    const others = cands.filter(y => y !== x)
    if (others.every(y => beats(x, y).margin > 0)) condorcetWinner = x
  }
  const hasCycle = (ab.margin > 0 && bc.margin > 0 && ca.margin > 0) || (ab.margin < 0 && bc.margin < 0 && ca.margin < 0)

  // Two-round runoff
  const rankedPl = Object.entries(plurality).sort((x, y) => y[1] - x[1])
  let runoffWinner = rankedPl[0][0]
  if (rankedPl[0][1] <= totalVoters / 2) {
    const head = beats(rankedPl[0][0], rankedPl[1][0])
    runoffWinner = head.margin > 0 ? rankedPl[0][0] : head.margin < 0 ? rankedPl[1][0] : `${rankedPl[0][0]}/${rankedPl[1][0]} 并列`
  }

  // IIA check: Borda winner on {A, B, C} vs pairwise {A, B} after dropping C
  const bordaWinner = topKey(borda)
  const abWinnerNoC = ab.margin > 0 ? 'A' : ab.margin < 0 ? 'B' : 'A/B 并列'
  const bordaFlipsWithoutC = (bordaWinner === 'A' && abWinnerNoC === 'B') || (bordaWinner === 'B' && abWinnerNoC === 'A')

  return {
    totalVoters, plurality, borda,
    pluralityWinner: topKey(plurality),
    bordaWinner,
    runoffWinner,
    pairwise: { ab, bc, ca },
    condorcetWinner, hasCycle,
    abWinnerNoC, bordaFlipsWithoutC
  }
}

// dec-14: Kahneman-Tversky Prospect Theory Value & Probability Weighting Functions
export function prospectTheoryValue(x, alpha = 0.88, beta = 0.88, lambda = 2.25) {
  if (x >= 0) return x ** alpha
  return -lambda * ((-x) ** beta)
}

export function prospectWeight(p, gamma = 0.61) {
  if (p <= 0) return 0
  if (p >= 1) return 1
  const pg = p ** gamma
  const qg = (1 - p) ** gamma
  return pg / ((pg + qg) ** (1 / gamma))
}

export function evaluateProspect(outcomes, probs, { alpha = 0.88, beta = 0.88, lambda = 2.25, gamma = 0.61 } = {}) {
  let ev = 0, ptVal = 0
  for (let i = 0; i < outcomes.length; i++) {
    ev += probs[i] * outcomes[i]
    ptVal += prospectWeight(probs[i], gamma) * prospectTheoryValue(outcomes[i], alpha, beta, lambda)
  }
  return { ev, ptVal }
}
