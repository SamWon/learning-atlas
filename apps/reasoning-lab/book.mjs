import { chapters } from './content/book.mjs'
import { lessons } from './content/lessons.mjs'
import { exercises } from './content/exercises.mjs'
import { unifiedChapters } from './content/sources.mjs'
import { stages, tracks, allModules, findModule } from './content/roadmap.mjs'
import {
  SYMBOL_CATEGORIES, SYMBOLS, SYMBOL_BY_ID, CHAPTER_PREREQ_LINKS, PROOF_KEYBOARD,
  getChapterSymbols, getContextNote
} from './content/symbols.mjs'
import { renderMathText, renderFormulaBlock, renderStructuredMathText } from './format.mjs'
import { showSources, typeset } from './reader.mjs'
import { mountLab } from './labs.mjs'
import { checkNumericAnswer } from './math.mjs'

const $ = id => document.getElementById(id)
const storageKeyV2 = 'reasoninglab:book:v2'
const storageKeyV1 = 'reasoninglab:book:v1'
const find = id => chapters.find(c => c.id === id)
const make = (tag, text, className = '') => {
  const el = document.createElement(tag)
  if (text !== undefined && text !== null) el.textContent = text
  if (className) el.className = className
  return el
}
const makeMath = (tag, text, className = '', interactive = true) => {
  const el = document.createElement(tag)
  if (text !== undefined && text !== null) el.append(renderMathText(text, { interactive }))
  if (className) el.className = className
  return el
}
const makeRichMath = (tag, text, className = '', interactive = true) => {
  const el = document.createElement(tag)
  if (text !== undefined && text !== null) el.append(renderStructuredMathText(text, { interactive }))
  if (className) el.className = className
  return el
}
const setMath = (el, text, interactive = true) => {
  el.replaceChildren(renderMathText(text, { interactive }))
}
const setRichMath = (el, text, interactive = true) => {
  el.replaceChildren(renderStructuredMathText(text, { interactive }))
}

// Graceful migration from legacy merged-chapter IDs to the new 1:1 syllabus IDs
const LEGACY_ID_MAP = {
  axioms: 'prob-01',
  conditional: 'prob-02',
  bayes: 'prob-02',
  independence: 'independence',
  eda: 'stat-01',
  sampling: 'stat-02',
  causal: 'stat-03',
  arguments: 'logic-01',
  implication: 'logic-05',
  decision: 'dec-02'
}

function emptyChapterRecord() {
  return { work: '', self: false, pass: '', tries: 0, hinted: false, failed: false, exercises: {} }
}
function emptyExRecord() {
  return { pass: '', tries: 0, hinted: false, failed: false }
}

function validateExRecord(e) {
  if (!e || typeof e !== 'object') throw Error('练习记录格式错误')
  if (!['', 'assisted', 'solo'].includes(e.pass) || !Number.isSafeInteger(e.tries) || e.tries < 0 ||
     typeof e.hinted !== 'boolean' || typeof e.failed !== 'boolean') throw Error('练习字段无效')
  return { pass: e.pass, tries: e.tries, hinted: e.hinted, failed: e.failed }
}

function validate(value) {
  if ((value?.version !== 1 && value?.version !== 2) || !value.records || Array.isArray(value.records)) {
    throw Error('备份版本或结构不匹配')
  }
  const mappedLast = find(value.last) ? value.last : (LEGACY_ID_MAP[value.last] && find(LEGACY_ID_MAP[value.last]) ? LEGACY_ID_MAP[value.last] : chapters[0].id)
  const records = {}
  for (const [rawKey, r] of Object.entries(value.records)) {
    const key = find(rawKey) ? rawKey : LEGACY_ID_MAP[rawKey]
    if (!key || !find(key)) continue // Safely skip retired legacy chapters without failing restore
    if (typeof r?.work !== 'string' || r.work.length > 20000 ||
       typeof r.self !== 'boolean' || typeof r.hinted !== 'boolean' || typeof r.failed !== 'boolean' ||
       !['', 'assisted', 'solo'].includes(r.pass) || !Number.isSafeInteger(r.tries) || r.tries < 0) {
      throw Error('备份记录格式错误')
    }
    const exMap = {}
    if (r.exercises && typeof r.exercises === 'object' && !Array.isArray(r.exercises)) {
      const validIds = new Set((exercises[key] || []).map(ex => ex.id))
      for (const [exId, exRec] of Object.entries(r.exercises)) {
        if (!validIds.has(exId)) continue
        exMap[exId] = validateExRecord(exRec)
      }
    }
    if (!records[key] || r.work.length > records[key].work.length) {
      records[key] = { work: r.work, self: r.self, hinted: r.hinted, failed: r.failed, pass: r.pass, tries: r.tries, exercises: exMap }
    }
  }
  const fontScale = Number.isFinite(value.fontScale) ? Math.min(1.25, Math.max(0.88, value.fontScale)) : 1
  return { version: 2, last: mappedLast, fontScale, records }
}

function readLegacyLocalState() {
  try {
    const rawV2 = localStorage.getItem(storageKeyV2)
    const rawV1 = rawV2 ? null : localStorage.getItem(storageKeyV1)
    if (rawV2) return validate(JSON.parse(rawV2))
    if (rawV1) return validate(JSON.parse(rawV1))
  } catch {
    // Ignore corrupted legacy data
  }
  return null
}

let state = readLegacyLocalState() || { version: 2, last: chapters[0].id, fontScale: 1, records: {} }
let cloudModule = null
let notesCtrl = null
let cloudWidget = null
let cloudSaveTimer = null
let cloudHydrating = false

function mergeChapterStates(baseState, incomingState) {
  const merged = {
    version: 2,
    last: incomingState.last || baseState.last || chapters[0].id,
    fontScale: Number.isFinite(incomingState.fontScale) ? incomingState.fontScale : (baseState.fontScale || 1),
    records: { ...baseState.records }
  }
  for (const [chId, incRec] of Object.entries(incomingState.records || {})) {
    const cur = merged.records[chId]
    if (!cur) {
      merged.records[chId] = incRec
      continue
    }
    const mergedEx = { ...(cur.exercises || {}) }
    for (const [exId, exRec] of Object.entries(incRec.exercises || {})) {
      const oldEx = mergedEx[exId]
      if (!oldEx || (exRec.pass === 'solo' && oldEx.pass !== 'solo') || (!oldEx.pass && exRec.pass) || (exRec.tries > oldEx.tries)) {
        mergedEx[exId] = exRec
      }
    }
    merged.records[chId] = {
      work: (incRec.work || '').length >= (cur.work || '').length ? incRec.work : cur.work,
      self: Boolean(cur.self || incRec.self),
      hinted: Boolean(cur.hinted && incRec.hinted),
      failed: Boolean(cur.failed && incRec.failed),
      pass: incRec.pass === 'solo' || cur.pass === 'solo' ? 'solo' : (incRec.pass || cur.pass || ''),
      tries: Math.max(cur.tries || 0, incRec.tries || 0),
      exercises: mergedEx
    }
  }
  return merged
}

function showCloudWarning(msg) {
  const el = $('warning')
  if (!el) return
  if (!msg) {
    el.hidden = true
    return
  }
  el.textContent = msg
  el.hidden = false
}

function save(immediate = false) {
  if (cloudHydrating) return
  const cloud = cloudModule?.getCloudState?.()
  if (!cloud?.user) {
    if (cloud?.configured) {
      showCloudWarning('当前未登录 Google 云同步，本次修改仅暂存于当前会话（不写本地）；点击顶部「登录同步」即可云端保存。')
    }
    return
  }
  showCloudWarning('')
  const runWrite = async () => {
    cloudSaveTimer = null
    try {
      await cloudModule.setCloudAppData('reasoning-lab-progress', state, 2)
      showCloudWarning('')
    } catch (err) {
      showCloudWarning('学习记录云端保存失败：' + (err?.message || '请检查网络或代理后重试。'))
    }
  }
  if (cloudSaveTimer) clearTimeout(cloudSaveTimer)
  if (immediate) void runWrite()
  else cloudSaveTimer = setTimeout(() => { void runWrite() }, 700)
}

function applyFontScale() {
  document.documentElement.style.setProperty('--font-scale', String(state.fontScale || 1))
}
applyFontScale()

function chapterStats(chId) {
  const list = exercises[chId] || []
  const r = state.records[chId]
  let solo = 0, done = 0, tries = 0
  for (const ex of list) {
    const er = r?.exercises?.[ex.id]
    if (er) {
      tries += er.tries
      if (er.pass) {
        done++
        if (er.pass === 'solo') solo++
      }
    }
  }
  if (!done && r?.pass) {
    done = 1
    if (r.pass === 'solo') solo = 1
    tries = Math.max(tries, r.tries || 0)
  }
  return { total: list.length, done, solo, tries, self: Boolean(r?.self) }
}

function syncChapterPass(chId) {
  const r = state.records[chId]
  if (!r) return
  const st = chapterStats(chId)
  r.tries = st.tries
  if (st.total > 0 && st.done === st.total) r.pass = st.solo === st.total ? 'solo' : 'assisted'
  else if (st.done > 0) r.pass = 'assisted'
  else r.pass = ''
}

// ==================== Unified PC & Mobile TOC State ====================
const tocState = {
  trackGroup: (find(state.last) || chapters[0]).group,
  filter: 'all', // 'all' | 'live'
  query: '',
  openParts: new Set(),
  activeId: state.last,
  view: 'lesson' // 'lesson' | 'planned' | 'roadmap'
}

