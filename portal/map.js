// All diagrams here are illustrations, not historical quotes.
function plot(id, type, attrs) {
  const shape = document.createElementNS('http://www.w3.org/2000/svg', type)
  for (const [key,value] of Object.entries(attrs)) shape.setAttribute(key,value)
  document.getElementById(id).append(shape)
}
for (let i=-10;i<=10;i++) {
  const ry = Math.sqrt(1-(i/10)**2)
  plot('globe','ellipse',{cx:265,cy:123,rx:Math.abs(i*10.6),ry:106,fill:'none',stroke:'#6098e5',opacity:0.58,transform:'rotate(26 265 123)'})
  plot('globe','line',{x1:265-106*ry,x2:265+106*ry,y1:123+i*10.6,y2:123+i*10.6,stroke:'#93c5fd',opacity:.65,transform:'rotate(26 265 123)'})
}
for(const [angle,color] of [[-18,'var(--sky)'],[22,'var(--ink)']]){
  const transform = 'rotate('+angle+' 265 123)'
  plot('globe','ellipse',{cx:265,cy:123,rx:197,ry:44,fill:'none',stroke:color,transform})
  plot('globe','circle',{cx:angle<0?462:68,cy:123,r:6,fill:color,transform})
}
const bars=[73,79,64,49,54,58,45,39,61,60,82,76,62,66,49,34,35,53,44,40,24,26,18,25,33,20,12]
bars.slice(1).forEach((y,i)=>{
  const x=8+i*17, old=bars[i], color=y>old?'#7f9dbf':'currentColor'
  plot('market','line',{x1:x,x2:x,y1:Math.min(y,old)-9,y2:Math.max(y,old)+9,stroke:color})
  plot('market','rect',{x:x-4,y:Math.min(y,old),width:8,height:Math.max(3,Math.abs(y-old)),fill:color})
})
for(let i=0;i<4;i++){
  const points=Array.from({length:441},(_,x)=>[x,104-(93-13*i)*Math.exp(-(((x-150-46*i)/(76+8*i))**2))])
  plot('math','polyline',{points:points.join(' '),fill:'none',stroke:'currentColor','stroke-width':2,opacity:1-i*.18})
  plot('math','circle',{cx:150+46*i,cy:11+i*13,r:4,fill:'currentColor'})
}

const SHARED_BASE = document.documentElement.hasAttribute('data-atlas') ? './shared/' : '../shared/'
const ASSET_V = document.documentElement.getAttribute('data-atlas-v') || ''
const SHARED_Q = ASSET_V ? `?v=${encodeURIComponent(ASSET_V)}` : ''
;(async function mountPortalCloud() {
  const btn = document.getElementById('portal-cloud-btn')
  if (!btn) return
  try {
    if (!document.querySelector('link[data-atlas-notes-css]')) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = SHARED_BASE + 'notes.css' + SHARED_Q
      link.setAttribute('data-atlas-notes-css', '1')
      document.head.append(link)
    }
    const { mountCloudAccountWidget } = await import(SHARED_BASE + 'cloud-ui.mjs' + SHARED_Q)
    mountCloudAccountWidget({
      buttonEl: btn,
      appLabel: 'Learning Atlas 全站云同步',
      getLegacySummary() {
        const modules = []
        try {
          if (
            localStorage.getItem('macropulse:portfolio-ledger:v1') ||
            localStorage.getItem('macropulse:concepts-override:v1') ||
            localStorage.getItem('macropulse:daily-overrides:v1') ||
            localStorage.getItem('macropulse:weekly-overrides:v1')
          ) {
            modules.push('MacroPulse（模拟盘/词典）')
          }
          if (
            localStorage.getItem('reasoninglab:book:v2') ||
            localStorage.getItem('reasoninglab:book:v1')
          ) {
            modules.push('ReasoningLab（学习进度）')
          }
        } catch {
          return { hasData: false, description: '' }
        }
        if (!modules.length) return { hasData: false, description: '' }
        return {
          hasData: true,
          description: `本机浏览器存有 ${modules.join('、')} 的旧版数据（未丢失）。请进入对应模块页面点击顶部的「一键上传至云端」完成迁移。`
        }
      }
    })
  } catch {
    btn.hidden = true
  }
})()
