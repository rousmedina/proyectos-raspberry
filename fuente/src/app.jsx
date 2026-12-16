import React,{useState,useEffect,useRef,useMemo,useCallback} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {motion,AnimatePresence,LayoutGroup,MotionConfig,animate,useScroll,useTransform,useSpring} from 'motion/react'
import P from './data.json'

const FONDO=['#c9b8ff','#d8ff4f','#c9b8ff','#d8ff4f'] // los dos colores de la web: lila y lima
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const calma=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const eur=x=>x.toFixed(2).replace('.',',')+' €'
const H=({t,as:T='span',...r})=><T {...r} dangerouslySetInnerHTML={{__html:t}}/>
const por=Object.fromEntries(P.map(p=>[p.id,p]))
const foto=p=>`img/${p.fotos[0][0]}.jpg`
const POS={espejo:'top',matriculas:'bottom'}

function Num({v}){const r=useRef(),a=useRef(v);useEffect(()=>{if(a.current===v)return;const c=animate(a.current,v,{duration:calma()?0:.6,ease:'easeOut',onUpdate:x=>{if(r.current)r.current.textContent=Math.round(x)+' €'}});a.current=v;return()=>c.stop()},[v]);return <span ref={r}>{v} €</span>}

// Titular: cada letra se ensancha cuando el puntero se acerca; el ancho total no cambia.
function Titular({a,b}){
  const ref=useRef()
  useEffect(()=>{if(calma())return
    const L=[...ref.current.querySelectorAll('.k i')],n=L.length,w=L.map(()=>60);let mx=-1,raf,t0=performance.now(),vis=true
    const io=new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)raf=requestAnimationFrame(f)});io.observe(ref.current)
    const mv=e=>{const r=ref.current.getBoundingClientRect();mx=e.clientY<r.bottom+160?(e.clientX-r.left)/r.width*n:-1}
    const f=t=>{if(!vis)return;const c=mx>=0?mx:(Math.sin((t-t0)/1500)*.5+.5)*n;const q=L.map((_,i)=>Math.exp(-((i+.5-c)**2)/5)),s=q.reduce((x,y)=>x+y,0)
      for(let i=0;i<n;i++){const o=62+q[i]/s*190;w[i]+=(o-w[i])*.09;L[i].style.fontVariationSettings=`"wdth" ${w[i].toFixed(1)},"wght" ${(690+Math.min(200,q[i]*200)).toFixed(0)}`}
      raf=requestAnimationFrame(f)}
    raf=requestAnimationFrame(f);addEventListener('pointermove',mv);return()=>{cancelAnimationFrame(raf);io.disconnect();removeEventListener('pointermove',mv)}},[])
  return <h1 ref={ref} aria-label={`${a} ${b}`}><span className="k" aria-hidden="true">{[...a].map((l,i)=><i key={i}>{l}</i>)}</span><span className="k2" aria-hidden="true">{b}</span></h1>
}

const PARTES=[['El cerebro','El procesador, bajo la tapa metálica, hace funcionar tu programa. A su lado, en negro, va la memoria: con 2 GB basta para casi todos los proyectos.',['camaras','espejo','echo']],
 ['Los 40 pines','Aquí se enchufan sensores, botones y motores. Es lo que convierte un ordenador pequeño en un timbre o en un coche. Conéctalos siempre con la placa apagada.',['timbre','coche','matriculas']],
 ['Los puertos','Cuatro USB para un altavoz, un disco o los mandos, y la toma de red para conectarla al router por cable.',['vpn','arcade','marco']]]

