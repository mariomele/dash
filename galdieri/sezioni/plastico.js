// ===== Plastico 3D (three.js, incorporato da render.js): la terra in rilievo con una torre per azienda, oppure il campus.
// Legge window.P3D = {mode:'map'|'campus', vb, home, cam, items:[{id,x,y,h,f,c,me}]} preparato dalla Partita.
// Il renderer resta vivo fra un ridisegno e l'altro: cambiando lente le torri crescono o calano, cambiando scena la camera gira.
const P3={};
const p3ok=()=>{if(P3.gl!=null)return P3.gl;try{P3.gl=!!(window.THREE&&document.createElement('canvas').getContext('webgl2'))}catch(e){P3.gl=false}return P3.gl};
function p3col(c){const m=/^var\((--[\w-]+)\)$/.exec(c||'');return m?getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim()||'#5b9cf0':c||'#5b9cf0'}
function p3(){
  const host=document.querySelector('.pbd .p3'),S=window.P3D;if(!host||!S||!p3ok())return;
  const T=THREE;
  if(!P3.r){
    const r=P3.r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
    r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.outputColorSpace=T.SRGBColorSpace;r.localClippingEnabled=true;
    const sc=P3.sc=new T.Scene(),cam=P3.cam=new T.PerspectiveCamera(32,1,1,2000);
    sc.add(new T.HemisphereLight(0xfff6e8,0xb8c4c8,1.25));
    const sun=P3.sun=new T.DirectionalLight(0xfff1dc,2.2);sun.position.set(-60,110,50);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,near:10,far:400});sun.shadow.bias=-.0004;sun.shadow.radius=4;sc.add(sun);
    P3.ground=new T.Group();P3.tw=new T.Group();sc.add(P3.ground,P3.tw);P3.T={};
    const oc=P3.oc=new T.OrbitControls(cam,r.domElement);oc.enableDamping=true;oc.dampingFactor=.08;oc.maxPolarAngle=1.25;oc.minPolarAngle=.35;oc.minDistance=30;oc.maxDistance=420;oc.enablePan=false;
    oc.addEventListener('start',()=>{P3.user=1});
    // clic su una torre = scheda dell'azienda
    const rc=new T.Raycaster(),pt=new T.Vector2();let dn=null;
    r.domElement.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
    r.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;const b=r.domElement.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(pt,cam);
      const h=rc.intersectObjects(P3.tw.children,true)[0];let o=h&&h.object;while(o&&!o.userData.id)o=o.parent;if(o){ST.foc=o.userData.id;ST.giro='0';show()}});
    r.domElement.addEventListener('pointermove',e=>{const b=r.domElement.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(pt,cam);r.domElement.style.cursor=rc.intersectObjects(P3.tw.children,true).length?'pointer':'grab'});
  }
  const r=P3.r;host.appendChild(r.domElement);P3.host=host;
  if(P3.seaM)P3.seaM.color.set(document.documentElement.dataset.tema==='scuro'?0x2b3a4a:0xbfd0d4);
  // terreno: ricostruito solo quando cambia inquadratura o modo
  const key=S.mode+(S.vb||[]).map(v=>v.toFixed(1)).join(',')+(S.rooms||[]).map(r=>r.l).join('|')+(S.plots||[]).map(p=>p.id+p.k+p.s).join('|');if(S.mode!=='sede'&&S.mode!=='azienda')P3.labs=[];
  if(P3.key!==key){P3.key=key;P3.ground.clear();P3.camGoal=null;P3.fx=[];P3.tgGoal=null;
    const cream=new T.MeshStandardMaterial({color:0xefe8da,roughness:.9}),edge=new T.MeshStandardMaterial({color:0xd9cfbd,roughness:.95});
    if(S.mode==='map'){const[vx0,vy0,vw,vh]=S.vb,s=100/vw,cx=vx0+vw/2,cy=vy0+vh/2,X=x=>(x-cx)*s,Z=y=>(y-cy)*s,hw=50,hd=vh*s/2;P3.s=s;P3.c=[cx,cy];
      const sea=new T.Mesh(new T.RoundedBoxGeometry(hw*2+6,3,hd*2+6,4,1.2),P3.seaM=new T.MeshStandardMaterial({color:0xbfd0d4,roughness:.6}));sea.position.y=-1.6;sea.receiveShadow=true;P3.ground.add(sea);
      const clip=[new T.Plane(new T.Vector3(1,0,0),hw),new T.Plane(new T.Vector3(-1,0,0),hw),new T.Plane(new T.Vector3(0,0,1),hd),new T.Plane(new T.Vector3(0,0,-1),hd)];
      const lm=new T.MeshStandardMaterial({color:0xefe8da,roughness:.9,clippingPlanes:clip}),hm=new T.MeshStandardMaterial({color:new T.Color(p3col('var(--me)')).lerp(new T.Color(0xefe8da),.55),roughness:.9,clippingPlanes:clip}),sm=new T.MeshStandardMaterial({color:0xd6ccb8,roughness:.95,clippingPlanes:clip});
      D.world.c.forEach(c=>{c.d.split('M').filter(Boolean).forEach(seg=>{const P=seg.replace(/Z/g,'').split('L').map(q=>q.split(',').map(Number));if(P.length<3)return;
        const bx=P.map(p=>p[0]),by=P.map(p=>p[1]);if(Math.max(...bx)<vx0-vw*.1||Math.min(...bx)>vx0+vw*1.1||Math.max(...by)<vy0-vh*.1||Math.min(...by)>vy0+vh*1.1)return;
        const sh=new T.Shape(P.map(p=>new T.Vector2(X(p[0]),-Z(p[1]))));const g=new T.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:true,bevelThickness:.25,bevelSize:.18,bevelSegments:1});g.rotateX(-Math.PI/2);
        const m=new T.Mesh(g,[c.a===S.home?hm:lm,sm]);m.castShadow=m.receiveShadow=true;P3.ground.add(m)})});
      // la camera inquadra il gruppo delle sedi, non tutta la terra: torri e distanze restano in proporzione
      const xs=S.items.map(i=>X(i.x)),zs=S.items.map(i=>Z(i.y));P3.sp=Math.max(14,Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs));
      P3.ctr=[(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...zs)+Math.min(...zs))/2];P3.camGoal={r:P3.sp*3.7+40,el:.9};
    }else if(S.mode==='sede'){p3sede(S,T)}else if(S.mode==='azienda'){p3az(S,T)}else{const n=S.items.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),sp=16,w=cols*sp+10,d=rows*sp+10;P3.s=1;
      const base=new T.Mesh(new T.RoundedBoxGeometry(w,3,d,4,1.4),cream);base.position.y=-1.5;base.receiveShadow=true;P3.ground.add(base);
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const t=new T.Mesh(new T.BoxGeometry(sp-2.5,.3,sp-2.5),edge);t.position.set((i-(cols-1)/2)*sp,.15,(j-(rows-1)/2)*sp);t.receiveShadow=true;P3.ground.add(t)}
      P3.camGoal={r:Math.max(110,w*2.7),el:.78};P3.sp=0;P3.ctr=[0,0]}
    P3.oc.target.set(P3.ctr[0],S.mode==='map'?P3.sp*.12:4,P3.ctr[1]);P3.user=0;
  }
  // torri: una per azienda, altezza animata verso il valore della scena
  const seen={};S.items.forEach(it=>{seen[it.id]=1;let t=P3.T[it.id];
    if(!t){t=P3.T[it.id]={g:new T.Group(),h:0};t.g.userData.id=it.id;
      const body=new T.Mesh(new T.RoundedBoxGeometry(1,1,1,3,.06),new T.MeshStandardMaterial({color:0xf3ede1,roughness:.7}));body.castShadow=body.receiveShadow=true;
      const cap=new T.Mesh(new T.RoundedBoxGeometry(1.06,.5,1.06,3,.08),new T.MeshStandardMaterial({color:0xffffff,roughness:.45}));cap.castShadow=true;
      const ring=new T.Mesh(new T.RingGeometry(.75,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.12;
      t.g.add(body,cap,ring);Object.assign(t,{body,cap,ring});P3.tw.add(t.g)}
    const col=new T.Color(p3col(it.c));t.cap.material.color.copy(col);t.ring.material.color.copy(col);t.me=it.me;
    const sp=P3.sp,fw=S.mode==='map'?sp*(.035+.05*it.f):5+6*it.f;t.fw=fw;t.goal=S.mode==='map'?.6+sp*.55*Math.max(.03,it.h):3+34*Math.max(.05,it.h);
    const x=S.mode==='map'?(it.x-P3.c[0])*P3.s:it.x*16,z=S.mode==='map'?(it.y-P3.c[1])*P3.s:it.y*16;t.g.position.set(x,0,z)});
  Object.keys(P3.T).forEach(id=>{if(!seen[id]){P3.tw.remove(P3.T[id].g);delete P3.T[id]}});
  if(S.cam!=null&&!P3.user)P3.az=S.cam;if(S.mode==='sede')p3sedeSet(S,host);if(S.mode==='azienda')p3azSet(S,host);
  if(S.mode!=='azienda'){P3.ho=.27;P3.vo=.13}const fit=()=>{const w=host.clientWidth||1,h=host.clientHeight||1;r.setSize(w,h,false);r.domElement.style.width='100%';r.domElement.style.height='100%';P3.cam.aspect=w/h;if(host.closest('.pcmd')&&innerWidth>=900)P3.cam.setViewOffset(w,h,w*P3.ho,-h*P3.vo,w,h);else P3.cam.clearViewOffset();P3.cam.updateProjectionMatrix()};fit();
  if(!P3.ro){P3.ro=new ResizeObserver(()=>{const h=r.domElement.parentNode;if(h){const w=h.clientWidth,hh=h.clientHeight;r.setSize(w,hh,false);P3.cam.aspect=w/Math.max(1,hh);if(h.closest('.pcmd')&&innerWidth>=900)P3.cam.setViewOffset(w,hh,w*P3.ho,-hh*P3.vo,w,hh);else P3.cam.clearViewOffset();P3.cam.updateProjectionMatrix()}})}P3.ro.disconnect();P3.ro.observe(host);
  if(!P3.run){P3.run=1;P3.az0=P3.az0??.6;const v=new T.Vector3(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const loop=t=>{if(!r.domElement.isConnected){P3.run=0;return}requestAnimationFrame(loop);
      // camera: si avvicina dolcemente all'inquadratura della scena, finché l'utente non la prende in mano
      if(P3.camGoal&&!P3.user){const g=P3.camGoal,az=P3.az??.6;P3.az0+=(az-P3.az0)*(still?1:.025);const tg=P3.oc.target;
        P3.cam.position.lerp(v.set(tg.x+g.r*Math.sin(P3.az0)*Math.cos(g.el),tg.y+g.r*Math.sin(g.el),tg.z+g.r*Math.cos(P3.az0)*Math.cos(g.el)),still?1:.06)}
      if(P3.tgGoal&&!P3.user)P3.oc.target.lerp(P3.tgGoal,still?1:.045);(P3.fx||[]).forEach(f=>f(t));P3.oc.update();
      const hs=P3.host,box=hs.getBoundingClientRect(),put=[];
      Object.entries(P3.T).forEach(([id,o])=>{o.h+=(o.goal-o.h)*(still?1:.08);o.body.scale.set(o.fw,o.h,o.fw);o.body.position.y=o.h/2;o.cap.scale.set(o.fw,1,o.fw);o.cap.position.y=o.h+.25;
        const k=o.me?1+.25*Math.sin(t/300):1;o.ring.scale.set(o.fw*.9*k,o.fw*.9*k,1);o.ring.material.opacity=o.me?.75:.45;
        // il vessillo HTML segue la cima della torre
        const e=hs.parentNode&&hs.parentNode.querySelector(`.pb[data-id="${CSS.escape(id)}"]`);if(!e)return;v.set(o.g.position.x,o.h+1.2,o.g.position.z).project(P3.cam);
        put.push([e,(v.x+1)/2*box.width,(1-v.y)/2*box.height,v.z>1])});
      put.sort((a,b)=>a[2]-b[2]).forEach((p,i)=>{let y=p[2];for(let k=0;k<i;k++){const q=put[k];if(Math.abs(q[1]-p[1])<110&&Math.abs(q[4]-y)<24)y=q[4]+24}p[4]=y;
        p[0].style.left=(p[1]/box.width*100).toFixed(2)+'%';p[0].style.top=(y/box.height*100).toFixed(2)+'%';p[0].style.visibility=p[3]?'hidden':''});
      (P3.labs||[]).forEach(([e,x,y,z])=>{v.set(x,y,z).project(P3.cam);e.style.left=((v.x+1)/2*100).toFixed(2)+'%';e.style.top=((1-v.y)/2*100).toFixed(2)+'%'});
      r.render(P3.sc,P3.cam)};requestAnimationFrame(loop)}
}

// ===== Reparti 3D (stile fabbrica in miniatura): ogni capitolo del giro è una stanza di un edificio visto in sezione.
// Un nastro corre davanti a tutte le stanze; al cambio di capitolo la camera scorre di stanza in stanza e un pacco viaggia sul nastro.
function p3sede(S,T){const g=P3.ground,n=S.rooms.length,W=26,D=20,H=9,x0=-(n-1)*W/2,zc=D/2+5;P3.rm=[];P3.W=W;P3.sp=0;P3.ctr=[0,0];
  const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.82},o||{}));
  const wall=M(0xebe4d6),cut=M(0xcdbfa6),floorM=M(0xddd4c4),dark=M(0x3a3d44,{roughness:.45}),wood=M(0xcaa67a),skin=[0xf1c7a4,0xc68a62,0xe0ac83,0x7a4e33].map(c=>M(c,{roughness:.6}));
  const box=(w,h,d,m,x,y,z,p=g)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const person=(p,x,z,c,k)=>{const q=new T.Group();q.position.set(x,0,z);const b=new T.Mesh(new T.CapsuleGeometry(.45,.9,4,10),M(c,{roughness:.6}));b.position.y=1.15;const h=new T.Mesh(new T.SphereGeometry(.42,16,12),skin[k%4]);h.position.y=2.3;b.castShadow=h.castShadow=true;q.add(b,h);p.add(q);return q};
  const base=new T.Mesh(new T.RoundedBoxGeometry(n*W+16,3,D+24,4,1.4),M(0xefe8da,{roughness:.9}));base.position.y=-1.5;base.receiveShadow=true;g.add(base);
  box(n*W+8,.1,7,M(0xe4dccd),0,0,zc);box(n*W,.35,1.8,dark,0,1.1,zc);for(let i=0;i<=n*2;i++)box(.35,1.1,1.5,cut,x0-W/2+i*W/2,0,zc);
  const L=n*W,bx=[];for(let i=0;i<n*3;i++)bx.push(box(1,.8,1,M(0xc79a5b),0,1.45,zc));
  P3.fx.push(t=>bx.forEach((b,i)=>{b.position.x=((t/1000*2.4+i*L/bx.length)%L)-L/2}));
  S.rooms.forEach((rm,i)=>{const cx=x0+i*W,G=new T.Group(),ac=new T.Color(p3col(rm.c)),pp=[];G.position.x=cx;g.add(G);
    box(W-.6,.2,D,floorM,0,0,0,G);const tint=box(W-3,.04,D-3,M(ac,{transparent:true,opacity:.2}),0,.2,0,G);
    box(W-.6,H,.5,wall,0,0,-D/2+.25,G);if(!i)box(.5,H,D,wall,-W/2+.25,0,0,G);box(.5,i===n-1?H*.3:H*.5,D-6,wall,W/2-.25,0,-3,G);box(W-.6,1,.4,cut,0,0,D/2-.2,G);
    const scr=box(W*.46,3.4,.15,M(0x23262c,{emissive:ac,emissiveIntensity:.2}),0,4.3,-D/2+.6,G);
    const desk=(x,z,k)=>{box(4,.2,2,wood,x,2.1,z,G);box(.2,2.1,1.8,cut,x-1.8,0,z,G);box(.2,2.1,1.8,cut,x+1.8,0,z,G);box(1.8,1.15,.12,M(0x23262c,{emissive:ac,emissiveIntensity:.5}),x,2.35,z-.6,G);pp.push(person(G,x,z+1.6,rm.c==null?0x888888:ac.getHex(),k))};
    if(rm.t==='tav'){const tb=new T.Mesh(new T.CylinderGeometry(3.4,3.4,.25,32),wood);tb.position.set(0,2.2,1);tb.castShadow=tb.receiveShadow=true;G.add(tb);box(.5,2.1,.5,cut,0,0,1,G);
      for(let k=0;k<6;k++){const a=k/6*Math.PI*2;pp.push(person(G,Math.cos(a)*4.6,1+Math.sin(a)*4.6,[0xf46a5b,0x6aa5e8,0x5fbf8a,0xe8b54a,0xb07ad9,0x5ac2c2][k],k))}}
    else if(rm.t==='mag'){for(let k=0;k<3;k++){const x=-8+k*8;box(5,.2,2.2,cut,x,0,-4,G);for(let f=1;f<4;f++){box(5,.15,2.2,cut,x,f*2.2,-4,G);for(let q=0;q<3;q++)box(1.2,1.1,1.4,M([0xc79a5b,0xb5875a,0xd8b07a][q]),x-1.6+q*1.6,f*2.2-2.05+.15,-4,G)}box(.15,6.8,2.2,cut,x-2.45,0,-4,G);box(.15,6.8,2.2,cut,x+2.45,0,-4,G)}
      pp.push(person(G,-4,4,ac.getHex(),1),person(G,5,3,0xe8b54a,2));const fk=box(2.2,1.6,3.2,M(0xe8b54a),2,0,5,G);P3.fx.push(t=>{fk.position.x=2+3*Math.sin(t/1400+i)})}
    else if(rm.t==='bill'){box(.4,6,.4,cut,-6,0,-2,G);box(.4,6,.4,cut,6,0,-2,G);box(13,4.5,.3,M(0x23262c,{emissive:ac,emissiveIntensity:.6}),0,4.5,-2,G);desk(-5,4,1);desk(5,4,2)}
    else{desk(-6,-1,0);desk(6,-1,1);desk(-6,5,2);desk(6,5,3)}
    P3.rm.push({cx,tint,scr,pp,ac,l:rm.l})});
  P3.pk=box(1.6,1.2,1.6,M(0xffffff,{emissive:0xffffff,emissiveIntensity:.25}),x0,1.45,zc);P3.wk=person(g,x0,zc+2.2,0x24262a,1);
  P3.fx.push(t=>{const R=P3.rm[P3.cur];P3.rm.forEach((r,k)=>r.pp.forEach((q,j)=>{q.position.y=k===P3.cur?Math.abs(Math.sin(t/260+j))*.25:0}));
    const ps=P3.pass;if(ps){const u=Math.min(1,(t-(ps.t0??(ps.t0=t)))/2600),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,x=ps.a+(ps.b-ps.a)*e;P3.pk.position.x=x;P3.wk.position.x=x;P3.wk.position.y=Math.abs(Math.sin(t/120))*.3;if(u>=1)P3.pass=null}})}
