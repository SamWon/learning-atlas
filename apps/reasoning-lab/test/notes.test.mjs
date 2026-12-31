import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_IGNORE_SELECTOR,
  MATHML_NS,
  findBestQuoteMatch,
  normalizeWhitespaceWithMap,
  rangesOverlap,
  findOverlappingItem,
  partitionRangeSegments,
  mergeMathBandRects,
  mergeInlineTextRects,
  validateNoteRecord,
  createNoteId
} from '../../../shared/notes-anchor.mjs'
import { isValidFirebaseConfig } from '../../../shared/firebase-config.mjs'
import { makeNoteScopeKey, deleteAllCloudNotes } from '../../../shared/cloud-sync.mjs'

test('W3C TextQuoteSelector locates exact phrases and disambiguates repeated text by context and fallbackOffset', () => {
  const text = '样本空间记作 Ω。设事件 A ⊆ Ω，则称事件 A 发生；若再次讨论事件 A 的概率，需检查条件。'
  const firstIdx = text.indexOf('事件 A')
  const secondIdx = text.indexOf('事件 A', firstIdx + 1)
  const thirdIdx = text.indexOf('事件 A', secondIdx + 1)
  assert.ok(firstIdx >= 0 && secondIdx > firstIdx && thirdIdx > secondIdx)

  const m1 = findBestQuoteMatch(text, '事件 A', '。设', ' ⊆ Ω', 0)
  assert.deepEqual(m1, { start: firstIdx, end: firstIdx + 4 })

  const m2 = findBestQuoteMatch(text, '事件 A', '则称', ' 发生', 0)
  assert.deepEqual(m2, { start: secondIdx, end: secondIdx + 4 })

  const m3 = findBestQuoteMatch(text, '事件 A', '讨论', ' 的概率', 0)
  assert.deepEqual(m3, { start: thirdIdx, end: thirdIdx + 4 })

  // Tie-break by fallbackOffset when context is absent
  const mTie = findBestQuoteMatch(text, '事件 A', '', '', thirdIdx)
  assert.deepEqual(mTie, { start: thirdIdx, end: thirdIdx + 4 })

  assert.equal(findBestQuoteMatch(text, '不存在的句子'), null)
})

test('whitespace-normalized fallback recovers highlights after line breaks or extra spaces change', () => {
  const updated = '贝叶斯公式\n  把先验概率   与似然函数结合起来。'
  const { norm } = normalizeWhitespaceWithMap(updated)
  assert.equal(norm, '贝叶斯公式 把先验概率 与似然函数结合起来。')

  const match = findBestQuoteMatch(updated, '贝叶斯公式 把先验概率 与似然函数')
  assert.ok(match)
  assert.equal(updated.slice(match.start, match.end), '贝叶斯公式\n  把先验概率   与似然函数')
})

test('strict non-overlap policy rejects intersecting ranges in same container and allows adjacent or separate containers', () => {
  assert.equal(rangesOverlap(0, 5, 5, 10), false)
  assert.equal(rangesOverlap(5, 10, 0, 5), false)
  assert.equal(rangesOverlap(0, 6, 5, 10), true)
  assert.equal(rangesOverlap(2, 4, 0, 10), true)
  assert.equal(rangesOverlap(0, 10, 2, 4), true)

  const existing = [
    { note: { id: 'n1' }, containerId: 'definition', start: 10, end: 25 },
    { note: { id: 'n2' }, containerId: 'reading', start: 10, end: 25 }
  ]

  // Adjacent touches are allowed
  assert.equal(findOverlappingItem({ containerId: 'definition', start: 0, end: 10 }, existing), null)
  assert.equal(findOverlappingItem({ containerId: 'definition', start: 25, end: 35 }, existing), null)

  // Different container does not collide
  assert.equal(findOverlappingItem({ containerId: 'prereq', start: 12, end: 18 }, existing), null)

  // Partial or full overlap returns the blocking note
  assert.equal(findOverlappingItem({ containerId: 'definition', start: 20, end: 30 }, existing)?.note.id, 'n1')
  assert.equal(findOverlappingItem({ containerId: 'reading', start: 12, end: 16 }, existing)?.note.id, 'n2')
})

