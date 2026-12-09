(function(root){
'use strict';
var RAD=Math.PI/180, WGS={a:6378137,f:1/298.257223563};
function r(v,d){var p=Math.pow(10,d);return Math.round(v*p)/p;}

/* parse "40.7128", "-74.006", "40°42'46.1\"N", "40 42 46.1 S" */
function parseCoord(str,isLat){
  if(str==null)return NaN;
  var s=String(str).trim().toUpperCase();if(!s)return NaN;
  var hem=null;
  var m=s.match(/[NSEW]/g);
  if(m){if(m.length>1)return NaN;hem=m[0];}
  var nums=s.replace(/[NSEW]/g,' ').match(/-?\d+(?:\.\d+)?/g);
  if(!nums||nums.length>3)return NaN;
  var neg=/^\s*-/.test(s)||nums[0].charAt(0)==='-';
  var deg=Math.abs(parseFloat(nums[0])),mi=nums[1]?Math.abs(parseFloat(nums[1])):0,se=nums[2]?Math.abs(parseFloat(nums[2])):0;
  if(mi>=60||se>=60)return NaN;
  var v=deg+mi/60+se/3600;
  if(hem){
    if(isLat&&(hem==='E'||hem==='W'))return NaN;
    if(!isLat&&(hem==='N'||hem==='S'))return NaN;
    if(hem==='S'||hem==='W')neg=true;
  }
  if(neg)v=-v;
  var lim=isLat?90:180;
  return Math.abs(v)<=lim?v:NaN;
}
function toDMS(v,isLat){
  var hem=isLat?(v<0?'S':'N'):(v<0?'W':'E'),a=Math.abs(v);
  var d=Math.floor(a),mf=(a-d)*60,mi=Math.floor(mf),s=(mf-mi)*60;
  s=r(s,2);if(s>=60){s=0;mi+=1;}if(mi>=60){mi=0;d+=1;}
  return d+'°'+('0'+mi).slice(-2)+'′'+(s<10?'0':'')+s.toFixed(2)+'″ '+hem;
}

var BANDS='CDEFGHJKLMNPQRSTUVWX';
function zoneOf(lat,lon){
  var z=Math.floor((lon+180)/6)+1;
  if(z>60)z=60;if(z<1)z=1;
  return z;
}
function bandOf(lat){
  if(lat<-80||lat>84)return '';
  var i=Math.floor((lat+80)/8);if(i>19)i=19;return BANDS.charAt(i);
}
function krugerCoefs(){
  var n=WGS.f/(2-WGS.f),n2=n*n,n3=n2*n,n4=n3*n;
  return {
    n:n,
    A:WGS.a/(1+n)*(1+n2/4+n4/64),
    alpha:[0.5*n-2/3*n2+5/16*n3+41/180*n4,13/48*n2-3/5*n3+557/1440*n4,61/240*n3-103/140*n4,49561/161280*n4],
    beta:[0.5*n-2/3*n2+37/96*n3-1/360*n4,1/48*n2+1/15*n3-437/1440*n4,17/480*n3-37/840*n4,4397/161280*n4],
    delta:[2*n-2/3*n2-2*n3+116/45*n4,7/3*n2-8/5*n3-227/45*n4,56/15*n3-136/35*n4,4279/630*n4]
  };
}
var K=krugerCoefs(),K0=0.9996;
function toUTM(lat,lon,forceZone){
  if(!(lat>=-80&&lat<=84))return null;
  var zone=forceZone||zoneOf(lat,lon),lon0=((zone-1)*6-180+3)*RAD;
  var phi=lat*RAD,lam=lon*RAD-lon0;
  var n=K.n,c=2*Math.sqrt(n)/(1+n);
  var t=Math.sinh(Math.atanh(Math.sin(phi))-c*Math.atanh(c*Math.sin(phi)));
  var xi1=Math.atan2(t,Math.cos(lam)),eta1=Math.atanh(Math.sin(lam)/Math.sqrt(1+t*t));
  var xi=xi1,eta=eta1;
  for(var j=1;j<=4;j++){
    xi+=K.alpha[j-1]*Math.sin(2*j*xi1)*Math.cosh(2*j*eta1);
    eta+=K.alpha[j-1]*Math.cos(2*j*xi1)*Math.sinh(2*j*eta1);
  }
  var E=500000+K0*K.A*eta,N=K0*K.A*xi,south=lat<0;
  if(south)N+=10000000;
  return {zone:zone,band:bandOf(lat),hemisphere:south?'S':'N',easting:E,northing:N};
}
function fromUTM(zone,hemisphere,E,N){
  var lon0=((zone-1)*6-180+3)*RAD;
  var north=hemisphere==='S'?N-10000000:N;
  var xi=north/(K0*K.A),eta=(E-500000)/(K0*K.A);
  var xi1=xi,eta1=eta;
  for(var j=1;j<=4;j++){
    xi1-=K.beta[j-1]*Math.sin(2*j*xi)*Math.cosh(2*j*eta);
    eta1-=K.beta[j-1]*Math.cos(2*j*xi)*Math.sinh(2*j*eta);
  }
  var chi=Math.asin(Math.sin(xi1)/Math.cosh(eta1)),phi=chi;
  for(var k=1;k<=4;k++)phi+=K.delta[k-1]*Math.sin(2*k*chi);
  var lam=lon0+Math.atan2(Math.sinh(eta1),Math.cos(xi1));
  return {lat:phi/RAD,lon:lam/RAD};
}
function epsgUTM(zone,hemisphere){
  return {wgs84:(hemisphere==='S'?32700:32600)+zone,nad83:(hemisphere==='N'&&zone>=1&&zone<=23)?26900+zone:null};
}
function toWebMercator(lat,lon){
  if(Math.abs(lat)>85.0511287798)return null;
  var R=6378137;
  return {x:R*lon*RAD,y:R*Math.log(Math.tan(Math.PI/4+lat*RAD/2))};
}
var EARTH=6371008.8;
function haversine(lat1,lon1,lat2,lon2){
  var p1=lat1*RAD,p2=lat2*RAD,dp=(lat2-lat1)*RAD,dl=(lon2-lon1)*RAD;
  var a=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)*Math.sin(dl/2);
  return 2*EARTH*Math.asin(Math.min(1,Math.sqrt(a)));
}
function bearing(lat1,lon1,lat2,lon2){
  var p1=lat1*RAD,p2=lat2*RAD,dl=(lon2-lon1)*RAD;
  var y=Math.sin(dl)*Math.cos(p2),x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
  return (Math.atan2(y,x)/RAD+360)%360;
}
function midpoint(lat1,lon1,lat2,lon2){
  var p1=lat1*RAD,l1=lon1*RAD,p2=lat2*RAD,dl=(lon2-lon1)*RAD;
  var bx=Math.cos(p2)*Math.cos(dl),by=Math.cos(p2)*Math.sin(dl);
  var p3=Math.atan2(Math.sin(p1)+Math.sin(p2),Math.sqrt((Math.cos(p1)+bx)*(Math.cos(p1)+bx)+by*by));
  var l3=l1+Math.atan2(by,Math.cos(p1)+bx);
  return {lat:p3/RAD,lon:((l3/RAD+540)%360)-180};
}
function compass(deg){var d=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];return d[Math.round(deg/22.5)%16];}

