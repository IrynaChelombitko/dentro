/* Today (front desk, dentist, billing), Schedule and the appointment panel. */
const collected=day=>C.pays.filter(x=>x.day===(day||TODAY)&&x.amt>0).reduce((s,x)=>s+x.amt,0);
const labRisk=()=>C.lab.filter(l=>['sent','prod'].includes(l.st)&&l.seat&&dayOf(l.seat).date-4<=4&&!(fx().lab2&&fx().lab2!=='asked'&&l.id==='L-203'));
const billCount=()=>C.claims.filter(c=>['draft','era','den'].includes(c.st)).length+apptsOn(TODAY).filter(a=>eligSt(a.pid)==='todo').length+(refundDue()>0&&!C.refund?1:0);
const refundDue=()=>{if(!P.ins)return 0;const paid=C.claims.filter(c=>c.pid==='marta'&&['#51807','#51842'].includes(c.id)&&c.st==='paid');return paid.length===2?paid.reduce((s,c)=>s+(c.paid||0),0):0};
const unsigned=()=>apptsOn(TODAY).filter(a=>a.col==='k'&&apSt(a)==='done'&&!(C.notes[a.id]&&C.notes[a.id].signed));
function hello(){const n=nowMin();return n<12*60?'Good morning':n<17*60?'Good afternoon':'Good evening'}
function today(){return C.role==='doc'?todayDoc():C.role==='bill'?todayBill():todayDesk()}
function apRow(a,right){const p=pat(a.pid),s=apSt(a);return `<button class="it" data-a="appt" data-v="${a.id}"><span class="tm0">${tm(a.start)}</span>${av(p,'s')}<div class="grow"><div class="t">${p.name}${a.pid==='marta'?' '+tag('App','b'):''}</div><div class="s">${apTitle(a)} · ${room(a.col).short}</div></div>${right||stTag(s)}</button>`}
/* what the desk should know before a patient walks in */
function readiness(a){
 const p=pat(a.pid),st=apSt(a),e=eligSt(a.pid),b=a.pid==='marta'?0:balance(a.pid),R=[];
 R.push(st==='late'?['Not here yet','r','clock']:st==='unc'?['Unconfirmed','a','clock']:['Confirmed','g','check']);
 R.push(e==='ok'?['Insurance checked','g','shield']:e==='todo'?['Insurance to check','a','shield']:e==='inactive'?['Coverage ended','r','shield']:['Self-pay','','card']);
 if(p.forms==='sent')R.push(['Forms not back','a','doc']);
 if(b>0)R.push([fmt(b)+' due','a','cash']);
 (p.alerts||[]).slice(0,1).forEach(x=>R.push([x,'r','alert']));
 return R;
}
function nextArrivals(){
 const n=nowMin(),L=apptsOn(TODAY).filter(a=>['unc','conf','late'].includes(apSt(a))&&a.start+a.dur>n).slice(0,4);
 return `<div class="card"><div class="secH"><h2>Next to arrive</h2><span class="mute" style="font-size:12.5px">ready or not</span></div>${L.map(a=>{const p=pat(a.pid),R=readiness(a),ok=R.every(r=>r[1]==='g'||r[1]==='');
  return `<button class="arr" data-a="appt" data-v="${a.id}">${av(p,'m')}<div class="grow"><div class="row" style="gap:8px"><b>${p.name}</b>${ok?`<span class="rdy">${I.check}Ready</span>`:''}<span class="grow"></span><span class="tmr">${tm(a.start)}</span></div><div class="s">${apTitle(a)} · ${room(a.col).room}</div><div class="chk3">${R.map(r=>`<span class="${r[1]}">${I[r[2]]}${esc(r[0])}</span>`).join('')}</div></div></button>`}).join('')||`<div class="pad">${empty('Nobody else today')}</div>`}</div>`;
}
/* the whole day on one strip: three rooms, every visit, and where "now" is */
function dayRibbon(only){
 const ap=apptsOn(TODAY).filter(a=>!only||a.col===only),S0=HOURS.open,E0=HOURS.close,T=E0-S0,n=nowMin(),pc=t=>((t-S0)/T*100).toFixed(2);
 const done=ap.filter(a=>apSt(a)==='done').length,chair=ap.filter(a=>apSt(a)==='chair').length,wait=ap.filter(a=>apSt(a)==='arr').length;
 let h=`<div class="card rib"><div class="ribh"><h2>${only?'My day':'The day'}</h2><span class="ribs"><b>${done}</b> done</span><span class="ribs"><b>${chair}</b> in the chair</span>${wait?`<span class="ribs w"><b>${wait}</b> waiting</span>`:''}<span class="ribs"><b>${ap.length-done-chair-wait}</b> to come</span><span class="grow"></span><span class="mute" style="font-size:12.5px">Click a visit to open it</span></div><div class="ribb"><div class="ribax"><div></div><div class="ax">${Array.from({length:12},(_,i)=>`<span style="left:${(i*60/T*100).toFixed(2)}%${Math.abs(S0+i*60-n)<40?';opacity:0':''}">${t12((8+i)+':00').replace(':00','').replace(' ','')}</span>`).join('')}</div></div>`;
 for(const r of ROOMS.filter(r=>!only||r.id===only)){
  const L=ap.filter(a=>a.col===r.id),lunch=!(r.id==='k');
  h+=`<div class="lane"><div class="lwho">${sav(r.sk,'s')}<div><b>${r.short}</b><span>${r.room}</span></div></div><div class="trk">${Array.from({length:11},(_,i)=>`<i class="hr" style="left:${(i*60/T*100).toFixed(2)}%"></i>`).join('')}${lunch?`<i class="ln" style="left:${pc(HOURS.lunch[0])}%;width:${(60/T*100).toFixed(2)}%"></i>`:''}`;
  if(r.id==='k'){for(const s0 of (APP_SLOTS[TODAY]||[])){const st=toMin(s0);if(!L.some(a=>a.start<st+40&&st<a.start+a.dur)&&st>=n)h+=`<button class="rb free" data-a="slot" data-v="${TODAY}|k|${st}" style="left:${pc(st)}%;width:${(40/T*100).toFixed(2)}%" title="Open in the app · ${t12(s0)}">${I.app}</button>`}
   if(!L.some(a=>a.start<13*60+20&&12*60+30<a.start+a.dur)&&n<13*60)h+=`<button class="rb free emg" data-a="slot" data-v="${TODAY}|k|${12*60+30}" style="left:${pc(12*60+30)}%;width:${(50/T*100).toFixed(2)}%" title="Emergency slot · 12:30 PM">${I.plus}</button>`}
  for(const a of L){const p=pat(a.pid),st=apSt(a);h+=`<button class="rb ${a.dur<90?'v':''} ${apType(a)} s-${st} ${a.pid==='marta'?'me':''}" data-a="appt" data-v="${a.id}" style="left:${pc(a.start)}%;width:calc(${(a.dur/T*100).toFixed(2)}% - 3px)" title="${esc(p.name)} · ${tm(a.start)} · ${esc(apTitle(a))} · ${ST[st]}">${a.dur>=30?av(p,'xs'):''}<span class="rbn"><b>${a.dur<30?p.ini:first(p.name)}</b><i>${tm(a.start).replace(/\s?[AP]M/,'')}</i></span></button>`}
  h+=`</div></div>`;
 }
 if(n>=S0&&n<=E0)h+=`<div class="ribnow" style="--x:${pc(n)}"><i>${nowTxt()}</i></div>`;
 return h+`</div></div>`;
}
/* a small game for the whole team: five habits make a "clean day", the glass tooth shines as they fill up */
function dayGoals(){
 const ap=apptsOn(TODAY),live=ap.filter(a=>apSt(a)!=='ns'),ins=ap.filter(a=>eligSt(a.pid)!=='self'),all=inboxItems(),k=ap.filter(a=>a.col==='k');
 return [['Everyone confirmed',ap.filter(a=>!['unc','late'].includes(apSt(a))).length,ap.length,'check'],
  ['Insurance checked',ins.filter(a=>eligSt(a.pid)!=='todo').length,ins.length,'shield'],
  ['Requests answered',all.filter(x=>x.isDone).length,all.length,'inbox'],
  ['Visits checked out',live.filter(a=>apSt(a)==='done').length,live.length,'card'],
  ['Notes signed',k.filter(a=>C.notes[a.id]&&C.notes[a.id].signed).length,k.length,'sign']];
}
function cleanDay(){
 const G=dayGoals(),pct=Math.round(G.reduce((s,g)=>s+(g[2]?g[1]/g[2]:0),0)/G.length*100),n=G.filter(g=>g[2]&&g[1]>=g[2]).length,full=n===G.length;
 if(C.gd!=null&&n>C.gd){const g=G.filter(x=>x[2]&&x[1]>=x[2]).pop();setTimeout(()=>popLive('Clean day',`${g[0]} · ${n} of 5 habits done`,null,'star'),300)}C.gd=n;
 return `<div class="card cday ${full?'full':''}"><div class="tooth" style="--p:${pct}"><img src="${img('tooth36-filled.webp')}" alt="" style="filter:saturate(${(.25+pct/100*.9).toFixed(2)}) brightness(${(.96+pct/100*.08).toFixed(2)})">${full?'<i class="spk s1"></i><i class="spk s2"></i><i class="spk s3"></i>':''}</div><div class="grow"><div class="row" style="gap:8px"><h2 class="grow">${full?'Clean day!':'Clean day'}</h2><span class="strk" title="Days in a row with all five habits done">${I.star}${full?5:4} days in a row</span></div><div class="mute" style="font-size:12.5px;margin-top:2px">${full?'All five habits done. The tooth shines for the whole team.':`${pct}% polished · ${n} of 5 habits done today`}</div><div class="hab">${G.map(g=>{const ok=g[2]&&g[1]>=g[2];return `<span class="${ok?'ok':''}" title="${g[0]}: ${g[1]} of ${g[2]}"><i style="--q:${g[2]?Math.round(g[1]/g[2]*100):0}">${ok?I.check:I[g[3]]}</i>${g[0].split(' ').slice(-1)[0]==='confirmed'?'Confirmed':g[0].split(' ')[0]}<em>${g[1]}/${g[2]}</em></span>`}).join('')}</div></div></div>`;
}
function todayDesk(){
 const ap=apptsOn(TODAY),act=ap.filter(a=>!['ns'].includes(apSt(a))),prod=act.reduce((s,a)=>s+apFee(a),0),goal=9800;
 const unc=ap.filter(a=>apSt(a)==='unc'),late=ap.filter(a=>apSt(a)==='late'),arr=ap.filter(a=>apSt(a)==='arr'),ready=ap.filter(a=>apSt(a)==='chair'&&a.start+a.dur-nowMin()<=15);
 const items=myOpen(),insNeed=ap.filter(a=>eligSt(a.pid)==='todo'),cx=C.appts.filter(a=>a.day===TODAY&&a.st==='cxl').length;
 let h=`<div class="hd"><div class="grow"><h1>${hello()}, Emma</h1><div class="sub">Fri, Dec 4 · ${ap.length} visits in 3 rooms${cx?` · ${cx} cancelled`:''} · huddle at 7:45 AM</div></div>${unc.length&&!fx().remind?btn('remind-all',`Remind ${unc.length+C.appts.filter(a=>dayOf(a.day).date>4&&apSt(a)==='unc').length} unconfirmed`,{c:'sec',ic:'send'}):''}${btn('go','Open schedule',{v:'schedule',c:'sec',ic:'cal'})}</div>`;
 h+=dayRibbon();
 h+=`<div class="kpis" style="margin-top:16px">
  <div class="card kpi"><div class="l">Scheduled production</div><div class="v">${fmt(prod)}<small>of ${fmt(goal)}</small></div><div class="bar"><i style="width:${Math.min(100,prod/goal*100)}%"></i></div></div>
  <div class="card kpi"><div class="l">Confirmed</div><div class="v">${ap.filter(a=>!['unc','late'].includes(apSt(a))).length}<small>of ${ap.length}</small></div><div class="d">${unc.length?unc.length+' still unconfirmed':'everyone confirmed'}</div></div>
  <div class="card kpi"><div class="l">Open requests</div><div class="v">${items.length}</div><div class="d">${items.filter(x=>x.ch==='app').length} from the patient app</div></div>
  <div class="card kpi"><div class="l">Collected today</div><div class="v">${fmt(collected())}</div><div class="d">${C.pays.filter(x=>x.day===TODAY&&x.amt>0).length} payments</div></div>
  <div class="card kpi"><div class="l">Insurance to check</div><div class="v">${insNeed.length}</div><div class="d">${insNeed.length?'before they arrive':'all verified'}</div></div></div>`;
 const G=[[],[],[]];
 late.forEach(a=>{const p=pat(a.pid);G[0].push(`<button class="it" data-a="appt" data-v="${a.id}">${av(p,'',bdg('clock','r'))}<div class="grow"><div class="t">${p.name} is not here yet</div><div class="s">${tm(a.start)} · ${apTitle(a)} · ${nowMin()-a.start} min late${a.pid==='marta'&&P.late?' · told us in the app':''}</div></div><span class="btn sm sec">Call or mark no-show</span></button>`)});
 arr.forEach(a=>{const p=pat(a.pid);G[0].push(`<button class="it" data-a="appt" data-v="${a.id}">${av(p,'',bdg('door','g'))}<div class="grow"><div class="t">${p.name} is in the waiting room</div><div class="s">${room(a.col).room} · ${room(a.col).short}</div></div><span class="btn sm">Seat</span></button>`)});
 ready.forEach(a=>{const p=pat(a.pid);G[0].push(`<button class="it" data-a="checkout" data-v="${a.id}">${av(p,'',bdg('card','b'))}<div class="grow"><div class="t">${p.name} finishes at ${tm(a.start+a.dur)}</div><div class="s">${apTitle(a)} · ready to check out</div></div><span class="btn sm sec">Check out</span></button>`)});
 unc.forEach(a=>{const p=pat(a.pid);G[1].push(`<button class="it" data-a="appt" data-v="${a.id}">${av(p,'',bdg('clock','a'))}<div class="grow"><div class="t">${p.name} · ${tm(a.start)}</div><div class="s">Unconfirmed · ${apTitle(a)} with ${room(a.col).short}</div></div><span class="btn sm sec">${a.pid==='marta'?'Open':'Confirm'}</span></button>`)});
 labRisk().forEach(l=>G[1].push(`<button class="it" data-a="labcase" data-v="${l.id}">${av(pat(l.pid),'',bdg('lab','r'))}<div class="grow"><div class="t">Lab case ${l.id} at risk</div><div class="s">${pat(l.pid).name} · due ${l.due}, seat ${dayTxt(l.seat)}</div></div></button>`));
 items.slice(0,6).forEach(x=>{const p=pat(x.pid);G[2].push(`<button class="it" data-a="openmsg" data-v="${x.id}">${av(p,'',bdg(chIcon(x.ch),x.tag==='r'?'r':x.ch==='app'?'b':''))}<div class="grow"><div class="t">${p.name} · ${x.kind}</div><div class="s">${esc(x.title)}</div></div><span class="soft">${x.time}</span></button>`)});
 const tot=G[0].length+G[1].length+G[2].length,grp=(t,L)=>L.length?`<div class="grp">${t}<i>${L.length}</i></div>${L.join('')}`:'';
 h+=`<div class="grid2"><div class="card list"><div class="secH"><h2>Needs attention</h2>${tag(tot)}</div>${grp('In the clinic now',G[0])+grp('Before they arrive',G[1])+grp('Requests',G[2])||`<div class="pad">${empty('All clear','Nothing waits for you right now.')}</div>`}</div>`;
 h+=`<div>${cleanDay()}<div style="height:16px"></div>${nextArrivals()}<div class="card list" style="margin-top:16px"><div class="secH"><h2>Signals from the app</h2></div>
  <button class="it" data-a="pat" data-v="marta">${av(MARTA,'',bdg('app','b'))}<div class="grow"><div class="t">Marta Ellis watched "What if I wait" to 2 years</div><div class="s">${mPhase()==='before'?'Then opened her visit but did not confirm. A short call usually closes it.':'Then confirmed the filling. Good moment to talk about the crown in January.'}</div></div></button>
  <button class="it" data-a="pat" data-v="dgarcia">${av(pat('dgarcia'),'',bdg('eye','b'))}<div class="grow"><div class="t">Diego Garcia viewed the crown price 3 times</div><div class="s">Plan presented 6 days ago, not accepted yet</div></div></button>
  <div class="it"><span class="ico g">${I.check}</span><div class="grow"><div class="t">71% of today's patients confirmed in the app</div><div class="s">the rest by text reminder</div></div></div></div>
  <div class="card pad" style="margin-top:16px"><h2>Huddle notes</h2><div class="mute" style="margin-top:8px;line-height:1.6">Room 3: Marta Ellis is anxious about pain, go slow and explain each step. Isaac Cohen takes a blood thinner. Room 2: Carlos Rivera crown prep, lab pickup at 4 PM. Emergency slot at 12:30 PM in Room 3 ${apptsOn(TODAY).some(a=>a.col==='k'&&a.start===12*60+30)?'is booked':'is still open'}.</div></div></div></div>`;
 return h;
}
function todayDoc(){
 const ap=apptsOn(TODAY).filter(a=>a.col==='k'),uns=unsigned(),qs=inboxItems().filter(x=>!x.isDone&&x.to==='koval'),pres=C.tp.filter(t=>t.stage==='pres');
 let h=`<div class="hd"><div class="grow"><h1>${hello()}, Dr. Koval</h1><div class="sub">Room 3 · ${ap.length} patients today · ${fmt(ap.reduce((s,a)=>s+apFee(a),0))} scheduled</div></div>${btn('godate','My schedule',{v:TODAY,c:'sec'})}</div>`;
 h+=dayRibbon('k');
 h+=`<div class="kpis" style="margin-top:16px"><div class="card kpi"><div class="l">Patients today</div><div class="v">${ap.filter(a=>apSt(a)==='done').length}<small>of ${ap.length} done</small></div></div><div class="card kpi"><div class="l">Notes to sign</div><div class="v">${uns.length}</div><div class="d">${uns.length?'sign before you leave':'all signed'}</div></div><div class="card kpi"><div class="l">Questions for you</div><div class="v">${qs.length}</div><div class="d">from patients</div></div><div class="card kpi"><div class="l">Plans waiting for an answer</div><div class="v">${pres.length}</div><div class="d">${fmt(pres.reduce((s,t)=>s+tpTotal(t),0))} presented</div></div></div>`;
 h+=`<div class="grid2"><div class="card list"><div class="secH"><h2>My patients</h2></div>${ap.map(a=>{const p=pat(a.pid),s=apSt(a),n=C.notes[a.id];return `<div class="it dr"><span class="tm0">${tm(a.start)}</span>${av(p,'s')}<div class="grow"><div class="t">${p.name}${(p.alerts||[]).length?' '+tag(p.alerts[0],'r'):''}</div><div class="s">${apTitle(a)} · ${a.dur} min${a.pid==='marta'?' · watched "What if I wait" in the app':''}</div></div>${stTag(s)}${s==='done'||s==='chair'?btn('note',n&&n.signed?'Note signed':'Write note',{v:a.id,c:'sm '+(n&&n.signed?'sec':''),ic:n&&n.signed?'check':'note'}):btn('pat',`Chart`,{v:a.pid,c:'sm sec'})}</div>`}).join('')}</div>`;
 h+=`<div><div class="card list"><div class="secH"><h2>Questions for you</h2>${tag(qs.length)}</div>${qs.map(x=>{const p=pat(x.pid);return `<button class="it" data-a="openmsg" data-v="${x.id}"><span class="ico ${x.ch==='app'?'b':'a'}">${I[chIcon(x.ch)]}</span><div class="grow"><div class="t">${p.name}</div><div class="s">${esc(x.title)}</div></div></button>`}).join('')||`<div class="pad">${empty('No questions','Patients wait less than 2 hours for an answer.')}</div>`}</div>`;
 h+=`<div class="card list" style="margin-top:16px"><div class="secH"><h2>To review</h2></div>
  ${C.xr.m14?'':`<button class="it" data-a="xrfind" data-v="marta"><span class="ico a">${I.eye}</span><div class="grow"><div class="t">AI finding to review · Marta Ellis</div><div class="s">Possible early decay #14, 58% · panoramic Nov 12</div></div></button>`}
  ${uns.map(a=>`<button class="it" data-a="note" data-v="${a.id}"><span class="ico">${I.sign}</span><div class="grow"><div class="t">Sign note · ${pat(a.pid).name}</div><div class="s">${apTitle(a)} · ${tm(a.start)}</div></div></button>`).join('')}
  ${pres.slice(0,2).map(t=>`<button class="it" data-a="tpopen" data-v="${t.id}"><span class="ico b">${I.plan}</span><div class="grow"><div class="t">Plan waiting · ${pat(t.pid).name}</div><div class="s">${t.title} · ${fmt(tpTotal(t))} · ${t.age}</div></div></button>`).join('')}
  ${C.lab.filter(l=>l.st==='plan').map(l=>`<button class="it" data-a="labcase" data-v="${l.id}"><span class="ico">${I.lab}</span><div class="grow"><div class="t">Lab prescription · ${pat(l.pid).name}</div><div class="s">${l.item} #${l.tooth}</div></div></button>`).join('')}
 </div></div></div>`;
 return h;
}
function todayBill(){
 const ap=apptsOn(TODAY),el=ap.filter(a=>eligSt(a.pid)==='todo'),dr=C.claims.filter(c=>c.st==='draft'),era=C.claims.filter(c=>c.st==='era'),den=C.claims.filter(c=>c.st==='den'),bal=allPats().filter(p=>balance(p.id)>0),rf=refundDue();
 let h=`<div class="hd"><div class="grow"><h1>${hello()}, Nora</h1><div class="sub">Insurance and billing · Fri, Dec 4</div></div>${btn('day-close',C.closed?'Day closed':'Close the day',{c:'sec',ic:'lock'})}</div>`;
 h+=`<div class="kpis"><div class="card kpi"><div class="l">Eligibility to check</div><div class="v">${el.length}</div><div class="d">today's patients</div></div><div class="card kpi"><div class="l">Claims to submit</div><div class="v">${dr.length}</div><div class="d">${fmt(dr.reduce((s,c)=>s+claimBilled(c),0))}</div></div><div class="card kpi"><div class="l">Payments to post</div><div class="v">${era.length}</div><div class="d">${fmt(era.reduce((s,c)=>s+(c.eraAmt||0),0))} received</div></div><div class="card kpi"><div class="l">Denied</div><div class="v">${den.length}</div><div class="d">${den.length?'fix and resubmit':'none'}</div></div><div class="card kpi"><div class="l">Patient balances</div><div class="v">${fmt(bal.reduce((s,p)=>s+balance(p.id),0))}</div><div class="d">${bal.length} patients</div></div></div>`;
 const L=[];
 el.forEach(a=>{const p=pat(a.pid);L.push(`<button class="it" data-a="elig" data-v="${a.pid}"><span class="ico a">${I.shield}</span><div class="grow"><div class="t">Check eligibility · ${p.name}</div><div class="s">${planOf(a.pid)} · visit ${tm(a.start)}</div></div><span class="btn sm">Check</span></button>`)});
 dr.forEach(c=>L.push(`<button class="it" data-a="claim" data-v="${c.id}"><span class="ico b">${I.send}</span><div class="grow"><div class="t">Submit claim ${c.id} · ${pat(c.pid).name}</div><div class="s">${c.lines.map(l=>l[0]).join(', ')} · ${fmt(claimBilled(c))}</div></div></button>`));
 era.forEach(c=>L.push(`<button class="it" data-a="claim" data-v="${c.id}"><span class="ico g">$</span><div class="grow"><div class="t">Post payment ${c.id} · ${pat(c.pid).name}</div><div class="s">${fmt(c.eraAmt)} received${c.eraAdj?` · ${fmt(c.eraAdj)} write-off`:''}</div></div></button>`));
 den.forEach(c=>L.push(`<button class="it" data-a="claim" data-v="${c.id}"><span class="ico r">${I.alert}</span><div class="grow"><div class="t">Denied ${c.id} · ${pat(c.pid).name}</div><div class="s">${esc(c.reason)}</div></div></button>`));
 if(rf&&!C.refund)L.push(`<button class="it" data-a="refund" data-v="marta"><span class="ico g">${I.refund}</span><div class="grow"><div class="t">Refund ${fmt(rf)} to Marta Ellis</div><div class="s">Insurance paid for visits she already paid herself</div></div></button>`);
 h+=`<div class="grid2"><div class="card list"><div class="secH"><h2>Work queue</h2>${tag(L.length)}</div>${L.join('')||`<div class="pad">${empty('Queue is empty','Every claim and check is done.')}</div>`}</div>`;
 h+=`<div><div class="card list"><div class="secH"><h2>Balances to collect</h2></div>${bal.slice(0,6).map(p=>`<button class="it" data-a="balance" data-v="${p.id}">${av(p,'s')}<div class="grow"><div class="t">${p.name}</div><div class="s">${p.app?'App user':'Texts only'} · last visit ${p.last}</div></div><b class="num">${fmt(balance(p.id))}</b></button>`).join('')||`<div class="pad mute">No balances.</div>`}</div>
 <div class="card pad" style="margin-top:16px"><h2>Collected today</h2><div class="row" style="align-items:baseline;gap:8px;margin-top:8px"><span class="big num">${fmt(collected())}</span><span class="mute">from patients</span></div>${payBreak()}</div></div></div>`;
 return h;
}
function payBreak(){const by={};C.pays.filter(x=>x.day===TODAY).forEach(x=>by[x.m]=(by[x.m]||0)+x.amt);const k=Object.keys(by);return k.length?`<div style="margin-top:10px">${k.map(m=>kv(m,fmt(by[m]))).join('')}</div>`:`<div class="mute" style="margin-top:8px;font-size:13px">No payments yet today.</div>`}

