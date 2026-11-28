// ══ Vetrina della home: ogni sezione diventa una slide da presentazione ══
// Classifiche → podio animato (logo, posizione, punteggio). Esperti e punti di vista → avatar che parlano al posto della mappa.
// Tabelle di numeri → medagliere. Tutto il resto → la sua infografica vera, con un'entrata animata e senza testi lunghi.
// Una sezione nuova: una riga in HVP (misura di VX da mettere in fila) o in HVV (chi parla). Il dettaglio resta nella pagina.
const HVP={classifica:()=>ST.m||MET[0].k,social:'er',engag:'er',seo:'etv',seo2:'etv',pubblicita:'ads',reputazione:'maps',segnali:'news',geo2:'ai4',llmm:'ai',marchio:'logo'};
const HVR={sito:()=>D.sito,fdclass:()=>D.feed,pack:()=>D.pack};
const hvC=id=>id===ME?'var(--me)':'var(--ac)';
// posizione con i pari merito (righe già in ordine): valori uguali = stessa posizione, la successiva salta (1, 1, 3)
const hvRk=(R,i)=>R.findIndex(y=>y.v===R[i].v)+1;
// variazione sulla settimana prima (D._diff da render.js, solo |Δ| ≥ 5%): ▲▼ con la percentuale, verde se va nel verso buono
const hvDl=(k,id)=>{const x=k&&(D._diff||[]).find(d=>d.id===id&&d.k===k);if(!x||!x.da)return'';const up=x.a>x.da,ok=up!==(PRF.inv||[]).includes(k);
  return`<em class="hvdl ${ok?'su':'giu'}" data-tip="${esc('Sulla settimana prima: da '+fmt(x.da)+' a '+fmt(x.a))}">${up?'▲':'▼'} ${Math.round(Math.abs(x.a/x.da-1)*100)}%</em>`};
