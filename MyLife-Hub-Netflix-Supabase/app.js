(() => {
  const LABELS={movies:'Movies',songs:'Songs',investments:'Investments',subscriptions:'Subscriptions',utilities:'Utilities',bank_accounts:'Bank Accounts',birthdays:'Birthdays'};
  const $=id=>document.getElementById(id); let db,profiles=[],records=[],profile=null,view='dashboard',channel;
  const e={};
  document.addEventListener('DOMContentLoaded',init);

  async function init(){
    ['profileScreen','appScreen','profileGrid','addProfileBtn','switchProfileBtn','syncStatus','heroTitle','heroAddBtn','sectionAddBtn','sectionEyebrow','sectionTitle','dashboardView','categoryView','statsGrid','recentGrid','recordGrid','emptyState','recordDialog','recordForm','recordDialogTitle','recordId','recordTitle','recordDetails','recordAmount','recordDate','recordImage','profileDialog','profileForm','profileName','profileRole','profileColor','toast','navTabs'].forEach(x=>e[x]=$(x));
    bind(); animateCanvas();
    try{
      const c=window.MYLIFE_CONFIG;
      if(!window.supabase) throw Error('Supabase library did not load.');
      if(!c||c.supabaseUrl.includes('PASTE_')) throw Error('Paste your Supabase Project URL in supabase-config.js.');
      if(c.supabasePublishableKey.includes('PASTE_')) throw Error('Paste your Supabase publishable key in supabase-config.js.');
      db=window.supabase.createClient(c.supabaseUrl,c.supabasePublishableKey,{auth:{persistSession:false}});
      await refresh(); subscribe(); status('Live sync on','online'); renderProfiles();
    }catch(err){console.error(err);status('Setup required','error');e.profileGrid.innerHTML=`<div class="empty"><h3>Setup required</h3><p>${esc(err.message)}</p></div>`;toast(err.message)}
  }

  function bind(){
    e.addProfileBtn.onclick=()=>e.profileDialog.showModal(); e.switchProfileBtn.onclick=switchProfile;
    e.heroAddBtn.onclick=openAdd; e.sectionAddBtn.onclick=openAdd; e.recordForm.onsubmit=saveRecord; e.profileForm.onsubmit=saveProfile;
    e.navTabs.onclick=ev=>{const b=ev.target.closest('.tab');if(!b)return;view=b.dataset.view;activeNav();render()};
    document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
  }

  async function refresh(){await Promise.all([loadProfiles(),loadRecords()]);if(profile)render()}
  async function loadProfiles(){const{data,error}=await db.from('family_profiles').select('*').eq('household_id',window.MYLIFE_CONFIG.householdId).order('created_at');if(error)throw error;profiles=data||[]}
  async function loadRecords(){const{data,error}=await db.from('household_records').select('*').eq('household_id',window.MYLIFE_CONFIG.householdId).order('created_at',{ascending:false});if(error)throw error;records=data||[]}
  function subscribe(){channel=db.channel('mylife-live').on('postgres_changes',{event:'*',schema:'public',table:'family_profiles',filter:`household_id=eq.${window.MYLIFE_CONFIG.householdId}`},async()=>{await loadProfiles();renderProfiles()}).on('postgres_changes',{event:'*',schema:'public',table:'household_records',filter:`household_id=eq.${window.MYLIFE_CONFIG.householdId}`},async()=>{await loadRecords();if(profile)render();toast('Updated from another device')}).subscribe(s=>{if(s==='SUBSCRIBED')status('Live sync on','online');if(['CHANNEL_ERROR','TIMED_OUT'].includes(s))status('Sync interrupted','error')})}

  function renderProfiles(){
    if(!profiles.length){e.profileGrid.innerHTML='<div class="empty"><h3>No profiles yet</h3><p>Create the first family profile.</p></div>';return}
    e.profileGrid.innerHTML=profiles.map(p=>`<button class="profile-card" data-id="${p.id}"><div class="avatar" style="background:${esc(p.avatar_color||'#e50914')}">${esc((p.name||'?')[0].toUpperCase())}</div><div class="profile-name">${esc(p.name)}</div><div class="profile-role">${esc(p.role||'Family member')}</div></button>`).join('');
    e.profileGrid.querySelectorAll('.profile-card').forEach(b=>b.onclick=()=>activate(b.dataset.id));
  }
  function activate(id){profile=profiles.find(p=>p.id===id);if(!profile)return;e.profileScreen.classList.add('hidden');e.appScreen.classList.remove('hidden');e.switchProfileBtn.textContent=profile.name;e.heroTitle.textContent=`Welcome, ${profile.name}`;view='dashboard';activeNav();render()}
  function switchProfile(){profile=null;e.appScreen.classList.add('hidden');e.profileScreen.classList.remove('hidden');renderProfiles()}
  function activeNav(){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.view===view))}
  function render(){view==='dashboard'?renderDashboard():renderCategory(view)}
  function renderDashboard(){e.dashboardView.classList.remove('hidden');e.categoryView.classList.add('hidden');e.sectionEyebrow.textContent='OVERVIEW';e.sectionTitle.textContent='Your household at a glance';e.statsGrid.innerHTML=Object.entries(LABELS).map(([k,v])=>`<article class="stat-card"><strong>${records.filter(r=>r.category===k).length}</strong><span>${v}</span></article>`).join('');e.recentGrid.innerHTML=records.slice(0,5).map(card).join('')||'<div class="empty"><h3>No shared records yet</h3><p>Add something from any device.</p></div>';wire(e.recentGrid)}
  function renderCategory(cat){e.dashboardView.classList.add('hidden');e.categoryView.classList.remove('hidden');e.sectionEyebrow.textContent='SHARED COLLECTION';e.sectionTitle.textContent=LABELS[cat];const list=records.filter(r=>r.category===cat);e.recordGrid.innerHTML=list.map(card).join('');e.emptyState.classList.toggle('hidden',list.length>0);wire(e.recordGrid)}
  function card(r){const img=r.image_url?`style="background-image:url('${attr(r.image_url)}')"`:'';const val=r.amount!=null?`₹${Number(r.amount).toLocaleString()}`:(r.event_date?new Date(r.event_date+'T00:00:00').toLocaleDateString():'');return `<article class="media-card"><div class="card-image" ${img}></div><div class="card-body"><div class="card-meta"><span>${esc(LABELS[r.category]||r.category)}</span><span>${esc(val)}</span></div><h3>${esc(r.title)}</h3><p>${esc(r.details||'No additional details')}</p><div class="card-actions"><button class="edit-btn" data-edit="${r.id}">Edit</button><button class="delete-btn" data-delete="${r.id}">Delete</button></div></div></article>`}
  function wire(root){root.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openEdit(b.dataset.edit));root.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>removeRecord(b.dataset.delete))}

  function openAdd(){if(view==='dashboard')view='movies';e.recordForm.reset();e.recordId.value='';e.recordDialogTitle.textContent='Add item';e.recordDialog.showModal()}
  function openEdit(id){const r=records.find(x=>x.id===id);if(!r)return;view=r.category;e.recordId.value=r.id;e.recordTitle.value=r.title||'';e.recordDetails.value=r.details||'';e.recordAmount.value=r.amount??'';e.recordDate.value=r.event_date||'';e.recordImage.value=r.image_url||'';e.recordDialogTitle.textContent='Edit item';e.recordDialog.showModal()}
  async function saveRecord(ev){ev.preventDefault();const id=e.recordId.value,p={household_id:window.MYLIFE_CONFIG.householdId,category:view,title:e.recordTitle.value.trim(),details:e.recordDetails.value.trim()||null,amount:e.recordAmount.value===''?null:Number(e.recordAmount.value),event_date:e.recordDate.value||null,image_url:e.recordImage.value.trim()||null,created_by_profile_id:profile?.id||null,updated_at:new Date().toISOString()};try{const q=id?db.from('household_records').update(p).eq('id',id):db.from('household_records').insert(p);const{error}=await q;if(error)throw error;e.recordDialog.close();await loadRecords();render();toast(id?'Item updated':'Item added')}catch(err){console.error(err);toast(err.message)}}
  async function removeRecord(id){if(!confirm('Delete this item from the shared database?'))return;const{error}=await db.from('household_records').delete().eq('id',id);if(error)return toast(error.message);await loadRecords();render();toast('Item deleted')}
  async function saveProfile(ev){ev.preventDefault();const{error}=await db.from('family_profiles').insert({household_id:window.MYLIFE_CONFIG.householdId,name:e.profileName.value.trim(),role:e.profileRole.value,avatar_color:e.profileColor.value});if(error)return toast(error.message);e.profileDialog.close();e.profileForm.reset();await loadProfiles();renderProfiles();toast('Profile created')}
  function status(t,c=''){e.syncStatus.textContent=t;e.syncStatus.className=c}
  function toast(t){e.toast.textContent=t;e.toast.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.toast.classList.remove('show'),2500)}
  function esc(v){return String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;')}
  function attr(v){return String(v??'').replaceAll("'",'%27').replaceAll('"','%22')}

  function animateCanvas(){const c=$('bgCanvas'),x=c.getContext('2d');let pts=[];function size(){const d=devicePixelRatio||1;c.width=innerWidth*d;c.height=innerHeight*d;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';x.setTransform(d,0,0,d,0,0);pts=Array.from({length:Math.min(40,Math.floor(innerWidth/30))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2+.4,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,a:Math.random()*.3+.05}))}function draw(){x.clearRect(0,0,innerWidth,innerHeight);pts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=innerWidth;if(p.x>innerWidth)p.x=0;if(p.y<0)p.y=innerHeight;if(p.y>innerHeight)p.y=0;x.beginPath();x.fillStyle=`rgba(255,255,255,${p.a})`;x.arc(p.x,p.y,p.r,0,Math.PI*2);x.fill()});requestAnimationFrame(draw)}size();draw();addEventListener('resize',size)}
})();
