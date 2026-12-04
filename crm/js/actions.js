/* Everything a click can do. Every change goes through here, is logged and saved. */
const ibs=id=>C.ib[id]||(C.ib[id]={});
function openAppt(id){C.focus=id;openDrawer(()=>apptPanel(id))}
function go(v,o){Object.assign(C,{view:v},o||{});drawer('');modal('');pop($('pop'),'');render();$('view').scrollTop=0}
function bookAppt(o){
 const a={id:nid('a'),day:o.day,col:o.col,start:+o.start,dur:+o.dur,pid:o.pid,codes:o.codes,tooth:+o.tooth||0,conf:!!o.conf,kind:o.kind||'',st:null,src:o.src||'desk',note:o.note||'',emg:!!o.emg,fromWait:!!o.fromWait};
 C.appts.push(a);log(o.pid,`Booked ${apTitle(a)} · ${dayTxt(a.day)}, ${tm(a.start)}`);
 if(o.col==='k'&&(APP_SLOTS[o.day]||[]).some(s=>toMin(s)<a.start+a.dur&&a.start<toMin(s)+40))writeP(s=>{s.blocked=[...new Set([...(s.blocked||[]),...APP_SLOTS[o.day].filter(t=>toMin(t)<a.start+a.dur&&a.start<toMin(t)+40).map(t=>o.day+'|'+t)])]});
 if(o.notify)textTo(o.pid,fill('booked',{first:first(pat(o.pid).name),when:`${dayTxt(a.day)} at ${tm(a.start)}`,who:room(a.col).short}));
 const w=C.wait.find(w=>w.pid===o.pid&&w.st!=='booked'&&w.col===o.col);if(w)w.st='booked';
 const t=C.tp.find(t=>t.pid===o.pid&&['acc','pres','view'].includes(t.stage)&&t.items.some(([c])=>o.codes.includes(c)));if(t){t.stage='sched';t.sig=['Booked '+dayTxt(a.day)]}
 return a;
}
function payRec(pid,amt,m,forTxt,appt){C.pays.push({pid,amt,m,for:forTxt,appt,day:TODAY,at:nowTxt()});(C.led[pid]=C.led[pid]||[]).push({d:'Today',t:`${amt<0?'Refund':'Payment'}, ${m}`,amt:-amt,k:amt<0?'refund':'pay'})}
function charge(pid,amt,t){(C.led[pid]=C.led[pid]||[]).push({d:'Today',t,amt})}
function newClaim(pid,lines,est){const id='#5'+(1900+C.claims.length*7);C.claims.push({id,pid,date:'Dec 4',lines,st:'draft',est,hist:[],att:[]});return id}
const methodName=(m,p)=>({card:p.card||'Card on file',tap:'Card at the desk',cash:'Cash',hsa:'HSA card',app:p.id==='marta'?'Apple Pay in the app':'In the app',check:'Check'}[m]||m);
function resched(v){const a=apptById(v);if(!a)return;M={mode:'move',aid:a.id,pid:a.pid,ps:presetFor(codesOf(a)),tooth:a.tooth||'',dur:a.dur,col:a.col,day:dayOf(a.day).date>=4?a.day:TODAY,start:null,conf:true,notify:true};if(a.pid==='dkim'){M.day='d8';M.start=17*60+30}openModal(apptForm)}
function newAppt(o){const ps=o.ps||'clean',p=preset(ps);M={mode:'new',pid:o.pid||'',ps,dur:o.dur||p[3],col:o.col||p[4],day:o.day||TODAY,start:o.start!=null?+o.start:null,tooth:o.tooth||'',conf:o.conf!=null?o.conf:true,notify:true,note:'',lock:!!o.lock,tp:o.tp,emg:o.emg};openModal(apptForm)}
const LEAD_PS={abello:'emg',mchen:'np',lgray:'clean'};
const ACT={
 /* ---- navigation ---- */
 go:v=>go(v,v==='inbox'?{}:{sel:C.sel}),
 goto:o=>{if(typeof o==='string')o=JSON.parse(o);go(o.view,o)},
 godate:v=>go('schedule',{date:v,prov:C.role==='doc'?'k':C.prov}),
 f:v=>{C.f=v;C.sel=null;render()},ch:v=>{C.ch=v;C.sel=null;render()},mine:()=>{C.mine=!C.mine;C.sel=null;render()},sel:v=>{C.sel=v;C.note=false;render()},
 openmsg:v=>go('inbox',{f:inboxItems().find(x=>x.id===v&&x.isDone)?'done':'open',ch:'all',mine:false,sel:v}),
 pat:v=>{if(!isPat(v)){const k={abello:'s-abello',mchen:'s-mchen',lgray:'s-missed'}[v];return ACT.openmsg(k)}go('patient',{pid:v,ptab:C.pid===v&&C.view==='patient'?C.ptab:'overview',tooth:v==='marta'?19:+Object.keys(chartOf(v))[0]||14})},
 ptab:v=>{C.ptab=v;render()},tooth:v=>{C.tooth=+v;render()},ai:()=>{C.ai=!C.ai;render()},
 day:v=>{C.date=v;C.focus=null;render();$('cal').scrollTop=0},prov:v=>{C.prov=v||null;render()},showcx:()=>{C.showCx=!C.showCx;render()},
 bt:v=>{C.bt=v;render()},billtab:v=>go('billing',{bt:v,cf:v==='claims'?'open':C.cf}),bday:v=>{C.bday=v;render()},cf:v=>{C.cf=v;render()},rt:v=>{C.rt=v;render()},lt:v=>{C.lt=v;render()},pf:v=>{C.pf=v;render()},st:v=>{C.st=v;render()},
 close:()=>{drawer('');C.focus=null;render()},mclose:()=>modal(''),
 appt:v=>openAppt(v),tpopen:v=>openDrawer(()=>tpPanel(v)),labcase:v=>{if(C.view!=='lab')go('lab');openDrawer(()=>labPanel(v))},
 /* ---- top bar ---- */
 clockmenu:(v,el)=>pop(el,`<div class="pm"><div class="sh">Demo clock · today is Fri, Dec 4</div>${[[7*60+45,'Huddle'],[8*60+20,'Morning'],[9*60+20,'Ruth is late'],[12*60+20,'Before lunch'],[14*60,'Afternoon'],[16*60+45,'Late afternoon'],[18*60+45,'Closing']].map(([t,l])=>`<button data-a="setclk" data-v="${t}">${tm(t)}<span>${l}</span></button>`).join('')}<button data-a="setclk" data-v="+15">+15 minutes</button><button data-a="setclk" data-v="auto">Follow Marta's app<span>default</span></button></div>`),
 setclk:v=>{C.clk=v==='auto'?null:v==='+15'?nowMin()+15:+v;pop($('pop'),'');toast('Clock set to '+nowTxt());render()},
 bell:(v,el)=>{const L=C.notif.slice(0,12);pop(el,`<div class="pm wide"><div class="sh">Notifications</div>${L.map(n=>`<button data-a="notif" data-v="${n.id}" class="${n.read?'':'unread'}"><div class="grow"><b>${esc(n.t)}</b><span>${esc(n.s||'')} · ${n.at}</span></div></button>`).join('')||'<div class="pad mute">Nothing new.</div>'}${L.length?'<button data-a="notif-read">Mark all read</button>':''}</div>`)},
 notif:v=>{const n=C.notif.find(x=>x.id===v);if(!n)return;n.read=true;pop($('pop'),'');if(n.go)ACT.goto(n.go);else render()},
 'notif-read':()=>{C.notif.forEach(n=>n.read=true);pop($('pop'),'');render()},
 rolemenu:(v,el)=>pop(el,`<div class="pm"><div class="sh">Switch role</div>${Object.entries(ROLE_USER).map(([r,k])=>`<button data-a="setrole" data-v="${r}" class="${C.role===r?'on':''}"><span class="av s">${STAFF[k].ini}</span><div class="grow"><b>${STAFF[k].name}</b><span>${STAFF[k].role}</span></div></button>`).join('')}</div>`),
 setrole:v=>{C.role=v;pop($('pop'),'');C.mine=false;go('today');toast(`Signed in as ${me().name}`)},
 newappt:()=>newAppt({}),
 'newappt-p':v=>{if(!isPat(v)&&LEADS[v]){toast('Create the patient first');return ACT['np-create'](v)}const t=C.tp.find(t=>t.pid===v&&['acc','pres','view'].includes(t.stage));const w=C.wait.find(w=>w.pid===v&&w.st!=='booked');const l=C.lab.find(l=>l.pid===v&&l.st==='recv'&&!l.seat);
  const ps=l?'seat':t?presetFor(t.items.map(i=>i[0])):w?presetFor(w.codes):LEAD_PS[v]||(recallList().some(x=>x.p.id===v)?'clean':'clean');newAppt({pid:v,ps,tooth:l?l.tooth:t?t.items[0][1]:w&&w.tooth||'',lock:true,day:v==='lgray'?'d7':TODAY})},
 slot:v=>{const [day,col,start]=v.split('|');const ps=col==='h'?'clean':col==='m'?'cons':'f1';newAppt({day,col,start:+start,ps,dur:Math.min(preset(ps)[3],(gaps(day,col,10).find(g=>g[0]<=+start&&+start<g[1])||[0,+start+60])[1]-+start)})},
 slotp:v=>{const [day,col,start,dur,pid]=v.split('|');newAppt({day,col,start:+start,pid,ps:'clean',lock:true})},
 mset:(v,el)=>{const k=el.dataset.k;M[k]=k==='start'?+v:v;if(k==='ps'){const p=preset(v);M.dur=p[3];M.col=p[4];M.start=null}if(k==='col'||k==='day'){M.start=null}refreshModal()},
 mset2:v=>{const [d,t]=v.split('|');M.md=d;M.mt=t;refreshModal()},
 /* ---- inbox ---- */
 done:v=>{const id=v||C.sel;ibs(id).done=true;toast('Done');render()},
 reopen:v=>{ibs(v).done=false;render()},
 snooze:v=>{const u=nowMin()<14*60?14*60:nowMin()+120;ibs(v).snooze=u;C.sel=null;toast('Snoozed until '+tm(u)+'. It comes back on its own.');render()},
 assignmenu:(v,el)=>pop(el,`<div class="pm"><div class="sh">Assign to</div>${['emma','koval','nora','sofia','miller'].map(k=>`<button data-a="assign" data-v="${k}" data-i="${v}"><span class="av s">${STAFF[k].ini}</span><div class="grow"><b>${STAFF[k].name}</b><span>${STAFF[k].role}</span></div></button>`).join('')}</div>`),
 assign:(v,el)=>{const id=el.dataset.i||C.sel;ibs(id).to=v;pop($('pop'),'');const x=inboxItems().find(x=>x.id===id);log(x&&x.pid,`Assigned "${x?x.title:''}" to ${staffName(v)}`);toast('Assigned to '+staffName(v));if(v!==ROLE_USER[C.role]&&C.mine)C.sel=null;render()},
 notemode:()=>{C.note=!C.note;render();$('rep')&&$('rep').focus()},
 tpl:v=>{const t=$('rep');if(t){t.value=v;t.focus()}},
 send:v=>{const t=$('rep'),txt=(t&&t.value||'').trim();if(!txt)return;
  const pid=v.startsWith('pmsg:')?v.slice(5):(inboxItems().find(x=>x.id===v)||{}).pid;if(!pid)return;
  if(C.note){if(v.startsWith('pmsg:'))noteTo(pid,txt);else{const s=ibs(v);(s.notes=s.notes||[]).push({t:txt,by:me().name,at:nowTxt()})}C.note=false;toast('Note added for the team');render();return}
  if(pid==='marta'){appMsg(txt,($('as')||{}).value);log('marta','Replied in the app: '+txt.slice(0,50));toast('Sent to Marta in the app')}
  else{textTo(pid,txt);log(pid,'Sent: '+txt.slice(0,50));toast(pat(pid).app?'Sent in the app':'Text sent')}
  t.value='';if(!v.startsWith('pmsg:')&&pid!=='marta')ibs(v).done=ibs(v).done||false;render()},
 /* ---- Marta ---- */
 'm-confirm':()=>{writeP(s=>{if(s.phase==='before')s.phase='confirmed'});log('marta','Marked confirmed after a call');toast('Confirmed · the app shows it too');render()},
 'm-nudge':()=>{appMsg('Hi Marta, just checking: does your visit time still work? You can confirm or move it right in the app.','Emma · front desk');log('marta','Sent a nudge in the app');toast('Nudge sent in the app');render()},
 'm-hold':()=>{appMsg(fill('late',{first:'Marta'}),'Emma · front desk');ibs('m-late-'+P.late+mDay().id).done=true;log('marta',`Holding the chair, ${P.late} min late`);toast('Reply sent in the app');render()},
 'm-later':()=>{appMsg('If it helps, Dr. Koval has a free time at 3:00 PM today. Tap Change in the app to move.','Emma · front desk');ibs('m-late-'+P.late+mDay().id).done=true;log('marta','Offered 3:00 PM');toast('Offer sent in the app');render()},
 'm-arrive':()=>{writeP(s=>{s.phase='checkedin';s.late=0});C.seated.marta=false;C.clk=null;log('marta','Checked in at the desk');toast('Marta is checked in');render()},
 'm-seat':()=>{C.seated.marta=true;C.clk=null;log('marta','Seated in Room 3');toast('Seated in Room 3');render()},
 'm-verify':()=>{M={pid:'marta'};openModal(eligForm);ACT['elig-run']('marta')},
 'm-claims':()=>{C.claims.filter(c=>c.pid==='marta'&&c.st==='draft').forEach(c=>ACT['cl-submit'](c.id,null,true));toast('Both claims submitted to Harbor Dental');render()},
 'm-move':()=>{const d=DAYS36.find(x=>x.id===M.md),t=M.mt;const old=visitTxt();writeP(s=>{s.day={...d};s.time=t;if(s.phase==='before')s.phase='confirmed';s.late=0});if(M.notify)appMsg(`Your filling is moved to ${d.d}, ${d.n} at ${t12(t)}. See you then!`,'Emma · front desk');log('marta',`Moved the filling from ${old} to ${visitTxt()}`);modal('');toast('Moved · the app is updated');render()},
 'm-book46':()=>{M={aid:'marta',n46:'',_only46:1};openModal(()=>hdr('Book the crown prep','Crown prep and 3D scan #30 · Dr. Miller · 60 min')+`<div class="mb">${DAYS46.map(d=>`<div class="slotd"><b>${d.d}, ${d.n}</b><div class="chips">${d.t.map(t=>`<button class="chip ${M.n46===d.id+'|'+t?'on':''}" data-a="mset" data-k="n46" data-v="${d.id}|${t}">${t12(t)}</button>`).join('')}</div></div>`).join('')}</div><div class="mf">${btn('mclose','Cancel',{c:'sec'})}${btn('m-46save','Book',{dis:!M.n46})}</div>`)},
 'm-46save':()=>{const [d,t]=M.n46.split('|'),D=DAYS46.find(x=>x.id===d);writeP(s=>{s.b46={...D,t}});appMsg(`Booked: crown prep and 3D scan with Dr. Miller, ${D.d}, ${D.n} at ${t12(t)}.`,'Emma · front desk');log('marta',`Booked the crown prep ${D.d}, ${D.n}`);modal('');toast('Booked · it shows in the app');render()},
 'm-planpdf':()=>{appMsg('Here is your treatment plan as a PDF: filling #19, crown #30 and a cleaning in February.','Emma · front desk');toast('Plan PDF sent in the app')},
 pred:()=>{C.pred={st:'sent',at:nowTxt()};log('marta','Pre-authorization for crown #30 sent to Harbor Dental');later(2600,'predok',{});toast('Pre-authorization sent');render()},
 'pred-tell':()=>{const c=insCalc(2027);appMsg(`Good news: Harbor Dental approved the crown estimate. In January you pay ${fmt(c.imp.you+c.crown.you)} for the crown, insurance pays ${fmt(c.imp.ins+c.crown.ins)}.`,'Nora · billing');C.pred.told=true;toast('Sent to Marta in the app');render()},
 /* ---- appointments ---- */
 'a-conf':v=>{const a=apptById(v);a.conf=true;log(a.pid,'Marked confirmed');toast('Confirmed');render()},
 'a-remind':v=>{const a=apptById(v),p=pat(a.pid);textTo(a.pid,fill('confirm',{first:first(p.name),when:`${dayTxt(a.day)} at ${tm(a.start)}`}));log(a.pid,'Reminder sent');later(2500,'conf1',{aid:v});toast(`Reminder sent ${p.app?'in the app':'by text'}`);render()},
 'remind-all':()=>{const L=C.appts.filter(a=>dayOf(a.day).date>=4&&apSt(a)==='unc');fx().remind=nowTxt();L.forEach(a=>textTo(a.pid,fill('confirm',{first:first(pat(a.pid).name),when:`${dayTxt(a.day)} at ${tm(a.start)}`})));if(mPhase()==='before')appMsg('Reminder: your filling is on '+visitTxt()+'. Tap Confirm on the home screen.','Inside Dental');log(null,`Reminders sent to ${L.length} patients`);later(2600,'confirms',{});toast(`Reminders sent to ${L.length+(mPhase()==='before'?1:0)} patients`);render()},
 'a-arrive':v=>{const a=apptById(v);a.st='arr';a.conf=true;log(a.pid,'Checked in');toast(pat(a.pid).name+' is checked in');render()},
 'a-where':v=>{const a=apptById(v),p=pat(a.pid);textTo(a.pid,`Hi ${first(p.name)}, are you on your way? Your visit was at ${tm(a.start)}. Reply if you need a new time.`);C.calls.push({pid:a.pid,out:'texted',at:nowTxt()});log(a.pid,'Texted "on your way?"');toast('Text sent');render()},
 'a-seat':v=>{const a=apptById(v);a.st='chair';log(a.pid,'Seated in '+room(a.col).room);toast('Seated in '+room(a.col).room);render()},
 'a-undo':v=>{const a=apptById(v);a.st=null;log(a.pid,'Status undone');render()},
 noshow:v=>{M={aid:v,text:true,fee:false,rebook:false};const a=apptById(v);const prev=C.appts.filter(x=>x.pid===a.pid&&x.st==='ns').length;M.fee=C.set.lateFee&&!(C.set.waiveFirst&&prev===0);openModal(noShowForm)},
 'appt-ns':()=>{const a=apptById(M.aid),p=pat(a.pid);a.st='ns';if(M.text)textTo(a.pid,fill('missed',{first:first(p.name),time:tm(a.start)}));if(M.fee)charge(a.pid,C.set.nsFee,'No-show fee');log(a.pid,`No-show at ${tm(a.start)}${M.fee?', fee charged':''}`);const rb=M.rebook;modal('');toast('Marked as no-show');render();if(rb)ACT.rebook(a.id)},
 rebook:v=>{const a=apptById(v);newAppt({pid:a.pid,ps:presetFor(codesOf(a)),tooth:a.tooth,col:a.col,day:'d7',lock:true})},
 resched:v=>{if(v==='marta'){M={mode:'move',aid:'marta',pid:'marta',notify:true};return openModal(apptForm)}resched(v)},
 cancel:v=>{const a=apptById(v);M={aid:v,reason:a.pid==='zmartin'?'ill':'',notify:true,asap:a.pid!=='zmartin',offer:true,fee:false};openModal(cancelForm)},
 'appt-cancel':()=>{const a=apptById(M.aid),p=pat(a.pid);a.st='cxl';a.cxl={reason:M.reason,at:nowTxt()};if(M.notify)textTo(a.pid,fill('cancel',{first:first(p.name),when:`${dayTxt(a.day)} at ${tm(a.start)}`}));if(M.fee)charge(a.pid,C.set.nsFee,'Late cancellation fee');
  if(M.asap&&!C.wait.some(w=>w.pid===a.pid&&w.st!=='booked'))C.wait.push({pid:a.pid,want:apTitle(a),col:a.col,codes:codesOf(a),pref:'Next open time',since:'Dec 4',st:'waiting',tooth:a.tooth});
  log(a.pid,`Cancelled ${tm(a.start)} · ${{ill:'illness',sched:'schedule conflict',cost:'cost',better:'feeling better',trans:'transportation',other:'other'}[M.reason]}`);const key=`${a.day}|${a.col}|${a.start}|${a.dur}`,off=M.offer;modal('');toast('Cancelled · the time is open');render();if(off){M={key};openModal(fillForm)}},
 fillslot:v=>{M={key:v};openModal(fillForm)},
 'wl-offer':v=>{const [i,...k]=v.split('|'),key=k.join('|'),w=C.wait[+i],[day,col,start]=k;w.st='offered';w.key=key;textTo(w.pid,fill('offer',{first:first(pat(w.pid).name),when:`${day===TODAY?'today':dayTxt(day)} at ${tm(+start)}`,who:room(col).short}));log(w.pid,'Offered the open time '+tm(+start));later(2600,'wlyes',{pid:w.pid,key});toast('Offer sent to '+pat(w.pid).name);refreshModal();render()},
 'wl-direct':v=>{const [i,day,col,start,dur]=v.split('|'),w=C.wait[+i];modal('');bookAppt({day,col,start:+start,dur:+dur,pid:w.pid,codes:w.codes,tooth:w.tooth,conf:true,notify:true,fromWait:true});w.st='booked';toast(`${pat(w.pid).name} booked at ${tm(+start)}`);render()},
 'wl-book':v=>{const [day,col,start,dur]=v.split('|'),w=C.wait.find(w=>w.key===v)||C.wait.find(w=>w.col===col&&w.st==='offered');if(!w)return;if(overlaps(day,col,+start,+dur).length){toast('That time is taken now');return}bookAppt({day,col,start:+start,dur:+dur,pid:w.pid,codes:w.codes,tooth:w.tooth,conf:true,notify:true,fromWait:true});w.st='booked';toast(`${pat(w.pid).name} booked at ${tm(+start)}`);render()},
 'wl-find':v=>{const w=C.wait[+v];newAppt({pid:w.pid,ps:presetFor(w.codes),tooth:w.tooth,col:w.col,lock:true})},
 'appt-save':()=>{const p=preset(M.ps);if(M.pid&&!isPat(M.pid))return;const a=bookAppt({day:M.day,col:M.col,start:M.start,dur:M.dur,pid:M.pid,codes:p[2].split(' '),tooth:M.tooth,conf:M.conf,kind:p[5],notify:M.notify,note:M.note,emg:M.ps==='emg'});if(M.tp){const t=C.tp.find(t=>t.id===M.tp);if(t)t.stage='sched'}modal('');C.date=a.day;toast(`Booked ${pat(a.pid).name}, ${dayTxt(a.day)} at ${tm(a.start)}`);if(C.view==='schedule')C.focus=a.id;render()},
 'appt-move':()=>{const a=apptById(M.aid),from=`${dayTxt(a.day)}, ${tm(a.start)}`,p=preset(M.ps);Object.assign(a,{day:M.day,col:M.col,start:M.start,dur:+M.dur,codes:p[2].split(' '),conf:!!M.conf,st:null});if(M.notify)textTo(a.pid,fill('moved',{first:first(pat(a.pid).name),when:`${dayTxt(a.day)} at ${tm(a.start)}`,who:room(a.col).short}));log(a.pid,`Moved from ${from} to ${dayTxt(a.day)}, ${tm(a.start)}`);if(a.pid==='dkim')fx().dkim='moved';modal('');toast('Moved to '+dayTxt(a.day)+', '+tm(a.start));render()},
 checkout:v=>{const a=apptById(v);if(!a)return;M={aid:v,lines:codesOf(a).map(c=>[c,a.tooth,true]),method:'',rcpt:true,next:a.pid==='marta'?'':C.tp.some(t=>t.pid===a.pid&&['acc','pres','view'].includes(t.stage))?'book':'recall',incl:false,n46:''};drawer('');openModal(checkoutForm)},
 'co-add':()=>{if(M.add){const a=apptById(M.aid);M.lines.push([M.add,a.tooth,true]);M.add=''}refreshModal()},
 'co-done':()=>{
  const a=apptById(M.aid),p=pat(a.pid),m=a.pid==='marta',lines=M.lines.filter(l=>l[2]).map(l=>[l[0],l[1]]),E=estimate(a.pid,lines),you=sum(E,'you'),ins=sum(E,'ins'),prevBal=m?0:Math.max(0,balance(a.pid)),due=you+(M.incl?prevBal:0);
  if(m){writeP(s=>{s.phase='after';s.late=0});C.seated.marta=false;C.clk=null}else a.st='done';
  a.codes=m?a.codes:lines.map(l=>l[0]);
  charge(a.pid,you,`${lines.map(l=>pName(l[0])+(l[1]?' #'+l[1]:'')).join(', ')}, your part`);
  let paidTxt='';
  if(due>0&&!['link','later','plan'].includes(M.method)){payRec(a.pid,due,methodName(M.method,p),apTitle(a),a.id);paidTxt=`${fmt(due)} paid, ${methodName(M.method,p)}`}
  if(M.method==='plan'){const each=Math.ceil(due/3);payRec(a.pid,each,p.card,'Payment plan 1 of 3',a.id);C.pre['pp:'+a.pid]={n:3,each,left:2};paidTxt=`plan of 3 × ${fmt(each)}`}
  if(M.method==='link'){textTo(a.pid,fill('paylink',{first:first(p.name),amount:fmt(due)}));later(3500,'paid',{pid:a.pid,amt:due});paidTxt='pay link sent'}
  if(M.method==='later')paidTxt='billed later';
  let cl='';if(ins>0&&eligSt(a.pid)==='ok'){cl=newClaim(a.pid,E.map(x=>[x.code,x.tooth,x.fee]),ins);if(m)C.claims.find(c=>c.id===cl).id='#51903',cl='#51903'}
  if(M.rcpt){const r=`Receipt from Inside Dental: ${apTitle(a)}, ${fmt(sum(E,'fee'))}.${ins?` Insurance pays about ${fmt(ins)}${cl?', claim '+cl+' is ready':''}.`:''} ${paidTxt?'You: '+paidTxt+'.':''}`;if(m)appMsg(r,'Emma · front desk');else textTo(a.pid,r)}
  log(a.pid,`Checked out · ${paidTxt||'nothing to pay'}${cl?' · claim '+cl:''}`);
  const nxt=M.next,n46=M.n46;modal('');toast(`Checked out ${p.name}${paidTxt?' · '+paidTxt:''}`);
  if(m&&n46){const [d,t]=n46.split('|'),D=DAYS46.find(x=>x.id===d);writeP(s=>{s.b46={...D,t}});log('marta',`Booked the crown prep ${D.d}, ${D.n}`)}
  if(!m&&nxt==='recall'){C.recall[a.pid]='in 6 months';}
  render();if(!m&&nxt==='book')ACT['newappt-p'](a.pid)},
 nextvisit:v=>ACT['newappt-p'](v),
 receipt:v=>{M={aid:v};openModal(receiptForm)},
 /* ---- notes ---- */
 note:v=>{const a=apptById(v),n=C.notes[v];M={aid:v,text:n?n.text:''};drawer('');openModal(noteForm,true)},
 'note-tpl':()=>{M.text=noteTpl(apptById(M.aid));refreshModal()},
 'note-save':()=>{C.notes[M.aid]={text:M.text,signed:false,by:me().name,at:nowTxt()};modal('');toast('Draft saved');render()},
 'note-sign':()=>{const a=apptById(M.aid);C.notes[M.aid]={text:M.text,signed:true,by:'Dr. Olivia Koval',at:nowTxt()};log(a.pid,'Clinical note signed: '+apTitle(a),'Dr. Olivia Koval');modal('');toast('Note signed and locked');render()},
 /* ---- new patients and leads ---- */
 'np-new':v=>{M={name:typeof v==='string'&&v&&v!=='undefined'?v:'',phone:'',email:'',dob:'',plan:'Self-pay',member:'',reason:'',forms:true,app:true};openModal(npForm)},
 'np-create':v=>{const L=LEADS[v];M={lead:v,name:L.name,phone:L.phone,email:L.email,dob:'',plan:L.plan,member:L.plan==='Self-pay'?'':'BY 4471 2290',reason:L.reason,forms:true,app:v!=='lgray'};openModal(npForm)},
 'np-save':()=>{const id=M.lead||('p'+(++C.seq)),base=mkPat([id,M.name,M.lead?LEADS[M.lead].age:35,M.phone,PLAN_LIST.indexOf(M.plan),0,'—','—',0]);
  const np={...base,email:M.email||base.email,dob:M.dob||base.dob,member:M.member||base.member,since:'2026',forms:M.forms?'sent':'done',invited:M.app,app:false,reason:M.reason,note:M.reason?'Reason: '+M.reason:''};C.newPats.unshift(np);
  if(PLANS[M.plan].type!=='none')C.elig[id]={st:'todo'};
  if(M.forms){textTo(id,fill('forms',{first:first(M.name)}),'text');later(id==='abello'?3200:5000,'forms',{pid:id})}
  if(M.app)textTo(id,`Get the Inside Dental app to confirm visits, chat with your dentist and pay: insidedental.app`,'text');
  log(id,'Patient created'+(M.forms?', forms sent':''));const lead=M.lead;modal('');toast(`${M.name} is a patient now${M.forms?' · forms sent':''}`);
  if(!lead)go('patient',{pid:id,ptab:'overview'});else render()},
 'np-resend':v=>{const id=v||C.sel&&inboxItems().find(x=>x.id===C.sel).pid;textTo(id,fill('forms',{first:first(pat(id).name)}),'text');toast('Forms sent again');render()},
 'np-wait':()=>{},
 'np-book':v=>{const st=12*60+30;if(overlaps(TODAY,'k',st,40).length){toast('12:30 PM is taken, pick another time');return ACT['newappt-p'](v)}const a=bookAppt({day:TODAY,col:'k',start:st,dur:40,pid:v,codes:['D0140','D0220'],tooth:30,conf:true,notify:true,emg:true});toast(`${pat(v).name} booked at 12:30 PM with Dr. Koval`);render()},
 callp:v=>{const p=pat(v);C.calls.push({pid:v,out:'called',at:nowTxt()});log(v,'Called '+p.phone);toast('Calling '+p.phone+' …')},
 pmsg:v=>go('patient',{pid:v,ptab:'msgs'}),
 callback:v=>{M={pid:v,out:'',note:''};openModal(callForm)},
 'call-save':()=>{C.calls.push({pid:M.pid,out:M.out,at:nowTxt()});const L={reached:'Talked',vm:'Left a voicemail',na:'No answer'}[M.out];noteTo(M.pid,`Call back: ${L}. ${M.note||''}`);log(M.pid,'Call back · '+L);modal('');toast('Call saved');render()},
 /* ---- inbox one-offs ---- */
 'dk-offer':()=>{const p=pat('dkim');textTo('dkim',fill('offer',{first:'Daniel',when:'Tue, Dec 8 at 5:30 PM',who:'Sofia Reyes'}));fx().dkim='offered';log('dkim','Offered Tue, Dec 8, 5:30 PM');later(2600,'dkyes',{});toast('Offer sent by text');render()},
 'dk-move':()=>{const a=C.appts.find(a=>a.pid==='dkim'&&a.day==='d7'&&!['cxl','moved'].includes(a.st));if(!a)return;if(overlaps('d8','h',17*60+30,60,a.id).length){toast('5:30 PM is taken now');return resched(a.id)}a.day='d8';a.start=17*60+30;a.conf=true;textTo('dkim',fill('moved',{first:'Daniel',when:'Tue, Dec 8 at 5:30 PM',who:'Sofia Reyes'}));log('dkim','Moved the cleaning to Tue, Dec 8, 5:30 PM');fx().dkim='moved';toast('Moved · Monday 2:30 PM is open again');render()},
 'ic-answer':()=>{const t='Hi Isaac, please keep taking apixaban as usual. An exam is completely safe on it, and so is a cleaning. Tell us if any bleeding does not stop. Dr. Koval';textTo('icohen',t,'text');(C.msgs.icohen[C.msgs.icohen.length-1]).by='Dr. Olivia Koval';fx().icohen='answered';log('icohen','Dr. Koval answered about the blood thinner','Dr. Olivia Koval');later(2600,'reply',{pid:'icohen',t:'Thank you, doctor. See you at 5.'});toast('Answer sent by text');render()},
 'lab-ask':v=>{fx().lab2='asked';log('aromano','Asked Hudson Ceramics about case L-203');later(2800,'labreply',{});toast('Message sent to Hudson Ceramics');render()},
 'rev-thank':()=>{textTo('trossi',fill('review',{first:'Tom'}),'review');fx().trossi=1;log('trossi','Replied to the review');toast('Reply posted on Google');render()},
 'mc-reply':()=>{textTo('mchen','Hi Mei! Yes, we are in network with Bayside Dental HMO. Want us to book a first visit? We have evenings too.','text');fx().mchen=1;later(2600,'reply',{pid:'mchen',t:'Great! Next week, any evening after 5 works.'});toast('Text sent');render()},
 'ko-self':v=>{C.pats.kobrien={...(C.pats.kobrien||{}),plan:'Self-pay'};C.elig.kobrien={st:'self'};fx().kobrien=1;textTo('kobrien','Hi Kevin, it is Inside Dental. Your Northline plan shows as ended on Nov 30. Today\'s denture adjustment is $90. If you have a new plan, bring the card and we will update it.','text');log('kobrien','Switched to self-pay, coverage ended Nov 30');modal('');toast('Switched to self-pay and texted Kevin');render()},
 'freq-tell':v=>{textTo(v,`Hi ${first(pat(v).name)}, a heads-up from Inside Dental: your plan covers cleanings 6 months apart, so today's cleaning is $160 out of pocket. From Dec 9 it is covered. Want to move it?`,'text');log(v,'Told about the 6-month cleaning limit');modal('');toast('Text sent');render()},
 /* ---- eligibility and claims ---- */
 elig:v=>{M={pid:v};drawer('');openModal(eligForm)},
 'elig-run':v=>{M={pid:v,busy:true};openModal(eligForm);setTimeout(()=>{const id=v;if(id==='kobrien'){C.elig.kobrien={st:'inactive',at:'Today'};fx().kobrienAt=nowTxt();notify('Coverage ended: Kevin O\'Brien','Northline ended Nov 30',{view:'inbox',sel:'s-kobrien'},'kobrien')}else if(id==='marta'){C.elig.marta={st:'ok',at:'Today'};if(!C.claims.some(c=>c.pid==='marta')){const c=insCalc();C.claims.push({id:'#51807',pid:'marta',date:'Nov 12',lines:[['D0150',0,95],['D0330',0,145]],st:'draft',est:c.c12.ins,hist:[],att:[]},{id:'#51842',pid:'marta',date:'Nov 20',lines:[['D3330',30,1050],['D2950',30,150]],st:'draft',est:c.r20.ins,hist:[],att:[]})}if(mAfter()&&!C.claims.some(c=>c.id==='#51903'))C.claims.push({id:'#51903',pid:'marta',date:'Dec 4',lines:[['D2391',19,220]],st:'draft',est:insCalc().f36.ins,hist:[],att:[]})}else{const PL=PLANS[planOf(id)];C.elig[id]={...(C.elig[id]||{}),st:'ok',at:'Today',dedLeft:id==='ebrooks'?75:(C.elig[id]||{}).dedLeft??0,maxLeft:(C.elig[id]||{}).maxLeft??PL.max}}
  log(id,'Eligibility checked: '+(C.elig[id].st==='inactive'?'coverage ended':'active'));M.busy=false;saveC();if(modalFn===eligForm&&M.pid===id)refreshModal();render()},1100)},
 verifyall:v=>{const ids=[...new Set(apptsOn(v||TODAY).map(a=>a.pid))].filter(id=>eligSt(id)==='todo');ids.forEach(id=>{if(id==='kobrien'){C.elig.kobrien={st:'inactive',at:'Today'};fx().kobrienAt=nowTxt();notify('Coverage ended: Kevin O\'Brien','Northline ended Nov 30',{view:'inbox',sel:'s-kobrien'},'kobrien')}else if(id==='marta'){ACT['elig-run']('marta');modal('')}else{const PL=PLANS[planOf(id)];C.elig[id]={...(C.elig[id]||{}),st:'ok',at:'Today',dedLeft:(C.elig[id]||{}).dedLeft??PL.ded,maxLeft:(C.elig[id]||{}).maxLeft??PL.max}}});log(null,`Eligibility checked for ${ids.length} patients`);toast(`Checked ${ids.length}: ${ids.filter(i=>C.elig[i]&&C.elig[i].st==='inactive').length} inactive${ids.includes('jlee')?', 1 frequency limit':''}`);render()},
 claim:v=>{M={id:v,pa:false,nar:false};drawer('');openModal(claimForm,true)},
 'cl-submit':(v,el,quiet)=>{const c=C.claims.find(x=>x.id===v);c.st='sub';c.hist.push(['Today '+nowTxt(),'Submitted electronically']);log(c.pid,`Claim ${c.id} submitted`);later(1800,'ack',{id:c.id});if(!quiet){toast(`Claim ${c.id} submitted`);refreshModal();render()}},
 'claims-all':()=>{C.claims.filter(c=>c.st==='draft').forEach(c=>ACT['cl-submit'](c.id,null,true));toast('All drafts submitted');render()},
 'cl-status':v=>{const c=C.claims.find(x=>x.id===v);c.hist.push(['Today '+nowTxt(),c.st==='sub'?'Status: received, in review':'Status: approved, payment scheduled']);refreshModal();render()},
 'cl-post':(v,el,quiet)=>{const c=C.claims.find(x=>x.id===v);c.st='paid';c.paid=c.eraAmt;c.paidOn='Today';c.hist.push(['Today '+nowTxt(),`Payment posted ${fmt(c.eraAmt)}${c.eraAdj?`, write-off ${fmt(c.eraAdj)}`:''}`]);log(c.pid,`Insurance payment ${fmt(c.eraAmt)} posted to ${c.id}`);if(c.pid==='marta'&&refundDue()>0)notify('Refund due: Marta Ellis',`${fmt(refundDue())} back to her card`,{view:'billing',bt:'ref'},'marta');if(!quiet){toast('Payment posted');refreshModal();render()}},
 'era-all':()=>{C.claims.filter(c=>c.st==='era').forEach(c=>ACT['cl-post'](c.id,null,true));toast('All payments posted');render()},
 'cl-resubmit':v=>{const c=C.claims.find(x=>x.id===v);c.att=['Periapical X-ray, tooth 14 · Oct 22',...(M.nar?['Narrative by Dr. Koval']:[])];c.st='sub';c.reason='';c.hist.push(['Today '+nowTxt(),'Resubmitted with the X-ray'+(M.nar?' and a narrative':'')]);log(c.pid,`Claim ${c.id} resubmitted`);later(2000,'ack',{id:c.id});toast('Resubmitted');refreshModal();render()},
 /* ---- money ---- */
 payment:v=>{const pid=v||'icohen';M={pid,amt:Math.max(0,balance(pid))||'',method:'',rcpt:true};drawer('');openModal(payForm)},
 'pay-save':()=>{const p=pat(M.pid);payRec(M.pid,+M.amt,methodName(M.method,p),'Account balance');if(M.rcpt)textTo(M.pid,`Thank you! We received ${fmt(+M.amt)}. Receipt: insidedental.app/r`);log(M.pid,`Payment ${fmt(+M.amt)} · ${methodName(M.method,p)}`);modal('');toast(`Payment ${fmt(+M.amt)} taken`);render()},
 paylink:v=>{const p=pat(v),b=balance(v);textTo(v,fill('paylink',{first:first(p.name),amount:fmt(b)}));C.pre['pl:'+v]='Today '+nowTxt();log(v,`Pay link sent for ${fmt(b)}`);later(3500,'paid',{pid:v,amt:b});toast('Pay link sent');render()},
 'paylink-all':()=>{allPats().filter(p=>balance(p.id)>0&&!C.pre['pl:'+p.id]).forEach(p=>ACT.paylink(p.id));toast('Pay links sent');render()},
 payplan:v=>{M={pid:v,n:6,down:0,send:true};openModal(planForm)},
 balance:v=>go('patient',{pid:v,ptab:'ins'}),
 'plan-save':()=>{const t=M.tp?C.tp.find(x=>x.id===M.tp):null,total=t?tpYou(t):balance(M.pid),down=Math.round(total*(+M.down||0)/100),n=+M.n||6,each=Math.ceil((total-down)/n);
  if(t){t.fin={n,each,down};t.sig=[...t.sig.filter(s=>!/monthly/i.test(s)),'Monthly plan sent'];if(M.send){textTo(t.pid,`Hi ${first(pat(t.pid).name)}, here is the monthly plan for ${t.title}: ${n} payments of ${fmt(each)}, 0% interest. Sign here: insidedental.app/sign`);later(3000,'finyes',{tp:t.id,pid:t.pid})}}
  else{C.pre['pp:'+M.pid]={n,each,left:n};if(down)payRec(M.pid,down,pat(M.pid).card,'Payment plan, down payment');if(M.send)textTo(M.pid,`Your payment plan: ${n} payments of ${fmt(each)}. Sign here: insidedental.app/sign`)}
  log(M.pid||t.pid,`Payment plan ${n} × ${fmt(each)}`);modal('');toast('Payment plan created');render()},
 refund:v=>{M={pid:v,tell:true};drawer('');openModal(refundForm)},
 'refund-save':()=>{const p=pat(M.pid),amt=M.pid==='marta'?refundDue():-balance(M.pid);payRec(M.pid,-amt,p.card,'Refund');if(M.pid==='marta'){C.refund={amt,at:'Today '+nowTxt(),to:p.card};if(M.tell)appMsg(`Your refund of ${fmt(amt)} is on the way to your ${p.card}. It takes 3 to 5 business days.`,'Nora · billing')}else if(M.tell)textTo(M.pid,`We refunded ${fmt(amt)} to your ${p.card}.`);log(M.pid,`Refund ${fmt(amt)} to ${p.card}`);modal('');toast('Refund sent');render()},
 'day-close':()=>{if(C.closed){toast('The day is already closed');return}M={cash:''};openModal(closeForm)},
 'close-save':()=>{C.closed=true;log(null,`Day closed · collected ${fmt(collected())}`);modal('');toast('Day closed · report sent to the owner');render()},
 /* ---- treatment plans ---- */
 'tp-present':v=>{const t=C.tp.find(x=>x.id===v),p=pat(t.pid);if(p.app)textTo(t.pid,`Dr. Koval sent your plan: ${t.title}. Open it in the app to see prices with your insurance.`,'app');else textTo(t.pid,fill('plan',{first:first(p.name)}),'text');t.stage=t.stage==='new'?'pres':t.stage;t.age='today';t.sig=[...new Set([...t.sig.filter(s=>s!=='Texts only'),p.app?'Sent in the app':'Sent by text'])];log(t.pid,'Treatment plan sent: '+t.title);if(t.pid==='icohen')later(3000,'tpyes',{tp:t.id,pid:t.pid});toast('Plan sent');render()},
 'tp-accept':v=>{const t=C.tp.find(x=>x.id===v);t.stage='acc';t.sig=['Accepted at the desk'];log(t.pid,'Plan accepted: '+t.title);toast('Marked accepted');render()},
 'tp-decline':v=>{const t=C.tp.find(x=>x.id===v);t.stage='dec';t.reason='Not now';log(t.pid,'Plan declined: '+t.title);toast('Marked declined · follow up in 3 months');render()},
 'tp-reopen':v=>{const t=C.tp.find(x=>x.id===v);t.stage='pres';t.age='today';render()},
 'tp-fin':v=>{const t=C.tp.find(x=>x.id===v);M={tp:v,pid:t.pid,n:6,down:0,send:true};drawer('');openModal(planForm)},
 'tp-book':v=>{const t=C.tp.find(x=>x.id===v);t.stage=t.stage==='sched'?'sched':'acc';drawer('');const codes=t.items.map(i=>i[0]),both=codes.length===2&&codes.every(c=>c==='D2391');newAppt({pid:t.pid,ps:both?'f2':presetFor([codes.find(c=>c!=='D2950')||codes[0]]),tooth:t.items[0][1],lock:true,tp:t.id,day:'d7'})},
 addtx:v=>{const [pid,tooth]=v.split('|');C.tp.push({id:nid('tp'),pid,title:`Filling #${tooth}`,items:[['D2391',+tooth]],stage:'new',sig:['Added by Dr. Koval'],age:'today'});log(pid,`Added filling #${tooth} to the plan`,'Dr. Olivia Koval');toast('Added to the plan');go('patient',{pid,ptab:'plan'})},
 /* ---- lab ---- */
 'lab-new':v=>{const [pid,tooth]=String(v).split('|');let l=C.lab.find(l=>l.pid===pid&&l.tooth===+tooth&&l.st!=='seated');if(!l){l={id:'L-'+(201+C.lab.length),pid,tooth:+tooth||30,item:'Zirconia crown',shade:'A2',lab:'Brooklyn Dental Lab',st:'plan',seat:pid==='marta'&&P.b46?`${P.b46.n}`:''};C.lab.push(l)}ACT['lab-rx'](l.id)},
 'lab-rx':v=>{const l=C.lab.find(x=>x.id===v);M={id:v,tooth:l.tooth,item:l.item,shade:l.shade||'A2',lab:l.lab,scan:true,note:''};drawer('');openModal(labForm)},
 'lab-save':(v,el,send)=>{const l=C.lab.find(x=>x.id===M.id);Object.assign(l,{item:M.item,shade:M.shade,lab:M.lab,note:M.note,st:'rx'});log(l.pid,`Lab prescription ${l.id}: ${l.item}, ${l.shade}`);if(send){ACT['lab-send'](l.id,null,1)}modal('');toast(send?'Sent to '+l.lab:'Prescription saved');render()},
 'lab-savesend':()=>ACT['lab-save'](null,null,1),
 'lab-send':(v,el,quiet)=>{const l=C.lab.find(x=>x.id===v);l.st='sent';l.sent='Dec 4';l.due=l.lab==='Hudson Ceramics'?'Dec 14':'Dec 11';log(l.pid,`Lab case ${l.id} sent to ${l.lab}`);later(2400,'labprod',{id:l.id});if(!quiet){toast('Sent to '+l.lab);render()}},
 'lab-ship':v=>{const l=C.lab.find(x=>x.id===v);l.st='ship';log(l.pid,`Lab case ${l.id} shipped`);render()},
 'lab-recv':v=>{const l=C.lab.find(x=>x.id===v);l.st='recv';l.got='Dec 4';log(l.pid,`Lab case ${l.id} received`);toast('Received · ready to seat');render()},
 'lab-seat':v=>{const l=C.lab.find(x=>x.id===v);l.st='seated';log(l.pid,`Crown #${l.tooth} seated`);render()},
 /* ---- recall ---- */
 'recall-one':v=>{const p=pat(v);textTo(v,fill('recall',{first:first(p.name)}));C.recall[v]='sent';log(v,'Recall reminder sent');if(v==='ehughes')later(3000,'recallyes',{pid:v});render()},
 'recall-all':()=>{const L=recallList().filter(x=>!C.recall[x.p.id]);L.forEach(x=>{textTo(x.p.id,fill('recall',{first:first(x.p.name)}));C.recall[x.p.id]='sent'});log(null,`Recall reminders sent to ${L.length}`);if(L.some(x=>x.p.id==='ehughes'))later(3000,'recallyes',{pid:'ehughes'});toast(`Recall sent to ${L.length} patients`);render()},
 /* ---- X-rays ---- */
 xrfind:()=>{drawer('');openModal(xrForm)},
 'xr-watch':()=>{C.xr.m14='watch';log('marta','#14 finding: watch, recheck in 6 months','Dr. Olivia Koval');modal('');toast('Marked to watch');render()},
 'xr-no':()=>{C.xr.m14='no';log('marta','#14 finding rejected','Dr. Olivia Koval');modal('');toast('Finding rejected');render()},
 'xr-share':v=>{textTo(v,'Your X-ray and what we found are in your Inside Dental account.');toast('Shared');render()},
 /* ---- patient ---- */
 pedit:v=>{const p=pat(v);M={pid:v,phone:p.phone,email:p.email||'',plan:planOf(v),member:p.member||'',alerts:(p.alerts||[]).join('\n')};openModal(editForm)},
 'edit-save':()=>{if(M.pid!=='marta'){const o={phone:M.phone,email:M.email,plan:M.plan,member:M.member,alerts:M.alerts.split('\n').map(s=>s.trim()).filter(Boolean)};const n=C.newPats.find(x=>x.id===M.pid);if(n)Object.assign(n,o);else C.pats[M.pid]={...(C.pats[M.pid]||{}),...o};if(PLANS[M.plan].type!=='none'&&eligSt(M.pid)==='self')C.elig[M.pid]={st:'todo'};log(M.pid,'Details updated')}modal('');toast('Saved');render()},
 /* ---- settings ---- */
 'set-chatTo':()=>{C.set.chatTo=C.set.chatTo==='koval'?'emma':'koval';render()},
 /* ---- scenarios ---- */
 'flow-start':v=>flowStart(v),'flow-stop':()=>{C.flow=null;render()},'flow-go':v=>flowGo(v),'flow-min':()=>{C.flowMin=!C.flowMin;guide()},
 'demo-reset':()=>{if(!confirm('Reset the clinic data and Marta\'s app to the start?'))return;localStorage.removeItem(CKEY);localStorage.setItem(SKEY,JSON.stringify({ob:null}));loadC();readP();lastSig=sig();go('today');toast('Demo reset')}
};
/* settings toggles: set-key or set-remind-key */
function setToggle(a){const k=a.slice(4);if(k.startsWith('remind-')){const r=k.slice(7);C.set.remind[r]=!C.set.remind[r]}else C.set[k]=!C.set[k];render()}

