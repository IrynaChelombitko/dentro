/* Core: shared app state (P), clinic state (C), seeds and the rules both screens follow. */

/* ---------- patient app state, shared with /dentro/app/ ---------- */
let P={},lastSig='';
function readP(){try{P=JSON.parse(localStorage.getItem(SKEY)||'null')||{}}catch(e){P={}}}
function writeP(fn){readP();if(!P.day)P.day={...DAYS36[0]};if(!P.time)P.time='10:30';if(!P.phase)P.phase='before';if(!P.chat)P.chat=[];if(P.ob===undefined)P.ob=null;fn(P);try{localStorage.setItem(SKEY,JSON.stringify(P))}catch(e){}lastSig=sig();}
const mDay=()=>P.day||DAYS36[0];
const mTime=()=>P.time||'10:30';
const mPhase=()=>P.phase||'before';
const mAfter=()=>mPhase()==='after';
const visitTxt=()=>`${mDay().d}, ${mDay().n}, ${t12(mTime())}`;
/* Marta's plan and insurance, the same numbers as in the app */
const PRICE={c12:240,r20:1200,f36:220,imp:700,crown:800,clean:160};
function insCalc(crownYear){const R={prev:1,basic:.8,major:.5},Y={},o={};
 for(const [k,c,y0] of [['c12','prev',2026],['r20','major',2026],['f36','basic',2026],['imp','major',2027],['crown','major',2027],['clean','prev',2027]]){
  const y=(k==='imp'||k==='crown')&&crownYear?crownYear:y0,p=PRICE[k],B=Y[y]||(Y[y]={used:0,ded:50});let d=0;if(c!=='prev'){d=Math.min(B.ded,p);B.ded-=d}
  const ins=Math.round(Math.min((p-d)*R[c],1500-B.used));B.used+=ins;o[k]={p,ins,you:p-ins}}o.Y=Y;return o}
const mIns=()=>!!P.ins;

/* ---------- clinic state ---------- */
let C;
function SET0(){return {
 remind:{d2:true,h24:true,h2:true},autoConfirm:true,appBook:true,lateMin:15,chatTo:'koval',textBack:true,cancelHrs:24,nsFee:50,lateFee:true,waiveFirst:true,deposit:false,
 hours:{mon:'8:00 AM – 7:00 PM',tue:'8:00 AM – 7:00 PM',wed:'8:00 AM – 7:00 PM',thu:'8:00 AM – 7:00 PM',fri:'8:00 AM – 7:00 PM',sat:'9:00 AM – 2:00 PM'},
 fees:{},
 tpl:{
  confirm:'Hi {first}, this is Inside Dental. Your visit is on {when}. Reply C to confirm or call (718) 555-0142 to change it.',
  booked:'Hi {first}, you are booked at Inside Dental on {when} with {who}. 145 Front Street, DUMBO. Reply C to confirm.',
  moved:'Hi {first}, done: your visit is now on {when} with {who}. See you then.',
  cancel:'Hi {first}, your visit on {when} is cancelled. Reply when you would like a new time and we will find one.',
  missed:'Hi {first}, we missed you today at {time}. Everything ok? Reply here and we will find a new time.',
  late:'No problem, {first}. We will hold your chair for 15 minutes.',
  offer:'Hi {first}, a spot just opened: {when} with {who}. Reply YES to take it.',
  recall:'Hi {first}, it has been 6 months since your last cleaning. Book in the Inside Dental app or reply with a day that suits you.',
  forms:'Hi {first}, welcome to Inside Dental. Please fill in your health history before the visit, it takes 4 minutes: insidedental.app/forms',
  paylink:'Hi {first}, your balance at Inside Dental is {amount}. Pay securely here: insidedental.app/pay',
  textback:'Sorry we missed your call! This is Inside Dental in DUMBO. How can we help? You can also book at insidedental.app',
  review:'Thank you, {first}! It means a lot to the whole team.',
  plan:'Hi {first}, Dr. Koval sent your treatment plan. See prices with your insurance and book here: insidedental.app/plan'}}}