test('note validation, scope keys, and Firebase config validator enforce clean boundaries', () => {
  const id = createNoteId()
  assert.match(id, /^note_[a-z0-9_]+$/i)
  assert.equal(makeNoteScopeKey('reasoning-lab', 'prob-01'), 'reasoning-lab::prob-01')
  assert.equal(typeof deleteAllCloudNotes, 'function')

  assert.equal(validateNoteRecord({
    id,
    appId: 'reasoning-lab',
    docId: 'prob-01',
    exact: '条件概率定义',
    note: '注意分母 P(B) > 0'
  }), true)
  assert.equal(validateNoteRecord({ id, appId: 'reasoning-lab', docId: 'prob-01', exact: '   ', note: '' }), false)
  assert.equal(validateNoteRecord({ id, appId: '', docId: 'prob-01', exact: 'abc', note: '' }), false)

  assert.equal(isValidFirebaseConfig({}), false)
  assert.equal(isValidFirebaseConfig({
    apiKey: 'AIzaSyDummyPublicKey12345',
    authDomain: 'my-atlas.firebaseapp.com',
    projectId: 'my-atlas',
    appId: '1:123456:web:abcdef'
  }), true)
})

test('shared cloud & notes modules exist and contain no banned management-only tokens', () => {
  const banned = /api\.github\.com|api\.openai\.com|generativelanguage\.googleapis\.com|\/api\/save-|github_pat_|生成 Prompt|自动同步回 GitHub|OPENAI_API_KEY|GEMINI_API_KEY/
  for (const file of [
    'firebase-config.mjs',
    'cloud-sync.mjs',
    'cloud-ui.mjs',
    'notes-anchor.mjs',
    'notes-engine.mjs',
    'notes.css',
    'layout.css'
  ]) {
    const src = readFileSync(new URL('../../../shared/' + file, import.meta.url), 'utf8')
    assert.ok(src.length > 100, `Shared file unexpectedly empty: ${file}`)
    assert.ok(!banned.test(src), `Banned token found in shared/${file}`)
  }

  const layoutSrc = readFileSync(new URL('../../../shared/layout.css', import.meta.url), 'utf8')
  assert.ok(layoutSrc.includes('--atlas-page-gutter') && layoutSrc.includes('.atlas-shell'))

  const assembleSrc = readFileSync(new URL('../../../scripts/assemble.mjs', import.meta.url), 'utf8')
  for (const file of ['firebase-config.mjs', 'cloud-sync.mjs', 'cloud-ui.mjs', 'notes-anchor.mjs', 'notes-engine.mjs', 'notes.css', 'layout.css']) {
    assert.ok(assembleSrc.includes(file), `scripts/assemble.mjs must copy shared/${file}`)
  }
})

test('partitionRangeSegments separates HTML prose runs from MathML and WebKit flex overlay slices', () => {
  assert.ok(DEFAULT_IGNORE_SELECTOR.includes('.atlas-note-overlay'))
  assert.ok(DEFAULT_IGNORE_SELECTOR.includes('[data-notes-ignore]'))

  const makeEl = (tag, parentElement = null, namespaceURI = 'http://www.w3.org/1999/xhtml') => ({
    nodeType: 1,
    localName: tag,
    tagName: tag.toUpperCase(),
    namespaceURI,
    parentElement
  })
  const makeText = (val, parentElement) => ({ nodeType: 3, nodeValue: val, parentElement })

  const p = makeEl('p')
  const math1 = makeEl('math', p, MATHML_NS)
  const mrow1 = makeEl('mrow', math1, MATHML_NS)
  const miP = makeEl('mi', mrow1, MATHML_NS)
  const moL = makeEl('mo', mrow1, MATHML_NS)
  const miA = makeEl('mi', mrow1, MATHML_NS)
  const moR = makeEl('mo', mrow1, MATHML_NS)
  const flexTitle = makeEl('div', p)

  const t1 = makeText('若事件 ', p) // 0..4
  const m1 = makeText('P', miP) // 4..5
  const m2 = makeText('(', moL) // 5..6
  const m3 = makeText('A', miA) // 6..7
  const m4 = makeText(')', moR) // 7..8
  const t2 = makeText(' 满足条件', p) // 8..13
  const f1 = makeText('定理一', flexTitle) // 13..16

  const segments = [
    { node: t1, start: 0, end: 4 },
    { node: m1, start: 4, end: 5 },
    { node: m2, start: 5, end: 6 },
    { node: m3, start: 6, end: 7 },
    { node: m4, start: 7, end: 8 },
    { node: t2, start: 8, end: 13 },
    { node: f1, start: 13, end: 16 }
  ]

  // Select from "事件 P(A) 满足" plus partial "定理" inside flexTitle
  const part = partitionRangeSegments(segments, 1, 15, node => {
    if (node.parentElement === flexTitle) return 'overlay'
    if (node.parentElement?.namespaceURI === MATHML_NS) return { kind: 'math', mathEl: math1 }
    return 'text'
  })

  // HTML prose must be split into two separate runs so CSS.highlights never enters <math>
  assert.equal(part.textRuns.length, 2)
  assert.deepEqual(
    part.textRuns.map(r => [r.start, r.end, r.startOffset, r.endOffset]),
    [
      [1, 4, 1, 4],
      [8, 13, 0, 5]
    ]
  )

  // MathML slices grouped under math1, including stretchy '(' and ')' tokens
  assert.equal(part.mathGroups.length, 1)
  assert.equal(part.mathGroups[0].mathEl, math1)
  assert.equal(part.mathGroups[0].slices.length, 4)
  assert.ok(part.mathGroups[0].slices.every(s => s.fullNode))

  // Flex-direct text slice separated into overlaySlices with exact partial local offsets
  assert.equal(part.overlaySlices.length, 1)
  assert.equal(part.overlaySlices[0].localStart, 0)
  assert.equal(part.overlaySlices[0].localEnd, 2)
  assert.equal(part.overlaySlices[0].fullNode, false)
})

