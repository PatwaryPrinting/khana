{
// ================= basics =================
const CFG=window.KHANA_CONFIG||{url:'',key:''};
const BN='০১২৩৪৫৬৭৮৯';
const bn=n=>String(n??'').replace(/\d/g,d=>BN[d]);
const en=s=>String(s??'').replace(/[০-৯]/g,d=>BN.indexOf(d));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const num=s=>{const v=parseFloat(en(s).replace(/,/g,''));return isNaN(v)?'':v};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const todayKey=()=>dayKey(Date.now());
const ulocked=u=>{if(!u)return false;const c=u.config||{};if(c.unlockUntil&&Date.parse(c.unlockUntil)>Date.now())return false;if(c.locked===true||c.locked==='1')return true;const d=+c.lockDays||0;return d>0&&Date.parse(u.created_at||0)+d*864e5<Date.now()};
const hm=t=>{const x=new Date(t).toLocaleTimeString('en-US',{timeZone:'Asia/Dhaka',hour:'numeric',minute:'2-digit',hour12:true});return bn(x)};
const when=t=>{if(!t)return '—';const d=new Date(t);return dayKey(d)===todayKey()?'আজ '+hm(d):bn(d.getDate()+'/'+(d.getMonth()+1))+' '+hm(d)};
const ago=t=>{if(!t)return 'কখনো না';const m=Math.round((Date.now()-new Date(t))/60000);return m<1?'এইমাত্র':m<60?bn(m)+' মিনিট আগে':m<1440?bn(Math.round(m/60))+' ঘণ্টা আগে':bn(Math.round(m/1440))+' দিন আগে'};
const money=v=>v===''||v==null?'':bn(Number(v).toLocaleString('en-IN'));
const hnum=h=>parseInt(en(h))||0;
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const BRAND=Object.assign({en:'Patwary Printing Press',bn:'পাটোয়ারী প্রিন্টিং প্রেস',name:'মোহাম্মদ শরীফ',wa:''},window.KHANA_BRAND||{});
const waLink=()=>BRAND.wa?'https://wa.me/'+en(BRAND.wa).replace(/\D/g,'').replace(/^0/,'880'):'';
const THEMES=[['color','রঙিন'],['white','সাদা'],['dark','ডার্ক']];
const theme=()=>ls.get('kh_theme')||'color';
function setTheme(t){ls.set('kh_theme',t);document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0b1220':t==='white'?'#ffffff':'#065f46';$$('.themes button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))}
const themesHTML=()=>`<div class="themes" role="group" aria-label="থিম">${THEMES.map(([k,l])=>`<button type="button" class="t-${k} ${theme()===k?'on':''}" data-act="theme" data-t="${k}"><i></i>${l}</button>`).join('')}</div>`;
function creditHTML(){const w=waLink();return `<span class="cl"></span><span>Built by <b>${esc(BRAND.en)}</b></span><span class="hide-s">· ${esc(BRAND.name)}</span>${w?`<a href="${w}" target="_blank" rel="noopener">· WhatsApp ${esc(bn(BRAND.wa))}</a>`:''}`}
function credBox(){const w=waLink();return `<div class="credbox">© ${bn(new Date().getFullYear())} · Built by <b>${esc(BRAND.en)}</b> (${esc(BRAND.bn)})<br>${esc(BRAND.name)}${w?` · <a href="${w}" target="_blank" rel="noopener">WhatsApp ${esc(bn(BRAND.wa))}</a>`:''}</div>`}
// এই ফোনের আলাদা চিহ্ন (এক আইডিতে কয়েকজন কাজ করলে কোন ফোন থেকে কত এন্ট্রি তা বোঝার জন্য)
const DEV=(()=>{let d=ls.get('kh_dev');if(!d){d=Math.random().toString(36).slice(2,8);ls.set('kh_dev',d)}return d})();

const DISTRICTS=['ঢাকা','গাজীপুর','নারায়ণগঞ্জ','নরসিংদী','মানিকগঞ্জ','মুন্সীগঞ্জ','টাঙ্গাইল','কিশোরগঞ্জ','ফরিদপুর','মাদারীপুর','শরীয়তপুর','রাজবাড়ী','গোপালগঞ্জ','চট্টগ্রাম','কক্সবাজার','কুমিল্লা','ব্রাহ্মণবাড়িয়া','চাঁদপুর','নোয়াখালী','ফেনী','লক্ষ্মীপুর','রাঙ্গামাটি','খাগড়াছড়ি','বান্দরবান','রাজশাহী','নাটোর','নওগাঁ','চাঁপাইনবাবগঞ্জ','পাবনা','সিরাজগঞ্জ','বগুড়া','জয়পুরহাট','খুলনা','যশোর','সাতক্ষীরা','বাগেরহাট','নড়াইল','মাগুরা','ঝিনাইদহ','কুষ্টিয়া','চুয়াডাঙ্গা','মেহেরপুর','বরিশাল','পটুয়াখালী','ভোলা','পিরোজপুর','বরগুনা','ঝালকাঠি','সিলেট','মৌলভীবাজার','হবিগঞ্জ','সুনামগঞ্জ','রংপুর','দিনাজপুর','ঠাকুরগাঁও','পঞ্চগড়','নীলফামারী','লালমনিরহাট','কুড়িগ্রাম','গাইবান্ধা','ময়মনসিংহ','জামালপুর','শেরপুর','নেত্রকোণা'];
const UPZ={'ঢাকা':'ধামরাই,দোহার,কেরানীগঞ্জ,নবাবগঞ্জ,সাভার','গাজীপুর':'গাজীপুর সদর,কালিয়াকৈর,কালীগঞ্জ,কাপাসিয়া,শ্রীপুর','নারায়ণগঞ্জ':'নারায়ণগঞ্জ সদর,আড়াইহাজার,বন্দর,রূপগঞ্জ,সোনারগাঁ','নরসিংদী':'নরসিংদী সদর,বেলাব,মনোহরদী,পলাশ,রায়পুরা,শিবপুর','মানিকগঞ্জ':'মানিকগঞ্জ সদর,দৌলতপুর,ঘিওর,হরিরামপুর,শিবালয়,সাটুরিয়া,সিংগাইর','মুন্সীগঞ্জ':'মুন্সীগঞ্জ সদর,গজারিয়া,লৌহজং,শ্রীনগর,সিরাজদিখান,টংগিবাড়ী','টাঙ্গাইল':'টাঙ্গাইল সদর,বাসাইল,ভূঞাপুর,দেলদুয়ার,ধনবাড়ী,ঘাটাইল,গোপালপুর,কালিহাতী,মধুপুর,মির্জাপুর,নাগরপুর,সখিপুর','কিশোরগঞ্জ':'কিশোরগঞ্জ সদর,অষ্টগ্রাম,বাজিতপুর,ভৈরব,হোসেনপুর,ইটনা,করিমগঞ্জ,কটিয়াদী,কুলিয়ারচর,মিঠামইন,নিকলী,পাকুন্দিয়া,তাড়াইল','ফরিদপুর':'ফরিদপুর সদর,আলফাডাঙ্গা,ভাঙ্গা,বোয়ালমারী,চরভদ্রাসন,মধুখালী,নগরকান্দা,সদরপুর,সালথা','মাদারীপুর':'মাদারীপুর সদর,কালকিনি,রাজৈর,শিবচর,ডাসার','শরীয়তপুর':'শরীয়তপুর সদর,ভেদরগঞ্জ,ডামুড্যা,গোসাইরহাট,নড়িয়া,জাজিরা','রাজবাড়ী':'রাজবাড়ী সদর,বালিয়াকান্দি,গোয়ালন্দ,কালুখালী,পাংশা','গোপালগঞ্জ':'গোপালগঞ্জ সদর,কাশিয়ানী,কোটালীপাড়া,মুকসুদপুর,টুংগীপাড়া',
'চট্টগ্রাম':'আনোয়ারা,বাঁশখালী,বোয়ালখালী,চন্দনাইশ,ফটিকছড়ি,হাটহাজারী,লোহাগাড়া,মীরসরাই,পটিয়া,রাঙ্গুনিয়া,রাউজান,সন্দ্বীপ,সাতকানিয়া,সীতাকুণ্ড','কক্সবাজার':'কক্সবাজার সদর,চকরিয়া,কুতুবদিয়া,উখিয়া,মহেশখালী,পেকুয়া,রামু,টেকনাফ,ঈদগাঁও','কুমিল্লা':'কুমিল্লা সদর,কুমিল্লা সদর দক্ষিণ,আদর্শ সদর,বরুড়া,বুড়িচং,চান্দিনা,চৌদ্দগ্রাম,দাউদকান্দি,দেবিদ্বার,হোমনা,লাকসাম,লালমাই,মনোহরগঞ্জ,মেঘনা,মুরাদনগর,নাঙ্গলকোট,তিতাস','ব্রাহ্মণবাড়িয়া':'ব্রাহ্মণবাড়িয়া সদর,আখাউড়া,আশুগঞ্জ,বাঞ্ছারামপুর,বিজয়নগর,কসবা,নবীনগর,নাসিরনগর,সরাইল','চাঁদপুর':'চাঁদপুর সদর,ফরিদগঞ্জ,হাইমচর,হাজীগঞ্জ,কচুয়া,মতলব উত্তর,মতলব দক্ষিণ,শাহরাস্তি','নোয়াখালী':'নোয়াখালী সদর,বেগমগঞ্জ,চাটখিল,কোম্পানীগঞ্জ,হাতিয়া,কবিরহাট,সেনবাগ,সোনাইমুড়ী,সুবর্ণচর','ফেনী':'ফেনী সদর,ছাগলনাইয়া,দাগনভূঞা,ফুলগাজী,পরশুরাম,সোনাগাজী','লক্ষ্মীপুর':'লক্ষ্মীপুর সদর,কমলনগর,রায়পুর,রামগঞ্জ,রামগতি','রাঙ্গামাটি':'রাঙ্গামাটি সদর,বাঘাইছড়ি,বরকল,বিলাইছড়ি,জুরাছড়ি,কাপ্তাই,কাউখালী,লংগদু,নানিয়ারচর,রাজস্থলী','খাগড়াছড়ি':'খাগড়াছড়ি সদর,দীঘিনালা,লক্ষ্মীছড়ি,মহালছড়ি,মানিকছড়ি,মাটিরাঙ্গা,পানছড়ি,রামগড়,গুইমারা','বান্দরবান':'বান্দরবান সদর,আলীকদম,লামা,নাইক্ষ্যংছড়ি,রোয়াংছড়ি,রুমা,থানচি',
'রাজশাহী':'বাগমারা,বাঘা,চারঘাট,দুর্গাপুর,গোদাগাড়ী,মোহনপুর,পবা,পুঠিয়া,তানোর','নাটোর':'নাটোর সদর,বড়াইগ্রাম,বাগাতিপাড়া,গুরুদাসপুর,লালপুর,নলডাঙ্গা,সিংড়া','নওগাঁ':'নওগাঁ সদর,আত্রাই,বদলগাছী,ধামইরহাট,মহাদেবপুর,মান্দা,নিয়ামতপুর,পত্নীতলা,পোরশা,রানীনগর,সাপাহার','চাঁপাইনবাবগঞ্জ':'চাঁপাইনবাবগঞ্জ সদর,ভোলাহাট,গোমস্তাপুর,নাচোল,শিবগঞ্জ','পাবনা':'পাবনা সদর,আটঘরিয়া,বেড়া,ভাঙ্গুড়া,চাটমোহর,ফরিদপুর,ঈশ্বরদী,সাঁথিয়া,সুজানগর','সিরাজগঞ্জ':'সিরাজগঞ্জ সদর,বেলকুচি,চৌহালী,কামারখন্দ,কাজীপুর,রায়গঞ্জ,শাহজাদপুর,তাড়াশ,উল্লাপাড়া','বগুড়া':'বগুড়া সদর,আদমদীঘি,ধুনট,দুপচাঁচিয়া,গাবতলী,কাহালু,নন্দীগ্রাম,সারিয়াকান্দি,শাজাহানপুর,শেরপুর,শিবগঞ্জ,সোনাতলা','জয়পুরহাট':'জয়পুরহাট সদর,আক্কেলপুর,কালাই,ক্ষেতলাল,পাঁচবিবি',
'খুলনা':'বটিয়াঘাটা,দাকোপ,ডুমুরিয়া,দিঘলিয়া,কয়রা,পাইকগাছা,ফুলতলা,রূপসা,তেরখাদা','যশোর':'যশোর সদর,অভয়নগর,বাঘারপাড়া,চৌগাছা,ঝিকরগাছা,কেশবপুর,মণিরামপুর,শার্শা','সাতক্ষীরা':'সাতক্ষীরা সদর,আশাশুনি,দেবহাটা,কলারোয়া,কালিগঞ্জ,শ্যামনগর,তালা','বাগেরহাট':'বাগেরহাট সদর,চিতলমারী,ফকিরহাট,কচুয়া,মোল্লাহাট,মোংলা,মোরেলগঞ্জ,রামপাল,শরণখোলা','নড়াইল':'নড়াইল সদর,কালিয়া,লোহাগড়া,নড়াগাতী','মাগুরা':'মাগুরা সদর,মহম্মদপুর,শালিখা,শ্রীপুর','ঝিনাইদহ':'ঝিনাইদহ সদর,হরিণাকুন্ডু,কালীগঞ্জ,কোটচাঁদপুর,মহেশপুর,শৈলকুপা','কুষ্টিয়া':'কুষ্টিয়া সদর,ভেড়ামারা,দৌলতপুর,খোকসা,কুমারখালী,মিরপুর','চুয়াডাঙ্গা':'চুয়াডাঙ্গা সদর,আলমডাঙ্গা,দামুড়হুদা,জীবননগর','মেহেরপুর':'মেহেরপুর সদর,গাংনী,মুজিবনগর',
'বরিশাল':'বরিশাল সদর,আগৈলঝাড়া,বাবুগঞ্জ,বাকেরগঞ্জ,বানারীপাড়া,গৌরনদী,হিজলা,মেহেন্দিগঞ্জ,মুলাদী,উজিরপুর','পটুয়াখালী':'পটুয়াখালী সদর,বাউফল,দশমিনা,দুমকি,গলাচিপা,কলাপাড়া,মির্জাগঞ্জ,রাঙ্গাবালী','ভোলা':'ভোলা সদর,বোরহানউদ্দিন,চরফ্যাশন,দৌলতখান,লালমোহন,মনপুরা,তজুমদ্দিন','পিরোজপুর':'পিরোজপুর সদর,ভান্ডারিয়া,কাউখালী,মঠবাড়িয়া,নাজিরপুর,নেছারাবাদ,ইন্দুরকানী','বরগুনা':'বরগুনা সদর,আমতলী,বামনা,বেতাগী,পাথরঘাটা,তালতলী','ঝালকাঠি':'ঝালকাঠি সদর,কাঁঠালিয়া,নলছিটি,রাজাপুর',
'সিলেট':'সিলেট সদর,বালাগঞ্জ,বিয়ানীবাজার,বিশ্বনাথ,কোম্পানীগঞ্জ,দক্ষিণ সুরমা,ফেঞ্চুগঞ্জ,গোলাপগঞ্জ,গোয়াইনঘাট,জৈন্তাপুর,কানাইঘাট,ওসমানীনগর,জকিগঞ্জ','মৌলভীবাজার':'মৌলভীবাজার সদর,বড়লেখা,জুড়ী,কমলগঞ্জ,কুলাউড়া,রাজনগর,শ্রীমঙ্গল','হবিগঞ্জ':'হবিগঞ্জ সদর,আজমিরীগঞ্জ,বাহুবল,বানিয়াচং,চুনারুঘাট,লাখাই,মাধবপুর,নবীগঞ্জ,শায়েস্তাগঞ্জ','সুনামগঞ্জ':'সুনামগঞ্জ সদর,বিশ্বম্ভরপুর,ছাতক,দক্ষিণ সুনামগঞ্জ,দিরাই,ধর্মপাশা,দোয়ারাবাজার,জগন্নাথপুর,জামালগঞ্জ,শাল্লা,তাহিরপুর',
'রংপুর':'রংপুর সদর,বদরগঞ্জ,গঙ্গাচড়া,কাউনিয়া,মিঠাপুকুর,পীরগাছা,পীরগঞ্জ,তারাগঞ্জ','দিনাজপুর':'দিনাজপুর সদর,বীরগঞ্জ,বিরামপুর,বিরল,বোচাগঞ্জ,চিরিরবন্দর,ফুলবাড়ী,ঘোড়াঘাট,হাকিমপুর,কাহারোল,খানসামা,নবাবগঞ্জ,পার্বতীপুর','ঠাকুরগাঁও':'ঠাকুরগাঁও সদর,বালিয়াডাঙ্গী,হরিপুর,পীরগঞ্জ,রাণীশংকৈল','পঞ্চগড়':'পঞ্চগড় সদর,আটোয়ারী,বোদা,দেবীগঞ্জ,তেঁতুলিয়া','নীলফামারী':'নীলফামারী সদর,ডিমলা,ডোমার,জলঢাকা,কিশোরগঞ্জ,সৈয়দপুর','লালমনিরহাট':'লালমনিরহাট সদর,আদিতমারী,হাতীবান্ধা,কালীগঞ্জ,পাটগ্রাম','কুড়িগ্রাম':'কুড়িগ্রাম সদর,ভুরুঙ্গামারী,চিলমারী,ফুলবাড়ী,নাগেশ্বরী,রাজারহাট,রাজীবপুর,রৌমারী,উলিপুর','গাইবান্ধা':'গাইবান্ধা সদর,ফুলছড়ি,গোবিন্দগঞ্জ,পলাশবাড়ী,সাদুল্লাপুর,সাঘাটা,সুন্দরগঞ্জ',
'ময়মনসিংহ':'ময়মনসিংহ সদর,ভালুকা,ধোবাউড়া,ফুলবাড়ীয়া,গফরগাঁও,গৌরীপুর,হালুয়াঘাট,ঈশ্বরগঞ্জ,মুক্তাগাছা,নান্দাইল,ফুলপুর,ত্রিশাল,তারাকান্দা','জামালপুর':'জামালপুর সদর,বকশীগঞ্জ,দেওয়ানগঞ্জ,ইসলামপুর,মাদারগঞ্জ,মেলান্দহ,সরিষাবাড়ী','শেরপুর':'শেরপুর সদর,ঝিনাইগাতী,নকলা,নালিতাবাড়ী,শ্রীবরদী','নেত্রকোণা':'নেত্রকোণা সদর,আটপাড়া,বারহাট্টা,দুর্গাপুর,খালিয়াজুরী,কলমাকান্দা,কেন্দুয়া,মদন,মোহনগঞ্জ,পূর্বধলা'};
const upzOf=d=>(UPZ[d]||'').split(',').filter(Boolean);
const FIELDS=[
 {k:'holding',l:'হোল্ডিং নং',fixed:1},{k:'village',l:'গ্রাম/মহল্লা',fixed:1},{k:'owner',l:'মালিকের নাম (খানা প্রধান)',fixed:1},
 {k:'guardian',l:'পিতা/স্বামীর নাম'},{k:'mother',l:'মাতার নাম'},{k:'mobile',l:'মোবাইল নম্বর'},{k:'nid',l:'জাতীয় পরিচয়পত্র নং'},
 {k:'house',l:'বাড়ির প্রকৃতি',pin:1},{k:'latrine',l:'ল্যাট্রিন',pin:1},{k:'tubewell',l:'টিউবওয়েল',pin:1},{k:'members',l:'পরিবারের সদস্য সংখ্যা'},
 {k:'land',l:'জমির পরিমাণ'},{k:'poverty',l:'দরিদ্র সীমা',pin:1},{k:'occupation',l:'পেশা',pin:1},{k:'property',l:'সম্পদের বিবরণ',pin:1},
 {k:'value',l:'গৃহের বাৎসরিক আনুমানিক মূল্য (টাকা)',pin:1},{k:'tax',l:'বাৎসরিক ধার্যকৃত কর (টাকা)',pin:1},{k:'prevHolding',l:'পূর্বের হোল্ডিং নং'},
 {k:'arrears',l:'বকেয়া (টাকা)'},{k:'fee',l:'কার্ড ফি ও রশিদ',pin:1},{k:'photo',l:'খানা প্রধানের ছবি'},{k:'remarks',l:'মন্তব্য'}];
const DEF_ON=['holding','village','owner','guardian','mother','mobile','house','latrine','tubewell','members','land','poverty','occupation','value','tax','photo','remarks'];
const DEF_REQ=['holding','village','owner'];
const DEF_OPTS={house:['পাকা','আধা-পাকা','টিনশেড','চৌ-চালা','দোচালা','কাঁচা'],poverty:['উচ্চবিত্ত','মধ্যবিত্ত','নিম্নবিত্ত','হতদরিদ্র'],occupation:['কৃষি','ব্যবসা','সরকারি চাকরি','বেসরকারি চাকরি','দিনমজুর','শ্রমিক','প্রবাসী','গৃহিণী','অবসর','অন্যান্য']};
const XCOLS=[['serial','ক্রমিক নং'],['holding','হোল্ডিং নং'],['owner','কর দাতার নাম'],['guardian','পিতা/স্বামীর নাম'],['mother','মাতার নাম'],['mobile','মোবাইল নম্বর'],['nid','জাতীয় পরিচয়পত্র নং'],['village','গ্রামের নাম'],['ward','ওয়ার্ড নং'],['house','বাড়ির প্রকৃতি'],['latrine','ল্যাট্রিন'],['tubewell','টিউবওয়েল'],['male','পুরুষ'],['female','মহিলা'],['total','মোট সদস্য'],['land','জমির পরিমাণ'],['poverty','দরিদ্র সীমা'],['occupation','পেশা'],['property','সম্পদের বিবরণ'],['value','বাৎসরিক মূল্যায়ন'],['tax','ধার্যকৃত কর'],['prevHolding','পূর্বের হোল্ডিং'],['arrears','বকেয়া টাকার পরিমান'],['feeAmt','কার্ড ফি'],['receipt','রশিদ নং'],['worker','তথ্য সংগ্রহকারী'],['date','তারিখ'],['remarks','মন্তব্য']];
const DEF_XCOLS=['owner','guardian','mother','village','holding','ward','tax','arrears'];
const SPERMS=[['view','খানার তালিকা দেখা'],['edit','খানার তথ্য সংশোধন'],['delete','খানার তথ্য মুছে ফেলা'],['excel','এক্সেল ডাউনলোড'],['word','ওয়ার্ড ডাউনলোড'],['workers','তথ্য সংগ্রহকারী যোগ/বন্ধ'],['chart','অগ্রগতি ড্যাশবোর্ড'],['settings','ইউনিয়নের ফর্ম সেটিং'],['head','প্রধান: এই ক্লায়েন্টের সব কাজ নিজে চালানো আর অন্যকে অনুমতি দেওয়া']];
const WPERMS=[['editOwn','নিজের এন্ট্রি সংশোধন (পাঠানোর পরেও)'],['deleteOwn','নিজের এন্ট্রি মুছে ফেলা'],['wardList','পুরো ওয়ার্ডের তালিকা দেখা']];
const ROLE={admin:'অ্যাডমিন',supervisor:'সুপারভাইজার',worker:'তথ্য সংগ্রহকারী'};
function newConfig(){return{fields:Object.fromEntries(FIELDS.map(f=>[f.k,{on:DEF_ON.includes(f.k),req:DEF_REQ.includes(f.k),label:''}])),opts:JSON.parse(JSON.stringify(DEF_OPTS)),lockDays:90,done:{},landUnits:['শতাংশ','কাঠা','বিঘা','একর'],fees:[100,200,300,500],receipt:true,custom:[],villages:{},
 export:{v:2,cols:DEF_XCOLS.slice(),fy:{on:true,start:2026,n:5},split:'ward',font:'unicode',bnDigits:true,pad:true,gov:'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার (স্থানীয় সরকার বিভাগ)',title1:'আদর্শ কর তফসিল-২০১৩ অনুযায়ী ইউনিয়ন পরিষদের কর ধার্য এ্যাসেসমেন্ট আদায় রেজিষ্টার বই',sign:false},v:2}}
function cfgOf(u){const c=Object.assign(newConfig(),u&&u.config||{});FIELDS.forEach(f=>{if(!c.fields[f.k])c.fields[f.k]={on:false,req:false,label:''}});
 const d=newConfig().export,old=(u&&u.config&&u.config.export)||{};c.export=old.v>=2?Object.assign({},d,old):Object.assign({},d,{font:old.font||d.font,split:old.split||d.split});
 if(!(u&&u.config&&u.config.v>=2))c.fields.photo.on=true;c.v=2;c.villages=c.villages||{};c.custom=c.custom||[];return c}
// ================= API =================
async function rpc(fn,args){let r;
 try{r=await fetch(CFG.url.replace(/\/$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.key,Authorization:'Bearer '+CFG.key},body:JSON.stringify(args)})}
 catch(e){const x=new Error('NET');x.net=1;throw x}
 const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){j=t}
 if(!r.ok){const x=new Error((j&&j.message)||('HTTP '+r.status));x.code=(j&&j.message)||'';throw x}return j}
const ERR={BADLOGINID:'ইউজার আইডি ইংরেজি ছোট অক্ষর/সংখ্যায়, অন্তত ৩ অক্ষর',NOFN:'সার্ভারে নতুন আপডেট (setup.sql) এখনো চালানো হয়নি। অ্যাডমিনকে জানান।',BADLOGIN:'আইডি বা পাসওয়ার্ড ভুল',INACTIVE:'এই অ্যাকাউন্ট বন্ধ করা হয়েছে',AUTH:'আবার লগইন করুন',PERM:'এই কাজের অনুমতি নেই',LOGIN_TAKEN:'এই ইউজার আইডি আগেই আছে, অন্যটা দিন',MISSING:'নাম, আইডি আর পাসওয়ার্ড লাগবে',BADOLD:'পুরনো পাসওয়ার্ড ভুল',SHORTPW:'নতুন পাসওয়ার্ড অন্তত ৪ অক্ষরের দিন',SCOPE:'এই ইউনিয়নের অনুমতি নেই',NET:'নেট নেই। নেট চালু করে আবার চেষ্টা করুন।'};
const errText=e=>/Could not find the function|does not exist|PGRST202/i.test(e.message||'')?ERR.NOFN:ERR[e.code]||ERR[e.message]||e.message;

// ================= local DB (IndexedDB) =================
let idb=null;
function idbOpen(){return new Promise(res=>{try{const r=indexedDB.open('khana',1);r.onupgradeneeded=()=>{const d=r.result;['entries','outbox'].forEach(s=>d.objectStoreNames.contains(s)||d.createObjectStore(s,{keyPath:'id'}));d.objectStoreNames.contains('kv')||d.createObjectStore('kv')};r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}})}
const tx=(s,m)=>idb.transaction(s,m).objectStore(s);
const idbAll=s=>new Promise(r=>{if(!idb)return r([]);const q=tx(s,'readonly').getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])});
const idbPut=(s,v)=>new Promise(r=>{if(!idb)return r();const t=idb.transaction(s,'readwrite');(Array.isArray(v)?v:[v]).forEach(x=>t.objectStore(s).put(x));t.oncomplete=r;t.onerror=r});
const idbDel=(s,ids)=>new Promise(r=>{if(!idb)return r();const t=idb.transaction(s,'readwrite');ids.forEach(i=>t.objectStore(s).delete(i));t.oncomplete=r;t.onerror=r});
const idbClear=s=>new Promise(r=>{if(!idb)return r();const t=idb.transaction(s,'readwrite');t.objectStore(s).clear();t.oncomplete=r;t.onerror=r});

// ================= state =================
let SES=ls.get('kh_session');          // {token, me}
let BOOT=null;                         // {me, clients, unions, users}
const ENT=new Map(), OUT=new Map();    // server rows, unsent rows
const S={view:'home',tab:'',online:navigator.onLine!==false,syncing:false,lastSync:0,rev:0,editId:null,ward:null,wtab:'mine',wq:'',
 filter:{client:'',union:'',ward:'',village:'',worker:'',q:''},page:0,client:null,unionEdit:null,xu:'',dupOK:'',flash:null,dirty:false,userQ:'',userRole:'',cu:null,cw:null,cuWard:0,cwTab:'sum',step:0,preH:''};
