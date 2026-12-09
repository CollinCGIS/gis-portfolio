(function(){
'use strict';
const $=id=>document.getElementById(id);

/* Finished maps: add {src, alt, caption} per project id and republish. */
const MAPS=window.MAPS_DATA||{};

const HEAT=['#f8efcf','#f5c06a','#e8722f','#b3261e','#5a0f16'];
const TERRAIN=['#e3ebd8','#bcd1a8','#93b58a','#6f9570','#4c6f5c'];
const PMC=['#f4ecf3','#dcaed0','#b45fa3','#7b2c6d','#3f1239'];
const INCC=['#e6f2ef','#abd7ce','#62b5a8','#228c7e','#0c514a'];
const BI=[['#e8e8e8','#ace4e4','#5ac8c8'],['#dfb0d6','#a5add3','#5698b9'],['#be64ac','#8c62aa','#3b4994']];
const INK=[14,29,26];

const PROJECTS=[
 {id:'heat',title:'Urban Heat Island Analysis',q:'Which neighborhoods run hottest on a summer afternoon, and how much of that follows pavement?',
  tags:'Raster analysis · Zonal statistics · Regression',
  sheet:[['Imagery','Landsat 8/9 Collection 2 Level 2, surface temperature band'],['Land cover','NLCD land cover and percent impervious'],['Boundaries','Census TIGER/Line tracts'],['Suggested CRS','EPSG:5070 (NAD83 / Conus Albers)'],['Tools','QGIS or ArcGIS Pro, Python (pandas, seaborn)']],
  links:[['USGS EarthExplorer','https://earthexplorer.usgs.gov/'],['MRLC (NLCD)','https://www.mrlc.gov/'],['Census TIGER/Line','https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html']],
  steps:['Choose a mid-size city and a clear summer Landsat scene with under 10% cloud.','Clip the Level 2 surface temperature band to the study area and convert Kelvin to °F.','Clip NLCD land cover and impervious surface to the same extent and resample to match.','Run zonal statistics for mean temperature by land cover class and by census tract.','Plot percent impervious against mean temperature per tract and fit a line.','Map temperature by tract and as a continuous raster with a sequential ramp.']},
 {id:'water',title:'Watershed Water Quality Trends',q:'Is nutrient pollution rising or falling at each monitoring station, and is the change statistically real?',
  tags:'Time series · Mann-Kendall test · Data cleaning',
  sheet:[['Monitoring data','USGS/EPA Water Quality Portal station results'],['Watershed','NHDPlus HUC boundaries, StreamStats delineation'],['Context','EPA WATERS GeoViewer impaired waters'],['Suggested CRS','EPSG:4326 for station import, local UTM for distances'],['Tools','QGIS, Python (pandas, pymannkendall)']],
  links:[['Water Quality Portal','https://www.waterqualitydata.us/'],['StreamStats','https://streamstats.usgs.gov/ss/'],['NHDPlus products','https://www.usgs.gov/national-hydrography/access-national-hydrography-products'],['EPA WATERS GeoViewer','https://www.epa.gov/waterdata/waters-geoviewer']],
  steps:['Pick a watershed with 10+ years of data and several stations.','Query the Water Quality Portal for one parameter and export CSV.','Standardize units, flag non-detects and remove duplicate records.','Import stations as points and clip them to the watershed boundary.','Run a Mann-Kendall test and Sen slope for each station.','Symbolize stations by trend direction and significance, then overlay NLCD land use.']},
 {id:'fire',title:'Wildfire Risk and Burn History',q:'Where do slope, aspect and fuel combine into the highest fire risk, and does the burn record agree?',
  tags:'Weighted overlay · Terrain analysis · Validation',
  sheet:[['Burn history','MTBS perimeters and severity, 1984 to present'],['Fuels','LANDFIRE fuel models and canopy cover'],['Terrain','USGS 3DEP elevation, derived slope and aspect'],['Suggested CRS','EPSG:5070 or the local UTM zone'],['Tools','QGIS or ArcGIS Pro, optional Python for batch reclassification']],
  links:[['MTBS','https://www.mtbs.gov/'],['NIFC Open Data','https://data-nifc.opendata.arcgis.com/'],['LANDFIRE','https://landfire.gov/'],['USGS National Map downloader','https://apps.nationalmap.gov/downloader/']],
  steps:['Choose a fire-prone region with a decade or more of MTBS perimeters.','Derive slope and aspect rasters from a 30 m DEM.','Clip LANDFIRE fuel data and reclassify slope, aspect and fuel to a shared 1 to 5 scale.','Combine the layers with weights taken from fire science literature, and cite them.','Overlay the burn perimeters on the composite and measure how much burned area falls in the top risk class.','Write up where the model misses and why.']},
 {id:'coast',title:'Coastal Erosion and Sea Level Rise',q:'Which parts of the coast are most exposed as water rises, and how many structures sit in the path?',
  tags:'DEM analysis · Scenario modeling · Change detection',
  sheet:[['Elevation','NOAA Digital Coast lidar-derived DEM'],['Shorelines','Historical shoreline vectors for change rate'],['Scenarios','NOAA Sea Level Rise Viewer layers, 0 to 10 ft'],['Suggested CRS','Local UTM zone or state plane, vertical in NAVD88'],['Tools','QGIS (raster calculator), DSAS if using ArcGIS, Python (rasterio)']],
  links:[['NOAA Digital Coast','https://coast.noaa.gov/digitalcoast/'],['NOAA Sea Level Rise Viewer','https://coast.noaa.gov/slr/'],['USGS National Map downloader','https://apps.nationalmap.gov/downloader/']],
  steps:['Download a coastal DEM and confirm its vertical datum.','Classify cells at or below each scenario height (1, 3, 6 ft).','Keep only water that connects to the ocean, so isolated low spots are not counted.','Join county building footprints and count structures inside each scenario.','Optionally compute shoreline change rates along transects from historical shorelines.','Present the scenarios as side by side small multiples.']},
 {id:'air',title:'Air Quality and Environmental Justice',q:'Who lives where the air is worst, and how sure can we be with so few monitors?',
  tags:'Spatial interpolation · Spatial joins · Bivariate mapping',
  sheet:[['Air quality','EPA AirData monitor readings (PM2.5, ozone)'],['Screening data','EJScreen archive (EPA removed it from its own site)'],['Demographics','Census ACS at block group level'],['Suggested CRS','EPSG:5070 or the local UTM zone'],['Tools','QGIS (IDW, bivariate plugin), Python (pandas, scipy, cenpy)']],
  links:[['EPA AirData','https://www.epa.gov/outdoor-air-quality-data'],['EJScreen archive (Yale mirror)','https://energyhistory.yale.edu/ejscreen-mirror'],['Census data','https://data.census.gov/'],['Census TIGER/Line','https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html']],
  steps:['Pick a metro area with several EPA monitors and varied neighborhoods.','Download monitor data and ACS income and race tables for block groups.','Join demographics to boundaries on GEOID.','Interpolate monitor readings with IDW or kriging and summarize by block group.','Correlate exposure with income and compare the lowest and highest income groups.','Map exposure and income together, state results as correlation, and note monitor density limits.']}
];

/* ---------- shared helpers ---------- */
function paint(cv,W,H,fn){cv.width=W;cv.height=H;const g=cv.getContext('2d');const im=g.createImageData(W,H);
  for(let i=0;i<W*H;i++){const c=fn(i);im.data[4*i]=c[0];im.data[4*i+1]=c[1];im.data[4*i+2]=c[2];im.data[4*i+3]=255;}g.putImageData(im,0,0);}
function legendBar(stops,lo,hi,cap){return '<div><div class="legend"><span>'+lo+'</span><i style="background:linear-gradient(90deg,'+stops.join(',')+')"></i><span>'+hi+'</span></div><div class="legend-cap">'+cap+'</div></div>';}
function swatch(c,l){return '<span><b style="background:'+c+'"></b>'+l+'</span>';}
function cellAt(cv,e,W,H){const r=cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H);
  return (x>=0&&y>=0&&x<W&&y<H)?{x:x,y:y}:null;}
function hover(cv,W,H,out,fmt){
  out.textContent=out.dataset.idle;
  cv.addEventListener('pointermove',function(e){const c=cellAt(cv,e,W,H);out.textContent=c?fmt(c.x,c.y):out.dataset.idle;});
  cv.addEventListener('pointerleave',function(){out.textContent=out.dataset.idle;});
}
function frame(W,H,m,xd,yd,xt,yt,xlab,ylab,xf,yf){
  const sx=v=>m.l+(v-xd[0])/(xd[1]-xd[0])*(W-m.l-m.r);
  const sy=v=>H-m.b-(v-yd[0])/(yd[1]-yd[0])*(H-m.t-m.b);
  let s='';
  yt.forEach(v=>{s+='<line class="grid" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+sy(v)+'" y2="'+sy(v)+'"/><text class="tk" x="'+(m.l-6)+'" y="'+(sy(v)+3.5)+'" text-anchor="end">'+yf(v)+'</text>';});
  xt.forEach(v=>{s+='<line class="axis" x1="'+sx(v)+'" x2="'+sx(v)+'" y1="'+(H-m.b)+'" y2="'+(H-m.b+4)+'"/><text class="tk" x="'+sx(v)+'" y="'+(H-m.b+16)+'" text-anchor="middle">'+xf(v)+'</text>';});
  s+='<line class="axis" x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+(H-m.b)+'" y2="'+(H-m.b)+'"/>';
  s+='<text class="lab" x="'+((m.l+W-m.r)/2)+'" y="'+(H-3)+'" text-anchor="middle">'+xlab+'</text>';
  s+='<text class="lab" transform="translate(11 '+((m.t+H-m.b)/2)+') rotate(-90)" text-anchor="middle">'+ylab+'</text>';
  return {sx:sx,sy:sy,svg:s};
}

/* ---------- page shell ---------- */
function renderShell(){
  var ix=$('index');
  if(ix) ix.innerHTML=PROJECTS.map(function(p){
    return '<li><a href="#'+p.id+'"><span class="t">'+p.title+'</span><span class="m">'+p.tags+
      '</span><span class="pills"><span class="pill live"><i></i>Interactive</span></span></a></li>';
  }).join('');
  $('sheets').innerHTML=PROJECTS.map(function(p){
    return '<section class="sheet" id="'+p.id+'">'+
      '<div class="sheet-head"><div class="pills"><span class="pill live"><i></i>Interactive demo</span>'+
      '<span class="pill outline">Synthetic data</span></div>'+
      '<h2>'+p.title+'</h2><p class="q">'+p.q+'</p></div>'+
      '<div class="demo" id="demo-'+p.id+'"></div>'+
      '<details class="flow"><summary>How the real analysis runs</summary><div class="in"><ol>'+
      p.steps.map(function(s){return '<li>'+s+'</li>';}).join('')+'</ol></div></details></section>';
  }).join('');
}

/* ---------- 1. heat ---------- */
function initHeat(){
  const root=$('demo-heat'),W=72,H=48,N=W*H,ramp=makeRamp(HEAT);
  const n1=valueNoise(W,H,11,14,3),n2=valueNoise(W,H,23,9,3),n3=valueNoise(W,H,37,5,2);
  const imp=new Float32Array(N),can=new Float32Array(N),lst0=new Float32Array(N),lst=new Float32Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x,d=Math.hypot((x-W*0.42)/W,(y-H*0.5)/H)*2.2,core=Math.max(0,1-d);
    imp[i]=clamp(0.15+0.65*core+0.35*(n1[i]-0.5)+0.1*(n3[i]-0.5),0,1);
    can[i]=clamp(0.55*(1-imp[i])+0.35*(n2[i]-0.5)+0.1,0,1);
    lst0[i]=76+20*imp[i]-10*can[i]+3*(n3[i]-0.5);
  }
  let lo=1e9,hi=-1e9,sum0=0;for(let i=0;i<N;i++){if(lst0[i]<lo)lo=lst0[i];if(lst0[i]>hi)hi=lst0[i];sum0+=lst0[i];}
  const mean0=sum0/N,order=Array.from({length:N},(_,i)=>i).sort((a,b)=>imp[b]-imp[a]);
  root.innerHTML='<div class="demo-title"><h3>Demo: greening the hottest blocks</h3><span>Synthetic 72 × 48 raster</span></div>'+
  '<div class="demo-grid"><div class="demo-main"><canvas id="heat-cv" role="img" aria-label="Synthetic land surface temperature raster"></canvas>'+
  legendBar(HEAT,lo.toFixed(0)+' °F',hi.toFixed(0)+' °F','Land surface temperature, fixed to the baseline range')+
  '<p class="readout" id="heat-hover" data-idle="Hover the map to read a cell."></p></div>'+
  '<div class="demo-side"><div class="ctl"><label for="heat-pct">Add canopy to the most paved cells <output id="heat-pct-o" for="heat-pct">0%</output></label><input id="heat-pct" type="range" min="0" max="40" step="1" value="0"></div>'+
  '<dl class="stats"><div><dt>Mean temp</dt><dd id="heat-mean"></dd></div><div><dt>Change</dt><dd id="heat-delta"></dd></div><div><dt>Hottest cell</dt><dd id="heat-max"></dd></div><div><dt>Impervious vs temp</dt><dd id="heat-r2"></dd></div></dl>'+
  '<figure class="chart"><svg id="heat-sc" viewBox="0 0 360 240" role="img" aria-label="Scatter plot of percent impervious surface against land surface temperature"></svg><figcaption>Each dot is a raster cell (every 9th shown). Orange line: least squares fit on all cells.</figcaption></figure></div></div>'+
  '<p class="note">Assumption: canopy cools a converted cell by 5 to 10 °F, more where pavement is denser. Real values come from your own before and after imagery.</p>';
  const cv=$('heat-cv'),sl=$('heat-pct'),ho=$('heat-hover');
  function update(){
    const pct=+sl.value;$('heat-pct-o').textContent=pct+'%';
    const k=Math.round(N*pct/100);lst.set(lst0);
    for(let j=0;j<k;j++){const i=order[j];lst[i]=lst0[i]-(5+5*imp[i]);}
    paint(cv,W,H,i=>ramp((lst[i]-lo)/(hi-lo)));
    let s=0,mx=-1e9;for(let i=0;i<N;i++){s+=lst[i];if(lst[i]>mx)mx=lst[i];}
    const mean=s/N;
    $('heat-mean').textContent=mean.toFixed(1)+' °F';
    $('heat-delta').textContent=(mean-mean0>=0?'+':'−')+Math.abs(mean-mean0).toFixed(1)+' °F';
    $('heat-max').textContent=mx.toFixed(1)+' °F';
    const xs=Array.from(imp,v=>v*100),fit=linreg(xs,Array.from(lst));
    $('heat-r2').innerHTML=fit.r2.toFixed(2)+' <small>R²</small>';
    const f=frame(360,240,{l:46,r:10,t:10,b:36},[0,100],[lo-2,hi+2],[0,25,50,75,100],[Math.round(lo),Math.round((lo+hi)/2),Math.round(hi)],'Impervious surface (%)','Temperature (°F)',v=>v,v=>v);
    let pts='';for(let i=0;i<N;i+=9)pts+='<circle cx="'+f.sx(xs[i]).toFixed(1)+'" cy="'+f.sy(lst[i]).toFixed(1)+'" r="2.4" fill="var(--water)" fill-opacity="0.55"/>';
    $('heat-sc').innerHTML=f.svg+pts+'<line x1="'+f.sx(0)+'" y1="'+f.sy(fit.intercept)+'" x2="'+f.sx(100)+'" y2="'+f.sy(fit.intercept+fit.slope*100)+'" stroke="var(--heat)" stroke-width="2"/>';
  }
  sl.addEventListener('input',update);
  hover(cv,W,H,ho,(x,y)=>{const i=y*W+x;return 'Cell '+x+','+y+' · impervious '+Math.round(imp[i]*100)+'% · '+lst[i].toFixed(1)+' °F';});
  update();
}

/* ---------- 2. water ---------- */
function initWater(){
  const root=$('demo-water'),years=Array.from({length:15},(_,i)=>2010+i);
  const STN=[
    {name:'Headwaters, row crops',base:1,slope:0.035,noise:0.09,seed:3},
    {name:'Below treatment plant',base:1.3,slope:-0.03,noise:0.08,seed:5},
    {name:'Forested reach',base:0.55,slope:0.0,noise:0.12,seed:9},
    {name:'Suburban outfall',base:0.9,slope:0.012,noise:0.2,seed:14}];
  const PAR={tp:{label:'Total phosphorus',unit:'mg/L',mult:0.09,dec:3},no3:{label:'Nitrate',unit:'mg/L',mult:3.2,dec:2},tur:{label:'Turbidity',unit:'NTU',mult:12,dec:1}};
  function series(si,pk){const s=STN[si],p=PAR[pk],r=mulberry32(s.seed*101+pk.length*7+si);
    return years.map((yr,i)=>{const v=p.mult*s.base*(1+s.slope*i)*(1+s.noise*gauss(r));return Math.max(p.mult*0.05,+v.toFixed(p.dec+1));});}
  root.innerHTML='<div class="demo-title"><h3>Demo: is the trend real?</h3><span>15 annual medians, Mann-Kendall at α = 0.05</span></div>'+
  '<div class="demo-grid"><div class="demo-main"><figure class="chart"><svg id="water-ch" viewBox="0 0 420 270" role="img" aria-label="Annual median water quality values with Sen slope trend line"></svg>'+
  '<figcaption>Blue: annual median at the station. Orange dashed: Sen slope trend line.</figcaption></figure>'+
  '<p class="readout" id="water-hover" data-idle="Hover the chart to read a year."></p></div>'+
  '<div class="demo-side"><div class="ctl"><label for="water-stn">Station</label><select id="water-stn">'+STN.map((s,i)=>'<option value="'+i+'">'+s.name+'</option>').join('')+'</select></div>'+
  '<div class="ctl"><label for="water-par">Parameter</label><select id="water-par">'+Object.keys(PAR).map(k=>'<option value="'+k+'">'+PAR[k].label+' ('+PAR[k].unit+')</option>').join('')+'</select></div>'+
  '<label class="check"><input id="water-sen" type="checkbox" checked><span>Show Sen slope line</span></label>'+
  '<div><span class="pill" id="water-verdict"></span></div>'+
  '<dl class="stats"><div><dt>Sen slope</dt><dd id="water-slope"></dd></div><div><dt>p-value</dt><dd id="water-p"></dd></div><div><dt>Z statistic</dt><dd id="water-z"></dd></div><div><dt>Years of data</dt><dd>15</dd></div></dl></div></div>'+
  '<p class="note">Mann-Kendall tests whether values tend to rise or fall without assuming a straight line. Sen slope is the median of all pairwise slopes, so single outlier years barely move it.</p>';
  const svg=$('water-ch'),ho=$('water-hover');let cur=null;
  function update(){
    const si=+$('water-stn').value,pk=$('water-par').value,p=PAR[pk],y=series(si,pk),mk=mannKendall(y);
    const ymax=Math.max.apply(null,y)*1.2,f=frame(420,270,{l:52,r:12,t:12,b:38},[2010,2024],[0,ymax],[2010,2014,2018,2022],[0,ymax*0.25,ymax*0.5,ymax*0.75,ymax],'Year',p.label+' ('+p.unit+')',v=>v,v=>v.toFixed(p.dec>2?2:p.dec>1?1:0===p.dec?0:1));
    let path='',dots='';y.forEach((v,i)=>{path+=(i?'L':'M')+f.sx(years[i]).toFixed(1)+' '+f.sy(v).toFixed(1);dots+='<circle cx="'+f.sx(years[i]).toFixed(1)+'" cy="'+f.sy(v).toFixed(1)+'" r="3.4" fill="var(--water)"/>';});
    let sen='';if($('water-sen').checked){const a=mk.intercept,b=mk.sen;sen='<line x1="'+f.sx(2010)+'" y1="'+f.sy(a)+'" x2="'+f.sx(2024)+'" y2="'+f.sy(a+b*14)+'" stroke="var(--heat)" stroke-width="2" stroke-dasharray="6 4"/>';}
    svg.innerHTML=f.svg+'<path d="'+path+'" fill="none" stroke="var(--water)" stroke-width="2"/>'+dots+sen;
    cur={y:y,f:f,p:p};
    const sig=mk.p<0.05,up=mk.sen>0,v=$('water-verdict');
    v.className='pill '+(sig?(up?'warn':'live'):'');
    v.textContent=sig?(up?'↑ Significant increase':'↓ Significant decrease'):(mk.p<0.1?'→ Weak signal, not significant':'→ No significant trend');
    $('water-slope').innerHTML=(mk.sen>=0?'+':'−')+Math.abs(mk.sen).toFixed(p.dec+1)+' <small>'+p.unit+'/yr</small>';
    $('water-p').textContent=mk.p<0.001?'< 0.001':mk.p.toFixed(3);
    $('water-z').textContent=mk.z.toFixed(2);
  }
  ['water-stn','water-par','water-sen'].forEach(id=>$(id).addEventListener('input',update));
  svg.addEventListener('pointermove',function(e){if(!cur)return;const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*420;
    let best=0,bd=1e9;years.forEach((yr,i)=>{const d=Math.abs(cur.f.sx(yr)-x);if(d<bd){bd=d;best=i;}});
    ho.textContent=years[best]+' · '+cur.y[best].toFixed(cur.p.dec)+' '+cur.p.unit;});
  svg.addEventListener('pointerleave',function(){ho.textContent=ho.dataset.idle;});
  ho.textContent=ho.dataset.idle;
  update();
}

/* ---------- 3. fire ---------- */
function initFire(){
  const root=$('demo-fire'),W=72,H=48,N=W*H,ramp=makeRamp(HEAT);
  const E=valueNoise(W,H,51,20,3),gy=new Float32Array(N),mag=new Float32Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,xm=Math.max(0,x-1),xp=Math.min(W-1,x+1),ym=Math.max(0,y-1),yp=Math.min(H-1,y+1);
    const dx=E[y*W+xp]-E[y*W+xm],dy=E[yp*W+x]-E[ym*W+x];gy[i]=dy;mag[i]=Math.hypot(dx,dy);}
  const p98=quantile(mag,0.98)||1,gp=quantile(Array.from(gy,Math.abs),0.98)||1;
  const slopeS=new Float32Array(N),aspS=new Float32Array(N),fuelS=new Float32Array(N),hidden=new Float32Array(N);
  const nf=valueNoise(W,H,61,9,3),nh=valueNoise(W,H,71,6,2);
  for(let i=0;i<N;i++){slopeS[i]=Math.min(1,mag[i]/p98);aspS[i]=clamp(0.5-gy[i]/(2*gp),0,1);const t=clamp((nf[i]-0.3)/0.45,0,1);fuelS[i]=t*t*(3-2*t);
    hidden[i]=0.2*slopeS[i]+0.15*aspS[i]+0.65*fuelS[i]+0.3*(nh[i]-0.5);}
  const thr=quantile(hidden,0.87);let burned=new Uint8Array(N);for(let i=0;i<N;i++)burned[i]=hidden[i]>=thr?1:0;
  const sm=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W&&yy<H)c+=burned[yy*W+xx];}sm[y*W+x]=c>=5?1:0;}
  burned=sm;let bTot=0;for(let i=0;i<N;i++)bTot+=burned[i];
  const edge=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!burned[i])continue;
    if(x===0||y===0||x===W-1||y===H-1||!burned[i-1]||!burned[i+1]||!burned[i-W]||!burned[i+W])edge[i]=1;}
  root.innerHTML='<div class="demo-title"><h3>Demo: weighted overlay</h3><span>Synthetic 72 × 48 raster</span></div>'+
  '<div class="demo-grid"><div class="demo-main"><canvas id="fire-cv" role="img" aria-label="Synthetic composite wildfire risk raster with burn perimeters"></canvas>'+
  legendBar(HEAT,'Low risk','High risk','Composite risk score')+
  '<div class="swatches">'+swatch('#1e63d6','Simulated burn perimeter')+'</div>'+
  '<p class="readout" id="fire-hover" data-idle="Hover the map to read a cell."></p></div>'+
  '<div class="demo-side">'+
  [['ws','Slope',3],['wa','South-facing aspect',2],['wf','Fuel load',5]].map(a=>'<div class="ctl"><label for="fire-'+a[0]+'">'+a[1]+' weight <output id="fire-'+a[0]+'-o" for="fire-'+a[0]+'"></output></label><input id="fire-'+a[0]+'" type="range" min="0" max="10" step="1" value="'+a[2]+'"></div>').join('')+
  '<label class="check"><input id="fire-burn" type="checkbox" checked><span>Show simulated burn perimeters</span></label>'+
  '<div><span class="pill" id="fire-verdict"></span></div>'+
  '<dl class="stats"><div><dt>Burned area in top 20% risk</dt><dd id="fire-cap"></dd></div><div><dt>Versus chance</dt><dd id="fire-lift"></dd></div></dl></div></div>'+
  '<p class="note">The burn history is simulated from a hidden mix of slope, aspect and fuel plus noise. Move the weights and watch how well your composite recovers it. Real projects validate against MTBS perimeters the same way.</p>';
  const cv=$('fire-cv'),ho=$('fire-hover');let comp=new Float32Array(N);
  function update(){
    const w=['ws','wa','wf'].map(k=>+$('fire-'+k).value),sum=w[0]+w[1]+w[2],n=sum?w.map(v=>v/sum):[1/3,1/3,1/3];
    ['ws','wa','wf'].forEach((k,j)=>{$('fire-'+k+'-o').textContent=Math.round(n[j]*100)+'%';});
    let lo=1e9,hi=-1e9;for(let i=0;i<N;i++){comp[i]=n[0]*slopeS[i]+n[1]*aspS[i]+n[2]*fuelS[i];if(comp[i]<lo)lo=comp[i];if(comp[i]>hi)hi=comp[i];}
    const show=$('fire-burn').checked;
    paint(cv,W,H,i=>(show&&edge[i])?[30,99,214]:ramp((comp[i]-lo)/((hi-lo)||1)));
    const t20=quantile(comp,0.8);let inTop=0;for(let i=0;i<N;i++)if(burned[i]&&comp[i]>=t20)inTop++;
    const cap=inTop/bTot,lift=cap/0.2;
    $('fire-cap').textContent=Math.round(cap*100)+'%';
    $('fire-lift').innerHTML=lift.toFixed(1)+'× <small>20% = chance</small>';
    const v=$('fire-verdict');v.className='pill '+(lift>=2?'live':lift<1.3?'warn':'');
    v.textContent=lift>=2?'✓ Strong agreement with burn history':lift>=1.3?'~ Moderate agreement':'✕ Weak agreement';
    comp._lo=lo;comp._hi=hi;
  }
  ['fire-ws','fire-wa','fire-wf','fire-burn'].forEach(id=>$(id).addEventListener('input',update));
  hover(cv,W,H,ho,(x,y)=>{const i=y*W+x;return 'Cell '+x+','+y+' · slope '+slopeS[i].toFixed(2)+' · aspect '+aspS[i].toFixed(2)+' · fuel '+fuelS[i].toFixed(2)+' · risk '+comp[i].toFixed(2)+(burned[i]?' · burned':'');});
  update();
}