// ==================== Mobile Navigation Drawer (Modern Web Guidance) ====================
const drawer = $('mobile-drawer')
const drawerOpenBtn = $('drawer-open')
const drawerCloseBtn = $('drawer-close')
const drawerScroller = drawer.querySelector('.Drawer-scroller')
const drawerSheet = drawer.querySelector('.Drawer-sheet')

let drawerOpening = false

async function openDrawer() {
  if (drawer.open) return
  drawerOpening = true
  drawer.showModal()
  if (!CSS.supports('scroll-initial-target', 'nearest')) {
    drawerScroller.scrollTo({ left: drawerScroller.offsetWidth, behavior: 'instant' })
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
  }
  drawerScroller.scrollTo({ left: 0, behavior: 'auto' })
}

function closeDrawer() {
  if (!drawer.open) return
  drawerOpening = false
  drawerScroller.scrollTo({ left: drawerScroller.offsetWidth, behavior: 'auto' })
}

function onDrawerOpened() {
  drawerOpening = false
  drawerOpenBtn.setAttribute('aria-expanded', 'true')
  const activeEl = $('mobile-toc').querySelector('[aria-current="page"]')
  if (activeEl) activeEl.scrollIntoView({ block: 'nearest' })
}

function onDrawerClosed() {
  drawerOpening = false
  if (drawer.open) drawer.close()
  drawerOpenBtn.setAttribute('aria-expanded', 'false')
}

const visibleThreshold = Math.min(0.01, 1 / Math.max(320, window.innerWidth))
const drawerObserver = new IntersectionObserver(
  entries => {
    const entry = entries.at(-1)
    if (!entry) return
    if (entry.intersectionRatio >= 0.99) onDrawerOpened()
    else if (entry.intersectionRatio > visibleThreshold) drawerOpening = false
    else if (!drawerOpening) onDrawerClosed()
  },
  { root: drawer, threshold: [visibleThreshold, 0.99] }
)
drawerObserver.observe(drawerSheet)

drawerOpenBtn.addEventListener('click', openDrawer)
drawerCloseBtn.addEventListener('click', closeDrawer)
drawer.addEventListener('click', event => {
  if (!drawerSheet.contains(event.target)) closeDrawer()
})
drawer.addEventListener('cancel', event => {
  if (event.cancelable) {
    event.preventDefault()
    closeDrawer()
  }
})
if (!CSS.supports('animation-timeline: scroll()')) {
  drawerScroller.addEventListener('scroll', () => {
    const w = drawerSheet.offsetWidth || 1
    const ratio = Math.max(0, Math.min(1, 1 - drawerScroller.scrollLeft / w))
    drawer.style.setProperty('--drawer-backdrop', String(ratio))
  }, { passive: true })
}

// ==================== PC Collapsible Sidebar ====================
const sidebarToggleBtn = $('toggle-sidebar')
sidebarToggleBtn.addEventListener('click', () => {
  const collapsed = document.body.classList.toggle('sidebar-collapsed')
  sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed))
  sidebarToggleBtn.textContent = collapsed ? '☰ 展开目录' : '☰ 目录'
})

// ==================== Render Unified TOC (PC Sidebar + Mobile Drawer) ====================
function getOverallProgress() {
  let totalEx = 0, soloEx = 0, masteredChapters = 0
  for (const ch of chapters) {
    const st = chapterStats(ch.id)
    totalEx += st.total
    soloEx += st.solo
    if (st.total > 0 && st.solo === st.total) masteredChapters++
  }
  return { totalEx, soloEx, masteredChapters, publishedCount: chapters.length, totalPlanned: allModules.length }
}

function buildTocDOM(host, isMobile) {
  const prog = getOverallProgress()
  const activeTrack = tracks.find(t => t.group === tocState.trackGroup) || tracks[0]

  // Preserve search focus & cursor position if re-rendering on keystroke
  const prevSearch = host.querySelector('.toc-search-input')
  const hadFocus = document.activeElement === prevSearch
  const selStart = prevSearch?.selectionStart ?? null

  const frag = document.createDocumentFragment()

  // 1. Sticky TOC Head (Progress + 4-Track Switcher + Template Badge + Search/Filter)
  const head = make('div', '', 'toc-sticky-head')

  const progRow = make('div', '', 'toc-progress-row')
  progRow.append(
    make('span', `已上线 ${prog.publishedCount} / ${prog.totalPlanned} 节`, 'toc-stat-strong'),
    make('span', `独立掌握 ${prog.soloEx}/${prog.totalEx} 题`, 'toc-stat-muted')
  )
  const meter = document.createElement('progress')
  meter.max = Math.max(1, prog.totalEx)
  meter.value = prog.soloEx
  meter.setAttribute('aria-label', '独立练习掌握进度')
  head.append(progRow, meter)

  // 4-Subject 2x2 Grid Switcher
  const trackTabs = make('div', '', 'toc-tracks')
  trackTabs.setAttribute('role', 'group')
  trackTabs.setAttribute('aria-label', '切换学科模块')
  for (const tr of tracks) {
    const liveInTrack = tr.modules.filter(m => m.status === 'published').length
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'toc-track-btn'
    btn.setAttribute('aria-pressed', String(tr.group === activeTrack.group))
    btn.append(
      make('span', tr.shortLabel, 'toc-track-name'),
      make('span', `${liveInTrack}/${tr.modules.length}`, 'toc-track-count')
    )
    btn.onclick = () => {
      tocState.trackGroup = tr.group
      // Auto-expand the first part of the newly selected track if none open
      const hasOpen = tr.parts.some(p => tocState.openParts.has(p.id))
      if (!hasOpen && tr.parts[0]) tocState.openParts.add(tr.parts[0].id)
      renderAllTocs()
    }
    trackTabs.append(btn)
  }
  head.append(trackTabs)

  // Exact 1:1 Template Course Pill
  const tplBanner = make('div', '', 'toc-template-pill')
  tplBanner.append(
    make('span', '1:1 原版课纲', 'toc-tpl-tag'),
    make('span', activeTrack.templateName, 'toc-tpl-name')
  )
  head.append(tplBanner)

  // Search Input
  const searchWrap = make('div', '', 'toc-search-wrap')
  const searchInput = document.createElement('input')
  searchInput.type = 'search'
  searchInput.className = 'toc-search-input'
  searchInput.placeholder = `搜索 ${activeTrack.group}（共 ${activeTrack.modules.length} 节）…`
  searchInput.value = tocState.query
  searchInput.setAttribute('aria-label', `搜索${activeTrack.group}章节`)
  searchInput.oninput = () => {
    tocState.query = searchInput.value
    renderAllTocs()
  }
  searchWrap.append(searchInput)
  head.append(searchWrap)

  // Filter Pills (only when track has unpublished items) + Expand/Collapse All
  const toolsRow = make('div', '', 'toc-filter-row')
  const liveCount = activeTrack.modules.filter(m => m.status === 'published').length
  if (liveCount < activeTrack.modules.length) {
    const filterGroup = make('div', '', 'toc-filter-pills')
    filterGroup.setAttribute('role', 'group')
    filterGroup.setAttribute('aria-label', '按状态筛选章节')

    for (const [val, label] of [['all', `全部 (${activeTrack.modules.length})`], ['live', `已上线 (${liveCount})`]]) {
      const b = make('button', label, 'toc-filter-btn')
      b.type = 'button'
      b.setAttribute('aria-pressed', String(tocState.filter === val))
      b.onclick = () => {
        tocState.filter = val
        renderAllTocs()
      }
      filterGroup.append(b)
    }
    toolsRow.append(filterGroup)
  } else {
    toolsRow.append(make('span', `共 ${activeTrack.modules.length} 节`, 'toc-count-caption'))
  }

  const allPartIds = activeTrack.parts.map(p => p.id)
  const allExpanded = allPartIds.every(id => tocState.openParts.has(id))
  const toggleAllBtn = make('button', allExpanded ? '全部折叠' : '全部展开', 'toc-toggle-all')
  toggleAllBtn.type = 'button'
  toggleAllBtn.setAttribute('aria-expanded', String(allExpanded))
  toggleAllBtn.onclick = () => {
    if (allExpanded) allPartIds.forEach(id => tocState.openParts.delete(id))
    else allPartIds.forEach(id => tocState.openParts.add(id))
    renderAllTocs()
  }
  toolsRow.append(toggleAllBtn)
  head.append(toolsRow)

  frag.append(head)

  // 2. Scrollable Part / Unit Accordion Tree
  const tree = make('nav', '', 'toc-tree')
  tree.setAttribute('aria-label', `${activeTrack.group}原版章节目录`)

  const q = tocState.query.trim().toLowerCase()
  let totalVisible = 0

  for (const part of activeTrack.parts) {
    const partMods = activeTrack.modules.filter(m => m.partId === part.id)
    const filtered = partMods.filter(m => {
      if (tocState.filter === 'live' && m.status !== 'published') return false
      if (!q) return true
      const hay = `${m.code} ${m.title} ${m.enTitle} ${m.topics} ${part.code} ${part.title}`.toLowerCase()
      return hay.includes(q)
    })
    if (!filtered.length) continue
    totalVisible += filtered.length

    const det = document.createElement('details')
    det.className = 'toc-part'
    const containsActive = filtered.some(m => m.id === tocState.activeId)
    if (q || tocState.filter === 'live' || containsActive || tocState.openParts.has(part.id)) {
      det.open = true
    }
    det.addEventListener('toggle', () => {
      if (q) return
      if (det.open) tocState.openParts.add(part.id)
      else tocState.openParts.delete(part.id)
      // Keep Expand/Collapse All aria-expanded synced
      const nowAll = allPartIds.every(id => tocState.openParts.has(id))
      toggleAllBtn.setAttribute('aria-expanded', String(nowAll))
      toggleAllBtn.textContent = nowAll ? '全部折叠' : '全部展开'
    })

    // Per Modern Web Guidance accordion: NO headings inside <summary>
    const sum = document.createElement('summary')
    sum.className = 'toc-part-summary'
    const partLive = partMods.filter(m => m.status === 'published').length
    const titleWrap = make('span', '', 'toc-part-label')
    titleWrap.append(
      make('span', part.code, 'toc-part-code'),
      make('span', part.title, 'toc-part-name')
    )
    const countBadge = make('span', `${partLive}/${partMods.length}`, 'toc-part-count' + (partLive > 0 ? ' has-live' : ''))
    sum.append(titleWrap, countBadge)

    const list = make('div', '', 'toc-part-list')
    for (const m of filtered) {
      const isLive = m.status === 'published'
      const isCurrent = tocState.view !== 'roadmap' && tocState.activeId === m.id
      const a = document.createElement('a')
      a.href = '#' + m.id
      a.className = 'toc-item ' + (isLive ? 'is-live' : 'is-planned')
      a.title = `${m.code} · ${m.title} (${m.enTitle})`
      if (isCurrent) a.setAttribute('aria-current', 'page')
      a.onclick = () => {
        if (isMobile) closeDrawer()
      }

      const codeEl = make('span', m.code, 'toc-item-code')
      const textWrap = make('span', '', 'toc-item-text')
      textWrap.append(make('span', m.title, 'toc-item-zh'))

      let badgeEl = null
      if (isLive) {
        const st = chapterStats(m.id)
        if (st.total > 0 && st.solo === st.total) badgeEl = make('span', `● ${st.done}/${st.total}`, 'toc-item-badge is-mastered')
        else if (st.done > 0) badgeEl = make('span', `◐ ${st.done}/${st.total}`, 'toc-item-badge is-progress')
      } else {
        badgeEl = make('span', '待上线', 'toc-item-badge is-planned-tag')
      }

      a.append(codeEl, textWrap)
      if (badgeEl) a.append(badgeEl)
      list.append(a)
    }

    det.append(sum, list)
    tree.append(det)
  }

  if (!totalVisible) {
    const empty = make('div', '', 'toc-empty')
    empty.append(make('p', '当前筛选条件下没有匹配的章节。'))
    const resetBtn = make('button', '清除搜索与筛选', 'small-btn')
    resetBtn.type = 'button'
    resetBtn.onclick = () => {
      tocState.query = ''
      tocState.filter = 'all'
      renderAllTocs()
    }
    empty.append(resetBtn)
    tree.append(empty)
  }

  frag.append(tree)

  // 3. Sticky TOC Footer
  const foot = make('div', '', 'toc-footer')
  const roadBtn = make('button', `查看全部 ${prog.totalPlanned} 节规划与教材对标 →`, 'aside-roadmap-btn')
  roadBtn.type = 'button'
  roadBtn.onclick = () => {
    if (isMobile) closeDrawer()
    location.hash = 'roadmap'
  }
  foot.append(roadBtn)
  frag.append(foot)

  host.replaceChildren(frag)

  if (hadFocus) {
    const nextSearch = host.querySelector('.toc-search-input')
    if (nextSearch) {
      nextSearch.focus({ preventScroll: true })
      if (selStart !== null) nextSearch.setSelectionRange(selStart, selStart)
    }
  }
}

