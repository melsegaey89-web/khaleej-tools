(function(){
var T={en:'Prices refresh automatically every 60 seconds.',ur:'قیمتیں ہر 60 سیکنڈ میں خود بخود اپ ڈیٹ ہوتی ہیں۔',hi:'भाव हर 60 सेकंड में अपने आप अपडेट होते हैं।',fil:'Awtomatikong nag-a-update ang mga presyo kada 60 segundo.',zh:'价格每60秒自动刷新。',fr:'Les prix se rafraîchissent automatiquement toutes les 60 secondes.'};
var l=(document.documentElement.lang||'en').toLowerCase();l=l.indexOf('fil')===0?'fil':l.slice(0,2);
if(l==='ar'||!T[l]||typeof load!=='function')return;
var st=document.createElement('style');st.textContent='#err.silent{display:none!important}';document.head.appendChild(st);
var u=document.getElementById('updated');
if(u){var n=document.createElement('div');n.className='updated';n.textContent=T[l];u.parentNode.insertBefore(n,u.nextSibling);}
setInterval(function(){
  if(document.hidden)return;
  var E=document.getElementById('err'),t=document.getElementById('times');
  if(!E||!t)return;
  if(!t.innerHTML.trim()){try{load();}catch(e){}return;}
  E.classList.add('silent');
  var p;try{p=load();}catch(e){}
  Promise.resolve(p).then(function(){},function(){}).then(function(){E.classList.remove('silent');E.style.display='none';});
},60000);
})();
