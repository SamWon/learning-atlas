// Run after building MacroPulse. Only public assets are eligible for Pages.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {chapters} from '../apps/reasoning-lab/content/book.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const out='.site'
mkdirSync(out,{recursive:true})
cpSync('portal',out,{recursive:true})
mkdirSync(out+'/shared',{recursive:true})
const sharedFiles=[
  'firebase-config.mjs','cloud-sync.mjs','cloud-ui.mjs','notes-anchor.mjs','notes-engine.mjs','notes.css','layout.css'
]
for(const sharedFile of sharedFiles){
  cpSync('shared/'+sharedFile,out+'/shared/'+sharedFile)
}
cpSync('apps/macro-pulse/web/dist',out+'/macro-pulse',{recursive:true})
const lab=out+'/reasoning-lab/'
const labFiles=[
  'index.html','favicon.ico','favicon.svg','book.css','book.mjs','math.mjs','labs.mjs','reader.mjs','format.mjs',
  'content/book.mjs','content/lessons.mjs','content/sources.mjs','content/exercises.mjs','content/roadmap.mjs','content/symbols.mjs','content/lab-guides.mjs',
  'content/lessons/probability.mjs','content/lessons/statistics.mjs','content/lessons/logic-decision.mjs'
]
for(const path of labFiles){
  cpSync('apps/reasoning-lab/'+path,lab+path)
}
// Only packaged, reviewed course assets are public.
for(const file of readdirSync('apps/reasoning-lab/readings')){
  if(!/^[a-z0-9-]+\.(json|pdf|png)$/.test(file)) throw Error('Unexpected reading asset: '+file)
  cpSync('apps/reasoning-lab/readings/'+file,lab+'readings/'+file)
}

// Compute a deterministic content hash across static (non-Vite) JS/MJS/CSS assets so GitHub Pages
// max-age=600 caching never mixes stale and fresh ES modules across deploys.
const versionHash=createHash('sha256')
for(const rel of [
  ...sharedFiles.map(f=>'shared/'+f),
  'atlas.css','map.js','favicon.ico','favicon.svg',
  ...labFiles.filter(f=>/\.(?:mjs|css|ico|svg)$/.test(f)).map(f=>'reasoning-lab/'+f)
]){
  versionHash.update(rel).update('\0').update(readFileSync(out+'/'+rel))
}
const assetV=versionHash.digest('hex').slice(0,10)

// Stamp consistent ?v=<assetV> on static ESM relative imports inside shared/ and reasoning-lab/
const versionModuleImports=filePath=>{
  const src=readFileSync(filePath,'utf8')
  const next=src.replace(/(\bfrom\s*['"])(\.\.?\/[^'"?\n]+\.mjs)(['"])/g,`$1$2?v=${assetV}$3`)
  if(next!==src) writeFileSync(filePath,next)
}
for(const f of sharedFiles.filter(x=>x.endsWith('.mjs'))){
  versionModuleImports(out+'/shared/'+f)
}
for(const f of labFiles.filter(x=>x.endsWith('.mjs'))){
  versionModuleImports(lab+f)
}

// Remove the legacy browser credential on the first visit to any new entry point.
// This migration never reads the value and never clears any other origin data.
for(const path of ['', 'macro-pulse/', 'reasoning-lab/']){
  const dir=out+'/'+path
  writeFileSync(dir+'migration.js',"try { localStorage.removeItem('macropulse:github-sync-config:v1') } catch {}\n")
  let html=readFileSync(dir+'index.html','utf8')
    .replace('<html lang=', `<html data-atlas data-atlas-v="${assetV}" lang=`)
    .replace('<title>', '<script src="./migration.js"></script>\n<title>')
    .replace('href="./favicon.ico"', `href="./favicon.ico?v=${assetV}"`)
    .replace('href="./favicon.svg"', `href="./favicon.svg?v=${assetV}"`)
  if(path===''){
    html=html
      .replace('href="../shared/layout.css"', `href="./shared/layout.css?v=${assetV}"`)
      .replace('href="./atlas.css"', `href="./atlas.css?v=${assetV}"`)
      .replace('src="./map.js"', `src="./map.js?v=${assetV}"`)
  }else if(path==='reasoning-lab/'){
    html=html
      .replace('href="../../shared/layout.css"', `href="../shared/layout.css?v=${assetV}"`)
      .replace('href="./book.css"', `href="./book.css?v=${assetV}"`)
      .replace('src="./book.mjs"', `src="./book.mjs?v=${assetV}"`)
  }
  writeFileSync(dir+'index.html',html)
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
