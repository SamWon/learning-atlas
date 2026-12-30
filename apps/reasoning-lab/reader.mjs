import {papers} from './content/sources.mjs'
import {renderMathText,decorateMathElement} from './format.mjs'

const textTags = new Set('p strong em b code blockquote ol ul li table thead tbody tr th td sup br figure figcaption h3 h4 small'.split(' '))
const mathTags = new Set('math mi mo mn mrow mtext mstyle msub msup mfrac mover munder munderover mspace mtable mtr mtd'.split(' '))
const base = './readings/'

const link=(labelText,href,className='')=>Object.assign(document.createElement('a'),{
  textContent:labelText,href,target:'_blank',rel:'noopener noreferrer',className
})
function label(tag,text,className=''){
  const el=document.createElement(tag)
  if(text) el.textContent=text
  if(className) el.className=className
  return el
}

// Closed-vocabulary SVG pedagogical diagrams matching MIT 18.05 Reading 3 figures.
function makeSvg(viewBox,ariaLabel,children){
  const NS='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(NS,'svg')
  svg.setAttribute('viewBox',viewBox)
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',ariaLabel)
  svg.classList.add('reading-diagram')
  const build=([tag,attrs,...kids])=>{
    const el=document.createElementNS(NS,tag)
    for(const [k,v] of Object.entries(attrs||{})) el.setAttribute(k,String(v))
    for(const kid of kids){
      if(typeof kid==='string') el.append(document.createTextNode(kid))
      else el.append(build(kid))
    }
    return el
  }
  for(const item of children) svg.append(build(item))
  return svg
}

