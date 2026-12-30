// Pure-DOM math typography & interactive symbol helper (strict CSP safe, zero innerHTML).
// Formats raw LaTeX-style subscripts/superscripts (_{...}, ^{...}, ^(...), p_X, X_n, etc.)
// into semantic <sub>/<sup> elements and wraps known math symbols with clean interactive refs.

import { INLINE_SYMBOL_MAP, SYMBOL_BY_ID } from './content/symbols.mjs'

// Ordered longest-first regex for unambiguous inline symbol tokens + composite notations
const COMPOSITE_OR_GLYPH_RE = new RegExp(
  [
    // Composite tokens first
    'o\\(δ\\)',
    'i\\.i\\.d\\.',
    '→ᵖ',
    '→ᵈ',
    'χ²',
    '□→',
    '⊣⊢',
    '∃!',
    'H₀',
    'R²',
    ':=',
    '\\bgcd\\b',
    // Step superscript q⁽ⁿ⁾, P⁽⁰⁾ etc.
    '[A-Za-z]⁽[^⁾]+⁾',
    // Hat / bar / tilde decorated variables (combining diacritics + precomposed ŷ, ȳ)
    '(?:[A-Za-zπμpβθ]\\u0302|ŷ)',
    '(?:[A-Za-z]\\u0304|ȳ)',
    '[A-Za-z]\\u0303',
    // Complement marker Aᶜ, Ωᶜ (standalone ᶜ also matched below)
    '[A-Za-zΩ]ᶜ',
    // Mathematical script metavariables / formal language / interpretation (astral Unicode)
    '[𝒜ℬ𝒞𝒟𝒳ℒℐ]',
    // Standalone unambiguous math / stat / logic / decision glyphs
    '[Ωω∈∉⊆⊂∅∪∩⋃⋂×ℕℤℚℝ⇒⇔⟺⇐⇏∀∃¬∧∨→↔←∴⊨⊭⊢⊬⊥⊤∎∑∏↦≈≠≤≥±∓∝∞∫∬∂δελμσΦρτΘθπαβηΔΓχ≻≽≺∼∣~ᶜ≡≢⇎↑⋀⇝⇄≪≫∖□◇]'
  ].join('|'),
  'gu'
)

const SUB_BASE_CHARS = new Set(
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzπσμαθΦχΔ∑∏⋃⋂∫∬²′0123456789)］]ŷȳ⊢≡\u0302\u0304\u0303'.split('')
)

const MATH_WORD_SUB_BASES = new Set(['lim', 'max', 'min', 'argmax', 'argmin', 'Cov', 'Var', 'Cost', 'RMSE', 'CI', 'SE', 'EU', 'EV', 'ME', 'OR', 'RR', 'FV'])
const KNOWN_SUB_WORDS = /^(?:prev|next|adj|pct|boot|pool|sim|obs|new|max|min|test|basic|full|EDT|CDT|Pearl|Buffon|Alice|Bob|CI|CV|df)/

function resolveTokenSymId(token) {
  if (INLINE_SYMBOL_MAP[token]) return INLINE_SYMBOL_MAP[token]
  if (token.endsWith('ᶜ')) return 'complement'
  if (/^[A-Za-z]⁽[^⁾]+⁾$/u.test(token)) return 'step-super'
  if (token.endsWith('\u0302') || token === 'ŷ') return 'hat-est'
  if (token.endsWith('\u0304') || token === 'ȳ') return 'xbar'
  if (token.endsWith('\u0303')) return 'tilde-center'
  return null
}

function makeSymbolSpan(text, symId, interactive) {
  const sym = SYMBOL_BY_ID[symId]
  if (!interactive || !sym) return document.createTextNode(text)
  const span = document.createElement('span')
  span.className = 'sym-ref'
  span.setAttribute('data-sym', symId)
  span.setAttribute('tabindex', '0')
  span.setAttribute('role', 'button')
  span.setAttribute('aria-label', `${sym.glyph}（${sym.name}）：${sym.readAs}`)
  span.textContent = text
  return span
}

function appendSymbolizedText(parent, text, interactive) {
  if (!text) return
  if (!interactive) {
    parent.append(document.createTextNode(text))
    return
  }
  COMPOSITE_OR_GLYPH_RE.lastIndex = 0
  let last = 0
  let m
  while ((m = COMPOSITE_OR_GLYPH_RE.exec(text)) !== null) {
    const tok = m[0]
    const idx = m.index
    // Guard against matching '~' inside URLs or non-math contexts, and guard '×' inside '2×2' is fine
    const symId = resolveTokenSymId(tok)
    if (!symId) continue
    // If token is complement like "Aᶜ", keep base letter normal and wrap whole "Aᶜ" cleanly
    if (idx > last) parent.append(document.createTextNode(text.slice(last, idx)))
    parent.append(makeSymbolSpan(tok, symId, true))
    last = idx + tok.length
  }
  if (last < text.length) parent.append(document.createTextNode(text.slice(last)))
}

