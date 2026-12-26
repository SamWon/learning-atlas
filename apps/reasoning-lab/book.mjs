import {chapters, syllabus} from './content/book.mjs'
import {lessons} from './content/lessons.mjs'
import {exercises} from './content/exercises.mjs'
import {stages, tracks} from './content/roadmap.mjs'
import {showSources, typeset} from './reader.mjs'
import {mountLab} from './labs.mjs'
import {checkNumericAnswer} from './math.mjs'

const $=id=>document.getElementById(id)
const storageKeyV2='reasoninglab:book:v2'
const storageKeyV1='reasoninglab:book:v1'
const find=id=>chapters.find(c=>c.id===id)
const make=(tag,text,className='')=>{
  const el=document.createElement(tag)
  if(text!==undefined&&text!==null) el.textContent=text
  if(className) el.className=className
  return el
}

function emptyChapterRecord(){
  return {work:'',self:false,pass:'',tries:0,hinted:false,failed:false,exercises:{}}
}
function emptyExRecord(){
  return {pass:'',tries:0,hinted:false,failed:false}
}

function validateExRecord(e){
  if(!e||typeof e!=='object') throw Error('练习记录格式错误')
  if(!['','assisted','solo'].includes(e.pass)||!Number.isSafeInteger(e.tries)||e.tries<0||
     typeof e.hinted!=='boolean'||typeof e.failed!=='boolean') throw Error('练习字段无效')
  return {pass:e.pass,tries:e.tries,hinted:e.hinted,failed:e.failed}
}

function validate(value){
  if((value?.version!==1&&value?.version!==2)||!find(value.last)||!value.records||Array.isArray(value.records)){
    throw Error('备份版本或章节不匹配')
  }
  const records={}
  for(const [key,r] of Object.entries(value.records)){
    if(!find(key)||typeof r?.work!=='string'||r.work.length>20000||
       typeof r.self!=='boolean'||typeof r.hinted!=='boolean'||typeof r.failed!=='boolean'||
       !['','assisted','solo'].includes(r.pass)||!Number.isSafeInteger(r.tries)||r.tries<0){
      throw Error('备份记录格式错误')
    }
    const exMap={}
    if(r.exercises&&typeof r.exercises==='object'&&!Array.isArray(r.exercises)){
      const validIds=new Set((exercises[key]||[]).map(ex=>ex.id))
      for(const [exId,exRec] of Object.entries(r.exercises)){
        if(!validIds.has(exId)) continue
        exMap[exId]=validateExRecord(exRec)
      }
    }
    records[key]={work:r.work,self:r.self,hinted:r.hinted,failed:r.failed,pass:r.pass,tries:r.tries,exercises:exMap}
  }
  const fontScale=Number.isFinite(value.fontScale)?Math.min(1.25,Math.max(0.88,value.fontScale)):1
  return {version:2,last:value.last,fontScale,records}
}

let state={version:2,last:chapters[0].id,fontScale:1,records:{}}
let valid=true
try{
  const rawV2=localStorage.getItem(storageKeyV2)
  const rawV1=rawV2?null:localStorage.getItem(storageKeyV1)
  if(rawV2) state=validate(JSON.parse(rawV2))
  else if(rawV1) state=validate(JSON.parse(rawV1))
}catch{
  valid=false
  $('warning').textContent='无法读取旧记录，已暂停写入。可导出本次进度，或恢复有效备份。'
  $('warning').hidden=false
}

function save(){
  if(!valid) return
  try{ localStorage.setItem(storageKeyV2,JSON.stringify(state)) }
  catch{ $('warning').hidden=false }
}

function applyFontScale(){
  document.documentElement.style.setProperty('--font-scale',String(state.fontScale||1))
}
applyFontScale()