const me=()=>BOOT&&BOOT.me||SES&&SES.me;
const can=p=>{const m=me();return !!m&&(m.role==='admin'||!!(m.perms||{}).head||!!(m.perms||{})[p])};
const U=id=>BOOT&&BOOT.unions.find(x=>x.id===id);
const CL=id=>BOOT&&BOOT.clients.find(x=>x.id===id);
const US=id=>BOOT&&BOOT.users.find(x=>x.id===id);
const flat=r=>Object.assign({},r.data||{},{id:r.id,union:r.union_id,ward:r.ward,holding:r.holding,village:r.village,owner:r.owner,by:r.created_by,at:Date.parse(r.created_at),upd:Date.parse(r.updated_at||r.created_at),pending:!!r._out,err:r._err||''});
let _rowsCache=null;
function allRows(){if(_rowsCache)return _rowsCache;const m=new Map();ENT.forEach((r,id)=>{if(!r.deleted)m.set(id,r)});OUT.forEach((r,id)=>m.set(id,Object.assign({},r,{_out:1})));_rowsCache=[...m.values()].map(flat);setTimeout(()=>_rowsCache=null,0);return _rowsCache}
// "বাদ দেওয়া" হোল্ডিং (skip) শুধু ফাঁকা হিসাবের জন্য, তালিকা বা ফাইলে আসে না
const allEntries=()=>allRows().filter(e=>!e.skip);
const pendingCount=()=>[...OUT.values()].filter(r=>!r._err).length;
const refusedCount=()=>[...OUT.values()].filter(r=>r._err).length;

// ================= sync =================
let syncTimer=null,bootTick=0;
async function loadLocal(){idb=idb||await idbOpen();ENT.clear();OUT.clear();const m=me();if(!m)return;
 const key=ls.get('kh_cache_owner');if(key&&key!==m.id){await idbClear('entries');ls.set('kh_rev',0)}
 ls.set('kh_cache_owner',m.id);(await idbAll('entries')).forEach(r=>ENT.set(r.id,r));(await idbAll('outbox')).filter(r=>r._owner===m.id).forEach(r=>OUT.set(r.id,r));
 S.rev=ls.get('kh_rev')||0;BOOT=ls.get('kh_boot_'+m.id)||null;_rowsCache=null}
async function sync(force){if(!SES||S.syncing)return;S.syncing=true;renderTop();let changed=false;
 try{
  if(force||!BOOT||bootTick++%4===0){const b=await rpc('bootstrap',{p_token:SES.token});BOOT=b;SES.me=b.me;ls.set('kh_session',SES);ls.set('kh_boot_'+b.me.id,b);changed=true;
   // মুছে ফেলা ক্লায়েন্ট/ইউনিয়নের পুরনো এন্ট্রি ফোন থেকেও সরাও
   const ok=new Set(b.unions.map(u=>u.id));const gone=[...ENT.values()].filter(r=>!ok.has(r.union_id)).map(r=>r.id);if(gone.length){gone.forEach(id=>ENT.delete(id));await idbDel('entries',gone)}}
  if(OUT.size){const rows=[...OUT.values()];for(let i=0;i<rows.length;i+=40){const part=rows.slice(i,i+40).map(r=>({id:r.id,union_id:r.union_id,ward:r.ward,holding:r.holding,village:r.village,owner:r.owner,data:r.data,created_at:r.created_at}));
   const res=await rpc('entries_push',{p_token:SES.token,p_rows:part});const ok=res.ok||[];
   ok.forEach(id=>OUT.delete(id));_rowsCache=null;await idbDel('outbox',ok);
   for(const b of res.rejected||[]){const r=OUT.get(b.id);if(r){r._err=b.why;await idbPut('outbox',r)}}
   if(ok.length){toast(bn(ok.length)+'টা এন্ট্রি অফিসে পৌঁছেছে','good')}changed=true}}
  for(let k=0;k<50;k++){const res=await rpc('entries_since',{p_token:SES.token,p_rev:S.rev});const rows=res.rows||[];if(!rows.length)break;
   rows.forEach(r=>{ENT.set(r.id,r);S.rev=Math.max(S.rev,r.rev)});_rowsCache=null;await idbPut('entries',rows);ls.set('kh_rev',S.rev);changed=true;if(rows.length<1500)break}
  S.online=true;S.lastSync=Date.now();S.err='';
 }catch(e){if(e.net)S.online=false;else if(e.code==='AUTH'){SES=null;ls.set('kh_session',null);toast('সেশন শেষ, আবার লগইন করুন','bad');changed=true}else S.err=errText(e)}
 S.syncing=false;_rowsCache=null;renderTop();if(changed)softRender()}
function schedule(){clearInterval(syncTimer);syncTimer=setInterval(()=>{if(document.visibilityState!=='hidden')sync()},me()&&me().role==='worker'?20000:10000)}
addEventListener('online',()=>{S.online=true;sync()});addEventListener('offline',()=>{S.online=false;renderTop()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});

// ================= UI basics =================
let tt;function toast(m,k){const t=$('#toast');t.textContent=m;t.className='show '+(k||'');clearTimeout(tt);tt=setTimeout(()=>t.className='',2800)}
// মডাল স্ট্যাক: মেনু থেকে কোনো অপশনে ঢুকলে ফোনের ব্যাক বাটন বা "বাতিল" চাপলে আগের অপশনে ফেরে
let MST=[];
const isOpen=()=>$('#modal').classList.contains('open');
function modal(h){closePop();if(!isOpen())MST=[];MST.push(h);showModal()}
function showModal(){$('#modal').innerHTML='<div class="mbg" data-act="closeModal"></div><div class="mbox" role="dialog" aria-modal="true">'+MST[MST.length-1]+'</div>';$('#modal').classList.add('open');document.body.style.overflow='hidden';syncNav()}
function setModal(h){if(MST.length)MST[MST.length-1]=h;const b=$('#modal .mbox');if(b)b.innerHTML=h}
function closeModal(){MST=[];$('#modal').classList.remove('open');$('#modal').innerHTML='';document.body.style.overflow='';if(S.dirty)softRender();syncNav()}
function modalBack(){if(MST.length>1){MST.pop();showModal()}else closeModal()}
const mtop=t=>`<div class="mtop">${MST.length>0&&isOpen()?'<button type="button" class="ibtn" data-act="closeModal" aria-label="ফিরে যান">←</button>':''}<h3>${t}</h3></div>`;
// ৩-ডট মেনু (পপআপ)
let POP=null;function closePop(){if(POP){POP.remove();POP=null}}
function openPop(btn,items){closePop();const d=document.createElement('div');d.className='pop';d.setAttribute('role','menu');d.innerHTML=items.filter(Boolean).map(x=>x==='-'?'<hr>':`<button type="button" class="${x.red?'red':''}" data-act="${x.act}" ${Object.entries(x.data||{}).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ')}>${x.i||''} ${esc(x.l)}</button>`).join('');document.body.appendChild(d);
 const r=btn.getBoundingClientRect();const w=d.offsetWidth,h=d.offsetHeight;let x=Math.min(r.right-w,innerWidth-w-8);x=Math.max(8,x);let y=r.bottom+6;if(y+h>innerHeight-34)y=Math.max(8,r.top-h-6);d.style.left=x+'px';d.style.top=y+'px';POP=d}
addEventListener('scroll',closePop,{passive:true});addEventListener('resize',closePop);
let askCb=null;function ask(msg,ok,cb,sub,extra){askCb=cb;modal(`<h3>${esc(msg)}</h3>${sub?`<p class="muted">${esc(sub)}</p>`:''}${extra||''}<div class="row end"><button class="btn ghost" data-act="closeModal">না</button><button class="btn red" data-act="askYes" id="askYesBtn">${esc(ok)}</button></div>`)}
function softRender(){const a=document.activeElement;const typing=a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName);
 if(S.view==='entry'||typing||$('#modal').classList.contains('open')){S.dirty=true;if(S.view==='entry')renderMini();return}render()}

// উপরের বার: পুরোটা শুধু দরকার হলে নতুন করে বানানো হয়, হালনাগাদের সময় শুধু ছোট বোতামটা বদলায় (যাতে চাপ মিস না হয়)
function setHTML(el,h){if(el&&el._h!==h){el.innerHTML=h;el._h=h}}
function renderTop(){const t=$('#top');const m=SES&&me();const cr=$('#credit');if(cr&&!cr.innerHTML)cr.innerHTML=creditHTML();
 if(!m){setHTML(t,'<div class="brand"><span class="logo">খ</span><span><b>খানা তথ্য সংগ্রহ</b><small>ইউনিয়ন পরিষদ · আদর্শ কর তফসিল ২০১৩</small></span></div><div class="tops"><button class="ibtn" data-act="themeOpen" aria-label="থিম বদলান" title="থিম বদলান">🎨</button></div>');return}
 const p=pendingCount();const st=S.syncing?['run','হালনাগাদ হচ্ছে…']:!S.online?['off',p?bn(p)+'টা ফোনে জমা':'নেট নেই']:p?['wait',bn(p)+'টা পাঠানো বাকি']:['ok',m.role==='worker'?'সব পাঠানো হয়েছে':'লাইভ'];
 const cl=m.role!=='admin'&&CL(m.client_id);const ph=ls.get('kh_photo_'+m.id);const hd=(m.perms||{}).head&&m.role==='supervisor'?'প্রধান':ROLE[m.role];
 setHTML(t,`<div class="brand"><button class="logo av" data-act="profile" aria-label="আমার প্রোফাইল">${ph?`<img src="${ph}" alt="">`:ini(m.name)}</button><span><b>${esc(cl?cl.name:'খানা তথ্য সংগ্রহ')}</b><small>${esc(m.name)} · ${hd}</small></span></div>
 <div class="tops"><button class="sync" id="syncBtn" data-act="syncNow" title="এখনই হালনাগাদ"></button><button class="ibtn" data-act="themeOpen" aria-label="থিম বদলান" title="থিম বদলান">🎨</button><button class="ibtn" data-act="menu" aria-label="মেনু" title="মেনু">☰</button></div>`);
 const sb=$('#syncBtn');if(sb){sb.className='sync '+st[0];setHTML(sb,`${st[0]==='ok'?'<span class="dot"></span>':''}${st[1]}<small>${S.online?(S.lastSync?'হালনাগাদ '+hm(S.lastSync):'সংযোগ হচ্ছে'):'নেট এলে নিজেই যাবে'}</small>`)}}
// ================= login =================
function loginView(){if(!CFG.url)return `<section class="login"><div class="lcard"><h1>খানা তথ্য সংগ্রহ</h1><p>অ্যাপের সার্ভার এখনো যুক্ত করা হয়নি।</p></div></section>`;
 const old=ls.get('kh_last_login')||'';
 return `<section class="login"><div class="lcard"><span class="logo big">খ</span><h1>খানা তথ্য সংগ্রহ</h1><p class="muted">আদর্শ কর তফসিল ২০১৩ অনুযায়ী ইউনিয়ন পরিষদের খানার তথ্য</p>
 <form id="loginForm"><label>ইউজার আইডি<input id="lg_uid" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(old)}" required></label>
 <label>পাসওয়ার্ড<span class="pw"><input id="lg_pw" type="password" autocomplete="current-password" required><button type="button" class="eye" data-act="eye" data-for="lg_pw">দেখুন</button></span></label>
 <p class="err" id="lg_err"></p><button class="btn big wide" type="submit" id="lg_btn">প্রবেশ করুন</button></form>
 <p class="rolehint">অ্যাডমিন, সুপারভাইজার ও তথ্য সংগ্রহকারী সবাই এখান থেকেই ঢুকবেন। আইডি দেখেই অ্যাপ বুঝে নেবে আপনি কে, তাই আলাদা কিছু বাছতে হবে না।</p>
 <p class="muted small center">পাসওয়ার্ড ভুলে গেলে আপনার প্রধান/সুপারভাইজার বা অ্যাডমিনকে বলুন${waLink()?`, অথবা <a href="${waLink()}" target="_blank" rel="noopener">WhatsApp করুন</a>`:''}।</p>${credBox()}</div></section>`}
async function doLogin(){const id=$('#lg_uid').value.trim().toLowerCase(),pw=$('#lg_pw').value;$('#lg_err').textContent='';$('#lg_btn').disabled=true;$('#lg_btn').textContent='যাচাই হচ্ছে…';
 try{const r=await rpc('login',{p_login:id,p_pw:pw});SES={token:r.token,me:r.me};ls.set('kh_session',SES);ls.set('kh_last_login',id);await start()}
 catch(e){$('#lg_err').textContent=errText(e);$('#lg_pw').value='';$('#lg_btn').disabled=false;$('#lg_btn').textContent='প্রবেশ করুন'}}
async function start(){await loadLocal();S.view='home';S.tab='';S.editId=null;S.ward=null;render();schedule();await sync(true);ping()}

// ================= worker =================
const myUnions=()=>(BOOT?BOOT.unions:[]).filter(u=>u.active!==false);
function WU(){const m=me(),L=myUnions();if(!L.length)return null;const want=S.unionId||ls.get('kh_cur_'+m.id);return L.find(u=>u.id===want)||L[0]}
const myWards=u=>{const m=me();const all=Array.from({length:u.wards},(_,i)=>i+1);const w=(m.wards||[]).filter(x=>x<=u.wards);return m.role==='worker'&&w.length?w:all};
// তথ্য সংগ্রহকারী নিজে যে ওয়ার্ডগুলোতে কাজ করবেন বলে বেছে নিয়েছেন (অফিসের দেওয়া সীমার ভিতরে)
const myWkey=u=>'kh_myw_'+me().id+'_'+u.id;
const shownWards=u=>{const a=myWards(u);const pick=ls.get(myWkey(u));const w=Array.isArray(pick)?a.filter(x=>pick.includes(x)):a;return w.length?w:a};
function myWardEntries(ward){const m=me();return allEntries().filter(e=>e.by===m.id&&e.ward===ward)}
function lastInWard(u,ward){let best=null;allEntries().forEach(e=>{if(e.union===u&&e.ward===ward&&(!best||hnum(e.holding)>hnum(best.holding)))best=e});return best}
// ---- হোল্ডিং নম্বরের ফাঁকা ঘর ----
function gapInfo(uid,ward){const R=allRows().filter(e=>e.union===uid&&e.ward===ward);const nums=new Map();
 R.forEach(e=>{const n=hnum(e.holding);if(n>0){if(!nums.has(n))nums.set(n,[]);nums.get(n).push(e)}});
 if(!nums.size)return {max:0,start:1,gaps:[],skipped:[],count:0};
 const ks=[...nums.keys()];const max=Math.max(...ks),min=Math.min(...ks);const start=min>50?min:1;const gaps=[],skipped=[];
 if(max-start<=6000)for(let i=start;i<=max;i++){const L=nums.get(i);if(!L)gaps.push(i);else if(L.every(e=>e.skip))skipped.push({n:i,e:L[0]})}
 return {max,start,gaps,skipped,count:R.filter(e=>!e.skip).length}}
