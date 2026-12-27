const MEMBERS = [
  {id:"borio", name:"بوريو", mark:"ب", color:"linear-gradient(135deg,#0ea5e9,#2563eb)",
   role:"مدير الفريق والمنفّذ: يجهّز المهمة، يراجع نتيجة جيميناي، يدمج الصح، وينفّذ بعد موافقتك.",
   chip:["ok","معاك هنا في المحادثة"], deliver:"مراجعة ودمج وتنفيذ",
   task:g=>`انت بوريو، مديري ومنفّذي. الهدف: ${g}\nراجع نتيجة جيميناي اللي هرجع لك بيها، ادمج الصح، وقولي خطة تنفيذ خطوة بخطوة في قرآنيجرام، وايه اللي محتاج موافقتي قبل النشر. مجاني بس، ومن غير أي بيانات أعضاء.`},
  {id:"gemini", name:"جيميناي", mark:"✦", color:"linear-gradient(135deg,#6366f1,#a855f7)",
   role:"البحث والصياغة والمراجعة الأولية: معلومات بمصادر، نصوص جاهزة، وملاحظات قبل ما بوريو يراجع.",
   chip:["key","يشتغل من هنا بمفتاح مجاني"], deliver:"بحث وصياغة ومراجعة أولية",
   task:g=>`ساعدني في الهدف ده لتطبيق قرآنيجرام: ${g}\nدورك: ابحث وهات معلومات حقيقية بمصادرها من غير ما تخترع أرقام، واكتب أي نصوص أو كابشنات لازمة بالعربي البسيط، وبعدين اديني مراجعة أولية: أخطاء محتملة وحالات طرفية وقائمة فحص قصيرة. ممنوع تقترح أي حاجة بفلوس، وممنوع تذكر إن أي خدمة مجانية أو مدفوعة في النصوص الجاهزة للنشر. لو فيه نص ديني سيبه فاضي واكتب «يحتاج تحقق» بدل ما تخترعه. رتّب ردك بعناوين واضحة بالعربي.`},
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
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),3400); }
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
        ${m.id==="gemini"
          ? `<button class="btn btn-main btn-small act-run">شغّل جيميناي من هنا</button>`
          : `<span class="hint" style="margin:0">بوريو معاك في المحادثة — بعد نتيجة جيميناي انسخ طلب الدمج من تحت وابعته له.</span>`}
      </div>
      <textarea class="result" placeholder="${m.id==="gemini"?"نتيجة جيميناي هتظهر هنا لوحدها لما تشغّله…":"ملاحظاتك لبوريو هنا لو حابب…"}">${esc(state.results[m.id]||"")}</textarea>
      <select class="status">
        ${["لسه ما بدأش","بيشتغل","النتيجة رجعت"].map(s=>
          `<option ${state.status[m.id]===s?"selected":""}>${s}</option>`).join("")}
      </select>
    </div>`).join("");
  document.querySelectorAll(".task").forEach(card=>{
    const id = card.dataset.id;
    const member = MEMBERS.find(m=>m.id===id);
    const runBtn = card.querySelector(".act-run");
    if(runBtn) runBtn.onclick=()=>runGemini(member,card,runBtn);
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
  const done = (state.results.gemini||"").trim() ? 1 : 0;
  $("#progressBar").style.width = (done*100)+"%";
  $("#progressText").textContent = done===0
    ? "لسه نتيجة جيميناي ما رجعتش — شغّله من الزرار اللي تحت."
    : "نتيجة جيميناي رجعت ✅ انسخ طلب الدمج من تحت وابعته لبوريو يراجع وينفّذ بعد موافقتك.";
}
$("#distribute").onclick = ()=>renderTasks(true);
if(state.distributed && state.goal) renderTasks(false);

function loadKeys(){
  const old = store.get("keys",{});
  // تنضيف: مفاتيح اللي اتشالوا ما تفضلش محفوظة على الجهاز.
  const keys = {gemini: old.gemini||"", modelGemini: old.modelGemini||""};
  if(Object.keys(old).length) store.set("keys",keys);
  $("#key-gemini").value = keys.gemini;
  if(keys.modelGemini) $("#model-gemini").value = keys.modelGemini;
  updateKeyHint();
}
function currentKeys(){
  return {gemini:$("#key-gemini").value.trim(), modelGemini:$("#model-gemini").value.trim()};
}
function updateKeyHint(){
  const has = !!$("#key-gemini").value.trim();
  $("#keyHint").textContent = has
    ? "المفتاح محطوط ✅ جيميناي جاهز يشتغل من هنا."
    : "لسه مفيش مفتاح — هاته مجانًا من Google AI Studio والزقه هنا مرة واحدة، وبعدها جيميناي يشتغل من جوه الصفحة على طول.";
}
loadKeys();
$("#key-gemini").addEventListener("input",updateKeyHint);
$("#saveKeys").onclick=()=>{ store.set("keys",currentKeys()); updateKeyHint(); toast("مفتاح جيميناي اتحفظ على الجهاز ✅"); };
$("#clearKeys").onclick=()=>{ store.del("keys"); $("#key-gemini").value=""; updateKeyHint(); toast("المفتاح اتمسح من الجهاز"); };

async function runGemini(member,card,btn){
  const keys = currentKeys(); store.set("keys",keys); updateKeyHint();
  const prompt = card.querySelector(".prompt").value;
  const result = card.querySelector(".result");
  const status = card.querySelector(".status");
  if(!keys.gemini){
    toast("حط مفتاح جيميناي المجاني الأول — قسم المفتاح اللي تحت");
    $("#keysSection").scrollIntoView({behavior:"smooth",block:"start"});
    $("#key-gemini").focus();
    return;
  }
  btn.disabled=true; const old=btn.textContent; btn.textContent="جيميناي بيشتغل…";
  status.value="بيشتغل"; state.status[member.id]=status.value; saveState();
  try{
    const model = keys.modelGemini || "gemini-3.5-flash-lite";
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":keys.gemini},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})
    });
    const data = await r.json().catch(()=>({}));
    if(!r.ok) throw new Error((data.error&&data.error.message)||("خطأ "+r.status));
    const text = (((data.candidates||[])[0]||{}).content?.parts||[]).map(p=>p.text||"").join("").trim();
    if(!text) throw new Error("رجع رد فاضي");
    result.value = text;
    result.dispatchEvent(new Event("input"));
    toast("نتيجة جيميناي وصلت ✅");
  }catch(e){
    status.value="لسه ما بدأش"; state.status[member.id]=status.value; saveState();
    toast("ما اشتغلش: "+e.message);
  }finally{ btn.disabled=false; btn.textContent=old; }
}

function workFile(){
  const goal=$("#goal").value.trim()||"(لسه ما اتكتبش هدف)";
  let out="# شغل مجلس الذكاء — بوريو وجيميناي\n\n## الهدف\n"+goal+"\n";
  MEMBERS.forEach(m=>{
    out+="\n## "+m.name+" — "+m.deliver+"\n\n### المهمة\n"+m.task(goal)+
         "\n\n### النتيجة\n"+((state.results[m.id]||"").trim()||"(لسه ما رجعتش)")+"\n";
  });
  out+="\n## قرار عبدالرحمن\n"+(state.approval||"لسه ما اعتمدتش")+"\n\n## طلب الدمج لبوريو\nانت مدير الفريق. راجع نتيجة جيميناي دي، ادمج الصح، وقولي خطة تنفيذ خطوة بخطوة وايه اللي محتاج موافقتي قبل التنفيذ أو النشر. مجاني بس، وأي نص ديني يتحقق حرفيًا قبل ما يدخل التطبيق.\n";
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
  if(!confirm("نبدأ من جديد؟ الهدف والنتائج المحفوظة على الجهاز هتتمسح، والمفتاح هيفضل.")) return;
  state={goal:"",results:{},status:{},distributed:false,approval:"لسه ما اعتمدتش"}; saveState(); $("#approval").value=state.approval;
  $("#goal").value=""; $("#tasksSection").hidden=true; toast("بدأنا من جديد");
};