function chapterStats(chId){
  const list=exercises[chId]||[]
  const r=state.records[chId]
  let solo=0,done=0,tries=0
  for(const ex of list){
    const er=r?.exercises?.[ex.id]
    if(er){
      tries+=er.tries
      if(er.pass){
        done++
        if(er.pass==='solo') solo++
      }
    }
  }
  // Backward compatibility with legacy v1 pass flag if exercises map is still empty
  if(!done&&r?.pass){
    done=1
    if(r.pass==='solo') solo=1
    tries=Math.max(tries,r.tries||0)
  }
  return {total:list.length,done,solo,tries,self:Boolean(r?.self)}
}

function syncChapterPass(chId){
  const r=state.records[chId]
  if(!r) return
  const st=chapterStats(chId)
  r.tries=st.tries
  if(st.total>0&&st.done===st.total) r.pass=st.solo===st.total?'solo':'assisted'
  else if(st.done>0) r.pass='assisted'
  else r.pass=''
}

const lastInGroup=new Map()
function updateMenu(){
  const currentCh=find(state.last)||chapters[0]
  const subject=currentCh.group
  lastInGroup.set(subject,currentCh.id)

  let totalEx=0,soloEx=0,masteredChapters=0
  for(const ch of chapters){
    const st=chapterStats(ch.id)
    totalEx+=st.total
    soloEx+=st.solo
    if(st.total>0&&st.solo===st.total) masteredChapters++
  }
  $('meter').max=totalEx
  $('meter').value=soloEx
  $('progress').textContent=`独立掌握 ${soloEx} / ${totalEx} 题 · 完结 ${masteredChapters} / ${chapters.length} 节`

  $('subjects').replaceChildren()
  $('contents').replaceChildren()
  for(const [name] of syllabus){
    const units=chapters.filter(ch=>ch.group===name)
    if(!units.length) continue
    const pick=make('button',name)
    pick.type='button'
    pick.setAttribute('aria-pressed',String(name===subject))
    pick.onclick=()=>{
      setRoadmapVisible(false)
      if(name!==subject) location.hash=lastInGroup.get(name)||units[0].id
    }
    $('subjects').append(pick)
    const group=document.createElement('div')
    if(name===subject) group.className='current'
    group.append(make('h3',name))
    $('contents').append(group)
    for(const ch of units){
      const a=document.createElement('a')
      a.href='#'+ch.id
      a.onclick=()=>setRoadmapVisible(false)
      if(state.last===ch.id&&$('roadmap-view').hidden) a.setAttribute('aria-current','page')
      const st=chapterStats(ch.id)
      const labelWrap=make('span',`${ch.code} · ${ch.title}`,'nav-title')
      const mark=st.total>0&&st.solo===st.total?'●':st.done>0?'◐':''
      const badge=make('span',st.done>0?`${mark} ${st.done}/${st.total}`:'','nav-badge')
      a.append(labelWrap,badge)
      group.append(a)
    }
  }
}

