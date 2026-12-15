/* Lecturas descriptivas; las alertas visuales son exploratorias, no pruebas de hipótesis. */
(function(root){
'use strict';
const C=root.LabCore,fmt=(v,d=2)=>C.valid(v)?v.toLocaleString('es-EC',{minimumFractionDigits:d,maximumFractionDigits:d}):'No definido';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=(a,n)=>n?fmt(100*a/n,1)+'%':'No definido';
const med=a=>C.quantile(a.slice().sort((a,b)=>a-b),.5);
const paragraph=(title,text)=>'<p><strong>'+esc(title)+':</strong> '+esc(text)+'</p>';
function direction(r){return !C.valid(r)?'no definida':Math.abs(r)<1e-12?'prácticamente nula':(r>0?'positiva':'negativa')+' '+(Math.abs(r)<.3?'débil':Math.abs(r)<.7?'moderada':'fuerte')}
function shape(s,label){
 if(!s.n)return paragraph('Sin datos','Amplía los filtros para analizar '+label+'.');
 if(!C.valid(s.skew))return paragraph('Forma no definida','Se necesitan observaciones con dispersión distinta de cero.');
 const side=Math.abs(s.skew)<=.1?'cercana a cero':s.skew>0?'positiva (cola hacia valores altos)':'negativa (cola hacia valores bajos)';
 const kurt=Math.abs(s.excess)<=.1?'mesocúrtica orientativa':s.excess>0?'leptocúrtica':'platicúrtica';
 return paragraph('Asimetría','Sesgo estandarizado = '+fmt(s.skew,4)+'; '+side+'. Media '+fmt(s.mean)+' y mediana '+fmt(s.median)+'. Pearson I = '+fmt(s.sk1,4)+'; Pearson II = '+fmt(s.sk2,4)+'. '+(!C.valid(s.sk1)?'Pearson I requiere una moda única y una desviación positiva. ':'')+'Los coeficientes de asimetría de Pearson no son la correlación r.')+
 paragraph('Curtosis','Curtosis clásica = '+fmt(s.kurt,4)+'; exceso = '+fmt(s.excess,4)+'. Distribución '+kurt+' frente a la referencia normal (3 y 0). '+(s.excess>.1?'Los valores alejados del centro tienen mayor influencia sobre el cuarto momento.':s.excess<-.1?'El cuarto momento estandarizado es inferior al de la referencia normal.':'El cuarto momento está próximo al de la referencia normal.')+' Esto no demuestra normalidad.')+
 paragraph('Recomendación',s.out.length?'Hay '+s.out.length+' posibles atípicos según Tukey; compara mediana y RIC junto con media y desviación. No descartes ofertas sin comprobarlas.':'Compara media y mediana junto con la dispersión y el histograma; la ausencia de atípicos no garantiza simetría ni normalidad.')+
 '<p class="muted lab-compact">Convención '+(s.sample?'muestral (s)':'poblacional (σ)')+'; momentos empíricos estandarizados. Umbral orientativo ±0,1 para cercanía a cero. '+(s.n<10?'Muestra pequeña (n='+s.n+'): interpreta con cautela.':'')+'</p>';
}
function box(s,unit){
 if(!s.n)return paragraph('Sin datos','No hay observaciones válidas para construir la caja.');
 const low=s.a.filter(x=>x<s.lo).length,high=s.a.filter(x=>x>s.hi).length,L=s.median-s.q1,R=s.q3-s.median,wl=s.q1-s.whiskerLo,wr=s.whiskerHi-s.q3;
 let center=s.iqr===0?'La caja tiene amplitud cero; hay valores repetidos en los cuartiles.':Math.abs(R-L)<=.1*s.iqr?'La mediana está aproximadamente centrada en la caja.':R>L?'La mitad superior de la caja es más amplia; la mediana está más cerca de Q1.':'La mitad inferior de la caja es más amplia; la mediana está más cerca de Q3.';
 let tails=wl===0&&wr===0?'Los bigotes tienen longitud cero.':Math.abs(wr-wl)<=.1*Math.max(wl,wr)?'Los bigotes tienen longitud aproximadamente similar.':wr>wl?'El bigote superior es más largo; mayor extensión no atípica hacia valores altos.':'El bigote inferior es más largo; mayor extensión no atípica hacia valores bajos.';
 return paragraph('Centro y concentración','La caja representa el intervalo central, de Q1 = '+fmt(s.q1)+' a Q3 = '+fmt(s.q3)+' '+unit+' (aprox. 50% de las observaciones). Mediana = '+fmt(s.median)+' '+unit+'; RIC = '+fmt(s.iqr)+' '+unit+'. '+center)+
 paragraph('Bigotes y asimetría','El mínimo y máximo no atípicos son '+fmt(s.whiskerLo)+' y '+fmt(s.whiskerHi)+' '+unit+'. '+tails+' La posición de la caja y la longitud de los bigotes son indicios visuales, no prueba de simetría.')+
 paragraph('Valores atípicos',low+' inferiores y '+high+' superiores ('+pct(low+high,s.n)+' del conjunto), fuera de los límites de Tukey '+fmt(s.lo)+' y '+fmt(s.hi)+' '+unit+'. '+(high+low?'Comprueba su ubicación, superficie y condiciones antes de decidir si procede depurarlos.':'No se detectan extremos por esta regla.'))+
 (s.n<10?'<p class="muted lab-compact">Muestra pequeña (n='+s.n+'): cuartiles sensibles a pocos registros.</p>':'');
}
function groups(groups,unit){
 const list=groups.filter(g=>g.s.n);
 if(!list.length)return paragraph('Sin datos','No hay grupos con observaciones.');
 const sort=k=>[...list].filter(g=>C.valid(g.s[k])).sort((a,b)=>a.s[k]-b.s[k]);
 const extrem=(k,description)=>{const a=sort(k);if(!a.length)return '';const lo=a[0].s[k],hi=a.at(-1).s[k],names=v=>a.filter(g=>g.s[k]===v).map(g=>g.name+' (n='+g.s.n+')').join(', ');return lo===hi?description+' igual en los grupos: '+fmt(lo)+' '+unit+'.':description+' menor: '+names(lo)+' · '+fmt(lo)+' '+unit+'; mayor: '+names(hi)+' · '+fmt(hi)+' '+unit+'.'};
 const out=list.filter(g=>g.s.out.length).sort((a,b)=>b.s.out.length/b.s.n-a.s.out.length/a.s.n);
 return paragraph('Valores típicos',extrem('median','Mediana'))+paragraph('Dispersión central',extrem('iqr','RIC')+' Una caja más corta significa menor variación del 50% central, no necesariamente un terreno más favorable.')+
 paragraph('Atípicos',out.length?out[0].name+' presenta '+out[0].s.out.length+' de '+out[0].s.n+' ('+pct(out[0].s.out.length,out[0].s.n)+') y tiene la mayor proporción '+(out.filter(g=>g.s.out.length/g.s.n===out[0].s.out.length/out[0].s.n).length>1?' (empate).':'.')+' Los límites de Tukey se calculan por grupo.':'Ningún grupo presenta posibles atípicos según sus propios límites.')+
 '<p class="muted lab-compact">Usa los mismos ejes para comparar las cajas; considera n y el objetivo de compra. '+(list.some(g=>g.s.n<10)?'Hay grupos con n menor que 10: las comparaciones son inestables.':'')+'</p>';
}
function residualData(points,axis='pred'){
 const a=points.filter(p=>C.valid(p.e)&&C.valid(p[axis])),n=a.length;
 if(!n)return {n};
 const e=a.map(p=>p.e),mean=C.avg(e),mae=C.avg(e.map(Math.abs)),rmse=Math.sqrt(C.avg(e.map(v=>v*v))),pos=e.filter(v=>v>1e-8).length,neg=e.filter(v=>v<-1e-8).length,zero=n-pos-neg,absMed=med(e.map(Math.abs)),min=Math.min(...e),max=Math.max(...e),largest=a.reduce((x,y)=>Math.abs(y.e)>Math.abs(x.e)?y:x),varianceX=new Set(a.map(p=>p[axis])).size;
 const sorted=[...a].sort((x,y)=>x[axis]-y[axis]),groups=n>=12&&varianceX>=3?[0,1,2].map(i=>sorted.slice(Math.floor(i*n/3),Math.floor((i+1)*n/3))):[];
 const bands=groups.map(g=>({n:g.length,from:g[0][axis],to:g.at(-1)[axis],bias:C.avg(g.map(p=>p.e)),mae:C.avg(g.map(p=>Math.abs(p.e))),sd:C.stats(g.map(p=>p.e)).sd}));
 const curvature=bands.length===3&&rmse>0&&Math.sign(bands[0].bias)===Math.sign(bands[2].bias)&&Math.sign(bands[0].bias)!==Math.sign(bands[1].bias)&&bands.every(g=>Math.abs(g.bias)>.1*rmse);
 const sds=bands.map(b=>b.sd),change=bands.length===3&&sds.every(C.valid)&&Math.max(...sds)>0&&(Math.min(...sds)===0||Math.max(...sds)>=2*Math.min(...sds));
 return {n,mean,mae,rmse,pos,neg,zero,absMed,min,max,largest,bands,curvature,change};
}
function residual(points,axis,unit,yMedian,r2){
 const d=residualData(points,axis);if(!d.n)return paragraph('Sin residuos','No existe un ajuste válido para esta selección.');
 const bias=d.rmse===0?'La recta reproduce exactamente las observaciones dentro de la precisión numérica.':Math.abs(d.mean)<=.01*d.rmse?'El sesgo promedio es pequeño respecto al RMSE; errores de signos opuestos pueden compensarse.':d.mean>0?'Predomina una subestimación en promedio (sesgo positivo).':'Predomina una sobreestimación en promedio (sesgo negativo).';
 const largest=d.largest,ratio=C.valid(yMedian)&&yMedian!==0?100*d.rmse/Math.abs(yMedian):NaN;
 let h=paragraph('Lectura de la gráfica','Por encima de cero: valor observado mayor al estimado ('+d.pos+'; '+pct(d.pos,d.n)+'). Por debajo: sobreestimaciones ('+d.neg+'; '+pct(d.neg,d.n)+'). '+d.zero+' errores prácticamente nulos. Residuo medio = '+fmt(d.mean)+' '+unit+'. '+bias)+
 paragraph('Magnitud del error','MAE = '+fmt(d.mae)+'; mediana del error absoluto = '+fmt(d.absMed)+'; RMSE = '+fmt(d.rmse)+' '+unit+'. '+(C.valid(ratio)?'El RMSE equivale al '+fmt(ratio,1)+'% de la magnitud de la mediana observada (comparación de escala, no porcentaje de aciertos). ':'')+'Los residuos se extienden de '+fmt(d.min)+' a '+fmt(d.max)+' '+unit+'. Mayor error absoluto: '+fmt(Math.abs(largest.e))+' '+unit+(largest.id?' (ID '+largest.id+')':'')+'.');
 if(d.bands.length){
  h+='<div class="tablebox"><table><thead><tr><th>Tramo de '+(axis==='pred'?'estimación':'X')+'</th><th>n</th><th>Residuo medio</th><th>MAE</th><th>DE residual</th></tr></thead><tbody>'+d.bands.map((g,i)=>'<tr><td>'+['Bajo','Medio','Alto'][i]+'</td><td>'+g.n+'</td><td>'+fmt(g.bias)+'</td><td>'+fmt(g.mae)+'</td><td>'+fmt(g.sd)+'</td></tr>').join('')+'</tbody></table></div>';
  h+=paragraph('Patrones', (d.curvature?'Las medias de residuos por terciles alternan de signo con magnitud apreciable: revisa posible curvatura.':'No aparece la señal simple de curvatura por terciles; revisa la nube visualmente.')+' '+(d.change?'La DE residual cambia al menos al doble entre tramos (o uno tiene DE cero): posible dispersión no constante o influencia de extremos.':'La DE residual no alcanza el umbral orientativo de diferencia de dos veces entre tramos.')+' Estas señales exploratorias no son pruebas formales.');
 }else h+=paragraph('Patrones','Muestra o variación del eje insuficiente para comparar tres tramos; no concluyas que hay homocedasticidad ni linealidad.');
 return h+paragraph('Recomendación',C.valid(r2)&&r2<.3?(r2<0?'La recta evaluada es peor que usar la media observada. ':'La recta explica poco de la variación de Y. ')+'Evita basar la compra solamente en la recta; compara terrenos semejantes y revisa la validación.':'Contrasta el RMSE y el MAE con tu tolerancia de error y valida en datos no utilizados para ajustar. Una recta de costo mínimo no asegura predicciones precisas.');
}
root.TerrainInsights={fmt,esc,paragraph,direction,shape,box,groups,residual,residualData};
})(typeof globalThis==='object'?globalThis:this);