function seedAppts(){
 const out=[];let n=0;
 for(const day of DAYS.map(d=>d.id)){
  let b=BASE[day];
  if(b){for(const col of ['h','m','k'])for(const [s,dur,pid,codes,tooth,conf,kind] of b[col])out.push({id:'a'+(++n),day,col,start:toMin(s),dur,pid,codes:codes.split(' '),tooth:tooth||0,conf:!!conf,kind:kind||'',st:null});continue}
  const seed=hash(day);let i=seed%POOL.length;const used=new Set();
  for(const col of ['h','m','k'])for(const [s,dur,code] of GEN[col]){
   const st=toMin(s);
   if(col==='k'&&(APP_SLOTS[day]||[]).some(f=>toMin(f)<st+dur&&st<toMin(f)+40))continue;
   if((hash(day+col+s)%5)===0)continue;
   let pid=POOL[i%POOL.length];i+=7;let g=0;while(used.has(pid)&&g++<30){pid=POOL[i%POOL.length];i+=3}used.add(pid);
   out.push({id:'a'+(++n),day,col,start:st,dur,pid,codes:[code],tooth:code.startsWith('D2')||code.startsWith('D3')?[2,3,12,13,14,15,18,19,20,29,30,31][hash(pid+day)%12]:0,conf:(hash(pid)%4)!==0,kind:code==='D2740'?(dur>90?'prep':'seat'):'',st:null});
  }
 }
 /* fixed visits that the scenarios need on other days */
 const fixed=[['d8','m','9:00',60,'aromano','D2740',30,1,'seat'],['d8','h','8:00',60,'kbrown','D1110',0,1],['d10','m','10:30',90,'hschultz','D6010',14,0]];
 for(const [day,col,s,dur,pid,code,tooth,conf,kind] of fixed){const st=toMin(s);for(let j=out.length-1;j>=0;j--){const a=out[j];if(a.day===day&&a.col===col&&a.start<st+dur&&st<a.start+a.dur)out.splice(j,1)}out.push({id:'a'+(++n),day,col,start:st,dur,pid,codes:[code],tooth,conf:!!conf,kind,st:null})}
 /* the day before: everyone came except one no-show */
 out.filter(a=>a.day==='d3').forEach(a=>{a.st=a.pid==='sweiss'?'ns':'done';a.paid=a.st==='done'});
 return out;
}
function seedClaims(){
 const c=(id,pid,date,lines,st,o)=>({id,pid,date,lines,st,hist:[],att:[],...o});
 return [
  c('#48213','pnair','Oct 22',[['D2740',14,1500]],'den',{reason:'Missing pre-op X-ray. Attach the periapical image of tooth 14 and resubmit.',est:725,hist:[['Oct 23','Submitted'],['Oct 24','Accepted by Northline Benefits'],['Dec 3','Denied: missing pre-op X-ray']]}),
  c('#51766','ohaddad','Nov 20',[['D0150',0,95],['D0330',0,145]],'paid',{est:240,paid:240,hist:[['Nov 20','Submitted'],['Nov 21','Accepted'],['Dec 1','Paid $240 by EFT']]}),
  c('#51790','gokafor','Nov 18',[['D0120',0,65],['D1110',0,160]],'era',{est:225,eraAmt:225,eraAdj:0,hist:[['Nov 18','Submitted'],['Nov 19','Accepted by Harbor Dental'],['Dec 3','Payment received: ERA #88301']]}),
  c('#51811','trossi','Nov 16',[['D2950',8,150]],'acc',{est:50,hist:[['Nov 16','Submitted'],['Nov 17','Accepted by Northline Benefits']]}),
  c('#51822','icohen','Nov 9',[['D2391',4,220]],'paid',{est:136,paid:136,hist:[['Nov 9','Submitted'],['Nov 10','Accepted'],['Nov 24','Paid $136 by EFT']]}),
  c('#51830','sgold','Nov 16',[['D0120',0,65],['D0274',0,75]],'era',{est:140,eraAmt:128,eraAdj:12,hist:[['Nov 16','Submitted'],['Nov 17','Accepted'],['Dec 3','Payment received: ERA #88317, $12 contractual write-off']]}),
  c('#51851','crivera','Nov 25',[['D0120',0,65],['D0220',0,35]],'sub',{est:100,hist:[['Nov 25','Submitted']]}),
  c('#51860','lmoreno','Sep 30',[['D1110',0,160],['D0274',0,75]],'paid',{est:235,paid:235,hist:[['Sep 30','Submitted'],['Oct 14','Paid']]})];
}
function seedElig(){
 const E={};
 for(const p of PAT0){const pl=PLANS[p.plan],h=hash(p.id);
  if(pl.type==='none'){E[p.id]={st:'self'};continue}
  E[p.id]={st:'ok',at:['Nov 27','Nov 30','Dec 1','Dec 2'][h%4],dedLeft:h%3?0:pl.ded,maxLeft:Math.max(200,pl.max-((h>>>3)%9)*150),last:{D1110:p.lastHyg,D0274:p.lastHyg,D0330:'2025'}}}
 for(const id of ['ebrooks','kobrien','fkhan','jlee'])E[id]={...E[id],st:'todo',at:''};
 return E;
}
function seedLab(){return [
 {id:'L-201',pid:'sgold',tooth:9,item:'Ceramic crown, lithium disilicate',shade:'A2',lab:'Brooklyn Dental Lab',st:'recv',sent:'Nov 18',due:'Dec 4',got:'Dec 3',seat:'d7'},
 {id:'L-202',pid:'trossi',tooth:8,item:'Ceramic crown, lithium disilicate',shade:'A1',lab:'Brooklyn Dental Lab',st:'recv',sent:'Nov 17',due:'Dec 2',got:'Dec 1',seat:'d4'},
 {id:'L-203',pid:'aromano',tooth:30,item:'Zirconia crown',shade:'A3',lab:'Hudson Ceramics',st:'prod',sent:'Dec 3',due:'Dec 7',seat:'d8'},
 {id:'L-204',pid:'bwalsh',tooth:14,item:'Zirconia crown',shade:'A2',lab:'Brooklyn Dental Lab',st:'plan',seat:''}]}
