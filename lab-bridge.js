(function(){
const G=LabGuide,C=LabCore,fmt=G.fmt;
function key(label){let l=label.toLowerCase().trim();if(l==='mínimo')return 'min';if(l==='máximo')return 'max';if(l==='n'||l==='registros')return 'n';if(l.includes('asimetría')&&l.includes('pearson'))return /ii\b/.test(l)?'sk2':'sk1';if(l.includes('exceso')&&l.includes('curtosis'))return 'excess';if(l.includes('curtosis'))return 'kurt';if(l.includes('sesgo'))return 'skew';if(l.includes('r²'))return 'r2';if(l.includes('emc')&&!l.includes('rmse'))return 'emc';if(l.includes('rmse')||l.includes('raíz del emc'))return 'rmse';if(l.includes('covarianza'))return 'cov';if(l.includes('correlación')||l==='pearson'||l==='pearson r')return 'r';if(l.includes('intercepto'))return 'a';if(l.includes('pendiente'))return 'b';if(l.includes('ponderada'))return 'weighted';if(l.includes('mediana'))return 'median';if(l.includes('varianza'))return 'variance';if(l.includes('desviación media'))return 'dm';if(l.includes('desviación')||l==='desv. est.')return 'sd';if(l.includes('coeficiente de variación')||l==='cv')return 'cv';if(l==='ric'||l.includes('intercuartílico'))return 'iqr';if(l.includes('rango'))return 'range';if(l.includes('atípico'))return 'out';if(l.includes('límite inferior'))return 'lo';if(l.includes('límite superior'))return 'hi';if(l==='q1'||l.includes('primer cuartil'))return 'q1';if(l==='q3'||l.includes('tercer cuartil'))return 'q3';if(/^p\d+$/.test(l))return 'percentile';if(l.includes('moda'))return 'mode';if(l.includes('media'))return 'mean';return null}
function annotate(selector){
 document.querySelectorAll(selector).forEach(el=>{if(el.querySelector('.lab-info'))return;const original=el.textContent.trim(),k=key(original);if(!k)return;const btn=document.createElement('button');btn.type='button';btn.className='lab-info';btn.dataset.guide=k;btn.title='Guía: '+G.G[k][0];btn.setAttribute('aria-label',btn.title);btn.textContent='i';el.append(btn);if(/^p\d+$/i.test(original))btn.dataset.percentile=original.slice(1);});
}
const I=TerrainInsights,$=id=>document.getElementById(id);G.fillSheets(true);
function metric(k,label,v){return '<article class="lab-metric"><small>'+I.esc(label)+'</small>'+G.button(k)+'<strong>'+I.fmt(v,4)+'</strong></article>'}
function bindContext(el,ctx){el.querySelectorAll('[data-guide]').forEach(btn=>btn.onclick=e=>{e.stopPropagation();G.show(btn.dataset.guide,ctx)});}
let lastRows=[];
function showShape(){
 const target=$('shape-main-metrics');if(!target)return;
 const k=$('shape-variable').value,label={x:'Precio por m² (USD/m²)',p:'Precio total (USD)',a:'Superficie (m²)'}[k],s=C.stats(lastRows.map(r=>r[k]));
 target.innerHTML=[['sk1','Asimetría Pearson I'],['sk2','Asimetría Pearson II'],['skew','Sesgo estadístico'],['kurt','Curtosis clásica'],['excess','Exceso de curtosis']].map(([k,l])=>metric(k,l,s[k])).join('');
 $('shape-main-reading').innerHTML=I.shape(s,label);
 bindContext(target,{stats:s,label:label+' · n='+s.n});
}
function showStatsInsights(rows){
 lastRows=rows;showShape();
 if($('shape-variable'))$('shape-variable').onchange=showShape;
 const field=$('scatterMetric').value,log=$('scatterScale').value==='log',labelX=log?'log₁₀(superficie)':'Superficie (m²)',labelY=field==='p'?'Precio total (USD)':'Precio unitario (USD/m²)',raw=C.regression(rows.map(t=>[t.a,t[field]])),r=C.regression(rows.map(t=>[log?(t.a>0?Math.log10(t.a):NaN):t.a,t[field]]));
 if($('scatter-correlation')){
  $('scatter-correlation').innerHTML='<h3>Correlación de Pearson · lectura de la dispersión</h3><div class="lab-metrics">'+metric('r','Pearson r',r.r)+metric('cov','Covarianza muestral',r.cov)+metric('r2','R² · ajuste lineal',r.r2)+'</div>'+G.folded('Consultar interpretación de la dispersión',I.paragraph('Asociación',labelX+' frente a '+labelY+' · '+r.n+' pares válidos. '+(C.valid(r.r)?'La asociación lineal es '+I.direction(r.r)+'; la covarianza indica '+(r.cov>0?'variación conjunta positiva':r.cov<0?'variación conjunta negativa':'variación conjunta nula')+'.':'Pearson no está definido sin variación en ambos ejes.'))+(log?I.paragraph('Referencia sin transformar','Con la superficie original (m²), Pearson r = '+I.fmt(raw.r,4)+' y R² = '+I.fmt(raw.r2,4)+'. La escala logarítmica cambia la variable usada en el cálculo de la nube; no es el mismo modelo lineal.'):'')+I.paragraph('Interpretación',C.valid(r.r2)?'El ajuste explica '+I.fmt(100*r.r2,2)+'% de la variabilidad de Y. El coeficiente r no mide causalidad y R² no es un porcentaje de predicciones correctas. '+(r.r2<.3?'El metraje por sí solo no basta para estimar el valor con precisión.':'Contrasta con los residuos y la evaluación reservada.'):'Se requiere variación suficiente para evaluar la capacidad lineal.')+ '<a class="lab-note-link" href="./modelos.html#asociacion">Ver análisis de regresión y residuos</a>',!!$('scatter-correlation').querySelector('details[open]'));
  bindContext($('scatter-correlation'),{label:labelX+' × '+labelY,values:r,sample:true});
 }
 const u='USD/m²',s=C.stats(rows.map(r=>r.x));
 if($('box-reading'))$('box-reading').innerHTML=I.box(s,u);
 const groups=[...new Set(rows.map(r=>r.par))].sort((a,b)=>a.localeCompare(b,'es')).map(name=>({name,s:C.stats(rows.filter(r=>r.par===name).map(r=>r.x))}));
 if($('groupbox-reading'))$('groupbox-reading').innerHTML=I.groups(groups,u);
 if($('groupbox-details')){const open=new Set([...$('groupbox-details').querySelectorAll('details[open]')].map(el=>el.dataset.group));$('groupbox-details').innerHTML=groups.map(g=>'<details class="insight-group" data-group="'+I.esc(g.name)+'" '+(open.has(g.name)?'open':'')+'><summary>'+I.esc(g.name)+' · n='+g.s.n+'</summary>'+I.box(g.s,u)+'</details>').join('');}
}
window.labStatsBridge=rows=>{
 const s=C.stats(rows.map(r=>r.x),rows.map(r=>r.a));
 const x=C.stats(rows.map(r=>r.a)),y=C.stats(rows.map(r=>r.p));
 G.setContext({stats:s,label:'Precio por m² · '+s.n+' datos válidos',example:{percentile:'P10 = '+fmt(C.quantile(s.a,.1))+' · P90 = '+fmt(C.quantile(s.a,.9)),weighted:fmt(s.weighted)+' USD/m²; superficie como peso',out:s.out.length+' de '+s.n}});
 showStatsInsights(rows);
 annotate('#kpis small,#summary .stat span,#groupstats th,#bi-summary th,#bi-summary td:first-child');
 // Bivariate row guide uses both values, not the unit-price selection.
 document.querySelectorAll('#bi-summary td:first-child .lab-info').forEach(btn=>{btn.onclick=e=>{e.stopPropagation();const k=btn.dataset.guide;G.show(k,{label:'Superficie y precio total',example:{[k]:'X: '+(k==='out'?x.out.length:fmt(x[k]))+' · Y: '+(k==='out'?y.out.length:fmt(y[k]))}})};});
};
window.labModelBridge=(m,b,w)=>{
 let emc=m.rows.reduce((s,r)=>s+(r.Y-b-w*r.X)**2,0)/m.n;
 G.setContext({sample:true,label:'Modelo actual · '+m.n+' pares',values:{cov:m.cov,r:m.r,b:m.ws,a:m.bs,r2:m.r2,emc,rmse:Math.sqrt(emc),equation:'ŷ = '+fmt(b)+' + '+fmt(w,6)+' X',residual:m.rows[0]?.Y-b-w*m.rows[0]?.X},example:{r2:'Óptimo: '+fmt(m.r2,4)+'; recta actual: '+fmt(1-emc*m.n/m.yy,4),emc:'Actual: '+fmt(emc)+'; óptimo: '+fmt(m.ss/m.n),rmse:'Actual: '+fmt(Math.sqrt(emc))+'; óptimo: '+fmt(Math.sqrt(m.ss/m.n)),b:'Pendiente óptima '+fmt(m.ws,6)+'; manual '+fmt(w,6),a:'Intercepto óptimo '+fmt(m.bs)+'; manual '+fmt(b)}});
 annotate('#mkpis small,#optimal-metrics small,#merrors .stat span,#error-compare small,#residual-summary .stat span,#validation-results small,#dep-kpis small');
};
window.labCurvature=(rows,values,rmse)=>{
 if(rows.length<12||!(rmse>0))return false;const ordered=[...values].sort((a,b)=>a.X-b.X),n=ordered.length,m=[0,1,2].map(i=>C.avg(ordered.slice(Math.floor(i*n/3),Math.floor((i+1)*n/3)).map(r=>r.e)));return m.every(Number.isFinite)&&Math.sign(m[0])===Math.sign(m[2])&&Math.sign(m[0])!==Math.sign(m[1])&&m.some(x=>Math.abs(x)>.15*rmse)
};
})();
