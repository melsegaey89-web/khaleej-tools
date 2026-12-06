/* Worldly country profiles: watchlist (localStorage), compare, search */
(function(){
'use strict';
var WL='worldly-watchlist';
function getWL(){try{return JSON.parse(localStorage.getItem(WL)||'[]')}catch(e){return[]}}
function setWL(a){try{localStorage.setItem(WL,JSON.stringify(a))}catch(e){}}
window.wlToggle=function(slug){
  var a=getWL(),i=a.indexOf(slug);
  if(i>=0)a.splice(i,1);else a.push(slug);
  setWL(a);
  document.querySelectorAll('[data-wl="'+slug+'"]').forEach(function(b){
    var on=a.indexOf(slug)>=0;
    b.classList.toggle('on',on);
    b.textContent=on?b.getAttribute('data-on'):b.getAttribute('data-off');
  });
  renderWL();
};
function renderWL(){
  var box=document.getElementById('wlbox');if(!box)return;
  var a=getWL(),D=window.WD||{};
  var html='';
  if(!a.length)html='<p class="cmp-note">'+box.getAttribute('data-empty')+'</p>';
  else{html='<div class="cgrid">'+a.map(function(s){var c=D[s];if(!c)return'';return '<a class="ccard" href="'+c.u+'"><span class="f">'+c.f+'</span><b>'+c.n+'</b></a>'}).join('')+'</div>';}
  box.innerHTML=html;
}
window.wlInitButtons=function(){
  var a=getWL();
  document.querySelectorAll('[data-wl]').forEach(function(b){
    var on=a.indexOf(b.getAttribute('data-wl'))>=0;
    b.classList.toggle('on',on);
    b.textContent=on?b.getAttribute('data-on'):b.getAttribute('data-off');
    b.onclick=function(){wlToggle(b.getAttribute('data-wl'))};
  });
  renderWL();
};
/* compare */
window.cmpRun=function(){
  var out=document.getElementById('cmpout');if(!out)return;
  var picks=[].slice.call(document.querySelectorAll('.cmp-sel select')).map(function(s){return s.value}).filter(Boolean);
  picks=picks.filter(function(v,i){return picks.indexOf(v)===i});
  var D=window.WC||{},S=window.WS||{};
  if(picks.length<2){out.innerHTML='<p class="cmp-note">'+S.pick+'</p>';return}
  var rows=S.rows, html='<table><tr><td></td>'+picks.map(function(p){return '<td>'+D[p].n+'</td>'}).join('')+'</tr>';
  rows.forEach(function(r){
    html+='<tr><td>'+r[0]+'</td>'+picks.map(function(p){var v=D[p][r[1]];return '<td>'+(v==null?'—':v)+'</td>'}).join('')+'</tr>';
  });
  html+='</table>';out.innerHTML=html;
};
/* search */
window.searchInit=function(){
  var inp=document.getElementById('wsearch'),res=document.getElementById('sres');
  if(!inp||!res)return;
  var idx=window.WIDX||[];
  inp.addEventListener('input',function(){
    var q=inp.value.trim().toLowerCase();
    if(!q){res.innerHTML='';return}
    var hits=idx.filter(function(e){return e.t.toLowerCase().indexOf(q)>=0}).slice(0,30);
    res.innerHTML=hits.length?('<div class="cgrid">'+hits.map(function(e){return '<a class="ccard" href="'+e.u+'"><b>'+e.n+'</b><span>'+e.c+'</span></a>'}).join('')+'</div>'):'<p class="cmp-note">'+res.getAttribute('data-none')+'</p>';
  });
};
document.addEventListener('DOMContentLoaded',function(){wlInitButtons();searchInit();});
})();