function buildDiagram(id,alt){
  if(id==='mit-cond-venn'){
    return makeSvg('0 0 640 200',alt,[
      ['rect',{x:10,y:12,width:290,height:176,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:24,y:34,fill:'#475569','font-size':13,'font-weight':700},'Ω (抽象文氏图 / Abstract)'],
      ['ellipse',{cx:125,cy:108,rx:72,ry:52,fill:'#93c5fd',opacity:.45,stroke:'#2563eb','stroke-width':2}],
      ['ellipse',{cx:188,cy:108,rx:72,ry:52,fill:'#fde68a',opacity:.5,stroke:'#d97706','stroke-width':2}],
      ['text',{x:84,y:112,fill:'#1e40af','font-size':15,'font-weight':700},'A'],
      ['text',{x:218,y:112,fill:'#92400e','font-size':15,'font-weight':700},'B'],
      ['text',{x:138,y:112,fill:'#0f172a','font-size':13,'font-weight':700},'A∩B'],
      ['rect',{x:330,y:12,width:300,height:176,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:344,y:34,fill:'#475569','font-size':13,'font-weight':700},'Ω (三次抛硬币 / 3 Coin Tosses)'],
      ['rect',{x:348,y:48,width:136,height:124,rx:8,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2}],
      ['rect',{x:358,y:58,width:56,height:50,rx:6,fill:'#2563eb',opacity:.85}],
      ['text',{x:386,y:88,'text-anchor':'middle',fill:'#fff','font-size':13,'font-weight':700},'HHH'],
      ['text',{x:446,y:88,'text-anchor':'middle',fill:'#1e3a8a','font-size':13},'HHT'],
      ['text',{x:386,y:144,'text-anchor':'middle',fill:'#1e3a8a','font-size':13},'HTH'],
      ['text',{x:446,y:144,'text-anchor':'middle',fill:'#1e3a8a','font-size':13},'HTT'],
      ['text',{x:524,y:88,'text-anchor':'middle',fill:'#64748b','font-size':13},'THH'],
      ['text',{x:586,y:88,'text-anchor':'middle',fill:'#64748b','font-size':13},'THT'],
      ['text',{x:524,y:144,'text-anchor':'middle',fill:'#64748b','font-size':13},'TTH'],
      ['text',{x:586,y:144,'text-anchor':'middle',fill:'#64748b','font-size':13},'TTT'],
      ['text',{x:416,y:183,'text-anchor':'middle',fill:'#1d4ed8','font-size':12,'font-weight':700},'B (首投正面, 4/8) 内含 A={HHH}']
    ])
  }
  if(id==='mit-partition'){
    return makeSvg('0 0 560 190',alt,[
      ['rect',{x:20,y:20,width:520,height:150,rx:12,fill:'#f8fbff',stroke:'#2563eb','stroke-width':2}],
      ['line',{x1:193,y1:20,x2:193,y2:170,stroke:'#64748b','stroke-width':1.5,'stroke-dasharray':'6 4'}],
      ['line',{x1:366,y1:20,x2:366,y2:170,stroke:'#64748b','stroke-width':1.5,'stroke-dasharray':'6 4'}],
      ['ellipse',{cx:280,cy:102,rx:195,ry:48,fill:'#bfdbfe',opacity:.65,stroke:'#1d4ed8','stroke-width':2}],
      ['text',{x:34,y:42,fill:'#334155','font-size':14,'font-weight':700},'B₁'],
      ['text',{x:208,y:42,fill:'#334155','font-size':14,'font-weight':700},'B₂'],
      ['text',{x:380,y:42,fill:'#334155','font-size':14,'font-weight':700},'B₃'],
      ['text',{x:516,y:42,fill:'#2563eb','font-size':15,'font-weight':700},'Ω'],
      ['text',{x:138,y:106,'text-anchor':'middle',fill:'#1e3a8a','font-size':14,'font-weight':700},'A ∩ B₁'],
      ['text',{x:280,y:106,'text-anchor':'middle',fill:'#1e3a8a','font-size':14,'font-weight':700},'A ∩ B₂'],
      ['text',{x:422,y:106,'text-anchor':'middle',fill:'#1e3a8a','font-size':14,'font-weight':700},'A ∩ B₃'],
    ])
  }
  if(id==='mit-tree-short'||id==='mit-tree-precise'){
    const precise=id==='mit-tree-precise'
    return makeSvg('0 0 620 220',alt,[
      ['line',{x1:310,y1:28,x2:165,y2:98,stroke:'#2563eb','stroke-width':2}],
      ['line',{x1:310,y1:28,x2:455,y2:98,stroke:'#0284c7','stroke-width':2}],
      ['line',{x1:165,y1:98,x2:85,y2:176,stroke:'#2563eb','stroke-width':2}],
      ['line',{x1:165,y1:98,x2:245,y2:176,stroke:'#94a3b8','stroke-width':1.8}],
      ['line',{x1:455,y1:98,x2:375,y2:176,stroke:'#2563eb','stroke-width':2}],
      ['line',{x1:455,y1:98,x2:535,y2:176,stroke:'#94a3b8','stroke-width':1.8}],
      ['circle',{cx:310,cy:28,r:6,fill:'#1e40af'}],
      ['circle',{cx:165,cy:98,r:6,fill:'#2563eb'}],
      ['circle',{cx:455,cy:98,r:6,fill:'#0284c7'}],
      ['circle',{cx:85,cy:176,r:16,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2}],
      ['circle',{cx:245,cy:176,r:6,fill:'#64748b'}],
      ['circle',{cx:375,cy:176,r:16,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2}],
      ['circle',{cx:535,cy:176,r:6,fill:'#64748b'}],
      ['text',{x:210,y:58,'text-anchor':'middle',fill:'#1e40af','font-size':13,'font-weight':700},precise?'P(R₁)=5/7':'5/7'],
      ['text',{x:410,y:58,'text-anchor':'middle',fill:'#0369a1','font-size':13,'font-weight':700},precise?'P(G₁)=2/7':'2/7'],
      ['text',{x:140,y:102,'text-anchor':'end',fill:'#0f172a','font-size':14,'font-weight':700},'R₁'],
      ['text',{x:480,y:102,'text-anchor':'start',fill:'#0f172a','font-size':14,'font-weight':700},'G₁'],
      ['text',{x:96,y:140,'text-anchor':'end',fill:'#1e40af','font-size':12,'font-weight':600},precise?'P(R₂|R₁)=4/7':'4/7'],
      ['text',{x:232,y:140,'text-anchor':'start',fill:'#64748b','font-size':12},precise?'P(G₂|R₁)=3/7':'3/7'],
      ['text',{x:386,y:140,'text-anchor':'end',fill:'#1e40af','font-size':12,'font-weight':600},precise?'P(R₂|G₁)=6/7':'6/7'],
      ['text',{x:522,y:140,'text-anchor':'start',fill:'#64748b','font-size':12},precise?'P(G₂|G₁)=1/7':'1/7'],
      ['text',{x:85,y:210,'text-anchor':'middle',fill:'#1e40af','font-size':13,'font-weight':700},precise?'R₁∩R₂ (20/49)':'R₂ (20/49)'],
      ['text',{x:245,y:210,'text-anchor':'middle',fill:'#475569','font-size':13},precise?'R₁∩G₂ (15/49)':'G₂'],
      ['text',{x:375,y:210,'text-anchor':'middle',fill:'#1e40af','font-size':13,'font-weight':700},precise?'G₁∩R₂ (12/49)':'R₂ (12/49)'],
      ['text',{x:535,y:210,'text-anchor':'middle',fill:'#475569','font-size':13},precise?'G₁∩G₂ (2/49)':'G₂'],
    ])
  }
  if(id==='mit-bayes-tree'){
    return makeSvg('0 0 620 220',alt,[
      ['line',{x1:310,y1:28,x2:165,y2:98,stroke:'#0284c7','stroke-width':2}],
      ['line',{x1:310,y1:28,x2:455,y2:98,stroke:'#ea580c','stroke-width':2}],
      ['line',{x1:165,y1:98,x2:85,y2:176,stroke:'#2563eb','stroke-width':2}],
      ['line',{x1:165,y1:98,x2:245,y2:176,stroke:'#94a3b8','stroke-width':1.8}],
      ['line',{x1:455,y1:98,x2:375,y2:176,stroke:'#ea580c','stroke-width':2}],
      ['line',{x1:455,y1:98,x2:535,y2:176,stroke:'#94a3b8','stroke-width':1.8}],
      ['circle',{cx:310,cy:28,r:6,fill:'#1e40af'}],
      ['circle',{cx:165,cy:98,r:6,fill:'#0284c7'}],
      ['circle',{cx:455,cy:98,r:6,fill:'#ea580c'}],
      ['circle',{cx:85,cy:176,r:14,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2}],
      ['circle',{cx:245,cy:176,r:6,fill:'#64748b'}],
      ['circle',{cx:375,cy:176,r:14,fill:'#ffedd5',stroke:'#ea580c','stroke-width':2}],
      ['circle',{cx:535,cy:176,r:6,fill:'#64748b'}],
      ['text',{x:212,y:58,'text-anchor':'middle',fill:'#0369a1','font-size':13,'font-weight':700},'0.995'],
      ['text',{x:408,y:58,'text-anchor':'middle',fill:'#c2410c','font-size':13,'font-weight':700},'0.005'],
      ['text',{x:142,y:102,'text-anchor':'end',fill:'#0369a1','font-size':14,'font-weight':700},'D⁻ (健康)'],
      ['text',{x:478,y:102,'text-anchor':'start',fill:'#c2410c','font-size':14,'font-weight':700},'D⁺ (患病)'],
      ['text',{x:108,y:140,'text-anchor':'end',fill:'#1e40af','font-size':12,'font-weight':700},'0.05 (假阳)'],
      ['text',{x:224,y:140,'text-anchor':'start',fill:'#64748b','font-size':12},'0.95'],
      ['text',{x:396,y:140,'text-anchor':'end',fill:'#c2410c','font-size':12,'font-weight':700},'0.90 (真阳)'],
      ['text',{x:516,y:140,'text-anchor':'start',fill:'#64748b','font-size':12},'0.10'],
      ['text',{x:85,y:210,'text-anchor':'middle',fill:'#1e40af','font-size':12,'font-weight':700},'T⁺ (0.04975)'],
      ['text',{x:245,y:210,'text-anchor':'middle',fill:'#475569','font-size':12},'T⁻'],
      ['text',{x:375,y:210,'text-anchor':'middle',fill:'#c2410c','font-size':12,'font-weight':700},'T⁺ (0.0045)'],
      ['text',{x:535,y:210,'text-anchor':'middle',fill:'#475569','font-size':12},'T⁻'],
    ])
  }
  // mit-bayes-area
  return makeSvg('0 0 600 180',alt,[
    ['rect',{x:24,y:26,width:500,height:112,fill:'#dbeafe',stroke:'#2563eb','stroke-width':1.5}],
    ['rect',{x:524,y:26,width:52,height:112,fill:'#fed7aa',stroke:'#ea580c','stroke-width':1.5}],
    ['rect',{x:484,y:26,width:40,height:112,fill:'#2563eb',opacity:.38}],
    ['rect',{x:524,y:26,width:46,height:112,fill:'#ea580c',opacity:.68}],
    ['rect',{x:484,y:26,width:86,height:112,fill:'none',stroke:'#0f172a','stroke-width':2,'stroke-dasharray':'5 3'}],
    ['text',{x:250,y:86,'text-anchor':'middle',fill:'#1e40af','font-size':15,'font-weight':700},'D⁻ 健康人群 (99.5%)'],
    ['text',{x:550,y:18,'text-anchor':'middle',fill:'#c2410c','font-size':12,'font-weight':700},'D⁺ 患病 (0.5%)'],
    ['text',{x:527,y:160,'text-anchor':'middle',fill:'#0f172a','font-size':12,'font-weight':700},'虚线框 = 全体阳性 T⁺（假阳性面积仍远大于真阳性）']
  ])
}

