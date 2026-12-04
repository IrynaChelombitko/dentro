/* Scenarios: every case the clinic handles, with live progress. Each step checks the real state. */
const seen=k=>!!(C.seen&&C.seen[k]);
const zAppt=()=>C.appts.find(a=>a.pid==='zmartin'&&a.day===TODAY);
const rAppt=()=>C.appts.find(a=>a.pid==='radeyemi'&&a.day===TODAY);
const lAppt=()=>C.appts.find(a=>a.pid==='lmoreno'&&a.day===TODAY);
const paidToday=pid=>C.pays.some(x=>x.pid===pid&&x.day===TODAY&&x.amt>0);
const mclaims=()=>C.claims.filter(c=>c.pid==='marta'&&['#51807','#51842'].includes(c.id));
const FLOWS=[
 /* front desk */
 {id:'huddle',role:'desk',t:'Morning huddle and reminders',who:'Emma, front desk',s:'Start the day: see what needs attention, remind everyone who has not confirmed, handle the answers.',
  start:()=>{C.role='desk';C.clk=null},steps:[
  ['Open Today as Emma',()=>seen('today:desk'),{view:'today'}],
  ['Send reminders to everyone unconfirmed',()=>!!fx().remind,{view:'today'},'The button "Remind … unconfirmed" in the header'],
  ['Wait for the answers: confirmations arrive, Fatima asks to move',()=>C.ibx.some(x=>x.type==='fkhan'),{view:'inbox'}],
  ['Move Fatima to Monday morning',()=>C.appts.some(a=>a.pid==='fkhan'&&a.day==='d7'&&a.start<11*60&&!['cxl'].includes(a.st)),{view:'inbox',sel:()=>(C.ibx.find(x=>x.type==='fkhan')||{}).id}]]},
 {id:'marta-confirm',role:'desk',t:'Marta confirms in the app',who:'Patient app → front desk',s:'Marta has not confirmed her filling. She confirms in the app, or the desk calls her. Then she moves it in the app and the schedule follows.',
  start:()=>{C.role='desk'},steps:[
  ['Open Marta\'s request in the inbox',()=>seen('ib:m-unc')||mPhase()!=='before',{view:'inbox',sel:'m-unc'}],
  ['She taps Confirm in the app, or you mark it after a call',()=>mPhase()!=='before',{view:'inbox',sel:'m-unc'},'Open the app in another tab: insidedental app → Confirm visit'],
  ['She moves the filling in the app, or you move it here',()=>mDay().id!=='d4'||mTime()!=='10:30',{view:'schedule',date:'d4'},'In the app: Change on the visit card. Here: open her appointment → Reschedule'],
  ['See the move on the schedule',()=>seen('schedule:'+mDay().id)&&(mDay().id!=='d4'||mTime()!=='10:30'),{view:'schedule',date:()=>mDay().id}]]},
 {id:'dkim',role:'desk',t:'Reschedule by text',who:'Daniel Kim · text',s:'Daniel needs his Monday cleaning after 5 PM. Offer a time, wait for YES, move it. Monday 2:30 PM opens up again.',
  start:()=>{C.role='desk'},steps:[
  ['Open Daniel\'s text',()=>seen('ib:s-dkim'),{view:'inbox',sel:'s-dkim'}],
  ['Offer Tue, Dec 8, 5:30 PM',()=>!!fx().dkim,{view:'inbox',sel:'s-dkim'}],
  ['He replies YES',()=>['yes','moved'].includes(fx().dkim),{view:'inbox',sel:'s-dkim'}],
  ['Move the cleaning',()=>fx().dkim==='moved',{view:'inbox',sel:'s-dkim'}]]},
 {id:'cancel',role:'desk',t:'Same-day cancellation, filled from the ASAP list',who:'Zoe Martin · app chat',s:'Zoe is sick and cancels her 1:30 PM cleaning. Illness waives the late fee. Offer the time to Leo, who wants an earlier cleaning.',
  start:()=>{C.role='desk'},steps:[
  ['Open Zoe\'s message',()=>seen('ib:s-zmartin'),{view:'inbox',sel:'s-zmartin'}],
  ['Cancel the visit, reason: illness',()=>zAppt()&&zAppt().st==='cxl',{view:'inbox',sel:'s-zmartin'}],
  ['Text the open time to Leo from the ASAP list',()=>C.wait.some(w=>w.pid==='lnovak'&&w.st!=='waiting'),{view:'inbox',sel:'s-zmartin'}],
  ['Leo says yes: book him at 1:30 PM',()=>C.appts.some(a=>a.pid==='lnovak'&&a.day===TODAY&&a.st!=='cxl'),{view:'inbox'}]]},
 {id:'noshow',role:'desk',t:'No-show',who:'Ruth Adeyemi · 9:00 AM cleaning',s:'It is 9:20 and Ruth is not here. Text her, mark the no-show (the first one this year, so no fee), send "we missed you" and rebook.',
  start:()=>{C.role='desk';C.clk=9*60+20},steps:[
  ['See Ruth flagged as "Not here yet"',()=>seen('today:desk')&&nowMin()>=9*60,{view:'today'}],
  ['Text her "on your way?"',()=>C.calls.some(c=>c.pid==='radeyemi'),{view:'schedule',date:'d4',focus:()=>(rAppt()||{}).id}],
  ['Mark the no-show',()=>rAppt()&&rAppt().st==='ns',{view:'schedule',date:'d4'}],
  ['Rebook her',()=>C.appts.some(a=>a.pid==='radeyemi'&&a.src==='desk'),{view:'schedule',date:'d4'}]]},
 {id:'late',role:'desk',t:'Marta is running late',who:'Patient app → front desk',s:'On the visit day Marta taps "Running late". The desk holds the chair, she taps "I\'m here" at the door.',
  start:()=>{C.role='desk';if(['before','confirmed'].includes(mPhase()))writeP(s=>{s.phase='day';s.late=0});C.clk=null},steps:[
  ['In the app, tap "Running late"',()=>P.late>0||['checkedin','after'].includes(mPhase()),{view:'today'},'Open the app: the visit-day screen has "Running late"'],
  ['Reply: hold the chair',()=>C.log.some(l=>l.pid==='marta'&&/Holding the chair|Offered 3:00/.test(l.t)),{view:'inbox',sel:()=>'m-late-'+P.late+mDay().id}],
  ['She arrives: "I\'m here" in the app or Mark arrived',()=>['checkedin','after'].includes(mPhase()),{view:'schedule',date:'d4',focus:'marta'}]]},
 {id:'np-emg',role:'desk',t:'New patient with a toothache',who:'Aisha Bello · website',s:'Aisha writes before opening. Create her record, send forms, book the emergency slot, see her and check her out.',
  start:()=>{C.role='desk'},steps:[
  ['Create the patient and send forms',()=>isPat('abello'),{view:'inbox',sel:'s-abello'}],
  ['She completes the health history online',()=>isPat('abello')&&pat('abello').forms==='done',{view:'inbox',sel:'s-abello'}],
  ['Book the emergency slot, 12:30 PM',()=>!!apptOf('abello'),{view:'inbox',sel:'s-abello'}],
  ['Check her in, seat her, check her out',()=>C.appts.some(a=>a.pid==='abello'&&a.st==='done'),{view:'schedule',date:'d4',focus:()=>(apptOf('abello')||{}).id}]]},
 {id:'mchen',role:'desk',t:'New patient asks about insurance',who:'Mei Chen · text',s:'Mei asks if her HMO is accepted. Answer, wait for her, create the patient, book a new patient exam.',
  start:()=>{C.role='desk'},steps:[
  ['Reply: yes, in network',()=>!!fx().mchen,{view:'inbox',sel:'s-mchen'}],
  ['She answers: evenings next week',()=>(C.msgs.mchen||[]).filter(m=>m.from==='them').length>0,{view:'inbox',sel:'s-mchen'}],
  ['Create the patient',()=>isPat('mchen'),{view:'inbox',sel:'s-mchen'}],
  ['Book a new patient exam',()=>!!apptOf('mchen'),{view:'inbox',sel:'s-mchen'}]]},
 {id:'missed',role:'desk',t:'Missed call before opening',who:'Laura Gray · phone',s:'A call at 7:58 AM. The auto text-back answered her. Call back, create the patient, book a cleaning.',
  start:()=>{C.role='desk'},steps:[
  ['Open the missed call',()=>seen('ib:s-missed'),{view:'inbox',sel:'s-missed'}],
  ['Log the call back',()=>C.calls.some(c=>c.pid==='lgray'),{view:'inbox',sel:'s-missed'}],
  ['Create the patient',()=>isPat('lgray'),{view:'inbox',sel:'s-missed'}],
  ['Book a cleaning',()=>!!apptOf('lgray'),{view:'inbox',sel:'s-missed'}]]},
 {id:'visit',role:'desk',t:'From check-in to checkout',who:'Lucia Moreno · filling #20',s:'Lucia comes at 11:20 AM with a $120 balance from September. Check in, seat, then check out with insurance, the old balance and the next visit.',
  start:()=>{C.role='desk';C.clk=11*60+15},steps:[
  ['Check her in',()=>lAppt()&&['arr','chair','done'].includes(apSt(lAppt())),{view:'schedule',date:'d4',focus:()=>(lAppt()||{}).id}],
  ['Seat her in Room 3',()=>lAppt()&&['chair','done'].includes(apSt(lAppt())),{view:'schedule',date:'d4',focus:()=>(lAppt()||{}).id}],
  ['Check out: payment and the old balance',()=>lAppt()&&lAppt().st==='done'&&balance('lmoreno')<=0,{view:'schedule',date:'d4',focus:()=>(lAppt()||{}).id}],
  ['Book her next visit or set a recall',()=>!!C.recall.lmoreno||C.appts.some(a=>a.pid==='lmoreno'&&a.src==='desk'),{view:'patient',pid:'lmoreno'}]]},
 {id:'marta-day',role:'desk',t:'Marta\'s visit, end to end',who:'Patient app ↔ front desk ↔ Dr. Koval',s:'The whole visit: "I\'m here" at the door, the chair, the signed note, a $44 checkout with insurance and the crown prep booked for January.',
  start:()=>{C.role='desk';if(['before','confirmed'].includes(mPhase()))writeP(s=>{s.phase='day';s.late=0});C.clk=null},steps:[
  ['She taps "I\'m here", or you mark her arrived',()=>['checkedin','after'].includes(mPhase()),{view:'schedule',date:'d4',focus:'marta'},'In the app: the visit-day screen, swipe "I\'m here"'],
  ['Seat her in Room 3',()=>C.seated.marta||mAfter(),{view:'schedule',date:'d4',focus:'marta'}],
  ['Dr. Koval writes and signs the note',()=>!!(C.notes.marta&&C.notes.marta.signed),{view:'schedule',date:'d4',focus:'marta'}],
  ['Check her out',()=>mAfter()&&(paidToday('marta')||(C.led.marta||[]).length>0),{view:'schedule',date:'d4',focus:'marta'}],
  ['Crown prep booked for January',()=>!!P.b46,{view:'patient',pid:'marta'}]]},
 {id:'chat',role:'desk',t:'Chat with Marta',who:'Patient app ↔ Dr. Koval',s:'Marta writes from the app. The desk leaves a note for the team, Dr. Koval answers in her own name.',
  start:()=>{C.role='desk'},steps:[
  ['She writes a message in the app',()=>(P.chat||[]).some(m=>m.me&&!(P.chat[P.chat.indexOf(m)+1]||{}).saved),{view:'inbox'},'Open the app → Chat with Dr. Koval → write anything'],
  ['Leave an internal note for the team',()=>Object.keys(C.ib).some(k=>k.startsWith('m-chat')&&(C.ib[k].notes||[]).length),{view:'inbox',sel:()=>{const i=inboxItems().find(x=>x.chat&&x.pid==='marta');return i&&i.id}}],
  ['Answer as Dr. Koval',()=>{const c=P.chat||[];const i=c.map(m=>!!m.me).lastIndexOf(true);return i>=0&&c.slice(i+1).some(m=>!m.me&&!m.by)},{view:'inbox',sel:()=>{const i=inboxItems().find(x=>x.chat&&x.pid==='marta');return i&&i.id}}]]},
 {id:'book',role:'desk',t:'Book from the schedule, with conflict checks',who:'Front desk',s:'Click free time, pick a patient and a visit type. The form warns about busy rooms, lunch, double bookings and times the app offers.',
  start:()=>{C.role='desk'},steps:[
  ['Click free time on the schedule',()=>seen('m:apptForm'),{view:'schedule',date:'d7'}],
  ['Book an appointment',()=>C.appts.some(a=>a.src==='desk'&&!a.fromWait&&!['abello','mchen','lgray','radeyemi'].includes(a.pid)),{view:'schedule',date:'d7'}]]},
 /* dentist */
 {id:'doc-day',role:'doc',t:'Dr. Koval\'s day',who:'Dr. Olivia Koval',s:'Her own Today: patients with alerts, a question about a blood thinner, notes to sign before she leaves.',
  start:()=>{C.role='doc';C.clk=11*60+15;ibs('s-icohen').to='koval'},steps:[
  ['Switch to Dr. Koval',()=>seen('today:doc'),{view:'today'}],
  ['Answer Isaac\'s blood thinner question',()=>fx().icohen==='answered',{view:'inbox',sel:'s-icohen'}],
  ['Sign the notes for Grace and Omar',()=>['gokafor','ohaddad'].every(pid=>{const a=C.appts.find(a=>a.pid===pid&&a.day===TODAY);return a&&C.notes[a.id]&&C.notes[a.id].signed}),{view:'today'}]]},
 {id:'xray',role:'doc',t:'Review an AI finding on an X-ray',who:'Dr. Koval · Marta\'s panoramic',s:'The AI marks a possible shadow on tooth 14. The dentist decides: watch it or reject it. Marta sees only confirmed findings.',
  start:()=>{C.role='doc'},steps:[
  ['Open Marta\'s X-rays',()=>seen('pt:marta:xray'),{view:'patient',pid:'marta',ptab:'xray'}],
  ['Decide on #14',()=>!!C.xr.m14,{view:'patient',pid:'marta',ptab:'xray'}]]},
 {id:'present',role:'doc',t:'Present a plan by text',who:'Isaac Cohen · texts only',s:'Isaac does not use the app. He gets the plan as a link, accepts, asks for one visit; both fillings go into one appointment.',
  start:()=>{C.role='doc'},steps:[
  ['Open Isaac\'s plan',()=>seen('pt:icohen:plan'),{view:'patient',pid:'icohen',ptab:'plan'}],
  ['Send it by text',()=>(C.tp.find(t=>t.id==='tp2')||{sig:[]}).sig.some(s=>/Sent/.test(s))||['acc','sched'].includes((C.tp.find(t=>t.id==='tp2')||{}).stage),{view:'patient',pid:'icohen',ptab:'plan'}],
  ['He accepts',()=>['acc','sched'].includes((C.tp.find(t=>t.id==='tp2')||{}).stage),{view:'plans'}],
  ['Book both fillings in one visit',()=>(C.tp.find(t=>t.id==='tp2')||{}).stage==='sched',{view:'inbox'}]]},
 {id:'labrx',role:'doc',t:'Crown prep to the lab',who:'Carlos Rivera · Dr. Miller',s:'After the crown prep, write the prescription (material, shade, lab) and send it. The lab confirms production.',
  start:()=>{C.role='doc';C.clk=Math.max(nowMin(),12*60+20)},steps:[
  ['Open Carlos\'s crown prep',()=>seen('pt:crivera:overview')||C.lab.some(l=>l.pid==='crivera'),{view:'schedule',date:'d4',prov:'m',focus:()=>(C.appts.find(a=>a.pid==='crivera'&&a.day===TODAY)||{}).id}],
  ['Write the lab prescription',()=>C.lab.some(l=>l.pid==='crivera'),{view:'schedule',date:'d4',focus:()=>(C.appts.find(a=>a.pid==='crivera'&&a.day===TODAY)||{}).id}],
  ['Send it to the lab',()=>C.lab.some(l=>l.pid==='crivera'&&['sent','prod'].includes(l.st)),{view:'lab'}],
  ['The lab starts production',()=>C.lab.some(l=>l.pid==='crivera'&&l.st==='prod'),{view:'lab'}]]},
 {id:'risk',role:'desk',t:'Lab case at risk',who:'Anthony Romano · Hudson Ceramics',s:'The crown is due one day before the seat appointment. Ask the lab, record the answer, keep the patient\'s visit.',
  start:()=>{C.role='desk'},steps:[
  ['Open case L-203',()=>seen('ib:s-lab2')||seen('lab'),{view:'lab'}],
  ['Ask the lab for an update',()=>!!fx().lab2,{view:'inbox',sel:'s-lab2'}],
  ['The lab answers: ships Monday',()=>fx().lab2==='ok',{view:'lab'}]]},
 /* billing */
 {id:'elig',role:'bill',t:'Eligibility for today',who:'Nora, billing',s:'Check every patient before they arrive. Kevin\'s coverage ended: switch him to self-pay. Jordan\'s cleaning is too early for his plan.',
  start:()=>{C.role='bill'},steps:[
  ['Open eligibility as Nora',()=>seen('billing:bill'),{view:'billing',bt:'elig'}],
  ['Check all of today\'s patients',()=>['ebrooks','jlee','kobrien'].every(id=>eligSt(id)!=='todo'),{view:'billing',bt:'elig'}],
  ['Kevin: switch to self-pay and tell him',()=>!!fx().kobrien,{view:'inbox',sel:'s-kobrien'}],
  ['Jordan: move the cleaning or tell him the price',()=>(C.msgs.jlee||[]).some(m=>/heads-up/.test(m.t))||C.appts.some(a=>a.pid==='jlee'&&dayOf(a.day).date>=9),{view:'billing',bt:'elig'}]]},
 {id:'refund',role:'bill',t:'Insurance from the app, claims and a refund',who:'Marta Ellis · Nora',s:'Marta scans her card in the app. Nora verifies it, files two claims for visits Marta paid herself, posts the payments and refunds $815.',
  start:()=>{C.role='bill'},steps:[
  ['Marta adds her insurance card in the app',()=>!!P.ins,{view:'inbox'},'In the app: Payments → Add insurance'],
  ['Check her eligibility',()=>eligSt('marta')==='ok',{view:'inbox',sel:'m-ins'}],
  ['Submit both claims',()=>mclaims().length===2&&mclaims().every(c=>c.st!=='draft'),{view:'inbox',sel:'m-ins'}],
  ['Post the insurance payments',()=>mclaims().length===2&&mclaims().every(c=>c.st==='paid'),{view:'billing',bt:'claims'}],
  ['Refund $815 and tell her in the app',()=>!!C.refund,{view:'billing',bt:'ref'}]]},
 {id:'denied',role:'bill',t:'Fix a denied claim',who:'Priya Nair · Northline',s:'The crown claim was denied for a missing pre-op X-ray. Attach it, resubmit, post the payment.',
  start:()=>{C.role='bill'},steps:[
  ['Open claim #48213',()=>seen('m:claimForm')||C.claims.find(c=>c.id==='#48213').st!=='den',{view:'billing',bt:'claims',cf:'den'}],
  ['Attach the X-ray and resubmit',()=>C.claims.find(c=>c.id==='#48213').st!=='den',{view:'billing',bt:'claims',cf:'open'}],
  ['Payment arrives',()=>['era','paid'].includes(C.claims.find(c=>c.id==='#48213').st),{view:'billing',bt:'claims',cf:'open'}],
  ['Post it',()=>C.claims.find(c=>c.id==='#48213').st==='paid',{view:'billing',bt:'claims',cf:'era'}]]},
 {id:'era',role:'bill',t:'Post insurance payments',who:'Grace Okafor, Sam Goldberg',s:'Two electronic remittances came in. One has a $12 contractual write-off.',
  start:()=>{C.role='bill'},steps:[
  ['Open payments to post',()=>seen('billing:bill'),{view:'billing',bt:'claims',cf:'era'}],
  ['Post both',()=>['#51790','#51830'].every(id=>C.claims.find(c=>c.id===id).st==='paid'),{view:'billing',bt:'claims',cf:'era'}]]},
 {id:'balance',role:'bill',t:'Collect a balance',who:'Isaac Cohen · $540',s:'Text a secure pay link. Isaac pays from his phone, the payment posts itself.',
  start:()=>{C.role='bill'},steps:[
  ['Open balances',()=>seen('billing:bill'),{view:'billing',bt:'bal'}],
  ['Text Isaac a pay link',()=>!!C.pre['pl:icohen'],{view:'billing',bt:'bal'}],
  ['He pays',()=>balance('icohen')<=0,{view:'billing',bt:'pay'}]]},
 {id:'finance',role:'bill',t:'Monthly payments for a crown',who:'Ben Walsh · self-pay',s:'Ben accepted the crown but $1,500 at once is a lot. Offer 6 months at 0%, he signs, book the crown.',
  start:()=>{C.role='bill'},steps:[
  ['Open Ben\'s plan',()=>seen('pt:bwalsh:plan')||!!(C.tp.find(t=>t.id==='tp7')||{}).fin,{view:'patient',pid:'bwalsh',ptab:'plan'}],
  ['Offer monthly payments',()=>!!(C.tp.find(t=>t.id==='tp7')||{}).fin,{view:'patient',pid:'bwalsh',ptab:'plan'}],
  ['He signs',()=>(C.tp.find(t=>t.id==='tp7')||{sig:[]}).sig.includes('Monthly plan signed')||(C.tp.find(t=>t.id==='tp7')||{}).stage==='sched',{view:'inbox'}],
  ['Book the crown',()=>(C.tp.find(t=>t.id==='tp7')||{}).stage==='sched',{view:'inbox'}]]},
 {id:'pred',role:'bill',t:'Pre-authorization for Marta\'s crown',who:'Marta Ellis · Harbor Dental',s:'Before the January crown, ask Harbor Dental to confirm the benefit, then tell Marta the exact price in the app.',
  start:()=>{C.role='bill'},steps:[
  ['Marta has insurance on file',()=>!!P.ins,{view:'patient',pid:'marta',ptab:'ins'},'Add it in the app first: Payments → Add insurance'],
  ['Send the pre-authorization',()=>!!C.pred,{view:'billing',bt:'ref'}],
  ['Harbor Dental approves',()=>C.pred&&C.pred.st==='ok',{view:'billing',bt:'ref'}],
  ['Tell Marta in the app',()=>C.pred&&C.pred.told,{view:'inbox'}]]},
 {id:'close',role:'bill',t:'Close the day',who:'Front desk and billing',s:'Count visits, payments by method and cash. See what is still open: unsigned notes, draft claims, visits not checked out.',
  start:()=>{C.role='bill';C.clk=18*60+45},steps:[
  ['Close the day',()=>C.closed,{view:'today'}]]},
 /* clinic */
 {id:'recall',role:'desk',t:'Recall overdue cleanings',who:'Sofia Reyes · hygiene',s:'Patients 6 months past their cleaning with nothing booked. Text them all; Emily answers and gets booked.',
  start:()=>{C.role='desk'},steps:[
  ['Open the recall list',()=>seen('recall'),{view:'recall',rt:'due'}],
  ['Text everyone due',()=>Object.values(C.recall).includes('sent')||C.recall.ehughes,{view:'recall',rt:'due'}],
  ['Emily answers',()=>C.recall.ehughes==='replied'||bookedSince('ehughes'),{view:'inbox'}],
  ['Book Emily',()=>bookedSince('ehughes'),{view:'inbox'}]]},
 {id:'settings',role:'desk',t:'Rules for the app and the team',who:'Practice owner',s:'Reminder timing, auto-confirm, who answers the chat, fees, message templates.',
  start:()=>{C.role='desk'},steps:[
  ['Open settings',()=>seen('settings'),{view:'settings',st:'app'}],
  ['Change a rule',()=>!!(C.seen&&C.seen.setchg),{view:'settings',st:'app'}]]}];