function renderAllTocs() {
  buildTocDOM($('pc-toc'), false)
  buildTocDOM($('mobile-toc'), true)
}

function updateMobileBar(labelText, prevMod, nextMod) {
  $('mobile-current').textContent = labelText
  const mPrev = $('mobile-prev')
  const mNext = $('mobile-next')
  if (prevMod) {
    mPrev.hidden = false
    mPrev.href = '#' + prevMod.id
    mPrev.title = `上一节：${prevMod.code} ${prevMod.title}`
  } else mPrev.hidden = true
  if (nextMod) {
    mNext.hidden = false
    mNext.href = '#' + nextMod.id
    mNext.title = `下一节：${nextMod.code} ${nextMod.title}`
  } else mNext.hidden = true
}

// ==================== Structured Textbook Lesson Renderer ====================
function renderBlock(block) {
  if (block.type === 'p') return makeRichMath('p', block.text)
  if (block.type === 'def' || block.type === 'thm') {
    const card = make('div', '', 'callout callout-' + block.type)
    card.append(makeMath('div', block.title, 'callout-title', false))
    card.append(makeRichMath('p', block.body || block.statement))
    if (block.formula) {
      const fBox = make('div', '', 'callout-formula')
      fBox.append(renderFormulaBlock(block.formula))
      card.append(fBox)
    }
    if (block.proof) {
      const p = make('div', '', 'callout-proof')
      p.append(make('strong', '推导要点：'), renderStructuredMathText(block.proof))
      card.append(p)
    }
    if (block.note) card.append(makeRichMath('p', block.note, 'callout-note'))
    return card
  }
  if (block.type === 'example') {
    const card = make('div', '', 'callout callout-example')
    const head = make('div', '', 'callout-title')
    head.append(make('span', block.num, 'ex-badge'), document.createTextNode(' '), renderMathText(block.title, { interactive: false }))
    card.append(head)
    const prob = make('div', '', 'ex-problem')
    prob.append(make('strong', '题目：'), renderStructuredMathText(block.problem))
    card.append(prob)
    const ol = make('ol', '', 'ex-steps')
    for (const step of block.steps) ol.append(makeRichMath('li', step))
    card.append(ol)
    if (block.takeaway) {
      const t = make('div', '', 'ex-takeaway')
      t.append(make('strong', '核心启示：'), renderStructuredMathText(block.takeaway))
      card.append(t)
    }
    return card
  }
  if (block.type === 'pitfall') {
    const card = make('div', '', 'callout callout-pitfall')
    card.append(makeMath('div', block.title, 'callout-title', false))
    const myth = make('div', '', 'pitfall-row')
    myth.append(make('strong', '常见误解：'), renderStructuredMathText(block.myth))
    const real = make('div', '', 'pitfall-row')
    real.append(make('strong', '严格辨析：'), renderStructuredMathText(block.reality))
    card.append(myth, real)
    if (block.counterexample) {
      const ce = make('div', '', 'pitfall-ce')
      ce.append(make('strong', '反例与证明：'), renderStructuredMathText(block.counterexample))
      card.append(ce)
    }
    return card
  }
  if (block.type === 'think') {
    const box = make('div', '', 'inline-think')
    box.append(makeRichMath('p', block.prompt, 'think-prompt'))
    const det = document.createElement('details')
    const ans = makeRichMath('div', block.answer, 'details-body think-answer')
    det.append(make('summary', '展开核对随堂解析'), ans)
    box.append(det)
    return box
  }
  if (block.type === 'list') {
    const list = document.createElement(block.ordered ? 'ol' : 'ul')
    list.className = 'lesson-list'
    for (const item of block.items) list.append(makeRichMath('li', item))
    return list
  }
  if (block.type === 'table') {
    const wrap = make('div', '', 'table-wrapper')
    wrap.tabIndex = 0
    wrap.setAttribute('role', 'region')
    wrap.setAttribute('aria-label', block.caption || '数据对比表')
    const table = document.createElement('table')
    if (block.caption) table.append(makeMath('caption', block.caption, '', false))
    const thead = document.createElement('thead')
    const hr = document.createElement('tr')
    for (const h of block.headers) {
      const th = makeMath('th', h)
      th.scope = 'col'
      hr.append(th)
    }
    thead.append(hr)
    const tbody = document.createElement('tbody')
    for (const row of block.rows) {
      const tr = document.createElement('tr')
      row.forEach((cell, j) => {
        const el = makeMath(j === 0 ? 'th' : 'td', cell)
        if (j === 0) el.scope = 'row'
        tr.append(el)
      })
      tbody.append(tr)
    }
    table.append(thead, tbody)
    wrap.append(table)
    return wrap
  }
  return make('p', '')
}

function showLesson(lesson) {
  const concepts = $('concepts')
  concepts.replaceChildren()
  for (const c of lesson.keyConcepts || []) {
    const card = make('div', '', 'concept-card')
    card.append(
      makeMath('div', c.term, 'concept-zh'),
      make('div', c.en, 'concept-en'),
      makeMath('p', c.summary, 'concept-desc')
    )
    concepts.append(card)
  }

  const root = $('notes')
  root.replaceChildren()
  for (const sec of lesson.sections) {
    const blockWrap = make('div', '', 'lesson-subsection')
    blockWrap.append(makeMath('h3', sec.heading, '', false))
    for (const b of sec.blocks) blockWrap.append(renderBlock(b))
    root.append(blockWrap)
  }
  setRichMath($('challenge'), lesson.check[0])
  setRichMath($('answer'), lesson.check[1])
  $('reveal').open = false
}

