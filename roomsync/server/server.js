// RoomSync backend — Express + JSON-file DB fallback (MongoDB Atlas via MONGO_URI is future scope).
// Demo auth only: passwords hashed with Node crypto scrypt, token is HMAC-signed (JWT-ready shape).
const express=require('express'), cors=require('cors'), fs=require('fs'), path=require('path'), crypto=require('crypto');
const {rankMatches,calculateCompatibility}=require('./matching');
const seed=require('./seed');
const app=express(); app.use(cors()); app.use(express.json());
app.use(express.static(path.join(__dirname,'../client')));
const DB=path.join(__dirname,'data/db.json');
function load(){ try{return JSON.parse(fs.readFileSync(DB))}catch{ const d={users:[{id:'demo',name:'Aarav (Demo You)',email:'demo@roomsync.app',passHash:hash('demo123'),role:'Student',city:'Bhopal'}],profiles:seed.profiles,rooms:seed.rooms,connections:[],saved:[],expenses:[{id:'e1',title:'Groceries',amount:1200,paidBy:'demo',participants:['demo','p2']}],messages:[]}; save(d); return d; } }
function save(d){ fs.mkdirSync(path.dirname(DB),{recursive:true}); fs.writeFileSync(DB,JSON.stringify(d,null,2)); }
let db=load();
function hash(p){ const s=crypto.randomBytes(8).toString('hex'); return s+':'+crypto.scryptSync(p,s,32).toString('hex'); }
function check(p,h){ const [s,x]=h.split(':'); return crypto.scryptSync(p,s,32).toString('hex')===x; }
const SECRET=process.env.JWT_SECRET||'demo-secret-change-me';
const token=u=>{const b=Buffer.from(JSON.stringify({id:u.id,email:u.email})).toString('base64url');return b+'.'+crypto.createHmac('sha256',SECRET).update(b).digest('base64url')};
function auth(req,res,next){ const t=(req.headers.authorization||'').replace('Bearer ',''); if(!t) return res.status(401).json({error:'Login required'}); const [b,s]=t.split('.'); if(crypto.createHmac('sha256',SECRET).update(b).digest('base64url')!==s) return res.status(401).json({error:'Invalid token'}); req.user=JSON.parse(Buffer.from(b,'base64url')); next(); }
const me=req=>db.profiles.find(p=>p.id===req.user.id)||db.profiles[0];
app.get('/api/health',(req,res)=>res.json({ok:true,app:'RoomSync',profiles:db.profiles.length,rooms:db.rooms.length}));
app.post('/api/auth/register',(req,res)=>{const{name,email,password,role,city}=req.body; if(!name||!email||!password||password.length<6) return res.status(400).json({error:'Name, email, password (6+) required'}); if(db.users.find(u=>u.email===email)) return res.status(409).json({error:'Email already registered'}); const id='u'+Date.now(); const u={id,name,email,passHash:hash(password),role:role||'Student',city:city||'Bhopal'}; db.users.push(u); db.profiles.push({id,name,role:u.role,city:u.city,bio:'',photo:'',preferences:{wakeHour:7,cleanliness:3,noise:3,guests:3,privacy:3,food:'any',budget:12000}}); save(db); res.status(201).json({token:token(u),user:{id,name,email}});});
app.post('/api/auth/login',(req,res)=>{const{email,password}=req.body; const u=db.users.find(x=>x.email===email); if(!u||!check(password||'',u.passHash)) return res.status(401).json({error:'Invalid email or password'}); res.json({token:token(u),user:{id:u.id,name:u.name,email:u.email}});});
app.get('/api/auth/me',auth,(req,res)=>res.json({user:req.user,profile:me(req)}));
app.get('/api/profiles/me',auth,(req,res)=>res.json(me(req)));
app.put('/api/profiles/me',auth,(req,res)=>{Object.assign(me(req),req.body,{id:me(req).id}); save(db); res.json(me(req));});
app.get('/api/profiles/:id',(req,res)=>{const p=db.profiles.find(x=>x.id===req.params.id); p?res.json(p):res.status(404).json({error:'Profile not found'});});
app.get('/api/preferences',auth,(req,res)=>res.json(me(req).preferences));
app.put('/api/preferences',auth,(req,res)=>{me(req).preferences={...me(req).preferences,...req.body}; save(db); res.json(me(req).preferences);});
app.get('/api/matches',auth,(req,res)=>res.json(rankMatches(me(req),db.profiles,req.query)));
app.get('/api/matches/:id',auth,(req,res)=>{const p=db.profiles.find(x=>x.id===req.params.id); if(!p) return res.status(404).json({error:'Not found'}); res.json({profile:p,...calculateCompatibility(me(req),p)});});
app.post('/api/matches/simulate',auth,(req,res)=>{const p=db.profiles.find(x=>x.id===req.body.profileId)||db.profiles[1]; const before=calculateCompatibility(me(req),p); const temp={...me(req),preferences:{...me(req).preferences,...req.body.preferences}}; const after=calculateCompatibility(temp,p); res.json({before,after,note:'Simulator does not save your profile'});});
app.post('/api/connections',auth,(req,res)=>{const c={id:'c'+Date.now(),senderId:req.user.id,receiverId:req.body.receiverId,status:'pending',createdAt:new Date().toISOString()}; db.connections.push(c); save(db); res.status(201).json(c);});
app.get('/api/connections',auth,(req,res)=>res.json(db.connections.filter(c=>c.senderId===req.user.id||c.receiverId===req.user.id)));
app.patch('/api/connections/:id',auth,(req,res)=>{const c=db.connections.find(x=>x.id===req.params.id); if(!c) return res.status(404).json({error:'Not found'}); c.status=req.body.status; save(db); res.json(c);});
app.post('/api/saved/:userId',auth,(req,res)=>{db.saved.push({userId:req.user.id,savedUserId:req.params.userId}); save(db); res.status(201).json({saved:true});});
app.get('/api/saved',auth,(req,res)=>res.json(db.saved.filter(s=>s.userId===req.user.id)));
app.get('/api/rooms',(req,res)=>res.json(db.rooms.filter(r=>(!req.query.city||r.city===req.query.city)&&(!req.query.maxRent||r.rent<=+req.query.maxRent))));
app.get('/api/rooms/:id',(req,res)=>{const r=db.rooms.find(x=>x.id===req.params.id); r?res.json(r):res.status(404).json({error:'Room not found'});});
app.post('/api/rooms',auth,(req,res)=>{const r={id:'r'+Date.now(),isDemo:true,...req.body}; db.rooms.push(r); save(db); res.status(201).json(r);});
app.get('/api/expenses',auth,(req,res)=>res.json(db.expenses));
app.post('/api/expenses',auth,(req,res)=>{const e={id:'e'+Date.now(),...req.body}; db.expenses.push(e); save(db); res.status(201).json(e);});
app.post('/api/messages',auth,(req,res)=>{const m={id:'m'+Date.now(),from:req.user.id,...req.body,reply:'Hi! Thanks for connecting on RoomSync (demo reply).'}; db.messages.push(m); save(db); res.status(201).json(m);});
const PORT=process.env.PORT||4000;
if(require.main===module) app.listen(PORT,()=>console.log(`RoomSync running http://localhost:${PORT}`));
module.exports=app;
