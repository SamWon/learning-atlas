import {readFileSync,readdirSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../content/book.mjs'
import {lessons} from '../content/lessons.mjs'
import {papers} from '../content/sources.mjs'
import {exercises} from '../content/exercises.mjs'
import {stages,tracks,allModules} from '../content/roadmap.mjs'
import {
  SYMBOL_CATEGORIES,SYMBOLS,SYMBOL_BY_ID,CHAPTER_SYMBOLS,CHAPTER_PREREQ_LINKS,
  PROOF_KEYBOARD,getChapterSymbols,getContextNote
} from '../content/symbols.mjs'
import {
  atLeastOne,poissonApprox,minTrialsForHalf,
  choose,permute,inclusionExclusion,birthdayMatchProb,
  binomPmf,geomPmf,poissonPmf,discreteDistSeries,
  sampleStats,bootstrapMeans,bootstrapOmissionProb,
  posterior,posteriorSequential,likelihoodRatio,
  compare,decisionMetrics,ignoranceAnalysis,crraUtility,riskMetrics,
  quantifiers,quantifiersGrid,
  refutesConverse,truthRows,truthPresets,
  argumentCases,deductionPuzzles,checkInductionProp,
  mseDecomposition,simpsonRates,
  simulate,permutationDistribution,
  parseNumericInput,checkNumericAnswer,
  normalPdf,normalCdf,normalQuantile,expCdf,betaPdf,betaCdf,betaQuantile,continuousDistSummary,
  bivariateTableStats,uncorrelatedNonlinearStats,
  markovBound,chebyshevBound,hoeffdingBound,cltSampleMeans,stationary2State,markovChainTrajectory,
  betaBinomialAnalysis,zTestPower,multipleTestingAnalysis,
  olsFit,logisticProb,ivWaldEstimate,
  analyzeRelation,evalFolCountermodel,
  decisionTreeEvsi,tornadoSensitivity,
  simulateBandits,solveGame2x2,
  clinicalTrialMetrics,analyzeWorldSet,classifySentenceWorlds,analyzeDecisionMatrix,
  multinomial,starsAndBars,contingencySummary,tufteLieFactor,
  inspectTflSyntax,compareScopePair,stPetersburgMetrics,
  buffonTheoreticalProb,simulateBuffon,derivedTransformPdf,gaussianSignalPosterior,
  convolutionPdf,randomSumStats,negBinomPmf,erlangPdf,
  adjustedR2,vifFromR2,polyCvDemoMetrics,proportionCiAndTest,
  evaluateTflTable,analyzeTflEntailment,vnmAffineCheck,dutchBookAnalysis,conditionalDutchBook,
  poissonSplitMerge,matrixPower,birthDeathStationary,
  wilsonScoreCi,sampleSizeForMarginOfError,twoPropTestAndCi,chiSquarePValue,chiSquareTableTest,
  russellDescriptionTruth,newcombAnalysis,
  gamblersRuin,binomNormalApprox,normalNormalBayes,llmsEstimate,fisherCrlb,neymanPearsonGaussian,
  studentTPdf,studentTCdf,studentTQuantile,oneSampleTTest,welchTwoSampleT,pairedVsUnpairedT,
  fPValue,oneWayAnova,slrInference,rocMetrics,
  evalKripke,buildNormalForms,nandEval,verifyNandTranslations,isTPreservingSet,
  arrowPrattMeasures,kellyCriterion,zeroSumMinimax2x2,nashBargaining,socialChoiceAnalysis,
  prospectTheoryValue,prospectWeight,evaluateProspect
} from '../math.mjs'

const textTags = new Set('p strong em b code blockquote ol ul li table thead tbody tr th th2 td sup br figure figcaption h3 h4 small examples img diagram'.split(' '))
const mathTags = new Set('equation math mi mo mn mrow mtext mstyle msub msup mfrac mover munder munderover mspace mtable mtr mtd'.split(' '))

test('all 112 published units (Batches 1–6, 100%) are uniquely addressable and have sources, formulas, and proofs',()=>{
  assert.equal(chapters.length,112)
  assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length)
  assert.ok(chapters.some(c=>c.id==='independence'),'Cross-app #independence bridge chapter must remain published')
  function checkMath(node){
    if(typeof node==='string') return
    assert.ok(Array.isArray(node)&&node.length>=1)
    assert.ok(mathTags.has(node[0]),'Unknown formulaMl tag: '+node[0])
    node.slice(1).forEach(checkMath)
  }
  for(const c of chapters){
    assert.match(c.id,/^[a-z0-9-]+$/)
    assert.ok(typeof c.lab==='string'&&c.lab.length>0,'Missing lab key for '+c.id)
    assert.ok(typeof c.source[0]==='string'&&c.source[0].trim().length>0)
    assert.match(c.source[1],/^https:\/\//)
    assert.ok(c.proof.length>=3&&c.quiz[1][c.quiz[2]]&&c.quiz[5])
    assert.ok(Array.isArray(c.formulaMl)&&c.formulaMl[0]==='equation')
    checkMath(c.formulaMl)
  }
})

test('Poisson superposition, competing clocks and length-biased gaps',()=>{
  const r=poissonSplitMerge(3,2,0.25)
  assert.equal(r.mergedRate,5)
  assert.equal(r.winProb1,0.6)
  assert.equal(r.thinnedRate,0.75)
  assert.equal(r.typicalGap,0.2)
  assert.equal(r.inspectedGap,0.4)
})

test('Markov powers, periodicity and finite birth-death balance',()=>{
  const P=[[0.8,0.2],[0.4,0.6]]
  const I=[[1,0],[0,1]]
  assert.deepEqual(matrixPower(P,0),I)
  assert.ok(Math.abs(matrixPower(P,2)[0][0]-0.72)<1e-12)
  assert.ok(Math.abs(matrixPower(P,100)[1][0]-2/3)<1e-12)
  assert.deepEqual(matrixPower([[0,1],[1,0]],24),I)
  assert.deepEqual(birthDeathStationary(0.3,0.3,4),[0.25,0.25,0.25,0.25])
  assert.deepEqual(birthDeathStationary(0.4,0,3),[0,0,1])
  assert.throws(()=>birthDeathStationary(0.8,0.6),RangeError)
  for(const [b,d] of [[0.2,0.4],[0.4,0.1]]){
    const pi=birthDeathStationary(b,d,5)
    assert.ok(Math.abs(pi.reduce((s,p)=>s+p,0)-1)<1e-12)
    for(let i=1;i<pi.length;i++) assert.ok(Math.abs(pi[i-1]*b-pi[i]*d)<1e-12)
  }
})

test('Single and two-proportion inference at the textbook values and boundaries',()=>{
  const zero=wilsonScoreCi(0,30)
  assert.ok(zero.low<1e-12 && Math.abs(zero.high-0.11351)<1e-5)
  assert.ok(Math.abs(wilsonScoreCi(30,30).low+zero.high-1)<1e-12)
  assert.equal(sampleSizeForMarginOfError(0.03),1068)
  assert.equal(sampleSizeForMarginOfError(0.04),601)
  assert.equal(sampleSizeForMarginOfError(0.05),385)
  const cpr=twoPropTestAndCi(14,40,11,50)
  assert.ok(cpr.testOk&&cpr.ciOk)
  assert.ok(Math.abs(cpr.pPool-25/90)<1e-12)
  assert.ok(Math.abs(cpr.pValue-0.171246)<1e-5)
  assert.ok(Math.abs(cpr.ciLow+0.05717)<1e-5&&Math.abs(cpr.ciHigh-0.31717)<1e-5)
  const sparse=twoPropTestAndCi(4,40,36,40)
  assert.ok(sparse.testOk&&!sparse.ciOk)
  assert.equal(twoPropTestAndCi(0,40,0,50).pValue,null)
})

test('Chi-square tails match the ask table, the 2x2 pooled z test and sparse-cell warning',()=>{
  const ask=chiSquareTableTest([[2,71],[23,50],[36,37]])
  assert.equal(ask.df,2)
  assert.equal(ask.expected[0][0],61/3)
  assert.ok(Math.abs(ask.chi2-40.128034862)<1e-8)
  assert.ok(Math.abs(ask.pValue/Math.exp(-ask.chi2/2)-1)<1e-9)
  assert.ok(Math.abs(chiSquarePValue(1,2)-Math.exp(-0.5))<1e-10)
  const cpr=chiSquareTableTest([[14,26],[11,39]])
  const t=twoPropTestAndCi(14,40,11,50)
  assert.ok(Math.abs(cpr.chi2-t.z**2)<1e-10)
  assert.ok(Math.abs(cpr.pValue-t.pValue)<1e-6)
  assert.equal(chiSquareTableTest([[1,3],[3,1]]).meetsCondition,false)
  assert.equal(chiSquareTableTest([[5,5],[5,5]]).pValue,1)
})

test('Russell descriptions distinguish internal and external negation',()=>{
  for(const n of [0,1,2]) for(const bald of [false,true]){
    const r=russellDescriptionTruth(n,bald)
    assert.equal(r.existsAndUnique,n===1)
    assert.equal(r.positive,n===1&&bald)
    assert.equal(r.wideNeg,!r.positive)
    assert.equal(r.narrowNeg,n===1&&!bald)
  }
})

test('Newcomb: conditional accuracy affects EDT while fixed box contents preserve CDT dominance',()=>{
  const r=newcombAnalysis(0.95)
  assert.equal(r.edtOneBox,950000)
  assert.ok(Math.abs(r.edtTwoBox-51000)<1e-8)
  assert.equal(r.edtChoice,'one-box')
  assert.equal(newcombAnalysis(0.5).edtChoice,'two-box')
  assert.equal(newcombAnalysis(0.6,1000,200).edtChoice,'tie')
  for(const q of [0,0.5,1]){
    const x=newcombAnalysis(0.9,1000,1,q)
    assert.equal(x.cdtTwoBox-x.cdtOneBox,1)
    assert.equal(x.cdtChoice,'two-box')
  }
})

test('Batch 3 math engines (Buffon, derived PDFs, convolution, random sums, Pascal/Erlang, MLR/VIF/CV, proportion triad, TFL AST/entailment, vNM affine, Dutch Book)',()=>{
  assert.ok(Math.abs(buffonTheoreticalProb(1,1)-2/Math.PI)<1e-12)
  let seed=0.321
  const detRand=()=>{seed=(seed*9301+49297)%233280;return seed/233280}
  const bf=simulateBuffon(0.8,1.0,500,detRand)
  assert.equal(bf.drops,500)
  assert.ok(bf.empProb>0.3&&bf.empProb<0.8)

  assert.ok(Math.abs(derivedTransformPdf('square',0.25)-1)<1e-12)
  assert.ok(Math.abs(derivedTransformPdf('linear',2,2)-0.5)<1e-12)
  assert.ok(Math.abs(gaussianSignalPosterior(0,0.5,1)-0.5)<1e-12)
  assert.ok(gaussianSignalPosterior(2,0.5,1)>0.95)

  assert.ok(Math.abs(convolutionPdf('uniform',1)-1)<1e-12)
  assert.ok(Math.abs(convolutionPdf('uniform',0.5)-0.5)<1e-12)
  assert.ok(Math.abs(convolutionPdf('exp',1,2)-4*Math.exp(-2))<1e-12)

  const rs=randomSumStats(10,10,5,4)
  assert.equal(rs.meanS,50)
  assert.equal(rs.withinVar,40)
  assert.equal(rs.betweenVar,250)
  assert.equal(rs.varS,290)

  assert.ok(Math.abs(negBinomPmf(3,2,0.5)-0.25)<1e-12)
  assert.ok(Math.abs(erlangPdf(1,2,2)-4*Math.exp(-2))<1e-12)

  assert.ok(Math.abs(adjustedR2(0.8,21,4)-0.75)<1e-12)
  assert.ok(Math.abs(vifFromR2(0.9)-10)<1e-12)
  assert.equal(polyCvDemoMetrics(3).cvRmse<polyCvDemoMetrics(9).cvRmse,true)

  const pr=proportionCiAndTest(3,62,0.10)
  assert.equal(pr.sfNullOk,false)
  assert.equal(pr.sfCiOk,false)
  assert.ok(pr.pValExact>0.1&&pr.pValExact<0.3)

  const tt=evaluateTflTable('(A → B) ↔ (¬B → ¬A)')
  assert.equal(tt.ok,true)
  assert.equal(tt.kind,'tautology')
  assert.equal(tt.total,4)
  const entOk=analyzeTflEntailment(['A → B','B → C'],'A → C')
  assert.equal(entOk.valid,true)
  const entBad=analyzeTflEntailment(['A → B','B'],'A')
  assert.equal(entBad.valid,false)
  assert.equal(entBad.counterexamples.length,1)

  const vnm=vnmAffineCheck([0,50,100],0.4,3,-20)
  assert.equal(vnm.affinePreserves,true)
  assert.equal(vnm.nonlinearFlips,true)

  const db=dutchBookAnalysis(0.6,0.6,100)
  assert.equal(db.coherent,false)
  assert.ok(Math.abs(db.sureProfit-20)<1e-9)
  assert.ok(Math.abs(db.bookieIfA-20)<1e-9&&Math.abs(db.bookieIfNotA-20)<1e-9)
  const cdb=conditionalDutchBook(0.4,0.5,0.6,100)
  assert.equal(cdb.coherent,false)
  assert.ok(Math.abs(cdb.profitAB-10)<1e-9&&Math.abs(cdb.profitNotAB-10)<1e-9&&Math.abs(cdb.profitNotB-10)<1e-9)
})

test('Batch 2 course helpers (multinomial, contingency, lie factor, TFL parser, scope ambiguity, St. Petersburg)',()=>{
  assert.equal(multinomial([2,2,2]),90)
  assert.equal(multinomial([2,1,1]),12)
  assert.equal(starsAndBars(4,3),20)

  const lc=contingencySummary([[362,950,183],[3496,3839,1170]])
  assert.equal(lc.grandTotal,10000)
  assert.equal(lc.rowTotals[0],1495)
  assert.equal(lc.colTotals[1],4789)
  assert.ok(Math.abs(lc.rowProps[0][1]-950/1495)<1e-12)
  assert.ok(Math.abs(lc.colProps[0][1]-950/4789)<1e-12)

  const lf=tufteLieFactor(92,96,90)
  assert.ok(Math.abs(lf.lieFactor-46)<1e-9)
  assert.ok(Math.abs(tufteLieFactor(92,96,0).lieFactor-1)<1e-9)

  const ok1=inspectTflSyntax('¬(A ∧ ¬B)')
  assert.equal(ok1.wellFormed,true)
  assert.equal(ok1.mainOperator,'¬')
  assert.equal(ok1.connectiveCount,3)
  const ok2=inspectTflSyntax('¬A → (B ∧ ¬C)')
  assert.equal(ok2.wellFormed,true)
  assert.equal(ok2.mainOperator,'→')
  const ok3=inspectTflSyntax('¬((A ∧ ¬B) ↔ (C ∨ D))')
  assert.equal(ok3.wellFormed,true)
  assert.equal(ok3.connectiveCount,5)
  assert.equal(inspectTflSyntax('A ∧ B ∨ C').wellFormed,false)
  assert.equal(inspectTflSyntax('(¬A) → B').wellFormed,false)

  assert.equal(compareScopePair('menu').diffCount,2)
  assert.equal(compareScopePair('cond-chain').diffCount,2)
  assert.equal(compareScopePair('neg-conj').diffCount,2)

  const stp10=stPetersburgMetrics(10,10)
  assert.ok(Math.abs(stp10.ev-10)<1e-12)
  assert.ok(stp10.ceFairPrice>3&&stp10.ceFairPrice<10)
  const stp30=stPetersburgMetrics(30,10)
  assert.ok(Math.abs(stp30.ev-30)<1e-12)
  assert.ok(stp30.ceFairPrice<stp30.ev)
})

test('new 1:1 course helpers (clinical trial, possible worlds, decision matrix)',()=>{
  const st=clinicalTrialMetrics(45,224,28,227)
  assert.ok(st.riskDiff>0.077&&st.riskDiff<0.078)
  assert.ok(st.relRisk>1.6&&st.relRisk<1.65)

  const zoo=analyzeWorldSet([
    [true,true,true,false],
    [false,false,true,true],
    [false,true,false,true]
  ])
  assert.equal(zoo.pairwisePossible,true)
  assert.equal(zoo.jointlyPossible,false)
  assert.equal(classifySentenceWorlds([true,true]),'necessary-truth')
  assert.equal(classifySentenceWorlds([false,false]),'necessary-falsehood')
  assert.equal(classifySentenceWorlds([true,false]),'contingent')

  const dm=analyzeDecisionMatrix([[30,12],[55,-8],[20,5]],[0.4,0.6])
  assert.equal(dm.strictlyDominated[2],0)
  assert.equal(dm.strictlyDominated[0],null)
  assert.deepEqual(dm.regrets[0],[25,0])
  assert.equal(dm.bestAct,0)
})

test('P0 counting, inclusion-exclusion, and birthday paradox calculations',()=>{
  assert.equal(choose(10,3),120)
  assert.equal(choose(23,2),253)
  assert.equal(choose(5,5),1)
  assert.equal(permute(10,3),720)
  const ie=inclusionExclusion(0.7,0.6,0.4)
  assert.ok(Math.abs(ie.pUnion-0.9)<1e-12)
  assert.ok(Math.abs(ie.minAB-0.3)<1e-12)
  assert.ok(Math.abs(ie.maxAB-0.6)<1e-12)
  assert.ok(birthdayMatchProb(23,365)>0.5&&birthdayMatchProb(23,365)<0.51)
  assert.equal(birthdayMatchProb(1,365),0)
  assert.equal(birthdayMatchProb(366,365),1)
})

test('P4 discrete distributions (Binomial, Geometric, Poisson)',()=>{
  assert.ok(Math.abs(binomPmf(10,2,0.2)-0.301989888)<1e-9)
  assert.ok(Math.abs(geomPmf(1,0.25)-0.25)<1e-12)
  assert.ok(Math.abs(geomPmf(3,0.25)-0.5625*0.25)<1e-12)
  assert.ok(Math.abs(poissonPmf(0,3)-Math.exp(-3))<1e-12)
  const bin=discreteDistSeries('binomial',{n:10,p:0.2})
  assert.ok(Math.abs(bin.mean-2)<1e-12)
  assert.ok(Math.abs(bin.variance-1.6)<1e-12)
  assert.ok(Math.abs(bin.points.at(-1).cdf-1)<1e-9)
  const geo=discreteDistSeries('geometric',{p:0.25})
  assert.ok(Math.abs(geo.mean-4)<1e-12)
  assert.ok(Math.abs(geo.variance-12)<1e-12)
  const pois=discreteDistSeries('poisson',{lambda:4})
  assert.equal(pois.mean,4)
  assert.equal(pois.variance,4)
})

test('S0 EDA robust statistics and S3 bootstrap resampling',()=>{
  const clean=sampleStats([40,45,50,52,55,60,62,68,70])
  const dirty=sampleStats([40,45,50,52,55,60,62,68,1000])
  assert.equal(clean.median,55)
  assert.equal(dirty.median,55)
  assert.equal(clean.iqr,12)
  assert.equal(dirty.iqr,12)
  assert.equal(dirty.upperFence,80)
  assert.deepEqual(dirty.outliers,[1000])
  assert.ok(dirty.mean>150&&clean.mean<60)

  assert.ok(Math.abs(bootstrapOmissionProb(4)-81/256)<1e-12)
  let seed=0.123
  const detRand=()=>{seed=(seed*9301+49297)%233280;return seed/233280}
  const bs=bootstrapMeans([10,20,30,40,50],300,detRand)
  assert.equal(bs.origMean,30)
  assert.equal(bs.means.length,300)
  assert.ok(bs.ciLow<bs.origMean&&bs.ciHigh>bs.origMean)
})

test('L0 arguments, L2 deduction puzzles, and L4 induction diagnostics',()=>{
  assert.equal(argumentCases.length,6)
  assert.ok(argumentCases.some(c=>c.valid&&!c.sound))
  assert.ok(argumentCases.some(c=>!c.valid&&c.premisesTrue))
  assert.equal(deductionPuzzles.length,3)
  for(const p of deductionPuzzles){
    for(const st of p.steps){
      assert.equal(st.options.filter(o=>o.ok).length,1)
    }
  }
  assert.equal(checkInductionProp('odd-sum',15).lhs,225)
  assert.equal(checkInductionProp('odd-sum',15).holds,true)
  assert.equal(checkInductionProp('div3',5).holds,true)
  assert.equal(checkInductionProp('missing-base',1).holds,false)
  assert.equal(checkInductionProp('all-horses',1).holds,true)
  assert.equal(checkInductionProp('all-horses',2).brokenTransition,true)
  assert.equal(checkInductionProp('all-horses',2).holds,false)
})

test('D2 ignorance matrix (IIA flip) and CRRA expected utility / risk premium',()=>{
  const base=ignoranceAnalysis([[40,42,44],[25,65,55],[10,50,95]],['A','B','C'],['S1','S2','S3'],0.5)
  assert.equal(base.winners.maximin,'A')
  assert.equal(base.winners.maximax,'C')
  assert.equal(base.winners.minimaxRegret,'C')
  const withD=ignoranceAnalysis([[40,42,44],[25,65,55],[10,50,95],[10,120,15]],['A','B','C','D'],['S1','S2','S3'],0.5)
  assert.equal(withD.winners.minimaxRegret,'B') // Famous IIA violation!

  const rmSqrt=riskMetrics(16,64,0.5,0.5)
  assert.ok(Math.abs(rmSqrt.expectedWealth-40)<1e-12)
  assert.ok(Math.abs(rmSqrt.certaintyEquivalent-36)<1e-10)
  assert.ok(Math.abs(rmSqrt.riskPremium-4)<1e-10)

  const rmNeutral=riskMetrics(16,64,0.5,0)
  assert.ok(Math.abs(rmNeutral.riskPremium)<1e-10)
  assert.ok(Math.abs(crraUtility(Math.E,1)-1)<1e-12)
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

test('P5 continuous distributions, Beta CDF/quantiles, and Normal calculations',()=>{
  assert.ok(Math.abs(normalCdf(0)-0.5)<1e-7)
  assert.ok(Math.abs(normalCdf(1.959964)-0.975)<1e-5)
  assert.ok(Math.abs(normalQuantile(0.975)-1.959964)<1e-4)
  assert.ok(Math.abs(normalPdf(0)-1/Math.sqrt(2*Math.PI))<1e-12)
  assert.ok(Math.abs(expCdf(2,0.5)-(1-Math.exp(-1)))<1e-12)
  assert.ok(Math.abs(betaPdf(0.5,1,1)-1)<1e-9)
  assert.ok(Math.abs(betaCdf(0.5,2,2)-0.5)<1e-9)
  assert.ok(Math.abs(betaQuantile(0.5,3,3)-0.5)<1e-6)
  const unif=continuousDistSummary('uniform',{uA:0,uB:0.25},0,0.125)
  assert.ok(Math.abs(unif.probInterval-0.5)<1e-9)
  assert.ok(Math.abs(unif.pdfFn(0.1)-4)<1e-9)
})

test('P6 bivariate joint table, Eve’s Law variance decomposition, and zero-correlation counterexample',()=>{
  const indep=bivariateTableStats([0,1],[0,1],[[0.25,0.25],[0.25,0.25]])
  assert.equal(indep.independent,true)
  assert.ok(Math.abs(indep.cov)<1e-12)
  assert.ok(Math.abs(indep.eCondVar+indep.varCondMean-indep.varY)<1e-12)

  const dep=bivariateTableStats([0,1,2],[0,1,2],[[0.3,0.05,0],[0.05,0.2,0.05],[0,0.05,0.3]])
  assert.equal(dep.independent,false)
  assert.ok(dep.corr>0.7)
  assert.ok(Math.abs(dep.eCondMean-dep.meanY)<1e-12)
  assert.ok(Math.abs(dep.eCondVar+dep.varCondMean-dep.varY)<1e-12)

  const nl=uncorrelatedNonlinearStats([-2,-1,0,1,2])
  assert.ok(Math.abs(nl.cov)<1e-12)
  assert.ok(Math.abs(nl.corr)<1e-12)
  assert.equal(nl.independent,false)
})

test('P7 concentration inequalities, CLT simulator, and Markov chain convergence',()=>{
  assert.ok(Math.abs(markovBound(20,80)-0.25)<1e-12)
  assert.ok(Math.abs(chebyshevBound(10,20)-0.25)<1e-12)
  assert.ok(Math.abs(hoeffdingBound(1000,0.05,1)-2*Math.exp(-5))<1e-12)
  let seed=0.456
  const detRand=()=>{seed=(seed*9301+49297)%233280;return seed/233280}
  const clt=cltSampleMeans('exp',25,300,detRand)
  assert.equal(clt.theoMean,1)
  assert.ok(Math.abs(clt.theoSe-0.2)<1e-12)
  assert.equal(clt.means.length,300)

  const [pi0,pi1]=stationary2State(0.2,0.6)
  assert.ok(Math.abs(pi0-0.75)<1e-12&&Math.abs(pi1-0.25)<1e-12)
  const traj=markovChainTrajectory([[0.8,0.2],[0.6,0.4]],[0,1],15)
  assert.ok(Math.abs(traj[15][0]-0.75)<1e-6)
})

test('S4 Beta-Binomial conjugacy, S5 power & BH-FDR, and S6 OLS / Logistic / IV Wald',()=>{
  const bb=betaBinomialAnalysis(2,8,3,3)
  assert.equal(bb.postAlpha,5)
  assert.equal(bb.postBeta,8)
  assert.ok(Math.abs(bb.postMean-5/13)<1e-12)
  assert.equal(bb.mle,1)
  assert.ok(bb.credLow>0&&bb.credHigh<1&&bb.credLow<bb.postMean&&bb.postMean<bb.credHigh)

  const pw=zTestPower(0.5,1,25,0.05,false)
  assert.ok(pw.power>0.75&&pw.power<0.85)
  const mt=multipleTestingAnalysis([
    {label:'g1',p:0.006},{label:'g2',p:0.018},{label:'g3',p:0.025},{label:'g4',p:0.048},{label:'g5',p:0.41}
  ],0.05)
  assert.equal(mt.bonfCount,1)
  assert.equal(mt.bhCount,3)
  assert.equal(mt.rawCount,4)

  const fit=olsFit([{x:1,y:3},{x:2,y:5},{x:3,y:7},{x:4,y:9}])
  assert.ok(Math.abs(fit.b0-1)<1e-12&&Math.abs(fit.b1-2)<1e-12&&Math.abs(fit.r2-1)<1e-12)
  assert.ok(Math.abs(logisticProb(0,0,1)-0.5)<1e-12)
  const iv=ivWaldEstimate(0.7,0.2,0.68,0.53)
  assert.ok(Math.abs(iv.late-0.3)<1e-12)
})

test('L5 relation properties & FOL countermodels, D3 EVSI/Tornado, and D4 bandits & Nash games',()=>{
  // Symmetric + Transitive but NOT Reflexive trap on {a,b,c}
  const trap=analyzeRelation([true,false,false, false,false,false, false,false,false],['a','b','c'])
  assert.equal(trap.symmetric,true)
  assert.equal(trap.transitive,true)
  assert.equal(trap.reflexive,false)
  assert.equal(trap.isEquivalence,false)
  // Identity is both equivalence and partial order
  const idRel=analyzeRelation([true,false,false, true],['a','b'])
  assert.equal(idRel.isEquivalence,true)
  assert.equal(idRel.isPartialOrder,true)
  // FOL countermodels
  assert.equal(evalFolCountermodel('converse-quant',{F:[false,false],G:[true,false]}).isCountermodel,true)
  assert.equal(evalFolCountermodel('no-self-loop',{R:[false,true,true,false]}).isCountermodel,true)

  // D3 EVSI exact example
  const ev=decisionTreeEvsi({prior:0.4,payGood:100,payBad:-40,sens:0.8,spec:0.8,testCost:12})
  assert.ok(Math.abs(ev.emvNoTest-16)<1e-12)
  assert.ok(Math.abs(ev.evpi-24)<1e-12)
  assert.ok(Math.abs(ev.evsi-11.2)<1e-9)
  assert.equal(ev.recommendTest,false)
  // Zero EVSI case when payGood=300 (always launch regardless of test)
  const evZero=decisionTreeEvsi({prior:0.4,payGood:300,payBad:-40,sens:0.8,spec:0.8,testCost:1})
  assert.ok(Math.abs(evZero.evsi)<1e-9)
  const torn=tornadoSensitivity({prior:0.4,payGood:100,payBad:-40,sens:0.8,spec:0.8,testCost:12})
  assert.equal(torn.bars.length,5)
  assert.ok(torn.bars[0].swing>=torn.bars[4].swing)

  // D4 Bandits & 2x2 Games
  let seed=0.789
  const detRand=()=>{seed=(seed*9301+49297)%233280;return seed/233280}
  const bnd=simulateBandits([0.2,0.5,0.8],120,0.1,detRand)
  assert.equal(bnd.ucb1.cumRegret.length,120)
  assert.equal(bnd.thompson.cumRegret.length,120)
  assert.ok(bnd.ucb1.finalRegret>=0&&bnd.thompson.finalRegret>=0)

  const pd=solveGame2x2([[[-1,-1],[-4,0]],[[0,-4],[-3,-3]]])
  assert.equal(pd.rowDominant,1)
  assert.equal(pd.colDominant,1)
  assert.deepEqual(pd.pureNash,[[1,1]])
  assert.equal(pd.mixedNash,null)

  const mp=solveGame2x2([[[1,-1],[-1,1]],[[-1,1],[1,-1]]])
  assert.deepEqual(mp.pureNash,[])
  assert.ok(Math.abs(mp.mixedNash.p-0.5)<1e-12&&Math.abs(mp.mixedNash.q-0.5)<1e-12)

  const asym=solveGame2x2([[[3,1],[0,2]],[[2,4],[1,0]]])
  assert.deepEqual(asym.pureNash,[])
  assert.ok(Math.abs(asym.mixedNash.p-0.8)<1e-12&&Math.abs(asym.mixedNash.q-0.5)<1e-12)
})

test('Batches 5–6 math engines (Markov ruin, CLT approx, Bayes/LLMS/CRLB/NP, t/Welch/Paired/ANOVA/SLR/ROC, Kripke/DNF/NAND, Arrow-Pratt/Kelly/Minimax/Nash/SocialChoice/Prospect)',()=>{
  // Probability L18–L25
  const ruinFair=gamblersRuin(3,10,0.5)
  assert.ok(Math.abs(ruinFair.winProb-0.3)<1e-12&&Math.abs(ruinFair.expectedSteps-21)<1e-12)
  const ruinBias=gamblersRuin(2,4,0.6)
  assert.ok(ruinBias.winProb>0.65&&ruinBias.winProb<0.75)

  const bna=binomNormalApprox(36,0.5,18,18)
  assert.ok(bna.errCorrected<0.001&&bna.errCorrected<bna.errPlain)

  const nnb=normalNormalBayes(0,2,2,10,1)
  assert.ok(Math.abs(nnb.postMean-5)<1e-12&&Math.abs(nnb.postVar-2)<1e-12)
  const llms=llmsEstimate(10,4,5,4,2,7)
  assert.ok(Math.abs(llms.xHat-11)<1e-12&&Math.abs(llms.mse-3)<1e-12)

  const crlb=fisherCrlb('bernoulli',0.5,100)
  assert.ok(Math.abs(crlb.crlb-0.0025)<1e-12)
  const np=neymanPearsonGaussian(0,1,1,16,0.05)
  assert.ok(np.power>0.99&&np.thresholdMean>0.4&&np.thresholdMean<0.45)

  // Statistics Ch.19–27
  assert.ok(studentTPdf(0,5)>0.35&&Math.abs(studentTCdf(0,5)-0.5)<1e-12)
  assert.ok(Math.abs(studentTQuantile(0.975,10)-2.2281)<1e-3)
  const t1=oneSampleTTest([102,106,104,108,105],100)
  assert.ok(t1.df===4&&t1.tStat>4&&t1.pValue<0.02)
  const w2=welchTwoSampleT([80,82,84,81,83],[74,76,75,77,78])
  assert.ok(Math.abs(w2.diff-6)<1e-12&&w2.pValue<0.001)
  const pv=pairedVsUnpairedT([103,124,142,165,183],[100,120,140,160,180])
  assert.ok(pv.r>0.99&&pv.seReductionRatio<0.1&&pv.paired.pValue<0.01)

  assert.ok(fPValue(1,2,20)>0.3&&fPValue(10,2,20)<0.002)
  const an=oneWayAnova([[10,12,11,13],[20,22,21,19],[30,31,29,30]])
  assert.equal(an.dfG,2)
  assert.equal(an.dfE,9)
  assert.ok(an.fStat>100&&an.pValue<1e-6)

  const slr=slrInference([{x:1,y:2.1},{x:2,y:3.9},{x:3,y:6.2},{x:4,y:7.8},{x:5,y:10.1}],3)
  assert.equal(slr.df,3)
  assert.ok(slr.sePred>slr.seMean&&slr.pSlope<0.001)
  const roc=rocMetrics([0.9,0.8,0.4,0.6,0.2,0.1],[1,1,1,0,0,0],0.5)
  assert.ok(roc.auc>0.8&&Math.abs(roc.tpr-2/3)<1e-12)

  // Logic Ch.42–44
  const kr=evalKripke([[true,true],[false,true]],[true,false])
  assert.equal(kr.frame.reflexive,true)
  assert.equal(kr.frame.transitive,true)
  assert.equal(kr.frame.symmetric,false)
  assert.equal(kr.boxP[0],false)
  assert.equal(kr.axioms[5].holds,false)

  const nf=buildNormalForms(['P','Q'],[false,true,true,false]) // XOR
  assert.equal(nf.mintermCount,2)
  assert.equal(nf.maxtermCount,2)
  assert.equal(nandEval(true,true),false)
  assert.equal(verifyNandTranslations().allVerified,true)
  assert.equal(isTPreservingSet(['∧','∨','→','↔']),true)
  assert.equal(isTPreservingSet(['¬','∧']),false)

  // Decision Ch.10–14
  const ap=arrowPrattMeasures('crra',1,100)
  assert.ok(Math.abs(ap.ara-0.01)<1e-12&&Math.abs(ap.rra-1)<1e-12)
  const kel=kellyCriterion(0.6,1)
  assert.ok(Math.abs(kel.fStar-0.2)<1e-12&&kel.maxGrowth>0)
  const zs=zeroSumMinimax2x2([[4,0],[1,3]])
  assert.equal(zs.hasSaddle,false)
  assert.ok(Math.abs(zs.pStar-1/3)<1e-12&&Math.abs(zs.value-2)<1e-12)
  const frontier=Array.from({length:101},(_,x)=>({u1:x,u2:100-x}))
  const nb=nashBargaining(frontier,40,10)
  assert.equal(nb.best.u1,65)
  assert.equal(nb.best.u2,35)
  const sc=socialChoiceAnalysis({ABC:1,BCA:1,CAB:1})
  assert.equal(sc.hasCycle,true)
  assert.equal(sc.condorcetWinner,null)
  assert.ok(prospectTheoryValue(-100)<-2*prospectTheoryValue(100))
  assert.ok(prospectWeight(0.01)>0.04&&prospectWeight(0.9)<0.8)
  const evp=evaluateProspect([100,-100],[0.5,0.5])
  assert.ok(evp.ptVal<0&&Math.abs(evp.ev)<1e-12)
})

test('all 112 published lessons have full textbook-depth structure and 6 verified exercises each (672 total)',()=>{
  const exIds=new Set()
  for(const {id} of chapters){
    const lesson=lessons[id]
    assert.ok(lesson&&lesson.meta&&lesson.meta.readingMinutes>=30,`Missing/short lesson for ${id}`)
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
    assert.equal(exList.length,6,`Expected 6 exercises for ${id}`)
    for(const ex of exList){
      assert.ok(!exIds.has(ex.id),`Duplicate ex id ${ex.id}`)
      exIds.add(ex.id)
      assert.ok(ex.prompt&&ex.hint&&ex.solution&&ex.tag)
      if(ex.type==='choice'){
        assert.ok(Number.isInteger(ex.answer)&&ex.options[ex.answer])
      }else if(ex.type==='multi'){
        assert.ok(Array.isArray(ex.answer)&&ex.answer.length>=1)
        assert.ok(ex.answer.every(i=>Boolean(ex.options[i])))
      }else if(ex.type==='numeric'){
        assert.ok(Number.isFinite(ex.expected))
        assert.equal(ex.placeholder,'请输入数值、分数或百分数',`Numeric exercise ${ex.id} must use unified leak-free placeholder`)
        assert.ok(!/\d/.test(ex.placeholder),`Numeric placeholder must not leak digits on ${ex.id}`)
      }else{
        assert.fail('Unknown exercise type: '+ex.type)
      }
    }
  }
  assert.equal(exIds.size,672)
})

test('roadmap covers all 4 original 1:1 tracks (112 total units, 112 published = 100%)',()=>{
  assert.equal(tracks.length,4)
  assert.equal(stages.length,6)
  assert.equal(allModules.length,112)
  assert.equal(new Set(allModules.map(m=>m.id)).size,112)
  const expectedCounts={'概率论':[25,25],'统计学':[27,27],'逻辑学':[46,46],'决策理论':[14,14]}
  const publishedIds=new Set()
  for(const tr of tracks){
    assert.ok(tr.books.length>=3&&tr.parts.length>=4)
    const partIds=new Set(tr.parts.map(p=>p.id))
    const live=tr.modules.filter(m=>m.status==='published')
    const [expTotal,expLive]=expectedCounts[tr.group]
    assert.equal(tr.modules.length,expTotal,`Unexpected total count for ${tr.group}`)
    assert.equal(live.length,expLive,`Unexpected published count for ${tr.group}`)
    for(const m of tr.modules){
      assert.match(m.id,/^[a-z0-9-]+$/)
      assert.ok(partIds.has(m.partId),`Unknown partId ${m.partId}`)
      assert.match(m.url,/^https:\/\//)
      assert.ok(m.title&&m.enTitle&&m.topics&&m.ref)
      if(m.status==='published') publishedIds.add(m.id)
    }
  }
  assert.deepEqual(publishedIds,new Set(chapters.map(c=>c.id)))
  assert.deepEqual(chapters.map(c=>c.id),allModules.filter(m=>m.status==='published').map(m=>m.id))
  for(const c of chapters){
    const m=allModules.find(x=>x.id===c.id)
    assert.equal(c.source[1],m.url,`Source URL mismatch between book.mjs and roadmap.mjs for ${c.id}`)
  }
  const stageStepIds=stages.flatMap(s=>s.steps.map(x=>x.chapterId))
  assert.equal(stageStepIds.length,chapters.length)
  assert.deepEqual(new Set(stageStepIds),new Set(chapters.map(c=>c.id)))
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
    assert.ok(papers[id].length,`Missing papers for ${id}`)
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

test('symbol glossary, per-chapter symbols across all 112 units, prereq links, and proof keyboard are complete and valid',()=>{
  const catIds=new Set(SYMBOL_CATEGORIES.map(c=>c.id))
  const chapterIds=new Set(chapters.map(c=>c.id))
  const symIds=new Set()
  const inlineToks=new Set()

  for(const s of SYMBOLS){
    assert.ok(s.id&&!symIds.has(s.id),`Duplicate or missing symbol id: ${s.id}`)
    symIds.add(s.id)
    assert.ok(catIds.has(s.category),`Unknown category ${s.category} on ${s.id}`)
    assert.ok(s.glyph&&s.name&&s.readAs&&s.meaning&&s.example,`Incomplete symbol entry: ${s.id}`)
    for(const tok of s.inlineTokens||[]){
      assert.ok(!inlineToks.has(tok),`Duplicate inlineToken ${tok} on ${s.id}`)
      inlineToks.add(tok)
    }
    for(const chId of Object.values(s.firstSeen||{})){
      assert.ok(chapterIds.has(chId),`firstSeen points to unpublished/unknown chapter ${chId} on ${s.id}`)
    }
  }

  for(const btn of PROOF_KEYBOARD){
    assert.ok(btn.glyph&&SYMBOL_BY_ID[btn.symId],`Invalid proof keyboard entry: ${btn.glyph}`)
  }

  // Every one of the 112 published chapters across all 4 tracks must have symbol metadata and valid prereq links
  assert.equal(chapters.length,112)
  for(const ch of chapters){
    const syms=getChapterSymbols(ch.id)
    assert.ok(syms.length>=1,`Expected chapter symbol metadata for ${ch.id}`)
    assert.ok(Array.isArray(CHAPTER_PREREQ_LINKS[ch.id]),`Expected prereq link list for ${ch.id}`)
    for(const depId of CHAPTER_PREREQ_LINKS[ch.id]){
      assert.ok(chapterIds.has(depId),`Invalid prereq link ${depId} on ${ch.id}`)
      assert.notEqual(depId,ch.id,`Self prereq link on ${ch.id}`)
    }
  }
  for(const chId of Object.keys(CHAPTER_SYMBOLS)){
    assert.ok(chapterIds.has(chId),`Unknown chapter id in CHAPTER_SYMBOLS: ${chId}`)
    for(const item of CHAPTER_SYMBOLS[chId]){
      const id=typeof item==='string'?item:item.id
      assert.ok(SYMBOL_BY_ID[id],`Unknown symbol ${id} in CHAPTER_SYMBOLS[${chId}]`)
    }
  }
  for(const chId of Object.keys(CHAPTER_PREREQ_LINKS)){
    assert.ok(chapterIds.has(chId),`Unknown chapter id in CHAPTER_PREREQ_LINKS: ${chId}`)
  }

  // Key cross-chapter & cross-discipline symbol reuse alerts across all 4 tracks
  for(const [chId,symId] of [
    ['prob-17','stationary-pi'],['prob-17','rho'],['prob-16','arrow'],['prob-19','conv-prob'],
    ['stat-07','indep-or-bottom'],['stat-14','beta'],['stat-16','alpha'],['stat-16','beta'],['stat-16','stationary-pi'],['stat-27','delta-diff'],
    ['logic-06','metavar'],['logic-15','proves'],['logic-19','delta-diff'],['logic-26','alpha'],['logic-26','lambda'],['logic-29','interp-I'],['logic-40','modal-box'],['logic-40','modal-diamond'],
    ['dec-02','alpha'],['dec-02','beta'],['dec-03','alpha'],['dec-05','indiff'],['dec-07','lambda'],['dec-08','eta']
  ]){
    assert.ok(getContextNote(chId,symId),`Expected context/reuse alert on ${chId} for ${symId}`)
  }

  // Verify all 4 track opening readings begin with 1.0 notation preliminaries in both EN and ZH
  for(const base of ['mit6041-lec01','ims-ch01','forallx-ch01','peterson-ch01']){
    const en=JSON.parse(readFileSync(new URL(`../readings/${base}.json`,import.meta.url),'utf8'))
    const zh=JSON.parse(readFileSync(new URL(`../readings/${base}-zh.json`,import.meta.url),'utf8'))
    assert.equal(en.length,zh.length,`Block count mismatch in ${base}`)
    assert.match(en[0][1],/^1\.0 /,`Missing 1.0 preliminaries heading in ${base}.json`)
    assert.match(zh[0][1],/^1\.0 /,`Missing 1.0 preliminaries heading in ${base}-zh.json`)
  }

  // Ensure Statistics never misuses Decision Theory's indifference symbol ∼ (U+223C) for distribution '~'
  for(const ch of chapters.filter(c=>c.group==='统计学')){
    const blob=JSON.stringify([ch.theorem,ch.formula,ch.formulaMl,ch.example,ch.task,ch.proof,ch.limit,ch.quiz,lessons[ch.id],exercises[ch.id]])
    assert.ok(!blob.includes('∼'),`Unexpected U+223C '∼' in Statistics chapter ${ch.id}; use ASCII '~' for distribution`)
    for(const doc of papers[ch.id]){
      for(const suf of ['.json','-zh.json']){
        const txt=readFileSync(new URL(`../readings/${doc.file}${suf}`,import.meta.url),'utf8')
        assert.ok(!txt.includes('∼'),`Unexpected U+223C '∼' in ${doc.file}${suf}`)
      }
    }
  }
})

test('math typography formatter handles all 4 subjects cleanly without mangling dataset snake_case names',async()=>{
  const prevDoc=globalThis.document
  globalThis.document={
    createDocumentFragment(){return{tag:'#frag',children:[],append(...n){this.children.push(...n)}}},
    createTextNode(t){return{tag:'#text',text:t}},
    createElement(tag){return{tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(...n){this.children.push(...n)},set textContent(t){this.children=[{tag:'#text',text:t}]}}}
  }
  const ser=n=>n.tag==='#text'?n.text:n.tag==='#frag'?n.children.map(ser).join(''):`<${n.tag}${n.attrs['data-sym']?`[${n.attrs['data-sym']}]`:''}>${n.children.map(ser).join('')}</${n.tag}>`
  try{
    const {renderMathText}=await import('../format.mjs')
    assert.equal(ser(renderMathText('head_l = 41 + 0.59 × total_l')),'head_l = 41 + 0.59 <span[cartesian]>×</span> total_l')
    assert.equal(ser(renderMathText('p̂_pool + H_A + R²_adj + e^η')),'<span[hat-est]>p̂</span><sub>pool</sub> + <span[null-hyp]>H<sub>A</sub></span> + <span[r-squared]>R²</span><sub>adj</sub> + e<sup><span[eta]>η</span></sup>')
    assert.equal(ser(renderMathText('Γ ⊢_basic 𝒜 ⇄ ℬ ∃!x')),'<span[gamma-set]>Γ</span> <span[proves]>⊢</span><sub>basic</sub> <span[metavar]>𝒜</span> <span[interderivable]>⇄</span> <span[metavar]>ℬ</span> <span[exists-unique]>∃!</span>x')
    assert.equal(ser(renderMathText('EU_CDT(a) = ∑ P(a □→ s)')),'EU<sub>CDT</sub>(a) = <span[sum]>∑</span> P(a <span[counterfactual]>□→</span> s)')
    assert.equal(ser(renderMathText('M_n →ᵖ μ ｜ ℐ ⊨ □P → ◇P')),'M<sub>n</sub> <span[conv-prob]>→ᵖ</span> <span[mu]>μ</span> ｜ <span[interp-I]>ℐ</span> <span[entails]>⊨</span> <span[modal-box]>□</span>P <span[arrow]>→</span> <span[modal-diamond]>◇</span>P')
  }finally{
    if(prevDoc===undefined) delete globalThis.document
    else globalThis.document=prevDoc
  }
})

test('smart formula & prose line-breaking splits multi-equations losslessly across all 112 units',async()=>{
  const {splitFormulaLines,splitProseIntoLines,extractInlineFormulaSegments}=await import('../format.mjs')
  const {splitEquationAst}=await import('../reader.mjs')

  // Multi-formula display splitting preserves conditional bars P(A | B) while splitting top-level separators
  assert.equal(splitFormulaLines('P(A | B) = P(A ∩ B) / P(B)').items.length,1)
  assert.equal(splitFormulaLines('P(A) ≥ 0　|　P(Ω) = 1　|　Aᵢ∩Aⱼ=∅ ⇒ P(⋃ Aᵢ) = ∑ P(Aᵢ)').items.length,3)
  assert.equal(splitFormulaLines('b₁ = r · (s_y / s_x),　b₀ = ȳ − b₁ x̄,　R² = 1 − SSE/SST = r²').items.length,3)
  const noteRes=splitFormulaLines('f* = (b p − q) / b = 优势期望 / 净赔率　（当 b = 1 时极简为 f* = p − q = 2p − 1！）')
  assert.equal(noteRes.items.length,2)
  assert.equal(noteRes.items[1].kind,'note')
  const axiomRes=splitFormulaLines('① 非空论域 𝒟 ≠ ∅　② 每个常元 c ↦ cᴵ ∈ 𝒟　③ 一元谓词 F ↦ Fᴵ ⊆ 𝒟')
  assert.equal(axiomRes.isList,true)
  assert.equal(axiomRes.items.length,3)

  // MathML equation splitting handles both direct `｜` and nested `mrow` wrappers, preserving P(A | B)
  assert.equal(splitEquationAst(chapters[0].formulaMl.slice(1)).length,2)
  assert.equal(splitEquationAst(chapters[1].formulaMl.slice(1)).length,2)
  const nestedBarEq=[['mrow',['mi','A'],['mo','='],['mn','1'],['mrow',['mspace'],['mo','｜'],['mspace']],['mi','B'],['mo','='],['mn','2']]]
  assert.equal(splitEquationAst(nestedBarEq).length,2)
  const condOnlyEq=[['mrow',['mi','P'],['mo','('],['mi','A'],['mo','|'],['mi','B'],['mo',')'],['mo','='],['mn','0.5']]]
  assert.equal(splitEquationAst(condOnlyEq),null)

  // Prose splitting & inline equation lifting must preserve 100% of text characters across all 112 chapters
  const checkLossless=txt=>{
    if(typeof txt!=='string'||!txt) return
    const rebuilt=splitProseIntoLines(txt).flatMap(l=>extractInlineFormulaSegments(l.text)).map(s=>s.text).join('')
    assert.equal(rebuilt,txt.replace(/\r?\n/g,''))
  }
  for(const c of chapters){
    for(const k of ['prerequisite','theorem','example','task','limit']) checkLossless(c[k])
    const l=lessons[c.id]
    checkLossless(l.check[0])
    checkLossless(l.check[1])
    for(const sec of l.sections){
      for(const b of sec.blocks){
        for(const k of ['text','body','statement','proof','note','problem','takeaway','myth','reality','counterexample','prompt','answer']){
          checkLossless(b[k])
        }
      }
    }
  }

  // Spot check structured breaks
  const thmLines=splitProseIntoLines(chapters[0].theorem)
  assert.equal(thmLines.filter(l=>l.kind==='item').length,3)
  assert.equal(thmLines.at(-1).kind,'tail')
  const prob08Think=lessons['prob-08'].sections.flatMap(s=>s.blocks).find(b=>b.type==='think').answer
  const prob08Segs=extractInlineFormulaSegments(prob08Think)
  assert.ok(prob08Segs.some(s=>s.kind==='eq'&&s.text.includes('F(x) = 1 − e⁻λˣ = u')))
})

test('all 112 chapters and every interactive lab mode render structured scenario/reading/tryThis briefings',async()=>{
  const prevDoc=globalThis.document
  function makeNode(tag){
    const node={
      tag,className:'',attrs:{},style:{},children:[],innerHTML:'',checked:false,disabled:false,value:'',
      setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v)},
      getAttribute(k){return this.attrs[k]??null},
      append(...kids){for(const k of kids){if(k?.tag==='#frag')this.children.push(...k.children);else if(typeof k==='string')this.children.push({tag:'#text',text:k});else if(k)this.children.push(k)}},
      replaceChildren(...kids){this.children=[];this.append(...kids)},
      querySelector(sel){
        if(sel==='input') return findAll(this,n=>n.tag==='input')[0]||null
        if(sel==='output') return findAll(this,n=>n.tag==='output')[0]||null
        return null
      },
      dispatchEvent(){if(this.oninput)this.oninput()},
      get lastElementChild(){return this.children[this.children.length-1]||null},
      set textContent(t){this.children=[{tag:'#text',text:String(t)}]},
      get textContent(){return collectText(this)}
    }
    return node
  }
  const collectText=n=>n.tag==='#text'?n.text:(n.children||[]).map(collectText).join('')
  const findAll=(root,pred)=>{
    const out=[]
    const walk=n=>{if(!n||n.tag==='#text')return;if(pred(n))out.push(n);for(const c of n.children||[])walk(c)}
    walk(root)
    return out
  }
  globalThis.document={
    createDocumentFragment(){return makeNode('#frag')},
    createTextNode(t){return{tag:'#text',text:String(t)}},
    createElement(tag){return makeNode(tag)}
  }

  try{
    const {LAB_GUIDES}=await import('../content/lab-guides.mjs')
    const {mountLab}=await import('../labs.mjs')

    // 1. Validate every guide object in LAB_GUIDES
    assert.ok(Object.keys(LAB_GUIDES).length>=113)
    for(const [k,v] of Object.entries(LAB_GUIDES)){
      const entries=v.modes?Object.entries(v.modes):[['default',v]]
      for(const [mk,g] of entries){
        for(const field of ['title','scenario','reading','tryThis']){
          assert.ok(typeof g[field]==='string'&&g[field].trim().length>=10,`Short/missing ${field} on ${k}.${mk}`)
        }
      }
    }

    const assertValidBrief=(root,ctx)=>{
      const briefs=findAll(root,n=>n.tag==='article'&&n.className==='lab-brief')
      assert.equal(briefs.length,1,`Expected exactly 1 lab-brief for ${ctx}, got ${briefs.length}`)
      const dts=findAll(briefs[0],n=>n.tag==='dt').map(n=>n.textContent)
      const dds=findAll(briefs[0],n=>n.tag==='dd').map(n=>n.textContent.trim())
      assert.deepEqual(dts,['案例背景','统计与展示','动手观察'],`Unexpected dt labels on ${ctx}`)
      assert.ok(dds.every(t=>t.length>=15),`Empty/short dd text on ${ctx}`)
    }

    // 2. Mount every single one of the 112 published chapters and click through every top-level mode tab
    for(const ch of chapters){
      const root=makeNode('div')
      mountLab(root,ch.lab)
      assertValidBrief(root,`${ch.id} (${ch.lab}) initial`)

      const tabBars=findAll(root,n=>n.className==='lab-tabs')
      if(tabBars.length){
        const initialButtons=tabBars[0].children.filter(c=>c.tag==='button'&&typeof c.onclick==='function')
        for(let i=0;i<initialButtons.length;i++){
          const freshBars=findAll(root,n=>n.className==='lab-tabs')
          const btn=freshBars[0]?.children.filter(c=>c.tag==='button')[i]
          if(!btn||typeof btn.onclick!=='function') continue
          btn.onclick()
          assertValidBrief(root,`${ch.id} (${ch.lab}) tab#${i} (${btn.textContent})`)
        }
      }
    }

    // 3. Verify specific user-cited example (prob-01 Mode B) explicitly explains counting C(n, i) and P(n, k)
    const prob01Root=makeNode('div')
    mountLab(prob01Root,'counting')
    const modeBBtn=findAll(prob01Root,n=>n.tag==='button'&&n.textContent.includes('模式 B'))[0]
    assert.ok(modeBBtn,'Expected Mode B button in counting lab')
    modeBBtn.onclick()
    const briefText=findAll(prob01Root,n=>n.className==='lab-brief')[0].textContent
    assert.ok(briefText.includes('候选人')&&briefText.includes('组合数')&&briefText.includes('抽取个数'),`Expected concrete counting scenario in prob-01 Mode B brief`)

    // 4. Verify Statistics lab guides never use Decision Theory's indifference symbol '∼'
    for(const ch of chapters.filter(c=>c.group==='统计学')){
      const entry=LAB_GUIDES[ch.lab]
      if(entry) assert.ok(!JSON.stringify(entry).includes('∼'),`Unexpected U+223C in lab guide for ${ch.id}`)
    }
  }finally{
    if(prevDoc===undefined) delete globalThis.document
    else globalThis.document=prevDoc
  }
})
