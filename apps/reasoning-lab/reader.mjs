import {papers} from './content/sources.mjs'

const textTags = new Set('p strong em b code blockquote ol ul li table thead tbody tr th td sup br figure figcaption h3 h4 small'.split(' '))
const mathTags = new Set('math mi mo mn mrow mtext mstyle msub msup mover munder mspace mtable mtr mtd'.split(' '))
const base = './readings/'
const link=(label,href)=>Object.assign(document.createElement('a'),{
  textContent:label,href,target:'_blank',rel:'noopener noreferrer'
})
function label(tag,text){
  return Object.assign(document.createElement(tag),{textContent:text})
}

// The reader accepts a closed vocabulary of text and MathML. No original HTML,
// scripts, CSS, event handlers or external resource addresses are interpreted.
export function typeset(node){
  if(typeof node==='string') return node
  const [kind,...children]=node
  if(kind==='img'){
    const [name,alt]=children
    if(!/^[a-z0-9-]+\.png$/.test(name)) throw Error('Unknown illustration')
    return Object.assign(document.createElement('img'),{src:base+name,alt,loading:'lazy'})
  }
  const tag=kind==='th2'?'th':kind==='examples'?'ul':kind==='equation'?'math':kind
  let el
  if(mathTags.has(tag)) el=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag)
  else if(textTags.has(tag)) el=document.createElement(tag)
  else throw Error('Unknown reading element')
  if(kind==='th2') el.colSpan=2
  if(kind==='examples') el.className='numbered'
  if(kind==='equation') el.setAttribute('display','block')
  el.append(...children.map(typeset))
  if(tag==='table'||kind==='equation'){
    const wrapper=document.createElement('div')
    wrapper.className='wide'
    wrapper.append(el)
    return wrapper
  }
  return el
}

function showPages(root,[start,end]){
  const image=document.createElement('img')
  const zoom=link('','')
  zoom.append(image)
  const previous=label('button','上一页')
  const next=label('button','下一页')
  const counter=label('span','')
  const bar=document.createElement('div')
  bar.className='pageTools'
  bar.append(previous,counter,next)
  function show(n){
    const url=base+'mit-'+String(n).padStart(2,'0')+'.png'
    zoom.href=image.src=url
    image.alt='MIT 18.05 Reading 3 · 第 '+n+' 页，点击查看大图'
    counter.textContent='第 '+n+' 页（'+start+'–'+end+'）'
    previous.disabled=n===start
    next.disabled=n===end
    previous.onclick=()=>show(n-1)
    next.onclick=()=>show(n+1)
  }
  root.append(bar,zoom)
  show(start)
}

function sourceCard(doc){
  const box=document.createElement('details')
  const head=label('summary',doc.title)
  head.append(label('span',doc.part))
  const meta=label('div',doc.by)
  if(doc.work) meta.prepend(label('p',doc.work))
  meta.className='credits'
  const credit=doc.license.replace('/',' ').toUpperCase()
  meta.append(' · ',link('CC '+credit,'https://creativecommons.org/licenses/'+doc.license+'/'),
    label('p',doc.note),link('原始出处 ↗',doc.url))
  if(doc.pages) meta.append('　',link('本站完整 PDF ↗',base+'mit-18-05-class-03.pdf#page='+doc.pages[0]))
  const body=document.createElement('div')
  body.className='original'
  body.lang='en'
  box.append(head,meta,body)
  async function load(){
    if(!box.open||body.hasChildNodes()) return
    if(doc.pages) return showPages(body,doc.pages)
    body.textContent='正在载入原文…'
    try{
      const res=await fetch(base+doc.file+'.json')
      if(!res.ok) throw Error('Unavailable')
      const blocks=await res.json()
      body.replaceChildren(...blocks.map(typeset))
    }catch{
      const retry=label('button','重新加载')
      retry.onclick=()=>{body.replaceChildren();load()}
      body.replaceChildren('原文暂时无法载入，请重试或访问原始出处。 ',retry)
    }
  }
  box.ontoggle=load
  return box
}

export function showSources(root,chapter){
  root.replaceChildren(...papers[chapter].map(sourceCard))
}