/* spherical polygon ring area (m2), Chamberlain-Duquette; signed */
function ringArea(ring){
  var R=6378137,s=0,n=ring.length;
  if(n<4)return 0;
  for(var i=0;i<n-1;i++){
    var a=ring[i],b=ring[i+1];
    s+=(b[0]-a[0])*RAD*(2+Math.sin(a[1]*RAD)+Math.sin(b[1]*RAD));
  }
  return s*R*R/2;
}
function polygonArea(rings){
  var a=Math.abs(ringArea(rings[0]));
  for(var i=1;i<rings.length;i++)a-=Math.abs(ringArea(rings[i]));
  return Math.max(0,a);
}
function lineLength(coords){var L=0;for(var i=0;i<coords.length-1;i++)L+=haversine(coords[i][1],coords[i][0],coords[i+1][1],coords[i+1][0]);return L;}

/* walk any GeoJSON object and collect stats */
function inspectGeoJSON(text){
  var out={ok:false,errors:[],warnings:[],features:0,types:{},vertices:0,bbox:null,areaM2:0,lengthM:0,shapes:[],nullGeoms:0};
  var obj;
  try{obj=JSON.parse(text);}catch(e){out.errors.push('Not valid JSON: '+e.message);return out;}
  if(!obj||typeof obj!=='object'||typeof obj.type!=='string'){out.errors.push('Missing a "type" member. GeoJSON objects start with a type such as FeatureCollection.');return out;}
  var bb=[Infinity,Infinity,-Infinity,-Infinity],badRange=false,swapped=false;
  function pos(p){
    if(!Array.isArray(p)||p.length<2||typeof p[0]!=='number'||typeof p[1]!=='number'){out.errors.push('A coordinate is not a pair of numbers.');return;}
    out.vertices++;
    if(Math.abs(p[0])>180||Math.abs(p[1])>90){if(Math.abs(p[0])<=90&&Math.abs(p[1])<=180)swapped=true;else badRange=true;}
    if(p[0]<bb[0])bb[0]=p[0];if(p[1]<bb[1])bb[1]=p[1];if(p[0]>bb[2])bb[2]=p[0];if(p[1]>bb[3])bb[3]=p[1];
  }
  function geom(g){
    if(!g){out.nullGeoms++;return;}
    out.types[g.type]=(out.types[g.type]||0)+1;
    var c=g.coordinates;
    switch(g.type){
      case 'Point':pos(c);out.shapes.push({t:'pt',c:[c]});break;
      case 'MultiPoint':c.forEach(pos);out.shapes.push({t:'pt',c:c});break;
      case 'LineString':c.forEach(pos);out.lengthM+=lineLength(c);out.shapes.push({t:'ln',c:c});break;
      case 'MultiLineString':c.forEach(function(l){l.forEach(pos);out.lengthM+=lineLength(l);out.shapes.push({t:'ln',c:l});});break;
      case 'Polygon':c.forEach(function(rg){rg.forEach(pos);});out.areaM2+=polygonArea(c);out.shapes.push({t:'pg',c:c});checkRings(c);break;
      case 'MultiPolygon':c.forEach(function(pl){pl.forEach(function(rg){rg.forEach(pos);});out.areaM2+=polygonArea(pl);out.shapes.push({t:'pg',c:pl});checkRings(pl);});break;
      case 'GeometryCollection':(g.geometries||[]).forEach(geom);break;
      default:out.errors.push('Unknown geometry type "'+g.type+'".');
    }
  }
  function checkRings(rings){rings.forEach(function(rg){if(rg.length<4)out.errors.push('A polygon ring has fewer than 4 positions.');else{var a=rg[0],b=rg[rg.length-1];if(a[0]!==b[0]||a[1]!==b[1])out.errors.push('A polygon ring is not closed (first and last position differ).');}});}
  try{
    if(obj.type==='FeatureCollection'){
      if(!Array.isArray(obj.features)){out.errors.push('FeatureCollection has no "features" array.');return out;}
      obj.features.forEach(function(f){out.features++;geom(f&&f.geometry);});
    }else if(obj.type==='Feature'){out.features=1;geom(obj.geometry);}
    else geom(obj);
  }catch(e){out.errors.push('Could not read the geometry: '+e.message);}
  if(badRange)out.warnings.push('Some coordinates fall outside longitude ±180 / latitude ±90. The data looks projected (metres or feet), so area and length are not shown.');
  else if(swapped)out.warnings.push('Some coordinates look like latitude, longitude. GeoJSON order is longitude, latitude.');
  if(out.nullGeoms)out.warnings.push(out.nullGeoms+' feature(s) have no geometry.');
  if(out.vertices&&isFinite(bb[0]))out.bbox=bb;
  if(badRange||swapped){out.areaM2=null;out.lengthM=null;}
  out.ok=out.errors.length===0;
  return out;
}

