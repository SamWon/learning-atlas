// Learning Atlas — Universal Highlight & Note Engine
// - Zero external dependencies, zero DOM mutation (CSS Custom Highlight API + safe fallback)
// - Strict non-overlap policy: must delete existing highlight before creating a new overlapping one
// - Cloud-first persistence via Firebase Firestore Lite (no localStorage note storage)
// - Plugs into ReasoningLab, MacroPulse, and any future domain module in ~10 lines

import {
  DEFAULT_IGNORE_SELECTOR,
  MATHML_NS,
  SVG_NS,
  createNoteId,
  collectTextNodes,
  serializeRangeToAnchor,
  resolveNoteToRange,
  findOverlappingItem,
  findEnclosingMath,
  partitionRangeSegments,
  mergeMathBandRects,
  mergeInlineTextRects
} from './notes-anchor.mjs'
import {
  initCloud,
  getCloudState,
  subscribeCloudState,
  signInWithGoogle,
  listCloudNotes,
  saveCloudNote,
  deleteCloudNote
} from './cloud-sync.mjs'

const HL_PLAIN = 'atlas-note-plain'
const HL_MEMO = 'atlas-note-memo'
const HL_ACTIVE = 'atlas-note-active'

const FLEX_OR_GRID_RE = /^(?:inline-)?(?:flex|grid)$/
const OVERFLOW_SCROLL_RE = /^(?:auto|scroll|hidden|clip)$/
const NON_HOST_DISPLAY_RE = /^(?:inline|contents|table|table-row|table-row-group|table-header-group|table-footer-group|table-column|table-column-group)$/
const NON_HOST_TAGS = new Set(['TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'COL', 'COLGROUP'])
const MATH_STRUCT_TAGS = new Set([
  'mfrac', 'msup', 'msub', 'msubsup', 'munder', 'mover', 'munderover', 'msqrt', 'mroot'
])
const MATH_STACK_TAGS = new Set(['mfrac', 'munder', 'mover', 'munderover'])

const supportsHighlightApi =
  typeof CSS !== 'undefined' &&
  'highlights' in CSS &&
  typeof Highlight === 'function'

const supportsPopoverApi =
  typeof HTMLElement !== 'undefined' &&
  'showPopover' in HTMLElement.prototype

function el(tag, className = '', text = '') {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function showTopLayer(node) {
  node.hidden = false
  if (supportsPopoverApi) {
    try {
      if (!node.matches(':popover-open')) node.showPopover()
    } catch {
      // Fallback fixed positioning via CSS
    }
  }
}

function hideTopLayer(node) {
  if (supportsPopoverApi) {
    try {
      if (node.matches(':popover-open')) node.hidePopover()
    } catch {
      // ignore
    }
  }
  node.hidden = true
}

function formatTime(ts) {
  if (!Number.isFinite(ts)) return ''
  try {
    return new Date(ts).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
  } catch {
    return ''
  }
}

function isCoarsePointer() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
}

function getRectsAnchorBounds(rects) {
  const valid = rects.filter(r => r && r.right > r.left && r.bottom > r.top)
  if (!valid.length) return null
  const first = valid[0]
  const last = valid[valid.length - 1]
  return {
    top: Math.min(...valid.map(r => r.top)),
    bottom: Math.max(...valid.map(r => r.bottom)),
    left: Math.min(...valid.map(r => r.left)),
    right: Math.max(...valid.map(r => r.right)),
    first,
    last
  }
}

function getRangeAnchorRect(range) {
  if (!range) return null
  const rects = Array.from(range.getClientRects()).filter(r => r.width > 0 && r.height > 0)
  if (rects.length) {
    return getRectsAnchorBounds(rects)
  }
  const b = range.getBoundingClientRect()
  if (b.width === 0 && b.height === 0) return null
  return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, first: b, last: b }
}

function positionFloatingBox(box, rect, preferBelow = false) {
  if (!rect) return
  const vw = window.innerWidth
  const vh = window.innerHeight
  const bw = box.offsetWidth || 280
  const bh = box.offsetHeight || 48
  const gap = preferBelow ? 14 : 10
  const pad = 12

  let top
  if (preferBelow) {
    top = rect.bottom + gap
    if (top + bh > vh - pad) top = rect.top - bh - gap
  } else {
    top = rect.top - bh - gap
    if (top < pad) top = rect.bottom + gap
  }
  top = Math.max(pad, Math.min(top, vh - bh - pad))

  const centerX = (rect.left + rect.right) / 2
  let left = centerX - bw / 2
  left = Math.max(pad, Math.min(left, vw - bw - pad))

  box.style.top = `${Math.round(top)}px`
  box.style.left = `${Math.round(left)}px`
}

function isNodeInsideInteractive(node, ignoreSelector) {
  const elem = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement
  if (!elem) return true
  if (elem.isContentEditable) return true
  return Boolean(elem.closest(ignoreSelector))
}

function getTagNameLower(el) {
  if (!el) return ''
  if (typeof el.localName === 'string') return el.localName.toLowerCase()
  return typeof el.tagName === 'string' ? el.tagName.toLowerCase() : ''
}

function classifySegmentNode(node) {
  const mathEl = findEnclosingMath(node)
  if (mathEl) return { kind: 'math', mathEl }
  const parent = node?.parentElement
  if (!parent) return 'text'
  if (parent.namespaceURI === MATHML_NS) return { kind: 'math', mathEl: parent }
  // WebKit Bug #307455: direct text children of flex/grid containers fail to paint ::highlight()
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    try {
      const disp = window.getComputedStyle(parent).display
      if (FLEX_OR_GRID_RE.test(disp)) return 'overlay'
    } catch {
      // ignore
    }
  }
  return 'text'
}

function textRunsToRanges(textRuns) {
  const ranges = []
  for (const run of textRuns) {
    try {
      const r = document.createRange()
      r.setStart(run.startNode, run.startOffset)
      r.setEnd(run.endNode, run.endOffset)
      if (!r.collapsed) ranges.push(r)
    } catch {
      // ignore detached text nodes
    }
  }
  return ranges
}

function partitionAnchorItem(item) {
  if (!item || !Array.isArray(item.segments)) {
    return {
      textRanges: item?.range ? [item.range] : [],
      mathGroups: [],
      overlaySlices: []
    }
  }
  const part = partitionRangeSegments(item.segments, item.start, item.end, classifySegmentNode)
  return {
    textRanges: textRunsToRanges(part.textRuns),
    mathGroups: part.mathGroups,
    overlaySlices: part.overlaySlices
  }
}

function isMathElementFullySelected(el, fullNodeSet, cache) {
  if (cache.has(el)) return cache.get(el)
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let hasText = false
  let cur
  while ((cur = walker.nextNode())) {
    if (!cur.nodeValue || !cur.nodeValue.length) continue
    hasText = true
    if (!fullNodeSet.has(cur)) {
      cache.set(el, false)
      return false
    }
  }
  cache.set(el, hasText)
  return hasText
}

