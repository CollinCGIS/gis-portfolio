(function(){
'use strict';
var S = window.SITE_DATA || {};
var esc = window.GISUI.esc;
var $ = function(id){ return document.getElementById(id); };

/* [bracketed] values render highlighted so placeholders are obvious */
function ph(s){
  return esc(String(s == null ? '' : s)).replace(/\[[^\]]+\]/g, function(m){
    return '<mark class="ph-text">' + m + '</mark>';
  });
}

var SERVICES = [
 {t:'Remote sensing and imagery analysis',
  p:'Land cover and impervious surface classification, tree canopy mapping, multi-date change detection, and historical imagery review. Supervised and object-based classification, with accuracy reported as a confusion matrix rather than asserted.',
  d:['Classified rasters and vector derivatives','Accuracy assessment with per-class figures','Change statistics by reporting unit']},
 {t:'Lidar analysis',
  p:'Bare-earth and surface model derivation, canopy height and vegetation structure metrics, point cloud classification, microtopographic feature detection, and vegetation clearance analysis for utility corridors.',
  d:['Terrain and canopy height models','Structure and density metrics','Classified point clouds','Clearance and encroachment reporting']},
 {t:'Habitat and ecological assessment',
  p:'Habitat and land cover mapping, species occurrence compilation from GBIF, iNaturalist and eBird through a documented cleaning pipeline, habitat suitability modelling, connectivity analysis, and biodiversity metrics for reporting.',
  d:['Habitat and condition maps','Species inventories with conservation status','Suitability surfaces with response curves','Connectivity and corridor analysis']},
 {t:'Water and watershed analysis',
  p:'Watershed delineation and characterisation, wetland probability mapping from lidar microtopography, water quality trend testing with stated significance, nutrient loading estimates, and inundation scenarios.',
  d:['Watershed characterisations','Trend tables with test statistics','Wetland and inundation probability surfaces','Scenario comparison maps']},
 {t:'Siting and suitability analysis',
  p:'Multi-criteria suitability with documented weighting, solar and corridor siting, restoration prioritisation, and constraint mapping. Hard exclusions kept separate from preferences, and weightings tested for sensitivity rather than presented as settled.',
  d:['Suitability surfaces','Ranked candidate tables','Exclusion and constraint maps','Weight sensitivity analysis']},
 {t:'Data management and repeatable workflows',
  p:'GIS data library organisation, metadata and projection standards, screening workflows that run consistently across sites and portfolios, Python and ArcPy automation, and script tools so colleagues without GIS training can run an analysis themselves.',
  d:['Documented, parameterised workflows','Script tools with validation','Data library structure and naming standards','QA checklists for inputs']},
 {t:'Cartography and deliverables',
  p:'Maps and figures for reports, regulatory filings and client presentations. Titles that state the finding, legends written as copy rather than inherited from field names, and a credits block carrying source, data vintage and projection on every figure.',
  d:['Print and screen map series','Figure sets for reports and decks','GIS files and spreadsheet summaries in the receiving team’s format']}
];

function renderServices(){
  $('svc').innerHTML = SERVICES.map(function(s, i){
    return '<div class="svcrow"><span class="sn">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<div class="body"><h2>' + esc(s.t) + '</h2><p>' + esc(s.p) + '</p></div>' +
      '<div class="del"><h3>Typical deliverables</h3><ul>' +
      s.d.map(function(d){ return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></div></div>';
  }).join('');
}

var GEOENG = [
 {t:'Groundwater Report Builder', v:'0.1.0',
  p:'Water levels, flow direction, plume maps and trend tests from monitoring data, in one run. Universal kriging with cross-validation, ordinary kriging of log concentration, Mann-Kendall with Sen slopes classified by the MAROS rules.',
  d:['Elevation contours and flow arrows','Isoconcentration plume maps','Trend table and exceedance table','Self-contained HTML report']},
 {t:'Borehole Hub', v:'0.2.0',
  p:'AGS4 and DIGGS import through to boring logs, cross-sections, subsurface surfaces and SPT liquefaction screening, with 3D borings for the QGIS 3D view or ArcGIS Pro scenes.',
  d:['One-page boring logs','Cross-sections on any alignment','Top-of-rock and thickness surfaces','LPI and settlement by boring']},
 {t:'Pipeline Class Location and HCA', v:'0.3.0',
  p:'49 CFR 192.5 class locations and 192.903 high consequence areas along a gas transmission line, with the 192.611 design-pressure review flagged where MAOP exceeds the new class.',
  d:['Class location segments with stationing','HCA segments and impact zone','Tabloid alignment sheet','Design-pressure review list']},
 {t:'Culvert and Inlet Capacity Screener', v:'0.4.0',
  p:'DEM watershed delineation, peak flows by the rational method and NRCS TR-55, culvert hydraulics under FHWA HDS-5 and curb inlet capacity under HEC-22.',
  d:['Watersheds and flow paths','Culvert screening with headwater and status','Performance curves','Inlet spread and carryover']},
 {t:'Lead Service Line Inventory Builder', v:'0.5.0',
  p:'EPA Lead and Copper Rule Improvements categorisation, a likelihood model for unknown lines with cross-validated performance, and a ten-year replacement program.',
  d:['Inventory by LCRI category','Likelihood for unknown lines','Ranked work packages by year','Public inventory and notification list']}
];

var SATOOLS = [
 {n:'166', t:'Spatial Analyst tools', p:'Across 21 toolsets: Conditional, Density, Distance, Extraction, Generalization, Hydrology, Interpolation, Local, Map Algebra, Math, Neighborhood, Overlay, Raster Creation, Reclass, Surface and Zonal.'},
 {n:'75',  t:'3D Analyst tools', p:'TIN creation and editing, TIN and raster conversion, surface volume and difference, line of sight, sight lines, intervisibility, skyline, extrusion to multipatch solids and minimum bounding volume.'},
 {n:'1',   t:'Suitability Modeler', p:'Criteria transformed by categories, class ranges or continuous functions, weighted and previewed live on the map, with restricted locations, templates for solar farm and habitat siting, and Locate Regions to find the best sites.'},
 {n:'\u2014', t:'ArcGIS-style environments', p:'Processing extent, cell size, snap raster and mask honoured by every tool, matching ArcGIS defaults \u2014 inputs combined over their intersection at the largest cell size unless told otherwise.'}
];

function renderSoftware(){
  var g = $('geoeng');
  if(g) g.innerHTML = GEOENG.map(function(s, i){
    return '<div class="svcrow"><span class="sn">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<div class="body"><h2>' + esc(s.t) + ' <small class="ver">' + esc(s.v) + '</small></h2><p>' + esc(s.p) + '</p></div>' +
      '<div class="del"><h3>Outputs</h3><ul>' + s.d.map(function(d){ return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></div></div>';
  }).join('');
  var a = $('satools');
  if(a) a.innerHTML = SATOOLS.map(function(s){
    return '<div class="sacard"><div class="num">' + s.n + '</div><div><h3>' + esc(s.t) + '</h3><p>' + esc(s.p) + '</p></div></div>';
  }).join('');
}

function renderIdentity(){
  var name = S.name || '';
  $('brand-name').innerHTML = ph(name);

  $('years-line').innerHTML = S.years
    ? ph('Based in ' + S.location + ', with ' + S.years + ' years of professional GIS experience.')
    : '';

  $('about-lead').innerHTML = ph('I am ' + name + ', an environmental GIS analyst with ' +
    S.years + ' years of professional experience in spatial analysis and remote sensing, based in ' +
    S.location + '.');

  $('contact-list').innerHTML =
    '<div><dt>Email</dt><dd>' + ph(S.email) + '</dd></div>' +
    '<div><dt>Phone</dt><dd>' + ph(S.phone) + '</dd></div>' +
    '<div><dt>Location</dt><dd>' + ph(S.location) + '</dd></div>';

  $('foot-line').innerHTML = ph(name + ' · Environmental GIS · ' + S.location);

  var tile = $('gallery-tile');
  if(S.galleryUrl){
    tile.href = S.galleryUrl;
    var nav = document.querySelector('#nav');
    var a = document.createElement('a');
    a.href = S.galleryUrl; a.textContent = 'Projects';
    nav.appendChild(a);
  } else {
    tile.querySelector('.go').textContent = 'Link pending';
    tile.removeAttribute('href');
    tile.style.cursor = 'default';
  }
}

/* ---------- routing ---------- */
var PAGES = ['home','services','software','methods','tools','about'];
var SUB = {};
['heat','water','fire','coast','air'].forEach(function(k){ SUB[k] = 'methods'; });
Array.prototype.forEach.call(document.querySelectorAll('.tool[id]'), function(t){ SUB[t.id] = 'tools'; });

function show(){
  var h = (location.hash || '#home').slice(1);
  var page = PAGES.indexOf(h) > -1 ? h : (SUB[h] || 'home');
  PAGES.forEach(function(p){ $('page-' + p).hidden = (p !== page); });
  Array.prototype.forEach.call(document.querySelectorAll('#nav a'), function(a){
    if(a.getAttribute('href') === '#' + page) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if(page === 'methods' && window.GIS) window.GIS.initDemos();
  var target = SUB[h] ? $(h) : null;
  if(target) target.scrollIntoView(); else window.scrollTo(0, 0);
}

function initTheme(){
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('gis-theme');
    if(saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  } catch(e){}
  $('theme-btn').addEventListener('click', function(){
    var cur = root.getAttribute('data-theme') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var nxt = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nxt);
    try { localStorage.setItem('gis-theme', nxt); } catch(e){}
  });
}

renderServices();
renderSoftware();
renderIdentity();
initTheme();
if(window.GIS) window.GIS.initBand();
window.addEventListener('hashchange', show);
show();
})();
