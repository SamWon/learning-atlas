// Learning Atlas — Universal Highlight & Note Engine
// - Zero external dependencies, zero DOM mutation (CSS Custom Highlight API + safe fallback)
// - Strict non-overlap policy: must delete existing highlight before creating a new overlapping one
// - Cloud-first persistence via Firebase Firestore Lite (no localStorage note storage)
// - Plugs into ReasoningLab, MacroPulse, and any future domain module in ~10 lines

import {
  DEFAULT_IGNORE_SELECTOR,
  createNoteId,
  serializeRangeToAnchor,
  resolveNoteToRange,
  findOverlappingItem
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
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML'
const SVG_NS = 'http://www.w3.org/2000/svg'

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

function getRangeAnchorRect(range) {
  if (!range) return null
  const rects = Array.from(range.getClientRects()).filter(r => r.width > 0 && r.height > 0)
  if (rects.length) {
    const first = rects[0]
    const last = rects[rects.length - 1]
    return {
      top: Math.min(...rects.map(r => r.top)),
      bottom: Math.max(...rects.map(r => r.bottom)),
      left: Math.min(...rects.map(r => r.left)),
      right: Math.max(...rects.map(r => r.right)),
      first,
      last
    }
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
  const gap = 10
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
  let resolved = [] // Array<{ note, containerId, start, end, range }>

  // UI states
  let toolbarOpen = false
  let pendingCandidate = null // serialized candidate anchor for selection toolbar
  let popoverState = null // { mode: 'view' | 'edit' | 'create', note?, candidate?, rect, confirmDelete, busy, error, draftText }

  let mutationObserver = null
  let observedEls = []
  let reanchorTimer = null
  let selChangeTimer = null
  let destroyed = false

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

  function paintHighlights() {
    if (destroyed) return
    const activeNoteId = popoverState?.note?.id || null
    const draftRange = popoverState?.mode === 'create' ? popoverState.candidate?.range : null

    if (supportsHighlightApi) {
      const plainRanges = []
      const memoRanges = []
      const activeRanges = []

      for (const item of resolved) {
        if (!item.range) continue
        if (item.note.id === activeNoteId) {
          activeRanges.push(item.range)
        } else if (item.note.note && item.note.note.trim().length > 0) {
          memoRanges.push(item.range)
        } else {
          plainRanges.push(item.range)
        }
      }
      if (draftRange) activeRanges.push(draftRange)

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
        const res = resolveNoteToRange(n, c.el, ignoreSelector)
        if (res) fresh.push(res)
      }
      resolved = fresh
      for (const item of resolved) {
        const hasMemo = Boolean(item.note.note && item.note.note.trim())
        applyFallbackMark(item.range, item.note.id, hasMemo, item.note.id === activeNoteId)
      }
    }
  }

  function reanchor() {
    if (destroyed) return
    const containers = getActiveContainers()
    const byId = new Map(containers.map(c => [c.id, c.el]))
    const nextResolved = []
    for (const n of notes) {
      const host = byId.get(n.containerId)
      if (!host) continue
      const res = resolveNoteToRange(n, host, ignoreSelector)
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
    observedEls = nextEls
    if (!nextEls.length || typeof MutationObserver === 'undefined') return
    mutationObserver = new MutationObserver(() => {
      if (!supportsHighlightApi) return // Avoid observer loop on fallback marks
      scheduleReanchor()
    })
    for (const node of nextEls) {
      mutationObserver.observe(node, { childList: true, subtree: true, characterData: true })
    }
  }

  function hideToolbar() {
    toolbarOpen = false
    pendingCandidate = null
    hideTopLayer(toolbar)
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
    const padX = 2
    const padY = 3
    for (let i = resolved.length - 1; i >= 0; i--) {
      const item = resolved[i]
      if (!item.range) continue
      let rects
      try {
        rects = item.range.getClientRects()
      } catch {
        continue
      }
      for (const r of rects) {
        if (r.width <= 0 || r.height <= 0) continue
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
      const rect = getRangeAnchorRect(overlap.range)
      openNotePopover({
        mode: 'view',
        note: overlap.note,
        rect: rect || getRangeAnchorRect(candidate.range),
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
          rect: (resolvedNew && getRangeAnchorRect(resolvedNew.range)) || st.rect,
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
          rect: (resolvedUpd && getRangeAnchorRect(resolvedUpd.range)) || st.rect,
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

  function showToolbarForSelection() {
    if (destroyed) return
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      if (toolbarOpen) hideToolbar()
      return
    }
    const range = sel.getRangeAt(0)
    if (!range || range.collapsed) {
      if (toolbarOpen) hideToolbar()
      return
    }
    if (
      isNodeInsideInteractive(range.startContainer, ignoreSelector) ||
      isNodeInsideInteractive(range.endContainer, ignoreSelector)
    ) {
      if (toolbarOpen) hideToolbar()
      return
    }

    const containers = getActiveContainers()
    const matched = containers.find(c =>
      c.el.contains(range.startContainer) && c.el.contains(range.endContainer)
    )
    if (!matched) {
      if (toolbarOpen) hideToolbar()
      return
    }

    const candidate = serializeRangeToAnchor(range, matched.el, matched.id, ignoreSelector)
    if (!candidate || !candidate.exact.trim()) {
      if (toolbarOpen) hideToolbar()
      return
    }

    const rect = getRangeAnchorRect(candidate.range)
    if (!rect) {
      if (toolbarOpen) hideToolbar()
      return
    }

    if (typeof onBeforeOpenPopover === 'function') {
      try { onBeforeOpenPopover() } catch { /* ignore */ }
    }

    pendingCandidate = candidate
    toolbarOpen = true

    const frag = document.createDocumentFragment()

    if (candidate.exact.length > 4000) {
      frag.append(el('span', 'atlas-nb-msg', '单次划词最多支持 4000 字'))
    } else {
      const overlap = findOverlappingItem(candidate, resolved)
      if (overlap) {
        // Strict non-overlap policy
        frag.append(el('span', 'atlas-nb-warn', '已有高亮，需先删除原笔记'))
        const viewBtn = el('button', 'atlas-nb-btn is-accent', '查看原笔记')
        viewBtn.type = 'button'
        viewBtn.onmousedown = e => e.preventDefault()
        viewBtn.onclick = e => {
          e.stopPropagation()
          clearBrowserSelection()
          const targetRect = getRangeAnchorRect(overlap.range) || rect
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
              // Refresh toolbar once signed in if selection still exists
              showToolbarForSelection()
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
            void handleQuickHighlight(candidate)
          }

          const memoBtn = el('button', 'atlas-nb-btn is-accent', '高亮并加备注')
          memoBtn.type = 'button'
          memoBtn.title = '黄色高亮并立即填写备注'
          memoBtn.onmousedown = e => e.preventDefault()
          memoBtn.onclick = e => {
            e.stopPropagation()
            const clonedCandidate = { ...candidate, range: candidate.range.cloneRange() }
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
        }
      }
    }

    toolbar.replaceChildren(frag)
    showTopLayer(toolbar)
    positionFloatingBox(toolbar, rect, isCoarsePointer())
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

  const onPointerUp = e => {
    if (e.target instanceof Element && e.target.closest('.atlas-notes-ui')) return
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
      if (toolbarOpen) hideToolbar()
      return
    }
    // On mobile touch browsers, pointerup fires before selection handles finish dragging
    if (isCoarsePointer()) {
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

  const onViewportChange = () => {
    if (toolbarOpen && pendingCandidate) {
      const rect = getRangeAnchorRect(pendingCandidate.range)
      if (rect) positionFloatingBox(toolbar, rect, isCoarsePointer())
      else hideToolbar()
    }
    if (popoverState) {
      let rect = popoverState.rect
      if (popoverState.mode === 'create' && popoverState.candidate?.range) {
        rect = getRangeAnchorRect(popoverState.candidate.range) || rect
      } else if (popoverState.note) {
        const res = resolved.find(r => r.note.id === popoverState.note.id)
        if (res) rect = getRangeAnchorRect(res.range) || rect
      }
      if (rect) {
        popoverState.rect = rect
        positionFloatingBox(popover, rect, isCoarsePointer())
      }
    }
  }

  document.addEventListener('pointerup', onPointerUp)
  document.addEventListener('keyup', onKeyUp)
  document.addEventListener('selectionchange', onSelectionChange)
  document.addEventListener('click', onDocumentClickCapture, true)
  document.addEventListener('keydown', onKeyDown)
  window.addEventListener('scroll', onViewportChange, { passive: true })
  window.addEventListener('resize', onViewportChange, { passive: true })

  const unsubCloud = subscribeCloudState(st => {
    const nextUid = st.user?.uid || null
    if (nextUid !== currentUid) {
      void loadNotesForCurrentDoc(true)
    } else if (toolbarOpen) {
      showToolbarForSelection()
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
      if (mutationObserver) mutationObserver.disconnect()
      unsubCloud()
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('keyup', onKeyUp)
      document.removeEventListener('selectionchange', onSelectionChange)
      document.removeEventListener('click', onDocumentClickCapture, true)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onViewportChange)
      window.removeEventListener('resize', onViewportChange)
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