function collectMathGroupViewportRects(group, scrollableMathSet = null) {
  const mathEl = group?.mathEl
  if (!mathEl || !mathEl.isConnected) return []
  const mathRect = mathEl.getBoundingClientRect()
  if (mathRect.width <= 0 || mathRect.height <= 0) return []

  const isDisplayMath =
    mathEl.getAttribute('display') === 'block' ||
    mathEl.classList.contains('reading-math-block')

  const fullNodeSet = new Set()
  for (const s of group.slices) {
    if (s.fullNode) fullNodeSet.add(s.node)
  }
  const fullCache = new Map()
  const emittedStructs = new Set()
  const rawRects = []

  const pushRect = (r, rowKey, stackGroup) => {
    if (!r || r.width <= 0 || r.height <= 0) return
    rawRects.push({
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      rowKey,
      stackGroup
    })
  }

  for (const slice of group.slices) {
    const tokenEl = slice.node?.parentElement
    if (!tokenEl || !tokenEl.isConnected) continue

    let rowKey = null
    let stackGroup = null
    let highestFullStruct = null
    let cur = tokenEl
    while (cur && cur !== mathEl) {
      const tag = getTagNameLower(cur)
      if (!rowKey && tag === 'mtr') rowKey = cur
      if (!stackGroup && MATH_STACK_TAGS.has(tag)) stackGroup = cur
      if (!rowKey && MATH_STRUCT_TAGS.has(tag) && isMathElementFullySelected(cur, fullNodeSet, fullCache)) {
        highestFullStruct = cur
      }
      cur = cur.parentElement
    }
    // If inside an <mtr>, allow structural elements inside that <mtr> too
    if (rowKey) {
      cur = tokenEl
      while (cur && cur !== rowKey) {
        const tag = getTagNameLower(cur)
        if (MATH_STRUCT_TAGS.has(tag) && isMathElementFullySelected(cur, fullNodeSet, fullCache)) {
          highestFullStruct = cur
        }
        cur = cur.parentElement
      }
    }

    const effectiveStack = stackGroup || highestFullStruct || null

    if (highestFullStruct && !emittedStructs.has(highestFullStruct)) {
      emittedStructs.add(highestFullStruct)
      pushRect(highestFullStruct.getBoundingClientRect(), rowKey, effectiveStack)
    }

    if (slice.fullNode && tokenEl !== mathEl) {
      pushRect(tokenEl.getBoundingClientRect(), rowKey, effectiveStack)
    } else {
      let pushed = false
      try {
        const r = document.createRange()
        r.setStart(slice.node, slice.localStart)
        r.setEnd(slice.node, slice.localEnd)
        for (const cr of r.getClientRects()) {
          if (cr.width > 0 && cr.height > 0) {
            pushRect(cr, rowKey, effectiveStack)
            pushed = true
          }
        }
      } catch {
        // ignore
      }
      if (!pushed && tokenEl !== mathEl) {
        pushRect(tokenEl.getBoundingClientRect(), rowKey, effectiveStack)
      }
    }
  }

  let bands = mergeMathBandRects(rawRects, {
    padX: isDisplayMath ? 3.5 : 1.5,
    padY: isDisplayMath ? 2.5 : 1
  })
  if (!bands.length) return []

  // Clip horizontally if the <math> element itself is a horizontal scroll box (e.g. .reading-math-block)
  let selfScrollable = false
  try {
    const cs = window.getComputedStyle(mathEl)
    if (
      OVERFLOW_SCROLL_RE.test(cs.overflowX) &&
      (mathEl.scrollWidth > mathEl.clientWidth + 1 || mathEl.scrollLeft > 0)
    ) {
      selfScrollable = true
    }
  } catch {
    // ignore
  }

  if (selfScrollable) {
    if (scrollableMathSet) scrollableMathSet.add(mathEl)
    const clipLeft = mathRect.left + mathEl.clientLeft
    const rightBorder = Math.max(0, mathEl.offsetWidth - mathEl.clientWidth - mathEl.clientLeft)
    const clipRight = mathRect.right - rightBorder
    bands = bands
      .map(b => ({
        left: Math.max(b.left, clipLeft),
        top: b.top,
        right: Math.min(b.right, clipRight),
        bottom: b.bottom
      }))
      .filter(b => b.right - b.left > 0.5)
  }

  return bands
}

function collectOverlaySlicesViewportRects(overlaySlices) {
  if (!overlaySlices?.length) return []
  const byParent = new Map()
  for (const slice of overlaySlices) {
    const parent = slice.node?.parentElement
    if (!parent || !parent.isConnected) continue
    let list = byParent.get(parent)
    if (!list) {
      list = []
      byParent.set(parent, list)
    }
    let added = false
    try {
      const r = document.createRange()
      r.setStart(slice.node, slice.localStart)
      r.setEnd(slice.node, slice.localEnd)
      for (const cr of r.getClientRects()) {
        if (cr.width > 0 && cr.height > 0) {
          list.push({ left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom })
          added = true
        }
      }
    } catch {
      // ignore
    }
    if (!added) {
      const pr = parent.getBoundingClientRect()
      if (pr.width > 0 && pr.height > 0) {
        list.push({ left: pr.left, top: pr.top, right: pr.right, bottom: pr.bottom })
      }
    }
  }
  const out = []
  for (const [parent, rects] of byParent.entries()) {
    const merged = mergeInlineTextRects(rects, { padX: 1, padY: 0.5 })
    for (const rect of merged) out.push({ targetEl: parent, rect })
  }
  return out
}

function findOverlayHost(targetEl, containerEl) {
  if (!containerEl) return null
  let cur = targetEl?.nodeType === Node.ELEMENT_NODE ? targetEl : targetEl?.parentElement
  if (cur && (cur.namespaceURI === MATHML_NS || cur.namespaceURI === SVG_NS)) {
    cur = cur.parentElement
  }
  while (cur && cur !== containerEl) {
    if (
      cur.namespaceURI !== MATHML_NS &&
      cur.namespaceURI !== SVG_NS &&
      !NON_HOST_TAGS.has(cur.tagName)
    ) {
      try {
        const cs = window.getComputedStyle(cur)
        if (
          !NON_HOST_DISPLAY_RE.test(cs.display) &&
          (OVERFLOW_SCROLL_RE.test(cs.overflowX) || OVERFLOW_SCROLL_RE.test(cs.overflowY))
        ) {
          return cur
        }
      } catch {
        // ignore
      }
    }
    cur = cur.parentElement
  }
  return containerEl
}

function isOverlayOnlyMutation(records) {
  if (!records || !records.length) return true
  for (const rec of records) {
    const targetEl = rec.target instanceof Element ? rec.target : rec.target?.parentElement
    if (targetEl && targetEl.closest('.atlas-note-overlay')) continue
    if (rec.type === 'childList') {
      const touched = [...rec.addedNodes, ...rec.removedNodes]
      if (
        touched.length > 0 &&
        touched.every(n => n instanceof Element && n.classList.contains('atlas-note-overlay'))
      ) {
        continue
      }
    }
    return false
  }
  return true
}

