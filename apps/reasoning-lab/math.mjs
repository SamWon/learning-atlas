// Core mathematical functions, simulation helpers, and safe numeric answer parsing.

export const atLeastOne = (p, n) => (p <= 0 ? 0 : p >= 1 ? (n > 0 ? 1 : 0) : -Math.expm1(n * Math.log1p(-p)))
export const poissonApprox = (p, n) => -Math.expm1(-p * n)
export const minTrialsForHalf = (p) => (p <= 0 ? Infinity : p >= 1 ? 1 : Math.ceil(Math.log(0.5) / Math.log1p(-p)))

export const posterior = (p, t, f) => (p * t) / (p * t + (1 - p) * f)
export const likelihoodRatio = (t, f) => (f === 0 ? Infinity : t / f)
export function posteriorSequential(p, t, f, k = 1, independent = true) {
  const power = independent ? Math.max(1, k) : 1
  const num = p * Math.pow(t, power)
  const den = num + (1 - p) * Math.pow(f, power)
  return den === 0 ? 0 : num / den
}

export const compare = (p, loss, cost) => Math.sign(cost * 100 - p * loss)

export function decisionMetrics(p, loss, cost, detectRate = 1) {
  const releaseLoss = p * loss
  const inspectLoss = cost + p * (1 - detectRate) * loss
  const threshold = detectRate > 0 && loss > 0 ? cost / (detectRate * loss) : Infinity
  const eps = 1e-9
  const bestAction = inspectLoss + eps < releaseLoss ? 'inspect' : releaseLoss + eps < inspectLoss ? 'release' : 'tie'
  // Expected loss with perfect information: if defect -> min(cost + (1-t)L, L); if ok -> 0
  const defectOpt = Math.min(cost + (1 - detectRate) * loss, loss)
  const perfectInfoLoss = p * defectOpt
  const noInfoLoss = Math.min(releaseLoss, inspectLoss)
  const evpi = Math.max(0, noInfoLoss - perfectInfoLoss)
  return { releaseLoss, inspectLoss, threshold, bestAction, evpi, noInfoLoss, perfectInfoLoss }
}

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
  // Variance of unweighted Bernoulli sample with stratum mixture proportion v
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
  // If expected is a probability in [0,1] and unit is '%', or expected is percentage:
  if (unit === '%') {
    // Expected stored as percentage number (e.g. 27.1 for 27.1%)
    if (!parsed.isPercent && val > 0 && val <= 1 && expected > 1) val *= 100
  } else if (unit === 'prob') {
    // Expected stored as probability in [0,1]
    if (parsed.isPercent) val /= 100
  } else if (parsed.isPercent) {
    val /= 100
  }
  return { valid: true, correct: Math.abs(val - expected) <= tol, parsed: val }
}