// ==================== Multi-Type Exercise Engine ====================
function renderExercises(ch) {
  const list = exercises[ch.id] || []
  const r = state.records[ch.id]
  r.exercises ??= {}
  const root = $('exercise-list')
  root.replaceChildren()

  function updateSummary() {
    syncChapterPass(ch.id)
    const st = chapterStats(ch.id)
    $('quiz-summary').textContent = `本节进度：已完成 ${st.done} / ${st.total} 题（其中独立首次答对 ${st.solo} 题）`
    renderAllTocs()
    save()
  }

  list.forEach((ex, idx) => {
    const er = r.exercises[ex.id] ??= emptyExRecord()
    const card = make('div', '', 'ex-card' + (er.pass ? ' is-solved' : ''))
    const head = make('div', '', 'ex-head')
    const typeLabel = { choice: '单选', multi: '多选', numeric: '数值 / 分数填空' }[ex.type]
    head.append(
      make('span', `第 ${idx + 1} 题`, 'ex-num'),
      make('span', ex.tag, 'ex-tag'),
      make('span', typeLabel, 'ex-type')
    )
    const statusChip = make('span', er.pass === 'solo' ? '● 独立答对' : er.pass === 'assisted' ? '○ 辅助答对' : '', 'ex-status')
    head.append(statusChip)

    const prompt = makeRichMath('p', ex.prompt, 'ex-prompt')
    const body = make('div', '', 'ex-body')
    const foot = make('div', '', 'ex-foot')
    const hintBtn = make('button', '查看提示', 'ex-hint-btn')
    hintBtn.type = 'button'
    const retryBtn = make('button', '重做本题', 'ex-retry-btn')
    retryBtn.type = 'button'
    retryBtn.hidden = !er.pass
    const feedback = make('div', '', 'ex-feedback')
    feedback.setAttribute('role', 'status')
    if (er.pass) setRichMath(feedback, (er.pass === 'solo' ? '已独立答对。' : '已答对。') + ex.solution)

    function markSolved() {
      if (!er.pass) er.pass = er.failed || er.hinted ? 'assisted' : 'solo'
      card.classList.add('is-solved')
      statusChip.textContent = er.pass === 'solo' ? '● 独立答对' : '○ 辅助答对'
      feedback.className = 'ex-feedback is-right'
      setRichMath(feedback, '正确！' + ex.solution)
      retryBtn.hidden = false
      updateSummary()
    }

    hintBtn.onclick = () => {
      er.hinted = true
      feedback.className = 'ex-feedback is-hint'
      setRichMath(feedback, '提示：' + ex.hint)
      save()
    }

    function buildInteraction() {
      body.replaceChildren()
      if (ex.type === 'choice') {
        const opts = make('div', '', 'ex-options')
        ex.options.forEach((opt, i) => {
          const b = makeMath('button', `${String.fromCharCode(65 + i)}　${opt}`, '', false)
          b.type = 'button'
          if (er.pass) {
            b.disabled = true
            if (i === ex.answer) b.className = 'right'
          }
          b.onclick = () => {
            er.tries++
            if (i === ex.answer) {
              b.className = 'right'
              for (const other of opts.children) other.disabled = true
              hintBtn.disabled = true
              markSolved()
            } else {
              er.failed = true
              b.className = 'wrong'
              b.disabled = true
              const why = ex.wrongNotes?.[i] || '再检查一遍前提与方向。'
              feedback.className = 'ex-feedback is-wrong'
              setMath(feedback, '再想想：' + why)
              save()
            }
          }
          opts.append(b)
        })
        body.append(opts)
      } else if (ex.type === 'multi') {
        const opts = make('div', '', 'ex-multi')
        const checks = []
        ex.options.forEach((opt, i) => {
          const lab = make('label', '', 'multi-option')
          const cb = document.createElement('input')
          cb.type = 'checkbox'
          cb.value = String(i)
          if (er.pass) {
            cb.disabled = true
            if (ex.answer.includes(i)) { cb.checked = true; lab.classList.add('right') }
          }
          lab.append(cb, makeMath('span', `${String.fromCharCode(65 + i)}　${opt}`, '', false))
          checks.push({ cb, lab, i })
          opts.append(lab)
        })
        const submit = make('button', '提交多选答案', 'primary-btn small-btn')
        submit.type = 'button'
        submit.disabled = Boolean(er.pass)
        submit.onclick = () => {
          const picked = checks.filter(x => x.cb.checked).map(x => x.i)
          if (!picked.length) {
            feedback.className = 'ex-feedback is-wrong'
            feedback.textContent = '请至少勾选一个选项后再提交。'
            return
          }
          er.tries++
          const exact = picked.length === ex.answer.length && picked.every((v, k) => v === ex.answer[k])
          if (exact) {
            checks.forEach(({ cb, lab, i }) => {
              cb.disabled = true
              lab.classList.remove('wrong')
              if (ex.answer.includes(i)) lab.classList.add('right')
            })
            submit.disabled = true
            hintBtn.disabled = true
            markSolved()
          } else {
            er.failed = true
            feedback.className = 'ex-feedback is-wrong'
            const missing = ex.answer.filter(a => !picked.includes(a)).length
            const extra = picked.filter(p => !ex.answer.includes(p)).length
            feedback.textContent = `尚未完全正确（漏选 ${missing} 项，错选 ${extra} 项）。请结合提示逐项检验反例。`
            save()
          }
        }
        body.append(opts, submit)
      } else if (ex.type === 'numeric') {
        const row = make('div', '', 'num-row')
        const input = document.createElement('input')
        input.type = 'text'
        input.inputMode = 'decimal'
        input.placeholder = ex.placeholder || '请输入数值、分数或百分数'
        input.setAttribute('aria-label', `第 ${idx + 1} 题答案`)
        input.disabled = Boolean(er.pass)
        const submit = make('button', '核对答案', 'primary-btn small-btn')
        submit.type = 'button'
        submit.disabled = Boolean(er.pass)
        const check = () => {
          const res = checkNumericAnswer(input.value, ex.expected, { tol: ex.tol, unit: ex.unit })
          if (!res.valid) {
            feedback.className = 'ex-feedback is-wrong'
            feedback.textContent = '格式无法识别，请输入数字、分数或百分数。'
            return
          }
          er.tries++
          if (res.correct) {
            input.disabled = true
            submit.disabled = true
            hintBtn.disabled = true
            markSolved()
          } else {
            er.failed = true
            feedback.className = 'ex-feedback is-wrong'
            feedback.textContent = '数值偏差较大，请核对单位或中间步骤，也可以先点“查看提示”。'
            save()
          }
        }
        submit.onclick = check
        input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); check() } }
        row.append(input, submit)
        body.append(row)
      }
    }

    retryBtn.onclick = () => {
      Object.assign(er, emptyExRecord())
      r.exercises[ex.id] = er
      card.classList.remove('is-solved')
      statusChip.textContent = ''
      feedback.textContent = ''
      feedback.className = 'ex-feedback'
      hintBtn.disabled = false
      retryBtn.hidden = true
      buildInteraction()
      updateSummary()
    }

    buildInteraction()
    foot.append(hintBtn, retryBtn)
    card.append(head, prompt, body, foot, feedback)
    root.append(card)
  })

  $('quiz-reset').onclick = () => {
    r.exercises = {}
    r.pass = ''
    r.tries = 0
    r.hinted = false
    r.failed = false
    renderExercises(ch)
  }
  updateSummary()
}