// Render structured university-textbook companion lesson
function renderBlock(block){
  if(block.type==='p') return make('p',block.text)
  if(block.type==='def'||block.type==='thm'){
    const card=make('div','','callout callout-'+block.type)
    card.append(make('div',block.title,'callout-title'))
    card.append(make('p',block.body||block.statement))
    if(block.formula) card.append(make('div',block.formula,'callout-formula'))
    if(block.proof){
      const p=make('p','','callout-proof')
      p.append(make('strong','推导要点：'),block.proof)
      card.append(p)
    }
    if(block.note) card.append(make('p',block.note,'callout-note'))
    return card
  }
  if(block.type==='example'){
    const card=make('div','','callout callout-example')
    const head=make('div','','callout-title')
    head.append(make('span',block.num,'ex-badge'),document.createTextNode(' '+block.title))
    card.append(head)
    const prob=make('p','','ex-problem')
    prob.append(make('strong','题目：'),block.problem)
    card.append(prob)
    const ol=make('ol','','ex-steps')
    for(const step of block.steps) ol.append(make('li',step))
    card.append(ol)
    if(block.takeaway){
      const t=make('p','','ex-takeaway')
      t.append(make('strong','核心启示：'),block.takeaway)
      card.append(t)
    }
    return card
  }
  if(block.type==='pitfall'){
    const card=make('div','','callout callout-pitfall')
    card.append(make('div',block.title,'callout-title'))
    const myth=make('p','')
    myth.append(make('strong','常见误解：'),block.myth)
    const real=make('p','')
    real.append(make('strong','严格辨析：'),block.reality)
    card.append(myth,real)
    if(block.counterexample){
      const ce=make('p','','pitfall-ce')
      ce.append(make('strong','反例与证明：'),block.counterexample)
      card.append(ce)
    }
    return card
  }
  if(block.type==='think'){
    const box=make('div','','inline-think')
    box.append(make('p',block.prompt,'think-prompt'))
    const det=document.createElement('details')
    det.append(make('summary','展开核对随堂解析'),make('div',block.answer,'details-body think-answer'))
    box.append(det)
    return box
  }
  if(block.type==='list'){
    const list=document.createElement(block.ordered?'ol':'ul')
    list.className='lesson-list'
    for(const item of block.items) list.append(make('li',item))
    return list
  }
  if(block.type==='table'){
    const wrap=make('div','','table-wrapper')
    wrap.tabIndex=0
    wrap.setAttribute('role','region')
    wrap.setAttribute('aria-label',block.caption||'数据对比表')
    const table=document.createElement('table')
    if(block.caption) table.append(make('caption',block.caption))
    const thead=document.createElement('thead')
    const hr=document.createElement('tr')
    for(const h of block.headers){
      const th=make('th',h)
      th.scope='col'
      hr.append(th)
    }
    thead.append(hr)
    const tbody=document.createElement('tbody')
    for(const row of block.rows){
      const tr=document.createElement('tr')
      row.forEach((cell,j)=>{
        const el=make(j===0?'th':'td',cell)
        if(j===0) el.scope='row'
        tr.append(el)
      })
      tbody.append(tr)
    }
    table.append(thead,tbody)
    wrap.append(table)
    return wrap
  }
  return make('p','')
}

function showLesson(lesson){
  const concepts=$('concepts')
  concepts.replaceChildren()
  for(const c of lesson.keyConcepts||[]){
    const card=make('div','','concept-card')
    card.append(
      make('div',c.term,'concept-zh'),
      make('div',c.en,'concept-en'),
      make('p',c.summary,'concept-desc')
    )
    concepts.append(card)
  }

  const root=$('notes')
  root.replaceChildren()
  for(const sec of lesson.sections){
    const blockWrap=make('div','','lesson-subsection')
    blockWrap.append(make('h3',sec.heading))
    for(const b of sec.blocks) blockWrap.append(renderBlock(b))
    root.append(blockWrap)
  }
  $('challenge').textContent=lesson.check[0]
  $('answer').textContent=lesson.check[1]
  $('reveal').open=false
}

