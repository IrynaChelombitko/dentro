/* Inbox: requests from the patient app, texts, the website, phone, the lab and insurance. */
const fx=()=>C.fx||(C.fx={});
const apptOf=(pid,day)=>C.appts.find(a=>a.pid===pid&&(!day||a.day===day)&&!['cxl','moved'].includes(a.st));
const bookedSince=pid=>C.appts.some(a=>a.pid===pid&&a.src==='desk'&&!['cxl','moved'].includes(a.st));
/* generated items: {id,type,pid,ch,time,data} → full item through IBT */
const IBT={
 conf:x=>({kind:'Confirmed',tag:'g',title:'Replied C to the reminder',text:`Visit on ${x.data.when} is confirmed automatically.`,act:[],auto:1}),
 fkhan:x=>{const a=apptOf('fkhan',TODAY);return {kind:'Reschedule',tag:'b',title:'Can I come Monday morning instead?',text:'Replied to the reminder for today 4:30 PM. Mornings before 11 work for her.',act:a?[['resched','Find a Monday morning',a.id]]:[],doneIf:!a}},
 wlyes:x=>{const done=C.appts.some(a=>a.pid===x.pid&&a.fromWait);return {kind:'ASAP list',tag:'g',title:`Yes! I\'ll take ${x.data.when}`,text:'Replied to the open-slot offer.',act:done?[]:[['wl-book',`Book ${first(pat(x.pid).name)} at ${x.data.when}`,x.data.key]],doneIf:done}},
 recallyes:x=>{const b=bookedSince(x.pid);return {kind:'Recall',tag:'b',title:'Yes please, any Monday or Tuesday morning',text:'Replied to the 6-month recall text.',act:b?[]:[['newappt-p','Book a cleaning',x.pid]],doneIf:b}},
 tpyes:x=>{const t=C.tp.find(t=>t.id===x.data.tp)||{};return {kind:'Plan accepted',tag:'g',title:'OK, let\'s do it. Can it be one visit?',text:`Accepted "${t.title}" from the text link.`,act:t.stage==='sched'?[]:[['tp-book','Book both fillings in one visit',t.id]],doneIf:t.stage==='sched'}},
 finyes:x=>({kind:'Payment plan',tag:'g',title:'Signed, thank you!',text:'Signed the monthly payment plan for the crown.',act:[['tp-book','Book the crown',x.data.tp]],doneIf:(C.tp.find(t=>t.id===x.data.tp)||{}).stage==='sched'}),
 paid:x=>({kind:'Paid',tag:'g',title:`Paid ${fmt(x.data.amt)} from the text link`,text:'Card payment posted to the account automatically.',act:[],auto:1}),
 labreply:x=>({kind:'Lab',tag:'',title:'Hudson Ceramics: ships Monday 9 AM',text:'Arrives by noon on Mon, Dec 7. Seat stays on Tue, Dec 8.',act:[['labcase','Open lab case','L-203']]}),
 era:x=>({kind:'Insurance payment',tag:'g',title:`${x.data.n} payment${x.data.n>1?'s':''} received`,text:'Electronic remittance from the clearinghouse. Post them to close the claims.',act:[['billtab','Post payments','claims']],doneIf:!C.claims.some(c=>c.st==='era')}),
 ack:x=>({kind:'Claim',tag:'b',title:`Claim ${x.data.id} accepted by ${x.data.payer}`,text:'The payer received it. Payment usually comes in 10 to 14 days.',act:[['claim','Open claim',x.data.id]],auto:1}),
 predok:x=>({kind:'Pre-authorization',tag:'g',title:`Crown #30 estimate approved: insurance pays ${fmt(x.data.ins)}`,text:`Marta pays ${fmt(x.data.you)} in January. Tell her in the app.`,act:C.pred&&C.pred.told?[]:[['pred-tell','Tell Marta in the app']],doneIf:C.pred&&C.pred.told})};