function collectAnchorAllViewportRects(item, scrollableMathSet = null) {
  if (!item) return []
  const rects = []
  const textRanges = item.textRanges || (item.range ? [item.range] : [])
  for (const r of textRanges) {
    try {
      for (const cr of r.getClientRects()) {
        if (cr.width > 0 && cr.height > 0) {
          rects.push({ left: cr.left, top: cr.top, right: cr.right, bottom: cr.bottom })
        }
      }
    } catch {
      // ignore
    }
  }
  if (item.mathGroups?.length) {
    for (const g of item.mathGroups) {
      for (const br of collectMathGroupViewportRects(g, scrollableMathSet)) {
        rects.push(br)
      }
    }
  }
  if (item.overlaySlices?.length) {
    for (const entry of collectOverlaySlicesViewportRects(item.overlaySlices)) {
      rects.push(entry.rect)
    }
  }
  return rects
}

function getItemAnchorRect(item) {
  if (!item) return null
  const rects = collectAnchorAllViewportRects(item)
  if (rects.length) return getRectsAnchorBounds(rects)
  return getRangeAnchorRect(item.range)
}

// Fallback DOM mark wrapping ONLY for ancient browsers lacking CSS Custom Highlight API.
// Explicitly skips MathML & SVG text nodes to prevent layout breakage.
function clearFallbackMarks(containers) {
  for (const { el: root } of containers) {
    const marks = root.querySelectorAll('mark.atlas-note-fallback')
    for (const mark of marks) {
      const parent = mark.parentNode
      if (!parent) continue
      while (mark.firstChild) parent.insertBefore(mark.firstChild, mark)
      parent.removeChild(mark)
      parent.normalize()
    }
  }
}

function applyFallbackMark(range, noteId, hasMemo, isActive) {
  const ancestor = range.commonAncestorContainer
  const root = ancestor.nodeType === Node.ELEMENT_NODE ? ancestor : ancestor.parentElement
  if (!root) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const slices = []
  let cur
  while ((cur = walker.nextNode())) {
    if (!cur.nodeValue) continue
    const p = cur.parentElement
    if (!p || p.namespaceURI === MATHML_NS || p.namespaceURI === SVG_NS) continue
    let cs, ce
    try {
      cs = range.comparePoint(cur, 0)
      ce = range.comparePoint(cur, cur.nodeValue.length)
    } catch { continue }
    if (ce < 0 || cs > 0) continue
    const s = cur === range.startContainer ? range.startOffset : 0
    const e = cur === range.endContainer ? range.endOffset : cur.nodeValue.length
    if (e > s) slices.push({ node: cur, s, e })
  }
  for (let i = slices.length - 1; i >= 0; i--) {
    const { node, s, e } = slices[i]
    const mid = s > 0 ? node.splitText(s) : node
    if (e - s < mid.nodeValue.length) mid.splitText(e - s)
    const mark = document.createElement('mark')
    mark.className = 'atlas-note-fallback' + (hasMemo ? ' has-memo' : '') + (isActive ? ' is-active' : '')
    mark.setAttribute('data-atlas-note-id', noteId)
    mid.parentNode.insertBefore(mark, mid)
    mark.appendChild(mid)
  }
}

