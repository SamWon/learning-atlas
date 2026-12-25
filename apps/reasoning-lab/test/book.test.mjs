import {readFileSync,readdirSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../content/book.mjs'
import {lessons} from '../content/lessons.mjs'
import {papers} from '../content/sources.mjs'
import {atLeastOne,posterior,compare,quantifiers,refutesConverse,simulate,truthRows} from '../math.mjs'
test('published units are uniquely addressable and have sources and answers',()=>{
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)
  for(const c of chapters){
    assert.match(c.id,/^[a-z]+$/)
    assert.ok(typeof c.source[0]==='string'&&c.source[0].trim().length>0)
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
test('lessons and locally hosted readings match the published chapters',()=>{
  const root=new URL('../readings/',import.meta.url)
  const files=new Set()
  function asset(name){
    assert.match(name,/^[a-z0-9-]+\.(json|png|pdf)$/)
    files.add(name)
    const file=readFileSync(new URL(name,root))
    if(name.endsWith('.png')) assert.equal(file.toString('ascii',1,4),'PNG')
    if(name.endsWith('.pdf')) assert.equal(file.toString('ascii',0,5),'%PDF-')
    return file
  }
  function checkBlock(block){
    if(typeof block==='string') return
    const [type,...content]=block
    if(type==='img') asset(content[0])
    else content.forEach(checkBlock)
  }
  for(const {id} of chapters){
    const {sections,check}=lessons[id]
    assert.ok(sections.length && check[0] && check[1])
    for(const [, ...blocks] of sections){
      for(const table of blocks.filter(Array.isArray)){
        assert.ok(table.every(row=>row.length===table[0].length))
      }
    }
    assert.ok(papers[id].length)
    for(const doc of papers[id]){
      assert.ok(doc.title && doc.by && doc.license && doc.part && doc.note)
      assert.equal(new URL(doc.url).protocol,'https:')
      if(doc.pages){
        asset('mit-18-05-class-03.pdf')
        const [start,end]=doc.pages
        assert.ok(start>=1 && end>=start)
        for(let n=start;n<=end;n++) asset('mit-'+String(n).padStart(2,'0')+'.png')
      }else{
        const blocks=JSON.parse(asset(doc.file+'.json'))
        assert.ok(blocks.some(b=>b[0]==='p'))
        blocks.forEach(checkBlock)
      }
    }
  }
  assert.deepEqual(files,new Set(readdirSync(root)))
})