/* a step stays ticked once it happened, even if the data moves on later */
const FPPL={huddle:['emma','fkhan'],'marta-confirm':['marta'],dkim:['dkim'],cancel:['zmartin','lnovak'],noshow:['radeyemi'],late:['marta'],'np-emg':['abello','koval'],mchen:['mchen'],missed:['lgray'],visit:['lmoreno','koval'],'marta-day':['marta','koval','emma'],chat:['marta','koval'],book:['emma'],'doc-day':['koval','icohen'],xray:['koval','marta'],present:['koval','icohen'],labrx:['miller','crivera'],risk:['aromano'],elig:['nora','kobrien','jlee'],refund:['nora','marta'],denied:['nora','pnair'],era:['gokafor','sgold'],balance:['icohen'],finance:['bwalsh'],pred:['nora','marta'],close:['nora','emma'],recall:['sofia','ehughes'],settings:['emma','koval','nora']};
const pav=(id,c)=>STAFF[id]?sav(id,c||'s'):av(pat(id),c||'s');
const flowState=f=>{const S=(C.fst=C.fst||{})[f.id]||(C.fst[f.id]=[]);return f.steps.map((s,i)=>{if(S[i])return true;let v=false;try{v=!!s[1]()}catch(e){}if(v)S[i]=true;return v})};
const flowDone=f=>flowState(f).every(Boolean);
const flowsDone=()=>FLOWS.filter(flowDone).length;
function flowStart(id){const f=FLOWS.find(x=>x.id===id);if(!f)return;C.flow=id;C.flowMin=false;f.start&&f.start();const st=flowState(f),i=st.indexOf(false);flowGo(i<0?0:i)}
function flowGo(i){const f=FLOWS.find(x=>x.id===C.flow);if(!f)return;const g=f.steps[+i][2]||{view:'today'},o={};for(const k in g)o[k]=typeof g[k]==='function'?g[k]():g[k];
 if(o.view==='schedule'&&!o.prov)o.prov=null;go(o.view,o);if(o.focus)openAppt(o.focus)}
