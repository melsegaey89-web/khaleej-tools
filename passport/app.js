import data from './data.js';
import {ui,languages} from './strings.js';
import {citizenship} from './citizenship.js';
const methods={eta:2,'visa-on-arrival':3,evisa:4,embassy:5,unstated:6};
const amounts=['AED','USD','EUR','GBP','CAD','AUD','CNY','EGP','HKD','INR','JPY','PHP','PKR','SAR','SGD','THB'];
const groups=[[0,1,2,3,4,5,6,7,8,9],[0,1],[3,4,5,6],[2,7,8,9]];
const setup=(s)=>({lang:'ar',p:'',d:'',f:'0',o:'',from:'',to:'',nights:'7',date:'',adults:'1',currency:'AED',flight:'',hotel:'',cit:'',...s});
function el(tag, cls, text){const x=document.createElement(tag); if(cls)x.className=cls; if(text!==undefined&&text!==null)x.textContent=text;return x;}
function validLink(href){try{const u=new URL(href);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}}
function link(label,href){const safe=validLink(href);if(!safe)return el('span','wp-muted',label);const a=el('a','wp-link',label);a.href=safe;a.target='_blank';a.rel='noopener noreferrer';return a;}
function field(label,control){const l=el('label','wp-field');l.append(el('span','',label),control);return l;}
function opt(s,value,label,disabled=false){const o=new Option(label,value);o.disabled=disabled;s.add(o);}
function fill(s,values,selected){s.replaceChildren();for(const [v,l,d] of values)opt(s,v,l,d);s.value=selected; if(s.selectedIndex<0)s.selectedIndex=0;}
function selector(id,values,value,handler){const s=el('select');s.id=id;fill(s,values,value);s.addEventListener('change',()=>handler(s.value));return s;}
function input(id,type,value,handler){const x=el('input');x.id=id;x.type=type;x.value=value;x.addEventListener('input',()=>handler(x.value));return x;}
function section(title,id){const a=el('section','wp-panel');a.id=id;a.append(el('h2','wp-section-title',title));return a;}
function datePlus(date,n){const t=Date.parse(date+'T00:00:00Z');return Number.isFinite(t)?new Date(t+n*86400000).toISOString().slice(0,10):'';}
function search(base,params){const u=new URL(base);u.search=new URLSearchParams(params);return u.href;}
function formatMoney(v,c,l){try{return new Intl.NumberFormat(l+'-u-nu-latn',{style:'currency',currency:c,currencyDisplay:'code'}).format(v);}catch{return c+' '+v;}}
function airportValues(c){return Object.entries(data.airports[c]||{}).sort((a,b)=>a[1][0].localeCompare(b[1][0])||a[0].localeCompare(b[0])).map(([k,[city,n]])=>[k,`${city} · ${n} (${k})`]);}
const expected={3:'visa-on-arrival',4:'evisa',5:'embassy',2:'eta'};
function permittedOptions(row,d){return row[7].map(id=>[id,data.visa[d][id]]).filter(([id,v])=>v&&((d==='GB'&&id==='standard-visitor')||(expected[row[0]]?v[1]===expected[row[0]]:row[0]===6)));}
const add=(parent,...children)=>{for(const child of children)if(child)parent.append(child);};
export function mount(root, initial={}){
 const st=setup(initial);
 function render(){
  const l=Object.hasOwn(ui,st.lang)?st.lang:'ar'; const tr=ui[l]; const isolate=(v)=>'\u2066'+v+'\u2069'; const langs=Object.entries(languages); root.lang=l; root.dir=['ar','ur'].includes(l)?'rtl':'ltr';root.classList.add('wp');
  const regions=new Intl.DisplayNames([l],{type:'region',fallback:'none'}), coll=new Intl.Collator(l);const names=Object.fromEntries(Object.entries(data.country).map(([c,[n]])=>[c,c==='XK'?(l==='ar'?'كوسوفو':'Kosovo'):regions.of(c)||n]));const countries=Object.keys(names).sort((a,b)=>coll.compare(names[a],names[b]));
  const countryOptions=[[ '',tr.choose],...countries.map(c=>[c,names[c]])];
  const banner=el('div','wp-hero');
  const nav=el('div','wp-nav');add(nav,link(tr.home,'https://itsworldly.com/'),selector('wp-language',langs,l,v=>{st.lang=v;if(initial.site){document.documentElement.lang=v;document.documentElement.dir=['ar','ur'].includes(v)?'rtl':'ltr';document.title=ui[v].title+' | Worldly';history.replaceState(null,'',(v==='ar'?'/':'/'+v+'/')+'passport/');}render();root.querySelector('#wp-language')?.focus();}));nav.lastElementChild.setAttribute('aria-label','Language / اللغة');
  add(banner,nav,el('p','wp-kicker',l==='ar'?'Worldly / العالم بين يديك':'Worldly / PASSPORTS'),el('h1','',tr.title),el('p','wp-intro',tr.intro));
  const entry=section(tr.explore,'wp-entry');
  const selections=el('div','wp-grid wp-main-grid');const passport=selector('wp-passport',countryOptions,st.p,v=>{st.p=v;st.d='';refreshEntry();});
  const filters=selector('wp-filter',['all','exempt','required','other'].map((s,i)=>[String(i),tr[s]]),st.f,v=>{st.f=v;st.d='';refreshEntry();});
  const dest=selector('wp-destination',[[ '',tr.choose]],st.d,v=>{st.d=v;st.to='';refreshCountry();});
  add(selections,field(tr.passport,passport),field(tr.filter,filters),field(tr.destination,dest));
  const count=el('p','wp-muted');count.setAttribute('aria-live','polite'); const entryResult=el('div','wp-entry-result');entryResult.setAttribute('aria-live','polite');
  add(entry,selections,count,el('p','wp-note',tr.note),entryResult);
  const places=section(tr.places,'wp-places'); const placesContent=el('div','wp-sub');add(places,placesContent);
  const travel=section(tr.travel,'wp-travel'); const form=el('div','wp-grid');
  const o=selector('wp-origin-country',countryOptions,st.o,v=>{st.o=v;st.from='';refreshAirports();refreshSearch();});
  const from=selector('wp-from',[],st.from,v=>{st.from=v;refreshSearch();}); const to=selector('wp-to',[],st.to,v=>{st.to=v;refreshSearch();});
  const date=input('wp-date','date',st.date,v=>{st.date=v;refreshSearch();});const now=new Date();date.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);date.max=datePlus(date.min,330);
  const night=selector('wp-nights',Array.from({length:365},(_,i)=>[String(i+1),String(i+1)]),st.nights,v=>{st.nights=v;refreshSearch();});
  const adults=selector('wp-adults',Array.from({length:9},(_,i)=>[String(i+1),String(i+1)]),st.adults,v=>{st.adults=v;refreshSearch();});
  add(form,field(tr.date,date),field(tr.nights,night),field(tr.adults,adults),field(tr.fromCountry,o),field(tr.from,from),field(tr.to,to));
  const summary=el('p','wp-trip');summary.setAttribute('aria-live','polite'); const stayNote=el('p','wp-note');stayNote.hidden=true;
  const provider=el('div','wp-comparisons');
  const budget=el('details','wp-budget'); const priceGrid=el('div','wp-grid');
  const cur=selector('wp-currency',amounts.map(c=>[c,c]),st.currency,v=>{st.currency=v;refreshSearch();});
  const fc=input('wp-flight-cost','number',st.flight,v=>{st.flight=v;refreshTotal();});const hc=input('wp-hotel-cost','number',st.hotel,v=>{st.hotel=v;refreshTotal();}); for(const a of [fc,hc]){a.min='0';a.step='0.01';a.max='10000000';a.inputMode='decimal';}
  const total=el('output','wp-total');total.setAttribute('aria-live','polite');total.setAttribute('for','wp-currency wp-adults wp-nights wp-flight-cost wp-hotel-cost');
  add(priceGrid,field(tr.money,cur),field(tr.flightCost,fc),field(tr.hotelCost,hc));add(budget,el('summary','',tr.totals),el('p','wp-muted',tr.incomplete),priceGrid,total,el('p','wp-muted',tr.estimateOnly));
  add(travel,form,summary,stayNote,provider,el('p','wp-note',tr.noLive),el('p','wp-muted',tr.travelNote),budget);
  const citizen=section(tr.exploreCitizenship,'wp-citizenship');
  const cc=Object.keys(citizenship).sort((a,b)=>coll.compare(names[a],names[b]));
  const citizenResult=el('div','wp-sub');citizenResult.setAttribute('aria-live','polite');
  add(citizen,el('p','wp-note',tr.planningOnly),field(tr.showCit,selector('wp-cit-country',[[ '',tr.choose],...cc.map(c=>[c,names[c]])],st.cit,v=>{st.cit=v;refreshCitizen();})),citizenResult);
  const credit=el('footer','wp-foot');add(credit,el('span','',`${tr.countryDate}: ${isolate(data.date)} · ${isolate('v'+data.version)}`),link('TravelRequirements.info / AXG Sp. z o.o. (CC BY 4.0, adapted)','https://travelrequirements.info/en/data/'),link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'),link('OurAirports','https://ourairports.com/data/'));
  root.replaceChildren(banner,entry,places,travel,citizen,credit);
  function refreshEntry(){
   const map=data.rows[st.p]||{}; const active=groups[Number(st.f)]||groups[0];const possible=countries.filter(c=>map[c]&&active.includes(map[c][0]));
   if(!possible.includes(st.d))st.d='';fill(dest,[[ '',tr.choose],...possible.map(c=>[c,names[c]])],st.d);
   dest.disabled=!possible.length;filters.disabled=!st.p;count.textContent=!st.p?'':possible.length?`${possible.length} · ${tr[['all','exempt','required','other'][Number(st.f)]]}`:tr.none;
   refreshCountry();
  }
  function refreshCountry(){
   const row=data.rows[st.p]?.[st.d]; entryResult.replaceChildren();places.hidden=!row;travel.hidden=!row;if(!row)return;
   const [status,days,window,period,source,checked,specific]=row; const ukVisitor=st.d==='GB'&&row[7].includes('standard-visitor'); const sixMonths={ar:'6 أشهر',en:'6 months',ur:'6 ماہ',fil:'6 na buwan',zh:'6 个月',fr:'6 mois',hi:'6 महीने'}[l]; const head=el('div','wp-rule');const name=el('h3','',names[st.d]);const badge=el('span','wp-badge '+([0,1].includes(status)?'wp-free':status===9?'wp-neutral':'wp-required'),ukVisitor?tr['status4']+' · UKVI':tr['status'+status]);
   add(head,name,badge);entryResult.append(head);
   if(![1,8].includes(status)){
    const d=ukVisitor?sixMonths:days?period?`${days} ${tr.daysOf} ${period} ${tr.days}`:`${days} ${tr.days}${window===3?' / '+tr.perEntry:''}`:tr.unknown;
    add(entryResult,el('p','wp-stay',`${tr.stay}: ${d}`));
   }
   add(entryResult,el('p','wp-muted',`${tr.checked}: ${checked?isolate(checked):tr.unknown}${specific?'':' · '+tr.policy}`));
   if(source)add(entryResult,link(tr.official,data.urls[source]));
   if([2,3,4,5,6,7].includes(status)){
    const vs=permittedOptions(row,st.d);add(entryResult,el('h4','',tr.options),el('p','wp-muted',tr.visaNote));
    if(!vs.length)add(entryResult,el('p','wp-note',tr.noOptions));
    const vsWrap=el('div','wp-card-grid');
    for(const [id,v] of vs){
     const uk=st.d==='GB'&&id==='standard-visitor';const card=el('article','wp-card');const [label,m,fee,ccy,stay,valid,apply,ref,verified,,fRef,sRef,vRef]=v;
     const sourceKeys=new Set();const fact=(desc,val,refKey,linkText)=>{const p=el('p','wp-line');add(p,el('span','wp-muted',desc),el('strong','',val)); if(refKey&&!sourceKeys.has(refKey)){sourceKeys.add(refKey);add(p,link(linkText,data.urls[refKey]));}return p;};
     add(card,el('h5','',label),el('p','wp-muted',uk?'eVisa (UKVI)':m==='embassy'?tr.consularFormat:tr['status'+(methods[m]??6)]));
     add(card,fact(tr.fees,fee===null?tr.unknown:formatMoney(fee,ccy,l),fRef,tr.officialFee),fact(tr.stay,uk?sixMonths:stay?`${stay} ${tr.days}`:tr.unknown,sRef,tr.officialDuration),fact(tr.validity,valid?`${valid} ${tr.days}`:tr.unknown,vRef,tr.officialDuration));
     const links=el('div','wp-links');if(apply&&m!=='visa-on-arrival')add(links,link(tr.apply,data.urls[apply]));if(ref&&!sourceKeys.has(ref))add(links,link(tr.source,data.urls[ref]));
     if(uk)add(links,link('UKVI: eVisa', 'https://www.gov.uk/government/publications/updates-on-the-move-to-evisas/updates-on-the-move-to-evisas'));
     add(card,el('p','wp-muted',`${tr.checked}: ${verified?isolate(verified):tr.unknown}`),links);vsWrap.append(card);
    }add(entryResult,vsWrap);
   }
   placesContent.replaceChildren();const known=data.land[st.d]||[]; const cards=el('div','wp-card-grid');for(const [en,ar,city,href] of known){const a=el('article','wp-card');add(a,el('h4','',l==='ar'?ar:en),el('p','wp-muted',city),link(tr.tickets,href));cards.append(a);}add(placesContent,known.length?cards:el('p','wp-muted',tr.notCovered),el('p','wp-muted',tr.more),link(tr.heritage,'https://whc.unesco.org/en/list/'),el('span','wp-space'),link('Wikivoyage',search('https://en.wikivoyage.org/w/index.php',{search:data.country[st.d][0]})));
   refreshAirports();refreshSearch();
  }
  function refreshAirports(){
   for(const [s,c,k] of [[from,st.o,'from'],[to,st.d,'to']]){const found=airportValues(c);fill(s,[[ '',found.length?tr.pickAirport:tr.noAirport],...found],st[k]);s.disabled=!found.length;st[k]=s.value;}
  }
  function refreshSearch(){
   const n=Number(st.nights)||7;const end=st.date&&date.validity.valid?datePlus(st.date,n):''; const a=st.adults;const row=data.rows[st.p]?.[st.d];
   summary.textContent=end?`${tr.checkIn}: ${isolate(end)} · ${n} ${tr.nights}`:'';
   stayNote.hidden=!row?.[1]||n+1<=row[1];stayNote.textContent=tr.overStay;
   const fly=el('div','wp-card'),beds=el('div','wp-card');add(fly,el('h3','',tr.flights));add(beds,el('h3','',tr.lodging));
   const flightLinks=el('div','wp-links');const hotelLinks=el('div','wp-links');
   if(end&&st.from&&st.to&&st.from!==st.to){
    const k=st.from.toLowerCase(),m=st.to.toLowerCase();
    add(flightLinks,link('Skyscanner',search('https://www.skyscanner.net/g/referrals/v1/flights/day-view/',{origin:k,destination:m,outboundDate:st.date,inboundDate:end,adultsv2:a,currency:st.currency})),link('KAYAK',`https://www.kayak.com/flights/${st.from}-${st.to}/${st.date}/${end}/${a}adults`),link('Expedia',search(`https://www.expedia.com/go/flight/search/Roundtrip/${st.date}/${end}`,{load:'1',FromAirport:st.from,ToAirport:st.to,NumAdult:a,currency:st.currency})));
   }else{add(flightLinks,link('Skyscanner','https://www.skyscanner.net/'),link('KAYAK','https://www.kayak.com/flights'),link('Expedia','https://www.expedia.com/go/flight/launch'));add(fly,el('p','wp-muted',tr.routeRequired));}
   if(st.d){const country=data.country[st.d][0];const city=data.airports[st.d]?.[st.to]?.[0]; const where=city?`${city}, ${country}`:country; const d=end?{checkin:st.date,checkout:end}:{};
    add(hotelLinks,link('Booking.com',search('https://www.booking.com/searchresults.html',{ss:where,...d,group_adults:a,no_rooms:'1',group_children:'0'})),link('Airbnb',search(`https://www.airbnb.com/s/${encodeURIComponent(where.replaceAll(' ','-'))}/homes`,{query:where,...d,adults:a})),link('Expedia',search('https://www.expedia.com/Hotel-Search',{destination:where,...(end?{startDate:st.date,endDate:end}:{}),adults:a,rooms:'1'})));
   }
   add(fly,flightLinks);add(beds,hotelLinks);provider.replaceChildren(fly,beds);refreshTotal();
  }
  function refreshTotal(){
   total.textContent=(st.flight!==''&&st.hotel!==''&&fc.validity.valid&&hc.validity.valid)?formatMoney(Number(st.flight)*Number(st.adults)+Number(st.hotel)*Number(st.nights),st.currency,l):'';
  }
  function refreshCitizen(){
   citizenResult.replaceChildren();for(const [kind,me,source,ar,en,others] of citizenship[st.cit]||[]){const card=el('article','wp-card');add(card,el('h3','',tr[kind]));if(me)add(card,el('strong','wp-amount',formatMoney(me,'USD',l)));
    const lang=others&&Object.hasOwn(others,l)?l:l==='ar'?'ar':'en';const body=el('p','',lang==='ar'?ar:lang==='en'?en:others[lang]);body.lang=lang;body.dir=['ar','ur'].includes(lang)?'rtl':'ltr';add(card,body,link(tr.source,source));citizenResult.append(card);
   }
  }
  refreshEntry();refreshCitizen();
 }
 render();
}