function p3sedeSet(S,host){if(!P3.rm)return;const cur=S.cur,n=P3.rm.length,W=P3.W;P3.cur=cur;P3.user=0;P3.az=cur<0?1.05:.42;
  P3.rm.forEach((r,k)=>{const on=k===cur||cur<0;r.tint.material.opacity=k===cur?.55:.16;r.scr.material.emissiveIntensity=on?1.3:.12});
  if(S.prev!=null&&S.prev!==cur&&cur>=0){const a=P3.rm[Math.max(0,S.prev)]||P3.rm[0];P3.pass={a:S.prev<0?a.cx-W:a.cx,b:P3.rm[cur].cx}}else if(cur>=0&&!P3.pass){P3.pk.position.x=P3.wk.position.x=P3.rm[cur].cx}
  const T=THREE;P3.tgGoal=cur<0?new T.Vector3(0,2,0):new T.Vector3(P3.rm[cur].cx,2,2);if(!P3.oc.target.lengthSq())P3.oc.target.copy(P3.tgGoal);P3.camGoal=cur<0?{r:n*W*1.3+60,el:.8}:{r:92,el:.64};
  host.querySelectorAll('.p3lab').forEach(e=>e.remove());P3.labs=P3.rm.map((r,k)=>{const e=document.createElement('div');e.className='p3lab'+(k===cur?' on':'');e.style.setProperty('--c','#'+r.ac.getHexString());e.innerHTML='<i></i>'+esc(r.l);host.append(e);return[e,r.cx,10.5,-6]})}