test('mergeMathBandRects produces one smooth band across tokens, parens, and fractions while splitting mtable rows and wrapped lines', () => {
  // 1. Display equation P(A ∪ B) = P(A) + P(B) - P(A ∩ B) with inter-token spacing & tall parens
  const eqRects = [
    { left: 200, top: 102, right: 212, bottom: 120 }, // P
    { left: 214, top: 96, right: 222, bottom: 126 }, // stretchy (
    { left: 224, top: 102, right: 236, bottom: 120 }, // A
    { left: 242, top: 103, right: 254, bottom: 119 }, // ∪ (lspace/rspace gap)
    { left: 260, top: 102, right: 272, bottom: 120 }, // B
    { left: 274, top: 96, right: 282, bottom: 126 } // stretchy )
  ]
  const eqBands = mergeMathBandRects(eqRects, { padX: 3, padY: 2 })
  assert.equal(eqBands.length, 1)
  assert.deepEqual(eqBands[0], { left: 197, top: 94, right: 285, bottom: 128 })

  // 2. Stacked fraction (narrow numerator above wide denominator) stays unified
  const fracGroup = { tag: 'mfrac' }
  const fracBands = mergeMathBandRects([
    { left: 150, top: 100, right: 162, bottom: 114, stackGroup: fracGroup }, // numerator: 1
    { left: 132, top: 122, right: 180, bottom: 136, stackGroup: fracGroup } // denominator: n + 1
  ], { padX: 2, padY: 1 })
  assert.equal(fracBands.length, 1)
  assert.deepEqual(fracBands[0], { left: 130, top: 99, right: 182, bottom: 137 })

  // 3. Multi-row <mtable> keeps distinct <mtr> rows separate
  const row1 = { tag: 'mtr', id: 1 }
  const row2 = { tag: 'mtr', id: 2 }
  const tableBands = mergeMathBandRects([
    { left: 100, top: 100, right: 180, bottom: 120, rowKey: row1 },
    { left: 100, top: 128, right: 210, bottom: 148, rowKey: row2 }
  ], { padX: 2, padY: 1 })
  assert.equal(tableBands.length, 2)
  assert.deepEqual(tableBands[0], { left: 98, top: 99, right: 182, bottom: 121 })
  assert.deepEqual(tableBands[1], { left: 98, top: 127, right: 212, bottom: 149 })

  // 4. Genuine wrapped inline math splits into 2 clean bands
  const wrapBands = mergeMathBandRects([
    { left: 420, top: 100, right: 480, bottom: 118 },
    { left: 486, top: 100, right: 560, bottom: 118 },
    { left: 40, top: 126, right: 120, bottom: 144 },
    { left: 126, top: 126, right: 180, bottom: 144 }
  ], { padX: 1, padY: 1 })
  assert.equal(wrapBands.length, 2)
  assert.deepEqual(wrapBands[0], { left: 419, top: 99, right: 561, bottom: 119 })
  assert.deepEqual(wrapBands[1], { left: 39, top: 125, right: 181, bottom: 145 })
})

test('mergeInlineTextRects combines adjacent same-line rects and preserves line breaks', () => {
  const bands = mergeInlineTextRects([
    { left: 20, top: 10, right: 80, bottom: 28 },
    { left: 82, top: 10, right: 150, bottom: 28 },
    { left: 20, top: 36, right: 110, bottom: 54 }
  ], { padX: 1, padY: 0.5 })
  assert.equal(bands.length, 2)
  assert.deepEqual(bands[0], { left: 19, top: 9.5, right: 151, bottom: 28.5 })
  assert.deepEqual(bands[1], { left: 19, top: 35.5, right: 111, bottom: 54.5 })
})