export function createNotesController(options) {
  const {
    appId,
    getDocId,
    getContainers,
    ignoreSelector = DEFAULT_IGNORE_SELECTOR,
    onBeforeOpenPopover = null,
    onRequestCloudSetup = null
  } = options

  let currentDocId = null
  let currentUid = null
  let loadSeq = 0
  let notes = []
  let resolved = [] // Array<{ note, containerId, start, end, segments, range, textRanges, mathGroups, overlaySlices }>

  // UI states
  let toolbarOpen = false
  let toolbarPreviewActive = false // true when user clicked "选整式" to preview expanded math selection
  let pendingCandidate = null // serialized candidate anchor for selection toolbar
  let pendingContainerEl = null
  let popoverState = null // { mode: 'view' | 'edit' | 'create', note?, candidate?, rect, confirmDelete, busy, error, draftText }

  let mutationObserver = null
  let resizeObserver = null
  let observedEls = []
  let reanchorTimer = null
  let selChangeTimer = null
  let overlayRafId = 0
  let detailsRepaintTimer = null
  let lastPointerType = 'mouse'
  let suppressSelectionClearUntil = 0
  let destroyed = false

  // Overlay layer state (zero DOM mutation inside <math>)
  const hostOverlays = new Map() // hostEl -> overlayEl
  const styledHosts = new Set() // hostEl to which we added .atlas-note-host
  const scrollableMathEls = new Set() // <math> elements with self horizontal overflow (e.g. .reading-math-block)

  // Create floating Top-Layer UI elements
  const toolbar = el('div', 'atlas-note-bar atlas-notes-ui')
  toolbar.setAttribute('popover', 'manual')
  toolbar.setAttribute('role', 'toolbar')
  toolbar.setAttribute('aria-label', '划词高亮笔记操作')
  toolbar.hidden = true

  const popover = el('div', 'atlas-note-popover atlas-notes-ui')
  popover.setAttribute('popover', 'manual')
  popover.setAttribute('role', 'dialog')
  popover.setAttribute('aria-label', '划线笔记详情')
  popover.hidden = true

  document.body.append(toolbar, popover)

  function getActiveContainers() {
    try {
      const list = getContainers() || []
      return list.filter(c => c && c.id && c.el && c.el.isConnected)
    } catch {
      return []
    }
  }

  function enrichResolved(item) {
    if (!item) return null
    const part = partitionAnchorItem(item)
    return { ...item, ...part }
  }

  function getActiveDraftCandidate() {
    if (popoverState?.mode === 'create' && popoverState.candidate) {
      return popoverState.candidate
    }
    if (toolbarOpen && toolbarPreviewActive && pendingCandidate) {
      return pendingCandidate
    }
    return null
  }

  const onMathElementScroll = () => {
    scheduleOverlayRepaint()
  }

  function syncScrollableMathListeners(nextSet) {
    for (const prevEl of scrollableMathEls) {
      if (!nextSet.has(prevEl)) {
        prevEl.removeEventListener('scroll', onMathElementScroll)
        scrollableMathEls.delete(prevEl)
      }
    }
    for (const elNode of nextSet) {
      if (!scrollableMathEls.has(elNode)) {
        elNode.addEventListener('scroll', onMathElementScroll, { passive: true })
        scrollableMathEls.add(elNode)
      }
    }
  }

  function clearAllOverlays() {
    for (const overlayEl of hostOverlays.values()) {
      overlayEl.remove()
    }
    hostOverlays.clear()
    for (const hostEl of styledHosts) {
      hostEl.classList.remove('atlas-note-host')
    }
    styledHosts.clear()
    syncScrollableMathListeners(new Set())
  }

  function paintOverlays() {
    if (destroyed) return
    const containers = getActiveContainers()
    const byId = new Map(containers.map(c => [c.id, c.el]))
    const activeNoteId = popoverState?.note?.id || null
    const draftCandidate = getActiveDraftCandidate()

    const rectsByHost = new Map() // hostEl -> Array<{ rect, tone }>
    const nextScrollableMaths = new Set()

    const addHostRect = (hostEl, rect, tone) => {
      if (!hostEl || !hostEl.isConnected || !rect) return
      let list = rectsByHost.get(hostEl)
      if (!list) {
        list = []
        rectsByHost.set(hostEl, list)
      }
      list.push({ rect, tone })
    }

    const collectItemOverlays = (item, containerEl, tone) => {
      if (!item || !containerEl || !containerEl.isConnected) return
      if (item.mathGroups?.length) {
        for (const group of item.mathGroups) {
          const bands = collectMathGroupViewportRects(group, nextScrollableMaths)
          if (!bands.length) continue
          const hostEl = findOverlayHost(group.mathEl, containerEl)
          for (const rect of bands) addHostRect(hostEl, rect, tone)
        }
      }
      if (item.overlaySlices?.length) {
        const entries = collectOverlaySlicesViewportRects(item.overlaySlices)
        for (const entry of entries) {
          const hostEl = findOverlayHost(entry.targetEl, containerEl)
          addHostRect(hostEl, entry.rect, tone)
        }
      }
    }

    for (const item of resolved) {
      const containerEl = byId.get(item.containerId)
      if (!containerEl) continue
      const tone =
        item.note.id === activeNoteId
          ? 'active'
          : (item.note.note && item.note.note.trim().length > 0 ? 'memo' : 'plain')
      collectItemOverlays(item, containerEl, tone)
    }

    if (draftCandidate) {
      const draftHost = byId.get(draftCandidate.containerId) || pendingContainerEl
      collectItemOverlays(draftCandidate, draftHost, 'active')
    }

    // Remove overlays from hosts that no longer need them
    for (const [hostEl, overlayEl] of hostOverlays.entries()) {
      if (!rectsByHost.has(hostEl) || !hostEl.isConnected) {
        overlayEl.remove()
        hostOverlays.delete(hostEl)
        if (styledHosts.has(hostEl)) {
          hostEl.classList.remove('atlas-note-host')
          styledHosts.delete(hostEl)
        }
      }
    }

    // Render current overlay bands per host
    for (const [hostEl, entries] of rectsByHost.entries()) {
      try {
        if (window.getComputedStyle(hostEl).position === 'static') {
          hostEl.classList.add('atlas-note-host')
          styledHosts.add(hostEl)
        }
      } catch {
        // ignore
      }

      let overlayEl = hostOverlays.get(hostEl)
      if (!overlayEl) {
        overlayEl = document.createElement('div')
        overlayEl.className = 'atlas-note-overlay'
        overlayEl.setAttribute('aria-hidden', 'true')
        overlayEl.setAttribute('data-notes-ignore', '1')
        hostOverlays.set(hostEl, overlayEl)
      }
      if (overlayEl.parentNode !== hostEl || hostEl.lastElementChild !== overlayEl) {
        hostEl.append(overlayEl)
      }

      overlayEl.replaceChildren()
      const hostRect = hostEl.getBoundingClientRect()
      const originX = hostRect.left + hostEl.clientLeft - hostEl.scrollLeft
      const originY = hostRect.top + hostEl.clientTop - hostEl.scrollTop
      const clampVertically =
        !containers.some(c => c.el === hostEl) &&
        hostEl.clientHeight > 0 &&
        hostEl.scrollHeight <= hostEl.clientHeight + 2

      const frag = document.createDocumentFragment()
      for (const { rect, tone } of entries) {
        const localLeft = Math.round((rect.left - originX) * 2) / 2
        let localTop = Math.round((rect.top - originY) * 2) / 2
        const width = Math.max(2, Math.round((rect.right - rect.left) * 2) / 2)
        let height = Math.max(2, Math.round((rect.bottom - rect.top) * 2) / 2)
        if (clampVertically) {
          const clampedTop = Math.max(0, localTop)
          const clampedBottom = Math.min(hostEl.clientHeight, localTop + height)
          if (clampedBottom > clampedTop + 1) {
            localTop = clampedTop
            height = clampedBottom - clampedTop
          }
        }
        const box = document.createElement('span')
        box.className =
          'atlas-note-rect' +
          (tone === 'active' ? ' is-active' : tone === 'memo' ? ' is-memo' : '')
        box.style.left = `${localLeft}px`
        box.style.top = `${localTop}px`
        box.style.width = `${width}px`
        box.style.height = `${height}px`
        frag.append(box)
      }
      overlayEl.replaceChildren(frag)
    }

    syncScrollableMathListeners(nextScrollableMaths)
  }

  function scheduleOverlayRepaint() {
    if (destroyed || overlayRafId) return
    const hasOverlayItems =
      Boolean(getActiveDraftCandidate()) ||
      resolved.some(item => item.mathGroups?.length || item.overlaySlices?.length) ||
      hostOverlays.size > 0
    if (!hasOverlayItems) return
    overlayRafId = requestAnimationFrame(() => {
      overlayRafId = 0
      paintOverlays()
    })
  }

  function paintHighlights() {
    if (destroyed) return
    const activeNoteId = popoverState?.note?.id || null
    const draftCandidate = getActiveDraftCandidate()

    if (supportsHighlightApi) {
      const plainRanges = []
      const memoRanges = []
      const activeRanges = []

      for (const item of resolved) {
        const ranges = item.textRanges || []
        if (!ranges.length) continue
        if (item.note.id === activeNoteId) {
          activeRanges.push(...ranges)
        } else if (item.note.note && item.note.note.trim().length > 0) {
          memoRanges.push(...ranges)
        } else {
          plainRanges.push(...ranges)
        }
      }
      if (draftCandidate?.textRanges?.length) {
        activeRanges.push(...draftCandidate.textRanges)
      }

      if (plainRanges.length) CSS.highlights.set(HL_PLAIN, new Highlight(...plainRanges))
      else CSS.highlights.delete(HL_PLAIN)

      if (memoRanges.length) CSS.highlights.set(HL_MEMO, new Highlight(...memoRanges))
      else CSS.highlights.delete(HL_MEMO)

      if (activeRanges.length) CSS.highlights.set(HL_ACTIVE, new Highlight(...activeRanges))
      else CSS.highlights.delete(HL_ACTIVE)
    } else {
      const containers = getActiveContainers()
      clearFallbackMarks(containers)
      // Re-resolve after unwrapping so ranges remain fresh
      const fresh = []
      for (const n of notes) {
        const c = containers.find(x => x.id === n.containerId)
        if (!c) continue
        const res = enrichResolved(resolveNoteToRange(n, c.el, ignoreSelector))
        if (res) fresh.push(res)
      }
      resolved = fresh
      for (const item of resolved) {
        const hasMemo = Boolean(item.note.note && item.note.note.trim())
        const isActive = item.note.id === activeNoteId
        for (const textRange of item.textRanges || []) {
          applyFallbackMark(textRange, item.note.id, hasMemo, isActive)
        }
      }
    }

    paintOverlays()
  }

  function reanchor() {
    if (destroyed) return
    const containers = getActiveContainers()
    const byId = new Map(containers.map(c => [c.id, c.el]))
    const nextResolved = []
    for (const n of notes) {
      const host = byId.get(n.containerId)
      if (!host) continue
      const res = enrichResolved(resolveNoteToRange(n, host, ignoreSelector))
      if (res) nextResolved.push(res)
    }
    resolved = nextResolved
    paintHighlights()
    syncObservers(containers)
  }

  function scheduleReanchor() {
    if (reanchorTimer) clearTimeout(reanchorTimer)
    reanchorTimer = setTimeout(() => {
      reanchorTimer = null
      reanchor()
    }, 90)
  }

  function syncObservers(containers) {
    const nextEls = containers.map(c => c.el)
    const same = nextEls.length === observedEls.length && nextEls.every((e, i) => e === observedEls[i])
    if (same && mutationObserver) return
    if (mutationObserver) mutationObserver.disconnect()
    if (resizeObserver) resizeObserver.disconnect()
    observedEls = nextEls
    if (!nextEls.length) return
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(records => {
        if (!supportsHighlightApi) return // Avoid observer loop on fallback marks
        if (isOverlayOnlyMutation(records)) return
        scheduleReanchor()
      })
      for (const node of nextEls) {
        mutationObserver.observe(node, { childList: true, subtree: true, characterData: true })
      }
    }
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        scheduleOverlayRepaint()
      })
      for (const node of nextEls) {
        resizeObserver.observe(node)
      }
    }
  }

  function hideToolbar() {
    const hadPreview = toolbarPreviewActive
    toolbarOpen = false
    toolbarPreviewActive = false
    pendingCandidate = null
    pendingContainerEl = null
    hideTopLayer(toolbar)
    if (hadPreview) paintHighlights()
  }

  function hidePopover() {
    popoverState = null
    hideTopLayer(popover)
    paintHighlights()
  }

  function clearBrowserSelection() {
    try {
      const sel = window.getSelection()
      if (sel && !sel.isCollapsed) sel.removeAllRanges()
    } catch {
      // ignore
    }
  }

  function hitTestResolved(x, y) {
    const coarse = isCoarsePointer() || lastPointerType === 'touch'
    const padX = coarse ? 5 : 2
    const padY = coarse ? 6 : 3
    for (let i = resolved.length - 1; i >= 0; i--) {
      const item = resolved[i]
      const rects = collectAnchorAllViewportRects(item)
      for (const r of rects) {
        if (x >= r.left - padX && x <= r.right + padX && y >= r.top - padY && y <= r.bottom + padY) {
          return { item, rect: r }
        }
      }
    }
    return null
  }

  function openNotePopover(nextState) {
    if (typeof onBeforeOpenPopover === 'function') {
      try { onBeforeOpenPopover() } catch { /* ignore */ }
    }
    hideToolbar()
    popoverState = nextState
    paintHighlights()
    renderPopover()
  }

  function renderPopover() {
    if (!popoverState) {
      hidePopover()
      return
    }
    const st = popoverState
    const isCreate = st.mode === 'create'
    const isEdit = st.mode === 'edit' || isCreate
    const exactText = isCreate ? st.candidate.exact : st.note.exact
    const memoText = isCreate ? (st.draftText ?? '') : (st.draftText ?? st.note.note ?? '')

    const frag = document.createDocumentFragment()

    // Header
    const head = el('div', 'atlas-np-head')
    const badge = el('span', 'atlas-np-dot')
    const title = el('strong', 'atlas-np-title', isCreate ? '新增高亮备注' : '划线笔记')
    head.append(badge, title)
    if (!isCreate && st.note.updatedAt) {
      head.append(el('span', 'atlas-np-time', formatTime(st.note.updatedAt)))
    }
    const closeBtn = el('button', 'atlas-np-close', '✕')
    closeBtn.type = 'button'
    closeBtn.setAttribute('aria-label', '关闭笔记')
    closeBtn.disabled = st.busy
    closeBtn.onclick = () => hidePopover()
    head.append(closeBtn)
    frag.append(head)

    // Excerpt
    const excerpt = el('blockquote', 'atlas-np-quote', exactText.length > 160 ? exactText.slice(0, 160) + '…' : exactText)
    frag.append(excerpt)

    if (isEdit) {
      const ta = document.createElement('textarea')
      ta.className = 'atlas-np-textarea'
      ta.rows = 4
      ta.maxLength = 20000
      ta.placeholder = '写下你的理解、疑问或补充…（Ctrl/Cmd + Enter 保存）'
      ta.value = memoText
      ta.disabled = st.busy
      ta.oninput = () => {
        if (popoverState) popoverState.draftText = ta.value
      }
      ta.onkeydown = e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault()
          void handleSaveMemo()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          if (isCreate) hidePopover()
          else {
            popoverState.mode = 'view'
            popoverState.error = ''
            renderPopover()
          }
        }
      }
      frag.append(ta)

      if (st.error) {
        const errEl = el('p', 'atlas-np-error', st.error)
        errEl.setAttribute('role', 'alert')
        frag.append(errEl)
      }

      const foot = el('div', 'atlas-np-foot')
      const saveBtn = el('button', 'atlas-np-btn is-primary', st.busy ? '云端保存中…' : '保存')
      saveBtn.type = 'button'
      saveBtn.disabled = st.busy
      saveBtn.onclick = () => { void handleSaveMemo() }

      const cancelBtn = el('button', 'atlas-np-btn', '取消')
      cancelBtn.type = 'button'
      cancelBtn.disabled = st.busy
      cancelBtn.onclick = () => {
        if (isCreate) hidePopover()
        else {
          popoverState.mode = 'view'
          popoverState.error = ''
          popoverState.draftText = st.note.note || ''
          renderPopover()
        }
      }

      foot.append(saveBtn, cancelBtn)

      if (!isCreate) {
        const delBtn = el('button', 'atlas-np-btn is-danger', st.confirmDelete ? '确认删除？' : '删除高亮')
        delBtn.type = 'button'
        delBtn.disabled = st.busy
        delBtn.onclick = () => { void handleDeleteNote() }
        foot.append(delBtn)
      }

      frag.append(foot)
      popover.replaceChildren(frag)
      showTopLayer(popover)
      positionFloatingBox(popover, st.rect, isCoarsePointer())
      requestAnimationFrame(() => {
        ta.focus()
        ta.setSelectionRange(ta.value.length, ta.value.length)
      })
      return
    }

    // View mode
    const hasMemo = Boolean(st.note.note && st.note.note.trim())
    const memoBox = el(
      'div',
      'atlas-np-memo' + (hasMemo ? '' : ' is-empty'),
      hasMemo ? st.note.note : '纯黄色高亮 · 暂无备注，点击下方可补充笔记'
    )
    frag.append(memoBox)

    if (st.error) {
      const errEl = el('p', 'atlas-np-error', st.error)
      errEl.setAttribute('role', 'alert')
      frag.append(errEl)
    }

    const foot = el('div', 'atlas-np-foot')
    const editBtn = el('button', 'atlas-np-btn is-primary', hasMemo ? '编辑备注' : '添加备注')
    editBtn.type = 'button'
    editBtn.disabled = st.busy
    editBtn.onclick = () => {
      popoverState.mode = 'edit'
      popoverState.draftText = st.note.note || ''
      popoverState.confirmDelete = false
      popoverState.error = ''
      renderPopover()
    }

    const delBtn = el('button', 'atlas-np-btn is-danger', st.busy ? '删除中…' : st.confirmDelete ? '再点一次确认删除' : '删除高亮')
    delBtn.type = 'button'
    delBtn.disabled = st.busy
    delBtn.onclick = () => { void handleDeleteNote() }

    foot.append(editBtn, delBtn)
    frag.append(foot)

    popover.replaceChildren(frag)
    showTopLayer(popover)
    positionFloatingBox(popover, st.rect, isCoarsePointer())
  }

  async function handleQuickHighlight(candidate) {
    const docId = currentDocId || getDocId()
    if (!docId || !candidate) return

    // Double-check strict non-overlap before cloud write
    const overlap = findOverlappingItem(candidate, resolved)
    if (overlap) {
      hideToolbar()
      const rect = getItemAnchorRect(overlap)
      openNotePopover({
        mode: 'view',
        note: overlap.note,
        rect: rect || getItemAnchorRect(candidate),
        confirmDelete: false,
        busy: false,
        error: '该位置已有高亮笔记，请先删除原高亮后再重新划线。'
      })
      return
    }

    const newNote = {
      id: createNoteId(),
      appId,
      docId,
      containerId: candidate.containerId,
      exact: candidate.exact,
      prefix: candidate.prefix,
      suffix: candidate.suffix,
      fallbackOffset: candidate.fallbackOffset,
      note: '',
      color: 'yellow',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }

    // Show saving indicator in toolbar
    toolbar.replaceChildren(el('span', 'atlas-nb-msg', '正在保存到云端…'))
    try {
      const saved = await saveCloudNote(newNote)
      notes = [...notes, saved]
      clearBrowserSelection()
      hideToolbar()
      reanchor()
    } catch (err) {
      const errMsg = err?.message || '云端保存失败，请检查代理后重试。'
      toolbar.replaceChildren(el('span', 'atlas-nb-err', errMsg))
    }
  }

  async function handleSaveMemo() {
    if (!popoverState || popoverState.busy) return
    const st = popoverState
    const docId = currentDocId || getDocId()
    if (!docId) return

    const memo = (st.draftText ?? '').trimEnd()
    popoverState.busy = true
    popoverState.error = ''
    renderPopover()

    try {
      if (st.mode === 'create') {
        const c = st.candidate
        const overlap = findOverlappingItem(c, resolved)
        if (overlap) {
          throw new Error('选区与已有高亮重叠，请先删除原高亮。')
        }
        const saved = await saveCloudNote({
          id: createNoteId(),
          appId,
          docId,
          containerId: c.containerId,
          exact: c.exact,
          prefix: c.prefix,
          suffix: c.suffix,
          fallbackOffset: c.fallbackOffset,
          note: memo,
          color: 'yellow',
          createdAt: Date.now(),
          updatedAt: Date.now()
        })
        notes = [...notes, saved]
        clearBrowserSelection()
        reanchor()
        const resolvedNew = resolved.find(r => r.note.id === saved.id)
        popoverState = {
          mode: 'view',
          note: saved,
          rect: (resolvedNew && getItemAnchorRect(resolvedNew)) || st.rect,
          confirmDelete: false,
          busy: false,
          error: ''
        }
        paintHighlights()
        renderPopover()
      } else {
        const updated = await saveCloudNote({
          ...st.note,
          note: memo
        })
        notes = notes.map(n => (n.id === updated.id ? updated : n))
        reanchor()
        const resolvedUpd = resolved.find(r => r.note.id === updated.id)
        popoverState = {
          mode: 'view',
          note: updated,
          rect: (resolvedUpd && getItemAnchorRect(resolvedUpd)) || st.rect,
          confirmDelete: false,
          busy: false,
          error: ''
        }
        paintHighlights()
        renderPopover()
      }
    } catch (err) {
      if (popoverState) {
        popoverState.busy = false
        popoverState.error = err?.message || '云端保存失败，请重试。'
        renderPopover()
      }
    }
  }

  async function handleDeleteNote() {
    if (!popoverState || popoverState.busy || !popoverState.note) return
    const target = popoverState.note
    const hasMemo = Boolean(target.note && target.note.trim())
    if (hasMemo && !popoverState.confirmDelete) {
      popoverState.confirmDelete = true
      renderPopover()
      return
    }
    popoverState.busy = true
    popoverState.error = ''
    renderPopover()
    try {
      await deleteCloudNote(target.id)
      notes = notes.filter(n => n.id !== target.id)
      hidePopover()
      reanchor()
    } catch (err) {
      if (popoverState) {
        popoverState.busy = false
        popoverState.confirmDelete = false
        popoverState.error = err?.message || '云端删除失败，请重试。'
        renderPopover()
      }
    }
  }

  function getExpandableMathTarget(candidate) {
    if (!candidate) return null
    if (candidate.textRanges?.length || candidate.overlaySlices?.length) return null
    if (!candidate.mathGroups || candidate.mathGroups.length !== 1) return null
    const mathEl = candidate.mathGroups[0].mathEl
    if (!mathEl || !mathEl.isConnected) return null
    const mathNodes = collectTextNodes(mathEl, ignoreSelector)
    const mathText = mathNodes.map(n => n.nodeValue || '').join('').trim()
    if (mathText.length > candidate.exact.trim().length) {
      return mathEl
    }
    return null
  }

  function renderToolbarForCandidate(candidate, containerEl, previewExpanded = false) {
    if (destroyed || !candidate || !containerEl) {
      if (toolbarOpen) hideToolbar()
      return
    }
    const enriched = candidate.textRanges ? candidate : enrichResolved(candidate)
    const rect = getItemAnchorRect(enriched)
    if (
      !rect ||
      rect.bottom < 0 ||
      rect.top > window.innerHeight ||
      rect.right < 0 ||
      rect.left > window.innerWidth
    ) {
      if (toolbarOpen) hideToolbar()
      return
    }

    if (typeof onBeforeOpenPopover === 'function') {
      try { onBeforeOpenPopover() } catch { /* ignore */ }
    }

    pendingCandidate = enriched
    pendingContainerEl = containerEl
    toolbarOpen = true
    toolbarPreviewActive = previewExpanded
    if (previewExpanded) paintHighlights()

    const frag = document.createDocumentFragment()

    if (enriched.exact.length > 4000) {
      frag.append(el('span', 'atlas-nb-msg', '单次划词最多支持 4000 字'))
    } else {
      const overlap = findOverlappingItem(enriched, resolved)
      if (overlap) {
        // Strict non-overlap policy
        frag.append(el('span', 'atlas-nb-warn', '已有高亮，需先删除原笔记'))
        const viewBtn = el('button', 'atlas-nb-btn is-accent', '查看原笔记')
        viewBtn.type = 'button'
        viewBtn.onmousedown = e => e.preventDefault()
        viewBtn.onclick = e => {
          e.stopPropagation()
          clearBrowserSelection()
          const targetRect = getItemAnchorRect(overlap) || rect
          openNotePopover({
            mode: 'view',
            note: overlap.note,
            rect: targetRect,
            confirmDelete: false,
            busy: false,
            error: ''
          })
        }
        frag.append(viewBtn)
      } else {
        const cloud = getCloudState()
        if (!cloud.configured) {
          const cfgBtn = el('button', 'atlas-nb-btn is-accent', '☁ 先配置云同步后记笔记')
          cfgBtn.type = 'button'
          cfgBtn.onmousedown = e => e.preventDefault()
          cfgBtn.onclick = e => {
            e.stopPropagation()
            hideToolbar()
            if (typeof onRequestCloudSetup === 'function') onRequestCloudSetup()
          }
          frag.append(cfgBtn)
        } else if (!cloud.user) {
          const loginBtn = el('button', 'atlas-nb-btn is-accent', '☁ Google 登录后高亮记笔记')
          loginBtn.type = 'button'
          loginBtn.onmousedown = e => e.preventDefault()
          loginBtn.onclick = async e => {
            e.stopPropagation()
            loginBtn.disabled = true
            loginBtn.textContent = '正在登录…'
            try {
              await signInWithGoogle()
              if (toolbarPreviewActive && pendingCandidate && pendingContainerEl) {
                renderToolbarForCandidate(pendingCandidate, pendingContainerEl, true)
              } else {
                showToolbarForSelection()
              }
            } catch (err) {
              toolbar.replaceChildren(el('span', 'atlas-nb-err', err?.message || '登录失败'))
            }
          }
          frag.append(loginBtn)
        } else {
          const hlBtn = el('button', 'atlas-nb-btn is-yellow', '高亮')
          hlBtn.type = 'button'
          hlBtn.title = '用黄色高亮选中段落'
          hlBtn.onmousedown = e => e.preventDefault()
          hlBtn.onclick = e => {
            e.stopPropagation()
            void handleQuickHighlight(enriched)
          }

          const memoBtn = el('button', 'atlas-nb-btn is-accent', '高亮并加备注')
          memoBtn.type = 'button'
          memoBtn.title = '黄色高亮并立即填写备注'
          memoBtn.onmousedown = e => e.preventDefault()
          memoBtn.onclick = e => {
            e.stopPropagation()
            const clonedCandidate = {
              ...enriched,
              range: enriched.range.cloneRange(),
              textRanges: (enriched.textRanges || []).map(r => r.cloneRange())
            }
            clearBrowserSelection()
            openNotePopover({
              mode: 'create',
              candidate: clonedCandidate,
              rect,
              draftText: '',
              confirmDelete: false,
              busy: false,
              error: ''
            })
          }

          frag.append(hlBtn, memoBtn)

          const expandMathEl = getExpandableMathTarget(enriched)
          if (expandMathEl) {
            const expandBtn = el('button', 'atlas-nb-btn is-ghost', '选整式')
            expandBtn.type = 'button'
            expandBtn.title = '将选区扩展为整条数学公式'
            expandBtn.onmousedown = e => e.preventDefault()
            expandBtn.onclick = e => {
              e.stopPropagation()
              suppressSelectionClearUntil = Date.now() + 500
              try {
                const fullRange = document.createRange()
                fullRange.selectNodeContents(expandMathEl)
                const expanded = serializeRangeToAnchor(fullRange, containerEl, enriched.containerId, ignoreSelector)
                if (expanded && expanded.exact.trim()) {
                  try {
                    const sel = window.getSelection()
                    if (sel) {
                      sel.removeAllRanges()
                      sel.addRange(expanded.range.cloneRange())
                    }
                  } catch {
                    // Mobile Safari may reject programmatic math selection; preview highlight still works
                  }
                  renderToolbarForCandidate(expanded, containerEl, true)
                }
              } catch {
                // ignore
              }
            }
            frag.append(expandBtn)
          }
        }
      }
    }

    toolbar.replaceChildren(frag)
    showTopLayer(toolbar)
    positionFloatingBox(toolbar, rect, isCoarsePointer() || lastPointerType === 'touch')
  }

  function showToolbarForSelection() {
    if (destroyed) return
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      if (toolbarOpen && !toolbarPreviewActive && Date.now() >= suppressSelectionClearUntil) {
        hideToolbar()
      }
      return
    }
    const range = sel.getRangeAt(0)
    if (!range || range.collapsed) {
      if (toolbarOpen && !toolbarPreviewActive && Date.now() >= suppressSelectionClearUntil) {
        hideToolbar()
      }
      return
    }
    if (
      isNodeInsideInteractive(range.startContainer, ignoreSelector) ||
      isNodeInsideInteractive(range.endContainer, ignoreSelector)
    ) {
      if (toolbarOpen && !toolbarPreviewActive) hideToolbar()
      return
    }

    const containers = getActiveContainers()
    const matched = containers.find(c =>
      c.el.contains(range.startContainer) && c.el.contains(range.endContainer)
    )
    if (!matched) {
      if (toolbarOpen && !toolbarPreviewActive) hideToolbar()
      return
    }

    const candidate = serializeRangeToAnchor(range, matched.el, matched.id, ignoreSelector)
    if (!candidate || !candidate.exact.trim()) {
      if (toolbarOpen && !toolbarPreviewActive) hideToolbar()
      return
    }

    renderToolbarForCandidate(candidate, matched.el, false)
  }

  async function loadNotesForCurrentDoc(force = false) {
    const docId = getDocId()
    const uid = getCloudState().user?.uid || null
    if (!force && docId === currentDocId && uid === currentUid) {
      reanchor()
      return
    }
    currentDocId = docId
    currentUid = uid
    hideToolbar()
    hidePopover()

    if (!docId || !uid) {
      notes = []
      resolved = []
      paintHighlights()
      return
    }

    const seq = ++loadSeq
    try {
      const remote = await listCloudNotes(appId, docId)
      if (seq !== loadSeq || destroyed) return
      notes = remote
      reanchor()
    } catch {
      if (seq !== loadSeq || destroyed) return
      notes = []
      resolved = []
      paintHighlights()
    }
  }

  // ==================== Event Listeners ====================

  // Prevent mobile touch tap on toolbar buttons from collapsing selection before click fires
  const onToolbarPointerDown = e => {
    if (e.target instanceof Element && e.target.closest('button')) {
      suppressSelectionClearUntil = Date.now() + 500
      if (e.pointerType !== 'mouse') e.preventDefault()
    }
  }
  toolbar.addEventListener('pointerdown', onToolbarPointerDown)

  const onDocumentPointerDown = e => {
    if (e.pointerType) lastPointerType = e.pointerType
    if (toolbarOpen && toolbarPreviewActive) {
      if (!(e.target instanceof Element && e.target.closest('.atlas-notes-ui'))) {
        hideToolbar()
      }
    }
  }

  const onPointerUp = e => {
    if (e.pointerType) lastPointerType = e.pointerType
    if (e.target instanceof Element) {
      if (e.target.closest('.atlas-notes-ui')) return
      if (e.target.closest('button, a, input, textarea, select, summary, label, dialog')) return
    }
    setTimeout(showToolbarForSelection, 10)
  }

  const onKeyUp = e => {
    if (e.key === 'Shift' || e.key.startsWith('Arrow')) {
      setTimeout(showToolbarForSelection, 10)
    }
  }

  const onSelectionChange = () => {
    if (selChangeTimer) clearTimeout(selChangeTimer)
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed) {
      if (toolbarOpen && !toolbarPreviewActive && Date.now() >= suppressSelectionClearUntil) {
        hideToolbar()
      }
      return
    }
    // On mobile touch browsers, pointerup fires before selection handles finish dragging
    if (isCoarsePointer() || lastPointerType === 'touch') {
      selChangeTimer = setTimeout(showToolbarForSelection, 220)
    }
  }

  // Capture-phase click handler so clicking a highlight wins over inline `.sym-ref` clicks
  const onDocumentClickCapture = e => {
    if (e.target instanceof Element && e.target.closest('.atlas-notes-ui')) return
    if (e.target instanceof Element && e.target.closest('dialog')) {
      if (popoverState) hidePopover()
      return
    }
    // Ignore clicks on buttons, links, inputs, summary toggles
    if (e.target instanceof Element && e.target.closest('button, a, input, textarea, select, summary, label')) {
      if (popoverState) hidePopover()
      return
    }
    // If user currently has a non-collapsed text selection, don't trigger highlight click
    const sel = window.getSelection()
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
      return
    }

    // Only hit-test highlights when the click target is actually inside an active readable container
    const insideContainer = e.target instanceof Node && getActiveContainers().some(c => c.el.contains(e.target))
    const hit = insideContainer ? hitTestResolved(e.clientX, e.clientY) : null
    if (hit) {
      e.stopPropagation()
      openNotePopover({
        mode: 'view',
        note: hit.item.note,
        rect: hit.rect,
        confirmDelete: false,
        busy: false,
        error: ''
      })
      return
    }

    if (popoverState) {
      hidePopover()
    }
  }

  const onKeyDown = e => {
    if (e.key === 'Escape') {
      if (popoverState && !popoverState.busy) hidePopover()
      if (toolbarOpen) hideToolbar()
    }
  }

  const onDetailsToggleCapture = e => {
    if (!(e.target instanceof Element) || e.target.tagName !== 'DETAILS') return
    scheduleOverlayRepaint()
    if (detailsRepaintTimer) clearTimeout(detailsRepaintTimer)
    detailsRepaintTimer = setTimeout(() => {
      detailsRepaintTimer = null
      scheduleOverlayRepaint()
    }, 280)
  }

  const onViewportChange = e => {
    if (e?.type === 'resize') {
      scheduleOverlayRepaint()
    }
    const preferBelow = isCoarsePointer() || lastPointerType === 'touch'
    if (toolbarOpen && pendingCandidate) {
      const rect = getItemAnchorRect(pendingCandidate)
      if (
        rect &&
        rect.bottom >= 0 &&
        rect.top <= window.innerHeight &&
        rect.right >= 0 &&
        rect.left <= window.innerWidth
      ) {
        positionFloatingBox(toolbar, rect, preferBelow)
      } else {
        hideToolbar()
      }
    }
    if (popoverState) {
      let rect = popoverState.rect
      if (popoverState.mode === 'create' && popoverState.candidate) {
        rect = getItemAnchorRect(popoverState.candidate) || rect
      } else if (popoverState.note) {
        const res = resolved.find(r => r.note.id === popoverState.note.id)
        if (res) rect = getItemAnchorRect(res) || rect
      }
      if (rect) {
        popoverState.rect = rect
        positionFloatingBox(popover, rect, preferBelow)
      }
    }
  }

  document.addEventListener('pointerdown', onDocumentPointerDown, { capture: true, passive: true })
  document.addEventListener('pointerup', onPointerUp)
  document.addEventListener('keyup', onKeyUp)
  document.addEventListener('selectionchange', onSelectionChange)
  document.addEventListener('click', onDocumentClickCapture, true)
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('toggle', onDetailsToggleCapture, true)
  window.addEventListener('scroll', onViewportChange, { passive: true })
  window.addEventListener('resize', onViewportChange, { passive: true })

  if (typeof document !== 'undefined' && document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(() => {
      if (!destroyed) scheduleOverlayRepaint()
    }).catch(() => {})
  }

  const unsubCloud = subscribeCloudState(st => {
    const nextUid = st.user?.uid || null
    if (nextUid !== currentUid) {
      void loadNotesForCurrentDoc(true)
    } else if (toolbarOpen) {
      if (toolbarPreviewActive && pendingCandidate && pendingContainerEl) {
        renderToolbarForCandidate(pendingCandidate, pendingContainerEl, true)
      } else {
        showToolbarForSelection()
      }
    }
  })

  void initCloud().then(() => loadNotesForCurrentDoc(true))

  return {
    refresh(forceReload = false) {
      return loadNotesForCurrentDoc(forceReload)
    },
    reanchor() {
      reanchor()
    },
    hasHighlightAtPoint(x, y) {
      return Boolean(hitTestResolved(x, y))
    },
    isOverlayOpen() {
      return Boolean(toolbarOpen || popoverState)
    },
    closeOverlays() {
      hideToolbar()
      hidePopover()
    },
    destroy() {
      destroyed = true
      if (reanchorTimer) clearTimeout(reanchorTimer)
      if (selChangeTimer) clearTimeout(selChangeTimer)
      if (detailsRepaintTimer) clearTimeout(detailsRepaintTimer)
      if (overlayRafId) cancelAnimationFrame(overlayRafId)
      if (mutationObserver) mutationObserver.disconnect()
      if (resizeObserver) resizeObserver.disconnect()
      unsubCloud()
      toolbar.removeEventListener('pointerdown', onToolbarPointerDown)
      document.removeEventListener('pointerdown', onDocumentPointerDown, true)
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('keyup', onKeyUp)
      document.removeEventListener('selectionchange', onSelectionChange)
      document.removeEventListener('click', onDocumentClickCapture, true)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('toggle', onDetailsToggleCapture, true)
      window.removeEventListener('scroll', onViewportChange)
      window.removeEventListener('resize', onViewportChange)
      clearAllOverlays()
      if (supportsHighlightApi) {
        CSS.highlights.delete(HL_PLAIN)
        CSS.highlights.delete(HL_MEMO)
        CSS.highlights.delete(HL_ACTIVE)
      } else {
        clearFallbackMarks(getActiveContainers())
      }
      toolbar.remove()
      popover.remove()
    }
  }
}
