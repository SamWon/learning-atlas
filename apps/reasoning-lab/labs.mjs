import {
  atLeastOne, poissonApprox, minTrialsForHalf,
  posteriorSequential, likelihoodRatio,
  decisionMetrics, truthRows, truthPresets,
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
  const input = el('input', { type: 'range', min, max, step, value: init, 'aria-label': labelText })
  const out = el('output', { text: init + unit })
  input.oninput = () => {
    const v = input.valueAsNumber
    out.textContent = v + unit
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

// 1. Independence: Exact curve vs Poisson approx + 50% threshold + Monte Carlo simulation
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

// 2. Conditional Probability: Interactive 2x2 Table + Probability Tree + OpenIntro 48-card Permutation Sim
function mountTable(root) {
  let mode = 'cond' // 'cond' | 'perm'
  let view = 'r_given_m' // 'joint' | 'r_given_m' | 'm_given_r'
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
        <thead><tr><th>档案标注</th><th class="${hiCol}">获推荐 (R)</th><th>未推荐 (Rᶜ)</th><th>行合计</th></tr></thead>
        <tbody>
          <tr class="${hiRow}"><th>男性 (M)</th><td class="hi-num">21</td><td class="${hiAll}">3</td><td class="${hiRow ? 'hi-total' : ''}">24</td></tr>
          <tr><th>女性 (F)</th><td class="${hiCol || hiAll}">14</td><td class="${hiAll}">10</td><td>24</td></tr>
          <tr><th>列合计</th><td class="${hiCol ? 'hi-total' : ''}">35</td><td>13</td><td class="${hiAll ? 'hi-total' : ''}">48</td></tr>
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

    // Mode B: OpenIntro 48-card randomization simulation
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
      const obsKey = 7 // 7/24 = 29.17%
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

// 3. Bayes: Unit Square Area Diagram (MIT 18.05 p.11) + Odds + Sequential Conditional Independence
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

    // Visual proportions in Unit Square (keep sick strip at least 26px wide for readability, annotate exact %)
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

// 4. Sampling: Population vs Sample Stratum Bars + MSE Bias-Variance Decomposition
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

// 5. Causal Inference: Dual-Mode (SCM DAG do-intervention + Simpson's Paradox Confounding)
function mountCausal(root) {
  let mode = 'dag' // 'dag' | 'simpson'
  let action = 'obs' // 'obs' | 'do1' | 'do0'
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

    // Mode B: Simpson's Paradox interactive slider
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

// 6. Implication: Interactive Truth Table Explorer & Validity Checker
function mountTruth(root) {
  let presetId = truthPresets[0].id
  let selectedRow = 2 // default highlight the famous (F, T) row
  const host = el('div')

  function render() {
    const preset = truthPresets.find(p => p.id === presetId)
    const bar = makeTabs(truthPresets.map(p => [p.id, p.name]), presetId, id => { presetId = id; selectedRow = -1; render() })
    const tblWrap = el('div', { className: 'table-wrapper', tabindex: 0, role: 'region', 'aria-label': preset.name + '真值表' })
    const table = el('table', { className: 'truth-table' })
    const thead = el('thead')
    const htr = el('tr', {}, el('th', { text: '赋值行' }), el('th', { text: 'A' }), el('th', { text: 'B' }))
    for (const col of preset.cols) htr.append(el('th', { text: col }))
    htr.append(el('th', { text: '检验判定' }))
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

// 7. Quantifiers: Interactive 3x3 Relation Matrix with Row/Col Highlights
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
    const head = el('tr', {}, el('th', { text: 'R(x, y)' }), ...devices.map(d => el('th', { text: d })), el('th', { text: '本行 ∃y R(x,y)' }))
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

// 8. Decision Theory: Expected Loss Dual-Line Threshold Chart + EVPI Calculator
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

const mounts = {
  extreme: mountExtreme,
  table: mountTable,
  bayes: mountBayes,
  weight: mountWeight,
  causal: mountCausal,
  truth: mountTruth,
  quantifiers: mountQuantifiers,
  decision: mountDecision
}

export function mountLab(root, kind) {
  root.replaceChildren()
  const fn = mounts[kind]
  if (fn) fn(root)
}
