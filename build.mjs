import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
import path from 'node:path';
const preview=process.argv.includes('--preview');
const version='V109.4', root=preview?'preview':'public', marker='.wat-v71-generated';
const required=`
audio/Kinh_Nhat_Tung_Cu_Si_TK_Tang_Dinh.pdf
audio/Payutto_Buddhist_Dictionary_Pali_English_Khmer.pdf
audio/Wat_Khmer_Trigoda_Calendar_2027.pdf
audio/an-easy-introduction-to-pali.pdf
audio/dhammapada-kh.pdf
audio/gihipatipatti-sovann.pdf
audio/gihipatipatti.pdf
audio/kinh-namaskar-kh-en.pdf
audio/kinh-namaskar-long-chhun.pdf
audio/kinh-namaskar-tum-thavarin.pdf
audio/kinh-tung-phat-giao-nguyen-thuy.pdf
audio/pali-de-hoc.pdf
audio/thoa-soat-khiev-vuttha.pdf
audio/video-en.mp4
audio/video-km.mp4
audio/video-vi.mp4
`.trim().split(/\s+/);
function fileName(text, code) {
  let h = 2166136261, h2 = 5381;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = (Math.imul(h2, 33) + text.charCodeAt(i)) >>> 0;
  }
  return code.toLowerCase().slice(0, 2) + '-' + h.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0') + '.mp3';
}
// Basic format checks only. No network access or speech generation.
function hasFrame(b){
 let start=0;
 if(b.toString('ascii',0,3)==='ID3')start=10+b.subarray(6,10).reduce((a,n)=>128*a+(n&127),0);
 for(let i=start;i<Math.min(start+8192,b.length-4);i++){
  if(b[i]!==255||(b[i+1]&230)!==226)continue;
  const v=(b[i+1]>>3)&3,k=b[i+2]>>4,r=(b[i+2]>>2)&3;
  if(v===1||!k||k===15||r===3)continue;
  const kb=(v===3?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[k];
  const hz=[44100,48000,32000][r]/(v===3?1:v===2?2:4);
  const end=i+Math.floor((v===3?144000:72000)*kb/hz)+((b[i+2]>>1)&1);
  if(end<=b.length)return true;
 }
 return false;
}
function valid(f,b){
 if(f.endsWith('.mp3'))return b.length>500&&hasFrame(b);
 if(f.endsWith('.pdf'))return b.subarray(0,1024).includes('%PDF-')&&b.subarray(-4096).includes('%%EOF');
 return b.length>32&&b.subarray(0,64).includes('ftyp')&&b.includes('moov')&&b.includes('mdat');
}
const tmp=fs.mkdtempSync('.temple-'),local=f=>path.join(tmp,f);
const write=(f,data)=>fs.writeFileSync(local(f),data);
const read=f=>fs.readFileSync(local(f),'utf8');
try{
 const entries=execFileSync('unzip',['-Z1','temple.zip'],{encoding:'utf8'}).trim().split('\n');
 if(entries.some(f=>f.startsWith('/')||f.split('/').includes('..')||f.startsWith('audio/')))throw Error('Check temple.zip paths');
 execFileSync('unzip',['-oq','temple.zip','-d',tmp]);
 const artworks=["01-Ty-Chuot.webp", "02-Suu-Bo.webp", "03-Dan-Cop.webp", "04-Mao-Tho.webp", "05-Thin-Naga.webp", "06-Ty-Ran.webp", "07-Ngo-Ngua.webp", "08-Mui-De.webp", "09-Than-Khi.webp", "10-Dau-Ga.webp", "11-Tuat-Cho.webp", "12-Hoi-Heo.webp"];
 fs.mkdirSync(local('tranh'),{recursive:true});
 for(const f of artworks) write('tranh/'+f,execFileSync('unzip',['-p','tranh.zip',f],{maxBuffer:1024*1024}));
 fs.mkdirSync(local('thien'),{recursive:true});
 for(const name of ['calm','rain','waves','forest','birds']){
   const f=name+'.mp3',data=execFileSync('unzip',['-p','thien.zip',f],{maxBuffer:1024*1024});
   if(!valid(f,data))throw Error('Check thien.zip '+f);
   write('thien/'+f,data);
 }
 let html=read('index.html'),sw=read('sw.js');
 if(!html.includes("const APP_VER = 'V108'")||!sw.includes('voice-v108')||html.split('/*MEDIA71*/[]').length!==2)throw Error('Use the matching V108 temple.zip and build.mjs together');
 const media=[],audio=[],invalid=[];
 fs.mkdirSync(local('audio'),{recursive:true});
 const hasNotice=fs.existsSync('audio/thong-bao.txt');
 if(!hasNotice&&!preview)throw Error('Thiếu audio/thong-bao.txt. Giữ thư mục audio trong kho chùa. Để xem thử riêng, chạy node build.mjs --preview');
 const notice=hasNotice?fs.readFileSync('audio/thong-bao.txt','utf8'):'# Preview';
 if(preview)console.warn('XEM THỬ trong preview/ • Không dùng thư mục này để đăng');
 if(!notice.trim()||notice.includes('\uFFFD'))throw Error('Check audio/thong-bao.txt encoding or empty file');
 write('audio/thong-bao.txt',notice.replace(/^HẾT HẠN: 15\/1\/2027(?=\r?\nVI: Chúc Mừng Năm Mới 2027\s*$)/m,'HẾT HẠN: 7/1/2027'));
 console.log('Wat Khmer Trigoda '+version+' | Thông báo UTF-8 | '+(notice.match(/^\s*(VI|EN|KM):/gm)||[]).map(x=>x.trim()).join(' '));
 for(const e of fs.existsSync('audio')?fs.readdirSync('audio',{withFileTypes:true}):[]){
  const f=e.name,file='audio/'+f;
  if(!e.isFile()||!/^[-\w .()]+\.(mp3|mp4|pdf)$/i.test(f))continue;
  if(fs.statSync(file).size>25*1024*1024)throw Error('Over 25 MiB: '+file);
  if(!valid(f.toLowerCase(),fs.readFileSync(file))){invalid.push(file);continue}
  fs.copyFileSync(file,local(file));
  if(/\.mp3$/i.test(f))audio.push(f);else media.push(file);
 }
 const want={vi:new Set(),km:new Set(),en:new Set()},have=new Set(audio);
 for(const {c,t} of JSON.parse(read('voice-texts.json')))want[c].add(fileName(t,c));
 const missing={};
 for(const [lang,set] of Object.entries(want)){
  const gap=missing[lang]=[...set].filter(x=>!have.has(x));
  console.log('MP3',lang,set.size-gap.length+'/'+set.size,'| thiếu',gap.length,...gap.slice(0,3));
 }
 for(const ext of ['pdf','mp4']){
  const list=required.filter(f=>f.endsWith('.'+ext)),gap=missing[ext]=list.filter(f=>!media.includes(f));
  console.log(ext.toUpperCase(),list.length-gap.length+'/'+list.length,...gap);
 }
 console.log('MP3 tổng cộng',audio.length,'| Tệp không đạt kiểm tra sơ bộ',invalid.length,...invalid.slice(0,10));
 if(process.argv.includes('--report'))fs.writeFileSync('audit-v109.json',JSON.stringify({version,missing,invalid},null,2));
 write('audio/index.json',JSON.stringify({files:audio.sort()}));
 if(process.argv.includes('--strict') && (invalid.length||Object.values(missing).some(list=>list.length)))throw Error('Thiếu tài liệu hoặc có tệp lỗi. Xem --report');
 let calendar;
 for(const lang of ['vi','en','km']){
   const data=read('lich/le-chua-'+lang+'.ics').replace(/\r?\n[ \t]/g,'');
   const rows=data.split('BEGIN:VEVENT').slice(1).map(block=>{
     const get=k=>block.match(new RegExp('^'+k+':([^\\r\\n]+)','m'))?.[1];
     const uid=get('UID'),start=get('DTSTART;VALUE=DATE'),end=get('DTEND;VALUE=DATE');
     if(!uid||!get('SUMMARY')||!/^\d{8}$/.test(start)||!/^\d{8}$/.test(end)||end<=start)throw Error('Check calendar '+lang+' '+uid);
     return [uid,start,end]
   }).sort();
   if(!rows.length||new Set(rows.map(r=>r[0])).size!==rows.length||calendar&&calendar!==JSON.stringify(rows))throw Error('Check calendar dates and IDs '+lang);
   calendar=JSON.stringify(rows);
   console.log('Lịch',lang,rows.length);
 }
 const extra=f=>({"shared.css": ".w109{color:#422a20;background:#fffcf3;border:1px solid #daba77;border-radius:16px;overflow-wrap:anywhere;padding:15px;margin:10px 0;line-height:1.7;text-align:left}\n.w109 small{color:#825617;font-size:.92em;font-weight:700}\n.w109 h3{font-size:1.18em;line-height:1.65;color:#751c29;margin:4px 0}\n.w109 .wbody109 p{white-space:pre-wrap;margin:.4em 0;font-size:1em;line-height:1.8;color:inherit}\n.w109 .wbody109[hidden]{display:none!important}\n.wpics109{display:grid;grid-template-columns:1fr 1fr;gap:6px}\n.wpics109 img{display:block;width:100%;max-height:430px;border-radius:9px;object-fit:contain;background:#ede1cd}\n.w109 .wlink109,#posts109 button,#events109 button{display:block;max-width:100%;font:inherit;font-weight:bold;line-height:1.55;cursor:pointer;background:#f9edcf;color:#68192a;border-radius:10px;border:1px solid #daba77;padding:9px 14px;margin:8px 0 0;min-height:44px;text-decoration:none}\n#tab-home>#posts109{order:3;grid-column:1/-1;min-width:0}\n#posts109:empty,#events109:empty{display:none!important}\nhtml[data-mode=night] .w109{background:#30251e;color:#fff3de}\nhtml[data-mode=night] .w109 :is(h3,small){color:#ffd993}\n", "shared.js": "function el(tag,parent,value,cls){\n const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls\n if(parent)parent.append(e);return e\n}\nfunction pick(v,l){return v[l]||v.km||v.vi||v.en}\nfunction date109(s,lang){\n if(!s)return ''\n const [y,m,d]=s.slice(0,10).split('-')\n return (lang==='en'?m+'/'+d:d+'/'+m)+'/'+y\n}\nfunction card109(root,p,l,mini=false){\n const t=(km,vi,en)=>({km,vi,en})[l]||vi,txt=pick(p.langs,l)\n const a=el('article',root,undefined,'w109')\n const key={notice:t('សេចក្ដីជូនដំណឹង','Thông báo','Announcement'),event:t('កម្មវិធីបុណ្យ','Lịch lễ','Event'),dhamma:t('ធម៌','Pháp thoại','Dhamma'),gallery:t('សកម្មភាព','Sinh hoạt','Activities')}\n el('small',a,(p.pinned?'◆  ':'')+key[p.kind]+'   ·   '+date109(p.event||p.start,l))\n const h=el('h3',a,txt.title);h.lang=p.langs[l]?l:Object.keys(p.langs)[0]\n const body=el('div',a,undefined,'wbody109')\n if(txt.body)el('p',body,txt.body).lang=h.lang\n const images=p.files.filter(x=>!x.pdf)\n if(images.length){\n const grid=el('div',body,undefined,'wpics109')\n if(images.length===1)grid.style.gridTemplateColumns='1fr'\n images.forEach((x,i)=>{\n const link=el('a',grid);link.href=x.url||'/api109/file/'+x.id;link.target='_blank';link.rel='noopener noreferrer'\n const img=el('img',link);img.loading='lazy';img.src=link.href;img.alt=txt.title+' '+(i+1)\n })\n }\n function link109(url,text){const u=el('a',body,text,'wlink109');u.href=url;u.target='_blank';u.rel='noopener noreferrer'}\n for(const x of p.files.filter(x=>x.pdf))link109(x.url||'/api109/file/'+x.id,'PDF · '+x.name)\n if(p.link&&/^https:\\/\\//i.test(p.link))link109(p.link,t('បើកតំណ','Mở liên kết','Open link')+' ↗ '+new URL(p.link).hostname)\n if(mini||txt.body.length>380){\n const b=el('button',a,'','wlink109');b.type='button';a.insertBefore(b,body)\n const toggle=open=>{b.textContent=open?t('បង្រួម','Thu gọn','Show less'):t('អានបន្ត','Xem bài','Read post');b.setAttribute('aria-expanded',String(open));body.hidden=!open}\n b.onclick=()=>toggle(body.hidden);toggle(false)\n }\n return a\n}\n", "feed.js": "const home=document.getElementById('tab-home'),cal=document.getElementById('tab-calendar')\nconst page=el('section',home,undefined,'');page.id='posts109'\nconst agenda=el('section',null);agenda.id='events109';cal.prepend(agenda)\nconst lang=()=>document.documentElement.lang||'vi'\nlet stories=[],events=[],more=false,later=false,seen=false,busy=false,last=0\nfunction render(){\n const l=lang(),t=(km,vi,en)=>({km,vi,en})[l]||vi\n const list=(root,items,title,has,ev)=>{\n root.replaceChildren()\n if(!items.length)return\n el('h3',root,title)\n items.forEach((v,i)=>card109(root,v,l,ev||i>0))\n if(has){const b=el('button',root,t('បង្ហាញបន្ថែម','Xem thêm','Show more'));b.type='button';b.onclick=async()=>{\n b.disabled=true;try{const x=await request(ev,items.length);const ids=new Set(items.map(a=>a.id));items.push(...x.items.filter(a=>!ids.has(a.id)));if(ev)later=x.more;else more=x.more;render()}catch{b.disabled=false;b.textContent=t('ព្យាយាមម្ដងទៀត','Thử lại','Retry')}}}\n }\n list(page,stories,t('ព័ត៌មានពីវត្ត','Tin từ chùa','Temple news'),more,false)\n list(agenda,events,t('កម្មវិធីបុណ្យខាងមុខ','Lễ sắp tới tại chùa','Upcoming temple events'),later,true)\n}\nasync function request(ev,n=0){\n const r=await fetch('/api109/posts?events='+Number(ev)+'&offset='+n,{cache:'no-store'})\n if(!r.ok)throw Error();const x=await r.json();if(!Array.isArray(x.items))throw Error();return x\n}\nfunction source109(){\n const tag=new URLSearchParams(location.search).get('ref')\n if(['facebook','google','youtube','zalo','telegram','qr'].includes(tag))return tag\n if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return 'app'\n if(!document.referrer)return 'unknown'\n try{\n const u=new URL(document.referrer);if(u.origin===location.origin)return 'unknown'\n const h=u.hostname.toLowerCase()\n for(const [name,domains] of Object.entries({facebook:['facebook.com','fb.com','messenger.com'],google:['google.com','google.com.vn','google.com.kh','google.ca'],youtube:['youtube.com','youtu.be'],telegram:['t.me','telegram.org'],zalo:['zalo.me','zalo.vn']})){\n if(domains.some(d=>h===d||h.endsWith('.'+d)))return name\n }\n return 'other'\n }catch{return 'unknown'}\n}\nasync function refresh(force=false){\n if(document.hidden||busy||(!force&&Date.now()-last<45000))return\n if(!seen){seen=true;fetch('/api109/open',{method:'POST',headers:{'X-Temple':'109','X-Channel':source109()},referrerPolicy:'same-origin',credentials:'omit'}).catch(()=>{})}\n busy=true\n try{\n const [a,b]=await Promise.all([request(false),request(true)])\n last=Date.now()\n const changed=JSON.stringify([a.items,b.items])!==JSON.stringify([stories.slice(0,6),events.slice(0,20)])\n if(changed||force){stories=a.items;more=a.more;events=b.items;later=b.more;render()}\n }catch{}finally{busy=false}\n}\nnew MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})\ndocument.addEventListener('visibilitychange',()=>refresh(!document.hidden))\naddEventListener('online',()=>refresh(true))\nsetInterval(()=>{if(!home.classList.contains('hidden')||!cal.classList.contains('hidden'))refresh()},120000)\nrefresh()\n"})[f];
 function change(from,to){
  if(html.split(from).length!==2)throw Error('Calendar template mismatch '+from);
  html=html.replace(from,()=>to)
 }
 const start='<details class="lib-acc" id="sakaraj-acc"'
 change(start,`<details class="lib-acc" id="announcements-2027" style="scroll-margin-top:110px;margin:1rem 0">
 <summary id="year27-title">Thông báo năm 2027</summary>
 <article id="year27-post" style="padding:.75rem 1rem;line-height:1.75;overflow-wrap:anywhere"></article>
 </details>
 `+start)
 change("var h='<div style=\"border:1.5px solid var(--gold);border-radius:12px;padding:.6rem .9rem;margin-bottom:.9rem;background:#fffdf6\"><div style=\"font-weight:800;color:var(--burgundy);font-size:1.1rem\">",`document.getElementById('year27-title').textContent={vi:'Thông báo năm 2027',en:'2027 Announcements',km:'សេចក្ដីជូនដំណឹង ឆ្នាំ២០២៧'}[l];
 document.getElementById('year27-post').innerHTML='<div><div role="heading" aria-level="3" style="font-weight:800;color:var(--burgundy);font-size:1.1rem">`)
 change("h+=D[l].map","var h=D[l].map")
 change("key==='ny'?'#sangkran-acc'","key==='ny'?'#announcements-2027'")
 change("'Lịch vào niên · Tết Khmer','Khmer New Year','មហាសង្ក្រាន្ត'","'Tết Khmer 2027','Khmer New Year 2027','បុណ្យចូលឆ្នាំខ្មែរ ២០២៧'")
 change("+(e[0]==='2027-01-09'&&",`+(e[0]==='2027-04-14'?'<button type="button" class="btn btn-ivory btn-sm" data-x="newyear27">'+({vi:'Xem chi tiết Tết Khmer 2027',en:'Khmer New Year 2027 details',km:'មើលព័ត៌មានលម្អិតអំពីបុណ្យចូលឆ្នាំខ្មែរ ២០២៧'})[k]+'</button>':'')+(e[0]==='2027-01-09'&&`)
 change("if(b.dataset.d)return jumpToCalendarDate(b.dataset.d);",`if(b.dataset.x==='newyear27'){switchTab('calendar');setTimeout(function(){var a=document.getElementById('announcements-2027');a.open=true;a.scrollIntoView({block:'start'})},300);return}
 if(b.dataset.d)return jumpToCalendarDate(b.dataset.d);`)
 // V109.4: shared memorial, separate daily entries retained in the grid.
 change('Xem đủ {n} ngày lễ','Xem tất cả sự kiện')
 change('Show all {n} ceremonies','View all events')
 change('មើលបុណ្យទាំង {n}','មើលព្រឹត្តិការណ៍ទាំងអស់')
 change('Lễ Giỗ 1 năm Cố Hòa Thượng Rakkhitadhammo Cong Sophan','Lễ Giỗ Lần Thứ Nhất – Cố Đại Lão Hòa Thượng Rakkhitadhammo Cong Sophan')
 change('function btns(){return F.map','function btns(locale){return F.map')
 change(')[lang()][f[2]]',')[locale||lang()][f[2]]')
 const oldInv=html.slice(html.indexOf('window.__upcInv=function'),html.indexOf('function render(){var el=document.getElementById(\'upc-card\')'))
 change(oldInv,`window.__upcInv=function(k){
 var t=T[k],z={vi:'Giờ Los Angeles',en:'Los Angeles time',km:'ម៉ោងនៅ Los Angeles'}[k];
 return '<div class="mem-times"><strong>'+z+'</strong><br>'+t.d.join('<br>')+'</div><div class="mem-links" aria-label="'+t.i+'">'+btns(k)+'</div>'
 };
 `)
 const poll=html.slice(html.indexOf('function evLinks(){'),html.indexOf('setInterval(evLinks,800)')+24)
 change(poll,"render();document.addEventListener('templeLanguage',render);")
 change("+'<"+"/b><span>'+e[2][k][1]+'</span>'+","+'</b>'+(e[0]==='2027-01-09'?'':'<span>'+e[2][k][1]+'</span>')+")
 const prior=html.match(/&&window\.__upcInv.*?I\.b\+'<\/div>'/)[0]
 change(prior,`&&window.__upcInv?'<div class="fst-i">'+window.__upcInv(k)+'</div>'`)
 change('function evIsUp(ev) { return !evPast',`function evIsUp(ev) { return ev.date!=='2027-01-10' && !evPast`)
 change('past = TEMPLE_EVENTS_2027.filter(e => evPast',`past = TEMPLE_EVENTS_2027.filter(e => e.date!=='2027-01-10' && evPast`)
 change('const row = (ev, extra) => `',`const row = (ev, extra) => ev.date==='2027-01-09' ?
 '<details class="mem-event"><summary>09–10/01 · <span class="o-vi">Lễ Giỗ Lần Thứ Nhất – Cố Đại Lão Hòa Thượng Rakkhitadhammo Cong Sophan</span><span class="o-en">First Anniversary Memorial for the late Most Venerable Rakkhitadhammo Cong Sophan</span><span class="o-km">បុណ្យទក្ខិណានុប្បទានខួប ១ ឆ្នាំ របស់ព្រះតេជព្រះគុណ រក្ខិតធម្មោ គង់ សូផាន</span></summary>'+
 ['vi','en','km'].map(k=>'<div class="o-'+k+'">'+window.__upcInv(k)+'</div>').join('')+'</details>' : \``)
 change('<summary id="year27-title">Thông báo năm 2027</summary>','<summary>📢 <span id="year27-title">Thông báo năm 2027</span></summary>')
 change('#ux-top{position:fixed;right:14px;bottom:18px;z-index:60;width:52px;height:52px;',`
 #ev-acc>summary,#announcements-2027>summary{justify-content:flex-start;gap:.35em;text-align:left}
 #ev-acc>summary::after,#announcements-2027>summary::after{margin-left:auto}
 .mem-event{border:1px solid var(--gold);border-left:4px solid var(--burgundy);padding:.6rem;border-radius:12px;margin:.35rem 0}
 .mem-event>summary{font-weight:700;cursor:pointer;text-align:left;line-height:1.5}
 .mem-times{margin:.35rem 0;line-height:1.6;font-weight:500}
 .mem-links{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.4rem}
 #ux-top{position:fixed;right:7px;bottom:18px;z-index:60;width:44px;height:44px;padding:0;font-size:20px!important;`)
 html=html.replaceAll('V108','V109.4');
 const end=html.lastIndexOf('</body>');
 if(end<0||!sw.includes('const path = url.pathname.slice(scope.length);'))throw Error('Unexpected template');
 sw=sw.replaceAll('voice-v108','voice-v109-4').replace('const path = url.pathname.slice(scope.length);',"$&\n  if(path.startsWith('api109/'))return;");
 write('sw.js',sw);
 html=html.slice(0,end)+'<style>'+extra('shared.css')+'</style><script>(()=>{\n'+extra('shared.js')+'\n'+extra('feed.js')+'\n})();</script>'+html.slice(end);
 const built=html.replace('/*MEDIA71*/[]',JSON.stringify(media.sort()));
 write('index.html',built);
 for(const [,attrs,source] of built.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!attrs.includes('application/json'))new Script(source);
 new Script(sw);new Script(read('nhat.js'));
 const shell=sw.match(/const SHELL = (\[[^;]*\])/)[1];
 const needed=[...shell.matchAll(/["']\.\/([^"']*)["']/g)].map(m=>m[1].split('?')[0]||'index.html');
 needed.push(...JSON.parse(read('manifest.json')).icons.map(i=>i.src));
 for(const [,s] of html.matchAll(/(?:data-full|src)="([\w./-]+\.(?:webp|jpg|png))(?:\?[^"]*)?"/g))needed.push(s);
 for(const name of needed)if(!fs.existsSync(local(name)))throw Error('Missing web asset '+name);
 write(marker,'Generated by build.mjs V109');
 write('.assetsignore','voice-texts.json\n'+marker+'\n');
 const all=fs.readdirSync(tmp,{recursive:true,withFileTypes:true}).filter(e=>e.isFile());
 let images=0;
 for(const e of all){
  const file=path.join(e.parentPath||e.path,e.name);
  if(fs.statSync(file).size>25*1024*1024)throw Error('Over 25 MiB: '+file);
  if(!/\.(webp|png|jpe?g)$/i.test(e.name))continue;
  const b=fs.readFileSync(file);
  if(!(b.toString('ascii',8,12)==='WEBP'||b.toString('hex',0,3)==='ffd8ff'||b.toString('hex',0,4)==='89504e47'))throw Error('Image header: '+file);
  images++;
 }
 console.log('Ảnh đã kiểm tra phần đầu tệp',images,'| lỗi 0 | Tổng số tệp',all.length);
 if(all.length>20000)throw Error('Too many static files');
 if(process.argv.includes('--check'))console.log('Check only. No changes to public.');
 else{
  if(fs.existsSync(root)&&!fs.existsSync(root+'/'+marker))throw Error('Existing public directory is not generated');
  const backup=tmp+'-prev';
  if(fs.existsSync(root))fs.renameSync(root,backup);
  try{fs.renameSync(tmp,root)}catch(e){if(fs.existsSync(backup))fs.renameSync(backup,root);throw e}
  if(fs.existsSync(backup))fs.rmSync(backup,{recursive:true});
 }
}finally{fs.rmSync(tmp,{force:true,recursive:true})}