/* simple unit helpers */
function slopeFromDegrees(d){return {deg:d,pct:Math.tan(d*RAD)*100,run:d>0?1/Math.tan(d*RAD):Infinity};}
function slopeFromPercent(p){var d=Math.atan(p/100)/RAD;return {deg:d,pct:p,run:p>0?100/p:Infinity};}
var INDEX={
  ndvi:{name:'NDVI',a:'NIR (B5)',b:'Red (B4)',f:function(a,b){return (a-b)/(a+b);}},
  ndwi:{name:'NDWI',a:'Green (B3)',b:'NIR (B5)',f:function(a,b){return (a-b)/(a+b);}},
  nbr:{name:'NBR',a:'NIR (B5)',b:'SWIR2 (B7)',f:function(a,b){return (a-b)/(a+b);}},
  ndbi:{name:'NDBI',a:'SWIR1 (B6)',b:'NIR (B5)',f:function(a,b){return (a-b)/(a+b);}}
};
function spectralIndex(key,a,b){
  var d=INDEX[key];if(!d)return NaN;
  if(a+b===0)return NaN;
  return d.f(a,b);
}
function landsatReflectance(dn){return dn*0.0000275-0.2;}
function landsatSurfaceTemp(dn){var k=dn*0.00341802+149.0;return {k:k,c:k-273.15,f:(k-273.15)*9/5+32};}

var api={parseCoord:parseCoord,toDMS:toDMS,toUTM:toUTM,fromUTM:fromUTM,epsgUTM:epsgUTM,toWebMercator:toWebMercator,
  haversine:haversine,bearing:bearing,midpoint:midpoint,compass:compass,ringArea:ringArea,polygonArea:polygonArea,lineLength:lineLength,
  inspectGeoJSON:inspectGeoJSON,slopeFromDegrees:slopeFromDegrees,slopeFromPercent:slopeFromPercent,spectralIndex:spectralIndex,INDEX:INDEX,
  landsatReflectance:landsatReflectance,landsatSurfaceTemp:landsatSurfaceTemp,round:r};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.GISMath=api;
})(typeof window!=='undefined'?window:this);