/* ---------- 4. coast ---------- */
function initCoast(){
  const root=$('demo-coast'),W=80,H=50,N=W*H,ramp=makeRamp(TERRAIN);
  const nz=valueNoise(W,H,81,16,3),E=new Float32Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;
    const inlet=x<W*0.7?9*Math.exp(-Math.pow((y-H*0.55)/3,2))*(1-x/(W*0.7)):0;
    const pond=9*Math.exp(-((x-52)*(x-52)+(y-14)*(y-14))/18);
    E[i]=-4+x/W*24+(nz[i]-0.5)*8-inlet-pond-8*Math.exp(-x/5);}
  function inund(slr,conn){const m=new Uint8Array(N);
    if(!conn){for(let i=0;i<N;i++)m[i]=E[i]<=slr?1:0;return m;}
    const q=[];for(let y=0;y<H;y++){const i=y*W;if(E[i]<=slr){m[i]=1;q.push(i);}}
    while(q.length){const i=q.pop(),x=i%W,y=(i/W)|0,nb=[];if(x>0)nb.push(i-1);if(x<W-1)nb.push(i+1);if(y>0)nb.push(i-W);if(y<H-1)nb.push(i+W);
      for(const j of nb)if(!m[j]&&E[j]<=slr){m[j]=1;q.push(j);}}
    return m;}
  const base=inund(0,true),rr=mulberry32(99),bld=new Uint8Array(N);let nb=0,tries=0;
  while(nb<140&&tries<40000){tries++;const x=Math.floor(rr()*W),y=Math.floor(rr()*H),i=y*W+x;
    if(bld[i]||E[i]<0.6||E[i]>14||base[i])continue;if(rr()<Math.exp(-E[i]/5)){bld[i]=1;nb++;}}
  const total=nb;
  root.innerHTML='<div class="demo-title"><h3>Demo: how much rise is too much?</h3><span>Synthetic 80 × 50 DEM, 30 m cells</span></div>'+
  '<div class="demo-grid"><div class="demo-main"><canvas id="coast-cv" role="img" aria-label="Synthetic coastal elevation model with sea level rise inundation"></canvas>'+
  legendBar(TERRAIN,'0 ft','22 ft','Land elevation above current sea level')+
  '<div class="swatches">'+swatch('#1d4f91','Open water now')+swatch('#5aa2e8','Flooded at this rise')+swatch('#0e1d1a','Structure')+swatch('#e8672a','Flooded structure')+'</div>'+
  '<p class="readout" id="coast-hover" data-idle="Hover the map to read a cell."></p></div>'+
  '<div class="demo-side"><div class="ctl"><label for="coast-slr">Sea level rise <output id="coast-slr-o" for="coast-slr"></output></label><input id="coast-slr" type="range" min="0" max="10" step="0.5" value="3"></div>'+
  '<label class="check"><input id="coast-conn" type="checkbox" checked><span>Only count water connected to the ocean</span></label>'+
  '<dl class="stats"><div><dt>Land lost</dt><dd id="coast-area"></dd></div><div><dt>Structures flooded</dt><dd id="coast-str"></dd></div></dl>'+
  '<figure class="chart"><svg id="coast-bars" viewBox="0 0 360 220" role="img" aria-label="Bar chart of structures flooded at each foot of sea level rise"></svg><figcaption>Structures flooded at each whole foot of rise. Orange bar: the foot nearest your setting.</figcaption></figure></div></div>'+
  '<p class="note">Turn off the connectivity option to see a plain bathtub model, which also floods the isolated inland pond. Connected-only is the standard for sea level rise mapping.</p>';
  const cv=$('coast-cv'),sl=$('coast-slr'),cn=$('coast-conn'),ho=$('coast-hover');let mask=base;
  function draw(){
    const slr=+sl.value,conn=cn.checked;mask=inund(slr,conn);
    paint(cv,W,H,i=>{const flooded=mask[i]&&!base[i];
      if(bld[i])return flooded?[232,103,42]:INK;
      if(base[i])return [29,79,145];
      if(flooded)return [90,162,232];
      return ramp(clamp(E[i],0,22)/22);});
    let area=0,st=0;for(let i=0;i<N;i++){if(mask[i]&&!base[i])area++;if(bld[i]&&mask[i])st++;}
    $('coast-slr-o').textContent='+'+slr.toFixed(1)+' ft';
    $('coast-area').innerHTML=(area*0.0009).toFixed(2)+' <small>km²</small>';
    $('coast-str').innerHTML=st+' <small>of '+total+'</small>';
    const f=frame(360,220,{l:40,r:10,t:10,b:36},[-0.6,10.6],[0,total],[0,2,4,6,8,10],[0,Math.round(total/2),total],'Sea level rise (ft)','Structures flooded',v=>v,v=>v);
    let bars='';const bw=(f.sx(1)-f.sx(0))*0.7;
    for(let k=0;k<=10;k++){const m=inund(k,conn);let c=0;for(let i=0;i<N;i++)if(bld[i]&&m[i])c++;
      const hl=Math.round(slr)===k,h=Math.max(0,f.sy(0)-f.sy(c));
      bars+='<rect x="'+(f.sx(k)-bw/2).toFixed(1)+'" y="'+f.sy(c).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="2" fill="'+(hl?'var(--heat)':'var(--water)')+'"><title>'+k+' ft: '+c+' structures</title></rect>';}
    $('coast-bars').innerHTML=f.svg+bars;
  }
  sl.addEventListener('input',draw);cn.addEventListener('input',draw);
  hover(cv,W,H,ho,(x,y)=>{const i=y*W+x;return E[i]<=0?('Cell '+x+','+y+' · below sea level ('+E[i].toFixed(1)+' ft)'):('Cell '+x+','+y+' · '+E[i].toFixed(1)+' ft above sea level · floods at +'+Math.max(0,E[i]).toFixed(1)+' ft'+(bld[i]?' · structure':''));});
  draw();
}