const hvLg=(id,big)=>BR_[id]?.logo?.data?`<img class="hvlg" src="${BR_[id].logo.data}" alt="${esc(nm(id))}">`:`<span class="hvini${big?' big':''}" style="--c:${hvC(id)}">${esc(sn(id).replace(/[^\p{L}\p{N} ]/gu,'').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`;
// righe della classifica: [{id,v}] dal più alto, con il formato del numero e la scala
function hvRows(id){
  const r=HVR[id]&&HVR[id]();if(r&&(r.items||[]).length){const R=rkList(r);return{rows:R.map(x=>({id:x.id,v:x.m,me:rkMe(x),nome:x.nome})),f:v=>v.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1}),u:'/5'}}
  if(id==='storico'&&D.storico){const R=IDS.map(i=>{const r=(D.storico[i]||{}).rev||[];return r.length>1&&r[0][1]>0?{id:i,v:(r[r.length-1][1]/r[0][1]-1)*100}:null}).filter(Boolean).sort((a,b)=>b.v-a.v);return{rows:R,f:v=>(v>0?'+':'')+Math.round(v)+'%',u:'ricavi',t:'Crescita dei ricavi dal primo all\'ultimo bilancio raccolto'}}
  if(id==='pressione'){const R=press();return R.length?{rows:R.map(x=>({id:x.id,v:x.v})),f:v=>Math.round(v),u:'indice',t:'Chi ci pesa di più'}:null}
  if(id==='standing'&&D.brand){const R=IDS.map(i=>({id:i,o:stdIx(i,{})})).filter(x=>x.o).map(x=>({id:x.id,v:x.o.ix}));return{rows:R.sort((a,b)=>b.v-a.v),f:v=>Math.round(v),u:'/100'}}
  let k=HVP[id];if(typeof k==='function')k=k();const x=k&&vx(k);if(!x)return null;
  const inv=(PRF.inv||[]).includes(k),R=IDS.map(i=>({id:i,v:x[2](i)})).filter(q=>q.v!=null).sort((a,b)=>inv?a.v-b.v:b.v-a.v);
  return{rows:R,k,f:v=>fmt(v,{dec:v%1&&Math.abs(v)<100?1:0}),u:k==='maps'?'★':'',t:x[1]}
}
function hvPodio(o){
  const R=o.rows,n=R.length,me=R.findIndex(x=>x.me||x.id===ME),top=R[0].v||1,pod=[1,0,2].filter(j=>R[j]),rk=j=>hvRk(R,j),mr=me<0?0:rk(me),pari=me>=0&&R.filter(y=>y.v===R[me].v).length>1;
  // gradino alto quanto la posizione: due primi a pari merito stanno tutti e due sul gradino più alto
  const card=(j,i)=>{const x=R[j];return`<div class="hvst q${Math.min(3,rk(j))}${x.me||x.id===ME?' me':''}" style="--d:${[.35,.75,.1][i]}s"><div class="hvwho">${hvLg(x.id,1)}<span>${esc(x.nome||sn(x.id))}</span></div><b class="hvnum" data-to="${x.v}">${o.f(x.v)}</b>${hvDl(o.k,x.id)}<small>${esc(o.u)}</small><div class="hvblk"><span>${rk(j)}</span></div></div>`};
  const rest=R.slice(3,12).map((x,i)=>`<div class="hvr${x.me||x.id===ME?' me':''}" style="--d:${1.1+i*.09}s"><i>${rk(i+3)}</i><span>${esc(x.nome||sn(x.id))}</span><div><u style="--w:${Math.max(2,Math.abs(x.v)/Math.abs(top)*100).toFixed(1)}%"></u></div><b>${o.f(x.v)}${hvDl(o.k,x.id)}</b></div>`).join('');
  const gap=me<0?0:Math.abs(R[0].v-R[me].v),meT=me<0?'':`<div class="hvme"><b>${mr}°</b> su ${n}${pari?' a pari merito':''} · ${mr===1?'in testa':me<3?'distacco dal primo '+o.f(gap):o.f(R[me].v)+esc(/^[\/★]/.test(o.u)?o.u:o.u?' '+o.u:'')+' · al primo mancano '+o.f(gap)}</div>`;
  // i numeri esatti sotto il podio: media, noi rispetto alla media, primo e ultimo; poi come si legge
  const avg=R.reduce((a,x)=>a+x.v,0)/n,inv=(PRF.inv||[]).includes(o.k),dd=me<0?null:R[me].v-avg,ds=dd==null?'':(dd>0&&!/^\+/.test(o.f(dd))?'+':'')+o.f(dd),
    sx=`<div class="hvsx"><div><small>Media di ${n}</small><b>${o.f(avg)}</b></div>${me<0?'':`<div class="me"><small>Noi rispetto alla media</small><b>${ds}</b><em>${Math.abs(dd)<1e-9?'in media':(dd>0)!==inv?'meglio della media':'peggio della media'}</em></div>`}<div><small>Primo · ultimo</small><b>${o.f(R[0].v)} · ${o.f(R[n-1].v)}</b></div></div>`,
    miss=o.k?IDS.length-n:0,lg=`<p class="pleg">Come si legge: ${o.t?esc(o.t)+'. ':''}Sul podio i primi tre, sotto gli altri con il valore esatto; la barra è il valore rispetto al primo${inv?'; qui meno è meglio':''}.${miss>0?` ${miss} ${miss>1?'aziende non hanno':'azienda non ha'} il dato e non ${miss>1?'sono':'è'} in classifica.`:''}</p>`;
  return`<div class="hvp">${o.t?`<div class="hvk">${esc(o.t)}</div>`:''}<div class="hvpod">${pod.map(card).join('')}</div>${meT}${sx}${rest?`<div class="hvrest">${rest}</div>`:''}${lg}</div>`
}
// medagliere: per ogni misura chi è primo e dove siamo noi
function hvMed(){
  const T=MET.slice(0,9).map(m=>{const r=rank(m.k);if(r.length<2)return'';const v=i=>r[i].f[m.k][0],p=r.findIndex(a=>a.id===ME),q=p<0?-1:r.findIndex(a=>a.f[m.k][0]===v(p)),pari=q>=0&&r.filter(a=>a.f[m.k][0]===v(p)).length>1,w=q===0?p:0;
    return`<div class="hvm${q===0?' oro':''}"><small>${esc(m.l)}</small><div class="hvwho">${hvLg(r[w].id,1)}<span>${esc(sn(r[w].id))}</span></div><b>${fmt(v(w),m)}</b><em>${p<0?'noi: —':q===0?'siamo primi'+(pari?' a pari merito':''):'noi '+(q+1)+'° su '+r.length+(pari?' a pari merito':'')}</em></div>`}).filter(Boolean);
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
  let k=0,tt;const dk=document.documentElement.dataset.tema==='scuro',col=v=>(dk?[ '#5fd08a','#e3c34a','#f0a050','#f07a6c']:['#2c7a50','#7d6300','#9a520f','#b23a2c'])[v>=8?0:v>=6?1:v>=5?2:3];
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
  if(id==='copertina'){b.innerHTML=hvCop();hvCount(b);return true}
  const V=hvVoci(id);if(V&&V.length){b.innerHTML=hvStage(V);b.closest('.pcmd')?.classList.add('pcvoci');hvTalk(b.querySelector('.hvv'));return true}
  const o=(id==='confronto'||id==='dossier')?null:hvRows(id);if(o&&o.rows.filter(x=>x.v).length>=3){b.innerHTML=hvPodio(o);hvCount(b);hv3d(o.rows);return true}
  if(id==='confronto'||id==='dossier'){const h=hvMed();if(h){b.innerHTML=h;hv3d(null,hvLead());return true}}
  return false
}