// Helper: extract plain text from a MathML JSON AST node for length/operator checks
function mathAstText(node){
  if(typeof node==='string') return node
  if(!Array.isArray(node)) return ''
  return node.slice(1).map(mathAstText).join('')
}

function isMathBarWrapper(node){
  if(!Array.isArray(node)) return false
  if(node[0]==='mo'&&node[1]==='｜') return true
  if(node[0]==='mrow'){
    const nonSpace=node.slice(1).filter(c=>!(Array.isArray(c)&&c[0]==='mspace'))
    return nonSpace.length===1&&Array.isArray(nonSpace[0])&&nonSpace[0][0]==='mo'&&nonSpace[0][1]==='｜'
  }
  return false
}

// Split a multi-formula MathML `equation` AST separated by top-level `｜` (or spaced `|`) into separate equation lines
export function splitEquationAst(children){
  if(children.length!==1||!Array.isArray(children[0])||children[0][0]!=='mrow') return null
  const items=children[0].slice(1)
  const parts=[]
  let cur=[]
  let depth=0
  for(let i=0;i<items.length;i++){
    const item=items[i]
    const prev=items[i-1]
    const next=items[i+1]
    const isAsciiSpacedBar=depth===0&&Array.isArray(item)&&item[0]==='mo'&&item[1]==='|'&&
      Array.isArray(prev)&&prev[0]==='mspace'&&Array.isArray(next)&&next[0]==='mspace'
    if(depth===0&&(isMathBarWrapper(item)||isAsciiSpacedBar)){
      parts.push(cur)
      cur=[]
      continue
    }
    if(Array.isArray(item)&&item[0]==='mo'){
      if(item[1]==='('||item[1]==='['||item[1]==='{') depth++
      else if(item[1]===')'||item[1]===']'||item[1]==='}') depth=Math.max(0,depth-1)
    }
    cur.push(item)
  }
  parts.push(cur)
  if(parts.length<2) return null
  const cleaned=parts.map(seg=>{
    let s=0,e=seg.length
    while(s<e&&Array.isArray(seg[s])&&seg[s][0]==='mspace') s++
    while(e>s&&Array.isArray(seg[e-1])&&seg[e-1][0]==='mspace') e--
    return seg.slice(s,e)
  }).filter(seg=>seg.length>0)
  return cleaned.length>=2?cleaned:null
}

