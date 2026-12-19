// RoomSync motion system — Lenis smooth scroll + GSAP/ScrollTrigger.
// Original design inspired by award-site motion principles, not copied.
// Graceful fallback if CDNs offline; respects prefers-reduced-motion.
(function(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(pointer:fine)').matches;
  document.body.classList.add('page-enter');

  // Cinematic page transition: gold curtain sweep on internal nav
  const curtain=document.createElement('div'); curtain.className='curtain'; curtain.setAttribute('aria-hidden','true');
  curtain.innerHTML='<span>RoomSync</span>'; document.body.appendChild(curtain);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href$=".html"],a[href*=".html?"]');
    if(!a||reduced||e.metaKey||e.ctrlKey||a.target==='_blank') return;
    if(new URL(a.href).pathname===location.pathname&&!a.href.includes('?')) return;
    e.preventDefault(); document.body.classList.add('page-exit'); curtain.classList.add('cover');
    setTimeout(()=>location.href=a.href,420);
  });

  if(reduced){ document.querySelectorAll('.score-big,#d-score').forEach(el=>el.classList.add('shown')); return; }

  // Lenis smooth scrolling, synced with ScrollTrigger
  let lenis=null;
  // Hash landings (rooms.html#map / #live-map): skip Lenis for this load —
  // it initialises at scroll 0 and drags the page back from the anchor.
  // Native instant anchor + scroll-margin-top lands precisely instead.
  const hashTarget=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if(window.Lenis&&!hashTarget){
    lenis=new Lenis({duration:1.15,smoothWheel:true,touchMultiplier:1.4});
    if(window.gsap&&window.ScrollTrigger){
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(t=>lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0);
    }else{
      const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)}; requestAnimationFrame(raf);
    }
    window.__lenis=lenis;
  }
  if(!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  // Cursor glow follower (desktop only)
  if(fine){
    const glow=document.createElement('div'); glow.className='cursor-glow'; document.body.appendChild(glow);
    const gx=gsap.quickTo(glow,'x',{duration:.45,ease:'power3'}), gy=gsap.quickTo(glow,'y',{duration:.45,ease:'power3'});
    addEventListener('pointermove',e=>{gx(e.clientX);gy(e.clientY);},{passive:true});
  }
  // Nav glass shrink on scroll
  const nav=document.querySelector('.topbar');
  if(nav) ScrollTrigger.create({start:60,onUpdate:s=>nav.classList.toggle('scrolled',s.scroll()>60)});

  // Hero: word reveal + staggered entrance + score card float
  document.querySelectorAll('.hero h1,.reveal-words').forEach(h=>{
    if(h.querySelector('[id]')){gsap.from(h,{y:28,opacity:0,duration:.85,ease:'power3.out',clearProps:'opacity,transform'});return;}
    h.innerHTML=h.textContent.trim().split(/\s+/).map(w=>`<span class="word"><span>${w}</span></span>`).join(' ');
    gsap.fromTo(h.querySelectorAll('.word>span'),{yPercent:115,rotate:3},{yPercent:0,rotate:0,duration:1,stagger:.08,ease:'power4.out',delay:.15});
  });
  gsap.from('.hero p,.hero .btn,.hero .eyebrow',{y:28,opacity:0,duration:.85,stagger:.09,ease:'power3.out',delay:.4,clearProps:'opacity'});
  gsap.from('.score-card',{y:56,opacity:0,rotate:2,duration:1.1,ease:'power3.out',delay:.45,clearProps:'opacity'});
  gsap.to('.score-card',{y:-10,duration:3.2,repeat:-1,yoyo:true,ease:'sine.inOut',delay:1.8});
  // Hero parallax layers on scroll
  gsap.to('.hero .wrap',{y:40,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.to('#hero3d',{y:120,scale:1.08,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  document.querySelectorAll('.orb').forEach((o,i)=>gsap.to(o,{y:i%2?34:-34,x:i%2?-22:22,duration:4+i,repeat:-1,yoyo:true,ease:'sine.inOut'}));

  // Section headings: line-mask reveal; cards: stagger + clip reveal
  gsap.utils.toArray('section h2,section .sub,.page-head h1,.page-head p').forEach(el=>{
    gsap.from(el,{y:42,opacity:0,duration:.9,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:el,start:'top 95%',once:true}});
  });
  gsap.utils.toArray('.grid,.stats').forEach(g=>{
    gsap.from(g.children,{y:52,opacity:0,clipPath:'inset(12% 4% 12% 4% round 20px)',duration:.85,stagger:.09,ease:'power3.out',
      clearProps:'clipPath,transform,opacity',scrollTrigger:{trigger:g,start:'top 96%',once:true}});
  });
  gsap.utils.toArray('.room-img,.avatar').forEach(el=>{
    gsap.from(el,{scale:.86,opacity:0,duration:.8,ease:'back.out(1.6)',clearProps:'opacity,transform',scrollTrigger:{trigger:el,start:'top 97%',once:true}});
  });
  // Parallax drift for room images / radar
  gsap.utils.toArray('.room-img').forEach(el=>{
    gsap.to(el,{backgroundPosition:'50% 72%',ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:1}});
  });

  // Score count-up (real algorithm value, animated display only) + bars
  document.querySelectorAll('.score-big,#d-score,.score-badge b').forEach(el=>{
    const target=parseInt(el.textContent)||0; if(!target) return;
    const obj={v:0};
    gsap.to(obj,{v:target,duration:1.5,ease:'power2.out',delay:.5,
      scrollTrigger:{trigger:el,start:'top 96%'},onUpdate:()=>el.textContent=Math.round(obj.v)+'%'});
  });
  document.querySelectorAll('.bar i').forEach(b=>{
    const w=b.style.width;
    gsap.fromTo(b,{width:0},{width:w,duration:1.15,ease:'power3.out',scrollTrigger:{trigger:b,start:'top 96%'}});
  });

  if(fine){
    // Magnetic buttons with elastic release
    document.querySelectorAll('.btn').forEach(btn=>{
      btn.addEventListener('mousemove',e=>{const r=btn.getBoundingClientRect();
        gsap.to(btn,{x:(e.clientX-r.left-r.width/2)*.2,y:(e.clientY-r.top-r.height/2)*.32,duration:.3,ease:'power2.out'});});
      btn.addEventListener('mouseleave',()=>gsap.to(btn,{x:0,y:0,duration:.55,ease:'elastic.out(1,.45)'}));
    });
    // 3D tilt cards with gold sheen tracking
    document.querySelectorAll('.card,.score-card').forEach(c=>{
      c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();
        const px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
        c.style.setProperty('--mx',(px*100)+'%'); c.style.setProperty('--my',(py*100)+'%');
        gsap.to(c,{rotateY:(px-.5)*7,rotateX:(.5-py)*7,y:-6,transformPerspective:900,duration:.35,ease:'power2.out'});});
      c.addEventListener('mouseleave',()=>gsap.to(c,{rotateX:0,rotateY:0,y:0,duration:.5,ease:'power3.out'}));
    });
    // Nav link underline handled in CSS; logo hover spin
    const logo=document.querySelector('.logo');
    if(logo) logo.addEventListener('mouseenter',()=>gsap.fromTo(logo,{scale:1},{scale:1.04,duration:.25,yoyo:true,repeat:1}));
  }
})();