// ── il messaggio della slide, scritto dai numeri (mai inventato): va nella card del titolo ──
const hvLv=id=>{const f=forza(id);return f==null?null:1+Math.round(9*f)};
const hvLead=()=>{const c={};MET.forEach(m=>{const r=rank(m.k);if(r.length>1)r.filter(a=>a.f[m.k][0]===r[0].f[m.k][0]).forEach(a=>c[a.id]=(c[a.id]||0)+1)});return c}; // a pari merito vale per tutti i primi
function hvMsg(id){
  const pos=(R,f)=>{const i=R.findIndex(x=>x.me||x.id===ME);return i};
  if(id==='copertina'){const R=IDS.filter(i=>forza(i)!=null).sort((a,b)=>forza(b)-forza(a)),i=R.indexOf(ME),t=F1?null:press()[0];
    return{t:i<0?esc(nm(ME))+': il quadro di oggi':i===0?'Siamo in testa: <b>1° su '+R.length+'</b>'+(t?', ma '+esc(sn(t.id))+' ci pesa di più':''):'Siamo <b>'+(i+1)+'° su '+R.length+'</b>, davanti a noi '+esc(sn(R[i-1]))+(t?(t.id===R[i-1]?', che è anche la minaccia principale':' · minaccia principale '+esc(sn(t.id))):''),k:hvLv(ME)!=null?hvLv(ME)+'':'',s:'/10',d:'Il nostro livello: forza da 1 a 10',p:'forza'}}
  const V=hvVoci(id);if(V&&V.length){const v=V.map(x=>x.v).filter(x=>x!=null);
    return v.length?{t:V.length+' persone giudicano '+esc(sn(ME))+': voto medio <b>'+(v.reduce((a,b)=>a+b,0)/v.length).toLocaleString('it-IT',{maximumFractionDigits:1})+'/10</b>',k:Math.min(...v)+'–'+Math.max(...v),s:'voti',p:'nascosto: parlano gli esperti'}:{t:esc(V[0].t),p:'nascosto: parla l\'esperto'}}
  const o=(id==='confronto'||id==='dossier')?null:hvRows(id);
  if(o&&o.rows.length>=3){const R=o.rows,i=pos(R),r=i<0?0:hvRk(R,i),nn=x=>esc(x.nome||sn(x.id)),P=R.filter(y=>y.v===R[0].v),co=P.filter(y=>!(y.me||y.id===ME)),lst=a=>a.slice(0,2).map(nn).join(' e ')+(a.length>2?' e altri '+(a.length-2):'');
    return{t:r===1?'Siamo <b>primi</b>'+(co.length?' a pari merito con '+lst(co):', davanti a '+nn(R[P.length])):lst(P)+(P.length>1?' in testa a pari merito':' in testa')+(i>=0?', noi <b>'+r+'° su '+R.length+'</b>':''),k:i<0?'':r+'°',s:i<0?'':'su '+R.length,p:'torri = '+(o.t||'classifica')}}
  if(id==='confronto'||id==='dossier'){const c=hvLead(),m=Object.values(c).reduce((a,b)=>a+b,0),best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
    return{t:(c[ME]?'Siamo primi in <b>'+c[ME]+' misure su '+m+'</b>':'Non siamo primi in nessuna delle '+m+' misure')+(best&&best[0]!==ME?' · '+esc(sn(best[0]))+' in '+best[1]:''),k:(c[ME]||0)+'',s:'su '+m,p:'oro = chi è primo in più misure'}}
  const dq=[...(PRF.domande||[]).map(d=>[d.q,d.sez]),...DOMQ].find(d=>d[1]===id);
  return{t:esc(dq?dq[0]:(SEC[id]?SEC[id][2]:'').split('. ')[0]),k:hvLv(ME)!=null?hvLv(ME)+'':'',s:'/10',d:'Il nostro livello: forza da 1 a 10'}
}
// copertina del giro: tre numeri grandi
function hvCop(){const R=IDS.filter(i=>forza(i)!=null).sort((a,b)=>forza(b)-forza(a)),i=R.indexOf(ME),t=F1?null:press()[0],l=hvLv(ME);
  const T=[[l!=null?l:'—','/10','Il nostro livello','forza media sulle misure raccolte'],[i<0?'—':i+1,'° su '+R.length,'Posizione','fra le aziende monitorate'],t?[Math.round(t.v),'/100','Minaccia principale',sn(t.id)]:null].filter(Boolean);
  return`<div class="hvcop"><div class="hvwho">${hvLg(ME,1)}<span>${esc(nm(ME))}</span></div><div class="hvcg">${T.map((x,k)=>`<div class="hvc" style="--d:${(.2+k*.18).toFixed(2)}s"><b${typeof x[0]==='number'?` data-to="${x[0]}"`:''}>${x[0]}</b><small>${esc(x[1])}</small><em>${esc(x[2])}</em><span>${esc(x[3])}</span></div>`).join('')}</div><p class="hvdt">dati al ${new Date(M.aggiornato).toLocaleDateString('it-IT')} · ${IDS.length} aziende · ogni numero ha stato e fonte nelle pagine</p></div>`}
