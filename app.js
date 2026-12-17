const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const categories=["Funny & Comedy","Trending & Viral","Facts & Knowledge","Technology & AI","Entertainment","What's Happening"];
let drafts=[],savedResearch=[],ytApiKey="";
try{drafts=JSON.parse(localStorage.getItem("ztopicDrafts")||"[]");if(!Array.isArray(drafts))drafts=[];}catch(e){drafts=[];}
try{savedResearch=JSON.parse(localStorage.getItem("ztopicResearch")||"[]");if(!Array.isArray(savedResearch))savedResearch=[];}catch(e){savedResearch=[];}
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmtNum=n=>new Intl.NumberFormat("en-US",{notation:n>=1000000?"compact":"standard",maximumFractionDigits:1}).format(Number(n)||0);
function saveAll(){localStorage.setItem("ztopicDrafts",JSON.stringify(drafts));localStorage.setItem("ztopicResearch",JSON.stringify(savedResearch));renderStats();}
function renderStats(){const pending=drafts.filter(d=>d.status==="Menunggu review").length;$("#statResearch").textContent=savedResearch.length;$("#statIdeas").textContent=drafts.length;$("#statPending").textContent=pending;$("#pendingCount").textContent=pending;$("#researchCount").textContent=savedResearch.length;$("#pendingCount").hidden=pending===0;$("#researchCount").hidden=savedResearch.length===0;}
function nav(v){$$(".view").forEach(x=>x.classList.toggle("show",x.id===v));$$(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===v));$("#pageTitle").textContent=({dashboard:"Overview",research:"Viral Research",niche:"Niche Research",hooks:"Hook Analyzer",ideas:"Content Builder",approval:"Approval Queue",studio:"Video Studio"})[v]||v;if(v==="approval")renderApproval();if(v==="studio")fillVideoDrafts();if(v==="niche")runNiche();}
$$(".nav").forEach(b=>b.onclick=()=>nav(b.dataset.view));$$("[data-go]").forEach(b=>b.onclick=()=>nav(b.dataset.go));
$("#today").textContent=new Intl.DateTimeFormat("id-ID",{dateStyle:"medium"}).format(new Date());

$("#toggleApiHelp").onclick=()=>{$("#apiHelp").hidden=!$("#apiHelp").hidden;};
$("#ytKey").addEventListener("input",e=>{ytApiKey=e.target.value.trim();});
function setResearchStatus(msg){$("#researchStatus").textContent=msg;}
async function searchYouTube(){
 const q=$("#researchQuery").value.trim(),key=ytApiKey,region=$("#researchRegion").value,order=$("#researchOrder").value,period=Number($("#researchPeriod").value);
 if(!q){setResearchStatus("Masukkan keyword terlebih dahulu.");return;}
 const button=$("#searchYouTube");button.disabled=true;setResearchStatus(key?"Menghubungi YouTube Data API…":"Mencari melalui indeks publik tanpa API key…");$("#researchResults").innerHTML='<div class="empty-state">Sedang mencari video publik…</div>';
 try{
  let videos=[];
  if(key){
   const params=new URLSearchParams({part:"snippet",q:q,type:"video",maxResults:"20",order:order,regionCode:region,safeSearch:"moderate",key:key});
   if(period>0)params.set("publishedAfter",new Date(Date.now()-period*86400000).toISOString());
   const response=await fetch("https://www.googleapis.com/youtube/v3/search?"+params.toString());
   const data=await response.json();if(!response.ok)throw new Error(data.error?.message||"Permintaan YouTube API gagal.");
   const ids=(data.items||[]).map(x=>x.id?.videoId).filter(Boolean);
   if(ids.length){
    const statsParams=new URLSearchParams({part:"snippet,statistics,contentDetails",id:ids.join(","),key:key});
    const statRes=await fetch("https://www.googleapis.com/youtube/v3/videos?"+statsParams.toString());const statData=await statRes.json();if(!statRes.ok)throw new Error(statData.error?.message||"Gagal mengambil statistik video.");
    videos=(statData.items||[]).map(v=>({id:v.id,title:v.snippet?.title||"Untitled",channel:v.snippet?.channelTitle||"",published:v.snippet?.publishedAt||"",description:v.snippet?.description||"",views:Number(v.statistics?.viewCount||0),likes:Number(v.statistics?.likeCount||0),comments:Number(v.statistics?.commentCount||0),thumb:v.snippet?.thumbnails?.medium?.url||v.snippet?.thumbnails?.default?.url||"",url:"https://www.youtube.com/watch?v="+v.id,region,query:q,source:"YouTube Data API"}));
   }
  }else{
   const instances=["https://inv.nadeko.net","https://inv.tux.pizza","https://invidious.nerdvpn.de"];
   let lastError=null,items=[];
   for(const base of instances){
    try{const u=new URL(base+"/api/v1/search");u.searchParams.set("q",q);u.searchParams.set("type","video");u.searchParams.set("sort_by",order==="date"?"published":order==="viewCount"?"views":"relevance");const r=await fetch(u.toString(),{headers:{Accept:"application/json"}});if(!r.ok)throw new Error("HTTP "+r.status);const data=await r.json();if(!Array.isArray(data))throw new Error("Format hasil tidak dikenali");items=data;break;}catch(err){lastError=err;}
   }
   if(!items.length&&lastError)throw new Error("Indeks publik sedang tidak tersedia. Coba lagi nanti atau gunakan API key resmi (opsional).");
   const cutoff=period>0?Date.now()-period*86400000:0;
   videos=items.filter(v=>v.type==="video"&&(!cutoff||!v.published||Number(v.published)*1000>=cutoff)).slice(0,20).map(v=>({id:v.videoId,title:v.title||"Untitled",channel:v.author||"",published:v.published?new Date(Number(v.published)*1000).toISOString():"",description:v.description||"",views:Number(v.viewCount||0),likes:0,comments:0,thumb:v.videoThumbnails?.find(t=>t.quality==="medium")?.url||v.videoThumbnails?.[0]?.url||"",url:"https://www.youtube.com/watch?v="+v.videoId,region,query:q,source:"Indeks publik Invidious"}));
  }
  if(!videos.length){$("#researchResults").innerHTML='<div class="empty-state">Tidak ada video yang cocok. Coba keyword atau rentang waktu lain.</div>';$("#resultMeta").textContent="0 hasil";setResearchStatus("Pencarian selesai.");return;}
  if(order==="viewCount")videos.sort((a,b)=>b.views-a.views);else if(order==="date")videos.sort((a,b)=>new Date(b.published||0)-new Date(a.published||0));
  renderResearchResults(videos);$("#resultMeta").textContent=videos.length+" video · "+region+" · "+orderLabel(order);setResearchStatus(key?"Selesai. Statistik dari YouTube Data API.":"Selesai. Hasil dari indeks publik; like dan komentar tidak disediakan oleh mode tanpa API key.");
 }catch(e){$("#researchResults").innerHTML='<div class="error-box"><b>Riset gagal</b><p>'+esc(e.message)+'</p><span>Periksa koneksi. Mode tanpa API key bergantung pada ketersediaan server indeks publik.</span></div>';setResearchStatus("Tidak berhasil mengambil data.");}
 finally{button.disabled=false;}
}

