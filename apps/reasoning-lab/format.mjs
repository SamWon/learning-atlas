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