// il plastico segue la slide: torri alte quanto la classifica, oro/argento/bronzo ai primi tre, le altre spente
function hv3d(R,lead){const S=window.P3D;if(!S||typeof p3!=='function')return;const md=['#e7b84a','#b8bcc4','#cf9a6c'];
  let rk={},h={};if(R){const mx=Math.max(...R.map(x=>Math.abs(x.v)),1e-9);R.forEach((x,i)=>{rk[x.id]=hvRk(R,i)-1;h[x.id]=Math.max(.03,x.v/mx)});S.lead=R[0]&&R[0].id}
  else if(lead){const o=Object.entries(lead).sort((a,b)=>b[1]-a[1]),mx=o.length?o[0][1]:1;o.forEach(([id,c],i)=>{rk[id]=o.findIndex(y=>y[1]===c);h[id]=c/mx});S.lead=o[0]&&o[0][0]}
  S.items.forEach(it=>{const r=rk[it.id];if(h[it.id]!=null)it.h=h[it.id];else if(R)it.h=.03;it.c=it.me?'var(--me)':r!=null&&r<3?md[r]:'#c9c2b4'});
  try{p3()}catch(e){}
  document.querySelectorAll('.pcmd .pb[data-id]').forEach(e=>{const r=rk[e.dataset.id];e.classList.toggle('hvoff',!(r!=null&&r<3)&&e.dataset.id!==ME)})}