// Multi-type exercise engine (choice, multi, numeric) with retry & reset
function renderExercises(ch){
  const list=exercises[ch.id]||[]
  const r=state.records[ch.id]
  r.exercises??={}
  const root=$('exercise-list')
  root.replaceChildren()

  function updateSummary(){
    syncChapterPass(ch.id)
    const st=chapterStats(ch.id)
    $('quiz-summary').textContent=`本节进度：已完成 ${st.done} / ${st.total} 题（其中独立首次答对 ${st.solo} 题）`
    updateMenu()
    save()
  }

  list.forEach((ex,idx)=>{
    const er=r.exercises[ex.id]??=emptyExRecord()
    const card=make('div','','ex-card'+(er.pass?' is-solved':''))
    const head=make('div','','ex-head')
    const typeLabel={choice:'单选',multi:'多选',numeric:'数值 / 分数填空'}[ex.type]
    head.append(
      make('span',`第 ${idx+1} 题`,'ex-num'),
      make('span',ex.tag,'ex-tag'),
      make('span',typeLabel,'ex-type')
    )
    const statusChip=make('span',er.pass==='solo'?'● 独立答对':er.pass==='assisted'?'○ 辅助答对':'','ex-status')
    head.append(statusChip)

    const prompt=make('p',ex.prompt,'ex-prompt')
    const body=make('div','','ex-body')
    const foot=make('div','','ex-foot')
    const hintBtn=make('button','查看提示','ex-hint-btn')
    hintBtn.type='button'
    const retryBtn=make('button','重做本题','ex-retry-btn')
    retryBtn.type='button'
    retryBtn.hidden=!er.pass
    const feedback=make('p','','ex-feedback')
    feedback.setAttribute('role','status')
    if(er.pass) feedback.textContent=(er.pass==='solo'?'已独立答对。':'已答对。')+ex.solution

    function markSolved(){
      if(!er.pass) er.pass=er.failed||er.hinted?'assisted':'solo'
      card.classList.add('is-solved')
      statusChip.textContent=er.pass==='solo'?'● 独立答对':'○ 辅助答对'
      feedback.className='ex-feedback is-right'
      feedback.textContent='正确！'+ex.solution
      retryBtn.hidden=false
      updateSummary()
    }

    hintBtn.onclick=()=>{
      er.hinted=true
      feedback.className='ex-feedback is-hint'
      feedback.textContent='提示：'+ex.hint
      save()
    }

    function buildInteraction(){
      body.replaceChildren()
      if(ex.type==='choice'){
        const opts=make('div','','ex-options')
        ex.options.forEach((opt,i)=>{
          const b=make('button',`${String.fromCharCode(65+i)}　${opt}`)
          b.type='button'
          if(er.pass){
            b.disabled=true
            if(i===ex.answer) b.className='right'
          }
          b.onclick=()=>{
            er.tries++
            if(i===ex.answer){
              b.className='right'
              for(const other of opts.children) other.disabled=true
              hintBtn.disabled=true
              markSolved()
            }else{
              er.failed=true
              b.className='wrong'
              b.disabled=true
              const why=ex.wrongNotes?.[i]||'再检查一遍前提与方向。'
              feedback.className='ex-feedback is-wrong'
              feedback.textContent='再想想：'+why
              save()
            }
          }
          opts.append(b)
        })
        body.append(opts)
      }else if(ex.type==='multi'){
        const opts=make('div','','ex-multi')
        const checks=[]
        ex.options.forEach((opt,i)=>{
          const lab=make('label','','multi-option')
          const cb=document.createElement('input')
          cb.type='checkbox'
          cb.value=String(i)
          if(er.pass){
            cb.disabled=true
            if(ex.answer.includes(i)){ cb.checked=true; lab.classList.add('right') }
          }
          lab.append(cb,make('span',`${String.fromCharCode(65+i)}　${opt}`))
          checks.push({cb,lab,i})
          opts.append(lab)
        })
        const submit=make('button','提交多选答案','primary-btn small-btn')
        submit.type='button'
        submit.disabled=Boolean(er.pass)
        submit.onclick=()=>{
          const picked=checks.filter(x=>x.cb.checked).map(x=>x.i)
          if(!picked.length){
            feedback.className='ex-feedback is-wrong'
            feedback.textContent='请至少勾选一个选项后再提交。'
            return
          }
          er.tries++
          const exact=picked.length===ex.answer.length&&picked.every((v,k)=>v===ex.answer[k])
          if(exact){
            checks.forEach(({cb,lab,i})=>{
              cb.disabled=true
              lab.classList.remove('wrong')
              if(ex.answer.includes(i)) lab.classList.add('right')
            })
            submit.disabled=true
            hintBtn.disabled=true
            markSolved()
          }else{
            er.failed=true
            feedback.className='ex-feedback is-wrong'
            const missing=ex.answer.filter(a=>!picked.includes(a)).length
            const extra=picked.filter(p=>!ex.answer.includes(p)).length
            feedback.textContent=`尚未完全正确（漏选 ${missing} 项，错选 ${extra} 项）。请结合提示逐项检验反例。`
            save()
          }
        }
        body.append(opts,submit)
      }else if(ex.type==='numeric'){
        const row=make('div','','num-row')
        const input=document.createElement('input')
        input.type='text'
        input.inputMode='decimal'
        input.placeholder=ex.placeholder||'输入小数、百分数或分数（如 2/13）'
        input.setAttribute('aria-label',`第 ${idx+1} 题答案`)
        input.disabled=Boolean(er.pass)
        const submit=make('button','核对答案','primary-btn small-btn')
        submit.type='button'
        submit.disabled=Boolean(er.pass)
        const check=()=>{
          const res=checkNumericAnswer(input.value,ex.expected,{tol:ex.tol,unit:ex.unit})
          if(!res.valid){
            feedback.className='ex-feedback is-wrong'
            feedback.textContent='格式无法识别，请输入纯数字、百分数（如 27.1%）或分数（如 13/51）。'
            return
          }
          er.tries++
          if(res.correct){
            input.disabled=true
            submit.disabled=true
            hintBtn.disabled=true
            markSolved()
          }else{
            er.failed=true
            feedback.className='ex-feedback is-wrong'
            feedback.textContent='数值偏差较大，请核对单位或中间步骤，也可以先点“查看提示”。'
            save()
          }
        }
        submit.onclick=check
        input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check()}}
        row.append(input,submit)
        body.append(row)
      }
    }

    retryBtn.onclick=()=>{
      Object.assign(er,emptyExRecord())
      r.exercises[ex.id]=er
      card.classList.remove('is-solved')
      statusChip.textContent=''
      feedback.textContent=''
      feedback.className='ex-feedback'
      hintBtn.disabled=false
      retryBtn.hidden=true
      buildInteraction()
      updateSummary()
    }

    buildInteraction()
    foot.append(hintBtn,retryBtn)
    card.append(head,prompt,body,foot,feedback)
    root.append(card)
  })

  $('quiz-reset').onclick=()=>{
    r.exercises={}
    r.pass=''
    r.tries=0
    r.hinted=false
    r.failed=false
    renderExercises(ch)
  }
  updateSummary()
}

