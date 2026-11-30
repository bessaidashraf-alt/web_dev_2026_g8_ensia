/* Unipedia · Fix It — shared logic. Data is mocked in localStorage; swap db.get/db.set for API calls. */
const FX={
  STATUS:['New','Under review','In progress','Waiting for student','Waiting for parts','Resolved','Closed','Rejected'],
  NEXT:{'New':['Under review','Rejected'],'Under review':['In progress','Waiting for student','Rejected'],
    'In progress':['Waiting for student','Waiting for parts','Resolved'],'Waiting for student':['In progress'],
    'Waiting for parts':['In progress'],'Resolved':['Closed','In progress'],'Closed':[],'Rejected':[]},
  NEEDS_NOTE:['Rejected','Waiting for student'],
  CATS:['Plumbing','Electrical','Furniture','Heating/cooling','Cleaning','Internet','Other'],
  URG:['Low','Normal','High'],RES:['North Hall','South Hall','Cedar Residence'],
  ME:{id:'s1',name:'Amine B.'},ADMIN:{id:'a1',name:'Residence staff'}
};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=i=>new Date(i).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
const slug=s=>s.toLowerCase().replace(/\s+/g,'-');
const badge=s=>`<span class="badge s-${slug(s)}">${esc(s)}</span>`;
const params=()=>new URLSearchParams(location.search);

const db={
  get(){try{const v=JSON.parse(localStorage.getItem('fx_reports'));if(v)return v}catch{}return db.seed()},
  set(v){try{localStorage.setItem('fx_reports',JSON.stringify(v))}catch{}},
  seed(){
    const h=n=>new Date(Date.now()-n*36e5).toISOString();
    const mk=(n,owner,title,desc,res,loc,cat,urg,status,age,evs)=>({id:'r'+n,no:'FX-'+(1000+n),owner,title,desc,res,loc,cat,urg,status,photo:'',created:h(age),updated:h(age/2),
      events:[{at:h(age),actor:'Student',from:'',to:'New',note:'Report submitted',vis:'student'},...evs.map(([t,a,f,to,note,vis='student'])=>({at:h(t),actor:a,from:f,to,note,vis}))]});
    const v=[
      mk(1,'s1','Shower drain blocked','Water pools for minutes after every shower and smells bad.','North Hall','Room 214 bathroom','Plumbing','High','In progress',50,[[30,'Residence staff','New','Under review','Assigned to plumber.'],[20,'Residence staff','Under review','In progress','Plumber visiting tomorrow morning.']]),
      mk(2,'s1','Desk lamp flickers','Lamp in the study corner flickers when switched on.','North Hall','Room 214','Electrical','Low','New',5,[]),
      mk(3,'s1','Wi-Fi drops every evening','Connection fails between 8 and 10 pm on floor 2.','North Hall','Floor 2 corridor','Internet','Normal','Waiting for student',70,[[40,'Residence staff','Under review','Waiting for student','Which room and device are affected?']]),
      mk(4,'s2','Broken window latch','Latch will not close; cold draft.','South Hall','Room 105','Furniture','Normal','Under review',26,[[10,'Residence staff','New','Under review','']]),
      mk(5,'s3','Heater makes loud noise','Rattling from the radiator at night.','Cedar Residence','Room 3B','Heating/cooling','High','Resolved',120,[[90,'Residence staff','In progress','Resolved','Valve replaced.']])];
    db.set(v);return v},
  find:id=>db.get().find(r=>r.id===id),
  save(r){const a=db.get(),i=a.findIndex(x=>x.id===r.id);i<0?a.unshift(r):a[i]=r;db.set(a)}
};

function toast(m){let t=$('#toast');t.textContent=m;t.style.display='block';t.setAttribute('role','status');clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2800)}
/* Links to your teammates' pages. Change these filenames to match your project. */
const NAV={home:'dashboard.html',adminHome:'admin-dashboard.html',money:'money-request.html',skills:'skills_exchange.html',
  notifications:'notifications.html',profile:'profile.html',help:'help.html',login:'login.html'};
