/* FeedCore: shared validation helpers for the live price feeds (gold, crypto).
   Rules: a provider that is down or returns an empty/invalid value must never
   produce a displayed 0; an unsupported currency must be handled explicitly. */
(function(root,factory){
  const m=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=m;
  root.FeedCore=m;
})(typeof self!=='undefined'?self:this,function(){
  // true only for a real, finite, positive number (never 0, null, '', NaN)
  function validPrice(p){
    if(p===null||p===undefined||typeof p==='object'||p==='')return false;
    const n=Number(p);
    return isFinite(n)&&n>0;
  }
  // positive finite FX rate for code, else null (= unsupported/unavailable)
  function fxRate(rates,code){
    if(!rates||typeof rates!=='object')return null;
    const n=Number(rates[code]);
    return isFinite(n)&&n>0?n:null;
  }
  // validate gold-api + er-api payloads; null when anything is empty/invalid
  function goldPayload(g,fx){
    const price=g?Number(g.price):NaN;
    if(!isFinite(price)||price<=0)return null;
    const rates=fx&&typeof fx==='object'?fx.rates:null;
    if(!rates||typeof rates!=='object')return null;
    if(!fxRate(rates,'USD')&&!fxRate(rates,'AED'))return null;
    return {price:price,rates:rates,updatedAt:(g&&g.updatedAt)||null};
  }
  // display text for a price cell: '—' instead of ever printing 0
  function priceText(p){
    return validPrice(p)?Number(p).toLocaleString('en',{maximumFractionDigits:2}):'—';
  }
  return {validPrice,fxRate,goldPayload,priceText};
});