/* ---------- 5. air ---------- */
function initAir(){
  const root=$('demo-air'),W=64,H=44,N=W*H,pmR=makeRamp(PMC),incR=makeRamp(INCC);
  const n1=valueNoise(W,H,91,10,3),n2=valueNoise(W,H,97,8,3),truth=new Float32Array(N),inc=new Float32Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,d=Math.abs(y-H*(0.62-0.12*x/W)),b=(x-0.25*W)*(x-0.25*W)+(y-0.3*H)*(y-0.3*H);
    truth[i]=6+7*Math.exp(-Math.pow(d/5,2))+6*Math.exp(-b/(2*64))+3*(n1[i]-0.5);
    inc[i]=Math.round(88-30*Math.exp(-Math.pow(d/8,2))-22*Math.exp(-b/(2*121))+28*(n2[i]-0.5));}
  const start=[[8,8],[30,10],[52,9],[14,30],[34,26],[50,34],[22,40]],rm=mulberry32(5);
  let mons=start.map(p=>({x:p[0],y:p[1],v:truth[p[1]*W+p[0]]+0.5*gauss(rm)}));
  const est=new Float32Array(N);
  root.innerHTML='<div class="demo-title"><h3>Demo: interpolate, then compare</h3><span>Synthetic 64 × 44 grid of block groups</span></div>'+
  '<div class="demo-grid"><div class="demo-main"><canvas id="air-cv" role="img" aria-label="Synthetic interpolated PM2.5 surface and median income"></canvas>'+
  '<div id="air-legend"></div><p class="readout" id="air-hover" data-idle="Hover the map to read a cell. Click to add a monitor."></p></div>'+
  '<div class="demo-side"><div class="ctl"><label for="air-view">Map layer</label><select id="air-view"><option value="pm">Estimated PM2.5 (IDW)</option><option value="inc">Median household income</option><option value="bi">Both, bivariate</option></select></div>'+
  '<div class="ctl"><label for="air-pow">IDW power <output id="air-pow-o" for="air-pow"></output></label><input id="air-pow" type="range" min="1" max="5" step="0.5" value="2"></div>'+
  '<div class="btns"><button class="btn" id="air-add" type="button">Add random monitor</button><button class="btn ghost" id="air-reset" type="button">Reset monitors</button></div>'+
  '<dl class="stats"><div><dt>Monitors</dt><dd id="air-n"></dd></div><div><dt>Correlation, PM vs income</dt><dd id="air-r"></dd></div>'+
  '<div><dt>PM2.5, lowest income third</dt><dd id="air-lo"></dd></div><div><dt>PM2.5, highest income third</dt><dd id="air-hi"></dd></div>'+
  '<div><dt>Error vs hidden truth</dt><dd id="air-rmse"></dd></div></dl></div></div>'+
  '<p class="note">This shows correlation, not cause. Estimates between monitors are modeled, and the error figure compares them with a hidden true surface that real analyses never have. More monitors usually shrink that error.</p>';
  const cv=$('air-cv'),ho=$('air-hover');let lo=0,hi=1,t1=0,t2=0,i1=0,i2=0;
  function update(){
    const pw=+$('air-pow').value,view=$('air-view').value;$('air-pow-o').textContent=pw.toFixed(1);
    let se=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;est[i]=idw(mons,x,y,pw);se+=(est[i]-truth[i])*(est[i]-truth[i]);}
    lo=1e9;hi=-1e9;for(let i=0;i<N;i++){if(est[i]<lo)lo=est[i];if(est[i]>hi)hi=est[i];}
    t1=quantile(est,0.333);t2=quantile(est,0.667);i1=quantile(inc,0.333);i2=quantile(inc,0.667);
    const cls=(v,a,b)=>v<a?0:v<b?1:2;
    paint(cv,W,H,i=>{let c;
      if(view==='pm')c=pmR((est[i]-lo)/(hi-lo||1));
      else if(view==='inc')c=incR((inc[i]-40)/70);
      else c=hex2rgb(BI[cls(est[i],t1,t2)][cls(inc[i],i1,i2)]);return c;});
    const g=cv.getContext('2d');g.fillStyle='rgb('+INK.join(',')+')';
    mons.forEach(m=>{[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(o=>g.fillRect(m.x+o[0],m.y+o[1],1,1));});
    const L=$('air-legend');
    if(view==='pm')L.innerHTML=legendBar(PMC,lo.toFixed(1),hi.toFixed(1),'Estimated PM2.5, µg/m³ (dark plus signs are monitors)');
    else if(view==='inc')L.innerHTML=legendBar(INCC,'$40k','$110k','Median household income (dark plus signs are monitors)');
    else{let cells='';for(let p=2;p>=0;p--)for(let q=0;q<3;q++)cells+='<b style="background:'+BI[p][q]+'"></b>';
      L.innerHTML='<div class="bi"><div class="g">'+cells+'</div><div><small>↑ higher PM2.5</small><br><small>→ higher income</small></div></div><div class="legend-cap">Terciles of each variable. Dark pink: high PM2.5, low income.</div>';}
    const r=linreg(Array.from(est),Array.from(inc)).r;
    const idx=Array.from({length:N},(_,i)=>i),low=idx.filter(i=>inc[i]<i1),high=idx.filter(i=>inc[i]>=i2);
    const mean=a=>a.reduce((s,i)=>s+est[i],0)/a.length;
    $('air-n').textContent=mons.length;
    $('air-r').textContent=r.toFixed(2);
    $('air-lo').innerHTML=mean(low).toFixed(1)+' <small>µg/m³</small>';
    $('air-hi').innerHTML=mean(high).toFixed(1)+' <small>µg/m³</small>';
    $('air-rmse').innerHTML=Math.sqrt(se/N).toFixed(2)+' <small>µg/m³</small>';
  }
  function addAt(x,y){if(mons.length>=16)return;mons.push({x:x,y:y,v:truth[y*W+x]+0.5*gauss(rm)});update();}
  cv.addEventListener('click',function(e){const c=cellAt(cv,e,W,H);if(c)addAt(c.x,c.y);});
  $('air-add').addEventListener('click',function(){addAt(Math.floor(rm()*W),Math.floor(rm()*H));});
  $('air-reset').addEventListener('click',function(){mons=start.map(p=>({x:p[0],y:p[1],v:truth[p[1]*W+p[0]]+0.5*gauss(rm)}));update();});
  $('air-view').addEventListener('input',update);$('air-pow').addEventListener('input',update);
  hover(cv,W,H,ho,(x,y)=>{const i=y*W+x;return 'Cell '+x+','+y+' · est. PM2.5 '+est[i].toFixed(1)+' µg/m³ · income $'+inc[i]+'k';});
  update();
}

/* ---------- hero band + theme ---------- */
function initBand(){const W=240,H=28,nz=valueNoise(W,H,7,22,3),r=makeRamp(INCC);paint($('band'),W,H,i=>r(0.15+0.85*nz[i]));}
function initTheme(){
  $('theme-btn').addEventListener('click',function(){
    const root=document.documentElement,cur=root.dataset.theme||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    root.dataset.theme=cur==='dark'?'light':'dark';});
}

window.GIS={PROJECTS:PROJECTS,initBand:initBand,_done:false,
  initDemos:function(){if(this._done)return;this._done=true;renderShell();initHeat();initWater();initFire();initCoast();initAir();}};
})();
