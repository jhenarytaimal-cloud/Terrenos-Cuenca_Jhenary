/* Índice lateral con seguimiento de sección, navegación adaptable y accesible. */
(function(){
 function ready(){
  const rail=document.querySelector('.section-rail'),nav=document.querySelector('.primary-nav');
  if(!rail||!nav)return;
  const toggle=document.getElementById('rail-toggle'), links=[...rail.querySelectorAll('.rail-link')];
  const sections=links.map(link=>document.querySelector(link.getAttribute('href')));
  const narrow=matchMedia('(max-width: 1090px)');
  const progress=document.getElementById('rail-progress-text'),bar=document.getElementById('rail-progress-bar');
  let active=-1,frame=0,opened=false;
  function select(i){if(i===active)return;active=i;links.forEach((link,j)=>{link.classList.toggle('active',j===i);if(j===i)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});progress.textContent=String(i+1).padStart(2,'0')+' / '+String(links.length).padStart(2,'0');bar.style.width=((i+1)/links.length*100)+'%';}
  function track(){frame=0;const offset=nav.getBoundingClientRect().height+Math.min(innerHeight*.16,140);let i=0;sections.forEach((s,j)=>{if(s&&s.getBoundingClientRect().top<=offset)i=j});if(scrollY+innerHeight>=document.documentElement.scrollHeight-16)i=links.length-1;select(i)}
  function schedule(){if(!frame)frame=requestAnimationFrame(track)}
  function close(){opened=false;rail.classList.remove('rail-open');toggle.setAttribute('aria-expanded','false')}
  function reveal(){opened=true;rail.classList.add('rail-open');toggle.setAttribute('aria-expanded','true')}
  toggle.addEventListener('click',()=>opened?close():reveal());
  links.forEach((link,i)=>link.addEventListener('click',()=>{select(i);sections[i]?.classList.add('revealed');close()}));
  rail.querySelector('.rail-top').addEventListener('click',()=>{select(0);close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){close();toggle.focus()}});
  document.addEventListener('pointerdown',e=>{if(opened&&!rail.contains(e.target))close()});
  narrow.addEventListener('change',()=>{close();schedule()});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('hashchange',schedule);
  track();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
