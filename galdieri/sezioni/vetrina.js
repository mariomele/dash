// ══ Vetrina della home: ogni sezione diventa una slide da presentazione ══
// Classifiche → podio animato (logo, posizione, punteggio). Esperti e punti di vista → avatar che parlano al posto della mappa.
// Tabelle di numeri → medagliere. Tutto il resto → la sua infografica vera, con un'entrata animata e senza testi lunghi.
// Una sezione nuova: una riga in HVP (misura di VX da mettere in fila) o in HVV (chi parla). Il dettaglio resta nella pagina.
const HVP={classifica:()=>ST.m||MET[0].k,social:'er',engag:'er',seo:'etv',seo2:'etv',pubblicita:'ads',reputazione:'maps',segnali:'news',geo2:'ai4',llmm:'ai',marchio:'logo'};
const HVR={sito:()=>D.sito,fdclass:()=>D.feed,pack:()=>D.pack};
const hvC=id=>id===ME?'var(--me)':'var(--ac)';
const hvLg=(id,big)=>BR_[id]?.logo?.data?`<img class="hvlg" src="${BR_[id].logo.data}" alt="${esc(nm(id))}">`:`<span class="hvini${big?' big':''}" style="--c:${hvC(id)}">${esc(sn(id).replace(/[^\p{L}\p{N} ]/gu,'').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`;
// righe della classifica: [{id,v}] dal più alto, con il formato del numero e la scala
function hvRows(id){
  const r=HVR[id]&&HVR[id]();if(r&&(r.items||[]).length){const R=rkList(r);return{rows:R.map(x=>({id:x.id,v:x.m,me:rkMe(x),nome:x.nome})),f:v=>v.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1}),u:'/5'}}
  if(id==='storico'&&D.storico){const R=IDS.map(i=>{const r=(D.storico[i]||{}).rev||[];return r.length>1&&r[0][1]>0?{id:i,v:(r[r.length-1][1]/r[0][1]-1)*100}:null}).filter(Boolean).sort((a,b)=>b.v-a.v);return{rows:R,f:v=>(v>0?'+':'')+Math.round(v)+'%',u:'ricavi',t:'Crescita dei ricavi dal primo all\'ultimo bilancio raccolto'}}
  if(id==='pressione'){const R=press();return R.length?{rows:R.map(x=>({id:x.id,v:x.v})),f:v=>Math.round(v),u:'indice',t:'Chi ci pesa di più'}:null}
  if(id==='standing'&&D.brand){const R=IDS.map(i=>({id:i,o:stdIx(i,{})})).filter(x=>x.o).map(x=>({id:x.id,v:x.o.ix}));return{rows:R.sort((a,b)=>b.v-a.v),f:v=>Math.round(v),u:'/100'}}
  let k=HVP[id];if(typeof k==='function')k=k();const x=k&&vx(k);if(!x)return null;
  const inv=(PRF.inv||[]).includes(k),R=IDS.map(i=>({id:i,v:x[2](i)})).filter(q=>q.v!=null).sort((a,b)=>inv?a.v-b.v:b.v-a.v);
  return{rows:R,f:v=>fmt(v,{dec:v%1&&Math.abs(v)<100?1:0}),u:k==='maps'?'★':'',t:x[1]}
}
function hvPodio(o){
  const R=o.rows,n=R.length,me=R.findIndex(x=>x.me||x.id===ME),top=R[0].v||1,pod=[R[1],R[0],R[2]].filter(Boolean),pl=[2,1,3];
  const card=(x,i)=>`<div class="hvst q${pl[i]}${x.me||x.id===ME?' me':''}" style="--d:${[.35,.75,.1][i]}s"><div class="hvwho">${hvLg(x.id,1)}<span>${esc(x.nome||sn(x.id))}</span></div><b class="hvnum" data-to="${x.v}">${o.f(x.v)}</b><small>${esc(o.u)}</small><div class="hvblk"><span>${pl[i]}</span></div></div>`;
  const rest=R.slice(3,9).map((x,i)=>`<div class="hvr${x.me||x.id===ME?' me':''}" style="--d:${1.1+i*.09}s"><i>${i+4}</i><span>${esc(x.nome||sn(x.id))}</span><div><u style="--w:${Math.max(2,Math.abs(x.v)/Math.abs(top)*100).toFixed(1)}%"></u></div><b>${o.f(x.v)}</b></div>`).join('');
  const meT=me<0?'':me<3?`<div class="hvme"><b>${me+1}°</b> su ${n} · ${me?'distacco dal primo '+o.f(Math.abs(R[0].v-R[me].v)):'in testa'}</div>`:`<div class="hvme"><b>${me+1}°</b> su ${n} · ${o.f(R[me].v)}${esc(/^[\/★]/.test(o.u)?o.u:o.u?' '+o.u:'')} · al primo mancano ${o.f(Math.abs(R[0].v-R[me].v))}</div>`;
  return`<div class="hvp">${o.t?`<div class="hvk">${esc(o.t)}</div>`:''}<div class="hvpod">${pod.map(card).join('')}</div>${meT}${rest?`<div class="hvrest">${rest}</div>`:''}</div>`
}
// medagliere: per ogni misura chi è primo e dove siamo noi
function hvMed(){
  const T=MET.slice(0,9).map(m=>{const r=rank(m.k);if(r.length<2)return'';const p=r.findIndex(a=>a.id===ME);return`<div class="hvm${p===0?' oro':''}"><small>${esc(m.l)}</small><div class="hvwho">${hvLg(r[0].id,1)}<span>${esc(sn(r[0].id))}</span></div><b>${fmt(r[0].f[m.k][0],m)}</b><em>${p<0?'noi: —':p===0?'siamo primi':'noi '+(p+1)+'° su '+r.length}</em></div>`}).filter(Boolean);
  return T.length>=3?`<div class="hvmg">${T.map((t,i)=>t.replace('class="hvm','style="--d:'+(i*.08).toFixed(2)+'s" class="hvm')).join('')}</div>`:''
}
// chi parla: [{nome, sub, t (frase), v (voto/10)}]
function hvVoci(id){
  if(id==='apov'){const E=PDV('pov').me;return E&&E.pov?E.pov.slice(0,6).map(p=>{const q=Object.assign({},p,p.per?.[ME]||{});return{nome:q.ruolo,sub:q.chi,t:q.verd,v:q.v?.[ME]}}):null}
  if(id==='asales'||id==='amkt'){const E=PDV(id==='asales'?'sales':'mkt').me;if(!E)return null;const who=id==='asales'?'Esperto commerciale':'Esperto di marketing';
    const L=String(E.sintesi||'').split(/(?<=[.!?])\s+/).filter(s=>s.length>12).slice(0,2).map(t=>({nome:who,sub:'sintesi',t}));
    (E.punti||[]).slice().sort((a,b)=>(a.pr||9)-(b.pr||9)).slice(0,3).forEach(p=>L.push({nome:who,sub:'da fare',t:p.t}));return L.length?L:null}
  if(id==='amarca'){const B=D.lenti;return B&&B.lenti?B.lenti.slice(0,7).map(l=>({nome:l.chi,sub:l.tipo,t:l.perche||l.nome,tag:l.scelta?'sceglie '+l.scelta:''})):null}
  return null
}
const hvDur=id=>{try{const V=hvVoci(id);return V?Math.min(30000,Math.max(10000,V.length*4200)):10000}catch(e){return 10000}};
const HVS=['#f1c7a4','#e0ac83','#c68a62','#a26a45','#7a4e33'],HVH=['#2b2522','#5a3a24','#a0632f','#d9b36a','#6d6a66'];
function hvAv(nome,i){let h=0;for(const c of nome)h=h*31+c.charCodeAt(0)>>>0;const sk=HVS[h%5],hr=HVH[(h>>3)%5],bd=PAL[(h>>6)%PAL.length],hs=(h>>9)%4;
  const hair=[`<path d="M20 36c0-14 9-21 20-21s20 7 20 21c-4-6-10-9-20-9s-16 3-20 9z"/>`,`<path d="M19 40c-2-17 8-26 21-26s23 9 21 26c-2-9-6-12-8-12-4 3-22 3-26 0-2 0-6 3-8 12z"/>`,`<path d="M18 52c-4-26 7-38 22-38s26 12 22 38c-1-12-3-20-6-23-6 2-26 2-32 0-3 3-5 11-6 23z"/>`,`<path d="M22 30c2-10 10-14 18-14s16 4 18 14c-6-3-12-4-18-4s-12 1-18 4z"/>`][hs];
  return`<div class="hvav" data-i="${i}" style="--d:${(i*.12).toFixed(2)}s"><svg viewBox="0 0 80 100" aria-hidden="true"><ellipse cx="40" cy="97" rx="30" ry="3" fill="rgba(0,0,0,.12)"/><path d="M8 98c0-22 14-34 32-34s32 12 32 34z" fill="${bd}"/><path d="M33 64h14l-7 9z" fill="#fff" opacity=".8"/><circle cx="40" cy="40" r="20" fill="${sk}"/><g fill="${hr}">${hair}</g><g class="hve" fill="#2b2522"><circle cx="33" cy="41" r="2.1"/><circle cx="47" cy="41" r="2.1"/></g><rect class="hvmo" x="35" y="49" width="10" height="3" rx="1.5" fill="#7a3a30"/></svg><span>${esc(nome)}</span></div>`}
