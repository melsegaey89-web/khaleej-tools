/* Worldly design-v2: nav grouping, homepage search filter, live-data state chips. Fails silent: if anything is missing, the page works as before. */
(function(){
var LANG=(document.documentElement.lang||'ar');if(LANG.indexOf('zh')===0)LANG='zh';if(LANG==='tl')LANG='fil';
var T={
ar:{more:'المزيد',ok:'تم التحقق',stale:'قد تكون البيانات قديمة',fail:'تعذّر التحديث',loading:'جارِ التحميل…',unavail:'غير متوفر'},
en:{more:'More',ok:'Verified',stale:'Possibly stale',fail:'Update failed',loading:'Loading…',unavail:'Unavailable'},
ur:{more:'مزید',ok:'تصدیق شدہ',stale:'پرانا ہو سکتا ہے',fail:'اپڈیٹ ناکام',loading:'لوڈ ہو رہا ہے…',unavail:'دستیاب نہیں'},
fr:{more:'Plus',ok:'Vérifié',stale:'Peut-être obsolète',fail:'Échec de la mise à jour',loading:'Chargement…',unavail:'Indisponible'},
hi:{more:'और',ok:'सत्यापित',stale:'पुराना हो सकता है',fail:'अपडेट विफल',loading:'लोड हो रहा है…',unavail:'अनुपलब्ध'},
fil:{more:'Higit pa',ok:'Na-verify',stale:'Maaaring luma',fail:'Nabigo ang update',loading:'Naglo-load…',unavail:'Hindi available'},
zh:{more:'更多',ok:'已验证',stale:'可能已过期',fail:'更新失败',loading:'加载中…',unavail:'不可用'}
};
var t=T[LANG]||T.en;
try{
var nav=document.querySelector('.mainnav');
if(nav){
 var links=nav.querySelectorAll(':scope > a');
 if(links.length>4){
  var d=document.createElement('details');d.className='navmore';
  var s=document.createElement('summary');s.textContent=t.more;d.appendChild(s);
  var m=document.createElement('div');m.className='menu';
  for(var i=4;i<links.length;i++)m.appendChild(links[i]);
  d.appendChild(m);nav.appendChild(d);
  document.addEventListener('click',function(e){if(!d.contains(e.target))d.open=false;});
 }
}
}catch(e){}
try{
var inp=document.getElementById('tool-search');
if(inp){
 inp.addEventListener('input',function(){
  var q=this.value.trim().toLowerCase();
  document.querySelectorAll('.grid').forEach(function(grid){
   var kids=Array.prototype.slice.call(grid.children),cur=null;
   kids.forEach(function(el){
    if(el.classList.contains('gsec')){el._vis=0;cur=el;return;}
    if(el.classList.contains('tool')){
     var show=!q||el.textContent.toLowerCase().indexOf(q)>=0;
     el.style.display=show?'':'none';
     if(show&&cur)cur._vis++;
    }
   });
   kids.forEach(function(el){
    if(el.classList.contains('gsec'))el.style.display=(q&&el._vis===0)?'none':'';
   });
  });
 });
}
}catch(e){}
try{
var u=document.getElementById('updated');
if(u){
 var chip=document.createElement('span');chip.className='statechip loading';chip.textContent='… '+t.loading;
 u.parentNode.insertBefore(chip,u);
 var lastOk=0;
 function errVisible(){var er=document.getElementById('err');return er&&getComputedStyle(er).display!=='none';}
 function set(state,txt){chip.className='statechip '+state;chip.textContent=txt;}
 function refresh(){
  if(errVisible()){set('fail','✕ '+t.fail);return;}
  if(!(u.textContent||'').trim()){set('unavail','– '+t.unavail);return;}
  if(lastOk&&Date.now()-lastOk>120000){set('stale','! '+t.stale);return;}
  set('ok','✓ '+t.ok);
 }
 var mo=new MutationObserver(function(muts){
  muts.forEach(function(m){if(m.target.id==='updated'&&!errVisible())lastOk=Date.now();});
  refresh();
 });
 mo.observe(u,{childList:true,characterData:true,subtree:true});
 var er=document.getElementById('err');if(er)mo.observe(er,{attributes:true,childList:true,characterData:true,subtree:true});
 if(!errVisible())lastOk=Date.now();
 refresh();
 setInterval(refresh,15000);
}
}catch(e){}
})();