const READING_REL_RE=/[=≤≥≈≠≡⇒⇔⊢⊨∝~]/
const READING_OPEN_RE=/^[([（“「『]$/
const READING_CLOSE_RE=/^[)\]）”」』]$/

function appendReadingTextWithBreaks(parent,str,opts){
  const {interactive,breakSemicolons,breakCircled,depthState}=opts
  let buf=''
  const flush=()=>{
    if(buf){
      parent.append(renderMathText(buf,{interactive}))
      buf=''
    }
  }
  const emitBreak=()=>{
    flush()
    const br=document.createElement('span')
    br.className='reading-line-break'
    br.setAttribute('aria-hidden','true')
    parent.append(br)
  }
  for(let i=0;i<str.length;i++){
    const ch=str[i]
    const top=depthState.depth===0&&depthState.quote===0
    if(top&&breakCircled&&/[①②③④⑤⑥⑦⑧⑨⑩]/.test(ch)&&(buf.length>0||parent.childNodes.length>0)){
      emitBreak()
      buf+=ch
      continue
    }
    buf+=ch
    if(ch==='“') depthState.quote++
    else if(ch==='”') depthState.quote=Math.max(0,depthState.quote-1)
    else if(READING_OPEN_RE.test(ch)) depthState.depth++
    else if(READING_CLOSE_RE.test(ch)) depthState.depth=Math.max(0,depthState.depth-1)
    if(top&&breakSemicolons&&ch==='；'&&i<str.length-1){
      emitBreak()
    }
  }
  flush()
}

