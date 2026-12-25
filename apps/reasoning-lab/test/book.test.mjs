import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../content/book.mjs'
import {atLeastOne,posterior,compare,quantifiers,refutesConverse,simulate,truthRows} from '../math.mjs'
test('published units are uniquely addressable and have sources and answers',()=>{
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)
  for(const c of chapters){
    assert.match(c.id,/^[a-z]+$/)
    assert.match(c.source[1],/^https:\/\//)
    assert.ok(c.proof.length&&c.quiz[1][c.quiz[2]]&&c.quiz[5])
  }
})
test('independent trials include boundary cases',()=>{
  assert.equal(atLeastOne(1,4),1)
  assert.ok(atLeastOne(0,50)===0)
  assert.ok(Math.abs(atLeastOne(.01,100)-.63396765872677)<1e-12)
  assert.ok(Math.abs(atLeastOne(.1,3)-.271)<1e-12)
  assert.equal(simulate(.5,4,10,()=>.7),0)
  assert.equal(simulate(.5,4,10,()=>.1),1)
})
test('posterior and decision thresholds',()=>{
  assert.ok(Math.abs(posterior(.01,.9,.05)-2/13)<1e-12)
  assert.equal(posterior(.01,.1,0),1)
  assert.deepEqual([19,20,21].map(p=>compare(p,50,10)),[1,0,-1])
})
test('exactly one assignment refutes the converse',()=>{
  assert.deepEqual(truthRows.filter(row=>refutesConverse(...row)),[[false,true]])
})
test('quantifier swap fails for identity, reverse implication holds on all 2x2 matrices',()=>{
  assert.deepEqual(quantifiers([true,false,false,true]),[true,false])
  for(let n=0;n<16;n++){
    const [a,b]=quantifiers([1,2,4,8].map(bit=>Boolean(n&bit)))
    assert.ok(!b||a)
  }
})
