import {readFileSync,readdirSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../content/book.mjs'
import {lessons} from '../content/lessons.mjs'
import {papers} from '../content/sources.mjs'
import {exercises} from '../content/exercises.mjs'
import {stages,tracks} from '../content/roadmap.mjs'
import {
  atLeastOne,poissonApprox,minTrialsForHalf,
  posterior,posteriorSequential,likelihoodRatio,
  compare,decisionMetrics,
  quantifiers,quantifiersGrid,
  refutesConverse,truthRows,truthPresets,
  mseDecomposition,simpsonRates,
  simulate,permutationDistribution,
  parseNumericInput,checkNumericAnswer
} from '../math.mjs'

const textTags = new Set('p strong em b code blockquote ol ul li table thead tbody tr th th2 td sup br figure figcaption h3 h4 small examples img diagram'.split(' '))
const mathTags = new Set('equation math mi mo mn mrow mtext mstyle msub msup mfrac mover munder munderover mspace mtable mtr mtd'.split(' '))

test('published units are uniquely addressable and have sources, formulas, and proofs',()=>{
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)
  for(const c of chapters){
    assert.match(c.id,/^[a-z]+$/)
    assert.ok(typeof c.source[0]==='string'&&c.source[0].trim().length>0)
    assert.match(c.source[1],/^https:\/\//)
    assert.ok(c.proof.length>=3&&c.quiz[1][c.quiz[2]]&&c.quiz[5])
    assert.ok(Array.isArray(c.formulaMl)&&c.formulaMl[0]==='equation')
  }
})

test('independent trials, Poisson approx, and threshold calculations',()=>{
  assert.equal(atLeastOne(1,4),1)
  assert.equal(atLeastOne(0,50),0)
  assert.ok(Math.abs(atLeastOne(.01,100)-.63396765872677)<1e-12)
  assert.ok(Math.abs(atLeastOne(.1,3)-.271)<1e-12)
  assert.ok(Math.abs(poissonApprox(.01,100)-(1-Math.exp(-1)))<1e-12)
  assert.equal(minTrialsForHalf(.01),69)
  assert.equal(simulate(.5,4,10,()=>.7),0)
  assert.equal(simulate(.5,4,10,()=>.1),1)
})

test('posterior, sequential Bayes, and decision metrics + EVPI',()=>{
  assert.ok(Math.abs(posterior(.01,.9,.05)-2/13)<1e-12)
  assert.equal(posterior(.01,.1,0),1)
  assert.equal(likelihoodRatio(.9,.05),18)
  assert.ok(Math.abs(posteriorSequential(.01,.9,.05,2,true)-36/47)<1e-12)
  assert.ok(Math.abs(posteriorSequential(.01,.9,.05,2,false)-2/13)<1e-12)
  assert.deepEqual([19,20,21].map(p=>compare(p,50,10)),[1,0,-1])

  const dm=decisionMetrics(2/13,100,10,1)
  assert.equal(dm.bestAction,'inspect')
  assert.ok(Math.abs(dm.threshold-0.1)<1e-12)
  assert.ok(Math.abs(dm.evpi-110/13)<1e-10)
  const dmImperfect=decisionMetrics(2/13,100,10,0.6)
  assert.equal(dmImperfect.bestAction,'release')
})

test('truth table presets, quantifiers grid, MSE, Simpson, and permutation simulation',()=>{
  assert.deepEqual(truthRows.filter(row=>refutesConverse(...row)),[[false,true]])
  assert.equal(truthPresets.length,6)
  const mp=truthPresets.find(p=>p.id==='modus-tollens')
  assert.equal(truthRows.filter(r=>mp.isCounterexample(...r)).length,0)
  const ac=truthPresets.find(p=>p.id==='affirm-consequent')
  assert.deepEqual(truthRows.filter(r=>ac.isCounterexample(...r)),[[false,true]])

  assert.deepEqual(quantifiers([true,false,false,true]),[true,false])
  for(let n=0;n<16;n++){
    const [a,b]=quantifiers([1,2,4,8].map(bit=>Boolean(n&bit)))
    assert.ok(!b||a)
  }
  const id3=[true,false,false,false,true,false,false,false,true]
  const g3=quantifiersGrid(id3,3,3)
  assert.equal(g3.forAllExists,true)
  assert.equal(g3.existsForAll,false)
  assert.equal(g3.existsForAllNot,false)
  assert.equal(g3.forAllExistsNot,true)

  const mse=mseDecomposition(0.2,0.5,0.9,0.4,1000)
  assert.ok(Math.abs(mse.bias-0.15)<1e-12)
  assert.ok(mse.mse>0.0225)

  const simp=simpsonRates(0.8,0.2,0.9,0.4)
  assert.ok(Math.abs(simp.pooledDiff-0.30)<1e-12)
  assert.equal(simp.stratumDiff,0)

  const perm=permutationDistribution(50,()=>0.5)
  assert.equal(perm.diffs.length,50)
})

test('safe numeric, fraction, and percentage answer parser',()=>{
  assert.deepEqual(parseNumericInput('2/13'),{value:2/13,isPercent:false})
  assert.deepEqual(parseNumericInput(' 27.1% '),{value:27.1,isPercent:true})
  assert.equal(parseNumericInput('alert(1)'),null)
  assert.equal(parseNumericInput('1/0'),null)
  assert.equal(checkNumericAnswer('13/51',13/51,{tol:0.002,unit:'prob'}).correct,true)
  assert.equal(checkNumericAnswer('25.5%',13/51,{tol:0.002,unit:'prob'}).correct,true)
  assert.equal(checkNumericAnswer('69',69,{tol:0,unit:'int'}).correct,true)
  assert.equal(checkNumericAnswer('68',69,{tol:0,unit:'int'}).correct,false)
})

test('all 8 lessons have full textbook-depth structure and 6 verified exercises each',()=>{
  const exIds=new Set()
  for(const {id} of chapters){
    const lesson=lessons[id]
    assert.ok(lesson&&lesson.meta&&lesson.meta.readingMinutes>=30)
    assert.ok(lesson.keyConcepts.length>=4)
    assert.ok(lesson.sections.length>=4)
    assert.ok(lesson.check[0]&&lesson.check[1])
    for(const sec of lesson.sections){
      assert.ok(sec.heading&&sec.blocks.length>=2)
      for(const b of sec.blocks){
        if(b.type==='table'){
          assert.ok(b.rows.every(r=>r.length===b.headers.length))
        }
      }
    }
    const exList=exercises[id]
    assert.equal(exList.length,6)
    for(const ex of exList){
      assert.ok(!exIds.has(ex.id))
      exIds.add(ex.id)
      assert.ok(ex.prompt&&ex.hint&&ex.solution&&ex.tag)
      if(ex.type==='choice'){
        assert.ok(Number.isInteger(ex.answer)&&ex.options[ex.answer])
      }else if(ex.type==='multi'){
        assert.ok(Array.isArray(ex.answer)&&ex.answer.length>=1)
        assert.ok(ex.answer.every(i=>Boolean(ex.options[i])))
      }else if(ex.type==='numeric'){
        assert.ok(Number.isFinite(ex.expected))
      }else{
        assert.fail('Unknown exercise type: '+ex.type)
      }
    }
  }
})

test('roadmap covers all 4 tracks and links every published chapter',()=>{
  assert.equal(tracks.length,4)
  assert.ok(stages.length>=4)
  const linked=new Set()
  for(const tr of tracks){
    assert.ok(tr.books.length>=3)
    for(const m of tr.modules){
      if(m.id){
        assert.equal(m.status,'published')
        linked.add(m.id)
      }
    }
  }
  assert.deepEqual(linked,new Set(chapters.map(c=>c.id)))
})

test('bilingual readings, original PDFs, and every asset in readings/ are aligned and valid',()=>{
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
  function checkBlock(block,allowImg=true){
    if(block===null||typeof block==='string') return
    assert.ok(Array.isArray(block)&&block.length>=1)
    const [type,...content]=block
    if(type==='img'){
      assert.ok(allowImg,'img not allowed in zh translation file')
      asset(content[0])
      return
    }
    if(type==='diagram'){
      assert.ok(typeof content[0]==='string'&&content[0].length>0)
      return
    }
    assert.ok(textTags.has(type)||mathTags.has(type),'Unknown reading tag: '+type)
    content.forEach(c=>checkBlock(c,allowImg))
  }
  for(const {id} of chapters){
    assert.ok(papers[id].length)
    for(const doc of papers[id]){
      assert.ok(doc.title&&doc.by&&doc.license&&doc.part&&doc.note&&doc.file)
      assert.equal(new URL(doc.url).protocol,'https:')
      if(doc.pdfUrl) assert.equal(new URL(doc.pdfUrl).protocol,'https:')
      const enBlocks=JSON.parse(asset(doc.file+'.json'))
      const zhBlocks=JSON.parse(asset(doc.file+'-zh.json'))
      assert.equal(enBlocks.length,zhBlocks.length,`Block count mismatch for ${doc.file}`)
      assert.ok(enBlocks.some(b=>b[0]==='p'))
      enBlocks.forEach(b=>checkBlock(b,true))
      zhBlocks.forEach(b=>checkBlock(b,false))
      if(doc.pages){
        asset('mit-18-05-class-03.pdf')
        const [start,end]=doc.pages
        assert.ok(start>=1&&end>=start)
        for(let n=start;n<=end;n++) asset('mit-'+String(n).padStart(2,'0')+'.png')
      }
    }
  }
  assert.deepEqual(files,new Set(readdirSync(root)))
})