// The reader accepts a closed vocabulary of text, MathML, and built-in SVG diagrams.
// No original HTML, scripts, CSS, event handlers or external resource addresses are interpreted.
export function typeset(node,inMath=false,interactive=true){
  if(typeof node==='string'){
    return inMath?node:renderMathText(node,{interactive})
  }
  const [kind,...children]=node
  if(kind==='img'){
    const [name,alt]=children
    if(!/^[a-z0-9-]+\.png$/.test(name)) throw Error('Unknown illustration')
    return Object.assign(document.createElement('img'),{src:base+name,alt,loading:'lazy'})
  }
  if(kind==='diagram'){
    const [id,alt]=children
    return buildDiagram(id,alt||'')
  }

  // Split multi-formula `equation` blocks separated by `｜` into stacked display equations
  if(kind==='equation'){
    const splitParts=splitEquationAst(children)
    if(splitParts){
      const wrapper=document.createElement('div')
      wrapper.className='wide eq-wrap eq-stack'
      for(const seg of splitParts){
        const mathEl=typeset(['math',['mrow',...seg]],false,interactive)
        mathEl.setAttribute('display','block')
        mathEl.classList.add('eq-line')
        wrapper.append(mathEl)
      }
      return wrapper
    }
  }

  const tag=kind==='th2'?'th':kind==='examples'?'ul':kind==='equation'?'math':kind
  const childInMath=inMath||mathTags.has(tag)
  const childInteractive=interactive&&tag!=='h3'&&tag!=='h4'
  let el
  if(mathTags.has(tag)) el=document.createElementNS('http://www.w3.org/1998/Math/MathML',tag)
  else if(textTags.has(tag)) el=document.createElement(tag)
  else throw Error('Unknown reading element: '+kind)
  if(kind==='th2') el.colSpan=2
  if(kind==='examples') el.className='numbered'
  if(kind==='equation') el.setAttribute('display','block')

  // Smart formula & clause breaking inside bilingual reading paragraphs (`<p>`) without altering text chars
  if(tag==='p'&&!inMath){
    const mathCount=children.filter(c=>Array.isArray(c)&&c[0]==='math').length
    const plainText=children.map(c=>typeof c==='string'?c:'').join('')
    const semiCount=(plainText.match(/；/g)||[]).length
    const breakSemicolons=mathCount>=2&&semiCount>=2
    const breakCircled=plainText.includes('①')&&plainText.includes('②')
    const depthState={depth:0,quote:0}

    for(let idx=0;idx<children.length;idx++){
      const child=children[idx]
      if(typeof child==='string'){
        if(breakSemicolons||breakCircled){
          appendReadingTextWithBreaks(el,child,{interactive:childInteractive,breakSemicolons,breakCircled,depthState})
          if(breakSemicolons&&depthState.depth===0&&depthState.quote===0&&child.endsWith('；')&&idx<children.length-1){
            const br=document.createElement('span')
            br.className='reading-line-break'
            br.setAttribute('aria-hidden','true')
            el.append(br)
          }
        }else{
          // Still track depth so we only promote top-level long inline <math> blocks
          for(const ch of child){
            if(ch==='“') depthState.quote++
            else if(ch==='”') depthState.quote=Math.max(0,depthState.quote-1)
            else if(READING_OPEN_RE.test(ch)) depthState.depth++
            else if(READING_CLOSE_RE.test(ch)) depthState.depth=Math.max(0,depthState.depth-1)
          }
          el.append(renderMathText(child,{interactive:childInteractive}))
        }
        continue
      }
      const rendered=typeset(child,false,childInteractive)
      if(Array.isArray(child)&&child[0]==='math'&&depthState.depth===0&&depthState.quote===0&&rendered instanceof Element){
        const flat=mathAstText(child).trim()
        if(flat.length>=26&&READING_REL_RE.test(flat)){
          rendered.setAttribute('display','block')
          rendered.classList.add('reading-math-block')
        }
      }
      el.append(rendered)
    }
    return el
  }

  // Distinguish single conditional bar P(A|B) from paired cardinality/abs bars |A| inside an mrow
  let barSymId=null
  if(tag==='mrow'){
    const barCount=children.filter(c=>Array.isArray(c)&&c[0]==='mo'&&c.length===2&&c[1]==='|').length
    if(barCount===1) barSymId='cond-bar'
    else if(barCount>=2) barSymId='cardinality'
  }

  for(const child of children){
    const rendered=typeset(child,childInMath,childInteractive)
    if(barSymId&&Array.isArray(child)&&child[0]==='mo'&&child.length===2&&child[1]==='|'&&rendered instanceof Element){
      decorateMathElement(rendered,'|',barSymId)
    }
    el.append(rendered)
  }

  if((tag==='mo'||tag==='mi')&&children.length===1&&typeof children[0]==='string'){
    decorateMathElement(el,children[0])
  }else if(tag==='msup'&&children.length===2&&Array.isArray(children[1])&&children[1].length===2&&children[1][1]==='c'){
    decorateMathElement(el,'ᶜ','complement')
  }else if(tag==='msup'&&children.length===2&&Array.isArray(children[0])&&children[0][1]==='χ'&&Array.isArray(children[1])&&children[1][1]==='2'){
    decorateMathElement(el,'χ²','chi-square')
  }else if(tag==='msup'&&children.length===2&&Array.isArray(children[0])&&children[0][1]==='R'&&Array.isArray(children[1])&&children[1][1]==='2'){
    decorateMathElement(el,'R²','r-squared')
  }else if(tag==='msub'&&children.length===2&&Array.isArray(children[0])&&children[0][1]==='H'&&Array.isArray(children[1])&&(children[1][1]==='0'||children[1][1]==='A')){
    decorateMathElement(el,'H₀','null-hyp')
  }else if(tag==='mover'&&children.length===2&&Array.isArray(children[1])&&children[1].length===2){
    const acc=children[1][1]
    if(acc==='^'||acc==='ˆ') decorateMathElement(el,'^','hat-est')
    else if(acc==='¯'||acc==='ˉ'||acc==='‾') decorateMathElement(el,'¯','xbar')
    else if(acc==='~'||acc==='˜') decorateMathElement(el,'~','tilde-center')
  }

  if(tag==='table'){
    const wrapper=document.createElement('div')
    wrapper.className='table-wrapper wide'
    wrapper.tabIndex=0
    wrapper.setAttribute('role','region')
    wrapper.setAttribute('aria-label','数据与真值表')
    wrapper.append(el)
    return wrapper
  }
  if(kind==='equation'){
    const wrapper=document.createElement('div')
    wrapper.className='wide eq-wrap'
    wrapper.append(el)
    return wrapper
  }
  return el
}

