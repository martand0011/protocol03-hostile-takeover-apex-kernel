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
].map(([id,title,city,location,rent,deposit,occupants,amenities,furnishing])=>({id,title,city,location,rent,deposit,occupants,amenities,furnishing,description:'Fictional sample listing for demo only. Not a verified property.'}));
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
function bars(b){return Object.keys(WEIGHTS).map(k=>`<div class="bar-row"><span>${LABELS[k]} (${WEIGHTS[k]}%)</span><div class="bar"><i style="width:${b[k]}%"></i></div><span>${b[k]}</span></div>`).join('');}
function matchCard(m){const p=m.profile;return `<article class="card"><div class="match-head"><div class="avatar">${p.name[0]}</div><div><h3>${p.name}</h3><div>${p.role} · ${p.city}</div><div class="price" style="font-size:18px">${inr(p.preferences.budget)}/mo</div></div><div class="score-badge"><b>${m.overallScore}%</b><span>match</span></div></div>
<p>${p.bio}</p><div>${m.alignedHabits.map(a=>`<span class="pill">✓ ${a}</span>`).join('')}${m.frictionPoints.map(a=>`<span class="pill warn">⚠ ${a}</span>`).join('')}</div>
<p style="margin-top:16px"><a class="btn small" href="match-details.html?id=${p.id}">View Profile</a> <a class="btn small gold" href="connections.html?id=${p.id}">Connect</a> <button class="btn small ghost" onclick="toast('Saved ${p.name} ♥')">♥ Save</button></p></article>`;}
function roomCard(r){return `<article class="card"><div class="room-img">🏠</div><span class="pill goldp">Fictional sample</span><h3>${r.title}</h3><div>${r.location}, ${r.city} · ${r.occupants} occupants · ${r.furnishing}</div><p>${r.amenities}</p><div class="price">${inr(r.rent)}/mo</div><div>Deposit ${inr(r.deposit)}</div><p><a class="btn small" href="room-details.html?id=${r.id}">View Room</a> <button class="btn small ghost" onclick="toast('Room saved ♥')">♥ Save</button></p></article>`;}
// Nav + footer (consistent on every page)
document.addEventListener('DOMContentLoaded',()=>{
 const page=document.body.dataset.page||'';
 const links=[['index.html','Home','home'],['dashboard.html','Dashboard','dashboard'],['matches.html','Matches','matches'],['rooms.html','Rooms','rooms'],['conflict-radar.html','Conflict Radar','radar'],['whatif.html','What-If','whatif'],['connections.html','Connections','connections'],['expenses.html','Expenses','expenses']];
 document.getElementById('nav').innerHTML=`<div class="topbar"><nav class="nav"><a class="logo" href="index.html"><span class="logo-mark">⌂</span><span>RoomSync<small>Live Better Together</small></span></a>
 <button class="burger" onclick="document.querySelector('.navlinks').classList.toggle('open')">☰</button>
 <div class="navlinks">${links.map(([h,t,k])=>`<a href="${h}" class="${page===k?'active':''}">${t}</a>`).join('')}<a href="login.html" class="btn small gold">Login</a></div></nav></div>`;
 document.getElementById('foot').innerHTML=`<footer><div class="wrap foot-grid">
 <div><div class="logo" style="color:#fff"><span class="logo-mark">⌂</span> RoomSync</div><p>Live Better Together. Lifestyle-based roommate matching — Protocol-03, Challenge CV-P03-022, Team APEX KERNEL.</p></div>
 <div><h3>Explore</h3><p><a href="matches.html">Find Roommates</a><br><a href="rooms.html">Explore Rooms</a><br><a href="dashboard.html">Dashboard</a></p></div>
 <div><h3>Tools</h3><p><a href="conflict-radar.html">Conflict Radar</a><br><a href="whatif.html">What-If Simulator</a><br><a href="expenses.html">Expense Tracker</a></p></div>
 <div><h3>Safety</h3><p>Scores are decision-support, not guarantees. Meet in public places, verify independently, never pay advance to strangers. All profiles & rooms are fictional demo data.</p></div>
 </div></footer>`;
 const R={home:renderHome,dashboard:renderDashboard,matches:renderMatches,details:renderDetails,radar:renderRadar,whatif:renderWhatif,rooms:renderRooms,roomDetails:renderRoomDetails,connections:renderConnections,expenses:renderExpenses,profile:renderProfile,questionnaire:renderQuestionnaire};
 if(R[page])R[page]();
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
 document.getElementById('dash-summary').innerHTML=`Wake ${m.preferences.wakeHour}:00 · Cleanliness ${m.preferences.cleanliness}/5 · ${m.preferences.food} · Budget ${inr(m.preferences.budget)} · ${m.city}`;}
function renderMatches(){const draw=()=>{const city=document.getElementById('f-city').value,min=+document.getElementById('f-min').value||0,sort=document.getElementById('f-sort').value;
 let r=ranked().filter(m=>(!city||m.profile.city===city)&&m.overallScore>=min);
 if(sort==='budget')r.sort((a,b)=>a.profile.preferences.budget-b.profile.preferences.budget);
 document.getElementById('match-list').innerHTML=r.length?r.map(matchCard).join(''):'<p>No matches for these filters. Try lowering the minimum score.</p>';};
 ['f-city','f-min','f-sort'].forEach(id=>document.getElementById(id).addEventListener('change',draw));draw();}
function byId(){const id=new URLSearchParams(location.search).get('id')||'p2';return DEMO_PROFILES.find(p=>p.id===id)||DEMO_PROFILES[1];}
function renderDetails(){const p=byId(),m=compatibility(me(),p);
 document.getElementById('d-title').textContent='You + '+p.name;
 document.getElementById('d-score').textContent=m.overallScore+'%';
 document.getElementById('d-meta').textContent=`${p.role} · ${p.city} · Budget ${inr(p.preferences.budget)}/mo · ${p.bio}`;
 document.getElementById('d-bars').innerHTML=bars(m.breakdown);
 document.getElementById('d-aligned').innerHTML=m.alignedHabits.map(a=>`<span class="pill">✓ ${a}</span>`).join('')||'—';
 document.getElementById('d-friction').innerHTML=m.frictionPoints.map(a=>`<span class="pill warn">⚠ ${a} — discuss first</span>`).join('')||'<span class="pill">No major friction</span>';
 document.getElementById('d-connect').href='connections.html?id='+p.id;}
function renderRadar(){const p=byId(),m=compatibility(me(),p);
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
 document.getElementById('w-note').textContent=`Guests tolerance ${temp.preferences.guests}/5, wake ${temp.preferences.wakeHour}:00, budget ${inr(temp.preferences.budget)} → score ${before.overallScore}% → ${after.overallScore}%. Your saved profile is NOT changed.`;};
 ['w-guests','w-wake','w-budget'].forEach(id=>document.getElementById(id).addEventListener('input',draw));draw();}
