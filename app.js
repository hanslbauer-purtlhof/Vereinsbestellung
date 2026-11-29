(() => {
"use strict";
const cfg=window.APP_CONFIG||{},configured=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY),$=id=>document.getElementById(id);
const categories=["Salate","Pizza","Pizza Original / American Style","Pizzabrot","Pizzarolls","Calzone","Pasta","Spätzle","Aus dem Ofen","Fleischgerichte","Balkan-Grill","Geflügelgerichte","Potatoes","Fingerfood","Burger","Desserts","Sonstiges"];
let db=null,currentRound=null,currentRoundCreator=false,restaurants=[],dishes=[];
let activeMenuCategory="";
const euro=n=>Number(n||0).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const show=id=>{["home","createPanel","roundPanel","adminPanel"].forEach(x=>$(x).classList.toggle("hidden",x!==id));window.scrollTo(0,0)};
const toast=m=>{ $("toast").textContent=m;$("toast").classList.remove("hidden");setTimeout(()=>$("toast").classList.add("hidden"),2600)};
const fail=(id,e)=>$(id).textContent=e?.message||String(e);
async function session(){if(!db)throw Error("Supabase nicht verbunden. config.js prüfen.");const {data,error}=await db.auth.getSession();if(error)throw error;if(!data.session){const {error:e}=await db.auth.signInAnonymously();if(e)throw e}}
async function init(){
 $("newDishCategory").innerHTML=categories.map(c=>`<option>${esc(c)}</option>`).join("");
 if(!configured){$("roundList").textContent="Supabase ist nicht verbunden. Bitte config.js prüfen.";return}
 db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);await session();await loadRestaurants();await loadRounds();
 const code=new URLSearchParams(location.search).get("code");if(code)openRound(code);
}
async function loadRestaurants(){
 const {data,error}=await db.from("restaurants").select("*").eq("active",true).order("name");if(error)throw error;restaurants=data||[];
 $("restaurantSelect").innerHTML=restaurants.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join("")||'<option value="">Noch keine Restaurants vorhanden</option>';
 $("adminRestaurantSelect").innerHTML=restaurants.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join("")||'<option value="">Noch keine Restaurants vorhanden</option>';
 $("adminRestaurants").innerHTML=restaurants.map(r=>`<div class="list-card"><strong>${esc(r.name)}</strong><button data-rdel="${r.id}">Deaktivieren</button></div>`).join("");
 document.querySelectorAll("[data-rdel]").forEach(b=>b.onclick=()=>deactivateRestaurant(b.dataset.rdel));
}
async function deactivateRestaurant(id){if(!confirm("Restaurant deaktivieren?"))return;const {error}=await db.from("restaurants").update({active:false}).eq("id",id);if(error)toast(error.message);else{await loadRestaurants();toast("Restaurant deaktiviert.")}}
async function loadRounds(){
 const {data,error}=await db.from("rounds").select("id,title,code,status,deadline,created_at,restaurants(name)").eq("status","open").order("created_at",{ascending:false});if(error){$("roundList").textContent=error.message;return}
 $("roundList").innerHTML=(data||[]).map(r=>`<div class="list-card"><div><strong>${esc(r.title)}</strong><small>${esc(r.restaurants?.name||"Restaurant")} · Code ${esc(r.code)}${r.deadline?" · bis "+new Date(r.deadline).toLocaleString("de-DE"):""}</small></div><button data-open="${esc(r.code)}">Öffnen</button></div>`).join("")||'<p class="muted">Aktuell gibt es keine offenen Bestellrunden.</p>';
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openRound(b.dataset.open));
}
async function openRound(code){try{
 await session();const {data,error}=await db.from("rounds").select("*,restaurants(name)").eq("code",code.trim().toUpperCase()).maybeSingle();if(error)throw error;if(!data)throw Error("Bestellrunde nicht gefunden.");
 currentRound=data;const {data:u}=await db.auth.getUser();window._userId=u.user?.id||null;currentRoundCreator=!!u.user&&u.user.id===data.created_by;
 $("roundRestaurant").textContent=data.restaurants?.name||"";$("roundHeading").textContent=data.title;$("roundMeta").textContent=data.deadline?"Bestellschluss: "+new Date(data.deadline).toLocaleString("de-DE"):"Kein Bestellschluss festgelegt";$("roundStatus").textContent=data.status==="open"?"Offen":"Geschlossen";$("roundStatus").classList.toggle("closed",data.status!=="open");$("shareCode").textContent=data.code;$("creatorControls").classList.toggle("hidden",!currentRoundCreator);$("closeRound").textContent=data.status==="open"?"Bestellrunde schließen":"Bestellrunde wieder öffnen";$("closeRound").classList.toggle("reopen",data.status!=="open");$("closeRound").classList.toggle("danger",data.status==="open");$("orderForm").classList.toggle("hidden",data.status!=="open");
 const {data:menu,error:me}=await db.from("menu_items").select("*").eq("restaurant_id",data.restaurant_id).eq("active",true).order("name");if(me)throw me;dishes=menu||[];
 $("dishSelect").innerHTML=dishes.length?categories.map(c=>{const a=dishes.filter(d=>(d.category||"Sonstiges")===c);return a.length?`<optgroup label="${esc(c)}">${a.map(d=>`<option value="${d.id}">${esc(d.name)} · ${euro(d.price)}</option>`).join("")}</optgroup>`:""}).join(""):'<option value="">Keine Gerichte hinterlegt</option>';
 activeMenuCategory=categories.find(c=>dishes.some(d=>(d.category||"Sonstiges")===c))||"";
 renderMenuPicker();priceForDish();$("dishSelect").onchange=()=>{priceForDish();renderMenuPicker()};$("dishSearch").oninput=renderMenuPicker;show("roundPanel");await loadOrders();
 }catch(e){toast(e.message)}}