// ==================== Planned Chapter Preview View ====================
function renderPlanned(mod) {
  const tr = mod.track
  const part = tr.parts.find(p => p.id === mod.partId)
  tocState.view = 'planned'
  tocState.activeId = mod.id
  tocState.trackGroup = tr.group
  if (part) tocState.openParts.add(part.id)

  $('lesson-view').hidden = true
  $('roadmap-view').hidden = true
  $('planned-view').hidden = false
  $('toggle-roadmap').setAttribute('aria-pressed', 'false')

  document.title = `${mod.code} ${mod.title}（待上线） · ReasoningLab`
  $('planned-overline').textContent = `${tr.group}　/　${part ? part.code + ' ' + part.title : ''}　/　${mod.code}`
  $('planned-title').textContent = mod.title
  $('planned-en').textContent = mod.enTitle

  const metaGrid = $('planned-meta')
  metaGrid.replaceChildren()
  const items = [
    ['1:1 原版模版出处', mod.ref],
    ['预计建议学时', mod.hours],
    ['前置章节', mod.prereq || '无'],
    ['本节原版核心知识点', mod.topics],
    ['规划融入的他书精华补充', mod.supplement || '按对应知识点同步补充经典教材直觉与证明']
  ]
  for (const [k, v] of items) {
    const box = make('div', '', 'planned-meta-box')
    box.append(make('div', k, 'planned-meta-k'), make('p', v, 'planned-meta-v'))
    metaGrid.append(box)
  }

  $('planned-source-link').href = mod.url
  $('planned-back-live').onclick = () => { location.hash = state.last || chapters[0].id }
  $('planned-open-roadmap').onclick = () => { location.hash = 'roadmap' }

  const idx = tr.modules.findIndex(m => m.id === mod.id)
  const prevMod = tr.modules[idx - 1]
  const nextMod = tr.modules[idx + 1]
  for (const [elId, target, prefix] of [['planned-prev', prevMod, '上一节 · '], ['planned-next', nextMod, '下一节 · ']]) {
    const el = $(elId)
    el.hidden = !target
    if (target) {
      el.textContent = `${prefix}${target.code} ${target.title}`
      el.href = '#' + target.id
    }
  }
  updateMobileBar(`${tr.shortLabel} · ${mod.code} ${mod.title}（待上线）`, prevMod, nextMod)
  renderAllTocs()
  notesCtrl?.refresh()
  $('planned-view').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

// ==================== Full 112-Chapter Roadmap View ====================
function renderRoadmap() {
  tocState.view = 'roadmap'
  $('lesson-view').hidden = true
  $('planned-view').hidden = true
  $('roadmap-view').hidden = false
  $('toggle-roadmap').setAttribute('aria-pressed', 'true')

  const pubCnt = chapters.length
  const totalCnt = allModules.length
  const pctStr = pubCnt === totalCnt ? '100' : ((pubCnt / totalCnt) * 100).toFixed(1)
  const leadEl = $('roadmap-lead')
  if (leadEl) {
    leadEl.textContent = pubCnt === totalCnt
      ? `四大模块均严格 1:1 复刻国际公认经典大学原版课程节奏（零精简），并在对应知识点融入其他名著精华补充。全站 ${pubCnt} / ${totalCnt} 节（100%）已全部上线。`
      : `四大模块均严格 1:1 复刻国际公认经典大学原版课程节奏（零精简），并在对应知识点融入其他名著精华补充。目前已上线 ${pubCnt} / ${totalCnt} 节（${pctStr}%），其余 ${totalCnt - pubCnt} 节按批次陆续补齐。`
  }

  const stageRoot = $('roadmap-stages')
  stageRoot.replaceChildren(make('h2', `一、分批交付节奏（当前进度：${pubCnt} / ${totalCnt} 节 · ${pctStr}%）`, 'roadmap-sec-title'))
  const stageGrid = make('div', '', 'stage-grid')
  for (const st of stages) {
    const card = make('div', '', 'stage-card')
    const head = make('div', '', 'stage-head')
    head.append(make('span', st.code, 'stage-code'), make('span', st.hours, 'stage-hours'))
    card.append(head, make('h3', st.title), make('p', st.summary, 'stage-summary'))
    if (st.steps.length) {
      const ul = make('ul', '', 'stage-steps')
      for (const step of st.steps) {
        const ch = find(step.chapterId)
        if (!ch) continue
        const stat = chapterStats(ch.id)
        const li = document.createElement('li')
        const a = make('a', `${ch.group} · ${ch.code} ${ch.title}`)
        a.href = '#' + ch.id
        const badge = make('span', stat.done > 0 ? `${stat.done}/${stat.total} 题` : '已上线', 'stage-badge' + (stat.solo === stat.total && stat.total > 0 ? ' done' : ''))
        const top = make('div', '', 'stage-step-top')
        top.append(a, badge)
        li.append(top, make('p', step.why, 'stage-why'))
        ul.append(li)
      }
      card.append(ul)
    }
    stageGrid.append(card)
  }
  stageRoot.append(stageGrid)

  const trackRoot = $('roadmap-tracks')
  trackRoot.replaceChildren(make('h2', '二、四大模块 1:1 原版完整分章（共 112 节，零精简）', 'roadmap-sec-title'))
  for (const tr of tracks) {
    const sec = make('div', '', 'track-card')
    const liveCnt = tr.modules.filter(m => m.status === 'published').length
    const head = make('div', '', 'track-head')
    head.append(
      make('h3', `${tr.group} · ${tr.templateName}（已上线 ${liveCnt} / ${tr.modules.length}）`),
      make('p', tr.tagline)
    )
    sec.append(head)

    const bookGrid = make('div', '', 'book-grid')
    for (const b of tr.books) {
      const bc = make('div', '', 'book-ref')
      const link = make('a', b.title + ' ↗', 'book-ref-title')
      link.href = b.url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      bc.append(link, make('div', `${b.author} · ${b.license}`, 'book-ref-meta'), make('p', b.role, 'book-ref-role'))
      bookGrid.append(bc)
    }
    sec.append(bookGrid)

    // Render Parts as collapsible accordions inside Roadmap too so 46 logic chapters stay clean!
    for (const part of tr.parts) {
      const pMods = tr.modules.filter(m => m.partId === part.id)
      const pLive = pMods.filter(m => m.status === 'published').length
      const det = document.createElement('details')
      det.className = 'roadmap-part'
      if (pLive > 0) det.open = true

      const sum = document.createElement('summary')
      sum.className = 'roadmap-part-summary'
      sum.append(
        make('span', `${part.code} · ${part.title}`, 'roadmap-part-title'),
        make('span', part.en, 'roadmap-part-en'),
        make('span', `已上线 ${pLive} / ${pMods.length}`, 'status-pill ' + (pLive > 0 ? 'live' : 'planned'))
      )

      const tblWrap = make('div', '', 'table-wrapper')
      tblWrap.tabIndex = 0
      tblWrap.setAttribute('role', 'region')
      tblWrap.setAttribute('aria-label', `${tr.group} ${part.code} 课程大纲`)
      const table = document.createElement('table')
      table.className = 'roadmap-table'
      table.innerHTML = '<thead><tr><th>编号</th><th>章节标题（中 / 原版英）</th><th>状态</th><th>前置</th><th>核心知识点与他书补充</th></tr></thead>'
      const tbody = document.createElement('tbody')
      for (const m of pMods) {
        const row = document.createElement('tr')
        row.append(make('td', m.code))
        const titleCell = document.createElement('td')
        const a = make('a', m.title)
        a.href = '#' + m.id
        titleCell.append(a, make('div', m.enTitle, 'roadmap-en-sub'))
        const statCell = document.createElement('td')
        if (m.status === 'published') {
          const st = chapterStats(m.id)
          statCell.append(make('span', st.solo === st.total && st.total > 0 ? '● 已掌握' : `已上线 (${st.done}/${st.total})`, 'status-pill live'))
        } else {
          statCell.append(make('span', '待上线 · ' + m.hours, 'status-pill planned'))
        }
        const topicCell = make('td')
        topicCell.append(make('div', m.topics))
        if (m.supplement) topicCell.append(make('div', '补充：' + m.supplement, 'roadmap-supp'))
        row.append(titleCell, statCell, make('td', m.prereq), topicCell)
        tbody.append(row)
      }
      table.append(tbody)
      tblWrap.append(table)
      det.append(sum, tblWrap)
      sec.append(det)
    }
    trackRoot.append(sec)
  }

  document.title = '学习规划与 112 节完整目录 · ReasoningLab'
  updateMobileBar('课程规划 · 112 节完整目录', null, null)
  renderAllTocs()
  notesCtrl?.refresh()
  $('roadmap-view').focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

$('toggle-roadmap').onclick = () => {
  if (tocState.view === 'roadmap') location.hash = state.last || chapters[0].id
  else location.hash = 'roadmap'
}
$('close-roadmap').onclick = () => { location.hash = state.last || chapters[0].id }

// ==================== Prerequisite & Per-Chapter New Symbol Card ====================
function renderPrereq(ch) {
  const symHost = $('prereq-symbols')
  const previewHost = $('prereq-preview')
  const syms = getChapterSymbols(ch.id)
  if (previewHost) {
    previewHost.replaceChildren()
    if (syms.length) {
      const shown = syms.slice(0, 6)
      for (const s of shown) {
        previewHost.append(makeMath('span', s.glyph, 'prereq-preview-glyph', false))
      }
      if (syms.length > shown.length) {
        previewHost.append(make('span', `+${syms.length - shown.length}`, 'prereq-preview-more'))
      }
    }
  }
  if (syms.length) {
    symHost.hidden = false
    const head = make('div', '', 'prereq-sym-head')
    head.append(
      make('span', `本节新引入 / 易混符号（${syms.length} 个）`, 'prereq-subhead'),
      make('span', '正文任意数学符号也支持悬停或点击就地查义', 'prereq-sym-tip')
    )
    const grid = make('div', '', 'sym-chip-grid')
    for (const s of syms) {
      const card = make('div', '', 'sym-chip' + (s.badge ? ' is-alert' : ''))
      const top = make('div', '', 'sym-chip-top')
      top.append(
        makeMath('span', s.glyph, 'sym-chip-glyph', false),
        make('span', s.name, 'sym-chip-name')
      )
      if (s.badge) top.append(make('span', s.badge, 'sym-chip-badge'))
      const descText = s.contextNote || s.meaning
      card.append(
        top,
        make('div', s.readAs, 'sym-chip-read'),
        makeMath('p', descText, 'sym-chip-desc', false),
        makeMath('p', '例：' + s.example, 'sym-chip-ex', false)
      )
      grid.append(card)
    }
    symHost.replaceChildren(head, grid)
  } else {
    symHost.hidden = true
    symHost.replaceChildren()
  }

  setRichMath($('prerequisite'), ch.prerequisite)

  const linkHost = $('prereq-links')
  const depIds = CHAPTER_PREREQ_LINKS[ch.id] || []
  if (depIds.length) {
    linkHost.hidden = false
    const label = make('span', '相关前置章节：', 'prereq-links-label')
    const pills = depIds
      .map(id => find(id))
      .filter(Boolean)
      .map(dep => {
        const a = make('a', `${dep.code} ${dep.title}`, 'prereq-link-pill')
        a.href = '#' + dep.id
        return a
      })
    linkHost.replaceChildren(label, ...pills)
  } else {
    linkHost.hidden = true
    linkHost.replaceChildren()
  }
}

// ==================== Main Router & Chapter Renderer ====================
function render() {
  hideSymbolPopover()
  const hashId = location.hash.slice(1)
  if (hashId === 'roadmap') {
    renderRoadmap()
    return
  }

  // Check if hash points to a planned module in the 112-unit syllabus
  const mod = findModule(hashId)
  if (mod && mod.status === 'planned') {
    renderPlanned(mod)
    return
  }

  // Map legacy hash IDs smoothly if visited from old bookmarks
  const resolvedId = find(hashId) ? hashId : (LEGACY_ID_MAP[hashId] || state.last)
  const ch = find(resolvedId) || chapters[0]
  const modInfo = findModule(ch.id)
  const tr = modInfo.track
  const part = tr.parts.find(p => p.id === modInfo.partId)

  state.last = ch.id
  tocState.view = 'lesson'
  tocState.activeId = ch.id
  tocState.trackGroup = tr.group
  if (part) tocState.openParts.add(part.id)

  const r = state.records[ch.id] ??= emptyChapterRecord()
  r.exercises ??= {}
  const lesson = lessons[ch.id]

  $('lesson-view').hidden = false
  $('planned-view').hidden = true
  $('roadmap-view').hidden = true
  $('toggle-roadmap').setAttribute('aria-pressed', 'false')

  document.title = `${ch.code} ${ch.title} · ReasoningLab`
  $('title').textContent = ch.title
  for (const key of ['lead', 'goal']) {
    setMath($(key), ch[key])
  }
  for (const key of ['theorem', 'example', 'task', 'limit']) {
    setRichMath($(key), ch[key])
  }
  renderPrereq(ch)
  $('en-subtitle').textContent = ch.enTitle || ''
  $('chapter').textContent = `${ch.group}　/　${part ? part.code : ''}　/　${ch.code}`
  $('hero-meta').textContent = `预计精读 ${lesson.meta.readingMinutes} 分钟 · ${lesson.meta.difficulty}`

  const refs = $('refs')
  refs.replaceChildren()
  for (const ref of lesson.meta.references || []) {
    refs.append(make('span', `${ref.book} (${ref.section})`, 'ref-chip'))
  }

  const formulaEl = $('formula')
  if (ch.formulaMl) formulaEl.replaceChildren(typeset(ch.formulaMl))
  else formulaEl.replaceChildren(renderFormulaBlock(ch.formula))

  const isUnified = unifiedChapters.has(ch.id)
  $('definition').hidden = isUnified
  const defNavLink = document.querySelector('#section-nav a[href="#definition"]')
  if (defNavLink) defNavLink.hidden = isUnified
  $('readingTitle').textContent = isUnified ? '原版教材双语全文与他书 1:1 补充' : '教材双语精读'

  showSources($('papers'), ch.id)
  if (!isUnified) {
    showLesson(lesson)
  }
  $('source').textContent = ch.source[0] + ' ↗'
  $('source').href = ch.source[1]

  $('steps').replaceChildren(...ch.proof.map(step => makeRichMath('li', step)))
  $('solution').open = false
  $('prereq').open = false
  $('work').maxLength = 20000
  $('work').value = r.work
  $('work').oninput = () => { r.work = $('work').value; save() }
  $('self').checked = r.self
  $('self').onchange = () => { r.self = $('self').checked; save() }

  mountLab($('experiment'), ch.lab)
  renderExercises(ch)

  // Prev / Next links follow the exact original course order within the track (linking seamlessly into upcoming planned chapters too!)
  const modIdx = tr.modules.findIndex(m => m.id === ch.id)
  const prevMod = tr.modules[modIdx - 1]
  const nextMod = tr.modules[modIdx + 1]
  for (const [id, target, prefix] of [['prev', prevMod, '上一节 · '], ['next', nextMod, '下一节 · ']]) {
    $(id).hidden = !target
    if (target) {
      const tag = target.status === 'planned' ? '（待上线）' : ''
      $(id).textContent = `${prefix}${target.code} ${target.title}${tag}`
      $(id).href = '#' + target.id
    }
  }

  updateMobileBar(`${tr.shortLabel} · ${ch.code} ${ch.title}`, prevMod, nextMod)
  $('case').hidden = ch.id !== 'independence' || !$('case').childElementCount
  save()
  notesCtrl?.refresh()
  window.scrollTo(0, 0)

  // Scroll active item smoothly inside PC sidebar
  const activePc = $('pc-toc').querySelector('[aria-current="page"]')
  if (activePc) activePc.scrollIntoView({ block: 'nearest' })
}

// ==================== Proof Draft Toolbar & Font Controls ====================
const insertAtCursor = text => {
  const t = $('work')
  if (t.value.length + text.length <= t.maxLength) {
    t.setRangeText(text, t.selectionStart, t.selectionEnd, 'end')
    t.focus()
    t.oninput()
  }
}
for (const tpl of ['已知前提：', '由定义得：', '分类讨论：', '反证假设：', '构造反例：', '证毕 ∎']) {
  const b = make('button', tpl, 'tpl-btn')
  b.type = 'button'
  b.onclick = () => insertAtCursor((($('work').value && !$('work').value.endsWith('\n')) ? '\n' : '') + tpl)
  $('templates').append(b)
}
const defaultKeyHint = '悬停或聚焦上方符号按钮可查看读法与含义，点击直接插入光标处'
const keyHintEl = $('keyboard-hint')
for (const { glyph, symId } of PROOF_KEYBOARD) {
  const sym = SYMBOL_BY_ID[symId]
  const b = make('button', glyph)
  b.type = 'button'
  if (sym) {
    b.title = `${sym.glyph} ${sym.name}（${sym.readAs}）：${sym.meaning}`
    b.setAttribute('aria-label', `插入 ${glyph}（${sym.name}，${sym.readAs}）`)
    const showHint = () => setMath(keyHintEl, `${glyph} · ${sym.name}（${sym.readAs}）— ${sym.meaning}`, false)
    const clearHint = () => { keyHintEl.textContent = defaultKeyHint }
    b.addEventListener('mouseenter', showHint)
    b.addEventListener('focus', showHint)
    b.addEventListener('mouseleave', clearHint)
    b.addEventListener('blur', clearHint)
  }
  b.onclick = () => insertAtCursor(glyph)
  $('keyboard').append(b)
}

$('font-dec').onclick = () => {
  state.fontScale = Math.max(0.88, Number(((state.fontScale || 1) - 0.06).toFixed(2)))
  applyFontScale()
  save()
}
$('font-inc').onclick = () => {
  state.fontScale = Math.min(1.24, Number(((state.fontScale || 1) + 0.06).toFixed(2)))
  applyFontScale()
  save()
}

// ==================== Sticky Section Nav & Scroll Progress ====================
const sectionLinks = Array.from(document.querySelectorAll('#section-nav a'))
const sectionTargets = sectionLinks.map(a => $(a.getAttribute('href').slice(1))).filter(Boolean)

sectionLinks.forEach(a => {
  a.onclick = e => {
    e.preventDefault()
    const target = $(a.getAttribute('href').slice(1))
    if (!target) return
    if (target.id === 'prereq') target.open = true
    if (target.id === 'reading' && $('papers').firstElementChild) $('papers').firstElementChild.open = true
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    target.focus({ preventScroll: true })
  }
})

if (CSS.supports('scroll-target-group: auto')) {
  const syncAria = () => {
    const active = document.querySelector('#section-nav a:target-current')
    sectionLinks.forEach(link => link.setAttribute('aria-current', link === active ? 'true' : 'false'))
  }
  syncAria()
  document.addEventListener('scrollend', syncAria)
} else {
  const spy = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
    if (!visible.length) return
    const id = visible[0].target.id
    sectionLinks.forEach(link => {
      const isActive = link.getAttribute('href') === '#' + id
      link.classList.toggle('target-current', isActive)
      link.setAttribute('aria-current', isActive ? 'true' : 'false')
    })
  }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 })
  sectionTargets.forEach(sec => spy.observe(sec))
}

