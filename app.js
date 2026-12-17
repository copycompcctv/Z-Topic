const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];const categories=["Funny & Comedy","Trending & Viral","Facts & Knowledge","Technology & AI","Entertainment","What's Happening"];const seeds=[{c:categories[0],t:"POV: bilang cuma scroll 5 menit",d:"Sketsa relatable tentang rencana tidur cepat yang gagal karena terus melihat video pendek.",f:"Humor relatable",p:"Buat adegan singkat: lihat jam, berkata 'satu video lagi', lalu transisi ke suasana pagi."},{c:categories[1],t:"Kenapa tren ini tiba-tiba ramai?",d:"Format penjelasan singkat untuk membedah asal-usul tren setelah sumber dan tanggal diverifikasi.",f:"Trend explainer",p:"Mulai dengan pertanyaan, jelaskan pemicu, tunjukkan contoh orisinal, tutup dengan konteks."},{c:categories[2],t:"3 fakta kecil yang terdengar mustahil",d:"Konten fakta singkat. Setiap fakta harus dicek silang dengan sumber tepercaya sebelum rekaman.",f:"Listicle",p:"Buka dengan klaim paling mengejutkan, lanjutkan tiga fakta dan sumber di caption."},{c:categories[3],t:"AI vs manusia: siapa lebih cepat?",d:"Eksperimen sederhana yang membandingkan satu tugas kreatif dengan kriteria yang adil.",f:"Experiment",p:"Tampilkan aturan uji, proses, hasil, dan batasan eksperimen."},{c:categories[4],t:"Satu detail film yang sering terlewat",d:"Bedah detail produksi atau cerita film dengan sumber resmi dan tanpa mengunggah klip berhak cipta.",f:"Pop culture",p:"Gunakan ilustrasi orisinal, narasi, dan referensi sumber."},{c:categories[5],t:"Satu kabar dunia dalam 30 detik",d:"Ringkasan satu peristiwa terkini dengan tanggal, lokasi umum, dan dua sumber kredibel.",f:"News brief",p:"Apa yang terjadi, mengapa penting, apa yang belum diketahui."}];let drafts=[];try{const stored=JSON.parse(localStorage.getItem("ztopicDrafts")||"[]");drafts=Array.isArray(stored)?stored:[]}catch(error){drafts=[];}function save(){localStorage.setItem("ztopicDrafts",JSON.stringify(drafts));render()}function render(){const pending=drafts.filter(x=>x.status==="Menunggu review").length;$("#pendingCount").textContent=pending;$("#statIdeas").textContent=drafts.length;$("#statPending").textContent=pending;$("#statApproved").textContent=drafts.filter(x=>x.status==="Disetujui").length;const list=$("#approvalList");list.innerHTML=drafts.length?drafts.map((x,i)=>`<article class="approval-card"><span class="tag">${x.category||"Uncategorized"} · ${(x.language||"id").toUpperCase()}</span><h3>${esc(x.title)}</h3><span class="status">${x.status}</span><p>${esc(x.hook||"")}</p><div class="actions">${x.status==="Menunggu review"?`<button class="primary" onclick="approve(${i})">Setujui</button><button class="secondary" onclick="revise(${i})">Minta revisi</button>`:x.status==="Perlu revisi"?`<button class="secondary" onclick="resubmit(${i})">Ajukan ulang</button>`:''}<button class="secondary" onclick="removeDraft(${i})">Hapus</button></div></article>`).join(""):'<div class="empty-state">Belum ada draft. Buat ide dari menu Idea Generator.</div>'}function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function nav(v){$$(".view").forEach(x=>x.classList.toggle("show",x.id===v));$$(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===v));$("#pageTitle").textContent=({dashboard:"Dashboard",trends:"Trend Scanner",ideas:"Idea Generator",approval:"Approval Queue",studio:"Video Studio"})[v]||"Z TOPIC";if(v==="trends")renderTrends();if(v==="approval")render();if(v==="studio")fillVideoDrafts()}$$(".nav").forEach(b=>b.onclick=()=>nav(b.dataset.view));$$("[data-go]").forEach(b=>b.onclick=()=>nav(b.dataset.go));$$(".category").forEach(b=>b.onclick=()=>{$("#ideaCategory").value=b.dataset.cat;nav("ideas")});function renderTrends(){const c=$("#trendCategory").value;const rows=seeds.filter(x=>c==="all"||x.c===c);$("#trendList").innerHTML=rows.map((x,i)=>`<article class="trend-card"><div><span class="tag">CONTOH TOPIK · ${x.c}</span><h3>${x.t}</h3><p>${x.d}</p></div><button class="secondary" onclick="useSeed(${seeds.indexOf(x)})">Jadikan ide →</button></article>`).join("")}window.useSeed=i=>{const x=seeds[i];$("#ideaCategory").value=x.c;$("#ideaAngle").value=x.t;nav("ideas")};$("#trendCategory").onchange=renderTrends;$("#refreshTrends").onclick=renderTrends;function getTargetSeconds(fmt){const m=fmt.match(/(\d+)\s*[–-]\s*(\d+)/);return m?Math.round((Number(m[1])+Number(m[2]))/2):fmt.includes("60–90")?75:30}
function makeStoryboard(title,hook,seconds,language,category){const count=seconds<=15?3:seconds<=30?4:seconds<=60?5:6;const labels=language==="en"?["HOOK","SETUP","MAIN POINT","EXAMPLE","PAYOFF","ENDING"]:["PEMBUKA","KONTEKS","ISI UTAMA","CONTOH","PUNCAK / HASIL","PENUTUP"];const visuals=language==="en"?["Fast close-up or surprising first frame","Show the situation with original footage or graphics","Explain the key point using short visual beats","Show an original example, demonstration or reaction","Deliver the reveal, punchline or takeaway","End with a concise question or call to action"]:["Close-up cepat atau visual paling menarik di frame pertama","Tampilkan situasi dengan rekaman atau grafis orisinal","Jelaskan inti cerita dengan potongan visual singkat","Tampilkan contoh, demonstrasi, atau reaksi orisinal","Sampaikan kejutan, punchline, atau kesimpulan utama","Akhiri dengan pertanyaan atau ajakan singkat"];const narrations=language==="en"?[hook,"Set the context for: "+title,"Explain one clear point in plain language.","Add a concrete example that viewers can follow.","Deliver the strongest payoff; avoid unsupported claims.","Ask viewers for their opinion."]: [hook,"Bangun konteks untuk topik: "+title,"Jelaskan satu poin utama dengan bahasa sederhana.","Berikan contoh konkret yang mudah dipahami.","Sampaikan bagian paling menarik; jangan menambahkan klaim tanpa sumber.","Ajak penonton menyampaikan pendapat."];let cursor=0;return Array.from({length:count},(_,i)=>{const dur=Math.floor(seconds/count)+(i<seconds%count?1:0);const from=cursor;cursor+=dur;return {label:labels[i],time:String(from).padStart(2,"0")+"–"+String(cursor).padStart(2,"0")+" dtk",visual:visuals[i],narration:narrations[i]}})}
$("#generate").onclick=()=>{const c=$("#ideaCategory").value,l=$("#ideaLanguage").value,fmt=$("#ideaFormat").value,angle=$("#ideaAngle").value.trim();const base=seeds.find(x=>x.c===c);const title=angle||base.t;const idTitle=l==="en"?({"Funny & Comedy":"POV: just five more minutes of scrolling","Trending & Viral":"Why is everyone talking about this trend?","Facts & Knowledge":"3 tiny facts that sound impossible","Technology & AI":"AI vs human: who is faster?","Entertainment":"One movie detail you may have missed","What's Happening":"One world story in 30 seconds"})[c]:title;const hook=l==="en"?"Wait—there's a reason this is getting attention.":"Tunggu, ternyata ada alasan kenapa ini menarik.";const seconds=getTargetSeconds(fmt);const storyboard=makeStoryboard(idTitle,hook,seconds,l,c);const body=l==="en"?`HOOK: ${hook}\n\nSTORY: Introduce “${idTitle}”. Explain the context in simple language. Add one original example or visual.\n\nENDING: What do you think? Share your take.\n\nTARGET: About ${seconds} seconds (${fmt}).\nCHECK: Verify facts, dates, and rights before production.`:`HOOK: ${hook}\n\nISI: Perkenalkan “${idTitle}”. Jelaskan konteks dengan bahasa sederhana. Tambahkan satu contoh atau visual orisinal.\n\nPENUTUP: Menurutmu bagaimana? Tulis pendapatmu.\n\nTARGET: Sekitar ${seconds} detik (${fmt}).\nCATATAN: Periksa fakta, tanggal, dan hak penggunaan aset sebelum produksi.`;const item={category:c,language:l,title:idTitle,hook,script:body,duration:seconds,format:fmt,storyboard,prompt:"",status:"Menunggu review",created:new Date().toISOString()};drafts.unshift(item);save();$("#generated").classList.remove("empty");$("#generated").innerHTML=`<span class="tag">${c} · ${l.toUpperCase()} · TARGET ${seconds} DETIK</span><h3>${esc(idTitle)}</h3><p><b>Hook:</b> ${esc(hook)}</p><p class="muted">Storyboard produksi · total target ${seconds} detik</p><div class="storyboard">${storyboard.map((s,i)=>`<article class="scene"><b>SCENE ${i+1} · ${s.time}</b><h4>${esc(s.label)}</h4><p><b>Visual:</b> ${esc(s.visual)}</p><p><b>Narasi:</b> ${esc(s.narration)}</p></article>`).join("")}</div><div class="script">${esc(body)}</div><p class="muted">Draft dan storyboard disimpan di perangkat ini. Ini panduan produksi, belum berupa file video jadi. Rekam/generate visual dan voice-over sesuai tiap scene, lalu edit dengan total durasi target.</p><button class="secondary" onclick="nav('approval')">Buka approval queue →</button>`};
window.approve=i=>{drafts[i].status="Disetujui";save();fillVideoDrafts(i);nav("studio")};window.revise=i=>{drafts[i].status="Perlu revisi";save()};window.resubmit=i=>{drafts[i].status="Menunggu review";save()};window.removeDraft=i=>{drafts.splice(i,1);save()};
function buildVideoPrompt(d){
 const lang=d.language==="en"?"English":"Indonesian";
 const scenes=(d.storyboard||[]).map((s,i)=>
  "SCENE "+(i+1)+" ("+s.time+")\nVisual direction: "+s.visual+"\nNarration meaning ("+lang+"): "+s.narration
 ).join("\n\n");
 const tone=d.category==="Funny & Comedy"
  ?"Make the humor instantly understandable, expressive, relatable, and visually clear; build toward a strong punchline."
  :d.category==="Facts & Knowledge"||d.category==="What's Happening"
  ?"Use a credible documentary style, clear visual evidence or illustrative scenes, and avoid inventing factual details."
  :d.category==="Technology & AI"
  ?"Use polished modern technology visuals, believable interfaces without readable fake text, and clean cinematic lighting."
  :"Use a high-energy, polished social-media storytelling style with a clear emotional payoff.";
 return "META AI MUSE — ORIGINAL VIDEO PROMPT\n\n"+
 "Create an original vertical 9:16 video for Z TOPIC, designed for TikTok, Instagram Reels, and YouTube Shorts.\n"+
 "TOPIC: "+d.title+"\nCATEGORY: "+d.category+"\n"+
 "LANGUAGE: Any spoken narration must be in "+lang+".\n"+
 "TARGET DURATION: "+(d.duration||30)+" seconds. Respect the duration options actually available in Meta Muse. If one generation cannot cover the full storyboard, create a coherent short segment rather than stretching or rushing the video; the remaining scenes can be generated as separate clips and edited together.\n\n"+
 "FIRST-SECOND HOOK: "+d.hook+"\n"+
 "CREATIVE STYLE: "+tone+" Strong opening image in the first second, clear subject, expressive movement, dynamic but controlled camera motion, cinematic lighting, crisp details, natural motion, purposeful transitions, and a memorable ending.\n\n"+
 "STORYBOARD / SCENE GUIDE:\n"+scenes+"\n\n"+
 "CONTINUITY: Keep the same character appearance, clothing, props, location, color palette, and visual style consistent between scenes. Use the scene guide as direction, not as a request to cram every scene into one shot.\n"+
 "AUDIO: If generating speech, use natural "+lang+" delivery with clear pronunciation. If speech is unavailable, create suitable ambience and leave narration for voice-over editing.\n"+
 "AVOID: subtitles, captions, gibberish text, fake logos, watermarks, copyrighted characters, copied movie scenes, recognizable third-party footage, distorted faces, extra fingers, and abrupt inconsistent character changes. Use original visuals only.\n\n"+
 "FINAL RESULT: A polished, engaging, original short-form video that communicates one clear idea and ends on a satisfying visual. Do not invent facts, names, dates, or statistics.";
}
function fillVideoDrafts(preferredIndex){
 const select=$("#videoDraft"); if(!select)return;
 const approved=drafts.map((d,i)=>({d,i})).filter(x=>x.d.status==="Disetujui");
 const previous=select.value;
 select.innerHTML=approved.length?approved.map(x=>'<option value="'+x.i+'">'+esc(x.d.title)+'</option>').join(""):'<option value="">Belum ada draft disetujui</option>';
 let chosen=approved.some(x=>String(x.i)===String(preferredIndex))?String(preferredIndex):(approved.some(x=>String(x.i)===previous)?previous:(approved.length?String(approved[0].i):""));
 select.value=chosen;
 select.disabled=!approved.length;
 showVideoDraft(chosen);
}
function showVideoDraft(index){
 const d=(index!==""&&index!==undefined)?drafts[Number(index)]:null;
 const prompt=$("#videoPrompt");
 if(!d){if(prompt)prompt.value="";const status=$("#renderStatus");if(status)status.textContent="Setujui draft di Approval Queue terlebih dahulu. Draft yang disetujui akan muncul di sini.";return}
 if(prompt)prompt.value=d.prompt||buildVideoPrompt(d);
 const status=$("#renderStatus");if(status)status.textContent="Draft siap diproses: "+d.title+". Prompt dapat diedit dan disalin.";
}
$("#videoDraft").onchange=()=>showVideoDraft($("#videoDraft").value);
$("#makePrompt").onclick=()=>{const i=$("#videoDraft").value;const d=drafts[Number(i)];if(!d)return;d.prompt=buildVideoPrompt(d);$("#videoPrompt").value=d.prompt;localStorage.setItem("ztopicDrafts",JSON.stringify(drafts));$("#renderStatus").textContent="Prompt berhasil dibuat. Salin lalu tempel ke layanan AI video pilihanmu.";};
$("#videoPrompt").oninput=()=>{const i=$("#videoDraft").value;const d=drafts[Number(i)];if(d){d.prompt=$("#videoPrompt").value;localStorage.setItem("ztopicDrafts",JSON.stringify(drafts));}};
$("#copyPrompt").onclick=async()=>{const value=$("#videoPrompt").value;if(!value){$("#renderStatus").textContent="Pilih draft yang sudah disetujui terlebih dahulu.";return}try{await navigator.clipboard.writeText(value);$("#renderStatus").textContent="Prompt berhasil disalin. Tempelkan ke layanan AI video pilihanmu."}catch(e){$("#videoPrompt").focus();$("#videoPrompt").select();$("#renderStatus").textContent="Pilih teks prompt lalu salin secara manual."}};