function notifs(admin){
  const out=[];
  db.get().forEach(r=>{
    if(admin){if(r.status==='New')out.push({at:r.created,t:`New report ${r.no}: ${r.title}`,href:'admin-report.html?id='+r.id})}
    else if(r.owner===FX.ME.id)r.events.filter(e=>e.actor===FX.ADMIN.name&&e.vis==='student').forEach(e=>out.push({at:e.at,t:`${r.no} is now ${e.to}`,href:'report-details.html?id='+r.id}))});
  return out.sort((a,b)=>b.at.localeCompare(a.at));
}
function shell(){
  const admin=document.body.dataset.role==='admin',page=document.body.dataset.page,U=admin?FX.ADMIN:FX.ME;
  const seenKey='fx_seen_'+(admin?'a':'s'),unseen=notifs(admin).filter(n=>n.at>(localStorage.getItem(seenKey)||'')).length;
  const items=(admin?[['Dashboard',NAV.adminHome],['Fix It','admin-queue.html',1],['Notifications',NAV.notifications,0,1],['Profile',NAV.profile]]
    :[['Dashboard',NAV.home],['Fix It','student-reports.html',1],['Money Request',NAV.money],['Skills Exchange',NAV.skills],['Notifications',NAV.notifications,0,1],['Profile',NAV.profile]]);
  const cur=(...p)=>p.includes(page)?' aria-current="page"':'';
  const tabs=admin?`<a href="admin-queue.html"${cur('queue','admin')}>Maintenance queue</a>`
    :`<a href="student-reports.html"${cur('list','detail')}>My reports</a><a href="create-report.html"${cur('create')}>New report</a>`;
  document.body.insertAdjacentHTML('afterbegin',`<button class="burger" aria-label="Menu" aria-expanded="false">☰</button>
  <aside class="side" id="side"><a class="brand" href="${admin?NAV.adminHome:NAV.home}">Unipedia</a>
  <nav aria-label="Main">${items.map(i=>`<a href="${i[1]}"${i[2]?' aria-current="page"':''}${i[3]?' data-notif':''}>${i[0]}${i[3]&&unseen?`<span class="cnt">${unseen}</span>`:''}</a>`).join('')}
   <button data-logout>Sign out</button></nav>
  <div class="foot"><a href="${NAV.help}">Help and FAQ</a><a href="${admin?'student-reports.html':'admin-queue.html'}">Demo: ${admin?'student':'staff'} view</a>
   <div class="who"><b>${esc(U.name)}</b>${admin?'Residence administrator':'Student'}</div></div></aside>
  <dialog id="lo"><form method="dialog"><h2>Sign out?</h2><p>You will need to sign in again to see your reports.</p>
   <div class="bar"><button class="btn ghost" value="no">Stay signed in</button><button class="btn" value="yes">Sign out</button></div></form></dialog><div id="toast"></div>`);
  const m=$('main'),w=document.createElement('div');w.className='content';m.before(w);
  w.insertAdjacentHTML('afterbegin',`<div class="tabs">${tabs}</div>`);w.append(m);
  const b=$('.burger');b.onclick=()=>b.setAttribute('aria-expanded',$('#side').classList.toggle('open'));
  $('[data-notif]').onclick=()=>localStorage.setItem(seenKey,new Date().toISOString());
  $('[data-logout]').onclick=()=>$('#lo').showModal();
  $('#lo').onclose=()=>{if($('#lo').returnValue==='yes'){sessionStorage.clear();location.href=NAV.login}}; /* real app: call the sign-out endpoint first */
}
function stepper(r){
  if(r.status==='Rejected')return '';
  const S=['New','Under review','In progress','Resolved','Closed'],w=r.status.startsWith('Waiting'),i=w?2:S.indexOf(r.status);
  return `<ol class="steps" aria-label="Report progress">${S.map((s,k)=>`<li class="${k<i?'done':k===i?'now':''}"${k===i?' aria-current="step"':''}><span>${k<i?'✓':k+1}</span>${s}${w&&k===2?`<small>${esc(r.status)}</small>`:''}</li>`).join('')}</ol>`;
}
function stateNote(r,admin){
  const hints={'Waiting for student':admin?'Waiting for the student to reply.':'Staff need your reply below to continue.','Resolved':'Work is marked complete.','Rejected':'This report was rejected. See the reason in the timeline.'};
  return hints[r.status]?`<div class="note" role="status"><strong>${esc(r.status)}.</strong> ${hints[r.status]}</div>`:'';
}
function timeline(r,admin){
  return `<ol class="tl">${r.events.filter(e=>admin||e.vis==='student').map(e=>`<li class="${e.vis==='staff'?'staff':''}">
    <strong>${e.to&&e.from!==e.to?(e.from?esc(e.from)+' → ':'')+esc(e.to):'Update'}</strong>${e.vis==='staff'?' <span class="badge">Staff only</span>':''}
    <div class="meta">${esc(e.actor)} · ${fmt(e.at)}</div>${e.note?`<div>${esc(e.note)}</div>`:''}</li>`).join('')}</ol>`;
}
function details(r){
  return `<dl class="dl"><dt>Residence</dt><dd>${esc(r.res)}</dd><dt>Location</dt><dd>${esc(r.loc)}</dd><dt>Category</dt><dd>${esc(r.cat)}</dd>
  <dt>Urgency</dt><dd class="u-${r.urg}">${r.urg}</dd><dt>Created</dt><dd>${fmt(r.created)}</dd><dt>Updated</dt><dd>${fmt(r.updated)}</dd></dl>
  <h2 style="margin-top:1.2rem">Description</h2><p style="white-space:pre-wrap;margin:0">${esc(r.desc)}</p>
  ${r.photo?`<h2 style="margin-top:1.2rem">Photo</h2><img class="photo" src="${r.photo}" alt="Photo attached to report ${esc(r.no)}">`:''}`;
}
const opts=(a,all)=>(all?`<option value="">${all}</option>`:'')+a.map(x=>`<option>${esc(x)}</option>`).join('');
function addEvent(r,actor,to,note,vis){
  const from=r.status;r.status=to;r.updated=new Date().toISOString();
  r.events.push({at:r.updated,actor,from,to,note,vis});
}
function denied(m){$('main').innerHTML=`<div class="card empty"><h1>Report not found</h1><p>${m||'It may not exist, or you may not have access to it.'}</p><a class="btn" href="student-reports.html">Back to my reports</a></div>`}