function seedWait(){return [
 {pid:'lnovak',want:'Cleaning',col:'h',codes:['D1110'],pref:'Any weekday. Booked Jan 14, wants earlier.',since:'Nov 28',st:'waiting'},
 {pid:'cwood',want:'Cleaning',col:'h',codes:['D1110'],pref:'Afternoons after 1 PM',since:'Nov 30',st:'waiting'},
 {pid:'asilva',want:'Filling #30',col:'k',codes:['D2391'],pref:'Lunch time or after 4 PM',since:'Dec 1',st:'waiting',tooth:30},
 {pid:'ohaddad',want:'Crown prep #3',col:'m',codes:['D2740'],pref:'Mornings',since:'Dec 2',st:'waiting',tooth:3}]}
function seedPlans(){return [
 {id:'tp1',pid:'hschultz',title:'Implant #14 with crown',items:[['D6010',14],['D2740',14]],stage:'pres',sig:['Asked about financing'],age:'today'},
 {id:'tp2',pid:'icohen',title:'Two fillings, #4 and #5',items:[['D2391',4],['D2391',5]],stage:'pres',sig:['Texts only'],age:'12 days'},
 {id:'tp3',pid:'dgarcia',title:'Crown #31',items:[['D2740',31]],stage:'pres',sig:['Viewed the price 3 times'],age:'6 days'},
 {id:'tp4',pid:'lnovak',title:'Night guard',items:[['D9944',0]],stage:'view',sig:['Opened 2 times'],age:'1 day'},
 {id:'tp5',pid:'asilva',title:'Filling #30',items:[['D2391',30]],stage:'view',sig:['"What if I wait" × 2'],age:'3 days'},
 {id:'tp6',pid:'ohaddad',title:'Crown #3 after root canal',items:[['D2950',3],['D2740',3]],stage:'acc',sig:['Accepted by text'],age:'4 days'},
 {id:'tp7',pid:'bwalsh',title:'Crown #14',items:[['D2740',14]],stage:'acc',sig:['Asked about monthly payments'],age:'9 days'},
 {id:'tp8',pid:'gokafor',title:'Fillings #14 and #15',items:[['D2392',14],['D2391',15]],stage:'sched',sig:['Today'],age:''},
 {id:'tp9',pid:'crivera',title:'Crown #18',items:[['D2740',18]],stage:'sched',sig:['Prep today'],age:''},
 {id:'tp10',pid:'rpatel',title:'Filling #15',items:[['D2391',15]],stage:'done',sig:['Paid'],age:''},
 {id:'tp11',pid:'npetrova',title:'Filling #28',items:[['D2391',28]],stage:'sched',sig:['Today'],age:''},
 {id:'tp12',pid:'vdiaz',title:'Whitening',items:[['D9972',0]],stage:'dec',sig:['Cost'],age:'Nov 20',reason:'Cost, maybe next year'}]}