function Placa({paso}){
  const c=useRef(),s=useRef(),[mal,setMal]=useState(false)
  useEffect(()=>{let fin=false,io
    const mv=e=>s.current?.pon({px:e.clientX/innerWidth*2-1,py:e.clientY/innerHeight*2-1})
    import('./scene.js').then(m=>{if(fin)return;try{s.current=m.crea(c.current,{quieto:calma()});coloca();c.current.classList.add('lista')
      io=new IntersectionObserver(([e])=>s.current?.activa(e.isIntersecting));io.observe(c.current)}catch{setMal(true)}}).catch(()=>setMal(true))
    addEventListener('pointermove',mv);addEventListener('resize',coloca);return()=>{fin=true;io?.disconnect();removeEventListener('pointermove',mv);removeEventListener('resize',coloca);s.current?.fin();s.current=null}},[])
  const pr=useRef(paso);pr.current=paso
  const coloca=()=>{const v=innerHeight/innerWidth>1.05||innerWidth<820,k=pr.current
    const V=[[.12,-1,v?0:.15,v?-.055:.15,v?.84:.86,-.5,0],[.8,0,v?0:.18,v?-.22:.05,v?.84:.74,-.2,.12],[.8,1,v?0:.21,v?-.22:.06,v?.82:.76,-2.6,.1],[.8,2,v?0:.19,v?-.22:.06,v?.84:.76,-1.0,.05]][k]
    s.current?.pon({abre:V[0],foco:V[1],x:V[2],y:V[3],s:V[4],ry:V[5],rx:V[6]})}
  useEffect(coloca,[paso])
  return <div className="fondo" aria-hidden="true"><div className="lienzo">{mal?<img src="img/placa.png" alt=""/>:<canvas ref={c}/>}</div></div>
}

function Portada({abrir}){
  const [paso,setPaso]=useState(0),sec=useRef([])
  useEffect(()=>{const f=()=>{let k=0;sec.current.forEach((x,i)=>{if(x&&x.getBoundingClientRect().top<innerHeight*.62)k=i});setPaso(k)};f();addEventListener('scroll',f,{passive:true});return()=>removeEventListener('scroll',f)},[])
  const ir=e=>{e.preventDefault();document.getElementById('elige').scrollIntoView({behavior:calma()?'auto':'smooth'})}
  return <motion.section className="escena" animate={{backgroundColor:FONDO[paso]}} initial={false} transition={{duration:.7}}>
    <Placa paso={paso}/>
    <div className="cap uno" ref={x=>sec.current[0]=x}><Titular a="Constrúyelo" b="tú"/>
      <div className="baj"><p>12 proyectos para casa con Raspberry Pi y ESP32. Sabrás qué comprar, cuánto cuesta y qué hacer si algo falla.</p><div className="bot"><a className="btn" href="#elige" onClick={ir}>Ver los 12 proyectos</a><a className="btn b2" href="#esp32" onClick={e=>abrir(e,'esp32')}>Empezar por 25 €</a></div></div></div>
    {PARTES.map(([t,d,u],i)=><div className="cap parte" key={t} ref={x=>sec.current[i+1]=x}><div className="pz"><h2>{t}</h2><p>{d}</p><div className="usa">{u.map(id=><a key={id} href={'#'+id} onClick={e=>abrir(e,id)}><img src={foto(por[id])} alt="" style={{objectPosition:POS[id]}}/>{por[id].nom}</a>)}</div></div></div>)}
  </motion.section>
}

function Ficha({p,tengo,hechos,abrir}){
  const r=useRef(),v=tengo?p.tiene:p.tot
  const mv=e=>{if(e.pointerType!=='mouse'||calma())return;const b=r.current.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;r.current.style.transform=`perspective(900px) rotateX(${-y*7}deg) rotateY(${x*9}deg) translateY(-6px)`}
  return <motion.div layout initial={false} exit={{opacity:0,scale:.85}} transition={{type:'spring',stiffness:260,damping:28}} className="hueco">
    <a ref={r} className={'ficha'} href={'#'+p.id} onPointerMove={mv} onPointerLeave={()=>r.current.style.transform=''} onClick={e=>abrir(e,p.id,r.current.querySelector('img'))}>
      <span className="ft"><img src={foto(p)} alt="" loading="lazy" style={{objectPosition:POS[p.id]}}/>{hechos>0&&<em>{hechos} de {p.pasos.length} pasos</em>}</span>
      <b>{p.nom}</b><span className="hk">{p.hook}</span>
      <span className="pi"><strong><Num v={v}/></strong><span>{p.dif}<br/>{p.ti}</span></span>
      <small>{!p.base?'Precio total':tengo?'Lo que te falta comprar':`${p.tiene} € si ya tienes la Pi`}</small>
    </a></motion.div>
}