function priceForDish(){const d=dishes.find(x=>x.id===$("dishSelect").value);$("dishPrice").value=d?euro(d.price):""}

function renderMenuPicker(){
 const search=$("dishSearch").value.trim().toLocaleLowerCase("de-DE");
 const available=categories.filter(c=>dishes.some(d=>(d.category||"Sonstiges")===c));
 if(!activeMenuCategory||!available.includes(activeMenuCategory))activeMenuCategory=available[0]||"";
 $("menuCategories").innerHTML=available.map(c=>`<button type="button" class="menu-category ${c===activeMenuCategory&&!search?"active":""}" data-menu-category="${esc(c)}">${esc(c)}</button>`).join("");
 document.querySelectorAll("[data-menu-category]").forEach(b=>b.onclick=()=>{activeMenuCategory=b.dataset.menuCategory;$("dishSearch").value="";renderMenuPicker()});
 const filtered=dishes.filter(d=>{const matchesSearch=!search||(d.name+" "+(d.category||"")).toLocaleLowerCase("de-DE").includes(search);return matchesSearch&&(search||(d.category||"Sonstiges")===activeMenuCategory)});
 $("menuItems").innerHTML=filtered.length?filtered.map(d=>`<button type="button" class="menu-item ${$("dishSelect").value===d.id?"selected":""}" data-menu-dish="${d.id}"><span class="menu-item-copy"><strong>${esc(d.name)}</strong><small>${esc(d.category||"Sonstiges")}</small></span><span class="menu-item-price">${euro(d.price)}</span><span class="menu-item-action">${$("dishSelect").value===d.id?"Ausgewählt":"＋"}</span></button>`).join(""):'<p class="muted menu-empty">Keine passenden Gerichte gefunden.</p>';
 document.querySelectorAll("[data-menu-dish]").forEach(b=>b.onclick=()=>{$("dishSelect").value=b.dataset.menuDish;priceForDish();renderMenuPicker()});
}

