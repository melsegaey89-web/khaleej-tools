/* GratuityCore: pure calculation engine for the end-of-service calculator.
   Shared by every language page and by tests/gratuity.test.mjs. */
(function(root,factory){
  const m=factory();
  if(typeof module!=='undefined'&&module.exports)module.exports=m;
  root.GratuityCore=m;
})(typeof self!=='undefined'?self:this,function(){
  function anniv(a,k){const d=new Date(a.getTime());d.setUTCFullYear(a.getUTCFullYear()+k);return d;}
  // fractional years of service between two UTC dates (anniversary method)
  function serviceYears(a,b){
    let y=b.getUTCFullYear()-a.getUTCFullYear();
    if(anniv(a,y)>b)y--;
    const p=anniv(a,y),q=anniv(a,y+1);
    return y+(b-p)/(q-p);
  }
  /* opts: {c, salary, start:Date, end:Date, unpaidDays, resign, phReason,
            partPct (number|null), ae ({employer,pension}|null)}
     returns {status:'ok'|'invalid'|'invalid-part'|'belowmin'|'zero'|'outofscope', ...} */
  function compute(o){
    const c=o.c;
    const sal=Number(o.salary);
    if(!isFinite(sal)||sal<=0)return {status:'invalid'};
    if(!(o.start instanceof Date)||isNaN(o.start.getTime()))return {status:'invalid'};
    if(!(o.end instanceof Date)||isNaN(o.end.getTime()))return {status:'invalid'};
    if(o.end<=o.start)return {status:'invalid'};
    let unpaid=Math.floor(Number(o.unpaidDays));
    if(!isFinite(unpaid)||unpaid<0)unpaid=0;
    if(o.ae){
      if(o.ae.employer==='government')return {status:'outofscope',reason:'ae-government'};
      if(o.ae.employer==='difc')return {status:'outofscope',reason:'ae-difc'};
      if(o.ae.employer==='adgm')return {status:'outofscope',reason:'ae-adgm'};
      if(o.ae.pension==='gpssa')return {status:'outofscope',reason:'ae-pension'};
    }
    const resign=!!o.resign&&!c.phBranches;
    let years,phRate=null,lines=[];
    if(c.phBranches){
      phRate={redund:30,retr:15}[o.phReason]||0;
      const eEff=new Date(o.end.getTime()+86400000-unpaid*86400000);
      let m=(eEff.getUTCFullYear()-o.start.getUTCFullYear())*12+(eEff.getUTCMonth()-o.start.getUTCMonth());
      if(eEff.getUTCDate()<o.start.getUTCDate())m--;
      if(m<0)m=0;
      years=Math.floor(m/12)+((m%12)>=6?1:0);
      if(!phRate)return {status:'zero',reason:'ph-no-benefit',years:years};
      lines.push({key:'ph-years',years:years});
    }else{
      years=serviceYears(o.start,o.end)-unpaid/365;
      if(years<0)years=0;
      if(c.round6)years=Math.floor(years)+((years%1)>=0.5?1:0);
    }
    if(years<c.minYears)return {status:'belowmin',years:years,minYears:c.minYears};
    let factor=resign?c.resign(years):1;
    if(resign&&c.employerOnly)factor=0;
    const dayWage=sal/(c.divisor||30);
    let amt=0;
    if(c.months){
      let m=0;
      for(const pr of c.months){if(years<pr[0]){m=pr[1];break;}}
      if(years<1)m=c.months[0][1];
      amt=m*sal;
      lines.push({key:'months',years:years,months:m});
    }else{
      let rem=years,prev=0;
      (phRate?[[Infinity,phRate]]:c.tiers).forEach(function(t){
        const lim=t[0],d=t[1];
        const span=Math.min(rem,lim-prev);
        if(span>0){const a=span*d*dayWage;amt+=a;lines.push({key:'tier',span:span,days:d,amount:a});rem-=span;prev=lim;}
      });
    }
    const capAmt=c.cap*dayWage;
    if(amt>capAmt){amt=capAmt;lines.push({key:'cap'});}
    if(c.minOneMonth&&factor>0&&amt<sal){amt=sal;lines.push({key:'minmonth'});}
    amt*=factor;
    if(resign&&factor<1)lines.push({key:'resignfactor',factor:factor});
    if(o.partPct!=null){
      const pct=Number(o.partPct);
      if(!isFinite(pct)||pct<=0||pct>100)return {status:'invalid-part'};
      amt*=pct/100;
      lines.push({key:'parttime',pct:pct});
    }
    return {status:'ok',amount:Math.round(amt*100)/100,unrounded:amt,years:years,factor:factor,lines:lines};
  }
  return {serviceYears:serviceYears,compute:compute};
});