function mergeGaps(rows,gaps){const out=[];let gi=0;rows.forEach(e=>{const n=hnum(e.holding);while(gi<gaps.length&&n&&gaps[gi]<n)out.push({gap:gaps[gi++],ward:e.ward});out.push(e)});while(gi<gaps.length)out.push({gap:gaps[gi++]});return out}
const gapList=g=>bn(g.slice(0,12).join(', '))+(g.length>12?' … আরও '+bn(g.length-12)+'টা':'');
function workerHome(){const m=me(),u=WU();
 if(!u)return `<section class="pad onboard"><h2>স্বাগতম, ${esc(m.name)}</h2><p>কাজ শুরু করতে যে ইউনিয়ন পরিষদে কাজ করছেন তার নাম একবার লিখে রাখুন। পরের বার আর লিখতে হবে না।</p><button class="btn huge green" data-act="unionQuick">+ ইউনিয়ন যোগ করুন</button><p class="muted small">আপনার সুপারভাইজার আগে থেকে ইউনিয়ন দিয়ে রাখলে সেটাই এখানে দেখাবে। নেট চালু রাখুন, তারপর "মেনু → এখনই হালনাগাদ" চাপুন।</p></section>`;
 const wards=shownWards(u);if(!S.ward||!wards.includes(S.ward))S.ward=wards[0];
 const all=allEntries().filter(e=>e.by===m.id),inW=all.filter(e=>e.ward===S.ward&&e.union===u.id);
 const td=all.filter(e=>dayKey(e.at)===todayKey()).length;const last=lastInWard(u.id,S.ward);const gi=gapInfo(u.id,S.ward);
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dayKey(d);return [i===6?'আজ':bn(d.getDate()),all.filter(e=>dayKey(e.at)===k).length]});const mx=Math.max(1,...days.map(d=>d[1]));
 const view=S.wtab==='ward'&&can('wardList')?'ward':S.wtab==='table'?'table':'mine';
 let list=view==='ward'?allEntries().filter(e=>e.union===u.id&&e.ward===S.ward):inW;
 list.sort((a,b)=>view==='mine'?b.at-a.at:hnum(a.holding)-hnum(b.holding));
 const q=en(S.wq.trim());if(q)list=list.filter(e=>[e.owner,e.guardian,e.holding,e.village,e.mobile].some(x=>en(x||'').includes(q)));
 const done=((u.config||{}).done||{});const mode=ls.get('kh_fmode_'+m.id)==='step';
 const tbl=view==='table'?(can('wardList')?allEntries().filter(e=>e.union===u.id&&e.ward===S.ward):inW).sort((a,b)=>hnum(a.holding)-hnum(b.holding)):null;
 return `${ulocked(u)?'<div class="banner bad">🔒 এই ইউনিয়নের কাজ বন্ধ (লক) করা হয়েছে। সংশোধন বা নতুন এন্ট্রির জন্য অফিসে জানান।</div>':''}${!m.active?'<div class="banner bad">আপনার অ্যাকাউন্ট বন্ধ করা হয়েছে। ফোনে জমা থাকা এন্ট্রিগুলো নেট পেলেই পাঠানো হবে, নতুন এন্ট্রি করা যাবে না।</div>':''}
 <section class="whead"><div class="uwrap"><div><small>${esc(u.district)} · ${esc(u.upazila)}</small><h2>${esc(u.name)}</h2></div>${myUnions().length>1?`<select id="w_union" aria-label="ইউনিয়ন বদলান">${myUnions().map(x=>`<option value="${x.id}" ${x.id===u.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`:''}</div>
 <div class="wardchips" role="group" aria-label="ওয়ার্ড">${wards.map(w=>`<button class="${w===S.ward?'on':''} ${done[w]?'dn':''}" data-act="ward" data-w="${w}">${done[w]?'✓ ':''}${bn(w)} নং ওয়ার্ড</button>`).join('')}<button data-act="wardPickMine" aria-label="আমার ওয়ার্ড বাছুন">⚙ ওয়ার্ড</button></div></section>
 <section class="wbig">${m.active&&!ulocked(u)?'<button class="btn huge" data-act="newEntry">+ নতুন খানা এন্ট্রি</button>':''}
 <div class="lasth"><span>${last?`শেষ হোল্ডিং <b>${bn(last.holding)}</b> · ${esc(last.owner)}`:'এই ওয়ার্ডে এখনো কোনো খানা নেই'}</span><small class="muted">${mode?'ধাপে ধাপে ফর্ম':'এক পাতার ফর্ম'}</small></div>
 ${gi.gaps.length?`<button class="lasth" style="width:100%;text-align:left;cursor:pointer;border-color:var(--red)" data-act="gapOpen"><span>⚠️ <b>${bn(gi.gaps.length)}টা</b> হোল্ডিং ফাঁকা: ${gapList(gi.gaps)}</span><span class="btn small red ghost">দেখুন</span></button>`:''}
 <div class="stats3"><div><b>${bn(td)}</b><span>আজ</span></div><div><b>${bn(inW.length)}</b><span>${bn(S.ward)} নং ওয়ার্ডে</span></div><div class="${pendingCount()?'warnbox':''}"><b>${bn(pendingCount())}</b><span>পাঠানো বাকি</span></div></div>
 <div class="qgrid"><button class="qbtn" data-act="gapOpen"><i>🔢</i><span>ফাঁকা হোল্ডিং<small>সিরিয়াল চেক করুন</small></span></button><button class="qbtn" data-act="fieldPick"><i>☑️</i><span>ফর্মের ঘর<small>কী কী তথ্য নেবেন</small></span></button><button class="qbtn" data-act="formMode"><i>🪜</i><span>ফর্মের ধরন<small>${mode?'এখন: ধাপে ধাপে':'এখন: এক পাতায় সব'}</small></span></button><button class="qbtn" data-act="myStats"><i>📅</i><span>আমার হিসাব<small>দিন অনুযায়ী এন্ট্রি</small></span></button></div>
 ${ulocked(u)?'':`<button class="btn wide ${done[S.ward]?'ghost':'blue'}" data-act="wardDone" data-w="${S.ward}">${done[S.ward]?'↩ ওয়ার্ডের কাজ আবার চালু করুন':'✅ '+bn(S.ward)+' নং ওয়ার্ডের কাজ শেষ'}</button>`}<div class="spark" aria-label="গত ৭ দিনের এন্ট্রি">${days.map(d=>`<div><i style="height:${d[1]?Math.max(8,d[1]/mx*100):0}%"></i><b>${bn(d[1])}</b><span>${d[0]}</span></div>`).join('')}</div></section>
 <section class="wlist"><div class="tabs2"><button class="${view==='mine'?'on':''}" data-act="wtab" data-t="mine">আমার এন্ট্রি</button><button class="${view==='table'?'on':''}" data-act="wtab" data-t="table">তালিকা</button>${can('wardList')?`<button class="${view==='ward'?'on':''}" data-act="wtab" data-t="ward">পুরো ওয়ার্ড</button>`:''}</div>
 <input class="search" id="wq" placeholder="নাম, হোল্ডিং বা মোবাইল দিয়ে খুঁজুন" value="${esc(S.wq)}">
 ${view==='table'?paperTable(u,q?tbl.filter(e=>[e.owner,e.guardian,e.holding,e.village,e.mobile].some(x=>en(x||'').includes(q))):mergeGaps(tbl,gi.gaps.map(String).map(Number)),S.ward):(view==='ward'&&!q?mergeGaps(list,gi.gaps):list).slice(0,400).map(e=>e.gap?gapCard(e.gap,S.ward):entryCard(e)).join('')||'<p class="empty">এখনো কোনো এন্ট্রি নেই। উপরের লাল বোতাম চাপুন।</p>'}</section>`}
const gapCard=(n,w)=>`<article class="ecard gap"><div class="hno"><small>হোল্ডিং</small>${bn(n)}</div><div class="einfo"><b>ফাঁকা হোল্ডিং</b><small>এই নম্বরের খানা এখনো এন্ট্রি হয়নি</small></div><button class="btn small" data-act="gapEntry" data-h="${n}" data-w="${w}">+ এন্ট্রি</button></article>`;
function paperTable(u,rows,ward){const c=cfgOf(u),cols=c.export.cols.filter(k=>k!=='serial');const ctr=k=>/^(holding|ward|tax|arrears|male|female|total|prevHolding|feeAmt|receipt|value|date|mobile|nid)$/.test(k);
 const fi=cols.findIndex(k=>!ctr(k));const mayNew=me().active&&!ulocked(u);
 return `<div class="scroll regwrap"><table class="reg"><thead><tr><th>ক্রমিক</th>${cols.map(k=>`<th>${esc(colLabel(c,k))}</th>`).join('')}</tr></thead><tbody>${rows.map((e,i)=>e.gap?`<tr class="gaprow"><td class="ctr">${bn(i+1)}</td>${cols.map((k,j)=>k==='holding'?`<td class="ctr"><b>${esc(cellVal(u,{holding:String(e.gap)},k,i,true,c.export.pad))}</b></td>`:k==='ward'?`<td class="ctr">${esc(cellVal(u,{ward:ward||e.ward},k,i,true,c.export.pad))}</td>`:j===fi?`<td class="gx">ফাঁকা ${mayNew?`<button class="btn small" data-act="gapEntry" data-h="${e.gap}" data-w="${ward||e.ward}" data-u="${u.id}">+ এন্ট্রি</button>`:''}</td>`:'<td></td>').join('')}</tr>`:`<tr class="${e.pending?'pend':''}" data-act="${canEdit(e)?'editEntry':''}" data-id="${e.id}"><td class="ctr">${bn(i+1)}</td>${cols.map(k=>`<td class="${ctr(k)?'ctr':''}">${esc(cellVal(u,e,k,i,true,c.export.pad))}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length+1}" class="ctr">কিছু নেই</td></tr>`}</tbody></table></div>`}
// ফাঁকা হোল্ডিং চেক করার পাতা
function gapView(uid,ward){const u=U(uid);if(!u)return '';const wards=me().role==='worker'?shownWards(u):Array.from({length:u.wards},(_,i)=>i+1);ward=ward||wards[0];const g=gapInfo(u.id,ward);const mayNew=me().active&&!ulocked(u)&&(me().role!=='supervisor'||can('edit'));
 return `${mtop('🔢 ফাঁকা হোল্ডিং চেক')}<p class="muted small">${esc(u.name)}। হোল্ডিং নম্বর সিরিয়াল ধরে মিলিয়ে দেখা হয়। যে নম্বরগুলো বাদ পড়েছে সেগুলো ফাইলেও খালি সারি হিসেবে থাকবে, পরে এন্ট্রি করা যাবে বা বাদ দেওয়া যাবে।</p>
 <div class="wpick">${wards.map(w=>`<button type="button" class="${w===ward?'on':''}" data-act="gapWard" data-u="${u.id}" data-w="${w}">${bn(w)} নং</button>`).join('')}</div>
 ${g.max?`<div class="kcards"><div><b>${bn(g.count)}</b><span>এন্ট্রি হয়েছে (${bn(g.start)}–${bn(g.max)})</span></div><div><b>${bn(g.gaps.length)}</b><span>ফাঁকা আছে</span></div></div>
 ${g.gaps.length?`<div class="lab">ফাঁকা হোল্ডিং নম্বর</div><div class="gapchips">${g.gaps.slice(0,300).map(n=>`<span class="g"><b>${bn(n)}</b>${mayNew?`<button class="btn small" data-act="gapEntry" data-h="${n}" data-w="${ward}" data-u="${u.id}">এন্ট্রি</button><button class="btn small ghost" data-act="gapSkip" data-h="${n}" data-w="${ward}" data-u="${u.id}">বাদ দিন</button>`:''}</span>`).join('')}</div>`:'<p class="banner good">✅ এই ওয়ার্ডে সিরিয়াল ঠিক আছে, কোনো হোল্ডিং ফাঁকা নেই।</p>'}
 ${g.skipped.length?`<div class="lab">বাদ দেওয়া হোল্ডিং <small class="muted">(ফাইলে খালি সারি আসবে না)</small></div><div class="gapchips">${g.skipped.map(x=>`<span class="g sk"><b>${bn(x.n)}</b>${canEdit(x.e)?`<button class="btn small ghost" data-act="editEntry" data-id="${x.e.id}">এন্ট্রি করুন</button>`:''}${canDel(x.e)?`<button class="btn small ghost" data-act="gapUnskip" data-id="${x.e.id}">আবার ফাঁকা রাখুন</button>`:''}</span>`).join('')}</div>`:''}`:'<p class="empty">এই ওয়ার্ডে এখনো কোনো হোল্ডিং নম্বর নেই।</p>'}
 ${me().role==='worker'&&!can('wardList')?'<p class="muted small">শুধু আপনার নিজের এন্ট্রি মিলিয়ে দেখা হচ্ছে।</p>':''}<div class="row end"><button class="btn ghost" data-act="closeModal">বন্ধ করুন</button></div>`}
function canEdit(e){const m=me();if(!m)return false;if(m.role==='admin')return true;if(m.role==='supervisor')return can('edit');return m.active&&!ulocked(U(e.union))&&e.by===m.id&&(e.pending||can('editOwn'))}
function canDel(e){const m=me();if(m.role==='admin')return true;if(m.role==='supervisor')return can('delete');return e.by===m.id&&(e.pending||can('deleteOwn'))}
function entryCard(e){return `<article class="ecard ${e.pending?'pend':''}"><div class="hno"><small>হোল্ডিং</small>${bn(e.holding)}</div><div class="einfo"><b>${esc(e.owner)}</b><span>${esc(e.guardianType||'পিতা')}: ${esc(e.guardian||'—')}</span><small>${esc(e.village)} · ${when(e.at)} · ${e.err?'<em class="bad">ফেরত এসেছে, সুপারভাইজারকে জানান</em>':e.pending?'ফোনে জমা':'পাঠানো হয়েছে'}</small></div>${canEdit(e)?`<button class="btn small ghost" data-act="editEntry" data-id="${e.id}">সংশোধন</button>`:''}</article>`}

// ================= entry form =================
const pins=()=>ls.get('kh_pins_'+me().id)||{};
function chips(name,opts,val){return `<div class="chips">${opts.map(o=>`<label><input type="radio" name="${name}" value="${esc(o)}" ${String(o)===String(val)?'checked':''}><span>${esc(o)}</span></label>`).join('')}</div>`}
function formUnion(){const e=S.editId&&allRows().find(x=>x.id===S.editId);return e?U(e.union):me().role==='worker'?WU():U(S.formUnion)}
// তথ্য সংগ্রহকারী মেনু থেকে নিজে ঠিক করতে পারে ফর্মে কোন কোন ঘর থাকবে (প্রতি ইউনিয়নে আলাদা, এই আইডিতে)
const fpKey=u=>'kh_fpick_'+me().id+'_'+u.id;
function cfgEff(u){const c=JSON.parse(JSON.stringify(cfgOf(u)));const p=ls.get(fpKey(u));
 if(p&&typeof p==='object'){FIELDS.forEach(f=>{if(!f.fixed&&p[f.k]!==undefined)c.fields[f.k].on=!!p[f.k]});c.custom=c.custom.filter(x=>p['c_'+x.k]!==false)}return c}
const stepMode=()=>ls.get('kh_fmode_'+me().id)==='step';
function formHTML(u,e,preview){const c=preview?cfgOf(u):cfgEff(u),f=c.fields,on=k=>f[k]&&f[k].on,req=k=>f[k]&&f[k].req,m=me(),P=e||preview?{}:pins();
 const pinBtn=k=>preview||e?'':`<label class="pin" title="পরের সব খানায় একই থাকবে"><input type="checkbox" data-pin="${k}" ${P[k]!==undefined?'checked':''}><span>সবগুলোতে একই</span></label>`;
 const L=k=>`<span class="lt">${esc(f[k].label||FIELDS.find(x=>x.k===k).l)}${req(k)?' <i class="req">*</i>':''}</span>`;
 const v=(k,d)=>e?(e[k]??''):(P[k]!==undefined?P[k]:(d??''));
 const ward=e?e.ward:(m.role==='worker'?S.ward:(S.formWard||1));
 const wards=m.role==='worker'?shownWards(u):myWards(u);
 const vill=[...new Set([...(c.villages[ward]||[]),...allEntries().filter(x=>x.union===u.id&&x.ward===ward).map(x=>x.village)].filter(Boolean))];
 const lastV=e?e.village:(ls.get('kh_lastv_'+m.id+'_'+u.id+'_'+ward)||vill[0]||'');
 const prev=!e&&allEntries().filter(x=>x.by===m.id).sort((a,b)=>b.at-a.at)[0];
 const last=lastInWard(u.id,ward);const nextH=e?e.holding:String(S.preH||(last?hnum(last.holding)+1:1));
 const step=!preview&&!e&&stepMode();
 const fv=e?String(e.feeAmt??''):(P.fee!==undefined?P.fee:'');
 let h=`<form id="${preview?'previewForm':'entryForm'}" class="${step?'stepmode':''}" novalidate><input type="hidden" id="f_id" value="${e?esc(e.id):''}">
 ${step?'<div class="stepbar"><div class="sb1"><span id="stepName">ধাপে ধাপে এন্ট্রি</span><b id="stepNo"></b></div><div class="prog"><i id="stepProg"></i></div></div>':''}
 <div class="sec"><h3 class="sh"><i>১</i>পরিচয়</h3><div class="two"><div class="fld"><span class="lt">ওয়ার্ড নং</span><select id="f_ward" aria-label="ওয়ার্ড নং">${wards.map(w=>`<option value="${w}" ${w===ward?'selected':''}>${bn(w)} নং ওয়ার্ড</option>`).join('')}</select></div>
 <div class="fld" data-f="holding">${L('holding')}<input id="f_holding" enterkeyhint="next" inputmode="numeric" value="${esc(bn(nextH))}" aria-label="হোল্ডিং নং"><small class="hint" id="dupHint">${S.preH&&!e?'ফাঁকা হোল্ডিং পূরণ করছেন':last&&!e?'আগেরটা: '+bn(last.holding)+' · '+esc(last.owner):''}</small></div></div>
 <div class="fld" data-f="village">${L('village')}<div class="chips vchips">${vill.map(x=>`<label><input type="radio" name="f_vpick" value="${esc(x)}" ${x===lastV?'checked':''}><span>${esc(x)}</span></label>`).join('')}</div><input id="f_village" value="${esc(lastV)}" list="vlist" autocomplete="off" placeholder="অন্য গ্রাম হলে লিখুন" aria-label="গ্রাম/মহল্লা"><datalist id="vlist">${vill.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div>
 <div class="fld" data-f="owner">${L('owner')}<input id="f_owner" enterkeyhint="next" value="${esc(v('owner'))}" autocomplete="off" aria-label="মালিকের নাম"><div class="sug" data-sfor="f_owner"></div><div class="pre">${['মোঃ','মোসাঃ','শ্রী','শ্রীমতি','বেগম'].map(p=>`<button type="button" data-act="prefix" data-for="f_owner" data-p="${p}">${p}</button>`).join('')}</div></div>`;
 if(on('guardian'))h+=`<div class="fld" data-f="guardian">${L('guardian')}<div class="gt">${chips('f_gtype',['পিতা','স্বামী'],e?e.guardianType||'পিতা':'পিতা')}</div><div class="withbtn"><input id="f_guardian" aria-label="পিতা/স্বামীর নাম" value="${esc(v('guardian'))}" autocomplete="off">${prev?`<button type="button" class="btn small ghost" data-act="ditto" data-k="guardian">আগেরটার মতো</button>`:''}</div><div class="sug" data-sfor="f_guardian"></div><div class="pre">${['মোঃ','মৃত','শ্রী'].map(p=>`<button type="button" data-act="prefix" data-for="f_guardian" data-p="${p}">${p}</button>`).join('')}</div></div>`;
 if(on('mother'))h+=`<div class="fld" data-f="mother">${L('mother')}<div class="withbtn"><input id="f_mother" aria-label="মাতার নাম" value="${esc(v('mother'))}" autocomplete="off">${prev?`<button type="button" class="btn small ghost" data-act="ditto" data-k="mother">আগেরটার মতো</button>`:''}</div><div class="sug" data-sfor="f_mother"></div><div class="pre">${['মোসাঃ','মৃত','শ্রীমতি','বেগম'].map(p=>`<button type="button" data-act="prefix" data-for="f_mother" data-p="${p}">${p}</button>`).join('')}</div></div>`;
 if(on('mobile'))h+=`<div class="fld" data-f="mobile">${L('mobile')}<input id="f_mobile" inputmode="tel" maxlength="14" placeholder="না থাকলে খালি রাখুন" value="${esc(v('mobile'))}" aria-label="মোবাইল নম্বর"></div>`;
 if(on('nid'))h+=`<div class="fld" data-f="nid">${L('nid')}<input id="f_nid" inputmode="numeric" value="${esc(v('nid'))}" aria-label="জাতীয় পরিচয়পত্র নং"></div>`;
 h+=`</div><div class="sec"><h3 class="sh"><i>২</i>বাড়ি ও পরিবার</h3>`;
 ['house','poverty','occupation'].forEach(k=>{if(on(k))h+=`<div class="fld" data-f="${k}"><div class="lrow">${L(k)}${pinBtn(k)}</div>${chips('f_'+k,c.opts[k]||[],v(k))}</div>`});
 if(on('latrine')||on('tubewell'))h+=`<div class="two">${['latrine','tubewell'].filter(on).map(k=>`<div class="fld" data-f="${k}"><div class="lrow">${L(k)}${pinBtn(k)}</div>${chips('f_'+k,['হ্যাঁ','না'],v(k))}</div>`).join('')}</div>`;
 if(on('members'))h+=`<div class="fld" data-f="members">${L('members')}<div class="three"><label>পুরুষ<input id="f_male" inputmode="numeric" value="${esc(bn(v('male')))}"></label><label>মহিলা<input id="f_female" inputmode="numeric" value="${esc(bn(v('female')))}"></label><div class="tot">মোট<b id="f_total">${bn((+v('male')||0)+(+v('female')||0))}</b></div></div></div>`;
 if(on('land'))h+=`<div class="fld" data-f="land">${L('land')}<div class="two"><input id="f_land" aria-label="জমির পরিমাণ" inputmode="decimal" value="${esc(bn(v('land')))}"><select id="f_landUnit" aria-label="জমির একক">${c.landUnits.map(x=>`<option ${v('landUnit',ls.get('kh_lu_'+m.id))===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div></div>`;
 if(on('property'))h+=`<div class="fld" data-f="property"><div class="lrow">${L('property')}${pinBtn('property')}</div><input id="f_property" value="${esc(v('property'))}" aria-label="সম্পদের বিবরণ"></div>`;
 h+=`</div><div class="sec"><h3 class="sh"><i>৩</i>কর ও অন্যান্য</h3>`;
 ['value','tax','arrears'].forEach(k=>{if(on(k))h+=`<div class="fld" data-f="${k}"><div class="lrow">${L(k)}${k!=='arrears'?pinBtn(k):''}</div><input id="f_${k}" inputmode="numeric" value="${esc(v(k)===''?'':bn(v(k)))}" aria-label="${esc(FIELDS.find(x=>x.k===k).l)}"></div>`});
 if(on('prevHolding'))h+=`<div class="fld" data-f="prevHolding">${L('prevHolding')}<input id="f_prevHolding" value="${esc(v('prevHolding'))}" aria-label="পূর্বের হোল্ডিং"></div>`;
 if(on('fee'))h+=`<div class="fld" data-f="fee"><div class="lrow">${L('fee')}${pinBtn('fee')}</div>${chips('f_fee',c.fees.map(x=>bn(x)).concat(['আদায় হয়নি']),fv==='0'||fv===0?'আদায় হয়নি':fv===''?'':bn(fv))}${c.receipt?`<label>রশিদ সিরিয়াল নং<input id="f_receipt" inputmode="numeric" value="${esc(e?bn(e.receipt||''):'')}"></label>`:''}</div>`;
 c.custom.forEach(x=>{const cv=e&&e.custom?e.custom[x.k]:(P['c_'+x.k]||'');const r=x.req?' <i class="req">*</i>':'';
  h+=x.t==='yn'?`<div class="fld" data-f="c_${x.k}"><div class="lrow"><span class="lt">${esc(x.l)}${r}</span>${pinBtn('c_'+x.k)}</div>${chips('f_c_'+x.k,['হ্যাঁ','না'],cv)}</div>`:`<div class="fld" data-f="c_${x.k}"><div class="lrow"><span class="lt">${esc(x.l)}${r}</span>${pinBtn('c_'+x.k)}</div><input id="f_c_${x.k}" ${x.t==='number'?'inputmode="numeric"':''} value="${esc(cv)}" aria-label="${esc(x.l)}"></div>`});
 if(on('photo'))h+=`<div class="fld" data-f="photo">${L('photo')}<div class="photo"><img id="f_photoPrev" alt="খানা প্রধানের ছবি" ${e&&e.photo?`src="${e.photo}"`:'hidden'}><label class="btn ghost">📷 ছবি তুলুন<input type="file" id="f_photo" accept="image/*" capture="environment" hidden></label><label class="btn ghost">🖼 গ্যালারি থেকে<input type="file" id="f_photoG" accept="image/*" hidden></label><input type="hidden" id="f_photoData" value="${e&&e.photo?esc(e.photo):''}"></div></div>`;
 if(on('remarks'))h+=`<div class="fld" data-f="remarks">${L('remarks')}<textarea id="f_remarks" rows="2" aria-label="মন্তব্য">${esc(e?e.remarks:'')}</textarea></div>`;
 h+=`</div><p class="err" id="f_err" role="alert"></p><div class="actions stickyb">${step?'<div class="stepnav"><button type="button" class="btn ghost big" id="stepPrev" data-act="stepPrev">← আগের</button><button type="button" class="btn big nx" data-act="stepNext">পরের ঘর →</button></div>':''}${preview?'':e?`<button class="btn big" type="submit">সংশোধন সেভ করুন</button>${canDel(e)?`<button class="btn red ghost" type="button" data-act="delEntry" data-id="${e.id}">মুছে ফেলুন</button>`:''}`:`<button class="btn big wide" type="submit">সেভ করুন · পরের খানা</button>`}</div>
 ${e||preview||step?'':'<p class="muted small center">সেভ করলে ফর্ম খালি হয়ে পরের খানার জন্য তৈরি হবে। শেষ হলে উপরে "ফিরে যান" চাপুন।</p>'}</form>`;return h}
function renderMini(){const el=$('#mini');if(!el)return;const u=formUnion(),m=me();if(!u)return;const w=+($('#f_ward')||{}).value||S.ward;const mine=allEntries().filter(e=>e.by===m.id&&e.ward===w&&e.union===u.id);const last=lastInWard(u.id,w);
 el.innerHTML=`<button class="btn small ghost backb" data-act="back">← ফিরে যান</button><span class="mtxt"><b>${bn(w)} নং ওয়ার্ড</b><br>আপনার ${bn(mine.length)}টা${last?` · শেষ হোল্ডিং <b>${bn(last.holding)}</b>`:''}</span><button class="btn small ghost sheetb" data-act="sheet">তালিকা</button>`;
 const sd=$('#side');if(sd){const rows=allEntries().filter(e=>e.union===u.id&&e.ward===w).sort((a,b)=>hnum(b.holding)-hnum(a.holding)).slice(0,25);
  sd.innerHTML=`<h3>${bn(w)} নং ওয়ার্ড: এ পর্যন্ত ${bn(allEntries().filter(e=>e.union===u.id&&e.ward===w).length)}টা খানা</h3><div class="scroll paper"><table><thead><tr><th>হোল্ডিং</th><th>মালিক</th><th>পিতা/স্বামী</th><th>গ্রাম</th></tr></thead><tbody>${rows.map(e=>`<tr class="${e.pending?'pend':''}" data-act="${canEdit(e)?'editEntry':''}" data-id="${e.id}"><td><b>${bn(e.holding)}</b></td><td>${esc(e.owner)}</td><td>${esc(e.guardian)}</td><td>${esc(e.village)}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">এখনো কিছু নেই</td></tr>'}</tbody></table></div>`}}
function entryView(){const u=formUnion();const e=S.editId?allRows().find(x=>x.id===S.editId):null;if(!u)return '<p class="pad">ইউনিয়ন পাওয়া যায়নি</p>';NDICT=null;
 return `<div class="mini" id="mini"></div><div class="entrywrap"><section class="formwrap"><div class="fhead"><div><h2>${e?(e.skip?'বাদ দেওয়া হোল্ডিং এন্ট্রি':'খানার তথ্য সংশোধন'):S.preH?'ফাঁকা হোল্ডিং '+bn(S.preH)+' এন্ট্রি':'নতুন খানা'}</h2><small class="muted">${esc(u.name)}</small></div></div>
 ${S.flash?`<div class="banner good" id="flash">সেভ হয়েছে: হোল্ডিং ${bn(S.flash.h)} · ${esc(S.flash.n)}</div>`:''}${formHTML(u,e)}</section><aside id="side" class="side"></aside></div>`}
function sheetView(){const u=formUnion(),w=+($('#f_ward')||{}).value||S.ward;const rows=allEntries().filter(e=>e.union===u.id&&e.ward===w&&(e.by===me().id||can('wardList')||me().role!=='worker')).sort((a,b)=>hnum(b.holding)-hnum(a.holding)).slice(0,60);
 return `<h3>${bn(w)} নং ওয়ার্ড: শেষ এন্ট্রিগুলো</h3><div class="scroll paper"><table><thead><tr><th>হোল্ডিং</th><th>মালিকের নাম</th><th>পিতা/স্বামী</th><th>গ্রাম</th></tr></thead><tbody>${rows.map(e=>`<tr class="${e.pending?'pend':''}"><td><b>${bn(e.holding)}</b></td><td>${esc(e.owner)}</td><td>${esc(e.guardian)}</td><td>${esc(e.village)}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">এখনো কিছু নেই</td></tr>'}</tbody></table></div><div class="row end"><button class="btn" data-act="closeModal">ঠিক আছে</button></div>`}
const radio=n=>{const r=document.querySelector(`input[name="${n}"]:checked`);return r?r.value:''};
const val=id=>{const el=$('#'+id);return el?el.value.trim():''};
function readForm(c){const o={guardianType:radio('f_gtype')||'পিতা',guardian:val('f_guardian'),mother:val('f_mother'),mobile:en(val('f_mobile')).replace(/\D/g,''),nid:en(val('f_nid')).replace(/\D/g,''),
 house:radio('f_house'),poverty:radio('f_poverty'),occupation:radio('f_occupation'),latrine:radio('f_latrine'),tubewell:radio('f_tubewell'),male:num(val('f_male')),female:num(val('f_female')),land:en(val('f_land')),landUnit:val('f_landUnit'),property:val('f_property'),
 value:num(val('f_value')),tax:num(val('f_tax')),arrears:num(val('f_arrears')),prevHolding:en(val('f_prevHolding')),receipt:en(val('f_receipt')),photo:val('f_photoData'),remarks:val('f_remarks'),custom:{}};
 const fv=radio('f_fee');o.feeAmt=fv==='আদায় হয়নি'?0:fv?num(fv):'';c.custom.forEach(x=>{o.custom[x.k]=x.t==='yn'?radio('f_c_'+x.k):val('f_c_'+x.k)});
 return {ward:+val('f_ward'),holding:en(val('f_holding')).trim(),village:val('f_village'),owner:val('f_owner'),data:o}}
function hasOf(r){const d=r.data;return {holding:r.holding,village:r.village,owner:r.owner,guardian:d.guardian,mother:d.mother,mobile:d.mobile,nid:d.nid,house:d.house,latrine:d.latrine,tubewell:d.tubewell,members:d.male!==''||d.female!=='',land:d.land,poverty:d.poverty,occupation:d.occupation,property:d.property,value:d.value!=='',tax:d.tax!=='',prevHolding:d.prevHolding,arrears:d.arrears!=='',fee:d.feeAmt!=='',photo:d.photo,remarks:d.remarks}}
function validate(u,c,r,id){const f=c.fields,d=r.data,miss=[];const has=hasOf(r);
 FIELDS.forEach(x=>{if(f[x.k].on&&f[x.k].req&&!has[x.k])miss.push(x.k)});c.custom.forEach(x=>{if(x.req&&!d.custom[x.k])miss.push('c_'+x.k)});
 $$('.fld.bad').forEach(x=>x.classList.remove('bad'));
 if(miss.length){miss.forEach(k=>{const el=document.querySelector(`.fld[data-f="${k}"]`);el&&el.classList.add('bad')});return {msg:'লাল দাগ দেওয়া ঘরগুলো পূরণ করুন',k:miss[0]}}
 const dup=allEntries().find(x=>x.id!==id&&x.union===u.id&&x.ward===r.ward&&en(x.holding)===r.holding);
 if(dup&&S.dupOK!==r.ward+'/'+r.holding){S.dupOK=r.ward+'/'+r.holding;return {msg:`এই ওয়ার্ডে হোল্ডিং ${bn(r.holding)} আগে আছে (${dup.owner})। ঠিক থাকলে আবার সেভ চাপুন।`,k:'holding'}}
 return null}
async function submitEntry(){const u=formUnion(),c=cfgEff(u),m=me();const id=val('f_id');let old=id?allRows().find(x=>x.id===id):null;
 const r=readForm(c);const bad=validate(u,c,r,id);
 if(bad){$('#f_err').textContent=bad.msg;const el=document.querySelector(`.fld[data-f="${bad.k}"]`);if(el){el.classList.add('bad');if($('#entryForm.stepmode')){const F=stepFlds();const i=F.indexOf(el);if(i>=0)showStep(i)}else el.scrollIntoView({block:'center',behavior:'smooth'})}toast(bad.msg,'bad');return}
 S.dupOK='';
 // আগে "বাদ দেওয়া" এই হোল্ডিং থাকলে সেটাকেই আসল এন্ট্রি বানাও
 if(!old){const sk=allRows().find(x=>x.skip&&x.union===u.id&&x.ward===r.ward&&en(x.holding)===r.holding&&canEdit(x));if(sk)old=sk}
 r.data.dev=old&&old.dev?old.dev:DEV;
 _rowsCache=null;const row={id:old?old.id:uuid(),union_id:u.id,ward:r.ward,holding:r.holding,village:r.village,owner:r.owner,data:r.data,created_at:old?new Date(old.at).toISOString():new Date().toISOString(),created_by:old?old.by:m.id,updated_at:new Date().toISOString(),_owner:m.id};
 OUT.set(row.id,row);await idbPut('outbox',row);
 if(!old){ls.set('kh_lastv_'+m.id+'_'+u.id+'_'+r.ward,r.village);ls.set('kh_lu_'+m.id,r.data.landUnit);
  const P={};$$('[data-pin]').forEach(i=>{if(i.checked){const k=i.dataset.pin;P[k]=k==='fee'?(r.data.feeAmt===0?'0':String(r.data.feeAmt)):k.startsWith('c_')?r.data.custom[k.slice(2)]:r.data[k]}});ls.set('kh_pins_'+m.id,P);
  S.flash={h:r.holding,n:r.owner};S.ward=r.ward;S.formWard=r.ward;S.preH='';S.step=0;render();scrollTo({top:0});toast('সেভ হয়েছে · হোল্ডিং '+bn(r.holding),'good');setTimeout(()=>{const g=$('#f_owner');g&&g.focus({preventScroll:true})},60);setTimeout(()=>{const f=$('#flash');f&&f.remove();S.flash=null},5000)}
 else{toast(old.skip?'সেভ হয়েছে · হোল্ডিং '+bn(r.holding):'সংশোধন সেভ হয়েছে','good');S.view='home';S.editId=null;S.preH='';render()}
 sync()}
async function resizePhoto(file,mx,q){mx=mx||420;q=q||0.55;const url=URL.createObjectURL(file);const img=new Image();await new Promise((r,j)=>{img.onload=r;img.onerror=j;img.src=url});
 const s=Math.min(1,mx/Math.max(img.width,img.height));const cv=document.createElement('canvas');cv.width=Math.round(img.width*s);cv.height=Math.round(img.height*s);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);return cv.toDataURL('image/jpeg',q)}

// ================= admin / supervisor =================
const TABI={dash:'📊',data:'📋',clients:'🏢',mine:'🏢',unions:'🏛',users:'👥',export:'📥',usage:'📱',font:'🔤'};
function tabList(){const m=me();if(!m||m.role==='worker')return [];const hd=m.role==='supervisor'&&can('head');
 return [['dash','ড্যাশবোর্ড',m.role==='admin'||can('chart')],['data','খানার তালিকা',m.role==='admin'||can('view')],['clients','ক্লায়েন্ট',m.role==='admin'],['mine',(CL(m.client_id)||{}).name||'আমার কাজ',hd],['unions','ইউনিয়ন ও ফর্ম',m.role==='supervisor'&&can('settings')&&!hd],['users',m.role==='admin'?'সব ব্যবহারকারী':'তথ্য সংগ্রহকারী',m.role==='admin'||can('workers')],['export','এক্সেল/ওয়ার্ড',can('excel')||can('word')],['usage','অ্যাপ ব্যবহার',m.role==='admin'||can('head')],['font','ফন্ট রূপান্তর',true]].filter(x=>x[2])}
function tabsHTML(){const t=tabList();if(!t.find(x=>x[0]===S.tab))S.tab=t[0][0];
 return `<nav class="tabs" aria-label="প্রধান মেনু">${t.map(x=>`<button class="${S.tab===x[0]?'on':''}" data-act="tab" data-t="${x[0]}"><i>${TABI[x[0]]}</i>${esc(x[1])}</button>`).join('')}<div class="navfoot"><small>থিম</small>${themesHTML()}</div></nav>`}
function bars(rows){const mx=Math.max(1,...rows.map(r=>r[1]));return rows.map(r=>`<div class="bar"><span>${r[0]}</span><div><i style="width:${r[1]?Math.max(2,r[1]/mx*100):0}%"></i></div><b>${bn(r[1])}</b></div>`).join('')}
function scopeUnions(){let us=BOOT.unions.filter(u=>u.active!==false);if(S.filter.client)us=us.filter(u=>u.client_id===S.filter.client);return us}
function dashView(){const m=me();const us=scopeUnions();const ids=us.map(u=>u.id);const E=allEntries().filter(e=>ids.includes(e.union));const td=E.filter(e=>dayKey(e.at)===todayKey());
 const ws=BOOT.users.filter(x=>x.role==='worker'&&(ids.includes(x.union_id)||(x.unions||[]).some(i=>ids.includes(i))||E.some(e=>e.by===x.id)));const onl=ws.filter(w=>w.last_seen&&Date.now()-Date.parse(w.last_seen)<10*60e3);
 const recent=E.slice().sort((a,b)=>b.upd-a.upd).slice(0,8);
 let h=`${m.role==='admin'&&BOOT.clients.length?`<div class="row filt"><label class="inl">ক্লায়েন্ট<select id="flt_client"><option value="">সব ক্লায়েন্ট</option>${BOOT.clients.map(c=>`<option value="${c.id}" ${S.filter.client===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label></div>`:''}
 <section class="kpis"><div><b>${bn(E.length)}</b><span>মোট খানা</span></div><div><b>${bn(td.length)}</b><span>আজকের এন্ট্রি</span></div><div><b>${bn(us.length)}</b><span>ইউনিয়ন</span></div><div><b>${bn(onl.length)}<small>/${bn(ws.filter(w=>w.active).length)}</small></b><span>এখন অনলাইন কর্মী</span></div></section>
 <div class="dgrid"><div>`;
 const unionPanel=u=>{const ue=E.filter(e=>e.union===u.id);return `<section class="panel click" data-act="unionOpen" data-id="${u.id}" title="ইউনিয়নের পুরো তথ্য দেখুন"><div class="ph"><div><h3>${esc(u.name)}</h3><small class="muted">${esc(u.upazila)}, ${esc(u.district)}</small></div><b class="bignum">${bn(ue.length)}<small> খানা · আজ ${bn(ue.filter(e=>dayKey(e.at)===todayKey()).length)}</small></b></div><div class="bars">${bars(Array.from({length:u.wards},(_,i)=>[bn(i+1)+' নং ওয়ার্ড',ue.filter(e=>e.ward===i+1).length]))}</div></section>`};
 const groups=BOOT.clients.filter(c=>!S.filter.client||c.id===S.filter.client).map(c=>[c,us.filter(u=>u.client_id===c.id)]).filter(g=>g[1].length||m.role==='admin');
 const orphan=us.filter(u=>!BOOT.clients.find(c=>c.id===u.client_id));if(orphan.length)groups.push([null,orphan]);
 h+=groups.map(([c,cu])=>{const ce=E.filter(e=>cu.find(u=>u.id===e.union));const cw=ws.filter(w=>cu.find(u=>u.id===w.union_id));return `<div class="cgroup"><div class="chead"><div><h2>${c?esc(c.name):'ক্লায়েন্ট ছাড়া'}</h2><small>${bn(cu.length)} ইউনিয়ন · ${bn(cw.length)} তথ্য সংগ্রহকারী · ${bn(ce.length)} খানা · আজ ${bn(ce.filter(e=>dayKey(e.at)===todayKey()).length)}</small></div>${c&&(m.role==='admin'||can('head'))?`<button class="btn small ghost inv2" data-act="clientOpen" data-id="${c.id}">বিস্তারিত →</button>`:''}</div>${cu.map(unionPanel).join('')||'<p class="empty">এই ক্লায়েন্টের কোনো ইউনিয়ন নেই</p>'}</div>`}).join('')||'<section class="panel"><p class="empty">কোনো ইউনিয়ন নেই। "ক্লায়েন্ট" ট্যাবে গিয়ে ক্লায়েন্ট আর ইউনিয়ন যোগ করুন।</p></section>';
 h+=`</div><div><section class="panel"><h3>সর্বশেষ এন্ট্রি <small class="live">লাইভ</small></h3>${recent.map(e=>`<div class="feed"><b>${esc(e.owner)}</b><small>হোল্ডিং ${bn(e.holding)} · ${bn(e.ward)} নং ওয়ার্ড · ${esc((US(e.by)||{}).name||'')} · ${ago(e.upd)}</small></div>`).join('')||'<p class="empty">এখনো কিছু আসেনি</p>'}</section></div></div>
 <section class="panel"><h3>কোন তথ্য সংগ্রহকারী কতটা দিয়েছে</h3><div class="scroll"><table class="stack"><thead><tr><th>নাম</th><th>ইউনিয়ন</th><th>ওয়ার্ড</th><th>আজ</th><th>মোট</th><th>শেষ সংযোগ</th></tr></thead><tbody>${ws.sort((a,b)=>E.filter(e=>e.by===b.id).length-E.filter(e=>e.by===a.id).length).map(w=>{const we=E.filter(e=>e.by===w.id);return `<tr class="${w.active?'':'off'}" data-act="workerOpen" data-id="${w.id}" style="cursor:pointer"><td><b>${isLive(w)?'<span class="dot"></span>':''}${esc(w.name)}</b>${w.active?'':' (বন্ধ)'}<br><small class="muted">${esc(w.login)}</small></td><td>${esc((U(w.union_id)||{}).name||'')}</td><td>${bn((w.wards||[]).join(', '))}</td><td>${bn(we.filter(e=>dayKey(e.at)===todayKey()).length)}</td><td><b>${bn(we.length)}</b></td><td>${ago(w.last_seen)}</td></tr>`}).join('')||'<tr><td colspan="6" class="empty">কোনো তথ্য সংগ্রহকারী নেই</td></tr>'}</tbody></table></div></section>`;
 return h}
function dataView(){const F=S.filter;const us=scopeUnions();if(F.union&&!us.find(u=>u.id===F.union))F.union='';const ids=F.union?[F.union]:us.map(u=>u.id);
 let E=allEntries().filter(e=>ids.includes(e.union));if(F.ward)E=E.filter(e=>e.ward===+F.ward);if(F.village)E=E.filter(e=>e.village===F.village);if(F.worker)E=E.filter(e=>e.by===F.worker);
 if(F.q){const q=en(F.q);E=E.filter(e=>[e.owner,e.guardian,e.mother,e.holding,e.mobile,e.village].some(x=>en(x||'').includes(q)))}
 E.sort((a,b)=>a.union.localeCompare(b.union)||a.ward-b.ward||hnum(a.holding)-hnum(b.holding));
 if(F.union&&F.ward&&!F.q&&!F.village&&!F.worker)E=mergeGaps(E,gapInfo(F.union,+F.ward).gaps);
 const vills=[...new Set(allEntries().filter(e=>ids.includes(e.union)&&(!F.ward||e.ward===+F.ward)).map(e=>e.village))].filter(Boolean);
 const wk=BOOT.users.filter(x=>x.role==='worker'&&(ids.includes(x.union_id)||(x.unions||[]).some(i=>ids.includes(i))||allEntries().some(e=>e.by===x.id&&ids.includes(e.union))));const maxW=Math.max(9,...us.map(u=>u.wards));
 const per=100,pages=Math.max(1,Math.ceil(E.length/per));if(S.page>=pages)S.page=0;const rows=E.slice(S.page*per,S.page*per+per);
 const one=F.union&&U(F.union);const c=cfgOf(one||us[0]);const cols=c.export.cols.filter(k=>k!=='serial');const multi=!F.union&&us.length>1;
 return `<section class="filters">${me().role==='admin'?`<select id="flt_client" aria-label="ক্লায়েন্ট"><option value="">সব ক্লায়েন্ট</option>${BOOT.clients.map(x=>`<option value="${x.id}" ${F.client===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`:''}
 <select id="flt_union" aria-label="ইউনিয়ন"><option value="">সব ইউনিয়ন</option>${us.map(u=>`<option value="${u.id}" ${F.union===u.id?'selected':''}>${esc(u.name)}</option>`).join('')}</select>
 <select id="flt_ward" aria-label="ওয়ার্ড"><option value="">সব ওয়ার্ড</option>${Array.from({length:maxW},(_,i)=>`<option value="${i+1}" ${+F.ward===i+1?'selected':''}>${bn(i+1)} নং ওয়ার্ড</option>`).join('')}</select>
 <select id="flt_village" aria-label="গ্রাম"><option value="">সব গ্রাম</option>${vills.map(v=>`<option ${F.village===v?'selected':''}>${esc(v)}</option>`).join('')}</select>
 <select id="flt_worker" aria-label="তথ্য সংগ্রহকারী"><option value="">সব তথ্য সংগ্রহকারী</option>${wk.map(w=>`<option value="${w.id}" ${F.worker===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}</select>
 <input id="flt_q" placeholder="নাম/হোল্ডিং/মোবাইল খুঁজুন" value="${esc(F.q)}" aria-label="খুঁজুন"></section>
 <div class="row between"><p class="muted small">${bn(E.filter(e=>!e.gap).length)}টা খানা${E.some(e=>e.gap)?` · <b style="color:var(--red)">${bn(E.filter(e=>e.gap).length)}টা হোল্ডিং ফাঁকা</b>`:F.union&&!F.ward?' · ফাঁকা হোল্ডিং দেখতে একটা ওয়ার্ড বাছুন':''} · ফাইলে যেভাবে সাজানো থাকবে এখানেও সেভাবেই দেখাচ্ছে</p>${can('edit')&&us.length?'<button class="btn small" data-act="officeNew">+ অফিস থেকে খানা যোগ</button>':''}</div>
 ${one?`<div class="regtitle"><div>${esc(c.export.gov)}</div><b>${esc(c.export.title1)}</b><b>${esc(one.name)}</b><div>${esc(one.upazila)}, ${esc(one.district)}।</div></div>`:''}
 <div class="scroll regwrap"><table class="reg"><thead><tr><th>ক্রমিক</th>${multi?'<th>ইউনিয়ন</th>':''}${cols.map(k=>`<th>${esc(colLabel(c,k))}</th>`).join('')}<th>ছবি</th><th class="nop">কাজ</th></tr></thead><tbody>
 ${rows.map((e,i)=>e.gap?`<tr class="gaprow"><td class="ctr">${bn(S.page*per+i+1)}</td>${cols.map((k,j)=>`<td class="ctr">${k==='holding'?'<b>'+bn(e.gap)+'</b>':k==='ward'?bn(F.ward):j===1?'ফাঁকা':''}</td>`).join('')}<td></td><td class="act nop">${can('edit')?`<button class="btn small" data-act="gapEntry" data-h="${e.gap}" data-w="${F.ward}" data-u="${F.union}">+ এন্ট্রি</button>`:''}</td></tr>`:`<tr class="${e.pending?'pend':''}"><td class="ctr">${bn(S.page*per+i+1)}</td>${multi?`<td>${esc((U(e.union)||{}).name||'')}</td>`:''}${cols.map(k=>{const v=cellVal(U(e.union),e,k,S.page*per+i,true,c.export.pad);return `<td class="${/^(holding|ward|tax|arrears|serial|male|female|total)$/.test(k)?'ctr':''}">${esc(v)}</td>`}).join('')}<td class="ctr">${e.photo?`<img class="thumb" src="${e.photo}" alt="">`:''}</td><td class="act nop">${canEdit(e)?`<button class="btn small ghost" data-act="editEntry" data-id="${e.id}">সংশোধন</button>`:''}${canDel(e)?`<button class="btn small red ghost" data-act="delEntry" data-id="${e.id}">মুছুন</button>`:''}</td></tr>`).join('')||`<tr><td colspan="${cols.length+3}" class="empty">কিছু পাওয়া যায়নি</td></tr>`}
 </tbody></table></div>${pages>1?`<div class="pager">${Array.from({length:pages},(_,i)=>`<button class="${i===S.page?'on':''}" data-act="page" data-p="${i}">${bn(i+1)}</button>`).join('')}</div>`:''}`}
const isLive=x=>x&&x.last_seen&&Date.now()-Date.parse(x.last_seen)<3*60e3;
const ini=n=>esc((String(n||'খ').replace(/^(মোঃ|মোসাঃ|শ্রী|শ্রীমতি|বেগম)\s*/,'').trim().charAt(0))||'খ');
const workersOf=cid=>BOOT.users.filter(x=>x.role==='worker'&&x.client_id===cid);
function clientsView(){const E=allEntries();
 return `<section class="ph"><div><h2 style="margin:0">ক্লায়েন্ট</h2><small class="muted">প্রত্যেক ক্লায়েন্টের ইউনিয়ন, প্রধান আর তথ্য সংগ্রহকারী আলাদা। একজন আরেকজনের কাজ দেখে না।</small></div><button class="btn" data-act="clientNew">+ নতুন ক্লায়েন্ট</button></section>
 <div class="cgrid">${BOOT.clients.map(c=>{const us=BOOT.unions.filter(u=>u.client_id===c.id);const ids=us.map(u=>u.id);const wk=workersOf(c.id);const live=wk.filter(isLive).length;
  return `<div class="ccard ${c.active?'':'off'}" data-act="clientOpen" data-id="${c.id}" role="button" tabindex="0"><button class="kebab" data-act="clientMenu" data-id="${c.id}" aria-label="আরও অপশন">⋮</button><span class="cic">${ini(c.name)}</span><b>${esc(c.name)}</b><small>${esc([c.phone&&bn(c.phone),c.email].filter(Boolean).join(' · ')||'যোগাযোগ দেওয়া নেই')}</small>
  <div class="cstats"><span class="tag">${bn(us.length)} ইউনিয়ন</span><span class="tag">${bn(wk.length)} সংগ্রহকারী</span>${live?`<span class="tag amb"><span class="dot"></span>${bn(live)} জন লাইভ</span>`:''}${c.active?'':'<span class="tag red">বন্ধ</span>'}</div><em>${bn(E.filter(e=>ids.includes(e.union)).length)} খানা</em></div>`}).join('')||'<p class="empty">এখনো কোনো ক্লায়েন্ট নেই। "+ নতুন ক্লায়েন্ট" চাপুন।</p>'}</div>`}
function clientMenuItems(c){const adm=me().role==='admin';const head=BOOT.users.find(x=>x.role==='supervisor'&&x.client_id===c.id&&(x.perms||{}).head);
 return [{l:'খুলুন',i:'📂',act:'clientOpen',data:{id:c.id}},adm&&{l:'ক্লায়েন্ট সম্পাদনা (নাম, ফোন, ইমেইল)',i:'✏️',act:'clientEdit',data:{id:c.id}},
  head&&{l:'প্রধানের আইডি ও পাসওয়ার্ড',i:'🔑',act:'profileView',data:{id:head.id}},adm&&!head&&{l:'প্রধান যোগ করুন',i:'👤',act:'userNew',data:{r:'supervisor',c:c.id,head:1}},
  {l:'নতুন ইউনিয়ন',i:'🏛',act:'unionNew',data:{c:c.id}},{l:'নতুন তথ্য সংগ্রহকারী',i:'➕',act:'userNew',data:{r:'worker',c:c.id}},
  adm&&'-',adm&&{l:c.active?'ক্লায়েন্ট বন্ধ করুন':'ক্লায়েন্ট চালু করুন',i:c.active?'⏸':'▶️',act:'clientToggle',data:{id:c.id}},adm&&{l:'ক্লায়েন্ট ডিলিট করুন',i:'🗑',act:'clientDel',data:{id:c.id},red:1}]}
// ---- ক্লায়েন্টের পাতা (অ্যাডমিন "ক্লায়েন্ট" থেকে, প্রধান নিজের নামের ট্যাব থেকে একই পাতা দেখেন) ----
function clientDetail(cid){if(S.cw)return collectorPage(S.cw);if(S.cu)return unionPage(S.cu);
 const c=CL(cid);if(!c){S.client=null;return clientsView()}const m=me(),adm=m.role==='admin';const us=BOOT.unions.filter(u=>u.client_id===cid);const E=allEntries();
 const sv=BOOT.users.filter(x=>x.role==='supervisor'&&x.client_id===cid),wk=workersOf(cid);const canSv=adm||can('head'),canWk=adm||can('workers'),canUn=adm||can('head')||can('settings');
 const ids=us.map(u=>u.id),CE=E.filter(e=>ids.includes(e.union));const head=sv.find(x=>(x.perms||{}).head);
 return `<section class="hero">${adm?'<button class="back" data-act="clientBack">← সব ক্লায়েন্ট</button>':''}<button class="kebab" data-act="clientMenu" data-id="${cid}" aria-label="আরও অপশন">⋮</button>
 <div class="htop"><span class="hav">${ini(c.name)}</span><div><h2>${esc(c.name)}</h2><div class="hmeta">${c.phone?`<span>📞 ${esc(bn(c.phone))}</span>`:''}${c.email?`<span>✉️ ${esc(c.email)}</span>`:''}${c.note?`<span>📝 ${esc(c.note)}</span>`:''}<span>${c.active?'🟢 চালু':'⏸ বন্ধ'}</span></div></div></div>
 ${head?`<div class="hcred"><span>👤 প্রধান: <b>${esc(head.name)}</b></span><span>আইডি: <b>${esc(head.login)}</b></span><span>পাসওয়ার্ড: <b id="hpw">••••</b></span>${head.id!==m.id?`<button class="btn small inv" data-act="showPw" data-id="${head.id}">দেখুন</button><button class="btn small inv" data-act="profileView" data-id="${head.id}">প্রোফাইল</button>`:''}</div>`:adm?`<div class="hcred"><span>এই ক্লায়েন্টের প্রধান (মূল আইডি) এখনো নেই।</span><button class="btn small inv" data-act="userNew" data-r="supervisor" data-c="${cid}" data-head="1">+ প্রধান যোগ করুন</button></div>`:''}</section>
 <section class="kpis"><div><b>${bn(CE.length)}</b><span>মোট খানা</span></div><div><b>${bn(CE.filter(e=>dayKey(e.at)===todayKey()).length)}</b><span>আজকের এন্ট্রি</span></div><div><b>${bn(us.length)}</b><span>ইউনিয়ন</span></div><div><b>${bn(wk.filter(isLive).length)}<small>/${bn(wk.filter(w=>w.active).length)}</small></b><span>লাইভ / চালু সংগ্রহকারী</span></div></section>
 <section class="panel"><div class="ph"><div><h3>🏛 ইউনিয়ন পরিষদের তালিকা</h3><small class="muted">ইউনিয়নে চাপ দিলে তার সব তথ্য, ফাঁকা হোল্ডিং আর এক্সেল/ওয়ার্ড পাবেন</small></div>${canUn?`<button class="btn small" data-act="unionNew" data-c="${cid}">+ নতুন ইউনিয়ন</button>`:''}</div>
 <div class="uchips">${us.map(u=>{const n=E.filter(e=>e.union===u.id).length;const dn=Object.keys((u.config||{}).done||{}).length;return `<button class="uchip" data-act="unionOpen" data-id="${u.id}"><span class="un">🏛</span><span style="flex:1"><b>${esc(u.name)}</b><small>${esc(u.upazila)}, ${esc(u.district)} · ${bn(n)} খানা · ${bn(dn)}/${bn(u.wards)} ওয়ার্ড শেষ${ulocked(u)?' · 🔒':''}</small><span class="pbar"><i style="width:${Math.round(dn/Math.max(1,u.wards)*100)}%"></i></span></span></button>`}).join('')||'<p class="empty">কোনো ইউনিয়ন নেই</p>'}</div></section>
 <section class="panel"><div class="ph"><div><h3>👥 তথ্য সংগ্রহকারী</h3><small class="muted">নামে চাপ দিলে তার পুরো প্রোফাইল, ছবি, এনআইডি কপি, আইডি-পাসওয়ার্ড আর এন্ট্রি দেখবেন</small></div>${canWk?`<button class="btn small" data-act="userNew" data-r="worker" data-c="${cid}">+ নতুন তথ্য সংগ্রহকারী</button>`:''}</div>
 <div class="wlist2">${wk.map((x,i)=>workerRow(x,i,E)).join('')||'<p class="empty">কেউ নেই</p>'}</div></section>
 <section class="panel"><div class="ph"><div><h3>🧑‍💼 প্রধান ও সুপারভাইজার</h3><small class="muted">"প্রধান" এই ক্লায়েন্টের সব কাজ নিজে চালাতে পারেন আর অন্যকে অনুমতি দিতে পারেন।</small></div>${canSv?`<button class="btn small ghost" data-act="userNew" data-r="supervisor" data-c="${cid}">+ নতুন সুপারভাইজার</button>`:''}</div>${sv.map(userRow).join('')||'<p class="empty">কেউ নেই</p>'}</section>`}
function workerRow(x,i,E){const we=(E||allEntries()).filter(e=>e.by===x.id);const un=[...new Set([...(x.unions||[]),...(x.union_id?[x.union_id]:[]),...we.map(e=>e.union)])].map(id=>(U(id)||{}).name).filter(Boolean);
 return `<button class="wrow ${x.active?'':'off'}" data-act="workerOpen" data-id="${x.id}"><span class="sn">${bn(i+1)}</span><span class="av mid">${ini(x.name)}</span><span><b>${isLive(x)?'<span class="dot"></span>':''}${esc(x.name)} ${x.active?'':'<span class="tag red">বন্ধ</span>'}</b><small>আইডি: ${esc(x.login)} · ${esc(un.join(', ')||'ইউনিয়ন নেই')} · ${x.wards&&x.wards.length?'ওয়ার্ড '+bn(x.wards.join(', ')):'সব ওয়ার্ড'}</small><small>শেষ সংযোগ ${ago(x.last_seen)}</small></span><em>${bn(we.length)}<br><small class="muted">খানা</small></em></button>`}
function userRow(x){const wn=x.role==='worker'?[...new Set([...(x.unions||[]),...(x.union_id?[x.union_id]:[])])].map(id=>(U(id)||{}).name).filter(Boolean):[];
 const where=x.role==='worker'?(wn.length?esc(wn.join(', ')):'ইউনিয়ন নেই')+(x.wards&&x.wards.length?' · ওয়ার্ড '+bn(x.wards.join(', ')):' · সব ওয়ার্ড'):x.role==='supervisor'?((x.perms||{}).head?'সব ইউনিয়ন':(x.unions||[]).map(id=>esc((U(id)||{}).name||'')).join(', ')||'কোনো ইউনিয়ন নেই'):'সব কিছু';
 const n=allEntries().filter(e=>e.by===x.id).length;const m=me();const mayEdit=m.role==='admin'||(m.role==='supervisor'&&can('workers')&&(x.role==='worker'||can('head')));
 return `<div class="urow ${x.active?'':'off'}"><div><b>${isLive(x)?'<span class="dot"></span>':''}${esc(x.name)}</b> <span class="tag">${(x.perms||{}).head&&x.role==='supervisor'?'প্রধান':ROLE[x.role]}</span>${CL(x.client_id)&&m.role==='admin'?` <span class="tag amb">${esc(CL(x.client_id).name)}</span>`:''}<small>আইডি: <b>${esc(x.login)}</b> · ${where}${x.role==='worker'?' · '+bn(n)+'টা খানা':''} · শেষ সংযোগ ${ago(x.last_seen)}${x.active?'':' · বন্ধ'}</small></div>${x.id===m.id?'':`<span class="row">${x.role==='worker'?`<button class="btn small" data-act="workerOpen" data-id="${x.id}">প্রোফাইল</button>`:`<button class="btn small ghost" data-act="profileView" data-id="${x.id}">প্রোফাইল</button>`}${mayEdit?`<button class="btn small ghost" data-act="userEdit" data-id="${x.id}">সম্পাদনা</button>${x.role!=='admin'?`<button class="btn small ${x.active?'red ghost':''}" data-act="userToggle" data-id="${x.id}">${x.active?'বন্ধ করুন':'চালু করুন'}</button>`:''}`:''}</span>`}</div>`}
function usersView(){if(S.cw)return collectorPage(S.cw);const m=me();const hd=can('head');let L=BOOT.users.filter(x=>m.role==='admin'||x.client_id===m.client_id&&(hd||x.role==='worker'));if(S.userRole)L=L.filter(x=>x.role===S.userRole);if(S.filter.client)L=L.filter(x=>x.client_id===S.filter.client);
 const q=S.userQ.trim().toLowerCase();if(q)L=L.filter(x=>(x.name+' '+x.login+' '+x.phone).toLowerCase().includes(q));const W=L.filter(x=>x.role==='worker'),O=L.filter(x=>x.role!=='worker');const E=allEntries();
 return `<section class="ph"><div><h2 style="margin:0">${m.role==='admin'?'সব ব্যবহারকারী':'তথ্য সংগ্রহকারী'}</h2><small class="muted">${bn(W.length)} জন তথ্য সংগ্রহকারী · ${bn(W.filter(isLive).length)} জন এখন লাইভ</small></div><span class="row">${m.role==='admin'?'<button class="btn small ghost" data-act="userNew" data-r="admin">+ আরেকজন অ্যাডমিন</button>':''}${hd?'<button class="btn small ghost" data-act="userNew" data-r="supervisor">+ সুপারভাইজার</button>':''}<button class="btn small" data-act="userNew" data-r="worker">+ নতুন তথ্য সংগ্রহকারী</button></span></section>
 <div class="filters three">${m.role==='admin'?`<select id="flt_role" aria-label="ধরন"><option value="">সবাই</option>${Object.entries(ROLE).map(([k,v])=>`<option value="${k}" ${S.userRole===k?'selected':''}>${v}</option>`).join('')}</select><select id="flt_client" aria-label="ক্লায়েন্ট"><option value="">সব ক্লায়েন্ট</option>${BOOT.clients.map(c=>`<option value="${c.id}" ${S.filter.client===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}<input id="flt_user" placeholder="নাম, আইডি বা মোবাইল" value="${esc(S.userQ)}" aria-label="খুঁজুন"></div>
 ${W.length?`<section class="panel"><div class="ph"><h3>👥 তথ্য সংগ্রহকারী (সিরিয়াল অনুযায়ী)</h3></div><div class="wlist2">${W.map((x,i)=>workerRow(x,i,E)).join('')}</div></section>`:''}
 ${O.length?`<section class="panel"><div class="ph"><h3>🧑‍💼 ${m.role==='admin'?'অ্যাডমিন, প্রধান ও সুপারভাইজার':'প্রধান ও সুপারভাইজার'}</h3></div>${O.map(userRow).join('')}</section>`:''}
 ${L.length?'':'<p class="empty">কেউ নেই</p>'}<p class="muted small">কেউ কাজ ছেড়ে গেলে প্রোফাইলে গিয়ে "বন্ধ করুন" চাপুন। তার ফোনে জমা থাকা এন্ট্রি নেট পেলে চলে আসবে, নতুন এন্ট্রি আর করতে পারবে না।</p>`}
// ---- ইউনিয়নের পাতা ----
function unionPage(uid){const u=U(uid);if(!u){S.cu=null;return ''}const m=me(),adm=m.role==='admin';const c=cfgOf(u);const E=allEntries().filter(e=>e.union===u.id);const cl=CL(u.client_id);
 const wk=BOOT.users.filter(x=>x.role==='worker'&&((x.unions||[]).includes(u.id)||x.union_id===u.id||E.some(e=>e.by===x.id)));const done=(u.config||{}).done||{};
 const W=S.cuWard&&S.cuWard<=u.wards?S.cuWard:0;const canUn=adm||can('head')||can('settings');
 let rows=E.filter(e=>!W||e.ward===W).sort((a,b)=>a.ward-b.ward||hnum(a.holding)-hnum(b.holding));let gapsN=0;
 if(W){const g=gapInfo(u.id,W);gapsN=g.gaps.length;rows=mergeGaps(rows,g.gaps)}
 const allGaps=Array.from({length:u.wards},(_,i)=>gapInfo(u.id,i+1).gaps.length).reduce((a,b)=>a+b,0);
 return `<div class="crumbs">${cl&&(adm||S.tab==='mine')?`<button data-act="crumbClient">${esc(cl.name)}</button> ›`:''}<span>${esc(u.name)}</span></div>
 <section class="hero"><button class="back" data-act="cuBack">← ফিরে যান</button>${canUn?`<button class="kebab" data-act="unionMenu" data-id="${u.id}" aria-label="আরও অপশন">⋮</button>`:''}<div class="htop"><span class="hav">🏛</span><div><h2>${esc(u.name)}</h2><div class="hmeta"><span>📍 ${esc(u.upazila)}, ${esc(u.district)}</span><span>${bn(u.wards)}টা ওয়ার্ড</span><span>${ulocked(u)?'🔒 লক করা':'🟢 কাজ চালু'}</span>${cl?`<span>🏢 ${esc(cl.name)}</span>`:''}</div></div></div></section>
 <section class="kpis"><div><b>${bn(E.length)}</b><span>মোট খানা</span></div><div><b>${bn(E.filter(e=>dayKey(e.at)===todayKey()).length)}</b><span>আজকের এন্ট্রি</span></div><div><b>${bn(Object.keys(done).length)}<small>/${bn(u.wards)}</small></b><span>ওয়ার্ড শেষ</span></div><div><b>${bn(allGaps)}</b><span>ফাঁকা হোল্ডিং</span></div></section>
 <div class="dgrid"><div><section class="panel"><div class="ph"><h3>ওয়ার্ড অনুযায়ী অগ্রগতি</h3><button class="btn small ghost" data-act="gapOpen" data-u="${u.id}">🔢 ফাঁকা হোল্ডিং চেক</button></div>${bars(Array.from({length:u.wards},(_,i)=>[(done[i+1]?'✓ ':'')+bn(i+1)+' নং ওয়ার্ড',E.filter(e=>e.ward===i+1).length]))}</section></div>
 <div><section class="panel"><h3>📥 ফাইল নামান</h3><p class="muted small">শুধু এই ইউনিয়নের ফাইল। ফাঁকা হোল্ডিং নম্বর খালি সারি হিসেবে থাকবে।</p><div class="checks wards">${Array.from({length:u.wards},(_,i)=>{const n=E.filter(e=>e.ward===i+1).length;return `<label class="chk"><input type="checkbox" data-xw="${i+1}" ${n?'checked':''}> ${bn(i+1)} <small>(${bn(n)})</small></label>`}).join('')}</div>
 <div class="two"><label>ফন্ট<select id="xfont"><option value="unicode" ${c.export.font==='unicode'?'selected':''}>ইউনিকোড</option><option value="sutonny" ${c.export.font==='sutonny'?'selected':''}>SutonnyMJ (বিজয়)</option></select></label><label>আলাদা শিট/পাতা<select id="xsplit"><option value="ward" ${c.export.split==='ward'?'selected':''}>ওয়ার্ড অনুযায়ী</option><option value="village" ${c.export.split==='village'?'selected':''}>গ্রাম অনুযায়ী</option><option value="none" ${c.export.split==='none'?'selected':''}>সব একসাথে</option></select></label></div>
 <div class="row" style="margin-top:10px">${can('excel')?`<button class="btn" data-act="xlsx" data-u="${u.id}">এক্সেল</button>`:''}${can('word')?`<button class="btn ghost" data-act="docx" data-u="${u.id}">ওয়ার্ড</button>`:''}</div><p class="muted small" id="xmsg"></p></section>
 <section class="panel"><h3>👥 এই ইউনিয়নের তথ্য সংগ্রহকারী</h3><div class="wlist2">${wk.map((x,i)=>workerRow(x,i,E)).join('')||'<p class="empty">কেউ নেই</p>'}</div></section></div></div>
 <section class="panel"><div class="ph"><h3>খানার তালিকা</h3><div class="wpick"><button class="${W?'':'on'} all" data-act="cuWard" data-w="0">সব ওয়ার্ড</button>${Array.from({length:u.wards},(_,i)=>`<button class="${W===i+1?'on':''}" data-act="cuWard" data-w="${i+1}">${bn(i+1)}</button>`).join('')}</div></div>
 ${W?`<p class="muted small">${bn(W)} নং ওয়ার্ড · ${bn(rows.length-gapsN)}টা খানা${gapsN?` · <b style="color:var(--red)">${bn(gapsN)}টা হোল্ডিং ফাঁকা</b> (লাল সারি)`:''}</p>`:'<p class="muted small">ফাঁকা হোল্ডিং দেখতে উপরে একটা ওয়ার্ড বাছুন।</p>'}
 ${paperTable(u,rows.slice(0,1500),W)}${rows.length>1500?'<p class="muted small">প্রথম ১৫০০ সারি দেখানো হচ্ছে। সব দেখতে "খানার তালিকা" ট্যাব বা ফাইল ব্যবহার করুন।</p>':''}</section>`}
// ---- তথ্য সংগ্রহকারীর পাতা (প্রোফাইল) ----
const PROF={};
function collectorPage(id){const x=US(id);if(!x){S.cw=null;return ''}const m=me(),adm=m.role==='admin';const cl=CL(x.client_id);const E=allEntries().filter(e=>e.by===x.id);
 const mayEdit=adm||(m.role==='supervisor'&&can('workers'));const P0=PROF[id];const P=P0&&!P0._wait?P0:null;if(!P0)loadProf(id);const pr=(P&&P.profile)||{};
 const unionIds=[...new Set([...(x.unions||[]),...(x.union_id?[x.union_id]:[]),...E.map(e=>e.union)])];const maxW=Math.max(9,...unionIds.map(i=>(U(i)||{}).wards||0));
 const allowed=x.wards&&x.wards.length?x.wards:Array.from({length:maxW},(_,i)=>i+1);
 const byW={},byD={},byDay={};E.forEach(e=>{byW[e.ward]=(byW[e.ward]||0)+1;const d=e.dev||'আগের';byD[d]=(byD[d]||0)+1;const k=dayKey(e.at);byDay[k]=(byDay[k]||0)+1});
 const tab=S.cwTab||'sum';const ph=P&&pr.photo;
 return `<div class="crumbs">${cl&&(adm||S.tab==='mine')?`<button data-act="crumbClient">${esc(cl.name)}</button> ›`:''}<span>তথ্য সংগ্রহকারী</span> › <span>${esc(x.name)}</span></div>
 <section class="hero"><button class="back" data-act="cwBack">← ফিরে যান</button>${mayEdit?`<button class="kebab" data-act="workerMenu" data-id="${x.id}" aria-label="আরও অপশন">⋮</button>`:''}
 <div class="htop"><span class="hav" style="width:76px;height:76px;border-radius:22px">${ph?`<img src="${pr.photo}" alt="">`:ini(x.name)}</span><div><h2>${isLive(x)?'<span class="dot"></span>':''}${esc(x.name)}</h2><div class="hmeta"><span>🪪 আইডি: <b>${esc(x.login)}</b></span>${x.phone?`<span>📞 ${esc(bn(x.phone))}</span>`:''}<span>${x.active?'🟢 চালু':'⏸ বন্ধ'}</span><span>শেষ সংযোগ ${ago(x.last_seen)}</span>${cl?`<span>🏢 ${esc(cl.name)}</span>`:''}</div></div></div>
 ${P&&P.pw!=null?`<div class="hcred"><span>ইউজার আইডি: <b>${esc(x.login)}</b></span><span>পাসওয়ার্ড: <b>${P.pw?esc(P.pw):'জানা নেই (আগে বানানো)'}</b></span><button class="btn small inv" data-act="pwResetAsk" data-id="${x.id}">নতুন পাসওয়ার্ড দিন</button></div>`:''}</section>
 <section class="kpis"><div><b>${bn(E.length)}</b><span>মোট খানা</span></div><div><b>${bn(byDay[todayKey()]||0)}</b><span>আজ</span></div><div><b>${bn(unionIds.length)}</b><span>ইউনিয়ন</span></div><div><b>${bn(Object.keys(byD).length)}</b><span>ফোন থেকে কাজ</span></div></section>
 <div class="tabs2" style="max-width:560px">${[['sum','সারাংশ'],['info','ব্যক্তিগত তথ্য'],['list','এন্ট্রি তালিকা']].map(([k,l])=>`<button class="${tab===k?'on':''}" data-act="cwTab" data-t="${k}">${l}</button>`).join('')}</div>
 ${tab==='sum'?`<div class="dgrid"><div>
  <section class="panel"><div class="ph"><div><h3>🏛 কোন ইউনিয়ন ও ওয়ার্ডে কাজ</h3><small class="muted">${mayEdit?'ওয়ার্ডে চাপ দিয়ে অনুমতি দিন বা বন্ধ করুন। লাল দাগ কাটা = বন্ধ।':'অনুমতি থাকা ওয়ার্ড'}</small></div></div>
   ${unionIds.map(i=>{const u=U(i);if(!u)return '';const n=E.filter(e=>e.union===i).length;return `<div class="urow"><div><b>${esc(u.name)}</b><small>${esc(u.upazila)}, ${esc(u.district)} · ${bn(n)}টা খানা</small></div><button class="btn small ghost" data-act="unionOpen" data-id="${u.id}">ইউনিয়ন দেখুন</button></div>`}).join('')||'<p class="muted small">এখনো কোনো ইউনিয়ন নেই</p>'}
   <div class="lab">ওয়ার্ডের অনুমতি ${x.wards&&x.wards.length?'':'<span class="tag">সব ওয়ার্ড চালু</span>'}</div>
   <div class="wpick">${mayEdit?`<button class="all ${x.wards&&x.wards.length?'':'on'}" data-act="cwWardAll" data-id="${x.id}">সবগুলো</button>`:''}${Array.from({length:maxW},(_,i)=>i+1).map(w=>`<button class="${allowed.includes(w)?'on':'blk'}" ${mayEdit?`data-act="cwWard" data-id="${x.id}" data-w="${w}"`:'disabled'}>${bn(w)}${byW[w]?` <small>(${bn(byW[w])})</small>`:''}</button>`).join('')}</div></section>
  <section class="panel"><h3>ওয়ার্ড অনুযায়ী এন্ট্রি</h3>${Object.keys(byW).length?bars(Object.keys(byW).map(Number).sort((a,b)=>a-b).map(w=>[bn(w)+' নং ওয়ার্ড',byW[w]])):'<p class="muted small">এখনো কিছু নেই</p>'}</section></div>
  <div><section class="panel"><h3>📱 কোন ফোন থেকে কত এন্ট্রি</h3><p class="muted small">একই আইডি দিয়ে কয়েকজন আলাদা ফোনে কাজ করলে এখানে আলাদা দেখাবে।</p>${Object.entries(byD).map(([d,n],i)=>`<div class="urow"><div><b>${d==='আগের'?'আগের এন্ট্রি (ফোন চেনা নেই)':'ফোন '+bn(i+1)+' · #'+esc(d)}</b><small>${[...new Set(E.filter(e=>(e.dev||'আগের')===d).map(e=>e.ward))].sort((a,b)=>a-b).map(w=>bn(w)+' নং').join(', ')} ওয়ার্ড</small></div><b>${bn(n)}টা</b></div>`).join('')||'<p class="muted small">এখনো কিছু নেই</p>'}</section>
  <section class="panel"><h3>📅 দিন অনুযায়ী</h3><div class="daylist">${Object.keys(byDay).sort((a,b)=>{const f=k=>k.split('-').map(Number);const A=f(a),B=f(b);return (B[0]-A[0])||(B[1]-A[1])||(B[2]-A[2])}).map(k=>`<div class="urow"><div>${bn(k.split('-').reverse().join('/'))}</div><b>${bn(byDay[k])}টা</b></div>`).join('')||'<p class="muted small">এখনো কিছু নেই</p>'}</div></section></div></div>`
 :tab==='info'?`<section class="panel">${!P?'<p class="muted">লোড হচ্ছে…</p>':`<div class="info"><div><small>নাম</small><b>${esc(P.name)}</b></div><div><small>মোবাইল</small><b>${esc(bn(P.phone||'—'))}</b></div><div><small>পিতার নাম</small><b>${esc(pr.father||'—')}</b></div><div><small>এনআইডি নং</small><b>${esc(bn(pr.nid||'—'))}</b></div><div style="grid-column:1/-1"><small>ঠিকানা</small><b>${esc(pr.address||'—')}</b></div><div><small>ইউজার আইডি</small><b>${esc(x.login)}</b></div><div><small>পাসওয়ার্ড</small><b>${P.pw!=null?(P.pw?esc(P.pw):'জানা নেই'):'দেখার অনুমতি নেই'}</b></div><div><small>অ্যাকাউন্ট বানানো</small><b>${when(x.created_at)}</b></div><div><small>মোট লগইন</small><b>${bn(x.logins||0)} বার</b></div></div>
  <div class="lab">📎 ডকুমেন্ট (এনআইডি কপি, চুক্তিপত্র ইত্যাদি)</div><div class="docs">${(pr.docs||[]).map(d=>`<figure class="doc"><a href="${d.d}" target="_blank" rel="noopener"><img src="${d.d}" alt="${esc(d.n)}"></a><figcaption>${esc(d.n)}</figcaption></figure>`).join('')||'<p class="muted small">কোনো ডকুমেন্ট দেওয়া হয়নি</p>'}</div>${pr.saved_at?`<p class="muted small">প্রোফাইল শেষ সাবমিট: ${when(Date.parse(pr.saved_at))}</p>`:''}`}</section>`
 :`<section class="panel"><div class="ph"><h3>এন্ট্রি তালিকা</h3><small class="muted">${bn(E.length)}টা</small></div><div class="scroll"><table class="stack"><thead><tr><th>হোল্ডিং</th><th>মালিকের নাম</th><th>পিতা/স্বামী</th><th>ইউনিয়ন · ওয়ার্ড</th><th>গ্রাম</th><th>সময়</th><th></th></tr></thead><tbody>${E.sort((a,b)=>b.at-a.at).slice(0,500).map(e=>`<tr><td><b>${bn(e.holding)}</b></td><td>${esc(e.owner)}</td><td>${esc(e.guardian||'')}</td><td>${esc((U(e.union)||{}).name||'')} · ${bn(e.ward)}</td><td>${esc(e.village)}</td><td>${when(e.at)}</td><td>${canEdit(e)?`<button class="btn small ghost" data-act="editEntry" data-id="${e.id}">সংশোধন</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="empty">এখনো কিছু নেই</td></tr>'}</tbody></table></div></section>`}`}
async function loadProf(id){if(PROF[id]&&PROF[id]._l)return;PROF[id]={_l:1,_wait:1};try{const d=await rpc('profile_get',{p_token:SES.token,p_id:id});PROF[id]=Object.assign(d,{_l:1})}catch(e){PROF[id]={_l:1,err:errText(e),profile:{}}}if(S.cw===id)softRender()}
function userForm(x){const m=me();const r=x.role;const cid=x.client_id||S.client||(m.role==='supervisor'?m.client_id:'')||'';
 const unionsFor=c=>BOOT.unions.filter(u=>(!c||u.client_id===c));
 const sel=[...new Set([...(x.unions||[]),...(x.union_id?[x.union_id]:[])])];const myP=m.role==='admin'||can('head')?null:(m.perms||{});
 const pl=(r==='supervisor'?SPERMS:WPERMS).filter(p=>m.role==='admin'||can(p[0]));
 return `<h3>${x.id?esc(x.name):r==='supervisor'?'নতুন সুপারভাইজার':r==='admin'?'নতুন অ্যাডমিন':'নতুন তথ্য সংগ্রহকারী'}</h3><form id="userForm" autocomplete="off"><input type="hidden" id="us_id" value="${esc(x.id||'')}"><input type="hidden" id="us_role" value="${r}">
 <label>নাম<input id="us_name" value="${esc(x.name||'')}" required></label><div class="two"><label>ইউজার আইডি (ইংরেজিতে)<input id="us_login" autocapitalize="off" spellcheck="false" value="${esc(x.login||'')}" required></label><label>${x.id?'নতুন পাসওয়ার্ড (বদলাতে চাইলে)':'পাসওয়ার্ড'}<input id="us_pw" autocomplete="new-password" placeholder="${x.id?'আগেরটাই থাকবে':''}"></label></div>
 <label>মোবাইল<input id="us_phone" inputmode="tel" value="${esc(x.phone||'')}"></label>
 ${r==='admin'?'':m.role==='admin'?`<label>ক্লায়েন্ট<select id="us_client"><option value="">বাছাই করুন</option>${BOOT.clients.map(c=>`<option value="${c.id}" ${c.id===cid?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:''}
 ${r==='supervisor'?`<div class="lab">কোন কোন ইউনিয়ন দেখবে <small class="muted">("প্রধান" টিক দিলে ক্লায়েন্টের সব ইউনিয়ন)</small></div><div class="checks" id="us_unions">${unionsFor(cid).map(u=>`<label class="chk"><input type="checkbox" data-uu="${u.id}" ${sel.includes(u.id)?'checked':''}> ${esc(u.name)}</label>`).join('')||'<p class="muted small">আগে এই ক্লায়েন্টের ইউনিয়ন যোগ করুন</p>'}</div>`:''}
 ${r==='worker'?`<div class="lab">কোন কোন ইউনিয়নে কাজ করবে <small class="muted">(কিছু না বাছলে তথ্য সংগ্রহকারী নিজেই ইউনিয়ন যোগ করবে)</small></div><div class="checks" id="us_unions">${unionsFor(cid).map(u=>`<label class="chk"><input type="checkbox" data-uu="${u.id}" ${sel.includes(u.id)?'checked':''}> ${esc(u.name)}</label>`).join('')||'<p class="muted small">এখনো কোনো ইউনিয়ন নেই</p>'}</div><div class="lab">কোন কোন ওয়ার্ডে কাজ করতে পারবে <small class="muted">("সবগুলো" = সব ওয়ার্ড খোলা; কোনোটা বন্ধ করতে সেটায় চাপ দিন)</small></div>${wpHTML('us_wp',Math.max(9,...BOOT.unions.filter(u=>!cid||u.client_id===cid).map(u=>u.wards)),x.wards||[],!(x.wards&&x.wards.length))}`:''}
 ${r==='admin'?'':`<div class="lab">অনুমতি</div><div class="checks">${pl.map(p=>`<label class="chk ${p[0]==='head'?'headchk':''}"><input type="checkbox" data-up="${p[0]}" ${(x.perms||{})[p[0]]?'checked':''}> ${p[1]}</label>`).join('')}</div>`}
 ${r==='worker'?'<p class="muted small">নতুন খানা এন্ট্রি আর নিজের এন্ট্রি দেখা সব তথ্য সংগ্রহকারী পারে। ডাউনলোড কখনো পারে না।</p>':''}
 <p class="err" id="us_err"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" type="submit" id="us_btn">সেভ</button></div></form>`}
const wardChecks=(u,sel)=>u?Array.from({length:u.wards},(_,i)=>`<label class="chk"><input type="checkbox" data-uw="${i+1}" ${sel.includes(i+1)?'checked':''}> ${bn(i+1)}</label>`).join(''):'<p class="muted small">ইউনিয়ন নেই</p>';
async function saveUser(){const id=val('us_id'),role=val('us_role');const p={id,role,name:val('us_name'),login:val('us_login'),pw:val('us_pw'),phone:en(val('us_phone')),client_id:$('#us_client')?val('us_client'):(S.client||me().client_id||''),perms:Object.fromEntries($$('[data-up]').map(i=>[i.dataset.up,i.checked?1:0]))};
 if(role==='supervisor'){p.unions=$$('[data-uu]').filter(i=>i.checked).map(i=>i.dataset.uu);if(!p.client_id)return $('#us_err').textContent='ক্লায়েন্ট বাছাই করুন'}
 if(role==='worker'){p.unions=$$('[data-uu]').filter(i=>i.checked).map(i=>i.dataset.uu);p.union_id=p.unions[0]||'';{const wp=wpRead('us_wp');p.wards=wp.all?[]:wp.on;if(!wp.on.length)return $('#us_err').textContent='অন্তত একটা ওয়ার্ড বাছুন'}if(!p.client_id&&me().role==='admin')return $('#us_err').textContent='ক্লায়েন্ট বাছাই করুন'}
 if(!/^[a-z0-9._-]{3,}$/i.test(p.login))return $('#us_err').textContent='ইউজার আইডি ইংরেজি অক্ষর/সংখ্যায়, অন্তত ৩ অক্ষর';
 if(!id&&p.pw.length<4)return $('#us_err').textContent='পাসওয়ার্ড অন্তত ৪ অক্ষর';
 $('#us_btn').disabled=true;try{await rpc('user_save',{p_token:SES.token,p});closeModal();toast('সেভ হয়েছে'+(p.pw?' · আইডি '+p.login.toLowerCase()+', পাসওয়ার্ড '+p.pw:''),'good');await sync(true)}catch(e){$('#us_err').textContent=errText(e);$('#us_btn').disabled=false}}
function unionsView(){if(S.unionEdit)return unionEditView();return `<section class="panel"><div class="ph"><h3>ইউনিয়ন</h3><button class="btn small" data-act="unionNew" data-c="${me().client_id||''}">+ নতুন ইউনিয়ন</button></div>${BOOT.unions.map(u=>`<div class="urow"><div><b>${esc(u.name)}</b><small>${esc(u.upazila)}, ${esc(u.district)}</small></div><button class="btn small ghost" data-act="unionEdit" data-id="${u.id}">ফর্ম, গ্রাম ও সেটিং</button></div>`).join('')}</section>`}
function unionEditView(){const u=S.unionEdit,c=u.config,fx=c.export;
 const xl=k=>k.startsWith('c_')?(c.custom.find(x=>'c_'+x.k===k)||{}).l:(XCOLS.find(x=>x[0]===k)||[])[1];
 const order=(fx._order||fx.cols.concat(XCOLS.map(x=>x[0]).filter(k=>!fx.cols.includes(k)))).concat(c.custom.map(x=>'c_'+x.k)).filter((k,i,a)=>a.indexOf(k)===i&&xl(k));
 return `<section class="formwrap wide"><div class="fhead"><button class="btn small ghost" data-act="unionBack">← ফিরে যান</button><h2>${u.name?esc(u.name):'নতুন ইউনিয়ন'}</h2></div>
 ${u.id?`<div class="panel lockp"><h3>🔒 কাজের সময় ও লক</h3><p class="muted small">লক থাকলে তথ্য সংগ্রহকারী আর নতুন এন্ট্রি বা সংশোধন করতে পারে না। অ্যাডমিন বা প্রধান চাইলে নির্দিষ্ট দিনের জন্য খুলে দিতে পারেন। এখন: <b>${ulocked(Object.assign({created_at:(U(u.id)||{}).created_at},u))?'🔒 লক করা':'🟢 চালু'}</b></p><label>স্বয়ংক্রিয় লক: ইউনিয়ন বানানোর কত দিন পর (০ দিলে অটো লক বন্ধ)<input id="un_lockdays" inputmode="numeric" value="${+c.lockDays||0}"></label><div class="row" style="margin-top:8px"><button class="btn small" data-act="uLockAuto">দিন সেভ করুন</button><button class="btn small red ghost" data-act="uLock">এখনই লক করুন</button><button class="btn small ghost" data-act="uUnlock">৭ দিনের জন্য খুলে দিন</button></div></div>`:''}<div class="panel"><h3>পরিচিতি</h3>${me().role==='admin'?`<label>ক্লায়েন্ট<select id="un_client">${BOOT.clients.map(x=>`<option value="${x.id}" ${x.id===u.client_id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}
 <label>ইউনিয়ন পরিষদের নাম<input id="un_name" value="${esc(u.name)}" placeholder="যেমন ২ নং শুক্তাগড় ইউনিয়ন পরিষদ"></label>
 <div class="three"><label>জেলা<select id="un_district"><option value="">বাছাই করুন</option>${DISTRICTS.map(d=>`<option ${u.district===d?'selected':''}>${d}</option>`).join('')}</select></label><label>উপজেলা<input id="un_upazila" value="${esc(u.upazila)}"></label><label>ওয়ার্ড সংখ্যা<input id="un_wards" inputmode="numeric" value="${bn(u.wards)}"></label></div></div>
 <div class="panel"><h3>ওয়ার্ড অনুযায়ী গ্রাম</h3><p class="muted small">প্রতিটা ওয়ার্ডের গ্রামের নাম কমা দিয়ে লিখুন। তথ্য সংগ্রহকারী ওয়ার্ড বাছলে এগুলো চাপ দেওয়ার বোতাম হয়ে আসবে। নতুন গ্রাম তথ্য সংগ্রহকারী নিজেও লিখতে পারবে।</p>
 <div class="vgrid">${Array.from({length:u.wards},(_,i)=>`<label>${bn(i+1)} নং ওয়ার্ড<input data-vw="${i+1}" value="${esc((c.villages[i+1]||[]).join(', '))}" placeholder="গ্রাম১, গ্রাম২"></label>`).join('')}</div></div>
 <div class="panel"><h3>ফর্মের ঘর</h3><p class="muted small">কোন ঘর তথ্য সংগ্রহকারীর ফোনে দেখাবে আর কোনটা ছাড়া সেভ হবে না। শুধু এই ইউনিয়নের জন্য।</p>
 <div class="scroll"><table class="cfg"><thead><tr><th>ঘর</th><th>এই ইউনিয়নে অন্য নাম</th><th>দেখাবে</th><th>বাধ্যতামূলক</th></tr></thead><tbody>${FIELDS.map(f=>{const x=c.fields[f.k];return `<tr><td>${esc(f.l)}</td><td><input aria-label="অন্য নাম" data-ufl="${f.k}" value="${esc(x.label)}" placeholder="একই থাকবে"></td><td><label class="sw"><input type="checkbox" aria-label="দেখাবে" data-uon="${f.k}" ${x.on||f.fixed?'checked':''} ${f.fixed?'disabled':''}><span></span></label></td><td><label class="sw"><input type="checkbox" aria-label="বাধ্যতামূলক" data-ureq="${f.k}" ${x.req?'checked':''}><span></span></label></td></tr>`}).join('')}</tbody></table></div>
 <h4>নিজের নতুন ঘর</h4>${c.custom.map((x,i)=>`<div class="crow"><input data-cl="${i}" value="${esc(x.l)}" aria-label="ঘরের নাম"><select data-ct="${i}" aria-label="ধরন"><option value="text" ${x.t==='text'?'selected':''}>লেখা</option><option value="number" ${x.t==='number'?'selected':''}>সংখ্যা</option><option value="yn" ${x.t==='yn'?'selected':''}>হ্যাঁ/না</option></select><label class="chk"><input type="checkbox" data-cr="${i}" ${x.req?'checked':''}> বাধ্যতামূলক</label><button class="btn small red ghost" data-act="cDel" data-i="${i}">বাদ</button></div>`).join('')}<button class="btn small ghost" data-act="cAdd">+ ঘর যোগ করুন</button></div>
 <div class="panel"><h3>বাছাইয়ের তালিকা</h3><p class="muted small">প্রতি লাইনে একটা। তথ্য সংগ্রহকারী চাপ দিয়ে বাছবে।</p><div class="three"><label>বাড়ির প্রকৃতি<textarea id="op_house" rows="6">${esc(c.opts.house.join('\n'))}</textarea></label><label>পেশা<textarea id="op_occupation" rows="6">${esc(c.opts.occupation.join('\n'))}</textarea></label><label>দরিদ্র সীমা<textarea id="op_poverty" rows="6">${esc(c.opts.poverty.join('\n'))}</textarea></label></div>
 <div class="two"><label>জমির একক<input id="op_land" value="${esc(c.landUnits.join(', '))}"></label><label>কার্ড ফি (টাকা)<input id="op_fees" value="${esc(bn(c.fees.join(', ')))}"></label></div><label class="chk"><input type="checkbox" id="op_receipt" ${c.receipt?'checked':''}> রশিদের সিরিয়াল নম্বর লেখার ঘর রাখুন</label></div>
 <div class="panel"><h3>এক্সেল/ওয়ার্ড ফরম্যাট</h3><p class="muted small">টিক দেওয়া কলামগুলো এই ক্রমে ফাইলে যাবে। তীর দিয়ে ক্রম বদলান।</p>
 <ol class="xcols">${order.map(k=>`<li><label class="chk"><input type="checkbox" data-xc="${k}" ${fx.cols.includes(k)?'checked':''}> ${esc(xl(k))}</label><span><button type="button" data-act="xUp" data-k="${k}" aria-label="উপরে">↑</button><button type="button" data-act="xDown" data-k="${k}" aria-label="নিচে">↓</button></span></li>`).join('')}</ol>
 <label>উপরের লাইন (সরকারি)<input id="x_gov" value="${esc(fx.gov)}"></label><label>শিরোনাম<input id="x_title1" value="${esc(fx.title1)}"></label><label class="chk"><input type="checkbox" id="x_pad" ${fx.pad?'checked':''}> হোল্ডিং আর ওয়ার্ড নং ০১, ০২ আকারে লিখুন</label>
 <div class="three"><label class="chk"><input type="checkbox" id="x_fy" ${fx.fy.on?'checked':''}> অর্থবছরের ফাঁকা কলাম</label><label>প্রথম অর্থবছর<input id="x_fys" inputmode="numeric" value="${bn(fx.fy.start)}"></label><label>কয়টা বছর<input id="x_fyn" inputmode="numeric" value="${bn(fx.fy.n)}"></label></div>
 <div class="three"><label>আলাদা শিট/পাতা<select id="x_split"><option value="ward" ${fx.split==='ward'?'selected':''}>ওয়ার্ড অনুযায়ী</option><option value="village" ${fx.split==='village'?'selected':''}>গ্রাম অনুযায়ী</option><option value="none" ${fx.split==='none'?'selected':''}>সব একসাথে</option></select></label><label>ফন্ট<select id="x_font"><option value="unicode" ${fx.font==='unicode'?'selected':''}>ইউনিকোড</option><option value="sutonny" ${fx.font==='sutonny'?'selected':''}>SutonnyMJ (বিজয়)</option></select></label><label class="chk"><input type="checkbox" id="x_bnd" ${fx.bnDigits?'checked':''}> সংখ্যা বাংলায়</label></div>
 <label class="chk"><input type="checkbox" id="x_sign" ${fx.sign?'checked':''}> ওয়ার্ড ফাইলের নিচে মেম্বার/সচিব/চেয়ারম্যানের স্বাক্ষরের ঘর</label><label class="chk"><input type="checkbox" id="x_gaps" ${fx.gaps!==false?'checked':''}> ফাঁকা হোল্ডিং নম্বরের জন্য খালি সারি রাখুন (পরে হাতে লেখা যাবে)</label></div>
 <div class="actions sticky"><button class="btn big" data-act="unionSave" id="un_btn">সেটিং সেভ করুন</button><button class="btn ghost" data-act="unionPreview">তথ্য সংগ্রহকারীর ফর্ম দেখুন</button></div></section>`}
function collectUnion(){const u=S.unionEdit,c=u.config;if(!$('#un_name'))return u;
 u.name=val('un_name');u.district=val('un_district');u.upazila=val('un_upazila');u.wards=Math.max(1,Math.min(30,parseInt(en(val('un_wards')))||9));if($('#un_client'))u.client_id=val('un_client');
 $$('[data-vw]').forEach(i=>{c.villages[i.dataset.vw]=i.value.split(/[,،\n]/).map(s=>s.trim()).filter(Boolean)});
 $$('[data-ufl]').forEach(i=>c.fields[i.dataset.ufl].label=i.value.trim());$$('[data-uon]').forEach(i=>{c.fields[i.dataset.uon].on=i.disabled||i.checked});$$('[data-ureq]').forEach(i=>c.fields[i.dataset.ureq].req=i.checked);
 $$('[data-cl]').forEach(i=>c.custom[+i.dataset.cl].l=i.value.trim());$$('[data-ct]').forEach(i=>c.custom[+i.dataset.ct].t=i.value);$$('[data-cr]').forEach(i=>c.custom[+i.dataset.cr].req=i.checked);
 const lines=id=>val(id).split(/\n|,/).map(s=>s.trim()).filter(Boolean);
 c.opts.house=lines('op_house');c.opts.occupation=lines('op_occupation');c.opts.poverty=lines('op_poverty');c.landUnits=lines('op_land');c.fees=lines('op_fees').map(num).filter(x=>x!=='');c.receipt=$('#op_receipt').checked;
 const fx=c.export;fx._order=$$('[data-xc]').map(i=>i.dataset.xc);fx.cols=fx._order.filter(k=>$(`[data-xc="${k}"]`).checked);
 fx.title1=val('x_title1');fx.gov=val('x_gov');fx.pad=$('#x_pad').checked;fx.v=2;fx.fy={on:$('#x_fy').checked,start:parseInt(en(val('x_fys')))||2026,n:Math.min(10,parseInt(en(val('x_fyn')))||5)};fx.split=val('x_split');fx.font=val('x_font');fx.bnDigits=$('#x_bnd').checked;fx.sign=$('#x_sign').checked;fx.gaps=$('#x_gaps').checked;return u}

// ---- export ----
function devName(ua){ua=ua||'';return /Android/i.test(ua)?'Android ফোন':/iPhone|iPad/i.test(ua)?'iPhone':/Windows/i.test(ua)?'Windows কম্পিউটার':/Mac/i.test(ua)?'Mac':/Linux/i.test(ua)?'Linux':'অজানা'}
function usageView(){if(S.cw)return collectorPage(S.cw);const U2=BOOT.users.filter(x=>x.role!=='admin'&&x.id!==me().id);const now=Date.now();const on=(x,ms)=>x.last_seen&&now-Date.parse(x.last_seen)<ms;
 const inst=U2.filter(x=>(x.device||{}).standalone).length;const LV=U2.filter(isLive);
 const by=BOOT.clients.map(c=>[c,U2.filter(x=>x.client_id===c.id)]);const none=U2.filter(x=>!BOOT.clients.find(c=>c.id===x.client_id));if(none.length)by.push([{name:'ক্লায়েন্ট ছাড়া'},none]);
 return `<section class="kpis"><div><b>${bn(U2.length)}</b><span>মোট আইডি (কর্মী ও সুপারভাইজার)</span></div><div><b>${bn(U2.filter(x=>on(x,86400000)).length)}</b><span>গত ২৪ ঘণ্টায় ঢুকেছে</span></div><div><b>${bn(U2.filter(x=>on(x,7*86400000)).length)}</b><span>গত ৭ দিনে ঢুকেছে</span></div><div><b>${bn(inst)}</b><span>ফোনে অ্যাপ হিসেবে বসানো</span></div></section>
 <section class="panel"><div class="ph"><h3><span class="live">লাইভ</span> এখন যারা অ্যাপে আছেন (${bn(LV.length)} জন)</h3><small class="muted">গত ৩ মিনিটে সংযোগ হয়েছে</small></div>${LV.map(x=>`<div class="feed" data-act="${x.role==='worker'?'workerOpen':''}" data-id="${x.id}" style="cursor:pointer"><b><span class="dot"></span>${esc(x.name)} <span class="tag">${(x.perms||{}).head&&x.role==='supervisor'?'প্রধান':ROLE[x.role]}</span></b><small>${esc((CL(x.client_id)||{}).name||'')} · আজ ${bn(allEntries().filter(e=>e.by===x.id&&dayKey(e.at)===todayKey()).length)}টা এন্ট্রি · ${(x.device||{}).ua?devName(x.device.ua):''} · ${ago(x.last_seen)}</small></div>`).join('')||'<p class="muted small">এই মুহূর্তে কেউ অ্যাপে নেই</p>'}</section>
 <p class="muted small">"অ্যাপ হিসেবে বসানো" মানে যিনি Add to Home screen করে খুলেছেন। কেউ শুধু লিংকে ঢুকলে সেটা আলাদা দেখায়। ব্যবহারকারী আসলে যেদিন প্রথম ঢুকবে সেদিন থেকে তথ্য আসতে শুরু করবে।</p>
 ${by.map(([c,L])=>`<section class="panel"><div class="ph"><h3>${esc(c.name)}</h3><small class="muted">${bn(L.length)} জন · ${bn(L.filter(x=>on(x,86400000)).length)} জন আজ সক্রিয়</small></div><div class="scroll"><table class="stack"><thead><tr><th>নাম</th><th>ভূমিকা</th><th>ডিভাইস</th><th>অ্যাপ বসানো</th><th>মোট লগইন</th><th>খানা</th><th>শেষ সংযোগ</th></tr></thead><tbody>${L.map(x=>`<tr class="${x.active?'':'off'}" ${x.role==='worker'?`data-act="workerOpen" data-id="${x.id}" style="cursor:pointer"`:''}><td><b>${isLive(x)?'<span class="dot"></span>':''}${esc(x.name)}</b><br><small class="muted">${esc(x.login)}</small></td><td>${(x.perms||{}).head&&x.role==='supervisor'?'প্রধান':ROLE[x.role]}</td><td>${(x.device||{}).ua?devName(x.device.ua):'—'}</td><td>${(x.device||{}).standalone?'হ্যাঁ':(x.device||{}).ua?'না, শুধু লিংক':'—'}</td><td>${bn(x.logins||0)}</td><td>${bn(allEntries().filter(e=>e.by===x.id).length)}</td><td>${ago(x.last_seen)}</td></tr>`).join('')||'<tr><td colspan="7" class="empty">কেউ নেই</td></tr>'}</tbody></table></div></section>`).join('')||'<p class="empty">এখনো কেউ নেই</p>'}`}
function exportView(){const us=BOOT.unions;if(!S.xu||!U(S.xu))S.xu=us[0]&&us[0].id;const u=U(S.xu);if(!u)return '<p class="pad">কোনো ইউনিয়ন নেই</p>';const c=cfgOf(u),fx=c.export;const E=allEntries().filter(e=>e.union===u.id);
 return `<section class="panel"><h3>এক্সেল / ওয়ার্ড ফাইল</h3><label>ইউনিয়ন<select id="xu">${us.map(x=>`<option value="${x.id}" ${x.id===u.id?'selected':''}>${esc(x.name)}${CL(x.client_id)?' ('+esc(CL(x.client_id).name)+')':''}</option>`).join('')}</select></label>
 <div class="lab">ওয়ার্ড</div><div class="checks wards">${Array.from({length:u.wards},(_,i)=>{const n=E.filter(e=>e.ward===i+1).length;return `<label class="chk"><input type="checkbox" data-xw="${i+1}" ${n?'checked':''}> ${bn(i+1)} <small>(${bn(n)})</small></label>`}).join('')}</div>
 <div class="two"><label>ফন্ট<select id="xfont"><option value="unicode" ${fx.font==='unicode'?'selected':''}>ইউনিকোড</option><option value="sutonny" ${fx.font==='sutonny'?'selected':''}>SutonnyMJ (বিজয়)</option></select></label><label>আলাদা শিট/পাতা<select id="xsplit"><option value="ward" ${fx.split==='ward'?'selected':''}>ওয়ার্ড অনুযায়ী</option><option value="village" ${fx.split==='village'?'selected':''}>গ্রাম অনুযায়ী</option><option value="none" ${fx.split==='none'?'selected':''}>সব একসাথে</option></select></label></div>
 <div class="row">${can('excel')?'<button class="btn big" data-act="xlsx">এক্সেল ডাউনলোড</button>':''}${can('word')?'<button class="btn big ghost" data-act="docx">ওয়ার্ড ডাউনলোড</button>':''}</div><p class="muted small" id="xmsg">এই ইউনিয়নে ${bn(E.length)}টা খানা। কলাম আর শিরোনাম বদলাতে ইউনিয়নের সেটিংয়ে যান।</p></section>
 <section class="panel"><h3>নমুনা (প্রথম ৫ সারি)</h3><div class="scroll">${previewTable(u,E.sort((a,b)=>a.ward-b.ward||hnum(a.holding)-hnum(b.holding)).slice(0,5))}</div></section>`}
function cellVal(u,e,k,i,bnd,pad){const d=v=>bnd?bn(v):String(v??'');const w=US(e.by);const p2=v=>{v=String(v??'').trim();return pad&&/^\d$/.test(en(v))?'0'+en(v):v};
 switch(k){case'serial':return d(i+1);case'holding':return d(p2(en(e.holding)));case'guardian':return e.guardian?(e.guardianType==='স্বামী'&&!/^স্বামী/.test(e.guardian)?'স্বামী: ':'')+e.guardian:'';case'mobile':return d(e.mobile||'');case'nid':return d(e.nid||'');case'ward':return d(p2(e.ward));
 case'male':return e.male===''||e.male==null?'':d(e.male);case'female':return e.female===''||e.female==null?'':d(e.female);case'total':return (e.male===''||e.male==null)&&(e.female===''||e.female==null)?'':d((+e.male||0)+(+e.female||0));
 case'land':return e.land?d(e.land)+' '+(e.landUnit||''):'';case'value':case'tax':case'arrears':return e[k]===''||e[k]==null?'':d(String(Number(e[k])));case'feeAmt':return e.feeAmt===''||e.feeAmt==null?'':e.feeAmt===0?'আদায় হয়নি':d(e.feeAmt);case'receipt':return d(e.receipt||'');
 case'worker':return w?w.name:'';case'date':{const t=new Date(e.at);return d(t.getDate()+'-'+(t.getMonth()+1)+'-'+t.getFullYear())}
 default:if(k.startsWith('c_'))return d((e.custom||{})[k.slice(2)]||'');return String(e[k]??'')}}
function colLabel(c,k){if(k.startsWith('c_'))return(c.custom.find(x=>'c_'+x.k===k)||{}).l||k;if(c.fields[k]&&c.fields[k].label)return c.fields[k].label;return(XCOLS.find(x=>x[0]===k)||[])[1]||k}
function fyCols(c){const f=c.export.fy;if(!f.on)return[];const d=v=>c.export.bnDigits?bn(v):String(v);return Array.from({length:f.n},(_,i)=>d(f.start+i)+'-'+d(String(f.start+i+1).slice(2)))}
function fyTitle(c){const f=c.export.fy,d=v=>c.export.bnDigits?bn(v):String(v);return `আদায়কৃত অর্থবছর (${d(f.start)} সাল থেকে ${d(f.start+f.n)} সাল পর্যন্ত)`}
const COLW={owner:26,guardian:26,mother:22,village:18,holding:9,ward:8,tax:12,arrears:14,serial:8,mobile:15,nid:18,house:14,latrine:10,tubewell:11,male:8,female:8,total:9,land:13,poverty:13,occupation:14,property:22,value:14,prevHolding:11,feeAmt:10,receipt:10,worker:16,date:12,remarks:20};
const CTR=/^(holding|ward|tax|arrears|serial|male|female|total|prevHolding|feeAmt|receipt|value|date|mobile|nid)$/;
function previewTable(u,E){const c=cfgOf(u),cols=c.export.cols,fy=fyCols(c);return `<table class="prev"><thead><tr>${cols.map(k=>`<th>${esc(colLabel(c,k))}</th>`).join('')}${fy.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${E.map((e,i)=>`<tr>${cols.map(k=>`<td>${esc(cellVal(u,e,k,i,c.export.bnDigits))}</td>`).join('')}${fy.map(()=>'<td></td>').join('')}</tr>`).join('')||'<tr><td>এখনো কোনো খানা নেই</td></tr>'}</tbody></table>`}
function buildTables(u,font,split,wards){const c=cfgOf(u),fx=c.export;wards=wards||$$('[data-xw]').filter(i=>i.checked).map(i=>+i.dataset.xw);const E=allEntries().filter(e=>e.union===u.id&&wards.includes(e.ward));const gapsOn=fx.gaps!==false&&split!=='village';
 const T=font==='sutonny'?s=>CONV.toBijoy(s):s=>s;const cols=fx.cols.slice(),fyl=fyCols(c);const g=new Map();
 E.forEach(e=>{const key=split==='ward'?'ওয়ার্ড '+(fx.bnDigits?bn:String)(String(e.ward).padStart(2,'0')):split==='village'?(fx.bnDigits?bn:String)(e.ward)+' নং ওয়ার্ড - '+(e.village||'গ্রাম নেই'):'সব খানা';if(!g.has(key))g.set(key,[]);g.get(key).push(e)});
 const loc=[u.upazila,u.district].filter(Boolean).join(', ');
 const titles=[fx.gov?{t:T(fx.gov),st:1}:null,{t:T(fx.title1),st:2},{t:T(u.name),st:3},loc?{t:T(loc+'।'),st:4}:null].filter(Boolean);
 const groups=[...g.entries()].sort((a,b)=>a[1][0].ward-b[1][0].ward||a[0].localeCompare(b[0])).map(([name,rows])=>{rows.sort((a,b)=>a.ward-b.ward||hnum(a.holding)-hnum(b.holding));
  if(gapsOn){const byW=new Map();rows.forEach(e=>{if(!byW.has(e.ward))byW.set(e.ward,[]);byW.get(e.ward).push(e)});rows=[];[...byW.keys()].sort((a,b)=>a-b).forEach(w=>{rows=rows.concat(mergeGaps(byW.get(w),gapInfo(u.id,w).gaps).map(x=>x.gap?{gap:x.gap,ward:w}:x))})}
  return {name,titles,cols,head:cols.map(k=>T(colLabel(c,k))),kinds:cols.map(k=>CTR.test(k)?'c':'l').concat(fyl.map(()=>'c')),fy:fyl.length?{title:T(fyTitle(c)),labels:fyl.map(T)}:null,
   widths:cols.map(k=>COLW[k]||(k.startsWith('c_')?14:14)).concat(fyl.map(()=>11)),
   rows:rows.map((e,i)=>cols.map(k=>e.gap?(['serial','holding','ward'].includes(k)?T(cellVal(u,{holding:String(e.gap),ward:e.ward},k,i,fx.bnDigits,fx.pad)):''):T(cellVal(u,e,k,i,fx.bnDigits,fx.pad))).concat(fyl.map(()=>'')))}});
 return {count:E.length,groups,T,sign:fx.sign}}
const xmlEsc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const colName=n=>{let s='';n++;while(n){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
async function makeXlsx(data,fontName){const z=new JSZip();const sheets=data.groups;const used=new Set();const fn=xmlEsc(fontName);
 const sname=n=>{let s=n.replace(/[\[\]:*?\/\\]/g,' ').slice(0,31)||'Sheet';let b=s,i=2;while(used.has(s))s=b.slice(0,28)+' '+i++;used.add(s);return s};
 const names=sheets.map(x=>sname(x.name));
 const meta=sheets.map(sh=>{const T=sh.titles.length;const hr=T+2;const two=!!sh.fy;return {T,hr,two,dr:hr+(two?2:1),nc:sh.head.length+(sh.fy?sh.fy.labels.length:0)}});
 z.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
 z.file('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
 z.file('xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${xmlEsc(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames>${names.map((n,i)=>`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xmlEsc(n)}'!$${meta[i].hr}:$${meta[i].hr+(meta[i].two?1:0)}</definedName>`).join('')}</definedNames></workbook>`);
 z.file('xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
 const bd='<border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border>';
 z.file('xl/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="5"><font><sz val="11"/><name val="${fn}"/></font><font><sz val="14"/><name val="${fn}"/></font><font><b/><sz val="20"/><name val="${fn}"/></font><font><b/><sz val="18"/><name val="${fn}"/></font><font><b/><sz val="12"/><name val="${fn}"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF3EE"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1" indent="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
 sheets.forEach((sh,si)=>{const mt=meta[si],nc=mt.nc,last=colName(nc-1);const cell=(r,c,v,st)=>v===''||v==null?`<c r="${colName(c)}${r}" s="${st}"/>`:`<c r="${colName(c)}${r}" t="inlineStr" s="${st}"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
  const H={1:24,2:34,3:30,4:24};let rows='';const merges=[];
  sh.titles.forEach((t,i)=>{rows+=`<row r="${i+1}" ht="${H[t.st]}" customHeight="1">${cell(i+1,0,t.t,t.st)}</row>`;merges.push(`A${i+1}:${last}${i+1}`)});
  rows+=`<row r="${mt.T+1}" ht="8" customHeight="1"/>`;
  const nb=sh.head.length;let h1='',h2='';
  sh.head.forEach((h,c)=>{h1+=cell(mt.hr,c,h,5);if(mt.two){h2+=cell(mt.hr+1,c,'',5);merges.push(`${colName(c)}${mt.hr}:${colName(c)}${mt.hr+1}`)}});
  if(sh.fy){sh.fy.labels.forEach((l,j)=>{h1+=cell(mt.hr,nb+j,j===0?sh.fy.title:'',5);h2+=cell(mt.hr+1,nb+j,l,5)});merges.push(`${colName(nb)}${mt.hr}:${last}${mt.hr}`)}
  rows+=`<row r="${mt.hr}" ht="30" customHeight="1">${h1}</row>`;if(mt.two)rows+=`<row r="${mt.hr+1}" ht="26" customHeight="1">${h2}</row>`;
  sh.rows.forEach((r,i)=>{const rn=mt.dr+i;rows+=`<row r="${rn}" ht="24" customHeight="1">${r.map((v,c)=>cell(rn,c,v,sh.kinds[c]==='c'?7:6)).join('')}</row>`});
  z.file(`xl/worksheets/sheet${si+1}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${si===0?' tabSelected="1"':''} zoomScale="90" zoomScaleNormal="90"><pane ySplit="${mt.dr-1}" topLeftCell="A${mt.dr}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${mt.dr}" sqref="A${mt.dr}"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="24"/><cols>${sh.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData><mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells><printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="5" orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;C&amp;P / &amp;N</oddFooter></headerFooter><ignoredErrors><ignoredError sqref="A1:${last}${mt.dr+sh.rows.length+5}" numberStoredAsText="1"/></ignoredErrors></worksheet>`)});
 return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
async function makeDocx(data,fontName){const z=new JSZip();const fn=xmlEsc(fontName);const TOTAL=18720;
 const run=(t,b,sz)=>`<w:r><w:rPr><w:rFonts w:ascii="${fn}" w:hAnsi="${fn}" w:cs="${fn}" w:eastAsia="${fn}"/>${b?'<w:b/><w:bCs/>':''}<w:noProof/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/><w:lang w:val="bn-BD" w:bidi="bn-BD"/></w:rPr><w:t xml:space="preserve">${xmlEsc(t)}</w:t></w:r>`;
 const para=(t,b,sz,al,pb,after)=>`<w:p><w:pPr>${pb?'<w:pageBreakBefore/>':''}<w:spacing w:before="0" w:after="${after??60}"/><w:jc w:val="${al||'center'}"/></w:pPr>${run(t,b,sz)}</w:p>`;
 const bd='<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(x=>`<w:${x} w:val="single" w:sz="6" w:space="0" w:color="000000"/>`).join('')+'</w:tblBorders>';
 const SZ={1:26,2:40,3:36,4:28};
 const tc=(w,inner,{span,vm,shade}={})=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${span?`<w:gridSpan w:val="${span}"/>`:''}${vm?(vm==='r'?'<w:vMerge w:val="restart"/>':'<w:vMerge/>'):''}${shade?'<w:shd w:val="clear" w:color="auto" w:fill="EAF3EE"/>':''}<w:vAlign w:val="center"/></w:tcPr>${inner}</w:tc>`;
 const cp=(t,al,b,sz)=>`<w:p><w:pPr><w:spacing w:before="20" w:after="20"/><w:jc w:val="${al}"/></w:pPr>${t===''?'':run(t,b,sz)}</w:p>`;
 let body='';
 data.groups.forEach((sh,gi)=>{const n=sh.widths.length;const tw=sh.widths.reduce((a,b)=>a+b,0);const W=sh.widths.map(w=>Math.round(w/tw*TOTAL));
  sh.titles.forEach((t,i)=>{body+=para(t.t,t.st===2||t.st===3,SZ[t.st],'center',gi>0&&i===0,t.st===4?160:40)});
  const nb=sh.head.length;let t=`<w:tbl><w:tblPr><w:tblW w:w="${TOTAL}" w:type="dxa"/><w:jc w:val="center"/>${bd}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${W.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
  const two=!!sh.fy;
  t+=`<w:tr><w:trPr><w:cantSplit/><w:tblHeader/><w:trHeight w:val="400" w:hRule="atLeast"/></w:trPr>${sh.head.map((h,c)=>tc(W[c],cp(h,'center',1,22),{vm:two?'r':'',shade:1})).join('')}${two?tc(W.slice(nb).reduce((a,b)=>a+b,0),cp(sh.fy.title,'center',1,22),{span:sh.fy.labels.length,shade:1}):''}</w:tr>`;
  if(two)t+=`<w:tr><w:trPr><w:cantSplit/><w:tblHeader/><w:trHeight w:val="360" w:hRule="atLeast"/></w:trPr>${sh.head.map((h,c)=>tc(W[c],cp('','center',0,22),{vm:'c',shade:1})).join('')}${sh.fy.labels.map((l,j)=>tc(W[nb+j],cp(l,'center',1,20),{shade:1})).join('')}</w:tr>`;
  sh.rows.forEach(r=>{t+=`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="360" w:hRule="atLeast"/></w:trPr>${r.map((v,c)=>tc(W[c],cp(v,sh.kinds[c]==='c'?'center':'left',0,22))).join('')}</w:tr>`});
  body+=t+'</w:tbl>'});
 if(!data.groups.length)body='<w:p/>';
 z.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
 z.file('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
 z.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="20160" w:h="12240" w:orient="landscape"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>`);
 return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
async function doExport(kind,uid){const u=U(uid||S.xu);const font=val('xfont'),split=val('xsplit');const msg=$('#xmsg');
 if(typeof JSZip==='undefined'){msg.textContent='ফাইল বানানোর অংশ লোড হয়নি। নেট চালু করে পাতা আবার খুলুন।';return}
 const data=buildTables(u,font,split);if(!data.count){msg.textContent='বাছাই করা ওয়ার্ডে কোনো খানা নেই।';return}
 const fname=(u.name+' - খানা তালিকা').replace(/[\\/:*?"<>|]/g,' ')+(kind==='xlsx'?'.xlsx':'.docx');msg.textContent='ফাইল তৈরি হচ্ছে…';
 try{const f=font==='sutonny'?'SutonnyMJ':'Nirmala UI';const blob=kind==='xlsx'?await makeXlsx(data,f):await makeDocx(data,f);
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg.textContent=bn(data.count)+'টা খানার ফাইল নামানো হয়েছে: '+fname}
 catch(e){msg.textContent='ফাইল বানাতে সমস্যা: '+e.message}}
function fontView(){return `<section class="panel"><h3>ইউনিকোড ⇄ SutonnyMJ (বিজয়)</h3><p class="muted small">বিজয়ে লেখা লেখা বা অ্যাপের ইউনিকোড লেখা বসিয়ে এক চাপে রূপান্তর করুন।</p>
 <div class="two conv"><label>ইউনিকোড<textarea id="cv_u" rows="8" placeholder="যেমন: মোঃ আব্দুর রহমান">${esc(ls.get('kh_cvu')||'')}</textarea></label><label>SutonnyMJ / বিজয়<textarea id="cv_b" rows="8" placeholder="যেমন: ‡gvt Avãyi ingvb">${esc(ls.get('kh_cvb')||'')}</textarea></label></div>
 <div class="row"><button class="btn" data-act="toB">ইউনিকোড → বিজয়</button><button class="btn" data-act="toU">বিজয় → ইউনিকোড</button><button class="btn ghost" data-act="cpU">ইউনিকোড কপি</button><button class="btn ghost" data-act="cpB">বিজয় কপি</button></div></section>`}

// ================= menu / profile =================
let installEvt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
function menuView(){const m=me();const cl=CL(m.client_id);const ph=ls.get('kh_photo_'+m.id);const w=m.role==='worker';const u=w&&WU();
 const it=(act,i,t,sub,cls)=>`<button class="mrow ${cls||''}" data-act="${act}"><i>${i}</i><span><b>${t}</b><small>${sub}</small></span></button>`;
 return `<div class="mhead"><span class="av big">${ph?`<img src="${ph}" alt="">`:ini(m.name)}</span><div><h3>${esc(m.name)}</h3><p class="muted">${(m.perms||{}).head&&m.role==='supervisor'?'প্রধান':ROLE[m.role]}${cl?' · '+esc(cl.name):''}<br>আইডি: <b>${esc(m.login)}</b></p></div></div><div class="menu">
 ${it('profile','👤','আমার প্রোফাইল','নাম, ঠিকানা, ফোন, এনআইডি, ছবি')}
 ${w?it('myUnions','🏛','আমার ইউনিয়ন',bn(myUnions().length)+'টা ইউনিয়নে কাজ করছেন · যোগ বা সংশোধন'):''}
 ${w&&u?it('wardPickMine','🗺','আমার ওয়ার্ড','কোন কোন ওয়ার্ডে কাজ করবেন · সবগুলো একসাথেও বাছা যায়'):''}
 ${w&&u?it('fieldPick','☑️','ফর্মে কী কী তথ্য থাকবে','টিক দেওয়া ঘরগুলোই ফর্মে আসবে · দ্রুত কাজের জন্য'):''}
 ${w?it('formMode','🪜','ফর্মের ধরন',stepMode()?'এখন: ধাপে ধাপে (একটা একটা ঘর)':'এখন: এক পাতায় সব ঘর'):''}
 ${w&&u?it('gapOpen','🔢','ফাঁকা হোল্ডিং চেক','হোল্ডিং নম্বর সিরিয়াল অনুযায়ী কোনটা বাদ আছে'):''}
 ${it('myStats','📅','আমার এন্ট্রির হিসাব','কোন তারিখে কতটা খানা এন্ট্রি করেছেন')}
 ${it('credOpen','🔑','ইউজার আইডি ও পাসওয়ার্ড বদলান','নিজের আইডি ও পাসওয়ার্ড নিজে বদলান')}
 ${it('themeOpen','🎨','থিম / রঙ','রঙিন, সাদা বা ডার্ক')}
 ${it('syncNow','🔄','এখনই হালনাগাদ',(pendingCount()?bn(pendingCount())+'টা এন্ট্রি পাঠানো বাকি':'সব ঠিক আছে')+(S.lastSync?' · শেষ হালনাগাদ '+hm(S.lastSync):''))}
 ${installEvt?it('install','📲','ফোনে অ্যাপ বসান','হোম স্ক্রিনে আইকন আসবে'):''}
 ${it('logout','🚪','বের হন (লগআউট)','আবার ঢুকতে আইডি আর পাসওয়ার্ড লাগবে','out')}</div>
 ${credBox()}<div class="row end"><button class="btn ghost" data-act="closeModal">বন্ধ করুন</button></div>`}
function themeView(){return `${mtop('🎨 থিম বাছাই করুন')}<p class="muted small">যেটা চোখে আরাম লাগে সেটা চাপুন। এই ফোন/কম্পিউটারে মনে থাকবে।</p>${themesHTML()}<div class="row end"><button class="btn" data-act="closeModal">ঠিক আছে</button></div>`}
function fieldPickView(){const u=me().role==='worker'?WU():null;if(!u)return `${mtop('ফর্মের ঘর')}<p>আগে একটা ইউনিয়ন যোগ করুন।</p>`;const c=cfgEff(u);
 const row=(k,l,on,fx)=>`<div class="fprow ${fx?'fx':''}"><span>${esc(l)}${fx?' <small class="muted">(সবসময় থাকবে)</small>':''}</span><label class="sw"><input type="checkbox" data-fp="${k}" ${on?'checked':''} ${fx?'disabled':''} aria-label="${esc(l)}"><span></span></label></div>`;
 return `${mtop('☑️ ফর্মে কী কী তথ্য থাকবে')}<p class="muted small">${esc(u.name)}। যে ঘর চালু থাকবে শুধু সেটাই নতুন খানার ফর্মে আসবে। যেমন শুধু হোল্ডিং, গ্রাম, নাম, পিতা, মাতা, মোবাইল আর কর লাগলে বাকিগুলো বন্ধ করে দিন।</p>
 <div class="row" style="margin-bottom:8px"><button type="button" class="btn small ghost" data-act="fpPreset" data-p="all">সবগুলো চালু</button><button type="button" class="btn small ghost" data-act="fpPreset" data-p="min">শুধু জরুরি</button><button type="button" class="btn small ghost" data-act="fpPreset" data-p="union">অফিসের ঠিক করা মতো</button></div>
 <div class="fpick">${FIELDS.map(f=>row(f.k,c.fields[f.k].label||f.l,f.fixed||c.fields[f.k].on,f.fixed)).join('')}${cfgOf(u).custom.map(x=>row('c_'+x.k,x.l,!!c.custom.find(y=>y.k===x.k),false)).join('')}</div>
 <div class="row end"><button class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" data-act="fpSave">সেভ করুন</button></div>`}
function formModeView(){const st=stepMode();return `${mtop('🪜 ফর্মের ধরন')}<p class="muted small">যেভাবে সহজ লাগে সেভাবে এন্ট্রি করুন। যেকোনো সময় বদলানো যাবে।</p>
 <div class="seg"><button class="${st?'':'on'}" data-act="fmSet" data-m="page"><b>📄 এক পাতায় সব</b><small>সব ঘর একসাথে দেখা যায়, নিচে নিচে পূরণ করবেন।</small></button><button class="${st?'on':''}" data-act="fmSet" data-m="step"><b>🪜 ধাপে ধাপে (সহজ)</b><small>একবারে একটা ঘর, বড় লেখা। পূরণ করে "পরের ঘর" চাপবেন।</small></button></div>
 <div class="row end"><button class="btn ghost" data-act="closeModal">বন্ধ করুন</button></div>`}
const wpHTML=(id,max,sel,allOn)=>`<div class="wpick" id="${id}"><button type="button" class="all ${allOn?'on':''}" data-act="wpAll">সবগুলো</button>${Array.from({length:max},(_,i)=>i+1).map(w=>`<button type="button" data-v="${w}" class="${allOn||sel.includes(w)?'on':''}" data-act="wpToggle">${bn(w)}</button>`).join('')}</div>`;
const wpRead=id=>{const all=$$('#'+id+' [data-v]');const on=all.filter(b=>b.classList.contains('on')).map(b=>+b.dataset.v);return {on,all:on.length===all.length}};
function wardPickMineView(){const u=WU();if(!u)return '';const a=myWards(u);const pick=ls.get(myWkey(u));const sel=Array.isArray(pick)?pick:a;
 return `${mtop('🗺 আমার ওয়ার্ড')}<p class="muted small">${esc(u.name)}। আপনি যে ওয়ার্ডগুলোতে কাজ করবেন সেগুলো চাপুন, শুধু সেগুলোই হোমে দেখাবে। ${a.length<u.wards?'অফিস থেকে আপনাকে '+bn(a.join(', '))+' নং ওয়ার্ডের অনুমতি দেওয়া আছে।':''}</p>
 <div class="wpick" id="mw_wp"><button type="button" class="all ${sel.length>=a.length?'on':''}" data-act="wpAll">সবগুলো</button>${a.map(w=>`<button type="button" data-v="${w}" class="${sel.includes(w)?'on':''}" data-act="wpToggle">${bn(w)} নং</button>`).join('')}</div>
 <div class="row end"><button class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" data-act="mwSave">সেভ করুন</button></div>`}
function credView(){const m=me();return `${mtop('🔑 ইউজার আইডি ও পাসওয়ার্ড বদলান')}<form id="credForm" autocomplete="off">
 <label>এখনকার পাসওয়ার্ড<span class="pw"><input id="cr_old" type="password" autocomplete="current-password" required><button type="button" class="eye" data-act="eye" data-for="cr_old">দেখুন</button></span></label>
 <label>নতুন ইউজার আইডি (ইংরেজিতে)<input id="cr_login" autocapitalize="off" spellcheck="false" value="${esc(m.login)}"></label>
 <label>নতুন পাসওয়ার্ড <small class="muted">(বদলাতে না চাইলে খালি রাখুন)</small><span class="pw"><input id="cr_new" type="password" autocomplete="new-password"><button type="button" class="eye" data-act="eye" data-for="cr_new">দেখুন</button></span></label>
 <label>নতুন পাসওয়ার্ড আবার<input id="cr_new2" type="password" autocomplete="new-password"></label>
 <p class="muted small">একই আইডি দিয়ে অন্য ফোনে যারা কাজ করছেন, তারা লগইন থাকবেন। পরের বার ঢুকতে নতুন আইডি/পাসওয়ার্ড লাগবে।</p>
 <p class="err" id="cr_err"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" type="submit" id="cr_btn">সেভ করুন</button></div></form>`}
async function saveCred(){const er=$('#cr_err');er.textContent='';const lg=val('cr_login').toLowerCase().replace(/\s/g,''),n=$('#cr_new').value;
 if(!/^[a-z0-9._-]{3,}$/.test(lg))return er.textContent=ERR.BADLOGINID;if(n&&n.length<4)return er.textContent=ERR.SHORTPW;if(n!==$('#cr_new2').value)return er.textContent='দুইবার একই নতুন পাসওয়ার্ড দিন';if(lg===me().login&&!n)return er.textContent='কিছুই বদলানো হয়নি';
 $('#cr_btn').disabled=true;try{const r=await rpc('self_update',{p_token:SES.token,p_old:$('#cr_old').value,p_login:lg,p_new:n});SES.me.login=r.login||lg;ls.set('kh_session',SES);ls.set('kh_last_login',SES.me.login);closeModal();toast('সেভ হয়েছে · নতুন আইডি '+SES.me.login+(n?' · নতুন পাসওয়ার্ড দেওয়া হয়েছে':''),'good');await sync(true)}catch(e){er.textContent=errText(e);$('#cr_btn').disabled=false}}
function statsView(day){const m=me();const mine=allEntries().filter(e=>e.by===m.id);const by={};mine.forEach(e=>{const k=dayKey(e.at);by[k]=(by[k]||0)+1});
 const keys=[...new Set(mine.map(e=>e.at))].map(dayKey).filter((k,i,a)=>a.indexOf(k)===i).sort((a,b)=>{const f=x=>x.split('-').map(Number);const A=f(a),B=f(b);return (B[0]-A[0])||(B[1]-A[1])||(B[2]-A[2])});
 const pad=n=>String(n).padStart(2,'0');const dk=day||todayKey();const [y,mo,d]=dk.split('-').map(Number);const val=y+'-'+pad(mo)+'-'+pad(d);
 const byU={};mine.forEach(e=>{byU[e.union]=(byU[e.union]||0)+1});
 return `<h3>আমার এন্ট্রির হিসাব</h3><div class="kcards"><div><b>${bn(mine.length)}</b><span>মোট এন্ট্রি</span></div><div><b>${bn(by[todayKey()]||0)}</b><span>আজ</span></div></div>
 <label>তারিখ বাছুন<input type="date" id="st_day" value="${val}"></label><p class="statres" id="st_res"><b>${bn(by[dk]||0)}টা</b> এন্ট্রি করেছেন এই তারিখে</p>
 <div class="lab">ইউনিয়ন অনুযায়ী</div>${Object.keys(byU).map(id=>`<div class="urow"><div><b>${esc((U(id)||{}).name||'')}</b></div><b>${bn(byU[id])}টা</b></div>`).join('')||'<p class="muted small">এখনো কিছু নেই</p>'}
 <div class="lab">দিন অনুযায়ী</div><div class="daylist">${keys.map(k=>`<div class="urow"><div>${bn(k.split('-').reverse().join('/'))}</div><b>${bn(by[k])}টা</b></div>`).join('')||'<p class="muted small">এখনো কিছু নেই</p>'}</div>
 <div class="row end"><button class="btn ghost" data-act="closeModal">বন্ধ করুন</button></div>`}
let PF_DOCS=[];
function docsHTML(mine){return PF_DOCS.map((x,i)=>`<figure class="doc"><a href="${x.d}" target="_blank" rel="noopener"><img src="${x.d}" alt="${esc(x.n)}"></a><figcaption>${esc(x.n)}${mine?` <button type="button" class="link" data-act="docDel" data-i="${i}">মুছুন</button>`:''}</figcaption></figure>`).join('')||'<p class="muted small">কোনো ডকুমেন্ট নেই</p>'}
function pwView(){return `<h3>পাসওয়ার্ড বদলান</h3><form id="pwForm"><label>পুরনো পাসওয়ার্ড<span class="pw"><input id="pw_old" type="password" autocomplete="current-password" required><button type="button" class="eye" data-act="eye" data-for="pw_old">দেখুন</button></span></label>
 <label>নতুন পাসওয়ার্ড (অন্তত ৪ অক্ষর)<span class="pw"><input id="pw_new" type="password" autocomplete="new-password" required><button type="button" class="eye" data-act="eye" data-for="pw_new">দেখুন</button></span></label>
 <label>নতুন পাসওয়ার্ড আবার<span class="pw"><input id="pw_new2" type="password" autocomplete="new-password" required><button type="button" class="eye" data-act="eye" data-for="pw_new2">দেখুন</button></span></label>
 <p class="err" id="pw_err"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" type="submit" id="pw_btn">বদলান</button></div></form>`}
function profileHTML(id,d,mine){const pr=d.profile||{};const ph=d.photo||pr.photo||'';
 return `<h3>${mine?'আমার প্রোফাইল':esc(d.name)}</h3><form id="profForm" ${mine?'':'data-ro="1"'}><div class="proph"><span class="av huge" id="pf_av">${ph?`<img src="${ph}" alt="">`:esc((d.name||'খ').trim().charAt(0))}</span>${mine?`<div class="row"><label class="btn ghost">📷 ছবি তুলুন<input type="file" id="pf_photoCam" accept="image/*" capture="user" hidden></label><label class="btn ghost">🖼 গ্যালারি থেকে<input type="file" id="pf_photo" accept="image/*" hidden></label></div><input type="hidden" id="pf_photoData" value="${esc(ph)}">`:''}</div>
 <label>নাম<input id="pf_name" value="${esc(d.name||'')}" ${mine?'':'readonly'}></label><label>মোবাইল<input id="pf_phone" inputmode="tel" value="${esc(d.phone||'')}" ${mine?'':'readonly'}></label>
 <label>ঠিকানা<textarea id="pf_address" rows="2" ${mine?'':'readonly'}>${esc(pr.address||'')}</textarea></label><label>পিতার নাম<input id="pf_father" value="${esc(pr.father||'')}" ${mine?'':'readonly'}></label>
 <label>জাতীয় পরিচয়পত্র (এনআইডি) নং<input id="pf_nid" inputmode="numeric" value="${esc(pr.nid||'')}" ${mine?'':'readonly'}></label><div class="lab">ডকুমেন্ট <small class="muted">(এনআইডি কপি, চুক্তিপত্র, নিয়োগপত্র ইত্যাদির ছবি)</small></div>${mine?`<select id="pf_doctype"><option>এনআইডি কপি</option><option>চুক্তিপত্র</option><option>নিয়োগপত্র</option><option>অন্যান্য</option></select><div class="row" style="margin-top:6px"><label class="btn ghost">📷 ছবি তুলুন<input type="file" id="pf_docCam" accept="image/*" capture="environment" hidden></label><label class="btn ghost">🖼 গ্যালারি থেকে<input type="file" id="pf_docG" accept="image/*" hidden></label></div>`:''}<div class="docs" id="pf_docs">${docsHTML(mine)}</div>
 ${!mine&&d.pw!=null?`<div class="cred"><h4>লগইন তথ্য</h4><p>ইউজার আইডি: <b>${esc(d.login||'')}</b></p><p>পাসওয়ার্ড: <b>${d.pw?esc(d.pw):'জানা নেই (আগে বানানো, নিচে নতুন দিন)'}</b></p><label>নতুন পাসওয়ার্ড<input id="pf_newpw" autocomplete="off" placeholder="অন্তত ৪ অক্ষর"></label><div class="row" style="margin-top:8px"><button type="button" class="btn small" data-act="pwReset" data-id="${id}">পাসওয়ার্ড বদলান</button><button type="button" class="btn small ghost" data-act="userEdit" data-id="${id}">অ্যাক্সেস / অনুমতি</button></div></div>`:''}
 ${pr.saved_at?`<p class="muted small">সর্বশেষ সাবমিট: ${when(Date.parse(pr.saved_at))}</p>`:''}
 <p class="err" id="pf_err"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">${mine?'বাতিল':'বন্ধ করুন'}</button>${mine?'<button class="btn" type="submit" id="pf_btn">সাবমিট করুন</button>':''}</div></form>`}
async function openProfile(id){const mine=!id||id===me().id;modal('<p class="pad">লোড হচ্ছে…</p>');try{const d=await rpc('profile_get',{p_token:SES.token,p_id:id||me().id});d.photo=d.profile&&d.profile.photo;PF_DOCS=((d.profile||{}).docs)||[];if(mine&&d.photo)ls.set('kh_photo_'+me().id,d.photo);setModal(profileHTML(id,d,mine))}catch(e){closeModal();toast(errText(e),'bad')}}
function myUnionsView(){const L=myUnions();return `<h3>আমার ইউনিয়ন</h3><p class="muted small">আপনি যে ইউনিয়নগুলোতে কাজ করছেন শুধু সেগুলোই এখানে দেখা যায়।</p>${L.map(u=>`<div class="urow"><div><b>${esc(u.name)}</b><small>${esc(u.upazila)}, ${esc(u.district)} · ${bn(u.wards)}টা ওয়ার্ড · ${bn(allEntries().filter(e=>e.union===u.id&&e.by===me().id).length)}টা এন্ট্রি আপনার</small></div><button class="btn small ghost" data-act="unionQuick" data-id="${u.id}">সংশোধন</button></div>`).join('')||'<p class="empty">এখনো কোনো ইউনিয়ন নেই</p>'}<div class="row end"><button class="btn ghost" data-act="closeModal">বন্ধ করুন</button><button class="btn" data-act="unionQuick">+ নতুন ইউনিয়ন</button></div>`}
function unionQuickHTML(u){const m=me();const e=!!u;u=u||{};const known=[...new Set((BOOT?BOOT.unions:[]).map(x=>x.name))];
 const lastD=ls.get('kh_lastd_'+m.id)||'',lastU=ls.get('kh_lastu_'+m.id)||'';const d=u.district||lastD,up=u.upazila||lastU;const vil=((u.config||{}).villages)||{};
 return `<h3>${e?'ইউনিয়ন সংশোধন':'ইউনিয়ন যোগ করুন'}</h3><form id="uqForm" autocomplete="off"><input type="hidden" id="uq_id" value="${esc(u.id||'')}">
 <label>ইউনিয়ন পরিষদের নাম<input id="uq_name" list="uq_names" value="${esc(u.name||'')}" placeholder="যেমন ২ নং শুক্তাগড় ইউনিয়ন পরিষদ" required><datalist id="uq_names">${known.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label>
 <div class="two"><label>জেলা<input id="uq_district" list="uq_dl" value="${esc(d)}" placeholder="লিখুন, নিচে বাছুন"><datalist id="uq_dl">${DISTRICTS.map(x=>`<option value="${x}">`).join('')}</datalist></label>
 <label>উপজেলা<input id="uq_upazila" list="uq_ul" value="${esc(up)}" placeholder="লিখুন, নিচে বাছুন"><datalist id="uq_ul">${upzOf(d).map(x=>`<option value="${x}">`).join('')}</datalist></label></div>
 <label>ওয়ার্ড সংখ্যা<select id="uq_wards">${Array.from({length:15},(_,i)=>i+1).map(n=>`<option value="${n}" ${n===(u.wards||9)?'selected':''}>${bn(n)}টা</option>`).join('')}</select></label>
 <div class="lab">আপনি কোন কোন ওয়ার্ডে কাজ করবেন</div><div id="uq_wpw">${wpHTML('uq_wp',u.wards||9,(e&&ls.get('kh_myw_'+m.id+'_'+u.id))||[],!(e&&Array.isArray(ls.get('kh_myw_'+m.id+'_'+u.id))))}</div>
 ${e?`<details><summary>ওয়ার্ড অনুযায়ী গ্রামের নাম (কমা দিয়ে লিখুন)</summary><div class="vgrid">${Array.from({length:u.wards||9},(_,i)=>`<label>${bn(i+1)} নং ওয়ার্ড<input data-uqv="${i+1}" value="${esc((vil[i+1]||[]).join(', '))}"></label>`).join('')}</div></details>`:''}
 <p class="err" id="uq_err"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" type="submit" id="uq_btn">সেভ করুন</button></div></form>`}
// ================= render =================
function render(){S.dirty=false;closePop();renderTop();const a=$('#app');document.body.className=(SES&&me()?'r-'+me().role+' ':'')+'v-'+(SES?S.view:'login');
 if(!SES){a.innerHTML=loginView();return}
 if(!BOOT){a.innerHTML='<p class="pad">তথ্য আনা হচ্ছে…</p>';return}
 if(S.view==='entry'){a.innerHTML=entryView();renderMini();fixEntry();syncNav();return}
 if(me().role==='worker'){a.innerHTML=workerHome()+`<div class="wlist">${credBox()}</div>`;syncNav();return}
 const v={dash:dashView,data:dataView,clients:()=>S.unionEdit?unionEditView():S.client?clientDetail(S.client):S.cw?collectorPage(S.cw):S.cu?unionPage(S.cu):clientsView(),mine:()=>{S.client=me().client_id;return S.unionEdit?unionEditView():clientDetail(me().client_id)},unions:unionsView,users:usersView,export:exportView,usage:usageView,font:fontView};
 const tabs=tabsHTML();const body=S.unionEdit&&!['clients','mine','unions'].includes(S.tab)?unionEditView():S.cw&&!['clients','mine'].includes(S.tab)?collectorPage(S.cw):S.cu&&!['clients','mine'].includes(S.tab)?unionPage(S.cu):(v[S.tab]||dashView)();
 a.innerHTML=`<div class="adm">${tabs}<div class="tabbody">${body}</div></div>`;syncNav()}

// ---- ধাপে ধাপে ফর্ম ----
const stepFlds=()=>$$('#entryForm .fld').filter(f=>f.dataset.f);
function showStep(i){const F=stepFlds();if(!F.length)return;S.step=Math.max(0,Math.min(i,F.length-1));F.forEach((f,j)=>f.classList.toggle('cur',j===S.step));
 $$('#entryForm .sec').forEach(x=>x.classList.toggle('hascur',!!x.querySelector('.fld.cur')));const fm=$('#entryForm');fm.classList.toggle('laststep',S.step===F.length-1);
 $('#stepName').textContent='ধাপে ধাপে এন্ট্রি';$('#stepNo').textContent=bn(S.step+1)+' / '+bn(F.length);$('#stepProg').style.width=((S.step+1)/F.length*100)+'%';$('#stepPrev').disabled=S.step===0;
 const inp=F[S.step].querySelector('input:not([type=hidden]):not([type=radio]):not([type=checkbox]):not([type=file]),textarea');scrollTo({top:0});if(inp)setTimeout(()=>{inp.focus({preventScroll:true});if(inp.id==='f_owner'||inp.id==='f_guardian'||inp.id==='f_mother')suggest(inp)},40)}
function stepNext(){const F=stepFlds(),cur=F[S.step];if(!cur)return;const k=cur.dataset.f;const u=formUnion(),c=cfgEff(u);const r=readForm(c);const has=hasOf(r);
 const req=k.startsWith('c_')?(c.custom.find(x=>'c_'+x.k===k)||{}).req&&!r.data.custom[k.slice(2)]:c.fields[k]&&c.fields[k].req&&!has[k];
 if(req){cur.classList.add('bad');toast('এই ঘরটা পূরণ করুন','bad');return}if(S.step<F.length-1)showStep(S.step+1)}
// ---- নামের সাজেশন (পাটোয়ারী, হাওলাদার…) ----
const NAMEP=/^(মোঃ|মোঃ|মো:|মোসাঃ|মোছাঃ|মোসা:|শ্রী|শ্রীমতি|শ্রীমতী|বেগম|মৃত|মরহুম|মরহুমা|মোহাম্মদ|মোহাম্মাদ|মোছাম্মৎ|মোসাম্মৎ|মিসেস|জনাব)$/;
let NDICT=null;
function nameDict(uid){const all=new Map(),last=new Map();const rec=allEntries().filter(e=>e.union===uid).sort((a,b)=>b.at-a.at);
 rec.forEach((e,idx)=>{[e.owner,e.guardian,e.mother].forEach(n=>{const w=String(n||'').replace(/[.,]/g,' ').split(/\s+/).filter(x=>x&&x.length>1&&!NAMEP.test(x));w.forEach(x=>all.set(x,(all.get(x)||0)+1));
  if(w.length>1){const l=w[w.length-1];last.set(l,(last.get(l)||0)+1+(idx<20?5:0))}})});return {all,last}}
function suggest(inp){const box=document.querySelector(`.sug[data-sfor="${inp.id}"]`);if(!box)return;const u=formUnion();if(!u)return;if(!NDICT)NDICT=nameDict(u.id);
 const v=inp.value,sp=/\s$/.test(v);const parts=v.trim().split(/\s+/).filter(Boolean);const cur=sp?'':(parts[parts.length-1]||'');const words=parts.filter(x=>!NAMEP.test(x));const done=sp?words:words.slice(0,-1);let out=[];
 if(cur&&!NAMEP.test(cur))out=[...NDICT.all.entries()].filter(([w])=>w.startsWith(cur)&&w!==cur).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 else if(sp&&done.length){const ow=inp.id!=='f_owner'?val('f_owner').split(/\s+/).filter(x=>x&&!NAMEP.test(x)):[];const own=ow.length>1?ow[ow.length-1]:'';
  out=[own,...[...NDICT.last.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0])].filter(x=>x&&!done.includes(x))}
 out=[...new Set(out)].slice(0,6);box.innerHTML=out.map(w=>`<button type="button" tabindex="-1" data-act="sugPick" data-for="${inp.id}" data-w="${esc(w)}">${esc(w)}</button>`).join('')}
function fixEntry(){if($('#entryForm.stepmode'))showStep(S.step||0);$$('#entryForm input[type=radio],#entryForm input[type=checkbox],#entryForm .pre button,#entryForm .withbtn button').forEach(x=>x.tabIndex=-1);$$('#entryForm input:not([type=hidden]):not([type=file]):not([type=radio]):not([type=checkbox])').forEach(x=>x.setAttribute('enterkeyhint','next'))}
// ================= events =================
async function saveUQ(){const m=me();const id=val('uq_id');const name=val('uq_name'),district=val('uq_district'),upazila=val('uq_upazila'),wards=+val('uq_wards')||9;const er=$('#uq_err');
 if(!name)return er.textContent='ইউনিয়নের নাম লিখুন';if(!district)return er.textContent='জেলা লিখুন বা বাছুন';
 let cfg;if(id){const u=U(id);cfg=JSON.parse(JSON.stringify(cfgOf(u)));const vl={};$$('[data-uqv]').forEach(i=>{const v=i.value.split(/[,\u060c]/).map(x=>x.trim()).filter(Boolean);if(v.length)vl[i.dataset.uqv]=v});if($$('[data-uqv]').length)cfg.villages=vl}else{cfg=newConfig()}
 if(cfg.export)cfg.export._order=undefined;$('#uq_btn').disabled=true;
 try{const r=await rpc('union_save',{p_token:SES.token,p:{id,client_id:m.client_id||S.client||'',name,upazila,district,wards,config:cfg}});ls.set('kh_lastd_'+m.id,district);ls.set('kh_lastu_'+m.id,upazila);if(r&&r.id){S.unionId=r.id;ls.set('kh_cur_'+m.id,r.id);const wp=wpRead('uq_wp');ls.set('kh_myw_'+m.id+'_'+r.id,wp.all||!wp.on.length?null:wp.on)}closeModal();toast('ইউনিয়ন সেভ হয়েছে','good');await sync(true);render()}catch(e){er.textContent=errText(e);$('#uq_btn').disabled=false}}
async function saveProfile(){const er=$('#pf_err');const p={name:val('pf_name'),phone:en(val('pf_phone')),address:val('pf_address'),father:val('pf_father'),nid:en(val('pf_nid')),photo:val('pf_photoData'),docs:PF_DOCS};if(!p.name)return er.textContent='নাম লিখুন';
 $('#pf_btn').disabled=true;try{await rpc('profile_save',{p_token:SES.token,p});if(p.photo)ls.set('kh_photo_'+me().id,p.photo);closeModal();toast('প্রোফাইল সাবমিট হয়েছে','good');await sync(true);render()}catch(e){er.textContent=errText(e);$('#pf_btn').disabled=false}}
let lastPing=0;async function ping(){if(!SES||Date.now()-lastPing<540000)return;lastPing=Date.now();try{await rpc('app_ping',{p_token:SES.token,p_info:{standalone:matchMedia('(display-mode: standalone)').matches,ua:navigator.userAgent.slice(0,150),ver:'6'}})}catch(e){}}

document.addEventListener('click',async ev=>{if(POP&&!ev.target.closest('.pop')&&!ev.target.closest('.kebab'))closePop();const b=ev.target.closest('[data-act]');if(!b||!b.dataset.act)return;const A=b.dataset.act;const m=me();if(b.closest('.pop'))closePop();
 switch(A){
 case'theme':setTheme(b.dataset.t);break;
 case'themeOpen':modal(themeView());break;
 case'credOpen':modal(credView());break;
 case'fieldPick':modal(fieldPickView());break;
 case'fpPreset':{const p=b.dataset.p;const u=WU();const base=cfgOf(u);const MIN=['holding','village','owner','guardian','mother','mobile','tax'];$$('[data-fp]').forEach(i=>{if(i.disabled)return;const k=i.dataset.fp;i.checked=p==='all'?true:p==='min'?MIN.includes(k):k.startsWith('c_')?true:!!(base.fields[k]&&base.fields[k].on)});break}
 case'fpSave':{const u=WU();const o={};$$('[data-fp]').forEach(i=>{if(!i.disabled)o[i.dataset.fp]=i.checked});ls.set(fpKey(u),o);closeModal();toast('সেভ হয়েছে। নতুন খানার ফর্মে শুধু টিক দেওয়া ঘরগুলো আসবে।','good');render();break}
 case'formMode':modal(formModeView());break;
 case'fmSet':ls.set('kh_fmode_'+m.id,b.dataset.m);closeModal();toast(b.dataset.m==='step'?'এখন থেকে ধাপে ধাপে ফর্ম':'এখন থেকে এক পাতার ফর্ম','good');render();break;
 case'wardPickMine':modal(wardPickMineView());break;
 case'mwSave':{const u=WU();const wp=wpRead('mw_wp');if(!wp.on.length)return toast('অন্তত একটা ওয়ার্ড বাছুন','bad');ls.set(myWkey(u),wp.all?null:wp.on);closeModal();toast('আপনার ওয়ার্ড সেভ হয়েছে','good');render();break}
 case'wpAll':{const box=b.closest('.wpick');const on=!b.classList.contains('on');b.classList.toggle('on',on);box.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('on',on));break}
 case'wpToggle':{b.classList.toggle('on');const box=b.closest('.wpick');const all=[...box.querySelectorAll('[data-v]')];box.querySelector('.all').classList.toggle('on',all.every(x=>x.classList.contains('on')));break}
 case'gapOpen':{const uid=b.dataset.u||(m.role==='worker'?(WU()||{}).id:S.cu);if(!uid)return;modal(gapView(uid,m.role==='worker'&&!b.dataset.u?S.ward:(S.cuWard||0)));break}
 case'gapWard':setModal(gapView(b.dataset.u,+b.dataset.w));break;
 case'gapEntry':{const uid=b.dataset.u||(WU()||{}).id;const w=+b.dataset.w;if(isOpen())closeModal();S.formUnion=uid;S.formWard=w;if(m.role==='worker'){S.ward=w;if(uid!==(WU()||{}).id){S.unionId=uid;ls.set('kh_cur_'+m.id,uid)}}S.preH=b.dataset.h;S.view='entry';S.editId=null;S.flash=null;S.step=0;render();scrollTo(0,0);break}
 case'gapSkip':{const uid=b.dataset.u,w=+b.dataset.w,h=b.dataset.h;const row={id:uuid(),union_id:uid,ward:w,holding:h,village:'',owner:'',data:{skip:1,dev:DEV},created_at:new Date().toISOString(),created_by:m.id,updated_at:new Date().toISOString(),_owner:m.id};OUT.set(row.id,row);_rowsCache=null;await idbPut('outbox',row);toast('হোল্ডিং '+bn(h)+' বাদ দেওয়া হলো','good');setModal(gapView(uid,w));sync();break}
 case'gapUnskip':{const id=b.dataset.id;const e=allRows().find(x=>x.id===id);try{if(OUT.has(id)&&!ENT.has(id)){OUT.delete(id);await idbDel('outbox',[id])}else{await rpc('entry_delete',{p_token:SES.token,p_id:id});OUT.delete(id);await idbDel('outbox',[id])}_rowsCache=null;toast('আবার ফাঁকা হিসেবে দেখাবে','good');if(e)setModal(gapView(e.union,e.ward));sync()}catch(er){toast(errText(er),'bad')}break}
 case'sugPick':{const i=$('#'+b.dataset.for);if(!i)return;const v=i.value;i.value=(/\s$/.test(v)||!v.trim()?v:v.replace(/\S+$/,''))+b.dataset.w+' ';i.focus();const L=i.value.length;i.setSelectionRange(L,L);suggest(i);break}
 case'stepNext':stepNext();break;
 case'stepPrev':showStep(S.step-1);break;
 case'clientMenu':{const c=CL(b.dataset.id);if(c)openPop(b,clientMenuItems(c));break}
 case'clientToggle':{const c=CL(b.dataset.id);const go=async()=>{try{await rpc('client_save',{p_token:SES.token,p:{id:c.id,name:c.name,phone:c.phone,email:c.email||'',note:c.note,active:!c.active}});toast(c.active?'ক্লায়েন্ট বন্ধ করা হয়েছে':'ক্লায়েন্ট চালু করা হয়েছে','good');await sync(true)}catch(e){toast(errText(e),'bad')}};if(c.active)ask(c.name+' বন্ধ করবেন?','বন্ধ করুন',go,'ডাটা থাকবে, পরে আবার চালু করা যাবে।');else go();break}
 case'clientDel':{const c=CL(b.dataset.id);const us=BOOT.unions.filter(u=>u.client_id===c.id);const n=allEntries().filter(e=>us.some(u=>u.id===e.union)).length;
  ask(c.name+' পুরোপুরি ডিলিট করবেন?','হ্যাঁ, ডিলিট করুন',async()=>{try{await rpc('client_delete',{p_token:SES.token,p_id:c.id});toast('ক্লায়েন্ট ডিলিট হয়েছে','good');S.client=null;S.cu=null;S.cw=null;await sync(true);render()}catch(e){toast(errText(e),'bad')}},
  `এর ${bn(us.length)}টা ইউনিয়ন, ${bn(n)}টা খানার তথ্য আর সব প্রধান/সুপারভাইজার/তথ্য সংগ্রহকারীর আইডি চিরতরে মুছে যাবে। আর ফেরত আনা যাবে না। দরকার হলে আগে এক্সেল নামিয়ে রাখুন।`,`<label>নিশ্চিত করতে ক্লায়েন্টের নাম হুবহু লিখুন<input id="delConfirm" autocomplete="off" placeholder="${esc(c.name)}" data-need="${esc(c.name)}"></label>`);setTimeout(()=>{const y=$('#askYesBtn');if(y)y.disabled=true},0);break}
 case'unionOpen':{const u=U(b.dataset.id);if(!u)return;S.cu=u.id;S.cuWard=0;S.cw=null;if(isOpen())closeModal();render();scrollTo(0,0);break}
 case'unionMenu':{const u=U(b.dataset.id);openPop(b,[{l:'ফর্ম, গ্রাম ও সেটিং',i:'⚙️',act:'unionEdit',data:{id:u.id}},{l:'লক / কাজের সময়',i:'🔒',act:'unionEdit',data:{id:u.id}},{l:'ফাঁকা হোল্ডিং চেক',i:'🔢',act:'gapOpen',data:{u:u.id}},{l:'নতুন তথ্য সংগ্রহকারী',i:'➕',act:'userNew',data:{r:'worker',c:u.client_id||''}}]);break}
 case'cuWard':S.cuWard=+b.dataset.w;render();break;
 case'cuBack':S.cu=null;render();scrollTo(0,0);break;
 case'cwBack':S.cw=null;render();scrollTo(0,0);break;
 case'crumbClient':{const x=S.cw?US(S.cw):null,u=S.cu?U(S.cu):null;const cid=(x&&x.client_id)||(u&&u.client_id);S.cu=null;S.cw=null;if(m.role==='admin'){S.tab='clients';S.client=cid}else S.tab='mine';render();scrollTo(0,0);break}
 case'workerOpen':{if(!US(b.dataset.id))return;S.cw=b.dataset.id;S.cwTab='sum';delete PROF[b.dataset.id];if(isOpen())closeModal();render();scrollTo(0,0);break}
 case'workerMenu':{const x=US(b.dataset.id);openPop(b,[{l:'সম্পাদনা ও অনুমতি',i:'✏️',act:'userEdit',data:{id:x.id}},{l:'নতুন পাসওয়ার্ড দিন',i:'🔑',act:'pwResetAsk',data:{id:x.id}},{l:'পুরো প্রোফাইল ফর্ম',i:'🪪',act:'profileView',data:{id:x.id}},'-',{l:x.active?'আইডি বন্ধ করুন':'আইডি চালু করুন',i:x.active?'⏸':'▶️',act:'userToggle',data:{id:x.id},red:x.active}]);break}
 case'cwTab':S.cwTab=b.dataset.t;render();break;
 case'cwWard':case'cwWardAll':{const x=US(b.dataset.id);const ids=[...new Set([...(x.unions||[]),...(x.union_id?[x.union_id]:[])])];const maxW=Math.max(9,...ids.map(i=>(U(i)||{}).wards||0));const cur=x.wards&&x.wards.length?x.wards.slice():Array.from({length:maxW},(_,i)=>i+1);
  let nw;if(A==='cwWardAll')nw=[];else{const w=+b.dataset.w;nw=cur.includes(w)?cur.filter(y=>y!==w):cur.concat(w).sort((a,b2)=>a-b2);if(!nw.length)return toast('অন্তত একটা ওয়ার্ড খোলা রাখুন','bad');if(nw.length>=maxW)nw=[]}
  try{await rpc('user_save',{p_token:SES.token,p:{id:x.id,role:x.role,name:x.name,login:x.login,pw:'',phone:x.phone||'',client_id:x.client_id||'',perms:x.perms||{},unions:x.unions||[],union_id:x.union_id||'',wards:nw}});x.wards=nw;toast(nw.length?bn(nw.join(', '))+' নং ওয়ার্ড খোলা':'সব ওয়ার্ড খোলা','good');render();sync(true)}catch(e){toast(errText(e),'bad')}break}
 case'showPw':{try{const d=await rpc('profile_get',{p_token:SES.token,p_id:b.dataset.id});const el=$('#hpw');if(el)el.textContent=d.pw==null?'দেখার অনুমতি নেই':d.pw||'জানা নেই (নতুন দিন)';b.remove()}catch(e){toast(errText(e),'bad')}break}
 case'pwResetAsk':{const x=US(b.dataset.id);modal(`${mtop('🔑 '+esc(x.name)+'-এর নতুন পাসওয়ার্ড')}<p class="muted small">আইডি: <b>${esc(x.login)}</b>। নতুন পাসওয়ার্ড দিলে এই আইডির সব ফোন থেকে লগআউট হবে, নতুনটা দিয়ে আবার ঢুকতে হবে।</p><label>নতুন পাসওয়ার্ড<input id="pf_newpw" autocomplete="off" placeholder="অন্তত ৪ অক্ষর"></label><div class="row end"><button class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" data-act="pwReset" data-id="${x.id}">সেভ করুন</button></div>`);break}
 case'eye':{const i=$('#'+b.dataset.for);i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'দেখুন':'লুকান';break}
 case'menu':modal(menuView());break;
 case'pwOpen':modal(credView());break;
 case'install':if(installEvt){installEvt.prompt();installEvt=null}closeModal();break;
 case'logout':closeModal();if(pendingCount())return modal(`<h3>এখন বের হওয়া যাবে না</h3><p>${bn(pendingCount())}টা এন্ট্রি এখনো অফিসে পাঠানো হয়নি। বের হলে এগুলো হারিয়ে যেতে পারে। নেট চালু করে "এখনই হালনাগাদ" চাপুন, সব পাঠানো হলে বের হন।</p><div class="row end"><button class="btn" data-act="syncNow">এখনই পাঠান</button><button class="btn ghost" data-act="closeModal">ঠিক আছে</button></div>`);
  ask('বের হতে চান?','হ্যাঁ, বের হন',async()=>{try{await rpc('logout',{p_token:SES.token})}catch(e){}SES=null;BOOT=null;ls.set('kh_session',null);clearInterval(syncTimer);render()},'আবার ঢুকতে ইউজার আইডি আর পাসওয়ার্ড লাগবে।');break;
 case'syncNow':closeModal();if(!S.online&&!navigator.onLine)toast('নেট নেই। নেট পেলে নিজেই যাবে।');await sync(true);break;
 case'askYes':{const cb=askCb;askCb=null;closeModal();cb&&cb();break}
 case'closeModal':modalBack();break;
 case'ward':S.ward=+b.dataset.w;render();break;
 case'wtab':S.wtab=b.dataset.t;render();break;
 case'newEntry':pushNav();S.view='entry';S.editId=null;S.flash=null;render();scrollTo(0,0);break;
 case'officeNew':{pushNav();const us=scopeUnions();S.formUnion=S.filter.union||(us[0]&&us[0].id);S.formWard=+S.filter.ward||1;S.view='entry';S.editId=null;render();scrollTo(0,0);break}
 case'editEntry':{const e=allRows().find(x=>x.id===b.dataset.id);if(!e||!canEdit(e))return;S.formUnion=e.union;pushNav();S.view='entry';S.editId=e.id;S.flash=null;render();scrollTo(0,0);break}
 case'back':goBack();break;
 case'sheet':modal(sheetView());break;
 case'delEntry':ask('এই খানার তথ্য মুছে ফেলবেন?','মুছে ফেলুন',async()=>{const id=b.dataset.id;try{if(OUT.has(id)&&!ENT.has(id)){OUT.delete(id);await idbDel('outbox',[id])}else{await rpc('entry_delete',{p_token:SES.token,p_id:id});OUT.delete(id);await idbDel('outbox',[id])}S.view='home';S.editId=null;toast('মুছে ফেলা হয়েছে');await sync()}catch(e){toast(errText(e),'bad')}});break;
 case'prefix':{const i=$('#'+b.dataset.for);let v=i.value.trim();const p=b.dataset.p;let dead=/^মৃত[ঃ:]?\s*/.test(v);v=v.replace(/^মৃত[ঃ:]?\s*/,'');if(p==='মৃত')dead=!dead;else v=p+' '+v.replace(/^(মোঃ|মোসাঃ|শ্রীমতি|শ্রী|বেগম|মরহুমা|মরহুম)\s*/,'');i.value=(dead?'মৃত ':'')+v;i.focus();break}
 case'ditto':{const l=allEntries().filter(x=>x.by===m.id).sort((a,b)=>b.at-a.at)[0];if(!l)return;const k=b.dataset.k;$('#f_'+k).value=l[k]||'';if(k==='guardian'){const r=document.querySelector(`input[name="f_gtype"][value="${l.guardianType||'পিতা'}"]`);if(r)r.checked=true}toast('আগের খানা থেকে বসানো হয়েছে');break}
 case'profile':openProfile();break;
 case'profileView':openProfile(b.dataset.id);break;
 case'myUnions':modal(myUnionsView());break;
 case'unionQuick':modal(unionQuickHTML(b.dataset.id?U(b.dataset.id):null));break;
 case'myStats':modal(statsView());break;
 case'docDel':PF_DOCS.splice(+b.dataset.i,1);$('#pf_docs').innerHTML=docsHTML(true);break;
 case'pwReset':{const pw=val('pf_newpw');if(pw.length<4)return toast('পাসওয়ার্ড অন্তত ৪ অক্ষর','bad');try{await rpc('user_set_pw',{p_token:SES.token,p_id:b.dataset.id,p_pw:pw});toast('পাসওয়ার্ড বদলানো হয়েছে · নতুন পাসওয়ার্ড '+pw,'good');delete PROF[b.dataset.id];if(S.cw===b.dataset.id){closeModal();render()}else openProfile(b.dataset.id)}catch(e){toast(errText(e),'bad')}break}
 case'wardDone':{const u=WU(),w=+b.dataset.w;const done=!((u.config||{}).done||{})[w];try{await rpc('ward_done',{p_token:SES.token,p_union:u.id,p_ward:w,p_done:done});u.config=u.config||{};u.config.done=Object.assign({},u.config.done);if(done)u.config.done[w]=true;else delete u.config.done[w];toast(done?'ওয়ার্ডের কাজ শেষ হিসেবে চিহ্নিত হয়েছে':'ওয়ার্ড আবার চালু হয়েছে','good');render();sync(true)}catch(e){toast(errText(e),'bad')}break}
 case'uLock':case'uUnlock':case'uLockAuto':{const u=S.unionEdit;const mode=A==='uLock'?'lock':A==='uUnlock'?'unlock':'auto';const days=A==='uLockAuto'?(+en(val('un_lockdays'))||0):7;try{await rpc('union_lock',{p_token:SES.token,p_id:u.id,p_mode:mode,p_days:days});const c=u.config;if(mode==='lock'){c.locked=true;delete c.unlockUntil}else if(mode==='unlock'){c.locked=false;c.unlockUntil=new Date(Date.now()+7*864e5).toISOString()}else c.lockDays=days;toast(mode==='lock'?'ইউনিয়ন লক হয়েছে':mode==='unlock'?'৭ দিনের জন্য সংশোধনের অনুমতি দেওয়া হয়েছে':'সেভ হয়েছে','good');await sync(true);S.unionEdit=u;render()}catch(e){toast(errText(e),'bad')}break}
 case'tab':S.tab=b.dataset.t;S.unionEdit=null;S.client=null;S.cu=null;S.cw=null;S.page=0;render();scrollTo(0,0);break;
 case'page':S.page=+b.dataset.p;render();scrollTo(0,0);break;
 case'clientOpen':S.client=b.dataset.id;S.cu=null;S.cw=null;S.tab=m.role==='admin'?'clients':'mine';render();scrollTo(0,0);break;
 case'clientBack':S.client=null;S.cu=null;S.cw=null;render();scrollTo(0,0);break;
 case'clientNew':case'clientEdit':{const c=A==='clientEdit'?CL(b.dataset.id):{};modal(`<h3>${c.id?'ক্লায়েন্ট সম্পাদনা':'নতুন ক্লায়েন্ট'}</h3><form id="clientForm"><input type="hidden" id="cl_id" value="${esc(c.id||'')}"><label>নাম<input id="cl_name" value="${esc(c.name||'')}" required></label><div class="two"><label>মোবাইল<input id="cl_phone" inputmode="tel" value="${esc(c.phone||'')}"></label><label>ইমেইল<input id="cl_email" type="email" inputmode="email" autocapitalize="off" value="${esc(c.email||'')}"></label></div><label>নোট<input id="cl_note" value="${esc(c.note||'')}"></label>${c.id?`<label class="chk"><input type="checkbox" id="cl_active" ${c.active?'checked':''}> চালু আছে</label>`:`<div class="lab">ক্লায়েন্টের প্রধান (সব কাজের পূর্ণ অধিকার) <small class="muted">— পরে দিলেও চলবে</small></div><label>প্রধানের নাম<input id="cl_hname"></label><div class="two"><label>ইউজার আইডি (ইংরেজিতে)<input id="cl_hlogin" autocapitalize="off" spellcheck="false"></label><label>পাসওয়ার্ড<input id="cl_hpw" autocomplete="new-password"></label></div>`}<p class="err" id="cl_err"></p><div class="row end"><button type="button" class="btn ghost" data-act="closeModal">বাতিল</button><button class="btn" type="submit">সেভ</button></div></form>`);break}
 case'unionNew':pushNav();S.unionEdit={id:'',client_id:b.dataset.c||'',name:'',upazila:'',district:'',wards:9,config:newConfig()};render();scrollTo(0,0);break;
 case'unionEdit':{pushNav();const u=U(b.dataset.id);S.unionEdit=JSON.parse(JSON.stringify(Object.assign({},u,{config:cfgOf(u)})));render();scrollTo(0,0);break}
 case'unionBack':S.unionEdit=null;render();scrollTo(0,0);break;
 case'cAdd':collectUnion();S.unionEdit.config.custom.push({k:uuid().slice(0,8),l:'নতুন ঘর',t:'text',req:false});render();break;
 case'cDel':collectUnion();S.unionEdit.config.custom.splice(+b.dataset.i,1);render();break;
 case'xUp':case'xDown':{collectUnion();const fx=S.unionEdit.config.export,o=fx._order;const i=o.indexOf(b.dataset.k),j=A==='xUp'?i-1:i+1;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];fx.cols=o.filter(k=>fx.cols.includes(k));render();break}
 case'unionSave':{const u=collectUnion();if(!u.name)return toast('ইউনিয়নের নাম লিখুন','bad');if(!u.district)return toast('জেলা বাছাই করুন','bad');if(m.role==='admin'&&!u.client_id)return toast('ক্লায়েন্ট বাছাই করুন','bad');
  const cfg=JSON.parse(JSON.stringify(u.config));delete cfg.export._order;b.disabled=true;
  try{const r=await rpc('union_save',{p_token:SES.token,p:{id:u.id||'',client_id:u.client_id,name:u.name,upazila:u.upazila,district:u.district,wards:u.wards,config:cfg}});toast('সেভ হয়েছে। সংগ্রহকারীর ফোনে নতুন ফর্ম চলে যাবে। এখানেই আছেন, আরও বদলাতে পারেন।','good');S.client=u.client_id||S.client;if(r&&r.id)S.unionEdit.id=r.id;b.disabled=false;await sync(true);render()}catch(e){toast(errText(e),'bad');b.disabled=false}break}
 case'unionPreview':{const u=collectUnion();const saveV=S.view;modal(`<h3>তথ্য সংগ্রহকারী যা দেখবে</h3><div class="phone">${formHTML(Object.assign({},u),null,true)}</div><div class="row end"><button class="btn" data-act="closeModal">ঠিক আছে</button></div>`);S.view=saveV;break}
 case'userNew':modal(userForm({role:b.dataset.r,client_id:b.dataset.c||S.client||'',wards:[],unions:[],perms:b.dataset.r==='supervisor'?(b.dataset.head?{head:1,view:1,edit:1,delete:1,excel:1,word:1,workers:1,chart:1,settings:1}:{view:1,chart:1,excel:1,word:1,workers:1}):{editOwn:1,wardList:1}}));break;
 case'userEdit':modal(userForm(US(b.dataset.id)));break;
 case'userToggle':{const x=US(b.dataset.id);const go=async()=>{try{await rpc('user_set_active',{p_token:SES.token,p_id:x.id,p_active:!x.active});toast(x.active?'বন্ধ করা হয়েছে':'চালু করা হয়েছে','good');await sync(true)}catch(e){toast(errText(e),'bad')}};
  if(x.active)ask(x.name+'-এর অ্যাকাউন্ট বন্ধ করবেন?','বন্ধ করুন',go,'সে আর লগইন বা নতুন এন্ট্রি করতে পারবে না। ফোনে জমা থাকা এন্ট্রি নেট পেলে চলে আসবে।');else go();break}
 case'xlsx':doExport('xlsx',b.dataset.u);break;case'docx':doExport('docx',b.dataset.u);break;
 case'toB':$('#cv_b').value=CONV.toBijoy($('#cv_u').value);ls.set('kh_cvb',$('#cv_b').value);break;
 case'toU':$('#cv_u').value=CONV.toUni($('#cv_b').value);ls.set('kh_cvu',$('#cv_u').value);break;
 case'cpU':case'cpB':try{await navigator.clipboard.writeText($(A==='cpU'?'#cv_u':'#cv_b').value);toast('কপি হয়েছে','good')}catch(e){toast('কপি হয়নি, নিজে সিলেক্ট করে কপি করুন','bad')}break;
 }});
document.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target;
 if(f.id==='loginForm')doLogin();
 else if(f.id==='entryForm')submitEntry();
 else if(f.id==='userForm')saveUser();
 else if(f.id==='pwForm'){const n=val('pw_new');if(n!==val('pw_new2'))return $('#pw_err').textContent='দুইবার একই পাসওয়ার্ড দিন';
  try{await rpc('change_password',{p_token:SES.token,p_old:$('#pw_old').value,p_new:n});closeModal();toast('পাসওয়ার্ড বদলানো হয়েছে','good')}catch(e){$('#pw_err').textContent=errText(e)}}
 else if(f.id==='uqForm')saveUQ();
 else if(f.id==='credForm')saveCred();
 else if(f.id==='profForm'&&!f.dataset.ro)saveProfile();
 else if(f.id==='clientForm'){const p={id:val('cl_id'),name:val('cl_name'),phone:en(val('cl_phone')),email:val('cl_email'),note:val('cl_note')};if($('#cl_active'))p.active=$('#cl_active').checked;if(!p.name)return $('#cl_err').textContent='নাম লিখুন';
  try{let hd=null;if(!p.id&&val('cl_hlogin')){hd={role:'supervisor',name:val('cl_hname')||p.name+' (প্রধান)',login:val('cl_hlogin'),pw:val('cl_hpw'),phone:p.phone,unions:[],perms:{head:1,view:1,edit:1,delete:1,excel:1,word:1,workers:1,chart:1,settings:1}};if(!/^[a-z0-9._-]{3,}$/i.test(hd.login))return $('#cl_err').textContent='ইউজার আইডি ইংরেজি অক্ষর/সংখ্যায়, অন্তত ৩ অক্ষর';if((hd.pw||'').length<4)return $('#cl_err').textContent='প্রধানের পাসওয়ার্ড অন্তত ৪ অক্ষর'}
  const r=await rpc('client_save',{p_token:SES.token,p});if(hd){hd.client_id=r.id;try{await rpc('user_save',{p_token:SES.token,p:hd})}catch(e2){closeModal();toast('ক্লায়েন্ট সেভ হয়েছে কিন্তু প্রধান বানানো যায়নি: '+errText(e2),'bad');S.client=r.id;await sync(true);render();return}}
  closeModal();toast(hd?'ক্লায়েন্ট ও প্রধান তৈরি হয়েছে · আইডি '+hd.login.toLowerCase()+', পাসওয়ার্ড '+hd.pw:'সেভ হয়েছে','good');S.client=r.id;await sync(true);render()}catch(e){$('#cl_err').textContent=errText(e)}}});
document.addEventListener('input',ev=>{const t=ev.target;
 if(t.id==='delConfirm'){const y=$('#askYesBtn');if(y)y.disabled=t.value.trim()!==t.dataset.need}
 if(t.id==='f_owner'||t.id==='f_guardian'||t.id==='f_mother')suggest(t);
 if(t.id==='f_male'||t.id==='f_female'){$('#f_total').textContent=bn((+num(val('f_male'))||0)+(+num(val('f_female'))||0))}
 if(t.id==='f_holding'){const u=formUnion();const d=allEntries().find(x=>x.id!==val('f_id')&&x.union===u.id&&x.ward===+val('f_ward')&&en(x.holding)===en(t.value.trim()));$('#dupHint').textContent=d?'এই নম্বর আগে আছে: '+d.owner:''}
 if(t.id==='f_village'){$$('input[name="f_vpick"]').forEach(r=>r.checked=r.value===t.value.trim())}
 if(t.closest&&t.closest('.fld.bad'))t.closest('.fld.bad').classList.remove('bad');
 const keep=id=>{const n=$('#'+id);if(n){n.focus();const L=n.value.length;n.setSelectionRange(L,L)}};
 if(t.id==='wq'){S.wq=t.value;render();keep('wq')}
 if(t.id==='flt_q'){S.filter.q=t.value;S.page=0;render();keep('flt_q')}
 if(t.id==='flt_user'){S.userQ=t.value;render();keep('flt_user')}
 if(t.id==='uq_district'){const dl=$('#uq_ul');if(dl)dl.innerHTML=upzOf(t.value.trim()).map(x=>`<option value="${x}">`).join('')}
 if(t.id==='uq_name'&&!val('uq_id')){const k=(BOOT.unions||[]).find(x=>x.name===t.value.trim());if(k){$('#uq_district').value=k.district||'';$('#uq_upazila').value=k.upazila||'';$('#uq_wards').value=k.wards||9;const dl=$('#uq_ul');if(dl)dl.innerHTML=upzOf(k.district).map(x=>`<option value="${x}">`).join('')}}
 if(t.id==='cv_u')ls.set('kh_cvu',t.value);if(t.id==='cv_b')ls.set('kh_cvb',t.value)});
document.addEventListener('change',async ev=>{const t=ev.target;
 if(t.type==='radio'&&t.closest('#entryForm.stepmode')&&t.name!=='f_gtype'){const fl=t.closest('.fld');setTimeout(()=>{if(fl&&fl.classList.contains('cur')&&!$('#entryForm').classList.contains('laststep'))stepNext()},260)}
 if(t.name==='f_vpick'){$('#f_village').value=t.value;const fl=t.closest('.fld.bad');fl&&fl.classList.remove('bad')}
 if(t.type==='radio'&&t.closest('.fld.bad'))t.closest('.fld.bad').classList.remove('bad');
 if(t.id==='f_ward'&&!val('f_id')){S.ward=+t.value;S.formWard=+t.value;const keepOwner=val('f_owner');render();if($('#f_owner'))$('#f_owner').value=keepOwner}
 if(t.id&&t.id.startsWith('flt_')&&!['flt_q','flt_user'].includes(t.id)){if(t.id==='flt_role')S.userRole=t.value;else S.filter[t.id.slice(4)]=t.value;S.page=0;if(t.id==='flt_client'){S.filter.union='';S.filter.worker=''}if(t.id==='flt_union')S.filter.village='';render()}
 if(t.id==='xu'){S.xu=t.value;render()}
 if(t.id==='w_union'){S.unionId=t.value;ls.set('kh_cur_'+me().id,t.value);render()}
 if(t.id==='st_day'&&t.value){const [y,mo,d]=t.value.split('-').map(Number);const k=y+'-'+mo+'-'+d;const n=allEntries().filter(e=>e.by===me().id&&dayKey(e.at)===k).length;$('#st_res').innerHTML='<b>'+bn(n)+'টা</b> এন্ট্রি করেছেন এই তারিখে'}
 if((t.id==='pf_docCam'||t.id==='pf_docG')&&t.files[0]){try{const d=await resizePhoto(t.files[0],1100,0.6);PF_DOCS.push({n:val('pf_doctype'),d});$('#pf_docs').innerHTML=docsHTML(true);toast('ডকুমেন্ট যোগ হয়েছে। নিচে সাবমিট চাপুন','good')}catch(e){toast('ছবি নেওয়া যায়নি','bad')}}
 if((t.id==='pf_photo'||t.id==='pf_photoCam')&&t.files[0]){try{const d=await resizePhoto(t.files[0]);$('#pf_photoData').value=d;$('#pf_av').innerHTML=`<img src="${d}" alt="">`}catch(e){toast('ছবি নেওয়া যায়নি','bad')}}
 if(t.id==='us_client'&&false){const r=val('us_role');const us=BOOT.unions.filter(u=>u.client_id===t.value);if(r==='supervisor')$('#us_unions').innerHTML=us.map(u=>`<label class="chk"><input type="checkbox" data-uu="${u.id}"> ${esc(u.name)}</label>`).join('')||'<p class="muted small">এই ক্লায়েন্টের ইউনিয়ন নেই</p>';if(r==='worker'){$('#us_union').innerHTML=us.map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('');$('#us_wards').innerHTML=wardChecks(us[0],[])}}
 if(t.id==='us_client'){const r=val('us_role');if(r!=='admin'){const us=BOOT.unions.filter(u=>u.client_id===t.value);$('#us_unions').innerHTML=us.map(u=>`<label class="chk"><input type="checkbox" data-uu="${u.id}"> ${esc(u.name)}</label>`).join('')||'<p class="muted small">এই ক্লায়েন্টের ইউনিয়ন নেই</p>'}}
 if(t.id==='us_union'&&false){$('#us_wards').innerHTML=wardChecks(U(t.value),[])}
 if((t.id==='f_photo'||t.id==='f_photoG')&&t.files[0]){try{const d=await resizePhoto(t.files[0]);$('#f_photoData').value=d;const p=$('#f_photoPrev');p.src=d;p.hidden=false;toast('ছবি যোগ হয়েছে','good')}catch(e){toast('ছবি নেওয়া যায়নি','bad')}}});
document.addEventListener('focusout',()=>setTimeout(()=>{if(S.dirty&&S.view!=='entry'&&!$('#modal').classList.contains('open')){const a=document.activeElement;if(!(a&&a.closest&&a.closest('#app')&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()}},200));

if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
(async()=>{idb=await idbOpen();if(SES){await loadLocal();render();schedule();sync(true);ping();setInterval(ping,600000)}else render()})();

// ===== ফোনের ব্যাক বাটন =====
// যতক্ষণ অ্যাপের ভিতরে কোনো পাতা/অপশন খোলা থাকে, ইতিহাসে একটা চিহ্ন রাখা হয়। ব্যাক চাপলে এক ধাপ পেছনে যায়, অ্যাপ বন্ধ হয় না।
function pushNav(){}
let navArmed=false,ignorePop=0;
function defTab(){const t=tabList();return t[0]?t[0][0]:''}
function depth(){if(!SES||!BOOT||!me())return 0;let d=0;if(isOpen())d++;if(POP)d++;if(S.view==='entry')d++;if(S.unionEdit)d++;if(S.cw)d++;if(S.cu)d++;
 if(S.client&&me().role==='admin'&&S.tab==='clients')d++;if(me().role!=='worker'&&S.tab&&S.tab!==defTab())d++;return d}
let disarmT=0;
function syncNav(){const d=depth()>0;if(d&&!navArmed){try{history.pushState({kh:1},'');navArmed=true}catch(e){}}
 else if(!d&&navArmed&&!disarmT){disarmT=setTimeout(()=>{disarmT=0;if(depth()===0&&navArmed){navArmed=false;if(history.state&&history.state.kh){ignorePop++;history.back()}}},0)}}
function goBack(){if(POP){closePop();return}if(isOpen()){modalBack();return}
 if(S.view==='entry'){S.view='home';S.editId=null;S.dupOK='';S.flash=null;S.preH='';render();scrollTo(0,0);return}
 if(S.unionEdit){S.unionEdit=null;render();return}
 if(S.cw){S.cw=null;render();scrollTo(0,0);return}
 if(S.cu){S.cu=null;render();scrollTo(0,0);return}
 if(S.client&&me().role==='admin'&&S.tab==='clients'){S.client=null;render();scrollTo(0,0);return}
 if(me()&&me().role!=='worker'&&S.tab!==defTab()){S.tab=defTab();render();scrollTo(0,0);return}}
addEventListener('popstate',()=>{if(ignorePop>0){ignorePop--;return}navArmed=false;goBack();syncNav()});
document.addEventListener('keydown',ev=>{const t=ev.target;if((ev.key!=='Enter'&&ev.keyCode!==13)||!t||t.tagName!=='INPUT'||!t.closest('#entryForm'))return;if(['radio','checkbox','file','submit','button'].includes(t.type))return;
 ev.preventDefault();const f=[...document.querySelectorAll('#entryForm input:not([type=hidden]):not([type=file]):not([type=radio]):not([type=checkbox]),#entryForm textarea,#entryForm select')].filter(x=>x.offsetParent);const i=f.indexOf(t);
 if(t.closest('#entryForm.stepmode')){const cur=t.closest('.fld');if(f[i+1]&&cur&&cur.contains(f[i+1]))f[i+1].focus();else if($('#entryForm').classList.contains('laststep'))submitEntry();else stepNext();return}
 if(f[i+1])f[i+1].focus();else t.blur()});
}