function findMatchingDelim(str, startIdx, openCh, closeCh) {
  let depth = 0
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === openCh) depth++
    else if (str[i] === closeCh) {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

function getPrecedingAsciiWord(str, idx) {
  let start = idx
  while (start > 0 && /[A-Za-z]/.test(str[start - 1])) start--
  return str.slice(start, idx)
}

function readSimpleSubscript(str, startIdx, baseIdx) {
  // Prevent mangling dataset snake_case column names like head_l, total_l, cond_new, loans_full_schema
  const wordBefore = getPrecedingAsciiWord(str, baseIdx)
  if (wordBefore.length >= 2 && !MATH_WORD_SUB_BASES.has(wordBefore)) return ''

  const rest = str.slice(startIdx)
  const zhMatch = /^[\u4e00-\u9fff]{1,3}/.exec(rest)
  if (zhMatch) return zhMatch[0]
  const wordSub = KNOWN_SUB_WORDS.exec(rest)
  if (wordSub) {
    const after = rest[wordSub[0].length] || ''
    if (!/[A-Za-z0-9_]/.test(after)) return wordSub[0]
  }
  const alnumMatch = /^[A-Za-z0-9τθΘωαβγδλμσπρϕΦη]{1,2}/.exec(rest)
  if (alnumMatch) {
    const after = rest[alnumMatch[0].length] || ''
    if (after === '_') return ''
    if (/[a-z]/.test(after) && !/^[A-Z]$/.test(alnumMatch[0])) return ''
    return alnumMatch[0]
  }
  return ''
}

function readSimpleSuperscript(str, startIdx) {
  const rest = str.slice(startIdx)
  const m = /^(?:∞|−[A-Za-z0-9αβγδεηθλμνπρστφχψω]+|[A-Za-z0-9αβγδεηθλμνπρστφχψω]+)/.exec(rest)
  if (!m) return ''
  if (m[0].length > 3) return ''
  return m[0]
}

// Parse plain math text into a DocumentFragment with semantic <sub>/<sup> and interactive symbol refs.
export function renderMathText(text, opts = {}) {
  const { interactive = true } = opts
  const frag = document.createDocumentFragment()
  if (text === undefined || text === null) return frag
  const str = String(text)

  let buf = ''
  const flush = () => {
    if (buf) {
      appendSymbolizedText(frag, buf, interactive)
      buf = ''
    }
  }

  let i = 0
  while (i < str.length) {
    const ch = str[i]

    // Indicator function pattern: 1_{...}
    if (ch === '1' && str[i + 1] === '_' && str[i + 2] === '{') {
      const prevCh = i > 0 ? str[i - 1] : ''
      if (!/[0-9A-Za-z]/.test(prevCh)) {
        const end = findMatchingDelim(str, i + 2, '{', '}')
        if (end !== -1) {
          flush()
          const inner = str.slice(i + 3, end)
          const wrap = interactive ? document.createElement('span') : document.createDocumentFragment()
          if (interactive) {
            const sym = SYMBOL_BY_ID['indicator']
            wrap.className = 'sym-ref'
            wrap.setAttribute('data-sym', 'indicator')
            wrap.setAttribute('tabindex', '0')
            wrap.setAttribute('role', 'button')
            wrap.setAttribute('aria-label', `${sym.glyph}（${sym.name}）：${sym.readAs}`)
          }
          wrap.append(document.createTextNode('1'))
          const sub = document.createElement('sub')
          sub.append(renderMathText(inner, { interactive: false }))
          wrap.append(sub)
          frag.append(wrap)
          i = end + 1
          continue
        }
      }
    }

    // Alternative hypothesis pattern: H_A or H_0
    if (ch === 'H' && str[i + 1] === '_' && (str[i + 2] === 'A' || str[i + 2] === '0')) {
      const prevCh = i > 0 ? str[i - 1] : ''
      const nextCh = str[i + 3] || ''
      if (!/[0-9A-Za-z]/.test(prevCh) && !/[0-9A-Za-z_]/.test(nextCh)) {
        flush()
        const wrap = interactive ? document.createElement('span') : document.createDocumentFragment()
        if (interactive) {
          const sym = SYMBOL_BY_ID['null-hyp']
          wrap.className = 'sym-ref'
          wrap.setAttribute('data-sym', 'null-hyp')
          wrap.setAttribute('tabindex', '0')
          wrap.setAttribute('role', 'button')
          wrap.setAttribute('aria-label', `${sym.glyph}（${sym.name}）：${sym.readAs}`)
        }
        wrap.append(document.createTextNode('H'))
        const sub = document.createElement('sub')
        sub.textContent = str[i + 2]
        wrap.append(sub)
        frag.append(wrap)
        i += 3
        continue
      }
    }

    // Subscript '_'
    if (ch === '_' && i > 0) {
      const prev = str[i - 1]
      const canSub = SUB_BASE_CHARS.has(prev)
      if (canSub) {
        if (str[i + 1] === '{') {
          const end = findMatchingDelim(str, i + 1, '{', '}')
          if (end !== -1) {
            flush()
            const sub = document.createElement('sub')
            sub.append(renderMathText(str.slice(i + 2, end), { interactive }))
            frag.append(sub)
            i = end + 1
            continue
          }
        } else {
          const simple = readSimpleSubscript(str, i + 1, i)
          if (simple) {
            flush()
            const sub = document.createElement('sub')
            sub.append(renderMathText(simple, { interactive }))
            frag.append(sub)
            i += 1 + simple.length
            continue
          }
        }
      }
    }

    // Superscript '^'
    if (ch === '^' && i > 0) {
      if (str[i + 1] === '{') {
        const end = findMatchingDelim(str, i + 1, '{', '}')
        if (end !== -1) {
          flush()
          const sup = document.createElement('sup')
          sup.append(renderMathText(str.slice(i + 2, end), { interactive }))
          frag.append(sup)
          i = end + 1
          continue
        }
      } else if (str[i + 1] === '(') {
        const end = findMatchingDelim(str, i + 1, '(', ')')
        if (end !== -1) {
          flush()
          const sup = document.createElement('sup')
          sup.append(renderMathText(str.slice(i + 2, end), { interactive }))
          frag.append(sup)
          i = end + 1
          continue
        }
      } else {
        const simple = readSimpleSuperscript(str, i + 1)
        if (simple) {
          flush()
          const sup = document.createElement('sup')
          sup.append(renderMathText(simple, { interactive }))
          frag.append(sup)
          i += 1 + simple.length
          continue
        }
      }
    }

    buf += ch
    i++
  }

  flush()
  return frag
}

// Decorate a MathML leaf (<mo>, <mi>) if its exact symbol text maps to a glossary entry.
export function decorateMathElement(el, rawText, overrideSymId = null) {
  if (!el || typeof rawText !== 'string') return
  const trimmed = rawText.trim()
  if (!trimmed) return
  const symId = overrideSymId || INLINE_SYMBOL_MAP[trimmed]
  if (!symId) return
  const sym = SYMBOL_BY_ID[symId]
  if (!sym) return
  el.setAttribute('data-sym', symId)
  el.classList.add('sym-ref', 'sym-ref-math')
  el.setAttribute('tabindex', '0')
  el.setAttribute('role', 'button')
  el.setAttribute('aria-label', `${sym.glyph}（${sym.name}）：${sym.readAs}`)
}

// ==================== Smart Formula & Prose Structural Line-Breaking ====================

const OPEN_BRACKETS = new Set(['(', '[', '{', '（', '【', '「', '『', '⟨'])
const CLOSE_BRACKETS = new Set([')', ']', '}', '）', '】', '」', '』', '⟩'])
const RELATION_OP_RE = /[=≤≥≈≠≡≢⇒⇔⟺⊢⊬⊨⊭⊣∝]/
const MATH_MARKER_RE = /[=≤≥≈≠≡≢⇒⇔⟺⊢⊬⊨⊭⊣∈∉⊆⊂∅∪∩⋃⋂∑∫∬∏∀∃¬∧∨→↔~∝√]|\d+\/\d+|[A-Za-z]\^|[A-Za-z]_[A-Za-z0-9{]/
const BINARY_OP_RE = /[+−×·÷/∑∫∬∏∪∩∧∨→↔∀∃√^]|(?<=\s)-(?=\s)/
const CIRCLED_NUM_RE = /[①②③④⑤⑥⑦⑧⑨⑩]/

function stepBracketDepth(ch, state) {
  if (ch === '“') { state.quote++; return }
  if (ch === '”') { state.quote = Math.max(0, state.quote - 1); return }
  if (ch === '"' || ch === '`') { state.asciiQuote = !state.asciiQuote; return }
  if (OPEN_BRACKETS.has(ch)) state.depth++
  else if (CLOSE_BRACKETS.has(ch)) state.depth = Math.max(0, state.depth - 1)
}

function isTopLevel(state) {
  return state.depth === 0 && state.quote === 0 && !state.asciiQuote
}

function findTopLevelMatches(str, testFn) {
  const hits = []
  const st = { depth: 0, quote: 0, asciiQuote: false }
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]
    if (isTopLevel(st)) {
      const len = testFn(str, i)
      if (len > 0) {
        hits.push({ index: i, length: len })
        i += len - 1
        continue
      }
    }
    stepBracketDepth(ch, st)
  }
  return hits
}