// Render authoritative Learning Plan & Curriculum Roadmap view
function renderRoadmap(){
  const stageRoot=$('roadmap-stages')
  stageRoot.replaceChildren(make('h2','一、跨学科六阶段完整学习路径','roadmap-sec-title'))
  const stageGrid=make('div','','stage-grid')
  for(const st of stages){
    const card=make('div','','stage-card')
    const head=make('div','','stage-head')
    head.append(make('span',st.code,'stage-code'),make('span',st.hours,'stage-hours'))
    card.append(head,make('h3',st.title),make('p',st.summary,'stage-summary'))
    if(st.steps.length){
      const ul=make('ul','','stage-steps')
      for(const step of st.steps){
        const ch=find(step.chapterId)
        if(!ch) continue
        const stat=chapterStats(ch.id)
        const li=document.createElement('li')
        const a=make('a',`${ch.code} · ${ch.group} · ${ch.title}`)
        a.href='#'+ch.id
        a.onclick=()=>setRoadmapVisible(false)
        const badge=make('span',stat.done>0?`${stat.done}/${stat.total} 题`:'待开始','stage-badge'+(stat.solo===stat.total&&stat.total>0?' done':''))
        const top=make('div','','stage-step-top')
        top.append(a,badge)
        li.append(top,make('p',step.why,'stage-why'))
        ul.append(li)
      }
      card.append(ul)
    }
    stageGrid.append(card)
  }
  stageRoot.append(stageGrid)

  const trackRoot=$('roadmap-tracks')
  trackRoot.replaceChildren(make('h2','二、四大学科公认优秀课本对标与完整目录','roadmap-sec-title'))
  for(const tr of tracks){
    const sec=make('div','','track-card')
    const head=make('div','','track-head')
    head.append(make('h3',`${tr.group} · ${tr.en}`),make('p',tr.tagline))
    sec.append(head)

    const bookGrid=make('div','','book-grid')
    for(const b of tr.books){
      const bc=make('div','','book-ref')
      const link=make('a',b.title+' ↗','book-ref-title')
      link.href=b.url
      link.target='_blank'
      link.rel='noopener noreferrer'
      bc.append(link,make('div',`${b.author} · ${b.license}`,'book-ref-meta'),make('p',b.role,'book-ref-role'))
      bookGrid.append(bc)
    }
    sec.append(bookGrid)

    const tblWrap=make('div','','table-wrapper')
    tblWrap.tabIndex=0
    tblWrap.setAttribute('role','region')
    tblWrap.setAttribute('aria-label',tr.group+'完整课程大纲')
    const table=document.createElement('table')
    table.className='roadmap-table'
    table.innerHTML='<thead><tr><th>编号</th><th>章节主题</th><th>状态</th><th>前置</th><th>对标教材章节</th><th>核心知识点</th></tr></thead>'
    const tbody=document.createElement('tbody')
    for(const m of tr.modules){
      const row=document.createElement('tr')
      row.append(make('td',m.code))
      const titleCell=document.createElement('td')
      if(m.id){
        const a=make('a',m.title)
        a.href='#'+m.id
        a.onclick=()=>setRoadmapVisible(false)
        titleCell.append(a)
      }else{
        titleCell.textContent=m.title
      }
      const statCell=document.createElement('td')
      if(m.id){
        const st=chapterStats(m.id)
        statCell.append(make('span',st.solo===st.total&&st.total>0?'已掌握':`已上线 (${st.done}/${st.total})`,'status-pill live'))
      }else{
        statCell.append(make('span','规划中 · '+m.hours,'status-pill planned'))
      }
      row.append(titleCell,statCell,make('td',m.prereq),make('td',m.ref),make('td',m.topics))
      tbody.append(row)
    }
    table.append(tbody)
    tblWrap.append(table)
    sec.append(tblWrap)
    trackRoot.append(sec)
  }
}

