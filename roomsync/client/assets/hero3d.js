// RoomSync hero 3D — lightweight Three.js: floating orbs, particle field,
// rotating compatibility ring. Original design. Fails silently to CSS orbs.
(function(){
  const canvas=document.getElementById('hero3d');
  if(!canvas||!window.THREE) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small=innerWidth<700;
  if(reduced) return; // CSS orbs remain as fallback
  let renderer;
  try{
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!small});
  }catch(e){ return; } // no WebGL -> graceful fallback
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.75));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(55,1,.1,100); camera.position.z=14;
  // Compatibility ring (gold torus) + inner green ring
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,.055,16,140),
    new THREE.MeshBasicMaterial({color:0xE4572E,transparent:true,opacity:.85}));
  ring.position.set(4.6,.4,-1); scene.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.55,.04,16,120),
    new THREE.MeshBasicMaterial({color:0x5B3A72,transparent:true,opacity:.8}));
  ring2.position.copy(ring.position); scene.add(ring2);
  // Orbiting lifestyle nodes on the ring (7 factors)
  const nodes=[];
  const nodeGeo=new THREE.SphereGeometry(.16,20,20);
  [0xE9A426,0xFF7A59,0xE9A426,0xFF7A59,0xE9A426,0xFF7A59,0xB23A6B].forEach((c,i)=>{
    const m=new THREE.Mesh(nodeGeo,new THREE.MeshBasicMaterial({color:c}));
    m.userData.a=i/7*Math.PI*2; scene.add(m); nodes.push(m);
  });
  // Floating orbs
  const orbs=[];
  for(let i=0;i<(small?5:9);i++){
    const r=.25+Math.random()*.65;
    const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,24),
      new THREE.MeshBasicMaterial({color:i%2?0x5B3A72:0xE4572E,transparent:true,opacity:.16+Math.random()*.16}));
    m.position.set((Math.random()-.5)*18,(Math.random()-.5)*9,-3-Math.random()*4);
    m.userData={s:.3+Math.random()*.7,o:Math.random()*6.28,y:m.position.y};
    scene.add(m); orbs.push(m);
  }
  // Particle field
  const N=small?260:650, pos=new Float32Array(N*3);
  for(let i=0;i<N*3;i++) pos[i]=(Math.random()-.5)*(i%3===2?10:22);
  const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const points=new THREE.Points(pg,new THREE.PointsMaterial({color:0xE9A426,size:.045,transparent:true,opacity:.65}));
  scene.add(points);
  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5);},{passive:true});
  function resize(){
    const h=canvas.parentElement, w=h.clientWidth, ht=h.clientHeight;
    renderer.setSize(w,ht,false); camera.aspect=w/ht; camera.updateProjectionMatrix();
    ring.position.x=small?2.2:4.6; ring2.position.x=ring.position.x;
  }
  resize(); addEventListener('resize',resize);
  let visible=true;
  new IntersectionObserver(en=>visible=en[0].isIntersecting).observe(canvas);
  const clock=new THREE.Clock();
  (function loop(){
    requestAnimationFrame(loop);
    if(!visible||document.hidden) return;
    const t=clock.getElapsedTime();
    mx+=(tx-mx)*.04; my+=(ty-my)*.04;
    ring.rotation.x=.55+Math.sin(t*.35)*.18+my*.5; ring.rotation.y=t*.22+mx*.7;
    ring2.rotation.x=-.4+Math.cos(t*.3)*.2; ring2.rotation.y=-t*.3;
    nodes.forEach(n=>{const a=n.userData.a+t*.35;
      n.position.set(ring.position.x+Math.cos(a)*3.4, ring.position.y+Math.sin(a)*3.4*Math.cos(ring.rotation.x), -1+Math.sin(a)*1.1);});
    orbs.forEach(o=>{o.position.y=o.userData.y+Math.sin(t*o.userData.s+o.userData.o)*.55;});
    points.rotation.y=t*.02+mx*.25; points.rotation.x=my*.15;
    camera.position.x=mx*1.4; camera.position.y=-my*1.0; camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  })();
})();
