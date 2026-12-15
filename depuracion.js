// Laboratorio reproducible: las exclusiones son temporales; DATA nunca se modifica.
const DEP_METHODS={
 all:['Sin depuración','Conserva la selección completa como referencia.'],
 y:['Tukey · variable Y','Marca valores de la variable respuesta fuera de los límites Q1 − k·RIC y Q3 + k·RIC.'],
 a:['Tukey · superficie','Detecta metrajes excepcionalmente pequeños o grandes, independientemente del precio.'],
 unit:['Tukey · precio por m²','Detecta precios unitarios extremos; permite comparar ofertas considerando el metraje.'],
 both:['Tukey · superficie y Y','Marca un registro si excede cualquiera de los dos intervalos de Tukey.'],
 residual:['Tukey · residuos','Ajusta una recta inicial y marca residuos fuera de los límites de Tukey; no repite el proceso automáticamente.'],
 cook:['Distancia de Cook','Detecta observaciones que influyen en los coeficientes de la recta, combinando residuo y apalancamiento. Umbral orientativo: 4/n.']
};
function depLimits(values,k){
 const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
 if(!sorted.length)return null;
 const a=q(sorted,.25),c=q(sorted,.75),ric=c-a;
 return {lo:a-k*ric,hi:c+k*ric,q1:a,q3:c,ric};
}
function depRule(rows,method,k){
 if(method==='all')return {rules:[],mark:()=>[]};
 const m=fit(rows);
 if(method==='cook'){
  if(!m||m.n<=2||m.ss<=0)return {rules:[],unavailable:true,mark:()=>[]};
  const limit=4/m.n,mse=m.ss/(m.n-2);
  return {rules:[{name:'Cook',hi:limit}],mark:r=>{
    const h=1/m.n+(r.X-m.mx)**2/m.xx,e=r.Y-m.bs-m.ws*r.X;
    const d=h>=1-1e-12?Infinity:e*e*h/(2*mse*(1-h)**2);
    return d>limit?['Cook: '+(Number.isFinite(d)?fmt(d,4):'apalancamiento extremo')]:[];
  }};
 }
 const pairs=method==='both'?[['Superficie',r=>r.a],['Y',r=>r.Y]]:
 method==='a'?[['Superficie',r=>r.a]]:method==='unit'?[['USD/m²',r=>r.x]]:
 method==='residual'?(m?[['Residuo',r=>r.Y-m.bs-m.ws*r.X]]:[]):[['Y',r=>r.Y]];
 const rules=pairs.map(([name,get])=>({name,get,...depLimits(rows.map(get),k)})).filter(r=>Number.isFinite(r.lo));
 return {rules,unavailable:!rules.length,mark:r=>rules.flatMap(t=>{let v=t.get(r);return v<t.lo||v>t.hi?[t.name+': '+fmt(v,2)]:[]})};
}
function depEvaluate(rows,method,k){
 const rule=depRule(rows,method,k),marked=rows.map(r=>({...r,why:rule.mark(r)})),kept=marked.filter(r=>!r.why.length);
 return {rule,marked,kept,fit:fit(kept)};
}
function depSplit(rows){
 if(rows.length<10)return null;
 const groups=new Map();
 for(const r of rows){const key=r.par+'|'+r.a+'|'+r.p;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
 if(groups.size<5)return null;
 const ordered=[...groups.entries()].sort((a,b)=>hash('cuenca-2026|'+a[0])-hash('cuenca-2026|'+b[0])||a[0].localeCompare(b[0]));
 const train=[],test=[],target=Math.round(rows.length*.2);
 for(const [,rs] of ordered){if(test.length<target&&rows.length-test.length-rs.length>=2)test.push(...rs);else train.push(...rs)}
 return train.length>=3&&test.length>=2?{train,test}:null;
}
function depValidate(split,method,k){
 if(!split)return null;
 const d=depEvaluate(split.train,method,k),m=d.fit;
 if(!m||d.rule.unavailable)return null;
 const e=residualMetrics(split.test,m.bs,m.ws),avg=mean(split.test.map(r=>r.Y)),sst=split.test.reduce((s,r)=>s+(r.Y-avg)**2,0);
 return {train:m.n,test:split.test.length,rmse:e.rmse,mae:e.mae,emc:e.emc,r2:sst>0?1-e.emc*e.n/sst:NaN};
}
// Log-log: alternativa exploratoria, evaluada en la escala original de Y con corrección de retransmisión.
function depLog(rows,split){
 const transform=rs=>rs.filter(r=>r.a>0&&r.Y>0).map(r=>({...r,X:Math.log(r.a),Y:Math.log(r.Y)}));
 const f=fit(transform(rows));
 let evaluation=null;
 if(split){
  const m=fit(transform(split.train));
  if(m&&split.test.every(r=>r.a>0&&r.Y>0)){
   const smear=mean(m.rows.map(r=>Math.exp(r.Y-m.bs-m.ws*r.X)));
   const errors=split.test.map(r=>r.Y-smear*Math.exp(m.bs+m.ws*Math.log(r.a))),emc=mean(errors.map(e=>e*e)),avg=mean(split.test.map(r=>r.Y)),sst=split.test.reduce((s,r)=>s+(r.Y-avg)**2,0);
   evaluation={train:m.n,test:split.test.length,rmse:Math.sqrt(emc),mae:mean(errors.map(Math.abs)),r2:sst>0?1-emc*errors.length/sst:NaN};
  }
 }
 return {fit:f,evaluation};
}
function depChart(rows,m,marked,container,fits){
 if(!rows.length){$(container).innerHTML='<p class="muted">Sin observaciones.</p>';return}
 const all=marked, xmin=Math.min(...all.map(r=>r.X)), xmax=Math.max(...all.map(r=>r.X)), endpoints=fits.filter(Boolean).flatMap(f=>[f.bs+f.ws*xmin,f.bs+f.ws*xmax]), ymin=Math.min(...all.map(r=>r.Y),...endpoints),ymax=Math.max(...all.map(r=>r.Y),...endpoints);
 const L=70,R=548,T=20,B=235,px=x=>L+(R-L)*(x-xmin)/(xmax-xmin||1),py=y=>B-(B-T)*(y-ymin)/(ymax-ymin||1);
 let g='';
 for(let i=0;i<=4;i++){let x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;g+=axis(L,py(y),R,py(y),'model-grid')+label(L-6,py(y)+3,short(y),'end')+label(px(x),B+17,short(x))}
 g+=axis(L,T,L,B)+axis(L,B,R,B)+label((L+R)/2,B+35,xName())+'<text class="charttext" transform="translate(14 127) rotate(-90)" text-anchor="middle">'+esc(yName())+'</text>';
 if(m)g+='<line x1="'+px(xmin)+'" y1="'+py(m.bs+m.ws*xmin)+'" x2="'+px(xmax)+'" y2="'+py(m.bs+m.ws*xmax)+'" stroke="#2ba58a" stroke-width="2.5"/>';
 g+=rows.map(r=>'<circle tabindex="0" class="chart-point" data-dep-id="'+r.id+'" cx="'+px(r.X)+'" cy="'+py(r.Y)+'" r="'+(r.why?.length?4.5:3.2)+'" fill="'+(r.why?.length?'#cf6554':'#5286b5')+'" opacity=".84"><title>ID '+r.id+' · '+esc(r.par)+' · '+fmt(r.Y)+'</title></circle>').join('');
 $(container).innerHTML=svg(g,570,278);
 $(container).querySelectorAll('[data-dep-id]').forEach(el=>{const r=rows.find(r=>r.id==el.dataset.depId);const show=()=>{$('dep-point').textContent='ID '+r.id+' · '+r.par+' · '+fmt(r.a,0)+' m² · '+money(r.p)+' · '+money(r.x)+'/m² · '+(r.why?.join('; ')||'Sin marca en este método')};el.onfocus=show;el.onpointerenter=show;el.onclick=show;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}}});
}
function depRender(rows,d,method,k,apply,split){
 const orig=fit(rows),m=d.fit,excluded=d.marked.filter(r=>r.why.length),v0=depValidate(split,'all',k),v1=depValidate(split,method,k);
 $('dep-factor-value').textContent=fmt(k,1);$('dep-factor').disabled=method==='all'||method==='cook';
 $('dep-apply').disabled=method==='all'||d.rule.unavailable||!m;
 $('dep-description').textContent=DEP_METHODS[method][1]+(d.rule.unavailable?' No hay datos suficientes para este criterio.':'');
 $('dep-limits').textContent=d.rule.rules.map(t=>t.name+': '+(t.name==='Cook'?'D > '+fmt(t.hi,4):'LI = '+fmt(t.lo)+' · LS = '+fmt(t.hi)+' · RIC = '+fmt(t.ric))).join(' | ')||'No se aplican límites.';
 $('dep-kpis').innerHTML=kpi('Selección sin depurar',fmt(rows.length,0))+kpi('Candidatos a revisión',fmt(excluded.length,0))+kpi('R² sin depurar',fmt(orig?.r2,4))+kpi('R² escenario',fmt(m?.r2,4),true);
 const stat=(f,key)=>f?key==='emc'?f.ss/f.n:key==='rmse'?Math.sqrt(f.ss/f.n):f[key]:NaN;
 const metrics=[['Registros','n',0],['Covarianza','cov',2],['Pearson','r',4],['R² de ajuste','r2',4],['EMC','emc',2],['RMSE','rmse',2]];
 $('dep-comparison').innerHTML='<table><thead><tr><th>Indicador</th><th>Sin depurar</th><th>Escenario</th></tr></thead><tbody>'+metrics.map(([name,key,dec])=>'<tr><td>'+name+'</td><td>'+fmt(stat(orig,key),dec)+'</td><td>'+fmt(stat(m,key),dec)+'</td></tr>').join('')+'<tr><td>R² evaluación común</td><td>'+fmt(v0?.r2,4)+'</td><td>'+fmt(v1?.r2,4)+'</td></tr><tr><td>RMSE evaluación común</td><td>'+fmt(v0?.rmse)+'</td><td>'+fmt(v1?.rmse)+'</td></tr><tr><td>Entrenamiento / evaluación</td><td>'+(v0?v0.train+' / '+v0.test:'—')+'</td><td>'+(v1?v1.train+' / '+v1.test:'—')+'</td></tr></tbody></table>';
 $('dep-conclusion').textContent=orig&&m?'El R² del ajuste '+(m.r2>orig.r2+1e-9?'aumenta':m.r2<orig.r2-1e-9?'disminuye':'no cambia')+' de '+fmt(orig.r2,4)+' a '+fmt(m.r2,4)+'. '+(v0&&v1?'En los mismos '+v0.test+' registros reservados, el RMSE '+(v1.rmse<v0.rmse-1e-7?'disminuye':v1.rmse>v0.rmse+1e-7?'aumenta':'no cambia')+' de '+fmt(v0.rmse)+' a '+fmt(v1.rmse)+'. ':'No hay evaluación común suficiente. ')+'Un R² mayor en otra muestra no demuestra una mejor predicción. Revisa el anuncio y la coherencia de cada registro antes de justificar su exclusión.':'No es posible ajustar ambos modelos con suficiente variación.';
 $('dep-state').textContent=apply?'Escenario aplicado a las gráficas y al modelo inferior. La base original permanece intacta.':'Vista previa: el modelo inferior conserva la selección sin depurar. Activa la casilla solo para analizar el escenario.';
 depChart(d.marked,orig,d.marked,'dep-before',[orig,m]);
 $('dep-point').textContent='Selecciona un punto para ver su ID, precio y criterio.';
 depChart(d.kept,m,d.marked,'dep-after',[orig,m]);
 $('dep-list').innerHTML=excluded.length?'<table><thead><tr><th>ID</th><th>Parroquia</th><th>m²</th><th>Precio (USD)</th><th>USD/m²</th><th>Motivo de revisión</th></tr></thead><tbody>'+excluded.map(r=>'<tr><td>'+r.id+'</td><td>'+esc(r.par)+'</td><td>'+fmt(r.a)+'</td><td>'+fmt(r.p)+'</td><td>'+fmt(r.x)+'</td><td>'+esc(r.why.join('; '))+'</td></tr>').join('')+'</tbody></table>':'<p class="muted">No hay candidatos con este criterio.</p>';
 const log=depLog(rows,split);
 $('dep-alternatives').innerHTML='<table><thead><tr><th>Escenario</th><th>n ajuste</th><th>R² ajuste</th><th>RMSE evaluación común</th><th>R² evaluación común</th></tr></thead><tbody>'+Object.entries(DEP_METHODS).map(([id,[name]])=>{
  const r=depEvaluate(rows,id,k),ev=depValidate(split,id,k);
  return '<tr><td>'+esc(name)+'</td><td>'+r.kept.length+'</td><td>'+fmt(r.fit?.r2,4)+'</td><td>'+fmt(ev?.rmse)+'</td><td>'+fmt(ev?.r2,4)+'</td></tr>';
 }).join('')+'<tr><td>Log-log (sin exclusiones)</td><td>'+fmt(log.fit?.n,0)+'</td><td>'+fmt(log.fit?.r2,4)+' (log Y)</td><td>'+fmt(log.evaluation?.rmse)+'</td><td>'+fmt(log.evaluation?.r2,4)+'</td></tr></tbody></table>';
 $('dep-log').textContent=log.fit?'Modelo alternativo: ln(Y) = '+fmt(log.fit.bs,4)+(log.fit.ws>=0?' + ':' − ')+fmt(Math.abs(log.fit.ws),4)+' ln(superficie). Su R² de ajuste pertenece a la escala logarítmica. La evaluación vuelve a la escala original de Y mediante exp y un factor de corrección estimado solo en entrenamiento.':'La alternativa log-log requiere observaciones positivas y variación.';
 const groups=[...new Set(rows.map(r=>r.par))].sort().map(n=>['Parroquia: '+n,rows.filter(r=>r.par===n)]).concat([...new Set(rows.map(r=>r.z))].sort().map(n=>['Zona: '+n,rows.filter(r=>r.z===n)]));
 $('dep-groups').innerHTML='<table><thead><tr><th>Segmento</th><th>n</th><th>Pearson</th><th>R²</th></tr></thead><tbody>'+groups.map(([name,rs])=>{const f=fit(rs);return '<tr><td>'+esc(name)+'</td><td>'+rs.length+'</td><td>'+fmt(f?.r,4)+'</td><td>'+fmt(f?.r2,4)+'</td></tr>'}).join('')+'</tbody></table>';
}