const FIL=[['todo','Todos'],['barato','Menos de 50 €'],['1','Fáciles'],['2','Medios'],['3','Avanzados']]
function Elige({st,abrir}){
  const [f,setF]=useState('todo'),[tengo,setT]=useState(()=>!!lee('guia-pi-tengo',0))
  const val=p=>tengo?p.tiene:p.tot
  const L=useMemo(()=>[...P].sort((a,b)=>val(a)-val(b)).filter(p=>f==='todo'||(f==='barato'?val(p)<50:p.niv===+f)),[f,tengo])
  return <section className="band elige" id="elige"><div className="cab"><h2>¿Qué montamos?</h2><label className="sw"><input type="checkbox" checked={tengo} onChange={e=>{setT(e.target.checked);guarda('guia-pi-tengo',e.target.checked?1:0)}}/><i><motion.b layout transition={{type:'spring',stiffness:600,damping:32}} style={{marginLeft:tengo?'auto':0}}/></i>Ya tengo una Raspberry Pi</label></div>
    <div className="fil" role="group" aria-label="Filtrar proyectos">{FIL.map(([k,t])=><button key={k} aria-pressed={f===k} onClick={()=>setF(k)}>{f===k&&<motion.span layoutId="pil" className="pil" transition={{type:'spring',stiffness:420,damping:34}}/>}<span>{t}</span></button>)}</div>
    <div className="mosaico"><AnimatePresence mode="popLayout" initial={false}>{L.map(p=><Ficha key={p.id} p={p} tengo={tengo} abrir={abrir} hechos={cuenta(p,st)}/>)}</AnimatePresence></div>
    <p className="sm">Precios aproximados, sin envío, consultados el 16 de diciembre de 2026. «La Pi» incluye la placa, su fuente y la tarjeta: unos 100 € que sirven para varios proyectos. Tiempos y dificultad son estimaciones. El autor y la licencia de cada foto están dentro de su proyecto; algunas están recortadas.</p></section>
}
const cuenta=(p,st)=>p.pasos.filter((_,i)=>st[`${p.id}-${i+1}`]).length

const PIS=[['Pi 4 de 1 GB','35 $','precio oficial','Basta para la VPN, el timbre y el marco de fotos.',35],['Pi 4 de 2 GB','72,95 €','en Tiendatec','La más equilibrada. Es la que uso en los presupuestos.',73],['Pi 4 de 4 GB','104,95 €','en Tiendatec','Solo para leer matrículas.',105]]
const Compra=()=><section className="compra"><div className="band"><h2>Compra una placa y reutilízala</h2><p className="gr">Placa, fuente y tarjeta son casi todo el gasto, unos 100 €, y valen para ocho de los proyectos. Cambia la tarjeta y tienes otro aparato. Si alguien te deja una antigua, pruébala antes de comprar.</p>
  <div className="tres">{PIS.map(([n,e,d,t,h],i)=><div key={n} className={i===1?'mej':''}><h3>{n}</h3><strong>{e}</strong><span>{d}</span><p>{t}</p></div>)}</div>
  <p className="sm">Han subido mucho en 2026 por el precio de la memoria, y a veces están agotadas. Dejar una encendida todo el año gasta unos 5 W: calcula menos de 10 € de luz. Fuentes: <a href="https://www.tiendatec.es/raspberry-pi/gama-raspberry-pi/1099-raspberry-pi-4-modelo-b-2gb-5056561800332.html">Tiendatec</a> y <a href="https://www.engadget.com/2332116/raspberry-pi-5-price-increase/">Engadget</a>.</p></div></section>
const Uso=()=><section className="band uso" id="preparar"><h2>Un paso, una comprobación</h2><div className="u3"><div><h3>Haz el paso</h3><p>Cada proyecto va por partes, desde grabar la tarjeta hasta que funciona.</p></div><div><h3>Mira «Qué verás»</h3><p>Si coincide con lo que tienes delante, sigue. Si no, lee «Si no sale» antes de continuar.</p></div><div><h3>Corta la corriente</h3><p>Conecta y desconecta cables siempre con la placa apagada.</p></div></div><p className="sm">Los pasos están contrastados con la documentación, pero no los he probado en una placa real.</p></section>

