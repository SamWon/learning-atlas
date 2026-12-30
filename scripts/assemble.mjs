// Run after building MacroPulse. Only public assets are eligible for Pages.
import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {chapters} from '../apps/reasoning-lab/content/book.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const out='.site'
mkdirSync(out,{recursive:true})
cpSync('portal',out,{recursive:true})
mkdirSync(out+'/shared',{recursive:true})
for(const sharedFile of [
  'firebase-config.mjs','cloud-sync.mjs','cloud-ui.mjs','notes-anchor.mjs','notes-engine.mjs','notes.css'
]){
  cpSync('shared/'+sharedFile,out+'/shared/'+sharedFile)
}
cpSync('apps/macro-pulse/web/dist',out+'/macro-pulse',{recursive:true})
const lab=out+'/reasoning-lab/'
for(const path of [
  'index.html','book.css','book.mjs','math.mjs','labs.mjs','reader.mjs','format.mjs',
  'content/book.mjs','content/lessons.mjs','content/sources.mjs','content/exercises.mjs','content/roadmap.mjs','content/symbols.mjs',
  'content/lessons/probability.mjs','content/lessons/statistics.mjs','content/lessons/logic-decision.mjs'
]){
  cpSync('apps/reasoning-lab/'+path,lab+path)
}
// Only packaged, reviewed course assets are public.
for(const file of readdirSync('apps/reasoning-lab/readings')){
  if(!/^[a-z0-9-]+\.(json|pdf|png)$/.test(file)) throw Error('Unexpected reading asset: '+file)
  cpSync('apps/reasoning-lab/readings/'+file,lab+'readings/'+file)
}
// Remove the legacy browser credential on the first visit to any new entry point.
// This migration never reads the value and never clears any other origin data.
for(const path of ['', 'macro-pulse/', 'reasoning-lab/']){
  const dir=out+'/'+path
  writeFileSync(dir+'migration.js',"try { localStorage.removeItem('macropulse:github-sync-config:v1') } catch {}\n")
  const html=readFileSync(dir+'index.html','utf8').replace('<html lang=', '<html data-atlas lang=')
  writeFileSync(dir+'index.html',html.replace('<title>', '<script src="./migration.js"></script>\n<title>'))
}

const cases=[]
const source='apps/macro-pulse/data/daily/'
for(const file of readdirSync(source).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f))){
  const brief=JSON.parse(readFileSync(source+file,'utf8'))
  if(brief.date+'.json'!==file) throw Error('Unexpected brief date '+file)
  for(const [index,item] of (brief.sectorCases||[]).entries()){
    const id=brief.date+'_'+(item.id||index)
    if(!/^[\w.-]{1,100}$/.test(item.id||index)||typeof item.headline!=='string') continue
    const quote=(item.movers||[]).filter(m=>Number.isFinite(m.changePct)&&typeof m.ticker==='string')
      .slice(0,4).map(m=>m.ticker.slice(0,18)+' '+(m.changePct>0?'+':'')+m.changePct.toFixed(2)+'%').join('　')
    cases.push({id,title:item.headline.slice(0,200),quote})
  }
}
writeFileSync(lab+'cases.json',JSON.stringify(cases))
writeFileSync(out+'/catalog.json',JSON.stringify(chapters.map(({id,title,group})=>({id,group,title,path:'reasoning-lab/#'+id}))))
for(const file of readdirSync(out,{recursive:true})){
  if(!/\.(js|mjs|html)$/.test(file)) continue
  const bundle=readFileSync(out+'/'+file,'utf8')
  if(/api\.github\.com|api\.openai\.com|generativelanguage\.googleapis\.com|\/api\/save-|github_pat_|生成 Prompt|自动同步回 GitHub|OPENAI_API_KEY|GEMINI_API_KEY/.test(bundle)){
    throw Error('Management-only code found in '+file)
  }
}
console.log('Packed',chapters.length,'lessons and',cases.length,'public case references')