/* ---------- schedule ---------- */
function schedule(){
 const id=C.date,ap=apptsOn(id),S0=HOURS.open,E0=HOURS.close,PX=72/60,mid=mDay().id;
 const cols=ROOMS.filter(r=>!C.prov||C.prov===r.id),cx=C.appts.filter(a=>a.day===id&&['cxl'].includes(a.st));
 let h=`<div class="sch"><div class="schh"><div class="days">${DAYS.map(d=>`<button class="${d.id===id?'on':''} ${d.id===mid?'mt':''}" data-a="day" data-v="${d.id}">${d.id===TODAY?'Today':d.d+' '+d.n.split(' ')[1]}</button>`).join('')}</div><div class="grow"></div>
  ${seg('prov',C.prov||'',[['','All rooms'],['h','Sofia'],['m','Dr. Miller'],['k','Dr. Koval']])}
  <span class="mute" style="font-size:12.5px">${ap.length} visits · ${fmt(ap.filter(a=>apSt(a)!=='ns').reduce((s,a)=>s+apFee(a),0))}${cx.length?` · ${cx.length} cancelled`:''}</span></div>`;
 h+=`<div class="cal" id="cal" style="--cols:${cols.length}"><div class="calh"><div></div>${cols.map(r=>{const L=ap.filter(a=>a.col===r.id),bk=L.reduce((s,a)=>s+a.dur,0),tot=(HOURS.close-HOURS.open)-(r.id==='k'&&id===TODAY?0:60),pct=Math.round(bk/tot*100);return `<div><span class="ring" style="--p:${pct}" title="${pct}% of the day is booked">${sav(r.sk)}</span><div><b>${r.who}</b><span>${r.room} · ${L.length} visits · ${pct}% booked</span></div></div>`}).join('')}</div><div class="calb"><div class="hrs">${Array.from({length:11},(_,i)=>`<div>${t12((8+i)+':00').replace(':00','')}</div>`).join('')}</div>`;
 const n=nowMin(),past=dayOf(id).date<4;
 for(const r of cols){
  const lunch=!(r.id==='k'&&id===TODAY);
  h+=`<div class="colm" style="height:${(E0-S0)*PX}px">${lunch?`<div class="lunch" style="top:${(HOURS.lunch[0]-S0)*PX}px;height:${60*PX}px">Lunch</div>`:''}`;
  if(past||id===TODAY&&n>S0)h+=`<div class="pastt" style="height:${past?(E0-S0)*PX:Math.min(E0-S0,n-S0)*PX}px"></div>`;
  /* free time you can book */
  if(!past)for(const [s,e] of gaps(id,r.id,30)){const s2=id===TODAY?Math.max(s,Math.ceil(n/10)*10):s;if(e-s2<30)continue;h+=`<button class="gap" data-a="slot" data-v="${id}|${r.id}|${s2}" style="top:${(s2-S0)*PX+2}px;height:${(e-s2)*PX-4}px"><span>${I.plus}Book ${tm(s2)}</span></button>`}
  if(r.id==='k'){const mine=ap.filter(a=>a.col==='k');for(const s of (APP_SLOTS[id]||[])){const st=toMin(s);if(!mine.some(a=>a.start<st+40&&st<a.start+a.dur)&&!(id===TODAY&&st<n))h+=`<div class="ap free" style="top:${(st-S0)*PX+2}px;height:${40*PX-4}px">${I.app} Open in the app · ${t12(s)}</div>`}}
  if(r.id==='k'&&id===TODAY&&!ap.some(a=>a.col==='k'&&a.start<13*60+20&&12*60+30<a.start+a.dur)&&n<13*60)h+=`<div class="ap free emgs" style="top:${(12*60+30-S0)*PX+2}px;height:${50*PX-4}px">Emergency slot · 12:30 PM</div>`;
  for(const a of C.appts.filter(a=>a.day===id&&a.col===r.id&&a.st==='cxl'&&C.showCx))h+=`<div class="ap ghost" style="top:${(a.start-S0)*PX+2}px;height:${a.dur*PX-4}px">${pat(a.pid).name} · cancelled</div>`;
  for(const a of ap.filter(a=>a.col===r.id)){
   const p=pat(a.pid),st=apSt(a),late=a.pid==='marta'&&P.late&&mPhase()==='day';
   h+=`<button class="ap ${apType(a)} ${['done','ns'].includes(st)?'done':''} ${st==='ns'?'nsx':''} ${a.pid==='marta'?'me':''} ${C.focus===a.id?'focus':''}" data-a="appt" data-v="${a.id}" style="top:${(a.start-S0)*PX+2}px;height:${a.dur*PX-4}px"><div class="an">${a.dur>=40?av(p,'xs'):''}<span>${p.name}</span>${late?`<i class="st late">+${P.late} min</i>`:''}${stTag(st)}</div><div class="ar">${tm(a.start)} · ${apTitle(a)}</div>${a.dur>=60?`<div class="ar" style="margin-top:3px">${p.app?'App':'Text'} · ${planOf(a.pid)}${(p.alerts||[]).length?' · ⚠︎':''}</div>`:''}</button>`;
  }
  h+=`</div>`;
 }
 if(id===TODAY&&n>=S0&&n<=E0)h+=`<div class="nowl" style="top:${(n-S0)*PX}px" data-t="${tm(n)}"></div>`;
 h+=`</div></div><div class="schf"><span><i class="lg hyg"></i>Hygiene</span><span><i class="lg rest"></i>Fillings</span><span><i class="lg endo"></i>Root canal</span><span><i class="lg pros"></i>Crowns, consults</span><span><i class="lg np"></i>New patient</span><span><i class="lg emg"></i>Emergency</span><span class="grow"></span><button class="lnk" data-a="showcx">${C.showCx?'Hide':'Show'} cancelled</button></div></div>`;
 return h;
}

