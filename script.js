// Supabase public project configuration
const SUPABASE_URL = "https://hwcajmwiuhxhhlgirrbk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_QkEgXjoiCSH8zHiIRd56VQ_LGoKxCJR";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (id) => document.getElementById(id);
const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function say(id,msg){$(id).textContent=msg}
function formData(form){return Object.fromEntries(new FormData(form).entries())}

async function loadPublic(){
  const {data:p}=await db.from("candidate_profile").select("*").eq("id",true).maybeSingle();
  if(p){
    $("heroName").textContent=p.name||"মো: সুলতান মাঝি";
    $("heroPosition").textContent=(p.position||"মেম্বার")+" পদপ্রার্থী";
    $("heroAddress").textContent=p.address||"";
    $("profileName").textContent=p.name||"মো: সুলতান মাঝি";
    $("profileBio").textContent=p.biography||p.profession||"";
    const fields=[["পিতার নাম",p.father_name],["মাতার নাম",p.mother_name],["শিক্ষা",p.education],["পেশা",p.profession],["ঠিকানা",p.address]];
    $("profileDetails").innerHTML=fields.filter(x=>x[1]).map(x=>`<span><b>${x[0]}:</b> ${esc(x[1])}</span>`).join("");
  }
  const {data:news}=await db.from("news").select("*").order("created_at",{ascending:false});
  $("newsList").innerHTML=news?.length?news.map(n=>`<article class="info-card"><h3>${esc(n.title)}</h3><p>${esc(n.content)}</p></article>`).join(""):'<p class="muted">এখনো কোনো আপডেট প্রকাশ করা হয়নি।</p>';
  const {data:pledges}=await db.from("pledges").select("*").order("created_at",{ascending:false});
  $("pledgeList").innerHTML=pledges?.length?pledges.map(p=>`<article class="info-card"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></article>`).join(""):'<p class="muted">অঙ্গীকারের তথ্য শিগগিরই প্রকাশ করা হবে।</p>';
}
async function checkSession(){
  const {data:{session}}=await db.auth.getSession();
  showSession(session);
}
function showSession(session){
  const ok=session && session.user?.email==="iamfarhan.bd@gmail.com";
  $("loginPanel").classList.toggle("hidden",!!ok);
  $("dashboard").classList.toggle("hidden",!ok);
  if(ok) loadAdmin();
}
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault(); say("loginMessage","লগইন হচ্ছে...");
  const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
  if(error){say("loginMessage","লগইন হয়নি: "+error.message);return}
  if(data.user.email!=="iamfarhan.bd@gmail.com"){await db.auth.signOut();say("loginMessage","এই ইমেইলের অ্যাডমিন অনুমতি নেই।");return}
  say("loginMessage","সফলভাবে লগইন হয়েছে।");showSession(data.session);
});
$("logoutBtn").addEventListener("click",async()=>{await db.auth.signOut();showSession(null);say("loginMessage","লগআউট হয়েছে।")});

$("profileForm").addEventListener("submit",async e=>{
  e.preventDefault();const d=formData(e.target);d.id=true;
  const {error}=await db.from("candidate_profile").upsert(d,{onConflict:"id"});
  say("profileMessage",error?"সমস্যা: "+error.message:"প্রার্থীর তথ্য সংরক্ষণ হয়েছে।");
  if(!error)loadPublic();
});
async function addRow(table,form,msg,fields){
  const d=formData(form);const {error}=await db.from(table).insert(d);
  say(msg,error?"সমস্যা: "+error.message:"সফলভাবে যোগ হয়েছে।");
  if(!error){form.reset();loadPublic();loadAdmin()}
}
$("newsForm").addEventListener("submit",e=>{e.preventDefault();addRow("news",e.target,"newsMessage")});
$("pledgeForm").addEventListener("submit",e=>{e.preventDefault();addRow("pledges",e.target,"pledgeMessage")});
$("galleryForm").addEventListener("submit",e=>{e.preventDefault();addRow("gallery",e.target,"galleryMessage")});

async function listAdmin(table,container){
  const {data,error}=await db.from(table).select("*").order("created_at",{ascending:false});
  if(error){$(container).textContent=error.message;return}
  $(container).innerHTML=(data||[]).map(row=>{
    const label=esc(row.title||row.caption||row.image_url||"আইটেম");
    return `<div class="admin-row"><span>${label}</span><button class="delete-btn" data-table="${table}" data-id="${row.id}">মুছুন</button></div>`;
  }).join("");
}
async function loadAdmin(){
  await listAdmin("news","adminNews");await listAdmin("pledges","adminPledges");await listAdmin("gallery","adminGallery");
  const {data:p}=await db.from("candidate_profile").select("*").eq("id",true).maybeSingle();
  if(p){const f=$("profileForm");Object.keys(p).forEach(k=>{if(f.elements[k])f.elements[k].value=p[k]??""})}
}
document.addEventListener("click",async e=>{
  const b=e.target.closest(".delete-btn");if(!b)return;
  if(!confirm("এই তথ্যটি মুছে ফেলবেন?"))return;
  const {error}=await db.from(b.dataset.table).delete().eq("id",b.dataset.id);
  if(error)alert("মুছতে সমস্যা: "+error.message);else{loadPublic();loadAdmin()}
});
function countdown(){
  const target=new Date("2027-01-21T00:00:00+06:00").getTime(),now=Date.now(),diff=Math.max(0,target-now);
  $("days").textContent=Math.floor(diff/86400000);$("hours").textContent=Math.floor(diff%86400000/3600000);
  $("minutes").textContent=Math.floor(diff%3600000/60000);$("seconds").textContent=Math.floor(diff%60000/1000);
}
loadPublic();checkSession();countdown();setInterval(countdown,1000);