/* ---------- things that happen a moment later: replies, payer answers, forms ---------- */
const EV={
 confirms:()=>{const L=C.appts.filter(a=>dayOf(a.day).date>=4&&apSt(a)==='unc');for(const a of L){if(a.pid==='radeyemi')continue;if(a.pid==='fkhan'){fromThem('fkhan','Can I come Monday morning instead? Afternoons are hard this week.');C.ibx.push({id:nid('x'),type:'fkhan',pid:'fkhan',ch:'text',time:nowTxt(),data:{}});popLive('Fatima Khan','"Can I come Monday morning instead?"',{view:'inbox',sel:C.ibx[C.ibx.length-1].id},'msg');continue}
  fromThem(a.pid,'C');if(C.set.autoConfirm)a.conf=true;C.ibx.push({id:nid('x'),type:'conf',pid:a.pid,ch:pat(a.pid).app?'app':'text',time:nowTxt(),data:{when:`${dayTxt(a.day)}, ${tm(a.start)}`}})}
  notify(`${L.filter(a=>!['radeyemi','fkhan'].includes(a.pid)).length} patients confirmed by reply`,'Auto-confirmed',{view:'schedule'})},
 conf1:d=>{const a=apptById(d.aid);if(!a||a.pid==='radeyemi'||apSt(a)!=='unc')return;fromThem(a.pid,'C');a.conf=true;C.ibx.push({id:nid('x'),type:'conf',pid:a.pid,ch:'text',time:nowTxt(),data:{when:`${dayTxt(a.day)}, ${tm(a.start)}`}});popLive(pat(a.pid).name,'Confirmed by reply',null,'check')},
 dkyes:()=>{fromThem('dkim','YES, perfect. Thanks!');fx().dkim='yes';popLive('Daniel Kim','"YES, perfect. Thanks!"',{view:'inbox',sel:'s-dkim'},'msg')},
 wlyes:d=>{fromThem(d.pid,'Yes! I\'ll take it.');const [day,col,start]=d.key.split('|');C.ibx.push({id:nid('x'),type:'wlyes',pid:d.pid,ch:pat(d.pid).app?'app':'text',time:nowTxt(),data:{key:d.key,when:`${day===TODAY?'today':dayTxt(day)} at ${tm(+start)}`}});popLive(pat(d.pid).name,'"Yes! I\'ll take it."',{view:'inbox',sel:C.ibx[C.ibx.length-1].id},'msg')},
 forms:d=>{const n=C.newPats.find(p=>p.id===d.pid);if(!n)return;n.forms='done';if(d.pid==='abello')n.alerts=['Allergic to penicillin'];log(d.pid,'Health history completed online','Patient');notify(`${n.name} completed the forms`,'Health history and consents',{view:'patient',pid:d.pid,ptab:'docs'},d.pid);popLive(n.name,'Completed the health history',{view:'inbox',sel:d.pid==='abello'?'s-abello':undefined},'doc')},
 ack:d=>{const c=C.claims.find(x=>x.id===d.id);if(!c||c.st!=='sub')return;c.st='acc';const PL=PLANS[planOf(c.pid)]||{};c.hist.push(['Today '+nowTxt(),`Accepted by ${PL.payer||'the payer'}`]);C.ibx.push({id:nid('x'),type:'ack',pid:c.pid,ch:'ins',time:nowTxt(),to:'nora',data:{id:c.id,payer:PL.payer}});
  if(c.pid==='marta'||c.id==='#48213'||c.id==='#51851')later(3200,'era',{id:c.id})},
 era:d=>{const c=C.claims.find(x=>x.id===d.id);if(!c||c.st!=='acc')return;c.st='era';c.eraAmt=c.est;c.eraAdj=0;c.hist.push(['Today '+nowTxt(),`Payment received ${fmt(c.est)}`]);const n=C.claims.filter(x=>x.st==='era').length;C.ibx=C.ibx.filter(x=>x.type!=='era');C.ibx.push({id:nid('x'),type:'era',pid:c.pid,ch:'ins',time:nowTxt(),to:'nora',data:{n}});notify(`Insurance paid ${fmt(c.est)}`,`${c.id} · ${pat(c.pid).name}`,{view:'billing',bt:'claims'},c.pid)},
 paid:d=>{if(balance(d.pid)<=0)return;const amt=balance(d.pid);payRec(d.pid,amt,'Pay link, card','Pay link');C.ibx.push({id:nid('x'),type:'paid',pid:d.pid,ch:'text',time:nowTxt(),to:'nora',data:{amt}});log(d.pid,`Paid ${fmt(amt)} from the pay link`,'Patient');popLive(pat(d.pid).name,`Paid ${fmt(amt)} from the link`,{view:'billing',bt:'pay'},'card')},
 reply:d=>{fromThem(d.pid,d.t);popLive(pat(d.pid).name,`"${esc(d.t)}"`,{view:'inbox',sel:{icohen:'s-icohen',mchen:'s-mchen'}[d.pid]},'msg')},
 labreply:()=>{fx().lab2='ok';const l=C.lab.find(x=>x.id==='L-203');l.note='Ships Mon 9 AM, arrives by noon';l.due='Dec 7, noon';C.ibx.push({id:nid('x'),type:'labreply',pid:'aromano',ch:'lab',time:nowTxt(),data:{}});popLive('Hudson Ceramics','Ships Monday 9 AM, arrives by noon',{view:'lab'},'lab')},
 labprod:d=>{const l=C.lab.find(x=>x.id===d.id);if(l&&l.st==='sent'){l.st='prod';notify(`${l.lab} started case ${l.id}`,`${l.item} #${l.tooth} · due ${l.due}`,{view:'lab'},l.pid)}},
 recallyes:d=>{fromThem(d.pid,'Yes please, any Monday or Tuesday morning.');C.recall[d.pid]='replied';C.ibx.push({id:nid('x'),type:'recallyes',pid:d.pid,ch:'app',time:nowTxt(),data:{}});popLive(pat(d.pid).name,'"Yes please, any Monday or Tuesday morning."',{view:'inbox',sel:C.ibx[C.ibx.length-1].id},'msg')},
 tpyes:d=>{fromThem(d.pid,'OK, let\'s do it. Can it be one visit?');const t=C.tp.find(x=>x.id===d.tp);t.stage='acc';t.sig=['Accepted from the text link'];C.ibx.push({id:nid('x'),type:'tpyes',pid:d.pid,ch:'text',time:nowTxt(),data:{tp:d.tp}});popLive(pat(d.pid).name,'Accepted the plan',{view:'inbox',sel:C.ibx[C.ibx.length-1].id},'plan')},
 finyes:d=>{fromThem(d.pid,'Signed, thank you!');const t=C.tp.find(x=>x.id===d.tp);t.stage='acc';t.sig=['Monthly plan signed'];C.ibx.push({id:nid('x'),type:'finyes',pid:d.pid,ch:'text',time:nowTxt(),data:{tp:d.tp}});popLive(pat(d.pid).name,'Signed the payment plan',{view:'inbox',sel:C.ibx[C.ibx.length-1].id},'sign')},
 predok:()=>{const c=insCalc(2027);C.pred.st='ok';C.ibx.push({id:nid('x'),type:'predok',pid:'marta',ch:'ins',time:nowTxt(),to:'nora',data:{ins:c.imp.ins+c.crown.ins,you:c.imp.you+c.crown.you}});notify('Pre-authorization approved','Marta Ellis · crown #30',{view:'inbox',sel:C.ibx[C.ibx.length-1].id},'marta')}
};
function tick(){const now=Date.now(),due=C.pend.filter(e=>e.at<=now);if(!due.length)return;C.pend=C.pend.filter(e=>e.at>now);for(const e of due){try{EV[e.kind]&&EV[e.kind](e.data||{})}catch(err){console.error(err)}}saveC();render();if(modalFn&&$('modal').classList.contains('on'))refreshModal()}
