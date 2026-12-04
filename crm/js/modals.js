/* Forms in modals: booking, moving, cancelling, no-show, checkout, new patient, eligibility, claims, payments, notes, lab. */
const PRESETS=[['clean','Cleaning','D1110',60,'h'],['cleanbw','Cleaning and bitewings','D1110 D0274',60,'h'],['perio','Periodontal maintenance','D4910',60,'h'],['np','New patient exam and X-ray','D0150 D0330',90,'h'],['emg','Emergency exam and X-ray','D0140 D0220',40,'k'],
 ['f1','Filling, 1 surface','D2391',40,'k'],['f2','Filling, 2 surfaces','D2392',60,'k'],['f3','Filling, 3 surfaces','D2393',70,'k'],['rct','Root canal, molar','D3330',70,'k'],['bu','Core buildup','D2950',40,'k'],['exam','Periodic exam','D0120',30,'k'],
 ['prep','Crown prep and 3D scan','D2740',120,'m','prep'],['seat','Crown seat','D2740',60,'m','seat'],['cons','Consultation','D9310',60,'m'],['impl','Implant placement','D6010',90,'m'],['dent','Denture adjustment','D5410',40,'m'],['ng','Night guard','D9944',30,'m']];
const preset=k=>PRESETS.find(p=>p[0]===k)||PRESETS[0];
const presetFor=codes=>{const c=codes.join(' ');return (PRESETS.find(p=>p[2]===c)||PRESETS.find(p=>p[2].split(' ')[0]===codes[0])||PRESETS[5])[0]};
const hdr=(t,s)=>`<button class="x" data-a="mclose">${I.x}</button><div class="mh"><h2>${t}</h2>${s?`<div class="mute" style="margin-top:4px">${s}</div>`:''}</div>`;
const warnBox=(W)=>W.map(w=>`<div class="warn ${w.soft?'':'r'}">${I.alert}<span>${esc(w.t)}</span></div>`).join('');