function hvStage(V){const who=[...new Set(V.map(v=>v.nome))];
  return`<div class="hvv" data-v='${esc(JSON.stringify(V.map(v=>[who.indexOf(v.nome),v.nome,v.sub||'',v.t||'',v.v??null,v.tag||''])))}'><div class="hvbub" aria-live="polite"><div class="hvbh"><b></b><small></small><span class="hvvo"></span></div><p></p></div><div class="hvstage">${who.map((n,i)=>hvAv(n,i)).join('')}</div><div class="hvdots">${V.map(()=>'<i></i>').join('')}</div></div>`}
function hvTalk(el){const V=JSON.parse(el.dataset.v),av=[...el.querySelectorAll('.hvav')],bub=el.querySelector('.hvbub'),dots=[...el.querySelectorAll('.hvdots i')],per=Math.max(3000,hvDur(el.closest('[data-sez]').dataset.sez)/V.length);
  let k=0,tt;const col=v=>v>=8?'#3f9a6a':v>=6?'#c9a227':v>=5?'#d9822b':'#d2493a';
  const say=()=>{if(!el.isConnected){clearInterval(tt);return}const[a,n,sub,t,v,tag]=V[k%V.length];av.forEach((x,i)=>x.classList.toggle('on',i===a));dots.forEach((d,i)=>d.classList.toggle('on',i===k%V.length));
    bub.querySelector('b').textContent=n;bub.querySelector('small').textContent=sub;const vo=bub.querySelector('.hvvo');vo.textContent=v!=null?v+'/10':tag;vo.style.color=v!=null?col(v):'';vo.hidden=v==null&&!tag;
    const ax=av[a],p=bub.querySelector('p');bub.style.setProperty('--x',ax?((ax.offsetLeft+ax.offsetWidth/2)/el.offsetWidth*100).toFixed(1)+'%':'50%');
    bub.classList.remove('in');void bub.offsetWidth;bub.classList.add('in');p.textContent='';let c=0;const s=String(t),st=Math.max(12,Math.min(32,(per-900)/Math.max(1,s.length)));
    (function ty(){if(!el.isConnected)return;p.textContent=s.slice(0,c+=2);if(c<s.length)setTimeout(ty,st);else ax&&ax.classList.add('zitto')})();ax&&ax.classList.remove('zitto');k++};
  say();tt=setInterval(say,per)}