let activeVoiceUrl=null;
let renderBusy=false;
function drawVideoFrame(ctx,w,h,d,sceneIndex,elapsed,total){
 const scenes=d.storyboard&&d.storyboard.length?d.storyboard:[{label:"Z TOPIC",visual:"Original motion graphic",narration:d.hook||d.title}];
 const scene=scenes[Math.min(sceneIndex,scenes.length-1)];
 const progress=Math.max(0,Math.min(1,elapsed/total));
 const gradient=ctx.createLinearGradient(0,0,w,h);
 gradient.addColorStop(0,"#081426");gradient.addColorStop(.55,"#102c45");gradient.addColorStop(1,"#07111f");
 ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
 ctx.fillStyle="rgba(40,216,232,.10)";ctx.beginPath();ctx.arc(w*.78,h*.22,145+Math.sin(elapsed/500)*12,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="rgba(40,216,232,.38)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(w*.78,h*.22,110,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle="#28d8e8";ctx.font="700 22px Arial";ctx.fillText("Z TOPIC",42,68);
 ctx.fillStyle="#91a5bd";ctx.font="600 13px Arial";ctx.fillText(String(d.category||"CONTENT").toUpperCase(),42,102);
 ctx.fillStyle="#edf6ff";ctx.font="700 42px Arial";
 const title=String(d.title||"Your next story");
 const words=title.split(/\s+/);let line="",lines=[],max=19;
 words.forEach(word=>{if((line+" "+word).trim().length>max){lines.push(line);line=word}else line=(line+" "+word).trim()});if(line)lines.push(line);
 let y=300;lines.slice(0,4).forEach(t=>{ctx.fillText(t,42,y);y+=54});
 ctx.fillStyle="#28d8e8";ctx.fillRect(42, y+24, Math.max(45,(w-84)*progress),5);
 ctx.fillStyle="#edf6ff";ctx.font="700 20px Arial";ctx.fillText("SCENE "+(sceneIndex+1)+" · "+String(scene.label||"STORY").toUpperCase(),42,y+100);
 ctx.fillStyle="#b9c9dc";ctx.font="18px Arial";
 const desc=String(scene.visual||scene.narration||"");let dl="",dlines=[];
 desc.split(/\s+/).forEach(word=>{if((dl+" "+word).trim().length>40){dlines.push(dl);dl=word}else dl=(dl+" "+word).trim()});if(dl)dlines.push(dl);
 dlines.slice(0,4).forEach((t,i)=>ctx.fillText(t,42,y+145+i*30));
 ctx.fillStyle="#91a5bd";ctx.font="14px Arial";ctx.fillText("ORIGINAL CONTENT · "+Math.ceil(total/1000)+" SEC",42,h-62);
 ctx.fillStyle="#28d8e8";ctx.font="700 18px Arial";ctx.fillText("WHAT'S TRENDING. WHAT'S NEXT.",42,h-30);
}
async function renderVideo(){
 if(renderBusy)return;
 const index=$("#videoDraft").value,d=drafts[Number(index)];
 if(!d){$("#renderStatus").textContent="Pilih draft yang sudah disetujui terlebih dahulu.";return}
 const canvas=$("#videoCanvas"),button=$("#renderVideo"),status=$("#renderStatus"),download=$("#videoDownload");
 const recorderTypes=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"];
 if(!window.MediaRecorder||!canvas.captureStream){status.textContent="Browser ini belum mendukung render video. Gunakan browser terbaru di komputer atau perangkat lain.";return}
 const mime=recorderTypes.find(type=>MediaRecorder.isTypeSupported(type));
 if(!mime){status.textContent="Format rekaman video tidak didukung browser ini.";return}
 renderBusy=true;button.disabled=true;download.hidden=true;
 const ctx=canvas.getContext("2d"),fps=24,total=Math.max(7,Math.min(Number(d.duration)||30,90))*1000;
 const stream=canvas.captureStream(fps);let audioContext=null,audio=null;
 try{
  const voice=$("#voiceFile").files&&$("#voiceFile").files[0];
  if(voice&&window.AudioContext){
   activeVoiceUrl=URL.createObjectURL(voice);audio=new Audio(activeVoiceUrl);audio.loop=true;
   audioContext=new AudioContext();const source=audioContext.createMediaElementSource(audio);const destination=audioContext.createMediaStreamDestination();
   source.connect(destination);destination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
   await audioContext.resume();await audio.play();
  }
  const chunks=[],recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2500000});
  recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const finished=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=()=>reject(new Error("Perekaman gagal."))});
  recorder.start(500);const started=performance.now();
  await new Promise(resolve=>{
   function frame(now){
    const elapsed=now-started,ratio=Math.min(1,elapsed/total);
    const scenes=d.storyboard&&d.storyboard.length?d.storyboard.length:1;
    const sceneIndex=Math.min(scenes-1,Math.floor(ratio*scenes));
    drawVideoFrame(ctx,canvas.width,canvas.height,d,sceneIndex,elapsed,total);
    status.textContent="Sedang merender motion graphic… "+Math.round(ratio*100)+"%";
    if(elapsed<total)requestAnimationFrame(frame);else resolve();
   }
   requestAnimationFrame(frame);
  });
  recorder.stop();await finished;
  const blob=new Blob(chunks,{type:mime}),url=URL.createObjectURL(blob);
  if(download.dataset.url)URL.revokeObjectURL(download.dataset.url);
  download.dataset.url=url;download.href=url;download.download="ztopic-"+Date.now()+(mime.includes("mp4")?".mp4":".webm");download.textContent="Unduh video hasil render";download.hidden=false;
  status.textContent="Render selesai. Ini motion graphic dari storyboard"+(audio?" dengan voice-over yang kamu pilih.":" tanpa voice-over.")+" Bukan footage AI dari Meta Muse.";
 }catch(error){status.textContent="Render gagal: "+(error&&error.message?error.message:"coba browser lain atau tanpa voice-over.");}
 finally{
  stream.getTracks().forEach(track=>track.stop());
  if(audio){audio.pause();audio.src="";}
  if(audioContext)await audioContext.close().catch(()=>{});
  if(activeVoiceUrl){URL.revokeObjectURL(activeVoiceUrl);activeVoiceUrl=null;}
  renderBusy=false;button.disabled=false;
 }
}
$("#renderVideo").onclick=renderVideo;

$("#today").textContent=new Intl.DateTimeFormat("id-ID",{dateStyle:"medium"}).format(new Date());if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));render();