function setRoadmapVisible(show){
  $('lesson-view').hidden=show
  $('roadmap-view').hidden=!show
  $('toggle-roadmap').setAttribute('aria-pressed',String(show))
  $('open-roadmap-side').parentElement.hidden=show
  if(show){
    renderRoadmap()
    document.title='学习规划与课程路线图 · ReasoningLab'
    $('roadmap-view').focus({preventScroll:true})
    window.scrollTo(0,0)
  }else{
    const ch=find(state.last)||chapters[0]
    document.title=ch.title+' · ReasoningLab'
  }
  updateMenu()
}

$('toggle-roadmap').onclick=()=>setRoadmapVisible($('roadmap-view').hidden)
$('open-roadmap-side').onclick=()=>setRoadmapVisible(true)
$('close-roadmap').onclick=()=>setRoadmapVisible(false)

function render(){
  const hashId=location.hash.slice(1)
  if(hashId==='roadmap'){
    setRoadmapVisible(true)
    return
  }
  const ch=find(hashId)||find(state.last)||chapters[0]
  const index=chapters.indexOf(ch)
  state.last=ch.id
  const r=state.records[ch.id]??=emptyChapterRecord()
  r.exercises??={}
  const lesson=lessons[ch.id]

  setRoadmapVisible(false)
  document.title=ch.title+' · ReasoningLab'
  for(const key of ['title','lead','goal','prerequisite','theorem','example','task','limit']){
    $(key).textContent=ch[key]
  }
  $('chapter').textContent=`${ch.group}　/　${ch.code} · 第 ${String(index+1).padStart(2,'0')} 节`
  $('hero-meta').textContent=`预计深度精读 ${lesson.meta.readingMinutes} 分钟 · ${lesson.meta.difficulty}`

  // Reference textbook chips
  const refs=$('refs')
  refs.replaceChildren()
  for(const ref of lesson.meta.references||[]){
    refs.append(make('span',`${ref.book} (${ref.section})`,'ref-chip'))
  }

  // Render MathML core formula if provided
  const formulaEl=$('formula')
  if(ch.formulaMl){
    formulaEl.replaceChildren(typeset(ch.formulaMl))
  }else{
    formulaEl.textContent=ch.formula
  }

  showSources($('papers'),ch.id)
  showLesson(lesson)
  $('source').textContent=ch.source[0]+' ↗'
  $('source').href=ch.source[1]

  $('steps').replaceChildren(...ch.proof.map(step=>make('li',step)))
  $('solution').open=$('prereq').open=false
  $('work').maxLength=20000
  $('work').value=r.work
  $('work').oninput=()=>{r.work=$('work').value; save()}
  $('self').checked=r.self
  $('self').onchange=()=>{r.self=$('self').checked; save()}

  mountLab($('experiment'),ch.lab)
  renderExercises(ch)

  for(const [id,d] of [['prev',-1],['next',1]]){
    const target=chapters[index+d]
    $(id).hidden=!target
    if(target){
      $(id).textContent=(d===1?'下一节 · ':'上一节 · ')+(target.group===ch.group?'':target.group+' · ')+target.title
      $(id).href='#'+target.id
    }
  }
  $('case').hidden=ch.id!=='independence'||!$('case').childElementCount
  save()
  window.scrollTo(0,0)
}