if (!CSS.supports('animation-timeline', 'scroll()')) {
  const bar = $('scroll-progress')
  const updateBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    bar.style.transform = `scaleX(${pct})`
  }
  window.addEventListener('scroll', updateBar, { passive: true })
  window.addEventListener('resize', updateBar, { passive: true })
  updateBar()
}

// ==================== Records Modal Dialog (Light-Dismiss + Fallback) ====================
const historyDialog = $('history')
historyDialog.addEventListener('close', () => { historyDialog.returnValue = '' })
if (!('closedBy' in HTMLDialogElement.prototype)) {
  historyDialog.addEventListener('click', event => {
    if (event.target !== historyDialog) return
    const rect = historyDialog.getBoundingClientRect()
    const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX && event.clientX <= rect.left + rect.width
    if (!inside) historyDialog.close()
  })
}

$('records').onclick = () => {
  $('results').replaceChildren(...chapters.map(ch => {
    const st = chapterStats(ch.id)
    const status = st.solo === st.total && st.total > 0 ? '● 全部独立掌握' : st.done > 0 ? `◐ 已完成 ${st.done}/${st.total} 题（独立 ${st.solo}）` : '未开始'
    const a = make('a', `${ch.group} · ${ch.code} ${ch.title}　${status}${st.self ? ' · 证明已自检' : ''}`)
    a.href = '#' + ch.id
    a.onclick = () => { historyDialog.close(); if (state.last === ch.id && tocState.view !== 'lesson') render() }
    return a
  }))
  $('message').textContent = ''
  historyDialog.showModal()
}
$('backup').onclick = () => {
  const a = make('a', '')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
  a.download = 'reasoning-lab-backup.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
$('restore').onclick = () => $('file').click()
$('file').onchange = async () => {
  const file = $('file').files[0]
  if (!file) return
  $('file').value = ''
  try {
    if (file.size > 2000000) throw Error('文件过大')
    const next = validate(JSON.parse(await file.text()))
    if (!confirm('用备份替换当前数学学习记录及证明草稿？（已登录云端时会直接同步覆盖云端数据）')) return
    state = next
    applyFontScale()
    showCloudWarning('')
    history.replaceState(null, '', '#' + state.last)
    render()
    save(true)
    historyDialog.close()
  } catch {
    $('message').textContent = '未恢复。请检查备份格式、大小或云端连接状态。'
  }
}

// ==================== Global Symbol Glossary Dialog ====================
const glossaryDialog = $('glossary')
const glossarySearch = $('glossary-search')
const glossaryFilters = $('glossary-filters')
const glossaryList = $('glossary-list')
const glossaryState = { filter: 'all', query: '' }

glossaryDialog.addEventListener('close', () => { glossaryDialog.returnValue = '' })
if (!('closedBy' in HTMLDialogElement.prototype)) {
  glossaryDialog.addEventListener('click', event => {
    if (event.target !== glossaryDialog) return
    const rect = glossaryDialog.getBoundingClientRect()
    const inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX && event.clientX <= rect.left + rect.width
    if (!inside) glossaryDialog.close()
  })
}

const TRACK_LABELS = { prob: '概率论', stat: '统计学', logic: '逻辑学', dec: '决策理论' }

function renderGlossary() {
  const curSyms = new Set(getChapterSymbols(tocState.activeId).map(s => s.id))
  const filterItems = [
    { id: 'all', label: `全部 (${SYMBOLS.length})` },
    ...(curSyms.size ? [{ id: 'current', label: `本节符号 (${curSyms.size})` }] : []),
    ...SYMBOL_CATEGORIES.map(c => ({ id: c.id, label: c.label }))
  ]
  if (glossaryState.filter === 'current' && !curSyms.size) glossaryState.filter = 'all'

  glossaryFilters.replaceChildren()
  for (const f of filterItems) {
    const b = make('button', f.label, 'glossary-filter-btn')
    b.type = 'button'
    b.setAttribute('aria-pressed', String(glossaryState.filter === f.id))
    b.onclick = () => {
      glossaryState.filter = f.id
      renderGlossary()
    }
    glossaryFilters.append(b)
  }

  const q = glossaryState.query.trim().toLowerCase()
  const matched = SYMBOLS.filter(sym => {
    if (glossaryState.filter === 'current' && !curSyms.has(sym.id)) return false
    if (glossaryState.filter !== 'all' && glossaryState.filter !== 'current' && sym.category !== glossaryState.filter) return false
    if (!q) return true
    const hay = `${sym.glyph} ${(sym.inlineTokens || []).join(' ')} ${sym.name} ${sym.readAs} ${sym.meaning} ${sym.example}`.toLowerCase()
    return hay.includes(q)
  })

  if (!matched.length) {
    glossaryList.replaceChildren(make('p', '没有找到匹配的符号，请换个关键词或切换分类。', 'glossary-empty'))
    return
  }

  const frag = document.createDocumentFragment()
  const catNames = Object.fromEntries(SYMBOL_CATEGORIES.map(c => [c.id, c.label]))
  for (const sym of matched) {
    const item = make('div', '', 'glossary-item')
    const head = make('div', '', 'glossary-item-head')
    head.append(
      makeMath('span', sym.glyph, 'glossary-glyph', false),
      make('strong', sym.name, 'glossary-name'),
      make('span', sym.readAs, 'glossary-read'),
      make('span', catNames[sym.category] || '', 'glossary-cat')
    )
    item.append(
      head,
      makeMath('p', sym.meaning, 'glossary-meaning', false),
      makeMath('p', '例：' + sym.example, 'glossary-example', false)
    )
    const links = Object.entries(sym.firstSeen || {})
      .map(([tk, chId]) => ({ tk, ch: find(chId) }))
      .filter(x => x.ch)
    if (links.length) {
      const row = make('div', '', 'glossary-refs')
      row.append(make('span', '首次引入：', 'glossary-ref-label'))
      for (const { tk, ch } of links) {
        const a = make('a', `${TRACK_LABELS[tk] || ch.group} ${ch.code} ${ch.title} →`, 'glossary-ref-link')
        a.href = '#' + ch.id
        a.onclick = () => {
          glossaryDialog.close()
          if (state.last === ch.id && tocState.view !== 'lesson') render()
        }
        row.append(a)
      }
      item.append(row)
    }
    frag.append(item)
  }
  glossaryList.replaceChildren(frag)
}

function openGlossary(initialQuery = '', initialFilter = null) {
  hideSymbolPopover()
  glossaryState.query = initialQuery
  if (initialFilter) glossaryState.filter = initialFilter
  else if (initialQuery) glossaryState.filter = 'all'
  glossarySearch.value = glossaryState.query
  renderGlossary()
  if (!glossaryDialog.open) glossaryDialog.showModal()
}

$('open-glossary').onclick = () => openGlossary('')
$('prereq-glossary-btn').onclick = () => openGlossary('')
glossarySearch.oninput = () => {
  glossaryState.query = glossarySearch.value
  renderGlossary()
}

// ==================== Delegated Inline Symbol Popover (Clean Hover + Tap) ====================
const symPopover = $('sym-popover')
const supportsPopoverApi = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype
let popAnchor = null
let popPinned = false
let popOpenTimer = null
let popCloseTimer = null

function clearPopTimers() {
  if (popOpenTimer) { clearTimeout(popOpenTimer); popOpenTimer = null }
  if (popCloseTimer) { clearTimeout(popCloseTimer); popCloseTimer = null }
}

function hideSymbolPopover() {
  clearPopTimers()
  if (popAnchor) {
    popAnchor.classList.remove('is-sym-active')
    popAnchor = null
  }
  popPinned = false
  if (supportsPopoverApi) {
    try { if (symPopover.matches(':popover-open')) symPopover.hidePopover() } catch {}
  }
  symPopover.hidden = true
}

function positionSymbolPopover(anchor) {
  const rect = anchor.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const popW = symPopover.offsetWidth || 300
  const popH = symPopover.offsetHeight || 160
  const gap = 8

  let top = rect.top - popH - gap
  if (top < 12) top = rect.bottom + gap
  if (top + popH > vh - 12) top = Math.max(12, vh - popH - 12)

  let left = rect.left + rect.width / 2 - popW / 2
  left = Math.max(12, Math.min(left, vw - popW - 12))

  symPopover.style.top = `${Math.round(top)}px`
  symPopover.style.left = `${Math.round(left)}px`
}

function showSymbolPopover(anchor, pin = false) {
  clearPopTimers()
  const symId = anchor.getAttribute('data-sym')
  const sym = SYMBOL_BY_ID[symId]
  if (!sym) return

  if (popAnchor && popAnchor !== anchor) popAnchor.classList.remove('is-sym-active')
  popAnchor = anchor
  popPinned = pin
  anchor.classList.add('is-sym-active')

  const head = make('div', '', 'sym-pop-head')
  head.append(
    makeMath('span', sym.glyph, 'sym-pop-glyph', false),
    make('div', '', 'sym-pop-titles')
  )
  head.lastElementChild.append(
    make('strong', sym.name, 'sym-pop-name'),
    make('span', sym.readAs, 'sym-pop-read')
  )
  const closeBtn = make('button', '✕', 'sym-pop-close')
  closeBtn.type = 'button'
  closeBtn.setAttribute('aria-label', '关闭符号提示')
  closeBtn.onclick = e => { e.stopPropagation(); hideSymbolPopover() }
  head.append(closeBtn)

  const nodes = [head]
  const ctx = getContextNote(tocState.activeId, symId)
  if (ctx) {
    const alert = make('div', '', 'sym-pop-ctx')
    alert.append(make('strong', ctx.badge + '：'), renderMathText(ctx.note, { interactive: false }))
    nodes.push(alert)
  }
  nodes.push(
    makeMath('p', sym.meaning, 'sym-pop-meaning', false),
    makeMath('p', '例：' + sym.example, 'sym-pop-ex', false)
  )

  const foot = make('div', '', 'sym-pop-foot')
  const curTrack = find(tocState.activeId)?.group
  const trackKey = { '概率论': 'prob', '统计学': 'stat', '逻辑学': 'logic', '决策理论': 'dec' }[curTrack]
  const firstId = (trackKey && sym.firstSeen?.[trackKey]) || Object.values(sym.firstSeen || {})[0]
  const firstCh = firstId ? find(firstId) : null
  if (firstCh) {
    if (firstCh.id === tocState.activeId) {
      foot.append(make('span', '本节首次引入', 'sym-pop-tag'))
    } else {
      const a = make('a', `首见：${firstCh.code} ${firstCh.title} →`, 'sym-pop-link')
      a.href = '#' + firstCh.id
      a.onclick = () => hideSymbolPopover()
      foot.append(a)
    }
  }
  const allBtn = make('button', '符号表', 'sym-pop-more')
  allBtn.type = 'button'
  allBtn.onclick = e => { e.stopPropagation(); openGlossary(sym.name, 'all') }
  foot.append(allBtn)
  nodes.push(foot)

  symPopover.replaceChildren(...nodes)
  symPopover.hidden = false
  if (supportsPopoverApi) {
    try { if (!symPopover.matches(':popover-open')) symPopover.showPopover() } catch {}
  }
  positionSymbolPopover(anchor)
}

function findSymTarget(node) {
  if (!(node instanceof Element)) return null
  const el = node.closest('[data-sym]')
  if (!el || el.closest('#glossary') || el.closest('#sym-popover')) return null
  return el
}

document.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch' || popPinned) return
  if (event.buttons !== 0) return
  const sel = window.getSelection()
  if (sel && !sel.isCollapsed) return
  if (notesCtrl?.isOverlayOpen()) return
  if (event.target instanceof Element && event.target.closest('#sym-popover')) {
    clearPopTimers()
    return
  }
  const el = findSymTarget(event.target)
  if (!el) return
  if (el === popAnchor) { clearPopTimers(); return }
  clearPopTimers()
  popOpenTimer = setTimeout(() => showSymbolPopover(el, false), 150)
})

