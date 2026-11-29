(() => {
  const cfg = window.APP_CONFIG || {};
  const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.startsWith("DEINE_") && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.startsWith("DEIN_");
  const $ = id => document.getElementById(id);
  let db = null, currentRound = null, currentRoundCreator = false, restaurants = [], dishes = [];
  const show = id => { ["home","createPanel","roundPanel","adminPanel"].forEach(x => $(x).classList.toggle("hidden", x !== id)); window.scrollTo(0,0); };
  const toast = msg => { $("toast").textContent=msg; $("toast").classList.remove("hidden"); setTimeout(()=>$("toast").classList.add("hidden"),2600); };
  const euro = n => Number(n||0).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
  const escapeHtml = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fail = (id,e) => { $(id).textContent=e?.message || String(e); };
  async function init(){
    if(!configured){ $("roundList").innerHTML='<p class="muted">Die App-Oberfläche ist bereit. Für gemeinsame Bestellungen muss zuerst Supabase verbunden werden. Die Einrichtung steht in der README.</p>'; return; }
    db = window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
    let {data:sessionData}=await db.auth.getSession();
    if(!sessionData.session){const {error}=await db.auth.signInAnonymously();if(error)throw error;}
    const {data:userData}=await db.auth.getUser(); window._userId=userData.user?.id;
    await loadRestaurants(); await loadRounds();
    db.auth.onAuthStateChange((_event, session)=>{window._userId=session?.user?.id||null;});
  }
  async function loadRestaurants(){
    const {data,error}=await db.from("restaurants").select("*").eq("active",true).order("name");
    if(error) throw error; restaurants=data||[];
    $("restaurantSelect").innerHTML=restaurants.map(r=>`<option value="${r.id}">${escapeHtml(r.name)}</option>`).join("") || '<option value="">Noch keine Restaurants vorhanden</option>';
    $("adminRestaurantSelect").innerHTML=restaurants.map(r=>`<option value="${r.id}">${escapeHtml(r.name)}</option>`).join("");
    renderAdminRestaurants();
  }
  async function loadRounds(){
    const {data,error}=await db.from("rounds").select("id,title,code,status,deadline,created_at,restaurants(name)").eq("status","open").order("created_at",{ascending:false});
    if(error){$("roundList").textContent=error.message;return}
    $("roundList").innerHTML=(data||[]).map(r=>`<div class="list-card"><div><strong>${escapeHtml(r.title)}</strong><small>${escapeHtml(r.restaurants?.name||"Restaurant")} · Code ${escapeHtml(r.code)}${r.deadline?" · bis "+new Date(r.deadline).toLocaleString("de-DE"):""}</small></div><button data-open="${r.code}">Öffnen</button></div>`).join("") || '<p class="muted">Aktuell gibt es keine offenen Bestellrunden.</p>';
    document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openRound(b.dataset.open));
  }
  async function openRound(code){
    if(!db){toast("Bitte zuerst Supabase einrichten.");return}
    const {data,error}=await db.from("rounds").select("*,restaurants(name)").eq("code",code.trim().toUpperCase()).maybeSingle();
    if(error||!data){toast(error?.message||"Bestellrunde nicht gefunden.");return}
    currentRound=data;
    const {data:u}=await db.auth.getUser(); currentRoundCreator=!!u.user && u.user.id===data.created_by;
    $("roundRestaurant").textContent=data.restaurants?.name||"";
    $("roundHeading").textContent=data.title;
    $("roundMeta").textContent=(data.deadline?"Bestellschluss: "+new Date(data.deadline).toLocaleString("de-DE"):"Kein Bestellschluss festgelegt");
    $("roundStatus").textContent=data.status==="open"?"Offen":"Geschlossen";
    $("roundStatus").classList.toggle("closed",data.status!=="open");
    $("shareCode").textContent=data.code;
    $("creatorControls").classList.toggle("hidden",!currentRoundCreator||data.status!=="open");
    $("orderForm").classList.toggle("hidden",data.status!=="open");
    const {data:menu,error:menuError}=await db.from("menu_items").select("*").eq("restaurant_id",data.restaurant_id).eq("active",true).order("name");
    if(menuError){toast(menuError.message);return} dishes=menu||[];
    $("dishSelect").innerHTML=dishes.map(d=>`<option value="${d.id}" data-price="${d.price}">${escapeHtml(d.name)} · ${euro(d.price)}</option>`).join("")||'<option value="">Keine Gerichte hinterlegt</option>';
    if(dishes[0]) $("dishPrice").value=dishes[0].price; $("dishPrice").readOnly=true;
    $("dishSelect").onchange=()=>{const d=dishes.find(x=>x.id===$("dishSelect").value);if(d)$("dishPrice").value=d.price};
    show("roundPanel"); await loadOrders();
  }
  async function loadOrders(){
    const {data,error}=await db.from("order_items").select("*").eq("round_id",currentRound.id).order("created_at");
    if(error){$("ordersView").textContent=error.message;return}
    const rows=data||[]; const grouped={};
    rows.forEach(x=>(grouped[x.user_name]??=[]).push(x));
    $("ordersView").innerHTML=Object.keys(grouped).length?Object.entries(grouped).map(([name,items])=>`<div class="order-person"><h3>${escapeHtml(name)} <small>· ${euro(items.reduce((s,x)=>s+x.unit_price*x.quantity,0))}</small></h3>${items.map(x=>`<div class="order-line"><div><strong>${x.quantity} × ${escapeHtml(x.dish_name)}</strong><small>${x.notes?escapeHtml(x.notes)+" · ":""}${euro(x.unit_price)} pro Stück</small></div>${x.owner_id===window._userId?`<button data-del="${x.id}">Entfernen</button>`:""}</div>`).join("")}</div>`).join(""):'<p class="muted">Noch keine Bestellungen. Du kannst die erste aufgeben.</p>';
    document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>deleteOrder(b.dataset.del));
    const sums={}; rows.forEach(x=>{const key=x.dish_name+"||"+(x.notes||""); if(!sums[key])sums[key]={name:x.dish_name,notes:x.notes,qty:0,total:0};sums[key].qty+=x.quantity;sums[key].total+=x.unit_price*x.quantity});
    $("summaryView").innerHTML=Object.values(sums).map(x=>`<div class="summary-line"><div><strong>${x.qty} × ${escapeHtml(x.name)}</strong>${x.notes?`<small>Sonderwunsch: ${escapeHtml(x.notes)}</small>`:""}</div><strong>${euro(x.total)}</strong></div>`).join("")||'<p class="muted">Noch keine Einträge.</p>';
    $("grandTotal").textContent=euro(rows.reduce((s,x)=>s+x.unit_price*x.quantity,0));
  }
  async function deleteOrder(id){const {error}=await db.from("order_items").delete().eq("id",id);if(error)toast(error.message);else{toast("Eintrag entfernt.");loadOrders()}}
  $("showCreate").onclick=()=>show("createPanel");
  document.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>show("home"));
  $("refresh").onclick=loadRounds; $("reloadRound").onclick=loadOrders;
  $("joinBtn").onclick=()=>openRound($("joinCode").value);
  $("createRound").onclick=async()=>{
    try{
      $("createError").textContent="";
      if(!db)throw Error("Supabase ist noch nicht eingerichtet.");
      const name=$("creatorName").value.trim(),restaurant_id=$("restaurantSelect").value,title=$("roundTitle").value.trim();
      if(!name||!restaurant_id||!title)throw Error("Bitte Name, Restaurant und Rundenname ausfüllen.");
      const {data:auth,error:ae}=await db.auth.getSession();if(ae)throw ae;
      if(!auth.session){const {error}=await db.auth.signInAnonymously();if(error)throw error}
      const {data:u}=await db.auth.getUser();
      const code=Math.random().toString(36).slice(2,8).toUpperCase();
      const {data,error}=await db.from("rounds").insert({title,restaurant_id,code,deadline:$("deadline").value||null,created_by:u.user.id,creator_name:name,status:"open"}).select().single();
      if(error)throw error; await openRound(data.code);
    }catch(e){fail("createError",e)}
  };
  $("addOrder").onclick=async()=>{
    try{
      $("orderError").textContent="";
      const name=$("orderName").value.trim(), dish=dishes.find(x=>x.id===$("dishSelect").value),qty=Number($("dishQty").value),price=Number(dish?.price);
      if(!name||!dish||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0)throw Error("Bitte Name, Gericht, gültige Anzahl und Preis angeben.");
      let {data:session}=await db.auth.getSession();if(!session.session){const {error}=await db.auth.signInAnonymously();if(error)throw error}
      const {data:u}=await db.auth.getUser();window._userId=u.user.id;
      const {error}=await db.from("order_items").insert({round_id:currentRound.id,owner_id:u.user.id,user_name:name,dish_id:dish.id,dish_name:dish.name,unit_price:price,quantity:qty,notes:$("dishNotes").value.trim()});
      if(error)throw error;
      $("dishNotes").value="";$("dishQty").value="1";toast("Bestellung hinzugefügt.");await loadOrders();
    }catch(e){fail("orderError",e)}
  };
  $("copyInvite").onclick=()=>{const url=location.href.split("?")[0]+"?code="+currentRound.code;navigator.clipboard.writeText(url).then(()=>toast("Einladungslink kopiert."))};
  $("copySummary").onclick=()=>{
    const lines=[`Bestellung: ${currentRound.title} (${currentRound.restaurants?.name||""})`];
    document.querySelectorAll("#summaryView .summary-line").forEach(x=>lines.push(x.innerText.replace(/\n/g," – ")));
    lines.push("Gesamt: "+$("grandTotal").textContent);navigator.clipboard.writeText(lines.join("\n")).then(()=>toast("Zusammenfassung kopiert."));
  };
  $("closeRound").onclick=async()=>{if(!confirm("Bestellrunde wirklich schließen? Danach können keine neuen Bestellungen abgegeben werden."))return;const {error}=await db.from("rounds").update({status:"closed"}).eq("id",currentRound.id);if(error)toast(error.message);else{toast("Bestellrunde geschlossen.");openRound(currentRound.code)}};
  $("adminOpen").onclick=()=>show("adminPanel");
  $("adminLoginBtn").onclick=async()=>{try{const {error}=await db.auth.signInWithPassword({email:$("adminEmail").value,password:$("adminPassword").value});if(error)throw error;$("adminLogin").classList.add("hidden");$("adminTools").classList.remove("hidden");await loadRestaurants();await loadAdminDishes()}catch(e){fail("adminError",e)}};
  $("logoutBtn").onclick=async()=>{await db.auth.signOut();$("adminLogin").classList.remove("hidden");$("adminTools").classList.add("hidden")};
  $("addRestaurant").onclick=async()=>{try{const name=$("newRestaurant").value.trim();if(!name)throw Error("Bitte einen Namen eingeben.");const {error}=await db.from("restaurants").insert({name});if(error)throw error;$("newRestaurant").value="";await loadRestaurants();await loadAdminDishes();toast("Restaurant gespeichert.")}catch(e){fail("adminError",e)}};
  $("addDish").onclick=async()=>{try{const restaurant_id=$("adminRestaurantSelect").value,name=$("newDish").value.trim(),price=Number($("newDishPrice").value);if(!restaurant_id||!name||!Number.isFinite(price)||price<0)throw Error("Bitte Restaurant, Gericht und gültigen Preis angeben.");const {error}=await db.from("menu_items").insert({restaurant_id,name,price});if(error)throw error;$("newDish").value="";$("newDishPrice").value="";await loadAdminDishes();toast("Gericht gespeichert.")}catch(e){fail("adminError",e)}};
  $("adminRestaurantSelect").onchange=loadAdminDishes;
  async function renderAdminRestaurants(){$("adminRestaurants").innerHTML=restaurants.map(r=>`<div class="list-card"><strong>${escapeHtml(r.name)}</strong><button data-rdel="${r.id}">Deaktivieren</button></div>`).join("");document.querySelectorAll("[data-rdel]").forEach(b=>b.onclick=async()=>{const {error}=await db.from("restaurants").update({active:false}).eq("id",b.dataset.rdel);if(error)toast(error.message);else{await loadRestaurants();toast("Restaurant deaktiviert.")}})}
  async function loadAdminDishes(){if(!$("adminRestaurantSelect").value){$("adminDishes").innerHTML="";return}const {data,error}=await db.from("menu_items").select("*").eq("restaurant_id",$("adminRestaurantSelect").value).order("name");if(error){fail("adminError",error);return}$("adminDishes").innerHTML=(data||[]).map(d=>`<div class="list-card"><div><strong>${escapeHtml(d.name)}</strong><small>${euro(d.price)}</small></div><button data-ddel="${d.id}">Deaktivieren</button></div>`).join("");document.querySelectorAll("[data-ddel]").forEach(b=>b.onclick=async()=>{const {error}=await db.from("menu_items").update({active:false}).eq("id",b.dataset.ddel);if(error)toast(error.message);else loadAdminDishes()})}
  init().catch(e=>{$("roundList").textContent=e.message});
  const code=new URLSearchParams(location.search).get("code");if(code&&configured)setTimeout(()=>openRound(code),500);
})();