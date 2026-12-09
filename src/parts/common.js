(function(){
'use strict';
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function copy(text,btn){
  function done(ok){var o=btn.dataset.label||btn.textContent;btn.dataset.label=o;btn.textContent=ok?'Copied':'Select and copy';setTimeout(function(){btn.textContent=o;},1400);}
  function fallback(){
    var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}document.body.removeChild(ta);done(ok);
  }
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){done(true);},fallback);return;}
  }catch(e){}
  fallback();
}
window.GISUI={esc:esc,copy:copy};
})();
