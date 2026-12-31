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
  if(id==='mit6041-l01-dice-grid'){
    const cells=[]
    for(let x=1;x<=4;x++){
      for(let y=1;y<=4;y++){
        const cx=90+(x-1)*72
        const cy=210-(y-1)*50
        const isMin2=Math.min(x,y)===2
        const isX1=x===1
        const fill=isMin2?'#dbeafe':isX1?'#fef3c7':'#ffffff'
        const stroke=isMin2?'#2563eb':isX1?'#d97706':'#cbd5e1'
        cells.push(['rect',{x:cx-28,y:cy-18,width:56,height:36,rx:7,fill,stroke,'stroke-width':isMin2||isX1?2:1.2}])
        cells.push(['text',{x:cx,y:cy+5,'text-anchor':'middle',fill:'#0f172a','font-size':13,'font-weight':isMin2||isX1?700:500},`(${x},${y})`])
      }
    }
    return makeSvg('0 0 640 275',alt,[
      ['rect',{x:16,y:12,width:368,height:250,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:200,y:34,'text-anchor':'middle',fill:'#1e3a8a','font-size':13,'font-weight':700},'样本空间 Ω（16 个等可能有序对，各占 1/16）'],
      ['text',{x:34,y:140,'text-anchor':'middle',fill:'#475569','font-size':12,'font-weight':700,transform:'rotate(-90 34 140)'},'Y = 第 2 次点数'],
      ['text',{x:200,y:252,'text-anchor':'middle',fill:'#475569','font-size':12,'font-weight':700},'X = 第 1 次点数'],
      ...cells,
      ['rect',{x:402,y:12,width:222,height:250,rx:12,fill:'#ffffff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:420,y:38,fill:'#0f172a','font-size':13,'font-weight':700},'课堂例题事件图例'],
      ['rect',{x:420,y:54,width:18,height:18,rx:4,fill:'#fef3c7',stroke:'#d97706','stroke-width':1.8}],
      ['text',{x:446,y:68,fill:'#334155','font-size':12.5},'事件 {X = 1}：4 个点'],
      ['text',{x:446,y:86,fill:'#92400e','font-size':12,'font-weight':700},'P({X = 1}) = 4/16 = 1/4'],
      ['rect',{x:420,y:108,width:18,height:18,rx:4,fill:'#dbeafe',stroke:'#2563eb','stroke-width':1.8}],
      ['text',{x:446,y:122,fill:'#334155','font-size':12.5},'事件 {min(X,Y) = 2}：5 个点'],
      ['text',{x:446,y:140,fill:'#1d4ed8','font-size':12,'font-weight':700},'P(min = 2) = 5/16'],
      ['line',{x1:420,y1:164,x2:606,y2:164,stroke:'#e2e8f0','stroke-width':1}],
      ['text',{x:420,y:186,fill:'#334155','font-size':12},'其余课堂事件：'],
      ['text',{x:420,y:208,fill:'#475569','font-size':12},'• {(1,1),(1,2)}：2/16 = 1/8'],
      ['text',{x:420,y:230,fill:'#475569','font-size':12},'• {X + Y 为奇数}：8/16 = 1/2'],
      ['text',{x:420,y:250,fill:'#64748b','font-size':11.5},'注：(2,3) 与 (3,2) 是不同结局']
    ])
  }
  if(id==='mit6041-l01-dart-square'){
    return makeSvg('0 0 680 245',alt,[
      ['rect',{x:16,y:12,width:254,height:220,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['rect',{x:58,y:34,width:160,height:160,fill:'#ffffff',stroke:'#0f172a','stroke-width':2}],
      ['polygon',{points:'58,194 138,194 58,114',fill:'#93c5fd',opacity:.68,stroke:'#1d4ed8','stroke-width':2}],
      ['line',{x1:58,y1:114,x2:138,y2:194,stroke:'#1d4ed8','stroke-width':2.2}],
      ['circle',{cx:138,cy:146,r:4,fill:'#dc2626'}],
      ['text',{x:146,y:138,fill:'#b91c1c','font-size':11,'font-weight':700},'(0.5, 0.3)'],
      ['text',{x:146,y:152,fill:'#b91c1c','font-size':10.5},'单点面积 = 0'],
      ['text',{x:50,y:198,'text-anchor':'end',fill:'#475569','font-size':12},'0'],
      ['text',{x:50,y:118,'text-anchor':'end',fill:'#1d4ed8','font-size':12,'font-weight':700},'1/2'],
      ['text',{x:50,y:40,'text-anchor':'end',fill:'#475569','font-size':12},'1'],
      ['text',{x:138,y:214,'text-anchor':'middle',fill:'#1d4ed8','font-size':12,'font-weight':700},'1/2'],
      ['text',{x:218,y:214,'text-anchor':'middle',fill:'#475569','font-size':12},'1'],
      ['text',{x:88,y:178,'text-anchor':'middle',fill:'#1e3a8a','font-size':11.5,'font-weight':700},'x+y≤1/2'],
      ['rect',{x:288,y:12,width:376,height:220,rx:12,fill:'#ffffff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:308,y:42,fill:'#0f172a','font-size':14,'font-weight':700},'连续均匀律：概率 = 区域面积'],
      ['text',{x:308,y:72,fill:'#334155','font-size':13},'样本空间：Ω = {(x, y) | 0 ≤ x, y ≤ 1}'],
      ['text',{x:308,y:96,fill:'#334155','font-size':13},'总面积 = 1 × 1 = 1（满足规范性 P(Ω) = 1）'],
      ['line',{x1:308,y1:114,x2:644,y2:114,stroke:'#e2e8f0','stroke-width':1}],
      ['text',{x:308,y:140,fill:'#1d4ed8','font-size':13,'font-weight':700},'① P(X + Y ≤ 1/2) = 蓝色三角形面积'],
      ['text',{x:324,y:164,fill:'#1e3a8a','font-size':13},'= (1/2) × 底(1/2) × 高(1/2) = 1/8'],
      ['text',{x:308,y:194,fill:'#b91c1c','font-size':13,'font-weight':700},'② P((X, Y) = (0.5, 0.3)) = 单点面积 = 0'],
      ['text',{x:324,y:215,fill:'#64748b','font-size':12},'（可能发生，但面积与概率严格为 0）']
    ])
  }
  if(id==='mit6041-l01-romeo-juliet'){
    return makeSvg('0 0 680 248',alt,[
      ['rect',{x:16,y:12,width:254,height:224,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['rect',{x:58,y:34,width:160,height:160,fill:'#fee2e2',stroke:'#0f172a','stroke-width':2}],
      ['polygon',{points:'58,194 98,194 218,74 218,34 178,34 58,154',fill:'#bfdbfe',stroke:'#1d4ed8','stroke-width':2}],
      ['line',{x1:58,y1:194,x2:218,y2:34,stroke:'#1e40af','stroke-width':1.2,'stroke-dasharray':'4 3'}],
      ['text',{x:138,y:118,'text-anchor':'middle',fill:'#1e3a8a','font-size':12,'font-weight':700},'|x − y| ≤ 1/4'],
      ['text',{x:98,y:76,'text-anchor':'middle',fill:'#991b1b','font-size':11},'边长 3/4'],
      ['text',{x:178,y:164,'text-anchor':'middle',fill:'#991b1b','font-size':11},'边长 3/4'],
      ['text',{x:50,y:198,'text-anchor':'end',fill:'#475569','font-size':11.5},'0'],
      ['text',{x:50,y:158,'text-anchor':'end',fill:'#1d4ed8','font-size':11.5,'font-weight':700},'1/4'],
      ['text',{x:50,y:40,'text-anchor':'end',fill:'#475569','font-size':11.5},'1'],
      ['text',{x:98,y:214,'text-anchor':'middle',fill:'#1d4ed8','font-size':11.5,'font-weight':700},'1/4'],
      ['text',{x:218,y:214,'text-anchor':'middle',fill:'#475569','font-size':11.5},'1'],
      ['rect',{x:288,y:12,width:376,height:224,rx:12,fill:'#ffffff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:308,y:42,fill:'#0f172a','font-size':14,'font-weight':700},'罗密欧与朱丽叶会面面积分解'],
      ['text',{x:308,y:72,fill:'#334155','font-size':12.5},'设两人迟到时间为 (x, y) ∈ [0, 1] × [0, 1]'],
      ['text',{x:308,y:96,fill:'#1d4ed8','font-size':12.5,'font-weight':700},'蓝色会面带 M = {(x, y) : |x − y| ≤ 1/4}'],
      ['text',{x:308,y:122,fill:'#991b1b','font-size':12.5},'红色错过区 Mᶜ = 两个全等直角三角形'],
      ['text',{x:322,y:146,fill:'#7f1d1d','font-size':12.5},'单个直角三角形面积 = (1/2) × (3/4) × (3/4) = 9/32'],
      ['text',{x:322,y:170,fill:'#7f1d1d','font-size':12.5},'两块总面积 P(Mᶜ) = 2 × (9/32) = 9/16'],
      ['text',{x:308,y:204,fill:'#1e3a8a','font-size':13,'font-weight':700},'会面概率 P(M) = 1 − 9/16 = 7/16 = 0.4375']
    ])
  }
  if(id==='mit6041-l02-venn-cond'){
    return makeSvg('0 0 640 210',alt,[
      ['rect',{x:12,y:12,width:296,height:186,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:28,y:34,fill:'#475569','font-size':13,'font-weight':700},'原始样本空间 Ω（外部概率 = 0）'],
      ['ellipse',{cx:122,cy:114,rx:76,ry:52,fill:'#93c5fd',opacity:.48,stroke:'#2563eb','stroke-width':2}],
      ['ellipse',{cx:194,cy:114,rx:76,ry:52,fill:'#fde68a',opacity:.52,stroke:'#d97706','stroke-width':2}],
      ['text',{x:78,y:106,'text-anchor':'middle',fill:'#1e40af','font-size':13,'font-weight':700},'A \\ B'],
      ['text',{x:78,y:126,'text-anchor':'middle',fill:'#1e3a8a','font-size':13,'font-weight':700},'3/6'],
      ['text',{x:158,y:106,'text-anchor':'middle',fill:'#0f172a','font-size':12.5,'font-weight':700},'A ∩ B'],
      ['text',{x:158,y:126,'text-anchor':'middle',fill:'#0f172a','font-size':13.5,'font-weight':700},'2/6'],
      ['text',{x:236,y:106,'text-anchor':'middle',fill:'#92400e','font-size':13,'font-weight':700},'B \\ A'],
      ['text',{x:236,y:126,'text-anchor':'middle',fill:'#92400e','font-size':13,'font-weight':700},'1/6'],
      ['text',{x:160,y:186,'text-anchor':'middle',fill:'#475569','font-size':12},'P(B) = 2/6 + 1/6 = 3/6 = 1/2'],
      ['rect',{x:332,y:12,width:296,height:186,rx:12,fill:'#fffbeb',stroke:'#f59e0b','stroke-width':1.8}],
      ['text',{x:348,y:34,fill:'#92400e','font-size':13,'font-weight':700},'已知 B 发生：新宇宙就是 B（总概率 = 1）'],
      ['rect',{x:356,y:62,width:164,height:74,rx:8,fill:'#bfdbfe',stroke:'#2563eb','stroke-width':2}],
      ['rect',{x:524,y:62,width:82,height:74,rx:8,fill:'#fef3c7',stroke:'#d97706','stroke-width':2}],
      ['text',{x:438,y:95,'text-anchor':'middle',fill:'#1e3a8a','font-size':13,'font-weight':700},'A ∩ B 占 2 份'],
      ['text',{x:438,y:117,'text-anchor':'middle',fill:'#1d4ed8','font-size':13.5,'font-weight':700},'P(A | B) = 2/3'],
      ['text',{x:565,y:95,'text-anchor':'middle',fill:'#92400e','font-size':12.5,'font-weight':700},'B \\ A 占 1 份'],
      ['text',{x:565,y:117,'text-anchor':'middle',fill:'#92400e','font-size':13,'font-weight':700},'1/3'],
      ['text',{x:480,y:166,'text-anchor':'middle',fill:'#334155','font-size':12.5,'font-weight':600},'保持 2∶1 比例重新归一化：'],
      ['text',{x:480,y:186,'text-anchor':'middle',fill:'#1e3a8a','font-size':12.5,'font-weight':700},'P(A | B) = P(A ∩ B) / P(B) = (2/6) / (3/6) = 2/3']
    ])
  }
  if(id==='mit6041-l02-dice-cond'){
    const cells=[]
    for(let x=1;x<=4;x++){
      for(let y=1;y<=4;y++){
        const cx=90+(x-1)*72
        const cy=210-(y-1)*50
        const inB=Math.min(x,y)===2
        const inM2=Math.max(x,y)===2
        const both=inB&&inM2
        const fill=both?'#bbf7d0':inB?'#fee2e2':inM2?'#dbeafe':'#ffffff'
        const stroke=both?'#15803d':inB?'#dc2626':inM2?'#2563eb':'#cbd5e1'
        cells.push(['rect',{x:cx-28,y:cy-18,width:56,height:36,rx:7,fill,stroke,'stroke-width':both?2.6:inB||inM2?2:1.2}])
        cells.push(['text',{x:cx,y:cy+5,'text-anchor':'middle',fill:'#0f172a','font-size':13,'font-weight':both||inB||inM2?700:500},`(${x},${y})`])
      }
    }
    return makeSvg('0 0 680 275',alt,[
      ['rect',{x:16,y:12,width:368,height:250,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:200,y:34,'text-anchor':'middle',fill:'#1e3a8a','font-size':13,'font-weight':700},'条件化到 B = {min(X,Y) = 2}（红色+绿色，共 5 点）'],
      ['text',{x:34,y:140,'text-anchor':'middle',fill:'#475569','font-size':12,'font-weight':700,transform:'rotate(-90 34 140)'},'Y = 第 2 次点数'],
      ['text',{x:200,y:252,'text-anchor':'middle',fill:'#475569','font-size':12,'font-weight':700},'X = 第 1 次点数'],
      ...cells,
      ['rect',{x:402,y:12,width:262,height:250,rx:12,fill:'#ffffff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:420,y:38,fill:'#0f172a','font-size':13,'font-weight':700},'四面体骰子条件概率图解'],
      ['rect',{x:420,y:54,width:18,height:18,rx:4,fill:'#fee2e2',stroke:'#dc2626','stroke-width':1.8}],
      ['text',{x:446,y:68,fill:'#334155','font-size':12},'B = {min = 2}：5 点 (5/16)'],
      ['rect',{x:420,y:82,width:18,height:18,rx:4,fill:'#dbeafe',stroke:'#2563eb','stroke-width':1.8}],
      ['text',{x:446,y:96,fill:'#334155','font-size':12},'{M = max = 2}：3 点 (3/16)'],
      ['rect',{x:420,y:110,width:18,height:18,rx:4,fill:'#bbf7d0',stroke:'#15803d','stroke-width':2}],
      ['text',{x:446,y:124,fill:'#166534','font-size':12,'font-weight':700},'交集仅 (2,2)：1 点 (1/16)'],
      ['line',{x1:420,y1:146,x2:646,y2:146,stroke:'#e2e8f0','stroke-width':1}],
      ['text',{x:420,y:170,fill:'#1e3a8a','font-size':12.5,'font-weight':700},'P(M = 1 | B) = 0 / (5/16) = 0'],
      ['text',{x:420,y:198,fill:'#15803d','font-size':12.5,'font-weight':700},'P(M = 2 | B) = (1/16) / (5/16) = 1/5'],
      ['text',{x:420,y:226,fill:'#475569','font-size':11.5},'捷径：B 内 5 点保持等可能，'],
      ['text',{x:420,y:246,fill:'#475569','font-size':11.5},'故单点 (2,2) 概率直接为 1/5。']
    ])
  }
  if(id==='mit6041-l02-radar-tree'){
    return makeSvg('0 0 680 265',alt,[
      ['rect',{x:10,y:10,width:660,height:245,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:28,y:34,fill:'#1e3a8a','font-size':13.5,'font-weight':700},'MIT 6.041SC 第 2 讲：雷达预警两阶段概率树与全部 4 条叶路径乘积'],
      // Root -> Stage 1
      ['line',{x1:58,y1:142,x2:190,y2:84,stroke:'#2563eb','stroke-width':2.4}],
      ['line',{x1:58,y1:142,x2:190,y2:200,stroke:'#ea580c','stroke-width':2.4}],
      // Stage 1 -> Stage 2
      ['line',{x1:190,y1:84,x2:376,y2:56,stroke:'#2563eb','stroke-width':2.4}],
      ['line',{x1:190,y1:84,x2:376,y2:112,stroke:'#94a3b8','stroke-width':1.8}],
      ['line',{x1:190,y1:200,x2:376,y2:172,stroke:'#ea580c','stroke-width':2.4}],
      ['line',{x1:190,y1:200,x2:376,y2:228,stroke:'#94a3b8','stroke-width':1.8}],
      // Nodes
      ['circle',{cx:58,cy:142,r:6,fill:'#0f172a'}],
      ['circle',{cx:190,cy:84,r:7,fill:'#2563eb'}],
      ['circle',{cx:190,cy:200,r:7,fill:'#ea580c'}],
      ['circle',{cx:376,cy:56,r:8,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2.4}],
      ['circle',{cx:376,cy:112,r:6,fill:'#94a3b8'}],
      ['circle',{cx:376,cy:172,r:8,fill:'#ffedd5',stroke:'#ea580c','stroke-width':2.4}],
      ['circle',{cx:376,cy:228,r:6,fill:'#94a3b8'}],
      // Stage 1 labels
      ['text',{x:112,y:98,'text-anchor':'middle',fill:'#1d4ed8','font-size':12.5,'font-weight':700},'P(A) = 0.05'],
      ['text',{x:112,y:194,'text-anchor':'middle',fill:'#c2410c','font-size':12.5,'font-weight':700},'P(Aᶜ) = 0.95'],
      ['text',{x:190,y:68,'text-anchor':'middle',fill:'#1e3a8a','font-size':12.5,'font-weight':700},'A (有飞机)'],
      ['text',{x:190,y:222,'text-anchor':'middle',fill:'#9a3412','font-size':12.5,'font-weight':700},'Aᶜ (无飞机)'],
      // Stage 2 labels
      ['text',{x:286,y:58,'text-anchor':'middle',fill:'#1d4ed8','font-size':12,'font-weight':700},'P(B | A) = 0.99'],
      ['text',{x:286,y:116,'text-anchor':'middle',fill:'#64748b','font-size':11.5},'P(Bᶜ | A) = 0.01'],
      ['text',{x:286,y:174,'text-anchor':'middle',fill:'#c2410c','font-size':12,'font-weight':700},'P(B | Aᶜ) = 0.10'],
      ['text',{x:286,y:232,'text-anchor':'middle',fill:'#64748b','font-size':11.5},'P(Bᶜ | Aᶜ) = 0.90'],
      // Leaf products
      ['rect',{x:394,y:40,width:262,height:30,rx:6,fill:'#dbeafe',stroke:'#2563eb','stroke-width':1.5}],
      ['text',{x:404,y:60,fill:'#1e3a8a','font-size':12,'font-weight':700},'A ∩ B (真报警)：0.05 × 0.99 = 0.0495'],
      ['text',{x:404,y:116,fill:'#475569','font-size':12},'A ∩ Bᶜ (漏报)：0.05 × 0.01 = 0.0005'],
      ['rect',{x:394,y:156,width:262,height:30,rx:6,fill:'#ffedd5',stroke:'#ea580c','stroke-width':1.5}],
      ['text',{x:404,y:176,fill:'#9a3412','font-size':12,'font-weight':700},'Aᶜ ∩ B (误报)：0.95 × 0.10 = 0.0950'],
      ['text',{x:404,y:232,fill:'#475569','font-size':12},'Aᶜ ∩ Bᶜ (静默)：0.95 × 0.90 = 0.8550']
    ])
  }
  if(id==='mit6041-l03-two-coins'){
    return makeSvg('0 0 680 264',alt,[
      ['rect',{x:10,y:10,width:380,height:244,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:26,y:34,fill:'#1e3a8a','font-size':13,'font-weight':700},'双偏置硬币两阶段树（给定硬币后各次条件独立）'],
      // Root -> Coin A / Coin B
      ['line',{x1:42,y1:142,x2:116,y2:92,stroke:'#2563eb','stroke-width':2.4}],
      ['line',{x1:42,y1:142,x2:116,y2:192,stroke:'#ea580c','stroke-width':2.4}],
      // Coin A -> E10 -> 11th H
      ['line',{x1:116,y1:92,x2:278,y2:92,stroke:'#2563eb','stroke-width':2.2}],
      ['line',{x1:278,y1:92,x2:372,y2:92,stroke:'#1d4ed8','stroke-width':2.2,'stroke-dasharray':'5 3'}],
      // Coin B -> E10 -> 11th H
      ['line',{x1:116,y1:192,x2:278,y2:192,stroke:'#ea580c','stroke-width':2.2}],
      ['line',{x1:278,y1:192,x2:372,y2:192,stroke:'#c2410c','stroke-width':2.2,'stroke-dasharray':'5 3'}],
      // Nodes
      ['circle',{cx:42,cy:142,r:6,fill:'#0f172a'}],
      ['circle',{cx:116,cy:92,r:8,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2.2}],
      ['circle',{cx:116,cy:192,r:8,fill:'#ffedd5',stroke:'#ea580c','stroke-width':2.2}],
      ['circle',{cx:278,cy:92,r:6,fill:'#2563eb'}],
      ['circle',{cx:278,cy:192,r:6,fill:'#ea580c'}],
      ['circle',{cx:372,cy:92,r:6,fill:'#1d4ed8'}],
      ['circle',{cx:372,cy:192,r:6,fill:'#c2410c'}],
      // Labels on tree (generous spacing, zero overlap)
      ['text',{x:70,y:106,'text-anchor':'middle',fill:'#1d4ed8','font-size':12,'font-weight':700},'0.5'],
      ['text',{x:70,y:186,'text-anchor':'middle',fill:'#c2410c','font-size':12,'font-weight':700},'0.5'],
      ['text',{x:112,y:62,'text-anchor':'middle',fill:'#1e3a8a','font-size':12,'font-weight':700},'硬币 A (p=0.9)'],
      ['text',{x:112,y:232,'text-anchor':'middle',fill:'#9a3412','font-size':12,'font-weight':700},'硬币 B (p=0.1)'],
      ['text',{x:212,y:82,'text-anchor':'middle',fill:'#1d4ed8','font-size':11.5,'font-weight':700},'前10正: 0.9¹⁰'],
      ['text',{x:212,y:112,'text-anchor':'middle',fill:'#475569','font-size':11},'≈ 0.3487'],
      ['text',{x:212,y:182,'text-anchor':'middle',fill:'#c2410c','font-size':11.5,'font-weight':700},'前10正: 0.1¹⁰'],
      ['text',{x:212,y:212,'text-anchor':'middle',fill:'#475569','font-size':11},'= 10⁻¹⁰'],
      ['text',{x:326,y:82,'text-anchor':'middle',fill:'#1e3a8a','font-size':11,'font-weight':700},'第11正'],
      ['text',{x:326,y:110,'text-anchor':'middle',fill:'#1d4ed8','font-size':11.5,'font-weight':700},'0.9'],
      ['text',{x:326,y:182,'text-anchor':'middle',fill:'#9a3412','font-size':11,'font-weight':700},'第11正'],
      ['text',{x:326,y:210,'text-anchor':'middle',fill:'#c2410c','font-size':11.5,'font-weight':700},'0.1'],
      // Right summary card
      ['rect',{x:404,y:10,width:266,height:244,rx:12,fill:'#ffffff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:420,y:36,fill:'#0f172a','font-size':13,'font-weight':700},'贝叶斯更新揭示隐藏相依性'],
      ['text',{x:420,y:64,fill:'#334155','font-size':12},'① 无条件第 11 次正面（全概率）：'],
      ['text',{x:432,y:86,fill:'#1e3a8a','font-size':12,'font-weight':700},'0.5×0.9 + 0.5×0.1 = 0.50'],
      ['line',{x1:420,y1:102,x2:652,y2:102,stroke:'#e2e8f0','stroke-width':1}],
      ['text',{x:420,y:124,fill:'#334155','font-size':12},'② 观测到 E₁₀ = {前 10 次全正}：'],
      ['text',{x:432,y:146,fill:'#1d4ed8','font-size':12,'font-weight':700},'P(硬币 A | E₁₀) ≈ 0.9999999997'],
      ['text',{x:432,y:170,fill:'#1d4ed8','font-size':12,'font-weight':700},'P(第 11 正 | E₁₀) ≈ 0.90 ≠ 0.50'],
      ['line',{x1:420,y1:188,x2:652,y2:188,stroke:'#e2e8f0','stroke-width':1}],
      ['rect',{x:420,y:198,width:234,height:42,rx:7,fill:'#fef3c7',stroke:'#d97706','stroke-width':1.4}],
      ['text',{x:537,y:216,'text-anchor':'middle',fill:'#92400e','font-size':11.5,'font-weight':700},'结论：条件独立 ⇏ 无条件独立'],
      ['text',{x:537,y:233,'text-anchor':'middle',fill:'#78350f','font-size':11},'共同隐藏原因（选币）耦合各次结果']
    ])
  }
  if(id==='mit6041-l05-tetra-min'){
    const cells=[]
    const palette={
      1:['#fef3c7','#d97706','#92400e'],
      2:['#dbeafe','#2563eb','#1e3a8a'],
      3:['#dcfce7','#16a34a','#166534'],
      4:['#f3e8ff','#9333ea','#6b21a8']
    }
    for(let f=1;f<=4;f++){
      for(let s=1;s<=4;s++){
        const m=Math.min(f,s)
        const [fill,stroke,txt]=palette[m]
        const cx=90+(f-1)*72
        const cy=210-(s-1)*50
        cells.push(['rect',{x:cx-28,y:cy-18,width:56,height:36,rx:7,fill,stroke,'stroke-width':m===2?2.4:1.4}])
        cells.push(['text',{x:cx,y:cy+5,'text-anchor':'middle',fill:txt,'font-size':13,'font-weight':m===2?700:600},`(${f},${s})`])
      }
    }
    return makeSvg('0 0 680 275',alt,[
      ['rect',{x:16,y:12,width:368,height:250,rx:12,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:200,y:34,'text-anchor':'middle',fill:'#1e3a8a','font-size':13,'font-weight':700},'两次独立四面骰子网格：X = min(F, S) L 形分层'],
      ['text',{x:34,y:140,'text-anchor':'middle',fill:'#475569','font-size':12,'font-weight':700,transform:'rotate(-90 34 140)'},'S = 第 2 次点数'],
      ['text',{x:200,y:252,'text-anchor':'middle',fill:'#475569','font-size':12,'font-weight':700},'F = 第 1 次点数'],
      ...cells,
      ['rect',{x:402,y:12,width:262,height:250,rx:12,fill:'#ffffff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:420,y:38,fill:'#0f172a','font-size':13.5,'font-weight':700},'收集同值结局 ⇒ 完整 PMF'],
      ['rect',{x:420,y:56,width:18,height:18,rx:4,fill:'#fef3c7',stroke:'#d97706','stroke-width':1.6}],
      ['text',{x:446,y:70,fill:'#92400e','font-size':12.5,'font-weight':700},'X = 1：7 格 ⇒ p_X(1) = 7/16'],
      ['rect',{x:420,y:88,width:18,height:18,rx:4,fill:'#dbeafe',stroke:'#2563eb','stroke-width':2.2}],
      ['text',{x:446,y:102,fill:'#1d4ed8','font-size':12.5,'font-weight':700},'X = 2：5 格 ⇒ p_X(2) = 5/16'],
      ['rect',{x:420,y:120,width:18,height:18,rx:4,fill:'#dcfce7',stroke:'#16a34a','stroke-width':1.6}],
      ['text',{x:446,y:134,fill:'#166534','font-size':12.5,'font-weight':700},'X = 3：3 格 ⇒ p_X(3) = 3/16'],
      ['rect',{x:420,y:152,width:18,height:18,rx:4,fill:'#f3e8ff',stroke:'#9333ea','stroke-width':1.6}],
      ['text',{x:446,y:166,fill:'#6b21a8','font-size':12.5,'font-weight':700},'X = 4：1 格 ⇒ p_X(4) = 1/16'],
      ['line',{x1:420,y1:186,x2:646,y2:186,stroke:'#e2e8f0','stroke-width':1}],
      ['text',{x:420,y:210,fill:'#334155','font-size':12,'font-weight':600},'归一化验算：'],
      ['text',{x:420,y:232,fill:'#0f172a','font-size':12.5,'font-weight':700},'(7 + 5 + 3 + 1) / 16 = 16/16 = 1'],
      ['text',{x:420,y:252,fill:'#64748b','font-size':11.5},'每个有序对等概率 1/4 × 1/4 = 1/16']
    ])
  }
  if(id==='mit6041-l06-geom-memoryless'){
    const bars1=[],bars2=[],bars3=[]
    const p=0.45, q=1-p
    const baseY=166, scale=170
    // Panel 1: k=1..6 (x=36 + (k-1)*27)
    for(let k=1;k<=6;k++){
      const h=Math.round(p*Math.pow(q,k-1)*scale)
      const x=38+(k-1)*27
      const dropped=k<=2
      bars1.push(['rect',{x:x-7,y:baseY-h,width:14,height:h,rx:2,fill:dropped?'#cbd5e1':'#2563eb',opacity:dropped?0.65:0.9}])
      bars1.push(['text',{x,y:baseY+15,'text-anchor':'middle',fill:dropped?'#94a3b8':'#1e3a8a','font-size':11,'font-weight':dropped?500:700},String(k)])
    }
    // Panel 2: k=3..6 conditioned on X>2 (rescaled up so k=3 has height p*scale!)
    for(let k=1;k<=6;k++){
      const x=264+(k-1)*27
      if(k>=3){
        const h=Math.round(p*Math.pow(q,k-3)*scale)
        bars2.push(['rect',{x:x-7,y:baseY-h,width:14,height:h,rx:2,fill:'#2563eb',opacity:0.9}])
      }
      bars2.push(['text',{x,y:baseY+15,'text-anchor':'middle',fill:k<=2?'#cbd5e1':'#1e3a8a','font-size':11,'font-weight':k<=2?400:700},String(k)])
    }
    // Panel 3: m=1..5 shifted Y = X-2 | X>2 (identical to Panel 1!)
    for(let m=1;m<=6;m++){
      const h=Math.round(p*Math.pow(q,m-1)*scale)
      const x=490+(m-1)*27
      bars3.push(['rect',{x:x-7,y:baseY-h,width:14,height:h,rx:2,fill:'#059669',opacity:0.9}])
      bars3.push(['text',{x,y:baseY+15,'text-anchor':'middle',fill:'#065f46','font-size':11,'font-weight':700},String(m)])
    }
    return makeSvg('0 0 680 248',alt,[
      // Panel 1
      ['rect',{x:12,y:12,width:202,height:184,rx:10,fill:'#f8fbff',stroke:'#cbd5e1','stroke-width':1.5}],
      ['text',{x:113,y:34,'text-anchor':'middle',fill:'#1e3a8a','font-size':12,'font-weight':700},'① 原分布 p_X(k)'],
      ['text',{x:113,y:50,'text-anchor':'middle',fill:'#64748b','font-size':10.5},'灰色 k=1,2 在 X>2 时被剔除'],
      ['line',{x1:24,y1:baseY,x2:202,y2:baseY,stroke:'#475569','stroke-width':1.4}],
      ...bars1,
      ['text',{x:38,y:baseY-Math.round(p*scale)-6,'text-anchor':'middle',fill:'#64748b','font-size':10.5,'font-weight':700},'p'],
      ['text',{x:92,y:baseY-Math.round(p*q*q*scale)-6,'text-anchor':'middle',fill:'#1d4ed8','font-size':10,'font-weight':700},'p(1−p)²'],
      // Arrow 1->2
      ['text',{x:226,y:112,'text-anchor':'middle',fill:'#2563eb','font-size':18,'font-weight':700},'→'],
      // Panel 2
      ['rect',{x:238,y:12,width:202,height:184,rx:10,fill:'#f8fbff',stroke:'#93c5fd','stroke-width':1.6}],
      ['text',{x:339,y:34,'text-anchor':'middle',fill:'#1d4ed8','font-size':12,'font-weight':700},'② 条件分布 p_{X|X>2}(k)'],
      ['text',{x:339,y:50,'text-anchor':'middle',fill:'#1d4ed8','font-size':10.5},'尾部整体除以 (1−p)² 重新归一化'],
      ['line',{x1:250,y1:baseY,x2:428,y2:baseY,stroke:'#475569','stroke-width':1.4}],
      ...bars2,
      ['text',{x:318,y:baseY-Math.round(p*scale)-6,'text-anchor':'middle',fill:'#1d4ed8','font-size':10.5,'font-weight':700},'p'],
      // Arrow 2->3
      ['text',{x:452,y:112,'text-anchor':'middle',fill:'#059669','font-size':18,'font-weight':700},'→'],
      // Panel 3
      ['rect',{x:464,y:12,width:204,height:184,rx:10,fill:'#ecfdf5',stroke:'#10b981','stroke-width':1.6}],
      ['text',{x:566,y:34,'text-anchor':'middle',fill:'#065f46','font-size':12,'font-weight':700},'③ 剩余次数 p_{X−2|X>2}(m)'],
      ['text',{x:566,y:50,'text-anchor':'middle',fill:'#047857','font-size':10.5},'左移 2 格后与原分布完全重合！'],
      ['line',{x1:476,y1:baseY,x2:654,y2:baseY,stroke:'#065f46','stroke-width':1.4}],
      ...bars3,
      ['text',{x:490,y:baseY-Math.round(p*scale)-6,'text-anchor':'middle',fill:'#065f46','font-size':10.5,'font-weight':700},'p'],
      // Bottom conclusion bar
      ['rect',{x:12,y:206,width:656,height:32,rx:8,fill:'#eff6ff',stroke:'#bfdbfe','stroke-width':1.4}],
      ['text',{x:340,y:226,'text-anchor':'middle',fill:'#1e3a8a','font-size':12,'font-weight':700},'无记忆性：P(X − 2 = m | X > 2) = [(1−p)^(m+1)·p] / (1−p)² = (1−p)^(m−1)·p = p_X(m)（与从头开始同分布）']
    ])
  }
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
    ['text',{x:576,y:160,'text-anchor':'end',fill:'#0f172a','font-size':12,'font-weight':700},'虚线框 = 全体阳性 T⁺（假阳性面积仍远大于真阳性）']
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

  // Smart formula & clause breaking inside bilingual reading paragraphs & list items (`<p>`, `<li>`) without altering text chars
  if((tag==='p'||tag==='li')&&!inMath){
    const mathCount=children.filter(c=>Array.isArray(c)&&c[0]==='math').length
    const plainText=children.map(c=>typeof c==='string'?c:'').join('')
    const semiCount=(plainText.match(/；/g)||[]).length
    const breakSemicolons=tag==='p'&&mathCount>=2&&semiCount>=2
    const breakCircled=tag==='p'&&plainText.includes('①')&&plainText.includes('②')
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
      if(Array.isArray(child)&&child[0]==='math'&&rendered instanceof Element){
        const flat=mathAstText(child).trim()
        const topLevel=depthState.depth===0&&depthState.quote===0
        if(READING_REL_RE.test(flat)&&((topLevel&&flat.length>=26)||flat.length>=42)){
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
    const zhHeadStr=zhBlock.slice(1).filter(n=>typeof n==='string').join('')
    const isSupp=/【他书|^\[?补充/.test(zhHeadStr)
    h.className='bi-heading'+(isSupp?' is-supplement':'')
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
  const isSupp=doc.role==='supplement'
  box.className='source-card'+(isSupp?' is-supplement-card':'')
  if(index===0 || doc.defaultOpen) box.open=true
  const head=document.createElement('summary')
  if(isSupp) head.append(label('span','他书 1:1 补充','source-badge'))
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