/* ---------- book or move ---------- */
function apptForm(){
 const mv=M.mode==='move',a=mv?apptById(M.aid):null,pp=M.pid?pat(M.pid):null,ps=preset(M.ps),codes=ps[2].split(' ');
 if(M.pid==='marta'&&mv)return martaMove();
 let h=hdr(mv?'Move appointment':'New appointment',mv?`${pat(a.pid).name} · now ${dayTxt(a.day)}, ${tm(a.start)}`:'');
 h+=`<div class="mb">`;
 if(!mv){
  if(pp)h+=field('Patient',`<div class="pick">${av(pp,'s')}<b class="grow">${pp.name}</b><span class="mute">${pp.phone} · ${planOf(pp.id)}</span>${M.lock?'':`<button class="lnk" data-a="mset" data-k="pid" data-v="">Change</button>`}</div>`+(pp.lead?`<div class="warn r">${I.alert}<span>${pp.name} is not a patient yet. Create the patient first.</span></div>`:''));
  else{const q=(M.q||'').toLowerCase(),L=q.length>1?allPats().filter(p=>p.name.toLowerCase().includes(q)||p.phone.includes(q)).slice(0,6):[];
   h+=field('Patient',mi('q','placeholder="Start typing a name or phone" data-rr autofocus')+`<div class="plist">${L.map(p=>`<button data-a="mset" data-k="pid" data-v="${p.id}">${av(p,'s')}<b>${p.name}</b><span>${p.phone}</span></button>`).join('')}${q.length>1?`<button data-a="np-new" data-v="${esc(M.q)}">${I.uplus}<b>New patient "${esc(M.q)}"</b></button>`:''}</div>`)}
 }
 h+=field('Visit',`<select data-m="ps" data-rr>${PRESETS.map(p=>`<option value="${p[0]}" ${p[0]===M.ps?'selected':''}>${p[1]} · ${p[2]}</option>`).join('')}</select>`);
 h+=`<div class="frow">${field('Tooth',mi('tooth','placeholder="—" data-rr inputmode="numeric"'))}${field('Length',msel('dur',[30,40,50,60,70,80,90,120].map(n=>[n,n+' min']),'data-rr'))}</div>`;
 h+=field('Who',mchips('col',ROOMS.map(r=>[r.id,r.short])));
 h+=field('Day',mchips('day',DAYS.filter(d=>d.date>=4).map(d=>[d.id,d.id===TODAY?'Today':d.d+' '+d.n.split(' ')[1]])));
 const dur=+M.dur,fs=freeStarts(M.day,M.col,dur,mv?M.aid:null);let show=fs.filter(t=>t%30===0||t===M.start);if(M.start!=null&&!show.includes(M.start))show=[M.start,...show].sort((x,y)=>x-y);
 h+=field('Time',show.length?`<div class="chips tms">${show.slice(0,30).map(t=>`<button class="chip ${t===M.start?'on':''}" data-a="mset" data-k="start" data-v="${t}">${tm(t)}</button>`).join('')}</div>`:`<div class="mute">No free time that day for ${dur} minutes.</div>`);
 if(M.start!=null){const W=conflicts({day:M.day,col:M.col,start:M.start,dur,pid:M.pid,skip:mv?M.aid:null});h+=warnBox(W);M._hard=W.some(w=>!w.soft&&w.k!=='twice'&&w.k!=='lunch');if(M._hard)h+=mchk('force','Book anyway','Double-book or book outside the rules')}
 const pid=M.pid||(a&&a.pid);
 if(pid&&!pat(pid).lead){const E=estimate(pid,codes.map(c=>[c,+M.tooth||0]));h+=`<div class="est">${kv('Fee',fmt(sum(E,'fee')))}${kv(`Insurance${eligSt(pid)==='todo'?' (estimate, not checked)':''}`,fmt(sum(E,'ins')))}${kv('<b>Patient pays</b>',`<b>${fmt(sum(E,'you'))}</b>`)}</div>`}
 h+=mchk('conf',mv?'Patient asked for this time':'Patient agreed on the phone','Marks the visit confirmed')+mchk('notify',`Send ${mv?'the new time':'a confirmation'} ${pid&&pat(pid).app?'in the app':'by text'}`,'');
 if(!mv)h+=field('Note for the team',mi('note','placeholder="Optional"'));
 h+=`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn(mv?'appt-move':'appt-save',mv?'Move':'Book',{dis:!pid||pat(pid).lead||M.start==null||(M._hard&&!M.force)})}</div>`;
 return h;
}
function martaMove(){
 let h=hdr('Move Marta\'s filling',`Now ${visitTxt()}. Her visit lives in the app, so only the times the app offers.`)+`<div class="mb">`;
 for(const d of DAYS36)h+=`<div class="slotd"><b>${d.d}, ${d.n}</b><div class="chips">${d.t.map(t=>{const busy=C.appts.some(a=>a.day===d.id&&a.col==='k'&&!['cxl','moved'].includes(a.st)&&a.start<toMin(t)+40&&toMin(t)<a.start+a.dur);const cur=mDay().id===d.id&&mTime()===t;return `<button class="chip ${M.md===d.id&&M.mt===t?'on':''}" data-a="mset2" data-v="${d.id}|${t}" ${busy||cur?'disabled':''}>${t12(t)}${cur?' · now':''}</button>`}).join('')}</div></div>`;
 h+=mchk('notify','Tell her in the app','She sees the new time on her home screen either way');
 return h+`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('m-move','Move',{dis:!M.md})}</div>`;
}
/* ---------- cancel ---------- */
function cancelForm(){
 const a=apptById(M.aid),p=pat(a.pid),hrs=(dayOf(a.day).date-4)*24+(a.start-nowMin())/60,late=hrs<C.set.cancelHrs;
 let h=hdr('Cancel appointment',`${p.name} · ${dayTxt(a.day)}, ${tm(a.start)} · ${apTitle(a)}`)+`<div class="mb">`;
 h+=field('Reason',mchips('reason',[['ill','Illness'],['sched','Schedule conflict'],['cost','Cost'],['better','Feeling better'],['trans','Transportation'],['other','Other']]));
 if(late)h+=`<div class="warn">${I.clock}<span>Less than ${C.set.cancelHrs} hours notice. ${M.reason==='ill'?'Illness is waived by policy.':C.set.lateFee?`Policy fee ${fmt(C.set.nsFee)}.`:''}</span></div>`;
 if(late&&C.set.lateFee&&M.reason!=='ill')h+=mchk('fee',`Charge the ${fmt(C.set.nsFee)} late cancellation fee`,'Added to the patient account');
 h+=mchk('notify',`Send the cancellation ${p.app?'in the app':'by text'}`,'')+mchk('asap','Add to the ASAP list','Offer the next open time')+mchk('offer','Offer the open time right away','Shows matching patients from the ASAP list');
 return h+`</div><div class="mf">${btn('mclose','Keep it',{c:'sec'})}${btn('appt-cancel','Cancel appointment',{c:'red',dis:!M.reason})}</div>`;
}
/* ---------- no-show ---------- */
function noShowForm(){
 const a=apptById(M.aid),p=pat(a.pid),prev=C.appts.filter(x=>x.pid===a.pid&&x.st==='ns'&&x.id!==a.id).length,waive=C.set.waiveFirst&&prev===0;
 let h=hdr('Mark as no-show',`${p.name} · ${tm(a.start)} · ${apTitle(a)}`)+`<div class="mb">`;
 h+=kv('Missed visits this year',prev?prev+' before this one':'This is the first')+kv('Called',C.calls.some(c=>c.pid===a.pid)?'Yes, '+C.calls.filter(c=>c.pid===a.pid).map(c=>c.out).join(', '):'Not yet');
 h+=mchk('text','Text "we missed you" with a link to rebook',fill('missed',{first:first(p.name),time:tm(a.start)}));
 if(C.set.lateFee)h+=mchk('fee',`Charge the ${fmt(C.set.nsFee)} no-show fee`,waive?'First miss this year: the policy waives it':'');
 h+=mchk('rebook','Open the booking form next','');
 return h+`</div><div class="mf">${btn('mclose','Back',{c:'sec'})}${btn('appt-ns','Mark no-show',{c:'red'})}</div>`;
}
/* ---------- fill an open slot ---------- */
function fillForm(){
 const [day,col,start,dur]=M.key.split('|'),s=+start;
 const W=C.wait.map((w,i)=>({...w,i})).filter(w=>w.col===col&&w.st!=='booked');
 const R=col==='h'?recallList().slice(0,4):[];
 let h=hdr(`Open time: ${day===TODAY?'today':dayTxt(day)}, ${tm(s)}`,`${room(col).room} · ${room(col).short} · ${dur} min`)+`<div class="mb">`;
 h+=`<h3>ASAP list</h3>${W.map(w=>{const p=pat(w.pid);return `<div class="pick">${av(p,'s')}<div class="grow"><b>${p.name}</b><div class="mute" style="font-size:12.5px">${w.want} · ${esc(w.pref)}</div></div>${w.st==='offered'?tag('Offer sent','b'):btn('wl-offer','Text the offer',{v:`${w.i}|${M.key}`,c:'sm sec'})}${btn('wl-direct','Book',{v:`${w.i}|${M.key}`,c:'sm'})}</div>`}).join('')||'<div class="mute">Nobody on the ASAP list for this room.</div>'}`;
 if(R.length)h+=`<h3 style="margin-top:16px">Due for a cleaning</h3>${R.map(x=>`<div class="pick">${av(x.p,'s')}<div class="grow"><b>${x.p.name}</b><div class="mute" style="font-size:12.5px">Last cleaning ${x.p.lastHyg}</div></div>${btn('slotp','Book',{v:`${M.key}|${x.p.id}`,c:'sm sec'})}</div>`).join('')}`;
 return h+`</div><div class="mf">${btn('mclose','Close',{c:'sec'})}${btn('slot','Book someone else',{v:`${day}|${col}|${s}`})}</div>`;
}
/* ---------- checkout ---------- */
function checkoutForm(){
 const a=apptById(M.aid),p=pat(a.pid),m=a.pid==='marta';
 const lines=M.lines.filter(l=>l[2]).map(l=>[l[0],l[1]]),E=estimate(a.pid,lines),you=sum(E,'you'),ins=sum(E,'ins'),prevBal=m?0:Math.max(0,balance(a.pid)),due=you+(M.incl?prevBal:0),e=eligSt(a.pid);
 let h=hdr('Check out',`${p.name} · ${apTitle(a)} · ${room(a.col).short}`)+`<div class="mb">`;
 h+=`<h3>Done today</h3><div class="lines">${M.lines.map((l,i)=>`<label class="chk"><input type="checkbox" data-ln="${i}" ${l[2]?'checked':''}><span><b>${l[0]} · ${pName(l[0])}${l[1]?' #'+l[1]:''}</b><em>${fmt(fee(l[0]))}</em></span></label>`).join('')}</div><div class="row" style="gap:8px;margin-top:6px"><select data-m="add"><option value="">Add a procedure…</option>${Object.keys(PROC).map(c=>`<option value="${c}">${c} · ${pName(c)}</option>`).join('')}</select>${btn('co-add','Add',{c:'sm sec'})}</div>`;
 if(e==='todo')h+=`<div class="warn">${I.shield}<span>Insurance not checked yet. The estimate may be off. ${btn('elig','Check now',{v:a.pid,c:'sm sec'})}</span></div>`;
 if(e==='inactive')h+=`<div class="warn r">${I.shield}<span>Coverage ended. The patient pays the full fee.</span></div>`;
 h+=`<div class="est">${E.map(x=>kv(`${x.code}${x.tooth?' #'+x.tooth:''}`,`${fmt(x.fee)}${x.ins?` <span class="mute">− ${fmt(x.ins)} insurance</span>`:''}`)).join('')}${kv('Insurance pays (estimate)',fmt(ins))}${kv('<b>Patient pays today</b>',`<b>${fmt(you)}</b>`)}</div>`;
 if(prevBal)h+=mchk('incl',`Add the previous balance, ${fmt(prevBal)}`,'Collect everything in one payment');
 const methods=[['card',p.card||'Card on file','card'],['tap','Tap card at the desk','card'],['cash','Cash','cash'],['hsa','HSA or FSA card','card']];if(p.app)methods.push(['app',m?'Apple Pay in the app':'Pay in the app','app']);methods.push(['link','Text a pay link','link']);if(due>=300)methods.push(['plan','Monthly plan','cal']);methods.push(['later','Bill later','clock']);
 h+=`<h3 style="margin-top:14px">Payment · ${fmt(due)}</h3>${due>0?mchips('method',methods):'<div class="mute">Nothing to pay today.</div>'}`;
 if(M.method==='cash')h+=field('Cash received',mi('cash',`placeholder="${due}" inputmode="decimal" data-rr`),+M.cash>due?`Change due ${fmt(+M.cash-due)}`:'');
 if(M.method==='plan')h+=`<div class="mute" style="font-size:13px;margin-top:6px">3 monthly payments of ${fmt(Math.ceil(due/3))}, the first one today on ${p.card}.</div>`;
 /* next visit */
 h+=`<h3 style="margin-top:16px">Next visit</h3>`;
 if(m){h+=P.b46?`<div class="mute">Crown prep already booked: ${P.b46.d}, ${P.b46.n}, ${t12(P.b46.t)}.</div>`:`<div class="mute" style="font-size:13px;margin-bottom:6px">Crown prep and 3D scan #30 with Dr. Miller, 60 min. January saves her ${fmt((insCalc(2026).imp.you+insCalc(2026).crown.you)-(insCalc().imp.you+insCalc().crown.you))}.</div>${DAYS46.map(d=>`<div class="slotd"><b>${d.d}, ${d.n}</b><div class="chips">${d.t.map(t=>`<button class="chip ${M.n46===d.id+'|'+t?'on':''}" data-a="mset" data-k="n46" data-v="${d.id}|${t}">${t12(t)}</button>`).join('')}</div></div>`).join('')}<div class="mute" style="font-size:12.5px;margin-top:4px">Or leave it, she can book it in the app.</div>`}
 else{const t=C.tp.find(t=>t.pid===a.pid&&['acc','pres','view'].includes(t.stage));h+=mchips('next',[['book',t?`Book: ${t.title}`:'Book the next visit','cal'],['recall','Recall in 6 months','recall'],['none','Nothing for now','x']])}
 h+=mchk('rcpt',`Send the receipt ${p.app?'in the app':'by text'}`,'');
 const pay=M.method==='cash'&&M.cash&&+M.cash<due;
 return h+`</div><div class="mf">${btn('mclose','Back',{c:'sec'})}${btn('co-done',due>0&&!['link','later','plan'].includes(M.method)?`Take ${fmt(due)} and finish`:'Finish checkout',{c:'ok',dis:(due>0&&!M.method)||pay})}</div>`;
}
/* ---------- new patient ---------- */
function npForm(){
 let h=hdr(M.lead?`New patient: ${M.name}`:'New patient',M.lead?`From ${chName(LEADS[M.lead].src)}`:'')+`<div class="mb">`;
 h+=`<div class="frow">${field('Full name',mi('name','data-rr'))}${field('Date of birth',mi('dob','placeholder="Mar 14, 1992"'))}</div><div class="frow">${field('Mobile',mi('phone','inputmode="tel" data-rr'))}${field('Email',mi('email','inputmode="email"'))}</div>`;
 h+=`<div class="frow">${field('Insurance',msel('plan',PLAN_LIST,'data-rr'))}${PLANS[M.plan]&&PLANS[M.plan].type!=='none'?field('Member ID',mi('member','placeholder="From the card"')):'<div></div>'}</div>`;
 h+=field('Reason for the visit',mi('reason'));
 h+=mchk('forms','Send health history and consent forms','A link by text, about 4 minutes to fill in')+mchk('app','Invite to the Inside Dental app','Confirm visits, chat, see X-rays and pay');
 const dup=allPats().find(p=>M.phone&&p.phone===M.phone&&p.id!==M.lead);if(dup)h+=`<div class="warn r">${I.alert}<span>${dup.name} already has this phone number. Check for a duplicate.</span></div>`;
 return h+`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('np-save','Create patient',{dis:!M.name||!M.phone||!!dup})}</div>`;
}
/* ---------- eligibility ---------- */
function eligForm(){
 const id=M.pid,p=pat(id),pl=planOf(id),PL=PLANS[pl],e=eligSt(id),E=C.elig[id]||{},m=id==='marta';
 let h=hdr('Eligibility and benefits',`${p.name} · ${pl}`)+`<div class="mb">`;
 if(M.busy)return h+`<div class="busy"><i></i>Asking ${PL.payer||'the payer'} through the clearinghouse…</div></div>`;
 if(e==='todo')return h+`<div class="mute">Not checked yet. The check takes a few seconds and shows coverage, what is left this year and frequency limits.</div></div><div class="mf">${btn('mclose','Close',{c:'sec'})}${btn('elig-run','Check now',{v:id})}</div>`;
 if(e==='inactive')return h+`<div class="warn r">${I.alert}<span>Coverage ended on Nov 30, 2026. Northline returned "terminated, no active plan".</span></div>${kv('Member',p.member)}${kv('Last active plan','Northline Dental PPO, retiree group')}</div><div class="mf">${btn('mclose','Close',{c:'sec'})}${fx().kobrien?'':btn('ko-self','Switch to self-pay and text him',{v:id})}</div>`;
 h+=`<div class="row" style="gap:8px;margin-bottom:8px">${tag('Active','g','check')}<span class="mute" style="font-size:12.5px">Checked ${m?'today':E.at||'today'} · ${PL.payer} · payer ID ${PL.pid}</span></div>`;
 h+=kv('Member ID',m?'HD 2093 4417 · group 20417':p.member)+kv('Preventive',`${PL.cov.prev*100}%`)+kv('Basic',`${Math.round(PL.cov.basic*100)}%`)+kv('Major',`${PL.cov.major*100}%${PL.type==='PPO'?' · 12 month waiting period met':''}`);
 h+=kv('Deductible',m?'$50 · met with the Nov 20 claim':`${fmt(PL.ded)} · ${fmt(E.dedLeft||0)} left`)+kv('Annual maximum',PL.max>9999?'No maximum':m?`$1,500 · ${fmt(1500-insCalc().Y[2026].used)} left in 2026 after the filling`:`${fmt(PL.max)} · ${fmt(E.maxLeft)} left`);
 const last=m?'Nov 12':p.lastHyg,ld=parseD(last);let nextOk='';if(ld){const n=new Date(ld);n.setMonth(n.getMonth()+6);nextOk=dLabel(n)}
 h+=kv('Cleanings',`2 a year, 6 months apart · last ${last||'—'}`)+kv('X-rays','Bitewings once a year · panoramic every 5 years');
 const ap=apptsOn(TODAY).concat(DAYS.filter(d=>d.date>4).flatMap(d=>apptsOn(d.id))).find(a=>a.pid===id&&codesOf(a).includes('D1110'));
 if(ap&&ld){const n=new Date(ld);n.setMonth(n.getMonth()+6);const ad=new Date(YEAR,11,dayOf(ap.day).date);if(ad<n){h+=`<div class="warn r">${I.alert}<span>The cleaning on ${dayTxt(ap.day)} is less than 6 months after ${last}. Insurance pays from ${nextOk}. Move it, or tell the patient it is ${fmt(fee('D1110'))} out of pocket.</span></div><div class="acts">${btn('resched','Move to '+nextOk+' or later',{v:ap.id,c:'sm'})}${btn('freq-tell','Text the price, $160',{v:id,c:'sm sec'})}</div>`;}}
 return h+`</div><div class="mf">${btn('mclose','Close',{c:'sec'})}${btn('elig-run','Check again',{v:id,c:'sec'})}</div>`;
}
/* ---------- claim ---------- */
function claimForm(){
 const c=C.claims.find(x=>x.id===M.id),p=pat(c.pid),PL=PLANS[planOf(c.pid)]||PLANS['Harbor Dental PPO'];
 let h=hdr(`Claim ${c.id}`,`${p.name} · ${PL.payer||planOf(c.pid)} · service ${c.date}`)+`<div class="mb"><div class="row" style="gap:8px;margin-bottom:10px">${tag(CLST[c.st],CLTAG[c.st])}${c.st==='den'?`<span class="mute" style="font-size:12.5px">${esc(c.reason)}</span>`:''}</div>`;
 h+=`<table class="tsm"><thead><tr><th>Code</th><th>Procedure</th><th>Tooth</th><th class="r">Fee</th></tr></thead><tbody>${c.lines.map(l=>`<tr><td class="num">${l[0]}</td><td>${pName(l[0])}</td><td>${l[1]?'#'+l[1]:''}</td><td class="r num">${fmt(l[2])}</td></tr>`).join('')}</tbody></table>`;
 h+=`<div class="est">${kv('Billed',fmt(claimBilled(c)))}${kv('Expected from insurance',fmt(c.est||0))}${c.st==='era'?kv('Received',`<b>${fmt(c.eraAmt)}</b>`)+(c.eraAdj?kv('Contractual write-off',fmt(c.eraAdj)):''):''}${c.st==='paid'?kv('Paid',`<b>${fmt(c.paid)}</b>`):''}</div>`;
 const att=c.att||[];
 h+=`<h3 style="margin-top:14px">Attachments</h3>${att.length?att.map(x=>`<div class="pick">${I.doc}<b class="grow">${esc(x)}</b>${tag('Attached','g')}</div>`).join(''):'<div class="mute" style="font-size:13px">None</div>'}`;
 if(c.st==='den'){h+=mchk('pa','Periapical X-ray, tooth 14 · Oct 22','From the patient\'s images')+mchk('nar','Narrative: fractured cusp, crack line visible','Written by Dr. Koval')}
 h+=`<h3 style="margin-top:14px">History</h3><div class="tl sm">${c.hist.map(x=>`<div class="e"><b>${esc(x[1])}</b><div class="w">${x[0]}</div></div>`).join('')||'<div class="mute">Not sent yet.</div>'}</div></div>`;
 const A_={draft:btn('cl-submit',`Submit to ${PL.payer}`,{v:c.id}),sub:btn('cl-status','Check status',{v:c.id,c:'sec'}),acc:btn('cl-status','Check status',{v:c.id,c:'sec'}),era:btn('cl-post','Post payment',{v:c.id}),den:btn('cl-resubmit','Attach and resubmit',{v:c.id,dis:!M.pa}),paid:''}[c.st]||'';
 return h+`<div class="mf">${btn('mclose','Close',{c:'sec'})}${A_}</div>`;
}
/* ---------- payments ---------- */
function payForm(){
 const p=pat(M.pid),b=balance(M.pid);
 let h=hdr('Take a payment',`${p.name} · balance ${fmt(b)}`)+`<div class="mb">`+field('Amount',mi('amt','inputmode="decimal" data-rr'))+field('Method',mchips('method',[['card',p.card||'Card on file','card'],['tap','Tap card','card'],['cash','Cash','cash'],['hsa','HSA or FSA','card'],['check','Check','doc']]))+mchk('rcpt','Send a receipt','');
 return h+`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('pay-save',`Take ${fmt(+M.amt||0)}`,{dis:!(+M.amt>0)||!M.method})}</div>`;
}
function planForm(){
 const t=M.tp?C.tp.find(x=>x.id===M.tp):null,p=pat(M.pid),total=t?tpYou(t):balance(M.pid),down=Math.round(total*(+M.down||0)/100),n=+M.n||6,each=Math.ceil((total-down)/n);
 let h=hdr('Monthly payment plan',`${p.name} · ${t?t.title:'Account balance'} · ${fmt(total)}`)+`<div class="mb">`+field('Months',mchips('n',[[3,'3 months'],[6,'6 months'],[12,'12 months']]))+field('Down payment',mchips('down',[[0,'None'],[20,'20%'],[50,'50%']]))+`<div class="est">${kv('Today',fmt(down))}${kv(`${n} monthly payments`,`<b>${fmt(each)}</b>`)}${kv('Interest','0%, in-house plan')}${kv('Autopay',p.card||'Card on file')}</div>`+mchk('send',`Send the agreement to sign ${p.app?'in the app':'by text'}`,'');
 return h+`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('plan-save','Create plan')}</div>`;
}
function refundForm(){
 const amt=M.pid==='marta'?(refundDue()||0):-balance(M.pid),p=pat(M.pid);
 let h=hdr('Refund',`${p.name}`)+`<div class="mb">${kv('Why',M.pid==='marta'?'Insurance paid for Nov 12 and Nov 20, which she had paid in full':'Credit on the account')}${kv('Amount',`<b>${fmt(amt)}</b>`)}${kv('To',p.card||'Original card')}${kv('Arrives','3 to 5 business days')}${mchk('tell',`Tell ${first(p.name)} ${p.app?'in the app':'by text'}`,'')}</div>`;
 return h+`<div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('refund-save',`Refund ${fmt(amt)}`,{dis:!(amt>0)})}</div>`;
}
/* ---------- clinical note ---------- */
function noteTpl(a){
 const p=pat(a.pid),c=codesOf(a);
 if(a.pid==='marta')return `Tooth 19, occlusal caries in enamel, as on the Nov 12 panoramic.\nAnxious patient: explained each step, topical first, 1 carpule 2% lidocaine with epi 1:100k, buccal infiltration. Waited until numb.\nIsolation with rubber dam. Caries removed, no pulp exposure. Selective etch, bond, composite A2 in 2 increments, cured. Occlusion checked.\nNo complications. Post-op instructions and the "Can I eat after?" answer sent in the app.\nNext: crown prep #30 with Dr. Miller in January.`;
 if(c.includes('D3330'))return `Tooth ${a.tooth}, irreversible pulpitis. 2 carpules 4% articaine. Rubber dam. Access, 3 canals located, cleaned and shaped, irrigated with NaOCl. Obturated with gutta-percha and sealer. Temporary filling.\nNext: buildup and crown with Dr. Miller.`;
 if(c.includes('D2950'))return `Tooth ${a.tooth}, core buildup after root canal. Composite core, post not needed. Ready for crown prep.`;
 if(c.includes('D0120'))return `Periodic exam. Medical history reviewed${(p.alerts||[]).length?': '+p.alerts.join(', '):''}. No new findings. Oral cancer screening negative. Recall in 6 months.`;
 return `Tooth ${a.tooth||'—'}, ${pName(c[0]).toLowerCase()}. Local anesthesia, isolation, caries removed, composite A2 placed and cured. Occlusion checked. No complications.`;
}
function noteForm(){
 const a=apptById(M.aid),n=C.notes[M.aid]||{},p=pat(a.pid);
 let h=hdr('Clinical note',`${p.name} · ${apTitle(a)} · ${dayTxt(a.day)}`)+`<div class="mb">`;
 if(n.signed)return h+`<div class="note">${esc(n.text)}</div><div class="row" style="gap:8px;margin-top:10px">${tag('Signed','g','lock')}<span class="mute" style="font-size:12.5px">${n.by} · ${n.at}. Signed notes are locked; add an addendum instead.</span></div></div><div class="mf">${btn('mclose','Close',{c:'sec'})}</div>`;
 h+=`<div class="chips" style="margin-bottom:8px"><button class="chip" data-a="note-tpl">Fill from template</button></div>`+mta('text','rows="9" class="nta"');
 if((p.alerts||[]).length)h+=`<div class="warn">${I.alert}<span>${p.alerts.map(esc).join(' · ')}</span></div>`;
 return h+`</div><div class="mf">${btn('mclose','Close',{c:'sec'})}${btn('note-save','Save draft',{c:'sec'})}${btn('note-sign','Sign note',{ic:'sign',dis:!M.text})}</div>`;
}
/* ---------- lab prescription ---------- */
function labForm(){
 const l=C.lab.find(x=>x.id===M.id),p=pat(l?l.pid:M.pid);
 let h=hdr('Lab prescription',`${p.name} · crown #${M.tooth}`)+`<div class="mb">`+field('Restoration',mchips('item',[['Zirconia crown','Zirconia'],['Ceramic crown, lithium disilicate','Lithium disilicate'],['Porcelain fused to metal crown','PFM']]))+field('Shade',mchips('shade',[['A1','A1'],['A2','A2'],['A3','A3'],['B1','B1']]))+field('Lab',mchips('lab',[['Brooklyn Dental Lab','Brooklyn Dental Lab · 6 days'],['Hudson Ceramics','Hudson Ceramics · 8 days']]))+mchk('scan','3D scan attached','From the scanner in Room 2')+field('Notes for the lab',mi('note','placeholder="Optional"'));
 return h+`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('lab-save','Save prescription',{c:'sec'})}${btn('lab-savesend','Save and send')}</div>`;
}
/* ---------- other small forms ---------- */
function xrForm(){
 return hdr('AI finding · tooth 14','Marta Ellis · panoramic Nov 12 · confidence 58%')+`<div class="mb"><div class="xr sm"><img src="${img('xray.webp')}" alt="" style="object-fit:cover;object-position:62% 40%;height:220px"><div class="fb y" style="left:56%;top:30%;width:12%;height:28%"><span>#14 · 58%</span></div></div><div class="mute" style="margin-top:12px;line-height:1.55">A small shadow between 14 and 15. It could be early decay in the enamel or overlap of the contacts. Bitewings would tell for sure.</div></div><div class="mf">${btn('mclose','Later',{c:'sec'})}${btn('xr-no','Not decay',{c:'sec'})}${btn('xr-watch','Watch, recheck in 6 months')}</div>`;
}
function closeForm(){
 const ap=apptsOn(TODAY),cx=C.appts.filter(a=>a.day===TODAY&&a.st==='cxl'),ns=ap.filter(a=>apSt(a)==='ns'),done=ap.filter(a=>apSt(a)==='done'),open=ap.filter(a=>!['done','ns'].includes(apSt(a))),dr=C.claims.filter(c=>c.st==='draft'),uns=unsigned();
 let h=hdr('Close the day','Fri, Dec 4')+`<div class="mb">${kv('Visits done',`${done.length} of ${ap.length}`)}${kv('No-shows',ns.length)}${kv('Cancelled',cx.length)}${kv('Production',fmt(done.reduce((s,a)=>s+apFee(a),0)))}${kv('Collected',fmt(collected()))}${payBreak()}`;
 const W=[];if(open.length)W.push({t:`${open.length} visits are not checked out: ${open.slice(0,3).map(a=>pat(a.pid).name).join(', ')}${open.length>3?'…':''}`,soft:1});if(dr.length)W.push({t:`${dr.length} claims are still drafts`,soft:1});if(uns.length)W.push({t:`${uns.length} clinical notes are not signed`,soft:1});
 h+=warnBox(W)+field('Cash in the drawer',mi('cash','inputmode="decimal" placeholder="0"'));
 return h+`</div><div class="mf">${btn('mclose','Not yet',{c:'sec'})}${btn('close-save','Close the day',{ic:'lock'})}</div>`;
}
function editForm(){
 const p=pat(M.pid);
 let h=hdr('Edit patient',p.name)+`<div class="mb">`;
 if(M.pid==='marta')h+=`<div class="warn">${I.app}<span>Marta keeps her contact details and insurance up to date in the app.</span></div>`;
 h+=`<div class="frow">${field('Mobile',mi('phone'))}${field('Email',mi('email'))}</div><div class="frow">${field('Insurance',msel('plan',PLAN_LIST,'data-rr'))}${field('Member ID',mi('member'))}</div>`+field('Medical alerts',mta('alerts','rows="3" placeholder="One per line"'));
 return h+`</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('edit-save','Save')}</div>`;
}
function callForm(){
 const p=pat(M.pid);
 return hdr('Call back',`${p.name} · ${p.phone}`)+`<div class="mb">${field('Outcome',mchips('out',[['reached','Talked'],['vm','Left a voicemail'],['na','No answer']]))}${field('Note',mta('note','rows="3"'))}</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('call-save','Save call',{dis:!M.out})}</div>`;
}
function receiptForm(){
 const id=M.aid,pays=C.pays.filter(x=>x.appt===id||(id==='marta'&&x.pid==='marta')),a=apptById(id),p=pat(a.pid);
 return hdr('Receipt',`${p.name} · ${dayTxt(a.day)}`)+`<div class="mb"><div class="rcpt"><b>Inside Dental</b><div class="mute">145 Front Street, Brooklyn, NY 11201 · (718) 555-0142</div><div style="margin:12px 0">${codesOf(a).map(c=>kv(`${c} ${pName(c)}${a.tooth?' #'+a.tooth:''}`,fmt(fee(c)))).join('')}</div>${pays.map(x=>kv(x.m,fmt(x.amt))).join('')||kv(id==='marta'?'Paid in the app':'Paid','—')}</div></div><div class="mf">${btn('mclose','Close',{c:'sec'})}</div>`;
}
