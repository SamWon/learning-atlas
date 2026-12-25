import {chapters, syllabus} from './content/book.mjs'
import {lessons} from './content/lessons.mjs'
import {showSources} from './reader.mjs'
import {mountLab} from './labs.mjs'

const $=id=>document.getElementById(id)
const storageKey='reasoninglab:book:v1'
const find=id=>chapters.find(c=>c.id===id)
const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
function validate(value) {
  if(value?.version!==1 || !find(value.last) || !value.records || Array.isArray(value.records)) throw Error('备份版本或章节不匹配')
  const records={}
  for (const [key,r] of Object.entries(value.records)) {
    if(!find(key) || typeof r?.work!=='string' || r.work.length>20000 ||
       typeof r.self!=='boolean' || typeof r.hinted!=='boolean' || typeof r.failed!=='boolean' ||
       !['','assisted','solo'].includes(r.pass) || !Number.isSafeInteger(r.tries) || r.tries<0) throw Error('备份记录格式错误')
    const {work,self,hinted,failed,pass,tries}=r
    records[key]={work,self,hinted,failed,pass,tries}
  }
  return {version:1,last:value.last,records}
}
let state={version:1,last:chapters[0].id,records:{}}
let valid=true
try {
  const text=localStorage.getItem(storageKey)
  if(text) state=validate(JSON.parse(text))
} catch {
  valid=false
  $('warning').textContent='无法读取旧记录，已暂停写入。可导出本次进度，或恢复有效备份。'
  $('warning').hidden=false
}
function save(){
  if(!valid) return
  try { localStorage.setItem(storageKey,JSON.stringify(state)) }
  catch { $('warning').hidden=false }
}
const lastInGroup=new Map()
function updateMenu(){
  const subject=find(state.last).group
  lastInGroup.set(subject,state.last)
  $('subjects').replaceChildren()
  const total=Object.values(state.records).filter(r=>r.pass==='solo').length
  $('meter').max=chapters.length
  $('meter').value=total
  $('progress').textContent='独立答对 '+total+' / '+chapters.length+' 节'
  $('contents').replaceChildren()
  for(const [name] of syllabus){
    const units=chapters.filter(ch=>ch.group===name)
    if(!units.length) continue
    const pick=make('button',name)
    pick.setAttribute('aria-pressed',String(name===subject))
    pick.onclick=()=>{if(name!==subject) location.hash=lastInGroup.get(name)||units[0].id}
    $('subjects').append(pick)
    const group=document.createElement('div')
    if(name===subject) group.className='current'
    group.append(make('h3',name))
    $('contents').append(group)
    for(const ch of units){
      const a=make('a',ch.title)
      a.href='#'+ch.id
      if(state.last===ch.id) a.setAttribute('aria-current','page')
      const status=state.records[ch.id]?.pass
      if(status) a.append(make('span',status==='solo'?'●':'○'))
      group.append(a)
    }
  }
}
for(const [group,topics] of syllabus) $('plan').append(make('h3',group),make('p',topics))

function quiz(ch,r){
  const [prompt,options,correct,why,hint,solution]=ch.quiz
  $('problem').textContent=prompt
  $('options').replaceChildren()
  $('feedback').textContent=''
  $('hint').disabled=false
  $('hint').onclick=()=>{
    r.hinted=true
    $('feedback').textContent=hint
    save()
  }
  options.forEach((option,i)=>{
    const b=make('button',String.fromCharCode(65+i)+'　'+option)
    b.onclick=()=>{
      r.tries++
      if(i===correct){
        b.className='right'
        if(!r.pass) r.pass=r.failed||r.hinted?'assisted':'solo'
        $('feedback').textContent='正确。'+solution
        for(const other of $('options').children) other.disabled=true
        $('hint').disabled=true
        updateMenu()
      }else{
        r.failed=true
        b.className='wrong'
        b.disabled=true
        $('feedback').textContent='再想想。'+why
      }
      save()
    }
    $('options').append(b)
  })
}

function showLesson({sections,check}){
  const root=$('notes')
  root.replaceChildren()
  for(const [heading,...blocks] of sections){
    root.append(make('h3',heading))
    for(const block of blocks){
      if(typeof block==='string'){
        root.append(make('p',block))
        continue
      }
      const table=document.createElement('table')
      table.setAttribute('aria-label',heading)
      block.forEach((cells,i)=>{
        const row=table.insertRow()
        cells.forEach((text,j)=>{
          const cell=make(i&&j?'td':'th',text)
          if(!i||!j) cell.scope=i?'row':'col'
          row.append(cell)
        })
      })
      root.append(table)
    }
  }
  $('challenge').textContent=check[0]
  $('answer').textContent=check[1]
  $('reveal').open=false
}

function render(){
  const ch=find(location.hash.slice(1)) || find(state.last)
  const index=chapters.indexOf(ch)
  state.last=ch.id
  const r=state.records[ch.id]??={work:'',self:false,pass:'',tries:0,hinted:false,failed:false}
  updateMenu()
  document.title=ch.title+' · ReasoningLab'
  for(const key of ['title','lead','goal','prerequisite','theorem','formula','example','task','limit']) $(key).textContent=ch[key]
  $('chapter').textContent=ch.group+'　/　'+String(index+1).padStart(2,'0')
  showSources($('papers'),ch.id)
  showLesson(lessons[ch.id])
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
  quiz(ch,r)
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
for(const symbol of '∀∃∈∩∪⊆∅¬∧∨→⇒⇔≠≤≥∑∏Ωᶜ₁₂'){
  const b=make('button',symbol)
  b.onclick=()=>{
    const t=$('work')
    if(t.value.length<t.maxLength){
      t.setRangeText(symbol,t.selectionStart,t.selectionEnd,'end')
      t.focus()
      t.oninput()
    }
  }
  $('keyboard').append(b)
}
document.querySelectorAll('.jump a').forEach(a=>a.onclick=e=>{
  e.preventDefault()
  if(a.hash==='#reading') $('papers').firstElementChild.open=true
  $(a.hash.slice(1)).scrollIntoView()
})
$('records').onclick=()=>{
  $('results').replaceChildren(...chapters.map(ch=>{
    const r=state.records[ch.id]
    const status=r?.pass==='solo'?'● 独立答对':r?.pass?'○ 辅助答对':r?.tries?'待巩固':'未答对'
    const a=make('a',ch.group+' · '+ch.title+'　'+status+' · '+(r?.tries||0)+' 次作答'+(r?.self?' · 已自检':''))
    a.href='#'+ch.id
    a.onclick=()=>{$('history').close(); if(state.last===ch.id) render()}
    return a
  }))
  $('message').textContent=''
  $('history').showModal()
}
$('backup').onclick=()=>{
  const a=make('a','')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  a.download='reasoning-lab.json'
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
    localStorage.setItem(storageKey,JSON.stringify(next))
    state=next
    valid=true
    $('warning').hidden=true
    history.replaceState(null,'','#'+state.last)
    render()
    $('history').close()
  }catch{
    $('message').textContent='未恢复。请检查备份格式、大小或浏览器存储权限。'
  }
}
window.addEventListener('hashchange',render)
render()

// The standalone textbook does not require a market feed or an Atlas installation.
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
    }).catch(()=>{ /* The lesson remains usable without the optional catalog. */ })
  }
}
