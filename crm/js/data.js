/* Inside Dental · clinic workspace
   Data: the clinic, the team, procedures, insurance plans, patients and the base schedule.
   The patient app lives at /dentro/app/ on the same origin, so both read the same localStorage. */
const SKEY='insideDental.v1',CKEY='insideDental.crm.v2',A='assets/';
const TODAY='d4',YEAR=2026;
const img=n=>A+n;
/* photos of people: assets/ph/<id>.jpg (generated portraits, fictional people) */
const PHOTOS=new Set(['abello','aromano','asilva','brusso','bwalsh','cfoster','crivera','cwood','dgarcia','dkim','dvolkova','ebrooks','egrant','ehughes','emma','faziz','fkhan','gokafor','gshaw','hcosta','hschultz','icohen','ipetrenko','jlee','jmurphy','jortiz','kbrown','kmensah','kobrien','koval','lgray','lhassan','lmoreno','lnovak','marta','mchen','miller','mjohnson','mreed','nali','nora','npetrova','ofischer','ohaddad','pmorgan','pnair','pricci','radeyemi','rdelgado','rpatel','sgold','sofia','sweiss','swright','tnguyen','trossi','tsingh','vdiaz','ytanaka','zmartin']);
const photo=id=>PHOTOS.has(id)?img('ph/'+id+'.jpg'):null;
const $=id=>document.getElementById(id);
const fmt=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const t12=s=>{const[h,m]=String(s).split(':').map(Number);return `${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`};
const toMin=s=>{const[h,m]=String(s).split(':').map(Number);return h*60+m};
const fromMin=n=>`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
const tm=n=>t12(fromMin(n));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const first=n=>String(n).split(' ')[0];
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const parseD=s=>{if(!s||s==='—')return null;const[m,d]=s.split(' ');return new Date(YEAR,MON.indexOf(m),+d)};
const NOWDATE=new Date(YEAR,11,4);
const dLabel=d=>`${MON[d.getMonth()]} ${d.getDate()}`+(d.getFullYear()!==YEAR?', '+d.getFullYear():'');

const I={
 today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/></svg>',
 inbox:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M5.5 5h13L21 13v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5z"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
 users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.8.7 3 2.5 3.5 5.2"/></svg>',
 plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>',
 bill:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
 rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
 msg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/></svg>',
 app:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
 web:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9z"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z"/></svg>',
 shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
 box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 cog:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg>',
 tooth:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7.5 3.5c-2.5 0-4 2-4 4.6 0 2.6 1.1 3.9 1.6 6.4.5 2.7.7 6 2.4 6 1.6 0 1.4-4.6 2.6-6.2.5-.7 1.3-.7 1.8 0 1.2 1.6 1 6.2 2.6 6.2 1.7 0 1.9-3.3 2.4-6 .5-2.5 1.6-3.8 1.6-6.4 0-2.6-1.5-4.6-4-4.6-1.9 0-2.6 1-4.5 1s-2.6-1-4.5-1z"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
 lab:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
 recall:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5M12 8v4l2.5 2"/></svg>',
 card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 9.5h18M7 14.5h3"/></svg>',
 cash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/></svg>',
 refund:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
 sign:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c2.5 0 3.5-9 6-9s1 8 3.5 8 2-4 4-4 1.5 3 4.5 3"/><path d="M3 21h18"/></svg>',
 uplus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.8-3.5 3.4-5.5 6.5-5.5 1.6 0 3 .5 4.1 1.4M18.5 14v6M15.5 17h6"/></svg>',
 flow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/></svg>',
 snooze:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.5"/><path d="M9.5 10.5h5l-5 5h5M5 4 2.5 6.5M19 4l2.5 2.5"/></svg>',
 at:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.5"/><path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.4 6.8"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.2-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
 chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
 link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',
 door:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4a1 1 0 0 1 1-1h9l4 2v16"/><path d="M3 21h18M12 12v1"/></svg>',
 chair:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4v8h10l4 4v2M5 12l-1 8M15 16H8l-2 4"/></svg>',
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
};

/* ---------- the clinic ---------- */
const CLINIC={name:'Inside Dental',addr:'145 Front Street, Brooklyn, NY 11201',phone:'(718) 555-0142',text:'(718) 555-0186',npi:'1942038817',tax:'87-3320419'};
const ROOMS=[
 {id:'h',room:'Room 1',who:'Sofia Reyes, RDH',short:'Sofia Reyes',role:'Hygienist',ini:'SR',sk:'sofia'},
 {id:'m',room:'Room 2',who:'Dr. Andrew Miller',short:'Dr. Miller',role:'Prosthodontist',ini:'AM',sk:'miller'},
 {id:'k',room:'Room 3',who:'Dr. Olivia Koval',short:'Dr. Koval',role:'General dentist',ini:'OK',sk:'koval'}];
const room=id=>ROOMS.find(r=>r.id===id)||ROOMS[2];
const STAFF={
 emma:{name:'Emma Clarke',ini:'EC',role:'Front desk coordinator',view:'desk'},
 koval:{name:'Dr. Olivia Koval',ini:'OK',role:'General dentist',view:'doc'},
 nora:{name:'Nora Patel',ini:'NP',role:'Billing and insurance',view:'bill'},
 sofia:{name:'Sofia Reyes',ini:'SR',role:'Hygienist'},
 miller:{name:'Dr. Andrew Miller',ini:'AM',role:'Prosthodontist'}};
const ROLE_USER={desk:'emma',doc:'koval',bill:'nora'};

/* procedures: code → [name, fee, category, minutes, type] */
const PROC={
 D0150:['Comprehensive exam',95,'prev',60,'np'],D0120:['Periodic exam',65,'prev',30,'hyg'],D0140:['Limited exam, emergency',120,'prev',30,'emg'],
 D0220:['Periapical X-ray',35,'prev',10,'emg'],D0274:['Bitewings, 4 films',75,'prev',10,'hyg'],D0330:['Panoramic X-ray',145,'prev',20,'np'],
 D1110:['Cleaning, adult',160,'prev',60,'hyg'],D1208:['Fluoride',40,'prev',10,'hyg'],D4910:['Periodontal maintenance',180,'basic',60,'hyg'],
 D2391:['Filling, 1 surface',220,'basic',40,'rest'],D2392:['Filling, 2 surfaces',320,'basic',60,'rest'],D2393:['Filling, 3 surfaces',390,'basic',70,'rest'],
 D2740:['Ceramic crown',1500,'major',120,'pros'],D2950:['Core buildup',150,'major',40,'endo'],D3330:['Root canal, molar',1050,'major',70,'endo'],
 D9310:['Consultation',120,'prev',60,'pros'],D6010:['Implant placement',2400,'major',90,'pros'],D5410:['Denture adjustment',90,'basic',40,'pros'],
 D9110:['Palliative treatment',110,'basic',30,'emg'],D9944:['Night guard',450,'none',30,'pros'],D9972:['Whitening',450,'none',60,'pros']};
const pName=c=>(PROC[c]||['Visit'])[0];
const pFee=c=>(PROC[c]||[0,0])[1];
const TYPE_COL={hyg:'h',np:'h',rest:'k',endo:'k',emg:'k',pros:'m'};

/* insurance plans */
const PLANS={
 'Harbor Dental PPO':{type:'PPO',cov:{prev:1,basic:.8,major:.5,none:0},ded:50,max:1500,payer:'Harbor Dental',pid:'HDP01'},
 'Northline Dental PPO':{type:'PPO',cov:{prev:1,basic:.8,major:.5,none:0},ded:50,max:2000,payer:'Northline Benefits',pid:'NLB22'},
 'Atlas Smiles PPO':{type:'PPO',cov:{prev:1,basic:.8,major:.5,none:0},ded:75,max:1500,payer:'Atlas Smiles',pid:'ATS07'},
 'Self-pay':{type:'none',cov:{prev:0,basic:0,major:0,none:0},ded:0,max:0},
 'Bayside Dental HMO':{type:'HMO',cov:{prev:1,basic:.85,major:.6,none:0},ded:0,max:99999,payer:'Bayside Health',pid:'BAY14'}};
const PLAN_LIST=Object.keys(PLANS);

/* ---------- patients ---------- */
/* id, name, age, phone, plan, uses the app, last visit, last cleaning, opening balance, alerts */
const PAT_ROWS=[
 ['dkim','Daniel Kim',41,'(718) 555-0101',0,1,'Nov 3','Jun 8',0],
 ['trossi','Tom Rossi',57,'(718) 555-0103',1,0,'Nov 16','May 2',380],
 ['pnair','Priya Nair',36,'(917) 555-0104',1,1,'Oct 22','Jun 2',0],
 ['jlee','Jordan Lee',24,'(646) 555-0105',2,1,'Jun 9','Jun 9',0],
 ['gokafor','Grace Okafor',45,'(718) 555-0106',0,1,'Nov 18','Nov 18',0],
 ['sgold','Sam Goldberg',63,'(212) 555-0107',1,0,'Nov 16','Aug 20',0],
 ['lmoreno','Lucia Moreno',33,'(347) 555-0108',2,1,'Sep 30','Sep 30',120],
 ['ebrooks','Ethan Brooks',38,'(917) 555-0109',2,1,'—','—',0],
 ['npetrova','Nina Petrova',52,'(718) 555-0110',0,1,'Aug 14','Aug 14',0],
 ['ohaddad','Omar Haddad',47,'(646) 555-0111',1,0,'Nov 20','May 20',260],
 ['hschultz','Hannah Schultz',60,'(212) 555-0112',3,0,'Jul 2','Jul 2',0],
 ['crivera','Carlos Rivera',44,'(347) 555-0113',0,1,'Nov 25','Sep 1',0],
 ['lnovak','Leo Novak',27,'(718) 555-0115',2,1,'May 19','May 19',0],
 ['zmartin','Zoe Martin',35,'(646) 555-0116',0,1,'Jun 4','Jun 4',0],
 ['icohen','Isaac Cohen',68,'(212) 555-0117',1,0,'Nov 9','May 9',540,['Takes apixaban, a blood thinner']],
 ['radeyemi','Ruth Adeyemi',49,'(718) 555-0118',0,1,'Jun 1','Jun 1',0],
 ['bwalsh','Ben Walsh',39,'(347) 555-0119',3,0,'Nov 27','Mar 2',0],
 ['asilva','Ana Silva',42,'(917) 555-0120',4,1,'Apr 12','Apr 12',0],
 ['kobrien','Kevin O\'Brien',71,'(718) 555-0121',1,0,'Oct 2','Apr 2',95,['Upper denture','Hard of hearing, call loud and slow']],
 ['ytanaka','Yuki Tanaka',30,'(646) 555-0122',0,1,'Jun 3','Jun 3',0],
 ['fkhan','Fatima Khan',37,'(212) 555-0123',2,1,'May 29','May 29',0],
 ['mjohnson','Marcus Johnson',46,'(718) 555-0124',0,0,'May 28','May 28',0],
 ['rpatel','Rohan Patel',33,'(917) 555-0125',0,1,'Nov 24','Jun 5',0],
 ['swright','Sarah Wright',29,'(646) 555-0126',1,1,'Jun 11','Jun 11',0],
 ['dgarcia','Diego Garcia',51,'(347) 555-0127',2,0,'Nov 19','May 30',0],
 ['ehughes','Emily Hughes',26,'(718) 555-0129',0,1,'May 3','May 3',0],
 ['tnguyen','Tran Nguyen',44,'(212) 555-0130',4,1,'Nov 23','Nov 23',0],
 ['jmurphy','Jack Murphy',58,'(718) 555-0131',1,0,'Apr 7','Apr 7',0],
 ['kbrown','Keisha Brown',40,'(347) 555-0132',0,1,'Jun 14','Jun 14',0],
 ['aromano','Anthony Romano',62,'(917) 555-0133',1,0,'Nov 25','Jun 20',0],
 ['vdiaz','Valeria Diaz',31,'(646) 555-0134',3,1,'Apr 28','Apr 28',0],
 ['pmorgan','Paul Morgan',55,'(212) 555-0135',2,0,'Jun 16','Jun 16',0],
 ['cwood','Chloe Wood',22,'(718) 555-0136',0,1,'Mar 20','Mar 20',0],
 ['brusso','Bianca Russo',37,'(347) 555-0137',0,1,'Jun 18','Jun 18',0],
 ['cfoster','Caleb Foster',45,'(917) 555-0138',1,1,'Jun 22','Jun 22',0],
 ['dvolkova','Daria Volkova',39,'(646) 555-0139',2,1,'Jun 25','Jun 25',0],
 ['egrant','Elias Grant',52,'(212) 555-0140',0,0,'Jun 29','Jun 29',0],
 ['faziz','Farah Aziz',28,'(718) 555-0141',4,1,'Jul 1','Jul 1',0],
 ['gshaw','Gavin Shaw',61,'(347) 555-0143',1,0,'Jul 6','Jul 6',0],
 ['hcosta','Helena Costa',34,'(917) 555-0144',0,1,'Jul 8','Jul 8',0],
 ['ipetrenko','Ivan Petrenko',47,'(646) 555-0145',2,1,'Jul 9','Jul 9',0],
 ['jortiz','Jasmine Ortiz',30,'(212) 555-0146',0,1,'Jul 13','Jul 13',0],
 ['kmensah','Kofi Mensah',43,'(718) 555-0147',1,0,'Jul 15','Jul 15',0],
 ['lhassan','Laila Hassan',26,'(347) 555-0148',2,1,'Jul 20','Jul 20',0],
 ['mreed','Mason Reed',55,'(917) 555-0149',0,0,'Jul 22','Jul 22',0],
 ['nali','Noor Ali',32,'(646) 555-0150',4,1,'Jul 24','Jul 24',0],
 ['ofischer','Owen Fischer',49,'(212) 555-0151',1,1,'Jul 27','Jul 27',0],
 ['pricci','Paula Ricci',58,'(718) 555-0152',0,0,'Jul 29','Jul 29',0],
 ['rdelgado','Rosa Delgado',41,'(347) 555-0153',2,1,'Aug 3','Aug 3',0],
 ['sweiss','Simon Weiss',36,'(917) 555-0154',0,1,'Aug 5','Aug 5',0],
 ['tsingh','Tara Singh',29,'(646) 555-0155',1,1,'Aug 10','Aug 10',0]];
const mkPat=r=>{const[id,name,age,phone,pl,app,last,lastHyg,bal,alerts]=r;const h=hash(id);
 return {id,name,ini:name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),age,phone,plan:PLAN_LIST[pl],app:!!app,last,lastHyg,bal0:bal,alerts:alerts||[],
  email:name.toLowerCase().replace(/[^a-z ]/g,'').replace(' ','.')+'@'+['gmail.com','icloud.com','outlook.com','yahoo.com'][h%4],
  dob:`${MON[h%12]} ${1+h%28}, ${YEAR-age}`,member:PLAN_LIST[pl]==='Self-pay'?'':`${['HD','NL','AT','','BY'][pl]} ${String(1000+h%9000)} ${String(1000+(h>>>8)%9000)}`,
  since:String(2019+h%6),addr:`${100+h%380} ${['Front St','Water St','Jay St','Pearl St','Adams St','Plymouth St','Gold St'][h%7]}, Brooklyn`,
  card:['Visa','Mastercard','Amex','Visa'][h%4]+' ending '+String(1000+(h>>>4)%9000)}};
const PAT0=PAT_ROWS.map(mkPat);
const MARTA={id:'marta',name:'Marta Ellis',ini:'ME',age:34,phone:'(917) 555-0128',plan:'Harbor Dental PPO',app:true,last:'Nov 20',lastHyg:'Nov 12',bal0:0,alerts:['Anxious about pain, go slow'],
 email:'marta.ellis@icloud.com',dob:'Mar 14, 1992',member:'HD 2093 4417',since:'2026',addr:'58 Pearl St, Brooklyn',card:'Visa ending 0412'};

/* people who wrote in but are not patients yet */
const LEADS={
 abello:{name:'Aisha Bello',ini:'AB',age:29,phone:'(347) 555-0102',email:'aisha.bello@gmail.com',plan:'Self-pay',app:false,src:'web',reason:'Toothache, lower right, since last night. Worse with cold.'},
 mchen:{name:'Mei Chen',ini:'MC',age:31,phone:'(917) 555-0114',email:'mei.chen@outlook.com',plan:'Bayside Dental HMO',app:false,src:'text',reason:'New to Brooklyn, looking for a dentist near DUMBO.'},
 lgray:{name:'Laura Gray',ini:'LG',age:38,phone:'(347) 555-0199',email:'',plan:'Atlas Smiles PPO',app:false,src:'call',reason:'Cleaning for herself and her son, 9.'}};

/* ---------- days ---------- */
const DAYS=[{id:'d3',d:'Thu',n:'Dec 3',date:3},{id:'d4',d:'Fri',n:'Dec 4',date:4},{id:'d7',d:'Mon',n:'Dec 7',date:7},{id:'d8',d:'Tue',n:'Dec 8',date:8},{id:'d9',d:'Wed',n:'Dec 9',date:9},{id:'d10',d:'Thu',n:'Dec 10',date:10},{id:'d11',d:'Fri',n:'Dec 11',date:11}];
const dayOf=id=>DAYS.find(d=>d.id===id)||{id,d:'',n:id,date:0};
const dayTxt=id=>{const d=dayOf(id);return `${d.d}, ${d.n}`};
/* the slots the patient app offers Marta (kept free in Dr. Koval's column) */
const DAYS36=[{id:'d4',d:'Fri',n:'Dec 4',rel:'In 2 days',t:['10:30','15:00']},{id:'d7',d:'Mon',n:'Dec 7',rel:'In 5 days',t:['9:00','13:30','18:00']},{id:'d8',d:'Tue',n:'Dec 8',rel:'In 6 days',t:['16:30']},{id:'d10',d:'Thu',n:'Dec 10',rel:'In 8 days',t:['12:00','17:30']}];
const DAYS46=[{id:'j7',d:'Thu',n:'Jan 7',t:['9:30','14:00']},{id:'j8',d:'Fri',n:'Jan 8',t:['11:00']},{id:'j12',d:'Tue',n:'Jan 12',t:['10:00','16:00']}];
const DAYSC=[{id:'f3',d:'Wed',n:'Feb 3',t:['10:00','17:30']},{id:'f5',d:'Fri',n:'Feb 5',t:['8:30']},{id:'f9',d:'Tue',n:'Feb 9',t:['12:00','15:30']}];
const APP_SLOTS={};DAYS36.forEach(d=>APP_SLOTS[d.id]=d.t);

/* ---------- base schedule ----------
   [time, minutes, patient, codes, tooth, confirmed] */
const BASE={
 d4:{
  h:[['8:00',60,'rpatel','D1110',0,1],['9:00',60,'radeyemi','D1110',0,0],['10:00',60,'jlee','D1110 D0274',0,1],['11:00',90,'ebrooks','D0150 D0330',0,1],['13:30',60,'zmartin','D1110',0,1],['14:30',60,'pnair','D1110',0,1],['15:30',60,'ytanaka','D1110',0,1],['16:30',60,'fkhan','D1110',0,0],['17:30',60,'mjohnson','D1110',0,1]],
  m:[['8:30',90,'hschultz','D9310',14,1],['10:30',120,'crivera','D2740',18,1,'prep'],['13:30',60,'trossi','D2740',8,1,'seat'],['17:00',40,'kobrien','D5410',0,0]],
  k:[['8:00',60,'gokafor','D2392',14,1],['9:10',70,'ohaddad','D3330',3,1],['11:20',50,'lmoreno','D2391',20,1],['13:30',80,'bwalsh','D2950',14,1],['16:00',40,'npetrova','D2391',28,1],['17:00',30,'icohen','D0120',0,1]]},
 d7:{
  h:[['8:00',60,'brusso','D1110',0,1],['9:00',60,'cfoster','D1110',0,1],['10:00',60,'dvolkova','D1110',0,1],['11:00',60,'egrant','D1110 D0274',0,0],['13:30',60,'faziz','D1110',0,1],['14:30',60,'dkim','D1110',0,1],['16:00',60,'gshaw','D4910',0,1]],
  m:[['8:30',60,'sgold','D2740',9,1,'seat'],['10:30',60,'hcosta','D9310',0,1],['13:30',90,'dgarcia','D9310',31,1]],
  k:[['8:00',50,'ipetrenko','D2391',12,1],['10:00',60,'jortiz','D2392',13,1],['11:30',50,'kmensah','D2391',4,0],['14:30',60,'lhassan','D2392',30,1],['16:00',50,'mreed','D2391',29,1]]},
 d3:{
  h:[['8:00',60,'nali','D1110',0,1],['9:00',60,'ofischer','D1110',0,1],['10:30',60,'pricci','D1110',0,1],['13:30',60,'rdelgado','D1110',0,1],['15:00',60,'sweiss','D1110',0,1]],
  m:[['9:00',90,'tsingh','D9310',0,1],['13:00',120,'aromano','D2740',30,1,'prep']],
  k:[['8:00',60,'tnguyen','D2392',19,1],['9:30',50,'swright','D2391',3,1],['11:00',80,'pmorgan','D3330',19,1],['14:00',50,'cfoster','D2391',5,1],['15:30',60,'egrant','D2392',15,1]]}};
/* other days are filled from this pool, keeping Dr. Koval's app slots free */
const POOL=['brusso','cfoster','dvolkova','egrant','faziz','gshaw','hcosta','ipetrenko','jortiz','kmensah','lhassan','mreed','nali','ofischer','pricci','rdelgado','sweiss','tsingh','swright','tnguyen','pmorgan','dgarcia'];
const GEN={h:[['8:00',60,'D1110'],['9:00',60,'D1110'],['10:00',60,'D1110'],['11:00',60,'D0120'],['13:30',60,'D1110'],['14:30',60,'D1110'],['15:30',60,'D1110']],
 m:[['8:30',90,'D9310'],['10:30',120,'D2740'],['14:00',60,'D2740']],
 k:[['8:00',50,'D2391'],['10:00',60,'D2392'],['13:30',50,'D2391'],['14:30',60,'D2392'],['16:00',50,'D2391']]};
const HOURS={open:8*60,close:19*60,lunch:[12*60+30,13*60+30]};