// Proof draft structure templates + expanded symbol keyboard
const insertAtCursor=text=>{
  const t=$('work')
  if(t.value.length+text.length<=t.maxLength){
    t.setRangeText(text,t.selectionStart,t.selectionEnd,'end')
    t.focus()
    t.oninput()
  }
}
for(const tpl of ['已知前提：','由定义得：','分类讨论：','反证假设：','构造反例：','证毕 ∎']){
  const b=make('button',tpl,'tpl-btn')
  b.type='button'
  b.onclick=()=>insertAtCursor((($('work').value&&!$('work').value.endsWith('\n'))?'\n':'')+tpl)
  $('templates').append(b)
}
for(const symbol of '∀∃∈∉∩∪⊆∅¬∧∨→⇒⇔≠≤≥≈∑∏∫∞Ωᶜ₁₂ₙᵢ·×±'){
  const b=make('button',symbol)
  b.type='button'
  b.onclick=()=>insertAtCursor(symbol)
  $('keyboard').append(b)
}

// Font size adjustment
$('font-dec').onclick=()=>{
  state.fontScale=Math.max(0.88,Number(((state.fontScale||1)-0.06).toFixed(2)))
  applyFontScale()
  save()
}
$('font-inc').onclick=()=>{
  state.fontScale=Math.min(1.24,Number(((state.fontScale||1)+0.06).toFixed(2)))
  applyFontScale()
  save()
}

// Sticky section navigation with smooth scroll, focus management, and scrollspy
const sectionLinks=Array.from(document.querySelectorAll('#section-nav a'))
const sectionTargets=sectionLinks.map(a=>$(a.getAttribute('href').slice(1))).filter(Boolean)

sectionLinks.forEach(a=>{
  a.onclick=e=>{
    e.preventDefault()
    const target=$(a.getAttribute('href').slice(1))
    if(!target) return
    if(target.id==='reading'&&$('papers').firstElementChild) $('papers').firstElementChild.open=true
    target.scrollIntoView({behavior:'smooth',block:'start'})
    target.focus({preventScroll:true})
  }
})

// Scrollspy: native scroll-target-group when supported + IntersectionObserver fallback
if(CSS.supports('scroll-target-group: auto')){
  const syncAria=()=>{
    const active=document.querySelector('#section-nav a:target-current')
    sectionLinks.forEach(link=>link.setAttribute('aria-current',link===active?'true':'false'))
  }
  syncAria()
  document.addEventListener('scrollend',syncAria)
}else{
  const spy=new IntersectionObserver(entries=>{
    const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)
    if(!visible.length) return
    const id=visible[0].target.id
    sectionLinks.forEach(link=>{
      const isActive=link.getAttribute('href')==='#'+id
      link.classList.toggle('target-current',isActive)
      link.setAttribute('aria-current',isActive?'true':'false')
    })
  },{rootMargin:'-18% 0px -65% 0px',threshold:0})
  sectionTargets.forEach(sec=>spy.observe(sec))
}

