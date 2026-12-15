/* Offline MathML: complete formulas, no external math renderer required. */
(function(root){
'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=s=>'<mtext>'+esc(s)+'</mtext>', row=(...a)=>'<mrow>'+a.join('')+'</mrow>', frac=(a,b)=>'<mfrac>'+row(a)+row(b)+'</mfrac>', sqrt=a=>'<msqrt>'+row(a)+'</msqrt>', pow=(a,b)=>'<msup>'+row(a)+t(b)+'</msup>';
const sub=(a,b)=>'<msub>'+t(a)+row(b)+'</msub>';
const sum=(a,upper='n',idx='i')=>row('<munderover><mo>∑</mo>'+t(idx+' = 1')+t(upper)+'</munderover>',t(' '),a);
const centered=(v='x',p=2)=>pow(t(v==='x'?'(xᵢ − x̄)':'(yᵢ − ȳ)'),p);
const cross=sum(t('(xᵢ − x̄)(yᵢ − ȳ)')),xx=sum(centered()),yy=sum(centered('y')),err=sum(pow(t('(yᵢ − ŷᵢ)'),2));
const math=(...a)=>'<div class="math-line"><math xmlns="http://www.w3.org/1998/Math/MathML" display="block">'+row(...a)+'</math></div>';
const eq=(name,a)=>math(t(name+' = '),a), word=s=>'<p class="math-note">'+esc(s)+'</p>';
const variance=(s=true,grouped=false)=>frac(grouped?sum(row(t('fᵢ '),pow(t('(mᵢ − x̄g)'),2)),'k'):xx,t(s?(grouped?'N − 1':'n − 1'):(grouped?'N':'n')));
const cv=(s=true,grouped=false)=>row(frac(t(s?(grouped?'sᵍ':'s'):(grouped?'σᵍ':'σ')),t(grouped?'|x̄g|':'|x̄|')),t(' × 100 %'));
const p7=math(t('h = (n − 1)p,  j = ⌊h⌋,  γ = h − j'))+eq('P₁₀₀ₚ',t('x₍ⱼ₎ + γ(x₍ⱼ₊₁₎ − x₍ⱼ₎)'))+word('Datos ordenados, índices desde 0; p entre 0 y 1. Si j = n − 1, usar el último valor.');
const p6=eq('r',frac(t('k(n + 1)'),t('100')))+math(t('j = ⌊r⌋;  γ = r − j'))+eq('Pₖ',t('x₍ⱼ₎ + γ(x₍ⱼ₊₁₎ − x₍ⱼ₎)'))+word('Formulario: posiciones desde 1, k = porcentaje. Si r ≤ 1 o r ≥ n, usar el extremo observado. Esta alternativa corresponde al tipo 6 de R.');
const rawCross=row(sum(t('xᵢyᵢ')),t(' − '),frac(row(sum(t('xᵢ')),t(' · '),sum(t('yᵢ'))),t('n')));
const rawXX=row(sum(pow(t('xᵢ'),2)),t(' − '),frac(pow(sum(t('xᵢ')),2),t('n')));
const rawYY=row(sum(pow(t('yᵢ'),2)),t(' − '),frac(pow(sum(t('yᵢ')),2),t('n')));
const gmoment=r=>frac(sum(row(t('fᵢ '),pow(t('(mᵢ − x̄g)'),r)),'k'),t('N'));
const gshape=(r,s)=>frac(sum(row(t('fᵢ '),pow(t('(mᵢ − x̄g)'),r)),'k'),row(t('N · '),pow(t(s?'sᵍ':'σᵍ'),r)));
const gquant=(name,p)=>eq(name,row(t('L + '),frac(t(p+'N − Fₐ'),t('f')),t(' · h')))+word('L: límite inferior de la clase; Fₐ: acumulada anterior; f: frecuencia de la clase; h: amplitud.');
const modes=word('La moda es el valor o los valores con mayor frecuencia. Si todas las frecuencias son 1, no hay moda informativa.');
const both=(sample,fn)=>sample===true?fn(true):sample===false?fn(false):fn(true)+fn(false);
const formulas={
 n:()=>math(t('n = número de observaciones válidas')),
 min:()=>eq('Mín',t('mín(x₁, …, xₙ)')),
 max:()=>eq('Máx',t('máx(x₁, …, xₙ)')),
 mean:()=>eq('x̄',frac(sum(t('xᵢ')),t('n'))),
 median:()=>math(t('Me = P₅₀'))+eq('Me (n impar)',sub('x',frac(t('n + 1'),t('2'))))+eq('Me (n par)',frac(row(sub('x',frac(t('n'),t('2'))),t(' + '),sub('x',row(frac(t('n'),t('2')),t(' + 1')))),t('2')))+word('En las expresiones de mediana, posiciones ordenadas desde 1.'),
 mode:()=>math(t('Mo = valor de x con mayor f(x)'))+modes,
 geo:()=>eq('G', '<mroot>'+row('<munderover><mo>∏</mo>'+t('i = 1')+t('n')+'</munderover>',t('xᵢ'))+t('n')+'</mroot>')+eq('G',row(t('exp('),frac(sum(t('ln(xᵢ)')),t('n')),t(')'))),
 harm:()=>eq('H',frac(t('n'),sum(frac(t('1'),t('xᵢ'))))),
 weighted:()=>eq('x̄w',frac(sum(t('wᵢxᵢ')),sum(t('wᵢ')))),
 range:()=>eq('R',t('máx(x) − mín(x)')),
 variance:s=>both(s,v=>eq(v?'s² (muestral)':'σ² (poblacional)',variance(v))),
 sd:s=>both(s,v=>eq(v?'s (muestral)':'σ (poblacional)',sqrt(variance(v)))),
 dm:()=>eq('DM',frac(sum(t('|xᵢ − x̄|')),t('n'))),
 cv:s=>both(s,v=>eq(v?'CV muestral':'CV poblacional',cv(v))),
 iqr:()=>eq('RIC',t('Q₃ − Q₁')),
 rsi:()=>eq('RSI',frac(t('Q₃ − Q₁'),t('2'))),
 q1:()=>math(t('Q₁ = P₂₅; p = 0,25'))+p7,
 q2:()=>math(t('Q₂ = P₅₀ = Me; p = 0,50'))+p7,
 q3:()=>math(t('Q₃ = P₇₅; p = 0,75'))+p7,
 percentile:()=>p7,
 percentile_sheet:()=>p6,
 q1_sheet:()=>math(t('Q₁ = P₂₅'))+p6,
 q3_sheet:()=>math(t('Q₃ = P₇₅'))+p6,
 decile:()=>math(t('Dₖ = P₁₀ₖ;  p = k/10,  k = 1,…,9'))+p7,
 lo:()=>eq('LI',t('Q₁ − 1,5(Q₃ − Q₁)')),
 hi:()=>eq('LS',t('Q₃ + 1,5(Q₃ − Q₁)')),
 out:()=>math(t('xᵢ < Q₁ − 1,5(Q₃ − Q₁)  o  xᵢ > Q₃ + 1,5(Q₃ − Q₁)')),
 sk1:s=>both(s,v=>eq('As₁',frac(t('x̄ − Mo'),t(v?'s':'σ')))),
 sk2:s=>both(s,v=>eq('As₂',frac(t('3(x̄ − Me)'),t(v?'s':'σ')))),
 moment:()=>eq('mᵣ',frac(sum(centered('x','r')),t('n'))),
 skew:s=>both(s,v=>eq('g₁',frac(sum(centered('x',3)),row(t('n · '),pow(t(v?'s':'σ'),3)))))+word('Momento empírico estandarizado según la convención seleccionada; no es el estimador corregido de Fisher.'),
 kurt:s=>both(s,v=>eq('β₂',frac(sum(centered('x',4)),row(t('n · '),pow(t(v?'s':'σ'),4)))))+word('Curtosis clásica: referencia 3. Convención de momentos empíricos del laboratorio.'),
 excess:()=>eq('K = g₂',t('β₂ − 3')),
 cov:s=>both(s,v=>eq(v?'Cov muestral(X,Y)':'Cov poblacional(X,Y)',frac(cross,t(v?'n − 1':'n')))+eq(v?'Cov muestral(X,Y)':'Cov poblacional(X,Y)',frac(rawCross,t(v?'n − 1':'n')))),
 r:()=>eq('r',frac(cross,sqrt(row(xx,t(' · '),yy))))+eq('r',frac(rawCross,sqrt(row(t('('),rawXX,t(') · ('),rawYY,t(')'))))),
 b:()=>eq('θ₁ = β̂₁',frac(cross,xx))+eq('β̂₁',frac(rawCross,rawXX)),
 slope2:()=>eq('b',frac(t('y₂ − y₁'),t('x₂ − x₁')))+word('Dos puntos con X distinta definen una recta; no necesariamente la recta de mínimos cuadrados de toda la muestra.'),
 means:()=>math(t('x̄ = '),frac(sum(t('xᵢ')),t('n')),t(' ,  ȳ = '),frac(sum(t('yᵢ')),t('n'))),
 a:()=>eq('θ₀ = β̂₀',t('ȳ − θ₁x̄'))+formulas.means(),
 equation:()=>eq('ŷᵢ',t('θ₀ + θ₁xᵢ')),
 r2:()=>eq('R²',row(t('1 − '),frac(err,yy)))+math(t('R² = '),frac(sum(pow(t('(ŷᵢ − ȳ)'),2)),yy))+word('La segunda identidad y R² = r² solo valen para el ajuste de mínimos cuadrados simple con intercepto, sobre los mismos datos y Y con variación.'),
 emc:()=>eq('EMC',frac(err,t('n')))+eq('EMC',frac(sum(pow(t('(yᵢ − θ₀ − θ₁xᵢ)'),2)),t('n'))),
 rmse:()=>eq('RMSE',sqrt(frac(err,t('n')))),
 cost:()=>eq('J(θ₀, θ₁)',frac(sum(pow(t('(yᵢ − θ₀ − θ₁xᵢ)'),2)),t('2n')))+word('J = EMC/2. Ambos se minimizan con los mismos parámetros.'),
 residual:()=>eq('eᵢ',t('yᵢ − (θ₀ + θ₁xᵢ)'))+math(sum(t('eᵢ')),t(' = 0'))+word('La suma de residuos es cero (salvo redondeo) en el óptimo de mínimos cuadrados con intercepto, no para cualquier ajuste manual.'),
 mae:()=>eq('MAE',frac(sum(t('|yᵢ − ŷᵢ|')),t('n'))),
 prediction:()=>eq('ŷ(x*)',t('θ₀ + θ₁x*')),
 sturges:()=>eq('k',t('⌈1 + 3,322 log₁₀(n)⌉'))+eq('h',frac(t('R'),t('k')))+eq('h',t('Lₛ − Lᵢ'))+word('Sturges es una sugerencia: k = techo(1 + log₂ n). Con rango cero se usa una sola clase.'),
 gmark:()=>eq('mᵢ',frac(t('Lᵢ + Uᵢ'),t('2'))),
 gfreq:()=>math(t('N = '),sum(t('fᵢ'),'k'),t(' ,  Fᵢ = '),sum(t('fⱼ'),'i','j'))+math(t('hᵢ = '),frac(t('fᵢ'),t('N')),t(' ,  Hᵢ = '),frac(t('Fᵢ'),t('N')))+word('f: absoluta, F: acumulada; h y H son relativas (multiplicar por 100 para porcentajes). k: cantidad de clases.'),
 gmean:()=>eq('x̄g',frac(sum(t('fᵢmᵢ'),'k'),sum(t('fᵢ'),'k'))),
 gmedian:()=>gquant('Me','0,50'),
 gq1:()=>gquant('Q₁','0,25'),
 gq3:()=>gquant('Q₃','0,75'),
 gpercentile:()=>gquant('P₁₀₀ₚ','p'),
 gmode:()=>eq('Mo',row(t('L + '),frac(t('fₘ − fₐ'),t('(fₘ − fₐ) + (fₘ − fₛ)')),t(' · h')))+word('fₘ: frecuencia modal; fₐ y fₛ: anterior y siguiente. Válido con amplitudes iguales y clase modal única.'),
 gvariance:s=>both(s,v=>eq(v?'sᵍ²':'σᵍ²',variance(v,true))),
 gsd:s=>both(s,v=>eq(v?'sᵍ':'σᵍ',sqrt(variance(v,true)))),
 gcv:s=>both(s,v=>eq('CV agrupado',cv(v,true))),
 gmoment:()=>eq('mᵣ',gmoment('r')),
 gskew:s=>both(s,v=>eq('g₁',gshape(3,v))),
 gkurt:s=>both(s,v=>eq('β₂',gshape(4,v))),
 gexcess:s=>both(s,v=>eq('K',row(gshape(4,v),t(' − 3'))))
};
const names={sturges:'Número de clases y amplitud (Sturges)',moment:'Momento central',gmoment:'Momento central agrupado',gskew:'Sesgo agrupado',gkurt:'Curtosis clásica agrupada',gexcess:'Exceso de curtosis agrupado',percentile_sheet:'Percentil según el formulario',q1_sheet:'Q1 según el formulario',q3_sheet:'Q3 según el formulario',slope2:'Pendiente entre dos puntos',gmark:'Marca de clase',gfreq:'Frecuencias absolutas y relativas',gmean:'Media agrupada',gmedian:'Mediana agrupada',gq1:'Primer cuartil agrupado',gq3:'Tercer cuartil agrupado',gpercentile:'Percentil agrupado',gmode:'Moda agrupada',gvariance:'Varianza agrupada',gsd:'Desviación estándar agrupada',gcv:'CV agrupado',cost:'Función de costo',mae:'Error absoluto medio'};
function formula(key,sample){return formulas[key]?.(sample)||'';}
function sheet(keys,sample){return '<div class="math-sheet">'+keys.map(key=>'<article class="math-item '+(['r','b','cov','r2','emc','rmse','cost','out','gmode','percentile','q1','q2','q3','decile'].includes(key)?'math-wide':'')+'"><h4>'+esc(names[key]||root.LabGuide?.G[key]?.[0]||key)+'</h4>'+formula(key,sample)+'</article>').join('')+'</div>'}
root.LabMath={formula,sheet,names,numberFraction:(label,num,den,result)=>math(t(label+' = '),frac(t(num),t(den)),t(' = '+result)),numberRootFraction:(label,num,den,result)=>math(t(label+' = '),sqrt(frac(t(num),t(den))),t(' = '+result))};
})(typeof globalThis==='object'?globalThis:this);