// numeri che contano da zero e infografiche che entrano a pezzi
function hvCount(b){b.querySelectorAll('[data-to]').forEach(e=>{const to=+e.dataset.to,t0=performance.now(),f=e.textContent,d=Math.abs(to)<100&&to%1?1:0;if(!isFinite(to))return;
  (function st(t){if(!e.isConnected)return;const q=Math.min(1,(t-t0)/1100),v=to*(1-Math.pow(1-q,3));e.textContent=q<1?v.toLocaleString('it-IT',{maximumFractionDigits:d,minimumFractionDigits:d}):f;if(q<1)requestAnimationFrame(st)})(t0)})}
function hvAnim(b){b.classList.add('hvanim');let i=0;b.querySelectorAll('svg :is(rect,circle,polygon,text,g>path:not([stroke-dasharray])),.sbar,tbody tr,.kpi,.qg>*').forEach(e=>{if(i<240)e.style.setProperty('--i',i++)});
  b.querySelectorAll('tbody').forEach(t=>[...t.rows].slice(8).forEach(r=>r.remove()))}
// costruisce la slide: true se l'ha fatta la vetrina, false per tornare all'infografica della sezione
function hvSlide(id,b){
  const V=hvVoci(id);if(V&&V.length){b.innerHTML=hvStage(V);b.closest('.pcmd')?.classList.add('pcvoci');hvTalk(b.querySelector('.hvv'));return true}
  const o=(id==='confronto'||id==='dossier')?null:hvRows(id);if(o&&o.rows.length>=3){b.innerHTML=hvPodio(o);hvCount(b);return true}
  if(id==='confronto'||id==='dossier'){const h=hvMed();if(h){b.innerHTML=h;return true}}
  return false
}
