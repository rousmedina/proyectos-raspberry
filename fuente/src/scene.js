// Placa en 3D hecha con formas simples. Se desmonta según el valor de "abre" (0 a 1).
import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,MeshStandardMaterial,BoxGeometry,CylinderGeometry,Shape,Path,ExtrudeGeometry,InstancedMesh,Object3D,HemisphereLight,DirectionalLight,CanvasTexture,PlaneGeometry,ShadowMaterial,SRGBColorSpace,ACESFilmicToneMapping,PCFShadowMap,PMREMGenerator,Color,ShapeGeometry} from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const rr=(w,h,r)=>{const s=new Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
const HOLES=[[-3.9,-2.45],[-3.9,2.45],[1.9,-2.45],[1.9,2.45]]
function serigrafia(){
  const c=document.createElement('canvas');c.width=1700;c.height=1120;const g=c.getContext('2d'),X=x=>(x+4.25)*200,Y=y=>(y+2.8)*200
  g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=5;g.lineJoin='round'
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647
  for(let i=0;i<54;i++){let x=-3.6+rnd()*6.4,y=-1.9+rnd()*4;g.beginPath();g.moveTo(X(x),Y(y));for(let k=0;k<3;k++){const d=.25+rnd()*.9,t=Math.floor(rnd()*4);x=Math.max(-4,Math.min(4,x+[d,0,d*.7,-d*.7][t]));y=Math.max(-2.2,Math.min(2.5,y+[0,d*.6,d*.7,d*.7][t]));g.lineTo(X(x),Y(y))}g.stroke();g.beginPath();g.arc(X(x),Y(y),8,0,7);g.fillStyle='rgba(255,255,255,.34)';g.fill()}
  g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=6;g.strokeRect(X(-3.35),Y(-2.75),X(1.65)-X(-3.35),Y(-2.18)-Y(-2.75));g.strokeRect(X(-2.15),Y(-.95),330,330)
  g.fillStyle='#fff';g.font='700 62px Figtree,sans-serif';g.fillText('Constrúyelo tú',X(-.1),Y(1.42))
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;return t
}
export function crea(canvas,{quieto=false}={}){
  const r=new WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:quieto});r.toneMapping=ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap
  const sc=new Scene(),cam=new PerspectiveCamera(30,1,.1,100);const pm=new PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.55
  sc.add(new HemisphereLight('#fff','#8d7bb0',.7));const sol=new DirectionalLight('#fff',2.6);sol.position.set(-5,10,5);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sol.shadow.radius=5;sol.shadow.bias=-.0006;sol.shadow.normalBias=.02;sc.add(sol)
  const root=new Group();sc.add(root)
  const M=(color,o={})=>new MeshStandardMaterial({color,roughness:.55,metalness:0,...o})
  const metal=M('#dfe3ea',{metalness:.85,roughness:.28}),negro=M('#1c1a22',{roughness:.6}),hueco=M('#0b0a10',{roughness:.9}),oro=M('#c6f21f',{metalness:.15,roughness:.35}),verde=M('#43249f',{roughness:.5}),verde2=M('#311880'),blanco=M('#f7f5ff'),azul=M('#b49bff')
  const piezas={}
  const pieza=(n,sube,f)=>{const g=new Group();g.userData={sube,f,y:0};root.add(g);piezas[n]=g;return g}
  const caja=(g,m,w,h,d,x,y,z,rad=.05)=>{const o=new Mesh(rad?new RoundedBoxGeometry(w,h,d,3,rad):new BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
  // placa
  const pl=pieza('placa',0),sh=rr(8.5,5.6,.32);HOLES.forEach(([x,y])=>{const p=new Path();p.absarc(x,-y,.15,0,Math.PI*2);sh.holes.push(p)})
  const b=new Mesh(new ExtrudeGeometry(sh,{depth:.15,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2,curveSegments:16}),verde);b.rotation.x=-Math.PI/2;b.position.y=-.15;b.castShadow=b.receiveShadow=true;pl.add(b)
  const sg=new ShapeGeometry(sh,16),uv=sg.attributes.uv,po=sg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(po.getX(i)+4.25)/8.5,(po.getY(i)+2.8)/5.6)
  const tex=new Mesh(sg,new MeshStandardMaterial({map:serigrafia(),transparent:true,roughness:.5}));tex.rotation.x=-Math.PI/2;tex.position.y=.029;tex.receiveShadow=true;pl.add(tex)
  HOLES.forEach(([x,y])=>{const a=new Mesh(new CylinderGeometry(.27,.27,.02,28,1),oro);a.position.set(x,.03,y);pl.add(a);const c=new Mesh(new CylinderGeometry(.15,.15,.03,24),hueco);c.position.set(x,.032,y);pl.add(c)})
  // condensadores pequeños
  const inst=new InstancedMesh(new BoxGeometry(.11,.07,.07),M('#b7a2ff',{roughness:.4}),64),d=new Object3D();let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647
  for(let i=0;i<64;i++){d.position.set(-3.7+rnd()*5.5,.06,-1.6+rnd()*3.6);d.rotation.y=rnd()>.5?Math.PI/2:0;d.updateMatrix();inst.setMatrixAt(i,d.matrix)}inst.castShadow=true;pl.add(inst)
  // cerebro
  const ce=pieza('cerebro',2.1,0);caja(ce,verde2,1.65,.08,1.65,-1.32,.07,-.12,.02);caja(ce,metal,1.3,.16,1.3,-1.32,.18,-.12,.06);caja(ce,M('#b9bfca',{metalness:.8,roughness:.4}),.72,.02,.06,-1.32,.265,-.22,0);caja(ce,M('#b9bfca',{metalness:.8,roughness:.4}),.5,.02,.06,-1.43,.265,-.05,0)
  const me=pieza('memoria',1.5,0);caja(me,negro,1.05,.13,1.35,.35,.1,-.12,.03);caja(me,negro,.62,.1,.62,-2.95,.08,-.5,.03);caja(me,negro,.5,.1,.5,1.45,.08,1.15,.03)
  // pines
  const pi=pieza('pines',1.75,1);caja(pi,negro,5.08,.26,.52,-.85,.16,-2.46,.02)
  const pin=new InstancedMesh(new BoxGeometry(.065,.92,.065),oro,40);for(let i=0;i<40;i++){d.position.set(-.85-2.413+(i%20)*.254,.52,-2.46+(i<20?-.127:.127));d.rotation.set(0,0,0);d.updateMatrix();pin.setMatrixAt(i,d.matrix)}pin.castShadow=true;pi.add(pin)
  // puertos
  const pu=pieza('puertos',1.35,2)
  const usb=(z,c)=>{caja(pu,metal,1.75,1.5,1.32,3.55,.78,z,.05);[.42,1.1].forEach(y=>{caja(pu,hueco,.05,.5,1.06,4.42,y,z,0);caja(pu,c,.5,.13,.86,4.2,y+.09,z,0)})}
  usb(-1.95,negro);usb(-.35,azul)
  caja(pu,metal,2.1,1.32,1.6,3.4,.69,1.72,.05);caja(pu,hueco,.05,.86,1.16,4.44,.66,1.72,0);[[-.6,'#c6f21f'],[.6,'#b49bff']].forEach(([z,c])=>caja(pu,new MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9}),.04,.14,.2,4.46,1.17,1.72+z*.85,0))
  // conexiones del borde
  const bo=pieza('borde',.95);caja(bo,metal,.92,.34,.76,-3.15,.2,2.6,.12);caja(bo,hueco,.66,.14,.04,-3.15,.2,2.985,0);[-1.72,-.36].forEach(x=>{caja(bo,metal,.72,.32,.78,x,.19,2.6,.06);caja(bo,hueco,.5,.14,.04,x,.2,2.995,0)});caja(bo,negro,.72,.56,1.25,1.12,.3,2.28,.05);const ja=new Mesh(new CylinderGeometry(.28,.28,.3,24),negro);ja.rotation.x=Math.PI/2;ja.position.set(1.12,.32,3);bo.add(ja);const jh=new Mesh(new CylinderGeometry(.15,.15,.31,20),hueco);jh.rotation.x=Math.PI/2;jh.position.set(1.12,.32,3.01);bo.add(jh)
  const fl=pieza('cintas',1.15);caja(fl,blanco,.28,.42,2.1,-4.02,.24,-.1,.03);caja(fl,negro,.12,.5,2.1,-3.84,.26,-.1,.02);caja(fl,blanco,.28,.42,2.1,.45+1.25,.24,1.3-.25,.03);caja(fl,negro,.12,.5,2.1,1.5,.26,1.05,.02)
  const ta=pieza('tarjeta',-1.3);caja(ta,negro,1.5,.09,1.1,-4.1,-.24,.1,.03);caja(ta,M('#c6f21f'),.8,.02,.8,-4.2,-.19,.1,0)
  const led=new MeshStandardMaterial({color:'#d8ff4f',emissive:'#c6f21f',emissiveIntensity:1.5});caja(pl,led,.14,.08,.1,-3.95,.07,1.75,0);caja(pl,new MeshStandardMaterial({color:'#b49bff',emissive:'#8f6bff',emissiveIntensity:1.4}),.14,.08,.1,-3.95,.07,1.5,0)
  const som=new Mesh(new PlaneGeometry(40,40),new ShadowMaterial({opacity:.2}));som.rotation.x=-Math.PI/2;som.position.y=-2;som.receiveShadow=true;sc.add(som)

  // estado: abre 0-1, foco -1..2, vista {x,y (desplazamiento en pantalla), escala, giro, alza}
  const e={abre:1,foco:-1,x:0,y:0,s:1,ry:-.5,rx:.0,px:0,py:0},a={...e,abre:1.5,s:.6,ry:-2.2};let W=1,H=1,vivo=true,raf=0,t0=performance.now(),ult=t0
  const ajusta=()=>{const p=canvas.parentElement;W=p.clientWidth;H=p.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,W<700?1.75:2));r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(quieto)pinta()}
  const pinta=(now=performance.now())=>{
    const dt=Math.min(.25,Math.max(.001,(now-ult)/1000));ult=now;const k=quieto?1:1-Math.exp(-dt*4.6),k2=1-Math.exp(-dt*7);for(const q of ['abre','x','y','s','ry','rx','px','py'])a[q]+=(e[q]-a[q])*k
    const t=(now-t0)/1000,al=H/W>1.05?24:15.5;cam.position.set(0,al*.62,al*.82);cam.lookAt(0,0,0)
    const vh=2*Math.tan(Math.PI/12)*cam.position.length(),vw=vh*cam.aspect;const fit=Math.min(1.25,vw/(H/W>1.05?9.6:15))
    root.scale.setScalar(a.s*fit);root.position.set(a.x*vw,0,0);cam.setViewOffset(W,H,0,-a.y*H,W,H)
    root.rotation.set(a.rx+a.py*.16,a.ry+a.px*.32+(quieto?0:Math.sin(t*.5)*.06),0);root.position.y=quieto?0:Math.sin(t*1.1)*.08
    for(const n in piezas){const g=piezas[n],u=g.userData,on=e.foco>=0&&u.f===e.foco;const m=u.sube*a.abre+(on?.75:0);u.y+=(m-u.y)*(quieto?1:k2);g.position.y=u.y+(quieto?0:Math.sin(t*1.4+u.sube*3)*.05*a.abre)}
    led.emissiveIntensity=.6+(Math.sin(t*9)>.2?1.4:0);r.render(sc,cam)}
  const bucle=n=>{if(!vivo)return;pinta(n);raf=requestAnimationFrame(bucle)}
  const ro=new ResizeObserver(ajusta);ro.observe(canvas.parentElement);ajusta()
  if(!quieto)raf=requestAnimationFrame(bucle)
  return {pon(o){Object.assign(e,o);if(quieto)pinta()},activa(v){if(quieto||v===vivo)return;vivo=v;if(v)raf=requestAnimationFrame(bucle);else cancelAnimationFrame(raf)},fin(){vivo=false;cancelAnimationFrame(raf);ro.disconnect();r.dispose()}}
}
