/* Preferencia de apariencia compartida por todo el Observatorio. */
(function(){
  const key='observatorio-cuenca-tema';
  let saved;try{saved=localStorage.getItem(key)}catch{}
  let theme=saved==='dark'?'dark':'light';
  function apply(t){theme=t;document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t;try{localStorage.setItem(key,t)}catch{};document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.textContent=t==='dark'?'☀ Modo claro':'☾ Modo oscuro';b.setAttribute('aria-pressed',String(t==='dark'));});window.dispatchEvent(new Event('themechange'));}
  document.documentElement.dataset.theme=theme; document.documentElement.style.colorScheme=theme;
  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>apply(theme==='dark'?'light':'dark')));
    apply(theme);
    if(document.body.dataset.page && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
      const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');observer.unobserve(e.target)}}),{rootMargin:'0px 0px -28px 0px',threshold:0});
      document.querySelectorAll('.dashboard-content > section').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal');observer.observe(el);}});
    }
  });
})();
