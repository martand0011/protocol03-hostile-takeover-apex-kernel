// RoomSync shared logic — API first, demo fallback so static hosting (GitHub Pages) also works.
const WEIGHTS={sleep:20,cleanliness:15,noise:15,guests:10,privacy:10,food:10,budget:20};
const LABELS={sleep:'Sleep',cleanliness:'Cleanliness',noise:'Noise',guests:'Guests',privacy:'Privacy',food:'Food',budget:'Budget'};
const P=(id,name,role,city,bio,wakeHour,cleanliness,noise,guests,privacy,food,budget)=>({id,name,role,city,bio,preferences:{wakeHour,cleanliness,noise,guests,privacy,food,budget}});
const DEMO_PROFILES=[
 P('demo','Aarav (Demo You)','Student','Bhopal','Early riser, CSE student.',6,5,1,1,3,'vegetarian',12000),
 P('p2','Bhavya','Student','Bhopal','Early riser, loves guests.',6.5,5,1,4,3,'vegetarian',12000),
 P('p3','Kabir','Young Professional','Indore','Night owl developer.',11,2,5,5,2,'non-vegetarian',18000),
 P('p4','Diya','Student','Bhopal','Quiet, tidy, book lover.',6.5,5,1,2,4,'vegetarian',11000),
 P('p5','Eshan','Freelancer','Pune','Flexible schedule designer.',9,3,3,3,3,'any',15000),
 P('p6','Farah','Young Professional','Bhopal','Morning yoga, clean kitchen.',6,4,2,2,3,'eggetarian',13000),
 P('p7','Gaurav','Night Shift Worker','Delhi','Sleeps in daytime.',15,3,2,1,5,'non-vegetarian',10000),
 P('p8','Heena','Student','Indore','Social, music-friendly.',8,3,4,5,2,'any',9000),
 P('p9','Ishaan','Student','Bhopal','Budget-first, relaxed cleaning.',10,2,4,4,2,'non-vegetarian',7000),
 P('p10','Jiya','Freelancer','Bhopal','Vegan, high privacy.',7,5,1,1,5,'vegan',14000)];
const DEMO_ROOMS=[
 ['r1','Sunny 2BHK near campus','Bhopal','Kolar Road',12000,20000,2,'WiFi · Furnished · Kitchen','Furnished'],
 ['r2','Quiet PG room','Bhopal','MP Nagar',8000,10000,3,'WiFi · Meals','Semi-furnished'],
 ['r3','Premium flat share','Indore','Vijay Nagar',15000,30000,2,'AC · WiFi · Parking','Furnished'],
 ['r4','Budget shared room','Bhopal','Hoshangabad Road',6000,6000,4,'WiFi','Unfurnished'],
 ['r5','Studio for professionals','Pune','Hinjewadi',18000,36000,1,'AC · Gym · WiFi','Furnished'],
 ['r6','Student hostel room','Delhi','Laxmi Nagar',9000,9000,3,'Meals · WiFi','Semi-furnished'],
 ['r7','Green view 3BHK','Bhopal','Arera Colony',14000,25000,3,'Balcony · WiFi · Kitchen','Furnished'],
 ['r8','Cozy 1RK','Indore','Palasia',10000,15000,2,'WiFi · Kitchen','Semi-furnished']
].map(([id,title,city,location,rent,deposit,occupants,amenities,furnishing])=>({id,title,city,location,rent,deposit,occupants,amenities,furnishing,description:'Fictional sample listing for demo only. Not a verified property.',image:'assets/rooms/'+id+'.jpg',imageAlt:title+' — '+furnishing.toLowerCase()+' sample room photo, '+amenities.toLowerCase()}));
const scale=(a,b)=>Math.max(0,100-Math.abs(a-b)/4*100);
function foodScore(a,b){if(a===b)return 100;if(a==='any'||b==='any')return 80;const v=['vegetarian','vegan','eggetarian'];return v.includes(a)&&v.includes(b)?70:0;}
function compatibility(A,B){const p=A.preferences,q=B.preferences;
 const breakdown={sleep:Math.round(Math.max(0,100-Math.abs(p.wakeHour-q.wakeHour)/6*100)),cleanliness:Math.round(scale(p.cleanliness,q.cleanliness)),noise:Math.round(scale(p.noise,q.noise)),guests:Math.round(scale(p.guests,q.guests)),privacy:Math.round(scale(p.privacy,q.privacy)),food:foodScore(p.food,q.food),budget:Math.round(Math.max(0,100-Math.abs(p.budget-q.budget)/10000*100))};
 const overallScore=Math.round(Object.entries(WEIGHTS).reduce((s,[k,w])=>s+breakdown[k]*w/100,0));
 const aligned=[],friction=[];for(const k in WEIGHTS){if(breakdown[k]>=80)aligned.push(LABELS[k]);else if(breakdown[k]<60)friction.push(LABELS[k]);}
 return{overallScore,breakdown,alignedHabits:aligned,frictionPoints:friction};}
