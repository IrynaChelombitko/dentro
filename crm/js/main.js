/* Boot, events and the live link with the patient app. */
function sig(){return JSON.stringify([P.phase,P.day&&P.day.id,P.time,P.late,(P.chat||[]).length,!!P.ins,P.b46&&P.b46.id+P.b46.t,P.bC&&P.bC.id,(P.asked||[]).length])}
function martaPaidInApp(){/* the visit was finished from the app's side: record the payment the app shows */
 if((C.led.marta||[]).length)return;const c=insCalc(),you=P.ins?c.f36.you:220;
 charge('marta',you,'Filling #19, your part');payRec('marta',you,'Apple Pay in the app','Filling #19','marta');
 if(P.ins&&eligSt('marta')==='ok'&&!C.claims.some(x=>x.id==='#51903'))C.claims.push({id:'#51903',pid:'marta',date:'Dec 4',lines:[['D2391',19,220]],st:'draft',est:c.f36.ins,hist:[],att:[]});
 log('marta',`Paid ${fmt(you)} in the app`,'Marta');
}
function onApp(){
 const prev=JSON.parse(lastSig||'[]');readP();const now=sig();if(now===lastSig)return;
 if(prev.length){const [ph,dy,t,lt,cl,ins,b46,bc,ak]=JSON.parse(now),g={view:'inbox'};
  if(ph!==prev[0]){C.clk=null;
   if(ph==='confirmed'&&prev[0]==='before'){popLive('Marta Ellis','Confirmed the filling in the app',{view:'schedule',date:mDay().id});log('marta','Confirmed in the app','Marta')}
   if(ph==='checkedin'){popLive('Marta Ellis','Checked in: "I\'m here"',{view:'schedule',date:TODAY},'door');log('marta','Checked in from the app','Marta');notify('Marta Ellis is here','Checked in from the app',{view:'schedule',date:TODAY},'marta')}
   if(ph==='after'){C.seated.marta=false;martaPaidInApp()}
   if(ph==='day'&&prev[0]!=='checkedin')popLive('Marta Ellis','Visit day: on her way',{view:'schedule',date:TODAY},'clock')}
  if(dy!==prev[1]||t!==prev[2]){popLive('Marta Ellis','Moved the visit to '+visitTxt(),{view:'schedule',date:mDay().id},'cal');log('marta','Moved the filling in the app to '+visitTxt(),'Marta');notify('Marta moved her filling',visitTxt(),{view:'schedule',date:mDay().id},'marta')}
  if(lt&&lt!==prev[3]){popLive('Marta Ellis',`Running ${lt} min late`,{view:'inbox',sel:'m-late-'+lt+mDay().id},'clock');log('marta',`Running ${lt} min late`,'Marta')}
  if(cl>prev[4]){const last=(P.chat||[])[cl-1];if(last&&last.me){popLive('Marta Ellis','"'+String(last.t).replace(/<[^>]+>/g,'').slice(0,60)+'"',{view:'inbox',sel:'m-chat-'+(cl-1)},'msg');notify('New message from Marta',String(last.t).slice(0,60),{view:'inbox',sel:'m-chat-'+(cl-1)},'marta')}}
  if(ins&&!prev[5]){popLive('Marta Ellis','Added an insurance card',{view:'inbox',sel:'m-ins'},'shield');log('marta','Added Harbor Dental PPO in the app','Marta');notify('Insurance card from the app','Marta Ellis · Harbor Dental PPO',{view:'inbox',sel:'m-ins'},'marta')}
  if(b46&&b46!==prev[6]){popLive('Marta Ellis','Booked the crown prep',{view:'inbox',sel:'m-b46'},'cal')}
  if(bc&&!prev[7])popLive('Marta Ellis','Booked a cleaning',{view:'inbox',sel:'m-bC'},'cal');
 }
 lastSig=now;render();if(modalFn&&$('modal').classList.contains('on'))refreshModal();
}
/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const p=$('pop');if(p.classList.contains('on')&&!e.target.closest('#pop')&&!e.target.closest('[data-a$="menu"],[data-a="bell"]'))pop(p,'');
 if(!e.target.closest('.srch')&&!e.target.closest('#sres')){const s=$('sres');if(s)s.classList.remove('on')}
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,v=b.dataset.v;
 if(a.startsWith('set-')&&a!=='set-chatTo'){e.preventDefault();(C.seen=C.seen||{}).setchg=1;return setToggle(a)}
 if(a==='set-chatTo')(C.seen=C.seen||{}).setchg=1;
 if(ACT[a]){e.preventDefault();if(b.closest('#sres'))$('sres').classList.remove('on');try{ACT[a](v,b)}catch(err){console.error(a,err);toast('Something went wrong: '+a)}saveC()}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='q'){searchDrop();return}
 if(t.id==='pq'){C.pq=t.value;const pos=t.selectionStart;render();const n=$('pq');n.focus();n.setSelectionRange(pos,pos);return}
 if(t.dataset.m){M[t.dataset.m]=t.type==='checkbox'?t.checked:t.value;if(t.hasAttribute('data-rr')&&t.tagName!=='SELECT'&&t.type!=='checkbox')refreshModal();return}
 if(t.dataset.tpl){C.set.tpl[t.dataset.tpl]=t.value;(C.seen=C.seen||{}).setchg=1;saveC();return}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.m){M[t.dataset.m]=t.type==='checkbox'?t.checked:t.value;if(t.dataset.m==='ps'){const p=preset(t.value);M.dur=p[3];M.col=p[4];M.start=null}if(t.dataset.m==='plan')refreshModal();else if(t.hasAttribute('data-rr')||t.type==='checkbox')refreshModal();return}
 if(t.dataset.ln!=null){M.lines[+t.dataset.ln][2]=t.checked;refreshModal();return}
 if(t.dataset.fee){const n=+t.value;if(n>=0){C.set.fees[t.dataset.fee]=n;(C.seen=C.seen||{}).setchg=1;toast(`${t.dataset.fee} is now ${fmt(n)}`);saveC()}return}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if($('modal').classList.contains('on'))modal('');else if($('pop').classList.contains('on'))pop($('pop'),'');else if($('drawer').classList.contains('on')){drawer('');C.focus=null;render()}}
 if(e.key==='Enter'&&e.target.id==='rep'&&(e.metaKey||e.ctrlKey)){const b=document.querySelector('[data-a="send"]');if(b)b.click()}
 if(e.key==='Enter'&&e.target.id==='q'){const b=document.querySelector('#sres button');if(b)b.click()}
});
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')modal('')});
addEventListener('storage',e=>{if(e.key===SKEY)onApp();if(e.key===CKEY&&e.newValue){try{const o=JSON.parse(e.newValue);if(o.v===4){const keep={view:C.view,sel:C.sel,pid:C.pid,ptab:C.ptab,date:C.date,role:C.role,f:C.f,ch:C.ch};C={...C0(),...o,...keep};render()}}catch(err){}}});
/* track what has been seen, for the scenarios */
const _render=render;render=function(){C.seen=C.seen||{};const k=C.view;C.seen[k]=1;if(['today','billing'].includes(k))C.seen[k+':'+C.role]=1;if(k==='schedule')C.seen['schedule:'+C.date]=1;if(k==='inbox'&&C.sel)C.seen['ib:'+C.sel]=1;if(k==='patient')C.seen[`pt:${C.pid}:${C.ptab}`]=1;_render()};
const _openModal=openModal;openModal=function(fn,wide){(C.seen=C.seen||{})['m:'+fn.name]=1;_openModal(fn,wide);guide()};
/* ---------- start ---------- */
loadC();readP();if(!P.chat){P.chat=P.chat||[]}lastSig=sig();
if(location.hash.length>1){const h=decodeURIComponent(location.hash.slice(1));if(h==='reset'){localStorage.removeItem(CKEY);loadC()}else if(FLOWS.some(f=>f.id===h))setTimeout(()=>flowStart(h),50);else if(NAV.some(n=>n[0]===h)||h==='flows')C.view=h;history.replaceState(null,'',location.pathname)}
render();
setInterval(onApp,1500);setInterval(tick,500);