function Codigo({c,f}){const [t,setT]=useState('Copiar'),r=useRef();return <figure><figcaption>{f||'Terminal'}<button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(c);setT('Copiado')}catch{getSelection().selectAllChildren(r.current);setT('Seleccionado')}setTimeout(()=>setT('Copiar'),1800)}}>{t}</button></figcaption><pre tabIndex="0" ref={r}><code>{c}</code></pre></figure>}
const Cuerpo=({s})=><>{s.d&&<H as="p" t={s.d}/>}{s.h&&<ol className="do">{s.h.map((x,i)=><H as="li" key={i} t={x}/>)}</ol>}{s.c&&<Codigo c={s.c} f={s.f}/>}{s.v&&<p className="ve"><b>Qué verás:</b> <H t={s.v}/></p>}{s.n&&<p className="no"><b>Si no sale:</b> <H t={s.n}/></p>}</>
const Tic=({on})=><svg viewBox="0 0 24 24" aria-hidden="true"><motion.path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{pathLength:on?1:0,opacity:on?1:0}} transition={{duration:.25}}/></svg>

function Confeti(){const z=useMemo(()=>Array.from({length:44},(_,i)=>({x:(Math.random()-.5)*900,y:-200-Math.random()*420,r:Math.random()*900,c:i%3,w:8+Math.random()*12})),[]);return <div className="conf" aria-hidden="true">{z.map((c,i)=><motion.i key={i} className={'c'+c.c} style={{width:c.w,height:c.w*1.5}} initial={{x:0,y:0,opacity:1}} animate={{x:c.x,y:[0,c.y,c.y+900],rotate:c.r,opacity:[1,1,0]}} transition={{duration:2.2,ease:'easeOut'}}/>)}</div>}

// Modo taller: un solo paso en pantalla, para tenerlo al lado mientras montas.
function Taller({p,st,marca,cerrar}){
  const d=useRef(),top=useRef(),n=p.pasos.length,[i,setI]=useState(()=>{const k=p.pasos.findIndex((_,i)=>!st[`${p.id}-${i+1}`]);return k<0?0:k}),[dir,setD]=useState(1)
  useEffect(()=>{d.current.showModal();document.documentElement.classList.add('fijo');return()=>document.documentElement.classList.remove('fijo')},[])
  const ve=k=>{setD(k>i?1:-1);setI(k);top.current?.scrollTo(0,0)},fin=i===n,s=p.pasos[i]
  return <dialog ref={d} className="taller" onClose={cerrar} aria-label={'Modo taller: '+p.nom}>
    <header><b>{p.nom}</b><button type="button" onClick={()=>d.current.close()}>Salir</button></header>
    <div className="tira" aria-hidden="true">{p.pasos.map((_,k)=><i key={k} className={k===i?'ya':st[`${p.id}-${k+1}`]?'si':''}/>)}</div>
    <div className="hoja" ref={top}><AnimatePresence mode="wait" custom={dir} initial={false}><motion.div key={i} initial={{x:60*dir,opacity:0}} animate={{x:0,opacity:1}} exit={{x:-60*dir,opacity:0}} transition={{duration:.22}}>
      {fin?<><h2>¡Montado!</h2><p>Has terminado {p.nom}. Hazle una foto y enséñaselo a alguien.</p><Confeti/></>:<><span className="num">Paso {i+1} de {n}</span><h2>{s.t}</h2><Cuerpo s={s}/></>}</motion.div></AnimatePresence></div>
    <footer><button type="button" className="btn b2" disabled={!i} onClick={()=>ve(i-1)}>Anterior</button>{fin?<button type="button" className="btn" onClick={()=>d.current.close()}>Volver al proyecto</button>:<button type="button" className="btn" onClick={()=>{marca(`${p.id}-${i+1}`,true);ve(i+1)}}>Hecho, siguiente</button>}</footer></dialog>
}

