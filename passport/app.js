import data from './data.js';
import {ui,languages} from './strings.js';
import {citizenship} from './citizenship.js';
const confirmedPlaces={"AU":[["Sydney Opera House Tour","جولة دار أوبرا سيدني","Sydney","https://www.sydneyoperahouse.com/tours/sydney-opera-house-tour"]],"HK":[["Ngong Ping 360 Cable Car","تلفريك نغونغ بينغ 360","Hong Kong","https://www.np360.com.hk/en/tickets-promotions/tickets-tours/cable-car-tickets"]],"ES":[["Alhambra and Generalife","قصر الحمراء وجنّة العريف","Granada","https://tickets.alhambra-patronato.es/producto/alhambra-general/"]],"FR":[["Palace of Versailles","قصر فرساي","Versailles","https://ticket.chateauversailles.fr/en/ticketing"]],"JP":[["Tokyo Skytree","طوكيو سكاي تري","Tokyo","https://en.tokyo-skytree.jp/ticket/"]],"JO":[["Petra","البتراء","Petra","https://petrapass.pdtra.gov.jo/Online/Index"]],"KH":[["Angkor Archaeological Park","منتزه أنغكور الأثري","Siem Reap","https://ticket.angkorenterprise.gov.kh/"]],"PE":[["Machu Picchu","ماتشو بيتشو","Cusco","https://www.machupicchu.gob.pe/online-tickets/?lang=en"]],"GR":[["Acropolis and Slopes","أكروبوليس أثينا","Athens","https://hhticket.gr/tap_b2c_new/english/"]],"SG":[["Flower Dome, Gardens by the Bay","قبة الزهور في حدائق الخليج","Singapore","https://www.gardensbythebay.com.sg/en/things-to-do/attractions/flower-dome.html"],["Night Safari","السفاري الليلية","Singapore","https://www.mandai.com/en/tickets-and-passes/single-attractions/night-safari.html"]],"US":[["Statue of Liberty and Ellis Island ferry","عبّارة تمثال الحرية وجزيرة إليس","New York","https://statuecitycruises.com/tickets"]],"EG":[["Giza Plateau and Pyramids","منطقة أهرامات الجيزة","Giza","https://www.egymonuments.com/locations/details/Pyramids"]],"AE":[["Louvre Abu Dhabi","اللوفر أبوظبي","Abu Dhabi","https://www.louvreabudhabi.ae/buy-ticket"]],"CA":[["CN Tower","برج سي إن","Toronto","https://tickets.cntower.ca/WebStore/shop/viewItems.aspx?c=ga&cg=tix"]],"NZ":[["Hobbiton Movie Set Signature Tour","جولة موقع تصوير هوبيتون","Matamata","https://www.hobbitontours.com/experiences/hobbiton-movie-set-tour/"]],"NL":[["Van Gogh Museum","متحف فان غوخ","Amsterdam","https://tickets.vangoghmuseum.com/"]],"NP":[["Dharahara Tower","برج دهاراهارا","Kathmandu","https://dharahara.gov.np/book"],["Central Zoo","حديقة الحيوانات المركزية","Lalitpur","https://centralzoo.ntnc.org.np/welcome",2]],"VN":[["Hue Imperial City","مدينة هوي الإمبراطورية","Hue","https://eticket.hueworldheritage.org.vn/chon-ve",0],["Temple of Literature","معبد الأدب","Hanoi","https://vanmieu.gov.vn/en/tickets",1]],"AT":[["Schönbrunn Palace","قصر شونبرون","Vienna","https://www.imperialtickets.com/en/schoenbrunn-palace/grand-tour-schoenbrunn-palace/45"]],"DE":[["Berlin TV Tower","برج تلفزيون برلين","Berlin","https://tv-turm.de/en/tickets-and-bundles/"]],"PT":[["Jerónimos Monastery Cloister","رواق دير جيرونيموس","Lisbon","https://mmp.bymeoblueticket.pt/pt/event/14759/mosteiro-dos-jeronimos-claustro"]],"QA":[["National Museum of Qatar","متحف قطر الوطني","Doha","https://qm.org.qa/tickets/select-tickets/?exhibition-deeplink=nmoq-plus-special-exhibitions"]],"MX":[["Frida Kahlo Museum (Casa Azul)","متحف فريدا كاهلو (البيت الأزرق)","Mexico City","https://boletos.museofridakahlo.org.mx/en/tickets/museo-frida-kahlo-cdmx"]],"CO":[["Parque Explora","باركي إكسبلورا","Medellín","https://www.parqueexplora.org/tienda/boleteria/todo-explora-extranjero"]],"AR":[["Teatro Colón Guided Tours","جولات تياترو كولون","Buenos Aires","https://entradasba.buenosaires.gob.ar/establecimientos/39"]],"BR":[["Christ the Redeemer via Corcovado Train","تمثال المسيح الفادي عبر قطار كوركوفادو","Rio de Janeiro","https://tremdocorcovado.rio/en"]]};
const officialOverrides={"EGMY":{"stayMonths":3,"source":"https://www.kln.gov.my/web/egy%5Fcairo/requirement%5Fforeigner"},"EGTH":{"days":60,"source":"https://cairo.thaiembassy.org/en/publicservice/68399-tourist-visa-2","portal":"https://www.thaievisa.go.th/","offers":[[2000,3],[8000,6]]},"EGOM":{"source":"https://www.fm.gov.om/en/visitors/entry-visas/"},"EGSG":{"source":"https://cairo.mfa.gov.sg/consular-services/"},"EGQA":{"source":"https://visitqatar.com/intl-en/plan-your-trip/visas","conditions":"https://hayya.qa/en/faq?tab=a1"},"EGJO":{"status":3,"fee":40,"source":"https://ru.visitjordan.com/page/4/visas-to-jordan/","conditions":"https://international.visitjordan.com/page/16/just-the-facts/","authority":"https://www.moi.gov.jo/En/Pages/Restricted_and_Non_Restricted_Countries_Nationalities"}};
const localVisaNotes={"ar":["للمتقدمين المؤهّلين عبر سفارة تايلاند في القاهرة: الدخول مرة واحدة أو عدة مرات؛ الحد الأقصى للإقامة 60 يومًا في كل دخول.","يمكن الإعفاء من التأشيرة لمدة تصل إلى 14 يومًا دون تمديد عند استيفاء شروط الإقامة أو تأشيرة دخول صالحة من دولة مؤهّلة، أو الإقامة بدولة خليجية بمهنة مؤهّلة. يلزم أيضًا جواز صالح 6 أشهر، وتذكرة عودة، وحجز فندق مؤكد، وتأمين صحي، ومبلغ يغطي الإقامة. راجع القائمة الرسمية.","عند التقديم في مصر عبر وكيل معتمد للسفارة: 1,115 جنيهًا مصريًا للمعالجة، و1,225 جنيهًا مصريًا للخدمة. يحدد تصريح الزيارة عند الوصول مدة الإقامة."],"en":["For eligible applicants through the Thai Embassy in Cairo: single or multiple entry, with up to 60 days per entry.","A conditional visa exemption allows up to 14 days without extension. It requires qualifying residence or a valid entry visa from an eligible country, or GCC residence with an eligible profession. A passport valid for 6 months, return ticket, confirmed hotel, health insurance and sufficient funds are also required. See the official list.","The Singapore Embassy in Cairo lists EGP 1,115 processing plus EGP 1,225 service when applying through a designated agent in Egypt. The visit pass issued at arrival sets the stay."],"fr":["Pour les demandeurs admissibles via l’ambassade de Thaïlande au Caire : une ou plusieurs entrées, avec un séjour maximal de 60 jours par entrée.","Une dispense conditionnelle permet un séjour maximal de 14 jours, sans prolongation. Il faut un titre de séjour ou visa admissible, ou une résidence dans le Golfe avec une profession admissible. Passeport valable 6 mois, billet retour, hôtel confirmé, assurance et ressources suffisantes sont aussi nécessaires. Voir la liste officielle.","Via un agent mandaté en Égypte : 1 115 EGP de traitement et 1 225 EGP de service. Le titre de visite délivré à l’arrivée détermine le séjour."],"zh":["适用于通过泰国驻开罗使馆提交申请且符合资格的人：单次或多次入境，每次最多停留 60 天。","满足条件者可免签停留最多 14 天，不得延期。须持有合格国家的居留许可或有效入境签证，或在海湾合作委员会国家居住且职业符合要求。还须持有至少 6 个月有效期的护照、返程票、确认的酒店预订、医疗保险和足够资金。请查阅官方名单。","在埃及通过使馆指定代理申请，处理费为 1,115 埃及镑，服务费为 1,225 埃及镑。入境时签发的访问准证决定停留时间。"],"hi":["काहिरा स्थित थाई दूतावास के ज़रिए पात्र आवेदकों के लिए: एक या कई प्रवेश, हर प्रवेश पर अधिकतम 60 दिन।","शर्तें पूरी होने पर अधिकतम 14 दिन का वीज़ा-मुक्त प्रवास मिलता है, जिसे बढ़ाया नहीं जा सकता। पात्र देश की निवास अनुमति या वैध प्रवेश वीज़ा, या पात्र पेशे के साथ GCC निवास आवश्यक है। पासपोर्ट की कम-से-कम 6 महीने की वैधता, वापसी टिकट, पुष्टि किया होटल, स्वास्थ्य बीमा और पर्याप्त धन भी चाहिए। आधिकारिक सूची देखें।","मिस्र में दूतावास के अधिकृत एजेंट से आवेदन करने पर प्रोसेसिंग शुल्क 1,115 EGP और सेवा शुल्क 1,225 EGP है। आगमन पर जारी विज़िट पास प्रवास की अवधि तय करता है।"],"ur":["قاہرہ میں تھائی سفارت خانے کے ذریعے اہل درخواست گزاروں کے لیے: ایک یا متعدد بار داخلہ، ہر بار زیادہ سے زیادہ 60 دن۔","اہلیت کی شرائط پوری ہونے پر 14 دن تک ویزا سے استثنا مل سکتا ہے، جس میں توسیع نہیں ہوتی۔ کسی اہل ملک کی اقامت یا کارآمد ویزا، یا اہل پیشے کے ساتھ خلیجی ملک کی اقامت ضروری ہے۔ کم از کم 6 ماہ کارآمد پاسپورٹ، واپسی کا ٹکٹ، تصدیق شدہ ہوٹل، طبی بیمہ اور مناسب رقم بھی ضروری ہیں۔ سرکاری فہرست دیکھیں۔","مصر میں سفارت خانے کے مقررہ ایجنٹ کے ذریعے درخواست دینے پر 1,115 مصری پاؤنڈ کارروائی اور 1,225 مصری پاؤنڈ سروس کی فیس ہے۔ آمد پر جاری وزٹ پاس قیام کی مدت طے کرتا ہے۔"],"fil":["Para sa mga kwalipikadong aplikante sa Embahada ng Thailand sa Cairo: isang pasok o maraming pasok, hanggang 60 araw bawat pagpasok.","Kung kwalipikado, hanggang 14 na araw na walang visa at hindi mapapalawig. Kailangan ng kwalipikadong residency o entry visa mula sa bansang nasa listahan, o residency sa GCC na may kwalipikadong propesyon. Kailangan din ng pasaporteng may bisa nang 6 buwan, tiket pabalik, kumpirmadong hotel, insurance at sapat na pera. Tingnan ang opisyal na talaan.","Sa awtorisadong ahente sa Egypt, EGP 1,115 ang processing fee at EGP 1,225 ang service fee. Ang visit pass na ibinibigay pagdating ang nagtatakda ng tagal ng pananatili."]};
const regionalEntryNotes={"ar":["لتأشيرة قطر السياحية A1، يطلب موقع هَيّا جوازًا صالحًا 3 أشهر على الأقل من تاريخ الوصول، وإثبات الإقامة (حجز فندقي أو استضافة)، وتذكرة عودة. مدة صلاحية الجواز ليست مدة الإقامة المسموح بها.","تدرج هيئة تنشيط السياحة الأردنية الجواز المصري ضمن المؤهلين للتأشيرة عند الوصول. مطار الملكة علياء الدولي من منافذ الإصدار للمؤهلين. لا تعتمد على التأشيرة عند الوصول عبر جسر الملك حسين أو العبّارة القادمة من مصر. تحقّق من المنفذ قبل السفر."],"en":["For Qatar’s A1 Tourist Visa, Hayya lists at least 3 months of passport validity from arrival, proof of accommodation (hotel booking or host), and a return ticket. This passport-validity rule does not specify how long you may stay.","The Jordan Tourism Board lists Egyptian passports as eligible for a visa on arrival. Queen Alia International Airport is one of the issuing ports for eligible travellers. Do not rely on visa on arrival at the King Hussein Bridge or on the ferry from Egypt. Check your port before travel."],"fr":["Pour le visa touristique A1 du Qatar, Hayya demande un passeport valable au moins 3 mois à l’arrivée, un justificatif d’hébergement (réservation ou hébergement chez un proche) et un billet retour. La validité du passeport ne fixe pas la durée autorisée du séjour.","L’office du tourisme jordanien indique que les passeports égyptiens donnent accès au visa à l’arrivée. L’aéroport international Queen Alia fait partie des points de délivrance pour les voyageurs admissibles. Ne comptez pas sur un visa à l’arrivée au pont du roi Hussein ni sur le ferry venant d’Égypte. Vérifiez votre point d’entrée."],"zh":["申请卡塔尔 A1 旅游签证时，Hayya 要求护照自抵达日起至少还有 3 个月有效期，并提供住宿证明（酒店预订或亲友接待）与返程票。护照有效期不等于允许停留时间。","约旦旅游局将埃及护照列为符合落地签条件。阿莉娅王后国际机场是可向符合资格的旅客签发的口岸之一。不要指望在侯赛因国王大桥或从埃及出发的渡轮上办理落地签。出行前请核实入境口岸。"],"hi":["क़तर के A1 पर्यटक वीज़ा के लिए Hayya के अनुसार पासपोर्ट आगमन से कम-से-कम 3 महीने वैध होना चाहिए। ठहरने का प्रमाण (होटल या मेज़बान) और वापसी टिकट चाहिए। यह पासपोर्ट की वैधता है, प्रवास की अवधि नहीं।","जॉर्डन पर्यटन बोर्ड मिस्र के पासपोर्ट को आगमन पर वीज़ा के योग्य बताता है। पात्र यात्रियों के लिए Queen Alia अंतरराष्ट्रीय हवाई अड्डा जारी करने वाले प्रवेश बिंदुओं में है। किंग हुसैन ब्रिज या मिस्र से आने वाली फ़ेरी पर आगमन वीज़ा पर निर्भर न रहें। यात्रा से पहले प्रवेश बिंदु जाँचें।"],"ur":["قطر کے A1 سیاحتی ویزے کے لیے ہیا کے مطابق آمد سے کم از کم 3 ماہ کارآمد پاسپورٹ، رہائش کا ثبوت (ہوٹل یا میزبانی) اور واپسی کا ٹکٹ چاہیے۔ پاسپورٹ کی میعاد اجازت یافتہ قیام کی مدت نہیں ہے۔","اردن کا سیاحتی بورڈ مصری پاسپورٹ والوں کو آمد پر ویزے کا اہل بتاتا ہے۔ ملکہ عالیہ بین الاقوامی ہوائی اڈا اہل مسافروں کے لیے ویزا جاری کرنے والے مقامات میں ہے۔ شاہ حسین پُل یا مصر سے آنے والی فیری پر آمد کے ویزے پر انحصار نہ کریں۔ سفر سے پہلے مقامِ داخلہ کی تصدیق کریں۔"],"fil":["Para sa A1 Tourist Visa ng Qatar, hinihingi ng Hayya ang pasaporteng may bisang hindi bababa sa 3 buwan mula sa pagdating, patunay ng tutuluyan (hotel o host), at tiket pabalik. Ang bisa ng pasaporte ay hindi ang pinapahintulutang haba ng pananatili.","Inililista ng Jordan Tourism Board ang pasaporte ng Egypt bilang kwalipikado para sa visa sa pagdating. Isa ang Queen Alia International Airport sa mga lugar na nagbibigay nito sa kwalipikadong manlalakbay. Huwag umasa sa visa sa pagdating sa King Hussein Bridge o sa ferry mula sa Egypt. Tiyakin ang lugar ng pagpasok bago bumiyahe."]};
const entryLabels={"ar": ["دخول مرة واحدة", "دخول متعدد"], "en": ["Single entry", "Multiple entry"], "ur": ["ایک بار داخلہ", "متعدد بار داخلہ"], "fil": ["Isang pagpasok", "Maraming pagpasok"], "zh": ["单次入境", "多次入境"], "fr": ["Entrée unique", "Entrées multiples"], "hi": ["एकल प्रवेश", "एकाधिक प्रवेश"]};
const monthsLabel={ar:'أشهر',en:'months',ur:'ماہ',fil:'na buwan',zh:'个月',fr:'mois',hi:'महीने'};
const exemptionReview={
 EGBB:{status:0,days:90,source:'https://www.foreign.gov.bb/43-countries-granted-temporary-visa-waivers/',detail:'https://www.foreign.gov.bb/wp-content/uploads/2025/11/Updated-visa-list-May-09-2025-002.pdf'},
 PKBB:{status:0,days:90,source:'https://www.foreign.gov.bb/43-countries-granted-temporary-visa-waivers/',detail:'https://www.foreign.gov.bb/wp-content/uploads/2025/11/Updated-visa-list-May-09-2025-002.pdf'},
 KWBB:{status:0,days:90,source:'https://www.foreign.gov.bb/43-countries-granted-temporary-visa-waivers/',detail:'https://www.foreign.gov.bb/wp-content/uploads/2025/11/Updated-visa-list-May-09-2025-002.pdf'},
 BOBB:{status:0,days:90,source:'https://www.foreign.gov.bb/43-countries-granted-temporary-visa-waivers/',detail:'https://www.foreign.gov.bb/wp-content/uploads/2025/11/Updated-visa-list-May-09-2025-002.pdf'},
 INBB:{status:0,days:90,source:'https://www.mea.gov.in/VFFIN.htm',detail:'https://www.foreign.gov.bb/wp-content/uploads/2025/11/Updated-visa-list-May-09-2025-002.pdf'},
 EGGN:{status:9,source:'https://www.paf.gov.gn/dnpaf/?page_id=333',detail:'https://apip.gov.gn/vivre-en-guinee/',note:0},
 EGIR:{status:9,source:'https://evisa.mfa.ir/en/',detail:'https://sweden.mfa.gov.ir/en/generalcategoryservices/9255/tourist-visa',note:1},
 EGMU:{status:9,source:'https://passport.govmu.org/passport/wp-content/uploads/2021/03/Visa-Requirement-Country-2025.pdf',detail:'https://civil-aviation.govmu.org/eAIP/eAIPMauritius/final/2026-07-23-Extended/html/eAIP/GEN-1.3-en-GB.html',note:2}
};
const malaysiaIndiaVisaStart=Date.parse('2027-01-01T00:00:00+08:00');
const malaysiaIndiaAnnouncement='https://www.kln.gov.my/web/ind_new-delhi/post/announcement-reinstatement-of-visa-requirements-for-indian-passport-holders-travelling-to-malaysia-effective-1-january-2027';
const malaysiaIndiaCopy={
 ar:['أقل من','ينتهي الإعفاء للجواز الهندي في 31 ديسمبر 2026، ويسمح بزيارة تصل إلى 30 يومًا ما دمت مستوفيًا الشروط. للسفر اعتبارًا من 1 يناير 2027، يجب الحصول على تأشيرة مسبقًا عبر MyVISA. توصي المفوضية العليا بالتقديم قبل المغادرة بـ7 أيام عمل على الأقل.'],
 en:['Less than','The Indian passport exemption ends on 31 December 2026 and allows visits of up to 30 days if the conditions are met. For travel from 1 January 2027, obtain a visa in advance via MyVISA. The High Commission advises applying at least 7 working days before departure.'],
 ur:['سے کم','بھارتی پاسپورٹ کے لیے ویزا سے استثنا 31 دسمبر 2026 کو ختم ہو جائے گا۔ شرائط پوری ہونے پر قیام زیادہ سے زیادہ 30 دن ہے۔ 1 جنوری 2027 سے سفر کے لیے MyVISA کے ذریعے پہلے ویزا حاصل کریں۔ ہائی کمیشن روانگی سے کم از کم 7 کام کے دن پہلے درخواست دینے کا مشورہ دیتا ہے۔'],
 fil:['Mas mababa sa','Hanggang 31 Disyembre 2026 lang ang visa exemption para sa Indian passport at hanggang 30 araw ang pagbisita kung natutugunan ang mga kondisyon. Para sa biyahe mula 1 Enero 2027, kumuha muna ng visa sa MyVISA. Inirerekomenda ng High Commission na mag-apply nang hindi bababa sa 7 araw ng trabaho bago umalis.'],
 zh:['少于','印度护照免签政策截至2026年12月31日，符合条件者可停留最多30天。自2027年1月1日起，须在出发前通过MyVISA取得签证。高级专员公署建议至少提前7个工作日申请。'],
 fr:['Moins de','L’exemption de visa pour les passeports indiens prend fin le 31 décembre 2026 et autorise un séjour de 30 jours maximum si les conditions sont remplies. Pour un voyage à partir du 1er janvier 2027, obtenez un visa à l’avance via MyVISA. Le Haut-Commissariat recommande de faire la demande au moins 7 jours ouvrés avant le départ.'],
 hi:['से कम','भारतीय पासपोर्ट के लिए वीज़ा छूट 31 दिसंबर 2026 को समाप्त होगी। शर्तें पूरी होने पर अधिकतम 30 दिन ठहर सकते हैं। 1 जनवरी 2027 से यात्रा के लिए पहले MyVISA के माध्यम से वीज़ा प्राप्त करें। उच्चायोग प्रस्थान से कम से कम 7 कार्यदिवस पहले आवेदन की सलाह देता है।']
};
const malaysiaReview={
 AEMY:{status:0,days:90,source:'https://www.kln.gov.my/web/are_abu-dhabi/requirement_foreigner'},
 SAMY:{status:0,months:3,source:'https://www.kln.gov.my/media/01KWXPQAW4Z9GEE45TNSZZZ4D2'},
 USMY:{status:0,under:90,source:'https://my.usembassy.gov/denied-entry-to-malaysia/'},
 INMY:{india:true,source:'https://www.kln.gov.my/web/ind_new-delhi/requirement_foreigner',detail:malaysiaIndiaAnnouncement,portal:'https://malaysiavisa.imi.gov.my/evisa'}
};
function reviewedEntry(key){
 const v=malaysiaReview[key];
 if(!v)return exemptionReview[key];
 if(!v.india)return v;
 return Date.now()<malaysiaIndiaVisaStart?{...v,status:0,days:30}:{...v,status:4,source:v.detail,detail:undefined};
}
const exemptionNotes={
 ar:['توضح شرطة الحدود الغينية أن بعض الدول تستفيد من إعفاءات بموجب اتفاقيات ثنائية. لم نجد تأكيدًا رسميًا للإعفاء أو مدة الإقامة لحاملي الجواز المصري العادي. تحقّق من السفارة قبل الحجز.','لم تؤكد المصادر الإيرانية الرسمية التي راجعناها وجود إعفاء سارٍ أو مدة إقامة لحاملي الجواز المصري العادي. تحقّق من القنصلية قبل الحجز.','يدرج مكتب الجوازات والهجرة في موريشيوس مصر ضمن الدول المعفاة، لكن دليل الطيران المدني الرسمي يذكر أن التأشيرة مطلوبة قبل السفر. تحقّق من مكتب الجوازات والهجرة قبل الحجز.'],
 en:['Guinea’s border police say bilateral exemptions exist, but the official sources checked do not confirm an exemption or stay length for ordinary Egyptian passports. Check with the embassy before booking.','The official Iranian sources checked do not confirm a current exemption or stay length for ordinary Egyptian passports. Check with the consulate before booking.','Mauritius’ Passport and Immigration Office lists Egypt as visa-exempt, but the official civil aviation guide says Egyptians need a visa before travel. Check with the Passport and Immigration Office before booking.'],
 ur:['گنی کی سرحدی پولیس کے مطابق دوطرفہ معاہدوں کے تحت استثنا ممکن ہے، مگر جن سرکاری ذرائع کی جانچ کی گئی ان میں عام مصری پاسپورٹ کے لیے استثنا یا قیام کی مدت کی تصدیق نہیں ہوئی۔ بکنگ سے پہلے سفارت خانے سے پوچھیں۔','دیکھے گئے ایرانی سرکاری ذرائع عام مصری پاسپورٹ کے لیے موجودہ استثنا یا قیام کی مدت کی تصدیق نہیں کرتے۔ بکنگ سے پہلے قونصل خانے سے پوچھیں۔','ماریشس کا پاسپورٹ اور امیگریشن دفتر مصر کو ویزا سے مستثنیٰ بتاتا ہے، مگر شہری ہوا بازی کی سرکاری گائیڈ کہتی ہے کہ مصری شہریوں کو سفر سے پہلے ویزا چاہیے۔ بکنگ سے پہلے پاسپورٹ اور امیگریشن دفتر سے تصدیق کریں۔'],
 fil:['Ayon sa pulisya sa hangganan ng Guinea, may mga exemption sa ilalim ng bilateral na kasunduan, pero hindi nakumpirma ng mga opisyal na sanggunian ang exemption o tagal ng pananatili para sa ordinaryong pasaporte ng Egypt. Magtanong sa embahada bago mag-book.','Hindi kinumpirma ng mga opisyal na sanggunian ng Iran ang kasalukuyang exemption o haba ng pananatili para sa ordinaryong pasaporte ng Egypt. Magtanong sa konsulado bago mag-book.','May visa exemption ang Egypt sa listahan ng Passport and Immigration Office ng Mauritius, pero sinasabi ng opisyal na gabay sa civil aviation na kailangang kumuha ng visa bago bumiyahe. Magtanong sa Passport and Immigration Office bago mag-book.'],
 zh:['几内亚边防警察说明双边协议可免签，但已核查的官方来源未确认埃及普通护照是否免签或可停留多久。预订前请向使馆确认。','已核查的伊朗官方来源未确认埃及普通护照目前是否免签或可停留多久。预订前请向领事馆确认。','毛里求斯护照与移民局将埃及列为免签国家，但官方民航指南要求埃及公民出发前办理签证。预订前请向护照与移民局确认。'],
 fr:['La police aux frontières guinéenne indique que des accords bilatéraux prévoient des exemptions, mais les sources officielles consultées ne confirment ni exemption ni durée de séjour pour les passeports égyptiens ordinaires. Vérifiez auprès de l’ambassade avant de réserver.','Les sources officielles iraniennes consultées ne confirment ni exemption actuelle ni durée de séjour pour les passeports égyptiens ordinaires. Vérifiez auprès du consulat avant de réserver.','Le bureau des passeports et de l’immigration de Maurice indique que l’Égypte est exemptée de visa, mais le guide officiel de l’aviation civile indique qu’un visa est requis avant le voyage. Vérifiez auprès du bureau des passeports et de l’immigration avant de réserver.'],
 hi:['गिनी की सीमा पुलिस के अनुसार द्विपक्षीय समझौतों के तहत छूट संभव है, लेकिन देखे गए आधिकारिक स्रोत मिस्र के साधारण पासपोर्ट के लिए छूट या ठहरने की अवधि की पुष्टि नहीं करते। बुकिंग से पहले दूतावास से पुष्टि करें।','देखे गए ईरानी आधिकारिक स्रोत मिस्र के साधारण पासपोर्ट के लिए वर्तमान छूट या ठहरने की अवधि की पुष्टि नहीं करते। बुकिंग से पहले वाणिज्य दूतावास से पुष्टि करें।','मॉरीशस का पासपोर्ट और आव्रजन कार्यालय मिस्र को वीज़ा-मुक्त बताता है, लेकिन आधिकारिक नागरिक उड्डयन गाइड के अनुसार मिस्र के नागरिकों को यात्रा से पहले वीज़ा चाहिए। बुकिंग से पहले पासपोर्ट और आव्रजन कार्यालय से पुष्टि करें।']
};
const ticketNotes={
 ar:['يُتاح الدفع الإلكتروني بالوسائل الفيتنامية المدعومة، أو الدفع عند شباك التذاكر.','يتطلب الدفع الإلكتروني تطبيقًا مصرفيًا أو محفظة إلكترونية فيتنامية. يمكن للزوّار الدوليين الشراء من شباك التذاكر.','يتطلب شراء التذاكر عبر الإنترنت تسجيل الدخول.'],
 en:['Online payment uses supported Vietnamese payment methods; you can also pay at the ticket counter.','Online payment requires Vietnamese banking or e-wallet apps. International visitors can buy at the counter.','Online ticket purchase requires signing in.'],
 ur:['آن لائن ادائیگی معاون ویت نامی طریقوں سے ہوتی ہے؛ ٹکٹ کاؤنٹر پر بھی ادائیگی کر سکتے ہیں۔','آن لائن ادائیگی کے لیے ویت نامی بینکنگ یا ای والٹ ایپس درکار ہیں۔ بین الاقوامی زائرین کاؤنٹر سے خرید سکتے ہیں۔','آن لائن ٹکٹ خریدنے کے لیے سائن ان ضروری ہے۔'],
 fil:['Gumamit ng suportadong paraan ng pagbabayad sa Vietnam online, o magbayad sa ticket counter.','Kailangan ng Vietnamese banking o e-wallet app para magbayad online. Maaaring bumili sa counter ang mga bisitang internasyonal.','Kailangang mag-sign in para bumili ng tiket online.'],
 zh:['在线付款使用受支持的越南付款方式，也可到售票窗口付款。','在线付款需使用越南银行或电子钱包应用。国际游客可在售票窗口购票。','在线购票需要登录。'],
 fr:['Le paiement en ligne utilise les moyens de paiement vietnamiens acceptés. Vous pouvez aussi payer au guichet.','Pour payer en ligne, il faut une application bancaire ou un portefeuille électronique vietnamien. Les visiteurs internationaux peuvent acheter au guichet.','L’achat de billets en ligne nécessite de se connecter.'],
 hi:['ऑनलाइन भुगतान के लिए समर्थित वियतनामी भुगतान विकल्प इस्तेमाल करें, या टिकट काउंटर पर भुगतान करें।','ऑनलाइन भुगतान के लिए वियतनामी बैंकिंग या ई-वॉलेट ऐप चाहिए। अंतरराष्ट्रीय आगंतुक काउंटर से टिकट खरीद सकते हैं।','ऑनलाइन टिकट खरीदने के लिए साइन इन करना होगा।']
};
const verifiedEntry={
 EGNP:{source:'https://immigration.gov.np/en/page/tourist-visa',details:'https://tia.immigration.gov.np/page/on-arrival-tourist-visa',stays:[15,30,90],fees:[30,50,125]},
 EGVN:{source:'https://evisa.gov.vn/e-visa/foreigners',details:'https://vietnamtourism.gov.vn/en/post/20844',max:90,fees:[25,50]}
};
const verifiedEntryCopy={
 ar:['حتى','بالجواز المصري العادي، تُصدر تأشيرة السياحة عند الوصول إلى مطار تريبهوفان الدولي في كاتماندو. اختر مدة التأشيرة، واملأ الاستمارة في المطار أو قبل السفر. الاستمارة المسبقة ليست تأشيرة إلكترونية.','قدّم طلب التأشيرة الإلكترونية قبل السفر واستخدم منفذًا معتمدًا. المدة القصوى 90 يومًا ضمن التواريخ المبيّنة في التأشيرة الصادرة، وليست 90 يومًا جديدة من تاريخ الوصول.'],
 en:['Up to','Holders of ordinary Egyptian passports can get a tourist visa on arrival at Kathmandu’s Tribhuvan International Airport. Choose the stay length and fill in the form at the airport or before travel. The advance form is not an eVisa.','Apply for the eVisa before travel and use an approved checkpoint. The maximum is 90 days within the dates on the issued eVisa, not a new 90-day period from arrival.'],
 ur:['زیادہ سے زیادہ','عام مصری پاسپورٹ رکھنے والے کٹھمنڈو کے تریبھون بین الاقوامی ہوائی اڈے پر آمد کے وقت سیاحتی ویزا لے سکتے ہیں۔ قیام کی مدت منتخب کریں اور فارم ہوائی اڈے پر یا سفر سے پہلے پُر کریں۔ پیشگی فارم ای ویزا نہیں ہے۔','سفر سے پہلے ای ویزا کے لیے درخواست دیں اور منظور شدہ چوکی استعمال کریں۔ جاری شدہ ای ویزا پر درج تاریخوں کے اندر زیادہ سے زیادہ 90 دن کی اجازت ہے؛ آمد سے 90 دن کی نئی مدت شروع نہیں ہوتی۔'],
 fil:['Hanggang','Ang may ordinaryong pasaporte ng Egypt ay maaaring kumuha ng tourist visa pagdating sa Tribhuvan International Airport sa Kathmandu. Piliin ang haba ng pananatili at sagutan ang form sa airport o bago bumiyahe. Hindi eVisa ang paunang form.','Mag-apply ng eVisa bago bumiyahe at dumaan sa awtorisadong checkpoint. Hanggang 90 araw lang sa loob ng mga petsang nakalagay sa eVisa; hindi magsisimula ang panibagong 90 araw pagdating.'],
 zh:['最多','持埃及普通护照者可在加德满都特里布万国际机场办理落地旅游签证。请选择停留期限，并在机场或出发前填写表格。预填表格不等于电子签证。','请在出发前申请电子签证，并经获准的口岸入境。停留不得超出已签发电子签证上注明的日期，最长为90天，并非从入境日起重新计算90天。'],
 fr:['Jusqu’à','Les titulaires d’un passeport égyptien ordinaire peuvent obtenir un visa de tourisme à l’arrivée à l’aéroport international Tribhuvan de Katmandou. Choisissez la durée du séjour et remplissez le formulaire à l’aéroport ou avant le voyage. Le formulaire anticipé ne vaut pas visa électronique.','Demandez le visa électronique avant le voyage et passez par un poste-frontière autorisé. Le maximum est de 90 jours dans les dates inscrites sur le visa délivré, sans nouveau délai de 90 jours à l’arrivée.'],
 hi:['अधिकतम','मिस्र के साधारण पासपोर्ट धारक काठमांडू के त्रिभुवन अंतरराष्ट्रीय हवाई अड्डे पर आगमन पर पर्यटक वीज़ा ले सकते हैं। ठहरने की अवधि चुनें और फॉर्म हवाई अड्डे पर या यात्रा से पहले भरें। पहले भरा गया फॉर्म ई-वीज़ा नहीं है।','यात्रा से पहले ई-वीज़ा के लिए आवेदन करें और अधिकृत चौकी से प्रवेश करें। जारी ई-वीज़ा पर लिखी तारीखों के भीतर अधिकतम 90 दिन मिलते हैं; आगमन से 90 दिन की नई अवधि शुरू नहीं होती।']
};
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
   const map=data.rows[st.p]||{}; const active=groups[Number(st.f)]||groups[0];const possible=countries.filter(c=>map[c]&&active.includes(reviewedEntry(st.p+c)?.status??officialOverrides[st.p+c]?.status??map[c][0]));
   if(!possible.includes(st.d))st.d='';fill(dest,[[ '',tr.choose],...possible.map(c=>[c,names[c]])],st.d);
   dest.disabled=!possible.length;filters.disabled=!st.p;count.textContent=!st.p?'':possible.length?`${possible.length} · ${tr[['all','exempt','required','other'][Number(st.f)]]}`:tr.none;
   refreshCountry();
  }
  function refreshCountry(){
   const row=data.rows[st.p]?.[st.d]; entryResult.replaceChildren();places.hidden=!row;travel.hidden=!row;if(!row)return;
   const [recordedStatus,days,window,period,source,checked,specific]=row; const update=officialOverrides[st.p+st.d];const verified=verifiedEntry[st.p+st.d];const review=reviewedEntry(st.p+st.d); const status=review?.status??update?.status??recordedStatus;const ukVisitor=st.d==='GB'&&row[7].includes('standard-visitor'); const sixMonths={ar:'6 أشهر',en:'6 months',ur:'6 ماہ',fil:'6 na buwan',zh:'6 个月',fr:'6 mois',hi:'6 महीने'}[l]; const head=el('div','wp-rule');const name=el('h3','',names[st.d]);const badge=el('span','wp-badge '+([0,1].includes(status)?'wp-free':status===9?'wp-neutral':'wp-required'),ukVisitor?tr['status4']+' · UKVI':tr['status'+(update&&st.d==='SG'?6:status)]);
   add(head,name,badge);entryResult.append(head);
   if(![1,8].includes(status)){
    const d=review?.under?(l==='hi'?`${review.under} ${tr.days} ${malaysiaIndiaCopy[l][0]}`:`${malaysiaIndiaCopy[l][0]} ${review.under} ${tr.days}`):review?.months?`${verifiedEntryCopy[l][0]} ${review.months} ${monthsLabel[l]}`:review?.days?`${verifiedEntryCopy[l][0]} ${review.days} ${tr.days}`:review?tr.unknown:verified?.stays?`${verified.stays.join(' / ')} ${tr.days}`:verified?.max?`${verifiedEntryCopy[l][0]} ${verified.max} ${tr.days}`:update?.stayMonths?`${update.stayMonths} ${monthsLabel[l]}`:update?.days?`${update.days} ${tr.days}`:ukVisitor?sixMonths:days?period?`${days} ${tr.daysOf} ${period} ${tr.days}`:`${days} ${tr.days}${window===3?' / '+tr.perEntry:''}`:tr.unknown;
    add(entryResult,el('p','wp-stay',`${tr.stay}: ${d}`));
   }
   add(entryResult,el('p','wp-muted',`${tr.checked}: ${review?isolate('2026-12-22'):verified?isolate('2026-12-19'):update?isolate(update.conditions?'2026-12-19':'2026-12-18'):checked?isolate(checked):tr.unknown}${specific||update||verified||review?'':' · '+tr.policy}`));
   if(review?.source||verified?.source||update?.source||source)add(entryResult,link(tr.official,review?.source||verified?.source||update?.source||data.urls[source]));
   if(review){
    if(review.note!=null)add(entryResult,el('p','wp-note',exemptionNotes[l][review.note]));
    if(review.india)add(entryResult,el('p','wp-note',malaysiaIndiaCopy[l][1]),link(tr.apply,review.portal));
    if(review.detail)add(entryResult,link(tr.source,review.detail));
   }
   if(verified){
    add(entryResult,el('p','wp-note',verifiedEntryCopy[l][verified.stays?1:2]),link(tr.source,verified.details));
    const cards=el('div','wp-card-grid');
    verified.fees.forEach((fee,i)=>{
     const card=el('article','wp-card');
     add(card,el('h5','',verified.stays?`${verified.stays[i]} ${tr.days}`:'eVisa · '+entryLabels[l][i]),el('p','',`${tr.fees}: ${formatMoney(fee,'USD',l)}`));
     if(!verified.stays)add(card,el('p','',`${tr.validity}: ${verifiedEntryCopy[l][0]} ${verified.max} ${tr.days}`),link(tr.apply,verified.source));
     cards.append(card);
    });add(entryResult,cards);
   }
   if(update?.offers){
    add(entryResult,el('p','wp-note',localVisaNotes[l][0]));
    const offers=el('div','wp-card-grid');for(const [fee,months] of update.offers){const card=el('article','wp-card');add(card,el('h4','','eVisa · '+entryLabels[l][months===3?0:1]),el('p','',`${tr.fees}: ${formatMoney(fee,'EGP',l)}`),el('p','',`${tr.validity}: ${months} ${monthsLabel[l]}`),link(tr.apply,update.portal));offers.append(card);}add(entryResult,offers);
   }else if(update&&st.d==='OM'){add(entryResult,el('p','wp-note',localVisaNotes[l][1]));}
   else if(update&&st.d==='SG'){add(entryResult,el('p','wp-note',localVisaNotes[l][2]),link(tr.apply,update.source));}
   if(update?.conditions){
    add(entryResult,el('p','wp-note',regionalEntryNotes[l][st.d==='JO'?1:0]),link(tr.source,update.conditions));
    if(update.authority)add(entryResult,link(tr.official,update.authority));
    if(update.fee!=null)add(entryResult,el('p','wp-stay',`${tr.fees}: ${formatMoney(update.fee,'JOD',l)}`));
   }
   if(!review?.india&&!verified&&!update?.offers&&!(update&&['SG','JO'].includes(st.d))&&[2,3,4,5,6,7].includes(status)){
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
   placesContent.replaceChildren();const known=[...(data.land[st.d]||[]),...(confirmedPlaces[st.d]||[])]; const cards=el('div','wp-card-grid');for(const [en,ar,city,href,ticketNote] of known){const a=el('article','wp-card');add(a,el('h4','',l==='ar'?ar:en),el('p','wp-muted',city),link(tr.tickets,href),ticketNote!=null?el('p','wp-muted',ticketNotes[l][ticketNote]):null);cards.append(a);}add(placesContent,known.length?cards:el('p','wp-muted',tr.notCovered),el('p','wp-muted',tr.more),link(tr.heritage,'https://whc.unesco.org/en/list/'),el('span','wp-space'),link('Wikivoyage',search('https://en.wikivoyage.org/w/index.php',{search:data.country[st.d][0]})));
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
