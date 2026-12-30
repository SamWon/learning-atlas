// Learning Atlas — Pure W3C TextQuoteSelector Anchoring & Non-Overlap Engine
// Zero DOM mutation, zero external dependencies, 100% testable in Node.js.

export const DEFAULT_IGNORE_SELECTOR = [
  'script',
  'style',
  'noscript',
  'template',
  'input',
  'textarea',
  'select',
  'button',
  'svg',
  'canvas',
  'dialog',
  '.atlas-notes-ui',
  '.atlas-cloud-dialog',
  '.sym-popover',
  '[data-notes-ignore]'
].join(', ')

export const CONTEXT_WINDOW = 32

export function createNoteId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return 'note_' + crypto.randomUUID().replaceAll('-', '')
  }
  return 'note_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10)
}

/**
 * Collapse consecutive whitespace into single spaces while preserving a mapping
 * from each normalized character index back to [origStart, origEnd) in `str`.
 */
export function normalizeWhitespaceWithMap(str) {
  let norm = ''
  const startMap = []
  const endMap = []
  let i = 0
  while (i < str.length) {
    if (/\s/.test(str[i])) {
      const wsStart = i
      while (i < str.length && /\s/.test(str[i])) i++
      norm += ' '
      startMap.push(wsStart)
      endMap.push(i)
    } else {
      norm += str[i]
      startMap.push(i)
      endMap.push(i + 1)
      i++
    }
  }
  return { norm, startMap, endMap }
}

function scoreContext(fullText, start, end, prefix, suffix) {
  let score = 0
  if (prefix) {
    const maxP = Math.min(prefix.length, start)
    for (let k = 1; k <= maxP; k++) {
      if (fullText[start - k] === prefix[prefix.length - k]) score++
      else break
    }
  }
  if (suffix) {
    const maxS = Math.min(suffix.length, fullText.length - end)
    for (let k = 0; k < maxS; k++) {
      if (fullText[end + k] === suffix[k]) score++
      else break
    }
  }
  return score
}

/**
 * Locate the best matching [start, end) span for a W3C TextQuoteSelector
 * (`exact`, `prefix`, `suffix`, `fallbackOffset`) inside `fullText`.
 * Falls back to whitespace-normalized matching if exact substring isn't found.
 */
export function findBestQuoteMatch(fullText, exact, prefix = '', suffix = '', fallbackOffset = 0) {
  if (typeof fullText !== 'string' || typeof exact !== 'string' || !exact.length) {
    return null
  }

  const candidates = []
  let pos = 0
  while (pos <= fullText.length - exact.length) {
    const idx = fullText.indexOf(exact, pos)
    if (idx === -1) break
    candidates.push({ start: idx, end: idx + exact.length })
    pos = idx + 1
  }

  if (!candidates.length) {
    const normExact = exact.replace(/\s+/g, ' ').trim()
    if (!normExact) return null
    const { norm, startMap, endMap } = normalizeWhitespaceWithMap(fullText)
    let nPos = 0
    while (nPos <= norm.length - normExact.length) {
      const idx = norm.indexOf(normExact, nPos)
      if (idx === -1) break
      const origStart = startMap[idx]
      const origEnd = endMap[idx + normExact.length - 1]
      if (origStart !== undefined && origEnd !== undefined && origEnd > origStart) {
        candidates.push({ start: origStart, end: origEnd })
      }
      nPos = idx + 1
    }
  }

  if (!candidates.length) return null
  if (candidates.length === 1) return candidates[0]

  const safeOffset = Number.isFinite(fallbackOffset) ? fallbackOffset : 0
  let best = candidates[0]
  let bestScore = scoreContext(fullText, best.start, best.end, prefix, suffix)
  let bestDist = Math.abs(best.start - safeOffset)

  for (let i = 1; i < candidates.length; i++) {
    const c = candidates[i]
    const sc = scoreContext(fullText, c.start, c.end, prefix, suffix)
    const dist = Math.abs(c.start - safeOffset)
    if (sc > bestScore || (sc === bestScore && dist < bestDist)) {
      best = c
      bestScore = sc
      bestDist = dist
    }
  }
  return best
}

/**
 * Half-open interval overlap check: [aStart, aEnd) intersects [bStart, bEnd).
 */
export function rangesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd
}

/**
 * Strict non-overlap policy: returns the first resolved highlight entry that
 * overlaps `candidate` inside the same container, or null if clear.
 */
export function findOverlappingItem(candidate, resolvedItems) {
  if (!candidate || !Array.isArray(resolvedItems)) return null
  for (const item of resolvedItems) {
    if (!item || item.containerId !== candidate.containerId) continue
    if (rangesOverlap(candidate.start, candidate.end, item.start, item.end)) {
      return item
    }
  }
  return null
}

/**
 * Collect eligible DOM Text nodes inside `root`, skipping interactive/ignored subtrees.
 */
