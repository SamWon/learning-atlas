import {atLeastOne, posterior, compare, truthRows, refutesConverse, quantifiers, simulate} from './math.mjs'
const pct = x => (100*x).toFixed(2)+'%'
const answer = bool => bool ? '真':'假'
const experiments = {
  extreme: {
    inputs:[['单次概率',1,0.1,10,0.1,'%'],['观察数量',100,1,500,1,'']],
    draw(p,n){
      p /= 100
      const points=Array.from({length:501},(_,i)=>[20+i,142-126*atLeastOne(p,i)])
      const y=points[n][1]
      return `<strong>至少一次　${pct(atLeastOne(p,n))}</strong>
        <svg viewBox="0 0 542 167" role="img" aria-label="观察次数从零增至五百时，至少一次事件的概率曲线">
        <path d="M20 16V142H520" fill="none" stroke="#94a3b8"/>
        <polyline points="${points.join(' ')}" stroke="var(--accent)" stroke-width="3" fill="none"/>
        <path d="M${20+n} ${y}V142" stroke="var(--accent-cyan)" stroke-dasharray="5 3"/>
        <circle cx="${20+n}" cy="${y}" r="6" stroke="white" stroke-width="2" fill="#1e40af"/>
        <g fill="var(--muted)" font-size="14"><text x="18" y="161">0</text><text x="224" y="161">观察数量 n</text><text x="490" y="161">500</text></g></svg>
        <p>教学假设为相互独立且概率相同。曲线显示理论值，模拟每轮都重新抽样。</p>`
    }
  },
  table:{
    inputs:[['限定范围',0,0,1,1,'']],
    draw(reverse){
      return `<table><tr><th>档案标注</th><th>推荐</th><th>未推荐</th></tr><tr><th>男性</th><td>21</td><td>3</td></tr><tr><th>女性</th><td>14</td><td>10</td></tr></table>
      <p>拖动滑块切换条件。交集一直是 21 份，分母发生了变化。</p><strong>${reverse?'已推荐中标注男性　21/35 = 60%':'标注男性中获推荐　21/24 = 87.5%'}</strong>`
    }
  },
  bayes:{
    inputs:[['不良率',1,0.1,50,0.1,'%'],['检出率',90,1,100,1,'%'],['误报率',5,0,100,1,'%']],
    draw(p,t,f){
      return `<strong>报警后存在缺陷　${pct(posterior(p/100,t/100,f/100))}</strong>
      <p>每一万件产品，预计真报警 ${(p*t).toFixed(1)} 次、误报警 ${((100-p)*f).toFixed(1)} 次。将误报率调到零，再改变不良率。</p>`
    }
  },
  weight:{
    inputs:[['总体活跃占比',20,1,99,1,'%'],['样本活跃占比',50,1,99,1,'%']],
    draw(w,v){
      return `<strong>估计偏差　${((v-w)*0.5).toFixed(1)} 个百分点</strong><p>固定两组满意率为 90% 和 40%。总体为 ${40+w/2}%，样本为 ${40+v/2}%。</p>`
    }
  },
  causal:{
    inputs:[['指定所有团队启用',1,0,1,1,'']],
    draw(x){
      return `<strong>甲的准时率 ${x*100}%　乙的准时率 50%</strong><p>0 代表全部停用，1 代表全部启用。干预改变了 X，但不会改变 U 的分布。</p>`
    }
  },
  decision:{
    inputs:[['故障概率',20,0,100,1,'%'],['漏检损失',50,1,500,1,''],['复核成本',10,0,100,1,'']],
    draw(p,l,c){
      return `<strong>${['复核更优','期望损失相同','放行更优'][compare(p,l,c)+1]}</strong>
      <p>复核成本 ${c}，放行期望损失 ${(p*l/100).toFixed(2)}。观察阈值 ${pct(c/l)} 两边的变化。</p>`
    }
  }
}

export function mountLab(root,kind) {
  root.replaceChildren()
  function add(tag,text) {
    const el=document.createElement(tag)
    el.textContent=text
    root.append(el)
    return el
  }
  if(kind==='truth') {
    add('p','选择使 A → B 成立、却使 B → A 失败的赋值。逐行检查全部四种情况。')
    const out=add('strong','')
    add('br','')
    for (const [a,b] of truthRows) {
      const button=add('button','A '+answer(a)+'　B '+answer(b))
      button.onclick=()=>{
        out.textContent=(refutesConverse(a,b)?'反例成立。':'不构成反例。')+' A → B 为'+answer(!a||b)+'，B → A 为'+answer(!b||a)
        button.setAttribute('aria-pressed','true')
      }
    }
    return
  }
  if(kind==='quantifiers') {
    add('p','点击切换使用关系，试着让第一个命题成立而第二个命题失败。')
    const state=[true,false,false,true]
    const buttons=['甲 · 平板','甲 · 电脑','乙 · 平板','乙 · 电脑'].map((name,i)=>{
      const button=add('button',name)
      button.onclick=()=>{state[i]=!state[i]; update()}
      return button
    })
    const out=add('p','')
    function update(){
      buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(state[i]));b.textContent=b.textContent.split(' / ')[0]+' / '+(state[i]?'可用':'不可用')})
      const [all,one]=quantifiers(state)
      out.textContent='人人有可用设备：'+answer(all)+'　存在公用设备：'+answer(one)
    }
    update()
    return
  }
  const {inputs,draw}=experiments[kind]
  const values=inputs.map(input=>input[1])
  const panel=document.createElement('div')
  const sim=document.createElement('p')
  function render(){
    // Only finite slider numbers and authored labels enter the diagram.
    panel.innerHTML=draw(...values)
    sim.textContent=''
  }
  inputs.forEach(([name,value,min,max,step,unit],i)=>{
    const label=add('label',name)
    const input=document.createElement('input')
    Object.assign(input,{type:'range',min,max,step,value})
    input.setAttribute('aria-label',name)
    const output=document.createElement('output')
    output.textContent=value+unit
    input.oninput=()=>{
      values[i]=input.valueAsNumber
      output.textContent=values[i]+unit
      render()
    }
    label.append(input,output)
  })
  panel.setAttribute('aria-live','polite')
  root.append(panel)
  if(kind==='extreme'){
    add('button','模拟 1,000 轮').onclick=()=>{
      sim.textContent='本次模拟中至少发生一次的比例为 '+pct(simulate(values[0]/100,values[1],1000))
    }
    sim.setAttribute('role','status')
    root.append(sim)
  }
  render()
}