function inboxItems(){
 const L=[],p=mPhase(),d=mDay(),chat=P.chat||[],F=fx();
 /* Marta, from the app */
 if(p==='before')L.push({id:'m-unc',pid:'marta',ch:'app',kind:'Unconfirmed',tag:'a',time:'8:05 AM',title:'Filling not confirmed yet',text:`The app reminded her about ${visitTxt()}. No answer so far.`,act:[['m-confirm','Mark confirmed (called)'],['m-nudge','Send a nudge'],['resched','Reschedule','marta']]});
 if(d.id!=='d4'||mTime()!=='10:30')L.push({id:'m-res-'+d.id+mTime(),pid:'marta',ch:'app',kind:'Moved in the app',tag:'b',time:'Today',title:`Moved her filling to ${visitTxt()}`,text:'She picked a free time of Dr. Koval in the app. The schedule is already updated and the old time is free again.',act:[]});
 if(P.late&&p==='day')L.push({id:'m-late-'+P.late+d.id,pid:'marta',ch:'app',kind:'Running late',tag:'r',time:tm(toMin(mTime())-20),title:`Running ${P.late} min late`,text:`Tapped "Running late" in the app. New arrival ${tm(toMin(mTime())+P.late)}. Policy: we hold the chair for ${C.set.lateMin} minutes.`,act:P.late<=C.set.lateMin?[['m-hold','Hold the chair'],['m-later','Offer 3:00 PM today']]:[['m-later','Offer 3:00 PM today'],['m-hold','Hold the chair anyway']]});
 if(p==='checkedin')L.push({id:'m-in-'+d.id,pid:'marta',ch:'app',kind:'Checked in',tag:'g',time:tm(toMin(mTime())-3),title:'Checked in from the app',text:'Tapped "I\'m here" at the front door. Room 3 with Dr. Koval.',act:C.seated.marta?[]:[['m-seat','Seat in Room 3']],doneIf:C.seated.marta});
 chat.forEach((m,i)=>{if(!m.me)return;const nx=chat[i+1];if(nx&&nx.saved)return;const answered=chat.slice(i+1).some(x=>!x.me);L.push({id:'m-chat-'+i,pid:'marta',ch:'app',kind:answered?'Answered':'Message',tag:answered?'':'b',time:'Today',title:answered?'Answered: '+m.t:'New message for Dr. Koval',text:m.t,chat:1,doneIf:answered,to:C.set.chatTo,act:[]})});
 const asked=P.asked||[];if(asked.length)L.push({id:'m-faq-'+asked.length,pid:'marta',ch:'app',kind:'Saved answer',tag:'',time:'Today',title:`Asked "${asked[asked.length-1]}"`,text:'The app answered with Dr. Koval\'s saved answer. Nothing to do unless she writes back.',act:[],auto:1});
 if(P.ins){const v=eligSt('marta')==='ok',mc=C.claims.filter(c=>c.pid==='marta'&&c.id!=='#51903');const sent=mc.length&&mc.every(c=>c.st!=='draft');
  L.push({id:'m-ins',pid:'marta',ch:'app',kind:'Insurance',tag:'b',time:'Today',title:'Insurance card added: Harbor Dental PPO',text:'Member ID HD 2093 4417, group 20417. Check eligibility, then file claims for Nov 12 and Nov 20. She paid those herself, so the insurance part comes back to her as a refund.',to:'nora',act:!v?[['m-verify','Check eligibility']]:!sent?[['m-claims','Submit both claims']]:[['billtab','Open claims','claims']],doneIf:v&&sent})}
 if(P.b46)L.push({id:'m-b46',pid:'marta',ch:'app',kind:'Booked in the app',tag:'g',time:'Today',title:`Crown prep and 3D scan, tooth 30: ${P.b46.d}, ${P.b46.n}, ${t12(P.b46.t)}`,text:'Dr. Miller, 60 min. A lab case for the crown is ready to prepare.',act:C.lab.some(l=>l.pid==='marta')?[]:[['lab-new','Start the lab case','marta|30']],doneIf:C.lab.some(l=>l.pid==='marta')});
 if(P.bC)L.push({id:'m-bC',pid:'marta',ch:'app',kind:'Booked in the app',tag:'g',time:'Today',title:`Cleaning: ${P.bC.d}, ${P.bC.n}, ${t12(P.bC.t)}`,text:'Sofia Reyes, 50 min. Covered 100% by her insurance.',act:[],auto:1});
 /* everyone else */
 const ab=isPat('abello'),abp=pat('abello'),abk=apptOf('abello');
 L.push({id:'s-abello',pid:'abello',ch:'web',kind:'New patient',tag:'r',time:'7:48 AM',title:'Toothache, can I come today?',text:'Lower right, since last night, worse with cold. Booked a call-back on the website. No insurance.',
  act:!ab?[['np-create','Create patient and send forms','abello']]:abp.forms!=='done'?[['np-wait','Waiting for the health history',null,1],['np-resend','Resend the forms','abello']]:!abk?[['np-book','Book the emergency slot, 12:30 PM','abello'],['newappt-p','Pick another time','abello']]:[],doneIf:!!abk});
 const dk=apptOf('dkim','d7')||C.appts.find(a=>a.pid==='dkim'&&a.day==='d8'&&!['cxl','moved'].includes(a.st));
 L.push({id:'s-dkim',pid:'dkim',ch:'text',kind:'Reschedule',tag:'b',time:'7:31 AM',title:'Can I move Monday\'s cleaning to after 5?',text:'Any day next week after 5 PM works for him.',
  act:F.dkim==='moved'||(dk&&dk.day==='d8')?[]:F.dkim==='yes'?[['dk-move','Move to Tue, Dec 8, 5:30 PM']]:F.dkim==='offered'?[['np-wait','Waiting for his reply',null,1]]:[['dk-offer','Offer Tue, Dec 8, 5:30 PM'],['resched','Pick another time',dk&&dk.id]],doneIf:F.dkim==='moved'});
 const zm=C.appts.find(a=>a.pid==='zmartin'&&a.day===TODAY),zfilled=zm&&zm.st==='cxl'&&overlaps(TODAY,'h',zm.start,zm.dur).length;
 L.push({id:'s-zmartin',pid:'zmartin',ch:'app',kind:'Cancellation',tag:'r',time:'7:52 AM',title:'Fever, can\'t make it at 1:30 PM today',text:'Wrote in the app chat. Less than 24 hours before the visit, illness is a waived reason.',
  act:zm&&zm.st!=='cxl'?[['cancel','Cancel the 1:30 PM visit',zm.id],['resched','Move it instead',zm.id]]:zfilled?[]:[['fillslot','Fill 1:30 PM from the ASAP list',`${TODAY}|h|${13*60+30}|60`]],doneIf:zfilled||(zm&&zm.st==='moved')});
 const ic=C.ib['s-icohen']||{};
 L.push({id:'s-icohen',pid:'icohen',ch:'text',kind:'Clinical question',tag:'a',time:'7:40 AM',title:'Do I stop my blood thinner before the exam?',text:'Exam today at 5:00 PM with Dr. Koval. Takes apixaban.',to:'emma',
  act:(ic.to||'emma')!=='koval'?[['assign','Assign to Dr. Koval','koval']]:[['ic-answer','Reply: keep taking it']],doneIf:F.icohen==='answered'});
 const den=C.claims.find(c=>c.id==='#48213');
 L.push({id:'s-pnair',pid:'pnair',ch:'ins',kind:'Claim denied',tag:'r',time:'Yesterday',title:'Claim #48213 denied: missing pre-op X-ray',text:'Northline Benefits, crown on tooth 14, $1,500. Attach the periapical from Oct 22 and resubmit.',to:'nora',act:den.st==='den'?[['claim','Open claim #48213','#48213']]:[],doneIf:den.st!=='den'});
 L.push({id:'s-lab1',pid:'sgold',ch:'lab',kind:'Lab',tag:'',time:'Yesterday',title:'Crown for tooth 9 delivered',text:'Brooklyn Dental Lab, case L-201. Seat on Mon, Dec 7, 8:30 AM with Dr. Miller.',act:[['labcase','Open lab case','L-201']]});
 L.push({id:'s-lab2',pid:'aromano',ch:'lab',kind:'Lab at risk',tag:'r',time:'8:00 AM',title:'Crown #30 still in production',text:'Hudson Ceramics, case L-203, due Mon, Dec 7. Seat is Tue, Dec 8, 9:00 AM with Dr. Miller. One day of margin.',act:F.lab2?[]:[['lab-ask','Ask the lab for an update','L-203']],doneIf:!!F.lab2&&F.lab2!=='asked'});
 L.push({id:'s-trossi',pid:'trossi',ch:'review',kind:'Review',tag:'g',time:'Yesterday',title:'★★★★★ "Dr. Miller explained every step"',text:'Google review after his crown prep.',act:F.trossi?[]:[['rev-thank','Reply with thanks']],doneIf:F.trossi});
 const mc=isPat('mchen');
 L.push({id:'s-mchen',pid:'mchen',ch:'text',kind:'New patient',tag:'b',time:'Wed',title:'Do you take Bayside Dental HMO?',text:'New to Brooklyn, looking for a dentist close to DUMBO.',
  act:!F.mchen?[['mc-reply','Reply: yes, we are in network']]:!mc?[['np-create','Create patient','mchen']]:!apptOf('mchen')?[['newappt-p','Book a new patient exam','mchen']]:[],doneIf:mc&&!!apptOf('mchen')});
 const lg=isPat('lgray');
 L.push({id:'s-missed',pid:'lgray',ch:'call',kind:'Missed call',tag:'a',time:'7:58 AM',title:'Missed call, (347) 555-0199',text:C.set.textBack?'Called before opening. The auto text-back went out and she replied.':'Called before opening. No voicemail.',
  act:!lg?[['callback','Log a call back','lgray'],['np-create','Create patient','lgray']]:!apptOf('lgray')?[['newappt-p','Book a cleaning','lgray']]:[],doneIf:lg&&!!apptOf('lgray')});
 if((C.elig.kobrien||{}).st==='inactive'||F.kobrien)L.push({id:'s-kobrien',pid:'kobrien',ch:'ins',kind:'Coverage ended',tag:'r',time:F.kobrienAt||'Today',title:'Northline coverage ended Nov 30',text:'Eligibility check for today 5:00 PM. Denture adjustment is $90 as self-pay. Ask if he has a new plan.',to:'nora',act:F.kobrien?[]:[['ko-self','Switch to self-pay and text him','kobrien']],doneIf:!!F.kobrien});
 for(const x of C.ibx){const b=IBT[x.type];if(b)L.push({...x,...b(x)})}
 return L.map(x=>{const s=C.ib[x.id]||{};const isDone=!!s.done||!!x.auto||!!x.doneIf;return {...x,to:s.to||x.to||'emma',isDone,snoozed:!!s.snooze&&!isDone&&nowMin()<s.snooze,notes:s.notes||[]}});
}
const myOpen=()=>inboxItems().filter(x=>!x.isDone&&!x.snoozed&&x.to===ROLE_USER[C.role]);
/* ---------- view ---------- */
function inbox(){
 const all=inboxItems(),uk=ROLE_USER[C.role];
 let L=all.filter(x=>C.f==='open'?!x.isDone&&!x.snoozed:C.f==='snz'?x.snoozed:x.isDone);
 if(C.mine)L=L.filter(x=>x.to===uk);
 if(C.ch!=='all')L=L.filter(x=>C.ch==='other'?['system','ins','lab','review','call','web'].includes(x.ch):x.ch===C.ch);
 if(!C.sel||!all.find(x=>x.id===C.sel))C.sel=(L[0]||{}).id||null;
 const sel=all.find(x=>x.id===C.sel);
 const cnt=k=>all.filter(x=>k==='open'?!x.isDone&&!x.snoozed:k==='snz'?x.snoozed:x.isDone).length;
 let h=`<div class="ib"><div class="ibl"><div class="ibf">${seg('f',C.f,[['open','Open',cnt('open')],['snz','Snoozed',cnt('snz')],['done','Done']])}<button class="chip ${C.mine?'on':''}" data-a="mine">${I.at}Mine</button></div><div class="ibf" style="padding-top:0">${[['all','All'],['app','App'],['text','Texts'],['other','Calls, web, lab, insurance']].map(c=>`<button class="chip ${C.ch===c[0]?'on':''}" data-a="ch" data-v="${c[0]}">${c[1]}</button>`).join('')}</div><div class="ibs">`;
 h+=L.map(x=>{const p=pat(x.pid);return `<button class="ii ${x.id===C.sel?'on':''} ${x.isDone?'done':''}" data-a="sel" data-v="${x.id}">${!x.isDone&&x.ch==='app'?'<i class="un"></i>':''}${av(p,'',bdg(chIcon(x.ch),x.ch==='app'?'b':''))}<div class="grow"><div class="row" style="gap:8px"><span class="n">${p.name}</span><span class="tm">${x.time}</span></div><div class="row" style="gap:6px;margin-top:3px">${tag(x.kind,x.tag)}<span class="soft" style="font-size:12px">${chName(x.ch)}</span>${x.to!=='emma'?sav(x.to,'xs'):''}</div><div class="pv">${esc(x.title)}</div></div></button>`}).join('')||`<div class="pad">${empty(C.f==='open'?'Inbox zero':'Nothing here',C.f==='open'?'Every request is handled.':'')}</div>`;
 h+=`</div></div>`;
 if(!sel)return h+`<div class="ibt"><div class="empty">Pick a request on the left.</div></div><div class="ibd"></div></div>`;
 const p=pat(sel.pid);
 h+=`<div class="ibt"><div class="ibh">${av(p)}<div class="grow"><h2>${p.name}</h2><div class="mute" style="font-size:12.5px">${chName(sel.ch)} · ${p.phone}${p.lead?' · not a patient yet':''}</div></div>
  <button class="btn sm sec" data-a="assignmenu" data-v="${sel.id}" id="asgBtn">${sav(sel.to,'xs')}<span class="mute" style="font-weight:500">${STAFF[sel.to].name.replace('Dr. Olivia ','Dr. ')}</span></button>
  ${sel.isDone?`<button class="btn sm sec" data-a="reopen" data-v="${sel.id}">Reopen</button>`:`<button class="btn sm sec" data-a="snooze" data-v="${sel.id}" title="Snooze for later">${I.snooze}</button><button class="btn sm sec" data-a="done" data-v="${sel.id}">${I.check}Done</button>`}
  ${p.lead?'':`<button class="btn sm sec" data-a="pat" data-v="${p.id}">Patient</button>`}</div>`;
 h+=`<div class="ibm" id="thr">${sel.pid==='marta'?martaThread():thread(sel.pid,sel)}`;
 for(const n of sel.notes)h+=`<div class="msg nt"><b>${n.by}</b> · internal note<div>${esc(n.t)}</div></div>`;
 if(sel.act&&sel.act.length&&!sel.isDone)h+=`<div class="ctx"><div class="row" style="gap:8px">${tag(sel.kind,sel.tag)}<span class="mute" style="font-size:12.5px">${esc(sel.title)}</span></div>${sel.text?`<div style="margin-top:8px">${esc(sel.text)}</div>`:''}<div class="acts">${sel.act.map((a,i)=>`<button class="btn sm ${i?'sec':''}" data-a="${a[0]}" ${a[2]!=null?`data-v="${esc(a[2])}"`:''} data-i="${sel.id}" ${a[3]?'disabled':''}>${a[1]}</button>`).join('')}</div></div>`;
 else if(sel.text&&!sel.chat)h+=`<div class="msg sys">${esc(sel.text)}</div>`;
 h+=`</div>`;
 h+=composer(sel);
 h+=`</div><div class="ibd">${sideCard(p)}</div></div>`;
 return h;
}
function composer(sel){
 const p=pat(sel.pid),m=sel.pid==='marta',ch=m||p.app&&!p.lead?'app':'text';
 const T=m?['It will not hurt, we numb the area first.','No problem, we will hold your chair.',`Your insurance is active, you pay ${fmt(insCalc().f36.you)} for the filling.`,'See you soon!']:
  sel.ch==='review'?[fill('review',{first:first(p.name)})]:[`Thanks, ${first(p.name)}! You are all set.`,'Here are the next free times:','Yes, we are in network.','Please call us at (718) 555-0142.'];
 const asD=C.role==='doc'?'Dr. Olivia Koval':'Emma · front desk';
 return `<div class="cmp"><div class="tpl">${T.map(t=>`<button data-a="tpl" data-v="${esc(t)}">${esc(t.length>38?t.slice(0,36)+'…':t)}</button>`).join('')}<button data-a="notemode" class="${C.note?'on':''}">${I.lock}Internal note</button></div><div class="cmpr ${C.note?'nt':''}"><textarea id="rep" placeholder="${C.note?'Note for the team, the patient does not see it':`Reply to ${first(p.name)} ${ch==='app'?'in the app':'by text'}`}"></textarea>${m&&!C.note?`<select id="as"><option value="Dr. Olivia Koval" ${asD.startsWith('Dr')?'selected':''}>as Dr. Koval</option><option value="Emma · front desk" ${asD.startsWith('Emma')?'selected':''}>as front desk</option></select>`:''}<button class="btn" data-a="send" data-v="${sel.id}">${C.note?'Add note':'Send'}</button></div></div>`;
}
const byKey=n=>{n=String(n||'');return /Koval/.test(n)?'koval':/Nora/.test(n)?'nora':/Miller/.test(n)?'miller':/Sofia/.test(n)?'sofia':/Emma|front desk/.test(n)?'emma':null};
const bIn=(p,t,meta)=>`<div class="mrow">${av(p,'xs')}<div class="msg in">${t}</div></div><div class="mmeta">${meta}</div>`;
const bOut=(t,meta,k)=>`<div class="mrow out">${k?sav(k,'xs'):`<span class="av xs"><img src="${img('appicon.webp')}" alt=""></span>`}<div class="msg out">${t}</div></div><div class="mmeta out">${meta}</div>`;
function martaThread(){
 const chat=P.chat||[];
 let h=`<div class="msg sys">Conversation in the Inside Dental app with Dr. Olivia Koval</div>`;
 const M_=MARTA;
 h+=bOut('The root canal on tooth 30 is done. It may ache a little for 2 or 3 days. Write to me if it gets worse.','Dr. Koval · Fri, Nov 20','koval')+bIn(M_,'All good, no pain at all.','Marta · Fri, Nov 20');
 h+=chat.map(m=>m.me?bIn(M_,m.t,'Marta · in the app'):bOut(m.t,`${m.by||'Dr. Koval'}${m.saved?' · saved answer':''}`,byKey(m.by||'Dr. Koval'))).join('');
 return h;
}
function thread(pid,sel){
 const M_=C.msgs[pid]||[],p=pat(pid);
 let h='';
 if(sel&&sel.ch==='call')h+=`<div class="msg sys">${I.phone} Missed call at 7:58 AM · no voicemail</div>`;
 if(sel&&sel.ch==='web')h+=`<div class="msg in"><b>Website request</b><div style="margin-top:4px">${esc(LEADS.abello.reason)}</div><div class="mute" style="font-size:12.5px;margin-top:6px">${p.phone} · ${p.email}</div></div><div class="mmeta">Aisha · insidedental.com</div>`;
 if(sel&&['system','ins','lab'].includes(sel.ch))h+=`<div class="msg sys"><b>${esc(sel.title)}</b><br>${esc(sel.text)}</div>`;
 h+=M_.map(m=>m.from==='note'?`<div class="msg nt"><b>${m.by}</b> · internal note<div>${esc(m.t)}</div></div>`:m.from==='us'?bOut(esc(m.t),`${m.by||'Inside Dental'} · ${m.ch==='app'?'in the app':m.auto?'auto text':'text'} · ${m.at}`,byKey(m.by)):bIn(p,esc(m.t),`${first(p.name)} · ${chName(m.ch)} · ${m.at}`)).join('');
 if(!M_.length&&sel&&!['system','ins','lab','web','call'].includes(sel.ch))h+=`<div class="msg in">${esc(sel.title)}</div>`;
 return h;
}
function sideCard(p){
 const m=p.id==='marta';
 let h=`<div class="hero">${av(p,'xl')}<h2>${p.name}</h2><div class="mute" style="font-size:12.5px">${p.age?p.age+' · ':''}${p.phone}</div><div class="row" style="justify-content:center;gap:6px;margin-top:10px;flex-wrap:wrap">${p.lead?tag('Not a patient yet','a'):p.app?tag('App user','b','app'):tag('Texts only')}${(p.alerts||[]).slice(0,1).map(a=>tag(a,'r')).join('')}</div>
  <div class="qa">${p.lead?`<button data-a="callback" data-v="${p.id}" title="Call back">${I.phone}</button><button data-a="np-create" data-v="${p.id}" title="Create patient">${I.uplus}</button>`:`<button data-a="callp" data-v="${p.id}" title="Call">${I.phone}</button><button data-a="newappt-p" data-v="${p.id}" title="Book a visit">${I.cal}</button><button data-a="pat" data-v="${p.id}" title="Open the record">${I.doc}</button>`}</div></div>`;
 if(p.lead)return h+`<div class="card pad" style="margin-top:16px;padding:6px 16px">${kv('Source',chName(p.src))}${kv('Insurance',p.plan)}${kv('Reason',esc(p.reason))}</div>`;
 const nv=nextVisit(p.id),bal=balance(p.id),S=chartOf(p.id),teeth=Object.keys(S);
 h+=`<div class="card pad" style="margin-top:16px;padding:6px 16px">`;
 if(m){const c=insCalc();h+=kv('Next visit',nv?nv.txt:'Not booked')+kv('Treatment','Filling #19 · $220')+kv('Insurance',P.ins?(eligSt('marta')==='ok'?'<span class="dot g"></span> Verified':'<span class="dot a"></span> To check'):'Self-pay')+kv('She pays',P.ins?fmt(c.f36.you):'$220')+kv('Plan paid',`${fmt(mAfter()?1660:1440)} of $3,320`)}
 else h+=kv('Next visit',nv?nv.txt:'Not booked')+kv('Last visit',p.last||'—')+kv('Insurance',p.plan+(eligSt(p.id)==='ok'?' <span class="dot g"></span>':eligSt(p.id)==='inactive'?' <span class="dot r"></span>':''))+kv('Balance',bal>0?`<b>${fmt(bal)}</b>`:'—');
 h+=`</div>`;
 if(nv&&nv.a)h+=`<div class="card pad" style="margin-top:12px"><div class="mute" style="font-size:12.5px;margin-bottom:10px">${nv.what} · ${nv.txt.split(', ').slice(-1)[0]}</div>${visitPath(nv.a)}</div>`;
 if(teeth.length)h+=`<button class="card pad mm" style="margin-top:12px" data-a="pat" data-v="${p.id}">${arch(S,m?19:+teeth[0],76)}<div class="grow">${teeth.slice(0,3).map(n=>`<div class="mml"><span class="dot" style="background:${ARCH_COL[S[n]]||'#8695A9'}"></span>#${n} ${({decay:'planned',crownp:'crown planned',filled:'filled',rct:'root canal',crown:'crown',fill:'old filling',watch:'watch',missing:'missing'})[S[n]]}</div>`).join('')}</div></button>`;
 const lg=C.log.filter(l=>l.pid===p.id).slice(0,4);if(lg.length)h+=`<h3 style="margin:18px 0 8px">Recent</h3>${lg.map(l=>`<div class="lg"><b>${esc(l.t)}</b><span>${l.who} · ${l.at}</span></div>`).join('')}`;
 return h;
}
