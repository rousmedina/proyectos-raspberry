// Uso: npm install && npm run build   (deja la web lista en la carpeta raíz)
import {build} from 'esbuild';import fs from 'fs'
const o='..';for(const f of fs.readdirSync(o))if(/\.js$/.test(f))fs.rmSync(o+'/'+f)
fs.copyFileSync('src/estilo.css',o+'/estilo.css');fs.copyFileSync('src/index.html',o+'/index.html')
await build({entryPoints:{app:'src/app.jsx'},bundle:true,splitting:true,format:'esm',minify:true,outdir:o,jsx:'transform',define:{'process.env.NODE_ENV':'"production"'},target:'es2021',chunkNames:'[name]-[hash]',charset:'utf8'})