function loadGoogleTrends(){
 const keyword=$("#trendKeyword").value.trim(),geo=$("#trendGeo").value,period=$("#trendPeriod").value;
 if(!keyword){$("#trendStatus").textContent="Masukkan kata kunci terlebih dahulu.";return;}
 const req={comparisonItem:[{keyword,geo,time:period}],category:0,property:""};
 const eq=new URLSearchParams({q:keyword,geo,date:period}).toString();
 const params=new URLSearchParams({req:JSON.stringify(req),tz:"420",eq});
 $("#googleTrendsFrame").src="https://trends.google.com/trends/embed/explore/TIMESERIES?"+params.toString();
 $("#trendStatus").textContent="Memuat grafik Google Trends untuk "+keyword+"…";
}
$("#loadGoogleTrends")?.addEventListener("click",loadGoogleTrends);
$("#trendKeyword")?.addEventListener("keydown",e=>{if(e.key==="Enter")loadGoogleTrends();});
$("#googleTrendsFrame")?.addEventListener("load",()=>{$("#trendStatus").textContent="Permintaan grafik selesai. Jika area kosong, gunakan panduan resmi Google Trends di bawah.";});
function saveManualTrend(title,source,market,url,metric,notes){
 const item={id:"manual-"+Date.now(),title,channel:source,region:market,views:0,likes:0,comments:0,url,published:new Date().toISOString(),description:[metric,notes].filter(Boolean).join("\\n"),manual:true,metric,notes};
 savedResearch.unshift(item);savedResearch=savedResearch.slice(0,100);saveAll();renderSavedResearch();
}
$("#saveTrendReference")?.addEventListener("click",()=>{
 const title=$("#trendKeyword").value.trim();if(!title){$("#trendStatus").textContent="Masukkan kata kunci terlebih dahulu.";return;}
 const geo=$("#trendGeo").value||"Worldwide",period=$("#trendPeriod").value;
 const url="https://trends.google.com/trends/explore?"+new URLSearchParams({q:title,geo,date:period});
 saveManualTrend(title,"Google Trends",geo,url,"","Periode: "+period);
 $("#trendStatus").textContent="Topik Google Trends tersimpan di referensi riset.";
});
function saveManualResearch(){
 const title=$("#manualTitle").value.trim(),url=$("#manualUrl").value.trim(),source=$("#manualSource").value,market=$("#manualMarket").value,metric=$("#manualMetric").value.trim(),notes=$("#manualNotes").value.trim();
 if(!title){$("#manualStatus").textContent="Isi topik atau judul terlebih dahulu.";return;}
 if(url&&!/^https:\/\//i.test(url)){ $("#manualStatus").textContent="URL harus diawali https://";return; }
 saveManualTrend(title,source,market,url||"https://",metric,notes);
 $("#manualTitle").value="";$("#manualUrl").value="";$("#manualMetric").value="";$("#manualNotes").value="";
 $("#manualStatus").textContent="Referensi tersimpan di perangkat ini. Kamu bisa mengubahnya menjadi konten dari daftar tersimpan.";
}
$("#saveManualResearch")?.addEventListener("click",saveManualResearch);
function orderLabel(o){return o==="viewCount"?"views terbanyak":o==="date"?"terbaru":"relevansi";}
function renderResearchResults(videos){
 $("#researchResults").innerHTML=videos.map(v=>'<article class="video-result"><a class="thumb" href="'+v.url+'" target="_blank" rel="noopener"><img src="'+esc(v.thumb)+'" alt=""></a><div class="video-info"><span class="source-label">YOUTUBE · '+esc(v.region)+' · '+new Date(v.published).toLocaleDateString("id-ID")+'</span><h3><a href="'+v.url+'" target="_blank" rel="noopener">'+esc(v.title)+'</a></h3><p class="muted">'+esc(v.channel)+'</p><div class="metrics"><span>▶ '+fmtNum(v.views)+' views</span><span>♥ '+fmtNum(v.likes)+' likes</span><span>▤ '+fmtNum(v.comments)+' comments</span></div><div class="result-actions"><button class="secondary" data-save-video="'+esc(v.id)+'">Simpan riset</button><button class="text-btn" data-use-video="'+esc(v.id)+'">Buat konten ↗</button><button class="text-btn" data-hook-video="'+esc(v.id)+'">Analisis hook ↗</button></div></div></article>').join("");
 videos.forEach(v=>{const save=$('[data-save-video="'+v.id+'"]');if(save)save.onclick=()=>saveResearch(v);const use=$('[data-use-video="'+v.id+'"]');if(use)use.onclick=()=>useVideoAsIdea(v);const hook=$('[data-hook-video="'+v.id+'"]');if(hook)hook.onclick=()=>{$("#hookInput").value=v.title+"\n\n"+v.description.slice(0,1000);nav("hooks");};});
}
function useVideoAsIdea(v){$("#ideaCategory").value="Trending & Viral";$("#ideaTopic").value=v.title;$("#ideaReference").value=v.url;nav("ideas");}
function saveResearch(v){if(savedResearch.some(x=>x.id===v.id)){setResearchStatus("Video ini sudah tersimpan.");return;}savedResearch.unshift(v);savedResearch=savedResearch.slice(0,100);saveAll();renderSavedResearch();setResearchStatus("Referensi riset tersimpan di perangkat ini.");}
function renderSavedResearch(){const host=$("#savedResearchList");if(!host)return;host.innerHTML=savedResearch.length?savedResearch.map(v=>'<article class="video-result"><div class="video-info"><span class="source-label">'+(v.manual?'CATATAN RISET · ':'SAVED YOUTUBE REFERENCE · ')+esc(v.region||"")+'</span><h3>'+(v.url&&v.url!=="https://"?'<a href="'+esc(v.url)+'" target="_blank" rel="noopener">'+esc(v.title)+'</a>':esc(v.title))+'</h3><p class="muted">'+esc(v.channel||"")+(v.manual?(v.metric?' · '+esc(v.metric):''):( ' · '+fmtNum(v.views)+' views'))+'</p>'+(v.notes?'<p>'+esc(v.notes)+'</p>':'')+'<div class="result-actions"><button class="secondary" data-saved-use="'+esc(v.id)+'">Buat konten dari referensi</button><button class="text-btn" data-saved-remove="'+esc(v.id)+'">Hapus</button></div></div></article>').join(""):'<div class="empty-state">Belum ada referensi tersimpan.</div>';$$("#savedResearchList [data-saved-use]").forEach(b=>b.onclick=()=>{const v=savedResearch.find(x=>String(x.id)===b.dataset.savedUse);if(v)useVideoAsIdea(v);});$$("#savedResearchList [data-saved-remove]").forEach(b=>b.onclick=()=>{savedResearch=savedResearch.filter(x=>String(x.id)!==b.dataset.savedRemove);saveAll();renderSavedResearch();});}
$("#searchYouTube").onclick=searchYouTube;

const nicheData=[
 {name:"Funny & Comedy",demand:5,competition:5,money:3,ease:5,angle:"Relatable POV, sketsa singkat, meme orisinal, situasi sehari-hari.",formats:"POV, skit, reaction original, recurring characters",risk:"Humor perlu adaptasi budaya; hindari meme/klip berhak cipta."},
 {name:"Trending & Viral",demand:5,competition:5,money:3,ease:3,angle:"Jelaskan fenomena yang sedang dibicarakan dan alasan orang tertarik.",formats:"Trend explainer, quick context, commentary",risk:"Cepat basi; verifikasi konteks dan jangan mengejar tren berisiko."},
 {name:"Facts & Knowledge",demand:4,competition:4,money:4,ease:3,angle:"Fakta terverifikasi dengan visual penjelas yang mudah dipahami.",formats:"3 facts, myth vs fact, mini explainer",risk:"Butuh sumber tepercaya dan pemeriksaan fakta."},
 {name:"Technology & AI",demand:4,competition:4,money:5,ease:4,angle:"Tools AI, tutorial singkat, perbandingan, dan eksperimen nyata.",formats:"Tool demo, before/after, tutorial, comparison",risk:"Produk cepat berubah; klaim dan harga harus diperbarui."},
 {name:"Entertainment",demand:5,competition:5,money:3,ease:3,angle:"Komentar budaya pop, trivia produksi, dan teori berbasis sumber.",formats:"Trivia, commentary, review, explainers",risk:"Hak cipta klip, musik, karakter, dan spoiler."},
 {name:"What's Happening",demand:4,competition:4,money:3,ease:2,angle:"Ringkasan peristiwa dunia yang relevan dengan konteks.",formats:"News brief, explainers, timeline",risk:"Perlu sumber ganda, tanggal, konteks, dan kehati-hatian."}
];
function runNiche(){
 const goal=$("#nicheGoal")?.value||"balanced";
 const weight={balanced:[.3,.2,.25,.25],growth:[.4,.25,.15,.2],money:[.2,.15,.45,.2],easy:[.2,.15,.15,.5]}[goal];
 const rows=nicheData.map(n=>{const opp=Math.round((n.demand*weight[0]+(6-n.competition)*weight[1]+n.money*weight[2]+n.ease*weight[3])/5*100);return {...n,opp};}).sort((a,b)=>b.opp-a.opp);
 $("#nicheResults").innerHTML=rows.map((n,i)=>'<article class="niche-card"><div class="niche-top"><span class="rank">0'+(i+1)+'</span><span class="tag">ESTIMASI · '+n.opp+'/100</span></div><h3>'+n.name+'</h3><div class="scorebar"><span style="width:'+n.opp+'%"></span></div><div class="score-grid"><span>Minat umum <b>'+n.demand+'/5</b></span><span>Kompetisi <b>'+n.competition+'/5</b></span><span>Monetisasi <b>'+n.money+'/5</b></span><span>Mudah dibuat <b>'+n.ease+'/5</b></span></div><p><b>Peluang:</b> '+n.angle+'</p><p><b>Format:</b> '+n.formats+'</p><p class="risk"><b>Perhatian:</b> '+n.risk+'</p><button class="secondary" data-use-niche="'+n.name+'">Riset niche ini →</button></article>').join("");
 $$("#nicheResults [data-use-niche]").forEach(b=>b.onclick=()=>{$("#researchQuery").value=b.dataset.useNiche;nav("research");});
}
$("#runNiche").onclick=runNiche;$("#nicheGoal").onchange=runNiche;$("#nicheMarket").onchange=runNiche;

function analyzeText(text){
 const firstLine=text.trim().split(/\n/)[0]||text;const first=(firstLine.match(/^.*?[.!?](?:\s|$)/)?.[0]||firstLine).trim();const words=first.trim().split(/\s+/).filter(Boolean).length;
 const checks=[
  {name:"Pertanyaan",ok:/\?/.test(first),note:"Pertanyaan dapat membuka curiosity gap."},
  {name:"Angka / daftar",ok:/\b\d+\b|three|five|top\s+\d+/i.test(first),note:"Angka memberi janji struktur yang jelas."},
  {name:"Kontras / kejutan",ok:/tapi|ternyata|padahal|justru|but|however|instead|never|secret|rahasia|unexpected/i.test(first),note:"Kontras menciptakan alasan untuk lanjut menonton."},
  {name:"Sapaan langsung",ok:/kamu|anda|you|your|pernah|have you/i.test(first),note:"Menyapa audiens membuat topik terasa relevan."},
  {name:"Ringkas",ok:words<=12,note:"Pembuka pendek biasanya lebih mudah dipahami cepat."}
 ];
 return {first,words,checks,score:Math.round(checks.filter(x=>x.ok).length/checks.length*100)};
}
function createHooks(source,lang,cat){
 const clean=source.trim().replace(/\s+/g," ").slice(0,120);
 if(lang==="en")return [
  "You probably never noticed this about "+clean+".",
  "I tested "+clean+" so you don't have to.",
  "Here's why "+clean+" is getting people talking.",
  "The surprising part about "+clean+" is this…",
  "Stop scrolling if "+clean+" sounds familiar.",
  "Three things you should know before trying "+clean+".",
  "Everyone sees "+clean+", but few ask why.",
  "What happens when you look at "+clean+" differently?",
  "I thought "+clean+" was simple. I was wrong.",
  "Would you choose this or the alternative?"
 ];
 return [
  "Kamu mungkin belum sadar soal "+clean+".",
  "Aku coba bahas "+clean+" supaya kamu nggak perlu menebak.",
  "Ini alasan kenapa "+clean+" ramai dibicarakan.",
  "Bagian paling mengejutkan dari "+clean+" adalah ini…",
  "Jangan scroll dulu kalau "+clean+" terasa familiar.",
  "3 hal yang perlu kamu tahu tentang "+clean+".",
  "Semua orang melihat "+clean+", tapi jarang yang bertanya kenapa.",
  "Bagaimana kalau "+clean+" dilihat dari sisi berbeda?",
  "Awalnya kukira "+clean+" biasa saja. Ternyata…",
  "Kalau kamu di posisi ini, pilih yang mana?"
 ];
}
$("#analyzeHook").onclick=()=>{
 const text=$("#hookInput").value.trim();if(!text){$("#hookResults").textContent="Tempel materi hook terlebih dahulu.";return;}
 const result=analyzeText(text),lang=$("#hookLanguage").value,cat=$("#hookCategory").value,hooks=createHooks(result.first,lang,cat);
 $("#hookResults").classList.remove("empty");
 $("#hookResults").innerHTML='<span class="tag">TEXT-BASED ANALYSIS · '+cat+'</span><h3>Hook score: '+result.score+'/100</h3><p class="muted">Skor ini checklist sederhana dari teks, bukan prediksi retention atau performa aktual.</p><div class="check-grid">'+result.checks.map(c=>'<div class="check-item"><b>'+(c.ok?"✓ ":"○ ")+c.name+'</b><span>'+c.note+'</span></div>').join("")+'</div><h3>10 alternatif hook orisinal</h3><ol class="hook-list">'+hooks.map(h=>'<li>'+esc(h)+' <button class="mini-copy" data-copy-hook="'+encodeURIComponent(h)+'">Salin</button></li>').join("")+'</ol><button class="primary" id="sendHookToBuilder">Gunakan sebagai bahan konten</button>';
 $$("#hookResults [data-copy-hook]").forEach(b=>b.onclick=()=>navigator.clipboard?.writeText(decodeURIComponent(b.dataset.copyHook)));
 $("#sendHookToBuilder").onclick=()=>{$("#ideaCategory").value=cat;$("#ideaTopic").value=result.first;nav("ideas");};
};

function makeStoryboard(title,hook,seconds,lang){
 const labels=lang==="en"?["HOOK","CONTEXT","CORE IDEA","EXAMPLE","PAYOFF","CLOSE"]:["HOOK","KONTEKS","IDE UTAMA","CONTOH","PUNCAK","PENUTUP"];
 const visual=lang==="en"?["Start with the most striking original visual.","Show the situation and why it matters.","Explain one clear point using visual beats.","Demonstrate with an original example.","Deliver the reveal, result, or punchline.","End with a concise question or CTA."]:["Mulai dengan visual orisinal paling menarik.","Tunjukkan situasi dan alasan topik ini penting.","Jelaskan satu poin utama dengan visual singkat.","Berikan contoh orisinal yang mudah dipahami.","Sampaikan hasil, kejutan, atau punchline.","Akhiri dengan pertanyaan atau ajakan singkat."];
 const narration=lang==="en"?[hook,"Set up the topic: "+title,"Explain the main idea in plain language.","Give one concrete example.","Deliver the strongest takeaway. Do not invent facts.","Ask viewers for their opinion."]: [hook,"Bangun konteks topik: "+title,"Jelaskan inti dengan bahasa sederhana.","Berikan satu contoh konkret.","Sampaikan poin paling menarik. Jangan mengarang fakta.","Ajak penonton menyampaikan pendapat."];
 const count=seconds<=15?3:seconds<=30?4:seconds<=45?5:6;let cursor=0;
 return Array.from({length:count},(_,i)=>{const duration=Math.floor(seconds/count)+(i<seconds%count?1:0),start=cursor;cursor+=duration;return {label:labels[i],time:start+"–"+cursor+" dtk",visual:visual[i],narration:narration[i]};});
}
$("#buildIdea").onclick=()=>{
 const cat=$("#ideaCategory").value,lang=$("#ideaLanguage").value,format=$("#ideaFormat").value,topic=$("#ideaTopic").value.trim();
 if(!topic){$("#ideaOutput").textContent="Masukkan topik atau insight riset terlebih dahulu.";return;}
 const seconds=["15","30","45","60"].includes(format)?Number(format):30;
 const title=topic.slice(0,100),hook=lang==="en"?"Wait—there's more to this than you think.":"Tunggu, ternyata ada hal menarik yang sering terlewat.";
 const storyboard=makeStoryboard(title,hook,seconds,lang);
 const script=lang==="en"?"HOOK: "+hook+"\n\nSTORY: Introduce "+title+". Explain the context using verified information. Add one original example or visual. Deliver one clear takeaway.\n\nENDING: What do you think? Share your take.":"HOOK: "+hook+"\n\nISI: Perkenalkan "+title+". Jelaskan konteks menggunakan informasi yang sudah diverifikasi. Tambahkan satu contoh atau visual orisinal. Sampaikan satu kesimpulan yang jelas.\n\nPENUTUP: Menurutmu bagaimana? Tulis pendapatmu.";
 const d={id:Date.now(),category:cat,language:lang,title,hook,script,duration:seconds,storyboard,reference:$("#ideaReference").value.trim(),status:"Menunggu review",created:new Date().toISOString(),prompt:""};
 drafts.unshift(d);saveAll();renderIdea(d);
};
function renderIdea(d){
 $("#ideaOutput").classList.remove("empty");
 $("#ideaOutput").innerHTML='<span class="tag">'+d.category+' · '+d.language.toUpperCase()+' · '+d.duration+' DETIK</span><h3>'+esc(d.title)+'</h3><p><b>Hook:</b> '+esc(d.hook)+'</p><h4>Storyboard</h4><div class="storyboard">'+d.storyboard.map((s,i)=>'<article class="scene"><b>SCENE '+(i+1)+' · '+s.time+'</b><h4>'+s.label+'</h4><p><b>Visual:</b> '+s.visual+'</p><p><b>Narasi:</b> '+esc(s.narration)+'</p></article>').join("")+'</div><pre class="script">'+esc(d.script)+'</pre>'+(d.reference?'<p class="muted">Referensi: <a href="'+esc(d.reference)+'" target="_blank" rel="noopener">Buka sumber ↗</a></p>':'')+'<p class="muted">Draft disimpan lokal. Verifikasi fakta dan gunakan visual/audio orisinal atau berlisensi.</p><button class="secondary" id="goApproval">Buka approval queue →</button>';
 $("#goApproval").onclick=()=>nav("approval");
}
function renderApproval(){
 $("#approvalList").innerHTML=drafts.length?drafts.map(d=>'<article class="approval-card"><span class="tag">'+esc(d.category)+' · '+d.language.toUpperCase()+'</span><h3>'+esc(d.title)+'</h3><span class="status">'+d.status+'</span><p>'+esc(d.hook)+'</p><div class="actions">'+(d.status==="Menunggu review"?'<button class="primary" data-approve="'+d.id+'">Setujui</button><button class="secondary" data-revise="'+d.id+'">Minta revisi</button>':d.status==="Perlu revisi"?'<button class="secondary" data-resubmit="'+d.id+'">Ajukan ulang</button>':'<button class="secondary" data-studio="'+d.id+'">Buka Video Studio</button>')+'<button class="secondary" data-delete="'+d.id+'">Hapus</button></div></article>').join(""):'<div class="empty-state">Belum ada draft. Buat konten melalui Content Builder.</div>';
 $$("#approvalList [data-approve]").forEach(b=>b.onclick=()=>changeDraft(b.dataset.approve,"Disetujui"));
 $$("#approvalList [data-revise]").forEach(b=>b.onclick=()=>changeDraft(b.dataset.revise,"Perlu revisi"));
 $$("#approvalList [data-resubmit]").forEach(b=>b.onclick=()=>changeDraft(b.dataset.resubmit,"Menunggu review"));
 $$("#approvalList [data-delete]").forEach(b=>b.onclick=()=>{drafts=drafts.filter(d=>String(d.id)!==b.dataset.delete);saveAll();renderApproval();});
 $$("#approvalList [data-studio]").forEach(b=>b.onclick=()=>{nav("studio");$("#videoDraft").value=b.dataset.studio;showVideoDraft(b.dataset.studio);});
}
function changeDraft(id,status){const d=drafts.find(x=>String(x.id)===String(id));if(d)d.status=status;saveAll();renderApproval();if(status==="Disetujui"){nav("studio");fillVideoDrafts(id);}}
function fillVideoDrafts(preferred){const select=$("#videoDraft"),approved=drafts.filter(d=>d.status==="Disetujui");select.innerHTML=approved.length?approved.map(d=>'<option value="'+d.id+'">'+esc(d.title)+'</option>').join(""):'<option value="">Belum ada draft disetujui</option>';select.disabled=!approved.length;if(approved.length){const id=approved.some(d=>String(d.id)===String(preferred))?String(preferred):String(approved[0].id);select.value=id;showVideoDraft(id);}else showVideoDraft("");}
function buildVideoPrompt(d){return "Create an original vertical 9:16 short-form video for Z TOPIC.\nTOPIC: "+d.title+"\nCATEGORY: "+d.category+"\nLANGUAGE: "+(d.language==="en"?"English":"Indonesian")+"\nTARGET DURATION: "+d.duration+" seconds.\nOPENING HOOK: "+d.hook+"\nSTYLE: Strong first-second visual hook, clear storytelling, natural movement, consistent visual identity, polished cinematic lighting. "+(d.category==="Funny & Comedy"?"Make the humor relatable and build toward a clear punchline.":"Keep the story engaging, clear, and visually original.")+"\n\nSTORYBOARD:\n"+d.storyboard.map((s,i)=>"SCENE "+(i+1)+" ("+s.time+")\nVisual: "+s.visual+"\nNarration: "+s.narration).join("\n\n")+"\n\nUse original visuals only. No copied clips, copyrighted characters, logos, watermarks, or fake readable text. Do not invent facts, statistics, names, or dates. If the platform cannot generate the full duration, create a coherent segment for later editing.";}
function showVideoDraft(id){const d=drafts.find(x=>String(x.id)===String(id));$("#videoPrompt").value=d?(d.prompt||buildVideoPrompt(d)):"";$("#renderStatus").textContent=d?"Draft siap. Prompt dapat diedit dan disalin.":"Setujui draft terlebih dahulu.";}
$("#videoDraft").onchange=()=>showVideoDraft($("#videoDraft").value);
$("#makePrompt").onclick=()=>{const d=drafts.find(x=>String(x.id)===$("#videoDraft").value);if(!d)return;d.prompt=buildVideoPrompt(d);$("#videoPrompt").value=d.prompt;saveAll();};
$("#videoPrompt").oninput=()=>{const d=drafts.find(x=>String(x.id)===$("#videoDraft").value);if(d){d.prompt=$("#videoPrompt").value;localStorage.setItem("ztopicDrafts",JSON.stringify(drafts));}};
$("#copyPrompt").onclick=async()=>{if(!$("#videoPrompt").value)return;try{await navigator.clipboard.writeText($("#videoPrompt").value);$("#renderStatus").textContent="Prompt disalin. Tempel ke Meta Muse."; }catch(e){$("#videoPrompt").select();$("#renderStatus").textContent="Pilih prompt lalu salin manual.";}};

function drawFrame(ctx,w,h,d,sceneIndex,elapsed,total){
 const scenes=d.storyboard||[],scene=scenes[Math.min(sceneIndex,scenes.length-1)]||{label:"Z TOPIC",visual:"Original content"};
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#081426");g.addColorStop(.6,"#102d46");g.addColorStop(1,"#07111f");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.fillStyle="rgba(40,216,232,.1)";ctx.beginPath();ctx.arc(w*.78,h*.22,130+Math.sin(elapsed/500)*12,0,7);ctx.fill();
 ctx.fillStyle="#28d8e8";ctx.font="700 24px Arial";ctx.fillText("Z TOPIC",40,68);
 ctx.fillStyle="#91a5bd";ctx.font="600 14px Arial";ctx.fillText(d.category.toUpperCase(),40,100);
 ctx.fillStyle="#edf6ff";ctx.font="700 40px Arial";const words=d.title.split(/\s+/);let line="",lines=[];words.forEach(word=>{if((line+" "+word).trim().length>20){lines.push(line);line=word;}else line=(line+" "+word).trim();});if(line)lines.push(line);let y=300;lines.slice(0,4).forEach(t=>{ctx.fillText(t,40,y);y+=52;});
 ctx.fillStyle="#28d8e8";ctx.fillRect(40,y+18,(w-80)*Math.min(1,elapsed/total),5);
 ctx.fillStyle="#edf6ff";ctx.font="700 18px Arial";ctx.fillText("SCENE "+(sceneIndex+1)+" · "+scene.label,40,y+85);
 ctx.fillStyle="#b9c9dc";ctx.font="18px Arial";ctx.fillText(String(scene.visual).slice(0,48),40,y+125);
 ctx.fillStyle="#91a5bd";ctx.font="14px Arial";ctx.fillText("ORIGINAL CONTENT · "+d.duration+" SEC",40,h-60);
}
async function renderVideo(){
 const d=drafts.find(x=>String(x.id)===$("#videoDraft").value);if(!d){$("#renderStatus").textContent="Pilih draft disetujui.";return;}
 if(!window.MediaRecorder||!$("#videoCanvas").captureStream){$("#renderStatus").textContent="Browser tidak mendukung render. Coba browser terbaru.";return;}
 const mime=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));if(!mime){$("#renderStatus").textContent="Format video tidak didukung.";return;}
 const btn=$("#renderVideo"),status=$("#renderStatus"),canvas=$("#videoCanvas"),ctx=canvas.getContext("2d");btn.disabled=true;$("#videoDownload").hidden=true;
 const stream=canvas.captureStream(24),chunks=[],rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2200000});const total=Math.max(7,Math.min(d.duration,60))*1000;
 try{
  const done=new Promise((resolve,reject)=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=resolve;rec.onerror=()=>reject(new Error("Perekaman gagal."));});
  rec.start(500);const start=performance.now();
  await new Promise(resolve=>{function frame(now){const elapsed=now-start,ratio=Math.min(1,elapsed/total),count=(d.storyboard||[]).length||1;drawFrame(ctx,canvas.width,canvas.height,d,Math.min(count-1,Math.floor(ratio*count)),elapsed,total);status.textContent="Merender motion graphic "+Math.round(ratio*100)+"%";if(elapsed<total)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});
  rec.stop();await done;const blob=new Blob(chunks,{type:mime}),url=URL.createObjectURL(blob),link=$("#videoDownload");if(link.dataset.url)URL.revokeObjectURL(link.dataset.url);link.dataset.url=url;link.href=url;link.download="ztopic-"+Date.now()+(mime.includes("mp4")?".mp4":".webm");link.hidden=false;status.textContent="Render selesai. Ini motion graphic, bukan footage AI.";
 }catch(e){status.textContent="Render gagal: "+e.message;}finally{stream.getTracks().forEach(t=>t.stop());btn.disabled=false;}
}
$("#renderVideo").onclick=renderVideo;
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

