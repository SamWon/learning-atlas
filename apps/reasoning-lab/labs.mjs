import {
  atLeastOne, poissonApprox, minTrialsForHalf,
  choose, permute, inclusionExclusion, birthdayMatchProb,
  binomPmf, discreteDistSeries, sampleStats, bootstrapMeans, bootstrapOmissionProb,
  posteriorSequential, likelihoodRatio,
  decisionMetrics, ignoranceAnalysis, crraUtility, riskMetrics,
  truthRows, truthPresets, argumentCases, deductionPuzzles, checkInductionProp,
  quantifiersGrid, mseDecomposition, simpsonRates,
  simulate, permutationTrial, permutationDistribution,
  normalPdf, normalCdf, normalQuantile, continuousDistSummary,
  bivariateTableStats, uncorrelatedNonlinearStats,
  markovBound, chebyshevBound, hoeffdingBound, cltSampleMeans, stationary2State, markovChainTrajectory,
  betaBinomialAnalysis, zTestPower, multipleTestingAnalysis,
  olsFit, logisticProb, ivWaldEstimate,
  analyzeRelation, evalFolCountermodel,
  decisionTreeEvsi, tornadoSensitivity,
  simulateBandits, solveGame2x2,
  clinicalTrialMetrics, analyzeWorldSet, classifySentenceWorlds, analyzeDecisionMatrix,
  multinomial, starsAndBars, contingencySummary, tufteLieFactor,
  inspectTflSyntax, compareScopePair, stPetersburgMetrics,
  buffonTheoreticalProb, simulateBuffon, derivedTransformPdf, gaussianSignalPosterior,
  convolutionPdf, randomSumStats, negBinomPmf, erlangPdf,
  adjustedR2, vifFromR2, polyCvDemoMetrics, proportionCiAndTest,
  parseTflAst, evalTflAst, evaluateTflTable, analyzeTflEntailment,
  vnmAffineCheck, dutchBookAnalysis, conditionalDutchBook,
  poissonSplitMerge, matrixPower, birthDeathStationary,
  wilsonScoreCi, sampleSizeForMarginOfError, twoPropTestAndCi,
  chiSquareTableTest, russellDescriptionTruth, newcombAnalysis,
  gamblersRuin, binomNormalApprox, normalNormalBayes, llmsEstimate,
  fisherCrlb, neymanPearsonGaussian,
  studentTPdf, studentTCdf, studentTQuantile, oneSampleTTest, welchTwoSampleT,
  pairedVsUnpairedT, fPValue, oneWayAnova, slrInference, rocMetrics,
  evalKripke, buildNormalForms, verifyNandTranslations, isTPreservingSet,
  arrowPrattMeasures, kellyCriterion, zeroSumMinimax2x2, nashBargaining,
  socialChoiceAnalysis, prospectTheoryValue, prospectWeight, evaluateProspect
} from './math.mjs'
import { LAB_GUIDES } from './content/lab-guides.mjs'
import { renderMathText } from './format.mjs'

const pct = (x, d = 2) => (100 * x).toFixed(d) + '%'
const tf = b => (b ? '真' : '假')
const el = (tag, props = {}, ...kids) => {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k === 'className') node.className = v
    else if (k === 'text') node.textContent = v
    else node.setAttribute(k, String(v))
  }
  for (const kid of kids) node.append(kid)
  return node
}

function makeSlider(labelText, init, min, max, step, unit, onChange) {
  const wrap = el('label', { className: 'lab-slider' })
  const title = el('span', { className: 'lab-slider-name', text: labelText })
  const input = el('input', {
    type: 'range',
    min,
    max,
    step,
    value: init,
    'aria-label': labelText,
    'aria-valuetext': init + unit
  })
  const out = el('output', { text: init + unit })
  input.oninput = () => {
    const v = input.valueAsNumber
    out.textContent = v + unit
    input.setAttribute('aria-valuetext', v + unit)
    onChange(v)
  }
  wrap.append(title, input, out)
  return wrap
}

function makeMetrics(items) {
  const grid = el('div', { className: 'lab-metrics' })
  for (const [k, v, tone] of items) {
    grid.append(el('div', { className: 'lab-metric' + (tone ? ' ' + tone : '') },
      el('span', { className: 'lab-metric-k', text: k }),
      el('strong', { className: 'lab-metric-v', text: v })
    ))
  }
  return grid
}

function makeTabs(tabs, active, onSelect) {
  const bar = el('div', { className: 'lab-tabs', role: 'group', 'aria-label': '实验模式' })
  for (const [id, text] of tabs) {
    const b = el('button', { type: 'button', text, 'aria-pressed': String(id === active) })
    b.onclick = () => onSelect(id)
    bar.append(b)
  }
  return bar
}

function makeBrief(labKey, modeKey = null) {
  const entry = LAB_GUIDES[labKey]
  const g = modeKey ? entry?.modes?.[modeKey] : (entry?.modes ? Object.values(entry.modes)[0] : entry)
  if (!g) return el('div')
  const card = el('article', { className: 'lab-brief', 'aria-label': '当前实验背景与内容说明' })
  const titleEl = el('h3', { className: 'lab-brief-title' })
  titleEl.append(renderMathText(g.title, { interactive: false }))
  const head = el('div', { className: 'lab-brief-head' },
    el('span', { className: 'lab-brief-tag', text: '实验说明' }),
    titleEl
  )
  const dl = el('dl', { className: 'lab-brief-list' })
  for (const [label, body] of [
    ['案例背景', g.scenario],
    ['统计与展示', g.reading],
    ['动手观察', g.tryThis]
  ]) {
    const dd = el('dd', { className: 'lab-brief-dd' })
    dd.append(renderMathText(body, { interactive: true }))
    dl.append(
      el('div', { className: 'lab-brief-row' },
        el('dt', { className: 'lab-brief-dt', text: label }),
        dd
      )
    )
  }
  card.append(head, dl)
  return card
}

// 0 (P0). Counting, Inclusion-Exclusion Venn & Birthday Paradox
function mountCounting(root) {
  let mode = 'venn' // 'venn' | 'comb' | 'birthday'
  let pAPct = 50, pBPct = 30, pABPct = 10
  let n = 10, k = 3, people = 23
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['venn', '模式 A · 容斥原理韦恩图'],
        ['comb', '模式 B · 排列与组合计数'],
        ['birthday', '模式 C · 生日悖论古典概型']
      ], mode, m => { mode = m; render() }),
      makeBrief('counting', mode)
    )
    if (mode === 'venn') {
      const res = inclusionExclusion(pAPct / 100, pBPct / 100, pABPct / 100)
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('事件 A 概率 P(A)', pAPct, 5, 90, 5, '%', v => { pAPct = v; render() }),
        makeSlider('事件 B 概率 P(B)', pBPct, 5, 90, 5, '%', v => { pBPct = v; render() }),
        makeSlider('交集概率 P(A ∩ B)', Math.round(res.pAB * 100), Math.round(res.minAB * 100), Math.round(res.maxAB * 100), 1, '%', v => { pABPct = v; render() })
      )
      const sep = 108 - 64 * (res.pAB / Math.max(0.01, Math.min(res.pA, res.pB)))
      const cxA = 270 - sep / 2
      const cxB = 270 + sep / 2
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="容斥原理韦恩图展示 A、B 与交集 A∩B 的概率分布">
        <rect x="20" y="10" width="500" height="156" rx="12" fill="#f8fbff" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="34" y="30" fill="#475569" font-size="12" font-weight="700">样本空间 Ω (100%)</text>
        <text x="410" y="30" fill="#64748b" font-size="12">均不发生：${pct(res.pNeither, 0)}</text>
        <circle cx="${cxA}" cy="96" r="56" fill="#60a5fa" opacity="0.45" stroke="#2563eb" stroke-width="2"/>
        <circle cx="${cxB}" cy="96" r="56" fill="#fbbf24" opacity="0.45" stroke="#d97706" stroke-width="2"/>
        <g font-size="12" font-weight="700" text-anchor="middle">
          <text x="${cxA - 28}" y="94" fill="#1e3a8a">仅 A</text>
          <text x="${cxA - 28}" y="110" fill="#1e40af">${pct(res.pAOnly, 0)}</text>
          <text x="270" y="94" fill="#0f172a">A∩B</text>
          <text x="270" y="110" fill="#0f172a">${pct(res.pAB, 0)}</text>
          <text x="${cxB + 28}" y="94" fill="#92400e">仅 B</text>
          <text x="${cxB + 28}" y="110" fill="#b45309">${pct(res.pBOnly, 0)}</text>
        </g>
      </svg>`
      host.append(
        controls,
        makeMetrics([
          ['精确并集 P(A ∪ B)', pct(res.pUnion, 0), 'accent'],
          ['直接相加 P(A)+P(B)', pct(res.pA + res.pB, 0), res.pAB > 0 ? 'warn' : ''],
          ['重叠扣除 P(A ∩ B)', pct(res.pAB, 0)],
          ['合法交集界 [min, max]', `[${pct(res.minAB, 0)}, ${pct(res.maxAB, 0)}]`]
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '注意 P(A ∩ B) 不能任意取值：它必须落在 Fréchet 界 [max(0, P(A)+P(B)−1), min(P(A), P(B))] 内，否则会违背 Kolmogorov 非负性与规范性公理！' })
      )
      return
    }
    if (mode === 'comb') {
      if (k > n) k = n
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('总元素数 n', n, 2, 16, 1, ' 个', v => { n = v; if (k > n) k = n; render() }),
        makeSlider('抽取个数 k', k, 0, n, 1, ' 个', v => { k = v; render() })
      )
      const cnk = choose(n, k)
      const pnk = permute(n, k)
      const kFact = permute(k, k)
      const pow = Math.pow(n, k)
      const bars = Array.from({ length: n + 1 }, (_, i) => choose(n, i))
      const maxBar = Math.max(...bars)
      const bw = Math.min(28, 420 / (n + 1) - 4)
      const stepX = 432 / (n + 1)
      const rects = bars.map((val, i) => {
        const h = (val / maxBar) * 102
        const x = 66 + i * stepX
        const y = 144 - h
        const active = i === k
        const valTag = active
          ? `<text x="${x + bw / 2}" y="${Math.max(36, y - 5)}" text-anchor="middle" font-size="10" fill="#c2410c" font-weight="700">${val.toLocaleString()}</text>`
          : ''
        return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${active ? '#ea580c' : '#60a5fa'}"/>
          ${valTag}
          <text x="${x + bw / 2}" y="159" text-anchor="middle" font-size="10" fill="${active ? '#c2410c' : '#475569'}" font-weight="${active ? '700' : '400'}">${i}</text>`
      }).join('')
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 530 186" role="img" aria-label="从 ${n} 个对象中选 i 个的组合数 C(${n}, i) 分布柱状图">
        <path d="M58 34V144H508" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <line x1="58" y1="42" x2="508" y2="42" stroke="#e2e8f0" stroke-dasharray="3 3"/>
        ${rects}
        <text x="275" y="17" text-anchor="middle" font-size="12" fill="#1e3a8a" font-weight="700">每根柱高 = 从 ${n} 个对象选出 i 个的组合数 C(${n}, i)（全部子集和 2^${n} = ${Math.pow(2, n).toLocaleString()}）</text>
        <text x="52" y="45" text-anchor="end" font-size="10" fill="#475569">${maxBar.toLocaleString()}</text>
        <text x="52" y="147" text-anchor="end" font-size="10" fill="#475569">0</text>
        <text x="52" y="96" text-anchor="end" font-size="10" fill="#64748b">组合数</text>
        <text x="282" y="177" text-anchor="middle" font-size="10.5" fill="#475569">抽取个数 i（0 到 ${n}；橙柱 = 当前 k = ${k}，共 ${cnk.toLocaleString()} 种）</text>
      </svg>`
      host.append(
        controls,
        makeMetrics([
          [`组合数 C(${n}, ${k})（无序不放回）`, cnk.toLocaleString(), 'accent'],
          [`排列数 P(${n}, ${k})（有序不放回）`, pnk.toLocaleString()],
          [`顺序冗余因子 ${k}!`, kFact.toLocaleString()],
          [`有序可放回 n^k`, pow.toLocaleString()]
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: `排列与组合只差一个“消除顺序因子 ${k}!”：C(${n},${k}) = P(${n},${k}) / ${k}! = ${cnk.toLocaleString()}；且 C(${n},${k}) = C(${n},${n - k}) 体现选入与排除的双射对称。` })
      )
      return
    }
    const prob = birthdayMatchProb(people, 365)
    const pairs = choose(people, 2)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('房间人数 n', people, 2, 70, 1, ' 人', v => { people = v; render() }))
    const pts = Array.from({ length: 71 }, (_, i) => `${40 + i * 6.8},${150 - 124 * birthdayMatchProb(i, 365)}`).join(' ')
    const cx = 40 + people * 6.8
    const cy = 150 - 124 * prob
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 178" role="img" aria-label="生日悖论：人数从 0 到 70 时至少两人同生日的概率曲线">
      <line x1="40" y1="88" x2="516" y2="88" stroke="#94a3b8" stroke-dasharray="4 4"/>
      <path d="M40 22V150H516" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="150" stroke="#ea580c" stroke-dasharray="3 3"/>
      <circle cx="${cx}" cy="${cy}" r="5.5" fill="#ea580c" stroke="#fff" stroke-width="2"/>
      <g font-size="11" fill="#475569">
        <text x="8" y="30">100%</text><text x="12" y="92">50%</text><text x="20" y="154">0%</text>
        <text x="38" y="168">0</text><text x="192" y="168" fill="#1e40af" font-weight="700">23人(50.7%)</text><text x="498" y="168">70人</text>
      </g>
    </svg>`
    host.append(
      controls,
      makeMetrics([
        ['至少两人同生日概率', pct(prob, 2), prob >= 0.5 ? 'warn' : 'accent'],
        ['所有人全不同概率', pct(1 - prob, 2)],
        ['两两配对总对数 C(n, 2)', pairs + ' 对']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: `直觉误以为 23 人只有 23 次机会，其实 23 人之间共有 C(23, 2) = 253 对潜在碰撞！用补事件 P(至少同日) = 1 − P(365, n)/365ⁿ 瞬间得到 50.73%。` })
    )
  }
  root.append(host)
  render()
}

// 1 (P1). Independence: Exact curve vs Poisson approx + 50% threshold + Monte Carlo simulation
function mountExtreme(root) {
  let pPct = 1, n = 100
  const controls = el('div', { className: 'lab-controls' })
  const stage = el('div', { className: 'lab-stage', 'aria-live': 'polite' })
  const simBar = el('div', { className: 'lab-actions' })
  const simBtn = el('button', { type: 'button', text: '模拟 1,000 轮随机抽样' })
  const simOut = el('span', { className: 'lab-sim-out', role: 'status' })
  simBar.append(simBtn, simOut)

  function draw() {
    const p = pPct / 100
    const exact = atLeastOne(p, n)
    const pois = poissonApprox(p, n)
    const nHalf = minTrialsForHalf(p)
    const exactPts = Array.from({ length: 501 }, (_, i) => `${36 + i},${152 - 126 * atLeastOne(p, i)}`).join(' ')
    const poisPts = Array.from({ length: 501 }, (_, i) => `${36 + i},${152 - 126 * poissonApprox(p, i)}`).join(' ')
    const cx = 36 + n
    const cy = 152 - 126 * exact
    const yHalf = 152 - 63
    const xHalf = nHalf <= 500 ? 36 + nHalf : null

    stage.replaceChildren(
      makeMetrics([
        ['精确至少一次 1−(1−p)ⁿ', pct(exact), 'accent'],
        ['泊松近似 1−e⁻ⁿᵖ', pct(pois)],
        ['首次超过 50% 所需数量 n*', nHalf <= 9999 ? nHalf + ' 台' : '—']
      ])
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 560 182" role="img" aria-label="观察数量从 0 到 500 时至少一次概率曲线与泊松近似">
      <line x1="36" y1="26" x2="536" y2="26" stroke="#e2e8f0" stroke-dasharray="3 3"/>
      <line x1="36" y1="${yHalf}" x2="536" y2="${yHalf}" stroke="#94a3b8" stroke-dasharray="4 4"/>
      <path d="M36 22V152H536" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polyline points="${poisPts}" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="6 4" fill="none" opacity="0.85"/>
      <polyline points="${exactPts}" stroke="#2563eb" stroke-width="3" fill="none"/>
      ${xHalf ? `<line x1="${xHalf}" y1="${yHalf}" x2="${xHalf}" y2="152" stroke="#f59e0b" stroke-dasharray="3 3"/><circle cx="${xHalf}" cy="${yHalf}" r="4.5" fill="#f59e0b"/>` : ''}
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="152" stroke="#1e40af" stroke-dasharray="4 3"/>
      <circle cx="${cx}" cy="${cy}" r="6" fill="#1e40af" stroke="#fff" stroke-width="2"/>
      <g fill="#475569" font-size="11">
        <text x="8" y="30">100%</text>
        <text x="12" y="${yHalf + 4}">50%</text>
        <text x="20" y="155">0%</text>
        <text x="34" y="170">0</text>
        <text x="260" y="170">观察数量 n</text>
        <text x="515" y="170">500</text>
      </g>
      <g font-size="11">
        <line x1="340" y1="12" x2="362" y2="12" stroke="#2563eb" stroke-width="3"/><text x="368" y="16" fill="#1e3a8a">精确公式</text>
        <line x1="426" y1="12" x2="448" y2="12" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="5 3"/><text x="454" y="16" fill="#0369a1">泊松近似</text>
      </g>
    </svg>`
    stage.append(svgBox, el('p', {
      className: 'lab-note',
      text: `单次小概率 ${pPct}% 在独立重复 ${n} 次后，至少出现一次的理论概率升至 ${pct(exact)}（橙点为突破 50% 的临界数量 n* = ${nHalf}）。`
    }))
    simOut.textContent = ''
  }

  simBtn.onclick = () => {
    const rate = simulate(pPct / 100, n, 1000)
    const theo = atLeastOne(pPct / 100, n)
    simOut.textContent = `1,000 轮蒙特卡洛模拟实测：${pct(rate)}（与理论值 ${pct(theo)} 相差 ${pct(Math.abs(rate - theo))}）`
  }

  controls.append(
    makeSlider('单次事件概率 p', 1, 0.1, 10, 0.1, '%', v => { pPct = v; draw() }),
    makeSlider('独立观察数量 n', 100, 1, 500, 1, ' 台', v => { n = v; draw() })
  )
  root.append(controls, stage, simBar)
  draw()
}

// 2 (P2). Conditional Probability: Interactive 2x2 Table + Probability Tree + OpenIntro 48-card Permutation Sim
function mountTable(root, defaultMode = 'cond') {
  let mode = defaultMode
  let view = 'r_given_m'
  let permState = { lastTrial: null, dist: null }
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([['cond', '模式 A · 条件方向与概率树'], ['perm', '模式 B · 48 张档案卡片置换模拟（OpenIntro §11.1）']], mode, m => { mode = m; render() }),
      makeBrief('table', mode)
    )
    if (mode === 'cond') {
      const subBar = makeTabs([
        ['joint', '联合概率 P(M ∩ R)'],
        ['r_given_m', '给定男性 P(R | M)'],
        ['m_given_r', '给定获推荐 P(M | R)']
      ], view, v => { view = v; render() })
      const info = {
        joint: ['21 / 48 = 43.75%', '分母为全体 48 份档案，分子为左上角交集 21 份。'],
        r_given_m: ['21 / 24 = 87.50%', '竖线右边是“标注男性”，分母锁定为第 1 行（24 份）。'],
        m_given_r: ['21 / 35 = 60.00%', '竖线右边是“已获推荐”，分母锁定为第 1 列（35 份）。']
      }[view]

      const hiRow = view === 'r_given_m' ? 'hi-denom' : ''
      const hiCol = view === 'm_given_r' ? 'hi-denom' : ''
      const hiAll = view === 'joint' ? 'hi-denom' : ''
      const box = el('div', { className: 'lab-split' })
      const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': '银行晋升条件概率表' })
      tblWrap.innerHTML = `<table class="cond-matrix">
        <thead><tr><th scope="col">档案标注</th><th scope="col" class="${hiCol}">获推荐 (R)</th><th scope="col">未推荐 (Rᶜ)</th><th scope="col">行合计</th></tr></thead>
        <tbody>
          <tr class="${hiRow}"><th scope="row">男性 (M)</th><td class="hi-num">21</td><td class="${hiAll}">3</td><td class="${hiRow ? 'hi-total' : ''}">24</td></tr>
          <tr><th scope="row">女性 (F)</th><td class="${hiCol || hiAll}">14</td><td class="${hiAll}">10</td><td>24</td></tr>
          <tr><th scope="row">列合计</th><td class="${hiCol ? 'hi-total' : ''}">35</td><td>13</td><td class="${hiAll ? 'hi-total' : ''}">48</td></tr>
        </tbody>
      </table>`

      const treeBox = el('div', { className: 'lab-svg-box' })
      treeBox.innerHTML = `<svg viewBox="0 0 360 175" role="img" aria-label="48 份档案的全概率树状图">
        <line x1="28" y1="88" x2="128" y2="46" stroke="#2563eb" stroke-width="2"/>
        <line x1="28" y1="88" x2="128" y2="132" stroke="#0284c7" stroke-width="2"/>
        <line x1="128" y1="46" x2="246" y2="24" stroke="#2563eb" stroke-width="2.5"/>
        <line x1="128" y1="46" x2="246" y2="66" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="128" y1="132" x2="246" y2="112" stroke="#2563eb" stroke-width="2.5"/>
        <line x1="128" y1="132" x2="246" y2="154" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="28" cy="88" r="5" fill="#1e40af"/>
        <circle cx="128" cy="46" r="5" fill="#2563eb"/>
        <circle cx="128" cy="132" r="5" fill="#0284c7"/>
        <g font-size="11" fill="#0f172a">
          <text x="64" y="57" fill="#1e40af" font-weight="700">24/48</text>
          <text x="64" y="128" fill="#0369a1" font-weight="700">24/48</text>
          <text x="115" y="34" font-weight="700">男性 M</text>
          <text x="115" y="152" font-weight="700">女性 F</text>
          <text x="172" y="28" fill="#1d4ed8">21/24</text>
          <text x="172" y="64" fill="#64748b">3/24</text>
          <text x="172" y="114" fill="#1d4ed8">14/24</text>
          <text x="172" y="152" fill="#64748b">10/24</text>
          <text x="252" y="28" fill="#1e40af" font-weight="700">推荐: 21/48</text>
          <text x="252" y="70" fill="#64748b">未推: 3/48</text>
          <text x="252" y="116" fill="#1e40af" font-weight="700">推荐: 14/48</text>
          <text x="252" y="158" fill="#64748b">未推: 10/48</text>
        </g>
      </svg>`
      box.append(tblWrap, treeBox)
      host.append(
        subBar,
        makeMetrics([['当前选中概率', info[0], 'accent'], ['全概率总推荐率 P(R)', '(21+14)/48 = 72.92%'], ['两组推荐率差值', '87.5% − 58.3% = 29.17%']]),
        box,
        el('p', { className: 'lab-note', text: info[1] + ' 蓝色高亮格子是分子，浅蓝背景是条件限定后的分母范围。' })
      )
      return
    }

    const actions = el('div', { className: 'lab-actions' })
    const b1 = el('button', { type: 'button', text: '洗牌发牌 1 次' })
    const b200 = el('button', { type: 'button', text: '重复洗牌 200 次（绘制零假设点图）' })
    b1.onclick = () => { permState.lastTrial = permutationTrial(); render() }
    b200.onclick = () => { permState.dist = permutationDistribution(200); render() }
    actions.append(b1, b200)
    host.append(
      el('p', { className: 'lab-note', text: '零假设 H₀：35 份获推荐与 13 份未推荐与档案性别无关。点击下方按钮把 48 张牌打乱并随机分成男女各 24 张，观察仅靠随机分配产生 ≥ 29.2% 差值的罕见程度。' }),
      actions
    )
    if (permState.lastTrial) {
      const t = permState.lastTrial
      host.append(makeMetrics([
        ['模拟男性组获推荐', `${t.malePromoted} / 24 (${pct(t.malePromoted / 24, 1)})`],
        ['模拟女性组获推荐', `${t.femalePromoted} / 24 (${pct(t.femalePromoted / 24, 1)})`],
        ['本次随机差值', pct(t.diff, 1), t.diff >= 7 / 24 - 1e-9 ? 'warn' : 'accent']
      ]))
    }
    if (permState.dist) {
      const d = permState.dist
      const bins = new Map()
      for (const x of d.diffs) {
        const key = Math.round(x * 24)
        bins.set(key, (bins.get(key) || 0) + 1)
      }
      let dots = ''
      const obsKey = 7
      for (const [k, count] of bins.entries()) {
        const x = 270 + k * 20
        const extreme = k >= obsKey
        const cap = Math.min(count, 42)
        for (let i = 0; i < cap; i++) {
          const y = 148 - i * 3.1
          dots += `<circle cx="${x}" cy="${y}" r="2.6" fill="${extreme ? '#ea580c' : '#60a5fa'}"/>`
        }
      }
      const obsX = 270 + obsKey * 20
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 180" role="img" aria-label="200 次随机洗牌差值零假设点图">
        <line x1="30" y1="154" x2="510" y2="154" stroke="#64748b" stroke-width="1.5"/>
        <line x1="${obsX}" y1="18" x2="${obsX}" y2="154" stroke="#ea580c" stroke-width="2" stroke-dasharray="4 3"/>
        ${dots}
        <text x="${obsX - 4}" y="14" text-anchor="end" fill="#c2410c" font-size="11" font-weight="700">实测差值 +29.2% →</text>
        <g fill="#475569" font-size="11" text-anchor="middle">
          <text x="110" y="170">−33%</text><text x="190" y="170">−17%</text>
          <text x="270" y="170">0%</text><text x="350" y="170">+17%</text><text x="430" y="170">+33%</text>
        </g>
      </svg>`
      host.append(
        makeMetrics([
          ['模拟次数', '200 次'],
          ['差值 ≥ 29.2% 的次数', `${d.extremeCount} 次`, 'warn'],
          ['经验 p 值（零假设下罕见度）', pct(d.pValue, 1), 'accent']
        ]),
        svgBox
      )
    }
  }
  root.append(host)
  render()
}

// 3 (P3). Bayes: Unit Square Area Diagram + Odds + Sequential Conditional Independence
function mountBayes(root) {
  let pPct = 1, tPct = 90, fPct = 5, k = 1, indep = true
  const controls = el('div', { className: 'lab-controls' })
  const stage = el('div', { className: 'lab-stage', 'aria-live': 'polite' })

  const indepWrap = el('label', { className: 'lab-check' })
  const indepBox = el('input', { type: 'checkbox', checked: 'checked' })
  indepBox.onchange = () => { indep = indepBox.checked; draw() }
  indepWrap.append(indepBox, document.createTextNode('多次报警满足“条件独立”（取消勾选 = 重复读同一份检测日志，似然比不叠加）'))

  function draw() {
    const p = pPct / 100, t = tPct / 100, f = fPct / 100
    const post1 = posteriorSequential(p, t, f, 1, true)
    const postK = posteriorSequential(p, t, f, k, indep)
    const lr = likelihoodRatio(t, f)
    const tpCount = 10000 * p * t
    const fpCount = 10000 * (1 - p) * f

    const W = 480, H = 132, ox = 36, oy = 24
    const rawSickW = W * p
    const sickW = Math.max(26, Math.min(W - 40, rawSickW))
    const okW = W - sickW
    const tpH = H * t
    const fpH = H * f

    stage.replaceChildren(
      makeMetrics([
        [k > 1 ? `连续 ${k} 次报警后验 P(D|S${k})` : '报警后缺陷后验 P(D | S)', pct(postK), 'accent'],
        ['单次阳性似然比 LR⁺ = t/f', Number.isFinite(lr) ? lr.toFixed(1) + '×' : '∞'],
        ['每 10,000 件真阳 / 假阳', `${tpCount.toFixed(1)} 件 / ${fpCount.toFixed(1)} 件`]
      ])
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 552 186" role="img" aria-label="贝叶斯单位面积图：展示真阳性与假阳性的面积占比">
      <rect x="${ox}" y="${oy}" width="${okW}" height="${H}" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
      <rect x="${ox + okW}" y="${oy}" width="${sickW}" height="${H}" fill="#fed7aa" stroke="#ea580c" stroke-width="1.5"/>
      <rect x="${ox}" y="${oy + H - fpH}" width="${okW}" height="${fpH}" fill="#2563eb" opacity="0.42"/>
      <rect x="${ox + okW}" y="${oy + H - tpH}" width="${sickW}" height="${tpH}" fill="#ea580c" opacity="0.72"/>
      <g font-size="11" font-weight="700">
        <text x="${ox + okW / 2}" y="${oy - 7}" text-anchor="middle" fill="#1e40af">合格 Dᶜ (${(100 - pPct).toFixed(1)}%)</text>
        <text x="${ox + okW + sickW / 2}" y="${oy - 7}" text-anchor="middle" fill="#c2410c">缺陷 D (${pPct}%)</text>
        <text x="${ox + okW / 2}" y="${oy + H - fpH / 2 + 4}" text-anchor="middle" fill="#0f172a">${fpH > 16 ? `假阳性 ${fpCount.toFixed(0)}` : ''}</text>
        <text x="${ox + okW + sickW / 2}" y="${oy + H - tpH / 2 + 4}" text-anchor="middle" fill="#fff">${tpH > 18 && sickW >= 34 ? `真阳 ${tpCount.toFixed(0)}` : ''}</text>
      </g>
      <text x="${ox}" y="176" fill="#475569" font-size="11">单次报警后验 = 橙色深阴影 / (橙色深阴影 + 蓝色深阴影) = ${pct(post1)}${rawSickW < 26 ? '（注：为便于辨识，极窄缺陷列已适度加宽示意）' : ''}</text>
    </svg>`
    stage.append(svgBox, el('p', {
      className: 'lab-note',
      text: k > 1
        ? (indep
          ? `连续 ${k} 次条件独立阳性把赔率放大了 ${Number.isFinite(lr) ? Math.pow(lr, k).toFixed(1) + ' 倍' : '无穷大'}，后验从单次 ${pct(post1)} 跃升至 ${pct(postK)}。`
          : `未满足条件独立（重读同一份日志）：新增似然比为 1，后验始终停留在单次结果 ${pct(post1)}！`)
        : '试着把误报率 f 调到 0%，或者把基础不良率 p 调到 10%，观察蓝色假阳性面积如何变化。'
    }))
  }

  controls.append(
    makeSlider('先验不良率 p', 1, 0.1, 50, 0.1, '%', v => { pPct = v; draw() }),
    makeSlider('检出率（真阳）t', 90, 1, 100, 1, '%', v => { tPct = v; draw() }),
    makeSlider('误报率（假阳）f', 5, 0, 100, 1, '%', v => { fPct = v; draw() }),
    makeSlider('连续阳性次数 k', 1, 1, 3, 1, ' 次', v => { k = v; draw() }),
    indepWrap
  )
  root.append(controls, stage)
  draw()
}

// 4 (P4). Discrete Random Variables: PMF/CDF + Binomial-Poisson Approximation Overlay
function mountDiscrete(root) {
  let dist = 'binomial' // 'binomial' | 'geometric' | 'poisson'
  let n = 20, pPct = 20, lambda = 4, showPoisOverlay = true
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['binomial', '二项分布 Bin(n, p)'],
        ['geometric', '几何分布 Geom(p)'],
        ['poisson', '泊松分布 Pois(λ)']
      ], dist, d => { dist = d; render() }),
      makeBrief('discrete', dist)
    )
    const controls = el('div', { className: 'lab-controls' })
    if (dist === 'binomial') {
      controls.append(
        makeSlider('试验次数 n', n, 5, 40, 1, ' 次', v => { n = v; render() }),
        makeSlider('单次成功概率 p', pPct, 2, 90, 2, '%', v => { pPct = v; render() })
      )
      const chkWrap = el('label', { className: 'lab-check' })
      const chk = el('input', { type: 'checkbox' })
      chk.checked = showPoisOverlay
      chk.onchange = () => { showPoisOverlay = chk.checked; render() }
      chkWrap.append(chk, document.createTextNode(`叠加泊松近似曲线 Pois(λ = np = ${(n * pPct / 100).toFixed(2)})`))
      controls.append(chkWrap)
    } else if (dist === 'geometric') {
      controls.append(makeSlider('单次成功概率 p', pPct, 10, 90, 5, '%', v => { pPct = v; render() }))
    } else {
      controls.append(makeSlider('单位时间平均发生率 λ', lambda, 0.5, 14, 0.5, '', v => { lambda = v; render() }))
    }

    const series = discreteDistSeries(dist, { n, p: pPct / 100, lambda })
    const maxP = Math.max(0.05, ...series.points.map(pt => pt.pmf)) * 1.12
    const len = series.points.length
    const slotW = 468 / len
    const barW = Math.max(4, slotW - 3)
    const kMin = series.points[0].k
    const xOf = kVal => 42 + (kVal - kMin + 0.5) * slotW
    const yOf = prob => 148 - (prob / maxP) * 118

    let bars = ''
    let poisPts = []
    series.points.forEach((pt, idx) => {
      const x = 42 + idx * slotW + 1.5
      const y = yOf(pt.pmf)
      const h = 148 - y
      const nearMean = Math.abs(pt.k - series.mean) <= series.sd
      bars += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="2" fill="${nearMean ? '#2563eb' : '#93c5fd'}"/>`
      if (len <= 22 || idx % 2 === 0) {
        bars += `<text x="${x + barW / 2}" y="164" text-anchor="middle" font-size="9.5" fill="#475569">${pt.k}</text>`
      }
      if (dist === 'binomial' && showPoisOverlay) {
        poisPts.push(`${x + barW / 2},${yOf(pt.poissonRef)}`)
      }
    })
    const meanX = Math.max(42, Math.min(510, xOf(series.mean)))
    const xLabel = dist === 'binomial' ? `成功次数 k（0 到 ${n} 次）` : dist === 'geometric' ? '首次成功所在步数 k' : '区间内发生次数 k'
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 532 194" role="img" aria-label="离散随机变量质量函数 PMF 柱状图与期望标准差区间">
      <path d="M40 24V148H514" fill="none" stroke="#64748b" stroke-width="1.5"/>
      ${bars}
      ${poisPts.length ? `<polyline points="${poisPts.join(' ')}" fill="none" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5 3"/>` : ''}
      <line x1="${meanX}" y1="22" x2="${meanX}" y2="148" stroke="#047857" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${Math.min(460, meanX + 5)}" y="34" font-size="11" font-weight="700" fill="#047857">E[X]=${series.mean.toFixed(2)}</text>
      <text x="36" y="34" text-anchor="end" font-size="10" fill="#475569">${pct(maxP, 0)}</text>
      <text x="36" y="90" text-anchor="end" font-size="9.5" fill="#64748b">概率</text>
      <text x="36" y="150" text-anchor="end" font-size="10" fill="#475569">0%</text>
      <text x="275" y="184" text-anchor="middle" font-size="10.5" fill="#475569">${xLabel}（深蓝 = 均值 ±1σ 区间）</text>
    </svg>`

    host.append(
      controls,
      makeMetrics([
        ['期望 E[X]', series.mean.toFixed(2), 'accent'],
        ['方差 Var(X)', series.variance.toFixed(2)],
        ['标准差 σ = √Var(X)', series.sd.toFixed(2)],
        ['峰值 PMF max P(X=k)', pct(Math.max(...series.points.map(pt => pt.pmf)), 1)]
      ]),
      svgBox,
      el('p', {
        className: 'lab-note',
        text: dist === 'binomial'
          ? '深蓝色柱落在 [μ−σ, μ+σ] 一倍标准差内。试着把 n 调大（如 40）且 p 调小（如 6%），橙色泊松曲线几乎与二项柱状图完全重合！'
          : dist === 'geometric'
            ? '几何分布刻画“首次成功所需独立试验次数 k = 1, 2, …”，唯一具备离散无记忆性 P(X > s+t | X > s) = P(X > t)。'
            : '泊松分布有一个独特标志：期望 E[X] 与方差 Var(X) 严格相等，都等于速率参数 λ！'
      })
    )
  }
  root.append(host)
  render()
}

// 5 (S0). EDA: Outlier Dragging & Robust Statistics (Mean/SD vs Median/IQR + Boxplot)
function mountEda(root) {
  const base = [40, 45, 50, 52, 55, 60, 62, 68, 70]
  let outlierVal = 70
  let preset = 'clean'
  const controls = el('div', { className: 'lab-controls' })
  const stage = el('div', { className: 'lab-stage', 'aria-live': 'polite' })

  function draw() {
    const data = [...base.slice(0, -1), outlierVal]
    const st = sampleStats(data)
    const maxAxis = Math.max(120, Math.ceil(outlierVal / 50) * 50)
    const xOf = v => 38 + ((v - 30) / (maxAxis - 30)) * 474
    const dots = st.sorted.map((v, i) => {
      const isOut = v > st.upperFence || v < st.lowerFence
      return `<circle cx="${xOf(v)}" cy="${i === st.sorted.length - 1 ? 52 : 56}" r="5" fill="${isOut ? '#ea580c' : '#2563eb'}" stroke="#fff" stroke-width="1.5"/>`
    }).join('')

    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 168" role="img" aria-label="点图与箱线图联动：比较均值与中位数对离群值的敏感度">
      <line x1="38" y1="138" x2="512" y2="138" stroke="#64748b" stroke-width="1.5"/>
      <line x1="${xOf(st.whiskerLow)}" y1="98" x2="${xOf(st.q1)}" y2="98" stroke="#1e40af" stroke-width="2"/>
      <line x1="${xOf(st.q3)}" y1="98" x2="${xOf(st.whiskerHigh)}" y2="98" stroke="#1e40af" stroke-width="2"/>
      <line x1="${xOf(st.whiskerLow)}" y1="88" x2="${xOf(st.whiskerLow)}" y2="108" stroke="#1e40af" stroke-width="2"/>
      <line x1="${xOf(st.whiskerHigh)}" y1="88" x2="${xOf(st.whiskerHigh)}" y2="108" stroke="#1e40af" stroke-width="2"/>
      <rect x="${xOf(st.q1)}" y="80" width="${Math.max(4, xOf(st.q3) - xOf(st.q1))}" height="36" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <line x1="${xOf(st.median)}" y1="78" x2="${xOf(st.median)}" y2="118" stroke="#047857" stroke-width="3"/>
      <line x1="${xOf(st.mean)}" y1="28" x2="${xOf(st.mean)}" y2="138" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="4 3"/>
      ${dots}
      <text x="${Math.min(440, xOf(st.mean) + 6)}" y="34" font-size="11" font-weight="700" fill="#c2410c">均值 ${st.mean.toFixed(1)}</text>
      <text x="${Math.max(40, xOf(st.median) - 24)}" y="130" font-size="11" font-weight="700" fill="#047857">中位数 ${st.median.toFixed(1)}</text>
      <g font-size="10.5" fill="#475569">
        <text x="34" y="155">30</text>
        <text x="${xOf((30 + maxAxis) / 2)}" y="155" text-anchor="middle">${Math.round((30 + maxAxis) / 2)}</text>
        <text x="512" y="155" text-anchor="end">${maxAxis}</text>
      </g>
    </svg>`

    stage.replaceChildren(
      makeMetrics([
        ['均值 x̄（非稳健）', st.mean.toFixed(1), Math.abs(st.mean - st.median) > 8 ? 'warn' : 'accent'],
        ['标准差 s（非稳健）', st.sd.toFixed(1), st.sd > 30 ? 'warn' : ''],
        ['中位数 m（稳健）', st.median.toFixed(1), 'accent'],
        ['四分位距 IQR = Q₃−Q₁', st.iqr.toFixed(1), 'accent']
      ]),
      svgBox,
      el('p', {
        className: 'lab-note',
        text: st.outliers.length
          ? `离群点检测触发（> Q₃ + 1.5×IQR = ${st.upperFence.toFixed(1)}）！橙色虚线（均值）与标准差已被严重拉偏，而绿色中位数 (${st.median}) 与蓝色箱体宽度 IQR (${st.iqr}) 纹丝不动！`
          : '拖动滑块把第 9 位样本的收入从 70 拉向 1,000，亲眼观察非稳健统计量（均值/标准差）与稳健统计量（中位数/IQR）的剧烈分化。'
      })
    )
  }

  const slider = makeSlider('第 9 个样本点取值（从普通 70 → 极端离群 1000）', outlierVal, 70, 1000, 10, ' 千元', v => { outlierVal = v; preset = 'custom'; draw() })
  const btns = el('div', { className: 'lab-actions' })
  for (const [id, labelText, val] of [['clean', '无离群点 (70)', 70], ['mild', '轻度右偏 (180)', 180], ['extreme', '亿万富翁离群点 (1000)', 1000]]) {
    const b = el('button', { type: 'button', text: labelText, 'aria-pressed': String(preset === id) })
    b.onclick = () => {
      outlierVal = val
      preset = id
      const inp = slider.querySelector('input')
      inp.value = String(val)
      inp.setAttribute('aria-valuetext', val + ' 千元')
      slider.querySelector('output').textContent = val + ' 千元'
      draw()
    }
    btns.append(b)
  }
  controls.append(btns, slider)
  root.append(controls, stage)
  draw()
}

// 6 (S1). Sampling: Population vs Sample Stratum Bars + MSE Bias-Variance Decomposition
function mountWeight(root) {
  let wPct = 20, vPct = 50, n = 200
  const controls = el('div', { className: 'lab-controls' })
  const stage = el('div', { className: 'lab-stage', 'aria-live': 'polite' })

  function draw() {
    const w = wPct / 100, v = vPct / 100
    const { trueMean, sampleMean, bias, variance, mse } = mseDecomposition(w, v, 0.9, 0.4, n)
    const biasSq = bias * bias
    const maxScale = Math.max(0.05, mse * 1.15)
    const varW = Math.min(360, (variance / maxScale) * 360)
    const biasW = Math.min(360 - varW, (biasSq / maxScale) * 360)
    const rmse = Math.sqrt(mse)

    stage.replaceChildren(
      makeMetrics([
        ['真实总体满意率 μ', pct(trueMean, 1)],
        ['未加权样本期望', pct(sampleMean, 1)],
        ['系统偏差 Bias', (bias >= 0 ? '+' : '') + pct(bias, 1), Math.abs(bias) > 0.005 ? 'warn' : 'accent'],
        ['均方根误差 √MSE', pct(rmse, 2), 'accent']
      ])
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 164" role="img" aria-label="总体与样本群体比例对比及均方误差偏差方差分解图">
      <g font-size="12" fill="#334155">
        <text x="12" y="28" font-weight="700">总体结构</text>
        <rect x="92" y="14" width="${w * 360}" height="20" rx="4" fill="#2563eb"/>
        <rect x="${92 + w * 360}" y="14" width="${(1 - w) * 360}" height="20" rx="4" fill="#cbd5e1"/>
        <text x="462" y="29" font-size="11">活跃 ${wPct}%</text>

        <text x="12" y="60" font-weight="700">样本结构</text>
        <rect x="92" y="46" width="${v * 360}" height="20" rx="4" fill="#0ea5e9"/>
        <rect x="${92 + v * 360}" y="46" width="${(1 - v) * 360}" height="20" rx="4" fill="#e2e8f0"/>
        <text x="462" y="61" font-size="11">活跃 ${vPct}%</text>

        <text x="12" y="114" font-weight="700">MSE 组成</text>
        <rect x="92" y="96" width="360" height="28" rx="6" fill="#f1f5f9" stroke="#cbd5e1"/>
        <rect x="92" y="96" width="${varW}" height="28" rx="4" fill="#3b82f6"/>
        <rect x="${92 + varW}" y="96" width="${biasW}" height="28" rx="4" fill="#ea580c"/>
        <text x="92" y="145" font-size="11" fill="#1e40af">■ 随机方差 Var = ${variance.toFixed(5)} (${mse > 0 ? pct(variance / mse, 1) : '0%'})</text>
        <text x="315" y="145" font-size="11" fill="#c2410c">■ 固定偏差平方 Bias² = ${biasSq.toFixed(5)} (${mse > 0 ? pct(biasSq / mse, 1) : '0%'})</text>
      </g>
    </svg>`
    stage.append(svgBox, el('p', {
      className: 'lab-note',
      text: '试着把样本量 n 猛拉到 10,000：蓝色方差几乎瞬间消失，但只要样本占比 v ≠ w，橙色偏差平方丝毫不会缩小！把 v 调到等于 w（或事后加权）才能彻底消灭橙色块。'
    }))
  }

  controls.append(
    makeSlider('总体活跃占比 w', 20, 5, 95, 1, '%', v => { wPct = v; draw() }),
    makeSlider('样本活跃占比 v', 50, 5, 95, 1, '%', v => { vPct = v; draw() }),
    makeSlider('样本量 n', 200, 50, 10000, 50, ' 份', v => { n = v; draw() })
  )
  root.append(controls, stage)
  draw()
}

// 7 (S2). Causal Inference: Dual-Mode (SCM DAG do-intervention + Simpson's Paradox Confounding)
function mountCausal(root) {
  let mode = 'dag'
  let action = 'obs'
  let highSharePct = 80
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([['dag', '模式 A · 因果图 DAG 与 do(X) 干预切断'], ['simpson', '模式 B · 辛普森悖论混杂调节器']], mode, m => { mode = m; render() }),
      makeBrief('causal', mode)
    )
    if (mode === 'dag') {
      const bar = makeTabs([
        ['obs', '自然观测（看报表）'],
        ['do1', '干预 do(X = 1) 强制全启用'],
        ['do0', '干预 do(X = 0) 强制全停用']
      ], action, a => { action = a; render() })
      const cut = action !== 'obs'
      const aRate = action === 'obs' ? '观测 X=1 时 100%，X=0 时 0%' : action === 'do1' ? '100%' : '0%'
      const bRate = action === 'obs' ? '观测 X=1 时 100%，X=0 时 0%' : '50%'
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 560 190" role="img" aria-label="模型甲与模型乙在自然观测与干预下的因果图对比">
        <defs>
          <marker id="arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker>
          <marker id="arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#dc2626"/></marker>
        </defs>
        <rect x="8" y="8" width="264" height="174" rx="12" fill="#fff" stroke="#cbd5e1"/>
        <text x="140" y="30" text-anchor="middle" fill="#1e40af" font-size="13" font-weight="700">模型甲（真因果：X → Y）</text>
        <line x1="126" y1="68" x2="78" y2="122" stroke="${cut ? '#cbd5e1' : '#2563eb'}" stroke-width="2" ${cut ? 'stroke-dasharray="4 4"' : 'marker-end="url(#arr-b)"'}/>
        ${cut ? '<line x1="92" y1="88" x2="112" y2="104" stroke="#dc2626" stroke-width="3"/><line x1="112" y1="88" x2="92" y2="104" stroke="#dc2626" stroke-width="3"/>' : ''}
        <line x1="88" y1="138" x2="190" y2="138" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arr-b)"/>
        <circle cx="140" cy="58" r="17" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/><text x="140" y="63" text-anchor="middle" font-weight="700" font-size="13">U</text>
        <circle cx="66" cy="138" r="20" fill="${cut ? '#fef3c7' : '#dbeafe'}" stroke="${cut ? '#d97706' : '#2563eb'}" stroke-width="2"/><text x="66" y="143" text-anchor="middle" font-weight="700" font-size="12">${action === 'do1' ? 'X:=1' : action === 'do0' ? 'X:=0' : 'X'}</text>
        <circle cx="212" cy="138" r="20" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="212" y="143" text-anchor="middle" font-weight="700" font-size="13">Y</text>

        <rect x="288" y="8" width="264" height="174" rx="12" fill="#fff" stroke="#cbd5e1"/>
        <text x="420" y="30" text-anchor="middle" fill="#c2410c" font-size="13" font-weight="700">模型乙（纯混杂：X ← U → Y）</text>
        <line x1="406" y1="68" x2="358" y2="122" stroke="${cut ? '#cbd5e1' : '#2563eb'}" stroke-width="2" ${cut ? 'stroke-dasharray="4 4"' : 'marker-end="url(#arr-b)"'}/>
        ${cut ? '<line x1="372" y1="88" x2="392" y2="104" stroke="#dc2626" stroke-width="3"/><line x1="392" y1="88" x2="372" y2="104" stroke="#dc2626" stroke-width="3"/>' : ''}
        <line x1="434" y1="68" x2="482" y2="122" stroke="#ea580c" stroke-width="2.5" marker-end="url(#arr-r)"/>
        <circle cx="420" cy="58" r="17" fill="#fff7ed" stroke="#ea580c" stroke-width="2"/><text x="420" y="63" text-anchor="middle" font-weight="700" font-size="13">U</text>
        <circle cx="346" cy="138" r="20" fill="${cut ? '#fef3c7' : '#dbeafe'}" stroke="${cut ? '#d97706' : '#2563eb'}" stroke-width="2"/><text x="346" y="143" text-anchor="middle" font-weight="700" font-size="12">${action === 'do1' ? 'X:=1' : action === 'do0' ? 'X:=0' : 'X'}</text>
        <circle cx="492" cy="138" r="20" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/><text x="492" y="143" text-anchor="middle" font-weight="700" font-size="13">Y</text>
      </svg>`
      host.append(
        bar,
        makeMetrics([
          ['模型甲（真因果）准时率', aRate, 'accent'],
          ['模型乙（纯混杂）准时率', bRate, cut ? 'warn' : ''],
          ['两模型真实因果差 ATE', '甲 +100% ｜ 乙 0%']
        ]),
        svgBox,
        el('p', {
          className: 'lab-note',
          text: cut
            ? '红叉代表干预算子 do(X) 切断了经验 U 指向工具选择 X 的箭头！此时模型甲的 Y 随之改变，而模型乙的 Y 仍完全由 U 决定（50%）。'
            : '自然观测下，两个模型都只产生 (0,0) 和 (1,1) 且相关系数均为 +1.0——只看报表永远分不清甲和乙！请点击上方“干预”按钮对比。'
        })
      )
      return
    }

    const slider = makeSlider('启用新工具的团队中，高经验团队占比', highSharePct, 10, 90, 5, '%', v => { highSharePct = v; render() })
    const res = simpsonRates(highSharePct / 100, 0.2, 0.9, 0.4)
    host.append(
      slider,
      makeMetrics([
        ['高经验层内：启用 vs 未启用', '90% vs 90%（差 0%）'],
        ['低经验层内：启用 vs 未启用', '40% vs 40%（差 0%）'],
        ['合并报表表面差值', (res.pooledDiff >= 0 ? '+' : '') + pct(res.pooledDiff, 1), Math.abs(res.pooledDiff) > 0.01 ? 'warn' : 'accent']
      ]),
      el('p', {
        className: 'lab-note',
        text: `对照组固定 20% 为高经验团队（合并准时率 ${pct(res.ctrlPooled, 1)}）。当启用组的高经验占比变化到 ${highSharePct}% 时，尽管工具在每一层内部的效果都严格为 0%，合并报表里的启用组准时率却变成 ${pct(res.treatPooled, 1)}（表面差距 ${(res.pooledDiff >= 0 ? '+' : '') + pct(res.pooledDiff, 1)}）！`
      })
    )
  }
  root.append(host)
  render()
}

// 8 (S3). Bootstrap Resampling & Percentile Confidence Interval Simulator
function mountBootstrap(root) {
  const presets = {
    med: {
      name: '医疗顾问并发症率（n=62，3/62 = 4.8%）',
      unit: '%',
      scale: 100,
      data: [...Array(3).fill(1), ...Array(59).fill(0)]
    },
    latency: {
      name: '接口响应耗时样本（右偏，n=20，单位 ms）',
      unit: ' ms',
      scale: 1,
      data: [42, 46, 48, 51, 53, 55, 58, 60, 62, 65, 68, 72, 75, 81, 88, 95, 110, 128, 165, 240]
    },
    rent: {
      name: '小样本房租月均（n=15，单位百元）',
      unit: ' 百元',
      scale: 1,
      data: [22, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 36, 39, 44, 52]
    }
  }
  let key = 'med'
  let res = bootstrapMeans(presets[key].data, 600)
  const host = el('div')

  function render() {
    const p = presets[key]
    const n = p.data.length
    const omitPct = bootstrapOmissionProb(n)
    const fmt = v => (v * p.scale).toFixed(2) + p.unit

    const bar = makeTabs(Object.entries(presets).map(([k, v]) => [k, v.name]), key, k => {
      key = k
      res = bootstrapMeans(presets[key].data, 600)
      render()
    })
    const actions = el('div', { className: 'lab-actions' })
    const btn = el('button', { type: 'button', text: '重新执行 600 次有放回 Bootstrap 重抽样' })
    btn.onclick = () => { res = bootstrapMeans(presets[key].data, 600); render() }
    actions.append(btn)

    // Histogram of res.means (18 bins)
    const minV = res.sorted[0]
    const maxV = res.sorted[res.sorted.length - 1]
    const span = Math.max(1e-6, maxV - minV)
    const binCount = 18
    const counts = Array(binCount).fill(0)
    for (const m of res.means) {
      const idx = Math.min(binCount - 1, Math.floor(((m - minV) / span) * binCount))
      counts[idx]++
    }
    const maxC = Math.max(1, ...counts)
    const xOf = v => 38 + ((v - minV) / span) * 468
    const bw = 468 / binCount - 2
    const rects = counts.map((c, i) => {
      const mid = minV + ((i + 0.5) / binCount) * span
      const inCi = mid >= res.ciLow && mid <= res.ciHigh
      const h = (c / maxC) * 114
      return `<rect x="${38 + i * (468 / binCount) + 1}" y="${144 - h}" width="${bw}" height="${h}" rx="2" fill="${inCi ? '#2563eb' : '#cbd5e1'}"/>`
    }).join('')

    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 536 188" role="img" aria-label="600 次 Bootstrap 重抽样均值分布直方图与 95% 置信区间">
      <path d="M38 22V144H506" fill="none" stroke="#64748b" stroke-width="1.5"/>
      ${rects}
      <line x1="${xOf(res.ciLow)}" y1="22" x2="${xOf(res.ciLow)}" y2="144" stroke="#ea580c" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="${xOf(res.ciHigh)}" y1="22" x2="${xOf(res.ciHigh)}" y2="144" stroke="#ea580c" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="${xOf(res.origMean)}" y1="20" x2="${xOf(res.origMean)}" y2="144" stroke="#047857" stroke-width="2.2"/>
      <g font-size="10.5" fill="#475569">
        <text x="34" y="34" text-anchor="end" font-size="9.5">${maxC}</text>
        <text x="34" y="90" text-anchor="end" font-size="9.5">轮数</text>
        <text x="34" y="146" text-anchor="end" font-size="9.5">0</text>
        <text x="${xOf(res.ciLow)}" y="160" text-anchor="middle" fill="#c2410c" font-weight="700">2.5%: ${fmt(res.ciLow)}</text>
        <text x="${xOf(res.ciHigh)}" y="160" text-anchor="middle" fill="#c2410c" font-weight="700">97.5%: ${fmt(res.ciHigh)}</text>
        <text x="${xOf(res.origMean)}" y="15" text-anchor="middle" fill="#047857" font-weight="700">原样本均值 ${fmt(res.origMean)}</text>
        <text x="272" y="179" text-anchor="middle" font-size="10.5" fill="#475569">600 轮重抽样均值 x̄* 分布（蓝色 = 中间 95% 置信区间）</text>
      </g>
    </svg>`

    host.replaceChildren(
      bar,
      makeBrief('bootstrap', key),
      actions,
      makeMetrics([
        ['原样本均值 x̄', fmt(res.origMean)],
        ['Bootstrap 标准误 SE*', fmt(res.se), 'accent'],
        ['95% 百分位置信区间', `[${fmt(res.ciLow)}, ${fmt(res.ciHigh)}]`, 'accent'],
        ['单次抽样理论落选率 (1−1/n)ⁿ', pct(omitPct, 1)]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: `蓝色区域覆盖中间 95% 的 Bootstrap 重抽样统计量（B = 600 次有放回抽样，每次抽 n = ${n} 个点）。多次点击重抽样可感受蒙特卡洛微小波动，但中心始终锚定原样本均值。` })
    )
  }
  root.append(host)
  render()
}

// 9 (L0). Argument Structure, Validity vs Soundness Classifier
function mountArguments(root) {
  let idx = 0
  let guess = null // { valid, sound }
  const host = el('div')

  function render() {
    const c = argumentCases[idx]
    const bar = makeTabs(argumentCases.map((item, i) => [i, `案例 ${i + 1}`]), idx, i => { idx = i; guess = null; render() })
    const box = el('div', { className: 'arg-box' })
    const ol = el('ol', { className: 'arg-premises' })
    for (const p of c.premises) ol.append(el('li', { text: p }))
    box.append(
      el('div', { className: 'arg-title', text: c.title }),
      ol,
      el('div', { className: 'arg-conc', text: '∴ ' + c.conclusion })
    )

    const choices = [
      ['vs', '有效 且 健全', true, true],
      ['vu', '有效 但 不健全', true, false],
      ['iu', '无效（必然不健全）', false, false]
    ]
    const pickBar = el('div', { className: 'lab-actions' })
    for (const [cid, labelText, v, s] of choices) {
      const b = el('button', {
        type: 'button',
        text: labelText,
        'aria-pressed': String(guess === cid)
      })
      b.onclick = () => { guess = cid; render() }
      pickBar.append(b)
    }

    host.replaceChildren(
      bar,
      box,
      el('p', { className: 'lab-note', text: '先自行判断上方论证属于“有效且健全”、“有效但不健全”还是“无效”，再点击下方按钮核对：' }),
      pickBar
    )

    if (guess) {
      const picked = choices.find(x => x[0] === guess)
      const ok = picked[2] === c.valid && picked[3] === c.sound
      host.append(
        makeMetrics([
          ['演绎有效性（结构保真）', c.valid ? '有效 ✓' : '无效 ✗', c.valid ? 'accent' : 'warn'],
          ['现实前提是否全真', c.premisesTrue ? '全真 ✓' : '含假或矛盾 ✗', c.premisesTrue ? 'accent' : 'warn'],
          ['健全性（有效 + 前提全真）', c.sound ? '健全 ✓' : '不健全 ✗', c.sound ? 'accent' : 'warn']
        ]),
        el('div', { className: 'lab-verdict ' + (ok ? 'is-valid' : 'is-invalid') },
          el('strong', { text: ok ? '判断精准！' : '再核对一下：' }),
          document.createTextNode(c.explain)
        )
      )
    }
  }
  root.append(host)
  render()
}

// 10 (L1). Implication: Interactive Truth Table Explorer & Validity Checker
function mountTruth(root) {
  let presetId = truthPresets[0].id
  let selectedRow = 2
  const host = el('div')

  function render() {
    const preset = truthPresets.find(p => p.id === presetId)
    const bar = makeTabs(truthPresets.map(p => [p.id, p.name]), presetId, id => { presetId = id; selectedRow = -1; render() })
    const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': preset.name + '真值表' })
    const table = el('table', { className: 'truth-table' })
    const thead = el('thead')
    const htr = el('tr', {}, el('th', { scope: 'col', text: '赋值行' }), el('th', { scope: 'col', text: 'A' }), el('th', { scope: 'col', text: 'B' }))
    for (const col of preset.cols) htr.append(el('th', { scope: 'col', text: col }))
    htr.append(el('th', { scope: 'col', text: '检验判定' }))
    thead.append(htr)
    table.append(thead)

    const tbody = el('tbody')
    let hasCounter = false
    truthRows.forEach(([a, b], idx) => {
      const vals = preset.eval(a, b)
      const counter = preset.isCounterexample(a, b)
      if (counter) hasCounter = true
      const tr = el('tr', {
        className: (counter ? 'row-counter' : '') + (selectedRow === idx ? ' row-selected' : '')
      })
      tr.onclick = () => { selectedRow = idx; render() }
      tr.append(el('td', { text: '#' + (idx + 1) }), el('td', { text: tf(a) }), el('td', { text: tf(b) }))
      for (const v of vals) tr.append(el('td', { text: tf(v), className: v ? 'val-t' : 'val-f' }))
      tr.append(el('td', { text: counter ? '★ 反例成立' : '未构成反例', className: counter ? 'badge-counter' : 'badge-ok' }))
      tbody.append(tr)
    })
    table.append(tbody)
    tblWrap.append(table)

    const verdict = el('div', { className: 'lab-verdict ' + (hasCounter ? 'is-invalid' : 'is-valid') },
      el('strong', { text: hasCounter ? '存在反例赋值：' : '无反例（恒成立 / 有效）：' }),
      document.createTextNode(preset.verdict)
    )
    host.replaceChildren(
      bar,
      el('p', { className: 'lab-note', text: preset.desc + '（点击任意行可聚焦核对赋值。）' }),
      tblWrap,
      verdict
    )
  }
  root.append(host)
  render()
}

// 11 (L2). Interactive Fitch Natural Deduction Proof Builder
function mountDeduction(root) {
  let puzzleIdx = 0
  let progress = 0
  let feedback = null
  const host = el('div')

  function render() {
    const puz = deductionPuzzles[puzzleIdx]
    const bar = makeTabs(deductionPuzzles.map((p, i) => [i, p.title]), puzzleIdx, i => {
      puzzleIdx = i
      progress = 0
      feedback = null
      render()
    })

    const fitch = el('div', { className: 'fitch-box' })
    fitch.append(el('div', { className: 'fitch-goal', text: '待证目标：' + puz.goal }))
    const lines = [...puz.premises]
    let lineNo = puz.premises.length + 1
    for (let s = 0; s < progress; s++) {
      const okOpt = puz.steps[s].options.find(o => o.ok)
      lines.push({ line: lineNo++, formula: okOpt.formula, rule: okOpt.rule, depth: okOpt.depth })
    }
    const proofList = el('div', { className: 'fitch-lines' })
    for (const row of lines) {
      const isPremiseEnd = puz.premises.length > 0 && row.line === puz.premises.length
      const rEl = el('div', { className: 'fitch-row depth-' + row.depth + (isPremiseEnd ? ' premise-end' : '') },
        el('span', { className: 'fitch-no', text: String(row.line) }),
        el('span', { className: 'fitch-formula', text: row.formula }),
        el('span', { className: 'fitch-rule', text: row.rule })
      )
      proofList.append(rEl)
    }
    fitch.append(proofList)

    host.replaceChildren(bar, fitch)

    if (progress < puz.steps.length) {
      const step = puz.steps[progress]
      host.append(el('p', { className: 'lab-note', text: `第 ${progress + 1} / ${puz.steps.length} 步：${step.prompt}` }))
      const opts = el('div', { className: 'ex-options' })
      for (const opt of step.options) {
        const b = el('button', { type: 'button', text: `${opt.formula}　　[${opt.rule}]` })
        b.onclick = () => {
          feedback = { ok: opt.ok, text: opt.note }
          if (opt.ok) progress++
          render()
        }
        opts.append(b)
      }
      host.append(opts)
    } else {
      const reset = el('button', { type: 'button', text: '重做本道自然演绎证明' })
      reset.onclick = () => { progress = 0; feedback = null; render() }
      host.append(
        el('div', { className: 'lab-verdict is-valid' },
          el('strong', { text: 'Fitch 形式证明完成 ∎ ' }),
          document.createTextNode('每一行都严格遵守引入/消去规则与子证明作用域，无越界引用。')
        ),
        el('div', { className: 'lab-actions' }, reset)
      )
    }

    if (feedback) {
      host.append(el('div', { className: 'lab-verdict ' + (feedback.ok ? 'is-valid' : 'is-invalid') },
        el('strong', { text: feedback.ok ? '步骤合法：' : '规则拦截：' }),
        document.createTextNode(feedback.text)
      ))
    }
  }
  root.append(host)
  render()
}

// 12 (L3). Quantifiers: Interactive 3x3 Relation Matrix with Row/Col Highlights
function mountQuantifiers(root) {
  const users = ['用户甲', '用户乙', '用户丙']
  const devices = ['平板', '电脑', '手机']
  let grid = [true, false, false, false, true, false, false, false, true]
  const presets = [
    ['单位阵反例（∀∃真、∃∀假）', [true, false, false, false, true, false, false, false, true]],
    ['存在通用设备（∀∃真、∃∀真）', [true, false, false, true, true, false, true, false, false]],
    ['有人全不可用（∀∃假、∃∀假）', [true, true, false, false, false, false, false, true, true]],
    ['清空全部', [false, false, false, false, false, false, false, false, false]]
  ]
  const host = el('div')

  function render() {
    const res = quantifiersGrid(grid, 3, 3)
    const presetBar = el('div', { className: 'lab-actions' })
    for (const [name, data] of presets) {
      const b = el('button', { type: 'button', text: name })
      b.onclick = () => { grid = [...data]; render() }
      presetBar.append(b)
    }

    const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': '用户设备关系矩阵' })
    const table = el('table', { className: 'q-matrix' })
    const head = el('tr', {}, el('th', { scope: 'col', text: 'R(x, y)' }), ...devices.map(d => el('th', { scope: 'col', text: d })), el('th', { scope: 'col', text: '本行 ∃y R(x,y)' }))
    table.append(el('thead', {}, head))
    const tbody = el('tbody')
    users.forEach((u, r) => {
      const tr = el('tr', {}, el('th', { scope: 'row', text: u }))
      devices.forEach((d, c) => {
        const idx = r * 3 + c
        const on = grid[idx]
        const btn = el('button', {
          type: 'button',
          className: 'q-cell ' + (on ? 'is-on' : 'is-off'),
          'aria-pressed': String(on),
          'aria-label': `${u} 使用 ${d}：${on ? '可用' : '不可用'}`,
          text: on ? '✓ 可用' : '×'
        })
        btn.onclick = () => { grid[idx] = !grid[idx]; render() }
        tr.append(el('td', {}, btn))
      })
      tr.append(el('td', {
        className: res.rowHasTrue[r] ? 'q-pass' : 'q-fail',
        text: res.rowHasTrue[r] ? '真 ✓' : '假 ✗'
      }))
      tbody.append(tr)
    })
    const footRow = el('tr', {}, el('th', { scope: 'row', text: '本列 ∀x R(x,y)' }),
      ...res.colAllTrue.map(ok => el('td', { className: ok ? 'q-pass' : 'q-fail', text: ok ? '真 ✓' : '假 ✗' })),
      el('td', { text: '—' })
    )
    tbody.append(footRow)
    table.append(tbody)
    tblWrap.append(table)

    host.replaceChildren(
      el('p', { className: 'lab-note', text: '点击任意单元格切换 R(x, y) 真假。试试能否在保持“每一行都有 ✓”的前提下，让“每一列都不是全 ✓”！' }),
      presetBar,
      tblWrap,
      makeMetrics([
        ['∀x ∃y R(x,y)（人人有设备）', tf(res.forAllExists), res.forAllExists ? 'accent' : 'warn'],
        ['∃y ∀x R(x,y)（有通用设备）', tf(res.existsForAll), res.existsForAll ? 'accent' : 'warn'],
        ['否定 ¬∀x∃y ⇔ ∃x∀y¬R', tf(res.existsForAllNot)],
        ['否定 ¬∃y∀x ⇔ ∀y∃x¬R', tf(res.forAllExistsNot)]
      ])
    )
  }
  root.append(host)
  render()
}

// 13 (L4). Mathematical Induction Dominoes & "All Horses" Bogus Proof Workbench
function mountInduction(root) {
  let kind = 'all-horses'
  let n = 2
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['all-horses', '经典伪证明 · 全马同色找错'],
        ['odd-sum', '真命题 · 前 n 个奇数和 = n²'],
        ['div3', '真命题 · 3 整除 4ⁿ − 1'],
        ['missing-base', '伪命题 · 缺奠基步陷阱']
      ], kind, k => { kind = k; n = k === 'all-horses' ? 2 : 4; render() }),
      makeBrief('induction', kind)
    )
    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('检验步数 n', n, 1, 8, 1, '', v => { n = v; render() }))
    const res = checkInductionProp(kind, n)

    // Domino chain visualization + subset overlap for all-horses
    let visualSvg = ''
    if (kind === 'all-horses') {
      const items = Array.from({ length: n }, (_, i) => {
        const cx = 64 + i * 62
        const inLeft = i < n - 1
        const inRight = i > 0
        const both = inLeft && inRight
        const fill = n === 1 ? '#2563eb' : both ? '#047857' : inLeft ? '#3b82f6' : '#ea580c'
        return `<circle cx="${cx}" cy="86" r="21" fill="${fill}" opacity="0.88"/>
          <text x="${cx}" y="91" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">马${i + 1}</text>`
      }).join('')
      const leftW = Math.max(46, (n - 1) * 62 - 6)
      const rightX = 64 + 62 - 26
      visualSvg = `<svg viewBox="0 0 540 162" role="img" aria-label="全马同色归纳步集合重叠示意图">
        ${n >= 2 ? `<rect x="38" y="46" width="${leftW}" height="80" rx="12" fill="#dbeafe" opacity="0.55" stroke="#2563eb" stroke-width="2" stroke-dasharray="5 3"/>
        <rect x="${rightX}" y="54" width="${leftW}" height="80" rx="12" fill="#ffedd5" opacity="0.55" stroke="#ea580c" stroke-width="2" stroke-dasharray="5 3"/>` : ''}
        ${items}
        <text x="270" y="24" text-anchor="middle" font-size="12.5" font-weight="700" fill="${n === 2 ? '#c2410c' : '#1e3a8a'}">
          ${n === 1 ? 'n=1：单匹马天然同色' : n === 2 ? '★ n=2：蓝框 {马1} 与橙框 {马2} 完全分离，交集 = ∅！' : `n=${n}：绿球为两子集公共交集（共 ${n - 2} 匹），但 n=2 断口已使假设失效`}
        </text>
      </svg>`
    } else {
      const dominoes = Array.from({ length: 8 }, (_, i) => {
        const k = i + 1
        const x = 42 + i * 60
        const fallen = kind === 'missing-base' ? false : k <= n
        const active = k === n
        return `<g transform="${fallen ? `rotate(24 ${x + 14} 122)` : ''}">
          <rect x="${x}" y="52" width="26" height="70" rx="5" fill="${active ? '#2563eb' : fallen ? '#93c5fd' : '#e2e8f0'}" stroke="${active ? '#1e3a8a' : '#64748b'}" stroke-width="1.5"/>
          <text x="${x + 13}" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="${active ? '#fff' : '#0f172a'}">${k}</text>
        </g>`
      }).join('')
      visualSvg = `<svg viewBox="0 0 540 156" role="img" aria-label="数学归纳法多米诺骨牌传导示意图">
        <line x1="24" y1="126" x2="516" y2="126" stroke="#64748b" stroke-width="2"/>
        ${dominoes}
        <text x="270" y="24" text-anchor="middle" font-size="12.5" font-weight="700" fill="${res.holds ? '#047857' : '#c2410c'}">${res.formulaText}</text>
      </svg>`
    }

    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = visualSvg

    host.append(
      controls,
      makeMetrics([
        ['当前验证步 n', String(n)],
        [kind === 'all-horses' ? '前后子集交集大小' : '左侧计算值', kind === 'all-horses' ? `${res.rhs} 匹` : String(res.lhs), res.brokenTransition ? 'warn' : 'accent'],
        ['命题/步骤状态', res.holds ? '成立 ✓' : '失效 ✗', res.holds ? 'accent' : 'warn']
      ]),
      svgBox,
      el('div', { className: 'lab-verdict ' + (res.holds ? 'is-valid' : 'is-invalid') },
        el('strong', { text: res.holds ? '逻辑检验通过：' : '漏洞诊断：' }),
        document.createTextNode(res.stepText)
      )
    )
  }
  root.append(host)
  render()
}

// 14 (D1). Decision Theory: Expected Loss Dual-Line Threshold Chart + EVPI Calculator
function mountDecision(root) {
  let pPct = 15, L = 100, C = 10, tPct = 100
  const controls = el('div', { className: 'lab-controls' })
  const stage = el('div', { className: 'lab-stage', 'aria-live': 'polite' })

  function draw() {
    const p = pPct / 100, t = tPct / 100
    const m = decisionMetrics(p, L, C, t)
    const labelMap = { inspect: '安排复检更优', release: '直接放行更优', tie: '期望损失相同（临界）' }
    const maxY = Math.max(L, C + (1 - t) * L, 20)
    const xOf = prob => 46 + prob * 460
    const yOf = loss => 154 - (loss / maxY) * 126

    const relEnd = yOf(L)
    const insStart = yOf(C)
    const insEnd = yOf(C + (1 - t) * L)
    const piEnd = yOf(Math.min(C + (1 - t) * L, L))
    const px = xOf(p)
    const thrIn = m.threshold >= 0 && m.threshold <= 1
    const tx = thrIn ? xOf(m.threshold) : null
    const ty = thrIn ? yOf(m.threshold * L) : null

    stage.replaceChildren(
      makeMetrics([
        ['最优策略', labelMap[m.bestAction], 'accent'],
        ['放行 vs 复检期望损失', `${m.releaseLoss.toFixed(2)} vs ${m.inspectLoss.toFixed(2)}`],
        ['翻转阈值 p* = C/(tL)', m.threshold <= 1 ? pct(m.threshold, 1) : '> 100%（总选放行）'],
        ['完全信息价值 EVPI', m.evpi.toFixed(2) + ' 元', 'accent']
      ])
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 546 184" role="img" aria-label="放行与复检期望损失随缺陷概率 p 变化的交点阈值图">
      <path d="M46 22V154H506" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <line x1="46" y1="154" x2="506" y2="${relEnd}" stroke="#ea580c" stroke-width="2.5"/>
      <line x1="46" y1="${insStart}" x2="506" y2="${insEnd}" stroke="#2563eb" stroke-width="2.5"/>
      <line x1="46" y1="154" x2="506" y2="${piEnd}" stroke="#10b981" stroke-width="1.8" stroke-dasharray="5 4"/>
      ${thrIn ? `<line x1="${tx}" y1="${ty}" x2="${tx}" y2="154" stroke="#64748b" stroke-dasharray="3 3"/><circle cx="${tx}" cy="${ty}" r="5" fill="#0f172a"/>` : ''}
      <line x1="${px}" y1="24" x2="${px}" y2="154" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="${px}" cy="${yOf(m.releaseLoss)}" r="4.5" fill="#ea580c" stroke="#fff" stroke-width="1.5"/>
      <circle cx="${px}" cy="${yOf(m.inspectLoss)}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
      <g font-size="11" fill="#475569">
        <text x="6" y="30">${maxY.toFixed(0)}</text>
        <text x="26" y="157">0</text>
        <text x="44" y="172">0%</text>
        <text x="256" y="172">缺陷后验概率 p</text>
        <text x="488" y="172">100%</text>
      </g>
      <g font-size="11">
        <line x1="172" y1="13" x2="192" y2="13" stroke="#ea580c" stroke-width="2.5"/><text x="197" y="17" fill="#c2410c">直接放行 pL</text>
        <line x1="278" y1="13" x2="298" y2="13" stroke="#2563eb" stroke-width="2.5"/><text x="303" y="17" fill="#1e40af">复检 C+p(1−t)L</text>
        <line x1="408" y1="13" x2="428" y2="13" stroke="#10b981" stroke-width="2" stroke-dasharray="4 3"/><text x="433" y="17" fill="#047857">完全信息下界</text>
      </g>
    </svg>`
    stage.append(svgBox, el('p', {
      className: 'lab-note',
      text: '黑点是两条期望损失直线的交点 p*；交点左侧放行更低、右侧复检更低。把当前概率 p 拖到靠近阈值 p* 时，绿色下界与最优线之间的垂直落差（即 EVPI 信息价值）达到峰值！'
    }))
  }

  controls.append(
    makeSlider('报警后缺陷概率 p', 15, 0, 100, 1, '%', v => { pPct = v; draw() }),
    makeSlider('漏检事故损失 L', 100, 10, 500, 10, ' 元', v => { L = v; draw() }),
    makeSlider('人工复检成本 C', 10, 0, 100, 1, ' 元', v => { C = v; draw() }),
    makeSlider('复检检出率 t', 100, 50, 100, 5, '%', v => { tPct = v; draw() })
  )
  root.append(controls, stage)
  draw()
}

// 15 (D2). Ignorance Decision Matrix + CRRA Concave Utility / Risk Aversion Visualizer
function mountUtility(root, defaultMode = 'risk') {
  let mode = defaultMode // 'risk' | 'ignorance'
  let gamma = 0.5, wLow = 16, wHigh = 100, pPct = 50
  let alpha = 0.5, includeIrrelevant = false
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['risk', '模式 A · 凹效用曲线、确定性等价 (CE) 与风险溢价'],
        ['ignorance', '模式 B · 无知下决策矩阵与遗憾悖论']
      ], mode, m => { mode = m; render() }),
      makeBrief('utility', mode)
    )

    if (mode === 'risk') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('风险厌恶系数 γ (0=中性, 0.5=√w, 1=ln w)', gamma, 0, 2, 0.1, '', v => { gamma = Number(v.toFixed(1)); render() }),
        makeSlider('好运概率 p（赢得高额财富）', pPct, 10, 90, 5, '%', v => { pPct = v; render() }),
        makeSlider('低档结果 w₁', wLow, 4, 60, 2, ' 万', v => { wLow = v; render() }),
        makeSlider('高档结果 w₂', wHigh, 64, 200, 4, ' 万', v => { wHigh = v; render() })
      )
      const rm = riskMetrics(wLow, wHigh, pPct / 100, gamma)
      const uMin = crraUtility(4, gamma)
      const uMax = crraUtility(200, gamma)
      const xOf = w => 44 + ((w - 4) / (200 - 4)) * 462
      const yOf = u => 152 - ((u - uMin) / Math.max(1e-9, uMax - uMin)) * 124

      const curvePts = Array.from({ length: 99 }, (_, i) => {
        const w = 4 + i * 2
        return `${xOf(w)},${yOf(crraUtility(w, gamma))}`
      }).join(' ')
      const x1 = xOf(wLow), y1 = yOf(rm.uLow)
      const x2 = xOf(wHigh), y2 = yOf(rm.uHigh)
      const xE = xOf(rm.expectedWealth), yUE = yOf(rm.uOfExpected)
      const yEU = yOf(rm.expectedUtility), xCE = xOf(rm.certaintyEquivalent)

      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 536 184" role="img" aria-label="CRRA 凹效用曲线、弦线与确定性等价 CE 几何图解">
        <path d="M44 20V152H508" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <polyline points="${curvePts}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3"/>
        <line x1="${xCE}" y1="${yEU}" x2="${xE}" y2="${yEU}" stroke="#ea580c" stroke-width="3"/>
        <line x1="${xCE}" y1="${yEU}" x2="${xCE}" y2="152" stroke="#047857" stroke-dasharray="3 3"/>
        <line x1="${xE}" y1="${yUE}" x2="${xE}" y2="152" stroke="#1e40af" stroke-dasharray="3 3"/>
        <circle cx="${x1}" cy="${y1}" r="4.5" fill="#475569"/>
        <circle cx="${x2}" cy="${y2}" r="4.5" fill="#475569"/>
        <circle cx="${xE}" cy="${yUE}" r="4.5" fill="#1e40af"/>
        <circle cx="${xE}" cy="${yEU}" r="4.5" fill="#ea580c"/>
        <circle cx="${xCE}" cy="${yEU}" r="5" fill="#047857" stroke="#fff" stroke-width="1.5"/>
        <g font-size="11" fill="#475569">
          <text x="${xCE}" y="168" text-anchor="middle" fill="#047857" font-weight="700">CE=${rm.certaintyEquivalent.toFixed(1)}</text>
          <text x="${xE}" y="179" text-anchor="middle" fill="#1e40af" font-weight="700">E[W]=${rm.expectedWealth.toFixed(1)}</text>
          <text x="275" y="16" text-anchor="middle" fill="#c2410c" font-weight="700">橙色水平线段 = 风险溢价 RP = ${rm.riskPremium.toFixed(2)} 万</text>
        </g>
      </svg>`

      host.append(
        controls,
        makeMetrics([
          ['期望财富 E[W]', rm.expectedWealth.toFixed(2) + ' 万'],
          ['确定性等价 CE = u⁻¹(E[u])', rm.certaintyEquivalent.toFixed(2) + ' 万', 'accent'],
          ['风险溢价 RP = E[W] − CE', rm.riskPremium.toFixed(2) + ' 万', rm.riskPremium > 0.01 ? 'warn' : 'accent'],
          ['风险态度', gamma === 0 ? '风险中性（直线）' : '风险厌恶（凹函数）']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '几何直观（Jensen 不等式）：当 γ > 0 时，蓝曲线严格凹，连接两结果点的灰虚线弦总在蓝曲线下方！绿点 CE 与蓝点 E[W] 之间的橙色水平落差就是你愿意为“买确定性/买保险”支付的风险溢价。把 γ 调回 0 看看落差如何归零！' })
      )
      return
    }

    // Mode B: Ignorance Decision Matrix & Minimax Regret IIA Violation
    const actNames = includeIrrelevant
      ? ['稳健方案 A', '均衡方案 B', '激进方案 C', '无关方案 D（不优却改变遗憾！）']
      : ['稳健方案 A', '均衡方案 B', '激进方案 C']
    const stateNames = ['经济衰退 S₁', '温和增长 S₂', '强劲复苏 S₃']
    const matrix = includeIrrelevant
      ? [[40, 42, 44], [25, 65, 55], [10, 50, 95], [10, 120, 15]]
      : [[40, 42, 44], [25, 65, 55], [10, 50, 95]]
    const an = ignoranceAnalysis(matrix, actNames, stateNames, alpha)

    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('Hurwicz 乐观系数 α', alpha, 0, 1, 0.1, '', v => { alpha = Number(v.toFixed(1)); render() }))
    const chkWrap = el('label', { className: 'lab-check' })
    const chk = el('input', { type: 'checkbox' })
    chk.checked = includeIrrelevant
    chk.onchange = () => { includeIrrelevant = chk.checked; render() }
    chkWrap.append(chk, document.createTextNode('加入一个极不稳健的“无关选项 D (10, 120, 15)”——观察极小极大遗憾（Minimax Regret）胜者如何离奇翻转！'))
    controls.append(chkWrap)

    const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': '无知下收益矩阵与遗憾矩阵' })
    const rowsHtml = an.matrix.map((row, i) => `<tr>
      <th scope="row">${an.actNames[i]}</th>
      ${row.map((v, c) => `<td>${v} <small>(憾 ${an.regret[i][c]})</small></td>`).join('')}
      <td>${an.rowMins[i]}</td>
      <td>${an.maxRegrets[i]}</td>
      <td>${an.hurwicz[i].toFixed(1)}</td>
    </tr>`).join('')
    tblWrap.innerHTML = `<table>
      <caption>收益矩阵（括号内为相对该列最大值的遗憾值 Regret）</caption>
      <thead><tr><th scope="col">行动方案</th>${stateNames.map(s => `<th scope="col">${s}</th>`).join('')}<th scope="col">最差值</th><th scope="col">最大遗憾</th><th scope="col">Hurwicz</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>`

    host.append(
      controls,
      makeMetrics([
        ['Maximin（最悲观保底）', an.winners.maximin],
        ['Maximax（最乐观冲顶）', an.winners.maximax],
        ['Minimax Regret（极小极大遗憾）', an.winners.minimaxRegret, includeIrrelevant ? 'warn' : 'accent'],
        [`Hurwicz (α=${alpha})`, an.winners.hurwicz, 'accent']
      ]),
      tblWrap,
      el('p', {
        className: 'lab-note',
        text: includeIrrelevant
          ? '★ 悖论触发！选项 D 本身并未当选 Minimax Regret 冠军（它的最大遗憾高达 80），但仅仅把它放进菜单，就拉高了 S₂ 列最大值（从 65 跳到 120），导致极小极大遗憾冠军从原本的“激进方案 C”突然翻转成了“均衡方案 B”——这正是 Milnor 定理揭示的“违反无关选项独立性（IIA）”！'
          : '勾选上方复选框，亲眼见证无知决策理论中著名的 Chernoff/Milnor 悖论：加入一个你根本不会选的新选项，竟然能让极小极大遗憾准则反转原来的最优方案！'
      })
    )
  }
  root.append(host)
  render()
}

// 16 (P5). Continuous Random Variables: PDF/CDF Area Integral & Peak Density Explorer
function mountContinuous(root) {
  let dist = 'normal'
  let mu = 0, sigma = 1, lambda = 1, alpha = 2, beta = 5, uB = 0.5
  let loPct = 25, hiPct = 75
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['normal', '正态 N(μ, σ²)'],
        ['exponential', '指数 Exp(λ)'],
        ['beta', '贝塔 Beta(α, β)'],
        ['uniform', '均匀 Uniform(0, b)']
      ], dist, d => { dist = d; loPct = 25; hiPct = 75; render() }),
      makeBrief('continuous', dist)
    )
    const controls = el('div', { className: 'lab-controls' })
    if (dist === 'normal') {
      controls.append(
        makeSlider('均值 μ', mu, -2, 2, 0.5, '', v => { mu = v; render() }),
        makeSlider('标准差 σ', sigma, 0.4, 2.5, 0.1, '', v => { sigma = Number(v.toFixed(1)); render() })
      )
    } else if (dist === 'exponential') {
      controls.append(makeSlider('速率参数 λ', lambda, 0.3, 3, 0.1, '', v => { lambda = Number(v.toFixed(1)); render() }))
    } else if (dist === 'beta') {
      controls.append(
        makeSlider('形状参数 α', alpha, 0.5, 8, 0.5, '', v => { alpha = v; render() }),
        makeSlider('形状参数 β', beta, 0.5, 8, 0.5, '', v => { beta = v; render() })
      )
    } else {
      controls.append(makeSlider('区间右端点 b（左端点 0）', uB, 0.2, 2, 0.1, '', v => { uB = Number(v.toFixed(1)); render() }))
    }

    const baseInfo = continuousDistSummary(dist, { mu, sigma, lambda, alpha, beta, uA: 0, uB }, 0, 1)
    const span = baseInfo.xMax - baseInfo.xMin
    const a = baseInfo.xMin + (loPct / 100) * span
    const b = baseInfo.xMin + (hiPct / 100) * span
    const res = continuousDistSummary(dist, { mu, sigma, lambda, alpha, beta, uA: 0, uB }, a, b)

    controls.append(
      makeSlider('积分区间左端点 a 位置', loPct, 0, 100, 1, '%', v => { loPct = v; render() }),
      makeSlider('积分区间右端点 b 位置', hiPct, 0, 100, 1, '%', v => { hiPct = v; render() })
    )

    const maxPdf = Math.max(0.5, ...res.points.map(pt => pt.pdf)) * 1.15
    const xOf = x => 44 + ((x - res.xMin) / span) * 462
    const yOf = y => 148 - (y / maxPdf) * 118
    const curvePts = res.points.map(pt => `${xOf(pt.x).toFixed(1)},${yOf(pt.pdf).toFixed(1)}`).join(' ')
    const shadePts = [
      `${xOf(res.lo).toFixed(1)},148`,
      ...res.points.filter(pt => pt.x >= res.lo && pt.x <= res.hi).map(pt => `${xOf(pt.x).toFixed(1)},${yOf(pt.pdf).toFixed(1)}`),
      `${xOf(res.hi).toFixed(1)},148`
    ].join(' ')
    const peakPdf = Math.max(...res.points.map(pt => pt.pdf))

    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 536 180" role="img" aria-label="连续随机变量密度函数 PDF 与区间阴影积分面积图">
      <path d="M44 22V148H508" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="${shadePts}" fill="#60a5fa" opacity="0.48"/>
      <polyline points="${curvePts}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
      <line x1="${xOf(res.lo)}" y1="26" x2="${xOf(res.lo)}" y2="148" stroke="#ea580c" stroke-dasharray="4 3"/>
      <line x1="${xOf(res.hi)}" y1="26" x2="${xOf(res.hi)}" y2="148" stroke="#ea580c" stroke-dasharray="4 3"/>
      <line x1="${xOf(res.mean)}" y1="24" x2="${xOf(res.mean)}" y2="148" stroke="#047857" stroke-width="1.8" stroke-dasharray="3 3"/>
      <g font-size="10.5" fill="#475569">
        <text x="8" y="32">${maxPdf.toFixed(2)}</text>
        <text x="26" y="150">0</text>
        <text x="44" y="166">${res.xMin.toFixed(2)}</text>
        <text x="${xOf(res.mean)}" y="16" text-anchor="middle" fill="#047857" font-weight="700">μ=${res.mean.toFixed(2)}</text>
        <text x="508" y="166" text-anchor="end">${res.xMax.toFixed(2)}</text>
        <text x="275" y="166" text-anchor="middle" fill="#c2410c" font-weight="700">[a, b] = [${res.lo.toFixed(2)}, ${res.hi.toFixed(2)}]</text>
      </g>
    </svg>`

    host.append(
      controls,
      makeMetrics([
        ['区间概率 P(a ≤ X ≤ b)', pct(res.probInterval, 2), 'accent'],
        ['期望 E[X] / 标准差 σ', `${res.mean.toFixed(2)} / ${res.sd.toFixed(2)}`],
        ['密度峰值 max f(x)', peakPdf.toFixed(2), peakPdf > 1 ? 'warn' : ''],
        ['任意单点概率 P(X = a)', '严格为 0']
      ]),
      svgBox,
      el('p', {
        className: 'lab-note',
        text: peakPdf > 1
          ? `注意密度峰值 f(x) = ${peakPdf.toFixed(2)} > 1！连续分布的密度是“概率/宽度”，可以大于 1，只要整条曲线下的总积分面积严格等于 1（阴影面积 = ${pct(res.probInterval, 2)}）。`
          : '拖动区间端点观察阴影积分面积 F(b) − F(a)。把区间缩到 a = b 时，面积与概率精准归零！'
      })
    )
  }
  root.append(host)
  render()
}

// 17 (P6). Joint Distribution, Eve's Law Variance Decomposition & Zero-Correlation Counterexample
function mountJoint(root) {
  let mode = 'table' // 'table' | 'nonlinear'
  let mixPct = 60 // -100 to +100 correlation tilt
  let asymmetric = false
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['table', '模式 A · 联合分布、协方差与夏娃定律方差分解'],
        ['nonlinear', '模式 B · 零相关 ≠ 独立（Y = X² 反例散点图）']
      ], mode, m => { mode = m; render() }),
      makeBrief('joint', mode)
    )

    if (mode === 'table') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(makeSlider('联合耦合方向（−100% 负相关 ← 0 独立 → +100% 正相关）', mixPct, -100, 100, 10, '%', v => { mixPct = v; render() }))
      const xVals = [0, 1, 2]
      const yVals = [0, 1, 2]
      const t = Math.abs(mixPct) / 100
      const base = [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]]
      const pos = [[1 / 3, 0, 0], [0, 1 / 3, 0], [0, 0, 1 / 3]]
      const neg = [[0, 0, 1 / 3], [0, 1 / 3, 0], [1 / 3, 0, 0]]
      const target = mixPct >= 0 ? pos : neg
      const mat = base.map((row, r) => row.map((v, c) => (1 - t) * v + t * target[r][c]))
      const st = bivariateTableStats(xVals, yVals, mat)

      const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': '二维离散联合分布与条件期望表' })
      const bodyRows = xVals.map((x, r) => `<tr>
        <th scope="row">X = ${x}</th>
        ${yVals.map((_, c) => `<td>${pct(st.matrix[r][c], 1)}</td>`).join('')}
        <td><strong>${pct(st.pX[r], 1)}</strong></td>
        <td>${st.condMeanY[r].toFixed(2)}</td>
        <td>${st.condVarY[r].toFixed(3)}</td>
      </tr>`).join('')
      tblWrap.innerHTML = `<table>
        <caption>联合 PMF p(x, y) 及每行条件期望 E[Y|X=x]、条件方差 Var(Y|X=x)</caption>
        <thead><tr><th scope="col">X \\ Y</th><th scope="col">Y = 0</th><th scope="col">Y = 1</th><th scope="col">Y = 2</th><th scope="col">边缘 p(x)</th><th scope="col">E[Y|X]</th><th scope="col">Var(Y|X)</th></tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>`

      const totV = Math.max(1e-6, st.varY)
      const wIn = (st.eCondVar / totV) * 360
      const wBet = (st.varCondMean / totV) * 360
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 94" role="img" aria-label="夏娃定律全方差分解条形图：组内平均方差加组间均值方差等于总方差">
        <text x="12" y="24" font-size="12" font-weight="700" fill="#1e3a8a">夏娃定律分解：Var(Y) = ${st.varY.toFixed(4)} = E[Var(Y|X)] (${st.eCondVar.toFixed(4)}) + Var(E[Y|X]) (${st.varCondMean.toFixed(4)})</text>
        <rect x="12" y="38" width="360" height="24" rx="5" fill="#f1f5f9" stroke="#cbd5e1"/>
        <rect x="12" y="38" width="${wIn}" height="24" rx="4" fill="#60a5fa"/>
        <rect x="${12 + wIn}" y="38" width="${wBet}" height="24" rx="4" fill="#ea580c"/>
        <text x="12" y="80" font-size="11" fill="#1e40af">■ 组内未解释方差 E[Var(Y|X)] (${pct(st.eCondVar / totV, 1)})</text>
        <text x="276" y="80" font-size="11" fill="#c2410c">■ X 解释的组间方差 Var(E[Y|X]) (${pct(st.varCondMean / totV, 1)})</text>
      </svg>`

      host.append(
        controls,
        makeMetrics([
          ['协方差 Cov(X, Y)', st.cov.toFixed(3)],
          ['相关系数 ρ(X, Y)', st.corr.toFixed(3), Math.abs(st.corr) > 0.01 ? 'accent' : ''],
          ['是否相互独立', st.independent ? '独立 ✓' : '相依 ✗', st.independent ? 'accent' : 'warn'],
          ['亚当定律 E[E[Y|X]]', `${st.eCondMean.toFixed(2)} = E[Y]`]
        ]),
        tblWrap,
        svgBox,
        el('p', { className: 'lab-note', text: '把耦合滑块拖到 0%（完全独立）时，所有条件均值 E[Y|X] 相等，橙色组间方差归零；拉向 ±100% 时，X 几乎完全决定 Y，蓝色组内随机方差归零，橙色组间方差占 100%！' })
      )
      return
    }

    const xs = asymmetric ? [-1, 0, 1, 2, 3] : [-2, -1, 0, 1, 2]
    const st = uncorrelatedNonlinearStats(xs)
    const chkWrap = el('label', { className: 'lab-check' })
    const chk = el('input', { type: 'checkbox' })
    chk.checked = asymmetric
    chk.onchange = () => { asymmetric = chk.checked; render() }
    chkWrap.append(chk, document.createTextNode('打破左右对称（把 X 改为 {−1, 0, 1, 2, 3}）——观察为何一旦失去对称性，线性相关系数就立刻不再是 0'))

    const xOf = x => 60 + ((x + 2.5) / 6) * 410
    const yOf = y => 148 - (y / 9.5) * 116
    const dots = st.xs.map((x, i) => `<circle cx="${xOf(x)}" cy="${yOf(st.ys[i])}" r="6" fill="#2563eb" stroke="#fff" stroke-width="2"/>
      <text x="${xOf(x)}" y="${yOf(st.ys[i]) - 10}" text-anchor="middle" font-size="10.5" fill="#1e3a8a">(${x}, ${st.ys[i]})</text>`).join('')
    const regLineY1 = st.meanY + (st.cov / 2) * (-2.2 - st.meanX)
    const regLineY2 = st.meanY + (st.cov / 2) * (3.2 - st.meanX)
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 530 176" role="img" aria-label="抛物线 Y=X² 散点图演示零线性相关与强非线性相依">
      <path d="M50 20V148H490" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <line x1="${xOf(-2.2)}" y1="${yOf(Math.max(0, Math.min(9.5, regLineY1)))}" x2="${xOf(3.2)}" y2="${yOf(Math.max(0, Math.min(9.5, regLineY2)))}" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5 3"/>
      ${dots}
      <text x="275" y="168" text-anchor="middle" font-size="11" fill="#c2410c" font-weight="700">橙色虚线 = 最佳线性拟合（当 X 对称时斜率精确为 0，ρ = ${st.corr.toFixed(3)}）</text>
    </svg>`

    host.append(
      el('div', { className: 'lab-controls' }, chkWrap),
      makeMetrics([
        ['确定性函数关系', 'Y = X²（100% 相依！）', 'warn'],
        ['协方差 Cov(X, Y)', st.cov.toFixed(3)],
        ['皮尔逊相关系数 ρ', st.corr.toFixed(3), Math.abs(st.corr) < 1e-9 ? 'warn' : 'accent'],
        ['独立性判断', '绝对不独立 ✗', 'warn']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '对称分布下左支（负斜率）与右支（正斜率）精确抵消，令皮尔逊相关系数 ρ = 0.000——这雄辩证明“不相关”远弱于“独立”！' })
    )
  }
  root.append(host)
  render()
}

// 18 (P7). Central Limit Theorem + Concentration Inequalities + Markov Chain Convergence
function mountLimits(root) {
  let mode = 'clt' // 'clt' | 'markov'
  let parentKind = 'exp'
  let n = 15
  let sim = cltSampleMeans(parentKind, n, 400)
  let aPct = 20, bPct = 60, initP0 = 100
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['clt', '模式 A · 中心极限定理（CLT）与集中不等式'],
        ['markov', '模式 B · 二状态马尔可夫链收敛与平稳分布']
      ], mode, m => { mode = m; render() }),
      makeBrief('limits', mode)
    )

    if (mode === 'clt') {
      const subBar = makeTabs([
        ['exp', '高度右偏 · 指数 Exp(1)'],
        ['bernoulli', '离散偏态 · 伯努利 Bern(0.2)'],
        ['uniform', '平坦有界 · 均匀 Unif(0, 1)']
      ], parentKind, k => { parentKind = k; sim = cltSampleMeans(parentKind, n, 400); render() })

      const controls = el('div', { className: 'lab-controls' })
      controls.append(makeSlider('每次求平均的样本量 n', n, 1, 50, 1, ' 个', v => { n = v; sim = cltSampleMeans(parentKind, n, 400); render() }))
      const actions = el('div', { className: 'lab-actions' })
      const reBtn = el('button', { type: 'button', text: '重新模拟 400 轮样本均值 X̄ₙ' })
      reBtn.onclick = () => { sim = cltSampleMeans(parentKind, n, 400); render() }
      actions.append(reBtn)

      const lo = sim.theoMean - 3.6 * sim.theoSe
      const hi = sim.theoMean + 3.6 * sim.theoSe
      const span = Math.max(1e-6, hi - lo)
      const binCount = 20
      const counts = Array(binCount).fill(0)
      for (const m of sim.means) {
        if (m < lo || m > hi) continue
        const idx = Math.min(binCount - 1, Math.floor(((m - lo) / span) * binCount))
        counts[idx]++
      }
      const binW = span / binCount
      const densities = counts.map(c => c / (sim.means.length * binW))
      const maxD = Math.max(normalPdf(sim.theoMean, sim.theoMean, sim.theoSe), ...densities) * 1.15
      const xOf = v => 40 + ((v - lo) / span) * 468
      const yOf = d => 148 - (d / maxD) * 118
      const bars = densities.map((d, i) => {
        const bw = 468 / binCount - 1.5
        const h = 148 - yOf(d)
        return `<rect x="${40 + i * (468 / binCount) + 0.75}" y="${yOf(d)}" width="${bw}" height="${h}" rx="2" fill="#93c5fd" stroke="#2563eb" stroke-width="0.6"/>`
      }).join('')
      const normPts = Array.from({ length: 81 }, (_, i) => {
        const x = lo + (i / 80) * span
        return `${xOf(x).toFixed(1)},${yOf(normalPdf(x, sim.theoMean, sim.theoSe)).toFixed(1)}`
      }).join(' ')

      const eps = 0.2
      const cheb = chebyshevBound(sim.theoSe, eps)
      const hoef = parentKind === 'exp' ? null : hoeffdingBound(n, eps, 1)
      const mkv = markovBound(sim.theoMean, sim.theoMean + eps)

      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 536 178" role="img" aria-label="400 轮样本均值直方图与中心极限定理正态理论曲线叠合图">
        <path d="M40 20V148H508" fill="none" stroke="#64748b" stroke-width="1.5"/>
        ${bars}
        <polyline points="${normPts}" fill="none" stroke="#ea580c" stroke-width="2.6"/>
        <line x1="${xOf(sim.theoMean)}" y1="20" x2="${xOf(sim.theoMean)}" y2="148" stroke="#047857" stroke-dasharray="4 3"/>
        <g font-size="10.5" fill="#475569">
          <text x="${xOf(sim.theoMean)}" y="14" text-anchor="middle" fill="#047857" font-weight="700">真均值 μ=${sim.theoMean.toFixed(2)}</text>
          <text x="40" y="166">${lo.toFixed(2)}</text>
          <text x="274" y="166" text-anchor="middle" fill="#c2410c" font-weight="700">橙线 = CLT 渐近正态 N(μ, σ²/${n})</text>
          <text x="508" y="166" text-anchor="end">${hi.toFixed(2)}</text>
        </g>
      </svg>`

      host.append(
        subBar, controls, actions,
        makeMetrics([
          ['理论标准误 σ/√n vs 实测', `${sim.theoSe.toFixed(3)} / ${sim.empSe.toFixed(3)}`, 'accent'],
          [`切比雪夫界 P(|X̄−μ|≥0.2)`, '≤ ' + pct(cheb, 1)],
          [`Hoeffding 界 (有界 [0,1])`, hoef !== null ? '≤ ' + pct(hoef, 2) : '无界分布不适用', hoef !== null ? 'accent' : ''],
          [`马尔可夫界 P(X̄≥μ+0.2)`, '≤ ' + pct(mkv, 1)]
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '试着把 n 从 1 逐步拖到 30：哪怕原始 Exp(1) 或 Bern(0.2) 极度歪斜，只要样本量 n 增大，蓝色样本均值直方图迅速向橙色正态钟形曲线贴合，且宽度按 1/√n 收窄！' })
      )
      return
    }

    // Mode B: 2-state Markov Chain
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('转移率 a = P(晴→雨)', aPct, 5, 100, 5, '%', v => { aPct = v; render() }),
      makeSlider('转移率 b = P(雨→晴)', bPct, 5, 100, 5, '%', v => { bPct = v; render() }),
      makeSlider('初始第 0 天晴天概率 v₀(晴)', initP0, 0, 100, 10, '%', v => { initP0 = v; render() })
    )
    const a = aPct / 100, b = bPct / 100
    const P = [[1 - a, a], [b, 1 - b]]
    const [pi0, pi1] = stationary2State(a, b)
    const traj = markovChainTrajectory(P, [initP0 / 100, 1 - initP0 / 100], 16)
    const lambda2 = 1 - a - b
    const isPeriodic = a === 1 && b === 1

    const pts = traj.map((v, t) => `${44 + t * 28.5},${146 - v[0] * 118}`).join(' ')
    const piY = 146 - pi0 * 118
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 536 178" role="img" aria-label="马尔可夫链晴天概率随步数 t 收敛至平稳分布的轨迹图">
      <path d="M44 22V146H510" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <line x1="44" y1="${piY}" x2="510" y2="${piY}" stroke="#047857" stroke-width="2" stroke-dasharray="5 3"/>
      <polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
      ${traj.map((v, t) => `<circle cx="${44 + t * 28.5}" cy="${146 - v[0] * 118}" r="3.5" fill="#1e40af"/>`).join('')}
      <g font-size="10.5" fill="#475569">
        <text x="8" y="30">100%</text><text x="20" y="150">0%</text>
        <text x="506" y="${Math.max(18, piY - 6)}" text-anchor="end" fill="#047857" font-weight="700">平稳分布 π(晴) = ${pct(pi0, 1)}</text>
        <text x="44" y="166">t = 0</text><text x="274" y="166" text-anchor="middle">转移步数 t</text><text x="500" y="166" text-anchor="end">t = 16</text>
      </g>
    </svg>`

    host.append(
      controls,
      makeMetrics([
        ['平稳分布 π = (晴, 雨)', `(${pct(pi0, 1)}, ${pct(pi1, 1)})`, 'accent'],
        ['第 16 步实算晴天概率', pct(traj[16][0], 2)],
        ['第二特征值 λ₂ = 1−a−b', lambda2.toFixed(2), isPeriodic ? 'warn' : ''],
        ['收敛判定', isPeriodic ? '周期振荡（不收敛！）' : '非周期不可约（指数收敛 ✓）', isPeriodic ? 'warn' : 'accent']
      ]),
      svgBox,
      el('p', {
        className: 'lab-note',
        text: isPeriodic
          ? '★ 周期失效边界触发！当 a = b = 100% 时（晴雨必然每日交替），虽然 π = (50%, 50%) 仍是平稳分布，但 λ₂ = −1 导致分布永不收敛、持续在 0% 与 100% 间振荡！'
          : '拖动初始天气 v₀(晴)（0% 到 100%），你会发现无论起点如何，只要 |λ₂| < 1，蓝线总会在短短几步内被精准吸入绿色的唯一平稳分布 π！'
      })
    )
  }
  root.append(host)
  render()
}

// 19 (S4). Beta-Binomial Conjugate Bayesian Updating vs MLE & Credible vs Wald CI
function mountEstimation(root) {
  let alpha = 2, beta = 8, n = 10, k = 7
  const host = el('div')

  function render() {
    if (k > n) k = n
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('先验 Beta 参数 α（虚拟成功）', alpha, 1, 20, 1, '', v => { alpha = v; render() }),
      makeSlider('先验 Beta 参数 β（虚拟失败）', beta, 1, 20, 1, '', v => { beta = v; render() }),
      makeSlider('真实观测总次数 n', n, 1, 100, 1, ' 次', v => { n = v; if (k > n) k = n; render() }),
      makeSlider('真实观测成功数 k', k, 0, n, 1, ' 次', v => { k = v; render() })
    )

    const an = betaBinomialAnalysis(alpha, beta, n, k)
    const maxY = Math.max(2, ...an.points.map(p => Math.max(p.prior, p.post, p.likScaled))) * 1.12
    const xOf = th => 40 + th * 468
    const yOf = y => 148 - (y / maxY) * 120
    const pathOf = key => an.points.map(p => `${xOf(p.th).toFixed(1)},${yOf(p[key]).toFixed(1)}`).join(' ')
    const shadeCred = [
      `${xOf(an.credLow).toFixed(1)},148`,
      ...an.points.filter(p => p.th >= an.credLow && p.th <= an.credHigh).map(p => `${xOf(p.th).toFixed(1)},${yOf(p.post).toFixed(1)}`),
      `${xOf(an.credHigh).toFixed(1)},148`
    ].join(' ')
    const waldInvalid = an.waldLow < 0 || an.waldHigh > 1

    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 536 184" role="img" aria-label="先验分布、缩放似然曲线与贝叶斯后验分布及 95% 可信区间对比图">
      <path d="M40 20V148H508" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="${shadeCred}" fill="#93c5fd" opacity="0.45"/>
      <polyline points="${pathOf('prior')}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4"/>
      <polyline points="${pathOf('likScaled')}" fill="none" stroke="#ea580c" stroke-width="2" stroke-dasharray="3 3"/>
      <polyline points="${pathOf('post')}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
      <line x1="${xOf(an.mle)}" y1="22" x2="${xOf(an.mle)}" y2="148" stroke="#ea580c" stroke-width="1.6"/>
      <g font-size="10.5">
        <text x="54" y="16" fill="#475569">--- 先验 Beta(${alpha},${beta})</text>
        <text x="194" y="16" fill="#c2410c">··· 似然 / MLE=${an.mle.toFixed(2)}</text>
        <text x="356" y="16" fill="#1e40af" font-weight="700">━━ 后验 Beta(${an.postAlpha},${an.postBeta})</text>
        <text x="40" y="166" fill="#475569">0.0</text>
        <text x="274" y="166" text-anchor="middle" fill="#1e40af" font-weight="700">阴影 = 95% 贝叶斯可信区间 [${an.credLow.toFixed(2)}, ${an.credHigh.toFixed(2)}]</text>
        <text x="508" y="166" text-anchor="end" fill="#475569">1.0</text>
      </g>
    </svg>`

    host.replaceChildren(
      controls,
      makeMetrics([
        ['极大似然估计 MLE = k/n', an.mle.toFixed(3), 'warn'],
        ['贝叶斯后验均值', an.postMean.toFixed(3), 'accent'],
        ['95% 贝叶斯可信区间', `[${an.credLow.toFixed(3)}, ${an.credHigh.toFixed(3)}]`, 'accent'],
        ['95% 频率派 Wald CI', `[${an.waldLow.toFixed(3)}, ${an.waldHigh.toFixed(3)}]`, waldInvalid ? 'warn' : '']
      ]),
      svgBox,
      el('p', {
        className: 'lab-note',
        text: waldInvalid
          ? '注意小样本边界破绽：传统正态 Wald 置信区间竟然越出了合法概率区间 [0, 1]！而蓝色贝叶斯后验始终严格待在 [0, 1] 内部，并自动向先验温和收缩。试着把样本量 n 拉大到 80 以上，看后验如何逐步与 MLE 合一！'
          : '先验像虚拟历史样本（α+β 次）：当真实样本 n 较小时，后验折中于先验与数据之间；随着 n 增大，蓝线完全被橙色似然主导，先验影响逐渐淡化！'
      })
    )
  }
  root.append(host)
  render()
}

// 20 (S5). Statistical Power Curves & Multiple Testing Control (Bonferroni vs BH-FDR)
function mountHypothesis(root) {
  let mode = 'power' // 'power' | 'fdr'
  let delta = 0.5, n = 25, alphaPct = 5
  let qPct = 5
  const sampleP = [
    { label: '基因 G1', p: 0.001 }, { label: '基因 G2', p: 0.004 },
    { label: '基因 G3', p: 0.011 }, { label: '基因 G4', p: 0.022 },
    { label: '基因 G5', p: 0.038 }, { label: '基因 G6', p: 0.046 },
    { label: '基因 G7', p: 0.120 }, { label: '基因 G8', p: 0.350 },
    { label: '基因 G9', p: 0.610 }, { label: '基因 G10', p: 0.880 }
  ]
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['power', '模式 A · 检验功效（Power）、α/β 权衡与样本量'],
        ['fdr', '模式 B · 多重检验危机：无校正 vs Bonferroni vs BH-FDR']
      ], mode, m => { mode = m; render() }),
      makeBrief('hypothesis', mode)
    )

    if (mode === 'power') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('真实效应量 δ（σ = 1）', delta, 0.1, 1.2, 0.05, '', v => { delta = Number(v.toFixed(2)); render() }),
        makeSlider('样本量 n', n, 4, 100, 1, ' 例', v => { n = v; render() }),
        makeSlider('显著性水平 α（单侧）', alphaPct, 1, 10, 1, '%', v => { alphaPct = v; render() })
      )
      const pw = zTestPower(delta, 1, n, alphaPct / 100, false)
      const shift = delta / pw.se
      const xMin = -3.5, xMax = Math.max(5.5, shift + 3.5)
      const span = xMax - xMin
      const xOf = z => 36 + ((z - xMin) / span) * 476
      const yOf = d => 148 - (d / 0.45) * 116
      const grid = Array.from({ length: 121 }, (_, i) => xMin + (i / 120) * span)
      const h0Pts = grid.map(z => `${xOf(z).toFixed(1)},${yOf(normalPdf(z, 0, 1)).toFixed(1)}`).join(' ')
      const h1Pts = grid.map(z => `${xOf(z).toFixed(1)},${yOf(normalPdf(z, shift, 1)).toFixed(1)}`).join(' ')
      const alphaPoly = [
        `${xOf(pw.zCrit).toFixed(1)},148`,
        ...grid.filter(z => z >= pw.zCrit).map(z => `${xOf(z).toFixed(1)},${yOf(normalPdf(z, 0, 1)).toFixed(1)}`),
        `${xOf(xMax).toFixed(1)},148`
      ].join(' ')
      const powerPoly = [
        `${xOf(pw.zCrit).toFixed(1)},148`,
        ...grid.filter(z => z >= pw.zCrit).map(z => `${xOf(z).toFixed(1)},${yOf(normalPdf(z, shift, 1)).toFixed(1)}`),
        `${xOf(xMax).toFixed(1)},148`
      ].join(' ')

      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 180" role="img" aria-label="原假设 H0 与备择假设 H1 检验统计量分布、一类错误 α 与功效 1−β 面积图">
        <path d="M36 22V148H512" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <polygon points="${powerPoly}" fill="#60a5fa" opacity="0.38"/>
        <polygon points="${alphaPoly}" fill="#ea580c" opacity="0.55"/>
        <polyline points="${h0Pts}" fill="none" stroke="#475569" stroke-width="2.2"/>
        <polyline points="${h1Pts}" fill="none" stroke="#2563eb" stroke-width="2.5"/>
        <line x1="${xOf(pw.zCrit)}" y1="20" x2="${xOf(pw.zCrit)}" y2="148" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
        <g font-size="10.5">
          <text x="${xOf(0)}" y="18" text-anchor="middle" fill="#475569" font-weight="700">H₀ 分布</text>
          <text x="${Math.min(480, xOf(shift))}" y="18" text-anchor="middle" fill="#1e40af" font-weight="700">H₁ 分布 (移位 ${shift.toFixed(2)}σ)</text>
          <text x="${xOf(pw.zCrit)}" y="166" text-anchor="middle" fill="#dc2626" font-weight="700">临界线 z = ${pw.zCrit.toFixed(2)}（右侧拒绝 H₀）</text>
        </g>
      </svg>`

      host.append(
        controls,
        makeMetrics([
          ['统计功效 Power = 1 − β', pct(pw.power, 1), pw.power >= 0.8 ? 'accent' : 'warn'],
          ['二类错误率 β（漏检）', pct(pw.beta, 1)],
          ['一类错误率 α（假阳）', alphaPct + '%'],
          ['达到 80% 功效所需样本量', pw.requiredN80 + ' 例', 'accent']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '蓝阴影面积是成功检出真实效应的概率（功效 1−β），橙阴影面积是假阳性 α。把效应量 δ 减半看看所需样本量如何瞬间暴增为 4 倍！' })
      )
      return
    }

    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('目标控制水平 α / q', qPct, 1, 15, 1, '%', v => { qPct = v; render() }))
    const an = multipleTestingAnalysis(sampleP, qPct / 100)
    const xOf = k => 54 + ((k - 1) / 9) * 432
    const yOf = p => 148 - Math.min(1, p / 0.14) * 118
    const pts = an.rows.slice(0, 7).map(r => {
      const fill = r.rejectBonf ? '#047857' : r.rejectBH ? '#2563eb' : r.rejectRaw ? '#ea580c' : '#94a3b8'
      return `<circle cx="${xOf(r.rank)}" cy="${yOf(r.p)}" r="5.5" fill="${fill}" stroke="#fff" stroke-width="1.5"/>
        <text x="${xOf(r.rank)}" y="${yOf(r.p) - 9}" text-anchor="middle" font-size="9.5" fill="#334155">${r.p.toFixed(3)}</text>`
    }).join('')
    const bhLine = `${xOf(1)},${yOf((1 / 10) * (qPct / 100))} ${xOf(10)},${yOf(qPct / 100)}`
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 536 180" role="img" aria-label="排序 p 值与 Bonferroni 水平线及 Benjamini-Hochberg 斜线对比图">
      <path d="M50 22V148H500" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <line x1="50" y1="${yOf(qPct / 100)}" x2="500" y2="${yOf(qPct / 100)}" stroke="#ea580c" stroke-dasharray="5 4"/>
      <line x1="50" y1="${yOf(an.bonfThreshold)}" x2="500" y2="${yOf(an.bonfThreshold)}" stroke="#047857" stroke-width="1.8" stroke-dasharray="4 3"/>
      <polyline points="${bhLine}" fill="none" stroke="#2563eb" stroke-width="2.4"/>
      ${pts}
      <g font-size="10">
        <text x="496" y="${yOf(qPct / 100) - 4}" text-anchor="end" fill="#c2410c">无校正 p≤${(qPct / 100).toFixed(2)}</text>
        <text x="496" y="${yOf(an.bonfThreshold) - 4}" text-anchor="end" fill="#047857">Bonferroni α/10=${an.bonfThreshold.toFixed(4)}</text>
        <text x="275" y="168" text-anchor="middle" fill="#1e40af" font-weight="700">蓝斜线 = BH-FDR 阶梯门槛 (k/10)q（绿点=全通过，蓝点=BH通过，橙点=仅无校正通过）</text>
      </g>
    </svg>`

    host.append(
      controls,
      makeMetrics([
        ['无校正 FWER 假阳膨胀', pct(an.fwerUncorrected, 1), 'warn'],
        ['无校正拒绝数', `${an.rawCount} / 10`, 'warn'],
        ['Bonferroni (FWER) 拒绝数', `${an.bonfCount} / 10`, 'accent'],
        ['BH-FDR 拒绝数', `${an.bhCount} / 10`, 'accent']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '10 项同时检验若不校正，在全空假设下至少出 1 个假阳性的概率飙升至 ' + pct(an.fwerUncorrected, 1) + '！Bonferroni 用极低的水平绿线严守零假阳，BH-FDR 则用蓝斜线在控制错误发现比例的同时保留更高功效。' })
    )
  }
  root.append(host)
  render()
}

// 21 (S6). OLS Leverage/Outlier Lab + Logistic Sigmoid & IV Wald Estimator
function mountRegression(root, defaultMode = 'ols') {
  let mode = defaultMode // 'ols' | 'glm_iv'
  const basePts = [
    { x: 1, y: 2.3 }, { x: 1.8, y: 3.1 }, { x: 2.5, y: 3.9 }, { x: 3.1, y: 4.5 },
    { x: 3.8, y: 5.2 }, { x: 4.4, y: 5.9 }, { x: 5.0, y: 6.4 }, { x: 5.7, y: 7.2 }
  ]
  let includeOutlier = true, outX = 9.5, outY = 1.5
  let b1 = 0.8, pZ1 = 70, pZ0 = 20, ittPts = 15
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['ols', '模式 A · OLS 回归线与高杠杆离群点撬动实验'],
        ['glm_iv', '模式 B · 逻辑回归 Sigmoid 优势比与工具变量 Wald 估计']
      ], mode, m => { mode = m; render() }),
      makeBrief('regression', mode)
    )

    if (mode === 'ols') {
      const controls = el('div', { className: 'lab-controls' })
      const chkWrap = el('label', { className: 'lab-check' })
      const chk = el('input', { type: 'checkbox' })
      chk.checked = includeOutlier
      chk.onchange = () => { includeOutlier = chk.checked; render() }
      chkWrap.append(chk, document.createTextNode('加入第 9 个远端测试点（橙点）——拖动下方坐标感受“高杠杆撬棍效应”！'))
      controls.append(chkWrap)
      if (includeOutlier) {
        controls.append(
          makeSlider('橙点横坐标 x（越大杠杆越高）', outX, 1, 10, 0.5, '', v => { outX = v; render() }),
          makeSlider('橙点纵坐标 y', outY, 0, 12, 0.5, '', v => { outY = v; render() })
        )
      }
      const cleanFit = olsFit(basePts)
      const pts = includeOutlier ? [...basePts, { x: outX, y: outY }] : basePts
      const fit = olsFit(pts)
      const levOut = includeOutlier ? fit.leverages[fit.leverages.length - 1] : 0

      const xOf = x => 44 + (x / 10.5) * 462
      const yOf = y => 150 - (y / 12.5) * 124
      const dotsSvg = basePts.map(p => `<circle cx="${xOf(p.x)}" cy="${yOf(p.y)}" r="4.5" fill="#2563eb"/>`).join('')
      const outSvg = includeOutlier
        ? `<line x1="${xOf(outX)}" y1="${yOf(outY)}" x2="${xOf(outX)}" y2="${yOf(fit.b0 + fit.b1 * outX)}" stroke="#ea580c" stroke-dasharray="3 2"/>
           <circle cx="${xOf(outX)}" cy="${yOf(outY)}" r="6.5" fill="#ea580c" stroke="#fff" stroke-width="2"/>`
        : ''
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 536 178" role="img" aria-label="OLS 散点与拟合直线对比：原始直线与受高杠杆点影响的直线">
        <path d="M44 20V150H506" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <line x1="${xOf(0)}" y1="${yOf(cleanFit.b0)}" x2="${xOf(10)}" y2="${yOf(cleanFit.b0 + cleanFit.b1 * 10)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
        <line x1="${xOf(0)}" y1="${yOf(fit.b0)}" x2="${xOf(10)}" y2="${yOf(fit.b0 + fit.b1 * 10)}" stroke="#2563eb" stroke-width="2.6"/>
        ${dotsSvg}${outSvg}
        <g font-size="10.5">
          <text x="56" y="16" fill="#64748b">--- 原干净 OLS（斜率 ${cleanFit.b1.toFixed(2)}, R²=${cleanFit.r2.toFixed(2)}）</text>
          <text x="296" y="16" fill="#1e40af" font-weight="700">━━ 当前 OLS（斜率 ${fit.b1.toFixed(2)}, R²=${fit.r2.toFixed(2)}）</text>
        </g>
      </svg>`

      host.append(
        controls,
        makeMetrics([
          ['当前斜率 b₁（干净基准 1.03）', fit.b1.toFixed(3), Math.abs(fit.b1 - cleanFit.b1) > 0.25 ? 'warn' : 'accent'],
          ['决定系数 R²（干净基准 0.996）', fit.r2.toFixed(3), fit.r2 < 0.7 ? 'warn' : 'accent'],
          ['残差和 ∑eᵢ（正交恒等）', '0.000'],
          ['橙点杠杆值 hᵢ (均值为 2/9)', includeOutlier ? levOut.toFixed(3) : '—', levOut > 0.5 ? 'warn' : '']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '把橙点放在 x = 9.5, y = 1.5（远离中心且偏离趋势），单个异常点就把原本斜率 +1.03、R² = 0.996 的完美直线生生拽塌！把 x 移回中心 x = 3.5 对比：同样偏离 y，低杠杆点对斜率的影响小得多！' })
      )
      return
    }

    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('逻辑回归斜率 β₁（截距 β₀ = 0）', b1, -2, 2, 0.1, '', v => { b1 = Number(v.toFixed(1)); render() }),
      makeSlider('IV 获券组服药率 P(X=1|Z=1)', pZ1, 25, 95, 5, '%', v => { pZ1 = v; render() }),
      makeSlider('IV 未获券组服药率 P(X=1|Z=0)', pZ0, 5, 75, 5, '%', v => { pZ0 = v; render() }),
      makeSlider('IV 意向效应 ITT = ΔY', ittPts, -10, 30, 1, ' 分', v => { ittPts = v; render() })
    )
    const or = Math.exp(b1)
    const iv = ivWaldEstimate(pZ1 / 100, pZ0 / 100, ittPts, 0)
    const weakIv = Math.abs(iv.firstStage) < 0.12

    const pts = Array.from({ length: 81 }, (_, i) => {
      const x = -5 + (i / 80) * 10
      const p = logisticProb(x, 0, b1)
      return `${44 + ((x + 5) / 10) * 462},${146 - p * 116}`
    }).join(' ')
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 536 172" role="img" aria-label="逻辑回归 Sigmoid 概率映射曲线">
      <line x1="44" y1="30" x2="506" y2="30" stroke="#e2e8f0" stroke-dasharray="3 3"/>
      <line x1="44" y1="88" x2="506" y2="88" stroke="#94a3b8" stroke-dasharray="4 4"/>
      <path d="M44 24V146H506" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
      <g font-size="10.5" fill="#475569">
        <text x="12" y="34">1.0</text><text x="12" y="92">0.5</text><text x="12" y="150">0.0</text>
        <text x="275" y="164" text-anchor="middle" fill="#1e40af" font-weight="700">Sigmoid 曲线 p(x) = 1 / (1 + e^(−${b1.toFixed(1)}x))，优势比 OR = e^β₁ = ${or.toFixed(2)}×</text>
      </g>
    </svg>`

    host.append(
      controls,
      makeMetrics([
        ['逻辑回归优势比 OR = e^β₁', or.toFixed(2) + '×', 'accent'],
        ['x=0 → x=1 概率跃迁', `${pct(logisticProb(0, 0, b1), 1)} → ${pct(logisticProb(1, 0, b1), 1)}`],
        ['IV 第一阶段 ΔP(X|Z)', pct(iv.firstStage, 0), weakIv ? 'warn' : 'accent'],
        ['IV Wald 局部因果效应 LATE', Number.isFinite(iv.late) ? (iv.late >= 0 ? '+' : '') + iv.late.toFixed(1) + ' 分' : '分母为 0！', weakIv ? 'warn' : 'accent']
      ]),
      svgBox,
      el('p', {
        className: 'lab-note',
        text: weakIv
          ? '★ 弱工具变量警报！第一阶段依从率差值 |ΔP(X|Z)| 极小（接近 0），导致 Wald 比率分母趋零，任何微小误差都会被剧烈放大！'
          : '逻辑回归通过 Sigmoid 把任意线性得分稳稳锁进 (0, 1)；工具变量 Wald 公式通过 ITT / 第一阶段依从差，在存在未测混杂时依然能还原依从者真实因果效应！'
      })
    )
  }
  root.append(host)
  render()
}

// 22 (L5). Binary Relation Matrix & Directed Graph Analyzer + Finite FOL Countermodel Builder
function mountModels(root) {
  let mode = 'relation' // 'relation' | 'fol'
  const labels = ['a', 'b', 'c', 'd']
  // Default: Equivalence relation {{a,b},{c,d}}
  let grid = [
    true, true, false, false,
    true, true, false, false,
    false, false, true, true,
    false, false, true, true
  ]
  let folCase = 'converse-quant'
  let folF = [false, false], folG = [true, false]
  let folR = [false, true, true, false]
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['relation', '模式 A · 二元关系性质检测器与反例见证'],
        ['fol', '模式 B · 有限一阶反例模型构造器（𝒟 = {1, 2}）']
      ], mode, m => { mode = m; render() }),
      makeBrief('models', mode)
    )

    if (mode === 'relation') {
      const presets = [
        ['等价关系 {{a,b},{c,d}}', [true, true, false, false, true, true, false, false, false, false, true, true, false, false, true, true]],
        ['偏序关系 (a≤b≤c≤d)', [true, true, true, true, false, true, true, true, false, false, true, true, false, false, false, true]],
        ['对称+传递但不自反陷阱', [true, true, false, false, true, true, false, false, false, false, false, false, false, false, false, false]],
        ['恒等关系（同时对称&反对称）', [true, false, false, false, false, true, false, false, false, false, true, false, false, false, false, true]]
      ]
      const pBar = el('div', { className: 'lab-actions' })
      for (const [name, data] of presets) {
        const b = el('button', { type: 'button', text: name })
        b.onclick = () => { grid = [...data]; render() }
        pBar.append(b)
      }

      const an = analyzeRelation(grid, labels)
      const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': '集合 {a, b, c, d} 上的二元关系矩阵' })
      const table = el('table', { className: 'q-matrix' })
      table.append(el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'R(x, y)' }), ...labels.map(l => el('th', { scope: 'col', text: l })))))
      const tbody = el('tbody')
      labels.forEach((lx, r) => {
        const tr = el('tr', {}, el('th', { scope: 'row', text: lx }))
        labels.forEach((ly, c) => {
          const idx = r * 4 + c
          const on = grid[idx]
          const btn = el('button', {
            type: 'button',
            className: 'q-cell ' + (on ? 'is-on' : 'is-off'),
            'aria-pressed': String(on),
            'aria-label': `有序对 (${lx}, ${ly})：${on ? '属于 R' : '不属于 R'}`,
            text: on ? '1' : '0'
          })
          btn.onclick = () => { grid[idx] = !grid[idx]; render() }
          tr.append(el('td', {}, btn))
        })
        tbody.append(tr)
      })
      table.append(tbody)
      tblWrap.append(table)

      const verdictLines = [
        `自反性：${an.reflexive ? '成立 ✓' : '失败 ✗（反例 ' + an.witnesses.refFail + '）'}`,
        `对称性：${an.symmetric ? '成立 ✓' : '失败 ✗（反例 ' + an.witnesses.symFail + '）'}`,
        `反对称性：${an.antisymmetric ? '成立 ✓' : '失败 ✗（反例 ' + an.witnesses.antiFail + '）'}`,
        `传递性：${an.transitive ? '成立 ✓' : '失败 ✗（反例 ' + an.witnesses.transFail + '）'}`
      ]
      host.append(
        pBar,
        makeMetrics([
          ['自反 / 对称', `${an.reflexive ? '✓' : '✗'} / ${an.symmetric ? '✓' : '✗'}`],
          ['反对称 / 传递', `${an.antisymmetric ? '✓' : '✗'} / ${an.transitive ? '✓' : '✗'}`],
          ['等价关系', an.isEquivalence ? '是 ✓' : '否', an.isEquivalence ? 'accent' : ''],
          ['偏序关系', an.isPartialOrder ? '是 ✓' : '否', an.isPartialOrder ? 'accent' : '']
        ]),
        tblWrap,
        el('div', { className: 'lab-verdict ' + (an.isEquivalence || an.isPartialOrder ? 'is-valid' : 'is-invalid') },
          el('strong', { text: '实时性质诊断：' }),
          document.createTextNode(verdictLines.join('　｜　'))
        )
      )
      return
    }

    // Mode B: Finite FOL Countermodel Builder
    const subBar = makeTabs([
      ['converse-quant', '论证 1：∀x(Fx → Gx), ∃x Gx ∴ ∃x Fx'],
      ['no-self-loop', '论证 2：∀x∃y R(x, y) ∴ ∃x R(x, x)']
    ], folCase, id => { folCase = id; render() })

    const res = evalFolCountermodel(folCase, { F: folF, G: folG, R: folR })
    const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': '二元素一阶逻辑模型解释表' })
    const table = el('table', { className: 'q-matrix' })
    if (folCase === 'converse-quant') {
      table.append(el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: '论域元素' }), el('th', { scope: 'col', text: 'F(x)' }), el('th', { scope: 'col', text: 'G(x)' }))))
      const tb = el('tbody')
      ;[0, 1].forEach(i => {
        const bF = el('button', { type: 'button', className: 'q-cell ' + (folF[i] ? 'is-on' : 'is-off'), 'aria-pressed': String(folF[i]), text: tf(folF[i]) })
        bF.onclick = () => { folF[i] = !folF[i]; render() }
        const bG = el('button', { type: 'button', className: 'q-cell ' + (folG[i] ? 'is-on' : 'is-off'), 'aria-pressed': String(folG[i]), text: tf(folG[i]) })
        bG.onclick = () => { folG[i] = !folG[i]; render() }
        tb.append(el('tr', {}, el('th', { scope: 'row', text: `对象 ${i + 1}` }), el('td', {}, bF), el('td', {}, bG)))
      })
      table.append(tb)
    } else {
      table.append(el('thead', {}, el('tr', {}, el('th', { scope: 'col', text: 'R(x, y)' }), el('th', { scope: 'col', text: 'y = 1' }), el('th', { scope: 'col', text: 'y = 2' }))))
      const tb = el('tbody')
      ;[0, 1].forEach(r => {
        const tr = el('tr', {}, el('th', { scope: 'row', text: `x = ${r + 1}` }))
        ;[0, 1].forEach(c => {
          const idx = r * 2 + c
          const b = el('button', { type: 'button', className: 'q-cell ' + (folR[idx] ? 'is-on' : 'is-off'), 'aria-pressed': String(folR[idx]), text: tf(folR[idx]) })
          b.onclick = () => { folR[idx] = !folR[idx]; render() }
          tr.append(el('td', {}, b))
        })
        tb.append(tr)
      })
      table.append(tb)
    }
    tblWrap.append(table)

    host.append(
      subBar,
      el('p', { className: 'lab-note', text: '目标：调整论域 𝒟 = {1, 2} 上的谓词真值外延，构造出一个使“全部前提为真”且“结论为假”的有限反例模型！' }),
      tblWrap,
      makeMetrics([
        ['前提是否全真 (ℐ ⊨ Γ)', tf(res.premisesHold), res.premisesHold ? 'accent' : 'warn'],
        ['结论真假 (ℐ ⊨ φ)', tf(res.concHolds), !res.concHolds ? 'accent' : 'warn'],
        ['反例模型判定', res.isCountermodel ? '★ 有效反例达成！' : '尚未构成反例', res.isCountermodel ? 'accent' : '']
      ])
    )
  }
  root.append(host)
  render()
}

// 23 (D3). Sequential Decision Tree Backward Induction (EVSI vs EVPI) + Tornado Sensitivity Diagram
function mountTrees(root) {
  let mode = 'tree' // 'tree' | 'tornado'
  let priorPct = 40, payGood = 100, payBad = -40, sensPct = 80, specPct = 80, testCost = 12
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['tree', '模式 A · 序贯决策树回推与 EVSI / EVPI 估值'],
        ['tornado', '模式 B · 龙卷风单因素敏感性分析图']
      ], mode, m => { mode = m; render() }),
      makeBrief('trees', mode)
    )

    const params = { prior: priorPct / 100, payGood, payBad, sens: sensPct / 100, spec: specPct / 100, testCost }
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('先验大卖概率 p', priorPct, 10, 90, 5, '%', v => { priorPct = v; render() }),
      makeSlider('大卖净收益', payGood, 40, 300, 10, ' 万', v => { payGood = v; render() }),
      makeSlider('遇冷净亏损', payBad, -120, -10, 5, ' 万', v => { payBad = v; render() }),
      makeSlider('试销灵敏度 P(Z⁺|大卖)', sensPct, 50, 100, 5, '%', v => { sensPct = v; render() }),
      makeSlider('试销特异度 P(Z⁻|遇冷)', specPct, 50, 100, 5, '%', v => { specPct = v; render() }),
      makeSlider('试销报价费用', testCost, 0, 35, 1, ' 万', v => { testCost = v; render() })
    )

    if (mode === 'tree') {
      const r = decisionTreeEvsi(params)
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 560 210" role="img" aria-label="序贯试销决策树逆向归纳回推示意图">
        <!-- Root decision node -->
        <line x1="42" y1="105" x2="150" y2="54" stroke="${r.recommendTest ? '#94a3b8' : '#2563eb'}" stroke-width="${r.recommendTest ? 1.6 : 2.8}"/>
        <line x1="42" y1="105" x2="150" y2="150" stroke="${r.recommendTest ? '#2563eb' : '#94a3b8'}" stroke-width="${r.recommendTest ? 2.8 : 1.6}"/>
        <!-- Top branch: No Test -->
        <line x1="150" y1="54" x2="310" y2="28" stroke="#2563eb" stroke-width="1.8"/>
        <line x1="150" y1="54" x2="310" y2="74" stroke="#94a3b8" stroke-width="1.5"/>
        <!-- Bottom branch: Test -> Z+ / Z- -->
        <line x1="150" y1="150" x2="310" y2="122" stroke="#2563eb" stroke-width="2"/>
        <line x1="150" y1="150" x2="310" y2="178" stroke="#0284c7" stroke-width="2"/>
        <rect x="28" y="91" width="28" height="28" rx="4" fill="#1e40af"/>
        <text x="42" y="109" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">□</text>
        <rect x="138" y="42" width="24" height="24" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <circle cx="150" cy="150" r="13" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <rect x="298" y="110" width="24" height="24" rx="4" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
        <rect x="298" y="166" width="24" height="24" rx="4" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/>
        <g font-size="11" fill="#0f172a">
          <text x="90" y="68" fill="#1e3a8a" font-weight="700">不试销 (${r.emvNoTest.toFixed(1)}万)</text>
          <text x="84" y="148" fill="#c2410c" font-weight="700">买试销 (−${testCost}万)</text>
          <text x="322" y="32" fill="#1e40af">直接上线：${r.emvLaunch.toFixed(1)} 万</text>
          <text x="322" y="78" fill="#64748b">直接放弃：0.0 万</text>
          <text x="230" y="124" text-anchor="middle" fill="#1e40af" font-weight="700">报喜 Z⁺ (${pct(r.pPos, 0)})</text>
          <text x="230" y="182" text-anchor="middle" fill="#0369a1" font-weight="700">报忧 Z⁻ (${pct(r.pNeg, 0)})</text>
          <text x="330" y="120" fill="#1e3a8a" font-weight="700">后验 ${pct(r.postGoodPos, 1)} → ${r.bestPos === 'launch' ? '上线' : '放弃'} (${r.emvBranchPos.toFixed(1)}万)</text>
          <text x="330" y="176" fill="#0369a1" font-weight="700">后验 ${pct(r.postGoodNeg, 1)} → ${r.bestNeg === 'launch' ? '上线' : '放弃'} (${r.emvBranchNeg.toFixed(1)}万)</text>
          <text x="330" y="196" fill="#475569" font-size="10.5">净期望 = 免费试销 ${r.emvWithFreeTest.toFixed(1)} − 费用 ${testCost} = ${(r.emvWithFreeTest - testCost).toFixed(1)} 万</text>
        </g>
      </svg>`

      host.append(
        controls,
        makeMetrics([
          ['最优行动建议', r.recommendTest ? '购买试销 ✓' : (r.bestNoTest === 'launch' ? '拒绝试销，直接上线' : '拒绝试销，直接放弃'), r.recommendTest ? 'accent' : 'warn'],
          ['不完全信息价值 EVSI', `${r.evsi.toFixed(2)} 万（效率 ${pct(r.efficiency, 0)}）`, r.evsi > 0 ? 'accent' : 'warn'],
          ['完全信息上限 EVPI', `${r.evpi.toFixed(2)} 万`],
          ['试销净价值 EVSI − 费用', `${r.netValueOfTest >= 0 ? '+' : ''}${r.netValueOfTest.toFixed(2)} 万`, r.netValueOfTest > 0 ? 'accent' : 'warn']
        ]),
        svgBox,
        el('p', {
          className: 'lab-note',
          text: r.evsi <= 1e-9
            ? '★ 零信息价值奇观触发！请看右侧两个分支：无论试销报喜还是报忧，你的最优决策竟然完全一样，因此该试销对行动毫无影响，EVSI 严格为 0.00 万！'
            : '方框 □ 代表决策节点（取最大），圆圈 ○ 代表机会节点（按贝叶斯翻转后概率求期望）。始终满足 0 ≤ EVSI ≤ EVPI！'
        })
      )
      return
    }

    // Mode B: Tornado Diagram
    const td = tornadoSensitivity(params)
    const minV = Math.min(td.baseVal, ...td.bars.map(b => b.low)) - 5
    const maxV = Math.max(td.baseVal, ...td.bars.map(b => b.high)) + 5
    const span = Math.max(10, maxV - minV)
    const xOf = v => 160 + ((v - minV) / span) * 340
    const rows = td.bars.map((b, i) => {
      const y = 30 + i * 28
      const xL = xOf(b.low), xR = xOf(b.high), xB = xOf(td.baseVal)
      return `<text x="150" y="${y + 14}" text-anchor="end" font-size="11.5" fill="#1e293b" font-weight="600">${b.label}</text>
        <rect x="${xL}" y="${y}" width="${Math.max(2, xB - xL)}" height="18" rx="3" fill="#ea580c" opacity="0.78"/>
        <rect x="${xB}" y="${y}" width="${Math.max(2, xR - xB)}" height="18" rx="3" fill="#2563eb" opacity="0.82"/>
        <text x="${xR + 5}" y="${y + 13}" font-size="10.5" fill="#475569">摆幅 ${b.swing.toFixed(1)}万</text>`
    }).join('')
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 560 184" role="img" aria-label="龙卷风敏感性图：按各参数摆动对最优期望收益的影响宽度从大到小排序">
      ${rows}
      <line x1="${xOf(td.baseVal)}" y1="18" x2="${xOf(td.baseVal)}" y2="168" stroke="#0f172a" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="${xOf(td.baseVal)}" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">基准最优 EMV = ${td.baseVal.toFixed(1)} 万</text>
    </svg>`

    host.append(
      controls,
      svgBox,
      el('p', { className: 'lab-note', text: `龙卷风图一眼排出“头号关键参数”：当前对项目价值影响最剧烈的是「${td.bars[0].label}」（摆幅 ${td.bars[0].swing.toFixed(1)} 万），而底部参数摆动微乎其微，调研资源应优先聚焦顶部关键因素！` })
    )
  }
  root.append(host)
  render()
}

// 24 (D4). Multi-Armed Bandit Arena (UCB1 / Thompson / Greedy / ε-Greedy) & 2x2 Nash Game Solver
function mountBandits(root) {
  let mode = 'bandit' // 'bandit' | 'game'
  let p1 = 30, p2 = 50, p3 = 68, T = 240
  let res = simulateBandits([p1 / 100, p2 / 100, p3 / 100], T, 0.12)
  const gamePresets = {
    pd: { name: '囚徒困境', rLabels: ['合作', '背叛'], cLabels: ['合作', '背叛'], p: [[[-1, -1], [-4, 0]], [[0, -4], [-3, -3]]] },
    stag: { name: '猎鹿协调博弈', rLabels: ['猎鹿', '捕兔'], cLabels: ['猎鹿', '捕兔'], p: [[[4, 4], [0, 2]], [[2, 0], [2, 2]]] },
    hawk: { name: '鹰鸽 / 胆小鬼', rLabels: ['强硬(鹰)', '让步(鸽)'], cLabels: ['强硬(鹰)', '让步(鸽)'], p: [[[-5, -5], [6, 0]], [[0, 6], [3, 3]]] },
    pennies: { name: '猜硬币（零和）', rLabels: ['正面', '反面'], cLabels: ['正面', '反面'], p: [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]] }
  }
  let gameKey = 'pd'
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['bandit', '模式 A · 多臂老虎机竞技场（UCB1 vs 汤普森 vs 贪心）'],
        ['game', '模式 B · 2×2 战略博弈矩阵与纯/混合纳什均衡求解']
      ], mode, m => { mode = m; render() }),
      makeBrief('bandits', mode)
    )

    if (mode === 'bandit') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('臂 1 真实转化率 μ₁', p1, 10, 90, 2, '%', v => { p1 = v; res = simulateBandits([p1 / 100, p2 / 100, p3 / 100], T, 0.12); render() }),
        makeSlider('臂 2 真实转化率 μ₂', p2, 10, 90, 2, '%', v => { p2 = v; res = simulateBandits([p1 / 100, p2 / 100, p3 / 100], T, 0.12); render() }),
        makeSlider('臂 3 真实转化率 μ₃', p3, 10, 90, 2, '%', v => { p3 = v; res = simulateBandits([p1 / 100, p2 / 100, p3 / 100], T, 0.12); render() })
      )
      const actions = el('div', { className: 'lab-actions' })
      const runBtn = el('button', { type: 'button', text: `重新运行 ${T} 轮同随机源老虎机对抗` })
      runBtn.onclick = () => { res = simulateBandits([p1 / 100, p2 / 100, p3 / 100], T, 0.12); render() }
      actions.append(runBtn)

      const maxReg = Math.max(8, res.greedy.finalRegret, res.egreedy.finalRegret, res.ucb1.finalRegret, res.thompson.finalRegret) * 1.1
      const xOf = t => 42 + (t / (T - 1)) * 464
      const yOf = r => 148 - (r / maxReg) * 118
      const lineOf = arr => arr.map((v, t) => (t % 3 === 0 || t === T - 1 ? `${xOf(t).toFixed(1)},${yOf(v).toFixed(1)}` : '')).filter(Boolean).join(' ')

      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 536 182" role="img" aria-label="四种多臂老虎机算法在 240 轮中的累积遗憾曲线对比">
        <path d="M42 22V148H506" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <polyline points="${lineOf(res.greedy.cumRegret)}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/>
        <polyline points="${lineOf(res.egreedy.cumRegret)}" fill="none" stroke="#ea580c" stroke-width="2"/>
        <polyline points="${lineOf(res.ucb1.cumRegret)}" fill="none" stroke="#2563eb" stroke-width="2.5"/>
        <polyline points="${lineOf(res.thompson.cumRegret)}" fill="none" stroke="#047857" stroke-width="2.6"/>
        <g font-size="10.5">
          <text x="48" y="15" fill="#64748b">--- 纯贪心 (${res.greedy.finalRegret.toFixed(1)})</text>
          <text x="166" y="15" fill="#c2410c">━━ ε-贪心 (${res.egreedy.finalRegret.toFixed(1)})</text>
          <text x="284" y="15" fill="#1e40af" font-weight="700">━━ UCB1 (${res.ucb1.finalRegret.toFixed(1)})</text>
          <text x="394" y="15" fill="#047857" font-weight="700">━━ 汤普森 (${res.thompson.finalRegret.toFixed(1)})</text>
          <text x="8" y="32">${maxReg.toFixed(0)}</text><text x="22" y="150">0</text>
          <text x="274" y="168" text-anchor="middle" fill="#475569">时间轮次 t = 1 … ${T}（纵轴为累积遗憾，越低越平缓越优！）</text>
        </g>
      </svg>`

      host.append(
        controls, actions,
        makeMetrics([
          ['汤普森采样终局遗憾', res.thompson.finalRegret.toFixed(1), 'accent'],
          ['UCB1 终局遗憾', res.ucb1.finalRegret.toFixed(1), 'accent'],
          ['ε-贪心 (ε=12%) 遗憾', res.egreedy.finalRegret.toFixed(1)],
          ['纯贪心遗憾（易锁死劣臂）', res.greedy.finalRegret.toFixed(1), res.greedy.finalRegret > res.thompson.finalRegret * 1.5 ? 'warn' : '']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: `多点几次“重新运行”观察：纯贪心偶尔运气好遗憾低，但一旦开局失手就会遗憾直线狂飙；而 UCB1 与汤普森采样曲线快速弯平（对数增长 O(log T)），汤普森本次各臂拉动次数为 [${res.thompson.counts.join(', ')}]！` })
      )
      return
    }

    // Mode B: 2x2 Game Solver
    const g = gamePresets[gameKey]
    const sol = solveGame2x2(g.p)
    const bar = makeTabs(Object.entries(gamePresets).map(([k, v]) => [k, v.name]), gameKey, k => { gameKey = k; render() })
    const isPure = (r, c) => sol.pureNash.some(([pr, pc]) => pr === r && pc === c)

    const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': g.name + '双人收益矩阵' })
    tblWrap.innerHTML = `<table>
      <caption>${g.name} 收益矩阵（格内为：行玩家收益, 列玩家收益；标 ★ 为纯策略纳什均衡）</caption>
      <thead><tr><th scope="col">行 \\ 列</th><th scope="col">${g.cLabels[0]}</th><th scope="col">${g.cLabels[1]}</th></tr></thead>
      <tbody>
        ${[0, 1].map(r => `<tr><th scope="row">${g.rLabels[r]}</th>${[0, 1].map(c => `<td class="${isPure(r, c) ? 'hi-num' : ''}">(${g.p[r][c][0]}, ${g.p[r][c][1]})${isPure(r, c) ? ' ★' : ''}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>`

    const pureText = sol.pureNash.length
      ? sol.pureNash.map(([r, c]) => `(${g.rLabels[r]}, ${g.cLabels[c]})`).join('；')
      : '无纯策略均衡'
    const mixedText = sol.mixedNash
      ? `行选${g.rLabels[0]} ${pct(sol.mixedNash.p, 0)}，列选${g.cLabels[0]} ${pct(sol.mixedNash.q, 0)}`
      : '无内部混合均衡'

    host.append(
      bar,
      makeMetrics([
        ['行玩家严格占优策略', sol.rowDominant !== null ? g.rLabels[sol.rowDominant] : '无'],
        ['列玩家严格占优策略', sol.colDominant !== null ? g.cLabels[sol.colDominant] : '无'],
        ['纯策略纳什均衡 ★', pureText, sol.pureNash.length ? 'accent' : 'warn'],
        ['内部混合纳什均衡', mixedText, sol.mixedNash ? 'accent' : '']
      ]),
      tblWrap,
      el('p', {
        className: 'lab-note',
        text: gameKey === 'pd'
          ? '囚徒困境：尽管（合作, 合作）对双方更好 (−1, −1)，但“背叛”严格占优，理性博弈唯一稳定结局锁定在双双背叛 (−3, −3)！'
          : gameKey === 'pennies'
            ? '猜硬币零和博弈没有任何纯策略纳什均衡，唯一均衡是双方各以 50%/50% 随机混合，使对手毫无规律可趁！'
            : '切到不同经典博弈矩阵，比较“严格占优唯一均衡”、“多重纯策略协调均衡”与“混合策略均衡”的结构差异！'
      })
    )
  }
  root.append(host)
  render()
}

// ==================== New 1:1 Chapter Interactive Labs ====================

// OpenIntro Ch. 1: Stent Trial Explorer + Variable Type Classifier
function mountStent(root) {
  let mode = 'trial' // 'trial' | 'vars'
  let horizon = '365' // '30' | '365' | 'custom'
  let tStroke = 45, cStroke = 28
  const tTotal = 224, cTotal = 227
  const varItems = [
    { name: 'stent_outcome (stroke / no event)', answer: 'nominal', hint: '二元结果类别，无算术运算。' },
    { name: 'interest_rate (loan50: 10.90%)', answer: 'continuous', hint: '区间内连续实数，加减平均有意义。' },
    { name: 'num_credit_lines (loan50: 7, 12…)', answer: 'discrete', hint: '只能取非负整数计数，算术有意义。' },
    { name: 'median_edu (below_hs < hs < college < bachelor)', answer: 'ordinal', hint: '有限类别且有明确自然高低序。' },
    { name: 'zip_code (02139, 94720)', answer: 'nominal', hint: '虽是数字书写，但求平均毫无意义，纯地区标签！' }
  ]
  const picks = {}
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['trial', '模式 A · 支架临床试验 2×2 风险对照'],
        ['vars', '模式 B · 四大变量类型实战判别']
      ], mode, m => { mode = m; render() }),
      makeBrief('stent', mode)
    )
    if (mode === 'trial') {
      const subBar = makeTabs([
        ['30', '30 天原书数据 (33 vs 13)'],
        ['365', '365 天原书数据 (45 vs 28)'],
        ['custom', '自定义拖滑块试探']
      ], horizon, h => {
        horizon = h
        if (h === '30') { tStroke = 33; cStroke = 13 }
        else if (h === '365') { tStroke = 45; cStroke = 28 }
        render()
      })
      const m = clinicalTrialMetrics(tStroke, tTotal, cStroke, cTotal)
      host.append(subBar)
      if (horizon === 'custom') {
        const controls = el('div', { className: 'lab-controls' })
        controls.append(
          makeSlider('处理组中风例数（总 224 人）', tStroke, 0, 100, 1, ' 人', v => { tStroke = v; render() }),
          makeSlider('对照组中风例数（总 227 人）', cStroke, 0, 100, 1, ' 人', v => { cStroke = v; render() })
        )
        host.append(controls)
      }
      const wT = Math.min(360, m.pT * 720)
      const wC = Math.min(360, m.pC * 720)
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 120" role="img" aria-label="支架处理组与对照组中风率条形对比图">
        <text x="16" y="40" font-size="13" font-weight="700" fill="#1e3a8a">支架处理组 (${tStroke}/${tTotal})</text>
        <rect x="160" y="24" width="${wT}" height="24" rx="5" fill="${m.riskDiff > 0 ? '#ea580c' : '#047857'}"/>
        <text x="${168 + wT}" y="41" font-size="13" font-weight="700" fill="#0f172a">${pct(m.pT, 1)}</text>
        <text x="16" y="88" font-size="13" font-weight="700" fill="#334155">常规对照组 (${cStroke}/${cTotal})</text>
        <rect x="160" y="72" width="${wC}" height="24" rx="5" fill="#2563eb"/>
        <text x="${168 + wC}" y="89" font-size="13" font-weight="700" fill="#0f172a">${pct(m.pC, 1)}</text>
      </svg>`
      host.append(
        makeMetrics([
          ['支架组中风率 p̂_T', pct(m.pT, 2), m.riskDiff > 0 ? 'warn' : 'accent'],
          ['对照组中风率 p̂_C', pct(m.pC, 2), 'accent'],
          ['风险差 Δp̂ = p̂_T − p̂_C', `${m.riskDiff >= 0 ? '+' : ''}${(m.riskDiff * 100).toFixed(2)} pp`, m.riskDiff > 0 ? 'warn' : ''],
          ['相对风险 RR = p̂_T / p̂_C', Number.isFinite(m.relRisk) ? m.relRisk.toFixed(2) + '×' : '∞']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '对照 OpenIntro §1.1：无论是 30 天（+9.0 pp, RR=2.57×）还是 365 天（+7.8 pp, RR=1.63×），随机对照数据都给出了违背医生直觉的“支架反而有害”证据！' })
      )
      return
    }
    const labels = { continuous: '连续数值', discrete: '离散数值', nominal: '名义分类', ordinal: '有序分类' }
    const tblWrap = el('div', { className: 'table-wrapper' })
    const tbl = el('table')
    tbl.innerHTML = '<thead><tr><th>OpenIntro 数据集变量</th><th>选择变量类型</th><th>核对结果</th></tr></thead>'
    const tb = el('tbody')
    varItems.forEach((item, idx) => {
      const tr = el('tr')
      tr.append(el('td', { text: item.name }))
      const tdBtns = el('td')
      const btnGroup = el('div', { className: 'lab-tabs' })
      btnGroup.style.margin = '0'
      for (const [k, label] of Object.entries(labels)) {
        const b = el('button', { type: 'button', text: label, 'aria-pressed': String(picks[idx] === k) })
        b.style.padding = '3px 8px'
        b.style.fontSize = '12.5px'
        b.onclick = () => { picks[idx] = k; render() }
        btnGroup.append(b)
      }
      tdBtns.append(btnGroup)
      const picked = picks[idx]
      const resText = !picked ? '待选择' : picked === item.answer ? `✓ 正确！${item.hint}` : `✗ 再想想：${item.hint}`
      const tdRes = el('td', { text: resText, className: picked ? (picked === item.answer ? 'q-pass' : 'q-fail') : '' })
      tr.append(tdBtns, tdRes)
      tb.append(tr)
    })
    tbl.append(tb)
    tblWrap.append(tbl)
    host.append(tblWrap)
  }
  root.append(host)
  render()
}

// forall x Ch. 2: Validity, Soundness, Formal Validity & Inductive Strength Lab
function mountScope(root) {
  const cases = [
    {
      title: '例 A · 管家与园丁（§2.1）',
      premises: ['要么管家干的，要么园丁干的。', '不是管家干的。'],
      conc: '∴ 是园丁干的。',
      kind: 'deductive', valid: true, formal: true, sound: 'depends',
      explain: '选言三段论（A∨B, ¬A ∴ B）：100% 形式有效！是否健全取决于前两条前提在真实案情中是否都为真。'
    },
    {
      title: '例 B · 飞天猪与苏格拉底（§2.3）',
      premises: ['所有猪都会飞。', '苏格拉底是一头猪。'],
      conc: '∴ 苏格拉底会飞。',
      kind: 'deductive', valid: true, formal: true, sound: false,
      explain: '100% 形式有效（∀x(Px→Fx), Ps ∴ Fs），绝无反例情形！但因前提在现实中为假，故有效而不健全。'
    },
    {
      title: '例 C · 司机与女仆（肯定后件谬误 · §2.1）',
      premises: ['如果司机干的，则女仆没干。', '女仆确实没干。'],
      conc: '∴ 是司机干的。',
      kind: 'deductive', valid: false, formal: false, sound: false,
      explain: '无效论证！反例情形：实际是园丁干的（司机没干、女仆也没干），两前提皆真而结论为假。'
    },
    {
      title: '例 D · 句句皆真却无效',
      premises: ['巴黎在法国（真）。', '2 + 2 = 4（真）。'],
      conc: '∴ 地球绕太阳转（真）。',
      kind: 'deductive', valid: false, formal: false, sound: false,
      explain: '现实句句为真，但结论与前提毫无保真逻辑联系——可以设想前提真而地球不绕太阳转的可能情形，故无效且不健全！'
    },
    {
      title: '例 E · 太阳东升（归纳论证 · §2.5）',
      premises: ['人类有记录以来每一天太阳都从东方升起。'],
      conc: '∴ 明天太阳也会从东方升起。',
      kind: 'inductive', valid: false, formal: false, sound: false,
      explain: '强归纳论证，但在演绎意义下“无效”（逻辑上仍可设想太阳熄灭的反例而不自相矛盾）！'
    }
  ]
  let idx = 0
  let revealed = false
  const host = el('div')
  function render() {
    const c = cases[idx]
    host.replaceChildren(
      makeTabs(cases.map((x, i) => [String(i), x.title]), String(idx), k => { idx = Number(k); revealed = false; render() })
    )
    const box = el('div', { className: 'arg-box' })
    box.append(el('div', { className: 'arg-title', text: c.title }))
    const ol = el('ol', { className: 'arg-premises' })
    c.premises.forEach(p => ol.append(el('li', { text: p })))
    box.append(ol, el('div', { className: 'arg-conc', text: c.conc }))
    const btn = el('button', { type: 'button', className: 'primary-btn small-btn', text: revealed ? '隐藏逻辑诊断' : '核对有效性 / 健全性诊断' })
    btn.onclick = () => { revealed = !revealed; render() }
    host.append(box, btn)
    if (revealed) {
      host.append(
        makeMetrics([
          ['论证大类', c.kind === 'deductive' ? '演绎论证' : '归纳论证', 'accent'],
          ['是否演绎有效？', c.valid ? '有效（Valid）' : '无效（Invalid）', c.valid ? 'accent' : 'warn'],
          ['是否健全？', c.sound === 'depends' ? '取决于前提事实真假' : c.sound ? '健全' : '不健全（Unsound）', c.sound ? 'accent' : 'warn']
        ]),
        el('div', { className: 'lab-verdict ' + (c.valid ? 'is-valid' : 'is-invalid'), text: c.explain })
      )
    }
  }
  root.append(host)
  render()
}

// forall x Ch. 3: Joint Possibility & Possible Worlds Explorer
function mountNotions(root) {
  const presets = [
    {
      id: 'zoo',
      label: '动物园三句（两两一致却整体矛盾）',
      worlds: ['有狮有虎', '有狮无虎', '无狮有虎', '无狮无虎'],
      sentences: [
        { name: 'S₁：要么有狮要么有虎', vals: [true, true, true, false] },
        { name: 'S₂：公园里没有狮子', vals: [false, false, true, true] },
        { name: 'S₃：公园里没有老虎', vals: [false, true, false, true] }
      ],
      note: '观察：任意两句都能找到共同为真的世界，但三句同时为真的世界为空（联合不可能）！'
    },
    {
      id: 'reductio',
      label: '反证法语义等价（{A∨B, ¬A, ¬B}）',
      worlds: ['A=T, B=T', 'A=T, B=F', 'A=F, B=T', 'A=F, B=F'],
      sentences: [
        { name: '前提 1：A ∨ B', vals: [true, true, true, false] },
        { name: '前提 2：¬A', vals: [false, false, true, true] },
        { name: '结论的否定：¬B', vals: [false, true, false, true] }
      ],
      note: '因为 {A∨B, ¬A, ¬B} 联合不可能，等价证明了论证 A∨B, ¬A ∴ B 必然有效！'
    },
    {
      id: 'taut',
      label: '必然真 / 必然假 / 偶然对比',
      worlds: ['下雨', '晴天'],
      sentences: [
        { name: '必然真：下雨 ∨ ¬下雨', vals: [true, true] },
        { name: '偶然句：今天下雨', vals: [true, false] },
        { name: '必然假：下雨 ∧ ¬下雨', vals: [false, false] }
      ],
      note: '点击下方按钮开关某句参与集合检验，体验必然假句为何让任何包含它的集合立刻变得联合不可能！'
    }
  ]
  let cur = 'zoo'
  let activeFlags = [true, true, true]
  const host = el('div')

  function render() {
    const p = presets.find(x => x.id === cur)
    host.replaceChildren(
      makeTabs(presets.map(x => [x.id, x.label]), cur, id => { cur = id; activeFlags = [true, true, true]; render() }),
      makeBrief('notions', cur)
    )
    const activeRows = p.sentences.filter((_, i) => activeFlags[i])
    const res = analyzeWorldSet(activeRows.map(s => s.vals))
    const tblWrap = el('div', { className: 'table-wrapper' })
    const tbl = el('table')
    const thead = el('thead')
    const hr = el('tr')
    hr.append(el('th', { text: '纳入检验' }), el('th', { text: '语句' }), el('th', { text: '单句分类' }))
    p.worlds.forEach(w => hr.append(el('th', { text: w })))
    thead.append(hr)
    const tb = el('tbody')
    p.sentences.forEach((s, i) => {
      const tr = el('tr')
      const cb = el('input', { type: 'checkbox' })
      cb.checked = activeFlags[i]
      cb.onchange = () => { activeFlags[i] = cb.checked; render() }
      const tdCb = el('td')
      tdCb.append(cb)
      const cls = classifySentenceWorlds(s.vals)
      const clsLabel = cls === 'necessary-truth' ? '必然真' : cls === 'necessary-falsehood' ? '必然假' : '偶然句'
      tr.append(tdCb, el('td', { text: s.name }), el('td', { text: clsLabel }))
      s.vals.forEach((v, wIdx) => {
        const isWit = activeFlags[i] && res.witnessWorlds.includes(wIdx)
        tr.append(el('td', { text: tf(v), className: (v ? 'val-t' : 'val-f') + (isWit ? ' hi-denom' : '') }))
      })
      tb.append(tr)
    })
    tbl.append(thead, tb)
    tblWrap.append(tbl)
    host.append(
      makeMetrics([
        ['已勾选语句数', `${activeRows.length} 句`],
        ['两两联合可能？', res.pairwisePossible ? '是' : '否', res.pairwisePossible ? '' : 'warn'],
        ['整体联合可能（一致）？', res.jointlyPossible ? `是（见证世界：${res.witnessWorlds.map(w => p.worlds[w]).join('、')}）` : '否（联合不可能！）', res.jointlyPossible ? 'accent' : 'warn']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: p.note })
    )
  }
  root.append(host)
  render()
}

// forall x Ch. 4: Logical Form & Symbolization Key Lab
function mountSymbolize(root) {
  const items = [
    {
      title: '1 · 珍妮与托尔斯泰（§4.1 凭 TFL 形式有效）',
      text: '珍妮是无政府工团主义者；如果珍妮是无政府工团主义者，则迪潘爱读托尔斯泰；∴ 迪潘爱读托尔斯泰。',
      key: 'A：珍妮是无政府工团主义者；C：迪潘爱读托尔斯泰',
      form: 'A；A → C　∴　C（肯定前件 Modus Ponens）',
      tflValid: true,
      note: '完全不依赖具体词义，TFL 形式本身即 100% 保证有效！'
    },
    {
      title: '2 · 胡安是单身汉（§4.2 特殊词义有效）',
      text: '胡安是单身汉；∴ 胡安未婚。',
      key: 'B：胡安是单身汉；U：胡安未婚',
      form: 'B　∴　U（TFL 形式无效！须补定义前提 B → U）',
      tflValid: false,
      note: 'TFL 不解析词典词义；只有把“凡单身汉皆未婚”显式补写为 B → U 才变为 TFL 形式有效。'
    },
    {
      title: '3 · 鲸鱼与哺乳动物（§4.2 需升级 FOL）',
      text: '所有鲸鱼是哺乳动物；莫比·迪克是鲸鱼；∴ 莫比·迪克是哺乳动物。',
      key: 'TFL 只能拆成三个互不相干字母 A, B, C',
      form: 'A；B　∴　C（TFL 无效；需第 22 章 FOL：∀x(Wx→Mx), Wm ∴ Mm）',
      tflValid: false,
      note: '展示 TFL 的视野边界——句内“所有”量词结构将在第五篇一阶逻辑（FOL）彻底解锁！'
    },
    {
      title: '4 · 肯定原子句规范（§4.3 抽离否定）',
      text: '要么管家干的，要么园丁干的；不是管家干的；∴ 是园丁干的。',
      key: '规范对照表：B = 管家干的，G = 园丁干的（绝不新设 N = 管家没干！）',
      form: 'B ∨ G；¬B　∴　G（选言三段论，形式有效）',
      tflValid: true,
      note: '把否定词“不是”抽成逻辑算子 ¬B，TFL 才能认出 B 与 ¬B 的矛盾关系！'
    }
  ]
  let idx = 0
  const host = el('div')
  function render() {
    const it = items[idx]
    host.replaceChildren(
      makeTabs(items.map((x, i) => [String(i), x.title]), String(idx), k => { idx = Number(k); render() })
    )
    const card = el('div', { className: 'arg-box' })
    card.append(
      el('div', { className: 'arg-title', text: '原自然语言论证' }),
      el('p', { text: it.text }),
      el('div', { className: 'arg-conc', text: '符号化形式：' + it.form })
    )
    host.append(
      card,
      makeMetrics([
        ['规范符号化对照表', it.key],
        ['TFL 凭形式有效？', it.tflValid ? '✓ TFL 形式有效' : '✗ 仅凭 TFL 形式无效', it.tflValid ? 'accent' : 'warn']
      ]),
      el('p', { className: 'lab-note', text: it.note })
    )
  }
  root.append(host)
  render()
}

// Martin Peterson Ch. 1: Rational vs Right Simulator & Environment Taxonomy
function mountDecisionTypes(root) {
  let rainPct = 90
  let trials = 0, rationalRight = 0, rationalWrong = 0, gambleRight = 0
  const host = el('div')

  function render() {
    const p = rainPct / 100
    const evUmbrella = p * 8 + (1 - p) * (-1)
    const evNoUmbrella = p * (-15) + (1 - p) * 10
    const rationalIsUmbrella = evUmbrella >= evNoUmbrella

    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('天气预报暴雨概率 p', rainPct, 5, 95, 5, '%', v => { rainPct = v; trials = 0; rationalRight = 0; rationalWrong = 0; gambleRight = 0; render() })
    )
    const actions = el('div', { className: 'lab-actions' })
    const run1 = el('button', { type: 'button', className: 'primary-btn small-btn', text: '模拟 1 天天气' })
    const run100 = el('button', { type: 'button', className: 'small-btn', text: '连续模拟 100 天' })
    const stepSim = n => {
      for (let i = 0; i < n; i++) {
        const rained = Math.random() < p
        trials++
        const bestExPostIsUmbrella = rained // rain: +8 > -15; sunny: +10 > -1
        if (rationalIsUmbrella === bestExPostIsUmbrella) rationalRight++
        else { rationalWrong++; gambleRight++ }
      }
      render()
    }
    run1.onclick = () => stepSim(1)
    run100.onclick = () => stepSim(100)
    actions.append(run1, run100)

    host.replaceChildren(
      controls,
      makeMetrics([
        ['带伞期望收益（雨 +8 / 晴 −1）', evUmbrella.toFixed(2), rationalIsUmbrella ? 'accent' : ''],
        ['不带伞期望收益（雨 −15 / 晴 +10）', evNoUmbrella.toFixed(2), !rationalIsUmbrella ? 'accent' : ''],
        ['事前理性选择（Ex Ante）', rationalIsUmbrella ? '带伞' : '不带伞', 'accent'],
        ['理性但“事后不正确”次数', trials ? `${rationalWrong} / ${trials} (${pct(rationalWrong / trials, 1)})` : '点击模拟观察', rationalWrong > 0 ? 'warn' : '']
      ]),
      actions,
      el('p', {
        className: 'lab-note',
        text: trials
          ? `已模拟 ${trials} 天：事前理性选择有 ${rationalRight} 天事后也最优（既理性又正确），另有 ${rationalWrong} 天撞上小概率反向天气（理性但不正确，反过来非理性押注恰好靠运气事后“正确”了 ${gambleRight} 次）。不要用单天运气否定长期理性程序！`
          : '拖动暴雨概率并点击模拟：直观验证 Peterson §1.2——哪怕 p = 90% 带伞高度理性，每 10 天仍有约 1 天会变成“理性但事后不正确”！'
      })
    )
  }
  root.append(host)
  render()
}

// Martin Peterson Ch. 2: Interactive Decision Matrix (Payoff <-> Loss <-> Regret & Threshold)
function mountMatrix(root) {
  let preset = 'qc' // 'qc' | 'umbrella' | 'dom'
  let pPct = 15
  let view = 'payoff' // 'payoff' | 'loss' | 'regret'
  const presets = {
    qc: {
      label: '质检放行（Data 102 损失/收益等价）',
      states: ['s₁：产品有缺陷', 's₂：产品合格'],
      acts: ['a₁：拦截复检（成本 10）', 'a₂：直接放行（维持现状）'],
      payoffs: [[-10, -10], [-100, 0]],
      note: '注意切换“收益矩阵 / Data 102 损失矩阵 / 遗憾矩阵”三种视图：无论用哪张表，当缺陷概率 p > 10% 时最优行动永远都是拦截复检！'
    },
    umbrella: {
      label: '带伞决策（Peterson Ch. 2 经典矩阵）',
      states: ['s₁：暴雨', 's₂：晴天'],
      acts: ['a₁：带伞出门', 'a₂：不带伞（维持现状）'],
      payoffs: [[8, -1], [-15, 10]],
      note: '两个自然状态互斥、完备且独立于带伞行动；“不带伞”作为维持现状行动必须显式入表！无差异阈值 p* = 11/34 ≈ 32.4%。'
    },
    dom: {
      label: '含严格被支配行动的 3×2 矩阵',
      states: ['s₁：市场景气', 's₂：市场低迷'],
      acts: ['a₁：稳健方案', 'a₂：激进方案', 'a₃：低效劣方案'],
      payoffs: [[30, 12], [55, -8], [20, 5]],
      note: '观察 a₃：无论景气还是低迷，a₃ 的收益（20, 5）在每一列都严格低于 a₁（30, 12）——无需知道概率即可立即由严格支配淘汰 a₃！'
    }
  }
  const host = el('div')

  function render() {
    const cfg = presets[preset]
    const p = pPct / 100
    const res = analyzeDecisionMatrix(cfg.payoffs, [p, 1 - p])
    const shown = view === 'payoff' ? cfg.payoffs : view === 'loss' ? res.losses : res.regrets

    host.replaceChildren(
      makeTabs(Object.entries(presets).map(([k, v]) => [k, v.label]), preset, k => {
        preset = k
        if (k === 'qc') pPct = 15
        else if (k === 'umbrella') pPct = 50
        else pPct = 40
        render()
      }),
      makeBrief('matrix', preset),
      makeTabs([
        ['payoff', 'Peterson 收益矩阵 u(a, s)'],
        ['loss', 'Data 102 损失矩阵 L = −u'],
        ['regret', '遗憾矩阵 R = max − u']
      ], view, v => { view = v; render() })
    )
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider(`状态 ${cfg.states[0]} 的概率 p`, pPct, 0, 100, 1, '%', v => { pPct = v; render() })
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    const tbl = el('table')
    const metricHead = view === 'payoff' ? '期望收益 E[u]' : view === 'loss' ? '期望损失 E[L]' : '期望遗憾 E[R]'
    tbl.innerHTML = `<thead><tr><th>行动 a : S → O</th><th>${cfg.states[0]} (${pPct}%)</th><th>${cfg.states[1]} (${100 - pPct}%)</th><th>${metricHead}</th><th>判定</th></tr></thead>`
    const tb = el('tbody')
    cfg.acts.forEach((actName, i) => {
      const tr = el('tr')
      const val = view === 'payoff' ? res.expectedPayoffs[i] : view === 'loss' ? -res.expectedPayoffs[i] : res.expectedRegrets[i]
      const domBy = res.strictlyDominated[i]
      const status = domBy !== null ? `被 ${cfg.acts[domBy].slice(0, 2)} 严格支配` : i === res.bestAct ? '★ 当前最优' : '备选'
      tr.append(
        el('th', { text: actName }),
        el('td', { text: String(shown[i][0]) }),
        el('td', { text: String(shown[i][1]) }),
        el('td', { text: val.toFixed(2), className: i === res.bestAct ? 'hi-denom' : '' }),
        el('td', { text: status, className: domBy !== null ? 'q-fail' : i === res.bestAct ? 'q-pass' : '' })
      )
      tb.append(tr)
    })
    tbl.append(tb)
    tblWrap.append(tbl)
    host.append(
      controls,
      makeMetrics([
        ['当前概率下最优行动', cfg.acts[res.bestAct], 'accent'],
        ['对应期望收益 E[u]', res.expectedPayoffs[res.bestAct].toFixed(2)],
        ['对应期望遗憾 E[R]', res.expectedRegrets[res.bestAct].toFixed(2)]
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: cfg.note })
    )
  }
  root.append(host)
  render()
}

// ==================== Batch 2 Tailored Interactive Labs (8 New Mounts) ====================

// B2-1 (prob-04): Combinatorics — 4-Quadrant Sampling, Multinomial Partitions & Binomial Slot Placement
function mountCombinatorics(root) {
  let mode = 'quad' // 'quad' | 'multi' | 'binom'
  let n = 8, k = 3
  let g1 = 2, g2 = 2, g3 = 2, unlabeled = false
  let bn = 8, bk = 3, bpPct = 30
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['quad', '模式 A · 四大抽样计数矩阵'],
        ['multi', '模式 B · 多项式划分与无标签陷阱'],
        ['binom', '模式 C · 二项位置选择概率']
      ], mode, m => { mode = m; render() }),
      makeBrief('combinatorics', mode)
    )

    if (mode === 'quad') {
      if (k > n) k = n
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('总对象数 n', n, 2, 12, 1, ' 个', v => { n = v; if (k > n) k = n; render() }),
        makeSlider('抽取个数 k', k, 1, n, 1, ' 个', v => { k = v; render() })
      )
      const ordRep = Math.pow(n, k)
      const ordNoRep = permute(n, k)
      const unordNoRep = choose(n, k)
      const unordRep = starsAndBars(n, k)
      const tblWrap = el('div', { className: 'table-wrapper' })
      tblWrap.innerHTML = `<table>
        <thead><tr><th>抽样规则</th><th>有序（顺序不同算不同）</th><th>无序（只看最终集合）</th></tr></thead>
        <tbody>
          <tr><th>有放回（可重复）</th><td><strong>${ordRep.toLocaleString()}</strong> <small>(nᵏ)</small></td><td><strong>${unordRep.toLocaleString()}</strong> <small>(C(n+k−1, k))</small></td></tr>
          <tr><th>不放回（不可重复）</th><td><strong>${ordNoRep.toLocaleString()}</strong> <small>(k-排列 P(n,k))</small></td><td class="hi-denom"><strong>${unordNoRep.toLocaleString()}</strong> <small>(组合数 C(n,k))</small></td></tr>
        </tbody>
      </table>`
      host.append(
        controls,
        makeMetrics([
          [`组合 C(${n},${k})`, unordNoRep.toLocaleString(), 'accent'],
          [`k-排列 P(${n},${k})`, ordNoRep.toLocaleString()],
          [`消除顺序因子 ${k}!`, permute(k, k).toLocaleString()],
          [`可重复无序（隔板法）`, unordRep.toLocaleString()]
        ]),
        tblWrap,
        el('p', { className: 'lab-note', text: `MIT 6.041SC Lecture 4 核心直觉：同一套 n=${n}, k=${k}，仅因“是否有序”与“是否放回”两道开关，方案总数就从 ${unordNoRep.toLocaleString()} 跨越到 ${ordRep.toLocaleString()}！` })
      )
      return
    }

    if (mode === 'multi') {
      const total = g1 + g2 + g3
      const labeledCount = multinomial([g1, g2, g3])
      // Count multiplicity of identical non-zero group sizes for unlabeled adjustment
      const sizeFreq = new Map()
      for (const s of [g1, g2, g3]) sizeFreq.set(s, (sizeFreq.get(s) || 0) + 1)
      let symDivisor = 1
      for (const freq of sizeFreq.values()) symDivisor *= permute(freq, freq)
      const finalCount = unlabeled ? labeledCount / symDivisor : labeledCount

      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('第 1 组人数 n₁', g1, 1, 5, 1, ' 人', v => { g1 = v; render() }),
        makeSlider('第 2 组人数 n₂', g2, 1, 5, 1, ' 人', v => { g2 = v; render() }),
        makeSlider('第 3 组人数 n₃', g3, 1, 5, 1, ' 人', v => { g3 = v; render() })
      )
      const chkWrap = el('label', { className: 'lab-check' })
      const chk = el('input', { type: 'checkbox' })
      chk.checked = unlabeled
      chk.onchange = () => { unlabeled = chk.checked; render() }
      chkWrap.append(chk, document.createTextNode('组间无编号标签（等规模组互换视为同一种分法，除以对称排列数）'))
      controls.append(chkWrap)

      host.append(
        controls,
        makeMetrics([
          ['总人数 n = n₁+n₂+n₃', total + ' 人'],
          [`带编号多项式系数`, labeledCount.toLocaleString()],
          ['对称重复因子', symDivisor + '×', symDivisor > 1 ? 'warn' : ''],
          [unlabeled ? '无编号实际分组数' : '带编号实际分组数', finalCount.toLocaleString(), 'accent']
        ]),
        el('p', {
          className: 'lab-note',
          text: symDivisor > 1
            ? `经典陷阱触发！当前有等规模分组（${g1}, ${g2}, ${g3}）：带编号多项式系数为 ${total}! / (${g1}!${g2}!${g3}!) = ${labeledCount.toLocaleString()}；一旦去掉组编号，必须再除以重复规模排列数 ${symDivisor}，降为 ${finalCount.toLocaleString()} 种！`
            : `当前三组规模互不相同（${g1}, ${g2}, ${g3}），每组天然可由规模区分，因此带编号与无编号分组数同为 ${labeledCount.toLocaleString()} 种！试试把三组都调成 2 人（6 人分 3 组 = 90 ÷ 3! = 15）。`
        })
      )
      return
    }

    if (bk > bn) bk = bn
    const p = bpPct / 100
    const ways = choose(bn, bk)
    const singlePath = Math.pow(p, bk) * Math.pow(1 - p, bn - bk)
    const prob = binomPmf(bn, bk, p)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('独立试验次数 n', bn, 2, 12, 1, ' 次', v => { bn = v; if (bk > bn) bk = bn; render() }),
      makeSlider('恰好成功次数 k', bk, 0, bn, 1, ' 次', v => { bk = v; render() }),
      makeSlider('单次成功概率 p', bpPct, 5, 95, 5, '%', v => { bpPct = v; render() })
    )
    const slotW = Math.min(36, 460 / bn - 4)
    const slots = Array.from({ length: bn }, (_, i) => {
      const hit = i < bk
      const x = 35 + i * (470 / bn)
      return `<rect x="${x}" y="44" width="${slotW}" height="38" rx="6" fill="${hit ? '#2563eb' : '#e2e8f0'}" stroke="${hit ? '#1e40af' : '#94a3b8'}" stroke-width="1.5"/>
        <text x="${x + slotW / 2}" y="68" text-anchor="middle" font-size="13" font-weight="700" fill="${hit ? '#fff' : '#475569'}">${hit ? 'S' : 'F'}</text>
        <text x="${x + slotW / 2}" y="98" text-anchor="middle" font-size="10" fill="#64748b">#${i + 1}</text>`
    }).join('')
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 120" role="img" aria-label="二项位置选择示意图">
      <text x="270" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">从 ${bn} 个位置里任选 ${bk} 个放成功 S：共有 C(${bn}, ${bk}) = ${ways.toLocaleString()} 条等概率路径</text>
      ${slots}
    </svg>`
    host.append(
      controls,
      makeMetrics([
        [`路径条数 C(${bn}, ${bk})`, ways.toLocaleString()],
        ['单条路径概率 pᵏ(1−p)ⁿ⁻ᵏ', pct(singlePath, 3)],
        [`二项概率 P(X = ${bk})`, pct(prob, 2), 'accent']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: `每条恰含 ${bk} 次成功与 ${bn - bk} 次失败的序列互不相容且概率同为 ${pct(singlePath, 3)}，乘以位置选法数 ${ways} 即得精确二项概率 ${pct(prob, 2)}。` })
    )
  }
  root.append(host)
  render()
}

// B2-2 (stat-04): OpenIntro Ch. 4 Lending Club 10,000-Loan Contingency Table + Standardized Bar / Mosaic SVG
function mountCategorical(root) {
  const rowLabels = ['联合申请 (Joint)', '个人申请 (Individual)']
  const colLabels = ['租房 (Rent)', '有房贷 (Mortgage)', '全款自有 (Own)']
  const colors = ['#60a5fa', '#2563eb', '#0f766e']
  const data = [
    [362, 950, 183],
    [3496, 3839, 1170]
  ]
  const sum = contingencySummary(data)
  let tableMode = 'row' // 'raw' | 'row' | 'col'
  let chartMode = 'mosaic' // 'std' | 'mosaic'
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['raw', '原始频数表 (n = 10,000)'],
        ['row', '行比例 P(住房 | 申请方式)'],
        ['col', '列比例 P(申请方式 | 住房)']
      ], tableMode, m => { tableMode = m; render() }),
      makeTabs([
        ['mosaic', '马赛克图（宽=样本量 · 高=组内比例）'],
        ['std', '100% 标准化堆叠条形图（等宽比比例）']
      ], chartMode, c => { chartMode = c; render() })
    )

    const fmtCell = (i, j) => {
      if (tableMode === 'raw') return data[i][j].toLocaleString()
      if (tableMode === 'row') return pct(sum.rowProps[i][j], 1)
      return pct(sum.colProps[i][j], 1)
    }
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>申请方式 \\ 住房状况</th><th>${colLabels[0]}</th><th>${colLabels[1]}</th><th>${colLabels[2]}</th><th>行合计</th></tr></thead>
      <tbody>
        <tr><th>${rowLabels[0]}</th><td>${fmtCell(0, 0)}</td><td class="hi-denom"><strong>${fmtCell(0, 1)}</strong></td><td>${fmtCell(0, 2)}</td><td>${tableMode === 'row' ? '100.0%' : sum.rowTotals[0].toLocaleString()}</td></tr>
        <tr><th>${rowLabels[1]}</th><td>${fmtCell(1, 0)}</td><td>${fmtCell(1, 1)}</td><td>${fmtCell(1, 2)}</td><td>${tableMode === 'row' ? '100.0%' : sum.rowTotals[1].toLocaleString()}</td></tr>
        <tr><th>列合计（边缘）</th><td>${tableMode === 'col' ? '100.0%' : sum.colTotals[0].toLocaleString()}</td><td>${tableMode === 'col' ? '100.0%' : sum.colTotals[1].toLocaleString()}</td><td>${tableMode === 'col' ? '100.0%' : sum.colTotals[2].toLocaleString()}</td><td>${sum.grandTotal.toLocaleString()}</td></tr>
      </tbody>
    </table>`

    const totalW = 430
    const gap = 14
    const widths = chartMode === 'mosaic'
      ? [Math.round((sum.rowTotals[0] / sum.grandTotal) * (totalW - gap)), Math.round((sum.rowTotals[1] / sum.grandTotal) * (totalW - gap))]
      : [180, 180]
    const xs = chartMode === 'mosaic' ? [55, 55 + widths[0] + gap] : [85, 295]
    let rects = ''
    for (let r = 0; r < 2; r++) {
      let yCursor = 24
      const H = 136
      for (let c = 0; c < 3; c++) {
        const p = sum.rowProps[r][c]
        const h = p * H
        rects += `<rect x="${xs[r]}" y="${yCursor}" width="${widths[r]}" height="${h}" fill="${colors[c]}" stroke="#fff" stroke-width="1.5"/>`
        if (h >= 18 && widths[r] >= 46) {
          rects += `<text x="${xs[r] + widths[r] / 2}" y="${yCursor + h / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${pct(p, 1)}</text>`
        }
        yCursor += h
      }
      rects += `<text x="${xs[r] + widths[r] / 2}" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">${r === 0 ? 'Joint (14.95%)' : 'Individual (85.05%)'}</text>`
    }
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 198" role="img" aria-label="OpenIntro Lending Club 贷款住房构成标准化柱状图与马赛克图">
      ${rects}
      <g font-size="11" fill="#334155">
        <rect x="65" y="4" width="12" height="12" rx="2" fill="${colors[0]}"/><text x="82" y="14">租房 Rent</text>
        <rect x="175" y="4" width="12" height="12" rx="2" fill="${colors[1]}"/><text x="192" y="14">有房贷 Mortgage</text>
        <rect x="315" y="4" width="12" height="12" rx="2" fill="${colors[2]}"/><text x="332" y="14">全款自有 Own</text>
      </g>
    </svg>`

    host.append(
      makeMetrics([
        ['行比例 P(房贷 | Joint)', pct(sum.rowProps[0][1], 1), 'accent'],
        ['行比例 P(房贷 | Individual)', pct(sum.rowProps[1][1], 1)],
        ['列比例 P(Joint | 房贷)', pct(sum.colProps[0][1], 1), 'warn'],
        ['两行有房贷比例差', '+' + pct(sum.rowProps[0][1] - sum.rowProps[1][1], 1), 'accent']
      ]),
      tblWrap,
      svgBox,
      el('p', {
        className: 'lab-note',
        text: tableMode === 'col'
          ? '留意高亮单元格 (Joint, Mortgage)：按行看高达 63.5%（大多数联合申请者背房贷），按列看仅 19.8%（因为个人申请总数占全体 85%，体量远大于联合申请）！切忌混用行比例与列比例！'
          : chartMode === 'mosaic'
            ? '马赛克图同时保留两个维度：列宽直接呈现 Individual（85.05%）远多于 Joint（14.95%），而列内纵高清晰凸显 Joint 组的有房贷比例（63.5%）大幅高于 Individual 组（45.1%）！'
            : '100% 标准化条形图把两组高度拉齐，让比例差（63.5% vs 45.1%）一目了然，但隐藏了两组样本量 1,495 vs 8,505 的悬殊体量。'
      })
    )
  }
  root.append(host)
  render()
}

// B2-3 (stat-06): OpenIntro Ch. 6 Seven-Principle Redesign Studio + Tufte Lie Factor Baseline Lab
function mountExploreViz(root) {
  let mode = 'redesign' // 'redesign' | 'lie'
  let pSimple = true, pSort = true, pHoriz = true, pHighlight = true, pStory = true
  let baseline = 90
  const cities = [
    { name: '成都研发中心', val: 48, top: false },
    { name: '上海华东大区', val: 94, top: true },
    { name: '武汉中部枢纽', val: 36, top: false },
    { name: '深圳华南大区', val: 72, top: false },
    { name: '北京华北大区', val: 68, top: false },
    { name: '西安西北分部', val: 29, top: false }
  ]
  const rainbow = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['redesign', '模式 A · OpenIntro §6.1 七原则改图工坊'],
        ['lie', '模式 B · Tufte 谎言因子与截断纵轴陷阱']
      ], mode, m => { mode = m; render() }),
      makeBrief('explore-viz', mode)
    )

    if (mode === 'redesign') {
      const checks = [
        ['§6.1.1 精简网格与冗余边框', pSimple, v => { pSimple = v }],
        ['§6.1.4 按数值降序排列', pSort, v => { pSort = v }],
        ['§6.1.5 改用水平易读标签', pHoriz, v => { pHoriz = v }],
        ['§6.1.2/7 灰底 + 重点高亮色', pHighlight, v => { pHighlight = v }],
        ['§6.1.3 结论驱动叙事标题', pStory, v => { pStory = v }]
      ]
      const controls = el('div', { className: 'lab-controls' })
      for (const [labelText, val, setter] of checks) {
        const w = el('label', { className: 'lab-check' })
        const cb = el('input', { type: 'checkbox' })
        cb.checked = val
        cb.onchange = () => { setter(cb.checked); render() }
        w.append(cb, document.createTextNode(labelText))
        controls.append(w)
      }
      const list = pSort ? [...cities].sort((a, b) => b.val - a.val) : cities
      const titleText = pStory ? '上海大区以 94 万领跑全国，达末尾分部的 3.2 倍' : '图 1：区域与销售额关系图'
      const score = [pSimple, pSort, pHoriz, pHighlight, pStory].filter(Boolean).length

      const svgBox = el('div', { className: 'lab-svg-box' })
      if (pHoriz) {
        const grid = pSimple
          ? ''
          : '<rect x="115" y="34" width="380" height="156" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>' +
            [0, 20, 40, 60, 80, 100].map(g => `<line x1="${115 + g * 3.8}" y1="34" x2="${115 + g * 3.8}" y2="190" stroke="#94a3b8" stroke-width="1"/>`).join('')
        const bars = list.map((c, i) => {
          const y = 42 + i * 24
          const w = (c.val / 100) * 370
          const fill = pHighlight ? (c.top ? '#2563eb' : '#cbd5e1') : rainbow[i % rainbow.length]
          const txtFill = pHighlight && c.top ? '#1e40af' : '#334155'
          return `<text x="108" y="${y + 13}" text-anchor="end" font-size="11" font-weight="${c.top && pHighlight ? '700' : '400'}" fill="${txtFill}">${c.name}</text>
            <rect x="115" y="${y}" width="${w}" height="18" rx="3" fill="${fill}"/>
            <text x="${120 + w}" y="${y + 13}" font-size="11" font-weight="700" fill="${txtFill}">${c.val}万</text>`
        }).join('')
        svgBox.innerHTML = `<svg viewBox="0 0 540 202" role="img" aria-label="水平优化条形图预览">
          <text x="18" y="20" font-size="13" font-weight="700" fill="#0f172a">${titleText}</text>
          ${grid}${bars}
        </svg>`
      } else {
        const grid = pSimple
          ? '<line x1="40" y1="150" x2="510" y2="150" stroke="#64748b"/>'
          : '<rect x="40" y="36" width="470" height="114" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>' +
            [0, 25, 50, 75, 100].map(g => `<line x1="40" y1="${150 - g * 1.1}" x2="510" y2="${150 - g * 1.1}" stroke="#64748b" stroke-width="1"/>`).join('')
        const bars = list.map((c, i) => {
          const x = 62 + i * 74
          const h = (c.val / 100) * 108
          const fill = pHighlight ? (c.top ? '#2563eb' : '#cbd5e1') : rainbow[i % rainbow.length]
          return `<rect x="${x}" y="${150 - h}" width="42" height="${h}" rx="2" fill="${fill}"/>
            <text x="${x + 21}" y="${145 - h}" text-anchor="middle" font-size="10.5" fill="#1e293b">${c.val}</text>
            <text x="${x + 21}" y="164" text-anchor="end" font-size="10" fill="#475569" transform="rotate(-32 ${x + 21} 164)">${c.name}</text>`
        }).join('')
        svgBox.innerHTML = `<svg viewBox="0 0 540 205" role="img" aria-label="竖直条形图预览">
          <text x="18" y="20" font-size="13" font-weight="700" fill="#0f172a">${titleText}</text>
          ${grid}${bars}
        </svg>`
      }

      host.append(
        controls,
        makeMetrics([
          ['已应用传播原则数', `${score} / 5 项`, score === 5 ? 'accent' : 'warn'],
          ['当前数据墨水清晰度', score >= 4 ? '出版级清晰' : score >= 2 ? '仍存视觉噪音' : '高噪音待重构'],
          ['色盲友好性', pHighlight ? '✓ 蓝灰安全色板' : '✗ 彩虹色冲突', pHighlight ? 'accent' : 'warn']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '试着逐个取消上方复选框，立刻退化回充满彩虹色、斜排标签和粗灰背景的“糟糕原图”；再逐项勾回，体验 OpenIntro Ch. 6 零代码数据重构的沟通威力！' })
      )
      return
    }

    const v1 = 92, v2 = 96
    const lf = tufteLieFactor(v1, v2, baseline)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('右侧截断图纵轴起点（基线）', baseline, 0, 90, 5, '', v => { baseline = v; render() })
    )
    const hHonest1 = (v1 / 100) * 102
    const hHonest2 = (v2 / 100) * 102
    const span = 100 - baseline
    const hTrunc1 = ((v1 - baseline) / span) * 102
    const hTrunc2 = ((v2 - baseline) / span) * 102
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 192" role="img" aria-label="诚实零基线柱状图与截断纵轴夸大柱状图对比">
      <rect x="14" y="10" width="244" height="172" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="136" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">诚实零基线（从 0 起）</text>
      <line x1="48" y1="164" x2="232" y2="164" stroke="#64748b"/>
      <rect x="78" y="${164 - hHonest1}" width="44" height="${hHonest1}" rx="3" fill="#93c5fd"/>
      <rect x="152" y="${164 - hHonest2}" width="44" height="${hHonest2}" rx="3" fill="#2563eb"/>
      <text x="100" y="${158 - hHonest1}" text-anchor="middle" font-size="11" fill="#1e3a8a">92</text>
      <text x="174" y="${158 - hHonest2}" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">96</text>
      <text x="38" y="167" font-size="10" fill="#475569">0</text>

      <rect x="282" y="10" width="244" height="172" rx="10" fill="#fff7ed" stroke="${lf.lieFactor > 1.05 ? '#ea580c' : '#cbd5e1'}"/>
      <text x="404" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#c2410c">截断纵轴（从 ${baseline} 起）</text>
      <line x1="316" y1="164" x2="500" y2="164" stroke="#64748b"/>
      <rect x="346" y="${164 - hTrunc1}" width="44" height="${hTrunc1}" rx="3" fill="#fdba74"/>
      <rect x="420" y="${164 - hTrunc2}" width="44" height="${hTrunc2}" rx="3" fill="#ea580c"/>
      <text x="368" y="${158 - hTrunc1}" text-anchor="middle" font-size="11" fill="#9a3412">92</text>
      <text x="442" y="${158 - hTrunc2}" text-anchor="middle" font-size="11" font-weight="700" fill="#9a3412">96</text>
      <text x="308" y="167" text-anchor="end" font-size="10" fill="#9a3412">${baseline}</text>
    </svg>`
    host.append(
      controls,
      makeMetrics([
        ['真实相对增长 (92→96)', '+' + pct(lf.actualRelChange, 2)],
        ['右侧视觉柱高增长', '+' + pct(lf.visualRelChange, 1), lf.lieFactor > 1.05 ? 'warn' : 'accent'],
        ['Tufte 谎言因子', lf.lieFactor.toFixed(1) + '×', lf.lieFactor > 1.05 ? 'warn' : 'accent']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: `当把纵轴起点拖到 90 时，原本仅 +4.35% 的微小涨幅在柱高上被吹成了 +200%（视觉整整高出 3 倍，Tufte 谎言因子高达 46.0×）！条形图以长度编码数值，原则上必须保留 0 基线。` })
    )
  }
  root.append(host)
  render()
}

// B2-4 (logic-06): TFL Recursive Grammar & Main Logical Operator Inspector
function mountTflSyntax(root) {
  const presets = [
    '¬(A ∧ ¬B)',
    '(A → B) ∧ C',
    '¬A ∨ B',
    '¬((A ∧ ¬B) ↔ (C ∨ D))',
    'A ∧ B ∨ C',
    '(¬A) → B'
  ]
  let expr = presets[0]
  const host = el('div')

  function render() {
    const res = inspectTflSyntax(expr)
    const presetBar = el('div', { className: 'lab-actions' })
    for (const p of presets) {
      const b = el('button', { type: 'button', text: p, 'aria-pressed': String(p === expr) })
      b.onclick = () => { expr = p; render() }
      presetBar.append(b)
    }

    const inputRow = el('div', { className: 'lab-actions' })
    const inp = el('input', {
      type: 'text',
      className: 'lab-tfl-input',
      value: expr,
      'aria-label': '输入要诊断的 TFL 表达式',
      placeholder: '输入 TFL 表达式，如 ¬(A ∧ B) → C'
    })
    inp.oninput = () => { expr = inp.value; updateResult() }
    inputRow.append(inp)

    const symBar = el('div', { className: 'lab-actions' })
    for (const sym of ['¬', '∧', '∨', '→', '↔', '(', ')']) {
      const b = el('button', { type: 'button', text: sym })
      b.onclick = () => {
        expr += sym
        inp.value = expr
        updateResult()
      }
      symBar.append(b)
    }

    const outBox = el('div')
    function updateResult() {
      const r = inspectTflSyntax(expr)
      outBox.replaceChildren(
        makeMetrics([
          ['合式语法判定', r.wellFormed ? '✓ 合式 TFL 语句' : '✗ 非法表达式', r.wellFormed ? 'accent' : 'warn'],
          ['主逻辑算子', r.wellFormed ? r.mainOperator : '无'],
          ['联结词 / 原子句数', r.wellFormed ? `${r.connectiveCount} 个 / ${r.atomCount} 个` : '—']
        ])
      )
      if (!r.wellFormed) {
        outBox.append(el('p', { className: 'lab-note q-fail', text: '语法错误诊断：' + r.reason }))
      } else {
        const subDesc = r.rightSub
          ? `直接左子句：${r.leftSub}　｜　直接右子句：${r.rightSub}`
          : r.leftSub
            ? `直接作用子句：${r.leftSub}`
            : '基础条款生成的原子句，无直接子句。'
        outBox.append(el('p', { className: 'lab-note q-pass', text: subDesc }))
        if (r.steps.length) {
          const ol = el('ol', { className: 'lab-note' })
          r.steps.forEach(st => ol.append(el('li', { text: st })))
          outBox.append(ol)
        }
      }
    }

    host.replaceChildren(
      el('p', { className: 'lab-note', text: '点击下方经典预设（前 4 个合式，后 2 个为经典违规案例）或自由编辑公式，实时查验 forall x 第 6 章递归语法与主逻辑算子：' }),
      presetBar,
      inputRow,
      symBar,
      outBox
    )
    updateResult()
  }
  root.append(host)
  render()
}

// B2-5 (logic-07): Interactive Scope Ambiguity Truth Table Comparator
function mountAmbiguity(root) {
  let pairId = 'menu' // 'menu' | 'cond-chain' | 'neg-conj'
  const host = el('div')

  function render() {
    const res = compareScopePair(pairId)
    host.replaceChildren(
      makeTabs([
        ['menu', '菜单歧义：(C∧I)∨P vs C∧(I∨P)'],
        ['cond-chain', '条件链：(A→B)→C vs A→(B→C)'],
        ['neg-conj', '否定作用域：¬(S∧D) vs ¬S∧¬D']
      ], pairId, id => { pairId = id; render() }),
      makeBrief('ambiguity', pairId),
      makeMetrics([
        ['真值表总行数', res.rows.length + ' 行'],
        ['真值相反的分叉行数', res.diffCount + ' 行', 'warn'],
        ['逻辑等价性判定', '不等价（括号改变真值！）', 'warn']
      ])
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    const tbl = el('table')
    const headCols = [...res.vars.map(v => `<th>${v}</th>`), `<th>${res.leftLabel}</th>`, `<th>${res.rightLabel}</th>`, '<th>对比</th>'].join('')
    const bodyRows = res.rows.map(r => {
      const cls = r.differs ? ' class="hi-denom"' : ''
      const atoms = r.vals.map(v => `<td>${v ? 'T' : 'F'}</td>`).join('')
      return `<tr${cls}>${atoms}<td><strong>${r.left ? 'T' : 'F'}</strong></td><td><strong>${r.right ? 'T' : 'F'}</strong></td><td class="${r.differs ? 'q-fail' : ''}">${r.differs ? '⚡ 真值相反！' : '相同'}</td></tr>`
    }).join('')
    tbl.innerHTML = `<thead><tr>${headCols}</tr></thead><tbody>${bodyRows}</tbody>`
    tblWrap.append(tbl)
    host.append(
      tblWrap,
      el('p', { className: 'lab-note', text: '高亮行清晰展示：在完全相同的原子事实下，仅仅改变一对括号的位置，整句话就会由真变假或由假变真！这就是 forall x 第 7 章坚持用括号根除作用域歧义的原因。' })
    )
  }
  root.append(host)
  render()
}

// B2-6 (logic-08): Use vs. Mention & Object-Language vs. Metalanguage Classifier
function mountUseMention(root) {
  const cases = [
    { text: '“猫”由 11 画组成。', mode: 'mention', truth: true, explain: '主语带引号提及汉字“猫”本身，且“猫”确有 11 画 → 提及，为真！' },
    { text: '猫由 11 画组成。', mode: 'use', truth: false, explain: '未加引号使用“猫”指称活体动物，动物没有笔画 → 使用，为假！' },
    { text: '“北京”位于华北平原。', mode: 'mention', truth: false, explain: '引号提及词串“北京”，两个汉字不会躺在华北平原上 → 提及，为假！' },
    { text: '“A ∨ ¬A” 是一条 TFL 重言式。', mode: 'mention', truth: true, explain: '元语言加引号提及对象语言公式“A ∨ ¬A”，并正确陈述其语义属性 → 提及，为真！' },
    { text: '2 + 2 = 4。', mode: 'use', truth: true, explain: '正常使用数字与运算符号陈述算术事实 → 使用，为真！' },
    { text: '“2 + 2” 包含 3 个符号。', mode: 'mention', truth: true, explain: '引号提及字符串“2 + 2”（2、+、2 共 3 个符号）→ 提及，为真！' }
  ]
  const symbols = [
    { sym: 'A, B, C₁', layer: '对象语言（TFL）', ok: true, note: 'TFL 原子句字母，直接用于书写具体对象语言命题。' },
    { sym: '¬, ∧, ∨, →, ↔', layer: '对象语言（TFL）', ok: true, note: 'TFL 五大真值函项联结词。' },
    { sym: '𝒜, ℬ, 𝒞', layer: '元语言（元变量）', ok: true, note: '站在 TFL 外部指代“任意一条简单或复合 TFL 语句”，不在 TFL 字母表内！' },
    { sym: '⊨, ⊢', layer: '元语言（评价关系）', ok: true, note: '语义蕴涵与语法推导符号，描述语句集之间的元逻辑关系。' },
    { sym: '((A ⊨ B) → C)', layer: '✗ 非法跨层混写', ok: false, note: '严禁把元语言符号 ⊨ 放进 TFL 括号内部与 → 拼接！' }
  ]
  let tab = 'quiz'
  let idx = 0
  let picked = null
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['quiz', '模式 A · 使用 vs 提及真假快诊'],
        ['layers', '模式 B · 对象语言 vs 元语言分层表']
      ], tab, t => { tab = t; render() }),
      makeBrief('use-mention', tab)
    )
    if (tab === 'quiz') {
      const c = cases[idx]
      const nav = el('div', { className: 'lab-actions' })
      cases.forEach((_, i) => {
        const b = el('button', { type: 'button', text: `例句 ${i + 1}`, 'aria-pressed': String(i === idx) })
        b.onclick = () => { idx = i; picked = null; render() }
        nav.append(b)
      })
      const quoteBox = el('p', { className: 'proof-task', text: `待检语句：${c.text}` })
      const choices = [
        ['mention-T', '提及（加引号指符号）且 整句为真'],
        ['mention-F', '提及（加引号指符号）且 整句为假'],
        ['use-T', '使用（指现实对象）且 整句为真'],
        ['use-F', '使用（指现实对象）且 整句为假']
      ]
      const answerKey = `${c.mode}-${c.truth ? 'T' : 'F'}`
      const actBar = el('div', { className: 'lab-actions' })
      for (const [k, labelText] of choices) {
        const b = el('button', { type: 'button', text: labelText, 'aria-pressed': String(picked === k) })
        b.onclick = () => { picked = k; render() }
        actBar.append(b)
      }
      host.append(nav, quoteBox, actBar)
      if (picked) {
        const ok = picked === answerKey
        host.append(el('p', {
          className: 'lab-note ' + (ok ? 'q-pass' : 'q-fail'),
          text: (ok ? '✓ 精准判定！' : '✗ 再核对一下引号与谓词属性：') + c.explain
        }))
      }
      return
    }

    const tblWrap = el('div', { className: 'table-wrapper' })
    const rows = symbols.map(s => `<tr><td><code>${s.sym}</code></td><td class="${s.ok ? 'q-pass' : 'q-fail'}"><strong>${s.layer}</strong></td><td>${s.note}</td></tr>`).join('')
    tblWrap.innerHTML = `<table><thead><tr><th>符号 / 表达</th><th>所属语言层级</th><th>规范说明</th></tr></thead><tbody>${rows}</tbody></table>`
    host.append(
      tblWrap,
      el('p', { className: 'lab-note', text: '把对象语言（数据/被研究公式）和元语言（规则/评价关系）严格分层，既能看懂花体元变量 𝒜, ℬ 的来历，也能看穿说谎者悖论与 SQL 注入的共同逻辑病因！' })
    )
  }
  root.append(host)
  render()
}

// B2-7 (logic-10): Truth-Functionality Counterexample Workbench
function mountTfConnectives(root) {
  const ops = [
    {
      id: 'nor',
      name: '既非 A，也非 B',
      tf: true,
      arity: 2,
      tfl: '¬(A ∨ B)',
      case1: { input: 'A = F, B = F', sentence: '既非“2+2=5”，也非“太阳从西边升起”', out: '真 (T)' },
      case2: { input: 'A = F, B = F', sentence: '任意其他两句假命题替换 A, B', out: '永远为真 (T)！' },
      note: '无论换成什么领域的句子，只要子句真值组合相同，整句真值必然唯一锁定——它是纯布尔真值函项！'
    },
    {
      id: 'necessarily',
      name: '必然有 A（模态）',
      tf: false,
      arity: 1,
      tfl: '非真值函项 → 模态逻辑 □A（Ch. 40）',
      case1: { input: 'A = T', sentence: '必然有“2 + 2 = 4”（数学必然真理）', out: '真 (T)' },
      case2: { input: 'A = T', sentence: '必然有“肖斯塔科维奇写了 15 首弦乐四重奏”（偶然事实）', out: '假 (F)！' },
      note: '两个子句输入完全相同（均为 T），套上“必然有……”后输出却分裂成一真一假 → 严格证伪其真值函项性！'
    },
    {
      id: 'because',
      name: 'A，因为 B（因果）',
      tf: false,
      arity: 2,
      tfl: '非真值函项 → 统计因果 DAG',
      case1: { input: 'A = T, B = T', sentence: '“路面湿滑”，因为“刚才下了一场大雨”', out: '真 (T)' },
      case2: { input: 'A = T, B = T', sentence: '“2 + 2 = 4”，因为“刚才下了一场大雨”', out: '假 (F)！' },
      note: '相同真值输入 (T, T) 得出相反输出 T 与 F！“因为”依赖物理/因果机制，无法仅凭真值表判定。'
    },
    {
      id: 'believes',
      name: '小红相信 A（认知）',
      tf: false,
      arity: 1,
      tfl: '非真值函项 → 认知逻辑',
      case1: { input: 'A = T', sentence: '小红相信“1 + 1 = 2”', out: '真 (T)' },
      case2: { input: 'A = T', sentence: '小红相信“第 1000 个素数是 7919”', out: '假 (F)！' },
      note: '哪怕两个命题本身都千真万确，认知主体未必同时相信它们——信念语境打破了外延替换律！'
    },
    {
      id: 'before',
      name: 'A 在 B 之前发生（时态）',
      tf: false,
      arity: 2,
      tfl: '非真值函项 → 时态逻辑',
      case1: { input: 'A = T, B = T', sentence: '“牛顿出生”在“爱因斯坦出生”之前发生', out: '真 (T)' },
      case2: { input: 'A = T, B = T', sentence: '“爱因斯坦出生”在“牛顿出生”之前发生', out: '假 (F)！' },
      note: '两句历史事实全真，互换顺序却瞬间由真翻假——时序信息丢失在单纯的 T/F 投影之外！'
    }
  ]
  let cur = ops[1].id
  const host = el('div')

  function render() {
    const op = ops.find(x => x.id === cur) || ops[0]
    host.replaceChildren(
      makeTabs(ops.map(o => [o.id, o.name]), cur, id => { cur = id; render() }),
      makeMetrics([
        ['真值函项性判定', op.tf ? '✓ 是真值函项' : '✗ 非真值函项', op.tf ? 'accent' : 'warn'],
        ['形式化归属', op.tfl]
      ])
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 132" role="img" aria-label="真值函项映射检验图">
      <rect x="24" y="42" width="128" height="48" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <text x="88" y="63" text-anchor="middle" font-size="11" fill="#1e3a8a" font-weight="700">相同子句真值输入</text>
      <text x="88" y="80" text-anchor="middle" font-size="12" fill="#1e40af" font-weight="700">${op.case1.input}</text>
      <line x1="152" y1="58" x2="292" y2="34" stroke="${op.tf ? '#047857' : '#ea580c'}" stroke-width="2.2"/>
      <line x1="152" y1="74" x2="292" y2="98" stroke="${op.tf ? '#047857' : '#ea580c'}" stroke-width="2.2"/>
      <rect x="292" y="14" width="224" height="42" rx="8" fill="#ecfdf5" stroke="#047857" stroke-width="1.5"/>
      <text x="404" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#065f46">例 1 输出：${op.case1.out}</text>
      <text x="404" y="48" text-anchor="middle" font-size="10" fill="#047857">符合原句真值</text>
      <rect x="292" y="76" width="224" height="42" rx="8" fill="${op.tf ? '#ecfdf5' : '#fef2f2'}" stroke="${op.tf ? '#047857' : '#dc2626'}" stroke-width="1.5"/>
      <text x="404" y="94" text-anchor="middle" font-size="11" font-weight="700" fill="${op.tf ? '#065f46' : '#b91c1c'}">例 2 输出：${op.case2.out}</text>
      <text x="404" y="110" text-anchor="middle" font-size="10" fill="${op.tf ? '#047857' : '#991b1b'}">${op.tf ? '✓ 单值函数，绝不分裂' : '✗ 一输入配双输出，非函数！'}</text>
    </svg>`
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>实例</th><th>子句真值输入</th><th>具体自然语言句子</th><th>整句真值</th></tr></thead>
      <tbody>
        <tr><th>实例 1</th><td>${op.case1.input}</td><td>${op.case1.sentence}</td><td class="q-pass"><strong>${op.case1.out}</strong></td></tr>
        <tr><th>实例 2</th><td>${op.case2.input}</td><td>${op.case2.sentence}</td><td class="${op.tf ? 'q-pass' : 'q-fail'}"><strong>${op.case2.out}</strong></td></tr>
      </tbody></table>`
    host.append(svgBox, tblWrap, el('p', { className: 'lab-note', text: op.note }))
  }
  root.append(host)
  render()
}

// B2-8 (dec-04): Risk Paradoxes — St. Petersburg (EV vs Bernoulli Log-EU), Allais Independence & Ellsberg Ambiguity
function mountRiskParadoxes(root) {
  let mode = 'stp' // 'stp' | 'allais' | 'ellsberg'
  let maxFlips = 20, wealth = 10
  let pick1 = 'A', pick2 = 'D', hideCommon = false
  let ePick1 = 'f1', ePick2 = 'f4', hypBlack = 25
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['stp', '圣彼得堡悖论（§4.6）'],
        ['allais', '阿莱悖论（§4.4）'],
        ['ellsberg', '埃尔斯伯格悖论（§4.5）']
      ], mode, m => { mode = m; render() }),
      makeBrief('risk-paradoxes', mode)
    )

    if (mode === 'stp') {
      const m = stPetersburgMetrics(maxFlips, wealth)
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('赌局封顶最大轮数 N', maxFlips, 1, 30, 1, ' 轮', v => { maxFlips = v; render() }),
        makeSlider('玩家初始财富 W', wealth, 1, 1000, 10, ' 元', v => { wealth = v; render() })
      )
      const maxY = 32
      const evPts = Array.from({ length: 30 }, (_, i) => {
        const k = i + 1
        return `${44 + (k / 30) * 468},${152 - (k / maxY) * 124}`
      }).join(' ')
      const cePts = Array.from({ length: 30 }, (_, i) => {
        const k = i + 1
        const ce = Math.min(maxY, stPetersburgMetrics(k, wealth).ceFairPrice)
        return `${44 + (k / 30) * 468},${152 - (ce / maxY) * 124}`
      }).join(' ')
      const cx = 44 + (maxFlips / 30) * 468
      const cyEv = 152 - (m.ev / maxY) * 124
      const cyCe = 152 - (Math.min(maxY, m.ceFairPrice) / maxY) * 124
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 182" role="img" aria-label="圣彼得堡赌局期望货币值线性发散与伯努利对数效用确定性等价收敛对比">
        <path d="M44 22V152H516" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <polyline points="${evPts}" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="6 3"/>
        <polyline points="${cePts}" fill="none" stroke="#2563eb" stroke-width="3"/>
        <circle cx="${cx}" cy="${cyEv}" r="5" fill="#ea580c"/>
        <circle cx="${cx}" cy="${cyCe}" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
        <g font-size="11" fill="#475569">
          <text x="10" y="30">32元</text><text x="10" y="92">16元</text><text x="18" y="155">0元</text>
          <text x="44" y="169">N=1</text><text x="270" y="169" text-anchor="middle">封顶轮数 N</text><text x="496" y="169">N=30</text>
          <line x1="296" y1="14" x2="318" y2="14" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="5 3"/><text x="324" y="18" font-size="10.5" fill="#c2410c">期望货币 EV = N（发散→∞）</text>
          <line x1="48" y1="14" x2="70" y2="14" stroke="#2563eb" stroke-width="3"/><text x="76" y="18" font-size="10.5" fill="#1e40af">对数效用确定性等价 CE（收敛！）</text>
        </g>
      </svg>`
      host.append(
        controls,
        makeMetrics([
          ['截断期望货币值 EV', m.ev.toFixed(1) + ' 元', 'warn'],
          ['对数效用公平入场费 CE', m.ceFairPrice.toFixed(2) + ' 元', 'accent'],
          ['单轮最大可能奖金 2ᴺ', Math.pow(2, maxFlips).toLocaleString() + ' 元']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: `每多放宽 1 轮，期望货币值 EV 稳步 +1 元直奔无穷大；而按伯努利对数效用 u(w)=ln(w)，哪怕封顶拉到 30 轮（最高奖 10 亿元），初始财富 ${wealth} 元的玩家最高仅愿出价 ${stPetersburgMetrics(30, wealth).ceFairPrice.toFixed(2)} 元！` })
      )
      return
    }

    if (mode === 'allais') {
      const consistent = (pick1 === 'A' && pick2 === 'C') || (pick1 === 'B' && pick2 === 'D')
      const bar1 = makeTabs([['A', '第一组选 A：100% 稳拿 100 万'], ['B', '第一组选 B：10% 拿 500 万 + 89% 拿 100 万 + 1% 得 0']], pick1, v => { pick1 = v; render() })
      const bar2 = makeTabs([['C', '第二组选 C：11% 拿 100 万 + 89% 得 0'], ['D', '第二组选 D：10% 拿 500 万 + 90% 得 0']], pick2, v => { pick2 = v; render() })
      const chkWrap = el('label', { className: 'lab-check' })
      const chk = el('input', { type: 'checkbox' })
      chk.checked = hideCommon
      chk.onchange = () => { hideCommon = chk.checked; render() }
      chkWrap.append(chk, document.createTextNode('遮住两对彩票中完全相同的公共 89 张票（12–100 号），透视独立性公理！'))
      const commonCls = hideCommon ? ' class="lab-muted-strike"' : ''
      const tblWrap = el('div', { className: 'table-wrapper' })
      tblWrap.innerHTML = `<table>
        <thead><tr><th>选项</th><th>1 号票 (1%)</th><th>2–11 号票 (10%)</th><th${commonCls}>12–100 号票 (89% 公共项)</th></tr></thead>
        <tbody>
          <tr class="${pick1 === 'A' ? 'hi-denom' : ''}"><th>A</th><td>100 万</td><td>100 万</td><td${commonCls}>100 万</td></tr>
          <tr class="${pick1 === 'B' ? 'hi-denom' : ''}"><th>B</th><td>0 元</td><td>500 万</td><td${commonCls}>100 万</td></tr>
          <tr class="${pick2 === 'C' ? 'hi-denom' : ''}"><th>C</th><td>100 万</td><td>100 万</td><td${commonCls}>0 元</td></tr>
          <tr class="${pick2 === 'D' ? 'hi-denom' : ''}"><th>D</th><td>0 元</td><td>500 万</td><td${commonCls}>0 元</td></tr>
        </tbody>
      </table>`
      host.append(
        bar1, bar2, chkWrap,
        makeMetrics([
          ['你的选择组合', `${pick1} 与 ${pick2}`],
          ['期望效用独立性公理体检', consistent ? '✓ 自洽（符合独立性公理）' : '✗ 阿莱矛盾（击碎独立性公理！）', consistent ? 'accent' : 'warn']
        ]),
        tblWrap,
        el('p', {
          className: 'lab-note',
          text: consistent
            ? `你的选择 (${pick1}, ${pick2}) 严格遵守 vNM 独立性公理！勾选上方复选框遮掉公共 89% 列可见：决定胜负的 1–11 号列里，A≡C 且 B≡D！`
            : `你刚刚复现了著名的阿莱悖论 (${pick1}, ${pick2})！无论效用函数 u(x) 长什么样，EU(A)−EU(B) 与 EU(C)−EU(D) 恒等于 0.11·u(1M) − 0.10·u(5M) − 0.01·u(0)——勾上上方复选框遮住 12–100 号列，矛盾瞬间暴露！`
        })
      )
      return
    }

    const eConsistent = (ePick1 === 'f1' && ePick2 === 'f3') || (ePick1 === 'f2' && ePick2 === 'f4')
    const pR = 30 / 90
    const pB = hypBlack / 90
    const pY = (60 - hypBlack) / 90
    const bar1 = makeTabs([['f1', '第一局选 f₁：押红（已知 30/90 = 33.3%）'], ['f2', '第一局选 f₂：押黑（未知 0–66.7%）']], ePick1, v => { ePick1 = v; render() })
    const bar2 = makeTabs([['f3', '第二局选 f₃：押红或黄（未知 33.3–100%）'], ['f4', '第二局选 f₄：押黑或黄（已知 60/90 = 66.7%）']], ePick2, v => { ePick2 = v; render() })
    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('假设罐内黑球数 B（则黄球数 Y = 60 − B）', hypBlack, 0, 60, 1, ' 个', v => { hypBlack = v; render() }))
    const pref1Ok = ePick1 === 'f1' ? pR > pB : pB > pR
    const pref2Ok = ePick2 === 'f3' ? (pR + pY) > (pB + pY) : (pB + pY) > (pR + pY)
    host.append(
      bar1, bar2, controls,
      makeMetrics([
        ['当前假设配比 (红 / 黑 / 黄)', `30 / ${hypBlack} / ${60 - hypBlack}`],
        ['主观概率体系检验', eConsistent ? '✓ 存在合法主观概率' : '✗ 绝无单一概率可解释！', eConsistent ? 'accent' : 'warn'],
        ['当前 B 是否同时满足两选', pref1Ok && pref2Ok ? '✓ 满足' : '✗ 无法同时满足', pref1Ok && pref2Ok ? 'accent' : 'warn']
      ]),
      el('p', {
        className: 'lab-note',
        text: eConsistent
          ? `你的选择 (${ePick1}, ${ePick2}) 满足 Savage 确定事件原则：拖动滑块调整黑球数 B，当 ${ePick1 === 'f1' ? 'B < 30' : 'B > 30'} 时可同时解释你的两项选择。`
          : `典型的模糊厌恶（${ePick1} 与 ${ePick2}）！你试着左右拉满黑球滑块 B ∈ [0, 60]：第一选要求 ${ePick1 === 'f1' ? 'B < 30' : 'B > 30'}，第二选消去公共黄球 Y 后却要求 ${ePick2 === 'f4' ? 'B > 30' : 'B < 30'}——没有任何黑球数能同时满足！`
      })
    )
  }
  root.append(host)
  render()
}

// ==================== Batch 3 Tailored Interactive Labs (Probability & Statistics) ====================

// B3-1 (prob-09): Multiple Continuous RVs — 2D Uniform Geometry & Buffon's Needle Monte Carlo
function mountBuffonJoint(root) {
  let mode = 'geom' // 'geom' | 'buffon'
  let cVal = 1.0
  let L = 0.8, D = 1.0, simRes = null
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['geom', '模式 A · 二维连续联合概率 P(X + Y ≤ c)'],
        ['buffon', '模式 B · 布丰投针实验（用概率估算 π）']
      ], mode, m => { mode = m; render() }),
      makeBrief('buffon-joint', mode)
    )
    if (mode === 'geom') {
      const prob = cVal <= 1 ? 0.5 * cVal * cVal : 1 - 0.5 * Math.pow(2 - cVal, 2)
      const controls = el('div', { className: 'lab-controls' })
      controls.append(makeSlider('阈值 c（单位正方形上 X+Y ≤ c）', cVal, 0.2, 1.9, 0.1, '', v => { cVal = Number(v.toFixed(1)); render() }))
      const sx = x => 170 + x * 160
      const sy = y => 175 - y * 150
      const poly = cVal <= 1
        ? `${sx(0)},${sy(0)} ${sx(cVal)},${sy(0)} ${sx(0)},${sy(cVal)}`
        : `${sx(0)},${sy(0)} ${sx(1)},${sy(0)} ${sx(1)},${sy(cVal - 1)} ${sx(cVal - 1)},${sy(1)} ${sx(0)},${sy(1)}`
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 500 198" role="img" aria-label="单位正方形二维均匀联合概率区域">
        <rect x="${sx(0)}" y="${sy(1)}" width="160" height="150" fill="#f1f5f9" stroke="#475569" stroke-width="1.8"/>
        <polygon points="${poly}" fill="#60a5fa" opacity="0.55" stroke="#2563eb" stroke-width="2"/>
        <text x="${sx(0.5)}" y="192" text-anchor="middle" font-size="11" fill="#334155">X ∈ [0, 1]（底边）</text>
        <text x="158" y="${sy(0.5)}" text-anchor="end" font-size="11" fill="#334155">Y ∈ [0, 1]</text>
        <text x="${sx(0.5)}" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e40af">阴影面积 = P(X + Y ≤ ${cVal.toFixed(1)}) = ${pct(prob, 1)}</text>
      </svg>`
      host.append(
        controls,
        makeMetrics([
          [`联合事件 P(X + Y ≤ ${cVal.toFixed(1)})`, pct(prob, 2), 'accent'],
          ['分段解析式', cVal <= 1 ? 'c² / 2（左下三角形）' : '1 − (2−c)² / 2（扣去右上角）'],
          ['边缘密度 f_X(x), f_Y(y)', '恒为 1（在 [0, 1] 上独立均匀）']
        ]),
        svgBox,
        el('p', { className: 'lab-note', text: '二维连续随机变量的概率等于联合密度曲面下的体积；当 (X, Y) 在单位正方形均匀分布时，二重积分退化为阴影区域的平面面积！' })
      )
      return
    }
    const theo = buffonTheoreticalProb(L, D)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('针长 L', L, 0.2, 1.0, 0.1, '', v => { L = Number(v.toFixed(1)); simRes = null; render() }),
      makeSlider('平行线间距 D', D, 1.0, 2.0, 0.2, '', v => { D = Number(v.toFixed(1)); simRes = null; render() })
    )
    const act = el('div', { className: 'lab-actions' })
    const btn = el('button', { type: 'button', text: '随机投针 2,000 次估算 π' })
    btn.onclick = () => { simRes = simulateBuffon(L, D, 2000); render() }
    act.append(btn)
    host.append(
      controls, act,
      makeMetrics([
        ['理论相交概率 2L / (πD)', pct(theo, 2), 'accent'],
        ['模拟命中次数 / 总次数', simRes ? `${simRes.hits} / ${simRes.drops} (${pct(simRes.empProb, 2)})` : '点击上方按钮模拟'],
        ['由投针反推 π̂', simRes && Number.isFinite(simRes.piEst) ? simRes.piEst.toFixed(4) : '—', 'accent']
      ]),
      el('p', { className: 'lab-note', text: '布丰投针模型中，针中心距最近线距离 X ~ U(0, D/2) 与夹角 Θ ~ U(0, π/2) 相互独立，在二维矩形区域上积分区域 {X ≤ (L/2)sinΘ} 立刻导出 P = 2L / (πD)！' })
    )
  }
  root.append(host)
  render()
}

// B3-2 (prob-10): Derived Distributions & Continuous-Discrete Bayes Signal Detection
function mountDerivedDist(root) {
  let mode = 'transform' // 'transform' | 'bayes'
  let kind = 'square', aParam = 2.0
  let yObs = 0.5, sigma = 1.0, priorPct = 50
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['transform', '模式 A · 导出分布 Y = g(X)（CDF 两步法与雅可比）'],
        ['bayes', '模式 B · 连续观测贝叶斯信号检测 P(S=+1 | Y=y)']
      ], mode, m => { mode = m; render() }),
      makeBrief('derived-dist', mode)
    )
    if (mode === 'transform') {
      const sub = makeTabs([
        ['square', '非单调：Y = X² (X~U(−1,1))'],
        ['linear', '线性拉伸：Y = aX + 1 (X~U(0,1))'],
        ['lognormal', '指数单调：Y = eˣ (X~N(0,1))']
      ], kind, k => { kind = k; render() })
      const controls = el('div', { className: 'lab-controls' })
      if (kind === 'linear') {
        controls.append(makeSlider('缩放系数 a', aParam, 0.5, 4, 0.5, '', v => { aParam = v; render() }))
      }
      const xMax = kind === 'square' ? 1.1 : kind === 'linear' ? 5.5 : 5.0
      const yMax = kind === 'square' ? 3.2 : kind === 'linear' ? 2.2 : 0.8
      const pts = []
      for (let i = 1; i <= 120; i++) {
        const xv = (i / 120) * xMax
        const fv = Math.min(yMax, derivedTransformPdf(kind, xv, aParam))
        pts.push(`${44 + (xv / xMax) * 468},${152 - (fv / yMax) * 120}`)
      }
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="随机变量函数变换后的导出概率密度曲线">
        <path d="M44 24V152H516" fill="none" stroke="#64748b" stroke-width="1.5"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
        <text x="275" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">${kind === 'square' ? 'f_Y(y) = 1 / (2√y)，在 y→0⁺ 处陡峭发散但总面积仍严格等于 1！' : kind === 'linear' ? `f_Y(y) = 1/${aParam.toFixed(1)} = ${(1 / aParam).toFixed(2)}（支撑区间 [1, ${(1 + aParam).toFixed(1)}]）` : '对数正态密度 f_Y(y) = φ(ln y) / y（右偏长尾）'}</text>
        <text x="44" y="168" font-size="10.5" fill="#475569">0</text>
        <text x="506" y="168" text-anchor="end" font-size="10.5" fill="#475569">${xMax.toFixed(1)}</text>
      </svg>`
      host.append(sub, controls, svgBox, el('p', {
        className: 'lab-note',
        text: kind === 'square'
          ? '非单调变换黄金法则：必须先求 CDF F_Y(y) = P(−√y ≤ X ≤ √y) = √y（注意正负两支！），再对 y 求导得 f_Y(y) = 1/(2√y)。切忌直接套单调公式漏掉一半！'
          : kind === 'linear'
            ? '线性拉伸把区间拉宽 a 倍，为守住总概率面积为 1，密度高度自动压缩为原来的 1/|a|。'
            : '单调递增函数 Y = eˣ 满足雅可比公式 f_Y(y) = f_X(ln y) · |d(ln y)/dy| = φ(ln y)/y。'
      }))
      return
    }
    const post = gaussianSignalPosterior(yObs, priorPct / 100, sigma)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('连续观测值 y', yObs, -3, 3, 0.2, '', v => { yObs = Number(v.toFixed(1)); render() }),
      makeSlider('先验发送 +1 概率 P(S=+1)', priorPct, 10, 90, 5, '%', v => { priorPct = v; render() }),
      makeSlider('高斯信道噪声标准差 σ', sigma, 0.4, 2.5, 0.2, '', v => { sigma = Number(v.toFixed(1)); render() })
    )
    host.append(
      controls,
      makeMetrics([
        ['后验 P(S = +1 | Y = y)', pct(post, 2), 'accent'],
        ['后验 P(S = −1 | Y = y)', pct(1 - post, 2)],
        ['MAP 最优判决', post >= 0.5 ? '判定发送 S = +1' : '判定发送 S = −1', 'accent']
      ]),
      el('p', { className: 'lab-note', text: 'MIT 6.041SC Lecture 10 混合贝叶斯核心：尽管单点概率 P(Y=y)=0，但分子分母的 δ 同时消去后，条件密度 f_{Y|S}(y|s) 严格取代离散似然！' })
    )
  }
  root.append(host)
  render()
}

// B3-3 (prob-11): Convolution of Independent RVs & Correlation vs Independence
function mountConvolution(root) {
  let kind = 'uniform' // 'uniform' | 'exp'
  let lambda = 1.0
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['uniform', '独立均匀之和 U(0,1) + U(0,1)（三角分布）'],
        ['exp', '独立指数之和 Exp(λ) + Exp(λ)（Erlang-2）']
      ], kind, k => { kind = k; render() }),
      makeBrief('convolution', kind)
    )
    const controls = el('div', { className: 'lab-controls' })
    if (kind === 'exp') {
      controls.append(makeSlider('速率参数 λ', lambda, 0.5, 2.5, 0.25, '', v => { lambda = v; render() }))
    }
    const zMax = kind === 'uniform' ? 2.2 : 6 / lambda
    const yMax = kind === 'uniform' ? 1.15 : Math.max(0.5, lambda * 0.45)
    const pts = []
    for (let i = 0; i <= 120; i++) {
      const z = (i / 120) * zMax
      const fz = convolutionPdf(kind, z, lambda)
      pts.push(`${44 + (z / zMax) * 468},${152 - (fz / yMax) * 118}`)
    }
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="独立随机变量之和的卷积概率密度函数">
      <path d="M44 24V152H516" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="44,152 ${pts.join(' ')} 512,152" fill="#93c5fd" opacity="0.45"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
      <text x="275" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">卷积密度 f_Z(z) = ∫ f_X(x) f_Y(z − x) dx</text>
      <text x="44" y="168" font-size="10.5" fill="#475569">0</text>
      <text x="510" y="168" text-anchor="end" font-size="10.5" fill="#475569">z = ${zMax.toFixed(1)}</text>
    </svg>`
    host.append(
      controls,
      makeMetrics([
        ['期望 E[X + Y]', kind === 'uniform' ? '0.5 + 0.5 = 1.00' : (2 / lambda).toFixed(2), 'accent'],
        ['独立和方差 Var(X+Y)', kind === 'uniform' ? '1/12 + 1/12 = 1/6 ≈ 0.167' : (2 / (lambda * lambda)).toFixed(2)],
        ['零相关 ≠ 独立提醒', '若 X~U(−1,1), Y=X² → ρ = 0 但完全函数相依！', 'warn']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: kind === 'uniform' ? '两个平顶的 U(0,1) 卷积后立刻在中间 z=1 处鼓起尖峰（因为和等于 1 的配对最多），这正是中心极限定理趋向钟形曲线的第一步！' : '两个无记忆指数等待时间相加变成单峰右偏的 Erlang-2 密度 f_Z(z) = λ² z e^(−λz)，在 z = 1/λ 处达到峰值。' })
    )
  }
  root.append(host)
  render()
}

// B3-4 (prob-12): Law of Iterated Expectations (Adam) & Total Variance (Eve) for Compound Random Sum
function mountIteratedExp(root) {
  let meanN = 20, varN = 20, meanX = 50, varX = 400
  const host = el('div')

  function render() {
    const st = randomSumStats(meanN, varN, meanX, varX)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('随机客流期望 E[N]', meanN, 5, 50, 5, ' 人', v => { meanN = v; render() }),
      makeSlider('随机客流方差 Var(N)', varN, 0, 100, 5, '', v => { varN = v; render() }),
      makeSlider('单客消费期望 E[X]', meanX, 10, 100, 5, ' 元', v => { meanX = v; render() }),
      makeSlider('单客消费方差 Var(X)', varX, 0, 1600, 100, '', v => { varX = v; render() })
    )
    const wShare = st.varS > 0 ? st.withinVar / st.varS : 0
    const bShare = st.varS > 0 ? st.betweenVar / st.varS : 0
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 112" role="img" aria-label="夏娃定律总方差分解条形图">
      <text x="20" y="24" font-size="12" font-weight="700" fill="#1e3a8a">全方差分解（夏娃定律）：Var(S) = E[Var(S|N)] + Var(E[S|N]) = ${st.varS.toLocaleString()}</text>
      <rect x="20" y="40" width="500" height="30" rx="6" fill="#e2e8f0"/>
      <rect x="20" y="40" width="${500 * wShare}" height="30" rx="4" fill="#2563eb"/>
      <rect x="${20 + 500 * wShare}" y="40" width="${500 * bShare}" height="30" rx="4" fill="#ea580c"/>
      <text x="20" y="92" font-size="11.5" fill="#1e40af">■ 组内波动 E[N]Var(X) = ${st.withinVar.toLocaleString()} (${pct(wShare, 1)})</text>
      <text x="280" y="92" font-size="11.5" fill="#c2410c">■ 客流波动 Var(N)(E[X])² = ${st.betweenVar.toLocaleString()} (${pct(bShare, 1)})</text>
    </svg>`
    host.replaceChildren(
      controls,
      makeMetrics([
        ['总销售额期望 E[S] = E[N]E[X]', st.meanS.toLocaleString() + ' 元', 'accent'],
        ['总方差 Var(S)', st.varS.toLocaleString()],
        ['总标准差 SD(S)', st.sdS.toFixed(1) + ' 元', 'warn']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '试着把 Var(N) 拉到 0（固定人数）：橙色项消失，退化回常规固定求和方差 N·Var(X)；一旦人数 N 自身随机，橙色项 Var(N)(E[X])² 往往瞬间主导总风险！' })
    )
  }
  root.append(host)
  render()
}

// B3-5 (prob-13): Bernoulli Process — Pascal/Negative Binomial & Thinning/Merging
function mountBernoulliProc(root) {
  let pPct = 25, rTarget = 3, keepPct = 50
  const host = el('div')

  function render() {
    const p = pPct / 100
    const qKeep = keepPct / 100
    const maxK = Math.min(35, Math.max(15, Math.ceil(rTarget / p * 2.2)))
    const pts = []
    let maxPmf = 0.05
    for (let k = rTarget; k <= maxK; k++) {
      const pmf = negBinomPmf(k, rTarget, p)
      if (pmf > maxPmf) maxPmf = pmf
      pts.push({ k, pmf })
    }
    const slotW = 468 / Math.max(1, pts.length)
    const barW = Math.max(4, slotW - 3)
    const bars = pts.map((pt, i) => {
      const h = (pt.pmf / (maxPmf * 1.12)) * 116
      const x = 42 + i * slotW + 1.5
      return `<rect x="${x}" y="${148 - h}" width="${barW}" height="${h}" rx="2" fill="#2563eb"/>
        ${pts.length <= 20 || i % 2 === 0 ? `<text x="${x + barW / 2}" y="164" text-anchor="middle" font-size="9.5" fill="#475569">${pt.k}</text>` : ''}`
    }).join('')
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('每步到达概率 p', pPct, 10, 80, 5, '%', v => { pPct = v; render() }),
      makeSlider('第 r 次到达（帕斯卡阶数 r）', rTarget, 1, 6, 1, ' 次', v => { rTarget = v; render() }),
      makeSlider('独立分流保留率 q（稀疏化）', keepPct, 10, 90, 10, '%', v => { keepPct = v; render() })
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 532 192" role="img" aria-label="伯努利过程第 r 次到达时间帕斯卡分布柱状图">
      <path d="M40 24V148H514" fill="none" stroke="#64748b" stroke-width="1.5"/>
      ${bars}
      <text x="275" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">第 ${rTarget} 次到达时间 Y_${rTarget} ~ Pascal(${rTarget}, ${p.toFixed(2)}) 的 PMF</text>
      <text x="36" y="34" text-anchor="end" font-size="9.5" fill="#475569">${pct(maxPmf * 1.12, 0)}</text>
      <text x="36" y="90" text-anchor="end" font-size="9.5" fill="#64748b">概率</text>
      <text x="36" y="150" text-anchor="end" font-size="9.5" fill="#475569">0%</text>
      <text x="275" y="183" text-anchor="middle" font-size="10.5" fill="#475569">第 ${rTarget} 次到达恰好发生的步数 k（纵轴 = 概率 P(Y_${rTarget} = k)）</text>
    </svg>`
    host.replaceChildren(
      controls,
      makeMetrics([
        [`期望等待 E[Y_${rTarget}] = r/p`, (rTarget / p).toFixed(2) + ' 步', 'accent'],
        [`方差 Var(Y_${rTarget}) = r(1−p)/p²`, ((rTarget * (1 - p)) / (p * p)).toFixed(2)],
        ['分流后子过程到达率 p·q', pct(p * qKeep, 1)],
        ['两独立同率过程合并率 2p−p²', pct(2 * p - p * p, 1)]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: 'MIT 6.041SC Lecture 13：第 r 次到达等于 r 个独立同分布 Geometric(p) 间隔时间之和；独立分流得到新的 Bernoulli(pq) 过程，独立合并则按 1−(1−p₁)(1−p₂) 计算！' })
    )
  }
  root.append(host)
  render()
}

// B3-6 (prob-14): Poisson Process - I (Bernoulli Limit -> Poisson & Erlang-k Arrival PDF)
function mountPoissonProc(root) {
  let lambda = 2.0, kOrder = 3, tau = 2.0
  const host = el('div')

  function render() {
    const meanCount = lambda * tau
    const tMax = Math.max(4, (kOrder + 3.5 * Math.sqrt(kOrder)) / lambda)
    const pts = []
    let maxY = 0.1
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * tMax
      const f = erlangPdf(t, kOrder, lambda)
      if (f > maxY) maxY = f
      pts.push({ t, f })
    }
    const poly = pts.map(pt => `${44 + (pt.t / tMax) * 468},${152 - (pt.f / (maxY * 1.15)) * 120}`).join(' ')
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('到达速率 λ（次/单位时间）', lambda, 0.5, 5, 0.5, '', v => { lambda = v; render() }),
      makeSlider('观测时长 τ', tau, 0.5, 5, 0.5, '', v => { tau = v; render() }),
      makeSlider('第 k 次到达阶数 k（Erlang-k）', kOrder, 1, 8, 1, '', v => { kOrder = v; render() })
    )
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="泊松过程第 k 次到达时间 Erlang 密度曲线">
      <path d="M44 24V152H516" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <polygon points="44,152 ${poly} 512,152" fill="#bfdbfe" opacity="0.5"/>
      <polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="2.8"/>
      <text x="275" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">第 ${kOrder} 次到达时间 Y_${kOrder} ~ Erlang(k=${kOrder}, λ=${lambda.toFixed(1)})（k=1 退化为无记忆指数分布）</text>
      <text x="44" y="168" font-size="10.5" fill="#475569">0</text>
      <text x="510" y="168" text-anchor="end" font-size="10.5" fill="#475569">t = ${tMax.toFixed(1)}</text>
    </svg>`
    host.replaceChildren(
      controls,
      makeMetrics([
        ['区间计数期望 E[N(τ)] = λτ', meanCount.toFixed(2) + ' 次', 'accent'],
        ['区间零到达 P(N(τ)=0) = e^(−λτ)', pct(Math.exp(-meanCount), 2)],
        [`第 ${kOrder} 次到达期望 E[Y_${kOrder}] = k/λ`, (kOrder / lambda).toFixed(2)],
        [`单次间隔期望 E[T₁] = 1/λ`, (1 / lambda).toFixed(2)]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '计数量与等待时间的神圣对偶（Stat 110 Ch. 13）：事件 {第 k 次到达晚于 t} 与 {区间 [0, t] 内到达次数 < k} 完全等价！调回 k = 1 即可看到严格单调递减的无记忆指数密度 λe^(−λt)。' })
    )
  }
  root.append(host)
  render()
}

// B3-7 (stat-08): Multiple Linear Regression — Adjusted R², Interaction & VIF Collinearity
function mountMlr(root) {
  let nObs = 40, pNoise = 2, r2jPct = 60, hasInteraction = false
  const host = el('div')

  function render() {
    // True signal R² = 0.62; each pure-noise variable artificially nudges raw R² upward
    const rawR2 = Math.min(0.96, 0.62 + (1 - 0.62) * (pNoise / (nObs - 1)) * 0.92)
    const adjR2 = adjustedR2(rawR2, nObs, 2 + pNoise)
    const vif = vifFromR2(r2jPct / 100)
    const seMult = Math.sqrt(vif)

    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('样本量 n', nObs, 20, 120, 10, ' 条', v => { nObs = v; render() }),
      makeSlider('硬塞进模型的“纯噪声变量”个数', pNoise, 0, 15, 1, ' 个', v => { pNoise = v; render() }),
      makeSlider('自变量共线性 R²_j（某特征被其余特征解释程度）', r2jPct, 0, 95, 5, '%', v => { r2jPct = v; render() })
    )
    const chkWrap = el('label', { className: 'lab-check' })
    const chk = el('input', { type: 'checkbox' })
    chk.checked = hasInteraction
    chk.onchange = () => { hasInteraction = chk.checked; render() }
    chkWrap.append(chk, document.createTextNode('在分组回归模型中加入交互项 β₃(X·G)（取消勾选 = 平行斜率模型）'))
    controls.append(chkWrap)

    const svgBox = el('div', { className: 'lab-svg-box' })
    const yA1 = 142, yA2 = 46
    const yB1 = hasInteraction ? 124 : 112
    const yB2 = hasInteraction ? 82 : 16
    svgBox.innerHTML = `<svg viewBox="0 0 540 166" role="img" aria-label="平行斜率与交互项斜率分化对比图">
      <path d="M52 16V146H496" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <line x1="76" y1="${yA1}" x2="460" y2="${yA2}" stroke="#2563eb" stroke-width="3"/>
      <line x1="76" y1="${yB1}" x2="460" y2="${yB2}" stroke="#ea580c" stroke-width="3" stroke-dasharray="${hasInteraction ? '0' : '6 3'}"/>
      <text x="466" y="${yA2 + 4}" font-size="11" font-weight="700" fill="#1e40af">组 A</text>
      <text x="466" y="${yB2 + 4}" font-size="11" font-weight="700" fill="#c2410c">组 B</text>
      <text x="275" y="160" text-anchor="middle" font-size="11" fill="#334155">${hasInteraction ? '交互项模型：组 A 与组 B 的斜率不再平行（效应因组而异）' : '平行斜率模型：仅截距不同，两组随 X 增长的斜率强制相同'}</text>
    </svg>`

    host.replaceChildren(
      controls,
      makeMetrics([
        ['普通 R²（只增不减！）', pct(rawR2, 2), pNoise > 4 ? 'warn' : ''],
        ['调整后 R²_adj（惩罚多余变量）', pct(adjR2, 2), 'accent'],
        ['方差膨胀因子 VIF = 1/(1−R²_j)', vif.toFixed(2), vif >= 5 ? 'warn' : 'accent'],
        ['系数标准误放大倍数 √VIF', seMult.toFixed(2) + '×', vif >= 5 ? 'warn' : '']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '把“纯噪声变量”滑到 12 个看看：普通 R² 虚假攀升，而调整后 R²_adj 诚实下跌！再把共线性 R²_j 拉到 90%：VIF 飙升至 10，系数标准误暴涨 3.16 倍导致显著变量变得“看似不显著”！' })
    )
  }
  root.append(host)
  render()
}

// B3-8 (stat-10): Cross-Validation & Overfitting U-Curve (OpenIntro Ch. 10 & ISLR Ch. 5)
function mountCvOverfit(root) {
  let degree = 3
  const host = el('div')

  function render() {
    const cur = polyCvDemoMetrics(degree)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('多项式回归复杂度阶数 d', degree, 1, 9, 1, ' 阶', v => { degree = v; render() }))
    const all = Array.from({ length: 9 }, (_, i) => polyCvDemoMetrics(i + 1))
    const xOf = d => 52 + ((d - 1) / 8) * 444
    const yOf = r => 150 - (Math.min(5.6, r) / 5.6) * 122
    const trainPts = all.map(m => `${xOf(m.degree)},${yOf(m.trainRmse)}`).join(' ')
    const cvPts = all.map(m => `${xOf(m.degree)},${yOf(m.cvRmse)}`).join(' ')
    const cx = xOf(degree)
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 180" role="img" aria-label="训练误差单调下降与五折交叉验证误差U型曲线">
      <path d="M46 20V150H510" fill="none" stroke="#64748b" stroke-width="1.5"/>
      <line x1="${cx}" y1="22" x2="${cx}" y2="150" stroke="#94a3b8" stroke-dasharray="4 3"/>
      <polyline points="${trainPts}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="5 3"/>
      <polyline points="${cvPts}" fill="none" stroke="#ea580c" stroke-width="3"/>
      <circle cx="${cx}" cy="${yOf(cur.trainRmse)}" r="5" fill="#2563eb"/>
      <circle cx="${cx}" cy="${yOf(cur.cvRmse)}" r="5.5" fill="#ea580c" stroke="#fff" stroke-width="1.5"/>
      <g font-size="10.5" fill="#475569">
        <text x="52" y="167">d=1</text><text x="163" y="167" fill="#047857" font-weight="700">d=3 (最优)</text><text x="488" y="167">d=9</text>
        <line x1="60" y1="14" x2="82" y2="14" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="5 3"/><text x="88" y="18" fill="#1e40af">训练集 RMSE（一路下跌）</text>
        <line x1="268" y1="14" x2="290" y2="14" stroke="#ea580c" stroke-width="3"/><text x="296" y="18" fill="#c2410c">5-折交叉验证 RMSE（U 型！）</text>
      </g>
    </svg>`
    host.replaceChildren(
      controls,
      makeMetrics([
        ['训练集 RMSE', cur.trainRmse.toFixed(2)],
        ['5-折交叉验证 RMSE', cur.cvRmse.toFixed(2), degree === 3 ? 'accent' : 'warn'],
        ['模型状态诊断', cur.regime, degree === 3 ? 'accent' : 'warn']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '永远别用训练集误差选模型！把阶数拉到 d=8 或 9，训练误差跌到 0.36 看似完美，但模型连随机噪声都背了下来，5-折交叉验证误差反而暴涨至 5.40！' })
    )
  }
  root.append(host)
  render()
}

// B3-9 (stat-13): CLT Mathematical Model & 95% Confidence Interval Repeated-Sampling Coverage
function mountMathInf(root) {
  let truePPct = 40, n = 100
  let intervals = null
  const host = el('div')

  function run20() {
    const p = truePPct / 100
    const res = []
    for (let i = 0; i < 20; i++) {
      let hits = 0
      for (let j = 0; j < n; j++) if (Math.random() < p) hits++
      const pHat = hits / n
      const se = Math.sqrt((pHat * (1 - pHat)) / n)
      const lo = Math.max(0, pHat - 1.96 * se)
      const hi = Math.min(1, pHat + 1.96 * se)
      res.push({ pHat, lo, hi, covered: lo <= p && p <= hi })
    }
    intervals = res
    render()
  }

  function render() {
    const p = truePPct / 100
    const se = Math.sqrt((p * (1 - p)) / n)
    const sfOk = n * p >= 10 && n * (1 - p) >= 10
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('总体真实比例 p', truePPct, 5, 95, 5, '%', v => { truePPct = v; intervals = null; render() }),
      makeSlider('每次抽样样本量 n', n, 20, 400, 20, ' 人', v => { n = v; intervals = null; render() })
    )
    const actions = el('div', { className: 'lab-actions' })
    const btn = el('button', { type: 'button', text: '抽取 20 批独立样本并绘制 20 条 95% 置信区间' })
    btn.onclick = run20
    actions.append(btn)

    host.replaceChildren(
      controls, actions,
      makeMetrics([
        ['理论标准误 SE = √(p(1−p)/n)', pct(se, 2), 'accent'],
        ['成功-失败条件 np ≥ 10 且 n(1−p) ≥ 10', sfOk ? `✓ 满足 (${(n * p).toFixed(0)} / ${(n * (1 - p)).toFixed(0)})` : `✗ 偏小，正态近似偏斜！`, sfOk ? 'accent' : 'warn'],
        ['20 条 95% 区间捕获真值数', intervals ? `${intervals.filter(x => x.covered).length} / 20 条` : '点击上方按钮抽样']
      ])
    )
    if (intervals) {
      const xOf = v => 40 + v * 460
      const lines = intervals.map((iv, i) => {
        const y = 20 + i * 8
        const col = iv.covered ? '#2563eb' : '#ea580c'
        return `<line x1="${xOf(iv.lo)}" y1="${y}" x2="${xOf(iv.hi)}" y2="${y}" stroke="${col}" stroke-width="2.2"/>
          <circle cx="${xOf(iv.pHat)}" cy="${y}" r="2.5" fill="${col}"/>`
      }).join('')
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 540 190" role="img" aria-label="20 条重复抽样 95% 置信区间覆盖真实总体参数示意图">
        <line x1="${xOf(p)}" y1="10" x2="${xOf(p)}" y2="178" stroke="#047857" stroke-width="2" stroke-dasharray="4 3"/>
        ${lines}
        <text x="${xOf(p)}" y="188" text-anchor="middle" font-size="11" font-weight="700" fill="#047857">真实总体参数 p = ${truePPct}%</text>
      </svg>`
      host.append(svgBox)
    }
    host.append(el('p', { className: 'lab-note', text: '频率派 95% 置信区间的严格含义：竖直绿线（真值 p）固定不动，跳动的是每次抽样算出的区间！长期重复抽样中约 95% 的区间（蓝线）会盖住绿线，约 5%（橙线）会漏掉。' }))
  }
  root.append(host)
  render()
}

// B3-10 (stat-15): Foundations Triad Comparator — Randomization vs Bootstrap vs Normal Model
function mountInfCompare(root) {
  let k = 3, n = 62, p0Pct = 10
  const host = el('div')

  function render() {
    if (k > n) k = n
    const st = proportionCiAndTest(k, n, p0Pct / 100)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('观测成功/事件数 k（医疗顾问默认 3）', k, 0, Math.min(40, n), 1, ' 例', v => { k = v; render() }),
      makeSlider('样本量 n（医疗顾问默认 62）', n, 20, 200, 2, ' 例', v => { n = v; if (k > n) k = n; render() }),
      makeSlider('零假设基线比例 p₀（全国默认 10%）', p0Pct, 5, 50, 5, '%', v => { p0Pct = v; render() })
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>推断范式（OpenIntro Part IV）</th><th>核心输出</th><th>技术条件诊断</th></tr></thead>
      <tbody>
        <tr><th>① 精确二项 / 置换模拟（Ch. 11）</th><td>双侧 p 值 = <strong>${st.pValExact.toFixed(4)}</strong></td><td class="q-pass">✓ 任何小样本均严格有效（不依赖 CLT）</td></tr>
        <tr><th>② 正态数学模型检验（Ch. 13）</th><td>z = ${st.z.toFixed(2)}，双侧 p = <strong>${st.pValNormal.toFixed(4)}</strong></td><td class="${st.sfNullOk ? 'q-pass' : 'q-fail'}">${st.sfNullOk ? '✓ np₀ ≥ 10 满足' : `✗ np₀ = ${(n * st.p0).toFixed(1)} < 10，正态近似失准！`}</td></tr>
        <tr><th>③ 95% 正态 Wald 置信区间</th><td><strong>[${pct(st.ciLow, 1)}, ${pct(st.ciHigh, 1)}]</strong></td><td class="${st.sfCiOk ? 'q-pass' : 'q-fail'}">${st.sfCiOk ? '✓ k ≥ 10 且 n−k ≥ 10 满足' : `✗ k = ${k} < 10，应首选 Bootstrap（Ch. 12）或 Wilson 区间！`}</td></tr>
      </tbody>
    </table>`
    host.replaceChildren(
      controls,
      makeMetrics([
        ['样本观测比例 p̂ = k/n', pct(st.pHat, 2), 'accent'],
        ['精确模拟 vs 正态 p 值差', Math.abs(st.pValExact - st.pValNormal).toFixed(4), Math.abs(st.pValExact - st.pValNormal) > 0.03 ? 'warn' : 'accent'],
        ['α = 0.05 精确判决', st.pValExact < 0.05 ? '拒绝 H₀（有统计显著证据）' : '不拒绝 H₀（证据尚不充分）']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '默认参数正是 OpenIntro Ch. 15 医疗顾问经典案例（3/62 = 4.8% vs 全国 10%）：因为 np₀ = 6.2 < 10 且 k = 3 < 10，正态模型条件不满足，必须信赖模拟/精确方法而非盲套 z 公式！试着把 n 调到 200 观察两者如何迅速吻合。' })
    )
  }
  root.append(host)
  render()
}

// ==================== Batch 3 Tailored Interactive Labs (Logic & Decision Theory) ====================

// B3-11 (logic-11): Complete Truth Table Generator (up to 4 atoms, 16 rows)
function mountFullTt(root) {
  const presets = [
    '(A → B) ↔ (¬B → ¬A)',
    '(A ∧ B) → (A ∨ C)',
    '¬(A ∨ B) ↔ (¬A ∧ ¬B)',
    '((A → B) ∧ (B → C)) → (A → C)',
    '(A → B) ∧ ¬B ∧ A'
  ]
  let expr = presets[0]
  const host = el('div')

  function render() {
    const presetBar = el('div', { className: 'lab-actions' })
    for (const p of presets) {
      const b = el('button', { type: 'button', text: p, 'aria-pressed': String(p === expr) })
      b.onclick = () => { expr = p; render() }
      presetBar.append(b)
    }
    const inputRow = el('div', { className: 'lab-actions' })
    const inp = el('input', { type: 'text', className: 'lab-tfl-input', value: expr, 'aria-label': '输入要生成完整真值表的 TFL 公式' })
    const outBox = el('div')
    inp.oninput = () => { expr = inp.value; drawTable() }
    inputRow.append(inp)

    const symBar = el('div', { className: 'lab-actions' })
    for (const sym of ['¬', '∧', '∨', '→', '↔', '(', ')']) {
      const b = el('button', { type: 'button', text: sym })
      b.onclick = () => { expr += sym; inp.value = expr; drawTable() }
      symBar.append(b)
    }

    function drawTable() {
      const res = evaluateTflTable(expr)
      if (!res.ok) {
        outBox.replaceChildren(el('p', { className: 'lab-note q-fail', text: '公式解析错误：' + res.error }))
        return
      }
      const kindMap = { tautology: '重言式（全 T）', contradiction: '矛盾式（全 F）', contingent: '偶然句（有 T 有 F）' }
      const tblWrap = el('div', { className: 'table-wrapper' })
      const tbl = el('table')
      const thead = el('thead')
      const htr = el('tr')
      for (const a of res.atoms) htr.append(el('th', { text: a }))
      htr.append(el('th', { text: res.normalized, className: 'hi-denom' }))
      thead.append(htr)
      const tbody = el('tbody')
      for (const row of res.rows) {
        const tr = el('tr')
        for (const a of res.atoms) tr.append(el('td', { text: row.env[a] ? 'T' : 'F' }))
        tr.append(el('td', { text: row.val ? 'T' : 'F', className: row.val ? 'q-pass' : 'q-fail' }))
        tbody.append(tr)
      }
      tbl.append(thead, tbody)
      tblWrap.append(tbl)
      outBox.replaceChildren(
        makeMetrics([
          ['原子句个数 n', res.atoms.length + ' 个'],
          ['完整真值表行数 2ⁿ', res.total + ' 行'],
          ['取真行数 / 总行数', `${res.trueCount} / ${res.total}`],
          ['语义分类', kindMap[res.kind], res.kind === 'tautology' ? 'accent' : res.kind === 'contradiction' ? 'warn' : '']
        ]),
        tblWrap
      )
    }
    host.replaceChildren(presetBar, inputRow, symBar, outBox)
    drawTable()
  }
  root.append(host)
  render()
}

// B3-12 (logic-12): TFL Semantic Concepts & Entailment (⊨) Classifier
function mountSemanticEval(root) {
  const argPresets = [
    { id: 'mp', name: '有效 · 假言三段论', premises: ['A → B', 'B → C'], conclusion: 'A → C', note: '全部 8 行中，没有任何一行使两前提全真且结论为假 → 语义蕴涵成立（Γ ⊨ C）！' },
    { id: 'ds', name: '有效 · 选言三段论', premises: ['A ∨ B', '¬A'], conclusion: 'B', note: '唯一令 A∨B 与 ¬A 全真的是 (A=F, B=T)，该行结论 B 为真 → 有效！' },
    { id: 'ac', name: '无效 · 肯定后件谬误', premises: ['A → B', 'B'], conclusion: 'A', note: '反例行 (A=F, B=T)：A→B 为真、B 为真，但结论 A 为假 → 无效（⊭）！' },
    { id: 'expl', name: '空真有效 · 矛盾前提爆炸', premises: ['A ∧ ¬A'], conclusion: 'B', note: '前提联合不可满足（无一行令前提全真），故找不到反例行 → 语义蕴涵空真成立！' },
    { id: 'bicond', name: '无效 · 析取弱推合取', premises: ['A ∨ B'], conclusion: 'A ∧ B', note: '当 A=T, B=F 或 A=F, B=T 时前提为真而结论为假（共 2 行反例）！' }
  ]
  let curId = argPresets[0].id
  const host = el('div')

  function render() {
    const preset = argPresets.find(x => x.id === curId) || argPresets[0]
    const res = analyzeTflEntailment(preset.premises, preset.conclusion)
    const tblWrap = el('div', { className: 'table-wrapper' })
    const tbl = el('table')
    const thead = el('thead')
    const htr = el('tr')
    res.atoms.forEach(a => htr.append(el('th', { text: a })))
    preset.premises.forEach((p, i) => htr.append(el('th', { text: `前提 ${i + 1}: ${p}` })))
    htr.append(el('th', { text: `结论: ${preset.conclusion}` }), el('th', { text: '反例行检验' }))
    thead.append(htr)
    const tbody = el('tbody')
    for (const row of res.rows) {
      const tr = el('tr', row.isCe ? { className: 'hi-denom' } : {})
      res.atoms.forEach(a => tr.append(el('td', { text: row.env[a] ? 'T' : 'F' })))
      row.pVals.forEach(v => tr.append(el('td', { text: v ? 'T' : 'F' })))
      tr.append(el('td', { text: row.cVal ? 'T' : 'F' }))
      tr.append(el('td', { text: row.isCe ? '⚡ 反例行！' : '—', className: row.isCe ? 'q-fail' : '' }))
      tbody.append(tr)
    }
    tbl.append(thead, tbody)
    tblWrap.append(tbl)
    host.replaceChildren(
      makeTabs(argPresets.map(p => [p.id, p.name]), curId, id => { curId = id; render() }),
      makeMetrics([
        ['语义蕴涵判定 (Γ ⊨ C)', res.valid ? '✓ 有效（0 反例行）' : `✗ 无效（${res.counterexamples.length} 反例行）`, res.valid ? 'accent' : 'warn'],
        ['前提联合可满足性', res.jointlySatisfiable ? '可联合满足' : '联合不可满足（矛盾）', res.jointlySatisfiable ? '' : 'warn']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: preset.note })
    )
  }
  root.append(host)
  render()
}

// B3-13 (logic-13): Truth Table Shortcuts (Backwards-Forcing Stepper)
function mountTtShortcut(root) {
  const cases = [
    {
      id: 'valid-chain',
      title: '捷径验有效：(A→B), (B→C), (C→D), ¬D ⊨ ¬A（免写 16 行！）',
      steps: [
        '第 1 步（反证假设）：假设存在反例行，令结论 ¬A = F → 瞬间强迫 A = T！',
        '第 2 步（正向传播）：前提 1 (A→B) 必须为 T，而 A=T → 强迫 B = T！',
        '第 3 步（链式传播）：前提 2 (B→C)=T 且 B=T → 强迫 C = T；前提 3 (C→D)=T 且 C=T → 强迫 D = T！',
        '第 4 步（撞墙矛盾 ⚡）：前提 4 要求 ¬D = T（即 D = F），与刚推出的 D = T 迎面相撞！仅用 4 步便证明 16 行里绝无反例 → 严格有效！'
      ]
    },
    {
      id: 'invalid-refute',
      title: '捷径抓反例：(A ∨ B) → C, C → D ⊨ A → (B ∧ D)（16 行只需查 1 行！）',
      steps: [
        '第 1 步（令结论假）：要让 A → (B ∧ D) = F，唯一可能是 A = T 且 (B ∧ D) = F。',
        '第 2 步（令前提真）：既然 A = T，则 A ∨ B = T；为保前提 1 ((A∨B)→C)=T，强迫 C = T！',
        '第 3 步（继续传播）：为保前提 2 (C→D)=T 且 C=T，强迫 D = T！',
        '第 4 步（锁定剩余字母）：已得 A=T, C=T, D=T，且还需 B∧D=F → 只要取 B = F！反例行 (A=T, B=F, C=T, D=T) 全部前提真、结论假 → 瞬间证伪！'
      ]
    }
  ]
  let cur = cases[0].id
  let stepIdx = 0
  const host = el('div')

  function render() {
    const c = cases.find(x => x.id === cur) || cases[0]
    const actions = el('div', { className: 'lab-actions' })
    const prev = el('button', { type: 'button', text: '上一步' })
    const next = el('button', { type: 'button', text: '推进下一步强迫赋值 →' })
    prev.disabled = stepIdx === 0
    next.disabled = stepIdx >= c.steps.length - 1
    prev.onclick = () => { stepIdx = Math.max(0, stepIdx - 1); render() }
    next.onclick = () => { stepIdx = Math.min(c.steps.length - 1, stepIdx + 1); render() }
    actions.append(prev, next)

    const ol = el('ol', { className: 'lesson-list' })
    for (let i = 0; i <= stepIdx; i++) ol.append(el('li', { text: c.steps[i] }))
    host.replaceChildren(
      makeTabs(cases.map(x => [x.id, x.title]), cur, id => { cur = id; stepIdx = 0; render() }),
      makeMetrics([['当前推理进度', `${stepIdx + 1} / ${c.steps.length} 步`, 'accent'], ['省去完整真值表行数', '免写 16 行！']]),
      actions, ol
    )
  }
  root.append(host)
  render()
}

// B3-14 (logic-14): Partial Truth Tables — Interactive Single-Row Counterexample Builder
function mountPartialTt(root) {
  const puzzles = [
    {
      id: 'p1', name: '证伪论证：A ∨ B, B → C ⊭ A → C',
      atoms: ['A', 'B', 'C'],
      premises: ['A ∨ B', 'B → C'],
      conclusion: 'A → C',
      goalHint: '构造一行使 A∨B = T、B→C = T，同时 A→C = F！（提示：先让 A→C = F → 锁定 A=T, C=F）'
    },
    {
      id: 'p2', name: '证伪论证：A → (B ∨ C), ¬C ⊭ B',
      atoms: ['A', 'B', 'C'],
      premises: ['A → (B ∨ C)', '¬C'],
      conclusion: 'B',
      goalHint: '令结论 B = F 且 ¬C = T（即 C = F），再挑 A 的真值保住前件为空真！'
    }
  ]
  let cur = puzzles[0].id
  let env = { A: true, B: true, C: true }
  const host = el('div')

  function render() {
    const pz = puzzles.find(x => x.id === cur) || puzzles[0]
    const pVals = pz.premises.map(s => evalTflAst(parseTflAst(s), env))
    const cVal = evalTflAst(parseTflAst(pz.conclusion), env)
    const success = pVals.every(Boolean) && !cVal

    const toggles = el('div', { className: 'lab-actions' })
    for (const a of pz.atoms) {
      const b = el('button', { type: 'button', text: `${a} = ${env[a] ? 'T（真）' : 'F（假）'}`, 'aria-pressed': String(env[a]) })
      b.onclick = () => { env[a] = !env[a]; render() }
      toggles.append(b)
    }
    const tblWrap = el('div', { className: 'table-wrapper' })
    const tbl = el('table')
    tbl.innerHTML = `<thead><tr>${pz.atoms.map(a => `<th>${a}</th>`).join('')}${pz.premises.map(p => `<th>前提: ${p}</th>`).join('')}<th>结论: ${pz.conclusion}</th></tr></thead>
      <tbody><tr class="${success ? 'hi-denom' : ''}">${pz.atoms.map(a => `<td>${env[a] ? 'T' : 'F'}</td>`).join('')}${pVals.map(v => `<td class="${v ? 'q-pass' : 'q-fail'}"><strong>${v ? 'T' : 'F'}</strong></td>`).join('')}<td class="${!cVal ? 'q-fail' : 'q-pass'}"><strong>${cVal ? 'T' : 'F'}</strong></td></tr></tbody>`
    tblWrap.append(tbl)

    host.replaceChildren(
      makeTabs(puzzles.map(p => [p.id, p.name]), cur, id => { cur = id; env = { A: true, B: true, C: true }; render() }),
      el('p', { className: 'lab-note', text: pz.goalHint }),
      toggles,
      makeMetrics([
        ['所有前提是否为真', pVals.every(Boolean) ? '✓ 全真' : '✗ 存在假前提'],
        ['结论是否为假', !cVal ? '✓ 为假' : '✗ 仍为真'],
        ['局部真值表证伪状态', success ? '★ 成功构造反例行！' : '继续调整原子真值', success ? 'accent' : 'warn']
      ]),
      tblWrap
    )
  }
  root.append(host)
  render()
}

// B3-15 (logic-16): Fitch Basic Rules Reference & Scope Violation Catcher
function mountFitchRules(root) {
  const rules = [
    ['∧I / ∧E', '合取引入与消去', '由 𝒜 与 ℬ 得 𝒜∧ℬ；由 𝒜∧ℬ 分别提取 𝒜 或 ℬ。'],
    ['→I / →E', '条件引入（子证明）与消去', '开启子证明假设 𝒜 推出 ℬ ⇒ 关闭得 𝒜→ℬ；由 𝒜→ℬ 与 𝒜 得 ℬ。'],
    ['¬I / ¬E', '否定引入（归谬）与消去', '假设 𝒜 推出 ⊥ ⇒ 关闭得 ¬𝒜；同时持有 𝒜 与 ¬𝒜 得 ⊥。'],
    ['⊥E (爆炸)', '矛盾消去（Ex Falso）', '一旦在有效作用域内得到 ⊥，可推出任意语句 𝒜。'],
    ['∨I / ∨E', '析取引入与分情况消去', '由 𝒜 得 𝒜∨ℬ；由 𝒜∨ℬ 及两条分别从 𝒜、ℬ 推出 𝒞 的子证明得 𝒞。'],
    ['↔I / ↔E', '双条件引入与消去', '两条子证明 (𝒜⇒ℬ) 与 (ℬ⇒𝒜) 得 𝒜↔ℬ；双向条件消去。'],
    ['IP (间接证明)', '古典归谬法（反证）', '假设 ¬𝒜 推出 ⊥ ⇒ 关闭子证明直接得肯定句 𝒜！（古典逻辑核心规则）']
  ]
  const traps = [
    {
      title: '案例 1：跨出已关闭子证明偷抄内部行',
      lines: ['1 | A → B  (前提)', '2 | | A    (假设)', '3 | | B    (→E 1, 2)', '4 | B      (R 3)  ← 合法吗？'],
      illegal: true,
      explain: '严重违规！第 3 行的 B 只在临时假设 A 成立的子证明内部有效，关闭子证明后严禁直接抄到主竖线！第 4 行合法能写的是 A → B (→I 2–3)。'
    },
    {
      title: '案例 2：从主竖线把前提引入内层子证明',
      lines: ['1 | A → B  (前提)', '2 | | A    (假设)', '3 | | B    (→E 1, 2)', '4 | A → B  (→I 2–3) ← 合法吗？'],
      illegal: false,
      explain: '完全合法！子证明内部随时可以引用尚未关闭的外层/主竖线上的前提（单向可见原则：外层对内层可见，内层关闭后对外层不可见！）。'
    }
  ]
  let tab = 'ref'
  let trapIdx = 0
  let guess = null
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([['ref', 'Ch.16 基本规则速查卡'], ['scope', 'Fitch 子证明作用域排雷']], tab, t => { tab = t; render() }),
      makeBrief('fitch-rules', tab)
    )
    if (tab === 'ref') {
      const tblWrap = el('div', { className: 'table-wrapper' })
      tblWrap.innerHTML = `<table><thead><tr><th>规则代号</th><th>名称</th><th>精确形式规则（forall x: Calgary Ch. 16）</th></tr></thead>
        <tbody>${rules.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`
      host.append(tblWrap)
      return
    }
    const tr = traps[trapIdx]
    const nav = el('div', { className: 'lab-actions' })
    traps.forEach((x, i) => {
      const b = el('button', { type: 'button', text: x.title, 'aria-pressed': String(i === trapIdx) })
      b.onclick = () => { trapIdx = i; guess = null; render() }
      nav.append(b)
    })
    const pre = el('pre', { className: 'proof-task', text: tr.lines.join('\n') })
    const btns = el('div', { className: 'lab-actions' })
    const bOk = el('button', { type: 'button', text: '合法步骤', 'aria-pressed': String(guess === false) })
    const bBad = el('button', { type: 'button', text: '作用域违规！', 'aria-pressed': String(guess === true) })
    bOk.onclick = () => { guess = false; render() }
    bBad.onclick = () => { guess = true; render() }
    btns.append(bOk, bBad)
    host.append(nav, pre, btns)
    if (guess !== null) {
      const correct = guess === tr.illegal
      host.append(el('p', { className: 'lab-note ' + (correct ? 'q-pass' : 'q-fail'), text: (correct ? '✓ 判断精准！' : '✗ 踩坑啦：') + tr.explain }))
    }
  }
  root.append(host)
  render()
}

// B3-16 (logic-18): TFL Additional Rules Workbench (DS, MT, DNE, DeM, LEM)
function mountTflExtraRules(root) {
  const extraRules = [
    { id: 'ds', name: 'DS（选言三段论）', form: '𝒜 ∨ ℬ，¬𝒜 ⊢ ℬ', classicalOnly: false, demo: '前提 1: P ∨ Q；前提 2: ¬P ⇒ 一步用 DS (1, 2) 直接得 Q，免写两条 ∨E 分情况子证明！' },
    { id: 'mt', name: 'MT（否定后件）', form: '𝒜 → ℬ，¬ℬ ⊢ ¬𝒜', classicalOnly: false, demo: '前提 1: P → Q；前提 2: ¬Q ⇒ 一步用 MT (1, 2) 直接得 ¬P，免写归谬子证明！' },
    { id: 'dne', name: 'DNE（双重否定消去）', form: '¬¬𝒜 ⊢ 𝒜', classicalOnly: true, demo: '依赖古典间接证明 IP！直觉主义逻辑拒绝无条件使用 DNE（不接受仅凭“非非存在”就断言构造出了对象）。' },
    { id: 'dem', name: 'DeM（德摩根律）', form: '¬(𝒜 ∨ ℬ) ⊣⊢ ¬𝒜 ∧ ¬ℬ；¬(𝒜 ∧ ℬ) ⊣⊢ ¬𝒜 ∨ ¬ℬ', classicalOnly: true, demo: '注意：从 ¬(𝒜∧ℬ) 推出 ¬𝒜∨¬ℬ 需要古典规则 IP/LEM！其余三个方向在直觉主义逻辑里也成立。' },
    { id: 'lem', name: 'LEM（排中律）', form: '(𝒜⇒ℬ) 且 (¬𝒜⇒ℬ) ⊢ ℬ', classicalOnly: true, demo: '只要假设 𝒜 能推出 ℬ，且假设 ¬𝒜 也能推出 ℬ，就可直接闭合得出 ℬ（等价于零前提定理 ⊢ 𝒜 ∨ ¬𝒜）。' }
  ]
  let cur = extraRules[0].id
  const host = el('div')

  function render() {
    const r = extraRules.find(x => x.id === cur) || extraRules[0]
    host.replaceChildren(
      makeTabs(extraRules.map(x => [x.id, x.name]), cur, id => { cur = id; render() }),
      makeMetrics([
        ['规则模式', r.form, 'accent'],
        ['逻辑流派归属', r.classicalOnly ? '古典逻辑专属（依赖 IP）' : '构造性/直觉主义也有效！', r.classicalOnly ? 'warn' : 'accent']
      ]),
      el('p', { className: 'lab-note', text: r.demo })
    )
  }
  root.append(host)
  render()
}

// B3-17 (logic-19): Proof-Theoretic Concepts Rosetta Stone (⊨ vs ⊢)
function mountProofConcepts(root) {
  const rows = [
    ['有效性 / 推导性', 'Γ ⊨ 𝒜（无反例行）', 'Γ ⊢ 𝒜（存在从 Γ 到 𝒜 的合法 Fitch 证明）'],
    ['永真式 / 定理', '⊨ 𝒜（重言式：全 T）', '⊢ 𝒜（定理：零前提即可证出）'],
    ['逻辑等价 / 可证等价', '𝒜 ⇔ ℬ（真值表完全同列）', '𝒜 ⊣⊢ ℬ（同时有 𝒜 ⊢ ℬ 与 ℬ ⊢ 𝒜）'],
    ['不可满足 / 语法不一致', 'Γ 联合不可满足（无一行全 T）', 'Γ ⊢ ⊥（可从 Γ 合法推出矛盾符号 ⊥）']
  ]
  const tblWrap = el('div', { className: 'table-wrapper' })
  tblWrap.innerHTML = `<table>
    <thead><tr><th>核心逻辑概念</th><th>语义世界（真值表 ⊨ · Part III）</th><th>证明论世界（Fitch 推导 ⊢ · Part IV）</th></tr></thead>
    <tbody>${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td class="hi-denom"><strong>${r[2]}</strong></td></tr>`).join('')}</tbody>
  </table>`
  root.append(
    tblWrap,
    el('p', { className: 'lab-note', text: 'Part III 的语义世界用“真值指派”定义 ⊨，Part IV 的证明论世界只用“符号改写规则”定义 ⊢！两套完全不同的定义为何严丝合缝地一一对应？答案正是 Ch. 21 的可靠性与完备性定理！' })
  )
}

// B3-18 (logic-20): Derived Rules Macro Expander (Short vs Pure Basic Rules)
function mountDerivedRules(root) {
  const macros = {
    mt: {
      name: '展开 MT：A → B, ¬B ⊢ ¬A',
      shortLines: ['1 | A → B  (前提)', '2 | ¬B     (前提)', '3 | ¬A     (MT 1, 2)  ← 1 步捷径！'],
      basicLines: ['1 | A → B  (前提)', '2 | ¬B     (前提)', '3 | | A    (假设，为证 ¬I)', '4 | | B    (→E 1, 3)', '5 | | ⊥    (¬E 4, 2)', '6 | ¬A     (¬I 3–5)   ← 纯 Ch.16 基本规则展开！']
    },
    dne: {
      name: '展开 DNE：¬¬A ⊢ A',
      shortLines: ['1 | ¬¬A    (前提)', '2 | A      (DNE 1)    ← 1 步捷径！'],
      basicLines: ['1 | ¬¬A    (前提)', '2 | | ¬A   (假设，为证 IP)', '3 | | ⊥    (¬E 2, 1)', '4 | A      (IP 2–3)   ← 纯 Ch.16 基本规则展开！']
    },
    ds: {
      name: '展开 DS：A ∨ B, ¬A ⊢ B',
      shortLines: ['1 | A ∨ B  (前提)', '2 | ¬A     (前提)', '3 | B      (DS 1, 2)  ← 1 步捷径！'],
      basicLines: ['1 | A ∨ B  (前提)', '2 | ¬A     (前提)', '3 | | A    (假设，分情况 1)', '4 | | ⊥    (¬E 3, 2)', '5 | | B    (⊥E 4)', '6 | | B    (假设，分情况 2)', '7 | | B    (R 6)', '8 | B      (∨E 1, 3–5, 6–7) ← 纯 Ch.16 展开！']
    }
  }
  let cur = 'mt', expanded = true
  const host = el('div')

  function render() {
    const m = macros[cur]
    const chkWrap = el('label', { className: 'lab-check' })
    const chk = el('input', { type: 'checkbox' })
    chk.checked = expanded
    chk.onchange = () => { expanded = chk.checked; render() }
    chkWrap.append(chk, document.createTextNode('展开宏定义：把导出规则还原为 100% 纯 Ch.16 基本推导规则'))
    host.replaceChildren(
      makeTabs(Object.entries(macros).map(([k, v]) => [k, v.name]), cur, id => { cur = id; render() }),
      chkWrap,
      el('pre', { className: 'proof-task', text: (expanded ? m.basicLines : m.shortLines).join('\n') }),
      el('p', { className: 'lab-note', text: '这就是保守扩张（Conservative Extension）的美妙之处：导出规则绝不会让你证出原本证不出的新结论，它就像编程里的函数封装或数学引理，只为你大幅缩短证明篇幅！' })
    )
  }
  root.append(host)
  render()
}

// B3-19 (logic-21): Soundness vs Completeness Formal System Designer
function mountSoundComplete(root) {
  let hasIP = true, hasOrIntro = true, addBogusAC = false
  const host = el('div')

  function render() {
    const sound = !addBogusAC
    const complete = hasIP && hasOrIntro
    const controls = el('div', { className: 'lab-controls' })
    for (const [labelText, val, setter] of [
      ['保留古典间接证明 IP（删除 → 退化为直觉主义系统）', hasIP, v => { hasIP = v }],
      ['保留析取引入 ∨I（删除 → 无法证出 A ⊢ A ∨ B）', hasOrIntro, v => { hasOrIntro = v }],
      ['强行添加错误规则“肯定后件” (A→B, B ⊢ A)', addBogusAC, v => { addBogusAC = v }]
    ]) {
      const w = el('label', { className: 'lab-check' })
      const cb = el('input', { type: 'checkbox' })
      cb.checked = val
      cb.onchange = () => { setter(cb.checked); render() }
      w.append(cb, document.createTextNode(labelText))
      controls.append(w)
    }
    const witness = !sound
      ? '可靠性崩塌见证：系统竟“合法证明”了 A→B, B ⊢ A，但在反例行 (A=F, B=T) 下前提全真而结论假！'
      : !hasIP
        ? '完备性缺口见证：排中律重言式 ⊨ A ∨ ¬A 在真值表里全 T，但缺失 IP 后在此系统内永远无法证明 ⊬ A ∨ ¬A！'
        : !hasOrIntro
          ? '完备性缺口见证：A ⊨ A ∨ B 语义上显然有效，但删去 ∨I 后语法上再也推不出！'
          : '★ 黄金平衡！本系统同时满足可靠性（凡可证必有效 ⊢ ⇒ ⊨）与完备性（凡有效必可证 ⊨ ⇒ ⊢）！'
    host.replaceChildren(
      controls,
      makeMetrics([
        ['可靠性 Soundness (⊢ ⇒ ⊨)', sound ? '✓ 可靠（绝不胡说）' : '✗ 不可靠（会证伪命题！）', sound ? 'accent' : 'warn'],
        ['完备性 Completeness (⊨ ⇒ ⊢)', complete ? '✓ 完备（真言皆可证）' : '✗ 不完备（漏掉有效式！）', complete ? 'accent' : 'warn']
      ]),
      el('p', { className: 'lab-note ' + (sound && complete ? 'q-pass' : 'q-fail'), text: witness })
    )
  }
  root.append(host)
  render()
}

// B3-20 (logic-22): FOL Building Blocks (UD, Constants, Predicates & TFL vs FOL Contrast)
function mountFolBlocks(root) {
  let udMode = 'nums' // 'nums' | 'people'
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['nums', '论域 UD = {1, 2, 3, 4}（数学对象）'],
        ['people', '论域 UD = {Alice, Bob, Carol}（人物关系）']
      ], udMode, m => { udMode = m; render() }),
      makeBrief('fol-blocks', udMode)
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    if (udMode === 'nums') {
      tblWrap.innerHTML = `<table>
        <thead><tr><th>FOL 构件</th><th>符号示例</th><th>在此论域中的具体含义 / 外延</th></tr></thead>
        <tbody>
          <tr><th>论域 (UD)</th><td>{1, 2, 3, 4}</td><td>量词 ∀x 和 ∃x 扫描的全部候选对象范围</td></tr>
          <tr><th>个体常元</th><td>a = 2，b = 3</td><td>指称论域中唯一确定的单个对象（类似专有名词）</td></tr>
          <tr><th>一元谓词</th><td>Ex（x 是偶数）</td><td>外延为子集 {2, 4} ⇒ Ea 为真，Eb 为假！</td></tr>
          <tr><th>二元关系谓词</th><td>Lxy（x < y）</td><td>外延为有序对集 {(1,2),(1,3),(1,4),(2,3),(2,4),(3,4)} ⇒ Lab 真，Lba 假！</td></tr>
          <tr><th>量化语句</th><td>∀x (Ex → ¬Lxa)</td><td>“每个偶数都不小于 2” → 检验 x=2, 4 皆满足 ⇒ 为真！</td></tr>
        </tbody></table>`
    } else {
      tblWrap.innerHTML = `<table>
        <thead><tr><th>FOL 构件</th><th>符号示例</th><th>在此论域中的具体含义 / 外延</th></tr></thead>
        <tbody>
          <tr><th>论域 (UD)</th><td>{Alice, Bob, Carol}</td><td>所有讨论人物构成的非空集合</td></tr>
          <tr><th>个体常元</th><td>a = Alice，b = Bob</td><td>专有名词，不可把“某个人”当作常元！</td></tr>
          <tr><th>一元谓词</th><td>Lx（x 是逻辑学家）</td><td>外延为子集 {Alice, Carol} ⇒ La 真，Lb 假！</td></tr>
          <tr><th>二元关系谓词</th><td>Txy（x 教过 y）</td><td>注意位置顺序！Tab（Alice 教过 Bob）≠ Tba（Bob 教过 Alice）！</td></tr>
          <tr><th>量化语句</th><td>∃x (Lx ∧ Txb)</td><td>“存在一位逻辑学家教过 Bob” → 取见证 x = Alice ⇒ 为真！</td></tr>
        </tbody></table>`
    }
    host.append(tblWrap, el('p', { className: 'lab-note', text: '在 TFL 里“所有鲸鱼是哺乳动物；莫比是鲸鱼 ∴ 莫比是哺乳动物”只能缩成三个孤立字母 W, M ∴ D 而无法证有效；拆解成 FOL 的 ∀x(Wx→Mx), Wm ∴ Mm 后，句内结构彻底透明！' }))
  }
  root.append(host)
  render()
}

// B3-21 (dec-05): vNM Cardinal Utility Builder & Positive Affine Invariance Lab
function mountVnmUtility(root) {
  let uMid = 60, pPct = 55, aScale = 2.0, bShift = 10
  const host = el('div')

  function render() {
    const res = vnmAffineCheck([0, uMid, 100], pPct / 100, aScale, bShift)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('中间结果 B 的基准 vNM 效用 u(B)（定 u(C)=0, u(A)=100）', uMid, 5, 95, 5, '', v => { uMid = v; render() }),
      makeSlider('抽奖 L = [p 拿最好 A，(1−p) 拿最差 C] 的中奖概率 p', pPct, 5, 95, 5, '%', v => { pPct = v; render() }),
      makeSlider('正仿射拉伸系数 a > 0（如摄氏→华氏 ×1.8）', aScale, 0.5, 4, 0.5, '×', v => { aScale = v; render() }),
      makeSlider('正仿射平移常数 b（如 +32）', bShift, -50, 50, 10, '', v => { bShift = v; render() })
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>效用标度变换</th><th>稳拿 B 的效用</th><th>抽奖 L 的期望效用 EU(L)</th><th>排序结论</th></tr></thead>
      <tbody>
        <tr><th>原 vNM 标度 u(x)</th><td>${res.uMidOrig.toFixed(1)}</td><td>${res.euOrig.toFixed(1)}</td><td><strong>${res.euOrig > res.uMidOrig ? 'L ≻ B' : res.euOrig < res.uMidOrig ? 'B ≻ L' : 'L ∼ B'}</strong></td></tr>
        <tr class="hi-denom"><th>正仿射变换 u′ = ${aScale}u + (${bShift})</th><td>${res.uMidAff.toFixed(1)}</td><td>${res.euAff.toFixed(1)}</td><td class="q-pass"><strong>✓ 排序 100% 保持不变！</strong></td></tr>
        <tr><th>严格递增非线性变换 u″ = u²</th><td>${res.uMidSq.toFixed(0)}</td><td>${res.euSq.toFixed(0)}</td><td class="${res.nonlinearFlips ? 'q-fail' : 'q-pass'}"><strong>${res.nonlinearFlips ? '⚡ 排序被非法翻转！' : '当前参数恰未翻转（试试把 p 调到 40% 且 u(B)=50！）'}</strong></td></tr>
      </tbody>
    </table>`
    host.replaceChildren(
      controls,
      makeMetrics([
        ['原标度更偏好', res.euOrig > res.uMidOrig ? '选抽奖 L' : res.euOrig < res.uMidOrig ? '稳拿结果 B' : '无差异 (L ∼ B)', 'accent'],
        ['正仿射不变性检验', res.affinePreserves ? '✓ 严格保序' : '✗', 'accent'],
        ['非线性平方变换检验', res.nonlinearFlips ? '✗ 破坏期望效用排序！' : '未触发翻转（调 p 接近 u(B)/100 试试）', res.nonlinearFlips ? 'warn' : '']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: 'vNM 表示定理的精髓：效用属于“区间标度（类似摄氏度与华氏度）”，乘正常数 a 与加常数 b 丝毫不改任何抽奖排序；但若做非线性单调变换（如 u²），尽管不改确定结果排序，却会彻底破坏风险抽奖的期望排序！' })
    )
  }
  root.append(host)
  render()
}

// B3-22 (dec-07): Five Philosophical Interpretations of Probability Comparator
function mountProbPhil(root) {
  const cases = [
    {
      id: 'die', name: '公平六面骰子掷出 6',
      verdicts: [
        ['古典解释 (Laplace)', '✓ 1/6', '六面几何对称，套用无差异原则直接得 1/6。'],
        ['频率解释 (von Mises)', '✓ 1/6', '无穷次重复投掷中出 6 的极限相对频率为 1/6。'],
        ['倾向解释 (Popper)', '✓ 1/6', '物理构造赋予该骰子每次掷出 6 的固有倾向 1/6。'],
        ['逻辑解释 (Keynes/Carnap)', '✓ 1/6', '基于对称证据前提，六个结果获同等逻辑支持度。'],
        ['主观贝叶斯 (Ramsey/de Finetti)', '✓ 1/6', '理性主体结合对称先验与赌率一致性通常赋 1/6。']
      ]
    },
    {
      id: 'election', name: '不可重复的单次事件（明年某候选人胜选）',
      verdicts: [
        ['古典解释 (Laplace)', '✗ 失效', '候选人实力悬殊，绝不能按对称套 1/2！'],
        ['频率解释 (von Mises)', '✗ 陷入困境', '单次历史事件无法重复无穷次；划入哪个“参考类”争议极大！'],
        ['倾向解释 (Popper)', '△ 争议', '难以客观量化唯一历史瞬间的单一物理倾向。'],
        ['逻辑解释 (Keynes/Carnap)', '△ 困难', '复杂现实证据难以形式化为唯一先验逻辑测度。'],
        ['主观贝叶斯 (Ramsey/de Finetti)', '✓ 完美适用', '直接用连贯置信度/公平赌率表达对单次未知事件的主观概率，并随民调贝叶斯更新！']
      ]
    },
    {
      id: 'refclass', name: '医学诊断“参考类问题”（45 岁吸烟女工程师患病率）',
      verdicts: [
        ['古典解释 (Laplace)', '✗ 失效', '疾病没有对称等可能情形。'],
        ['频率解释 (von Mises)', '✗ 参考类悖论', '按“45岁女性”统计是 2%，按“重度吸烟者”是 18%，按全部属性交集样本仅剩 1 人无法求频率！'],
        ['倾向解释 (Popper)', '✓ 理论直觉好', '该个体当下生理状态具有特定发病倾向，但如何估计仍难。'],
        ['逻辑解释 (Keynes/Carnap)', '△ 需全证据原则', '要求利用全部可得证据，但权重分配无唯一先验规则。'],
        ['主观贝叶斯 (Ramsey/de Finetti)', '✓ 层次建模更新', '以基准人口为先验，依次按年龄/吸烟等特征似然比做贝叶斯条件更新！']
      ]
    },
    {
      id: 'atom', name: '单个放射性原子下一秒衰变（量子随机）',
      verdicts: [
        ['古典解释 (Laplace)', '✗ 失效', '衰变与不衰变绝非对称等可能。'],
        ['频率解释 (von Mises)', '✓ 集合频率有效', '对大量全同原子样本统计衰变比例极其精准。'],
        ['倾向解释 (Popper)', '✓ 最佳主场！', '量子力学赋予单个原子客观的内在衰变倾向，即使只看这一颗原子也有明确物理概率！'],
        ['逻辑解释 (Keynes/Carnap)', '△ 仅间接刻画', '本质是物理法则而非纯逻辑推导。'],
        ['主观贝叶斯 (Ramsey/de Finetti)', '✓ 主原则匹配', '遵循 Lewis 主原则（Principal Principle）：主观置信度对齐已知客观物理倾向！']
      ]
    }
  ]
  let cur = cases[1].id
  const host = el('div')

  function render() {
    const c = cases.find(x => x.id === cur) || cases[0]
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>概率哲学学派</th><th>适配度</th><th>核心诊断（Martin Peterson Ch. 7）</th></tr></thead>
      <tbody>${c.verdicts.map(v => `<tr><th>${v[0]}</th><td class="${v[1].startsWith('✓') ? 'q-pass' : v[1].startsWith('✗') ? 'q-fail' : ''}"><strong>${v[1]}</strong></td><td>${v[2]}</td></tr>`).join('')}</tbody></table>`
    host.replaceChildren(
      makeTabs(cases.map(x => [x.id, x.name]), cur, id => { cur = id; render() }),
      tblWrap,
      el('p', { className: 'lab-note', text: '五大解释没有谁能一统天下：客观物理与大样本实验偏爱频率/倾向，而面对不可重复的商业、政治或临床单次决策时，主观贝叶斯解释配合下一章的荷兰赌一致性公理成为核心支柱！' })
    )
  }
  root.append(host)
  render()
}

// B3-23 (dec-08): Ramsey-de Finetti Dutch Book Synthesizer (Unconditional + Conditional)
function mountDutchBook(root) {
  let mode = 'simple' // 'simple' | 'cond'
  let qAPct = 60, qNotAPct = 60
  let qABPct = 40, qBPct = 50, qAgivenBPct = 60
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['simple', '模式 A · 规范性荷兰赌：q(A) + q(¬A) ≠ 1 必亏套利'],
        ['cond', '模式 B · 条件概率荷兰赌：q(A∩B) ≠ q(B)·q(A|B) 三世界通杀']
      ], mode, m => { mode = m; render() }),
      makeBrief('dutch-book', mode)
    )
    if (mode === 'simple') {
      const res = dutchBookAnalysis(qAPct / 100, qNotAPct / 100, 100)
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('你的主观置信度 / 公平赌率 q(A)', qAPct, 0, 100, 5, '%', v => { qAPct = v; render() }),
        makeSlider('你的主观置信度 / 公平赌率 q(¬A)', qNotAPct, 0, 100, 5, '%', v => { qNotAPct = v; render() })
      )
      host.append(
        controls,
        makeMetrics([
          ['置信度之和 q(A) + q(¬A)', pct(res.sum, 0), res.coherent ? 'accent' : 'warn'],
          ['一致性体检', res.coherent ? '✓ 严格连贯（无套利！）' : '✗ 不连贯（可构造必赢荷兰赌！）', res.coherent ? 'accent' : 'warn'],
          ['庄家在世界 A / ¬A 的稳赚净利', res.coherent ? '0.00 元' : `+${res.sureProfit.toFixed(2)} 元（每百元）`, res.coherent ? 'accent' : 'warn']
        ]),
        el('p', {
          className: 'lab-note ' + (res.coherent ? 'q-pass' : 'q-fail'),
          text: res.coherent
            ? '此时 q(A) + q(¬A) = 100%，无论对手买还是卖，都无法构造出在两个世界里同时必赚的荷兰赌！'
            : res.direction === 'sell'
              ? `套利方案（庄家全卖）：按你的报价卖给你两张面值 100 元的赌票（押 A 收 ${qAPct} 元，押 ¬A 收 ${qNotAPct} 元，共收 ${qAPct + qNotAPct} 元）。不管现实是 A 还是 ¬A，你只能兑现其中 1 张得 100 元 → 你在所有世界里必净亏 ${res.sureProfit.toFixed(0)} 元！`
              : `套利方案（庄家全买）：按你的报价向你买下两张面值 100 元的赌票（共付你 ${qAPct + qNotAPct} 元）。不管现实是 A 还是 ¬A，庄家必赢 100 元 → 你在所有世界里必净亏 ${res.sureProfit.toFixed(0)} 元！`
        })
      )
      return
    }
    const res = conditionalDutchBook(qABPct / 100, qBPct / 100, qAgivenBPct / 100, 100)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('联合赌率 q(A ∩ B)', qABPct, 0, 100, 5, '%', v => { qABPct = v; render() }),
      makeSlider('事件 B 赌率 q(B)', qBPct, 10, 100, 5, '%', v => { qBPct = v; render() }),
      makeSlider('条件赌率 q(A | B)（若 ¬B 则退本金）', qAgivenBPct, 0, 100, 5, '%', v => { qAgivenBPct = v; render() })
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>可能世界</th><th>世界 A ∩ B</th><th>世界 ¬A ∩ B</th><th>世界 ¬B（条件赌约退还）</th></tr></thead>
      <tbody><tr class="${res.coherent ? '' : 'hi-denom'}"><th>庄家净收益（每百元）</th><td class="${res.coherent ? 'q-pass' : 'q-fail'}"><strong>+${res.profitAB.toFixed(2)} 元</strong></td><td class="${res.coherent ? 'q-pass' : 'q-fail'}"><strong>+${res.profitNotAB.toFixed(2)} 元</strong></td><td class="${res.coherent ? 'q-pass' : 'q-fail'}"><strong>+${res.profitNotB.toFixed(2)} 元</strong></td></tr></tbody>
    </table>`
    host.append(
      controls,
      makeMetrics([
        ['乘积理论值 q(B)·q(A|B)', pct(res.target, 1)],
        ['与你报价 q(A∩B) 偏差', (res.diff >= 0 ? '+' : '') + pct(res.diff, 1), res.coherent ? 'accent' : 'warn'],
        ['荷兰赌三世界通杀稳赚', res.coherent ? '0 元（连贯！）' : `+${res.sureProfit.toFixed(2)} 元`, res.coherent ? 'accent' : 'warn']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '只要 q(A∩B) ≠ q(B)·q(A|B)，庄家用三张票（押 A∩B、条件押 A|B、押 B）组合就能在全部三个互斥世界里赚走完全相同的无风险正利润！这正是贝叶斯条件概率乘法法则的实用主义公理证明！' })
    )
  }
  root.append(host)
  render()
}

// ==================== Batch 4 Tailored Interactive Labs (11 New Mounts) ====================

// B4-1 (prob-15): Poisson Process II — Merging, Thinning, Competing Clocks & Random Incidence Paradox
function mountPoissonSplit(root) {
  let l1 = 3.0, l2 = 2.0, keepPct = 40
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('过程 1 速率 λ₁（例如 1 路公交/小时）', l1, 0.5, 6, 0.5, ' 班/h', v => { l1 = v; render() }),
    makeSlider('过程 2 速率 λ₂（例如 2 路公交/小时）', l2, 0.5, 6, 0.5, ' 班/h', v => { l2 = v; render() }),
    makeSlider('独立随机分流保留比例 p（稀疏化）', keepPct, 10, 90, 10, '%', v => { keepPct = v; render() })
  )

  function render() {
    const res = poissonSplitMerge(l1, l2, keepPct / 100)
    const w1 = 440 * res.winProb1
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 124" role="img" aria-label="竞争指数时钟胜率与随机切入间隔长度翻倍示意图">
      <text x="20" y="22" font-size="12" font-weight="700" fill="#1e3a8a">竞争指数时钟：谁先到达？P(T₁ &lt; T₂) = λ₁ / (λ₁ + λ₂) = ${pct(res.winProb1, 1)}</text>
      <rect x="20" y="34" width="${w1}" height="24" rx="4" fill="#2563eb"/>
      <rect x="${20 + w1}" y="34" width="${440 - w1}" height="24" rx="4" fill="#ea580c"/>
      <text x="${20 + w1 / 2}" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${w1 > 120 ? '过程 1 先到 ' : ''}${pct(res.winProb1, 0)}</text>
      <text x="${20 + w1 + (440 - w1) / 2}" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${440 - w1 > 120 ? '过程 2 先到 ' : ''}${pct(1 - res.winProb1, 0)}</text>
      <text x="20" y="84" font-size="11.5" fill="#334155">普通间隔均值 1/λ = ${(res.typicalGap * 60).toFixed(1)} 分钟　｜　随机到站所在间隔的均值 2/λ = ${(res.inspectedGap * 60).toFixed(1)} 分钟</text>
      <text x="20" y="106" font-size="11" fill="#047857">独立分流后，A 流 (pλ₁ = ${res.thinnedRate.toFixed(2)}) 与 B 流 ((1−p)λ₁ = ${(l1 - res.thinnedRate).toFixed(2)}) 相互独立。</text>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['合并总速率 λ₁ + λ₂', res.mergedRate.toFixed(1) + ' 班/h', 'accent'],
        ['过程 1 先到概率 λ₁/(λ₁+λ₂)', pct(res.winProb1, 1)],
        ['随机切入整段间隔 E[L] = 2/λ', (res.inspectedGap * 60).toFixed(1) + ' 分钟', 'warn'],
        ['分流子过程速率 p·λ₁', res.thinnedRate.toFixed(2) + ' 班/h']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '随机切入悖论（Inspection Paradox）：你更容易落入较长的发车空档（长度偏倚抽样），因此你到达前的过去时间与到达后的未来等待时间各自均值均为 1/λ，相加得整段间隔均值 2/λ！' })
    )
  }
  root.append(controls, host)
  render()
}

// B4-2 (prob-16): Markov Chains I — Chapman-Kolmogorov P^n & State Classification
function mountMarkovGraph(root) {
  const presets = {
    ergodic: {
      name: '单常返非周期链（遍历收敛）',
      P: [[0.5, 0.5, 0.0], [0.2, 0.5, 0.3], [0.0, 0.4, 0.6]],
      classes: '状态 {1, 2, 3} 构成唯一常返类且含自环 → 周期 d = 1（非周期）！'
    },
    transient: {
      name: '含非常返态与吸收态（单向流出）',
      P: [[0.4, 0.4, 0.2], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]],
      classes: '状态 1 是非常返态（流出后永不返回）；状态 2 与状态 3 各自构成吸收常返类！'
    },
    periodic: {
      name: '周期链（d = 2 永久震荡不收敛）',
      P: [[0.0, 1.0, 0.0], [0.5, 0.0, 0.5], [0.0, 1.0, 0.0]],
      classes: '状态 {1, 2, 3} 常返但只能在偶数步回到 1、奇数步到达 2（周期 d = 2），Pⁿ 奇偶震荡！'
    }
  }
  let cur = 'ergodic', steps = 4
  const tabs = makeTabs(Object.entries(presets).map(([k, v]) => [k, v.name]), cur, id => {
    cur = id
    Array.from(tabs.children).forEach((button, i) => button.setAttribute('aria-pressed', String(Object.keys(presets)[i] === id)))
    render()
  })
  const briefSlot = el('div')
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(makeSlider('转移步数 n（计算 Chapman–Kolmogorov 矩阵 Pⁿ）', steps, 1, 25, 1, ' 步', v => { steps = v; render() }))

  function render() {
    briefSlot.replaceChildren(makeBrief('markov-graph', cur))
    const cfg = presets[cur]
    const Pn = matrixPower(cfg.P, steps)
    const tblWrap = el('div', { className: 'table-wrapper' })
    const rowsHtml = Pn.map((row, i) => `<tr><th>起点 S${i + 1}</th>${row.map(v => `<td>${v.toFixed(4)}</td>`).join('')}</tr>`).join('')
    tblWrap.innerHTML = `<table>
      <caption>${steps} 步转移概率矩阵 P^${steps}（第 i 行第 j 列 = P(X_${steps} = Sⱼ | X_0 = Sᵢ)）</caption>
      <thead><tr><th>起点 \\ 终点</th><th>状态 S₁</th><th>状态 S₂</th><th>状态 S₃</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>`
    host.replaceChildren(
      makeMetrics([
        ['当前计算步数', `n = ${steps} 步`, 'accent'],
        ['各起点到同一终点的最大概率差', Math.max(...Pn[0].map((_, j) => Math.max(...Pn.map(r => r[j])) - Math.min(...Pn.map(r => r[j])))).toFixed(4)]
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: cfg.classes + ' 把步数 n 拉大到 20–25，亲眼比较三类链的长期行为分化！' })
    )
  }
  root.append(tabs, briefSlot, controls, host)
  render()
}

// B4-3 (prob-17): Markov Chains II — Steady-State Convergence & Birth-Death Detailed Balance
function mountMarkovSteady(root) {
  let pBirth = 0.4, pDeath = 0.6
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('右移/到达概率 b', pBirth, 0.1, 0.4, 0.05, '', v => { pBirth = Number(v.toFixed(2)); render() }),
    makeSlider('左移/服务概率 d', pDeath, 0.1, 0.6, 0.05, '', v => { pDeath = Number(v.toFixed(2)); render() })
  )

  function render() {
    const pi = birthDeathStationary(pBirth, pDeath, 5)
    const maxPi = Math.max(0.25, ...pi) * 1.15
    const bars = pi.map((v, i) => {
      const h = (v / maxPi) * 116
      const x = 60 + i * 86
      return `<rect x="${x}" y="${148 - h}" width="52" height="${h}" rx="4" fill="#2563eb"/>
        <text x="${x + 26}" y="${142 - h}" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">${pct(v, 1)}</text>
        <text x="${x + 26}" y="165" text-anchor="middle" font-size="11" fill="#475569">状态 ${i}</text>`
    }).join('')
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 178" role="img" aria-label="生灭马尔可夫链细致平衡平稳分布柱状图">
      <line x1="40" y1="148" x2="500" y2="148" stroke="#64748b" stroke-width="1.5"/>
      ${bars}
      <text x="270" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">细致平衡方程 πᵢ·b = πᵢ₊₁·d ⇒ πᵢ ∝ (b/d)ⁱ（ρ = ${(pBirth / pDeath).toFixed(2)}）</text>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['流量比 ρ = b / d', (pBirth / pDeath).toFixed(2), 'accent'],
        ['空队列稳态概率 π₀', pct(pi[0], 1)],
        ['满队列稳态概率 π₄', pct(pi[4], 1), pi[4] > 0.35 ? 'warn' : ''],
        ['细致平衡校验 π₀·b vs π₁·d', `${(pi[0] * pBirth).toFixed(4)} = ${(pi[1] * pDeath).toFixed(4)}`, 'accent']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '这里 b + d ≤ 1，剩余概率留在原地，在边界向外的尝试也留在原地。任意相邻两状态间的长期向右流量 πᵢb 严格等于向左流量 πᵢ₊₁d（细致平衡）！这正是现代 MCMC 与 Metropolis–Hastings 采样的核心数学构造原理。' })
    )
  }
  root.append(controls, host)
  render()
}

// Keep the count, its visible label and its accessible value in sync as n changes.
function limitCount(slider, n) {
  const input = slider.querySelector('input')
  input.max = n
  input.dispatchEvent(new Event('input'))
}

// B4-4 (stat-16): Single Proportion — Wald vs Wilson Score vs Beta-Binomial & Sample Size
function mountOneProp(root) {
  let k = 4, n = 40, mePct = 3
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('观测成功数 k', k, 0, n, 1, ' 次', v => { k = v; render() }),
    makeSlider('样本量 n', n, 10, 200, 5, ' 例', v => { n = v; limitCount(controls.children[0], v) }),
    makeSlider('目标误差界限 ME（估算所需样本量）', mePct, 1, 10, 1, '%', v => { mePct = v; render() })
  )

  function render() {
    const pHat = k / n
    const se = Math.sqrt((pHat * (1 - pHat)) / n)
    const waldLo = pHat - 1.96 * se, waldHi = pHat + 1.96 * se
    const wilson = wilsonScoreCi(k, n)
    const bb = betaBinomialAnalysis(1, 1, n, k) // Uniform Beta(1,1) prior
    const reqN = sampleSizeForMarginOfError(mePct / 100, 0.5)
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>95% 区间构造方法</th><th>区间下界</th><th>区间上界</th><th>小样本 / 极端比例特性</th></tr></thead>
      <tbody>
        <tr><th>正态 Wald 区间（Ch. 16 基础）</th><td>${pct(waldLo, 1)}</td><td>${pct(waldHi, 1)}</td><td class="${k < 10 || n - k < 10 ? 'q-fail' : 'q-pass'}">${k === 0 || k === n ? '✗ 坍缩为零宽度！' : k < 10 || n - k < 10 ? '△ 低于成功-失败条件 10' : '✓ 满足条件'}</td></tr>
        <tr class="hi-denom"><th>Wilson 评分区间（推荐补充）</th><td><strong>${pct(wilson.low, 1)}</strong></td><td><strong>${pct(wilson.high, 1)}</strong></td><td class="q-pass">即使 k=0 仍有非零上界</td></tr>
        <tr><th>Beta(1,1) 贝叶斯可信区间</th><td>${pct(bb.credLow, 1)}</td><td>${pct(bb.credHigh, 1)}</td><td class="q-pass">✓ 精确后验 Beta(${bb.postAlpha}, ${bb.postBeta})</td></tr>
      </tbody>
    </table>`
    host.replaceChildren(
      makeMetrics([
        ['样本比例 p̂ = k/n', pct(pHat, 1), 'accent'],
        [`保守误差界 ±${mePct}% 所需最小样本量 n`, reqN.toLocaleString() + ' 人', 'accent']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '试着把成功数 k 拖到 0：经典 Wald 区间瞬间坍缩为荒谬的 [0%, 0%]，而 Wilson 评分区间与 Beta 贝叶斯区间依然稳健给出合理的非零上界！同时注意：把误差界 ME 减半，所需样本量 n 会约为原来的 4 倍。' })
    )
  }
  root.append(controls, host)
  render()
}

// B4-5 (stat-17): Two Proportions — Pooled HT vs Unpooled CI & Online A/B Peeking Inflation
function mountTwoProp(root) {
  let k1 = 14, n1 = 40, k2 = 11, n2 = 50
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('实验组成功数 k₁（OpenIntro CPR 14/40）', k1, 0, n1, 1, '', v => { k1 = v; render() }),
    makeSlider('实验组样本量 n₁', n1, 20, 300, 10, '', v => { n1 = v; limitCount(controls.children[0], v) }),
    makeSlider('对照组成功数 k₂（OpenIntro CPR 11/50）', k2, 0, n2, 1, '', v => { k2 = v; render() }),
    makeSlider('对照组样本量 n₂', n2, 20, 300, 10, '', v => { n2 = v; limitCount(controls.children[2], v) })
  )

  function render() {
    const st = twoPropTestAndCi(k1, n1, k2, n2)
    host.replaceChildren(
      makeMetrics([
        ['两组比例差 p̂₁ − p̂₂', (st.diff >= 0 ? '+' : '') + pct(st.diff, 2), 'accent'],
        ['检验用合并比例 p̂_pool', pct(st.pPool, 2)],
        ['假设检验 z / 双侧 p 值', st.z === null ? '合并标准误为零，无法计算' :
          `z = ${st.z.toFixed(2)} ｜ p ${st.pValue < 0.0001 ? '< 0.0001' : '= ' + st.pValue.toFixed(4)}`, !st.testOk ? 'warn' : st.pValue < 0.05 ? 'accent' : ''],
        ['95% 非合并置信区间', `[${pct(st.ciLow, 1)}, ${pct(st.ciHigh, 1)}]`, st.ciOk ? '' : 'warn']
      ]),
      el('p', { className: 'lab-note', text: `检验 H₀ 采用合并标准误 ${pct(st.sePool, 2)}，区间估计采用非合并标准误 ${pct(st.seUnpooled, 2)}。${st.testOk ? '' : '合并后的期望成功数或失败数小于 10，z 近似不可靠。'}${st.ciOk ? '' : '有组的实际成功数或失败数小于 10，Wald 区间不可靠。'}A/B 测试若每次查看都以 p < 0.05 提前停止，会增加误报风险。` })
    )
  }
  root.append(controls, host)
  render()
}

// B4-6 (stat-18): Two-Way Contingency Table Chi-Square Independence Test
function mountChisqTable(root) {
  let c00 = 35, c01 = 15, c10 = 20, c11 = 30
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('组 A 阳性观测 O₁₁', c00, 1, 80, 1, '', v => { c00 = v; render() }),
    makeSlider('组 A 阴性观测 O₁₂', c01, 1, 80, 1, '', v => { c01 = v; render() }),
    makeSlider('组 B 阳性观测 O₂₁', c10, 1, 80, 1, '', v => { c10 = v; render() }),
    makeSlider('组 B 阴性观测 O₂₂', c11, 1, 80, 1, '', v => { c11 = v; render() })
  )

  function render() {
    const mat = [[c00, c01], [c10, c11]]
    const res = chiSquareTableTest(mat)
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>列联表（观测 O / 括号内期望 E）</th><th>阳性</th><th>阴性</th><th>行合计</th></tr></thead>
      <tbody>
        <tr><th>组 A</th><td>${c00} <small>(E=${res.expected[0][0].toFixed(1)})</small></td><td>${c01} <small>(E=${res.expected[0][1].toFixed(1)})</small></td><td>${res.rowTotals[0]}</td></tr>
        <tr><th>组 B</th><td>${c10} <small>(E=${res.expected[1][0].toFixed(1)})</small></td><td>${c11} <small>(E=${res.expected[1][1].toFixed(1)})</small></td><td>${res.rowTotals[1]}</td></tr>
        <tr><th>列合计</th><td>${res.colTotals[0]}</td><td>${res.colTotals[1]}</td><td>${res.grandTotal}</td></tr>
      </tbody>
    </table>`
    host.replaceChildren(
      makeMetrics([
        ['卡方统计量 χ² = ∑(O−E)²/E', res.chi2.toFixed(3), 'accent'],
        ['自由度 df = (r−1)(c−1)', String(res.df)],
        ['卡方近似右尾 p 值', res.pValue < 0.0001 ? '< 0.0001' : res.pValue.toFixed(4), res.pValue < 0.05 ? 'accent' : ''],
        ['最小期望频数 E_min ≥ 5 检验', res.meetsCondition ? `✓ 满足 (${res.minExpected.toFixed(1)})` : `✗ 仅 ${res.minExpected.toFixed(1)} < 5，应改用 Fisher 精确检验！`, res.meetsCondition ? 'accent' : 'warn']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '本检验看右尾，χ² 越大代表观测频数偏离“独立假设期望表 E = 行总×列总/总计”越远！试试把某些格子调到极小触发 E_min < 5 的 Fisher 精确检验警示。' })
    )
  }
  root.append(controls, host)
  render()
}

// B4-7 (logic-25): FOL Identity & Cardinality Quantifiers (At least / At most / Exactly / ∃!)
function mountFolIdentity(root) {
  let flags = [true, true, false, false, false]
  const names = ['a', 'b', 'c', 'd', 'e']
  const host = el('div')

  function render() {
    const cnt = flags.filter(Boolean).length
    const btns = el('div', { className: 'lab-actions' })
    names.forEach((nm, i) => {
      const b = el('button', { type: 'button', text: `F(${nm}) = ${flags[i] ? '真 ✓' : '假 ×'}`, 'aria-pressed': String(flags[i]) })
      b.onclick = () => { flags[i] = !flags[i]; render() }
      btns.append(b)
    })
    const rows = [
      ['至少有 1 个 F', '∃x Fx', cnt >= 1],
      ['至少有 2 个 F', '∃x∃y (Fx ∧ Fy ∧ x ≠ y)', cnt >= 2],
      ['至多有 1 个 F（唯一性条件！）', '∀x∀y ((Fx ∧ Fy) → x = y)', cnt <= 1],
      ['恰好有 1 个 F（唯一存在 ∃!x Fx）', '∃x (Fx ∧ ∀y (Fy → y = x))', cnt === 1],
      ['恰好有 2 个 F', '∃x∃y (Fx ∧ Fy ∧ x ≠ y ∧ ∀z(Fz → (z=x ∨ z=y)))', cnt === 2]
    ]
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>数量陈述</th><th>严格 FOL 同一性公式（Ch. 25）</th><th>当前模型真值</th></tr></thead>
      <tbody>${rows.map(r => `<tr><th>${r[0]}</th><td><code>${r[1]}</code></td><td class="${r[2] ? 'q-pass' : 'q-fail'}"><strong>${r[2] ? '真 (T)' : '假 (F)'}</strong></td></tr>`).join('')}</tbody></table>`
    host.replaceChildren(
      el('p', { className: 'lab-note', text: '点击下方按钮开关论域 {a, b, c, d, e} 中各对象是否满足谓词 F，观察“至多 1 个”在 0 个时为何依然空真，以及为何必须写上 x ≠ y 才能表达“至少 2 个”！' }),
      btns,
      makeMetrics([['当前满足 F 的对象个数', cnt + ' 个', 'accent'], ['唯一存在 ∃!x Fx', cnt === 1 ? '真 (T)' : '假 (F)', cnt === 1 ? 'accent' : 'warn']]),
      tblWrap
    )
  }
  root.append(host)
  render()
}

// B4-8 (logic-26): FOL Syntax — Scope, Free vs. Bound Variables & Closed Sentences
function mountFolScope(root) {
  const formulas = [
    { expr: '∀x (Fx → Gx)', closed: true, free: '无', bound: '全部 x 均受 ∀x 约束', note: '无任何自由变元 → 是合法的 FOL 闭语句（Sentence），具备确定真假值！' },
    { expr: '∀x Fx → Gx', closed: false, free: 'Gx 中的 x 自由！', bound: 'Fx 中的 x 受 ∀x 约束', note: '经典作用域坑！∀x 没加外括号，作用域只覆盖紧邻的 Fx，导致右边的 Gx 裸露为自由变元 → 只是开公式，不是语句！' },
    { expr: '∃x ∀y (Rxy ∧ ¬Ryy)', closed: true, free: '无', bound: 'x 受 ∃x 约束，y 受 ∀y 约束', note: '双层嵌套括号将全部变元牢牢约束 → 合法闭语句。' },
    { expr: '∀x (Fx ∧ ∃y Rxz)', closed: false, free: '变元 z 自由！', bound: 'x 受 ∀x 约束，∃y 未绑定任何出现', note: '尽管出现了 ∀x 与 ∃y，但变元 z 没有被任何量词绑定 → 开公式，不是语句！' },
    { expr: '∀x (Fa → Gb)', closed: true, free: '无（空洞量化）', bound: '不含变元 x，但语法仍合法', note: 'a, b 是个体常元而非变元；在 forall x 语法下空洞量词 ∀x 允许出现，且它是合法闭语句！' }
  ]
  let idx = 0
  const host = el('div')

  function render() {
    const f = formulas[idx]
    host.replaceChildren(
      makeTabs(formulas.map((x, i) => [String(i), x.expr]), String(idx), k => { idx = Number(k); render() }),
      makeMetrics([
        ['合式闭语句（Sentence）判定', f.closed ? '✓ 闭语句（有真假）' : '✗ 开公式（含自由变元）', f.closed ? 'accent' : 'warn'],
        ['自由变元出现', f.free, f.closed ? '' : 'warn'],
        ['约束变元出现', f.bound]
      ]),
      el('p', { className: 'lab-note ' + (f.closed ? 'q-pass' : 'q-fail'), text: f.note })
    )
  }
  root.append(host)
  render()
}

// B4-9 (logic-27): Russell's Theory of Definite Descriptions (Wide vs. Narrow Negation)
function mountRussellDesc(root) {
  let kingCount = 0, isBald = false
  const host = el('div')

  const controls = el('div', { className: 'lab-controls' })
  controls.append(makeSlider('当今法国国王的数量（假想模型）', kingCount, 0, 2, 1, ' 位', v => { kingCount = v; render() }))
  const chkWrap = el('label', { className: 'lab-check' })
  const chk = el('input', { type: 'checkbox' })
  chk.checked = isBald
  chk.onchange = () => { isBald = chk.checked; render() }
  chkWrap.append(chk, document.createTextNode('该国王（若唯一存在）是秃头 B(x)'))
  controls.append(chkWrap)


  function render() {
    const r = russellDescriptionTruth(kingCount, isBald)
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table>
      <thead><tr><th>自然语言陈述</th><th>罗素 Ch. 27 展开式</th><th>当前真值</th></tr></thead>
      <tbody>
        <tr><th>肯定句：“当今法国国王是秃头”</th><td><code>∃x ((Kx ∧ ∀y(Ky→y=x)) ∧ Bx)</code></td><td class="${r.positive ? 'q-pass' : 'q-fail'}"><strong>${r.positive ? '真 (T)' : '假 (F)'}</strong></td></tr>
        <tr><th>窄作用域否定：“当今法国国王不是秃头”</th><td><code>∃x ((Kx ∧ ∀y(Ky→y=x)) ∧ ¬Bx)</code></td><td class="${r.narrowNeg ? 'q-pass' : 'q-fail'}"><strong>${r.narrowNeg ? '真 (T)' : '假 (F)'}</strong></td></tr>
        <tr class="hi-denom"><th>宽作用域否定：“并非（当今法国国王是秃头）”</th><td><code>¬∃x ((Kx ∧ ∀y(Ky→y=x)) ∧ Bx)</code></td><td class="${r.wideNeg ? 'q-pass' : 'q-fail'}"><strong>${r.wideNeg ? '真 (T)' : '假 (F)'}</strong></td></tr>
      </tbody>
    </table>`
    host.replaceChildren(
      makeMetrics([
        ['存在且唯一条件 ∃!x Kx', r.existsAndUnique ? '✓ 满足（恰 1 位）' : `✗ 失败（当前 ${kingCount} 位）`, r.existsAndUnique ? 'accent' : 'warn'],
        ['排中律得救？（肯定 vs 宽否定）', '恒一真一假 ✓', 'accent']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '当法国国王数 = 0（现实世界）或 = 2（不唯一）时，肯定句和窄作用域否定同为假。唯独宽作用域否定 ¬∃x(…∧Bx) 为真，一举保住了古典二值逻辑与排中律！' })
    )
  }
  root.append(controls, host)
  render()
}

// B4-10 (logic-28): FOL Scope Ambiguity Model Comparator
function mountFolAmbiguity(root) {
  let caseId = 'loves' // 'loves' | 'glitters'
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['loves', '经典歧义 1：“每个学生都读过某本书” (∀x∃y vs ∃y∀x)'],
        ['glitters', '经典歧义 2：“闪光的不全是金子” (∀x(Gx→¬Ox) vs ¬∀x(Gx→Ox))']
      ], caseId, id => { caseId = id; render() }),
      makeBrief('fol-ambiguity', caseId)
    )
    const tblWrap = el('div', { className: 'table-wrapper' })
    if (caseId === 'loves') {
      tblWrap.innerHTML = `<table>
        <thead><tr><th>形式化读法</th><th>自然语言精确释义</th><th>模型：小明只读《逻辑》，小红只读《统计》</th></tr></thead>
        <tbody>
          <tr class="hi-denom"><td><code>∀x (Sx → ∃y (By ∧ Rxy))</code></td><td>每位学生各自至少读过一本（可以是不同的书）</td><td class="q-pass"><strong>真 (T)</strong></td></tr>
          <tr><td><code>∃y (By ∧ ∀x (Sx → Rxy))</code></td><td>存在同一本书，所有学生都读过它</td><td class="q-fail"><strong>假 (F)</strong></td></tr>
        </tbody></table>`
      host.append(tblWrap, el('p', { className: 'lab-note', text: '仅仅调换 ∀x 与 ∃y 的顺序，后者（强陈述）蕴涵前者（弱陈述），反过来绝不成立！在数学中这就是“逐点连续 vs 一致连续”的天壤之别。' }))
      return
    }
    tblWrap.innerHTML = `<table>
      <thead><tr><th>形式化读法</th><th>自然语言精确释义</th><th>现实模型：纯金闪光，黄铜也闪光</th></tr></thead>
      <tbody>
        <tr><td><code>∀x (Gx → ¬Ox)</code>（否定窄作用域）</td><td>“凡是闪光的东西，全都不是金子”</td><td class="q-fail"><strong>假 (F)</strong></td></tr>
        <tr class="hi-denom"><td><code>¬∀x (Gx → Ox)</code>（等价 <code>∃x(Gx ∧ ¬Ox)</code>）</td><td>“并非所有闪光的东西都是金子”</td><td class="q-pass"><strong>真 (T)</strong></td></tr>
      </tbody></table>`
    host.append(tblWrap, el('p', { className: 'lab-note', text: '日常汉语和英语常把“不”放在动词前（“所有…都不是…”），极易把 ¬∀x(Gx→Ox) 误写为全称否定 ∀x(Gx→¬Ox)——一念之差真假全反！' }))
  }
  root.append(host)
  render()
}

// B4-11 (dec-09): Newcomb's Problem & Smoking-Lesion Medical Newcomb (EDT vs CDT)
function mountNewcomb(root) {
  let mode = 'newcomb' // 'newcomb' | 'smoking'
  let accPct = 95, priorPct = 50
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['newcomb', '模式 A · 纽科姆悖论（单盒 EDT vs 双盒 CDT）'],
        ['smoking', '模式 B · 假想的共同原因与干预']
      ], mode, m => { mode = m; render() }),
      makeBrief('newcomb', mode)
    )
    if (mode === 'newcomb') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('预测者对两种选择的对称条件准确率 p', accPct, 50, 99, 1, '%', v => { accPct = v; updatePayoffs() }),
        makeSlider('CDT 情境下的不透明盒装满概率 q', priorPct, 0, 100, 5, '%', v => { priorPct = v; updatePayoffs() })
      )
      const results = el('div')
      host.append(controls, results)
      updatePayoffs()

      function updatePayoffs() {
        const res = newcombAnalysis(accPct / 100, 1000000, 1000, priorPct / 100)
        const tblWrap = el('div', { className: 'table-wrapper' })
        tblWrap.innerHTML = `<table>
          <thead><tr><th>决策理论学派</th><th>只拿不透明盒 (1-Box)</th><th>两盒全拿 (2-Box)</th><th>理论推荐</th></tr></thead>
          <tbody>
            <tr><th>证据决策论 EDT（按条件概率 P(s|a)）</th><td>$${Math.round(res.edtOneBox).toLocaleString()}</td><td>$${Math.round(res.edtTwoBox).toLocaleString()}</td><td class="${res.edtChoice === 'one-box' ? 'q-pass' : 'q-fail'}"><strong>${res.edtChoice === 'one-box' ? '只拿一盒！' : '两盒全拿'}</strong></td></tr>
            <tr class="hi-denom"><th>因果决策论 CDT（按因果干预 P(s∥do(a))）</th><td>$${Math.round(res.cdtOneBox).toLocaleString()}</td><td>$${Math.round(res.cdtTwoBox).toLocaleString()}</td><td class="q-pass"><strong>永远两盒全拿（严格多赚 $1,000！）</strong></td></tr>
          </tbody>
        </table>`
        results.replaceChildren(
          makeMetrics([
            ['EDT 推荐', res.edtChoice === 'one-box' ? '单盒（看重好消息信号）' : '双盒', 'warn'],
            ['CDT 推荐', '双盒（因果严格支配 +$1,000）', 'accent']
          ]),
          tblWrap,
          el('p', { className: 'lab-note', text: '把准确率拉到 95%：EDT 按条件概率算出拿一盒期望 $950,000 远超两盒的 $51,000；但 CDT 指出：预测者昨天早就把钱放好锁死了，你今天的动作绝不能因果改变盒里有没有钱，无论空满两盒都比一盒严格多拿 $1,000！' })
        )
      }
      return
    }
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 156" role="img" aria-label="吸烟基因病变案例混杂因果图：共同原因基因 G 同时驱动吸烟和肺癌">
      <defs><marker id="arr-nc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ea580c"/></marker></defs>
      <circle cx="270" cy="36" r="24" fill="#fff7ed" stroke="#ea580c" stroke-width="2"/><text x="270" y="40" text-anchor="middle" font-size="11" font-weight="700" fill="#9a3412">病变基因 G</text>
      <line x1="250" y1="54" x2="150" y2="104" stroke="#ea580c" stroke-width="2.4" marker-end="url(#arr-nc)"/>
      <line x1="290" y1="54" x2="390" y2="104" stroke="#ea580c" stroke-width="2.4" marker-end="url(#arr-nc)"/>
      <line x1="174" y1="120" x2="364" y2="120" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="270" y="114" text-anchor="middle" font-size="10.5" fill="#64748b">假设此思想实验中无直接因果箭头</text>
      <rect x="82" y="102" width="92" height="36" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="128" y="124" text-anchor="middle" font-size="11" font-weight="700" fill="#1e40af">吸烟行为 S</text>
      <rect x="366" y="102" width="92" height="36" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="412" y="124" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">患癌结局 C</text>
    </svg>`
    host.append(
      svgBox,
      el('p', { className: 'lab-note', text: '这是一个假想因果图，设 G 同时影响 S 与 C，且 S 对 C 没有因果作用。在这个模型里，观察到 S 会改变对 G 的估计，干预 S 则不改变 G 的分布。删除 G → S 后再对 G 的原始分布加权即可计算干预概率。图中的假设不能用于推断真实吸烟风险。' })
    )
  }
  root.append(host)
  render()
}

// ==================== Final Batches (5–6) Tailored Interactive Labs (40 New Mounts) ====================

// prob-18: Markov Chains III — Gambler's Ruin & Absorbing Chain Solver
function mountMarkovAbsorb(root) {
  let N = 10, start = 4, pPct = 50
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('目标资金 N（吸收壁 0 与 N）', N, 4, 20, 1, ' 元', v => { N = v; if (start > N) start = N; limitCount(controls.children[1], N) }),
    makeSlider('初始资金 i', start, 0, N, 1, ' 元', v => { start = v; render() }),
    makeSlider('单局胜率 p', pPct, 30, 70, 1, '%', v => { pPct = v; render() })
  )
  function render() {
    const res = gamblersRuin(start, N, pPct / 100)
    const pts = res.h.map((v, i) => {
      const x = 44 + (i / N) * 452
      const y = 148 - v * 116
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
    const cx = 44 + (start / N) * 452
    const cy = 148 - res.winProb * 116
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="赌徒破产吸收概率曲线">
      <line x1="44" y1="148" x2="496" y2="148" stroke="#64748b" stroke-width="1.5"/>
      <line x1="44" y1="32" x2="44" y2="148" stroke="#64748b" stroke-width="1.5"/>
      <line x1="44" y1="90" x2="496" y2="90" stroke="#e2e8f0" stroke-dasharray="3 3"/>
      <line x1="44" y1="148" x2="496" y2="32" stroke="#cbd5e1" stroke-dasharray="4 4"/>
      <polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="#ea580c"/>
      <text x="270" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">从资金 i 出发先达 N 的吸收概率 hᵢ（虚线为公平对角线 i/N）</text>
      <text x="39" y="36" text-anchor="end" font-size="10" fill="#475569">100%</text>
      <text x="39" y="94" text-anchor="end" font-size="10" fill="#475569">50%</text>
      <text x="39" y="151" text-anchor="end" font-size="10" fill="#475569">0%</text>
      <text x="44" y="166" font-size="11" fill="#475569">破产 0</text>
      <text x="270" y="166" text-anchor="middle" font-size="10.5" fill="#475569">初始资金 i（橙点 = 当前 i = ${start}）</text>
      <text x="496" y="166" text-anchor="end" font-size="11" fill="#475569">目标 N=${N}</text>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['达成目标概率 hᵢ', pct(res.winProb, 2), 'accent'],
        ['最终破产概率 1 − hᵢ', pct(res.ruinProb, 2), res.ruinProb > 0.6 ? 'warn' : ''],
        ['期望吸收局数 μᵢ', res.expectedSteps.toFixed(1) + ' 局'],
        ['优势比 q/p', ((100 - pPct) / pPct).toFixed(2)]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '把胜率 p 从 50% 稍微下调到 48% 或 45%：吸收概率曲线立刻剧烈下凹！哪怕仅差几个百分点，只要目标壁足够远，在首步差分方程 hᵢ = p·hᵢ₊₁ + q·hᵢ₋₁ 下破产几乎注定。' })
    )
  }
  root.append(controls, host)
  render()
}

// prob-19: WLLN & Concentration Bounds (Markov vs Chebyshev vs Hoeffding)
function mountWllnBounds(root) {
  let n = 100, epsPct = 10, pPct = 50
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('独立样本量 n（Bernoulli 样本均值 Mₙ）', n, 10, 1000, 10, ' 次', v => { n = v; render() }),
    makeSlider('容许偏差 ε（检验 |Mₙ − p| ≥ ε）', epsPct, 2, 30, 1, '%', v => { epsPct = v; render() }),
    makeSlider('真实成功概率 p', pPct, 10, 90, 5, '%', v => { pPct = v; render() })
  )
  function render() {
    const p = pPct / 100, eps = epsPct / 100
    const sdMean = Math.sqrt((p * (1 - p)) / n)
    const mk = markovBound(p, p + eps)
    const ch = chebyshevBound(sdMean, eps)
    const hf = hoeffdingBound(n, eps, 1)
    const exactNormal = Math.min(1, 2 * (1 - normalCdf(eps / sdMean)))
    const rows = [
      ['马尔可夫单侧界 P(Mₙ ≥ p+ε) ≤ p/(p+ε)', mk, '仅需非负与期望，不随 n 衰减！'],
      ['切比雪夫不等式 ≤ p(1−p)/(nε²)', ch, '按 1/n 多项式衰减，直接证出 WLLN'],
      ['Hoeffding 集中界 ≤ 2·exp(−2nε²)', hf, '按指数级 exp(−2nε²) 极速收紧！'],
      ['渐近正态双侧近似（参考真实尾概率）', exactNormal, '实际尾部衰减比切比雪夫严得多']
    ]
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>尾部概率上界 / 近似</th><th>数值</th><th>随样本量 n 的收敛特征</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr class="${i === 2 ? 'hi-denom' : ''}"><th>${r[0]}</th><td><strong>${r[1] < 0.0001 ? '< 0.01%' : pct(r[1], 2)}</strong></td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`
    host.replaceChildren(
      makeMetrics([
        ['样本均值标准差 σ/√n', sdMean.toFixed(4), 'accent'],
        ['切比雪夫上界', pct(ch, 2)],
        ['Hoeffding 指数界', hf < 0.0001 ? '< 0.01%' : pct(hf, 2), 'accent']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '把样本量 n 拉到 500：切比雪夫界稳稳保证 Var(Mₙ)/ε² → 0（这就是弱大数定律的严格证明），而利用有界性 [0,1] 的 Hoeffding 界呈指数级坍塌至近乎为零！' })
    )
  }
  root.append(controls, host)
  render()
}

// prob-20: CLT Simulator + De Moivre-Laplace Continuity Correction + Cauchy Failure
function mountCltApprox(root) {
  let mode = 'dml' // 'dml' | 'sim'
  let n = 30, pPct = 40, a = 10, b = 15
  let parentKind = 'exp', simN = 20
  const host = el('div')
  function render() {
    host.replaceChildren(
      makeTabs([
        ['dml', '模式 A · 二项正态近似与 ±0.5 连续性修正'],
        ['sim', '模式 B · CLT 抽样分布模拟 vs 柯西重尾失效']
      ], mode, m => { mode = m; render() }),
      makeBrief('clt-approx', mode)
    )
    if (mode === 'dml') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('二项试验次数 n', n, 10, 80, 2, '', v => { n = v; if (a > n) a = n; if (b > n) b = n; render() }),
        makeSlider('单次成功概率 p', pPct, 10, 90, 5, '%', v => { pPct = v; render() }),
        makeSlider('区间下界 a', a, 0, n, 1, '', v => { a = v; render() }),
        makeSlider('区间上界 b', b, 0, n, 1, '', v => { b = v; render() })
      )
      const res = binomNormalApprox(n, pPct / 100, a, b)
      const tblWrap = el('div', { className: 'table-wrapper' })
      tblWrap.innerHTML = `<table><thead><tr><th>计算方法</th><th>P(${res.lo} ≤ Sₙ ≤ ${res.hi})</th><th>与精确二项的绝对误差</th></tr></thead>
        <tbody>
          <tr><th>精确二项求和 ∑ C(n,k)pᵏ(1−p)ⁿ⁻ᵏ</th><td><strong>${pct(res.exact, 3)}</strong></td><td>基准真值 (0)</td></tr>
          <tr><th>无修正正态近似 Φ((b−μ)/σ) − Φ((a−μ)/σ)</th><td>${pct(res.plain, 3)}</td><td class="q-fail">${pct(res.errPlain, 3)}</td></tr>
          <tr class="hi-denom"><th>De Moivre–Laplace 半整数修正 [a−0.5, b+0.5]</th><td><strong>${pct(res.corrected, 3)}</strong></td><td class="q-pass"><strong>${pct(res.errCorrected, 3)}</strong></td></tr>
        </tbody></table>`
      host.append(
        controls,
        makeMetrics([
          ['均值 μ = np / 标准差 σ', `${res.mean.toFixed(1)} / ${res.sd.toFixed(2)}`, 'accent'],
          ['半整数修正后误差', pct(res.errCorrected, 3), 'accent']
        ]),
        tblWrap,
        el('p', { className: 'lab-note', text: '试试把 a = b（单点概率，如 P(S₃₀ = 12)）：无修正正态积分直接得出荒谬的 0%，而把整数点扩成 [11.5, 12.5] 后与精确二项概率高度吻合！' })
      )
      return
    }
    const subTabs = makeTabs([
      ['exp', '右偏指数 Exp(1)（方差有限）'],
      ['bernoulli', '离散 Bern(0.2)（方差有限）'],
      ['cauchy', '标准柯西 Cauchy（期望方差不存在！）']
    ], parentKind, k => { parentKind = k; render() })
    const controls = el('div', { className: 'lab-controls' })
    controls.append(makeSlider('每次求平均的样本量 n', simN, 1, 80, 1, '', v => { simN = v; render() }))
    let vals = [], note = ''
    if (parentKind === 'cauchy') {
      for (let t = 0; t < 240; t++) {
        let s = 0
        for (let i = 0; i < simN; i++) s += Math.tan(Math.PI * (Math.random() - 0.5))
        vals.push(s / simN)
      }
      const extreme = vals.filter(v => Math.abs(v) > 5).length
      note = `哪怕 n = ${simN}，柯西样本均值依然严格服从同一柯西分布！240 次模拟中仍有 ${extreme} 次落到 |Mₙ| > 5 的极端尾部——因为方差无穷大，CLT 与 WLLN 全部失效！`
    } else {
      const sim = cltSampleMeans(parentKind, simN, 300)
      vals = sim.means
      note = `理论均值 ${sim.theoMean.toFixed(2)}，理论标准误 σ/√n = ${sim.theoSe.toFixed(3)}，模拟标准误 ${sim.empSe.toFixed(3)}。随 n 增大，无论母分布多偏斜，Mₙ 都迅速收敛成对称钟形！`
    }
    const clipped = vals.filter(v => Number.isFinite(v) && Math.abs(v) < 12)
    const minV = parentKind === 'cauchy' ? -6 : Math.min(...clipped)
    const maxV = parentKind === 'cauchy' ? 6 : Math.max(...clipped)
    const bins = 16, counts = Array(bins).fill(0)
    for (const v of clipped) {
      if (v < minV || v > maxV) continue
      const idx = Math.min(bins - 1, Math.floor(((v - minV) / Math.max(1e-6, maxV - minV)) * bins))
      counts[idx]++
    }
    const maxC = Math.max(1, ...counts)
    const bars = counts.map((c, i) => {
      const h = (c / maxC) * 108
      const x = 40 + i * 28.5
      return `<rect x="${x.toFixed(1)}" y="${(140 - h).toFixed(1)}" width="24" height="${h.toFixed(1)}" rx="3" fill="${parentKind === 'cauchy' ? '#dc2626' : '#2563eb'}"/>`
    }).join('')
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 174" role="img" aria-label="样本均值经验直方图">
      <path d="M36 28V140H504" fill="none" stroke="#64748b" stroke-width="1.5"/>
      ${bars}
      <text x="270" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">样本均值 M_${simN} 经验分布直方图（纵轴 = 命中模拟轮数）</text>
      <text x="32" y="38" text-anchor="end" font-size="9.5" fill="#475569">${maxC}</text>
      <text x="32" y="142" text-anchor="end" font-size="9.5" fill="#475569">0</text>
      <text x="36" y="158" font-size="10" fill="#475569">${minV.toFixed(2)}</text>
      <text x="270" y="158" text-anchor="middle" font-size="10.5" fill="#475569">样本均值 M_${simN} 取值区间</text>
      <text x="504" y="158" text-anchor="end" font-size="10" fill="#475569">${maxV.toFixed(2)}</text>
    </svg>`
    host.append(subTabs, controls, svgBox, el('p', { className: 'lab-note ' + (parentKind === 'cauchy' ? 'q-fail' : ''), text: note }))
  }
  root.append(host)
  render()
}

// prob-21: Bayesian Inference I — MAP Mode vs LMS Posterior Mean vs MLE (Beta-Binomial)
function mountBayesMapLms(root) {
  let alpha = 2, beta = 5, n = 10, k = 7
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('先验 Beta 参数 α（虚拟成功）', alpha, 1, 15, 1, '', v => { alpha = v; render() }),
    makeSlider('先验 Beta 参数 β（虚拟失败）', beta, 1, 15, 1, '', v => { beta = v; render() }),
    makeSlider('观测总次数 n', n, 1, 60, 1, ' 次', v => { n = v; if (k > n) k = n; limitCount(controls.children[3], n) }),
    makeSlider('观测成功数 k', k, 0, n, 1, ' 次', v => { k = v; render() })
  )
  function render() {
    const an = betaBinomialAnalysis(alpha, beta, n, k)
    const maxY = Math.max(2, ...an.points.map(p => Math.max(p.prior, p.post))) * 1.1
    const pathOf = key => an.points.map(p => `${(40 + p.th * 460).toFixed(1)},${(150 - (p[key] / maxY) * 116).toFixed(1)}`).join(' ')
    const xMap = 40 + an.postMap * 460
    const xLms = 40 + an.postMean * 460
    const xMle = 40 + an.mle * 460
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="先验与后验密度曲线及 MAP、LMS、MLE 位置对比">
      <line x1="40" y1="150" x2="500" y2="150" stroke="#64748b" stroke-width="1.5"/>
      <polyline points="${pathOf('prior')}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
      <polyline points="${pathOf('post')}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
      <line x1="${xMap.toFixed(1)}" y1="30" x2="${xMap.toFixed(1)}" y2="150" stroke="#ea580c" stroke-width="2"/>
      <line x1="${xLms.toFixed(1)}" y1="30" x2="${xLms.toFixed(1)}" y2="150" stroke="#059669" stroke-width="2"/>
      <line x1="${xMle.toFixed(1)}" y1="30" x2="${xMle.toFixed(1)}" y2="150" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="3 3"/>
      <text x="270" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">灰虚线=先验 Beta(${alpha},${beta}) ｜ 蓝线=后验 Beta(${an.postAlpha},${an.postBeta})</text>
      <text x="40" y="168" font-size="10.5" fill="#ea580c">橙=MAP 众数 ${an.postMap.toFixed(3)}</text>
      <text x="210" y="168" font-size="10.5" fill="#059669">绿=LMS 后验均值 ${an.postMean.toFixed(3)}</text>
      <text x="400" y="168" font-size="10.5" fill="#7c3aed">紫虚=MLE ${an.mle.toFixed(3)}</text>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['MAP 最大后验众数 (α+k−1)/(α+β+n−2)', an.postMap.toFixed(3), 'warn'],
        ['LMS 后验均值 E[Θ|X] = (α+k)/(α+β+n)', an.postMean.toFixed(3), 'accent'],
        ['频率派 MLE = k/n', an.mle.toFixed(3)],
        ['95% 贝叶斯可信区间', `[${an.credLow.toFixed(3)}, ${an.credHigh.toFixed(3)}]`]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '不对称后验下，最小化均方误差的 LMS 估计量（后验重心）与最大化后验峰值的 MAP 估计量并不重合！当 n 增大，数据压倒先验，MAP、LMS 与 MLE 三者逐渐合拢。' })
    )
  }
  root.append(controls, host)
  render()
}

// prob-22: Bayesian Inference II — Normal-Normal Precision Shrinkage & LLMS Orthogonality
function mountNormalLlms(root) {
  let mu0 = 0, sigma0 = 2, sigma = 2, obsMean = 4, n = 4
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('先验均值 μ₀', mu0, -5, 5, 0.5, '', v => { mu0 = v; render() }),
    makeSlider('先验标准差 σ₀', sigma0, 0.5, 5, 0.5, '', v => { sigma0 = v; render() }),
    makeSlider('单次观测噪声 σ', sigma, 0.5, 5, 0.5, '', v => { sigma = v; render() }),
    makeSlider('样本均值 x̄', obsMean, -5, 8, 0.5, '', v => { obsMean = v; render() }),
    makeSlider('独立观测次数 n', n, 1, 40, 1, ' 次', v => { n = v; render() })
  )
  function render() {
    const res = normalNormalBayes(mu0, sigma0, sigma, obsMean, n)
    const llms = llmsEstimate(mu0, sigma0 * sigma0, mu0, sigma0 * sigma0 + (sigma * sigma) / n, sigma0 * sigma0, obsMean)
    host.replaceChildren(
      makeMetrics([
        ['先验精度权重 w_prior', pct(res.wPrior, 1)],
        ['数据精度权重 w_data', pct(res.wData, 1), 'accent'],
        ['后验精确 LMS (= MAP = LLMS)', res.postMean.toFixed(3), 'accent'],
        ['后验标准差 σ_post（恒小于先验与数据 SE）', res.postSd.toFixed(3)]
      ]),
      el('p', { className: 'lab-note', text: `正态先验 + 正态观测中，后验均值恰好等于先验均值与样本均值按精度（方差倒数）加权的收缩均值：${res.wPrior.toFixed(2)}×(${mu0}) + ${res.wData.toFixed(2)}×(${obsMean}) = ${res.postMean.toFixed(3)}，且与线性最小均方估计 LLMS (${llms.xHat.toFixed(3)}) 完全一致，估计误差均方值 MSE = ${llms.mse.toFixed(3)}！` })
    )
  }
  root.append(controls, host)
  render()
}

// prob-23: Classical Inference I — MLE, Unbiasedness vs MSE & Fisher/CRLB
function mountMleCrlb(root) {
  let dist = 'bernoulli', param = 0.3, n = 40
  const host = el('div')
  function render() {
    const tabs = makeTabs([
      ['bernoulli', 'Bernoulli(p) · MLE = X̄'],
      ['exponential', 'Exponential(λ) · MLE = 1/X̄'],
      ['normal-mean', 'Normal(μ, σ²) · 已知 σ 估 μ']
    ], dist, d => {
      dist = d
      param = d === 'bernoulli' ? 0.3 : d === 'exponential' ? 1.5 : 2.0
      render()
    })
    const controls = el('div', { className: 'lab-controls' })
    if (dist === 'bernoulli') controls.append(makeSlider('真实参数 p', Math.round(param * 100), 10, 90, 5, '%', v => { param = v / 100; render() }))
    else if (dist === 'exponential') controls.append(makeSlider('真实速率 λ', param, 0.5, 4, 0.25, '', v => { param = v; render() }))
    else controls.append(makeSlider('已知总体标准差 σ', param, 0.5, 5, 0.5, '', v => { param = v; render() }))
    controls.append(makeSlider('独立样本量 n', n, 5, 200, 5, '', v => { n = v; render() }))
    const res = fisherCrlb(dist, param, n)
    host.replaceChildren(
      tabs, makeBrief('mle-crlb', dist), controls,
      makeMetrics([
        ['单样本 Fisher 信息 I₁(θ)', res.infoOne.toFixed(3)],
        ['总 Fisher 信息 Iₙ(θ) = n·I₁(θ)', res.fisherN.toFixed(1), 'accent'],
        ['Cramér–Rao 方差下界 1/Iₙ(θ)', res.crlb.toFixed(5), 'accent'],
        ['渐近最优标准误 √CRLB', res.asympSe.toFixed(4)]
      ]),
      el('p', { className: 'lab-note', text: '任何无偏估计量的方差都绝不可能低于 Cramér–Rao 下界 1/[n·I₁(θ)]！而在正则条件下，极大似然估计量 MLE 既具有一致性，其渐近方差也恰好达到这一理论极限。' })
    )
  }
  root.append(host)
  render()
}

// prob-24: Classical Inference II — 100-Sample Frequentist CI Coverage Simulator
function mountCiCoverage(root) {
  let n = 25, confPct = 95, trueMu = 50, sigma = 10
  let intervals = []
  const host = el('div')
  function gen() {
    const z = normalQuantile(0.5 + confPct / 200)
    const se = sigma / Math.sqrt(n)
    intervals = []
    for (let i = 0; i < 40; i++) {
      let s = 0
      for (let j = 0; j < n; j++) {
        const u1 = Math.max(1e-12, Math.random()), u2 = Math.random()
        s += trueMu + sigma * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
      }
      const xbar = s / n
      const lo = xbar - z * se, hi = xbar + z * se
      intervals.push({ lo, hi, hit: lo <= trueMu && trueMu <= hi })
    }
  }
  gen()
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('置信水平 1 − α', confPct, 80, 99, 1, '%', v => { confPct = v; gen(); render() }),
    makeSlider('每次抽样样本量 n', n, 10, 100, 5, '', v => { n = v; gen(); render() })
  )
  const rerun = el('button', { type: 'button', className: 'primary-btn small-btn', text: '重新独立抽样 40 组区间' })
  rerun.onclick = () => { gen(); render() }
  function render() {
    const hits = intervals.filter(x => x.hit).length
    const lines = intervals.map((iv, idx) => {
      const y = 26 + idx * 4.2
      const x1 = Math.max(20, Math.min(520, 270 + (iv.lo - trueMu) * 16))
      const x2 = Math.max(20, Math.min(520, 270 + (iv.hi - trueMu) * 16))
      return `<line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${iv.hit ? '#2563eb' : '#dc2626'}" stroke-width="2.4"/>`
    }).join('')
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 206" role="img" aria-label="40 组独立置信区间覆盖固定总体均值模拟图">
      <line x1="270" y1="18" x2="270" y2="198" stroke="#0f172a" stroke-width="1.8" stroke-dasharray="4 3"/>
      ${lines}
      <text x="270" y="13" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">竖虚线为固定真值 μ=${trueMu}（蓝=命中，红=漏失）</text>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['名义置信水平', confPct + '%', 'accent'],
        ['本次 40 组命中率', `${hits} / 40 (${pct(hits / 40, 1)})`, hits / 40 >= confPct / 100 - 0.1 ? 'accent' : 'warn'],
        ['区间半宽 z·σ/√n', (normalQuantile(0.5 + confPct / 200) * sigma / Math.sqrt(n)).toFixed(2)]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '频率派核心纪律：真参数 μ 是钉死不动的竖线，随机跳动的是每次抽样算出的区间！“95% 置信”刻画的是长期重复抽样方法的命中率，而非某一条已算死区间的事后概率（对比贝叶斯可信区间）。' })
    )
  }
  root.append(controls, el('div', { className: 'lab-actions' }, rerun), host)
  render()
}

// prob-25: Classical Inference III — Neyman-Pearson Optimal LRT (α, β, Power)
function mountNpLrt(root) {
  let mu1 = 0.6, n = 25, alphaPct = 5
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('备择真均值 μ₁（原假设 μ₀ = 0, σ = 1）', mu1, 0.2, 1.4, 0.1, '', v => { mu1 = Number(v.toFixed(1)); render() }),
    makeSlider('样本量 n', n, 5, 100, 5, '', v => { n = v; render() }),
    makeSlider('第一类错误上限 α', alphaPct, 1, 20, 1, '%', v => { alphaPct = v; render() })
  )
  function render() {
    const res = neymanPearsonGaussian(0, mu1, 1, n, alphaPct / 100)
    host.replaceChildren(
      makeMetrics([
        ['Neyman–Pearson 临界拒绝阈值 c', `X̄ ≥ ${res.thresholdMean.toFixed(3)}`, 'accent'],
        ['第一类错误 α（误报）', pct(res.alpha, 1)],
        ['第二类错误 β（漏报）', pct(res.beta, 1), res.beta > 0.2 ? 'warn' : ''],
        ['最大可达统计功效 1 − β', pct(res.power, 1), res.power >= 0.8 ? 'accent' : 'warn']
      ]),
      el('p', { className: 'lab-note', text: 'Neyman–Pearson 引理证明：在固定第一类错误率 α 的全部检验规则中，似然比检验 LRT（等价于对充分统计量 X̄ 设单侧阈值 c）唯一达到最高的统计功效 1 − β！收紧 α 会不可避免地抬高 β，唯有增大样本量 n 才能同时压低两类错误。' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-19: One-Sample Mean — Student t Heavy Tails vs Standard Normal Z & t-Test/CI
function mountOneMeanT(root) {
  let df = 5, xbar = 54, s = 12, mu0 = 50
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('自由度 df = n − 1（对比 t 分布重尾 vs Z）', df, 1, 60, 1, '', v => { df = v; render() }),
    makeSlider('样本均值 x̄', xbar, 40, 65, 0.5, '', v => { xbar = v; render() }),
    makeSlider('样本标准差 s', s, 2, 25, 1, '', v => { s = v; render() }),
    makeSlider('原假设均值 μ₀', mu0, 40, 60, 1, '', v => { mu0 = v; render() })
  )
  function render() {
    const n = df + 1
    const se = s / Math.sqrt(n)
    const tStat = (xbar - mu0) / se
    const pVal = Math.min(1, 2 * (1 - studentTCdf(Math.abs(tStat), df)))
    const tCrit = studentTQuantile(0.975, df)
    const zCrit = 1.96
    const ptsZ = [], ptsT = []
    for (let i = -40; i <= 40; i++) {
      const x = i * 0.1
      const px = 270 + x * 58
      ptsZ.push(`${px.toFixed(1)},${(148 - normalPdf(x) * 280).toFixed(1)}`)
      ptsT.push(`${px.toFixed(1)},${(148 - studentTPdf(x, df) * 280).toFixed(1)}`)
    }
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 176" role="img" aria-label="Student t 分布与标准正态分布密度重叠图">
      <line x1="36" y1="148" x2="504" y2="148" stroke="#64748b" stroke-width="1.5"/>
      <line x1="270" y1="28" x2="270" y2="148" stroke="#e2e8f0" stroke-dasharray="3 3"/>
      <polyline points="${ptsZ.join(' ')}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
      <polyline points="${ptsT.join(' ')}" fill="none" stroke="#2563eb" stroke-width="2.5"/>
      <text x="270" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">灰虚线=标准正态 N(0,1) (Z*=${zCrit}) ｜ 蓝实线=t(df=${df}) (t*=${tCrit.toFixed(3)})</text>
      <g font-size="10" fill="#475569" text-anchor="middle">
        <text x="38" y="164">−4</text><text x="154" y="164">−2</text><text x="270" y="164">0</text><text x="386" y="164">+2</text><text x="502" y="164">+4</text>
      </g>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['95% 临界值 t* vs Z*', `${tCrit.toFixed(3)} vs 1.960`, df < 10 ? 'warn' : 'accent'],
        ['检验统计量 t = (x̄−μ₀)/(s/√n)', tStat.toFixed(3), 'accent'],
        ['双侧精确 p 值', pVal < 0.0001 ? '< 0.0001' : pVal.toFixed(4), pVal < 0.05 ? 'accent' : ''],
        ['95% t 置信区间', `[${(xbar - tCrit * se).toFixed(2)}, ${(xbar + tCrit * se).toFixed(2)}]`]
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '把 df 调到 1–3：用样本标准差 s 替代未知总体 σ 引入额外不确定性，使 t 分布两尾比正态厚得多（df=2 时 95% 临界值高达 4.303！）；当 df ≥ 30，t 分布迅速贴近标准正态。' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-20: Two Independent Means — Welch Two-Sample t-Test & Effect Size
function mountTwoMeanWelch(root) {
  let shift = 4, sd2 = 8
  const g1 = [72, 75, 78, 74, 80, 77, 73, 79, 76, 81]
  const base2 = [68, 70, 72, 69, 75, 73, 67, 74, 71, 76]
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('两独立组真实均值位移 Δ', shift, -4, 12, 1, ' 分', v => { shift = v; render() }),
    makeSlider('组 2 组内离散倍率（检验异方差 Welch 自由度）', sd2, 4, 24, 2, '', v => { sd2 = v; render() })
  )
  function render() {
    const mBase = base2.reduce((a, b) => a + b, 0) / base2.length
    const g2 = base2.map(x => (76.5 - shift) + (x - mBase) * (sd2 / 3.0))
    const res = welchTwoSampleT(g1, g2)
    host.replaceChildren(
      makeMetrics([
        ['两组均值差 x̄₁ − x̄₂', res.diff.toFixed(2), 'accent'],
        ['Welch 标准误 √(s₁²/n₁ + s₂²/n₂)', res.se.toFixed(2)],
        ['Welch–Satterthwaite 有效自由度', res.dfWelch.toFixed(2) + ' (朴素 min(n−1)=9)'],
        ['Welch t / 双侧 p 值', `t=${res.tStat.toFixed(2)} ｜ p=${res.pValue < 0.0001 ? '<0.0001' : res.pValue.toFixed(4)}`, res.pValue < 0.05 ? 'accent' : ''],
        ['95% Welch 置信区间', `[${res.ciLow.toFixed(2)}, ${res.ciHigh.toFixed(2)}]`],
        ['效应量 Cohen’s d', res.cohenD.toFixed(2)]
      ]),
      el('p', { className: 'lab-note', text: 'OpenIntro IMS 推荐默认使用不假设方差相等的 Welch t 检验：即便两组方差悬殊，Welch 自由度会自动保守下调，稳健保护第一类错误率！若存在极端离群值且小样本，则应辅以随机化置换或 Wilcoxon 秩和检验。' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-21: Paired Means vs Naive Unpaired t-Test Side-by-Side
function mountPairedMeans(root) {
  let noise = 15, delta = 4
  const host = el('div')
  const baseSubj = [-1.4, -1.0, -0.7, -0.4, -0.1, 0.2, 0.5, 0.8, 1.1, 1.5]
  const diffNoise = [-1.1, 0.8, -0.5, 1.2, -0.9, 0.6, 1.0, -0.7, 0.4, -0.8]
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('个体基线差异幅度（如教材原价差异 / 患者基线）', noise, 2, 40, 2, '', v => { noise = v; render() }),
    makeSlider('真实配对处理差值 δ', delta, 0, 10, 0.5, '', v => { delta = v; render() })
  )
  function render() {
    const ys = baseSubj.map(z => 100 + noise * z)
    const xs = ys.map((y, i) => y + delta + diffNoise[i] * 1.6)
    const res = pairedVsUnpairedT(xs, ys)
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>分析方法（同一批 10 对数据！）</th><th>标准误 SE</th><th>t 统计量</th><th>双侧 p 值</th><th>95% 置信区间</th></tr></thead>
      <tbody>
        <tr class="hi-denom"><th>✓ 配对单样本 t 检验（先做差 dᵢ = xᵢ − yᵢ）</th><td><strong>${res.paired.se.toFixed(2)}</strong></td><td><strong>${res.paired.tStat.toFixed(2)}</strong></td><td class="${res.paired.pValue < 0.05 ? 'q-pass' : ''}"><strong>${res.paired.pValue < 0.0001 ? '< 0.0001' : res.paired.pValue.toFixed(4)}</strong></td><td>[${res.paired.ciLow.toFixed(2)}, ${res.paired.ciHigh.toFixed(2)}]</td></tr>
        <tr><th>✗ 错当独立两样本 Welch t 检验</th><td>${res.unpaired.se.toFixed(2)}</td><td>${res.unpaired.tStat.toFixed(2)}</td><td class="${res.unpaired.pValue < 0.05 ? 'q-pass' : 'q-fail'}">${res.unpaired.pValue < 0.0001 ? '< 0.0001' : res.unpaired.pValue.toFixed(4)}</td><td>[${res.unpaired.ciLow.toFixed(2)}, ${res.unpaired.ciHigh.toFixed(2)}]</td></tr>
      </tbody></table>`
    host.replaceChildren(
      makeMetrics([
        ['配对观测相关系数 r', res.r.toFixed(3), 'accent'],
        ['配对 SE / 非配对 SE 压缩比', pct(res.seReductionRatio, 1), 'accent']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '把个体基线差异调大到 30：非配对检验的 SE 爆炸，p 值彻底淹没在个体噪声里；而配对做差 dᵢ = xᵢ − yᵢ 直接消掉共同个体效应，让真实效应 δ 清晰浮现！' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-22: One-Way ANOVA F-Test & Bonferroni Pairwise Threshold
function mountAnovaF(root) {
  let gap = 5, spread = 4
  const host = el('div')
  const z = [-1.4, -0.8, -0.3, 0.2, 0.7, 1.6]
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('三组均值间距（驱动组间均方 MSG）', gap, 0, 12, 0.5, '', v => { gap = v; render() }),
    makeSlider('各组内部波动幅度（驱动组内均方 MSE）', spread, 1, 12, 0.5, '', v => { spread = v; render() })
  )
  function render() {
    const g1 = z.map(v => 50 - gap + spread * v)
    const g2 = z.map(v => 50 + spread * v)
    const g3 = z.map(v => 50 + gap + spread * v)
    const res = oneWayAnova([g1, g2, g3], 0.05)
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>变异来源</th><th>自由度 df</th><th>平方和 SS</th><th>均方 MS = SS/df</th><th>F 统计量</th><th>右尾 p 值</th></tr></thead>
      <tbody>
        <tr class="hi-denom"><th>组间 (Group)</th><td>${res.dfG}</td><td>${res.ssg.toFixed(1)}</td><td><strong>${res.msg.toFixed(2)}</strong></td><td><strong>${res.fStat.toFixed(2)}</strong></td><td class="${res.pValue < 0.05 ? 'q-pass' : 'q-fail'}"><strong>${res.pValue < 0.0001 ? '< 0.0001' : res.pValue.toFixed(4)}</strong></td></tr>
        <tr><th>组内残差 (Error)</th><td>${res.dfE}</td><td>${res.sse.toFixed(1)}</td><td>${res.mse.toFixed(2)}</td><td>—</td><td>—</td></tr>
        <tr><th>总变异 (Total)</th><td>${res.dfG + res.dfE}</td><td>${res.sst.toFixed(1)}</td><td>R² = ${pct(res.r2, 1)}</td><td>事后 Bonferroni α*</td><td>${res.bonfAlpha.toFixed(4)} (${res.pairs} 对)</td></tr>
      </tbody></table>`
    host.replaceChildren(
      makeMetrics([
        ['方差比 F = MSG / MSE', res.fStat.toFixed(2), res.pValue < 0.05 ? 'accent' : ''],
        ['全局 F 检验右尾 p 值', res.pValue < 0.0001 ? '< 0.0001' : res.pValue.toFixed(4), res.pValue < 0.05 ? 'accent' : 'warn'],
        ['事后成对 Bonferroni 阈值 α*', res.bonfAlpha.toFixed(4)]
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: 'F = 组间信号 (MSG) / 组内噪声 (MSE)，恒为右尾检验！增大组间间距 F 飙升，增大组内噪声 F 骤降；一旦拒绝 H₀（至少两组均值不同），须用 Bonferroni 阈值 α* = α / C(k,2) 控制多重成对比较的假阳性。' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-23: Applications: Infer — Interactive Method Navigator & Effect Size vs p-Value Trap
function mountInferNavigator(root) {
  let scenario = 'one-prop', n = 200, cohenD = 0.15
  const scenarios = {
    'one-prop': { name: '单个二元比例', param: 'p', h0: 'H₀: p = p₀', method: '单比例 z 检验 / Wilson 区间 / 二项精确检验', cond: '独立性 + np₀ ≥ 10 且 n(1−p₀) ≥ 10', ch: 'Ch.16' },
    'two-prop': { name: '两组比例比较', param: 'p₁ − p₂', h0: 'H₀: p₁ = p₂', method: '双比例合并 z 检验 / 非合并区间 / 置换检验', cond: '组内与组间独立 + 合并成功失败各 ≥ 10', ch: 'Ch.17' },
    'two-way': { name: '多分类列联表', param: '独立性/分布', h0: 'H₀: 行列变量独立', method: '皮尔逊 χ² 检验 (df=(r−1)(c−1)) / Fisher 精确检验', cond: '独立性 + 每格期望频数 E ≥ 5', ch: 'Ch.18' },
    'one-mean': { name: '单组数值均值', param: 'μ', h0: 'H₀: μ = μ₀', method: '单样本 t 检验与 t 区间 (df = n − 1)', cond: '独立性 + 无极端偏态/离群（n≥30 放宽）', ch: 'Ch.19' },
    'two-mean': { name: '两独立组均值', param: 'μ₁ − μ₂', h0: 'H₀: μ₁ = μ₂', method: 'Welch 双样本 t 检验 / 置换检验 / Wilcoxon 秩和', cond: '组内组间独立 + 两组分布检验', ch: 'Ch.20' },
    'paired': { name: '配对数值差值', param: 'μ_diff', h0: 'H₀: μ_diff = 0', method: '差值 dᵢ 单样本 t 检验（显著降低 SE！）', cond: '配对差值彼此独立 + 差值近似正态', ch: 'Ch.21' },
    'anova': { name: '三组及以上均值', param: 'μ₁,…,μₖ', h0: 'H₀: 全部均值相等', method: '单因素方差分析 ANOVA F 检验 + Bonferroni 事后比较', cond: '独立 + 组内近似正态 + 近似等方差', ch: 'Ch.22' }
  }
  const host = el('div')
  function render() {
    const sc = scenarios[scenario]
    const z = cohenD * Math.sqrt(n / 2)
    const pVal = Math.min(1, 2 * (1 - normalCdf(Math.abs(z))))
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('真实微小效应量 Cohen’s d（0.2 很小）', cohenD, 0.05, 0.8, 0.05, '', v => { cohenD = Number(v.toFixed(2)); render() }),
      makeSlider('每组样本量 n（演示巨样本刷出 p < 0.001！）', n, 20, 4000, 20, ' 人', v => { n = v; render() })
    )
    host.replaceChildren(
      makeTabs(Object.entries(scenarios).map(([k, v]) => [k, v.name]), scenario, k => { scenario = k; render() }),
      makeMetrics([
        ['目标总体参数 / 原假设', `${sc.param} ｜ ${sc.h0}`, 'accent'],
        ['推荐主方法（对应章节）', `${sc.method} (${sc.ch})`],
        ['关键技术条件', sc.cond]
      ]),
      controls,
      makeMetrics([
        ['统计显著性 p 值', pVal < 0.0001 ? '< 0.0001 (极显著！)' : pVal.toFixed(4), pVal < 0.05 ? 'accent' : ''],
        ['实际效应量评价 (Cohen’s d)', cohenD < 0.2 ? '极微弱（几乎无实际意义！）' : cohenD < 0.5 ? '小到中等效应' : '中到大型效应', cohenD < 0.2 && pVal < 0.05 ? 'warn' : 'accent']
      ]),
      el('p', { className: 'lab-note', text: '把 d 固定在 0.10（微不足道的差距），把样本量 n 拉到 2000：p 值立刻跌破 0.002！牢记第 23 章铁律：统计显著只回答“是否可能纯属抽样偶然”，必须同时汇报置信区间与效应量评估实际意义！' })
    )
  }
  root.append(host)
  render()
}

// stat-24: SLR Inference — Slope t-Test, Mean Confidence Band vs Individual Prediction Interval
function mountSlrInfer(root) {
  let noise = 1.2, x0 = 6.0
  const basePts = [
    { x: 1, y: 2.8 }, { x: 2, y: 4.5 }, { x: 3, y: 5.9 }, { x: 4, y: 7.4 },
    { x: 5, y: 8.8 }, { x: 6, y: 10.6 }, { x: 7, y: 12.1 }, { x: 8, y: 13.5 },
    { x: 2.5, y: 5.2 }, { x: 5.5, y: 9.4 }
  ]
  const errs = [0.6, -0.7, 0.5, -0.4, 0.8, -0.9, 0.4, -0.5, -0.3, 0.5]
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('残差噪声缩放 s_e', noise, 0.3, 3.5, 0.2, '×', v => { noise = Number(v.toFixed(1)); render() }),
    makeSlider('预测目标位置 x₀（观察远离 x̄ 时带宽外扩）', x0, 1, 10, 0.5, '', v => { x0 = Number(v.toFixed(1)); render() })
  )
  function render() {
    const pts = basePts.map((p, i) => ({ x: p.x, y: 1.5 + 1.5 * p.x + errs[i] * noise }))
    const res = slrInference(pts, x0)
    host.replaceChildren(
      makeMetrics([
        ['斜率估计 b₁ ± SE(b₁)', `${res.b1.toFixed(3)} ± ${res.seSlope.toFixed(3)}`, 'accent'],
        ['斜率 t 检验 (df = n−2 = 8)', `t=${res.tSlope.toFixed(2)} ｜ p=${res.pSlope < 0.0001 ? '<0.0001' : res.pSlope.toFixed(4)}`, res.pSlope < 0.05 ? 'accent' : 'warn'],
        ['斜率 95% 置信区间', `[${res.slopeCiLow.toFixed(3)}, ${res.slopeCiHigh.toFixed(3)}]`],
        [`在 x₀=${x0} 处的均值 95% 置信带 (CI)`, `[${res.meanCi[0].toFixed(2)}, ${res.meanCi[1].toFixed(2)}]`, 'accent'],
        [`在 x₀=${x0} 处的单点 95% 预测区间 (PI)`, `[${res.predPi[0].toFixed(2)}, ${res.predPi[1].toFixed(2)}]`, 'warn']
      ]),
      el('p', { className: 'lab-note', text: `预测单个新观测的预测区间 (PI) 宽度 (${(res.predPi[1] - res.predPi[0]).toFixed(2)}) 永远远宽于均值置信带 (CI) (${(res.meanCi[1] - res.meanCi[0]).toFixed(2)})——因为 PI 不仅要覆盖回归线估计误差，还要覆盖单个新样本自身不可消除的随机噪声 s_e！` })
    )
  }
  root.append(controls, host)
  render()
}

// stat-25: MLR Inference — Collinearity VIF Standard Error Inflation Simulator
function mountMlrInfer(root) {
  let corrPct = 20, b1 = 1.5, n = 60
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('自变量 X₁ 与 X₂ 的共线性相关系数 r₁₂', corrPct, 0, 98, 2, '%', v => { corrPct = v; render() }),
    makeSlider('X₁ 的真实偏斜率 β₁', b1, 0.5, 3.0, 0.25, '', v => { b1 = v; render() }),
    makeSlider('样本量 n', n, 25, 200, 5, '', v => { n = v; render() })
  )
  function render() {
    const r = corrPct / 100
    const vif = vifFromR2(r * r)
    const baseSe = 4.0 / Math.sqrt(n)
    const seB1 = baseSe * Math.sqrt(vif)
    const df = n - 3
    const tStat = b1 / seB1
    const pVal = Math.min(1, 2 * (1 - studentTCdf(Math.abs(tStat), df)))
    host.replaceChildren(
      makeMetrics([
        ['方差膨胀因子 VIF = 1/(1 − r₁₂²)', vif.toFixed(2), vif >= 5 ? 'warn' : 'accent'],
        ['偏斜率标准误 SE(b₁) = SE₀·√VIF', seB1.toFixed(3), vif >= 5 ? 'warn' : ''],
        ['偏斜率 t 统计量 / p 值', `t=${tStat.toFixed(2)} ｜ p=${pVal < 0.0001 ? '<0.0001' : pVal.toFixed(4)}`, pVal < 0.05 ? 'accent' : 'warn']
      ]),
      el('p', { className: 'lab-note ' + (vif >= 10 ? 'q-fail' : ''), text: '拖动 r₁₂ 超过 92%：尽管 X₁ 拥有强劲的真实效应 β₁，且回归系数估计依然无偏（Gauss–Markov 定理仍成立），但 VIF 暴涨导致 SE(b₁) 剧烈膨胀，t 统计量崩溃、p 值丧失显著性！' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-26: Logistic Regression Inference — Threshold, Confusion Matrix, Live ROC & AUC
function mountLogisticRoc(root) {
  let thPct = 50
  const scores = [0.95, 0.91, 0.86, 0.82, 0.76, 0.71, 0.65, 0.58, 0.52, 0.46, 0.41, 0.35, 0.29, 0.22, 0.16, 0.10, 0.07, 0.04]
  const labels = [1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0]
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(makeSlider('分类概率判定阈值 τ（p̂ ≥ τ 判为阳性）', thPct, 5, 95, 5, '%', v => { thPct = v; render() }))
  function render() {
    const res = rocMetrics(scores, labels, thPct / 100)
    const pts = res.curve.map(pt => `${(60 + pt.fpr * 380).toFixed(1)},${(156 - pt.tpr * 124).toFixed(1)}`).join(' ')
    const cx = 60 + res.fpr * 380, cy = 156 - res.tpr * 124
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 540 182" role="img" aria-label="逻辑回归 ROC 曲线与当前阈值工作点">
      <line x1="60" y1="156" x2="440" y2="156" stroke="#64748b" stroke-width="1.5"/>
      <line x1="60" y1="32" x2="60" y2="156" stroke="#64748b" stroke-width="1.5"/>
      <line x1="60" y1="156" x2="440" y2="32" stroke="#cbd5e1" stroke-dasharray="4 4"/>
      <polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="#ea580c"/>
      <text x="250" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">ROC 曲线（AUC = ${res.auc.toFixed(3)}，橙点 = 当前阈值 τ = ${thPct}%）</text>
      <g font-size="10" fill="#475569">
        <text x="54" y="36" text-anchor="end">1.0</text>
        <text x="54" y="96" text-anchor="end">TPR</text>
        <text x="54" y="159" text-anchor="end">0.0</text>
        <text x="60" y="170" text-anchor="middle">0.0</text>
        <text x="250" y="174" text-anchor="middle" font-size="10.5">假阳性率 FPR = 1 − 特异度</text>
        <text x="440" y="170" text-anchor="middle">1.0</text>
      </g>
    </svg>`
    host.replaceChildren(
      makeMetrics([
        ['混淆矩阵 TP / FP / FN / TN', `${res.tp} / ${res.fp} / ${res.fn} / ${res.tn}`, 'accent'],
        ['灵敏度 TPR / 假阳率 FPR', `${pct(res.tpr, 1)} / ${pct(res.fpr, 1)}`],
        ['精确率 Precision / F1', `${pct(res.precision, 1)} / ${res.f1.toFixed(2)}`],
        ['跨阈值综合面积 AUC', res.auc.toFixed(3), 'accent']
      ]),
      svgBox,
      el('p', { className: 'lab-note', text: '调低阈值 τ 能抓出更多真阳性（提高灵敏度 TPR），但必然推高误报率 FPR；AUC 度量模型跨所有阈值的排序区分力（等于随机一对正负样本中正样本得分更高的概率），不受单点阈值与类别不平衡准确率陷阱绑架！' })
    )
  }
  root.append(controls, host)
  render()
}

// stat-27: Model & Infer Capstone — Confounding Bias vs Instrumental Variable (IV / Wald LATE)
function mountCapstoneIv(root) {
  let compliancePct = 55, trueLate = 12, confoundBias = 18
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('随机鼓励工具 Z 的依从率增量（一阶段 P(D=1|Z=1)−P(D=1|Z=0)）', compliancePct, 10, 90, 5, '%', v => { compliancePct = v; render() }),
    makeSlider('依从者真实因果效应 LATE', trueLate, 0, 30, 2, ' 分', v => { trueLate = v; render() }),
    makeSlider('未观测混杂导致的朴素 OLS 偏误', confoundBias, -20, 30, 2, ' 分', v => { confoundBias = v; render() })
  )
  function render() {
    const pZ0 = 0.15, pZ1 = Math.min(0.99, pZ0 + compliancePct / 100)
    const yZ0 = 60, yZ1 = yZ0 + (pZ1 - pZ0) * trueLate
    const iv = ivWaldEstimate(pZ1, pZ0, yZ1, yZ0)
    const naiveOls = trueLate + confoundBias
    host.replaceChildren(
      makeMetrics([
        ['朴素观测 OLS 估计（受混杂污染！）', naiveOls.toFixed(1) + ' 分', Math.abs(confoundBias) > 2 ? 'warn' : ''],
        ['意向治疗效应 ITT = E[Y|Z=1]−E[Y|Z=0]', iv.itt.toFixed(2) + ' 分'],
        ['一阶段依从增量 ΔP(D=1|Z)', pct(iv.firstStage, 0), iv.firstStage < 0.2 ? 'warn' : 'accent'],
        ['工具变量 Wald 估计 = ITT / 一阶段', iv.late.toFixed(1) + ' 分（精准还原 LATE！）', 'accent']
      ]),
      el('p', { className: 'lab-note', text: '当未观测混杂扭曲观测回归时，满足相关性、排他性与独立性的外生工具变量 Z 通过 Wald 比值 ITT / ΔP(D|Z) 无偏识别依从者局部平均因果效应 LATE！但注意：把一阶段压到 10% 以下会落入“弱工具变量”陷阱，极微小的排他性违背也会被放大十倍！' })
    )
  }
  root.append(controls, host)
  render()
}

// logic-29: Extensionality — Domain, Predicate Subsets, Relation Pairs & Constant Referents
function mountFolExtensional(root) {
  const dom = [1, 2, 3]
  let refA = 1, refB = 2
  let extF = [true, false, true]
  let relR = [true, true, false, false, true, false, false, false, true] // 3x3
  const host = el('div')
  function render() {
    const fSet = dom.filter((_, i) => extF[i])
    const rPairs = []
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (relR[i * 3 + j]) rPairs.push(`⟨${dom[i]},${dom[j]}⟩`)
    const ctrl = el('div', { className: 'lab-actions' })
    const btnA = el('button', { type: 'button', text: `切换常元指称 referent(a) = ${refA}` })
    btnA.onclick = () => { refA = (refA % 3) + 1; render() }
    const btnB = el('button', { type: 'button', text: `切换常元指称 referent(b) = ${refB}` })
    btnB.onclick = () => { refB = (refB % 3) + 1; render() }
    ctrl.append(btnA, btnB)
    dom.forEach((d, i) => {
      const b = el('button', { type: 'button', text: `${d} ∈ Fᴵ (${extF[i] ? '是' : '否'})`, 'aria-pressed': String(extF[i]) })
      b.onclick = () => { extF[i] = !extF[i]; render() }
      ctrl.append(b)
    })
    const fa = extF[refA - 1], rab = relR[(refA - 1) * 3 + (refB - 1)], eq = refA === refB
    const relGrid = el('div', { className: 'lab-actions' })
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const idx = i * 3 + j
        const b = el('button', { type: 'button', text: `R(${i + 1},${j + 1}):${relR[idx] ? '✓' : '×'}`, 'aria-pressed': String(relR[idx]) })
        b.onclick = () => { relR[idx] = !relR[idx]; render() }
        relGrid.append(b)
      }
    }
    host.replaceChildren(
      el('p', { className: 'lab-note', text: '外延解释 ℐ 彻底抛弃自然语言词义，只由三样数学对象构成：非空论域 𝒟 = {1, 2, 3}、常元指称 aᴵ, bᴵ ∈ 𝒟、一元谓词外延 Fᴵ ⊆ 𝒟 与二元关系外延 Rᴵ ⊆ 𝒟 × 𝒟。' }),
      ctrl, relGrid,
      makeMetrics([
        ['一元外延 Fᴵ', `{${fSet.join(', ')}}`, 'accent'],
        ['二元外延 Rᴵ ⊆ 𝒟²', `{${rPairs.join(', ')}}`],
        ['原子语句 Fa / Rab / a = b', `${tf(fa)} / ${tf(rab)} / ${tf(eq)}`, 'accent']
      ])
    )
  }
  root.append(host)
  render()
}

// logic-30: Truth in FOL — Tarski Recursive Satisfaction & Variable Assignment g[x ↦ d]
function mountTarskiSat(root) {
  let extF = [true, true, false]
  let extG = [true, false, true]
  let gX = 1
  const host = el('div')
  function render() {
    const btns = el('div', { className: 'lab-actions' })
    for (let i = 0; i < 3; i++) {
      const bf = el('button', { type: 'button', text: `F(${i + 1})=${tf(extF[i])}`, 'aria-pressed': String(extF[i]) })
      bf.onclick = () => { extF[i] = !extF[i]; render() }
      const bg = el('button', { type: 'button', text: `G(${i + 1})=${tf(extG[i])}`, 'aria-pressed': String(extG[i]) })
      bg.onclick = () => { extG[i] = !extG[i]; render() }
      btns.append(bf, bg)
    }
    const gBtn = el('button', { type: 'button', className: 'primary-btn small-btn', text: `当前指派 g(x) = ${gX}（点此切换）` })
    gBtn.onclick = () => { gX = (gX % 3) + 1; render() }
    btns.append(gBtn)
    const rows = [1, 2, 3].map(d => {
      const f = extF[d - 1], g = extG[d - 1]
      return [d, f, g, !f || g, f && g]
    })
    const openSat = !extF[gX - 1] || extG[gX - 1]
    const allImp = rows.every(r => r[3])
    const someConj = rows.some(r => r[4])
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>变体指派 g[x ↦ d]</th><th>Fx</th><th>Gx</th><th>Fx → Gx</th><th>Fx ∧ Gx</th></tr></thead>
      <tbody>${rows.map(r => `<tr class="${r[0] === gX ? 'hi-denom' : ''}"><th>x ↦ ${r[0]}${r[0] === gX ? ' (当前 g)' : ''}</th><td>${tf(r[1])}</td><td>${tf(r[2])}</td><td class="${r[3] ? 'q-pass' : 'q-fail'}">${tf(r[3])}</td><td class="${r[4] ? 'q-pass' : 'q-fail'}">${tf(r[4])}</td></tr>`).join('')}</tbody></table>`
    host.replaceChildren(
      btns,
      makeMetrics([
        ['开公式 Fx → Gx 在当前 g 下满足？', openSat ? '✓ 满足' : '✗ 不满足', openSat ? 'accent' : 'warn'],
        ['闭语句 ∀x(Fx → Gx)（需全部行满足）', allImp ? '真 (T)' : '假 (F)', allImp ? 'accent' : 'warn'],
        ['闭语句 ∃x(Fx ∧ Gx)（需至少一行满足）', someConj ? '真 (T)' : '假 (F)', someConj ? 'accent' : 'warn']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '塔斯基真值定义的核心：开公式 Fx → Gx 的真假依赖自由变元指派 g(x)；但一旦套上量词 ∀x 或 ∃x，就遍历所有 x-变体 g[x ↦ d]，最终闭语句的真假与初始 g(x) 彻底无关！' })
    )
  }
  root.append(host)
  render()
}

// logic-31: FOL Semantic Concepts — Domain Size 1 vs 2 vs 3 Validity Trap
function mountFolSemConcepts(root) {
  let domSize = 1
  const host = el('div')
  function render() {
    const formulas = [
      { expr: '∀x Fx → ∃x Fx', status1: '恒真 ✓', status2: '恒真 ✓', verdict: 'FOL 逻辑有效（因为论域 𝒟 规定非空！）', valid: true },
      { expr: '∀x∀y (x = y)', status1: '恒真 ✓', status2: '可假 ✗', verdict: '仅在 |𝒟| = 1 成立，|𝒟| ≥ 2 即被证伪 → 偶然句！', valid: false },
      { expr: '∃x Fx → ∀x Fx', status1: '恒真 ✓', status2: '可假 ✗', verdict: '单元素论域中 ∀ 与 ∃ 坍塌重合，扩至 2 元素即失效！', valid: false },
      { expr: '∃x (Fx ∧ ¬Fx)', status1: '恒假 ✗', status2: '恒假 ✗', verdict: 'FOL 矛盾式（在任何非空解释下永假）', valid: false },
      { expr: '∃x (Fx → ∀y Fy)', status1: '恒真 ✓', status2: '恒真 ✓', verdict: '饮酒者悖论（Drinker Paradox）：在一切非空论域中恒真！', valid: true }
    ]
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>一阶语句</th><th>在 |𝒟| = ${domSize} 的全部模型中</th><th>跨一切非空论域的 FOL 语义分类</th></tr></thead>
      <tbody>${formulas.map(f => {
        const curOk = domSize === 1 ? f.status1 : f.status2
        return `<tr><td><code>${f.expr}</code></td><td class="${curOk.includes('✓') ? 'q-pass' : 'q-fail'}"><strong>${curOk}</strong></td><td>${f.verdict}</td></tr>`
      }).join('')}</tbody></table>`
    host.replaceChildren(
      makeTabs([['1', '受限论域 |𝒟| = 1'], ['2', '二元素论域 |𝒟| = 2'], ['3', '三元素论域 |𝒟| = 3']], String(domSize), k => { domSize = Number(k); render() }),
      tblWrap,
      el('p', { className: 'lab-note', text: '把论域从 1 切到 2：立刻识破为什么“在单元素世界为真”绝不等于 FOL 逻辑有效！同时留意经典“饮酒者悖论” ∃x(Fx → ∀y Fy) 竟然在任何非空世界都逻辑有效！' })
    )
  }
  root.append(host)
  render()
}

// logic-32: Using Interpretations — Finite-Domain Countermodel Constructor
function mountFolCountermodel(root) {
  let caseId = 'converse-quant'
  let F = [false, false], G = [true, false], R = [false, true, true, false]
  const host = el('div')
  function render() {
    const res = evalFolCountermodel(caseId, { F, G, R })
    const btns = el('div', { className: 'lab-actions' })
    if (caseId === 'converse-quant') {
      [0, 1].forEach(i => {
        const bf = el('button', { type: 'button', text: `F(${i + 1})=${tf(F[i])}`, 'aria-pressed': String(F[i]) })
        bf.onclick = () => { F[i] = !F[i]; render() }
        const bg = el('button', { type: 'button', text: `G(${i + 1})=${tf(G[i])}`, 'aria-pressed': String(G[i]) })
        bg.onclick = () => { G[i] = !G[i]; render() }
        btns.append(bf, bg)
      })
    } else {
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const idx = i * 2 + j
        const b = el('button', { type: 'button', text: `R(${i + 1},${j + 1})=${tf(R[idx])}`, 'aria-pressed': String(R[idx]) })
        b.onclick = () => { R[idx] = !R[idx]; render() }
        btns.append(b)
      }
    }
    host.replaceChildren(
      makeTabs([
        ['converse-quant', '论证 A：∀x(Fx→Gx), ∃xGx ⊭ ∃xFx'],
        ['no-self-loop', '论证 B：∀x∃y Rxy ⊭ ∃x Rxx']
      ], caseId, id => { caseId = id; render() }),
      makeBrief('fol-countermodel', caseId),
      btns,
      makeMetrics([
        ['全部前提在此模型中', res.premisesHold ? '全真 (T)' : '存在假前提 (F)', res.premisesHold ? 'accent' : ''],
        ['结论在此模型中', res.concHolds ? '真 (T)' : '假 (F)', !res.concHolds ? 'accent' : 'warn'],
        ['是否成功构造反模型？', res.isCountermodel ? '✓ 成功证伪！' : '尚未构成反模型（需前提全真且结论为假）', res.isCountermodel ? 'accent' : 'warn']
      ]),
      el('p', { className: 'lab-note', text: '构造反模型铁律：从小论域 𝒟 = {1, 2} 开始，专门挑让结论为假、同时令所有前提为真的极简外延集合。只需 1 个反模型即可铁证 ⊭！' })
    )
  }
  root.append(host)
  render()
}

// logic-33: Reasoning about Interpretations — Arbitrary-Model Metalanguage Proof vs Countermodel
function mountFolMetaReason(root) {
  const cases = [
    {
      id: 'ent', title: '∀x(Fx ∧ Gx) ⊨ ∀x Fx ∧ ∀x Gx',
      verdict: '成立（须对任意解释 ℐ 做元语言证明）',
      steps: [
        '1. 任取使前提 ∀x(Fx ∧ Gx) 为真的非空解释 ℐ（绝不能只枚举有限论域！）。',
        '2. 任取 𝒟 中任意对象 d，由前提与 ∀ 的塔斯基条款，d 满足 Fx ∧ Gx，从而既满足 Fx 又满足 Gx。',
        '3. 因 d 是 𝒟 中任意元素，故 ∀x Fx 在 ℐ 中为真，且 ∀x Gx 在 ℐ 中为真。',
        '4. 由合取条款得 ∀x Fx ∧ ∀x Gx 在 ℐ 中为真。因 ℐ 任意，证毕！'
      ],
      ok: true
    },
    {
      id: 'disj', title: '∀x(Fx ∨ Gx) ⊨ ∀x Fx ∨ ∀x Gx',
      verdict: '不成立！（只需 2 元素反模型 ⊭）',
      steps: [
        '1. 切忌误以为 ∀ 可以分配进析取 ∨！',
        '2. 取极简反模型 𝒟 = {1, 2}，Fᴵ = {1}，Gᴵ = {2}。',
        '3. 验证前提：1 ∈ Fᴵ 且 2 ∈ Gᴵ，故每个对象都在 F 或 G 中，∀x(Fx ∨ Gx) 为真。',
        '4. 验证结论：2 ∉ Fᴵ 致 ∀x Fx 假，1 ∉ Gᴵ 致 ∀x Gx 假，故结论为假！证伪 ⊭！'
      ],
      ok: false
    },
    {
      id: 'inf', title: '无穷模型警示：∀x∃y Rxy ∧ ∀x¬Rxx ∧ ∀x∀y∀z((Rxy∧Ryz)→Rxz)',
      verdict: '可满足但没有任何有限模型！',
      steps: [
        '1. 三个公理刻画“无最大元的严格偏序”（如整数集上的 < 关系）。',
        '2. 在任何有限论域 {1,…,n} 中，顺着 R 箭链走 n+1 步必按鸽巢原理撞出环，结合传递性导出 Raa，违背反自反 ∀x¬Rxx！',
        '3. 但在无穷论域 ℕ 上取 Rᴵ = {<}，三条语句全部为真 → 可满足！',
        '4. 这解释了为何有限真值表无法替代一般元语言语义证明。'
      ],
      ok: true
    }
  ]
  let cur = 'ent'
  const host = el('div')
  function render() {
    const c = cases.find(x => x.id === cur)
    const ol = el('ol', { className: 'ex-steps' }, ...c.steps.map(s => el('li', { text: s })))
    host.replaceChildren(
      makeTabs(cases.map(x => [x.id, x.title]), cur, id => { cur = id; render() }),
      makeMetrics([['语义判定与方法选择', c.verdict, c.ok ? 'accent' : 'warn']]),
      ol
    )
  }
  root.append(host)
  render()
}

// logic-34: Basic Rules for FOL — Eigenvariable / Arbitrary Constant Violation Detector
function mountFolBasicRules(root) {
  const cases = [
    {
      id: 'valid-ui', name: '✓ 合法 ∀I：∀x(Fx∧Gx) ⊢ ∀x Fx',
      lines: ['1 | ∀x(Fx ∧ Gx)    PR', '2 | Fa ∧ Ga        ∀E 1', '3 | Fa             ∧E 2', '4 | ∀x Fx          ∀I 3（a 未出现在任何未解除前提中！）'],
      ok: true, explain: '常元 a 从未出现在未解除前提（第 1 行）中，代表论域里“任选的一位匿名个体”，因此概括为 ∀x Fx 严格合法！'
    },
    {
      id: 'bad-ui', name: '✗ 违规 ∀I（泄密常元）：Fa ⊢ ∀x Fx',
      lines: ['1 | Fa             PR（a 是特指前提里的常元！）', '2 | ∀x Fx          ∀I 1  ← 严禁！a 出现在未解除前提中！'],
      ok: false, explain: '如果允许把前提里的特定常元 a 直接泛化，就会由“苏格拉底是人”推出“宇宙万物全都是人”——彻底破坏可靠性！'
    },
    {
      id: 'bad-ee-leak', name: '✗ 违规 ∃E（见证常元外泄）：∃x Fx ⊢ Fa',
      lines: ['1 | ∃x Fx          PR', '2 | | Fa           AS（临时替身 c=a）', '3 | | Fa           R 2', '4 | Fa             ∃E 1, 2–3  ← 严禁！结论 Fa 包含替身常元 a！'],
      ok: false, explain: '∃E 引入的替身常元只是“某位不知名的见证者”，绝不能把它带出子证明写进最终结论中！'
    },
    {
      id: 'bad-ee-clash', name: '✗ 违规 ∃E（重用旧常元）：∃x Fx, Ga ⊢ ∃x(Fx ∧ Gx)',
      lines: ['1 | ∃x Fx          PR', '2 | Ga             PR（a 已被占用！）', '3 | | Fa           AS  ← 严禁！不能盗用前提里的 a 当新替身！', '4 | | Fa ∧ Ga      ∧I 3, 2', '5 | | ∃x(Fx ∧ Gx)  ∃I 4'],
      ok: false, explain: '盗用已出现的常元 a 会偷偷强迫“满足 F 的那个人”恰好等于“满足 G 的那个人”，令无效论证被错误证出！'
    }
  ]
  let cur = 'bad-ui'
  const host = el('div')
  function render() {
    const c = cases.find(x => x.id === cur)
    const pre = el('pre', { className: 'lab-code', text: c.lines.join('\n') })
    host.replaceChildren(
      makeTabs(cases.map(x => [x.id, x.name]), cur, id => { cur = id; render() }),
      makeMetrics([['Fitch 规则合规审计', c.ok ? '✓ 严格合规（保持可靠性）' : '✗ 触发本征变元红线！', c.ok ? 'accent' : 'warn']]),
      pre,
      el('p', { className: 'lab-note ' + (c.ok ? 'q-pass' : 'q-fail'), text: c.explain })
    )
  }
  root.append(host)
  render()
}

// logic-35: Proofs with Quantifiers — Strategy Walkthrough + Induction/Well-Ordering Toggle
function mountFolQuantProofs(root) {
  let mode = 'fitch'
  let stepIdx = 0
  const proofSteps = [
    ['1 | ∃y ∀x Rxy        PR', '目标为 ∀x ∃y Rxy。关键策略：先做 ∃E 拆出全局见证 b，再对任意新常元 a 做 ∀E！'],
    ['2 | | ∀x Rxb         AS（选全新替身 b 代表那个“共同见证者”）', '注意 b 未出现在前提 1 中，且 b 将在子证明内被 ∃I 消去，绝不泄露！'],
    ['3 | | Rab            ∀E 2（选另一个全新任意常元 a ≠ b）', '关键细节：因为之后要对 a 用 ∀I，a 绝不能等于 b！'],
    ['4 | | ∃y Ray         ∃I 3（用存在量词隐藏见证 b）', '此时 b 已从公式里彻底消失！'],
    ['5 | | ∀x ∃y Rxy      ∀I 4（a 未出现在第 1、2 行，合法全称泛化！）', '在子证明内部先完成 ∀I，因为 a 既不在 PR 也不在 AS 中！'],
    ['6 | ∀x ∃y Rxy        ∃E 1, 2–5（结论不含 b，完美收官！）', '如果顺序反了先拿 a 再在外面 ∀I，b 就会困死作用域——先 ∃E 后 ∀E/∀I 是多量词证明黄金法则！']
  ]
  const host = el('div')
  function render() {
    host.replaceChildren(
      makeTabs([
        ['fitch', '模式 A · 逐步推进多量词经典证明 ∃y∀x Rxy ⊢ ∀x∃y Rxy'],
        ['induct', '模式 B · 数学归纳法与伪证明排雷 (MIT 6.042J 补充)']
      ], mode, m => { mode = m; render() })
    )
    if (mode === 'induct') {
      const box = el('div')
      mountInduction(box)
      host.append(box)
      return
    }
    const shown = proofSteps.slice(0, stepIdx + 1)
    const pre = el('pre', { className: 'lab-code', text: shown.map(s => s[0]).join('\n') })
    const nav = el('div', { className: 'lab-actions' })
    const prev = el('button', { type: 'button', text: '← 上一步' })
    prev.disabled = stepIdx === 0
    prev.onclick = () => { stepIdx--; render() }
    const next = el('button', { type: 'button', className: 'primary-btn small-btn', text: stepIdx < proofSteps.length - 1 ? '推进下一步 →' : '已完成证明 ✓' })
    next.disabled = stepIdx >= proofSteps.length - 1
    next.onclick = () => { stepIdx++; render() }
    const reset = el('button', { type: 'button', text: '重置' })
    reset.onclick = () => { stepIdx = 0; render() }
    nav.append(prev, next, reset)
    host.append(makeBrief('fol-quant-proofs', 'fitch'), pre, nav, el('p', { className: 'lab-note', text: `第 ${stepIdx + 1}/${proofSteps.length} 步解析：${proofSteps[stepIdx][1]}` }))
  }
  root.append(host)
  render()
}

// logic-36: Conversion of Quantifiers (CQ) — Step-by-Step Negation Push-In Trainer
function mountFolCq(root) {
  const presets = [
    {
      id: 'lim', name: '数列不收敛的否定（微积分 ε-N）',
      steps: [
        '原命题否定：¬(∀ε > 0 ∃N ∀n ≥ N |aₙ − L| < ε)',
        '第 1 步 (CQ: ¬∀ ↦ ∃¬)：∃ε > 0 ¬(∃N ∀n ≥ N |aₙ − L| < ε)',
        '第 2 步 (CQ: ¬∃ ↦ ∀¬)：∃ε > 0 ∀N ¬(∀n ≥ N |aₙ − L| < ε)',
        '第 3 步 (CQ: ¬∀ ↦ ∃¬)：∃ε > 0 ∀N ∃n ≥ N ¬(|aₙ − L| < ε)',
        '第 4 步 (实数序否定)：∃ε > 0 ∀N ∃n ≥ N |aₙ − L| ≥ ε'
      ]
    },
    {
      id: 'uc', name: '函数不一致连续的否定（ε-δ）',
      steps: [
        '原命题否定：¬(∀ε > 0 ∃δ > 0 ∀x ∀y (|x−y| < δ → |f(x)−f(y)| < ε))',
        '第 1 步 (连续推入 4 个量词 CQ)：∃ε > 0 ∀δ > 0 ∃x ∃y ¬(|x−y| < δ → |f(x)−f(y)| < ε)',
        '第 2 步 (条件否定 ¬(A→B) ⊣⊢ A∧¬B)：∃ε > 0 ∀δ > 0 ∃x ∃y (|x−y| < δ ∧ |f(x)−f(y)| ≥ ε)'
      ]
    },
    {
      id: 'basic', name: '四条核心 CQ 规则速查',
      steps: [
        'CQ-1：¬∀x 𝒜  ⊣⊢  ∃x ¬𝒜（“并非人人皆 F” ⇔ “至少有一人非 F”）',
        'CQ-2：¬∃x 𝒜  ⊣⊢  ∀x ¬𝒜（“无人是 F” ⇔ “人人皆非 F”）',
        'CQ-3：∀x ¬𝒜  ⊣⊢  ¬∃x 𝒜（正向为直觉主义有效，双向在古典逻辑完全对称）',
        'CQ-4：∃x ¬𝒜  ⊣⊢  ¬∀x 𝒜（从 ¬∀x 𝒜 推 ∃x ¬𝒜 必须动用古典间接证明 IP！）'
      ]
    }
  ]
  let cur = 'lim'
  const host = el('div')
  function render() {
    const p = presets.find(x => x.id === cur)
    host.replaceChildren(
      makeTabs(presets.map(x => [x.id, x.name]), cur, id => { cur = id; render() }),
      el('ol', { className: 'ex-steps' }, ...p.steps.map(s => el('li', { text: s }))),
      el('p', { className: 'lab-note', text: '把 ¬ 往右推进穿过量词的机械口诀：每跳过一个 ∀ 就翻成 ∃，每跳过一个 ∃ 就翻成 ∀，遇到条件句 A → B 翻成 A ∧ ¬B！' })
    )
  }
  root.append(host)
  render()
}

// logic-37: Rules for Identity (=I, =E Leibniz Substitution Workbench)
function mountFolIdRules(root) {
  const proofs = {
    sym: {
      name: '对称性：a = b ⊢ b = a',
      code: '1 | a = b       PR\n2 | a = a       =I（同一性自反引入）\n3 | b = a       =E 1, 2（仅把第 2 行左侧的 a 替换为 b！）',
      note: '精妙之处：=E 允许只替换公式中“部分”而非全部的 a！把 a = a 左边的 a 换成 b，立刻得到 b = a！'
    },
    trans: {
      name: '传递性：a = b, b = c ⊢ a = c',
      code: '1 | a = b       PR\n2 | b = c       PR\n3 | a = c       =E 2, 1（用 b = c 把第 1 行里的 b 替换为 c）',
      note: '只需一步莱布尼茨替换 =E 即可直接证成传递性，这正是所有代数等式代换的底层逻辑规则！'
    },
    neq: {
      name: '差异反推：Fa, ¬Fb ⊢ a ≠ b',
      code: '1 | Fa          PR\n2 | ¬Fb         PR\n3 | | a = b     AS（反证假设）\n4 | | Fb        =E 3, 1（用 a = b 将 Fa 改写为 Fb）\n5 | | ⊥         ¬E 4, 2\n6 | ¬(a = b)    ¬I 3–5',
      note: '莱布尼茨不可分辨原则的逆否形式：只要存在哪怕一条性质 F 在 a 成立却在 b 不成立，就必可推出 a ≠ b！'
    }
  }
  let cur = 'sym'
  const host = el('div')
  function render() {
    const p = proofs[cur]
    host.replaceChildren(
      makeTabs(Object.entries(proofs).map(([k, v]) => [k, v.name]), cur, k => { cur = k; render() }),
      el('pre', { className: 'lab-code', text: p.code }),
      el('p', { className: 'lab-note', text: p.note })
    )
  }
  root.append(host)
  render()
}

// logic-38: FOL Derived Rules — Macro Expander back to Pure Basic Rules
function mountFolDerived(root) {
  let rule = 'cq1', expanded = false
  const rules = {
    cq1: {
      name: '导出 CQ：¬∀x Fx ⊢ ∃x ¬Fx',
      short: '1 | ¬∀x Fx      PR\n2 | ∃x ¬Fx      CQ 1（1 步导出规则！）',
      full: '1 | ¬∀x Fx            PR\n2 | | ¬∃x ¬Fx         AS（外层 IP）\n3 | | | ¬Fa           AS（内层 IP，a 为全新常元）\n4 | | | ∃x ¬Fx        ∃I 3\n5 | | | ⊥             ¬E 4, 2\n6 | | Fa              IP 3–5\n7 | | ∀x Fx           ∀I 6（a 未出现在 1–2 行）\n8 | | ⊥               ¬E 7, 1\n9 | ∃x ¬Fx            IP 2–8（纯基本规则 8 步宏展开！）'
    },
    cq2: {
      name: '导出 CQ：∀x ¬Fx ⊢ ¬∃x Fx',
      short: '1 | ∀x ¬Fx      PR\n2 | ¬∃x Fx      CQ 1（1 步导出规则！）',
      full: '1 | ∀x ¬Fx            PR\n2 | | ∃x Fx           AS（¬I 假设）\n3 | | | Fa            AS（∃E 全新替身 a）\n4 | | | ¬Fa           ∀E 1\n5 | | | ⊥             ¬E 3, 4\n6 | | ⊥               ∃E 2, 3–5\n7 | ¬∃x Fx            ¬I 2–6（纯基本规则无须 IP，连直觉主义也有效！）'
    }
  }
  const host = el('div')
  function render() {
    const r = rules[rule]
    const btn = el('button', { type: 'button', className: 'primary-btn small-btn', text: expanded ? '折叠为 1 步导出规则宏' : '展开为纯基本规则（验证保守扩张！）' })
    btn.onclick = () => { expanded = !expanded; render() }
    host.replaceChildren(
      makeTabs(Object.entries(rules).map(([k, v]) => [k, v.name]), rule, k => { rule = k; expanded = false; render() }),
      el('div', { className: 'lab-actions' }, btn),
      el('pre', { className: 'lab-code', text: expanded ? r.full : r.short }),
      el('p', { className: 'lab-note', text: '任何 FOL 导出规则都像定理证明器里的 Tactic/宏：不增加一条新定理（保守扩张 Γ ⊢_basic 𝒜 ⇔ Γ ⊢_full 𝒜），但能把 8 步繁琐嵌套压缩成干净的 1 步！' })
    )
  }
  root.append(host)
  render()
}

// logic-39: Proofs and Semantics — FOL Soundness, Gödel Completeness & Dual Strategy
function mountFolSoundComp(root) {
  const qs = [
    { expr: '∀x(Fx → Gx), ∀x(Gx → Hx) ? ∀x(Fx → Hx)', valid: true, how: '找自然演绎证明 ⊢：取任意常元 a，连续两次 ∀E 与 →E 得 Ha，再 ∀I 收官。由可靠性自动保证语义蕴涵 ⊨！' },
    { expr: '∃x Fx, ∃x Gx ? ∃x(Fx ∧ Gx)', valid: false, how: '找有限反模型 ⊭：取 𝒟={1,2}, Fᴵ={1}, Gᴵ={2}。由可靠性逆否式（⊭ ⇒ ⊬）立刻断定任何证明尝试必然徒劳！' },
    { expr: '∀x(Fx → Ga) ? ∃x Fx → Ga', valid: true, how: '找自然演绎证明 ⊢：假设 ∃x Fx，用 ∃E 设 Fb，∀E 得 Fb→Ga，→E 得 Ga（不含 b！），由 →I 得证！' },
    { expr: '∀x∃y(x ≠ y) ? ∃y∀x(x ≠ y)', valid: false, how: '找有限反模型 ⊭：取 𝒟={1,2}，每个人都有另一个不同的人（前提真），但不存在与所有人（包括自己）都不同的人（结论永假）！' }
  ]
  let idx = 0, guess = null
  const host = el('div')
  function render() {
    const q = qs[idx]
    const actions = el('div', { className: 'lab-actions' })
    const bProof = el('button', { type: 'button', text: '应该去构造 Fitch 证明 (⊢)' })
    const bModel = el('button', { type: 'button', text: '应该去构造有限反模型 (⊭)' })
    bProof.onclick = () => { guess = true; render() }
    bModel.onclick = () => { guess = false; render() }
    actions.append(bProof, bModel)
    const msg = guess === null
      ? '请先判断：对这条一阶论证，你应该投入时间写 Fitch 推导，还是直接构造反模型？'
      : (guess === q.valid ? '✓ 战略判断精准！' : '✗ 方向相反！') + q.how
    host.replaceChildren(
      makeTabs(qs.map((x, i) => [String(i), `题 ${i + 1}`]), String(idx), k => { idx = Number(k); guess = null; render() }),
      makeMetrics([['待决策一阶论证', q.expr, 'accent']]),
      actions,
      el('p', { className: 'lab-note ' + (guess === null ? '' : guess === q.valid ? 'q-pass' : 'q-fail'), text: msg })
    )
  }
  root.append(host)
  render()
}

// logic-40: Introducing Modal Logic — Alethic / Epistemic / Deontic / Temporal Comparator
function mountModalIntro(root) {
  const modes = {
    alethic: {
      name: '真势模态（必然/可能）', box: '必然为真 (□A)', dia: '可能为真 (◇A)',
      T: ['✓ 成立', '凡必然为真者，在现实世界必为真 (□A → A)'],
      D: ['✓ 成立', '必然为真则可能为真 (□A → ◇A)'],
      4: ['✓ 成立 (S4/S5)', '若必然，则必然地必然 (□A → □□A)'],
      5: ['✓ 成立 (S5)', '若可能，则必然地可能 (◇A → □◇A)']
    },
    epistemic: {
      name: '认知逻辑（知识 K / 信念 B）', box: '主体知道 A (□A)', dia: '与主体知识相容 (◇A)',
      T: ['知识 ✓ / 信念 ✗', '知识要求真实性 (K A → A)，但错误信念完全可能存在 (B A ⇏ A)！'],
      D: ['✓ 理性一致', '理性主体不同时相信 A 与 ¬A (B A → ¬B¬A)'],
      4: ['△ KK 原则争议', '正内省：知道 A 是否一定知道“自己知道 A”？'],
      5: ['△ 负内省强假设', '不知道 A 时是否一定知道自己不知道 A？(博弈共同知识常取 S5)']
    },
    deontic: {
      name: '道义逻辑（义务/允许）', box: '道德上有义务 A (□A)', dia: '道德上被允许 A (◇A)',
      T: ['✗ 绝不成立！', '“应当做 A”绝不意味着“现实中人们做了 A” (O A ⇏ A)！'],
      D: ['✓ 核心公理 (KD)', '义务蕴含允许（无冲突义务）：O A → P A'],
      4: ['✗ 通常不成立', '义务未必是“应当成为义务”'],
      5: ['✗ 不成立', '道德允许并不意味着义务允许']
    },
    temporal: {
      name: '时态逻辑（恒真/将真）', box: '未来所有时刻都将 A (G A)', dia: '未来某时刻将会 A (F A)',
      T: ['取决于是否含当下', '若“未来”不含此刻，则现在可假而未来恒真'],
      D: ['✓ 无时间终点', '若时间永不终结，未来恒真推出未来某刻为真'],
      4: ['✓ 时间传递性', '未来恒真则未来各刻的未来也恒真 (G A → G G A)'],
      5: ['✗ 线性单向时间不成立', '过去与未来不对称，时间不可逆']
    }
  }
  let cur = 'deontic'
  const host = el('div')
  function render() {
    const m = modes[cur]
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>模态公理模式</th><th>在本解释下是否合理？</th><th>哲学与形式语义说明</th></tr></thead>
      <tbody>
        <tr><th>公理 T (□A → A)</th><td><strong>${m.T[0]}</strong></td><td>${m.T[1]}</td></tr>
        <tr><th>公理 D (□A → ◇A)</th><td><strong>${m.D[0]}</strong></td><td>${m.D[1]}</td></tr>
        <tr><th>公理 4 (□A → □□A)</th><td><strong>${m[4][0]}</strong></td><td>${m[4][1]}</td></tr>
        <tr><th>公理 5 (◇A → □◇A)</th><td><strong>${m[5][0]}</strong></td><td>${m[5][1]}</td></tr>
      </tbody></table>`
    host.replaceChildren(
      makeTabs(Object.entries(modes).map(([k, v]) => [k, v.name]), cur, k => { cur = k; render() }),
      makeMetrics([['□ 读法', m.box, 'accent'], ['◇ 读法（对偶 ¬□¬A）', m.dia]]),
      tblWrap,
      el('p', { className: 'lab-note', text: '把标签切到“道义逻辑”：立刻明白为什么公理 T (□A → A) 绝不是放之四海而皆准的铁律——“人人都应当守信”绝不能推出“现实中人人都守信”！' })
    )
  }
  root.append(host)
  render()
}

// logic-41: Natural Deduction for ML — Strict Subproof System Comparator (K / T / S4 / S5)
function mountModalNd(root) {
  let sys = 'K'
  const theorems = [
    { expr: '□(A → B) → (□A → □B)  [分配律 K]', K: true, T: true, S4: true, S5: true, rule: '在严格子证明 □ 内用 □E 引入 A→B 与 A，→E 得 B，出框 □I 证成！' },
    { expr: '□A → A  [公理 T]', K: false, T: true, S4: true, S5: true, rule: '需要 T 规则（□T）：在当前世界直接由 □A 推出 A（无需进严格框）。' },
    { expr: '□A → □□A  [正内省公理 4]', K: false, T: false, S4: true, S5: true, rule: '需要 S4 重申规则 (R4)：允许把 □A 整条保留 □ 原样带入严格子证明！' },
    { expr: '◇A → □◇A  [负内省公理 5]', K: false, T: false, S4: false, S5: true, rule: '需要 S5 重申规则 (R5)：允许把 ◇A 原样带入严格子证明（等价于等价关系可达）！' }
  ]
  const host = el('div')
  function render() {
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>模态公式</th><th>在系统 ${sys} 中可证？</th><th>严格子证明规则门槛</th></tr></thead>
      <tbody>${theorems.map(t => `<tr><td><code>${t.expr}</code></td><td class="${t[sys] ? 'q-pass' : 'q-fail'}"><strong>${t[sys] ? '⊢ 可证 ✓' : '⊬ 不可证 ✗'}</strong></td><td>${t.rule}</td></tr>`).join('')}</tbody></table>`
    host.replaceChildren(
      makeTabs([['K', '系统 K（基础）'], ['T', '系统 T (+□T)'], ['S4', '系统 S4 (+R4)'], ['S5', '系统 S5 (+R5)']], sys, s => { sys = s; render() }),
      tblWrap,
      el('p', { className: 'lab-note', text: '模态 Fitch 证明的核心机关是“带 □ 标记的严格子证明”：普通命题 A 严禁穿过严格框边界（否则会荒谬证出 A → □A！），只有按各系统许可的规则（□E / R4 / R5）才能合法跨越边界！' })
    )
  }
  root.append(host)
  render()
}

// logic-42: Semantics for ML — Interactive 3-World Kripke Graph & Axiom Countermodel Lab
function mountKripkeLab(root) {
  let edges = [
    [false, true, false],
    [false, false, true],
    [false, false, false]
  ]
  let valP = [false, true, false]
  const host = el('div')
  function render() {
    const res = evalKripke(edges, valP)
    const edgeBtns = el('div', { className: 'lab-actions' })
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const b = el('button', { type: 'button', text: `w${i + 1}→w${j + 1}:${edges[i][j] ? '✓' : '×'}`, 'aria-pressed': String(edges[i][j]) })
      b.onclick = () => { edges[i][j] = !edges[i][j]; render() }
      edgeBtns.append(b)
    }
    const pBtns = el('div', { className: 'lab-actions' })
    for (let i = 0; i < 3; i++) {
      const b = el('button', { type: 'button', text: `v(P, w${i + 1}) = ${tf(valP[i])}`, 'aria-pressed': String(valP[i]) })
      b.onclick = () => { valP[i] = !valP[i]; render() }
      pBtns.append(b)
    }
    const presets = el('div', { className: 'lab-actions' })
    const mkPre = (label, e, p) => {
      const b = el('button', { type: 'button', className: 'small-btn', text: label })
      b.onclick = () => { edges = e.map(r => [...r]); valP = [...p]; render() }
      presets.append(b)
    }
    mkPre('反例 T (非自反)', [[false, true, false], [false, false, false], [false, false, false]], [false, true, false])
    mkPre('反例 4 (非传递)', [[true, true, false], [false, true, true], [false, false, true]], [true, true, false])
    mkPre('S5 等价框架', [[true, true, true], [true, true, true], [true, true, true]], [true, false, true])
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>世界</th><th>P</th><th>□P</th><th>◇P</th><th>□□P</th></tr></thead>
      <tbody>${[0, 1, 2].map(i => `<tr><th>w${i + 1}</th><td>${tf(valP[i])}</td><td>${tf(res.boxP[i])}</td><td>${tf(res.diaP[i])}</td><td>${tf(res.boxBoxP[i])}</td></tr>`).join('')}</tbody></table>`
    const fmtAx = (k, label) => {
      const a = res.axioms[k]
      return `${label}: ${a.holds ? '全真 ✓' : '在 w' + (a.failWorlds[0] + 1) + ' 被证伪 ✗'}`
    }
    host.replaceChildren(
      presets, edgeBtns, pBtns,
      makeMetrics([
        ['框架关系性质', `自反:${tf(res.frame.reflexive)} 对称:${tf(res.frame.symmetric)} 传递:${tf(res.frame.transitive)} 欧氏:${tf(res.frame.euclidean)}`, 'accent'],
        ['公理 T (□P→P) / 4 (□P→□□P)', `${fmtAx('T', 'T')} ｜ ${fmtAx('4', '4')}`, res.axioms.T.holds && res.axioms[4].holds ? 'accent' : 'warn'],
        ['公理 B (P→□◇P) / 5 (◇P→□◇P)', `${fmtAx('B', 'B')} ｜ ${fmtAx('5', '5')}`]
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '克里普克对应定理一目了然：自反框架保证 T 恒真，传递保证 4，对称保证 B，欧氏保证 5！破坏某条框架性质即可轻松构造对应公理的 Kripke 反模型！' })
    )
  }
  root.append(host)
  render()
}

// logic-43: Normal Forms — Truth-Table-to-Canonical DNF & CNF Synthesizer
function mountNormalForms(root) {
  const atoms = ['A', 'B']
  let outputs = [false, true, true, false] // XOR by default
  const rowsLabel = [['T', 'T'], ['T', 'F'], ['F', 'T'], ['F', 'F']]
  const host = el('div')
  function render() {
    const res = buildNormalForms(atoms, outputs)
    const btns = el('div', { className: 'lab-actions' })
    rowsLabel.forEach((pair, i) => {
      const b = el('button', { type: 'button', text: `(A=${pair[0]}, B=${pair[1]}) ↦ ${outputs[i] ? 'T' : 'F'}`, 'aria-pressed': String(outputs[i]) })
      b.onclick = () => { outputs[i] = !outputs[i]; render() }
      btns.append(b)
    })
    host.replaceChildren(
      el('p', { className: 'lab-note', text: '点击切换 4 行真值表的目标输出（默认是异或 XOR），即时构造严格等价的析取范式 DNF（取全部为 T 的极小项析取）与合取范式 CNF（取全部为 F 的极大项合取）！' }),
      btns,
      makeMetrics([
        [`主析取范式 DNF（${res.mintermCount} 个真行合取块）`, res.dnf, 'accent'],
        [`主合取范式 CNF（${res.maxtermCount} 个假行析取子句）`, res.cnf, 'accent']
      ])
    )
  }
  root.append(host)
  render()
}

// logic-44: Functional Completeness — Pure NAND Translator & T-Preserving Incompleteness Trap
function mountFuncComplete(root) {
  let setId = 'nand'
  const sets = {
    nand: { name: '单算子 {↑ (NAND)}', conn: ['↑'], complete: true, desc: '仅靠一个 Sheffer 竖杠即可表达全部 2^(2ⁿ) 个布尔函数：¬A ≡ A↑A，A∧B ≡ (A↑B)↑(A↑B)，A∨B ≡ (A↑A)↑(B↑B)！' },
    negAnd: { name: '极小完备集 {¬, ∧}', conn: ['¬', '∧'], complete: true, desc: '由德摩根律 A∨B ≡ ¬(¬A∧¬B) 即可还原所有 DNF 范式，故功能完备！' },
    negImp: { name: '极小完备集 {¬, →}', conn: ['¬', '→'], complete: true, desc: 'A∨B ≡ ¬A→B，A∧B ≡ ¬(A→¬B)，与 {¬, ∧} 等价，功能完备！' },
    pos: { name: '不完备集 {∧, ∨, →, ↔}', conn: ['∧', '∨', '→', '↔'], complete: false, desc: '全真保持陷阱（结构归纳可证）：只要所有原子句全取 T，这四个联结词无论怎么嵌套输出永远是 T，绝对无法表达 ¬A！' }
  }
  const host = el('div')
  function render() {
    const s = sets[setId]
    const tPres = isTPreservingSet(s.conn)
    const nandCheck = verifyNandTranslations()
    host.replaceChildren(
      makeTabs(Object.entries(sets).map(([k, v]) => [k, v.name]), setId, k => { setId = k; render() }),
      makeMetrics([
        ['表达力 / 功能完备性判定', s.complete ? '✓ 功能完备（可表达任意真值表！）' : '✗ 不完备（永远造不出 ¬A！）', s.complete ? 'accent' : 'warn'],
        ['全真赋值不变量检验', tPres ? '陷入全真保持（全 T 必出 T）' : '可打破全真不变量 ✓', tPres ? 'warn' : 'accent'],
        ['NAND 翻译真值表全检', nandCheck.allVerified ? '¬ / ∧ / ∨ / → 全部 100% 等价 ✓' : '✗', 'accent']
      ]),
      el('p', { className: 'lab-note ' + (s.complete ? 'q-pass' : 'q-fail'), text: s.desc })
    )
  }
  root.append(host)
  render()
}

// logic-45: Proving Equivalences — Structural Induction AST Complexity Explorer
function mountStructInduction(root) {
  const exprs = [
    'A',
    '¬(A ∧ B)',
    '(A → B) ↔ (¬B → ¬A)',
    '¬((A ∨ ¬B) ∧ (C → D))'
  ]
  let idx = 2
  const host = el('div')
  function stats(node) {
    if (node.type === 'atom') return { ops: 0, atoms: 1, depth: 0 }
    if (node.type === 'neg') {
      const s = stats(node.sub)
      return { ops: s.ops + 1, atoms: s.atoms, depth: s.depth + 1 }
    }
    const l = stats(node.left), r = stats(node.right)
    return { ops: l.ops + r.ops + 1, atoms: l.atoms + r.atoms, depth: Math.max(l.depth, r.depth) + 1 }
  }
  function render() {
    const ast = parseTflAst(exprs[idx])
    const st = stats(ast)
    host.replaceChildren(
      makeTabs(exprs.map((e, i) => [String(i), e]), String(idx), k => { idx = Number(k); render() }),
      makeMetrics([
        ['公式复杂度（联结词总数 c(𝒜)）', String(st.ops), 'accent'],
        ['语法树递归深度', String(st.depth)],
        ['原子句出现次数', String(st.atoms)],
        ['结构归纳阶段', st.ops === 0 ? '奠基步 Base Case (c = 0)' : `归纳步 Inductive Step (由复杂度 < ${st.ops} 的子公式推出)`, 'accent']
      ]),
      el('p', { className: 'lab-note', text: '结构归纳法把针对无穷多条公式的元定理（如等价替换定理：若 ℬ ⇔ 𝒞，把 𝒜 中子公式 ℬ 换成 𝒞 得 𝒜′ 必满足 𝒜 ⇔ 𝒜′）拆解为“原子句奠基 + 五大联结词构造步”的有限验证！' })
    )
  }
  root.append(host)
  render()
}

// logic-46: Soundness Proof — Strong Induction on Proof Length Verifier
function mountSoundnessInduct(root) {
  let injectBadRule = false
  const host = el('div')
  function render() {
    const btn = el('button', { type: 'button', className: injectBadRule ? 'small-btn' : 'primary-btn small-btn', text: injectBadRule ? '恢复合法 Fitch 规则（重建可靠性）' : '注入一条非法规则“肯定后件” (A→B, B ⊢ A)' })
    btn.onclick = () => { injectBadRule = !injectBadRule; render() }
    const rows = [
      ['1', 'A → B', 'PR', '{A→B}', '✓ 自蕴含（奠基成立）'],
      ['2', 'B', 'PR', '{A→B, B}', '✓ 自蕴含（奠基成立）'],
      injectBadRule
        ? ['3', 'A', '非法规则 AC 1,2', '{A→B, B}', '✗ 归纳步断裂！指派 v(A)=F, v(B)=T 令前提全真而第 3 行为假！']
        : ['3', 'B ∨ C', '∨I 2', '{A→B, B}', '✓ 由归纳假设 Γ ⊨ B 与 ∨ 语义，必有 Γ ⊨ B ∨ C！']
    ]
    const tblWrap = el('div', { className: 'table-wrapper' })
    tblWrap.innerHTML = `<table><thead><tr><th>行号 k</th><th>语句 𝒜ₖ</th><th>规则依据</th><th>活跃前提集 Γₖ</th><th>强归纳不变量检验：Γₖ ⊨ 𝒜ₖ ？</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr class="${i === 2 && injectBadRule ? 'hi-denom' : ''}"><td>${r[0]}</td><td><code>${r[1]}</code></td><td>${r[2]}</td><td>${r[3]}</td><td class="${r[4].startsWith('✓') ? 'q-pass' : 'q-fail'}"><strong>${r[4]}</strong></td></tr>`).join('')}</tbody></table>`
    host.replaceChildren(
      el('div', { className: 'lab-actions' }, btn),
      makeMetrics([
        ['系统可靠性定理 (Γ ⊢ 𝒜 ⇒ Γ ⊨ 𝒜)', injectBadRule ? '✗ 已被破坏！' : '✓ 对任意长度 n 强归纳恒成立！', injectBadRule ? 'warn' : 'accent']
      ]),
      tblWrap,
      el('p', { className: 'lab-note', text: '可靠性元证明的灵魂就是强归纳不变量：只要每一条推理规则都保持“活跃前提语义蕴涵当前行”（对子证明规则如 →I、¬I、IP 同步卸除假设），整套证明系统哪怕推导一万步也绝不会从真前提推出假结论！' })
    )
  }
  root.append(host)
  render()
}

// dec-10: Risk Aversion — Arrow-Pratt ARA/RRA, CRRA Concavity, Rabin & Kelly Criterion
function mountRiskAversion(root) {
  let mode = 'ap'
  let gamma = 1.0, wealth = 100, winPct = 60, odds = 1.0
  const host = el('div')
  function render() {
    host.replaceChildren(
      makeTabs([
        ['ap', '模式 A · 凹效用、风险溢价与 Arrow–Pratt 指标'],
        ['kelly', '模式 B · 凯利公式（对数效用最优仓位）']
      ], mode, m => { mode = m; render() }),
      makeBrief('risk-aversion', mode)
    )
    if (mode === 'ap') {
      const controls = el('div', { className: 'lab-controls' })
      controls.append(
        makeSlider('CRRA 相对风险厌恶系数 γ (0=中性, 1=ln w)', gamma, 0, 3, 0.25, '', v => { gamma = v; render() }),
        makeSlider('当前基准财富 w', wealth, 40, 400, 20, ' 万元', v => { wealth = v; render() })
      )
      const ap = arrowPrattMeasures('crra', gamma, wealth)
      const rm = riskMetrics(wealth * 0.5, wealth * 1.5, 0.5, gamma)
      host.append(
        controls,
        makeMetrics([
          ['绝对风险厌恶 A(w) = γ/w', ap.ara.toFixed(4)],
          ['相对风险厌恶 R(w) = γ', ap.rra.toFixed(2), 'accent'],
          ['50/50 输赢半仓赌局的确定性等价 CE', rm.certaintyEquivalent.toFixed(1) + ' 万元', 'accent'],
          ['愿付保险费（风险溢价 EV − CE）', rm.riskPremium.toFixed(1) + ' 万元', rm.riskPremium > 15 ? 'warn' : '']
        ]),
        el('p', { className: 'lab-note', text: '由 Jensen 不等式，严格凹效用 (γ > 0) 必令确定性等价 CE < 期望财富 EV，差额即风险溢价！注意 Rabin 校准定理的震撼警示：如果某人在任何财富水平下都拒绝“50% 赢 110 / 50% 输 100”的小额赌局，凹效用曲线被迫弯曲得极其离谱，导致他连“50% 输 1000 / 50% 赢无穷大”都要拒绝！' })
      )
      return
    }
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('单局胜率 p', winPct, 51, 80, 1, '%', v => { winPct = v; render() }),
      makeSlider('赔率 b（押 1 元赢净赚 b 元）', odds, 0.5, 3.0, 0.25, '×', v => { odds = v; render() })
    )
    const kel = kellyCriterion(winPct / 100, odds)
    host.append(
      controls,
      makeMetrics([
        ['期望优势 Edge = pb − (1−p)', (kel.edge * 100).toFixed(1) + '%', kel.edge > 0 ? 'accent' : 'warn'],
        ['凯利最优仓位 f* = (pb−q)/b', pct(kel.fStar, 1), 'accent'],
        ['全凯利单期对数复利增速 g(f*)', (kel.maxGrowth * 100).toFixed(2) + '%'],
        ['半凯利增速 g(f*/2)（占全凯利 75% 增速、波动减半！）', (kel.growthAtHalf * 100).toFixed(2) + '%']
      ]),
      el('p', { className: 'lab-note', text: '在重复复利投资下，最大化长期几何增长率严格等价于最大化对数效用 E[ln W]（γ=1）！若过度下注超过 2f*，哪怕单局期望为正，长期资金也会几乎必然趋向归零！' })
    )
  }
  root.append(host)
  render()
}

// dec-11: Game Theory I — 2x2 Zero-Sum Minimax Solver + Multi-Armed Bandits Toggle
function mountZerosumMinimax(root) {
  let mode = 'zs'
  let a = 3, b = -2, c = -1, d = 4
  const host = el('div')
  function render() {
    host.replaceChildren(
      makeTabs([
        ['zs', '模式 A · 两人零和博弈与冯·诺依曼极小极大求解器'],
        ['bandit', '模式 B · 在线多臂老虎机探索-利用 (Data 102 补充)']
      ], mode, m => { mode = m; render() })
    )
    if (mode === 'bandit') {
      const box = el('div')
      mountBandits(box)
      host.append(box)
      return
    }
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('行收益 (R1, C1)', a, -5, 6, 1, '', v => { a = v; render() }),
      makeSlider('行收益 (R1, C2)', b, -5, 6, 1, '', v => { b = v; render() }),
      makeSlider('行收益 (R2, C1)', c, -5, 6, 1, '', v => { c = v; render() }),
      makeSlider('行收益 (R2, C2)', d, -5, 6, 1, '', v => { d = v; render() })
    )
    const res = zeroSumMinimax2x2([[a, b], [c, d]])
    host.append(
      makeBrief('zerosum-minimax', 'zs'),
      controls,
      makeMetrics([
        ['纯策略行保底 (Maximin) vs 列上限 (Minimax)', `${res.maximin} vs ${res.minimax}`, res.hasSaddle ? 'accent' : 'warn'],
        ['纯策略鞍点？', res.hasSaddle ? `✓ 存在鞍点 (R${res.saddle[0] + 1}, C${res.saddle[1] + 1})` : '无纯策略鞍点 → 启用混合策略！', res.hasSaddle ? 'accent' : ''],
        ['博弈极小极大值 v*', res.value.toFixed(2), 'accent'],
        ['行最优混合概率 p*(R1) / 列 q*(C1)', `${pct(res.pStar, 1)} / ${pct(res.qStar, 1)}`]
      ]),
      el('p', { className: 'lab-note', text: '冯·诺依曼极小极大定理保证：一旦引入随机化混合策略，有限两人零和博弈中行玩家可确保的最高下界严格等于列玩家可锁死的最低上界 v*，双方都无法单方面偏离获利！' })
    )
  }
  root.append(host)
  render()
}

// dec-12: Game Theory II — Nonzero-Sum Nash Equilibrium & Nash Bargaining Frontier
function mountNonzeroGames(root) {
  let mode = 'nash'
  let preset = 'pd', d1 = 2, d2 = 2
  const games = {
    pd: { name: '囚徒困境', p: [[[-1, -1], [-4, 0]], [[0, -4], [-3, -3]]], note: '双背叛 (-3,-3) 是唯一严格占优与纳什均衡，却被合作 (-1,-1) 帕累托支配！' },
    stag: { name: '猎鹿博弈', p: [[[4, 4], [0, 2]], [[2, 0], [2, 2]]], note: '存在两个纯纳什均衡（高风险高回报猎鹿 vs 稳妥捕兔）及一个混合均衡：社会信任决定均衡选择！' },
    chicken: { name: '胆小鬼 / 鹰鸽', p: [[[-5, -5], [6, 0]], [[0, 6], [3, 3]]], note: '无占优策略，两非对称纯均衡 + 对称混合均衡（双方各以概率强硬碰撞）！' }
  }
  const host = el('div')
  function render() {
    host.replaceChildren(
      makeTabs([
        ['nash', '模式 A · 非零和 2×2 博弈纯/混合纳什均衡'],
        ['bargain', '模式 B · 合作博弈纳什讨价还价解 max (u₁−d₁)(u₂−d₂)']
      ], mode, m => { mode = m; render() }),
      makeBrief('nonzero-games', mode)
    )
    if (mode === 'nash') {
      const g = games[preset]
      const sol = solveGame2x2(g.p)
      const pureStr = sol.pureNash.length ? sol.pureNash.map(([r, c]) => `(行${r + 1}, 列${c + 1})`).join('，') : '无'
      const mixStr = sol.mixedNash ? `p=${pct(sol.mixedNash.p, 0)}, q=${pct(sol.mixedNash.q, 0)}` : '无内点混合均衡'
      host.append(
        makeTabs(Object.entries(games).map(([k, v]) => [k, v.name]), preset, k => { preset = k; render() }),
        makeMetrics([
          ['纯策略纳什均衡', pureStr, 'accent'],
          ['内点混合纳什均衡', mixStr],
          ['严格占优策略', `行:${sol.rowDominant === null ? '无' : '行' + (sol.rowDominant + 1)} / 列:${sol.colDominant === null ? '无' : '列' + (sol.colDominant + 1)}`]
        ]),
        el('p', { className: 'lab-note', text: g.note })
      )
      return
    }
    const frontier = Array.from({ length: 11 }, (_, i) => {
      const u1 = i
      const u2 = Number((10 * Math.sqrt(1 - (u1 / 10) ** 2)).toFixed(2))
      return { u1, u2, label: `(${u1}, ${u2})` }
    })
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('玩家 1 谈判破裂底线（威胁点 d₁）', d1, 0, 8, 1, '', v => { d1 = v; render() }),
      makeSlider('玩家 2 谈判破裂底线（威胁点 d₂）', d2, 0, 8, 1, '', v => { d2 = v; render() })
    )
    const res = nashBargaining(frontier, d1, d2)
    host.append(
      controls,
      makeMetrics([
        ['威胁点 (d₁, d₂)', `(${d1}, ${d2})`],
        ['纳什讨价还价唯一解 (u₁*, u₂*)', res.best ? `(${res.best.u1}, ${res.best.u2})` : '无可行帕累托改进', 'accent'],
        ['最大纳什乘积 (u₁−d₁)(u₂−d₂)', res.best ? res.best.product.toFixed(2) : '—']
      ]),
      el('p', { className: 'lab-note', text: '把 d₁ 提高到 7：谁在谈判破裂时拥有更好的退路（更高威胁点 dᵢ），就能在唯一满足效率、对称、尺度不变与 IIA 的纳什讨价还价解中分得更大份额！' })
    )
  }
  root.append(host)
  render()
}

// dec-13: Social Choice Theory — Condorcet Cycle, Plurality, Runoff, Borda & IIA Spoiler
function mountSocialChoice(root) {
  let preset = 'cycle'
  let profile = { ABC: 10, ACB: 0, BAC: 0, BCA: 10, CAB: 10, CBA: 0 }
  const presets = {
    cycle: { name: '孔多塞投票循环 (A≻B≻C≻A)', p: { ABC: 10, ACB: 0, BAC: 0, BCA: 10, CAB: 10, CBA: 0 } },
    split: { name: '多数决 vs 波达计数分裂', p: { ABC: 35, ACB: 0, BAC: 0, BCA: 33, CAB: 0, CBA: 32 } },
    iia: { name: '波达计数违背 IIA（落选者 C 反转 A/B！）', p: { ABC: 3, ACB: 0, BAC: 0, BCA: 2, CAB: 0, CBA: 0 } }
  }
  const host = el('div')
  function render() {
    const res = socialChoiceAnalysis(profile)
    const controls = el('div', { className: 'lab-controls' })
    controls.append(
      makeSlider('选民排序 A≻B≻C 人数', profile.ABC, 0, 50, 1, ' 人', v => { profile.ABC = v; render() }),
      makeSlider('选民排序 A≻C≻B 人数', profile.ACB, 0, 50, 1, ' 人', v => { profile.ACB = v; render() }),
      makeSlider('选民排序 B≻C≻A 人数', profile.BCA, 0, 50, 1, ' 人', v => { profile.BCA = v; render() }),
      makeSlider('选民排序 C≻A≻B 人数', profile.CAB, 0, 50, 1, ' 人', v => { profile.CAB = v; render() })
    )
    host.replaceChildren(
      makeTabs(Object.entries(presets).map(([k, v]) => [k, v.name]), preset, k => {
        preset = k
        profile = { ...presets[k].p }
        render()
      }),
      makeBrief('social-choice', preset),
      controls,
      makeMetrics([
        ['相对多数决 (Plurality)', `${res.pluralityWinner} (A:${res.plurality.A}, B:${res.plurality.B}, C:${res.plurality.C})`],
        ['两轮决选 (Runoff)', res.runoffWinner],
        ['波达计数 (Borda 2/1/0)', `${res.bordaWinner} (A:${res.borda.A}, B:${res.borda.B}, C:${res.borda.C})`, 'accent'],
        ['两两对决孔多塞胜者', res.hasCycle ? '⚡ 孔多塞循环无胜者！' : (res.condorcetWinner || '无绝对胜者'), res.hasCycle ? 'warn' : 'accent'],
        ['删去候选人 C 后 A vs B', `${res.abWinnerNoC}${res.bordaFlipsWithoutC ? ' ⚡ 触发波达 IIA 违背！' : ''}`, res.bordaFlipsWithoutC ? 'warn' : '']
      ]),
      el('p', { className: 'lab-note', text: '阿罗不可能定理证明：在 ≥3 位候选人时，没有任何群决策规则能同时满足无限制域、帕累托一致、独立于无关选项 (IIA) 与非独裁——点开第三个预设亲眼看落选的 C 如何令波达计数的 A/B 胜负倒转！' })
    )
  }
  root.append(host)
  render()
}

// dec-14: Descriptive Decision Theory — Kahneman-Tversky Prospect Theory & Framing Effect
function mountProspectTheory(root) {
  let lambda = 2.25, gamma = 0.61, xGain = 100, pPct = 10
  const host = el('div')
  const controls = el('div', { className: 'lab-controls' })
  controls.append(
    makeSlider('损失厌恶系数 λ（经典实验 λ ≈ 2.25）', lambda, 1.0, 3.5, 0.25, '×', v => { lambda = v; render() }),
    makeSlider('概率权重扭曲参数 γ (1=线性, 0.61=经典反 S)', gamma, 0.35, 1.0, 0.05, '', v => { gamma = Number(v.toFixed(2)); render() }),
    makeSlider('对比金额 ±x（50/50 赢 x 输 x 公平赌局）', xGain, 20, 500, 20, ' 元', v => { xGain = v; render() }),
    makeSlider('小概率事件客观概率 p（彩票/保险）', pPct, 1, 95, 2, '%', v => { pPct = v; render() })
  )
  function render() {
    const coin = evaluateProspect([xGain, -xGain], [0.5, 0.5], { lambda, gamma })
    const wp = prospectWeight(pPct / 100, gamma)
    // Asian Disease Framing: 600 lives at risk. Gain frame: save 200 sure vs 1/3 save 600. Loss frame: 400 die sure vs 2/3 600 die.
    const gainSure = prospectTheoryValue(200, 0.88, 0.88, lambda)
    const gainRisk = prospectWeight(1 / 3, gamma) * prospectTheoryValue(600, 0.88, 0.88, lambda)
    const lossSure = prospectTheoryValue(-400, 0.88, 0.88, lambda)
    const lossRisk = prospectWeight(2 / 3, gamma) * prospectTheoryValue(-600, 0.88, 0.88, lambda)
    host.replaceChildren(
      makeMetrics([
        [`50/50 赢/输 ${xGain} 元前景值`, `${coin.ptVal.toFixed(1)}（EV=0，因损失厌恶强烈拒绝！）`, 'warn'],
        [`客观概率 ${pPct}% → 心理权重 w(p)`, `${pct(wp, 1)} (${wp > pPct / 100 ? '高估小概率！' : '低估中高概率'})`, 'accent'],
        ['亚洲疾病“获益框架”（救 200 vs 赌 1/3 救 600）', gainSure > gainRisk ? '偏好确定救 200（风险厌恶！）' : '偏好赌博', 'accent'],
        ['同一问题“损失框架”（死 400 vs 赌 2/3 死 600）', lossRisk > lossSure ? '反转偏好赌博（损失域风险寻求！）' : '偏好确定', 'warn']
      ]),
      el('p', { className: 'lab-note', text: '前景理论的三大心理引擎：① 参考点依赖（看变化而非绝对财富）；② 损失厌恶（亏损痛苦约是等额收益快乐的 2.25 倍）且收益凹、损失凸的 S 型价值函数导致框架反转；③ 概率权重函数 w(p) 高估极小概率（解释同时买彩票又买保险！）。' })
    )
  }
  root.append(controls, host)
  render()
}

const mounts = {
  counting: mountCounting,
  combinatorics: mountCombinatorics,
  extreme: mountExtreme,
  table: mountTable,
  randomization: root => mountTable(root, 'perm'),
  bayes: mountBayes,
  discrete: mountDiscrete,
  continuous: mountContinuous,
  joint: mountJoint,
  'buffon-joint': mountBuffonJoint,
  'derived-dist': mountDerivedDist,
  convolution: mountConvolution,
  'iterated-exp': mountIteratedExp,
  'bernoulli-proc': mountBernoulliProc,
  'poisson-proc': mountPoissonProc,
  'poisson-split': mountPoissonSplit,
  'markov-graph': mountMarkovGraph,
  'markov-steady': mountMarkovSteady,
  'markov-absorb': mountMarkovAbsorb,
  'wlln-bounds': mountWllnBounds,
  'clt-approx': mountCltApprox,
  'bayes-map-lms': mountBayesMapLms,
  'normal-llms': mountNormalLlms,
  'mle-crlb': mountMleCrlb,
  'ci-coverage': mountCiCoverage,
  'np-lrt': mountNpLrt,
  limits: mountLimits,
  eda: mountEda,
  categorical: mountCategorical,
  'explore-viz': mountExploreViz,
  stent: mountStent,
  weight: mountWeight,
  causal: mountCausal,
  bootstrap: mountBootstrap,
  estimation: mountEstimation,
  hypothesis: mountHypothesis,
  regression: mountRegression,
  slr: root => mountRegression(root, 'ols'),
  logistic: root => mountRegression(root, 'glm_iv'),
  mlr: mountMlr,
  'cv-overfit': mountCvOverfit,
  'math-inf': mountMathInf,
  'inf-compare': mountInfCompare,
  'one-prop': mountOneProp,
  'two-prop': mountTwoProp,
  'chisq-table': mountChisqTable,
  'one-mean-t': mountOneMeanT,
  'two-mean-welch': mountTwoMeanWelch,
  'paired-means': mountPairedMeans,
  'anova-f': mountAnovaF,
  'infer-navigator': mountInferNavigator,
  'slr-infer': mountSlrInfer,
  'mlr-infer': mountMlrInfer,
  'logistic-roc': mountLogisticRoc,
  'capstone-iv': mountCapstoneIv,
  arguments: mountArguments,
  scope: mountScope,
  notions: mountNotions,
  symbolize: mountSymbolize,
  'tfl-syntax': mountTflSyntax,
  ambiguity: mountAmbiguity,
  'use-mention': mountUseMention,
  truth: mountTruth,
  'tf-connectives': mountTfConnectives,
  'full-tt': mountFullTt,
  'semantic-eval': mountSemanticEval,
  'tt-shortcut': mountTtShortcut,
  'partial-tt': mountPartialTt,
  deduction: mountDeduction,
  'fitch-rules': mountFitchRules,
  'tfl-extra-rules': mountTflExtraRules,
  'proof-concepts': mountProofConcepts,
  'derived-rules': mountDerivedRules,
  'sound-complete': mountSoundComplete,
  'fol-blocks': mountFolBlocks,
  quantifiers: mountQuantifiers,
  'fol-identity': mountFolIdentity,
  'fol-scope': mountFolScope,
  'russell-desc': mountRussellDesc,
  'fol-ambiguity': mountFolAmbiguity,
  'fol-extensional': mountFolExtensional,
  'tarski-sat': mountTarskiSat,
  'fol-sem-concepts': mountFolSemConcepts,
  'fol-countermodel': mountFolCountermodel,
  'fol-meta-reason': mountFolMetaReason,
  'fol-basic-rules': mountFolBasicRules,
  'fol-quant-proofs': mountFolQuantProofs,
  'fol-cq': mountFolCq,
  'fol-id-rules': mountFolIdRules,
  'fol-derived': mountFolDerived,
  'fol-sound-comp': mountFolSoundComp,
  'modal-intro': mountModalIntro,
  'modal-nd': mountModalNd,
  'kripke-lab': mountKripkeLab,
  'normal-forms': mountNormalForms,
  'func-complete': mountFuncComplete,
  'struct-induction': mountStructInduction,
  'soundness-induct': mountSoundnessInduct,
  induction: mountInduction,
  models: mountModels,
  decision: mountDecision,
  'decision-types': mountDecisionTypes,
  matrix: mountMatrix,
  ignorance: root => mountUtility(root, 'ignorance'),
  utility: mountUtility,
  'risk-paradoxes': mountRiskParadoxes,
  'vnm-utility': mountVnmUtility,
  'prob-phil': mountProbPhil,
  'dutch-book': mountDutchBook,
  newcomb: mountNewcomb,
  'risk-aversion': mountRiskAversion,
  'zerosum-minimax': mountZerosumMinimax,
  'nonzero-games': mountNonzeroGames,
  'social-choice': mountSocialChoice,
  'prospect-theory': mountProspectTheory,
  trees: mountTrees,
  bandits: mountBandits
}

export function mountLab(root, kind) {
  root.replaceChildren()
  const guide = LAB_GUIDES[kind]
  if (guide && !guide.modes) root.append(makeBrief(kind))
  const fn = mounts[kind]
  if (fn) fn(root)
}