// Scroll progress indicator fallback when CSS animation-timeline: scroll() is unsupported
if(!CSS.supports('animation-timeline','scroll()')){
  const bar=$('scroll-progress')
  const updateBar=()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight
    const pct=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0
    bar.style.transform=`scaleX(${pct})`
  }
  window.addEventListener('scroll',updateBar,{passive:true})
  window.addEventListener('resize',updateBar,{passive:true})
  updateBar()
}

// Records modal dialog (closedby="any" + pointer fallback + returnValue reset)
const historyDialog=$('history')
historyDialog.addEventListener('close',()=>{historyDialog.returnValue=''})
if(!('closedBy' in HTMLDialogElement.prototype)){
  const outside=(e,d)=>{
    const r=d.getBoundingClientRect()
    return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
  }
  let downOut=false
  historyDialog.addEventListener('pointerdown',e=>{downOut=outside(e,historyDialog)})
  historyDialog.addEventListener('pointerup',e=>{if(downOut&&outside(e,historyDialog)) historyDialog.close()})
}

$('records').onclick=()=>{
  $('results').replaceChildren(...chapters.map(ch=>{
    const st=chapterStats(ch.id)
    const status=st.solo===st.total&&st.total>0?'● 全部独立掌握':st.done>0?`◐ 已完成 ${st.done}/${st.total} 题（独立 ${st.solo}）`:'未开始'
    const a=make('a',`${ch.code} · ${ch.group} · ${ch.title}　${status}${st.self?' · 证明已自检':''}`)
    a.href='#'+ch.id
    a.onclick=()=>{historyDialog.close(); setRoadmapVisible(false); if(state.last===ch.id) render()}
    return a
  }))
  $('message').textContent=''
  historyDialog.showModal()
}
$('backup').onclick=()=>{
  const a=make('a','')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  a.download='reasoning-lab-backup.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('restore').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const file=$('file').files[0]
  if(!file) return
  $('file').value=''
  try{
    if(file.size>2000000) throw Error('文件过大')
    const next=validate(JSON.parse(await file.text()))
    if(!confirm('用备份替换此浏览器中的数学学习记录及证明草稿？')) return
    localStorage.setItem(storageKeyV2,JSON.stringify(next))
    state=next
    valid=true
    applyFontScale()
    $('warning').hidden=true
    history.replaceState(null,'','#'+state.last)
    render()
    historyDialog.close()
  }catch{
    $('message').textContent='未恢复。请检查备份格式、大小或浏览器存储权限。'
  }
}

window.addEventListener('hashchange',render)
render()

// Optional Atlas & MacroPulse public case bridge
if(document.documentElement.hasAttribute('data-atlas')){
  $('home').hidden=false
  const id=new URLSearchParams(location.search).get('case')
  if(/^\d{4}-\d\d-\d\d_[\w.-]{1,100}$/.test(id||'')){
    fetch('./cases.json').then(r=>r.json()).then(list=>{
      const item=list.find(c=>c.id===id)
      if(!item) return
      const a=make('a','返回 MacroPulse 原案例 ↗')
      a.href='../macro-pulse/?date='+id.slice(0,10)+'#case-'+id.slice(11)
      $('case').append(make('strong','市场异动 · '+id.slice(0,10)),make('p',item.title),make('p',item.quote),
        make('p','简报先筛选波动较大的对象。下面的独立模型只演示筛选效应，无法推断实际涨跌概率或原因。'),a)
      $('case').hidden=state.last!=='independence'
    }).catch(()=>{})
  }
}