function Proyecto({p,st,marca,abrir}){
  const [taller,setTaller]=useState(false),hechos=cuenta(p,st),n=p.pasos.length,k=P.indexOf(p),ant=P[k-1],sig=P[k+1],[fiesta,setFiesta]=useState(0)
  const ya=useRef(hechos);useEffect(()=>{if(hechos===n&&ya.current<n)setFiesta(x=>x+1);ya.current=hechos},[hechos])
  const suma=p.coste.filter(c=>c[3]!==2).reduce((a,c)=>a+c[1],0)
  return <article className={'proy'}><header className="ph"><div className="band"><div className="txt"><a className="vol" href="#elige" onClick={e=>abrir(e,'elige')}>← Todos los proyectos</a><h1>{p.nom}</h1><p>{p.sub}</p>
      <dl><div><dt>Cuesta</dt><dd>{p.tot} €</dd></div>{p.base&&<div><dt>Si ya tienes la Pi</dt><dd>{p.tiene} €</dd></div>}<div><dt>Tiempo</dt><dd>{p.ti}</dd></div><div><dt>Dificultad</dt><dd>{p.dif}</dd></div></dl></div>
      <img className="pf" src={foto(p)} alt={p.fotos[0][1]} style={{objectPosition:POS[p.id],viewTransitionName:'foto'}}/></div></header>
    <div className="avz"><div className="band"><div className="barra"><motion.i initial={false} animate={{width:hechos/n*100+'%'}} transition={{type:'spring',stiffness:120,damping:20}}/></div><b>{hechos} de {n} pasos</b><button type="button" className="btn" onClick={()=>setTaller(true)}>{hechos&&hechos<n?'Seguir':'Modo taller'}</button></div></div>
    <div className="band cols"><aside><h3>Necesitas</h3><ul>{p.mat.map((x,i)=><H as="li" key={i} t={x}/>)}</ul><h3>Placa</h3><p>{p.placa}</p>{p.con.length>0&&<><h3>Conexiones</h3><div className="con">{p.con.map((c,i)=><div key={i}><b>{c[0]}</b><span>{c[1]}</span></div>)}</div></>}<h3>Sobre el enlace</h3><H as="p" t={p.nota}/></aside>
     <div className="cen"><div className="fts">{p.fotos.map((f,i)=><div key={i}>{i>0&&<img src={`img/${f[0]}.jpg`} alt={f[1]} loading="lazy"/>}<p className="sm">{f[1]} <a href={f[4]}>Foto: {f[2]}, {f[3]}</a></p></div>)}</div>
      {p.x&&<H as="div" className="extra" t={p.x}/>}
      <h2>En qué se va el dinero</h2><div className="apila" aria-hidden="true">{p.coste.filter(c=>c[3]!==2).map((c,i)=><motion.i key={i} className={c[3]===1?'bs':'ot'} initial={false} style={{flexGrow:c[1]}} title={c[0]}/>)}</div>{p.base&&<p className="ley"><i className="bs"/>La Pi, su fuente y la tarjeta: sirven para otros proyectos<br/><i className="ot"/>Lo propio de este proyecto</p>}
      <div className="pre">{p.coste.map((c,i)=><div key={i}><span>{c[0]}{c[3]===2?' (opcional, no sumado)':''}<small>{c[2]}</small></span><b>{eur(c[1])}</b></div>)}<div className="tt"><span>Total</span><b>{eur(suma)}</b></div></div><p className="sm">Precios con IVA consultados el 16 de diciembre de 2026, sin envío. Los «aprox.» son estimaciones mías. Confírmalos antes de comprar: cambian y alguna pieza puede estar agotada.</p>
      <h2>Antes de empezar</h2><div className="sn"><div className="ok"><h3>Qué hacer</h3><ul>{p.si.map((x,i)=><H as="li" key={i} t={x}/>)}</ul></div><div className="ko"><h3>Qué no hacer</h3><ul>{p.no.map((x,i)=><H as="li" key={i} t={x}/>)}</ul></div></div>
      <h2>Paso a paso</h2><ol className="pasos">{p.pasos.map((s,i)=>{const id=`${p.id}-${i+1}`,on=!!st[id];return <React.Fragment key={i}>{s.g&&<li className="g"><h3>{s.g}</h3></li>}<li className={on?'he':''}><label><input type="checkbox" id={id} checked={on} onChange={e=>marca(id,e.target.checked)}/><span className="cj"><Tic on={on}/></span><span className="ti">{s.t}</span></label><div className="cu"><Cuerpo s={s}/></div></li></React.Fragment>})}</ol>
      <div className="ojo"><h2>Ten cuidado con esto</h2><ul>{p.ojo.map((x,i)=><H as="li" key={i} t={x}/>)}</ul></div>
      {p.mas.length>0&&<><h2>Más ideas</h2><ul>{p.mas.map((x,i)=><H as="li" key={i} t={x}/>)}</ul></>}
      <h2>Fuentes</h2><ul>{p.src.map(([t,u],i)=><li key={i}><a href={u}>{t}</a></li>)}</ul></div></div>
    <nav className="otros">{[ant,sig].filter(Boolean).map(o=><a key={o.id} href={'#'+o.id} onClick={e=>abrir(e,o.id,e.currentTarget.querySelector('img'))}><img src={foto(o)} alt="" loading="lazy" style={{objectPosition:POS[o.id]}}/><span><small>{o===ant?'Anterior':'Siguiente'}</small>{o.nom}</span></a>)}</nav>
    {taller&&<Taller p={p} st={st} marca={marca} cerrar={()=>setTaller(false)}/>}{fiesta>0&&!taller&&<Confeti key={fiesta}/>}</article>
}