function renderRooms(){const draw=()=>{const city=document.getElementById('r-city').value,max=+document.getElementById('r-max').value||999999;
 const r=DEMO_ROOMS.filter(x=>(!city||x.city===city)&&x.rent<=max);
 document.getElementById('room-list').innerHTML=r.length?r.map(roomCard).join(''):'<p>No sample rooms in this range.</p>';};
 ['r-city','r-max'].forEach(id=>document.getElementById(id).addEventListener('change',draw));draw();}
function renderRoomDetails(){const id=new URLSearchParams(location.search).get('id')||'r1';const r=DEMO_ROOMS.find(x=>x.id===id)||DEMO_ROOMS[0];
 document.getElementById('room-detail').innerHTML=roomCard(r)+`<div class="card"><h3>About this room</h3><p>${r.description}</p><p>Amenities: ${r.amenities}. Furnishing: ${r.furnishing}. Occupants: ${r.occupants}.</p><p class="notice">Fictional sample listing — availability is not real or verified.</p><button class="btn gold" onclick="toast('Interest sent (demo) ✓')">I'm Interested</button></div>`;}
function renderConnections(){const p=byId();document.getElementById('c-title').textContent='Chat with '+p.name+' (demo)';
 window.sendMsg=async()=>{const inp=document.getElementById('c-input');const v=inp.value.trim();if(!v)return;
 document.getElementById('c-box').innerHTML+=`<div class="msg me">${v}</div>`;inp.value='';
 let reply='Hi! Thanks for connecting on RoomSync. Shall we discuss guest timings and quiet hours? (demo reply)';
 try{const r=await api('/api/messages',{method:'POST',body:JSON.stringify({to:p.id,text:v})});reply=r.reply;}catch(e){}
 setTimeout(()=>{document.getElementById('c-box').innerHTML+=`<div class="msg">${reply}</div>`;},500);};}