function isEmptyPara(block){
  return Array.isArray(block) && block[0]==='p' && block.length===1
}

function hasChildKind(block,kind){
  if(!Array.isArray(block)) return false
  if(block[0]===kind) return true
  return block.slice(1).some(child=>hasChildKind(child,kind))
}

function findChildByKind(block,kind){
  if(!Array.isArray(block)) return null
  return block.slice(1).find(child=>Array.isArray(child)&&child[0]===kind)||null
}

function renderBilingualPair(enBlock,zhBlock){
  if(isEmptyPara(enBlock)) return null

  // Shared full-width block (pure math equations, equation numbers, etc.)
  if(zhBlock===null || zhBlock===undefined){
    const wrap=document.createElement('div')
    wrap.className='bi-shared'
    wrap.append(typeset(enBlock))
    return wrap
  }

  // Bilingual headings (single semantic heading for accessibility)
  if((enBlock[0]==='h3'||enBlock[0]==='h4') && zhBlock[0]===enBlock[0]){
    const h=document.createElement(enBlock[0])
    h.className='bi-heading'
    const zhSpan=document.createElement('span')
    zhSpan.className='bi-zh-head'
    zhSpan.lang='zh-CN'
    zhSpan.append(...zhBlock.slice(1).map(n=>typeset(n,false,false)))
    const enSpan=document.createElement('span')
    enSpan.className='bi-en-head'
    enSpan.lang='en'
    enSpan.append(...enBlock.slice(1).map(n=>typeset(n,false,false)))
    h.append(zhSpan,enSpan)
    return h
  }

  // Diagram with bilingual caption
  if(enBlock[0]==='diagram'){
    const fig=document.createElement('figure')
    fig.className='bi-figure'
    fig.append(typeset(enBlock))
    const cap=document.createElement('figcaption')
    const zhCap=document.createElement('div')
    zhCap.className='bi-cap-zh'
    zhCap.lang='zh-CN'
    zhCap.append(...(zhBlock[0]==='figcaption'?zhBlock.slice(1):[zhBlock]).map(n=>typeset(n)))
    const enCap=label('div',enBlock[2]||'','bi-cap-en')
    enCap.lang='en'
    cap.append(zhCap,enCap)
    fig.append(cap)
    return fig
  }

  // Image figure: render image once full-width with bilingual caption
  if(enBlock[0]==='figure' && hasChildKind(enBlock,'img')){
    const fig=document.createElement('figure')
    fig.className='bi-figure'
    const img=findChildByKind(enBlock,'img')
    const enCapNode=findChildByKind(enBlock,'figcaption')
    if(img) fig.append(typeset(img))
    const cap=document.createElement('figcaption')
    const zhCap=document.createElement('div')
    zhCap.className='bi-cap-zh'
    zhCap.lang='zh-CN'
    zhCap.append(...(zhBlock[0]==='figcaption'?zhBlock.slice(1):[zhBlock]).map(n=>typeset(n)))
    cap.append(zhCap)
    if(enCapNode){
      const enCap=document.createElement('div')
      enCap.className='bi-cap-en'
      enCap.lang='en'
      enCap.append(...enCapNode.slice(1).map(n=>typeset(n)))
      cap.append(enCap)
    }
    fig.append(cap)
    return fig
  }

  // Display equation or equation-wrapper table translated with Chinese mtext
  if(enBlock[0]==='equation' || (enBlock[0]==='table' && hasChildKind(enBlock,'equation'))){
    const wrap=document.createElement('div')
    wrap.className='bi-shared bi-eq-pair'
    const zhDiv=document.createElement('div')
    zhDiv.className='bi-zh-eq'
    zhDiv.lang='zh-CN'
    zhDiv.append(typeset(zhBlock))
    wrap.append(zhDiv)
    return wrap
  }

  // Stacked top-bottom bilingual block (Chinese on top, Original English directly below)
  const row=document.createElement('div')
  row.className='bi-pair'
  const zhCol=document.createElement('div')
  zhCol.className='bi-zh'
  zhCol.lang='zh-CN'
  zhCol.append(typeset(zhBlock))
  const enCol=document.createElement('div')
  enCol.className='bi-en'
  enCol.lang='en'
  enCol.append(typeset(enBlock))
  row.append(zhCol,enCol)
  return row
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
    counter.textContent='第 '+n+' 页（共 '+start+'–'+end+' 页）'
    previous.disabled=n===start
    next.disabled=n===end
    previous.onclick=()=>show(n-1)
    next.onclick=()=>show(n+1)
  }
  root.append(bar,zoom)
  show(start)
}