function seedMsgs(){
 const M={};const add=(pid,from,t,at,ch='text')=>(M[pid]=M[pid]||[]).push({from,t,at,ch});
 add('dkim','them','Hi, can I move Monday\'s cleaning to after 5? Something came up at work. Any day next week after 5 works.','7:31 AM');
 add('zmartin','them','So sorry, I woke up with a fever. I can\'t make it at 1:30 today.','7:52 AM','app');
 add('icohen','them','Do I need to stop my blood thinner before the exam today? I take apixaban.','7:40 AM');
 add('trossi','them','★★★★★ Dr. Miller explained every step. I could see my own tooth before the crown. Never had that at a dentist.','Yesterday','review');
 add('crivera','us','Hi Carlos, see you Friday at 10:30 AM for your crown prep with Dr. Miller.','Dec 2');add('crivera','them','C','Dec 2');
 add('gokafor','us','Hi Grace, your visit is on Fri, Dec 4 at 8:00 AM with Dr. Koval. Reply C to confirm.','Dec 2');add('gokafor','them','C','Dec 2');
 add('mchen','them','Hi! Do you take Bayside Dental HMO? I just moved to Brooklyn and I am looking for a dentist close to DUMBO.','Wed');
 M.lgray=[{from:'us',t:'Sorry we missed your call! This is Inside Dental in DUMBO. How can we help? You can also book at insidedental.app',at:'7:59 AM',ch:'text',auto:1,by:'Auto text-back'},{from:'them',t:'Hi, I need cleanings for me and my son, he is 9. Do you take Atlas Smiles?',at:'8:03 AM',ch:'text'}];
 return M}
function C0(){return {
 v:4,view:'today',role:'desk',sel:null,pid:'marta',ptab:'overview',date:TODAY,f:'open',ch:'all',mine:false,tooth:19,ai:true,clk:null,pf:'all',bt:'elig',rt:'due',st:'practice',lt:'all',
 seated:{},appts:seedAppts(),pats:{},newPats:[],ib:{},ibx:[],claims:seedClaims(),pays:[],elig:seedElig(),lab:seedLab(),notes:{},tp:seedPlans(),wait:seedWait(),recall:{},
 set:SET0(),log:[],notif:[],msgs:seedMsgs(),pend:[],flow:null,fx:{},seq:900,xr:{},calls:[],led:{},refund:null,pred:null,closed:false,pre:{}}}
function loadC(){try{const o=JSON.parse(localStorage.getItem(CKEY)||'null');if(o&&o.v===4){C={...C0(),...o};return}}catch(e){}C=C0();seedPays()}
/* visits already closed this morning, so the day opens with real money in the drawer */
function seedPays(){for(const [pid,at] of [['rpatel','8:58 AM'],['hschultz','10:04 AM'],['ohaddad','10:22 AM']]){const a=C.appts.find(x=>x.pid===pid&&x.day===TODAY);if(!a)continue;const p=pat(pid),you=sum(estimate(pid,codesOf(a).map(c=>[c,a.tooth])),'you');if(!you)continue;(C.led[pid]=C.led[pid]||[]).push({d:'Today',t:apTitle(a)+', your part',amt:you},{d:'Today',t:'Payment, '+p.card,amt:-you,k:'pay'});C.pays.push({pid,amt:you,m:p.card,for:apTitle(a),appt:a.id,day:TODAY,at})}}
const saveC=()=>{try{localStorage.setItem(CKEY,JSON.stringify(C))}catch(e){}};
const nid=p=>(p||'x')+(++C.seq);