// ── navigazione: frecce e spazio, «Torna al giro», indice della pagina ──
addEventListener('keydown',e=>{const t=e.target;if(e.metaKey||e.ctrlKey||e.altKey||t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
  if(document.getElementById('hvsto')){if(e.key==='Escape')hvSto.x();else if(e.key==='ArrowRight')hvSto.go(1);else if(e.key==='ArrowLeft')hvSto.go(-1);else return;e.preventDefault();return}
  const pal=document.getElementById('v2pal');if(pal&&!pal.hidden)return;const id=ORD.includes(location.hash.slice(1))?location.hash.slice(1):ORD[0],g=document.querySelectorAll('.pcmd .pcgiro button');
  if(g.length&&!ST.foc){const b={ArrowLeft:g[0],' ':g[1],ArrowRight:g[2]}[e.key];if(b){e.preventDefault();b.click()}return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const i=ORD.indexOf(id)+(e.key==='ArrowRight'?1:-1);if(ORD[i]){e.preventDefault();location.hash=ORD[i]}}});
function hvNav(){const id=location.hash.slice(1)||ORD[0];if(id==='partita')ST.dag='';
  let b=document.getElementById('hvback');if(ST.dag&&SEC[ST.dag]&&id!=='partita'){if(!b){b=document.createElement('a');b.id='hvback';b.href='#partita';b.addEventListener('click',()=>{ST.giro='1';ST.dag=''});document.body.append(b)}b.innerHTML='<b>‹</b> Torna al giro <small>riprende da «'+esc(SEC[ST.dag][0])+'»</small>'}else if(b)b.remove();
  const sec=document.querySelector('main>section');if(!sec||id==='partita'||sec.querySelector('.hvtoc'))return;
  const H=[...sec.querySelectorAll(':scope>.card>h3:first-child,:scope>details.card>summary,:scope>div>.card>h3:first-child')].filter(h=>h.textContent.trim().length>2).slice(0,10);if(H.length<3)return;
  const n=document.createElement('nav');n.className='hvtoc';n.setAttribute('aria-label','In questa pagina');n.innerHTML='<small>In questa pagina</small>'+H.map((h,i)=>`<button type="button" data-i="${i}">${esc([...h.childNodes].map(c=>c.textContent).join(' ').trim().replace(/\s+/g,' ').slice(0,46))}</button>`).join('');
  n.addEventListener('click',e=>{const x=e.target.closest('button');if(x)H[x.dataset.i].closest('.card,details').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})});
  (sec.querySelector(':scope>.spath')||sec.querySelector(':scope>p.lead')||sec.querySelector('.sh')).after(n)}
new MutationObserver(()=>{clearTimeout(hvNav.t);hvNav.t=setTimeout(hvNav,40)}).observe(document.getElementById('main'),{childList:true});
// ── telefono: le stesse slide come storie da sfogliare ──
const hvSto={i:0,t:0,x(){clearTimeout(hvSto.t);document.getElementById('hvsto')?.remove();document.documentElement.classList.remove('hvlock')},
  go(d){const H=window.HVHS||[];hvSto.show(hvSto.i+d<0?0:hvSto.i+d)},
  show(i){const H=window.HVHS||[],o=document.getElementById('hvsto');if(!o)return;if(i>=H.length){hvSto.x();return}hvSto.i=i;clearTimeout(hvSto.t);const id=H[i],ar=NAVA.find(a=>a[2].includes(id)),T=id==='copertina'?'Il quadro':SEC[id][0],dur=hvDur(id);
    o.querySelectorAll('.hvbars i').forEach((b,k)=>{b.className=k<i?'fatto':k===i?'on':'';b.style.setProperty('--t',dur+'ms')});
    o.querySelector('header small').textContent=(id==='copertina'?'Inizio':ar?ar[1]:'')+' · '+(i+1)+' / '+H.length;o.querySelector('header h2').textContent=T;o.querySelector('header p').innerHTML=hvMsg(id).t;
    const g=o.querySelector('.hvgo');g.hidden=id==='copertina';g.href='#'+id;const b=document.createElement('div');b.className='pcsb';b.dataset.sez=id;o.querySelector('.pcsb').replaceWith(b);pslide(b);
    hvSto.t=setTimeout(()=>hvSto.go(1),dur)}};