function guide(){
 const g=$('guide');const f=FLOWS.find(x=>x.id===C.flow);if(!f){g.className='';g.innerHTML='';return}
 const st=flowState(f),cur=st.indexOf(false),all=cur<0;
 if(C.flowMin){g.className='on min';g.innerHTML=`<button data-a="flow-min">${I.flow}<b>${f.t}</b><span>${st.filter(Boolean).length}/${st.length}</span></button>`;return}
 g.className='on';
 g.innerHTML=`<div class="gh"><span class="stack">${(FPPL[f.id]||[]).slice(0,2).map(id=>pav(id)).join('')}</span><div class="grow"><b>${f.t}</b><span>${f.who}</span></div><button class="x0" data-a="flow-min" title="Minimize">–</button><button class="x0" data-a="flow-stop" title="Stop">${I.x}</button></div><div class="gs">${f.steps.map((s,i)=>`<div class="${st[i]?'ok':i===cur?'on':''}"><i>${st[i]?I.check:i+1}</i><div class="grow"><b>${s[0]}</b>${i===cur&&s[3]?`<span>${s[3]}</span>`:''}</div>${i===cur?`<button class="btn sm sec" data-a="flow-go" data-v="${i}">Show me</button>`:''}</div>`).join('')}</div>${all?`<div class="gd">${I.check}<b>Scenario complete</b>${(()=>{const n=FLOWS.find(x=>!flowDone(x));return n?`<button class="btn sm" data-a="flow-start" data-v="${n.id}">Next: ${n.t}</button>`:''})()}</div>`:''}`;
}
function flows(){
 const R={desk:'Front desk',doc:'Dentist',bill:'Billing and insurance'};
 let h=`<div class="hd"><div class="grow"><h1>Scenarios</h1><div class="sub">${FLOWS.length} cases the clinic handles every day. Start one and follow the steps: each step ticks itself when it really happens, here or in the patient app.</div></div><a class="btn sec" href="/dentro/app/" target="_blank" rel="noopener">${I.app}Open the patient app</a><a class="btn sec" href="/dentro/demo/" target="_blank" rel="noopener">Side by side</a>${btn('demo-reset','Reset demo',{c:'sec'})}</div>`;
 h+=`<div class="card pad prog"><div class="row"><b class="grow">${flowsDone()} of ${FLOWS.length} done</b><span class="mute" style="font-size:12.5px">The patient app and this workspace share the same data in this browser.</span></div><div class="bar"><i style="width:${flowsDone()/FLOWS.length*100}%"></i></div></div>`;
 for(const r of ['desk','doc','bill']){const L=FLOWS.filter(f=>f.role===r);
  h+=`<h2 style="margin:22px 0 12px">${R[r]}</h2><div class="fgrid">${L.map(f=>{const st=flowState(f),n=st.filter(Boolean).length,d=n===st.length;return `<div class="card fl ${C.flow===f.id?'act':''}"><div class="row top0"><span class="stack">${(FPPL[f.id]||[]).map(id=>pav(id)).join('')}</span><div class="grow"><b>${f.t}</b><div class="soft" style="font-size:12.5px;margin-top:2px">${f.who}</div></div>${d?tag('Done','g','check'):n?tag(`${n}/${st.length}`,'b'):tag(`${st.length} steps`)}</div><div class="mute" style="font-size:13px;margin-top:8px;line-height:1.5">${f.s}</div><ol>${f.steps.map((s,i)=>`<li class="${st[i]?'ok':''}">${s[0]}</li>`).join('')}</ol>${btn('flow-start',d?'Run through':n?'Continue':'Start',{v:f.id,c:'sm'+(d?' sec':''),ic:'play'})}</div>`}).join('')}</div>`}
 return h;
}