function looksLikeStatement(s) {
  const t = s.trim()
  if (!t) return false
  return RELATION_OP_RE.test(t) || /[~∀∃]/.test(t) || /\b(?:P|E|Var|SD|Cov|SE|EU|EV|CI)\s*[([\[]/.test(t)
}

// Split multi-formula display strings (e.g. `A = B ｜ C = D`, `① ... ② ...`, `\n`) into display lines.
export function splitFormulaLines(raw) {
  if (raw === undefined || raw === null) return { isList: false, items: [] }
  const str = String(raw).trim()
  if (!str) return { isList: false, items: [] }

  // 1. Split explicit newlines first
  const rawLines = str.split(/\r?\n/).map(s => s.trim()).filter(Boolean)

  // Check whether this formula block is a numbered axiom/condition list (① ... ② ...)
  const joinedForCheck = rawLines.join(' ')
  const circledHits = findTopLevelMatches(joinedForCheck, (s, i) => (CIRCLED_NUM_RE.test(s[i]) ? 1 : 0))
  const isNumberedList = circledHits.length >= 2 && joinedForCheck.includes('①') && joinedForCheck.includes('②')

  const expanded = []
  for (const line of rawLines) {
    if (isNumberedList) {
      const cHits = findTopLevelMatches(line, (s, i) => (CIRCLED_NUM_RE.test(s[i]) ? 1 : 0))
      if (cHits.length > 0) {
        if (cHits[0].index > 0) {
          const lead = line.slice(0, cHits[0].index).trim()
          if (lead) expanded.push({ text: lead, kind: 'lead' })
        }
        for (let k = 0; k < cHits.length; k++) {
          const start = cHits[k].index
          const end = k + 1 < cHits.length ? cHits[k + 1].index : line.length
          const seg = line.slice(start, end).trim()
          if (seg) expanded.push({ text: seg, kind: 'item' })
        }
        continue
      }
    }

    // 2. Split on top-level formula separators: `｜`, `　|　`, spaced ` | ` between formulas, or wide comma `,　` / `,  `
    const sepHits = findTopLevelMatches(line, (s, i) => {
      if (s[i] === '｜') return 1
      if (s[i] === '|' && i > 0 && i < s.length - 1) {
        const prev = s[i - 1], next = s[i + 1]
        if (prev === '　' && next === '　') return 1
        if (prev === ' ' && next === ' ') {
          const left = s.slice(0, i)
          const right = s.slice(i + 1)
          if (looksLikeStatement(left) && looksLikeStatement(right)) return 1
        }
      }
      if ((s[i] === ',' || s[i] === '，') && (s[i + 1] === '　' || (s[i + 1] === ' ' && s[i + 2] === ' '))) {
        const left = s.slice(0, i)
        const right = s.slice(i + 1)
        if (RELATION_OP_RE.test(left) && RELATION_OP_RE.test(right)) return 1
      }
      return 0
    })

    let parts
    if (sepHits.length > 0) {
      parts = []
      let prev = 0
      for (const h of sepHits) {
        const part = line.slice(prev, h.index).trim()
        if (part) parts.push(part)
        prev = h.index + h.length
      }
      const tail = line.slice(prev).trim()
      if (tail) parts.push(tail)
    } else {
      parts = [line]
    }

    // 3. Break long ideographic-spaced implication chains (`　⇒　` / `　⇔　`) onto continuation lines
    for (const part of parts) {
      if (part.length > 48) {
        const arrowHits = findTopLevelMatches(part, (s, i) => {
          if ((s[i] === '⇒' || s[i] === '⇔') && s[i - 1] === '　' && s[i + 1] === '　') return 1
          return 0
        })
        if (arrowHits.length > 0) {
          let prev = 0
          for (const h of arrowHits) {
            const left = part.slice(prev, h.index).trim()
            if (left) expanded.push({ text: left, kind: prev === 0 ? 'eq' : 'step' })
            prev = h.index
          }
          const right = part.slice(prev).trim()
          if (right) expanded.push({ text: right, kind: 'step' })
          continue
        }
      }

      // 4. Separate trailing wide-spaced parenthetical/explanatory note (e.g. `　（当 b = 1 时…）` or `,   其中…`)
      if (part.length > 46) {
        const noteMatch = /^(.*?)(?:　|[ ]{2,}|,\s{2,})((?:（[^）]+）|其中\s*.+))$/.exec(part)
        if (noteMatch && noteMatch[1].trim().length >= 14) {
          expanded.push({ text: noteMatch[1].trim(), kind: 'eq' })
          expanded.push({ text: noteMatch[2].trim(), kind: 'note' })
          continue
        }
      }

      expanded.push({ text: part, kind: 'eq' })
    }
  }

  return { isList: isNumberedList, items: expanded }
}

// Render a standalone display formula box with automatic multi-line stacking.
export function renderFormulaBlock(text, opts = {}) {
  const { interactive = true } = opts
  const { isList, items } = splitFormulaLines(text)
  const frag = document.createDocumentFragment()
  if (!items.length) return frag

  const stack = document.createElement('div')
  stack.className = isList ? 'formula-stack formula-stack-list' : 'formula-stack'
  for (const item of items) {
    const lineEl = document.createElement('div')
    lineEl.className =
      item.kind === 'note' ? 'formula-note-line'
        : item.kind === 'step' ? 'formula-line formula-line-step'
          : item.kind === 'item' ? 'formula-line formula-line-item'
            : item.kind === 'lead' ? 'formula-line formula-line-lead'
              : 'formula-line'
    lineEl.append(renderMathText(item.text, { interactive }))
    stack.append(lineEl)
  }
  frag.append(stack)
  return frag
}

// Detect displayable long equations or multi-step derivation chains inside a single prose clause.
// Preserves 100% of characters in exact reading order (zero dropped text) for W3C highlight stability.
// Covers ASCII, Greek, Latin-1 superscripts (¹²³), Unicode sub/superscripts & modifier letters, math operators.
const MATH_SPAN_CHAR_RE = /[A-Za-z0-9α-ωΑ-Ω¹²³⁰-⁹₀-₉⁺⁻⁼⁽⁾₊₋₌₍₎ⁿⁱₐ-ₜᵢⱼₖₙₘₓᵃ-ᶻᴬ-ᵂʰʲʳʷʸˡˢˣᶜ′″ˆ¯˜\u0302\u0304\u0303ŷȳ𝒜ℬ𝒞𝒟𝒳ℒℐ+\-−*/=<>≤≥≈≠≡≢±∓×·÷^_⇒⇔⟺⇐→↔←⊢⊬⊨⊭⊣∈∉⊆⊂∅∪∩⋃⋂∑∏∫∬∂√∞∝~∣|!:.,;%()[\]{}⟨⟩\\⋯…□◇ 　]/
const BAD_EQ_START_RE = /^[=≤≥≈≠≡≢⇒⇔⟺+×·÷/,.:;!)\]}]/