function hvStorie(){if(document.getElementById('hvsto'))return;const H=window.HVHS||[],o=document.createElement('div');o.id='hvsto';o.setAttribute('role','dialog');o.setAttribute('aria-label','Il riassunto in schede');
  o.innerHTML=`<div class="hvbars">${H.map(()=>'<i></i>').join('')}</div><header><small></small><button class="hvx" type="button" aria-label="Chiudi">×</button><h2></h2><p></p></header><div class="pcsb"></div><a class="hvgo" href="#">Esplora la sezione ›</a><button class="hvtap l" type="button" aria-label="Scheda precedente"></button><button class="hvtap r" type="button" aria-label="Scheda successiva"></button>`;
  document.body.append(o);document.documentElement.classList.add('hvlock');
  o.querySelector('.hvx').onclick=hvSto.x;o.querySelector('.hvtap.l').onclick=()=>hvSto.go(-1);o.querySelector('.hvtap.r').onclick=()=>hvSto.go(1);o.querySelector('.hvgo').addEventListener('click',()=>{ST.dag=(window.HVHS||[])[hvSto.i];hvSto.x()});
  let x0=null;o.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});o.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)hvSto.go(dx<0?1:-1);x0=null});
  hvSto.show(0)}

// ── il tabellone della home cambia a ogni slide: podio e medagliere sul 3D, le altre a turno su tutte le viste ──
function hvKind(id){if(id==='copertina')return'cop';const V=hvVoci(id);if(V&&V.length)return'voci';if(id==='confronto'||id==='dossier')return'med';const o=hvRows(id);return o&&o.rows.length>=3?'podio':'info'}
function hvBoard(B,geo,GL){const H=['copertina',...ORD.filter(x=>!['partita','home','fonti'].includes(x)&&SEC[x])],id=H.includes(ST.hs)?ST.hs:H[0],i=H.indexOf(id),k=hvKind(id),K=B.map(b=>b[0]),D3=K.filter(x=>GL&&(x==='plastico'||x==='campus'));
  // cambio di capitolo (o copertina) = si passa di reparto in reparto
  // copertina = la nostra azienda (o il gruppo) ricostruita in 3D
  if(k==='cop'&&K.includes('azienda'))return'azienda';K.splice(0,K.length,...K.filter(x=>x!=='azienda'));
  if(K.includes('sede')){if(k==='cop')return'sede';const ro=x=>hvRooms().findIndex(r=>r.s.includes(x));if(i>0&&ro(id)!==ro(H[i-1]))return'sede'}
  K.splice(0,K.length,...K.filter(x=>x!=='sede'));
  if(k==='cop')return K[0];if((k==='podio'||k==='med'||k==='voci')&&D3.length)return D3[i%D3.length];const b=K[i%K.length];
  // sulle mappe 2D anche lo zoom gira, solo fra quelli adatti alla portata (zona e paese per un'azienda nazionale, mai il mondo)
  if(b==='mappa'||b==='esagoni'){const zo=ZOPT().map(x=>x[0]).filter(x=>x!=='mondo');ST.pz=zo[Math.floor(i/K.length)%zo.length]}return b}