/* ---------- people ---------- */
function pat(id){
 if(id==='marta')return MARTA;
 const n=C.newPats.find(p=>p.id===id);if(n)return {...n,...(C.pats[id]||{})};
 const b=PAT0.find(p=>p.id===id);if(b)return {...b,...(C.pats[id]||{})};
 const l=LEADS[id];if(l)return {id,...l,lead:true};
 return {id,name:'Unknown',ini:'?',phone:'',plan:'Self-pay',app:false,lead:true};
}
const allPats=()=>[MARTA,...C.newPats.map(p=>pat(p.id)),...PAT0.map(p=>pat(p.id))];
const isPat=id=>id==='marta'||!!C.newPats.find(p=>p.id===id)||!!PAT0.find(p=>p.id===id);
const planOf=id=>id==='marta'?(mIns()?'Harbor Dental PPO':'Self-pay'):pat(id).plan;
const staffName=k=>(STAFF[k]||{name:k}).name;
const me=()=>STAFF[ROLE_USER[C.role]];

/* ---------- the clock ----------
   Today is Fri, Dec 4. The time follows Marta's moment in the app unless someone set it. */
function nowMin(){
 if(C.clk!=null)return C.clk;
 if(mDay().id===TODAY){const p=mPhase(),t=toMin(mTime());if(p==='day')return t-70;if(p==='checkedin')return C.seated.marta?t+12:t-3;if(p==='after')return t+42}
 return 8*60+20;
}
const nowTxt=()=>tm(nowMin());