function sourceCard(doc,index){
  const box=document.createElement('details')
  box.className='source-card'
  if(index===0) box.open=true
  const head=document.createElement('summary')
  head.append(label('strong',doc.title,'source-title'),label('span',doc.part,'source-part'))

  const metaDrawer=document.createElement('details')
  metaDrawer.className='credits-drawer'
  const metaSummary=label('summary','原书出处与版权信息 · '+doc.by+(doc.pages?'（含原版 PDF 课件预览）':''))
  const meta=document.createElement('div')
  meta.className='credits'
  if(doc.work) meta.append(label('p',doc.work,'credits-work'))
  const byline=document.createElement('p')
  byline.className='credits-by'
  const credit=doc.license.replace('/',' ').toUpperCase()
  byline.append(doc.by+' · ',link('CC '+credit,'https://creativecommons.org/licenses/'+doc.license+'/'))
  meta.append(byline,label('p',doc.note,'credits-note'))

  const actions=document.createElement('div')
  actions.className='credits-actions'
  if(doc.pages){
    actions.append(link('下载 / 查看原版 PDF 课件（第 '+doc.pages[0]+' 页）↗',base+'mit-18-05-class-03.pdf#page='+doc.pages[0],'pill-link primary-pill'))
  }else if(doc.pdfUrl){
    actions.append(link(doc.pdfLabel||'官方原版 PDF ↗',doc.pdfUrl,'pill-link primary-pill'))
  }
  actions.append(link('访问原书出处 ↗',doc.url,'pill-link'))
  meta.append(actions)

  // Keep original PDF page scans accessible for MIT readings
  if(doc.pages){
    const pdfDrawer=document.createElement('details')
    pdfDrawer.className='pdf-drawer'
    const pdfSummary=label('summary','展开原版 PDF 逐页课件预览（第 '+doc.pages[0]+'–'+doc.pages[1]+' 页，点击图片可放大）')
    const pdfBody=document.createElement('div')
    pdfBody.className='pdf-pages'
    pdfDrawer.append(pdfSummary,pdfBody)
    pdfDrawer.ontoggle=()=>{
      if(pdfDrawer.open && !pdfBody.hasChildNodes()) showPages(pdfBody,doc.pages)
    }
    meta.append(pdfDrawer)
  }

  metaDrawer.append(metaSummary,meta)

  const body=document.createElement('div')
  body.className='bilingual-reading'
  box.append(head,metaDrawer,body)

  async function load(){
    if(!box.open||body.dataset.loaded==='1') return
    body.dataset.loaded='loading'
    body.textContent='正在载入中英双语课文…'
    try{
      const [enRes,zhRes]=await Promise.all([
        fetch(base+doc.file+'.json'),
        fetch(base+doc.file+'-zh.json')
      ])
      if(!enRes.ok||!zhRes.ok) throw Error('Unavailable')
      const [enBlocks,zhBlocks]=await Promise.all([enRes.json(),zhRes.json()])
      if(enBlocks.length!==zhBlocks.length) throw Error('Length mismatch')
      const nodes=[]
      for(let i=0;i<enBlocks.length;i++){
        const node=renderBilingualPair(enBlocks[i],zhBlocks[i])
        if(node) nodes.push(node)
      }
      body.replaceChildren(...nodes)
      body.dataset.loaded='1'
      document.dispatchEvent(new CustomEvent('reasoninglab:reading-loaded',{detail:{file:doc.file}}))
    }catch{
      body.dataset.loaded=''
      const retry=label('button','重新加载')
      retry.onclick=()=>{body.replaceChildren();load()}
      body.replaceChildren('双语课文暂时无法载入，请重试或访问原书出处。 ',retry)
    }
  }
  box.ontoggle=load
  if(box.open) load()
  return box
}

export function showSources(root,chapter){
  root.replaceChildren(...papers[chapter].map(sourceCard))
}