const trendCategoryRules=[
 {name:"AI & Technology",keys:["artificial intelligence","machine learning","chatgpt","openai","gemini","claude ai","copilot","nvidia","iphone","android","samsung","google pixel","microsoft","apple","robot","robotics","software","cybersecurity","smartphone","teknologi","teknologi informasi","kecerdasan buatan","ponsel","gadget","aplikasi","perangkat lunak","internet"]},
 {name:"Business & Finance",keys:["stock market","stock","shares","bitcoin","ethereum","crypto","cryptocurrency","rupiah","dollar","exchange rate","interest rate","bank","inflation","economy","economic","finance","investment","investing","saham","bursa","kripto","mata uang","nilai tukar","suku bunga","perbankan","inflasi","ekonomi","keuangan","investasi","bisnis","perusahaan"]},
 {name:"Entertainment & Celebrities",keys:["movie","film","music","song","singer","actor","actress","celebrity","celebrity","series","concert","album","drama","box office","artis","aktor","aktris","lagu","penyanyi","musik","selebriti","konser","sinetron","serial","film terbaru"]},
 {name:"Sports",keys:["football","soccer","basketball","badminton","tennis","volleyball","formula 1","f1","motogp","premier league","champions league","world cup","fifa","nba","liga","timnas","pemain","pertandingan","olahraga","klub","piala","turnamen","atlet","balap"]},
 {name:"Politics & Government",keys:["president","presidential","election","government","minister","parliament","congress","senate","politics","political","trump","white house","presiden","pemilu","pilpres","pemerintah","menteri","parlemen","politik","kebijakan","dpr","dpr ri","istana"]},
 {name:"World News",keys:["war","conflict","earthquake","flood","wildfire","attack","ceasefire","diplomacy","united nations","nato","international","breaking news","gempa","banjir","kebakaran hutan","serangan","konflik","perang","dunia","internasional","bencana","korban"]},
 {name:"Science & Space",keys:[" nasa ","space","spacex","astronomy","planet","moon","mars","rocket","satellite","scientist","research","physics","biology","climate change","sains","antariksa","astronomi","planet","bulan","mars","roket","satelit","ilmuwan","penelitian","fisika","biologi","iklim"]},
 {name:"Health & Medical",keys:["health","medical","doctor","hospital","disease","medicine","vaccine","cancer","virus","mental health","nutrition","fitness","kesehatan","medis","dokter","rumah sakit","penyakit","obat","vaksin","kanker","virus","kesehatan mental","gizi","kebugaran"]},
 {name:"Gaming & Esports",keys:["video game","gaming","gamer","playstation","xbox","nintendo","steam","minecraft","roblox","fortnite","pubg","mobile legends","mlbb","valorant","esports","game","permainan","gim","turnamen game"]},
 {name:"Automotive",keys:["automotive","car","cars","motorcycle","motorbike","electric vehicle","ev","tesla","toyota","honda","suzuki","yamaha","hyundai","kia","mobil","motor","otomotif","kendaraan listrik","kendaraan","otomotif"]},
 {name:"Food & Drink",keys:["food","recipe","restaurant","chef","cooking","drink","coffee","tea","street food","kuliner","makanan","resep","restoran","masak","minuman","kopi","teh","jajanan","masakan"]},
 {name:"Travel & Tourism",keys:["travel","tourism","tourist","vacation","holiday","hotel","flight","airport","destination","wisata","pariwisata","liburan","hotel","penerbangan","bandara","destinasi","perjalanan","tiket pesawat"]},
 {name:"Education & Career",keys:["education","school","university","college","student","scholarship","exam","job","career","hiring","layoff","pendidikan","sekolah","universitas","mahasiswa","siswa","beasiswa","ujian","pekerjaan","karier","lowongan","kerja"]},
 {name:"Fashion & Beauty",keys:["fashion","beauty","makeup","skincare","cosmetics","style","clothing","model","runway","mode","kecantikan","riasan","perawatan kulit","kosmetik","gaya","pakaian","busana"]},
 {name:"Lifestyle & Relationships",keys:["lifestyle","relationship","wedding","marriage","parenting","family","home","interior","viral challenge","gaya hidup","hubungan","pernikahan","pernikahan","keluarga","rumah","interior","parenting"]}
];
function trendTextHas(text,keyword){
 const k=keyword.trim().toLowerCase();
 if(k.includes(" "))return text.includes(k);
 return new RegExp("(^|[^a-z0-9])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"([^a-z0-9]|$)","i").test(text);
}
function classifyTrend(item){
 const text=(" "+String(item.title||"")+" "+String(item.description||"")+" ").toLowerCase();
 for(const category of trendCategoryRules)if(category.keys.some(k=>trendTextHas(text,k)))return category.name;
 return "Perlu klasifikasi";
}
function renderDashboardTrends(items){
 const counts={};items.forEach(x=>{const c=classifyTrend(x);counts[c]=(counts[c]||0)+1;});
 const sorted=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
 $("#trendCategoryChart").innerHTML=sorted.length?sorted.map(([name,n])=>'<div class="trend-bar-row"><span>'+esc(name)+'</span><div class="trend-bar-track"><i style="width:'+Math.max(4,Math.round(n/items.length*100))+'%"></i></div><b>'+n+'</b></div>').join(""):'<div class="empty-state">Data tren belum tersedia.</div>';
 $("#dashboardTrendCount").textContent=items.length+" topik";
 $("#dashboardTrendList").innerHTML=items.length?items.map((x,i)=>'<a class="dashboard-trend-item" href="'+esc(x.link||"https://trends.google.com/trending")+'" target="_blank" rel="noopener"><b class="trend-rank">'+(i+1)+'</b><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.traffic||"Volume tidak tersedia")+' · '+esc(classifyTrend(x))+(x.region?" · "+esc(x.region):"")+'</small></span><span class="trend-arrow">↗</span></a>').join(""):'<div class="empty-state">Belum ada topik untuk ditampilkan.</div>';
}
async function fetchTrendFeed(geo){
 const rss="https://trends.google.com/trending/rss?geo="+encodeURIComponent(geo);
 const urls=["https://proxy.cors.dev/"+rss,"https://api.allorigins.win/raw?url="+encodeURIComponent(rss)];
 let lastError=null;
 for(const url of urls){
  try{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
   let response;
   try{response=await fetch(url,{cache:"no-store",credentials:"omit",signal:controller.signal});}
   finally{clearTimeout(timer);}
   if(!response.ok)throw new Error("HTTP "+response.status);
   const xmlText=await response.text();
   if(!xmlText.includes("<rss")&&!xmlText.includes("<channel"))throw new Error("Feed tidak terbaca");
   const xml=new DOMParser().parseFromString(xmlText,"text/xml");
   if(xml.querySelector("parsererror"))throw new Error("Format feed tidak valid");
   const items=[...xml.querySelectorAll("item")].map(item=>({title:item.querySelector("title")?.textContent?.trim()||"",description:item.querySelector("description")?.textContent?.trim()||"",link:item.querySelector("link")?.textContent?.trim()||"",traffic:item.getElementsByTagNameNS("*","approx_traffic")[0]?.textContent?.trim()||"",region:geo})).filter(x=>x.title);
   if(!items.length)throw new Error("Feed kosong");
   return items;
  }catch(err){lastError=err;}
 }
 throw lastError||new Error("Tidak dapat mengambil feed");
}
async function refreshDashboardTrends(){
 const geo=$("#dashboardTrendGeo").value,status=$("#dashboardTrendStatus"),btn=$("#refreshDashboardTrends");
 status.textContent="Memuat tren…";btn.disabled=true;
 try{
  let items=[];
  if(geo==="GLOBAL"){
   const regions=["US","GB","IN","JP","AU","SG","ID","BR"];
   const feeds=await Promise.allSettled(regions.map(fetchTrendFeed));
   items=feeds.flatMap(x=>x.status==="fulfilled"?x.value:[]);
   const seen=new Set();items=items.filter(x=>{const k=x.title.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
   if(!items.length)throw new Error("Feed global sedang tidak bisa dijangkau. Coba Perbarui lagi.");
   status.innerHTML='<span class="live-dot"></span> GLOBAL · '+feeds.filter(x=>x.status==="fulfilled").length+'/'+regions.length+' PASAR TERHUBUNG';
  }else{
   items=await fetchTrendFeed(geo);
   status.innerHTML='<span class="live-dot"></span> '+geo+' · LIVE';
  }
  renderDashboardTrends(items);
  $("#dashboardTrendUpdated").textContent="Update "+new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});
 }catch(e){
  status.textContent="Data belum tersedia";
  $("#trendCategoryChart").innerHTML='<div class="empty-state">Belum berhasil mengambil data tren. Tekan Perbarui untuk mencoba lagi.</div>';
  $("#dashboardTrendList").innerHTML="";
  $("#dashboardTrendCount").textContent="0 topik";
 }finally{btn.disabled=false;}
}
$("#refreshDashboardTrends")?.addEventListener("click",refreshDashboardTrends);
$("#dashboardTrendGeo")?.addEventListener("change",refreshDashboardTrends);
function sendDashboardChat(){
 const input=$("#dashboardChatInput"),q=input.value.trim();if(!q)return;
 const area=$("#dashboardChatMessages"),user=document.createElement("div");user.className="chat-bubble user";user.textContent=q;area.appendChild(user);
 const reply=document.createElement("div");reply.className="chat-bubble assistant";
 const s=q.toLowerCase();let target="research",answer="Saya arahkan ke Viral Research agar kamu bisa mulai mencari topik. Untuk jawaban AI yang benar-benar generatif, koneksi model AI masih perlu diaktifkan.";
 if(/ide|naskah|script|konten|caption/.test(s)){target="ideas";answer="Baik, kita siapkan ide dan naskah konten. Saya buka Content Builder.";}
 else if(/hook|pembuka/.test(s)){target="hooks";answer="Kita bedah kalimat pembuka konten. Saya buka Hook Analyzer.";}
 else if(/niche|kategori|peluang/.test(s)){target="niche";answer="Kita bandingkan kategori dan peluang niche. Saya buka Niche Research.";}
 else if(/video|muse|render/.test(s)){target="studio";answer="Kita siapkan prompt dan video di Video Studio.";}
 reply.textContent=answer;area.appendChild(reply);const go=document.createElement("button");go.className="secondary chat-go";go.textContent="Buka "+({research:"Viral Research",ideas:"Content Builder",hooks:"Hook Analyzer",niche:"Niche Research",studio:"Video Studio"}[target]||"Viral Research");go.addEventListener("click",()=>nav(target));area.appendChild(go);input.value="";area.scrollTop=area.scrollHeight;
}
$("#dashboardChatSend")?.addEventListener("click",sendDashboardChat);
$("#dashboardChatInput")?.addEventListener("keydown",e=>{if(e.key==="Enter")sendDashboardChat();});
renderStats();renderSavedResearch();runNiche();refreshDashboardTrends();