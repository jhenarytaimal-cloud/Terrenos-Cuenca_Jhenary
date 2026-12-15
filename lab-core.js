/* Statistical calculations for the laboratory. Pure, independently testable. */
(function(root){
'use strict';
const valid=v=>typeof v==='number'&&Number.isFinite(v),sum=a=>a.reduce((s,x)=>s+x,0),avg=a=>a.length?sum(a)/a.length:NaN;
function quantile(a,p,method='type7'){if(!a.length||p<0||p>1)return NaN;const h=method==='type6'?Math.max(0,Math.min(a.length-1,(a.length+1)*p-1)):(a.length-1)*p,i=Math.floor(h);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(h-i)}
function stats(values,weights=null,sample=true,quantileMethod="type7"){
 const a=values.filter(valid).sort((a,b)=>a-b),n=a.length,mean=avg(a),ss=sum(a.map(x=>(x-mean)**2)),vp=n?ss/n:NaN,vs=n>1?ss/(n-1):NaN,variance=sample?vs:vp,sd=Math.sqrt(variance),q1=quantile(a,.25,quantileMethod),median=quantile(a,.5,quantileMethod),q3=quantile(a,.75,quantileMethod),iqr=q3-q1,lo=q1-1.5*iqr,hi=q3+1.5*iqr,inside=a.filter(x=>x>=lo&&x<=hi),out=a.filter(x=>x<lo||x>hi),freq=new Map;
 a.forEach(x=>freq.set(x,(freq.get(x)||0)+1));const maxf=Math.max(0,...freq.values()),modes=maxf>1?[...freq].filter(([,f])=>f===maxf).map(([x])=>x):[],mode=modes.length===1?modes[0]:NaN;
 const positive=n>0&&a.every(x=>x>0),pairs=weights?values.map((x,i)=>[x,weights[i]]).filter(([x,w])=>valid(x)&&valid(w)&&w>=0):[],sw=sum(pairs.map(p=>p[1])),swx=sum(pairs.map(([x,w])=>x*w));
 // Course convention uses s for standardizing empirical central moments; population toggle uses sigma.
 const m3=avg(a.map(x=>(x-mean)**3)),m4=avg(a.map(x=>(x-mean)**4)),skew=sd>0?m3/sd**3:NaN,kurt=sd>0?m4/sd**4:NaN;
 return {a,n,missing:values.length-n,sum:sum(a),mean,median,modes,mode,maxf,geo:positive?Math.exp(avg(a.map(Math.log))):NaN,harm:positive?n/sum(a.map(x=>1/x)):NaN,weighted:sw>0?swx/sw:NaN,sw,swx,min:a[0]??NaN,max:a[n-1]??NaN,range:n?a[n-1]-a[0]:NaN,ss,variance,vs,vp,sd,dm:avg(a.map(x=>Math.abs(x-mean))),cv:valid(mean)&&mean!==0&&valid(sd)?100*sd/Math.abs(mean):NaN,q1,q2:median,q3,iqr,rsi:iqr/2,lo,hi,whiskerLo:inside[0]??NaN,whiskerHi:inside[inside.length-1]??NaN,out,sk1:sd>0?(mean-mode)/sd:NaN,sk2:sd>0?3*(mean-median)/sd:NaN,m3,m4,skew,kurt,excess:kurt-3,sample};
}
function regression(pairs){
 const rows=pairs.filter(p=>valid(p[0])&&valid(p[1])),n=rows.length,xm=avg(rows.map(p=>p[0])),ym=avg(rows.map(p=>p[1])),xx=sum(rows.map(p=>(p[0]-xm)**2)),yy=sum(rows.map(p=>(p[1]-ym)**2)),xy=sum(rows.map(p=>(p[0]-xm)*(p[1]-ym))),b=n>=2&&xx>0?xy/xx:NaN,a=ym-b*xm;
 const points=rows.map(([x,y])=>({x,y,pred:a+b*x,e:y-a-b*x})),sse=valid(b)?sum(points.map(p=>p.e**2)):NaN,emc=n?sse/n:NaN;
 return {n,xm,ym,xx,yy,xy,cov:n>1?xy/(n-1):NaN,r:xx>0&&yy>0?xy/Math.sqrt(xx*yy):NaN,b,a,sse,r2:yy>0&&valid(sse)?1-sse/yy:NaN,emc,rmse:Math.sqrt(emc),points,xmin:n?Math.min(...rows.map(p=>p[0])):NaN,xmax:n?Math.max(...rows.map(p=>p[0])):NaN};
}
function frequencies(values,mode='count',amount=8){
 const a=values.filter(valid),n=a.length;if(!n)return [];
 let lo=Math.min(...a),hi=Math.max(...a),range=hi-lo,constant=range===0,k,h;
 if(constant){k=1;h=mode==='width'&&amount>0?amount:Math.max(1,Math.abs(lo)*.01);lo-=h/2}
 else if(mode==='width'){if(!(valid(amount)&&amount>0))throw Error('La amplitud debe ser positiva.');h=amount;k=Math.ceil(range/h);if(k>100)throw Error('Usa una amplitud que produzca como máximo 100 clases.')}
 else{k=mode==='sturges'?Math.min(100,Math.ceil(1+Math.log2(n))):Math.max(1,Math.min(100,Math.round(amount)||8));h=range/k}
 const bins=Array.from({length:k},(_,i)=>({lo:lo+i*h,hi:lo+(i+1)*h,f:0}));a.forEach(x=>{let i=Math.min(k-1,Math.max(0,Math.floor((x-lo)/h)));bins[i].f++});
 return classes(bins);
}
function classes(bins){const n=sum(bins.map(b=>b.f));let F=0;return bins.map((b,i)=>{let prev=F;F+=b.f;return {...b,i,m:(b.lo+b.hi)/2,h:b.hi-b.lo,prev,F,fr:n?b.f/n:NaN,Fr:n?F/n:NaN}})}
function grouped(bins,sample=true,p=.9){
 const n=sum(bins.map(b=>b.f)),sumfm=sum(bins.map(b=>b.f*b.m)),mean=n?sumfm/n:NaN,ss=sum(bins.map(b=>b.f*(b.m-mean)**2)),varian=n>(sample?1:0)?ss/(n-(sample?1:0)):NaN,sd=Math.sqrt(varian);
 const at=q=>{if(!n)return {value:NaN};const t=q*n,b=bins.find(b=>b.f>0&&b.F>=t);return b?{value:b.lo+(t-b.prev)/b.f*b.h,bin:b,t}:{value:NaN}};
 const max=Math.max(0,...bins.map(b=>b.f)),modal=bins.filter(b=>b.f===max&&max>0),equal=bins.every(b=>Math.abs(b.h-bins[0].h)<=1e-9*Math.max(1,b.h)),b=modal.length===1?modal[0]:null,d1=b?b.f-(bins[b.i-1]?.f??0):NaN,d2=b?b.f-(bins[b.i+1]?.f??0):NaN;
 // With unequal class widths frequency density is needed; interpolation is deliberately not computed.
 const mode=b&&equal&&d1+d2>0?b.lo+d1/(d1+d2)*b.h:NaN;
 const m3=n?sum(bins.map(b=>b.f*(b.m-mean)**3))/n:NaN,m4=n?sum(bins.map(b=>b.f*(b.m-mean)**4))/n:NaN,skew=sd>0?m3/sd**3:NaN,kurt=sd>0?m4/sd**4:NaN;
 return {n,sumfm,mean,ss,variance:varian,sd,m3,m4,skew,kurt,excess:kurt-3,cv:valid(mean)&&mean!==0&&valid(sd)?100*sd/Math.abs(mean):NaN,median:at(.5),q1:at(.25),q3:at(.75),percentile:at(p),modal,mode,d1,d2,equal};
}
function parseNumbers(s){return s.split(/[\s;,]+/).filter(Boolean).map(v=>/^(NA|N\/A|null|no_disp)$/i.test(v)?null:Number(v));}
function parseRows(s,size){return s.trim().split(/\n/).filter(l=>l.trim()).map((l,i)=>{const raw=l.trim().split(/[\s;,]+/);if(raw.length!==size)throw Error('Fila '+(i+1)+': deben existir '+size+' columnas.');const p=raw.map(v=>/^(NA|N\/A|null)$/i.test(v)?null:Number(v));if(p.some(v=>v!==null&&!valid(v)))throw Error('Fila '+(i+1)+': número no válido. Usa punto decimal.');return p})}
root.LabCore={valid,sum,avg,quantile,stats,regression,frequencies,classes,grouped,parseNumbers,parseRows};
})(typeof globalThis==='object'?globalThis:this);