function me(){try{return JSON.parse(localStorage.getItem('rs_profile'))||DEMO_PROFILES[0]}catch{return DEMO_PROFILES[0]}}
function ranked(){const m=me();return DEMO_PROFILES.filter(p=>p.id!==m.id).map(p=>({profile:p,...compatibility(m,p)})).sort((a,b)=>b.overallScore-a.overallScore);}
async function api(path,opts={}){const t=localStorage.getItem('rs_token');const r=await fetch(path,{headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},...opts});if(!r.ok)throw new Error('api');return r.json();}
function toast(msg){const d=document.createElement('div');d.className='toast';d.textContent=msg;document.body.appendChild(d);setTimeout(()=>d.remove(),3200);}
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtWake=h=>{h=Number(h);if(!isFinite(h))return '—';const hh=Math.floor(h),mm=Math.round((h-hh)*60);return hh+':'+String(mm).padStart(2,'0');};
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
function savedSet(key){try{return new Set(JSON.parse(localStorage.getItem(key))||[])}catch{return new Set()}}
window.toggleSave=(btn,key,id,label)=>{const set=savedSet(key);const on=!set.has(id);on?set.add(id):set.delete(id);localStorage.setItem(key,JSON.stringify([...set]));
 btn.setAttribute('aria-pressed',on);btn.textContent=on?'♥ Saved':'♥ Save';toast(on?label+' saved ♥':label+' removed from saved');};
const saveBtn=(key,id,label)=>{const on=savedSet(key).has(id);return `<button class="btn small ghost" aria-pressed="${on}" onclick="toggleSave(this,'${key}','${id}','${label}')">${on?'♥ Saved':'♥ Save'}</button>`;};
function notFound(title,backHref,backLabel){document.querySelector('section .wrap').innerHTML=`<div class="card"><h2>${esc(title)} not found</h2><p>This demo link does not match any fictional sample data.</p><p><a class="btn gold" href="${backHref}">${esc(backLabel)}</a></p></div>`;}

