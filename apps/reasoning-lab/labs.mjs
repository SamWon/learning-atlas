import {
  atLeastOne, poissonApprox, minTrialsForHalf,
  choose, permute, inclusionExclusion, birthdayMatchProb,
  discreteDistSeries, sampleStats, bootstrapMeans, bootstrapOmissionProb,
  posteriorSequential, likelihoodRatio,
  decisionMetrics, ignoranceAnalysis, crraUtility, riskMetrics,
  truthRows, truthPresets, argumentCases, deductionPuzzles, checkInductionProp,
  quantifiersGrid, mseDecomposition, simpsonRates,
  simulate, permutationTrial, permutationDistribution
} from './math.mjs'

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
      ], mode, m => { mode = m; render() })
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
      const bw = Math.min(28, 440 / (n + 1) - 4)
      const rects = bars.map((val, i) => {
        const h = (val / maxBar) * 112
        const x = 44 + i * (456 / (n + 1))
        const y = 142 - h
        const active = i === k
        return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${active ? '#ea580c' : '#60a5fa'}"/>
          <text x="${x + bw / 2}" y="158" text-anchor="middle" font-size="10" fill="${active ? '#c2410c' : '#475569'}" font-weight="${active ? '700' : '400'}">${i}</text>`
      }).join('')
      const svgBox = el('div', { className: 'lab-svg-box' })
      svgBox.innerHTML = `<svg viewBox="0 0 530 170" role="img" aria-label="杨辉三角第 n 行组合数分布柱状图">
        <line x1="36" y1="142" x2="508" y2="142" stroke="#64748b" stroke-width="1.5"/>
        ${rects}
        <text x="270" y="18" text-anchor="middle" font-size="12" fill="#1e3a8a" font-weight="700">二项式系数对称分布 C(${n}, i)，总和 2^${n} = ${Math.pow(2, n).toLocaleString()}</text>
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
function mountTable(root) {
  let mode = 'cond'
  let view = 'r_given_m'
  let permState = { lastTrial: null, dist: null }
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([['cond', '模式 A · 条件方向与概率树'], ['perm', '模式 B · 48 张档案卡片置换模拟（OpenIntro §11.1）']], mode, m => { mode = m; render() })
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
      ], dist, d => { dist = d; render() })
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
    const svgBox = el('div', { className: 'lab-svg-box' })
    svgBox.innerHTML = `<svg viewBox="0 0 532 180" role="img" aria-label="离散随机变量质量函数 PMF 柱状图与期望标准差区间">
      <path d="M40 24V148H514" fill="none" stroke="#64748b" stroke-width="1.5"/>
      ${bars}
      ${poisPts.length ? `<polyline points="${poisPts.join(' ')}" fill="none" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5 3"/>` : ''}
      <line x1="${meanX}" y1="22" x2="${meanX}" y2="148" stroke="#047857" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="${Math.min(460, meanX + 5)}" y="34" font-size="11" font-weight="700" fill="#047857">E[X]=${series.mean.toFixed(2)}</text>
      <text x="6" y="34" font-size="10.5" fill="#475569">${pct(maxP, 0)}</text>
      <text x="18" y="150" font-size="10.5" fill="#475569">0%</text>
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
      makeTabs([['dag', '模式 A · 因果图 DAG 与 do(X) 干预切断'], ['simpson', '模式 B · 辛普森悖论混杂调节器']], mode, m => { mode = m; render() })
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
    svgBox.innerHTML = `<svg viewBox="0 0 536 176" role="img" aria-label="600 次 Bootstrap 重抽样均值分布直方图与 95% 置信区间">
      <line x1="38" y1="144" x2="506" y2="144" stroke="#64748b" stroke-width="1.5"/>
      ${rects}
      <line x1="${xOf(res.ciLow)}" y1="22" x2="${xOf(res.ciLow)}" y2="144" stroke="#ea580c" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="${xOf(res.ciHigh)}" y1="22" x2="${xOf(res.ciHigh)}" y2="144" stroke="#ea580c" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="${xOf(res.origMean)}" y1="20" x2="${xOf(res.origMean)}" y2="144" stroke="#047857" stroke-width="2.2"/>
      <g font-size="10.5" fill="#475569">
        <text x="${xOf(res.ciLow)}" y="162" text-anchor="middle" fill="#c2410c" font-weight="700">2.5%: ${fmt(res.ciLow)}</text>
        <text x="${xOf(res.ciHigh)}" y="162" text-anchor="middle" fill="#c2410c" font-weight="700">97.5%: ${fmt(res.ciHigh)}</text>
        <text x="${xOf(res.origMean)}" y="15" text-anchor="middle" fill="#047857" font-weight="700">原样本均值 ${fmt(res.origMean)}</text>
      </g>
    </svg>`

    host.replaceChildren(
      bar,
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
      ], kind, k => { kind = k; n = k === 'all-horses' ? 2 : 4; render() })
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
function mountUtility(root) {
  let mode = 'risk' // 'risk' | 'ignorance'
  let gamma = 0.5, wLow = 16, wHigh = 100, pPct = 50
  let alpha = 0.5, includeIrrelevant = false
  const host = el('div')

  function render() {
    host.replaceChildren(
      makeTabs([
        ['risk', '模式 A · 凹效用曲线、确定性等价 (CE) 与风险溢价'],
        ['ignorance', '模式 B · 无知下决策矩阵与遗憾悖论']
      ], mode, m => { mode = m; render() })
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

const mounts = {
  counting: mountCounting,
  extreme: mountExtreme,
  table: mountTable,
  bayes: mountBayes,
  discrete: mountDiscrete,
  eda: mountEda,
  weight: mountWeight,
  causal: mountCausal,
  bootstrap: mountBootstrap,
  arguments: mountArguments,
  truth: mountTruth,
  deduction: mountDeduction,
  quantifiers: mountQuantifiers,
  induction: mountInduction,
  decision: mountDecision,
  utility: mountUtility
}

export function mountLab(root, kind) {
  root.replaceChildren()
  const fn = mounts[kind]
  if (fn) fn(root)
}