function consumeBalanced(str, start, openCh, closeCh) {
  let depth = 0
  for (let i = start; i < str.length; i++) {
    if (str[i] === openCh) depth++
    else if (str[i] === closeCh) {
      depth--
      if (depth === 0) return i + 1
    }
  }
  return -1
}

export function extractInlineFormulaSegments(clause) {
  if (!clause || clause.length < 24 || !RELATION_OP_RE.test(clause)) {
    return [{ kind: 'text', text: clause }]
  }

  // Scan top-level (depth 0, outside Chinese parens & quotes) contiguous math spans
  const candidates = []
  const st = { depth: 0, quote: 0, asciiQuote: false }
  let i = 0
  while (i < clause.length) {
    const ch = clause[i]
    if (!isTopLevel(st)) {
      stepBracketDepth(ch, st)
      i++
      continue
    }
    if (ch === '（' || ch === '“' || ch === '"' || ch === '`' || ch === '「') {
      stepBracketDepth(ch, st)
      i++
      continue
    }

    // Attempt to scan a math span starting at i
    if (MATH_SPAN_CHAR_RE.test(ch) && ch !== ' ' && ch !== '　' && !/[.,;:!]/.test(ch)) {
      const start = i
      let j = i
      let localDepth = 0
      while (j < clause.length) {
        const c = clause[j]
        // Stop before Chinese quotes or CJK prose outside P(...)/E[...]
        if (c === '“' || c === '”' || c === '（' || c === '）' || c === '「' || c === '」' || c === '。' || c === '；' || c === '！' || c === '？' || c === '、') {
          break
        }
        // Allow short CJK inside P(...), E[...], Var(...) or _{...}
        if ((c === '(' || c === '[' || c === '{') && j > start && /[A-Za-z_]$/.test(clause.slice(start, j))) {
          const closeMap = { '(': ')', '[': ']', '{': '}' }
          const endPos = consumeBalanced(clause, j, c, closeMap[c])
          if (endPos !== -1) {
            const inside = clause.slice(j + 1, endPos - 1)
            // Only swallow CJK-containing parens if short label like P(延误) or 1_{事件}
            if (!/[\u4e00-\u9fff]/.test(inside) || inside.length <= 12) {
              j = endPos
              continue
            }
          }
        }
        if (c === '(' || c === '[' || c === '{') localDepth++
        else if (c === ')' || c === ']' || c === '}') {
          if (localDepth === 0) break
          localDepth--
        }
        if (MATH_SPAN_CHAR_RE.test(c)) {
          j++
        } else {
          break
        }
      }

      // Trim trailing non-formula punctuation/spaces and dangling implication arrows from the candidate span
      let end = j
      while (end > start && /[\s.,;:!，、⇒⇔]/.test(clause[end - 1])) end--
      // Avoid swallowing leading prose acronyms (e.g. "CDF ", "PDF ", "PMF ") or orphaned bare numbers before ⇒
      let adjStart = start
      const leadingAcronym = /^(?:CDF|PDF|PMF|MLE|MAP|OLS|GLS|ANOVA|LLN|CLT|WLLN|SLLN|SUTVA|LATE|ATE|ATT|EVPI|EVSI|EMV|FWER|FDR|TFL|FOL|IPC)\s+/.exec(clause.slice(adjStart, end))
      if (leadingAcronym) adjStart += leadingAcronym[0].length
      const rawSpan = clause.slice(adjStart, end)
      const trimmed = rawSpan.trim()
      if (
        trimmed.length >= 24 &&
        RELATION_OP_RE.test(trimmed) &&
        !BAD_EQ_START_RE.test(trimmed) &&
        !/^\d+(?:[.,]\d+)?%?\s*[⇒⇔]/.test(trimmed)
      ) {
        // Reject plain English prose sentences that happen to have '=' inside
        const englishWords = (trimmed.match(/\b[A-Za-z]{4,}\b/g) || [])
          .filter(w => !/^(?:Uniform|Bern|Bin|Geom|Poisson|Normal|Exp|Beta|Erlang|Gamma|Var|Cov|Corr|Bias|RMSE|EVPI|EVSI|EMV|argmax|argmin|max|min|log|exp|sin|cos|tan|det|dim|gcd|mod|inf|sup|lim|True|False|valid|invalid|null|post|pair|paired|unpaired|pool|boot|obs|sim|adj|pct|full|basic|test|mean|mode|rank|sign|prob|odds|rate|cost|loss|risk|pay|step|next|prev|Regret)$/i.test(w))
        if (englishWords.length <= 2) {
          const chainOps = (trimmed.match(/[=≤≥≈⇒⇔⊢⊨]/g) || []).length
          const isMultiChain = chainOps >= 2 && trimmed.length >= 24
          const isLongEq = trimmed.length >= 34 && BINARY_OP_RE.test(trimmed)
          if (isMultiChain || isLongEq) {
            // Trim exact start/end indices matching trimmed text
            const leadWs = rawSpan.indexOf(trimmed)
            const sIdx = adjStart + leadWs
            const eIdx = sIdx + trimmed.length
            candidates.push({ start: sIdx, end: eIdx })
          }
        }
      }
      i = Math.max(j, i + 1)
      continue
    }

    i++
  }

  if (!candidates.length) return [{ kind: 'text', text: clause }]

  const segments = []
  let cursor = 0
  for (const c of candidates) {
    if (c.start > cursor) segments.push({ kind: 'text', text: clause.slice(cursor, c.start) })
    segments.push({ kind: 'eq', text: clause.slice(c.start, c.end) })
    cursor = c.end
  }
  if (cursor < clause.length) segments.push({ kind: 'text', text: clause.slice(cursor) })
  return segments
}