// i reparti: un capitolo del giro = una stanza; le analisi degli esperti hanno una stanza ciascuna (Sales, Marketing…)
const HVSOLO=['asales','amkt','apov','amarca'];
function hvRooms(){const R=[];ORD.filter(x=>!['partita','home','fonti'].includes(x)&&SEC[x]).forEach(x=>{const a=HVSOLO.includes(x)?SEC[x][0].replace(/^Analisi (di )?/i,'').replace(/:.*/,''):(NAVA.find(q=>q[2].includes(x))||[,''])[1];
  let r=R.find(q=>q.l.toLowerCase()===a.toLowerCase());if(!r)R.push(r={l:a,s:[],c:PAL[R.length%PAL.length],t:/sales|commerc|vista|esperti|marca/i.test(a)?'tav':/marketing|social/i.test(a)?'bill':/mercato|stabil/i.test(a)?'mag':'desk'});r.s.push(x)});return R}

// la nostra azienda in 3D (tabellone «azienda»): il tipo di attività sceglie l'allestimento del lotto.
// Ordine: aziende[].tipo, poi profilo.scena (solo per noi), poi parole chiave in settore e archetipo del profilo; altrimenti fabbrica.
const HVTIPI=['fabbrica','alimentare','vino','rete','digitale','servizi','turismo','energia','concessionaria','carburanti','noleggio'],
  HVKIT=[[/vin[oi]|cantin|agro|oleific|olio/i,'vino'],[/aliment|gdo|bevand|food|dolci|pasta/i,'alimentare'],[/turism|ospital|hotel|ristor|resort/i,'turismo'],[/carburant|benzin|stazion[ei] di servizio|rete carburanti|petrol/i,'carburanti'],[/noleggi|rent\b|car sharing/i,'noleggio'],[/concessionari|dealer|autosalon/i,'concessionaria'],[/energ|utility|regolat|rinnovabil/i,'energia'],
    [/retail|caten|negoz|automotive|mobilit|punti vendita|concession|franchis/i,'rete'],[/consulen|consulting|advisory|agenzi|studi[oa]? (legal|professional|associat|tecnic|commercial|notar)|commercialist|avvocat|notai|revision|contabil|paghe|assicura|broker|banca|bancari|finanziari|formazion|scuol|universit|sanità|clinic|poliambulator|ospedal|odontoiatr|facility|pulizi|vigilanz|recruiting|selezione del personale|servizi (alle imprese|professionali|b2b)/i,'servizi'],
    [/software|saas|digital|e-commerce|d2c/i,'digitale'],[/servizi/i,'servizi']];
function hvTipo(a){const t=(a.tipo||(a.id===ME?PRF.scena:'')||'').toLowerCase();if(HVTIPI.includes(t))return t;
  const s=[t,a.settore,a.descr,a.id===ME||F1?PRF.archetipo:''].filter(Boolean).join(' '),k=HVKIT.find(r=>r[0].test(s));return k?k[1]:'fabbrica'}
function hvScena(){let L=F1?A.filter(a=>a.gruppo==='noi'):A.filter(a=>a.id===ME);if(!L.length)L=A.slice(0,1);
  const g=(k,id)=>{const x=vx(k),v=x&&x[2](id);return typeof v==='number'&&isFinite(v)?v:null};
  return L.slice(0,6).map((a,i)=>{const emp=g('emp',a.id),cty=g('cty',a.id),gam=g('gam',a.id),sedi=g('sedi',a.id),pv=g('pv',a.id),k=hvTipo(a),MOB=['concessionaria','carburanti','noleggio'].includes(k),pt=pv??sedi;
    const s=[emp!=null&&fmt(emp)+' dipendenti',(k==='rete'||k==='servizi')&&sedi!=null&&fmt(sedi)+' sedi',MOB&&pt!=null&&fmt(pt)+' punti',gam!=null&&k!=='rete'&&!MOB&&fmt(gam)+(k==='servizi'?' servizi':' prodotti'),cty!=null&&fmt(cty)+' paesi'].filter(Boolean).slice(0,2).join(' · ');
    return{id:a.id,nome:sn(a.id),k,emp,cty,gam,sedi,pv,s,me:a.id===ME,c:(typeof DVC!=='undefined'&&DVC[a.id])||(a.id===ME?'var(--me)':PAL[(i+1)%PAL.length])}})}