async function loadOrders(){
 const {data,error}=await db.from("order_items").select("*").eq("round_id",currentRound.id).order("created_at");if(error){$("ordersView").textContent=error.message;return}const rows=data||[],groups={};rows.forEach(x=>(groups[x.user_name]??=[]).push(x));
 $("ordersView").innerHTML=Object.entries(groups).map(([n,items])=>`<div class="order-person"><h3>${esc(n)} <small>· ${euro(items.reduce((s,x)=>s+x.unit_price*x.quantity,0))}</small></h3>${items.map(x=>`<div class="order-line"><div><strong>${x.quantity} × ${esc(x.dish_name)}</strong><small>${x.notes?esc(x.notes)+" · ":""}${euro(x.unit_price)} pro Stück</small></div>${x.owner_id===window._userId?`<button data-del="${x.id}">Entfernen</button>`:""}</div>`).join("")}</div>`).join("")||'<p class="muted">Noch keine Bestellungen.</p>';
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>deleteOrder(b.dataset.del));
 const sums={};rows.forEach(x=>{const k=x.dish_name+"||"+(x.notes||"");if(!sums[k])sums[k]={name:x.dish_name,notes:x.notes,qty:0,total:0};sums[k].qty+=x.quantity;sums[k].total+=x.unit_price*x.quantity});
 $("summaryView").innerHTML=Object.values(sums).map(x=>`<div class="summary-line"><div><strong>${x.qty} × ${esc(x.name)}</strong>${x.notes?`<small>Sonderwunsch: ${esc(x.notes)}</small>`:""}</div><strong>${euro(x.total)}</strong></div>`).join("")||'<p class="muted">Noch keine Einträge.</p>';
 $("grandTotal").textContent=euro(rows.reduce((s,x)=>s+x.unit_price*x.quantity,0));window.summaryText=[`Bestellung: ${currentRound.title} (${currentRound.restaurants?.name||""})`,...Object.values(sums).map(x=>`${x.qty} × ${x.name}${x.notes?" – "+x.notes:""} – ${euro(x.total)}`),"Gesamt: "+$("grandTotal").textContent].join("\n");
}
async function deleteOrder(id){const rowCheck=await db.from("order_items").select("id,owner_id").eq("id",id).maybeSingle();if(rowCheck.error){toast(rowCheck.error.message);return}if(!rowCheck.data||rowCheck.data.owner_id!==window._userId){toast("Du kannst nur deine eigenen Bestellungen entfernen.");return}if(!confirm("Möchtest du deinen eigenen Bestellungseintrag wirklich entfernen?"))return;const {error}=await db.from("order_items").delete().eq("id",id).eq("owner_id",window._userId);if(error)toast(error.message);else{toast("Dein Eintrag wurde entfernt.");await loadOrders()}}
$("showCreate").onclick=()=>show("createPanel");$("homeLink").onclick=e=>{e.preventDefault();show("home")};document.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>show("home"));
$("refresh").onclick=loadRounds;$("reloadRound").onclick=loadOrders;$("joinBtn").onclick=()=>openRound($("joinCode").value);
$("createRound").onclick=async()=>{try{$("createError").textContent="";await session();const name=$("creatorName").value.trim(),restaurant_id=$("restaurantSelect").value,title=$("roundTitle").value.trim();if(!name||!restaurant_id||!title)throw Error("Bitte Name, Restaurant und Rundenname ausfüllen.");const {data:u,error:ue}=await db.auth.getUser();if(ue)throw ue;const code=Math.random().toString(36).slice(2,8).toUpperCase();const {data,error}=await db.from("rounds").insert({title,restaurant_id,code,deadline:$("deadline").value||null,created_by:u.user.id,creator_name:name,status:"open"}).select().single();if(error)throw error;await openRound(data.code)}catch(e){fail("createError",e)}};
$("addOrder").onclick=async()=>{try{$("orderError").textContent="";await session();const name=$("orderName").value.trim(),dish=dishes.find(x=>x.id===$("dishSelect").value),qty=Number($("dishQty").value);if(!name||!dish||!Number.isInteger(qty)||qty<1||qty>30)throw Error("Bitte Name, Gericht und Anzahl zwischen 1 und 30 angeben.");const {data:u,error:ue}=await db.auth.getUser();if(ue)throw ue;window._userId=u.user.id;const {error}=await db.from("order_items").insert({round_id:currentRound.id,owner_id:u.user.id,user_name:name,dish_id:dish.id,dish_name:dish.name,unit_price:Number(dish.price),quantity:qty,notes:$("dishNotes").value.trim()});if(error)throw error;$("dishNotes").value="";$("dishQty").value="1";toast("Bestellung hinzugefügt.");await loadOrders()}catch(e){fail("orderError",e)}};
$("copyInvite").onclick=async()=>{const url=location.href.split("?")[0]+"?code="+currentRound.code;try{await navigator.clipboard.writeText(url);toast("Einladungslink kopiert.")}catch{toast("Einladungscode: "+currentRound.code)}};
$("copySummary").onclick=async()=>{try{await navigator.clipboard.writeText(window.summaryText||"");toast("Zusammenfassung kopiert.")}catch{toast("Kopieren im Browser nicht verfügbar.")}};
$("closeRound").onclick=async()=>{const reopening=currentRound.status==="closed";const question=reopening?"Bestellrunde wieder öffnen? Teilnehmer können danach erneut bestellen.":"Willst du die Bestellrunde wirklich schließen?\n\nEs kann dann niemand mehr eine Bestellung abgeben.";if(!confirm(question))return;const nextStatus=reopening?"open":"closed";const {error}=await db.from("rounds").update({status:nextStatus}).eq("id",currentRound.id);if(error)toast(error.message);else{toast(reopening?"Bestellrunde wieder geöffnet.":"Bestellrunde geschlossen.");await openRound(currentRound.code)}};
$("adminOpen").onclick=()=>show("adminPanel");
$("adminLoginBtn").onclick=async()=>{try{$("adminError").textContent="";const {error}=await db.auth.signInWithPassword({email:$("adminEmail").value.trim(),password:$("adminPassword").value});if(error)throw error;$("adminLogin").classList.add("hidden");$("adminTools").classList.remove("hidden");await loadRestaurants();await loadAdminDishes()}catch(e){fail("adminError",e)}};
$("logoutBtn").onclick=async()=>{await db.auth.signOut();$("adminLogin").classList.remove("hidden");$("adminTools").classList.add("hidden");await session()};
$("addRestaurant").onclick=async()=>{try{const name=$("newRestaurant").value.trim();if(!name)throw Error("Bitte einen Namen eingeben.");const {error}=await db.from("restaurants").insert({name});if(error)throw error;$("newRestaurant").value="";await loadRestaurants();toast("Restaurant gespeichert.")}catch(e){fail("adminError",e)}};
$("addDish").onclick=async()=>{try{const restaurant_id=$("adminRestaurantSelect").value,name=$("newDish").value.trim(),category=$("newDishCategory").value,price=Number($("newDishPrice").value);if(!restaurant_id||!name||!Number.isFinite(price)||price<0)throw Error("Bitte Restaurant, Gericht und gültigen Preis angeben.");const {error}=await db.from("menu_items").insert({restaurant_id,name,category,price});if(error)throw error;$("newDish").value="";$("newDishPrice").value="";await loadAdminDishes();toast("Gericht gespeichert.")}catch(e){fail("adminError",e)}};
$("adminRestaurantSelect").onchange=loadAdminDishes;$("reloadAdmin").onclick=loadAdminDishes;
async function loadAdminDishes(){const id=$("adminRestaurantSelect").value;if(!id){$("adminDishes").innerHTML="";return}const {data,error}=await db.from("menu_items").select("*").eq("restaurant_id",id).order("category").order("name");if(error){fail("adminError",error);return}$("adminDishes").innerHTML=(data||[]).map(d=>`<div class="list-card"><div><strong>${esc(d.name)}</strong><small>${esc(d.category)} · ${euro(d.price)}${d.active?"":" · deaktiviert"}</small></div><div class="inline"><button data-edit="${d.id}">Bearbeiten</button><button data-toggle="${d.id}" data-active="${d.active}">${d.active?"Deaktivieren":"Aktivieren"}</button></div></div>`).join("")||'<p class="muted">Noch keine Gerichte hinterlegt.</p>';
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editDish(b.dataset.edit));document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>toggleDish(b.dataset.toggle,b.dataset.active==="true"))}
async function editDish(id){const {data,error}=await db.from("menu_items").select("*").eq("id",id).single();if(error){toast(error.message);return}const name=prompt("Gerichtname:",data.name);if(name===null)return;const p=prompt("Preis in Euro:",String(data.price));if(p===null)return;const cat=prompt("Kategorie:",data.category);if(cat===null)return;const price=Number(p.replace(",","."));if(!name.trim()||!Number.isFinite(price)||price<0){toast("Ungültige Eingabe.");return}const {error:e}=await db.from("menu_items").update({name:name.trim(),price,category:cat.trim()||"Sonstiges"}).eq("id",id);if(e)toast(e.message);else{await loadAdminDishes();toast("Gericht aktualisiert.")}}
async function toggleDish(id,active){const {error}=await db.from("menu_items").update({active:!active}).eq("id",id);if(error)toast(error.message);else{await loadAdminDishes();toast(active?"Gericht deaktiviert.":"Gericht aktiviert.")}}
init().catch(e=>{$("roundList").textContent=e.message});
})();