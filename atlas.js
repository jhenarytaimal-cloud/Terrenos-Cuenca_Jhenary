'use strict';
const atlas=true;
const RECORDS=DATA;
let dark=document.documentElement.dataset.theme==='dark';
const groups=['San Joaquín','Tarqui','Ricaurte','El Valle','Santa Isabel (externa)','El Batán','Turi'];
const counts=groups.map(g=>RECORDS.filter(r=>r.par===g).length);
let colors=!dark?['#216d9a','#258878','#41639c','#3896ad','#a16b24','#436caa','#227f88']:['#80c9f0','#5ce5bf','#8ea9fa','#59c8dc','#f5c779','#b0bbff','#72dae0'];
const condition=r=>Number(r.s)+Number(r.c)+Number(r.t), fmt=n=>n.toLocaleString('es-EC',{maximumFractionDigits:0});
const favorable=RECORDS.filter(r=>condition(r)===3).length;
const xs=RECORDS.map(r=>r.x).sort((a,b)=>a-b);
const median=xs[(xs.length-1)/2];
const scenes={
 cloud:{title:'El territorio, convertido en datos.',desc:'Una nueva forma de conocer los terrenos de Cuenca. Cada observación ayuda a entender las diferencias entre ofertas.',metrics:[[String(RECORDS.length),'ofertas analizadas'],['7','zonas de estudio']],label:'Nube de observaciones',caption:'Cada esfera representa una oferta. Colores por zona; disposición ilustrativa.'},
 map:{title:'Cada zona cuenta una historia.',desc:'Explora seis zonas de Cuenca y Santa Isabel como referencia externa. El territorio permite comparar las características de las ofertas.',metrics:[['6','zonas de Cuenca'],['1','zona externa']],label:'Cartografía territorial',caption:'Límites reales; relieve ilustrativo. Puntos agrupados por zona, no por predio.'},
 scatter:{title:'El precio no lo dice todo.',desc:'Compara la superficie y el precio total de las ofertas. Una gran superficie no siempre significa un mayor precio por metro cuadrado.',metrics:[['$'+median.toFixed(2).replace('.',','),'mediana por m²'],['195','observaciones']],label:'Superficie vs. precio',caption:'Puntos de la base real. Escalas logarítmicas en ambos ejes.'},
 conditions:{title:'Decide con mejores criterios.',desc:'Además del precio, revisa servicios básicos, alcantarillado y topografía. Las tres condiciones juntas definen nuestra clasificación favorable.',metrics:[[String(favorable),'ofertas favorables'],[(100*favorable/RECORDS.length).toFixed(1).replace('.',',')+'%','de la muestra']],label:'Clasificación de condiciones',caption:'Bloques por número de condiciones cumplidas (0 a 3).'}
};
if(atlas){scenes.map.title='Conoce el lugar antes de elegir.';scenes.map.desc='El Observatorio reúne ofertas de terrenos de Cuenca y una zona de comparación externa. Empieza por conocer dónde estamos estudiando.';scenes.cloud.title='195 ofertas, una mirada clara.';scenes.cloud.desc='Relacionamos información de siete zonas para que comparar terrenos sea más sencillo.';scenes.scatter.title='Compara lo que realmente importa.';scenes.conditions.title='Tu próximo terreno, mejor informado.';}
const order=['map','cloud','scatter','conditions'];
const $=id=>document.getElementById(id);
const canvas=$('viz'),ctx=canvas.getContext('2d'), stageButtons=$('stageindex'),track=document.querySelector('.track'),sticky=document.querySelector('.sticky'),experience=document.querySelector('.experience');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let idx=-1,progress=0,visual=0,rotating=false,angle=0,desiredAngle=0,drag=null,W=0,H=0,D=1,tick=0;
order.forEach((key,i)=>{const b=document.createElement('button');b.title=scenes[key].label;b.setAttribute('aria-label',scenes[key].label);b.addEventListener('click',()=>go(i));stageButtons.append(b)});
function go(i){if(i>=order.length){$('access').scrollIntoView({behavior:reduce?'instant':'smooth'});return;}let step=track.children[0].offsetHeight;window.scrollTo({top:experience.offsetTop-document.querySelector('.top').offsetHeight+step*i,behavior:reduce?'instant':'smooth'})}
$('next').addEventListener('click',()=>go(idx+1));
$('rotate').addEventListener('click',()=>{rotating=!rotating;$('rotate').setAttribute('aria-pressed',String(rotating));$('rotate').textContent=rotating?'Pausar giro':'Rotar vista';});
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,a:desiredAngle};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag)desiredAngle=drag.a+(e.clientX-drag.x)*.007});
canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
function scroll(){const t=experience.getBoundingClientRect().top-document.querySelector('.top').offsetHeight;progress=Math.max(0,Math.min(3,-t/track.children[0].offsetHeight));const n=Math.max(0,Math.min(3,Math.round(progress)));if(n!==idx){idx=n;const s=scenes[order[n]];$('counter').textContent='0'+(n+1)+' / 04';$('headline').textContent=s.title;$('description').textContent=s.desc;$('metrics').replaceChildren(...s.metrics.map(([v,l])=>{const el=document.createElement('div');el.className='metric';const b=document.createElement('b'),sm=document.createElement('small');b.textContent=v;sm.textContent=l;el.append(b,sm);return el}));$('scenename').textContent=s.label.toUpperCase();$('caption').textContent=s.caption;canvas.setAttribute('aria-label',s.label+'. '+s.caption);$('visualType').textContent=order[n]==='map'?'CUENCA · AZUAY':order[n]==='scatter'?'DATOS REALES':'VISUALIZACIÓN 3D';$('next').textContent=n===3?'Abrir observatorio':'Continuar';$('rotate').disabled=order[n]==='scatter';$('rotate').textContent=order[n]==='scatter'?'Vista fija':rotating?'Pausar giro':'Rotar vista';[...stageButtons.children].forEach((b,i)=>{b.classList.toggle('active',i===n);b.classList.toggle('done',i<n);if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});}}
addEventListener('scroll',scroll,{passive:true});
function resize(){const r=canvas.getBoundingClientRect();D=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0);scroll();}
new ResizeObserver(resize).observe(canvas);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const [west,south,east,north]=GEOM.bounds, centerX=(west+east)/2,centerY=(south+north)/2;
function mapXY(coord){return [(coord[0]-centerX)/(east-west)*3.6,(centerY-coord[1])/(east-west)*3.6];}
const areaMap=new Map(GEOM.areas.map(a=>[norm(a.n),a]));
function centroid(g){if(g.includes('externa'))return mapXY([-79.31516,-3.27417]);const a=areaMap.get(norm(g));return a?mapXY(a.c):[0,0];}
function rnd(i,k){let x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x);}
const logA=RECORDS.map(r=>Math.log10(r.a)),logP=RECORDS.map(r=>Math.log10(r.p)),amin=Math.floor(Math.min(...logA)),amax=Math.ceil(Math.max(...logA)),pmin=Math.floor(Math.min(...logP)),pmax=Math.ceil(Math.max(...logP));
const points=RECORDS.map((r,i)=>{let gi=groups.indexOf(r.par),c=centroid(r.par),u=rnd(i,1),v=rnd(i,2),w=rnd(i,3),k=condition(r),j=RECORDS.slice(0,i).filter(q=>condition(q)===k).length,theta=2*Math.PI*u,rad=Math.sqrt(v)*1.48;return {gi,k,cloud:[Math.cos(theta)*rad,(w-.5)*1.65,Math.sin(theta)*rad],map:[c[0]+(u-.5)*.045,.13+(j%6)*.055,c[1]+(v-.5)*.045],scatter:[-1.67+(logA[i]-amin)/(amax-amin)*3.34,(logP[i]-pmin)/(pmax-pmin)*2.25-.94,0],conditions:[(k-1.5)*.96+(j%5-2)*.13,-.84+Math.floor(j/20)*.18, (Math.floor(j/5)%4-1.5)*.16]};});
const lerp=(a,b,t)=>a+(b-a)*t, clamp=n=>Math.max(0,Math.min(1,n));
const ease=t=>t*t*(3-2*t);
let cam={yaw:0,pitch:.55,s:100};
function project(q){const [x,y,z]=q,c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),xx=x*c-z*s,zz=x*s+z*c, yy=y*Math.cos(cam.pitch)-zz*Math.sin(cam.pitch),depth=y*Math.sin(cam.pitch)+zz*Math.cos(cam.pitch),pers=1/(1+depth*.075);return {x:W*(.5+(W<500?.13:.04)*cam.map)+xx*cam.s*pers,y:H*.54-yy*cam.s*pers,z:depth,pers};}
function line(a,b,color,width=1){const p=project(a),q=project(b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
function label(text,x,y,color,align='center',size=12){ctx.font='600 '+size+'px system-ui';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y)}
let ink=!dark?'#234c6c':'#d3e8fa',grid=!dark?'#9fb9d27c':'#739bb844',muted=!dark?'#59748b':'#aecce3';
addEventListener('themechange',()=>{dark=document.documentElement.dataset.theme==='dark';colors=!dark?['#216d9a','#258878','#41639c','#3896ad','#a16b24','#436caa','#227f88']:['#80c9f0','#5ce5bf','#8ea9fa','#59c8dc','#f5c779','#b0bbff','#72dae0'];ink=!dark?'#234c6c':'#d3e8fa';grid=!dark?'#9fb9d27c':'#739bb844';muted=!dark?'#59748b':'#aecce3';});
function mapDraw(alpha){if(alpha<=.01)return;ctx.save();ctx.globalAlpha=alpha;
const paths=GEOM.areas.flatMap(a=>a.polys.map(poly=>({a,poly,depth:project([...mapXY(a.c).slice(0,1),0,mapXY(a.c)[1]]).z}))).sort((a,b)=>b.depth-a.depth);
function polyPath(rings,alt){ctx.beginPath();for(const ring of rings){ring.forEach((coord,i)=>{const [x,z]=mapXY(coord),p=project([x,alt,z]);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)});ctx.closePath();}}
for(const {a,poly} of paths){const gi=groups.findIndex(g=>norm(g)===norm(a.n)),fill=gi>=0?colors[gi]:!dark?'#cfdfed':'#1d4567';
polyPath(poly,-.16);ctx.fillStyle=!dark?'#8ba6bc':'#0b2640';ctx.fill('evenodd');ctx.strokeStyle=!dark?'#8faac0':'#254c6b';ctx.lineWidth=1;ctx.stroke();
const ring=poly[0];for(let i=0;i<ring.length-1;i+=3){const [x,z]=mapXY(ring[i]),[xx,zz]=mapXY(ring[Math.min(i+3,ring.length-1)]),a1=project([x,.02,z]),b1=project([xx,.02,zz]),a2=project([x,-.16,z]),b2=project([xx,-.16,zz]);ctx.beginPath();ctx.moveTo(a1.x,a1.y);ctx.lineTo(b1.x,b1.y);ctx.lineTo(b2.x,b2.y);ctx.lineTo(a2.x,a2.y);ctx.closePath();ctx.fillStyle=gi>=0?(!dark?'#627f9b':'#2b5972'):(!dark?'#a8bfd1':'#163956');ctx.fill();}
}
for(const {a,poly} of paths){const gi=groups.findIndex(g=>norm(g)===norm(a.n));polyPath(poly,.02);ctx.fillStyle=gi>=0?colors[gi]:!dark?'#cfdfed':'#214f74';ctx.fill('evenodd');ctx.strokeStyle=!dark?'#6486a3':'#82a9c4';ctx.lineWidth=.8;ctx.stroke();}
const ext=centroid(groups[4]);const ex=project([ext[0],0,ext[1]]);ctx.strokeStyle=colors[4];ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(ex.x,ex.y,12,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
const small=W<500,lgW=small?145:204,lgX=12,lgY=8,rowH=small?16:20;ctx.fillStyle=!dark?'#f7fbffee':'#091e35ee';ctx.fillRect(lgX,lgY,lgW,groups.length*rowH+25);label('ZONAS DE ESTUDIO',lgX+9,lgY+13,ink,'left',small?10:12);groups.forEach((g,i)=>{ctx.fillStyle=colors[i];ctx.fillRect(lgX+9,lgY+24+i*rowH,8,8);label(g.replace(' (externa)',' · externa')+' · '+counts[i],lgX+23,lgY+27+i*rowH,ink,'left',small?10:13);});
ctx.restore();}
function cloudGrid(alpha){if(alpha<.01)return;ctx.save();ctx.globalAlpha=alpha;for(let i=-2;i<=2;i+=.4){line([i,-1.12,-1.6],[i,-1.12,1.6],grid);line([-2,-1.12,i*.8],[2,-1.12,i*.8],grid);}for(let q=0;q<3;q++){const r=1.25+q*.25;ctx.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,p=project([r*Math.cos(a),-.99,r*Math.sin(a)]);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}ctx.strokeStyle=grid;ctx.stroke();}ctx.restore();}
function scatterGrid(alpha){if(alpha<.01)return;ctx.save();ctx.globalAlpha=alpha;for(let i=amin;i<=amax;i++){const x=-1.67+(i-amin)/(amax-amin)*3.34;line([x,-.94,0],[x,1.31,0],grid);const p=project([x,-.94,0]);label(fmt(10**i),p.x,p.y+14,muted,'center',W<400?10:13);}for(let i=pmin;i<=pmax;i++){let y=-.94+(i-pmin)/(pmax-pmin)*2.25;line([-1.67,y,0],[1.67,y,0],grid);const p=project([-1.67,y,0]);label('$'+fmt(10**i),p.x-7,p.y,muted,'right',W<400?10:12);}line([-1.67,-.94,0],[1.67,-.94,0],ink);line([-1.67,-.94,0],[-1.67,1.31,0],ink);label('Superficie (m²)',W/2,H-11,ink,'center',12);label('Precio total (USD)',12,11,ink,'left',12);ctx.restore();}
function blocks(alpha){if(alpha<.01)return;ctx.save();ctx.globalAlpha=alpha;for(let k=0;k<4;k++){const x=(k-1.5)*.96;const c=RECORDS.filter(r=>condition(r)===k).length;const pos=project([x,-1.06,.55]);label(k+'/3',pos.x,pos.y+14,ink,'center',12);const top=project([x,-.84+Math.floor((c-1)/20)*.18+.32,0]);label(String(c),top.x,top.y-12,ink,'center',15);for(let j=0;j<5;j++){line([x-.38,-1.02,-.4+j*.2],[x+.38,-1.02,-.4+j*.2],grid);}}ctx.restore();}
function render(){if(!W||!H){requestAnimationFrame(render);return;}tick++;visual=reduce?Math.round(progress):lerp(visual,progress,.12);const a=Math.floor(Math.min(visual,2.999999)),b=Math.min(3,a+1),t=ease(clamp(visual-a)),s1=order[a],s2=order[b],weights={map:0,cloud:0,scatter:0,conditions:0};weights[s1]+=1-t;weights[s2]+=t;if(rotating&&!reduce&&order[idx]!=='scatter')desiredAngle+=.003;angle=lerp(angle,desiredAngle,.1);const theta=weights.cloud*(-.45)+weights.map*(-.15)+weights.conditions*(-.3);cam.map=weights.map;cam.yaw=theta+angle*(1-weights.scatter);cam.pitch=weights.cloud*.52+weights.map*.94+weights.conditions*.58+weights.scatter*.04;cam.s=Math.min(W/(4.5+(W<500?weights.map*1.2:0)),H/(weights.map*4.1+weights.cloud*3.05+weights.scatter*3.2+weights.conditions*2.7));ctx.clearRect(0,0,W,H);
cloudGrid(weights.cloud);mapDraw(weights.map);scatterGrid(weights.scatter);blocks(weights.conditions);
const ps=points.map(p=>{const q=p[s1].map((n,i)=>lerp(n,p[s2][i],t));if(!reduce&&weights.cloud>.1)q[1]+=Math.sin(tick*.017+p.gi)*.035*weights.cloud;return {...project(q),gi:p.gi,k:p.k}}).sort((a,b)=>b.z-a.z);
for(const p of ps){const radius=lerp(4.5,2.7,weights.scatter)*(W<400?.72:1)*p.pers;ctx.globalAlpha=.84-weights.map*.45;ctx.fillStyle=weights.conditions>.65?(p.k===3?(!dark?'#237d65':'#68e0aa'):(!dark?'#326b9e':'#85b5e7')):colors[p.gi];if(weights.conditions>.65){ctx.fillRect(p.x-radius,p.y-radius,2*radius,2*radius);}else{if(dark&&weights.cloud>.5){ctx.shadowBlur=6;ctx.shadowColor=colors[p.gi]}ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.7,radius),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}}ctx.globalAlpha=1;requestAnimationFrame(render);}
scroll();resize();requestAnimationFrame(render);