// ===== La nostra azienda in 3D: ogni lotto ricostruisce in miniatura cosa fa l'azienda (o ciascuna divisione del gruppo).
// L'allestimento viene dal tipo di attività (vetrina.js › hvTipo). Persone, macchine, camion e negozi seguono i dati veri
// (dipendenti, prodotti in gamma, paesi serviti, sedi); quando un dato manca si usa una quantità media e l'etichetta non lo mostra.
function p3az(S,T){const g=P3.ground,P=S.plots,n=P.length,PW=44,PD=36,ISO=n===3,RD=ISO?PW:PD,EL=ISO?.62:.72;
  // disposizione: tra 1 fila, 2+1 (o colonna con 2 sedi) sceglie quella che, vista dalla camera, riempie meglio lo spazio libero (in copertina la slide copre la destra)
  const hs=document.querySelector('.pbd .p3'),W0=hs&&hs.clientWidth||1200,H0=hs&&hs.clientHeight||700,cmd=!!(hs&&hs.closest('.pcmd'))&&W0>=600&&innerWidth>=900,
    fw=cmd?Math.max(.3,(W0-Math.min(W0*.54,920)-70)/W0):.8,NB=cmd&&parseFloat(getComputedStyle(hs.closest('.pcmd')).getPropertyValue('--nb'))||110,fh=cmd?Math.max(.4,(H0-230-NB)/H0):.88,tf=2*Math.tan(16*Math.PI/180),
    dist=(c,az)=>{const r=Math.ceil(n/c),bw=c*PW+10,bd=r*RD+10,pw=bw*Math.cos(az)+bd*Math.sin(az),pd=(bw*Math.sin(az)+bd*Math.cos(az))*Math.sin(EL)+12;return Math.max(pw/(fw*W0/H0),pd/fh)/tf*1.16};
  let cols=Math.min(2,n),AZ=.45;for(let c=cols;c<=Math.min(3,n);c++)[.15,.3,.45].forEach(a=>{if(dist(c,a)<dist(cols,AZ)){cols=c;AZ=a}});
  // tre divisioni: 3/4 di un quadrato visto in isometria, una per quarto; il quarto davanti (verso la camera) resta un giardino e non copre le altre
  if(ISO){cols=2;AZ=Math.PI/4}const rows=Math.ceil(n/cols);
  // in copertina il centro della scena va nel riquadro libero (come la mappa: 230px sotto la card del titolo, 110px sopra i nastri)
  P3.ho=cmd?.5-(20+fw*W0/2)/W0:0;P3.vo=cmd?(230+fh*H0/2)/H0-.5:0;P3.sp=0;P3.ctr=[0,0];P3.az3=[];
  const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.82},o||{}));
  const cream=M(0xebe4d6),cut=M(0xcdbfa6),floorM=M(0xddd4c4),dark=M(0x3a3d44,{roughness:.45}),wood=M(0xb98b5a),steel=M(0xc9ced3,{roughness:.3,metalness:.55}),
    glass=M(0x9fc0d2,{roughness:.15,transparent:true,opacity:.6}),leaf=M(0x7fa65a),grass=M(0xd8dcc2),road=M(0x5b5e64,{roughness:.9}),skin=[0xf1c7a4,0xc68a62,0xe0ac83,0x7a4e33].map(c=>M(c,{roughness:.6}));
  const box=(p,w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const cyl=(p,r,h,m,x,y,z,s=20,r2=r)=>{const o=new T.Mesh(new T.CylinderGeometry(r2,r,h,s),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const ball=(p,r,m,x,y,z)=>{const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
  const person=(p,x,z,c,k)=>{const q=new T.Group();q.position.set(x,0,z);const b=new T.Mesh(new T.CapsuleGeometry(.45,.9,4,10),M(c,{roughness:.6}));b.position.y=1.15;const h=new T.Mesh(new T.SphereGeometry(.42,16,12),skin[k%4]);h.position.y=2.3;b.castShadow=h.castShadow=true;q.add(b,h);p.add(q);return q};
  const tree=(p,x,z,s=1)=>{cyl(p,.3*s,2*s,wood,x,0,z,8);ball(p,1.5*s,leaf,x,2.8*s,z)};
  const cl=(v,a,b,d)=>v==null?d:Math.max(a,Math.min(b,Math.round(v)));
  const BW=cols*PW+10,BD=rows*RD+10,base=new T.Mesh(new T.RoundedBoxGeometry(BW,3,BD,4,1.4),M(0xefe8da,{roughness:.9}));base.position.y=-1.5;base.receiveShadow=true;g.add(base);
  P.forEach((pl,i)=>{const G=new T.Group(),cx=(i%cols-((ISO?cols:Math.min(cols,n-Math.floor(i/cols)*cols))-1)/2)*PW,cz=(Math.floor(i/cols)-(rows-1)/2)*RD,ac=new T.Color(p3col(pl.c)),acM=M(ac),glow=M(0x23262c,{emissive:ac,emissiveIntensity:.9}),pp=[];G.position.set(cx,0,cz);g.add(G);
    const np=cl(pl.emp&&Math.log2(pl.emp)*1.5,3,14,5),nm=cl(pl.gam&&pl.gam/6,2,6,3),nt=cl(pl.cty&&pl.cty/20,1,4,1),ns=cl(pl.sedi,3,8,4),zr=PD/2-5;
    box(G,PW-3,.2,PD-3,grass,0,0,0);box(G,PW-3,.1,4,road,0,.2,zr);
    // camion sulla strada: più paesi serviti, più camion
    for(let k=0;k<nt;k++){const tk=new T.Group();box(tk,3.2,2.2,2,acM,-.6,.5,0);box(tk,1.4,1.6,1.9,cream,1.9,.5,0);[-1.4,.4,1.9].forEach(x=>{const w=cyl(tk,.45,.3,dark,x,0,0,12);w.rotation.x=Math.PI/2;w.position.y=.45});
      tk.position.set(0,.3,zr+(k%2?-.9:.9));if(k%2)tk.rotation.y=Math.PI;G.add(tk);const L=PW-8;P3.fx.push(t=>{const u=((t/1000*3.2+k*L/nt)%L)-L/2;tk.position.x=k%2?-u:u})}
    const crowd=(N,x0,x1,z0,z1)=>{for(let k=0;k<N;k++)pp.push(person(G,x0+((k*.618+.13)%1)*(x1-x0),z0+((k*.382+.41)%1)*(z1-z0),[0xf46a5b,0x6aa5e8,0x5fbf8a,0xe8b54a,0xb07ad9,0x5ac2c2][k%6],k))};
    const belt=(x,z,L,N,mk)=>{box(G,L,.3,1.4,dark,x,1.1,z);for(let k=0;k<=L/4;k++)box(G,.3,1.1,1.2,cut,x-L/2+k*4,0,z);const it=[];for(let k=0;k<N;k++)it.push(mk(k));P3.fx.push(t=>it.forEach((o,k)=>{o.position.x=x-L/2+((t/1000*2.2+k*L/N)%L)}));return it};
    const K=pl.k;
    if(K==='alimentare'){for(let k=0;k<3;k++){const x=-15+k*5;cyl(G,2,7,steel,x,0,-9);ball(G,2,steel,x,7,-9);box(G,.3,.3,6,steel,x,5,-5)}
      const fl=cyl(G,1.8,2.2,glass,4,0,-2,24);P3.fx.push(t=>{fl.rotation.y=t/700});belt(-4,1,22,9,k=>cyl(G,.35,1.2,M(k%3?ac:0xffffff,{roughness:.3}),0,1.4,1,10));
      box(G,12,6,10,cream,13,0,-8);box(G,12,.6,10.2,acM,13,6,-8);box(G,4,3.5,.2,dark,13,0,-2.9);for(let k=0;k<3;k++)box(G,1.6,1.2,1.6,M(0xc79a5b),9+k*2.2,0,3);crowd(np,-16,10,-4,6)}
    else if(K==='vino'){for(let r=0;r<7;r++){const z=-14+r*3;box(G,16,1.4,.8,leaf,-10,0,z);for(let k=0;k<5;k++)cyl(G,.12,1.9,wood,-18+k*4,0,z,6);for(let k=0;k<6;k++)ball(G,.3,M(0x5b2a4a),-17+k*2.8,1.1,z+.5)}
      const tr=new T.Group();box(tr,2.4,1.4,1.4,acM,0,.6,0);cyl(tr,.7,.4,dark,-.8,0,0,12).rotation.x=Math.PI/2;G.add(tr);tr.position.z=-12.5;P3.fx.push(t=>{tr.position.x=-10+7*Math.sin(t/2600)});
      box(G,14,5,12,M(0xe8dcc4),9,0,-7);const rf=box(G,15,.5,13,acM,9,5,-7);rf.rotation.z=.08;box(G,3,3.4,.2,wood,9,0,-.9);
      for(let k=0;k<nm*2;k++){const b=cyl(G,.9,1.8,wood,4+(k%6)*2.1,0,1+Math.floor(k/6)*2.4,16,.75);b.rotation.z=Math.PI/2;b.position.y=.9}crowd(Math.min(np,8),2,16,3,8)}
    else if(K==='rete'){const w=Math.min(6,34/ns);for(let k=0;k<ns;k++){const x=-17+w/2+k*(34/ns),h=4+(k%3);box(G,w-.6,h,7,cream,x,0,-9);box(G,w-.4,.5,2.4,acM,x,2.6,-4.8).rotation.x=.25;box(G,w-1.4,2.2,.15,glass,x,0,-5.4);box(G,w-1.6,.9,.15,glow,x,h-1.4,-5.4)}
      box(G,PW-3,.15,3,M(0xe7e0d2),0,.2,-2);crowd(np,-18,18,-3,3);P3.fx.push(t=>pp.forEach((q,j)=>{q.position.x=((t/1000*(1+j%3*.4)*(j%2?1:-1)+j*7)%36+36)%36-18}));for(let k=0;k<4;k++)tree(G,-15+k*10,6,.8)}
    else if(K==='digitale'){const fl=cl(np/2.5,2,6,3);for(let f=0;f<fl;f++){box(G,16,.4,10,cream,-8,f*3.2,-7);box(G,15.6,2.8,9.6,glass,-8,f*3.2+.4,-7);for(let k=0;k<5;k++)box(G,1.6,1.2,.1,glow,-14+k*3,f*3.2+1.2,-1.75)}box(G,16.4,.5,10.4,acM,-8,fl*3.2,-7);
      const led=[];for(let k=0;k<nm;k++){const x=4+k*2.4;box(G,1.8,4.5,2.4,dark,x,0,-8);for(let q=0;q<4;q++)led.push(box(G,.25,.25,.1,M(0x111111,{emissive:q%2?0x5fd38a:ac,emissiveIntensity:1}),x,.8+q*1,-6.75))}
      P3.fx.push(t=>led.forEach((l,k)=>{l.material.emissiveIntensity=Math.sin(t/180+k*1.7)>.2?1.4:.1}));const dish=cyl(G,1.6,.3,steel,-8,fl*3.2+1.4,-7,24,.4);P3.fx.push(t=>{dish.rotation.y=t/1500});
      for(let k=0;k<3;k++){box(G,4,.2,2,wood,4+k*5,2.1,1);box(G,1.8,1.15,.12,glow,4+k*5,2.35,.4)}crowd(np,2,16,2.5,6)}
    else if(K==='turismo'){const fl=cl(np/2,3,6,4);box(G,14,fl*2.2,8,cream,-10,0,-10);for(let f=1;f<=fl;f++)box(G,14.4,.25,1.4,acM,-10,f*2.2-.4,-5.6);box(G,14.6,.6,8.6,acM,-10,fl*2.2,-10);
      const pool=box(G,13,.3,7,M(0x5ec4e0,{roughness:.08,emissive:0x1a6a8a,emissiveIntensity:.25}),8,.15,-5);box(G,14,.2,8,M(0xf3eee4),8,0,-5);P3.fx.push(t=>{pool.material.emissiveIntensity=.2+.08*Math.sin(t/600)});
      for(let k=0;k<4;k++){const x=3+k*3.4;cyl(G,.08,2.6,steel,x,0,1,6);cyl(G,1.4,.6,acM,x,2.4,1,12,.05);box(G,1,.3,2.2,M(0xffffff),x+.9,0,2)}for(let k=0;k<3;k++)tree(G,16,-12+k*5,1.1);crowd(np,-4,18,-1,4)}
    else if(K==='energia'){for(let r=0;r<2;r++)for(let k=0;k<nm;k++){const p=box(G,3,.15,2,M(0x2b4a7a,{roughness:.25,metalness:.4}),-17+k*3.4,1.4,-12+r*3.4);p.rotation.x=-.5;cyl(G,.1,1.4,steel,-17+k*3.4,0,-12+r*3.4,6)}
      for(let k=0;k<3;k++){const x=2+k*7,z=-10+k%2*3;cyl(G,.35,14,M(0xf3f3f0),x,0,z,12,.2);const hb=new T.Group();hb.position.set(x,14,z+.6);G.add(hb);for(let b=0;b<3;b++){const bl=new T.Mesh(new T.BoxGeometry(.4,6,.15),M(0xffffff));bl.position.y=3;const a=new T.Group();a.rotation.z=b*Math.PI*2/3;a.add(bl);hb.add(a)}ball(hb,.5,acM,0,0,0);P3.fx.push(t=>{hb.rotation.z=t/700+k})}
      box(G,10,5,8,cream,-10,0,1);cyl(G,1,9,cut,-6,0,0,16);box(G,10.2,.5,8.2,acM,-10,5,1);crowd(np,-16,16,4,8)}
    else if(K==='concessionaria'||K==='carburanti'||K==='noleggio'){// mobilità: auto in miniatura (carrozzeria, abitacolo in vetro, quattro ruote)
      const CC=[0xf2f2f0,0x2b2e35,0xb8bec6,0x9c2b2b,0x2d5d9a,0x6b6f76],car=(x,z,c,ry=0)=>{const q=new T.Group();box(q,3.6,.9,1.8,M(c,{roughness:.5,metalness:.05}),0,.45,0);box(q,2,.75,1.6,M(0x5d7487,{roughness:.15,metalness:.1}),-.2,1.35,0);
        [[-1.15,-.9],[1.15,-.9],[-1.15,.9],[1.15,.9]].forEach(([a,b])=>{const w=cyl(q,.42,.3,dark,a,0,b,12);w.rotation.x=Math.PI/2;w.position.y=.42});q.position.set(x,0,z);q.rotation.y=ry;G.add(q);return q};
      const lines=(x0,x1,z,n)=>{for(let k=0;k<=n;k++)box(G,.15,.03,4.4,M(0xf4f1ea),x0+k*(x1-x0)/n,.22,z)};box(G,PW-3,.06,PD-9,M(0x8a8d93,{roughness:.95}),0,.2,-2);
      if(K==='concessionaria'){// showroom in vetro con le auto esposte, piazzale con le auto in vendita, officina
        box(G,18,.3,11,floorM,-10,.26,-9);box(G,18,6,.3,cream,-10,0,-14.4);box(G,.3,6,11,cream,-18.9,0,-9);box(G,17.6,5.6,.15,glass,-10,.3,-3.6);box(G,.15,5.6,10.6,glass,-1.1,.3,-9);
        box(G,18.6,.8,11.6,acM,-10,6,-9);box(G,8,1,.2,glow,-10,6.9,-3.3);for(let k=0;k<3;k++)car(-15+k*5,-9+(k%2)*2,CC[k+2],.3);
        const nc=cl(pl.gam,6,18,12),cols=6;for(let k=0;k<nc;k++){const r=Math.floor(k/cols),c=k%cols;car(2.8+c*2.75,-12+r*5,CC[k%CC.length],Math.PI/2)}lines(1.4,18,-12,cols);lines(1.4,18,-7,cols);
        for(let k=0;k<6;k++){const f=box(G,.08,4,.08,steel,2+k*3.2,0,3.2);box(G,1,.6,.05,acM,2.4+k*3.2,3.4,3.2)}
        box(G,9,4.5,6,cream,-12,0,4);box(G,4.4,3.4,.2,dark,-12,0,7.05);box(G,9.2,.5,6.2,acM,-12,4.5,4);const lf=car(-12,4.6,CC[1]);P3.fx.push(t=>{lf.position.y=.8+.8*Math.sin(t/1200)});
        crowd(Math.min(np,9),-17,-3,-12,-5)}
      else if(K==='carburanti'){// pensilina con le colonnine, auto al rifornimento, negozio, totem dei prezzi
        const npump=cl(pl.pv,2,5,4),cw=npump*5.2+2;for(let k=0;k<4;k++)box(G,.6,5.6,.6,steel,-3-cw/2+1+(k%2)*(cw-2),0,-9+(k>1?7:0));
        box(G,cw+2,.9,10,cream,-3,5.6,-5.5);box(G,cw+2.2,.45,10.2,acM,-3,6.1,-5.5);box(G,cw+2.25,.25,10.25,glow,-3,5.6,-5.5);
        for(let k=0;k<npump;k++){const x=-3-cw/2+3.6+k*5.2;box(G,1.4,.3,3.2,cut,x,.2,-5.5);box(G,.9,2,.7,M(0xf6f4ef),x,.5,-5.5);box(G,.7,.5,.05,glow,x,1.9,-5.14);if(k%2===0)car(x+2.6,-5.5,CC[(k+1)%CC.length],Math.PI/2)}
        box(G,10,4.6,7,cream,13,0,-10);box(G,9.6,3,.15,glass,13,.3,-6.45);box(G,10.2,.6,7.2,acM,13,4.6,-10);box(G,4,.8,.2,glow,13,5.3,-6.4);
        box(G,1.6,9,.6,dark,-18,0,3);box(G,2.4,2.2,.7,acM,-18,9,3);for(let r=0;r<3;r++)box(G,1.2,.7,.08,glow,-18,2.6+r*1.8,3.34);
        const mv=car(0,0,CC[4],0);P3.fx.push(t=>{const u=(t/1000*4)%60;if(u<20){mv.position.set(-20+u*1.15,0,9.5);mv.rotation.y=0}else if(u<30){mv.position.set(3,0,9.5-(u-20)*1.2);mv.rotation.y=Math.PI/2}else if(u<40){mv.position.set(3,0,-2.5+(u-30)*1.2);mv.rotation.y=-Math.PI/2}else{mv.position.set(3+(u-40)*.9,0,9.5);mv.rotation.y=0}});
        crowd(Math.min(np,6),6,18,-5,-2)}
      else{// noleggio: ufficio con insegna, flotta tutta dello stesso colore nel parcheggio, banco chiavi, auto che escono e rientrano
        box(G,14,6,9,cream,-12,0,-10);box(G,13.6,3.4,.15,glass,-12,.3,-5.45);box(G,14.2,.6,9.2,acM,-12,6,-10);box(G,9,1.6,.3,acM,-12,6.6,-5.3);box(G,8,1,.2,glow,-12,6.8,-5.1);
        box(G,5,1.2,1.4,wood,-12,.3,-7.6);for(let k=0;k<5;k++)box(G,.3,.4,.05,M(0x222222,{emissive:ac,emissiveIntensity:1}),-13.6+k*.8,1.9,-8.4);
        const nf=cl(pl.sedi&&pl.sedi/4,8,24,14),cols=8,fleet=M(0xf3f3f1,{roughness:.3,metalness:.3});for(let k=0;k<nf;k++){const r=Math.floor(k/cols),c=k%cols,q=car(-1+c*2.5,-12+r*5,0xf3f3f1,Math.PI/2);box(q,.1,.5,1.6,acM,1.82,.3,0)}
        lines(-2.3,18.7,-12,cols);lines(-2.3,18.7,-7,cols);lines(-2.3,18.7,-2,cols);
        const out=[car(0,0,0xf3f3f1),car(0,0,0xf3f3f1)];out.forEach(q=>box(q,.1,.5,1.6,acM,1.82,.3,0));P3.fx.push(t=>out.forEach((q,j)=>{const u=((t/1000*3.4+j*24)%48);q.position.set(-20+u*.85,0,j?8.4:10.6);q.rotation.y=j?Math.PI:0;if(j)q.position.x=20-u*.85}));
        crowd(Math.min(np,6),-17,-7,-4,2)}
      for(let k=0;k<3;k++)tree(G,-18+k*18,13.5-4.6,.7)}
    else{// fabbrica: capannone in sezione, linea con macchine, robot, nastro, magazzino
      box(G,26,.2,16,floorM,-4,0,-5);box(G,26,7,.4,cream,-4,0,-13);box(G,.4,7,16,cream,-17,0,-5);box(G,26,1,.4,cut,-4,0,3);for(let k=0;k<4;k++)box(G,.4,.4,16,cut,-14+k*7,7,-5);
      belt(-6,-4,18,6,k=>box(G,1,.8,1,M(0xc79a5b),0,1.45,-4));for(let k=0;k<nm;k++){const x=-14+k*(20/nm);box(G,2.6,2.6,2.4,cream,x,0,-8.5);box(G,2.7,.5,2.5,acM,x,2.6,-8.5);box(G,1,.6,.1,glow,x,1.6,-7.25)}
      const rb=new T.Group();rb.position.set(6,0,-1);G.add(rb);cyl(rb,.9,.8,acM,0,0,0);const ar=new T.Group();ar.position.y=.8;rb.add(ar);box(ar,.6,3,.6,steel,0,0,0);const fa=new T.Group();fa.position.y=3;ar.add(fa);box(fa,3,.5,.5,steel,1.3,-.25,0);
      P3.fx.push(t=>{ar.rotation.y=Math.sin(t/900)*1.3;fa.rotation.z=Math.sin(t/600)*.35});box(G,10,5,10,cream,14,0,-7);box(G,10.2,.5,10.2,acM,14,5,-7);box(G,4,3.4,.2,dark,14,0,-1.9);
      for(let k=0;k<3;k++)box(G,1.6,1.2,1.6,M(0xc79a5b),10+k*2.4,0,2);crowd(np,-16,8,-11,1)}
    if(!['rete','concessionaria','carburanti','noleggio'].includes(K))P3.fx.push(t=>pp.forEach((q,j)=>{q.position.y=Math.abs(Math.sin(t/300+j))*.18;q.rotation.y=Math.sin(t/2200+j)}));
    P3.az3.push({x:cx,z:cz-PD/2+4,l:pl.nome,s:pl.s,c:'#'+ac.getHexString()})});
  if(ISO){const G=new T.Group();G.position.set(PW/2,0,RD/2);g.add(G);box(G,PW-3,.2,RD-3,grass,0,0,0);box(G,3,.1,RD-6,M(0xe4dccd),0,.2,0);box(G,PW-6,.1,3,M(0xe4dccd),0,.2,0);cyl(G,3,.6,cut,0,.2,0,24);
    [[-12,-12],[12,-12],[-12,12],[12,12],[-15,-4],[15,4],[-5,15],[5,-15]].forEach(([x,z],k)=>tree(G,x,z,.8+(k%3)*.15))}
  P3.camGoal={r:dist(cols,AZ),el:EL};P3.tgGoal=new T.Vector3(0,3,2);
  // all'apertura la camera parte già alla distanza giusta (prima arrivava da vicinissimo e sul telefono si vedeva solo un pezzo)
  if(!P3.user&&P3.oc&&P3.cam.position.distanceTo(P3.oc.target)<P3.camGoal.r*.7){const r=P3.camGoal.r;P3.oc.target.copy(P3.tgGoal);P3.az0=AZ;P3.cam.position.set(r*Math.sin(AZ)*Math.cos(EL),3+r*Math.sin(EL),2+r*Math.cos(AZ)*Math.cos(EL))}P3.fx.push(t=>{if(!P3.user)P3.az=AZ+.1*Math.sin(t/15000)})}
function p3azSet(S,host){host.querySelectorAll('.p3lab').forEach(e=>e.remove());P3.labs=(P3.az3||[]).map(r=>{const e=document.createElement('div');e.className='p3lab on az';e.style.setProperty('--c',r.c);
  e.innerHTML='<i></i><span>'+esc(r.l)+(r.s?'<small>'+esc(r.s)+'</small>':'')+'</span>';host.append(e);return[e,r.x,13,r.z]})}