document.addEventListener('pointerout', event => {
  if (event.pointerType === 'touch' || popPinned) return
  const leavingSym = findSymTarget(event.target)
  const leavingPop = event.target instanceof Element && event.target.closest('#sym-popover')
  if (!leavingSym && !leavingPop) return
  const toEl = event.relatedTarget
  if (toEl instanceof Element && (toEl.closest('#sym-popover') || findSymTarget(toEl) === popAnchor)) return
  clearPopTimers()
  popCloseTimer = setTimeout(hideSymbolPopover, 180)
})

document.addEventListener('click', event => {
  if (notesCtrl?.hasHighlightAtPoint(event.clientX, event.clientY)) return
  const el = findSymTarget(event.target)
  if (el) {
    event.stopPropagation()
    if (popPinned && popAnchor === el) hideSymbolPopover()
    else showSymbolPopover(el, true)
    return
  }
  if (popAnchor && !(event.target instanceof Element && event.target.closest('#sym-popover'))) {
    hideSymbolPopover()
  }
})

document.addEventListener('focusin', event => {
  const el = findSymTarget(event.target)
  if (el) showSymbolPopover(el, false)
  else if (popAnchor && !popPinned && !(event.target instanceof Element && event.target.closest('#sym-popover'))) {
    hideSymbolPopover()
  }
})

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && popAnchor) {
    hideSymbolPopover()
    return
  }
  if ((event.key === 'Enter' || event.key === ' ') && document.activeElement) {
    const el = findSymTarget(document.activeElement)
    if (el) {
      event.preventDefault()
      if (popPinned && popAnchor === el) hideSymbolPopover()
      else showSymbolPopover(el, true)
    }
  }
})

