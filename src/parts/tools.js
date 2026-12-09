(function(){
'use strict';
var G=window.GISMath,U=window.GISUI,$=function(id){return document.getElementById(id);};
function num(id){var s=$(id).value.replace(/,/g,'').trim();if(s==='')return NaN;return Number(s);}
function setMsg(id,text,isErr){var m=$(id);m.textContent=text||'';m.className='msg'+(isErr?' err':'');}
function rows(id,list){
  var dl=$(id);dl.textContent='';
  list.forEach(function(r){
    var d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=r[0];dd.textContent=r[1];d.appendChild(dt);d.appendChild(dd);
    if(r[2]){var b=document.createElement('button');b.type='button';b.className='cp';b.textContent='Copy';b.setAttribute('aria-label','Copy '+r[0]);
      b.addEventListener('click',function(){U.copy(r[2]===true?r[1]:r[2],b);});d.appendChild(b);}
    else d.appendChild(document.createElement('span'));
    dl.appendChild(d);
  });
}
function fmt(v,d){return G.round(v,d).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
/* text fields react on input only: a change event on blur would rebuild the results and swallow the click on a Copy button */
function on(ids,fn){ids.forEach(function(id){var el=$(id);el.addEventListener('input',fn);if(el.tagName==='SELECT')el.addEventListener('change',fn);});}

/* 1. coordinates */
function coords(){
  var mode=$('co-mode').value,lat,lon,u;
  if(mode==='ll'){
    lat=G.parseCoord($('co-lat').value,true);lon=G.parseCoord($('co-lon').value,false);
    if(isNaN(lat)||isNaN(lon)){setMsg('co-msg','Enter latitude (−90 to 90) and longitude (−180 to 180).',true);rows('co-res',[]);return;}
    u=G.toUTM(lat,lon);
    if(!u){setMsg('co-msg','UTM covers latitudes 80°S to 84°N. Decimal and Web Mercator results are below where they apply.',true);}else setMsg('co-msg','');
  }else{
    var z=parseInt($('co-zone').value,10),h=$('co-hem').value,e=num('co-e'),n=num('co-n');
    if(!(z>=1&&z<=60)||isNaN(e)||isNaN(n)){setMsg('co-msg','Enter a zone from 1 to 60, plus an easting and northing in metres.',true);rows('co-res',[]);return;}
    var p=G.fromUTM(z,h,e,n);lat=p.lat;lon=p.lon;
    if(!(Math.abs(lat)<=90&&isFinite(lon))){setMsg('co-msg','Those UTM values do not give a valid position.',true);rows('co-res',[]);return;}
    u={zone:z,band:'',hemisphere:h,easting:e,northing:n};setMsg('co-msg','');
  }
  var list=[['Decimal',fmt(lat,6)+', '+fmt(lon,6),fmt(lat,6)+', '+fmt(lon,6)],
            ['DMS',G.toDMS(lat,true)+'  '+G.toDMS(lon,false),G.toDMS(lat,true)+' '+G.toDMS(lon,false)]];
  if(u){
    var ep=G.epsgUTM(u.zone,u.hemisphere);
    var zl=u.band?String(u.zone)+u.band:u.zone+' '+(u.hemisphere==='S'?'South':'North');
    list.push(['UTM',zl+'  '+fmt(u.easting,2)+' E  '+fmt(u.northing,2)+' N',zl+' '+fmt(u.easting,2)+' '+fmt(u.northing,2)]);
    list.push(['EPSG','WGS 84 / UTM: '+ep.wgs84+(ep.nad83?'   NAD83 / UTM: '+ep.nad83:''),'EPSG:'+ep.wgs84]);
  }
  var wm=G.toWebMercator(lat,lon);
  if(wm)list.push(['Web Mercator',fmt(wm.x,2)+', '+fmt(wm.y,2)+'  (EPSG:3857)',fmt(wm.x,2)+', '+fmt(wm.y,2)]);
  rows('co-res',list);
  return u;
}
function coordMode(){
  var utm=$('co-mode').value==='utm';
  if(utm){
    var lat=G.parseCoord($('co-lat').value,true),lon=G.parseCoord($('co-lon').value,false),u=(isNaN(lat)||isNaN(lon))?null:G.toUTM(lat,lon);
    if(u){$('co-zone').value=u.zone;$('co-hem').value=u.hemisphere;$('co-e').value=G.round(u.easting,2);$('co-n').value=G.round(u.northing,2);}
  }else if($('co-zone').value){
    var z=parseInt($('co-zone').value,10),e=num('co-e'),n=num('co-n');
    if(z>=1&&z<=60&&!isNaN(e)&&!isNaN(n)){var p=G.fromUTM(z,$('co-hem').value,e,n);$('co-lat').value=G.round(p.lat,6);$('co-lon').value=G.round(p.lon,6);}
  }
  $('co-ll').hidden=utm;$('co-utm').hidden=!utm;coords();
}

/* 2. distance */
function distance(){
  var a=G.parseCoord($('di-lat1').value,true),b=G.parseCoord($('di-lon1').value,false),c=G.parseCoord($('di-lat2').value,true),d=G.parseCoord($('di-lon2').value,false);
  if([a,b,c,d].some(isNaN)){setMsg('di-msg','Enter all four coordinates as decimal degrees or degrees-minutes-seconds.',true);rows('di-res',[]);return;}
  setMsg('di-msg','');
  var m=G.haversine(a,b,c,d),br=G.bearing(a,b,c,d),mid=G.midpoint(a,b,c,d);
  rows('di-res',[
    ['Kilometres',fmt(m/1000,3),fmt(m/1000,3)],
    ['Miles',fmt(m/1609.344,3),fmt(m/1609.344,3)],
    ['Nautical mi',fmt(m/1852,3),fmt(m/1852,3)],
    ['Bearing',m<1e-6?'Same point':fmt(br,1)+'° ('+G.compass(br)+')',m<1e-6?null:fmt(br,1)],
    ['Midpoint',fmt(mid.lat,5)+', '+fmt(mid.lon,5),fmt(mid.lat,5)+', '+fmt(mid.lon,5)]
  ]);
}

/* 3. spectral index */
var READ={ndvi:['dense vegetation above about 0.5, sparse cover 0.2 to 0.5, bare ground or pavement 0 to 0.2, water or cloud below 0',function(v){return v>0.5?'Dense vegetation':v>0.2?'Sparse vegetation':v>0?'Bare ground or impervious':'Water, snow or cloud';}],
  ndwi:['open water usually above 0, vegetation and soil below 0',function(v){return v>0?'Likely open water':'Likely land';}],
  nbr:['healthy vegetation is high, burned areas are low; compare before and after a fire',function(v){return v>0.3?'Healthy vegetation':v>0.1?'Low vegetation or recovering':v>-0.1?'Bare ground or low burn':'Burned or very sparse';}],
  ndbi:['built-up surfaces are higher than vegetation, usually above 0',function(v){return v>0?'Likely built-up':'Likely vegetation or water';}]};
function indexCalc(){
  var k=$('ix-kind').value,d=G.INDEX[k];
  $('ix-a-l').textContent=d.a+' reflectance';$('ix-b-l').textContent=d.b+' reflectance';
  $('ix-formula').textContent=d.name+' = (A − B) / (A + B)   with A = '+d.a+', B = '+d.b;
  var a=num('ix-a'),b=num('ix-b');
  if(isNaN(a)||isNaN(b)||a<0||b<0||a>1.6||b>1.6){setMsg('ix-msg','Enter two reflectance values between 0 and 1.',true);rows('ix-res',[]);return;}
  var v=G.spectralIndex(k,a,b);
  if(isNaN(v)){setMsg('ix-msg','The two values cannot both be zero.',true);rows('ix-res',[]);return;}
  setMsg('ix-msg','');
  rows('ix-res',[[d.name,fmt(v,4),fmt(v,4)],['Reading',READ[k][1](v),null],['Rule of thumb',READ[k][0],null]]);
}

/* 4. landsat */
function landsat(){
  var k=$('ls-kind').value,dn=num('ls-dn');
  $('ls-formula').textContent=k==='st'?'Kelvin = DN × 0.00341802 + 149.0':'Reflectance = DN × 0.0000275 − 0.2';
  if(isNaN(dn)||dn<0||dn>65535){setMsg('ls-msg','Enter a pixel value from 0 to 65535.',true);rows('ls-res',[]);return;}
  if(dn===0){setMsg('ls-msg','0 is the fill value, which marks pixels with no data.',true);rows('ls-res',[]);return;}
  setMsg('ls-msg','');
  if(k==='st'){var t=G.landsatSurfaceTemp(dn);rows('ls-res',[['Kelvin',fmt(t.k,2),fmt(t.k,2)],['Celsius',fmt(t.c,2),fmt(t.c,2)],['Fahrenheit',fmt(t.f,2),fmt(t.f,2)]]);}
  else{var r=G.landsatReflectance(dn);rows('ls-res',[['Reflectance',fmt(r,4),fmt(r,4)]]);
    if(r<0||r>1)setMsg('ls-msg','This value is outside 0 to 1, so the pixel is probably saturated or fill.',true);}
}

/* 5. scale */
function scale(){
  var den=num('sc-den'),cm=num('sc-cm'),dpi=num('sc-dpi');
  if(!(den>0)||!(cm>=0)||!(dpi>0)){setMsg('sc-msg','Enter a positive scale, map distance and dpi.',true);rows('sc-res',[]);}
  else{
    setMsg('sc-msg','');
    var ground=den*cm/100;
    rows('sc-res',[['Ground distance',fmt(ground,1)+' m  ('+fmt(ground/1000,3)+' km)',fmt(ground,1)],['1 cm on map',fmt(den/100,1)+' m on the ground',null],['1 pixel',fmt(den*0.0254/dpi,2)+' m at '+dpi+' dpi',null]]);
  }
  var g=num('sc-g'),m=num('sc-m');
  if(!(g>0)||!(m>0))rows('sc-res2',[['Scale','Enter a ground distance and a map distance above',null]]);
  else rows('sc-res2',[['Scale','1 : '+fmt(g*100/m,0),'1:'+Math.round(g*100/m)]]);
}

/* 6. slope */
function slope(){
  var v=num('sl-v'),k=$('sl-kind').value;
  if(isNaN(v)||v<0||(k==='deg'&&v>=90)){setMsg('sl-msg',k==='deg'?'Enter degrees from 0 to under 90.':'Enter a percent grade of 0 or more.',true);rows('sl-res',[]);return;}
  setMsg('sl-msg','');
  var s=k==='deg'?G.slopeFromDegrees(v):G.slopeFromPercent(v);
  rows('sl-res',[['Degrees',fmt(s.deg,2)+'°',fmt(s.deg,2)],['Percent',fmt(s.pct,1)+'%',fmt(s.pct,1)],['Rise : run',isFinite(s.run)?'1 : '+fmt(s.run,2):'Flat',null]]);
}

/* 7. geojson */
var SAMPLE={type:'FeatureCollection',features:[
  {type:'Feature',properties:{name:'Study area'},geometry:{type:'Polygon',coordinates:[[[-80.04,40.41],[-79.94,40.41],[-79.94,40.47],[-80.04,40.47],[-80.04,40.41]],[[-80.0,40.43],[-79.97,40.43],[-79.97,40.45],[-80.0,40.45],[-80.0,40.43]]]}},
  {type:'Feature',properties:{name:'Stream'},geometry:{type:'LineString',coordinates:[[-80.04,40.44],[-80.0,40.46],[-79.97,40.42],[-79.94,40.44]]}},
  {type:'Feature',properties:{name:'Monitor A'},geometry:{type:'Point',coordinates:[-80.02,40.42]}},
  {type:'Feature',properties:{name:'Monitor B'},geometry:{type:'Point',coordinates:[-79.96,40.46]}}]};
function preview(res){
  var W=420,H=260,pad=16,b=res.bbox;if(!b)return '';
  var proj=res.areaM2===null,kx=proj?1:Math.max(0.05,Math.cos(((b[1]+b[3])/2)*Math.PI/180));
  var w=(b[2]-b[0])*kx,h=b[3]-b[1],s=Math.min(w>0?(W-2*pad)/w:1e9,h>0?(H-2*pad)/h:1e9);if(!isFinite(s)||s>1e8)s=1;
  var ox=pad+((W-2*pad)-w*s)/2,oy=pad+((H-2*pad)-h*s)/2;
  function X(x){return (ox+(x-b[0])*kx*s).toFixed(1);}
  function Y(y){return (H-oy-(y-b[1])*s).toFixed(1);}
  var pg='',ln='',pt='',n=0;
  res.shapes.forEach(function(sh){
    if(n++>3000)return;
    if(sh.t==='pg'){var d='';sh.c.forEach(function(r){d+=r.map(function(p,i){return (i?'L':'M')+X(p[0])+' '+Y(p[1]);}).join('')+'Z';});pg+='<path d="'+d+'" fill-rule="evenodd" fill="var(--accent)" fill-opacity="0.22" stroke="var(--accent)" stroke-width="1.5"/>';}
    else if(sh.t==='ln'){ln+='<path d="'+sh.c.map(function(p,i){return (i?'L':'M')+X(p[0])+' '+Y(p[1]);}).join('')+'" fill="none" stroke="var(--water)" stroke-width="2"/>';}
    else sh.c.forEach(function(p){pt+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="4" fill="var(--heat)" stroke="var(--surface)" stroke-width="1.5"/>';});
  });
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Preview of the GeoJSON geometry">'+pg+ln+pt+'</svg>';
}
function geojson(){
  var text=$('gj-text').value,pill=$('gj-pill');
  if(!text.trim()){pill.className='pill';pill.textContent='Waiting for input';setMsg('gj-msg','');rows('gj-res',[]);$('gj-prev').innerHTML='';return;}
  var r=G.inspectGeoJSON(text);
  if(!r.ok){pill.className='pill warn';pill.textContent='Problem found';setMsg('gj-msg',r.errors.join(' '),true);rows('gj-res',[]);$('gj-prev').innerHTML='';return;}
  pill.className='pill live';pill.textContent='Valid structure';
  setMsg('gj-msg',r.warnings.join(' '),r.warnings.length>0);
  var types=Object.keys(r.types).map(function(t){return t+' × '+r.types[t];}).join(', ')||'none';
  var list=[['Features',String(r.features),null],['Geometries',types,null],['Vertices',r.vertices.toLocaleString('en-US'),null]];
  if(r.bbox)list.push(['Bounds',fmt(r.bbox[0],5)+', '+fmt(r.bbox[1],5)+' to '+fmt(r.bbox[2],5)+', '+fmt(r.bbox[3],5),r.bbox.map(function(v){return G.round(v,6);}).join(',')]);
  if(r.areaM2!==null&&r.areaM2>0)list.push(['Area',fmt(r.areaM2/1e6,3)+' km²  ('+fmt(r.areaM2/4046.8564224,1)+' acres)',fmt(r.areaM2/1e6,3)]);
  if(r.lengthM!==null&&r.lengthM>0)list.push(['Line length',fmt(r.lengthM/1000,3)+' km',fmt(r.lengthM/1000,3)]);
  rows('gj-res',list);
  $('gj-prev').innerHTML=preview(r);
}

function init(){
  /* coordinates */
  on(['co-lat','co-lon','co-zone','co-hem','co-e','co-n'],coords);$('co-mode').addEventListener('change',coordMode);
  coords();
  on(['di-lat1','di-lon1','di-lat2','di-lon2'],distance);distance();
  var sel=$('ix-kind');Object.keys(G.INDEX).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=G.INDEX[k].name;sel.appendChild(o);});
  on(['ix-kind','ix-a','ix-b'],indexCalc);indexCalc();
  on(['ls-kind','ls-dn'],landsat);landsat();
  on(['sc-den','sc-cm','sc-dpi','sc-g','sc-m'],scale);scale();
  on(['sl-kind','sl-v'],slope);slope();
  $('gj-text').value=JSON.stringify(SAMPLE,null,2);geojson();
  $('gj-run').addEventListener('click',geojson);
  $('gj-text').addEventListener('input',geojson);
  $('gj-sample').addEventListener('click',function(){$('gj-text').value=JSON.stringify(SAMPLE,null,2);geojson();});
  $('gj-clear').addEventListener('click',function(){$('gj-text').value='';geojson();});
  $('gj-file').addEventListener('change',function(e){
    var f=e.target.files&&e.target.files[0];if(!f)return;
    if(f.size>8*1024*1024){setMsg('gj-msg','That file is over 8 MB. Trim it to a smaller area first.',true);return;}
    var rd=new FileReader();rd.onload=function(){$('gj-text').value=String(rd.result);geojson();};
    rd.onerror=function(){setMsg('gj-msg','The file could not be read.',true);};rd.readAsText(f);
  });
  /* jump chips */
  var jump=$('tool-jump');
  [['tool-coords','Coordinates'],['tool-distance','Distance'],['tool-index','Spectral index'],['tool-landsat','Landsat scaling'],['tool-scale','Map scale'],['tool-slope','Slope'],['tool-geojson','GeoJSON'],['tool-crs','CRS table']].forEach(function(t){
    var a=document.createElement('a');a.className='chip';a.href='#'+t[0];a.textContent=t[1];a.style.textDecoration='none';jump.appendChild(a);});
}
init();
})();
