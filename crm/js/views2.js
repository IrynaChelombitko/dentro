/* Patients list and the full patient record. */
const recallDue=p=>{const d=parseD(p.lastHyg);if(!d)return null;const due=new Date(d);due.setMonth(due.getMonth()+6);return due};
const hasHygBooked=pid=>pid==='marta'?!!P.bC||true:C.appts.some(a=>a.pid===pid&&dayOf(a.day).date>=4&&['h'].includes(a.col)&&!['cxl','moved','ns'].includes(a.st)&&apSt(a)!=='done')||pid==='lnovak';
function recallList(){return allPats().filter(p=>p.id!=='marta'&&!p.lead).map(p=>({p,due:recallDue(p)})).filter(x=>x.due&&x.due<=new Date(YEAR,11,18)&&!hasHygBooked(x.p.id)).sort((a,b)=>a.due-b.due)}
function patients(){
 const q=(C.pq||'').toLowerCase();
 let rows=allPats().filter(p=>!q||(p.name+p.phone+(p.email||'')).toLowerCase().includes(q));
 const F={all:()=>true,app:p=>p.app,bal:p=>balance(p.id)>0,new:p=>!!C.newPats.find(n=>n.id===p.id)||p.last==='—',recall:p=>recallList().some(x=>x.p.id===p.id),today:p=>apptsOn(TODAY).some(a=>a.pid===p.id)};
 const cnt=k=>allPats().filter(F[k]).length;rows=rows.filter(F[C.pf]||F.all);
 let h=`<div class="hd"><div class="grow"><h1>Patients</h1><div class="sub">${allPats().length} patients · ${allPats().filter(p=>p.app).length} use the app</div></div>${btn('np-new','New patient',{ic:'uplus'})}</div>`;
 h+=`<div class="row" style="margin-bottom:14px;gap:10px;flex-wrap:wrap">${seg('pf',C.pf,[['all','All',cnt('all')],['today','Today',cnt('today')],['app','App users',cnt('app')],['bal','Balance due',cnt('bal')],['recall','Recall due',cnt('recall')],['new','New',cnt('new')]])}<div class="grow"></div><label class="srch sm">${I.search}<input id="pq" placeholder="Filter by name or phone" value="${esc(C.pq||'')}"></label></div>`;
 h+=`<div class="card"><table><thead><tr><th>Patient</th><th>Phone</th><th>Insurance</th><th>Last visit</th><th>Next visit</th><th class="r">Balance</th><th>Channel</th></tr></thead><tbody>`;
 h+=rows.map(p=>{const nv=nextVisit(p.id),b=balance(p.id),e=eligSt(p.id);return `<tr class="cl" data-a="pat" data-v="${p.id}"><td><div class="row">${av(p,'s')}<b>${p.name}</b>${(p.alerts||[]).length?`<span class="dot r" title="${esc(p.alerts[0])}"></span>`:''}${C.newPats.find(n=>n.id===p.id)?tag('New','g'):''}</div></td><td class="mute num">${p.phone}</td><td>${planOf(p.id)} ${e==='ok'?'<span class="dot g"></span>':e==='todo'?'<span class="dot a"></span>':e==='inactive'?'<span class="dot r"></span>':''}</td><td class="mute">${p.last||'—'}</td><td>${nv?nv.txt:'<span class="soft">Not booked</span>'}</td><td class="r num">${b>0?`<b>${fmt(b)}</b>`:b<0?`<span style="color:var(--green)">${fmt(b)}</span>`:'—'}</td><td>${p.app?tag('App','b'):tag('Text')}</td></tr>`}).join('')||`<tr><td colspan="7"><div class="pad mute">No patients match.</div></td></tr>`;
 return h+`</tbody></table></div>`;
}
/* ---------- patient record ---------- */
function patient(){
 const p=pat(C.pid),m=p.id==='marta';
 if(p.lead){C.view='inbox';return inbox()}
 const nv=nextVisit(p.id),b=balance(p.id);
 const S=chartOf(p.id),teeth=Object.keys(S),e=eligSt(p.id),T=C.tp.filter(t=>t.pid===p.id&&t.stage!=='done'&&t.stage!=='dec');
 let h=`<button class="btn sm sec" data-a="go" data-v="patients" style="margin-bottom:14px">${I.back}Patients</button><div class="phx"><div class="ph">${av(p,'xl')}<div class="grow"><h1>${p.name}</h1><div class="sub">${p.age} · born ${p.dob} · ${p.phone} · patient since ${m?'Nov 12, 2026':p.since}</div><div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">${p.app?tag('Uses the app','b','app'):tag('Texts only')}${(p.alerts||[]).map(a=>tag(a,'r')).join('')}${m?tag('Prefers the app chat'):''}</div></div>
  <button class="mmh" data-a="ptab" data-v="chart" title="Open the tooth chart">${arch(S,m?19:+teeth[0]||0,92,1)}<span>${teeth.length?teeth.length+(teeth.length>1?' teeth':' tooth')+' with work':'No findings'}</span></button>
  <div class="pha">${btn('newappt-p','Book',{v:p.id,ic:'plus'})}<div class="row" style="gap:8px">${btn('callp','Call',{v:p.id,c:'sec',ic:'phone'})}${btn('pmsg','Message',{v:p.id,c:'sec',ic:'msg'})}</div></div></div>
  <div class="facts"><button data-a="ptab" data-v="overview"><span>Next visit</span><b>${nv?nv.txt:'Not booked'}</b><em>${nv?nv.what:(recallList().some(x=>x.p.id===p.id)?'Cleaning is due':'Nothing planned')}</em></button>
  <button data-a="ptab" data-v="ins"><span>Insurance</span><b>${planOf(p.id)}</b><em class="${e==='ok'?'g':e==='todo'?'a':e==='inactive'?'r':''}">${e==='ok'?'Verified':e==='todo'?'Not checked yet':e==='inactive'?'Coverage ended':'Pays out of pocket'}</em></button>
  <button data-a="ptab" data-v="ins"><span>Balance</span><b>${b>0?fmt(b):b<0?fmt(-b)+' credit':'$0'}</b><em class="${b>0?'a':''}">${b>0?'due now':pendingIns(p.id)?fmt(pendingIns(p.id))+' insurance pending':'all settled'}</em></button>
  <button data-a="ptab" data-v="plan"><span>Treatment plan</span><b>${m?fmt(mAfter()?1660:1440)+' of $3,320':T.length?fmt(T.reduce((s,t)=>s+tpTotal(t),0)):'None'}</b><em>${m?'accepted in the app':T.length?T.map(t=>TPS[t.stage]).join(', ').toLowerCase():'healthy at the last exam'}</em></button></div></div>`;
 const tabs=[['overview','Overview'],['chart','Chart'],['xray','X-rays'],['plan','Treatment plan'],['ins','Insurance & billing'],['docs','Forms'],['msgs','Messages']];
 h+=`<div class="tabs">${tabs.map(t=>`<button class="${C.ptab===t[0]?'on':''}" data-a="ptab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>`;
 h+=({overview:pOverview,chart:pChart,xray:pXray,plan:pPlan,ins:pIns,docs:pDocs,msgs:pMsgs}[C.ptab]||pOverview)(p);
 return h;
}
function events(p){
 const E=[];
 if(p.id==='marta'){const ph=mPhase();
  E.push(['app','Nov 12','Signed in from the SMS link','Saw the plan Dr. Koval made after the check-up']);
  E.push(['hot','Nov 12','Watched "What if I wait" to 2 years','Tooth 19: $220 now or $2,700 later']);
  E.push(['','Nov 20','Root canal on tooth 30','Dr. Koval · paid $1,200 by card']);
  if(ph!=='before')E.push(['app','Dec 2','Confirmed the filling in the app','']);
  if(mDay().id!=='d4'||mTime()!=='10:30')E.push(['app','Today','Moved the filling',`to ${visitTxt()}`]);
  (P.asked||[]).forEach(q=>E.push(['app','Today',`Asked "${q}"`,'Got Dr. Koval\'s saved answer']));
  if(P.ins)E.push(['app','Today','Added an insurance card','Harbor Dental PPO']);
  if(P.late)E.push(['hot','Today',`Running ${P.late} min late`,'']);
  if(ph==='checkedin'||ph==='after')E.push(['app','Today','Checked in with "I\'m here"','Room 3']);
  if(ph==='after')E.push(['','Today','Filling on tooth 19 done','Dr. Koval']);
  if(P.b46)E.push(['app','Today','Booked the crown prep',`${P.b46.d}, ${P.b46.n}`]);
 }else{
  if(p.last&&p.last!=='—')E.push(['',p.last,'Last visit','']);
  C.appts.filter(a=>a.pid===p.id&&dayOf(a.day).date<4).forEach(a=>E.push(['',dayOf(a.day).n,apTitle(a),ST[apSt(a)]]));
 }
 C.log.filter(l=>l.pid===p.id).slice().reverse().forEach(l=>E.push([l.app?'app':'',`Today ${l.at}`,l.t,l.who]));
 return E.reverse();
}
function pOverview(p){
 const m=p.id==='marta',nv=nextVisit(p.id),a=nv&&nv.a;
 let h=`<div class="cols"><div><div class="card pad"><div class="row"><h2 class="grow">Next visit</h2>${a?stTag(apSt(a)):''}</div>`;
 if(nv)h+=`<div class="big2">${nv.what}</div><div class="mute" style="margin-top:4px">${nv.txt}${a?` · ${room(a.col).room} · ${room(a.col).short} · ${a.dur} min`:''}</div>${a?`<div style="margin:18px 0 6px;max-width:520px">${visitPath(a)}</div>`:''}<div class="acts">${a?btn('appt','Open appointment',{v:a.id,c:'sm'})+btn('resched','Reschedule',{v:a.id,c:'sm sec'}):''}</div>`;
 else h+=`<div class="mute" style="margin-top:8px">Nothing booked.${recallList().some(x=>x.p.id===p.id)?' Cleaning is due.':''}</div><div class="acts">${btn('newappt-p','Book a visit',{v:p.id,c:'sm'})}</div>`;
 h+=`</div><div class="card pad" style="margin-top:16px"><h2>Activity</h2><div class="tl" style="margin-top:14px">${events(p).map(e=>`<div class="e ${e[0]}"><b>${esc(e[2])}</b>${e[3]?` <span class="mute">· ${esc(e[3])}</span>`:''}<div class="w">${e[1]}${e[0]==='app'?' · in the app':''}</div></div>`).join('')||'<div class="mute">No activity yet.</div>'}</div></div></div>`;
 h+=`<div>`;
 if(m){const ph=mPhase(),c=insCalc(),paid=ph==='after'?1660:1440;h+=`<div class="card pad"><h2>Plan</h2><div class="row" style="align-items:baseline;gap:8px;margin-top:10px"><span class="big num">${fmt(paid)}</span><span class="mute">paid of $3,320</span></div><div class="bar"><i style="width:${paid/3320*100}%"></i></div><div class="mute" style="margin-top:10px;font-size:13px">Accepted in the app on Nov 12. ${P.ins?'Her share after insurance '+fmt(Object.keys(PRICE).reduce((s,k)=>s+c[k].you,0))+'.':'Self-pay so far.'}</div>${btn('ptab','Open plan',{v:'plan',c:'sm sec'})}</div>`}
 else{const T=C.tp.filter(t=>t.pid===p.id&&t.stage!=='done');if(T.length)h+=`<div class="card pad"><h2>Treatment plan</h2>${T.map(t=>`<div class="kv"><span>${t.title}</span><span>${fmt(tpTotal(t))} ${tag(TPS[t.stage],TPT[t.stage])}</span></div>`).join('')}${btn('ptab','Open plan',{v:'plan',c:'sm sec'})}</div>`}
 h+=`<div class="card pad" style="${m||C.tp.some(t=>t.pid===p.id&&t.stage!=='done')?'margin-top:16px':''}"><div class="row"><h2 class="grow">Medical alerts</h2>${btn('pedit','Edit',{v:p.id,c:'sm sec'})}</div><div class="mute" style="margin-top:8px">${(p.alerts||[]).length?p.alerts.map(esc).join('<br>'):'None reported.'}</div><div class="soft" style="font-size:12.5px;margin-top:8px">Health history ${m?'updated in the app on Nov 12':p.forms==='done'?'completed online today':p.forms==='sent'?'sent, not completed yet':'reviewed at the last visit'}.</div></div>`;
 h+=`<div class="card pad" style="margin-top:16px"><h2>Contact</h2>${kv('Phone',p.phone)}${kv('Email',p.email||'—')}${kv('Address',p.addr||'—')}${kv('Prefers',p.app?'App messages':'Text messages')}${kv('Card on file',p.card||'—')}</div>`;
 if(m)h+=`<div class="card pad" style="margin-top:16px"><h2>Care team</h2>${kv('Dentist','Dr. Olivia Koval')}${kv('Crown','Dr. Andrew Miller')}${kv('Hygiene','Sofia Reyes')}</div>`;
 return h+`</div></div>`;
}
/* odontogram in Universal numbering */
function toothSvg(state){
 const f={decay:'#FDE3E7',filled:'#E3F1E9',rct:'#E6EEF7',fill:'#EEF1F4',crown:'#F6EFDF',crownp:'#FDE3E7',watch:'#FBF1DF',missing:'#fff',none:'#fff'}[state]||'#fff',s={decay:'#D93A52',filled:'#1F9D55',rct:'#2F6FB3',fill:'#8A949F',crown:'#B7791F',crownp:'#D93A52',watch:'#E0A43A',missing:'#C9D0D6',none:'#B9C1C9'}[state]||'#B9C1C9';
 return `<svg viewBox="0 0 30 40"><path d="M6 4c-3 0-4.5 2.5-4.5 6 0 3.4 1.6 5 2.2 8.2.8 4.4 1 12.3 3.8 12.3 2.2 0 2-7.2 4-9 1.3-1.2 2.7-1.2 4 0 2 1.8 1.8 9 4 9 2.8 0 3-7.9 3.8-12.3.6-3.2 2.2-4.8 2.2-8.2 0-3.5-1.5-6-4.5-6-2.6 0-3.6 1.4-6 1.4S8.6 4 6 4z" fill="${f}" stroke="${s}" stroke-width="1.4" ${state==='missing'?'stroke-dasharray="2 2"':''}/>${state==='decay'?'<circle cx="15" cy="9" r="3.2" fill="#D93A52"/>':''}${state==='watch'?'<circle cx="15" cy="9" r="3" fill="none" stroke="#E0A43A" stroke-width="1.6"/>':''}${state==='filled'?'<rect x="11" y="6" width="8" height="5" rx="2" fill="#1F9D55"/>':''}${state==='fill'?'<rect x="11" y="6" width="8" height="5" rx="2" fill="#8A949F"/>':''}${state==='rct'?'<path d="M11 14l-3 14M19 14l3 14" stroke="#2F6FB3" stroke-width="2" stroke-linecap="round"/><rect x="7" y="3.5" width="16" height="7" rx="3" fill="#B9C9DB"/>':''}${state==='crown'||state==='crownp'?`<path d="M3 11c0-4 2-6.5 5-6.5 2.4 0 3.4 1.3 7 1.3s4.6-1.3 7-1.3c3 0 5 2.5 5 6.5z" fill="${state==='crown'?'#E9D3A6':'#F7C4CD'}" stroke="${s}" stroke-width="1.2"/>`:''}</svg>`;
}
function chartOf(pid){
 const S={};
 if(pid==='marta'){S[19]=mAfter()?'filled':'decay';S[30]='rct';S[3]='fill';if(C.xr.m14==='watch')S[14]='watch';return S}
 const h=hash(pid);[3,14,19,30,2,15].forEach((t,i)=>{if((h>>i)&1&&i<4)S[t]='fill'});
 for(const t of C.tp.filter(t=>t.pid===pid))for(const [c,tooth] of t.items)if(tooth)S[tooth]=c==='D6010'?'missing':c==='D2740'?(t.stage==='done'?'crown':'crownp'):t.stage==='done'?'filled':'decay';
 for(const a of C.appts.filter(a=>a.pid===pid&&a.tooth)){const s=apSt(a),c=codesOf(a);S[a.tooth]=c.includes('D3330')?(s==='done'?'rct':'decay'):c.includes('D2740')?(s==='done'&&a.kind==='seat'?'crown':'crownp'):c.includes('D2950')?'rct':s==='done'?'filled':'decay'}
 return S;
}
const TNAME=n=>{const L=['','third molar','second molar','first molar','second premolar','first premolar','canine','lateral incisor','central incisor'];const i=n<=16?(n<=8?n:17-n):(n<=24?n-16:33-n);return `${n<=16?'upper':'lower'} ${n<=8||(n>=25)?'right':'left'} ${L[Math.min(8,i)]}`};
function toothInfo(pid,n,st){
 if(pid==='marta'){const T={19:mAfter()?'Composite filling done today, D2391, 1 surface. Cold may feel sharp for a few days.':'Early decay in the enamel, found on the panoramic X-ray on Nov 12. Planned: D2391, 1 surface, 40 min.',30:'Root canal D3330 and core buildup D2950 on Nov 20. Temporary crown. Ceramic crown D2740 with Dr. Miller in January.',3:'Old amalgam filling, margins intact. Nothing to do.',14:'AI flagged a shadow at 58%. Dr. Koval decided to watch it and recheck on the next X-ray.'};return T[n]}
 return {decay:'Planned treatment. See the treatment plan for fees and dates.',filled:'Filling done at Inside Dental.',fill:'Existing filling, margins intact.',rct:'Root canal treated.',crown:'Crown done at Inside Dental.',crownp:'Crown planned or in progress with Dr. Miller.',missing:'Missing tooth. Implant planned.',watch:'Watching, recheck at the next visit.'}[st];
}
function pChart(p){
 const S=chartOf(p.id),st=n=>S[n]||'none';
 const up=Array.from({length:16},(_,i)=>i+1),lo=Array.from({length:16},(_,i)=>32-i);
 const cell=(n,u)=>`<button class="tth ${u?'up':''} ${C.tooth===n?'sel':''}" data-a="tooth" data-v="${n}">${u?`<span class="tn">${n}</span>`:''}${toothSvg(st(n))}${u?'':`<span class="tn">${n}</span>`}</button>`;
 const s=st(C.tooth),info=toothInfo(p.id,C.tooth,s);
 let h=`<div class="cols"><div class="card pad"><div class="row"><h2 class="grow">Tooth chart</h2><span class="mute" style="font-size:12.5px">Universal numbering · patient's right on the left</span></div><div style="margin-top:16px"><div class="odo">${up.map(n=>cell(n,1)).join('')}</div><div style="height:14px"></div><div class="odo">${lo.map(n=>cell(n,0)).join('')}</div></div><div class="legend" style="margin-top:18px"><span><i style="background:#FDE3E7;box-shadow:inset 0 0 0 1.4px #D93A52"></i>Planned</span><span><i style="background:#E3F1E9;box-shadow:inset 0 0 0 1.4px #1F9D55"></i>Done here</span><span><i style="background:#E6EEF7;box-shadow:inset 0 0 0 1.4px #2F6FB3"></i>Root canal</span><span><i style="background:#F6EFDF;box-shadow:inset 0 0 0 1.4px #B7791F"></i>Crown</span><span><i style="background:#FBF1DF;box-shadow:inset 0 0 0 1.4px #E0A43A"></i>Watch</span><span><i style="background:#EEF1F4;box-shadow:inset 0 0 0 1.4px #8A949F"></i>Existing</span></div></div>`;
 h+=`<div class="card pad"><h2>Tooth ${C.tooth}</h2><div class="soft" style="font-size:12.5px;margin-top:2px;text-transform:capitalize">${TNAME(C.tooth)}</div><div class="mute" style="margin-top:10px;line-height:1.55">${info||'Healthy. No findings on the last X-ray.'}</div>`;
 if(p.id==='marta'&&(C.tooth===19||C.tooth===30))h+=`<div class="glass"><img src="${img(C.tooth===19?(mAfter()?'tooth36-filled.webp':'tooth.webp'):'tooth46.webp')}" alt=""></div><div class="soft" style="font-size:12px;margin-top:8px">The same glass tooth Marta sees in the app.</div>`;
 if(C.role==='doc'&&s==='none')h+=`<div class="acts">${btn('addtx','Add to treatment plan',{v:p.id+'|'+C.tooth,c:'sm sec',ic:'plus'})}</div>`;
 return h+`</div></div>`;
}
function pXray(p){
 const W=1396,H=688,box=(x,y,w,hh,c,l)=>`<div class="fb ${c}" style="left:${x/W*100}%;top:${y/H*100}%;width:${w/W*100}%;height:${hh/H*100}%"><span>${l}</span></div>`,m=p.id==='marta';
 const date=m?'Nov 12':p.last&&p.last!=='—'?p.last:'today';
 let h=`<div class="cols"><div class="card pad"><div class="row"><h2 class="grow">Panoramic X-ray · ${date}</h2>${m?btn('ai',`${C.ai?'Hide':'Show'} AI findings`,{c:'sm sec'}):''}</div><div class="xr" style="margin-top:14px"><img src="${img('xray.webp')}" alt="Panoramic X-ray">`;
 if(m&&C.ai)h+=box(905,360,95,120,mAfter()?'w':'r',mAfter()?'#19 filled':'Caries #19 · 91%')+box(395,360,100,190,'b','Root canal #30')+box(385,290,85,100,'w','Restoration #3')+(C.xr.m14==='no'?'':box(850,250,80,95,C.xr.m14==='watch'?'a':'y','#14 · 58%'));
 h+=`<span class="lr l">R</span><span class="lr r">L</span></div><div class="soft" style="font-size:12px;margin-top:10px">${m?'AI marks are a second opinion. The dentist confirms or rejects each one.':'Sample image for the demo.'}</div></div>`;
 if(m){h+=`<div class="card list"><div class="secH"><h2>Findings</h2></div><div class="it"><span class="dot ${mAfter()?'g':'r'}"></span><div class="grow"><div class="t">#19 ${mAfter()?'filled today':'early decay'}</div><div class="s">Enamel only · ${mAfter()?'D2391 done':'filling planned'}</div></div></div><div class="it"><span class="dot b"></span><div class="grow"><div class="t">#30 root canal treated</div><div class="s">Nov 20 · crown in January</div></div></div><div class="it"><span class="dot"></span><div class="grow"><div class="t">#3 old filling</div><div class="s">Margins intact</div></div></div>`;
  h+=`<div class="it"><span class="dot a"></span><div class="grow"><div class="t">#14 possible early decay · 58%</div><div class="s">${C.xr.m14==='watch'?'Watch, recheck in 6 months · Dr. Koval':C.xr.m14==='no'?'Rejected by Dr. Koval':'AI finding, not reviewed yet'}</div></div>${C.xr.m14?'':btn('xrfind','Review',{v:'marta',c:'sm sec'})}</div>`;
  h+=`<div class="it"><span class="dot g"></span><div class="grow"><div class="t">Bone level normal</div><div class="s">No periapical lesions</div></div></div><div class="pad" style="padding-top:6px">${tag('Shared with the patient in the app','b','app')}</div></div></div>`}
 else{const S=chartOf(p.id);h+=`<div class="card list"><div class="secH"><h2>Findings</h2></div>${Object.keys(S).map(n=>`<div class="it"><span class="dot ${S[n]==='decay'||S[n]==='crownp'?'r':S[n]==='filled'?'g':S[n]==='rct'?'b':''}"></span><div class="grow"><div class="t">#${n} ${toothInfo(p.id,+n,S[n]).replace(/\.$/,'').toLowerCase()}</div></div></div>`).join('')||'<div class="pad mute">No findings.</div>'}<div class="pad" style="padding-top:6px">${btn('xr-share','Share with the patient',{v:p.id,c:'sm sec'})}</div></div></div>`}
 return h;
}
/* treatment plan */
const TPS={pres:'Presented',view:'Opened',acc:'Accepted',sched:'Scheduled',done:'Completed',dec:'Declined'};
const TPT={pres:'',view:'b',acc:'a',sched:'b',done:'g',dec:'r'};
const tpTotal=t=>t.items.reduce((s,[c])=>s+fee(c),0);
const tpYou=t=>sum(estimate(t.pid,t.items),'you');
function pPlan(p){
 if(p.id==='marta')return martaPlan();
 const T=C.tp.filter(t=>t.pid===p.id);
 let h='';
 if(!T.length)h+=`<div class="card pad">${empty('No treatment planned','Healthy at the last exam.')}${C.role==='doc'?`<div class="acts" style="justify-content:center">${btn('ptab','Add from the chart',{v:'chart',c:'sm sec'})}</div>`:''}</div>`;
 for(const t of T){const E=estimate(p.id,t.items);
  h+=`<div class="card" style="margin-bottom:16px"><div class="secH"><h2>${t.title}</h2>${tag(TPS[t.stage],TPT[t.stage])}${t.fin?tag('Monthly plan','g'):''}</div><table><thead><tr><th>Code</th><th>Procedure</th><th>Tooth</th><th class="r">Fee</th><th class="r">Insurance</th><th class="r">Patient</th></tr></thead><tbody>${E.map(e=>`<tr><td class="num">${e.code}</td><td>${pName(e.code)}</td><td>${e.tooth?'#'+e.tooth:''}</td><td class="r num">${fmt(e.fee)}</td><td class="r num mute">${fmt(e.ins)}</td><td class="r num"><b>${fmt(e.you)}</b></td></tr>`).join('')}<tr><td colspan="3"><b>Total</b></td><td class="r num"><b>${fmt(sum(E,'fee'))}</b></td><td class="r num mute">${fmt(sum(E,'ins'))}</td><td class="r num"><b>${fmt(sum(E,'you'))}</b></td></tr></tbody></table>`;
  h+=`<div class="pad" style="padding-top:12px"><div class="mute" style="font-size:13px">${t.sig.join(' · ')}${t.reason?' · '+esc(t.reason):''}${t.fin?` · ${t.fin.n} payments of ${fmt(t.fin.each)}`:''}</div><div class="acts">${tpActions(t)}</div></div></div>`}
 return h;
}
function tpActions(t){
 const s=t.stage,p=pat(t.pid);
 if(s==='pres'||s==='view')return btn('tp-present',p.app?'Send again in the app':'Send the plan by text',{v:t.id,c:'sm'})+btn('tp-accept','Mark accepted',{v:t.id,c:'sm sec'})+btn('tp-fin','Offer monthly payments',{v:t.id,c:'sm sec'})+btn('tp-decline','Declined',{v:t.id,c:'sm sec'});
 if(s==='acc')return btn('tp-book','Book',{v:t.id,c:'sm'})+(t.fin?'':btn('tp-fin','Offer monthly payments',{v:t.id,c:'sm sec'}));
 if(s==='dec')return btn('tp-reopen','Present again',{v:t.id,c:'sm sec'});
 if(s==='new')return btn('tp-present','Present to the patient',{v:t.id,c:'sm'});
 return '';
}
function martaPlan(){
 const c=insCalc(),ins=!!P.ins,A_=mAfter();
 const rows=[['Nov 12','D0150','Comprehensive exam','',95,'c12',1],['Nov 12','D0330','Panoramic X-ray','',145,'c12',1],['Nov 20','D3330','Root canal, molar','30',1050,'r20',1],['Nov 20','D2950','Core buildup','30',150,'r20',1],
  [A_?'Today':mDay().n,'D2391','Filling, 1 surface','19',220,'f36',A_?1:2],[P.b46?`${P.b46.n}`:'January','D2740','Crown prep and 3D scan','30',700,'imp',P.b46?2:0],['January','D2740','Ceramic crown fitted','30',800,'crown',0],[P.bC?P.bC.n:'February','D1110','Cleaning, adult','',160,'clean',P.bC?2:0]];
 const share=(k,f)=>{if(!ins)return f;const g=c[k];return Math.round(g.you*f/g.p)};
 const stx=s=>s===1?tag('Done','g'):s===2?tag('Scheduled','b'):tag('Not booked','a');
 let tf=0,tp=0;
 let h=`<div class="card"><div class="secH"><h2>Treatment plan</h2>${tag('Accepted in the app · Nov 12','g','check')}${btn('m-planpdf','Send PDF in the app',{c:'sm sec'})}</div><table><thead><tr><th>When</th><th>Code</th><th>Procedure</th><th>Tooth</th><th class="r">Fee</th><th class="r">${ins?'Insurance':''}</th><th class="r">Patient</th><th>Status</th></tr></thead><tbody>`;
 h+=rows.map(r=>{const pt=share(r[5],r[4]);tf+=r[4];tp+=pt;return `<tr><td class="mute">${r[0]}</td><td class="num">${r[1]}</td><td>${r[2]}</td><td>${r[3]?'#'+r[3]:''}</td><td class="r num">${fmt(r[4])}</td><td class="r num mute">${ins?fmt(r[4]-pt):''}</td><td class="r num"><b>${fmt(pt)}</b></td><td>${stx(r[6])}</td></tr>`}).join('');
 h+=`<tr><td colspan="4"><b>Total</b></td><td class="r num"><b>${fmt(tf)}</b></td><td class="r num mute">${ins?fmt(tf-tp):''}</td><td class="r num"><b>${fmt(tp)}</b></td><td></td></tr></tbody></table></div>`;
 if(ins){const a=insCalc(2026);h+=`<div class="card pad" style="margin-top:16px"><div class="row"><span class="ico g">$</span><div class="grow"><b>Crown in January saves her ${fmt((a.imp.you+a.crown.you)-(c.imp.you+c.crown.you))}</b><div class="mute" style="font-size:13px">2026 benefits are nearly used. The app already explains this to her.</div></div>${C.pred?tag(C.pred.st==='ok'?'Pre-authorization approved':'Pre-authorization sent',C.pred.st==='ok'?'g':'b'):btn('pred','Send pre-authorization',{c:'sm sec'})}</div></div>`}
 return h;
}
function pIns(p){
 const m=p.id==='marta',pl=planOf(p.id),e=eligSt(p.id),E=C.elig[p.id]||{},PL=PLANS[pl];
 let h=`<div class="cols"><div>`;
 if(PL.type==='none'){h+=`<div class="card pad"><div class="row"><h2 class="grow">No insurance on file</h2>${btn('pedit','Add insurance',{v:p.id,c:'sm sec'})}</div><div class="mute" style="margin-top:8px;line-height:1.55">${m?'Marta pays herself so far: $1,440 for Nov 12 and Nov 20. When she scans her card in the app it shows up here and in the inbox.':'Self-pay patient. Fees from the practice fee schedule. Monthly payment plans are available for anything over $500.'}</div></div>`}
 else{h+=`<div class="card pad"><div class="row"><h2 class="grow">${pl}</h2>${e==='ok'?tag('Eligibility verified','g','check'):e==='inactive'?tag('Coverage ended','r'):btn('elig','Check eligibility',{v:p.id,c:'sm'})}</div>${kv('Member',`${p.name} · ${m?'HD 2093 4417':p.member}`)}${kv('Payer',`${PL.payer} · payer ID ${PL.pid}`)}${kv('Coverage',`Preventive ${PL.cov.prev*100}% · basic ${Math.round(PL.cov.basic*100)}% · major ${PL.cov.major*100}%`)}${kv('Deductible',m?(e==='ok'?'$50 · met on the Nov 20 claim':'$50'):`${fmt(PL.ded)}${E.dedLeft!=null?` · ${fmt(E.dedLeft)} left`:''}`)}${kv('Annual maximum',PL.max>9999?'No maximum, HMO':m?(e==='ok'?`${fmt(insCalc().Y[2026].used)} of $1,500 used in 2026`:'$1,500'):`${fmt(PL.max)}${E.maxLeft!=null?` · ${fmt(E.maxLeft)} left`:''}`)}${kv('Checked',e==='ok'?(m?'Today':E.at||'Today'):e==='inactive'?'Today · inactive since Nov 30':'Not yet')}${m?kv('Source','Card scanned in the app'):''}<div class="acts">${e==='ok'?btn('elig','Benefits detail',{v:p.id,c:'sm sec'}):''}</div></div>`}
 const cl=C.claims.filter(c=>c.pid===p.id);
 h+=`<div class="card" style="margin-top:16px"><div class="secH"><h2>Claims</h2></div>${cl.length?`<table><thead><tr><th>Claim</th><th>Date</th><th>Codes</th><th class="r">Billed</th><th class="r">Insurance</th><th>Status</th></tr></thead><tbody>${cl.map(c=>`<tr class="cl" data-a="claim" data-v="${c.id}"><td class="num">${c.id}</td><td class="mute">${c.date}</td><td>${c.lines.map(l=>l[0]+(l[1]?' #'+l[1]:'')).join(', ')}</td><td class="r num">${fmt(claimBilled(c))}</td><td class="r num">${fmt(c.paid||c.est||0)}</td><td>${tag(CLST[c.st],CLTAG[c.st])}</td></tr>`).join('')}</tbody></table>`:`<div class="pad mute">No claims.</div>`}</div></div>`;
 h+=ledgerCard(p)+`</div>`;
 return h;
}
function ledgerCard(p){
 const L=ledger(p.id);let bal=0;const pend=pendingIns(p.id);
 const rows=L.map(r=>{bal+=r.amt;return `<div class="kv"><span>${r.d} · ${esc(r.t)}</span><span class="num" style="white-space:nowrap;${r.amt<0?'color:var(--green)':''}">${r.amt<0?'−'+fmt(-r.amt):fmt(r.amt)}</span></div>`}).join('');
 let refund=0;if(p.id==='marta'&&P.ins&&!C.refund)refund=refundDue()||0;
 const credit=bal<0;
 return `<div class="card pad"><h2>Account</h2><div style="margin-top:8px">${rows||'<div class="mute">No charges yet.</div>'}</div><div class="row" style="margin-top:12px"><b class="grow">${credit?'Credit':'Balance'}</b><b class="num" style="color:${credit?'var(--green)':'inherit'}">${fmt(Math.abs(bal))}</b></div>${pend?`<div class="mute" style="font-size:12.5px;margin-top:4px">Insurance still expected: ${fmt(pend)}${p.id==='marta'?'. Goes back to her card as a refund once paid.':''}</div>`:''}
 <div class="acts">${bal>0?btn('payment','Take payment',{v:p.id,c:'sm'})+btn('paylink','Text a pay link',{v:p.id,c:'sm sec'})+(bal>=300?btn('payplan','Payment plan',{v:p.id,c:'sm sec'}):''):''}${credit||refund?btn('refund','Refund '+fmt(refund||-bal),{v:p.id,c:'sm'}):''}${p.id==='marta'&&C.refund?tag('Refund '+fmt(C.refund.amt)+' sent '+C.refund.at,'g','check'):''}</div></div>`;
}
function pDocs(p){
 const m=p.id==='marta',f=m?'done':p.forms||'done';
 const D=[['Health history',f==='done'?(m?'Updated in the app · Nov 12':p.forms?'Completed online · today':'Reviewed · '+(p.last||'')):'Sent · waiting',f==='done'?'g':'a'],['Privacy notice (HIPAA)',f==='done'?'Signed':'Sent','g'],['Financial policy',f==='done'?'Signed':'Sent','g']];
 if(m)D.push(['Consent: root canal #30','Signed in the app · Nov 20','g'],['Consent: filling #19',mPhase()==='before'?'Sent in the app':'Signed in the app · Dec 2',mPhase()==='before'?'a':'g'],['Treatment plan','Accepted in the app · Nov 12','g']);
 C.tp.filter(t=>t.pid===p.id&&t.stage!=='pres').forEach(t=>D.push([`Treatment plan: ${t.title}`,TPS[t.stage],TPT[t.stage]||'']));
 const pays=C.pays.filter(x=>x.pid===p.id);pays.forEach(x=>D.push([`Receipt ${fmt(x.amt)}`,`${x.m} · ${x.at}`,'']));
 return `<div class="card"><div class="secH"><h2>Forms and documents</h2>${f!=='done'?btn('np-resend','Resend forms',{v:p.id,c:'sm sec'}):''}</div><table><tbody>${D.map(d=>`<tr><td><div class="row"><span class="ico">${I.doc}</span><b>${d[0]}</b></div></td><td class="mute">${d[1]}</td><td class="r">${d[2]?tag(d[2]==='g'?'Done':d[2]==='a'?'Waiting':'',d[2]):''}</td></tr>`).join('')}</tbody></table></div>`;
}
function pMsgs(p){
 const m=p.id==='marta';
 return `<div class="card" style="display:flex;flex-direction:column;height:calc(100vh - 300px);min-height:420px"><div class="ibm" id="thr">${m?martaThread():thread(p.id)}</div>${composer({id:'pmsg:'+p.id,pid:p.id,ch:p.app?'app':'text'})}</div>`;
}