function renderInlineEqBlock(eqText, interactive, trailingPunct = '') {
  const wrap = document.createElement('span')
  wrap.className = 'inline-eq-block'

  const appendTrailing = target => {
    if (!trailingPunct) return
    const p = document.createElement('span')
    p.className = 'eq-trailing-punct'
    p.textContent = trailingPunct
    target.append(p)
  }

  // Break long multi-step arrow derivations (⇒ / ⇔) onto vertical steps while keeping all chars intact
  if (eqText.length >= 40) {
    const arrowHits = findTopLevelMatches(eqText, (s, i) => (s[i] === '⇒' || s[i] === '⇔' ? 1 : 0))
    if (arrowHits.length >= 1) {
      let prev = 0
      arrowHits.forEach((h, idx) => {
        const chunk = eqText.slice(prev, h.index)
        if (chunk) {
          const stepEl = document.createElement('span')
          stepEl.className = idx === 0 ? 'eq-chain-first' : 'eq-chain-step'
          stepEl.append(renderMathText(chunk, { interactive }))
          wrap.append(stepEl)
        }
        prev = h.index
      })
      const lastChunk = eqText.slice(prev)
      if (lastChunk) {
        const stepEl = document.createElement('span')
        stepEl.className = 'eq-chain-step'
        stepEl.append(renderMathText(lastChunk, { interactive }))
        appendTrailing(stepEl)
        wrap.append(stepEl)
      } else {
        appendTrailing(wrap)
      }
      return wrap
    }
  }

  wrap.append(renderMathText(eqText, { interactive }))
  appendTrailing(wrap)
  return wrap
}

