import React,{useState,useEffect,useRef,useMemo} from 'react'
import {motion,AnimatePresence} from 'motion/react'
import {SUPA_URL,SUPA_CLAVE} from './config.js'
const VISTA=document.documentElement.hasAttribute('data-vista')
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const REAL=!!(SUPA_URL&&SUPA_CLAVE)
export const HAY=REAL||VISTA
const cab={apikey:SUPA_CLAVE,...(SUPA_CLAVE.startsWith('ey')?{Authorization:'Bearer '+SUPA_CLAVE}:{})}
const trae=async id=>{if(!REAL)return (lee('guia-pi-coment',{})[id]||[]);const r=await fetch(`${SUPA_URL}/rest/v1/comentarios?select=id,creado,nombre,texto,montado&proyecto=eq.${id}&aprobado=is.true&order=creado.desc&limit=100`,{headers:cab});if(!r.ok)throw 0;return r.json()}
const manda=async(id,c)=>{if(!REAL){const t=lee('guia-pi-coment',{});t[id]=[{...c,id:Date.now(),creado:new Date().toISOString()},...(t[id]||[])];guarda('guia-pi-coment',t);return}
  const r=await fetch(`${SUPA_URL}/rest/v1/comentarios`,{method:'POST',headers:{...cab,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({proyecto:id,...c})});if(!r.ok)throw 0}
const fecha=d=>new Date(d).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})

export function Comentarios({p}){
  const [l,setL]=useState(null),[n,setN]=useState(()=>lee('guia-pi-nombre','')),[t,setT]=useState(''),[m,setM]=useState(false),[e,setE]=useState(''),[va,setVa]=useState(false),miel=useRef()
  const carga=()=>trae(p.id).then(setL).catch(()=>setL('mal'))
  useEffect(()=>{carga()},[])
  const envia=async ev=>{ev.preventDefault();if(miel.current.value)return;const c={nombre:n.trim(),texto:t.trim(),montado:m};if(!c.nombre||c.texto.length<2){setE('Escribe tu nombre y un comentario.');return}
    setVa(true);setE('');try{await manda(p.id,c);guarda('guia-pi-nombre',c.nombre);setT('');setM(false);setE(REAL?'¡Gracias! Tu comentario saldrá cuando Rous lo revise.':'Guardado solo en este navegador: es una prueba.');if(!REAL)carga()}catch{setE('No se ha podido enviar. Tu texto sigue aquí: prueba otra vez en un momento.')}setVa(false)}
  return <section className="coment"><h2>¿Lo has montado?</h2><p>Cuenta cómo te fue, qué cambiaste o en qué paso te has atascado.</p>
    <form onSubmit={envia}><label>Tu nombre<input id="c-nombre" value={n} maxLength={40} autoComplete="given-name" onChange={x=>setN(x.target.value)}/></label>
      <label>Tu comentario<textarea id="c-texto" value={t} maxLength={600} rows={4} onChange={x=>setT(x.target.value)}/><small>{t.length} de 600</small></label>
      <input ref={miel} className="miel" tabIndex={-1} autoComplete="off" aria-hidden="true" name="web"/>
      <label className="sello"><input type="checkbox" id="c-montado" checked={m} onChange={x=>setM(x.target.checked)}/><span>Ya lo he montado</span></label>
      <button className="btn" disabled={va}>{va?'Enviando…':'Enviar comentario'}</button><p className="sm">Tu nombre y tu comentario serán públicos. No pongas teléfonos, direcciones ni contraseñas.</p><p role="status" className="aviso">{e}</p></form>
    {l==='mal'?<p>Ahora mismo no se pueden cargar los comentarios.</p>:l&&l.length===0?<p className="vacio">Todavía no hay comentarios. El primero puede ser el tuyo.</p>:<ul className="lista"><AnimatePresence initial={false}>{(l||[]).map(c=><motion.li key={c.id} layout initial={{scale:.8,y:-30}} animate={{scale:1,y:0}} transition={{type:'spring',stiffness:300,damping:22}}><b>{c.nombre}</b>{c.montado&&<em>Lo ha montado</em>}<p>{c.texto}</p><small>{fecha(c.creado)}</small></motion.li>)}</AnimatePresence></ul>}</section>
}

