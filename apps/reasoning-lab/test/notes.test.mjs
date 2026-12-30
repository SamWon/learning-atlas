import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  findBestQuoteMatch,
  normalizeWhitespaceWithMap,
  rangesOverlap,
  findOverlappingItem,
  validateNoteRecord,
  createNoteId
} from '../../../shared/notes-anchor.mjs'
import { isValidFirebaseConfig } from '../../../shared/firebase-config.mjs'
import { makeNoteScopeKey } from '../../../shared/cloud-sync.mjs'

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
    'notes.css'
  ]) {
    const src = readFileSync(new URL('../../../shared/' + file, import.meta.url), 'utf8')
    assert.ok(src.length > 100, `Shared file unexpectedly empty: ${file}`)
    assert.ok(!banned.test(src), `Banned token found in shared/${file}`)
  }

  const assembleSrc = readFileSync(new URL('../../../scripts/assemble.mjs', import.meta.url), 'utf8')
  for (const file of ['firebase-config.mjs', 'cloud-sync.mjs', 'cloud-ui.mjs', 'notes-anchor.mjs', 'notes-engine.mjs', 'notes.css']) {
    assert.ok(assembleSrc.includes(file), `scripts/assemble.mjs must copy shared/${file}`)
  }
})