const TRAILING_PUNCT_RE = /^([。，；！？.,;!])([\s\S]*)$/

function appendClauseWithInlineEqs(parent, clause, interactive) {
  const segs = extractInlineFormulaSegments(clause)
  const nonEmptyText = segs.filter(s => s.kind === 'text' && s.text.replace(/[\s。；，！？.!?,;：:]/g, '').length > 0)
  if (segs.length === 1 && segs[0].kind === 'text') {
    parent.append(renderMathText(clause, { interactive }))
    return
  }
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i]
    if (seg.kind === 'eq' && (nonEmptyText.length > 0 || seg.text.includes('⇒') || seg.text.includes('⇔'))) {
      // Pull a single immediately-following punctuation mark (。，；！) into the eq block end to avoid orphaned punctuation lines
      let trailingPunct = ''
      const next = segs[i + 1]
      if (next && next.kind === 'text') {
        const m = TRAILING_PUNCT_RE.exec(next.text)
        if (m) {
          trailingPunct = m[1]
          segs[i + 1] = { kind: 'text', text: m[2] }
        }
      }
      parent.append(renderInlineEqBlock(seg.text, interactive, trailingPunct))
    } else if (seg.text) {
      parent.append(renderMathText(seg.text, { interactive }))
    }
  }
}

