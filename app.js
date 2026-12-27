const MEMBERS = [
  {id:"borio", name:"بوريو", mark:"ب", color:"linear-gradient(135deg,#0ea5e9,#2563eb)",
   role:"مدير الفريق والمنفّذ: يوزّع، يراجع، يدمج، يبني، وينشر بعد موافقتك.",
   chip:["ok","معاك هنا في المحادثة"], deliver:"خطة التنفيذ والتحقق",
   task:g=>`انت بوريو، مديري ومنفّذي. الهدف: ${g}\nراجع نتائج الفريق اللي هرجع لك بيها، ادمج الصح، وقولي خطة تنفيذ خطوة بخطوة في قرآنيجرام، وايه اللي محتاج موافقتي قبل النشر. مجاني بس، ومن غير أي بيانات أعضاء.`},
  {id:"chatgpt", name:"شات جي بي تي", mark:"G", color:"linear-gradient(135deg,#10a37f,#047857)",
   role:"الصياغة والمحتوى: نصوص وكابشنات وأفكار جاهزة للنشر.",
   chip:["ok","مجاني في تطبيقه"], url:"https://chatgpt.com", deliver:"نصوص جاهزة",
   task:g=>`ساعدني في الهدف ده لتطبيق قرآنيجرام: ${g}\nدورك الصياغة بس: اكتب النصوص والكابشنات والأفكار الجاهزة بالعربي البسيط. ممنوع تذكر إن أي خدمة مجانية أو مدفوعة، وممنوع تقترح أي حاجة بفلوس. لو فيه نص ديني سيبه فاضي واكتب «يحتاج تحقق» بدل ما تخترعه.`},
  {id:"gemini", name:"جيميناي", mark:"✦", color:"linear-gradient(135deg,#6366f1,#a855f7)",
   role:"البحث والمعلومات: منافسين ومصادر وتحليل صور وفيديو.",
   chip:["key","مجاني بمفتاح AI Studio"], url:"https://gemini.google.com", deliver:"بحث بمصادر",
   task:g=>`ابحث وساعدني في الهدف ده لتطبيق قرآنيجرام: ${g}\nدورك البحث بس: هات معلومات حقيقية بمصادرها، وقارن بالمنافسين لو ينفع، ولخّص في جدول بسيط بالعربي. ما تخترعش أرقام، وممنوع تقترح أي حاجة بفلوس.`},
  {id:"grok", name:"جروك", mark:"X", color:"linear-gradient(135deg,#374151,#030712)",
   role:"الترندات اللحظية: إيه شغال دلوقتي وأفكار انتشار سريعة.",
   chip:["ok","مجاني في تطبيقه"], url:"https://grok.com", deliver:"ترندات وأفكار انتشار",
   task:g=>`ساعدني في الهدف ده لتطبيق قرآنيجرام: ${g}\nدورك الترندات بس: إيه الشغال دلوقتي على تيك توك وإنستجرام وإكس في المحتوى القريب من هدفي؟ اديني أفكار قصيرة قابلة للتنفيذ النهاردة. ممنوع تذكر مجاني أو مدفوع، وممنوع تقترح أي حاجة بفلوس.`},
  {id:"claude", name:"كلود", mark:"C", color:"linear-gradient(135deg,#f97316,#c2410c)",
   role:"المراجعة والمنطق: كود وأخطاء وحالات طرفية قبل النشر.",
   chip:["ok","مجاني في تطبيقه"], url:"https://claude.ai", deliver:"مراجعة وقائمة فحص",
   task:g=>`انت مراجع لتطبيق قرآنيجرام (Next.js وSupabase، عربي RTL، خطة مجانية). الهدف: ${g}\nدورك المراجعة بس: اديني قائمة فحص من ١٠ نقط — أخطاء منطق، حالات طرفية، أمان، وأداء على الخطة المجانية. ممنوع تقترح أي حاجة بفلوس، وبالعربي البسيط.`},
];
const PRESETS = [
  "مراجعة قسم حفظ الأحاديث قبل نشره",
  "تطوير قسم المقامات وانتشار سلسلة «مقام إيه ده؟»",
  "أفكار محتوى أسبوع لقرآنيجرام",
  "بحث منافسين تطبيقات القرآن والمقامات",
  "مراجعة تجربة التسجيل وأول منشور للعضو الجديد",
];
const $ = s => document.querySelector(s);
const store = {
  get(k,d){ try{ const v=localStorage.getItem("aihub:"+k); return v?JSON.parse(v):d }catch(e){ return d } },
  set(k,v){ try{ localStorage.setItem("aihub:"+k,JSON.stringify(v)) }catch(e){} },
  del(k){ try{ localStorage.removeItem("aihub:"+k) }catch(e){} }
};
let toastTimer;
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2800); }
async function copyText(text,msg){
  try{ await navigator.clipboard.writeText(text); toast(msg||"اتنسخ ✅"); }
  catch(e){ toast("النسخ ما اشتغلش، حدّد النص وانسخه يدويًا"); }
}
function esc(s){ return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

$("#team").innerHTML = MEMBERS.map(m=>`
  <div class="member ${m.id==="borio"?"lead":""}">
    <div class="avatar" style="background:${m.color}">${m.mark}</div>
    <h3>${m.name}</h3><div class="role">${m.role}</div>
    <span class="chip ${m.chip[0]}">${m.chip[1]}</span>
  </div>`).join("");
$("#presets").innerHTML = PRESETS.map(p=>`<button class="preset">${esc(p)}</button>`).join("");
document.querySelectorAll(".preset").forEach(b=>b.onclick=()=>{ $("#goal").value=b.textContent; saveState(); $("#goal").focus(); });

let state = store.get("state",{goal:"",results:{},status:{},distributed:false,approval:"لسه ما اعتمدتش"});
$("#goal").value = state.goal||"";
function saveState(){ state.goal=$("#goal").value; store.set("state",state); }
$("#goal").addEventListener("input",saveState);
$("#approval").value = state.approval || "لسه ما اعتمدتش";
$("#approval").addEventListener("change",()=>{ state.approval=$("#approval").value; saveState(); toast("قرارك اتحفظ على الجهاز"); });

function renderTasks(scroll=true){
  const goal = $("#goal").value.trim();
  if(!goal){ toast("اكتب الهدف الأول"); return; }
  state.distributed = true; saveState();
  $("#tasksSection").hidden = false;
  $("#tasks").innerHTML = MEMBERS.map(m=>`
    <div class="task" data-id="${m.id}">
      <div class="task-head">
        <div class="avatar" style="background:${m.color}">${m.mark}</div>
        <div><h3>${m.name}</h3><div class="deliver">المطلوب منه: ${m.deliver}</div></div>
      </div>
      <textarea class="prompt" readonly>${esc(m.task(goal))}</textarea>
      <div class="row">
        <button class="btn btn-ghost btn-small act-copy">انسخ المهمة</button>
        ${m.url?`<a class="btn btn-ghost btn-small" href="${m.url}" target="_blank" rel="noopener">افتح ${m.name} المجاني</a>`:""}
        ${m.id!=="borio"?`<button class="btn btn-ghost btn-small act-run">شغّله من هنا</button>`:""}
      </div>
      <textarea class="result" placeholder="الزق نتيجة ${m.name} هنا لما ترجع…">${esc(state.results[m.id]||"")}</textarea>
      <select class="status">
        ${["لسه ما بدأش","بعتّ المهمة","النتيجة رجعت"].map(s=>
          `<option ${state.status[m.id]===s?"selected":""}>${s}</option>`).join("")}
      </select>
    </div>`).join("");
  document.querySelectorAll(".task").forEach(card=>{
    const id = card.dataset.id;
    const member = MEMBERS.find(m=>m.id===id);
    card.querySelector(".act-copy").onclick=()=>copyText(card.querySelector(".prompt").value,"مهمة "+member.name+" اتنسخت ✅");
    const runBtn = card.querySelector(".act-run");
    if(runBtn) runBtn.onclick=()=>runMember(member,card,runBtn);
    const result = card.querySelector(".result"), status = card.querySelector(".status");
    result.addEventListener("input",()=>{
      state.results[id]=result.value;
      if(result.value.trim() && status.value!=="النتيجة رجعت") status.value="النتيجة رجعت";
      state.status[id]=status.value; saveState(); renderProgress();
    });
    status.addEventListener("change",()=>{ state.status[id]=status.value; saveState(); renderProgress(); });
  });
  renderProgress();
  if(scroll) $("#tasksSection").scrollIntoView({behavior:"smooth",block:"start"});
}
function renderProgress(){
  const done = MEMBERS.filter(m=>(state.results[m.id]||"").trim()).length;
  $("#progressBar").style.width = (done/MEMBERS.length*100)+"%";
  $("#progressText").textContent = done===0 ? "لسه مفيش نتائج رجعت."
    : done<MEMBERS.length ? `رجع ${done} من ${MEMBERS.length} — كمّل الباقي.`
    : "الفريق كله رجع ✅ نزّل ملف الشغل وابعه لبوريو للدمج والتنفيذ.";
}
$("#distribute").onclick = ()=>renderTasks(true);
if(state.distributed && state.goal) renderTasks(false);

const KEY_IDS = ["gemini","openai","claude","grok"];
function loadKeys(){
  const keys = store.get("keys",{});
  KEY_IDS.forEach(id=>{ $("#key-"+id).value = keys[id]||""; });
  if(keys.modelGemini) $("#model-gemini").value = keys.modelGemini;
  $("#paidAck").checked = !!keys.paidAck;
}
function currentKeys(){
  const keys={}; KEY_IDS.forEach(id=>keys[id]=$("#key-"+id).value.trim());
  keys.modelGemini=$("#model-gemini").value.trim(); keys.paidAck=$("#paidAck").checked;
  return keys;
}
loadKeys();
$("#saveKeys").onclick=()=>{ store.set("keys",currentKeys()); toast("المفاتيح اتحفظت على الجهاز ✅"); };
$("#clearKeys").onclick=()=>{ store.del("keys"); KEY_IDS.forEach(id=>$("#key-"+id).value="");
  $("#paidAck").checked=false; toast("المفاتيح اتمسحت من الجهاز"); };

async function runMember(member,card,btn){
  const keys = currentKeys(); store.set("keys",keys);
  const prompt = card.querySelector(".prompt").value;
  const result = card.querySelector(".result");
  if(member.id!=="gemini" && !keys.paidAck){
    toast(member.name+" مجاني في تطبيقه — انسخ المهمة وافتحه، أو علّم على إقرار المدفوع في المفاتيح");
    return;
  }
  if(!keys[member.id]){
    toast(member.id==="gemini" ? "حط مفتاح جيميناي المجاني في إعداد المفاتيح الأول"
                               : "مفيش مفتاح محطوط لـ"+member.name);
    return;
  }
  btn.disabled=true; const old=btn.textContent; btn.textContent="بيشتغل…";
  try{
    let text="";
    if(member.id==="gemini"){
      const model = keys.modelGemini || "gemini-3.5-flash-lite";
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-goog-api-key":keys.gemini},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})
      });
      const data = await r.json().catch(()=>({}));
      if(!r.ok) throw new Error((data.error&&data.error.message)||("خطأ "+r.status));
      text = (((data.candidates||[])[0]||{}).content?.parts||[]).map(p=>p.text||"").join("").trim();
    } else if(member.id==="chatgpt" || member.id==="grok"){
      const isGrok = member.id==="grok";
      const r = await fetch(isGrok?"https://api.x.ai/v1/chat/completions":"https://api.openai.com/v1/chat/completions",{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+keys[member.id]},
        body:JSON.stringify({model:isGrok?"grok-4.3":"gpt-6-luna",messages:[{role:"user",content:prompt}]})
      });
      const data = await r.json().catch(()=>({}));
      if(!r.ok) throw new Error((data.error&&data.error.message)||("خطأ "+r.status));
      text = (data.choices?.[0]?.message?.content||"").trim();
    } else if(member.id==="claude"){
      const r = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":keys.claude,
                 "anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({model:"claude-haiku-5-5",max_tokens:2000,messages:[{role:"user",content:prompt}]})
      });
      const data = await r.json().catch(()=>({}));
      if(!r.ok) throw new Error((data.error&&data.error.message)||("خطأ "+r.status));
      text = (data.content||[]).map(p=>p.text||"").join("").trim();
    }
    if(!text) throw new Error("رجع رد فاضي");
    result.value = text;
    result.dispatchEvent(new Event("input"));
    toast("نتيجة "+member.name+" وصلت ✅");
  }catch(e){
    toast("ما اشتغلش: "+e.message);
  }finally{ btn.disabled=false; btn.textContent=old; }
}