/* ---------- Student: list ---------- */
const pages={
list(){
  $('#fs').innerHTML=opts(FX.STATUS,'All statuses');
  const draw=()=>{
    const q=$('#q').value.toLowerCase(),s=$('#fs').value;
    const rs=db.get().filter(r=>r.owner===FX.ME.id&&(!s||r.status===s)&&(r.title+r.no+r.loc).toLowerCase().includes(q)).sort((a,b)=>b.updated.localeCompare(a.updated));
    const mine=db.get().filter(r=>r.owner===FX.ME.id);
    $('#open').textContent=mine.filter(r=>!['Resolved','Closed','Rejected'].includes(r.status)).length;
    $('#wait').textContent=mine.filter(r=>r.status==='Waiting for student').length;
    $('#done').textContent=mine.filter(r=>['Resolved','Closed'].includes(r.status)).length;
    $('#list').innerHTML=rs.length?rs.map(r=>`<a class="card ritem e-${r.urg}" href="report-details.html?id=${r.id}"><div><span class="no">${r.no}</span> · <strong>${esc(r.title)}</strong></div>${badge(r.status)}
      <small>${esc(r.res)} · ${esc(r.cat)} · <span class="u-${r.urg}">${r.urg} urgency</span></small><small>Updated ${fmt(r.updated)}</small></a>`).join('')
      :`<div class="card empty">${mine.length?'No reports match your filters.':'You have not reported anything yet.'}<br><br><a class="btn" href="create-report.html">Report a problem</a></div>`;
  };
  $('#q').oninput=$('#fs').onchange=draw;draw();
},
/* ---------- Student: create ---------- */
create(){
  $('#res').innerHTML=opts(FX.RES,'Select residence');$('#cat').innerHTML=opts(FX.CATS,'Select category');
  $('#urg').innerHTML=opts(FX.URG);$('#urg').value='Normal';
  let photo='';
  $('#photo').onchange=e=>{
    const f=e.target.files[0];$('#e-photo').textContent='';$('#prev').innerHTML='';photo='';if(!f)return;
    if(!/^image\/(png|jpe?g|webp)$/.test(f.type)){$('#e-photo').textContent='Use a PNG, JPG or WebP image.';e.target.value='';return}
    if(f.size>2*1024*1024){$('#e-photo').textContent='Image must be under 2 MB.';e.target.value='';return}
    const rd=new FileReader();rd.onload=()=>{photo=rd.result;$('#prev').innerHTML=`<img class="photo" src="${photo}" alt="Preview of selected photo">`};rd.readAsDataURL(f);
  };
  $('#desc').oninput=()=>$('#cnt').textContent=$('#desc').value.length+'/1000';
  $('#form').onsubmit=e=>{
    e.preventDefault();const v=Object.fromEntries(['title','desc','res','loc','cat','urg'].map(k=>[k,$('#'+k).value.trim()]));
    const rule={title:v.title.length<5?'Enter a short summary (at least 5 characters).':v.title.length>80?'Keep the title under 80 characters.':'',
      desc:v.desc.length<15?'Describe the problem in at least 15 characters.':v.desc.length>1000?'Keep the description under 1000 characters.':'',
      res:v.res?'':'Select your residence.',loc:v.loc?'':'Tell staff where the problem is.',cat:v.cat?'':'Select a category.'};
    let first=null;
    for(const k in rule){const el=$('#'+k);$('#e-'+k).textContent=rule[k];el.setAttribute('aria-invalid',!!rule[k]);if(rule[k]&&!first)first=el}
    if(first){first.focus();return}
    $('#go').disabled=true;                       // blocks duplicate submits
    const n=db.get().length+1,now=new Date().toISOString();
    const r={id:'r'+Date.now(),no:'FX-'+(1000+n),owner:FX.ME.id,...v,status:'New',photo,created:now,updated:now,
      events:[{at:now,actor:FX.ME.name,from:'',to:'New',note:'Report submitted',vis:'student'}]};
    db.save(r);toast('Report '+r.no+' submitted');setTimeout(()=>location.href='report-details.html?id='+r.id,700);
  };
},
/* ---------- Student: details ---------- */
detail(){
  const r=db.find(params().get('id'));if(!r||r.owner!==FX.ME.id)return denied();
  const reply=r.status==='Waiting for student';
  $('main').innerHTML=`<a href="student-reports.html">← My reports</a>
  <div class="head" style="margin-top:.8rem"><div><h1>${esc(r.title)}</h1><p><span class="no">${r.no}</span></p></div>${badge(r.status)}</div>${stepper(r)}${stateNote(r,false)}
  <div class="grid g2"><div class="grid"><section class="card"><h2>Report</h2>${details(r)}</section>
  ${reply?`<form class="card" id="rf" novalidate><h2>Reply to staff</h2><div class="field"><label for="msg">Your reply</label><textarea id="msg" aria-describedby="e-msg"></textarea><div class="err" id="e-msg"></div></div><button class="btn">Send reply</button></form>`:''}</div>
  <section class="card"><h2>Timeline</h2>${timeline(r,false)}</section></div>`;
  if(reply)$('#rf').onsubmit=e=>{e.preventDefault();const m=$('#msg').value.trim();
    if(m.length<3){$('#e-msg').textContent='Write your reply before sending.';return}
    addEvent(r,FX.ME.name,'In progress',m,'student');db.save(r);toast('Reply sent');pages.detail()};
},
/* ---------- Admin: queue ---------- */
queue(){
  $('#fs').innerHTML=opts(FX.STATUS,'All statuses');$('#fc').innerHTML=opts(FX.CATS,'All categories');
  $('#fu').innerHTML=opts(FX.URG,'All urgencies');$('#fr').innerHTML=opts(FX.RES,'All residences');
  const draw=()=>{
    const q=$('#q').value.toLowerCase(),f={status:$('#fs').value,cat:$('#fc').value,urg:$('#fu').value,res:$('#fr').value};
    const all=db.get(),rs=all.filter(r=>(!f.status||r.status===f.status)&&(!f.cat||r.cat===f.cat)&&(!f.urg||r.urg===f.urg)&&(!f.res||r.res===f.res)&&(r.title+r.no+r.loc).toLowerCase().includes(q))
      .sort((a,b)=>({High:0,Normal:1,Low:2}[a.urg]-{High:0,Normal:1,Low:2}[b.urg])||b.created.localeCompare(a.created));
    $('#sNew').textContent=all.filter(r=>r.status==='New').length;
    $('#sOpen').textContent=all.filter(r=>['Under review','In progress','Waiting for parts'].includes(r.status)).length;
    $('#sHigh').textContent=all.filter(r=>r.urg==='High'&&!['Resolved','Closed','Rejected'].includes(r.status)).length;
    $('#tb').innerHTML=rs.length?rs.map(r=>`<tr><td class="no"><a href="admin-report.html?id=${r.id}">${r.no}</a></td><td>${esc(r.title)}</td><td>${esc(r.res)}<br><small class="meta">${esc(r.loc)}</small></td>
      <td>${esc(r.cat)}</td><td class="u-${r.urg}">${r.urg}</td><td>${badge(r.status)}</td><td>${fmt(r.created)}</td><td>${fmt(r.updated)}</td></tr>`).join('')
      :`<tr><td colspan="8" class="empty">No reports match these filters.</td></tr>`;
  };
  $$('.bar input,.bar select').forEach(el=>el.oninput=el.onchange=draw);draw();
},
/* ---------- Admin: report detail ---------- */
admin(){
  const r=db.find(params().get('id'));if(!r)return denied('This report does not exist.');
  const next=FX.NEXT[r.status];
  $('main').innerHTML=`<a href="admin-queue.html">← Queue</a>
  <div class="head" style="margin-top:.8rem"><div><h1>${esc(r.title)}</h1><p><span class="no">${r.no}</span> · submitted ${fmt(r.created)}</p></div>${badge(r.status)}</div>${stepper(r)}${stateNote(r,true)}
  <div class="grid g2"><div class="grid"><section class="card"><h2>Report</h2>${details(r)}</section>
  <form class="card" id="uf" novalidate><h2>Update report</h2>
  ${next.length?`<div class="field"><label for="to">Change status to</label><select id="to"><option value="">Keep ${esc(r.status)} (add a note only)</option>${opts(next)}</select></div>`:`<p class="meta">${esc(r.status)} is final. No further status changes.</p>`}
  <div class="field"><label for="note">Note</label><textarea id="note" aria-describedby="e-note"></textarea><div class="hint" id="h-note">Required when rejecting or asking the student for information.</div><div class="err" id="e-note"></div></div>
  <div class="field"><label for="vis">Who can see this note?</label><select id="vis"><option value="student">Student and staff</option><option value="staff">Staff only</option></select></div>
  <button class="btn">Save update</button></form></div>
  <section class="card"><h2>Timeline</h2>${timeline(r,true)}</section></div>`;
  $('#uf').onsubmit=e=>{
    e.preventDefault();const to=$('#to')?$('#to').value:'',note=$('#note').value.trim(),vis=$('#vis').value;
    if(!to&&!note){$('#e-note').textContent='Choose a new status or write a note.';return}
    if(to&&!FX.NEXT[r.status].includes(to)){toast('That change is no longer allowed. Reloaded latest state.');return pages.admin()}
    if(FX.NEEDS_NOTE.includes(to)&&note.length<5){$('#e-note').textContent=to==='Rejected'?'Give the student a reason for rejecting.':'State the question or action the student must take.';return}
    if(to&&vis==='staff'&&FX.NEEDS_NOTE.includes(to)){$('#e-note').textContent='This note must be visible to the student.';return}
    if(to)addEvent(r,FX.ADMIN.name,to,note,vis);else{r.updated=new Date().toISOString();r.events.push({at:r.updated,actor:FX.ADMIN.name,from:r.status,to:r.status,note,vis})}
    db.save(r);toast('Update saved');pages.admin();
  };
}};
document.addEventListener('DOMContentLoaded',()=>{shell();pages[document.body.dataset.page]?.()});