function renderExpenses(){let rows=[['Groceries',1200,'Aarav'],['WiFi bill',799,'Bhavya'],['Cleaning supplies',450,'Aarav']];
 const draw=()=>{const total=rows.reduce((s,r)=>s+r[1],0);
 document.getElementById('e-table').innerHTML='<tr><th>Expense</th><th>Amount</th><th>Paid by</th><th>Per person (2)</th></tr>'+rows.map(r=>`<tr><td>${r[0]}</td><td>${inr(r[1])}</td><td>${r[2]}</td><td>${inr(Math.round(r[1]/2))}</td></tr>`).join('');
 document.getElementById('e-total').textContent='Total '+inr(total)+' · Each share '+inr(Math.round(total/2));};
 window.addExpense=()=>{const t=document.getElementById('e-title').value,a=+document.getElementById('e-amount').value;if(!t||!a)return toast('Title + amount daalo');rows.push([t,a,'Aarav']);draw();toast('Expense added ✓');};draw();}
function renderProfile(){const m=me();['name','role','city','bio'].forEach(k=>{const el=document.getElementById('p-'+k);if(el)el.value=m[k]||'';});
 window.saveProfile=()=>{const p=me();['name','role','city','bio'].forEach(k=>p[k]=document.getElementById('p-'+k).value);localStorage.setItem('rs_profile',JSON.stringify(p));toast('Profile saved ✓ Matches updated.');};}
function renderQuestionnaire(){window.savePrefs=()=>{const p=me();p.preferences={wakeHour:+document.getElementById('q-wake').value,cleanliness:+document.getElementById('q-clean').value,noise:+document.getElementById('q-noise').value,guests:+document.getElementById('q-guests').value,privacy:+document.getElementById('q-privacy').value,food:document.getElementById('q-food').value,budget:+document.getElementById('q-budget').value};
 localStorage.setItem('rs_profile',JSON.stringify(p));toast('Preferences saved ✓');setTimeout(()=>location.href='matches.html',700);};}
async function doLogin(e){e.preventDefault();const email=document.getElementById('email').value,password=document.getElementById('password').value;
 try{const r=await api('/api/auth/login',{method:'POST',body:JSON.stringify({email,password})});localStorage.setItem('rs_token',r.token);}
 catch(err){if(!(email==='demo@roomsync.app'&&password==='demo123')){toast('Galat email/password. Demo: demo@roomsync.app / demo123');return;}localStorage.setItem('rs_token','demo-static');}
 toast('Welcome to RoomSync ✓');setTimeout(()=>location.href='dashboard.html',600);}
async function doSignup(e){e.preventDefault();const name=document.getElementById('name').value,email=document.getElementById('email').value,password=document.getElementById('password').value;
 try{const r=await api('/api/auth/register',{method:'POST',body:JSON.stringify({name,email,password,role:document.getElementById('role').value,city:'Bhopal'})});localStorage.setItem('rs_token',r.token);}
 catch(err){localStorage.setItem('rs_token','demo-static');}
 toast('Account created (demo) ✓');setTimeout(()=>location.href='questionnaire.html',600);}