/* ---------- appointments ---------- */
function martaAppt(){return {id:'marta',day:mDay().id,col:'k',start:toMin(mTime()),dur:40,pid:'marta',codes:['D2391'],tooth:19,conf:mPhase()!=='before',kind:'',st:null,src:'app'}}
function apptsOn(day,all){const L=C.appts.filter(a=>a.day===day&&(all||!['cxl','moved'].includes(a.st)));if(mDay().id===day)L.push(martaAppt());return L.sort((a,b)=>a.start-b.start)}
function apptById(id){return id==='marta'?martaAppt():C.appts.find(a=>a.id===id)}
const codesOf=a=>a.codes||[];
const apFee=a=>codesOf(a).reduce((s,c)=>s+fee(c),0);
const fee=c=>C.set.fees[c]!=null?C.set.fees[c]:pFee(c);
const apTitle=a=>codesOf(a).map(c=>pName(c)).join(' + ').replace('Ceramic crown',a.kind==='seat'?'Crown seat':a.kind==='prep'?'Crown prep':'Ceramic crown')+(a.tooth?' #'+a.tooth:'');
const apType=a=>{const c=codesOf(a)[0];return a.emg?'emg':(PROC[c]||[])[4]||'rest'};
/* status: unc, conf, arr, chair, late, done, ns, cxl */
function apSt(a){
 if(a.pid==='marta'){const p=mPhase();if(p==='after')return 'done';if(p==='checkedin')return C.seated.marta?'chair':'arr';
  if(a.day===TODAY&&p==='day'&&P.late)return 'late';return p==='before'?'unc':'conf'}
 if(a.st)return a.st;
 const d=dayOf(a.day).date;if(d<4)return 'done';if(d>4)return a.conf?'conf':'unc';
 const n=nowMin();
 if(a.start+a.dur<=n)return a.conf?'done':'late';
 if(a.start<=n)return a.conf?'chair':'late';
 return a.conf?'conf':'unc';
}
const ST={unc:'Unconfirmed',conf:'Confirmed',arr:'Arrived',chair:'In chair',late:'Not here yet',done:'Done',ns:'No-show',cxl:'Cancelled',moved:'Moved'};
function overlaps(day,col,start,dur,skip){return apptsOn(day).filter(a=>a.col===col&&a.id!==skip&&a.start<start+dur&&start<a.start+a.dur)}
function conflicts(o){/* {day,col,start,dur,pid,skip} → list of warnings */
 const W=[];const ov=overlaps(o.day,o.col,o.start,o.dur,o.skip);
 if(ov.length)W.push({k:'busy',t:`${room(o.col).short} is busy: ${ov.map(a=>pat(a.pid).name+' '+tm(a.start)).join(', ')}`});
 const same=apptsOn(o.day).filter(a=>a.pid===o.pid&&a.id!==o.skip);if(o.pid&&same.length)W.push({k:'twice',t:`${pat(o.pid).name} already has a visit this day at ${tm(same[0].start)}`});
 if(o.start<HOURS.open||o.start+o.dur>HOURS.close)W.push({k:'hours',t:'Outside office hours, 8:00 AM to 7:00 PM'});
 const lunch=!(o.col==='k'&&o.day===TODAY);if(lunch&&o.start<HOURS.lunch[1]&&HOURS.lunch[0]<o.start+o.dur)W.push({k:'lunch',t:'Overlaps lunch, 12:30 to 1:30 PM'});
 if(o.col==='k'&&o.pid!=='marta'&&C.set.appBook&&(APP_SLOTS[o.day]||[]).some(s=>toMin(s)<o.start+o.dur&&o.start<toMin(s)+40))W.push({k:'app',t:'This time is offered to patients in the app. Booking it here removes it from the app.',soft:1});
 if(dayOf(o.day).date<4||(o.day===TODAY&&o.start<nowMin()))W.push({k:'past',t:'This time has already passed'});
 return W;
}
function freeStarts(day,col,dur,skip){const L=[];for(let t=HOURS.open;t+dur<=HOURS.close;t+=10){if(overlaps(day,col,t,dur,skip).length)continue;const lunch=!(col==='k'&&day===TODAY);if(lunch&&t<HOURS.lunch[1]&&HOURS.lunch[0]<t+dur)continue;if(day===TODAY&&t<nowMin())continue;L.push(t)}return L}
/* open gaps of at least `min` minutes in a column */
function gaps(day,col,min){const out=[];let t=HOURS.open;const L=apptsOn(day).filter(a=>a.col===col);const lunch=!(col==='k'&&day===TODAY);
 const busy=[...L.map(a=>[a.start,a.start+a.dur]),...(lunch?[HOURS.lunch]:[])].sort((a,b)=>a[0]-b[0]);
 for(const [s,e] of busy){if(s-t>=min)out.push([t,s]);t=Math.max(t,e)}if(HOURS.close-t>=min)out.push([t,HOURS.close]);return out}
function nextVisit(pid){
 if(pid==='marta')return mAfter()?(P.b46?{txt:`${P.b46.d}, ${P.b46.n}, ${t12(P.b46.t)}`,what:'Crown prep and scan #30'}:null):{txt:visitTxt(),what:'Filling #19',a:martaAppt()};
 const L=C.appts.filter(a=>a.pid===pid&&dayOf(a.day).date>=4&&!['cxl','moved','ns','done'].includes(apSt(a))).sort((a,b)=>dayOf(a.day).date-dayOf(b.day).date||a.start-b.start);
 if(L[0])return {txt:`${dayTxt(L[0].day)}, ${tm(L[0].start)}`,what:apTitle(L[0]),a:L[0]};
 if(pid==='lnovak')return {txt:'Thu, Jan 14, 9:00 AM',what:'Cleaning'};
 return null}

