/* Worldly prayer-times widget: localized searchable country/city dropdowns + localized methods. Data in /assets/prayer-data.js (Aladhan method IDs as values). */
window.PrayerWidget=(function(){
var lang='ar', alt='en', curSlug='uae', countryMap={}, cityMap={};
var T={
ar:{title:'مواقيت الصلاة',sub:'لأي مدينة في العالم، عبر واجهة Aladhan',city:'المدينة',country:'الدولة',method:'طريقة الحساب',go:'اعرض المواقيت',notfound:'تعذر إيجاد المدينة',next:'الصلاة القادمة: ',fajrtom:'الصلاة القادمة: الفجر غداً',suffix:' هـ',hijri:'ar',note:'المصدر: Aladhan API. المواقيت تقديرية حسب طريقة الحساب المختارة؛ اعتمد دائماً على الجهة الرسمية في بلدك للأذان. آخر تحقق من المصدر: 30 نوفمبر 2026.',prayers:{Fajr:'الفجر',Sunrise:'الشروق',Dhuhr:'الظهر',Asr:'العصر',Maghrib:'المغرب',Isha:'العشاء'}},
en:{title:'Prayer Times',sub:'For any city worldwide, via the Aladhan API',city:'City',country:'Country',method:'Calculation method',go:'Show times',notfound:'City not found',next:'Next prayer: ',fajrtom:'Next prayer: Fajr tomorrow',suffix:' AH',hijri:'en',note:'Source: Aladhan API. Times are estimates per the chosen method; always follow your country official authority. Source last verified: Nov 30, 2026.',prayers:{Fajr:'Fajr',Sunrise:'Sunrise',Dhuhr:'Dhuhr',Asr:'Asr',Maghrib:'Maghrib',Isha:'Isha'}},
ur:{title:'اوقاتِ نماز',sub:'دنیا کے کسی بھی شہر کے لیے، Aladhan API کے ذریعے',city:'شہر',country:'ملک',method:'حساب کا طریقہ',go:'اوقات دکھائیں',notfound:'شہر نہیں ملا',next:'اگلی نماز: ',fajrtom:'اگلی نماز: فجر غداً',suffix:' ہجری',hijri:'en',note:'ذریعہ: Aladhan API۔ اوقات منتخب طریقے کے مطابق تخمینی ہیں؛ اذان کے لیے ہمیشہ اپنے ملک کے سرکاری ادارے پر انحصار کریں۔ ذریعے کی آخری تصدیق: 30 نومبر 2026۔',prayers:{Fajr:'فجر',Sunrise:'طلوعِ آفتاب',Dhuhr:'ظہر',Asr:'عصر',Maghrib:'مغرب',Isha:'عشاء'}}
};
var NAMES_L={ar:'العربية',en:'English',ur:'اردو'};
function $(id){return document.getElementById(id);}
function cname(slug){var c=PRAYER_COUNTRIES[slug];return c?(c[lang]||c.en):slug;}
function cdisplay(city){return city[lang==='ar'?1:(lang==='ur'?2:0)]||city[0];}
function buildCountries(){
  var dl=$('countrylist'); dl.innerHTML=''; countryMap={};
  Object.keys(PRAYER_COUNTRIES).map(function(s){return {s:s,n:cname(s)};})
  .sort(function(a,b){return a.n.localeCompare(b.n,lang);})
  .forEach(function(e){var o=document.createElement('option');o.value=e.n;dl.appendChild(o);countryMap[e.n]=e.s;});
}
function buildCities(){
  var dl=$('citylist'); dl.innerHTML=''; cityMap={};
  (PRAYER_CITIES[curSlug]||[]).forEach(function(c){var n=cdisplay(c);var o=document.createElement('option');o.value=n;dl.appendChild(o);cityMap[n]=c[0];});
}
function buildMethods(){
  var sel=$('method'),cur=sel.value; sel.innerHTML='';
  PRAYER_METHODS.forEach(function(m){var o=document.createElement('option');o.value=m[0];o.textContent=m[lang==='ar'?2:(lang==='ur'?3:1)];sel.appendChild(o);});
  sel.value=(cur!==''?cur:3);
}
function applyLabels(){
  var t=T[lang];
  document.documentElement.lang=lang;
  document.documentElement.dir=(lang==='en'?'ltr':'rtl');
  var lt=$('langToggle');if(lt)lt.textContent=NAMES_L[lang===alt?homeLang:alt];
  $('tTitle').textContent=t.title;$('tSub').textContent=t.sub;
  $('tCity').textContent=t.city;$('tCountry').textContent=t.country;
  $('tMethod').textContent=t.method;$('go').textContent=t.go;$('tNote').textContent=t.note;
}
var homeLang='ar';
function setLang(l){
  var slug=countryMap[$('country').value]||curSlug;
  var cityEn=cityMap[$('city').value]||null;
  lang=l; applyLabels(); buildCountries(); buildCitiesFor(slug); buildMethods();
  $('country').value=cname(slug);
  if(cityEn){var cs=PRAYER_CITIES[slug]||[];for(var i=0;i<cs.length;i++){if(cs[i][0]===cityEn){$('city').value=cdisplay(cs[i]);break;}}}
}
function buildCitiesFor(slug){curSlug=slug;buildCities();}
function init(pageLang,altLang){
  lang=pageLang;homeLang=pageLang;alt=altLang;curSlug='uae';
  applyLabels();buildCountries();buildCities();buildMethods();
  $('country').value=cname('uae');
  var cs=PRAYER_CITIES['uae'];if(cs&&cs.length>1)$('city').value=cdisplay(cs[1]);else if(cs&&cs.length)$('city').value=cdisplay(cs[0]);
  $('country').addEventListener('input',function(){var s=countryMap[this.value];if(s){buildCitiesFor(s);var c=PRAYER_CITIES[s];if(c&&c.length)$('city').value=cdisplay(c[0]);}});
  var ltg=$('langToggle');if(ltg)ltg.addEventListener('click',function(){setLang(lang===alt?homeLang:alt);});
  $('go').addEventListener('click',function(){
    var t=T[lang];
    var slug=countryMap[$('country').value];
    var co=slug?PRAYER_COUNTRIES[slug].en:$('country').value.trim();
    var c=cityMap[$('city').value]||$('city').value.trim();
    if(!c||!co)return;
    fetch('https://api.aladhan.com/v1/timingsByCity?city='+encodeURIComponent(c)+'&country='+encodeURIComponent(co)+'&method='+$('method').value)
    .then(function(r){return r.json();}).then(function(d){
      if(d.code!==200){$('result').style.display='block';$('times').innerHTML='';$('next').textContent=t.notfound;$('hijri').textContent='';return;}
      var tm=d.data.timings,rows='';
      ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'].forEach(function(k){rows+='<tr><td>'+t.prayers[k]+'</td><td>'+tm[k]+'</td></tr>';});
      $('times').innerHTML=rows;
      var h=d.data.date.hijri;
      $('hijri').textContent=h.day+' '+h.month[t.hijri]+' '+h.year+t.suffix;
      var now=new Date(),nxt=null;
      ['Fajr','Dhuhr','Asr','Maghrib','Isha'].forEach(function(k){var p=tm[k].split(':');var dt=new Date(now);dt.setHours(+p[0],+p[1],0,0);if(dt>now&&!nxt)nxt={k:k,dt:dt};});
      $('next').textContent=nxt?t.next+t.prayers[nxt.k]+' '+tm[nxt.k]:t.fajrtom;
      $('result').style.display='block';
    }).catch(function(){$('result').style.display='block';$('next').textContent='Error';});
  });
}
return {init:init};
})();