window.addEventListener('scroll', () => { if (popAnchor) hideSymbolPopover() }, { passive: true })
window.addEventListener('resize', () => { if (popAnchor) hideSymbolPopover() }, { passive: true })

window.addEventListener('hashchange', render)
render()

// ==================== Shared Cloud Sync & Universal Notes Integration ====================
const SHARED_BASE = document.documentElement.hasAttribute('data-atlas') ? '../shared/' : '../../shared/'
const ASSET_V = document.documentElement.getAttribute('data-atlas-v') || ''
const SHARED_Q = ASSET_V ? `?v=${encodeURIComponent(ASSET_V)}` : ''

;(async function bootstrapAtlasCloudAndNotes() {
  if (!document.querySelector('link[data-atlas-notes-css]')) {
    const cssLink = document.createElement('link')
    cssLink.rel = 'stylesheet'
    cssLink.href = SHARED_BASE + 'notes.css' + SHARED_Q
    cssLink.setAttribute('data-atlas-notes-css', '1')
    document.head.append(cssLink)
  }

  try {
    const [cloudSync, cloudUi] = await Promise.all([
      import(SHARED_BASE + 'cloud-sync.mjs' + SHARED_Q),
      import(SHARED_BASE + 'cloud-ui.mjs' + SHARED_Q)
    ])
    cloudModule = cloudSync

    async function hydrateProgressFromCloud() {
      const st = cloudSync.getCloudState()
      if (!st.user) return
      cloudHydrating = true
      try {
        const remote = await cloudSync.getCloudAppData('reasoning-lab-progress')
        if (remote?.data) {
          state = validate(remote.data)
          applyFontScale()
          if (!location.hash && state.last) {
            history.replaceState(null, '', '#' + state.last)
          }
          render()
          renderAllTocs()
        }
        showCloudWarning('')
      } catch (err) {
        showCloudWarning('无法拉取云端学习记录：' + (err?.message || '请检查代理后重试。'))
      } finally {
        cloudHydrating = false
      }
    }

    cloudWidget = cloudUi.mountCloudAccountWidget({
      buttonEl: $('cloud-sync-btn'),
      appLabel: 'ReasoningLab 数学与推理教材',
      async onRefresh() {
        await hydrateProgressFromCloud()
        await notesCtrl?.refresh(true)
      },
      clearNotesLabel: '清空 ReasoningLab 云端笔记',
      async onClearNotes() {
        const res = await cloudSync.deleteAllCloudNotes('reasoning-lab')
        await notesCtrl?.refresh(true)
        return res.deletedCount > 0
          ? `已清空 ReasoningLab 云端全部 ${res.deletedCount} 条高亮与笔记。`
          : '当前云端没有 ReasoningLab 笔记需要清理。'
      },
      getLegacySummary() {
        const legacy = readLegacyLocalState()
        if (!legacy) return { hasData: false, description: '' }
        const recCount = Object.keys(legacy.records || {}).filter(k => {
          const r = legacy.records[k]
          return Boolean(r?.work?.trim() || r?.self || r?.pass || Object.keys(r?.exercises || {}).length)
        }).length
        if (!recCount) return { hasData: false, description: '' }
        return {
          hasData: true,
          description: `本机浏览器存有 ${recCount} 个章节的旧习题进度或证明草稿，迁移后会合并上传至云端并自动清理本机缓存。`
        }
      },
      async onMigrateLegacy() {
        const legacy = readLegacyLocalState()
        if (!legacy) return '未发现可迁移的本机旧数据。'
        const remote = await cloudSync.getCloudAppData('reasoning-lab-progress')
        const merged = remote?.data ? mergeChapterStates(validate(remote.data), legacy) : legacy
        await cloudSync.setCloudAppData('reasoning-lab-progress', merged, 2)
        state = merged
        applyFontScale()
        try {
          localStorage.removeItem(storageKeyV2)
          localStorage.removeItem(storageKeyV1)
        } catch {
          // ignore
        }
        render()
        renderAllTocs()
        cloudWidget?.refresh?.()
        return '已将本机旧学习进度与证明草稿迁移至 Firebase 云端，并清理本机缓存。'
      }
    })

    let lastUid = null
    cloudSync.subscribeCloudState(st => {
      const uid = st.user?.uid || null
      if (uid && uid !== lastUid) {
        lastUid = uid
        void hydrateProgressFromCloud()
      } else if (!uid && lastUid) {
        lastUid = null
        state = readLegacyLocalState() || { version: 2, last: state.last || chapters[0].id, fontScale: 1, records: {} }
        applyFontScale()
        render()
        renderAllTocs()
        cloudWidget?.refresh?.()
      }
    })
  } catch (err) {
    console.error('[ReasoningLab] Cloud sync init failed:', err)
    // Graceful fallback if served standalone from apps/reasoning-lab without root shared/
    const btn = $('cloud-sync-btn')
    if (btn) btn.hidden = true
  }

  try {
    const notesEngine = await import(SHARED_BASE + 'notes-engine.mjs' + SHARED_Q)
    notesCtrl = notesEngine.createNotesController({
      appId: 'reasoning-lab',
      getDocId: () => (tocState.view === 'lesson' ? tocState.activeId : null),
      getContainers: () => {
        if (tocState.view !== 'lesson') return []
        const list = []
        const hero = document.querySelector('#lesson-view > section.start')
        if (hero) list.push({ id: 'hero', el: hero })
        if ($('prereq')) list.push({ id: 'prereq', el: $('prereq') })
        if ($('papers')) list.push({ id: 'reading', el: $('papers') })
        if ($('definition') && !$('definition').hidden) list.push({ id: 'definition', el: $('definition') })
        return list
      },
      onBeforeOpenPopover: () => hideSymbolPopover(),
      onRequestCloudSetup: () => cloudWidget?.open()
    })

    document.addEventListener('reasoninglab:reading-loaded', () => {
      notesCtrl?.reanchor()
    })
  } catch (err) {
    console.error('[ReasoningLab] Notes engine init failed:', err)
  }
})()

// Optional Atlas & MacroPulse public case bridge (preserved for #independence)
if (document.documentElement.hasAttribute('data-atlas')) {
  $('home').hidden = false
  const id = new URLSearchParams(location.search).get('case')
  if (/^\d{4}-\d\d-\d\d_[\w.-]{1,100}$/.test(id || '')) {
    fetch('./cases.json').then(r => r.json()).then(list => {
      const item = list.find(c => c.id === id)
      if (!item) return
      const a = make('a', '返回 MacroPulse 原案例 ↗')
      a.href = '../macro-pulse/?date=' + id.slice(0, 10) + '#case-' + id.slice(11)
      $('case').append(
        make('strong', '市场异动 · ' + id.slice(0, 10)),
        make('p', item.title),
        make('p', item.quote),
        make('p', '简报先筛选波动较大的对象。下面的独立模型只演示筛选效应，无法推断实际涨跌概率或原因。'),
        a
      )
      $('case').hidden = state.last !== 'independence' || tocState.view !== 'lesson'
    }).catch(() => {})
  }
}