// Split a single paragraph into structured visual blocks/lines without losing any characters:
// 1) Numbered clauses: ① ... ② ... ③ ... , （a）...（b）... , (⇒)...(⇐)...
// 2) Formula-dense semicolon clauses: ...；...；...
// 3) Long standalone equations & multi-step ⇒ / ⇔ derivations inside prose
export function splitProseIntoLines(text) {
  if (!text) return []
  const str = String(text)
  const rawLines = str.split(/\r?\n/)
  const blocks = []

  for (const rawLine of rawLines) {
    if (!rawLine) continue

    // Check ① ② ③ top-level enumeration (include short immediate prefix like "对①" / "对②")
    const rawCircledHits = findTopLevelMatches(rawLine, (s, i) => (CIRCLED_NUM_RE.test(s[i]) ? 1 : 0))
    if (rawCircledHits.length >= 2 && rawLine.includes('①') && rawLine.includes('②')) {
      const circledStarts = rawCircledHits.map(h => {
        if (h.index >= 1 && rawLine[h.index - 1] === '对') {
          const before = h.index >= 2 ? rawLine[h.index - 2] : ''
          if (!before || /[。；：，！？\s]/.test(before)) return h.index - 1
        }
        return h.index
      })
      if (circledStarts[0] > 0) {
        blocks.push({ kind: 'lead', text: rawLine.slice(0, circledStarts[0]) })
      }
      for (let k = 0; k < circledStarts.length; k++) {
        const start = circledStarts[k]
        const end = k + 1 < circledStarts.length ? circledStarts[k + 1] : rawLine.length
        const seg = rawLine.slice(start, end)
        // Check if last item has trailing summary sentence after a top-level '。'
        if (k === circledStarts.length - 1) {
          const stopHits = findTopLevelMatches(seg, (s, i) => (s[i] === '。' ? 1 : 0))
          if (stopHits.length > 0) {
            const firstStop = stopHits[0].index + 1
            const tail = seg.slice(firstStop)
            if (tail.trim().length >= 10) {
              blocks.push({ kind: 'item', text: seg.slice(0, firstStop) })
              blocks.push({ kind: 'tail', text: tail })
              continue
            }
          }
        }
        blocks.push({ kind: 'item', text: seg })
      }
      continue
    }

    // Check （a）...（b）... sub-parts at top level
    const alphaHits = findTopLevelMatches(rawLine, (s, i) => {
      if (s[i] === '（' && /^[a-f]$/.test(s[i + 1] || '') && s[i + 2] === '）') return 3
      return 0
    })
    if (alphaHits.length >= 2 && rawLine.includes('（a）') && rawLine.includes('（b）')) {
      if (alphaHits[0].index > 0) {
        blocks.push({ kind: 'lead', text: rawLine.slice(0, alphaHits[0].index) })
      }
      for (let k = 0; k < alphaHits.length; k++) {
        const start = alphaHits[k].index
        const end = k + 1 < alphaHits.length ? alphaHits[k + 1].index : rawLine.length
        blocks.push({ kind: 'item', text: rawLine.slice(start, end) })
      }
      continue
    }

    // Check bidirectional proof markers (⇒) and (⇐)
    const dirHits = findTopLevelMatches(rawLine, (s, i) => {
      if (s[i] === '(' && (s[i + 1] === '⇒' || s[i + 1] === '⇐') && s[i + 2] === ')') return 3
      return 0
    })
    if (dirHits.length >= 2) {
      if (dirHits[0].index > 0) {
        blocks.push({ kind: 'lead', text: rawLine.slice(0, dirHits[0].index) })
      }
      for (let k = 0; k < dirHits.length; k++) {
        const start = dirHits[k].index
        const end = k + 1 < dirHits.length ? dirHits[k + 1].index : rawLine.length
        blocks.push({ kind: 'item', text: rawLine.slice(start, end) })
      }
      continue
    }

    // Check formula-dense top-level semicolons (`；`)
    const semiHits = findTopLevelMatches(rawLine, (s, i) => (s[i] === '；' ? 1 : 0))
    if (semiHits.length >= 1) {
      const clauses = []
      let prev = 0
      for (const h of semiHits) {
        clauses.push(rawLine.slice(prev, h.index + 1))
        prev = h.index + 1
      }
      if (prev < rawLine.length) clauses.push(rawLine.slice(prev))

      const mathClauseCount = clauses.filter(c => MATH_MARKER_RE.test(c)).length
      const hasStrongFormula = clauses.some(c => RELATION_OP_RE.test(c))
      if (mathClauseCount >= 2 || (hasStrongFormula && rawLine.length >= 80)) {
        // Optional short intro before '：' in the very first clause (e.g., "集合与基础记号（...）：...")
        const first = clauses[0]
        const colonHits = findTopLevelMatches(first, (s, i) => (s[i] === '：' ? 1 : 0))
        if (colonHits.length > 0 && colonHits[0].index <= 42 && !RELATION_OP_RE.test(first.slice(0, colonHits[0].index))) {
          const splitAt = colonHits[0].index + 1
          const restFirst = first.slice(splitAt)
          if (restFirst.trim().length >= 8) {
            blocks.push({ kind: 'lead', text: first.slice(0, splitAt) })
            blocks.push({ kind: 'clause', text: restFirst })
            for (let k = 1; k < clauses.length; k++) blocks.push({ kind: 'clause', text: clauses[k] })
            continue
          }
        }
        for (const c of clauses) blocks.push({ kind: 'clause', text: c })
        continue
      }
    }

    blocks.push({ kind: 'plain', text: rawLine })
  }

  return blocks
}

// Render rich math prose into structured lines/blocks while preserving every text character.
export function renderStructuredMathText(text, opts = {}) {
  const { interactive = true } = opts
  const frag = document.createDocumentFragment()
  if (text === undefined || text === null) return frag
  const str = String(text)
  if (!str) return frag

  const lines = splitProseIntoLines(str)
  if (lines.length === 1 && lines[0].kind === 'plain') {
    appendClauseWithInlineEqs(frag, lines[0].text, interactive)
    return frag
  }

  for (const line of lines) {
    const span = document.createElement('span')
    span.className =
      line.kind === 'lead' ? 'rich-line rich-lead'
        : line.kind === 'item' ? 'rich-line rich-item'
          : line.kind === 'tail' ? 'rich-line rich-tail'
            : line.kind === 'clause' ? 'rich-line rich-clause'
              : 'rich-line'
    appendClauseWithInlineEqs(span, line.text, interactive)
    frag.append(span)
  }
  return frag
}
