import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Script} from 'node:vm';
import path from 'node:path';
const preview=process.argv.includes('--preview');
const version='V109', root=preview?'preview':'public', marker='.wat-v71-generated';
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
 write('audio/thong-bao.txt',notice);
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
 const extra=f=>fs.readFileSync('v109/'+f,'utf8');
 html=html.replaceAll('V108','V109');
 const end=html.lastIndexOf('</body>');
 if(end<0||!sw.includes('const path = url.pathname.slice(scope.length);'))throw Error('Unexpected template');
 sw=sw.replaceAll('voice-v108','voice-v109').replace('const path = url.pathname.slice(scope.length);',"$&\n  if(path.startsWith('api109/'))return;");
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
