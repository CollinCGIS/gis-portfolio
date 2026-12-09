(function(){
'use strict';
/* Built tools first, then the planned catalogue. */
var P = (window.PROJECTS_BUILT || []).concat(window.PROJECTS_DATA || []);
var SITE = window.SITE_DATA || {};
var esc = window.GISUI.esc;
var $ = function(id){ return document.getElementById(id); };

var STATUS = {
  complete: ['live',  'Complete'],
  active:   ['warn',  'In progress'],
  planned:  ['outline','Planned']
};
var THEMES = [];
P.forEach(function(p){ if(THEMES.indexOf(p.theme) < 0) THEMES.push(p.theme); });

var fTheme = 'all', fStatus = 'all';

function pill(status){
  var s = STATUS[status] || STATUS.planned;
  return '<span class="pill ' + s[0] + '"><i></i>' + s[1] + '</span>';
}

function counts(){
  var c = {complete:0, active:0, planned:0};
  P.forEach(function(p){ if(c[p.status] !== undefined) c[p.status]++; });
  return c;
}

/* ---------- index ---------- */
function renderFilters(){
  var themeRow = '<div class="frow"><span class="flab">Theme</span>' +
    '<button class="fbtn" type="button" data-t="all" aria-pressed="' + (fTheme === 'all') + '">All</button>' +
    THEMES.map(function(t){
      return '<button class="fbtn" type="button" data-t="' + esc(t) + '" aria-pressed="' + (fTheme === t) + '">' + esc(t) + '</button>';
    }).join('') + '</div>';
  var c = counts();
  var statusRow = '<div class="frow"><span class="flab">Status</span>' +
    '<button class="fbtn" type="button" data-s="all" aria-pressed="' + (fStatus === 'all') + '">All</button>' +
    ['complete','active','planned'].map(function(s){
      return '<button class="fbtn" type="button" data-s="' + s + '" aria-pressed="' + (fStatus === s) + '">' +
        STATUS[s][1] + ' (' + c[s] + ')</button>';
    }).join('') + '</div>';
  $('filters').innerHTML = themeRow + statusRow;

  Array.prototype.forEach.call($('filters').querySelectorAll('[data-t]'), function(b){
    b.addEventListener('click', function(){ fTheme = b.dataset.t; renderFilters(); renderCards(); });
  });
  Array.prototype.forEach.call($('filters').querySelectorAll('[data-s]'), function(b){
    b.addEventListener('click', function(){ fStatus = b.dataset.s; renderFilters(); renderCards(); });
  });
}

function visible(){
  return P.filter(function(p){
    return (fTheme === 'all' || p.theme === fTheme) && (fStatus === 'all' || p.status === fStatus);
  });
}

function renderCards(){
  var list = visible();
  /* completed work first, then in progress, then planned */
  var order = {complete:0, active:1, planned:2};
  list = list.slice().sort(function(a, b){ return (order[a.status] - order[b.status]); });

  if(!list.length){
    $('cards').innerHTML = '<li class="empty">No projects match that combination.</li>';
    return;
  }
  $('cards').innerHTML = list.map(function(p){
    return '<li><a class="pcard" href="#' + esc(p.id) + '">' +
      '<span class="num">' + esc(p.n) + '</span>' +
      '<span class="mid"><h3>' + esc(p.title) + '</h3>' +
      '<p>' + esc(p.goal) + '</p>' +
      '<span class="tags">' + p.methods.map(function(m){ return '<span>' + esc(m) + '</span>'; }).join('') + '</span></span>' +
      '<span class="right">' + pill(p.status) + '<span class="pill">' + esc(p.theme) + '</span></span>' +
      '</a></li>';
  }).join('');
}

/* ---------- live maps ---------- */
var MAPS = window.MAPS_DATA || [];
function mapFor(projectId){
  for(var i = 0; i < MAPS.length; i++) if(MAPS[i].project === projectId) return MAPS[i];
  return null;
}

/* One embed block. The frame is lazy so four maps do not all load at once, and the
   direct link sits beneath it because an unshared map renders nothing in a frame. */
function embed(m, heading){
  return '<div class="mapembed">' +
    (heading ? '<h2>' + esc(heading) + '</h2>' : '') +
    '<div class="frame"><iframe src="' + esc(window.MAPS_EMBED(m.id)) + '" loading="lazy" ' +
      'title="' + esc(m.title) + ' on GIS Cloud" ' +
      'referrerpolicy="no-referrer-when-downgrade"></iframe></div>' +
    '<p class="framenote">' + esc(m.reads) + ' ' +
      '<a href="' + esc(window.MAPS_DIRECT(m.id)) + '" target="_blank" rel="noopener">' +
      'Open the full map &rarr;</a> ' +
      '<span class="dim">If the map is blank it has not been shared publicly yet.</span></p>' +
    '</div>';
}

function renderMaps(){
  if(!MAPS.length){
    $('maplist').innerHTML = '<p class="empty">No published maps yet.</p>';
    return;
  }
  $('maplist').innerHTML = MAPS.map(function(m){
    var proj = null;
    for(var i = 0; i < P.length; i++) if(P[i].id === m.project){ proj = P[i]; break; }
    return '<article class="mapcard">' +
      '<div class="mhead">' +
        '<h2>' + esc(m.title) + '</h2>' +
        '<p class="msub">' + esc(m.subtitle) + ' &middot; ' + esc(m.place) + '</p>' +
        '<p>' + esc(m.blurb) + '</p>' +
        '<dl class="mmeta">' +
          '<dt>Coordinate system</dt><dd>' + esc(m.crs) + '</dd>' +
          '<dt>Layers</dt><dd>' + m.layers.map(function(l){ return esc(l); }).join(' &middot; ') + '</dd>' +
        '</dl>' +
        (proj ? '<p class="mlink"><a href="#' + esc(proj.id) + '">' +
          'How this was built &rarr;</a></p>' : '') +
      '</div>' +
      embed(m) +
      '</article>';
  }).join('');
}

/* ---------- detail ---------- */
function figures(p){
  if(p.maps && p.maps.length){
    return '<div class="figs">' + p.maps.map(function(m){
      return '<figure class="mapslot"><img src="' + esc(m.src) + '" alt="' + esc(m.alt || p.title) + '">' +
        (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }
  var msg = p.status === 'active'
    ? 'This analysis is underway. The finished figures will appear here.'
    : 'Not started yet. The finished figures will appear here.';
  return '<figure class="mapslot"><div class="mapslot-empty">' +
    '<span class="pill outline">No figures yet</span><p>' + msg + '</p></div></figure>';
}

function renderDetail(p){
  var i = P.indexOf(p);
  var prev = i > 0 ? P[i - 1] : null;
  var next = i < P.length - 1 ? P[i + 1] : null;

  var html = '<a class="back" href="#index">← All projects</a>' +
    '<div class="dhead"><div class="pills">' + pill(p.status) +
      '<span class="pill">' + esc(p.theme) + '</span><span class="pill outline">' + esc(p.n) + '</span></div>' +
      '<h1>' + esc(p.title) + '</h1>' +
      '<p class="goal">' + esc(p.goal) + '</p>' +
      '<div class="dmeta"><span>' + esc(p.location) + '</span></div></div>' +
    '<div class="dbody"><div class="dmain">' +
      (mapFor(p.id) ? embed(mapFor(p.id), 'Live web map') : '') +
      '<div class="dsec"><h2>Output</h2>' + figures(p) + '</div>' +
      '<div class="dsec"><h2>Approach</h2><ol>' +
        p.approach.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
      '<div class="caveat"><strong>Known limitation</strong>' + esc(p.caveat) + '</div>' +
    '</div><div class="dside">' +
      '<div class="dsec"><h2>Methods</h2><ul>' +
        p.methods.map(function(m){ return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="dsec"><h2>Data sources</h2><dl class="dlist">' +
        p.data.map(function(d){
          return d[1] ? '<dd><a href="' + esc(d[1]) + '">' + esc(d[0]) + '</a></dd>'
                      : '<dd><span>' + esc(d[0]) + '</span></dd>';
        }).join('') + '</dl></div>' +
      '<div class="dsec"><h2>Deliverables</h2><ul>' +
        p.deliverables.map(function(d){ return '<li>' + esc(d) + '</li>'; }).join('') + '</ul></div>' +
      (p.links && p.links.length
        ? '<div class="dsec"><h2>Try it</h2><dl class="dlist">' +
            p.links.map(function(l){ return '<dd><a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a></dd>'; }).join('') +
          '</dl></div>'
        : '') +
    '</div></div>' +
    '<div class="nextprev">' +
      (prev ? '<a href="#' + esc(prev.id) + '">← ' + esc(prev.title) + '</a>' : '<span></span>') +
      (next ? '<a href="#' + esc(next.id) + '">' + esc(next.title) + ' →</a>' : '<span></span>') +
    '</div>';
  $('detail').innerHTML = html;
}

/* ---------- routing ---------- */
function show(){
  var h = (location.hash || '#index').slice(1);
  var p = null;
  for(var i = 0; i < P.length; i++){ if(P[i].id === h){ p = P[i]; break; } }

  $('view-index').hidden = true;
  $('view-maps').hidden = true;
  $('view-detail').hidden = true;

  if(h === 'maps'){
    renderMaps();
    $('view-maps').hidden = false;
  } else if(p){
    renderDetail(p);
    $('view-detail').hidden = false;
  } else {
    $('view-index').hidden = false;
  }
  window.scrollTo(0, 0);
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

function initLinks(){
  var a = $('practice-link');
  if(!a) return;
  if(SITE.practiceUrl){ a.href = SITE.practiceUrl; }
  else { a.removeAttribute('href'); a.classList.add('pill'); }
}

renderFilters();
renderCards();
initTheme();
initLinks();
window.addEventListener('hashchange', show);
show();
})();
