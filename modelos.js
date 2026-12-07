// Modelo lineal interactivo, sin dependencias externas. Fuente: DATA (195 ofertas).
const $=id=>document.getElementById(id);
const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('es-EC',{maximumFractionDigits:d,minimumFractionDigits:d}):'—';
const short=v=>Number.isFinite(v)?new Intl.NumberFormat('es-EC',{notation:'compact',maximumFractionDigits:2}).format(v):'—';
const money=v=>Number.isFinite(v)?'$'+fmt(v):'—';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,d=5)=>Number.isFinite(v)?Number(v.toPrecision(d)):0;
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const q=(a,p)=>{let h=(a.length-1)*p,i=Math.floor(h);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(h-i)};
const favored=r=>r.s&&r.c&&r.t;
const input=(id,fallback)=>$(id).value===''?fallback:Number($(id).value);
const axis=(x1,y1,x2,y2,c='chartline')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+c+'"/>';
const label=(x,y,t,a='middle')=>'<text class="charttext" x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+esc(t)+'</text>';
const svg=(s,w=580,h=300)=>'<svg class="chart" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" role="group">'+s+'</svg>';
const empty='<p class="empty">No hay suficientes observaciones con variación en X e Y para ajustar una recta.</p>';
let model=null,b=0,w=0,selected=null,ranges={b:[0,1],w:[0,1]};
$('mpar').innerHTML += [...new Set(DATA.map(r=>r.par))].sort().map(p=>'<option>'+esc(p)+'</option>').join('');
const xName=()=>$('mx').value==='a'?'Superficie (m²)':'ln(Superficie)';
const yName=()=>$('my').value==='p'?'Precio total (USD)':'Precio unitario (USD/m²)';
const xValue=a=>$('mx').value==='a'?a:Math.log(a);
function fit(rows){
 if(rows.length<2)return null;
 let xs=rows.map(r=>r.X),ys=rows.map(r=>r.Y),n=rows.length,mx=mean(xs),my=mean(ys);
 let xx=xs.reduce((s,x)=>s+(x-mx)**2,0),yy=ys.reduce((s,y)=>s+(y-my)**2,0),xy=rows.reduce((s,r)=>s+(r.X-mx)*(r.Y-my),0);
 if(!(xx>0&&yy>0))return null;
 let ws=xy/xx,bs=my-ws*mx,ss=rows.reduce((s,r)=>s+(r.Y-bs-ws*r.X)**2,0);
 return {rows,n,mx,my,xx,yy,xy,ws,bs,ss,cov:xy/(n-1),r:Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))),r2:Math.max(0,1-ss/yy),xmin:Math.min(...xs),xmax:Math.max(...xs),ymin:Math.min(...ys),ymax:Math.max(...ys),amin:Math.min(...rows.map(r=>r.a)),amax:Math.max(...rows.map(r=>r.a))};
}
// Descomposición exacta alrededor del mínimo, evitando recalcular cada registro para cada celda.
function cost(bb,ww){let m=model,db=bb-m.bs,dw=ww-m.ws;return (m.ss+m.n*(db+dw*m.mx)**2+m.xx*dw**2)/(2*m.n)}
function setRanges(){
 let m=model,spread=Math.sqrt(m.yy/m.n),xb=Math.sqrt(m.xx/m.n);
 let dw=Math.max(1e-9,Math.abs(m.ws)*.8,spread/xb),db=Math.max(1e-9,spread,Math.abs(m.bs)*.5,dw*Math.abs(m.mx)*.6);
 [['b',m.bs,db],['w',m.ws,dw]].forEach(([k,c,d])=>{ ranges[k]=[num(c-d),num(c+d)];$(k+'min').value=ranges[k][0];$(k+'max').value=ranges[k][1] });
 b=m.bs;w=m.ws;syncControls();
}
function bounds(k){return ranges[k]}
function syncControls(){for(let [k,v] of [['b',b],['w',w]]){let [l,h]=bounds(k);$(k+'slide').min=l;$(k+'slide').max=h;$(k+'slide').value=v;$(k+'num').value=Number(v.toPrecision(12));$(k+'val').textContent=fmt(v,k==='w'?6:2)}}
function updateSelection(){
 selected=null;
 let rows=DATA.filter(r=>(!$('mpar').value||r.par===$('mpar').value)&&(!$('mzone').value||r.z===$('mzone').value)&&(!$('mcond').value||($('mcond').value==='fav'?favored(r):!favored(r)))&&r.a>=input('amin',0)&&r.a<=input('amax',Infinity)&&r.p>=input('pmin',0)&&r.p<=input('pmax',Infinity)).map(r=>({...r,X:xValue(r.a),Y:r[$('my').value]}));
 let n0=rows.length,out=0;
 if(n0){let ys=rows.map(r=>r.Y).sort((a,b)=>a-b),a=q(ys,.25),c=q(ys,.75),iq=c-a;rows.forEach(r=>{r.out=r.Y<a-1.5*iq||r.Y>c+1.5*iq});out=rows.filter(r=>r.out).length;if($('mout').value==='exclude')rows=rows.filter(r=>!r.out)}
 $('mactive').textContent=rows.length+' de '+DATA.length+' terrenos en el modelo · '+out+' atípicos detectados en '+n0+' registros antes de excluir · '+($('mout').value==='exclude'?'exclusión temporal activa':'todos conservados')+'.';
 model=fit(rows);
 for(let id of ['optimal','bslide','wslide','bnum','wnum','bmin','bmax','wmin','wmax','predarea'])$(id).disabled=!model;
 if(!model){for(let id of ['mkpis','mplot','mequation','merrors','curveb','curvew','surface','interpretation','prediction'])$(id).innerHTML=empty;$('mpoint').textContent='No hay modelo para esta selección.';$('surfaceinfo').textContent='Sin superficie de costo.';$('bval').textContent='—';$('wval').textContent='—';$('range-status').textContent='';return}
 setRanges();$('range-status').textContent='';render();
}
function changeParam(k,value){
 if(!model||!Number.isFinite(value))return;
 let [l,h]=bounds(k);value=Math.max(l,Math.min(h,value));
 if(k==='b')b=value;else w=value;syncControls();render();
}
function changeBounds(k){
 if(!model)return;let l=+$(k+'min').value,h=+$(k+'max').value;
 if($(k+'min').value===''||$(k+'max').value===''||!Number.isFinite(l)||!Number.isFinite(h)||h<=l){$('range-status').textContent='El máximo debe ser mayor que el mínimo. Corrige ambos límites.';return}
 ranges[k]=[l,h];$('range-status').textContent='';changeParam(k,k==='b'?b:w);
}
function markers(m){
 const vals=[['Registros',fmt(m.n,0)],['Cov(X,Y)',fmt(m.cov,2)],['Pearson (r)',fmt(m.r,4)],['R² óptimo',fmt(m.r2,4)]];
 $('mkpis').innerHTML=vals.map((v,i)=>'<div class="kpi '+(i===3?'primary':'')+'"><small>'+v[0]+'</small><strong>'+v[1]+'</strong></div>').join('');
 let j=cost(b,w),r2=1-2*j*m.n/m.yy;
 $('mequation').innerHTML='<span class="model-equation">Ŷ = '+fmt(b)+' '+(w>=0?'+':'−')+' '+fmt(Math.abs(w),6)+' X</span>';
 $('merrors').innerHTML=[['R² manual',fmt(r2,4)],['EMC (manual)',fmt(2*j)],['J (manual)',fmt(j)],['J mínimo',fmt(cost(m.bs,m.ws))],['θ₀ óptimo',fmt(m.bs)],['θ₁ óptimo',fmt(m.ws,6)]].map(v=>'<div class="stat"><span>'+v[0]+'</span><b>'+v[1]+'</b></div>').join('');
}
function drawScatter(m){
 let L=64,R=560,T=18,B=266,dx=m.xmax-m.xmin,lo=Math.min(m.ymin,b+w*m.xmin,b+w*m.xmax,m.bs+m.ws*m.xmin,m.bs+m.ws*m.xmax),hi=Math.max(m.ymax,b+w*m.xmin,b+w*m.xmax,m.bs+m.ws*m.xmin,m.bs+m.ws*m.xmax),pad=(hi-lo||1)*.06;lo-=pad;hi+=pad;
 let px=x=>L+(R-L)*(x-m.xmin)/dx,py=y=>B-(B-T)*(y-lo)/(hi-lo),s='';
 for(let i=0;i<=4;i++){let x=m.xmin+dx*i/4,y=lo+(hi-lo)*i/4;s+=axis(L,py(y),R,py(y),'model-grid')+label(L-6,py(y)+3,short(y),'end')+label(px(x),B+17,short(x))}
 s+=axis(L,T,L,B)+axis(L,B,R,B)+label((L+R)/2,B+32,xName())+'<text class="charttext" transform="translate(13 '+((T+B)/2)+') rotate(-90)" text-anchor="middle">'+esc(yName())+'</text>';
 const drawLine=(bb,ww,color,dash='')=>'<line x1="'+L+'" y1="'+py(bb+ww*m.xmin)+'" x2="'+R+'" y2="'+py(bb+ww*m.xmax)+'" stroke="'+color+'" stroke-width="2.5" '+dash+'/>';
 s+=drawLine(m.bs,m.ws,'#237d65','stroke-dasharray="6 4"')+drawLine(b,w,'#d78e25');
 s+=m.rows.map(r=>'<circle tabindex="0" class="chart-point '+(selected===r.id?'picked':'')+'" data-id="'+r.id+'" cx="'+px(r.X)+'" cy="'+py(r.Y)+'" r="'+(r.out?4.4:3.3)+'" fill="'+(r.out?'#bd5d4c':'#5286b5')+'" opacity=".85"><title>ID '+r.id+' · '+esc(r.par)+' · '+money(r.Y)+'</title></circle>').join('');
 $('mplot').innerHTML=svg(s,580,305);
 const show=r=>{selected=r.id;$('mplot').querySelectorAll('.picked').forEach(e=>e.classList.remove('picked'));$('mplot').querySelector('[data-id="'+r.id+'"]')?.classList.add('picked');let pred=b+w*r.X;$('mpoint').innerHTML='<b>ID '+r.id+' · '+esc(r.par)+'</b><br>'+fmt(r.a,0)+' m² · '+money(r.p)+' total · '+money(r.x)+'/m²<br>Y real: '+money(r.Y)+' · Ŷ: '+money(pred)+' · Residuo (Y − Ŷ): '+money(r.Y-pred)+'<br>'+(favored(r)?'Favorable':'Otras condiciones')+(r.out?' · Atípico de Tukey en Y':'')};
 $('mplot').querySelectorAll('[data-id]').forEach(el=>{let r=m.rows.find(r=>r.id==el.dataset.id);el.onclick=()=>show(r);el.onpointerenter=()=>show(r);el.onfocus=()=>show(r);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(r)}}});
 let r=m.rows.find(t=>t.id===selected);if(r)show(r);else $('mpoint').textContent='Selecciona un terreno en el gráfico para ver sus valores y residuo.';
}
function curve(k){
 let [l,h]=bounds(k),v=k==='b'?b:w,m=model,evalJ=t=>k==='b'?cost(t,w):cost(b,t),min=k==='b'?m.my-w*m.mx:m.ws+(m.bs-b)*m.mx/(m.xx/m.n+m.mx*m.mx), pts=Array.from({length:81},(_,i)=>l+(h-l)*i/80),top=Math.max(evalJ(l),evalJ(h),evalJ(v),1e-12);
 let X=t=>58+494*(t-l)/(h-l),Y=j=>225-205*j/top,s='';
 for(let i=0;i<=4;i++){let j=top*i/4,t=l+(h-l)*i/4;s+=axis(58,Y(j),552,Y(j),'model-grid')+label(52,Y(j)+3,short(j),'end')+label(X(t),242,short(t))}
 s+=axis(58,20,58,225)+axis(58,225,552,225)+label(305,260,k==='b'?'θ₀ · intercepto':'θ₁ · pendiente')+label(20,15,'J')+'<polyline fill="none" stroke="#326b9e" stroke-width="2.7" points="'+pts.map(t=>X(t)+','+Y(evalJ(t))).join(' ')+'"/>';
 if(min>=l&&min<=h)s+='<circle cx="'+X(min)+'" cy="'+Y(evalJ(min))+'" r="5" fill="#237d65"><title>Mínimo condicionado: '+fmt(min,6)+'</title></circle>';
 s+='<circle cx="'+X(v)+'" cy="'+Y(evalJ(v))+'" r="6" fill="#d78e25" stroke="#fff" stroke-width="1.5"><title>Valor actual: '+fmt(v,6)+'</title></circle>';
 $('curve'+k).innerHTML=svg(s,575,265)+'<div class="point-info">J actual = <b>'+fmt(evalJ(v))+'</b> · Mínimo de esta curva: '+fmt(min,6)+(min<l||min>h?' (fuera del rango)':'')+'.</div>';
}
// Cámara ortográfica: giro horizontal, inclinación y acercamiento.
let camera={az:45,el:35,zoom:100},drag=null,skipSurfaceClick=0,frame=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function syncCamera(){
 $('azimuth').value=camera.az;$('elevation').value=camera.el;$('surface-zoom').value=camera.zoom;
 $('az-label').textContent=Math.round(camera.az)+'°';$('el-label').textContent=Math.round(camera.el)+'°';$('zoom-label').textContent=Math.round(camera.zoom)+'%';
}
function surface(){
 let [bl,bh]=bounds('b'),[wl,wh]=bounds('w'),m=model,N=18,flat=$('surface-mode').value==='2d',zmax=Math.max(cost(bl,wl),cost(bl,wh),cost(bh,wl),cost(bh,wh),1e-12),zmin=cost(m.bs,m.ws);
 const a=camera.az*Math.PI/180,e=camera.el*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e);
 const depth=(u,v,z)=>((u*2-1)*sa+(v*2-1)*ca)*ce+1.13*z/zmax*se;
 const raw=(u,v,z)=>{
  const x=u*2-1,y=v*2-1,h=1.13*z/zmax-.53;
  return [x*ca-y*sa,(x*sa+y*ca)*se-h*ce];
 };
 // Autoencuadre de la superficie y de los ejes para cualquier ángulo al 100%.
 let extent=[];
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let u=i/N,v=j/N;extent.push(raw(u,v,cost(bl+(bh-bl)*u,wl+(wh-wl)*v)))}
 extent.push(raw(0,0,0),raw(1,0,0),raw(0,1,0),raw(0,0,zmax));
 const x0=Math.min(...extent.map(p=>p[0])),x1=Math.max(...extent.map(p=>p[0])),y0=Math.min(...extent.map(p=>p[1])),y1=Math.max(...extent.map(p=>p[1]));
 const scale=Math.min(180,530/(x1-x0||1),315/(y1-y0||1))*camera.zoom/100;
 const project=(u,v,z)=>{
  if(flat)return [75+500*u,300-260*v];
  let [x,y]=raw(u,v,z);return [310+scale*(x-(x0+x1)/2),182+scale*(y-(y0+y1)/2)];
 };
 $('surface-controls').hidden=flat;$('surface').classList.toggle('surface-rotatable',!flat);
 const pt=(u,v)=>{let bb=bl+(bh-bl)*u,ww=wl+(wh-wl)*v,z=cost(bb,ww);return {xy:project(u,v,z),z,bb,ww}};
 function color(z){let t=Math.max(0,Math.min(1,(z-zmin)/(zmax-zmin||1)));return 'hsl(209 54% '+(91-60*Math.sqrt(t))+'%)'}
 let s='',cells=[];
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)cells.push([i,j]);cells.sort((a,b)=>{let p=pt((a[0]+.5)/N,(a[1]+.5)/N),q=pt((b[0]+.5)/N,(b[1]+.5)/N);return depth((a[0]+.5)/N,(a[1]+.5)/N,p.z)-depth((b[0]+.5)/N,(b[1]+.5)/N,q.z)});
 for(let [i,j] of cells){let u=i/N,v=j/N,p=[pt(u,v),pt(u+1/N,v),pt(u+1/N,v+1/N),pt(u,v+1/N)],mid=pt(u+.5/N,v+.5/N);s+='<polygon class="surface-cell" data-b="'+mid.bb+'" data-w="'+mid.ww+'" fill="'+color(mid.z)+'" stroke="#f7fbff" stroke-width=".6" points="'+p.map(t=>t.xy.join(',')).join(' ')+'"><title>θ₀ '+fmt(mid.bb)+' · θ₁ '+fmt(mid.ww,6)+' · J '+fmt(mid.z)+'</title></polygon>'}
 let base=project(0,0,0),bx=project(1,0,0),by=project(0,1,0);
 s+=axis(...base,...bx)+axis(...base,...by);
 if(flat){s+=label(325,334,'θ₀ · intercepto')+label(75,314,short(bl))+label(575,314,short(bh))+'<text class="charttext" transform="translate(28 172) rotate(-90)" text-anchor="middle">θ₁ · pendiente</text>'+label(68,300,short(wl),'end')+label(68,44,short(wh),'end')}
 else{const bz=project(0,0,zmax);
  s+=axis(...base,...bz)+label(clamp(bx[0],65,555),clamp(bx[1]+18,12,367),'θ₀: '+short(bh))+label(clamp(by[0],65,555),clamp(by[1]+18,12,367),'θ₁: '+short(wh))+label(clamp(bz[0],20,600),clamp(bz[1]-9,12,367),'J')
 }
 const mark=(bb,ww,c,r)=>{if(bb<bl||bb>bh||ww<wl||ww>wh)return '';let [x,y]=project((bb-bl)/(bh-bl),(ww-wl)/(wh-wl),cost(bb,ww));return '<circle pointer-events="none" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="#fff" stroke-width="2"/>'};
 s+=mark(m.bs,m.ws,'#237d65',8)+mark(b,w,'#d78e25',4);
 $('surface').innerHTML=svg(s,620,flat?350:380);
 $('surfaceinfo').textContent='J actual: '+fmt(cost(b,w))+' · J mínimo global: '+fmt(zmin)+(m.bs<bl||m.bs>bh||m.ws<wl||m.ws>wh?' · El mínimo global está fuera del rango visible.':' · El mínimo global está dentro del rango.');
 $('surface').querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>{if(Date.now()<skipSurfaceClick)return;b=+el.dataset.b;w=+el.dataset.w;syncControls();render()});
}
function analyze(){
 let m=model,j=cost(b,w),r2=1-2*j*m.n/m.yy,mag=Math.abs(m.r),strength=mag<.3?'débil':mag<.7?'moderada':'fuerte',direction=m.r>0?'positiva':m.r<0?'negativa':'nula';
 let ratio=m.r2,explain=ratio<.3?'La variable X por sí sola explica poco de la variación del precio.':ratio<.7?'La variable X aporta información, pero queda variación importante sin explicar.':'El ajuste explica una parte importante de la variación observada, aunque no garantiza precios futuros.';
 $('interpretation').innerHTML='<div class="model-analysis"><p><b>Relación estadística:</b> Pearson = '+fmt(m.r,3)+', asociación lineal '+direction+' '+strength+'. Covarianza = '+fmt(m.cov)+', con signo '+(m.cov>0?'positivo':m.cov<0?'negativo':'nulo')+'.</p><p><b>Capacidad explicativa:</b> el ajuste óptimo explica el '+fmt(100*ratio,1)+'% de la variación de Y en esta muestra. '+explain+'</p><p><b>Recta manual:</b> R² = '+fmt(r2,3)+'. '+(r2<0?'Es peor que predecir la media de Y.':Math.abs(j-cost(m.bs,m.ws))<=Math.max(1e-8,cost(m.bs,m.ws)*1e-8)?'Coincide con el mínimo de J.':'Ajusta los parámetros para reducir J y acercarte al mínimo.')+'</p><p class="model-highlight">Recomendación al comprador: '+(ratio<.3?'prioriza la mediana de precio/m² de la parroquia y las condiciones reales del terreno, no la predicción aislada.':'usa el modelo como referencia comparativa y contrasta con terrenos de superficie y ubicación similares.')+' No asumas causalidad ni ahorro garantizado.</p></div>';
 prediction();
}
function prediction(){if(!model)return;let a=+($('predarea').value),v=b+w*xValue(a),unit=$('my').value==='x',outside=a<model.amin||a>model.amax;
 $('prediction').innerHTML=a>0&&Number.isFinite(v)?'<small>Estimación con la recta manual</small><strong>'+ (v>0?money(unit?v*a:v):'No válida')+'</strong><span>'+(v>0?(unit?money(v)+'/m²':money(v/a)+'/m²'):'El modelo devuelve un precio no positivo.')+'</span>'+(outside?'<p class="model-warn">Fuera de la superficie observada: extrapolación.</p>':''):'<span>Ingresa una superficie positiva.</span>';
}
function render(){if(!model)return;markers(model);drawScatter(model);curve('b');curve('w');surface();analyze()}
for(let id of ['mpar','mzone','mcond','amin','amax','pmin','pmax','mx','my','mout'])$(id).addEventListener('input',updateSelection);
for(let k of ['b','w']){ $(k+'slide').oninput=()=>changeParam(k,Number($(k+'slide').value));$(k+'num').onchange=()=>{if($(k+'num').value!=='')changeParam(k,Number($(k+'num').value))};for(let e of ['min','max'])$(k+e).onchange=()=>changeBounds(k)}
$('optimal').onclick=()=>{if(!model)return;setRanges();$('range-status').textContent='Parámetros restablecidos al mínimo global.';render()};
$('surface-mode').onchange=()=>{if(model)surface();else $('surface-controls').hidden=$('surface-mode').value==='2d'};
for(const [id,key] of [['azimuth','az'],['elevation','el'],['surface-zoom','zoom']]){
 $(id).oninput=()=>{camera[key]=Number($(id).value);syncCamera();if(model)surface()};
}
$('reset-view').onclick=()=>{camera={az:45,el:35,zoom:100};syncCamera();if(model)surface()};
const surfaceRoot=$('surface');
surfaceRoot.addEventListener('pointerdown',e=>{
 if(!model||$('surface-mode').value!=='3d'||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,az:camera.az,el:camera.el,moved:false};
});
surfaceRoot.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<5)return;
 if(!drag.moved){drag.moved=true;surfaceRoot.setPointerCapture(e.pointerId);surfaceRoot.classList.add('dragging')}
 camera.az=((drag.az+dx*.55+540)%360)-180;camera.el=clamp(drag.el-dy*.35,10,85);
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;syncCamera();if(model)surface()});
});
function finishDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 if(drag.moved){skipSurfaceClick=Date.now()+300;surfaceRoot.classList.remove('dragging');if(surfaceRoot.hasPointerCapture(e.pointerId))surfaceRoot.releasePointerCapture(e.pointerId)}
 drag=null;
}
surfaceRoot.addEventListener('pointerup',finishDrag);
surfaceRoot.addEventListener('pointercancel',finishDrag);
surfaceRoot.addEventListener('pointerleave',e=>{if(drag&&!drag.moved)finishDrag(e)});
$('predarea').oninput=prediction;
$('reset-model').onclick=()=>{for(let id of ['mpar','mzone','mcond','amin','amax','pmin','pmax'])$(id).value='';$('mx').value='a';$('my').value='p';$('mout').value='all';updateSelection()};
updateSelection();
