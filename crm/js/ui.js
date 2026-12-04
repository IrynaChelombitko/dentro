/* Layout, navigation and shared pieces: modal, drawer, popovers, toasts, live alerts. */
const NAV=[['today','today','Today'],['inbox','inbox','Inbox'],['schedule','cal','Schedule'],['patients','users','Patients'],['plans','plan','Treatment plans'],['billing','bill','Insurance & billing'],['recall','recall','Recall & ASAP'],['lab','lab','Lab cases'],['reports','rep','Reports'],['settings','cog','Settings']];
const ROLE_NAV={desk:['today','inbox','schedule','patients','recall','plans','billing','lab','reports','settings'],doc:['today','inbox','schedule','patients','plans','lab','reports','settings'],bill:['today','billing','inbox','patients','plans','schedule','reports','settings']};
function nav(){
 const n=myOpen().length,u=me();
 const it=(v,ic,l,b)=>`<button class="nv ${C.view===v||(v==='patients'&&C.view==='patient')?'on':''}" data-a="go" data-v="${v}">${I[ic]}<span>${l}</span>${b||''}</button>`;
 const badge={inbox:n?`<em>${n}</em>`:'',billing:C.role==='bill'?(billCount()?`<em>${billCount()}</em>`:''):'',lab:labRisk().length?`<em>${labRisk().length}</em>`:'',recall:''};
 let h=`<div class="brand"><i></i><div><b>Inside Dental</b><span>DUMBO, Brooklyn</span></div></div>`;
 h+=ROLE_NAV[C.role].map(v=>{const x=NAV.find(n=>n[0]===v);return it(x[0],x[1],x[2],badge[v])}).join('');
 h+=`<div class="sbh">Today in the clinic</div><div class="team">${ROOMS.map(r=>{const busy=apptsOn(TODAY).some(a=>a.col===r.id&&apSt(a)==='chair');return `<div class="tm1">${sav(r.sk,'xs')}<span>${r.short}</span><span class="dt0 ${busy?'wk':''}" title="${busy?'With a patient':'Free'}"></span></div>`}).join('')}</div>`;
 h+=`<div class="sbh">Demo</div>`+it('flows','flow','Scenarios',`<em class="g">${flowsDone()}/${FLOWS.length}</em>`);
 h+=`<button class="me" data-a="rolemenu" id="meBtn">${sav(ROLE_USER[C.role])}<div><b>${u.name}</b><span>${u.role}</span></div><span class="chev">${I.chev}</span></button>`;
 return h;
}
function topbar(){
 const unread=C.notif.filter(n=>!n.read).length;
 return `<label class="srch">${I.search}<input id="q" placeholder="Search patients, phone, claim or lab case" autocomplete="off" value="${esc(C.q||'')}"></label><div id="sres" class="sres"></div>
 <div class="sp"></div>
 <span class="pill hide" title="Same data as the patient app"><i class="dt"></i>Synced with the app</span>
 <button class="pill" data-a="clockmenu" id="clockBtn">${I.clock}Fri, Dec 4 · ${nowTxt()}</button>
 <button class="ib0" data-a="bell" id="bellBtn" title="Notifications">${I.bell}${unread?`<em>${unread}</em>`:''}</button>
 <button class="btn" data-a="newappt">${I.plus}New appointment</button>`;
}
const VIEWS=()=>({today,inbox,schedule,patients,patient,plans,billing,recall,lab,reports,settings,flows});
function render(){
 readP();
 if(!C.date)C.date=TODAY;
 $('sb').innerHTML=nav();
 const q=$('q'),qf=q&&document.activeElement===q,qv=q?q.value:'';
 $('top').innerHTML=topbar();
 if(qf){const n=$('q');n.focus();n.value=qv;n.setSelectionRange(qv.length,qv.length);searchDrop()}
 const v=$('view'),y=v.scrollTop,same=v.dataset.v===C.view+C.pid+C.ptab;
 v.className='view'+(['inbox','schedule'].includes(C.view)?' np':'');
 const sc=$('cal')&&$('cal').scrollTop,ibs=document.querySelector('.ibs')&&document.querySelector('.ibs').scrollTop;
 v.innerHTML=(VIEWS()[C.view]||today)();
 v.dataset.v=C.view+C.pid+C.ptab;
 if(same)v.scrollTop=y;
 const thr=$('thr');if(thr)thr.scrollTop=thr.scrollHeight;
 const cal=$('cal');if(cal){if(sc!=null&&same)cal.scrollTop=sc;else{const m=document.querySelector('.ap.focus')||document.querySelector('.nowl');cal.scrollTop=m?Math.max(0,parseInt(m.style.top)-180):0}}
 const L=document.querySelector('.ibs');if(L&&ibs!=null&&same)L.scrollTop=ibs;
 guide();
 if(drawerFn)drawer(drawerFn());
 saveC();
}
/* ---------- drawer, modal, popover, toast ---------- */
let drawerFn=null,modalFn=null;
function drawer(html){const d=$('drawer');$('pn').innerHTML=html||'';d.classList.toggle('on',!!html);if(!html)drawerFn=null}
function openDrawer(fn){drawerFn=fn;drawer(fn())}
function modal(html,wide){const m=$('modal');if(!html){m.classList.remove('on');modalFn=null;return}m.querySelector('.md').className='md'+(wide?' wide':'');m.querySelector('.md').innerHTML=html;m.classList.add('on')}
function openModal(fn,wide){modalFn=fn;modal(fn(),wide)}
/* modal forms keep their values in M; inputs carry data-m="key", data-rr re-renders the form */
let M={};
function refreshModal(){if(!modalFn)return;const md=document.querySelector('#modal .md'),y=md.scrollTop,f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.m;modal(modalFn(),md.classList.contains('wide'));const n=document.querySelector('#modal .md');n.scrollTop=y;if(f){const e=n.querySelector(`[data-m="${f}"]`);if(e&&e.tagName!=='SELECT'){e.focus();if(e.setSelectionRange&&e.type==='text'){const l=e.value.length;e.setSelectionRange(l,l)}}}}
const mi=(k,attrs='',type='text')=>`<input type="${type}" data-m="${k}" value="${esc(M[k]!=null?M[k]:'')}" ${attrs}>`;
const mta=(k,attrs='')=>`<textarea data-m="${k}" ${attrs}>${esc(M[k]||'')}</textarea>`;
const msel=(k,opts,attrs='')=>`<select data-m="${k}" ${attrs}>${opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return `<option value="${esc(v)}" ${String(v)===String(M[k])?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
const mchk=(k,l,s,attrs='')=>`<label class="chk"><input type="checkbox" data-m="${k}" ${M[k]?'checked':''} ${attrs}><span><b>${l}</b>${s?`<em>${s}</em>`:''}</span></label>`;
const mchips=(k,opts,rr=true)=>`<div class="chips">${opts.map(o=>`<button class="chip ${String(M[k])===String(o[0])?'on':''}" data-a="mset" data-k="${k}" data-v="${esc(o[0])}">${o[2]?I[o[2]]:''}${o[1]}</button>`).join('')}</div>`;
function pop(anchor,html){const p=$('pop');if(!html){p.classList.remove('on');return}p.innerHTML=html;const r=anchor.getBoundingClientRect();p.classList.add('on');const w=p.offsetWidth;let x=Math.min(r.left,innerWidth-w-12);let y=r.bottom+6;if(y+p.offsetHeight>innerHeight-10)y=Math.max(10,r.top-p.offsetHeight-6);p.style.left=x+'px';p.style.top=y+'px'}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
function popLive(who,t,go,ic){const L=$('live');const d=document.createElement('div');d.className='lv';d.innerHTML=`<span class="ico b">${I[ic||'app']}</span><div class="grow"><b>${esc(who)}</b><div class="mute" style="font-size:12.5px">${t}</div></div>`;d.onclick=()=>{if(go)ACT.goto(go);d.remove()};L.prepend(d);setTimeout(()=>d.remove(),6000)}
/* ---------- little building blocks ---------- */
const tag=(t,c,ic)=>`<span class="tag ${c||''}">${ic?I[ic]:''}${t}</span>`;
const stTag=s=>`<i class="st ${s}">${ST[s]}</i>`;
const av=(p,c,bd)=>{const u=p&&photo(p.id);return `<span class="av ${c||''}">${u?`<img src="${u}" alt="" loading="lazy">`:p.ini}${bd||''}</span>`};
const sav=(k,c,bd)=>av({id:k,ini:STAFF[k].ini},c,bd);
const bdg=(ic,c)=>`<i class="bd ${c||''}">${I[ic]}</i>`;
const kv=(k,v)=>`<div class="kv"><span>${k}</span><span>${v}</span></div>`;
const btn=(a,l,o={})=>`<button class="btn ${o.c||''}" data-a="${a}"${o.v!=null?` data-v="${esc(o.v)}"`:''}${o.i!=null?` data-i="${esc(o.i)}"`:''}${o.dis?' disabled':''}${o.id?` id="${o.id}"`:''}>${o.ic?I[o.ic]:''}${l}</button>`;
const empty=(t,s)=>`<div class="emp">${I.check}<b>${t}</b>${s?`<span>${s}</span>`:''}</div>`;
const chIcon=ch=>({app:'app',text:'msg',web:'web',system:'alert',review:'star',call:'phone',lab:'lab',ins:'shield'}[ch]||'msg');
const chName=ch=>({app:'Patient app',text:'Text',web:'Website',system:'System',review:'Google review',call:'Phone',lab:'Lab',ins:'Insurance'}[ch]||ch);
const seg=(a,cur,opts)=>`<div class="seg">${opts.map(o=>`<button class="${cur===o[0]?'on':''}" data-a="${a}" data-v="${o[0]}">${o[1]}${o[2]!=null?` <i>${o[2]}</i>`:''}</button>`).join('')}</div>`;
const sel=(id,opts,cur,attrs='')=>`<select id="${id}" ${attrs}>${opts.map(o=>Array.isArray(o)?`<option value="${esc(o[0])}" ${String(o[0])===String(cur)?'selected':''}>${esc(o[1])}</option>`:`<option ${o===cur?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
const field=(l,inner,hint)=>`<label class="fld"><span>${l}</span>${inner}${hint?`<em>${hint}</em>`:''}</label>`;
const toggle=(a,on,l,s)=>`<button class="tgl ${on?'on':''}" data-a="${a}"><i></i><div><b>${l}</b>${s?`<span>${s}</span>`:''}</div></button>`;
const val=id=>{const e=$(id);return e?(e.type==='checkbox'?e.checked:e.value):''};
/* ---------- search ---------- */
function searchDrop(){
 const q=(val('q')||'').trim().toLowerCase(),box=$('sres');if(!box)return;C.q=q;
 if(q.length<2){box.classList.remove('on');return}
 const P_=allPats().filter(p=>(p.name+' '+p.phone+' '+(p.email||'')).toLowerCase().includes(q)||p.phone.replace(/\D/g,'').includes(q.replace(/\D/g,'')||'#')).slice(0,6);
 const L_=Object.keys(LEADS).filter(id=>!isPat(id)&&LEADS[id].name.toLowerCase().includes(q)).map(id=>({id,...LEADS[id]}));
 const Cl=C.claims.filter(c=>c.id.includes(q.replace('#',''))||pat(c.pid).name.toLowerCase().includes(q)).slice(0,4);
 const Lb=C.lab.filter(l=>l.id.toLowerCase().includes(q)||pat(l.pid).name.toLowerCase().includes(q)).slice(0,3);
 let h='';
 if(P_.length)h+=`<div class="sh">Patients</div>`+P_.map(p=>{const nv=nextVisit(p.id);return `<button data-a="pat" data-v="${p.id}">${av(p,'s')}<div class="grow"><b>${p.name}</b><span>${p.phone} · ${nv?'next '+nv.txt:'no visit booked'}</span></div>${p.app?tag('App','b'):''}</button>`}).join('');
 if(L_.length)h+=`<div class="sh">Not patients yet</div>`+L_.map(p=>`<button data-a="openmsg" data-v="${{abello:'s-abello',mchen:'s-mchen',lgray:'s-missed'}[p.id]}">${av(p,'s')}<div class="grow"><b>${p.name}</b><span>${p.phone} · ${chName(p.src)}</span></div></button>`).join('');
 if(Cl.length)h+=`<div class="sh">Claims</div>`+Cl.map(c=>`<button data-a="claim" data-v="${c.id}"><span class="ico">${I.shield}</span><div class="grow"><b>${c.id} · ${pat(c.pid).name}</b><span>${c.lines.map(l=>l[0]).join(', ')} · ${fmt(claimBilled(c))}</span></div>${tag(CLST[c.st],CLTAG[c.st])}</button>`).join('');
 if(Lb.length)h+=`<div class="sh">Lab cases</div>`+Lb.map(l=>`<button data-a="labcase" data-v="${l.id}"><span class="ico">${I.lab}</span><div class="grow"><b>${l.id} · ${pat(l.pid).name}</b><span>${l.item} #${l.tooth}</span></div></button>`).join('');
 box.innerHTML=h||`<div class="pad mute">Nothing found for "${esc(q)}"</div>`;box.classList.add('on');
}

/* ---------- mouth map: the whole mouth at a glance, patient's right on the left ---------- */
const ARCH_COL={decay:'#D93A52',crownp:'#D93A52',filled:'#1A9A5A',rct:'#2D63E2',crown:'#C08A1E',fill:'#8695A9',watch:'#E0A43A'};
function arch(S,focus,size,lab){
 /* teeth sit on two arcs; molars take more room than incisors, like in a real mouth */
 const cx=44,rx=33,ryU=35,ryL=32,cyU=43,cyL=51,W=[1.3,1.3,1.3,1,1,.95,.85,.9],R=[4.1,4.1,4.1,3.2,3.2,3,2.6,2.8];
 const tot=2*W.reduce((s,x)=>s+x,0),small=(size||56)<50;let h=small?`<path d="M${cx-rx} ${cyU}A${rx} ${ryU} 0 0 1 ${cx+rx} ${cyU}M${cx-rx} ${cyL}A${rx} ${ryL} 0 0 0 ${cx+rx} ${cyL}" fill="none" stroke="#D5DDE8" stroke-width="6" stroke-linecap="round"/>`:'';
 const pos=i=>{let acc=0;for(let j=0;j<i;j++)acc+=W[j<8?j:15-j];return (acc+W[i<8?i:15-i]/2)/tot};
 for(let n=1;n<=32;n++){const up=n<=16,i=up?n-1:n-17,k=i<8?i:15-i,t=pos(i);let x,y;
  if(up){const a=Math.PI*(1-t);x=cx+rx*Math.cos(a);y=cyU-ryU*Math.sin(a)}else{const a=Math.PI*t;x=cx+rx*Math.cos(a);y=cyL+ryL*Math.sin(a)}
  const st=S[n],f=ARCH_COL[st]||'#CDD6E3',r=small?6.5:R[k];if(small&&(!st||st==='missing'))continue;if(small&&st==='fill'&&n!==+focus)continue;
  h+=st==='missing'?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r-.6}" fill="none" stroke="#A9B5C6" stroke-width="1.1" stroke-dasharray="1.8 1.5"/>`:`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${f}"/>`;
  if(n===+focus&&!small)h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r+3.2}" fill="none" stroke="${ARCH_COL[st]||'#2D63E2'}" stroke-width="1.6"/>`}
 return `<svg class="arch" viewBox="0 0 88 96" width="${size||56}" height="${Math.round((size||56)*96/88)}" aria-hidden="true">${h}</svg>`;
}
const archFor=(pid,focus,size,lab)=>arch(chartOf(pid),focus,size,lab);
/* ---------- the visit path: the same steps the patient sees in the app ---------- */
function visitPath(a){
 const st=apSt(a),idx={unc:0,conf:1,late:1,arr:2,chair:3,done:4,ns:1,cxl:0,moved:0}[st]||0;
 const L=['Booked','Confirmed','Arrived','In chair','Done'];
 if(st==='late')L[2]='Not here yet';if(st==='ns')L[2]='No-show';if(st==='cxl')L[1]='Cancelled';
 return `<div class="vp">${L.map((t,i)=>{const bad=(i===2&&(st==='late'||st==='ns'))||(i===1&&st==='cxl');return `<div class="${bad?'bad':i<idx?'ok':i===idx?'on':''}"><i>${i<idx&&!bad?I.check:''}</i><span>${t}</span></div>`}).join('')}</div>`;
}