export function Compra({p,Num,eur}){
  const ini=()=>{const g=lee('guia-pi-compra',{})[p.id];return g||(lee('guia-pi-tengo',0)?p.coste.map(c=>c[3]===1):p.coste.map(()=>false))}
  const [h,setH]=useState(ini),pon=i=>setH(a=>{const n=a.map((x,k)=>k===i?!x:x),t=lee('guia-pi-compra',{});t[p.id]=n;guarda('guia-pi-compra',t);return n})
  const R=c=>c[3]!==2,total=p.coste.filter(R).reduce((a,c)=>a+c[1],0),falta=p.coste.reduce((a,c,i)=>a+(R(c)&&!h[i]?c[1]:0),0)
  return <><p>Marca lo que ya tienes en casa y verás cuánto te falta.</p><div className="apila" aria-hidden="true">{p.coste.map((c,i)=>R(c)&&<i key={i} className={(c[3]===1?'bs':'ot')+(h[i]?' ya':'')} style={{flexGrow:c[1]}}/>)}</div>{p.base&&<p className="ley"><i className="bs"/>La Pi, su fuente y la tarjeta: sirven para otros proyectos<br/><i className="ot"/>Lo propio de este proyecto</p>}
   <div className="pre">{p.coste.map((c,i)=><label key={i} className={h[i]?'ya':''}><input type="checkbox" id={`t-${p.id}-${i}`} checked={!!h[i]} onChange={()=>pon(i)}/><i className="cj2"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"/></svg></i><span>{c[0]}{c[3]===2?' (opcional, no sumado)':''}<small>{c[2]}</small></span><b>{eur(c[1])}</b></label>)}
    <div className="tt" aria-live="polite"><span>Te falta por comprar<small>de {eur(total)} en total</small></span><b><Num v={Math.round(falta)}/></b></div></div></>
}

export function Comparte({p}){const [t,setT]=useState('Compartir');return <button type="button" className="btn b2" onClick={async()=>{const u=location.href.split('#')[0]+'#'+p.id,d={title:p.nom,text:`${p.nom}: ${p.hook}`,url:u};try{if(navigator.share)return await navigator.share(d);await navigator.clipboard.writeText(u);setT('Enlace copiado')}catch(e){if(e.name!=='AbortError')setT('No se pudo copiar')}setTimeout(()=>setT('Compartir'),2000)}}>{t}</button>}

const HORAS={alexa:1,vpn:1,marco:1,esp32:1,timbre:1,camaras:2,matriculas:2,echo:2,coche:2,riego:2,espejo:3,arcade:3}
const Q=[['Puedo gastar','g',[[50,'Hasta 50 €'],[150,'Hasta 150 €'],[999,'Lo que haga falta']]],['Tengo','t',[[1,'Un par de horas'],[2,'Una tarde'],[3,'Un fin de semana']]],['Mi nivel','n',[[1,'Es mi primera vez'],[2,'Me defiendo'],[3,'Quiero un reto']]]]
export function Ayuda({P,tengo,abrir,foto,POS}){
  const [r,setR]=useState({g:50,t:2,n:1})
  const L=useMemo(()=>P.filter(p=>(tengo?p.tiene:p.tot)<=r.g&&HORAS[p.id]<=r.t&&p.niv<=r.n).sort((a,b)=>b.niv-a.niv||HORAS[b.id]-HORAS[a.id]||a.tot-b.tot).slice(0,3),[r,tengo])
  return <div className="ayuda"><h3>¿No sabes por cuál empezar?</h3><div className="preg">{Q.map(([q,k,o])=><div key={k} role="group" aria-label={q}><b>{q}</b><div>{o.map(([v,t])=><button type="button" key={v} aria-pressed={r[k]===v} onClick={()=>setR(x=>({...x,[k]:v}))}>{t}</button>)}</div></div>)}</div>
    <div className="res" aria-live="polite"><AnimatePresence mode="popLayout" initial={false}>{L.map((p,i)=><motion.a layout key={p.id} className={i?'':'top1'} href={'#'+p.id} onClick={e=>abrir(e,p.id)} initial={{scale:.7}} animate={{scale:1}} exit={{scale:.7,opacity:0}} transition={{type:'spring',stiffness:320,damping:24}}><img src={foto(p)} alt="" style={{objectPosition:POS[p.id]}}/><span><small>{i?'También':'Empieza por'}</small><b>{p.nom}</b>{tengo?p.tiene:p.tot} € · {p.ti}</span></motion.a>)}</AnimatePresence></div></div>
}