function workFile(){
  const goal=$("#goal").value.trim()||"(لسه ما اتكتبش هدف)";
  let out="# شغل فريق الذكاء\n\n## الهدف\n"+goal+"\n";
  MEMBERS.forEach(m=>{
    out+="\n## "+m.name+" — "+m.deliver+"\n\n### المهمة\n"+m.task(goal)+
         "\n\n### النتيجة\n"+((state.results[m.id]||"").trim()||"(لسه ما رجعتش)")+"\n";
  });
  out+="\n## قرار عبدالرحمن\n"+(state.approval||"لسه ما اعتمدتش")+"\n\n## طلب الدمج لبوريو\nانت مدير الفريق. راجع نتائج الفريق دي، ادمج الصح، وقولي خطة تنفيذ خطوة بخطوة وايه اللي محتاج موافقتي قبل التنفيذ أو النشر. مجاني بس، وأي نص ديني يتحقق حرفيًا قبل ما يدخل التطبيق.\n";
  return out;
}
$("#exportBtn").onclick=()=>{
  const blob=new Blob([workFile()],{type:"text/markdown;charset=utf-8"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
  a.download="ai-team-work.md"; a.click(); URL.revokeObjectURL(a.href);
  toast("ملف الشغل نزل ✅");
};
$("#copySynthesis").onclick=()=>copyText(workFile(),"طلب الدمج اتنسخ — الزقه لبوريو في المحادثة ✅");
$("#resetBtn").onclick=()=>{
  if(!confirm("نبدأ من جديد؟ الهدف والنتائج المحفوظة على الجهاز هتتمسح، والمفاتيح هتفضل.")) return;
  state={goal:"",results:{},status:{},distributed:false,approval:"لسه ما اعتمدتش"}; saveState(); $("#approval").value=state.approval;
  $("#goal").value=""; $("#tasksSection").hidden=true; toast("بدأنا من جديد");
};