export function collectTextNodes(root, ignoreSelector = DEFAULT_IGNORE_SELECTOR) {
  if (!root || typeof document === 'undefined') return []
  const nodes = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || node.nodeValue.length === 0) return NodeFilter.FILTER_REJECT
      const parent = node.parentElement
      if (!parent) return NodeFilter.FILTER_REJECT
      if (parent.closest('[hidden]')) return NodeFilter.FILTER_REJECT
      if (ignoreSelector && parent.closest(ignoreSelector)) return NodeFilter.FILTER_REJECT
      return NodeFilter.FILTER_ACCEPT
    }
  })
  let cur
  while ((cur = walker.nextNode())) {
    nodes.push(cur)
  }
  return nodes
}

export function flattenTextNodes(nodes) {
  let fullText = ''
  const segments = []
  for (const node of nodes) {
    const val = node.nodeValue || ''
    if (!val.length) continue
    const start = fullText.length
    fullText += val
    segments.push({ node, start, end: fullText.length })
  }
  return { fullText, segments }
}

export function offsetsToRange(segments, start, end) {
  if (!segments.length || end <= start) return null
  let startSeg = null
  let endSeg = null
  for (const seg of segments) {
    if (!startSeg && start >= seg.start && start < seg.end) {
      startSeg = seg
    }
    if (end > seg.start && end <= seg.end) {
      endSeg = seg
      break
    }
  }
  if (!startSeg || !endSeg) return null
  const range = document.createRange()
  range.setStart(startSeg.node, start - startSeg.start)
  range.setEnd(endSeg.node, end - endSeg.start)
  return range
}

/**
 * Map a live DOM Range to exact flattened character offsets inside `container`.
 * Handles cross-node selections, MathML, `.sym-ref` spans, and triple-click element boundaries.
 */
export function rangeToOffsets(range, container, ignoreSelector = DEFAULT_IGNORE_SELECTOR) {
  if (!range || range.collapsed || !container) return null
  const nodes = collectTextNodes(container, ignoreSelector)
  if (!nodes.length) return null
  const { fullText, segments } = flattenTextNodes(nodes)

  let minStart = Infinity
  let maxEnd = -1

  for (const seg of segments) {
    const node = seg.node
    const len = node.nodeValue.length
    let cmpStart
    let cmpEnd
    try {
      cmpStart = range.comparePoint(node, 0)
      cmpEnd = range.comparePoint(node, len)
    } catch {
      continue
    }
    if (cmpEnd < 0 || cmpStart > 0) continue

    const localStart = node === range.startContainer ? range.startOffset : 0
    const localEnd = node === range.endContainer ? range.endOffset : len
    if (localEnd <= localStart) continue

    const absStart = seg.start + localStart
    const absEnd = seg.start + localEnd
    if (absStart < minStart) minStart = absStart
    if (absEnd > maxEnd) maxEnd = absEnd
  }

  if (!Number.isFinite(minStart) || maxEnd <= minStart) return null
  return { fullText, segments, start: minStart, end: maxEnd }
}

/**
 * Serialize a user's DOM selection Range into a W3C TextQuoteSelector anchor.
 */
export function serializeRangeToAnchor(range, container, containerId, ignoreSelector = DEFAULT_IGNORE_SELECTOR) {
  const mapped = rangeToOffsets(range, container, ignoreSelector)
  if (!mapped) return null

  const { fullText, segments } = mapped
  let { start, end } = mapped

  // Trim stray leading/trailing whitespace without mutating offsets
  while (start < end && /\s/.test(fullText[start])) start++
  while (end > start && /\s/.test(fullText[end - 1])) end--
  if (end <= start) return null

  const exact = fullText.slice(start, end)
  const prefix = fullText.slice(Math.max(0, start - CONTEXT_WINDOW), start)
  const suffix = fullText.slice(end, Math.min(fullText.length, end + CONTEXT_WINDOW))
  const trimmedRange = offsetsToRange(segments, start, end)

  return {
    containerId: String(containerId),
    exact,
    prefix,
    suffix,
    fallbackOffset: start,
    start,
    end,
    range: trimmedRange || range.cloneRange()
  }
}

/**
 * Resolve a stored note anchor back to a live DOM Range inside `container`.
 */
export function resolveNoteToRange(note, container, ignoreSelector = DEFAULT_IGNORE_SELECTOR) {
  if (!note || !container) return null
  const nodes = collectTextNodes(container, ignoreSelector)
  if (!nodes.length) return null
  const { fullText, segments } = flattenTextNodes(nodes)
  const match = findBestQuoteMatch(
    fullText,
    note.exact,
    note.prefix || '',
    note.suffix || '',
    note.fallbackOffset || 0
  )
  if (!match) return null
  const range = offsetsToRange(segments, match.start, match.end)
  if (!range) return null
  return {
    note,
    containerId: note.containerId,
    start: match.start,
    end: match.end,
    range
  }
}

export function validateNoteRecord(raw) {
  if (!raw || typeof raw !== 'object') return false
  if (typeof raw.id !== 'string' || !raw.id.trim()) return false
  if (typeof raw.appId !== 'string' || !raw.appId.trim()) return false
  if (typeof raw.docId !== 'string' || !raw.docId.trim()) return false
  if (typeof raw.exact !== 'string' || !raw.exact.trim() || raw.exact.length > 5000) return false
  if (typeof raw.note !== 'string' || raw.note.length > 20000) return false
  return true
}