function App(){
  const hash=()=>location.hash.slice(1),[ruta,setR]=useState(hash),[st,setSt]=useState(()=>lee('guia-pi-pasos',{}))
  const p=por[ruta],previo=useRef(p),pos=useRef(0),pop=useRef(true)
  useEffect(()=>{document.title=p?p.nom+' · Constrúyelo tú':'Constrúyelo tú'},[p])
  useEffect(()=>{const f=()=>{pop.current=true;setR(hash())};addEventListener('popstate',f);addEventListener('hashchange',f);return()=>{removeEventListener('popstate',f);removeEventListener('hashchange',f)}},[])
  React.useLayoutEffect(()=>{const era=previo.current;previo.current=p;if(p){if(era!==p)scrollTo({top:0,behavior:'instant'})}else if(era&&pop.current)scrollTo({top:pos.current,behavior:'instant'});else if(ruta==='elige'||ruta==='preparar')document.getElementById(ruta)?.scrollIntoView({behavior:'instant'});else if(era)scrollTo({top:0,behavior:'instant'})},[ruta])
  const abrir=useCallback((e,id,img)=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault()
    if(!por[hash()])pos.current=scrollY;const va=()=>{pop.current=false;history.pushState(null,'','#'+id);flushSync(()=>setR(id))}
    if(!document.startViewTransition||calma())return va()
    if(img)img.style.viewTransitionName='foto'
    const t=document.startViewTransition(()=>{if(img)img.style.viewTransitionName='';va()});t.ready.catch(()=>{});t.finished.catch(()=>{})},[])
  const marca=(id,v)=>setSt(s=>{const n={...s,[id]:v};guarda('guia-pi-pasos',n);return n})
  return <MotionConfig reducedMotion="user"><LayoutGroup><nav className={'nav'+(p?' int':'')}><a href="#inicio" onClick={e=>abrir(e,'inicio')}>Constrúyelo tú</a><a href="#elige" onClick={e=>abrir(e,'elige')}>Proyectos</a><a href="#preparar" onClick={e=>abrir(e,'preparar')}>Cómo se usa</a></nav>
    {p?<Proyecto key={p.id} p={p} st={st} marca={marca} abrir={abrir}/>:<main><Portada abrir={abrir}/><Elige st={st} abrir={abrir}/><Compra/><Uso/></main>}
    <footer className="pie"><div className="band"><b>Constrúyelo tú</b><p>Hecha por <a href="https://github.com/rousmedina">Rous Medina</a> con React y ayuda de IA. <a href="https://github.com/rousmedina/proyectos-raspberry">Ver el código</a></p></div></footer></LayoutGroup></MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)
