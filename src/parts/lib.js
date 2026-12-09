function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();while(v===0)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function valueNoise(w,h,seed,scale,oct){
  const out=new Float32Array(w*h);let amp=1,tot=0;
  for(let o=0;o<oct;o++){
    const r=mulberry32(seed+o*977),s=scale/(1<<o);
    const gw=Math.ceil(w/s)+2,gh=Math.ceil(h/s)+2,g=new Float32Array(gw*gh);
    for(let i=0;i<g.length;i++)g[i]=r();
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const fx=x/s,fy=y/s,ix=Math.floor(fx),iy=Math.floor(fy);
      let tx=fx-ix,ty=fy-iy;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
      const a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];
      out[y*w+x]+=amp*((a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty);
    }
    tot+=amp;amp/=2;
  }
  let mn=1e9,mx=-1e9;
  for(let i=0;i<out.length;i++){out[i]/=tot;if(out[i]<mn)mn=out[i];if(out[i]>mx)mx=out[i];}
  for(let i=0;i<out.length;i++)out[i]=(out[i]-mn)/(mx-mn||1);
  return out;
}
function quantile(arr,q){const s=Float32Array.from(arr).sort();return s[Math.min(s.length-1,Math.floor(q*s.length))];}
function erf(x){const s=Math.sign(x);x=Math.abs(x);const t=1/(1+0.3275911*x);
  const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y;}
function normCdf(z){return 0.5*(1+erf(z/Math.SQRT2));}
function median(a){const s=a.slice().sort((p,q)=>p-q),m=s.length;return m%2?s[(m-1)/2]:(s[m/2-1]+s[m/2])/2;}
function mannKendall(y){
  const n=y.length;let S=0;const slopes=[];
  for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){S+=Math.sign(y[j]-y[i]);slopes.push((y[j]-y[i])/(j-i));}
  const counts={};y.forEach(v=>{counts[v]=(counts[v]||0)+1;});
  let tie=0;for(const k in counts){const t=counts[k];if(t>1)tie+=t*(t-1)*(2*t+5);}
  const varS=(n*(n-1)*(2*n+5)-tie)/18;
  const z=S>0?(S-1)/Math.sqrt(varS):S<0?(S+1)/Math.sqrt(varS):0;
  const p=2*(1-normCdf(Math.abs(z)));
  const sen=median(slopes);
  const intercept=median(y.map((v,i)=>v-sen*i));
  return {S,z,p,sen,intercept};
}
function linreg(xs,ys){
  const n=xs.length;let mx=0,my=0;for(let i=0;i<n;i++){mx+=xs[i];my+=ys[i];}mx/=n;my/=n;
  let sxx=0,sxy=0,syy=0;for(let i=0;i<n;i++){const dx=xs[i]-mx,dy=ys[i]-my;sxx+=dx*dx;sxy+=dx*dy;syy+=dy*dy;}
  const slope=sxy/(sxx||1),r=sxy/Math.sqrt((sxx*syy)||1);
  return {slope,intercept:my-slope*mx,r,r2:r*r};
}
function idw(mons,x,y,power){
  let num=0,den=0;
  for(const m of mons){const d2=(m.x-x)*(m.x-x)+(m.y-y)*(m.y-y);if(d2<1e-9)return m.v;const w=1/Math.pow(d2,power/2);num+=w*m.v;den+=w;}
  return num/den;
}
function hex2rgb(h){const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255];}
function makeRamp(hexes){const st=hexes.map(hex2rgb);return function(t){t=clamp(t,0,1);const f=t*(st.length-1),i=Math.min(st.length-2,Math.floor(f)),u=f-i,a=st[i],b=st[i+1];
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];};}