function bars(b){return Object.keys(WEIGHTS).map(k=>`<div class="bar-row"><span>${LABELS[k]} (${WEIGHTS[k]}%)</span><div class="bar"><i style="width:${b[k]}%"></i></div><span>${b[k]}</span></div>`).join('');}
function matchCard(m){const p=m.profile;return `<article class="card"><div class="match-head"><div class="avatar">${esc(p.name[0])}</div><div><h3>${esc(p.name)}</h3><div>${esc(p.role)} · ${esc(p.city)}</div><div class="price" style="font-size:18px">${inr(p.preferences.budget)}/mo</div></div><div class="score-badge"><b>${m.overallScore}%</b><span>match</span></div></div>
<p>${esc(p.bio)}</p><div>${m.alignedHabits.map(a=>`<span class="pill">✓ ${esc(a)}</span>`).join('')}${m.frictionPoints.map(a=>`<span class="pill warn">⚠ ${esc(a)}</span>`).join('')}</div>
<p style="margin-top:16px"><a class="btn small" href="match-details.html?id=${encodeURIComponent(p.id)}">View Profile</a> <a class="btn small gold" href="connections.html?id=${encodeURIComponent(p.id)}">Connect</a> ${saveBtn('rs_saved_profiles',p.id,'Profile')} <a class="btn small ghost" href="agreement.html">Agreement</a></p></article>`;}
function roomCard(r){const img=r.image||('assets/rooms/'+r.id+'.jpg');return `<article class="card"><div class="room-img"><img loading="lazy" src="${esc(img)}" alt="${esc(r.imageAlt||r.title)}" onerror="this.onerror=null;this.src='assets/room.jpg'"></div><span class="pill goldp">Fictional sample</span><h3>${esc(r.title)}</h3><div>${esc(r.location)}, ${esc(r.city)} · ${r.occupants} occupants · ${esc(r.furnishing)}</div><p>${esc(r.amenities)}</p><div class="price">${inr(r.rent)}/mo</div><div>Deposit ${inr(r.deposit)}</div><p><a class="btn small" href="room-details.html?id=${encodeURIComponent(r.id)}">View Room</a> ${saveBtn('rs_saved_rooms',r.id,'Room')}</p></article>`;}
// Nav + footer (consistent on every page)
document.addEventListener('DOMContentLoaded',()=>{
 const page=document.body.dataset.page||'';
 const links=[['index.html','Home','home'],['dashboard.html','Dashboard','dashboard'],['matches.html','Matches','matches'],['rooms.html','Rooms','rooms'],['conflict-radar.html','Conflict Radar','radar'],['whatif.html','What-If','whatif'],['connections.html','Connections','connections'],['expenses.html','Expenses','expenses'],['about.html','About','about'],['agreement.html','Agreement','agreement'],['settings.html','Settings','settings']];
 document.getElementById('nav').innerHTML=`<div class="topbar"><nav class="nav"><a class="logo" href="index.html"><span class="logo-mark">⌂</span><span>RoomSync<small>Find Your Vibe. Share Your Space.</small></span></a>
 <button class="burger" aria-label="Toggle menu" aria-expanded="false" onclick="const n=document.querySelector('.navlinks');this.setAttribute('aria-expanded',n.classList.toggle('open'))">☰</button>
 <div class="navlinks">${links.map(([h,t,k])=>`<a href="${h}" class="${page===k?'active':''}">${t}</a>`).join('')}<a href="login.html" class="btn small gold">Login</a></div></nav></div>`;
 document.getElementById('foot').innerHTML=`<footer><div class="wrap foot-grid">
 <div><div class="logo" style="color:#fff"><span class="logo-mark">⌂</span> RoomSync</div><p>Find Your Vibe. Share Your Space. Lifestyle-based roommate matching — Protocol-03, Challenge CV-P03-022, Team APEX KERNEL.</p></div>
 <div><h3>Explore</h3><p><a href="matches.html">Find Roommates</a><br><a href="rooms.html">Explore Rooms</a><br><a href="dashboard.html">Dashboard</a></p></div>
 <div><h3>Tools</h3><p><a href="conflict-radar.html">Conflict Radar</a><br><a href="whatif.html">What-If Simulator</a><br><a href="expenses.html">Expense Tracker</a><br><a href="agreement.html">Roommate Agreement</a><br><a href="about.html">About RoomSync</a><br><a href="settings.html">Settings</a></p></div>
 <div><h3>Safety</h3><p>Scores are decision-support, not guarantees. Meet in public places, verify independently, never pay advance to strangers. All profiles & rooms are fictional demo data.</p></div>
 </div></footer>`;
 const R={home:renderHome,dashboard:renderDashboard,matches:renderMatches,details:renderDetails,radar:renderRadar,whatif:renderWhatif,rooms:renderRooms,roomDetails:renderRoomDetails,connections:renderConnections,expenses:renderExpenses,profile:renderProfile,questionnaire:renderQuestionnaire,agreement:renderAgreement,settings:renderSettings};
 const navlinks=document.querySelector('.navlinks'),burger=document.querySelector('.burger');
 const closeMenu=()=>{navlinks.classList.remove('open');burger.setAttribute('aria-expanded','false');};
 navlinks.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
 document.addEventListener('click',e=>{if(navlinks.classList.contains('open')&&!e.target.closest('.nav'))closeMenu();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
 if(R[page])R[page]();
 // Anchor scroll AFTER dynamic content renders (e.g. rooms.html#map / #live-map),
 // otherwise the target moves down once cards are inserted. Retry on load for font shifts.
 if(location.hash){const t=document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if(t){const go=()=>{let y=0,el=t;while(el){y+=el.offsetTop;el=el.offsetParent;}
    scrollTo({top:y-84,behavior:'instant'});};requestAnimationFrame(go);
   addEventListener('load',()=>setTimeout(go,60));}}
});
function renderHome(){const top=ranked().slice(0,3);
 document.getElementById('featured').innerHTML=top.map(matchCard).join('');
 document.getElementById('home-rooms').innerHTML=DEMO_ROOMS.slice(0,3).map(roomCard).join('');
 document.getElementById('hero-bars').innerHTML=bars(top[0].breakdown);
 document.getElementById('hero-score').textContent=top[0].overallScore+'%';
 document.getElementById('hero-name').textContent='You + '+top[0].profile.name;}
function renderDashboard(){const r=ranked();const m=me();
 document.getElementById('dash-matches').innerHTML=r.slice(0,3).map(matchCard).join('');
 document.getElementById('dash-rooms').innerHTML=DEMO_ROOMS.slice(0,3).map(roomCard).join('');
 document.getElementById('dash-name').textContent=m.name;
 document.getElementById('dash-summary').textContent=`Wake ${fmtWake(m.preferences.wakeHour)} · Cleanliness ${m.preferences.cleanliness}/5 · ${m.preferences.food} · Budget ${inr(m.preferences.budget)} · ${m.city}`;}
function renderMatches(){const draw=()=>{const city=document.getElementById('f-city').value,min=+document.getElementById('f-min').value||0,sort=document.getElementById('f-sort').value;
 let r=ranked().filter(m=>(!city||m.profile.city===city)&&m.overallScore>=min);
 if(sort==='budget')r.sort((a,b)=>a.profile.preferences.budget-b.profile.preferences.budget);
 document.getElementById('match-list').innerHTML=r.length?r.map(matchCard).join(''):'<p>No matches for these filters. Try lowering the minimum score.</p>';};
 ['f-city','f-min','f-sort'].forEach(id=>document.getElementById(id).addEventListener('change',draw));draw();}
function byId(){const id=new URLSearchParams(location.search).get('id');if(!id)return DEMO_PROFILES[1];return DEMO_PROFILES.find(p=>p.id===id)||null;}
function renderDetails(){const p=byId();if(!p)return notFound('Profile','matches.html','Back to Matches');const m=compatibility(me(),p);
 document.getElementById('d-title').textContent='You + '+p.name;
 document.getElementById('d-score').textContent=m.overallScore+'%';
 document.getElementById('d-meta').textContent=`${p.role} · ${p.city} · Budget ${inr(p.preferences.budget)}/mo · ${p.bio}`;
 document.getElementById('d-bars').innerHTML=bars(m.breakdown);
 document.getElementById('d-aligned').innerHTML=m.alignedHabits.map(a=>`<span class="pill">✓ ${a}</span>`).join('')||'—';
 document.getElementById('d-friction').innerHTML=m.frictionPoints.map(a=>`<span class="pill warn">⚠ ${a} — discuss first</span>`).join('')||'<span class="pill">No major friction</span>';
 document.getElementById('d-connect').href='connections.html?id='+encodeURIComponent(p.id);const rl=document.getElementById('d-radar');if(rl)rl.href='conflict-radar.html?id='+encodeURIComponent(p.id);}
function renderRadar(){const p=byId();if(!p)return notFound('Profile','matches.html','Back to Matches');const m=compatibility(me(),p);
 document.getElementById('r-title').textContent='Conflict Radar: You + '+p.name;
 document.getElementById('r-score').textContent=m.overallScore+'% compatible';
 const tips={Guests:'Agree guest days & timings in advance.',Sleep:'Fix quiet hours + headphone rule.',Cleanliness:'Make a weekly cleaning rota.',Noise:'Headphones after 10 PM.',Privacy:'Knock-first + personal-space rule.',Food:'Separate shelves, shared kitchen timings.',Budget:'Split rent & bills in writing.'};
 document.getElementById('r-list').innerHTML=Object.keys(WEIGHTS).map(k=>{const v=m.breakdown[k];const lvl=v>=80?'Shared expectation ✓':v>=60?'Manageable':'High-priority difference ⚠';
 return `<article class="card"><h3>${LABELS[k]} — ${v}/100</h3><span class="pill ${v<60?'warn':''}">${lvl}</span><p>${v<80?tips[LABELS[k]]:'You already agree here. Keep it that way.'}</p></article>`;}).join('');}
function renderWhatif(){const p=DEMO_PROFILES[1];const base=me();
 const draw=()=>{const temp=JSON.parse(JSON.stringify(base));temp.preferences.guests=+document.getElementById('w-guests').value;temp.preferences.wakeHour=+document.getElementById('w-wake').value;temp.preferences.budget=+document.getElementById('w-budget').value;
 const before=compatibility(base,p),after=compatibility(temp,p);
 document.getElementById('w-before').textContent=before.overallScore+'%';document.getElementById('w-after').textContent=after.overallScore+'%';
 document.getElementById('w-bars').innerHTML=bars(after.breakdown);
 document.getElementById('w-note').textContent=`Guests tolerance ${temp.preferences.guests}/5, wake ${fmtWake(temp.preferences.wakeHour)}, budget ${inr(temp.preferences.budget)} → score ${before.overallScore}% → ${after.overallScore}%. Your saved profile is NOT changed.`;};
 ['w-guests','w-wake','w-budget'].forEach(id=>document.getElementById(id).addEventListener('input',draw));draw();}
function renderRooms(){const draw=()=>{const city=document.getElementById('r-city').value,max=+document.getElementById('r-max').value||999999;
 const r=DEMO_ROOMS.filter(x=>(!city||x.city===city)&&x.rent<=max);
 document.getElementById('room-list').innerHTML=r.length?r.map(roomCard).join(''):'<p>No sample rooms in this range.</p>';};
 ['r-city','r-max'].forEach(id=>document.getElementById(id).addEventListener('change',draw));draw();}
function renderRoomDetails(){const id=new URLSearchParams(location.search).get('id');const r=id?DEMO_ROOMS.find(x=>x.id===id):DEMO_ROOMS[0];
 if(!r)return notFound('Room','rooms.html','Back to Rooms');
 const interested=savedSet('rs_room_interest').has(r.id);
 document.getElementById('room-detail').innerHTML=roomCard(r)+`<div class="card"><h3>About this room</h3><p>${esc(r.description)}</p><p>Amenities: ${esc(r.amenities)}. Furnishing: ${esc(r.furnishing)}. Occupants: ${r.occupants}.</p><p class="notice">Fictional sample listing — availability is not real or verified.</p><button class="btn gold" aria-pressed="${interested}" ${interested?'disabled':''} onclick="const s=savedSet('rs_room_interest');s.add('${r.id}');localStorage.setItem('rs_room_interest',JSON.stringify([...s]));this.textContent='Interest sent (demo) ✓';this.disabled=true;this.setAttribute('aria-pressed','true');toast('Interest sent (demo) ✓')">${interested?'Interest sent (demo) ✓':"I'm Interested"}</button></div>`;}
function renderConnections(){const p=byId();if(!p)return notFound('Profile','matches.html','Back to Matches');
 document.getElementById('c-title').textContent='Chat with '+p.name+' (demo)';
 const statusEl=document.getElementById('req-status'),acc=document.getElementById('req-accept'),dec=document.getElementById('req-decline');
 const applyReq=st=>{if(!statusEl)return;statusEl.textContent=st==='accepted'?'Diya — connected ✓':st==='declined'?'Diya — declined':'Diya — pending';
  statusEl.className='pill'+(st==='pending'?' goldp':'');acc.disabled=dec.disabled=st!=='pending';};
 applyReq(localStorage.getItem('rs_request_diya')||'pending');
 window.setRequest=st=>{localStorage.setItem('rs_request_diya',st);applyReq(st);toast(st==='accepted'?'Request accepted ✓':'Request declined');};
 const addMsg=(text,me)=>{const d=document.createElement('div');d.className='msg'+(me?' me':'');d.textContent=text;const box=document.getElementById('c-box');box.appendChild(d);box.scrollTop=box.scrollHeight;};
 window.sendMsg=async()=>{const inp=document.getElementById('c-input');const v=inp.value.trim();if(!v)return;
 addMsg(v,true);inp.value='';
 let reply='Hi! Thanks for connecting on RoomSync. Shall we discuss guest timings and quiet hours? (demo reply)';
 try{const r=await api('/api/messages',{method:'POST',body:JSON.stringify({to:p.id,text:v})});if(r&&r.reply)reply=r.reply;}catch(e){}
 setTimeout(()=>addMsg(reply,false),500);};}
function renderExpenses(){let rows;try{rows=JSON.parse(localStorage.getItem('rs_expenses'))}catch(e){}
 if(!Array.isArray(rows)||!rows.length)rows=[['Groceries',1200,'Aarav'],['WiFi bill',799,'Bhavya'],['Cleaning supplies',450,'Aarav']];
 const draw=()=>{const total=rows.reduce((s,r)=>s+r[1],0);
 document.getElementById('e-table').innerHTML='<tr><th>Expense</th><th>Amount</th><th>Paid by</th><th>Per person (2)</th></tr>'+rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${inr(r[1])}</td><td>${esc(r[2])}</td><td>${inr(Math.round(r[1]/2))}</td></tr>`).join('');
 document.getElementById('e-total').textContent='Total '+inr(total)+' · Each share '+inr(Math.round(total/2));};
 window.addExpense=()=>{const t=document.getElementById('e-title').value.trim(),a=Number(document.getElementById('e-amount').value);
 if(!t||t.length>80)return toast('Please enter an expense title (up to 80 characters).');
 if(!isFinite(a)||a<=0||a>1000000)return toast('Please enter an amount between ₹1 and ₹10,00,000.');
 rows.push([t,Math.round(a*100)/100,'Aarav']);localStorage.setItem('rs_expenses',JSON.stringify(rows));
 document.getElementById('e-title').value='';document.getElementById('e-amount').value='';draw();toast('Expense added ✓');};draw();}
function renderProfile(){const m=me();['name','role','city','bio'].forEach(k=>{const el=document.getElementById('p-'+k);if(el)el.value=m[k]||'';});
 window.saveProfile=()=>{const name=document.getElementById('p-name').value.trim(),city=document.getElementById('p-city').value.trim();
 if(!name||name.length>60)return toast('Please enter your name (up to 60 characters).');
 if(!city||city.length>60)return toast('Please enter your city.');
 const p=me();p.name=name;p.city=city;p.role=document.getElementById('p-role').value;p.bio=document.getElementById('p-bio').value.trim().slice(0,300);
 localStorage.setItem('rs_profile',JSON.stringify(p));toast('Profile saved ✓ Matches updated.');};}
function renderQuestionnaire(){const saved=me().preferences||{};
 const set=(id,v)=>{const el=document.getElementById(id);if(el&&v!==undefined&&v!==null)el.value=v;};
 set('q-wake',saved.wakeHour);set('q-clean',saved.cleanliness);set('q-noise',saved.noise);set('q-guests',saved.guests);set('q-privacy',saved.privacy);set('q-food',saved.food);set('q-budget',saved.budget);
 window.savePrefs=()=>{const wake=Number(document.getElementById('q-wake').value),budget=Number(document.getElementById('q-budget').value);
 if(!isFinite(wake)||wake<4||wake>16)return toast('Wake-up time must be between 4 and 16 (for example 6 or 6.5).');
 if(!isFinite(budget)||budget<1000||budget>100000)return toast('Monthly budget must be between ₹1,000 and ₹1,00,000.');
 const scaleVal=id=>clamp(Math.round(Number(document.getElementById(id).value)||1),1,5);
 const foods=['vegetarian','non-vegetarian','vegan','eggetarian','any'];const food=document.getElementById('q-food').value;
 const p=me();p.preferences={wakeHour:wake,cleanliness:scaleVal('q-clean'),noise:scaleVal('q-noise'),guests:scaleVal('q-guests'),privacy:scaleVal('q-privacy'),food:foods.includes(food)?food:'any',budget:Math.round(budget)};
 localStorage.setItem('rs_profile',JSON.stringify(p));toast('Preferences saved ✓');setTimeout(()=>location.href='matches.html',700);};}
async function doLogin(e){e.preventDefault();const email=document.getElementById('email').value,password=document.getElementById('password').value;
 try{const r=await api('/api/auth/login',{method:'POST',body:JSON.stringify({email,password})});localStorage.setItem('rs_token',r.token);}
 catch(err){if(!(email==='demo@roomsync.app'&&password==='demo123')){toast('Incorrect email or password. Demo: demo@roomsync.app / demo123');return;}localStorage.setItem('rs_token','demo-static');}
 toast('Welcome to RoomSync ✓');setTimeout(()=>location.href='dashboard.html',600);}
async function doSignup(e){e.preventDefault();const name=document.getElementById('name').value,email=document.getElementById('email').value,password=document.getElementById('password').value;
 try{const r=await api('/api/auth/register',{method:'POST',body:JSON.stringify({name,email,password,role:document.getElementById('role').value,city:'Bhopal'})});localStorage.setItem('rs_token',r.token);}
 catch(err){localStorage.setItem('rs_token','demo-static');}
 toast('Account created (demo) ✓');setTimeout(()=>location.href='questionnaire.html',600);}

// --- Upgrade: About / Settings / Agreement ---
function renderAgreement(){
  const sel=document.getElementById('a-who');
  if(sel && !sel.options.length){
    sel.innerHTML=DEMO_PROFILES.filter(p=>p.id!==me().id).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} — ${compatibility(me(),p).overallScore}% match</option>`).join('');
    sel.addEventListener('change',renderAgreement);
  }
  const p=DEMO_PROFILES.find(x=>x.id===(sel?sel.value:'p2'))||DEMO_PROFILES[1];
  const a=me(), m=compatibility(a,p), A=a.preferences, B=p.preferences;
  const quiet=Math.max(A.wakeHour,B.wakeHour)>=9?'11 PM – 7 AM (late riser in house: headphones after 11 PM)':'10 PM – 6 AM';
  const guests=Math.min(A.guests,B.guests)<=2?'Guests max 2 evenings/week, inform 1 day before, leave by 10 PM':'Guests welcome with 1-day notice, common area only after 10 PM';
  const clean=Math.max(A.cleanliness,B.cleanliness)>=4?'Daily kitchen reset + weekly deep-clean rota (alternate weeks)':'Weekly cleaning rota, kitchen cleaned same day';
  const food=A.food===B.food?`Shared ${A.food} kitchen, split grocery list weekly`:`Separate shelves (${A.food} / ${B.food}), shared staples split equally, no judgement`;
  const budget=Math.round((A.budget+B.budget)/2);
  document.getElementById('agreement-doc').innerHTML=`
  <article class="card agreement-doc">
    <div class="eyebrow" style="color:#D94F26">RoomSync suggested agreement</div>
    <h2 style="margin:8px 0">${esc(a.name)} 🤝 ${esc(p.name)}</h2>
    <p><span class="pill">Compatibility ${m.overallScore}%</span>
    ${m.alignedHabits.map(x=>`<span class="pill">✓ ${x}</span>`).join('')}
    ${m.frictionPoints.map(x=>`<span class="pill warn">⚠ Discuss: ${x}</span>`).join('')}</p>
    <div class="grid">
      <div class="card"><h3>🌙 Quiet hours</h3><p>${quiet}. Wake times: ${fmtWake(A.wakeHour)} vs ${fmtWake(B.wakeHour)}.</p></div>
      <div class="card"><h3>🧹 Cleaning</h3><p>${clean}.</p></div>
      <div class="card"><h3>👥 Guest policy</h3><p>${guests}.</p></div>
      <div class="card"><h3>🍽 Food & kitchen</h3><p>${food}.</p></div>
      <div class="card"><h3>💰 Shared expenses</h3><p>Target budget ${inr(budget)}/person/month. Rent, WiFi, electricity split 50-50, settled by the 5th. Track in the <a href="expenses.html">Expense Tracker</a>.</p></div>
      <div class="card"><h3>🔒 Privacy</h3><p>Knock-first rule, personal space respected, no entering each other's room without permission.</p></div>
    </div>
    <p class="notice" style="margin-top:18px">This is a suggested demo agreement generated from lifestyle preferences — <b>not a legal contract</b>. Discuss every point in person, meet in a public place first, and verify arrangements independently.</p>
    <p><button class="btn gold" onclick="toast('Agreement accepted (demo) ✓')">We Agree (demo)</button>
    <a class="btn ghost" href="connections.html?id=${encodeURIComponent(p.id)}">Discuss with ${esc(p.name)}</a></p>
  </article>`;
}
function saveSettings(){
  const name=document.getElementById('s-name').value.trim(),email=document.getElementById('s-email').value.trim(),city=document.getElementById('s-city').value;
  if(!name||name.length>60)return toast('Please enter a display name (up to 60 characters).');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return toast('Please enter a valid email address.');
  if(!['Bhopal','Indore','Pune','Delhi'].includes(city))return toast('Please choose a city from the list.');
  const s={name,email,city,
    notify:document.getElementById('s-notify').checked,motion:document.getElementById('s-motion').checked};
  localStorage.setItem('rs_settings',JSON.stringify(s));
  const p=me(); if(s.name)p.name=s.name; p.city=s.city; localStorage.setItem('rs_profile',JSON.stringify(p));
  toast('Settings saved ✓');
}
function logoutDemo(){localStorage.removeItem('rs_token');toast('Logged out (demo)');setTimeout(()=>location.href='login.html',600);}
function resetDemo(){['rs_profile','rs_settings','rs_saved_profiles','rs_saved_rooms','rs_room_interest','rs_request_diya','rs_expenses'].forEach(k=>localStorage.removeItem(k));toast('Demo data reset ✓');setTimeout(()=>location.href='dashboard.html',600);}
function renderSettings(){
  try{const s=JSON.parse(localStorage.getItem('rs_settings'))||{};
    document.getElementById('s-name').value=s.name||me().name;
    document.getElementById('s-city').value=s.city||me().city;const em=document.getElementById('s-email');if(em&&s.email)em.value=s.email;
    document.getElementById('s-notify').checked=!!s.notify;
    document.getElementById('s-motion').checked=!!s.motion;
  }catch(e){}
}