/* ---------- money ---------- */
function eligSt(pid){if(pid==='marta')return mIns()?(C.elig.marta&&C.elig.marta.st==='ok'?'ok':'todo'):'self';const p=pat(pid);if(PLANS[p.plan]&&PLANS[p.plan].type==='none')return 'self';return (C.elig[pid]||{st:'todo'}).st}
function estimate(pid,lines){/* lines: [[code,tooth]] → [{code,tooth,fee,ins,you}] */
 if(pid==='marta'){const c=insCalc();const map={D2391:'f36'};return lines.map(([code,tooth])=>{const f=fee(code);if(!mIns())return {code,tooth,fee:f,ins:0,you:f};const k=map[code];if(k&&tooth==19)return {code,tooth,fee:f,ins:c[k].ins,you:c[k].you};const cat=PROC[code][2],ins=Math.round(f*({prev:1,basic:.8,major:.5,none:0}[cat]));return {code,tooth,fee:f,ins,you:f-ins}})}
 const p=pat(pid),pl=PLANS[p.plan]||PLANS['Self-pay'],e=C.elig[pid]||{},st=eligSt(pid);
 let ded=e.dedLeft!=null?e.dedLeft:pl.ded,max=e.maxLeft!=null?e.maxLeft:pl.max;
 return lines.map(([code,tooth])=>{const f=fee(code),cat=(PROC[code]||[])[2]||'basic';let ins=0;
  if(st!=='self'&&st!=='inactive'&&pl.type!=='none'){const d=cat==='prev'?0:Math.min(ded,f);ded-=d;ins=Math.round(Math.min((f-d)*pl.cov[cat],max));max-=ins}
  return {code,tooth,fee:f,ins,you:f-ins}});
}
const sum=(L,k)=>L.reduce((s,x)=>s+(x[k]||0),0);
/* patient account: opening balance, visits, payments, refunds */
function ledger(pid){
 const L=[];const p=pat(pid);
 if(pid==='marta'){const c=insCalc(),ins=mIns();
  L.push({d:'Nov 12',t:'Exam and panoramic X-ray',amt:240},{d:'Nov 12',t:'Card payment, Visa ending 0412',amt:-240,k:'pay'},{d:'Nov 20',t:'Root canal and buildup #30',amt:1200},{d:'Nov 20',t:'Card payment, Visa ending 0412',amt:-1200,k:'pay'});
  for(const cl of C.claims.filter(x=>x.pid==='marta'&&x.st==='paid'))L.push({d:cl.paidOn||'Today',t:'Insurance paid, claim '+cl.id,amt:-(cl.paid||0),k:'ins'});
 }else if(p.bal0)L.push({d:p.last||'Nov',t:'Previous visit, your part',amt:p.bal0});
 for(const e of (C.led[pid]||[]))L.push(e);
 return L;
}
const balance=pid=>ledger(pid).reduce((s,e)=>s+e.amt,0);
/* what insurance still owes on open claims */
const pendingIns=pid=>C.claims.filter(c=>c.pid===pid&&['draft','sub','acc','era'].includes(c.st)).reduce((s,c)=>s+(c.est||0),0);
const claimBilled=c=>c.lines.reduce((s,l)=>s+l[2],0);
const CLST={draft:'Draft',sub:'Submitted',acc:'Accepted by payer',era:'Payment received',paid:'Paid',den:'Denied',void:'Void'};
const CLTAG={draft:'a',sub:'b',acc:'b',era:'g',paid:'g',den:'r',void:''};

/* ---------- log and notifications ---------- */
function log(pid,t,who){C.log.unshift({at:nowTxt(),who:who||me().name,pid,t});if(C.log.length>200)C.log.length=200}
function notify(t,s,go,pid){C.notif.unshift({id:nid('n'),t,s,go,pid,at:nowTxt(),read:false});if(C.notif.length>60)C.notif.length=60}
function later(ms,kind,data){C.pend.push({at:Date.now()+ms,kind,data});saveC()}
function fill(tpl,o){return String(C.set.tpl[tpl]||tpl).replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m)}
function textTo(pid,t,ch){(C.msgs[pid]=C.msgs[pid]||[]).push({from:'us',t,at:nowTxt(),by:me().name,ch:ch||(pat(pid).app?'app':'text')})}
function noteTo(pid,t){(C.msgs[pid]=C.msgs[pid]||[]).push({from:'note',t,at:nowTxt(),by:me().name})}
function fromThem(pid,t,ch){(C.msgs[pid]=C.msgs[pid]||[]).push({from:'them',t,at:nowTxt(),ch:ch||'text'})}
function appMsg(t,by){writeP(s=>{s.chat=(s.chat||[]).map(x=>({...x,sent:0}));s.chat.push({t:esc(t),by:by&&by!=='Dr. Olivia Koval'?by:undefined})})}