/* ---------- appointment panel ---------- */
function apptPanel(aid){
 const a=apptById(aid);if(!a)return '';
 const p=pat(a.pid),st=apSt(a),r=room(a.col),m=a.pid==='marta',lines=codesOf(a).map(c=>[c,a.tooth]),E=estimate(a.pid,lines),ins=sum(E,'ins'),you=sum(E,'you');
 let h=`<button class="x" data-a="close">${I.x}</button><div class="pnh"><div class="row">${av(p)}<div><h2>${p.name}</h2><div class="mute" style="font-size:12.5px">${p.phone} · ${p.app?'uses the app':'texts only'}</div></div></div><div class="row" style="gap:6px;margin-top:12px;flex-wrap:wrap">${stTag(st)}${m&&P.late&&mPhase()==='day'?`<i class="st late">+${P.late} min late</i>`:''}${(p.alerts||[]).map(x=>tag(x,'r')).join('')}</div></div><div class="pnb">${visitPath(a)}`;
 if(a.tooth)h+=`<div class="mm flat">${archFor(a.pid,a.tooth,72)}<div class="grow"><b>Tooth ${a.tooth}</b><div class="mute" style="font-size:12.5px;text-transform:capitalize">${TNAME(a.tooth)}</div></div></div>`;
 h+=kv('When',`${dayTxt(a.day)} · ${tm(a.start)}, ${a.dur} min`)+kv('Where',`${r.room} · ${r.who}`)+kv('Procedure',`${codesOf(a).join(', ')} · ${apTitle(a)}`)+kv('Fee',fmt(sum(E,'fee')))+kv('Insurance',`${planOf(a.pid)} ${eligSt(a.pid)==='ok'?tag('Verified','g'):eligSt(a.pid)==='todo'?`<button class="lnk" data-a="elig" data-v="${a.pid}">Check</button>`:eligSt(a.pid)==='inactive'?tag('Inactive','r'):''}`)+kv('Patient pays',`<b>${fmt(you)}</b>${ins?` <span class="mute">· insurance ${fmt(ins)}</span>`:''}`);
 if(a.src)h+=kv('Booked',a.src==='app'?'In the app':a.src==='desk'?'Front desk':a.src);
 if(m){h+=`<div class="card pad soft0" style="margin-top:16px"><h3>Before she sits down</h3><div class="mute" style="margin-top:6px;line-height:1.55">Anxious about pain: numb first and explain each step. She watched "What if I wait" in the app, so she knows why the filling matters. ${P.ins&&eligSt('marta')!=='ok'?'Insurance added in the app, not checked yet.':''}</div></div>`}
 else if(p.note)h+=`<div class="card pad soft0" style="margin-top:16px"><div class="mute">${esc(p.note)}</div></div>`;
 const n=C.notes[a.id];if(n)h+=`<div class="card pad soft0" style="margin-top:12px"><div class="row"><h3 class="grow">Clinical note</h3>${n.signed?tag('Signed','g','check'):tag('Draft','a')}</div><div class="mute" style="margin-top:6px;white-space:pre-line;font-size:13px">${esc(n.text)}</div></div>`;
 const pay=C.pays.filter(x=>x.appt===a.id);if(pay.length)h+=`<div class="card pad soft0" style="margin-top:12px"><h3>Paid</h3>${pay.map(x=>kv(x.m,fmt(x.amt))).join('')}</div>`;
 h+=`</div><div class="pnf">`;
 const today=a.day===TODAY;
 if(m){const ph=mPhase();
  if(ph==='before')h+=btn('m-confirm','Mark confirmed')+btn('m-nudge','Send a nudge',{c:'sec'})+btn('resched','Reschedule',{c:'sec',v:'marta'});
  else if((ph==='confirmed'||ph==='day')&&today)h+=btn('m-arrive','Mark arrived')+btn('resched','Reschedule',{c:'sec',v:'marta'});
  else if(ph==='confirmed'||ph==='day')h+=btn('resched','Reschedule',{c:'sec',v:'marta'});
  else if(ph==='checkedin'&&!C.seated.marta)h+=btn('m-seat','Seat in Room 3');
  else if(ph==='checkedin')h+=btn('checkout','Complete and check out',{v:'marta',c:'ok',ic:'check'})+btn('note',C.notes.marta?'Edit note':'Write note',{v:'marta',c:'sec',ic:'note'});
  else h+=btn('receipt','Receipt',{v:'marta',c:'sec'})+(P.b46?'':btn('m-book46','Book crown prep',{c:'sec'}));
 }else{
  if(st==='unc')h+=btn('a-conf','Mark confirmed',{v:a.id})+btn('a-remind','Send reminder',{v:a.id,c:'sec'});
  if(st==='conf'&&today)h+=btn('a-arrive','Check in',{v:a.id,ic:'door'});
  if(st==='late')h+=btn('a-arrive','Mark arrived',{v:a.id})+btn('a-where','Text "on your way?"',{v:a.id,c:'sec'})+btn('noshow','No-show',{v:a.id,c:'sec'});
  if(st==='arr')h+=btn('a-seat',`Seat in ${r.room}`,{v:a.id,ic:'chair'});
  if(st==='chair')h+=btn('checkout','Complete and check out',{v:a.id,c:'ok',ic:'check'});
  if((st==='chair'||st==='done')&&a.col==='k')h+=btn('note',n?(n.signed?'Note':'Finish note'):'Write note',{v:a.id,c:'sec',ic:'note'});
  if(a.kind==='prep'&&(st==='chair'||st==='done')&&!C.lab.some(l=>l.pid===a.pid&&l.tooth===a.tooth))h+=btn('lab-new','Lab prescription',{v:a.pid+'|'+a.tooth,c:'sec',ic:'lab'});
  if(st==='done')h+=btn('nextvisit','Book next visit',{v:a.pid,c:'sec'});
  if(st==='ns')h+=btn('rebook','Rebook',{v:a.id})+btn('a-undo','Undo no-show',{v:a.id,c:'sec'});
  if(['unc','conf','late'].includes(st))h+=btn('resched','Reschedule',{v:a.id,c:'sec'})+btn('cancel','Cancel',{v:a.id,c:'sec'});
  if(st==='arr')h+=btn('a-undo','Undo check-in',{v:a.id,c:'sec'});
 }
 h+=btn('pat','Open patient',{v:a.pid,c:'sec'});
 return h+`</div>`;
}
