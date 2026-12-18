(() => {
"use strict";
const cfg=window.APP_CONFIG||{},configured=!!(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY),$=id=>document.getElementById(id);
const categories=["Salate","Pizza","Pizza Original / American Style","Pizzabrot","Pizzarolls","Calzone","Pasta","Spätzle","Aus dem Ofen","Fleischgerichte","Balkan-Grill","Geflügelgerichte","Potatoes","Fingerfood","Burger","Desserts","Sonstiges"];
let db=null,currentRound=null,currentRoundCreator=false,isAdmin=false,restaurants=[],dishes=[],selectedRestaurantId=null;
let activeMenuCategory="";
let currentOptionGroups=[];
const dishDescriptions = {
  "Mozzarella-Salat": "Mit Mozzarella, Tomaten und frischem Basilikum",
  "Griechischer Bauernsalat": "Mit Blattsalat, Gurken, Tomaten, frischer Paprika, Schafskäse, Peperoni, Oliven und Zwiebeln",
  "Fantasia-Salat": "Mit Blattsalat, Schinken, Tomaten, Gurken, Karotten, Oliven, Käse, Peperoni, Thunfisch und Ei",
  "Scampi-Salat": "Mit 7 panierten Black-Tiger-Shrimps, Cashewkernen, Croutons und hausgemachtem Joghurt",
  "Crispy-Chicken-Salat": "Mit panierten Hähnchenbruststreifen, Tomaten, Gurken, Karotten, Käse und Ei",
  "Chef-Salat": "Mit gebratenem Hähnchenfilet, Tomaten, Gurken, Karotten, Käse, Ei und Mais",
  "Tomatensalat": "Mit Tomaten und Zwiebeln",
  "Gourmet-Salat": "Mit Tomaten, Gurken, Karotten, Oliven, Peperoni, Ei, Schinken, Käse und Zwiebeln",
  "Nizza-Salat": "Mit Tomaten, Gurken, Karotten, Oliven, Peperoni, Ei, Thunfisch, Käse und Zwiebeln",
  "Grüner Salat": "Mit Blattsalat und Zwiebeln",
  "Gurkensalat": "Mit Blattsalat, Gurken und eingelegter Paprika",
  "Gemischter Salat": "Mit Blattsalat, Tomaten, Karotten, Mais, Gurken und Zwiebeln",
  "Pizza Light": "Mit Creme Double, Hühnerfilet, Broccoli, Zucchini und Mozzarella",
  "Pizza California": "Mit Creme Double, Hühnerfilet und frischen Tomatenwürfeln",
  "Pizza Curry Chicken": "Mit Currysauce statt Tomatensauce, Hühnerfilet und Ananas",
  "Pizza Hollandaise": "Mit Sauce Hollandaise statt Tomatensauce, Hühnerfilet und Broccoli",
  "Pizza Capricciosa": "Mit Vorderschinken, Salami und verschiedenem Gemüse",
  "Pizza Parma": "Mit Mozzarella, Parmaschinken und Rucola",
  "Pizza Sole Mio": "Mit Vorderschinken, Champignons und Ei",
  "Pizza Diabolo (scharf)": "Mit scharfer Salami, eingelegter Paprika, Mais und Ei",
  "Pizza Mexicana (scharf)": "Mit Bacon, Jalapenos, frischer Paprika und Mais",
  "Pizza Texas": "Mit Barbecuesauce statt Tomatensauce, Salami, Bacon, Zwiebeln und Mais",
  "Pizza Alfredo": "Mit Rinderhackfleischsauce und milden Peperoni",
  "Pizza Vulcan (scharf)": "Mit Rinderhackfleisch, scharfer Salami und Jalapenos",
  "Pizza 100% Hot": "Mit scharfer Salami, Jalapenos, roten Zwiebeln und Tabasco",
  "Pizza Orientalisch": "Mit Barbecuesauce statt Tomatensauce, Sucuk und frischen Zwiebeln",
  "Pizza Döner": "Mit Dönerfleisch, frischen Zwiebeln und Creme Double",
  "Pizza Xtreme (scharf)": "Mit Salami, scharfer Salami, Bacon, Mozzarella und Gorgonzola",
  "Pizza Bella": "Mit 3 Zutaten nach Wahl",
  "Pizza Mozzarella-auf-Rand": "Mit 2 Zutaten nach Wahl",
  "XXL-Pizza Ø 60cm": "Mit 5 Zutaten nach Wahl",
  "Pizza Sucuk": "Mit türkischer Knoblauchwurst",
  "Pizza Istanbul": "Mit Sucuk, Champignons und milder Peperoni",
  "Pizza Alladin": "Mit Sauce Hollandaise statt Tomatensauce, Sucuk und Mais",
  "Pizza Bacon & Egg": "Mit Bacon, Ei und Röstzwiebeln",
  "Pizza Scampi Deluxe": "Mit Sauce Hollandaise, frittierten Scampis, Spinat, Broccoli und frischen Tomaten",
  "Pizza Lachs Deluxe": "Mit Sauce Hollandaise, Lachsfilet, Spinat und grobem Pfeffer",
  "Pizza Jalapenos (scharf)": "Mit Salami und Jalapenos",
  "Pizza Roma": "Mit Vorderschinken, Salami, Champignons und milder Peperoni",
  "Pizza Tonno": "Mit Thunfisch und frischen Zwiebeln",
  "Pizza Siziliana": "Mit Sardellenfilets, Kapern und Oliven",
  "Pizza Frutti di Mare": "Mit Meeresfrüchten, frischen Zwiebeln und Knoblauch",
  "Pizza Shrimps": "Mit Knoblauch und Shrimps",
  "Pizza Oceanic": "Mit Thunfisch, Meeresfrüchten, Sardellenfilets und frischen Zwiebeln",
  "Pizza Quattro Formaggi": "Mit Mozzarella, Gorgonzola und Schafskäse",
  "Pizza Gorgonzola": "Mit Tomatenwürfeln, Gorgonzola, Spinat und Edamer",
  "Pizza Napoli": "Mit Tomatenscheiben, Mozzarella und Basilikum",
  "Pizza Rucola": "Mit Mozzarella, Rucola und Parmesan",
  "Pizza Primavera": "Mit Creme Double, Tomaten, eingelegter Paprika, Mais, Oliven, Spinat und Broccoli",
  "Pizza Vegetarisch": "Mit Tomatenscheiben, schwarzen Oliven, Paprika, Zucchini, Broccoli und Zwiebeln",
  "Pizza Margherita": "Klassisch mit Tomatensauce und Mozzarella",
  "Pizza Prosciutto": "Mit Vorderschinken",
  "Pizza Salami": "Mit Tomatensauce, Edamer und Salami",
  "Pizza Spicy Salami (scharf)": "Mit scharfer Salami",
  "Pizza Extreme Salami (scharf)": "Mit Salami, scharfer Salami und Salsiccia",
  "Pizza Funghi": "Mit frischen Champignons",
  "Pizza Spinaci": "Mit frischem Spinat und Champignons",
  "Pizza Milano": "Mit Salami und Champignons",
  "Pizza Regina": "Mit Vorderschinken und Champignons",
  "Pizza Hawaii": "Mit Vorderschinken und Ananas",
  "Pizza Quattro Stagioni": "Mit Salami, Vorderschinken, Champignons und milder Peperoni",
  "Pizza Speziale": "Mit 4 Zutaten nach Wahl",
  "Pizza Das Original": "Mit Salsiccia, Kirschtomaten, Parmesan und Basilikum",
  "Pizza Free Style": "Mit 4 Zutaten nach Wahl",
  "Pizza American": "Mit Schinken, Salami, scharfer Salami und Bacon",
  "Pizzabrot": "Mit Tomatensauce",
  "Hot-Rolls": "Gefüllt mit Salami und scharfen Jalapenos",
  "Döner-Rolls": "Gefüllt mit Dönerfleisch",
  "Käse-Rolls": "Gefüllt mit Edamer und Mozzarella",
  "Greece-Rolls": "Gefüllt mit Spinat, Schafskäse und Edamer",
  "Tuna-Rolls": "Gefüllt mit Thunfisch",
  "Spinaci-Rolls": "Gefüllt mit gewürztem Spinat",
  "Sucuk-Rolls": "Gefüllt mit Sucuk",
  "Prosciutto-Rolls": "Gefüllt mit Vorderschinken",
  "Salami-Rolls": "Gefüllt mit Salami",
  "Calzone Classico": "Mit Tomatensauce, Edamer, Vorderschinken, Salami, Champignons und milder Peperoni",
  "Calzone Fantasia": "Mit Tomatensauce, Edamer und 3 Zutaten nach Wahl",
  "Calzone Döner": "Mit Creme Double, Edamer, Dönerfleisch, Tomaten und Zwiebeln",
  "Calzone Mafioso (scharf)": "Mit Rinderhackfleischsauce, Edamer, Zwiebeln und Chili",
  "Calzone Toscana": "Mit Tomaten, Mozzarella und Basilikum",
  "Calzone Luciano": "Mit Tomatensauce, Edamer, Vorderschinken und Champignons",
  "Pasta Carbonara": "Mit Bacon, Sahne und Eigelb",
  "Pasta all'Arrabbiata (scharf)": "Mit Speck und Zwiebeln",
  "Gemüse-Sahne-Spätzle": "Mit Käse überbacken",
  "Käsespätzle": "Mit Röstzwiebeln",
  "Lasagne al Forno": "Nach original italienischer Art",
  "Rahmschnitzel": "180 g paniertes Schnitzel mit Gemüse-Sahnesauce und Spätzle",
  "Currywurst": "Mit Pommes frites",
  "Hähnchengeschnetzeltes": "Mit Gemüse-Sahnesauce und Reis",
  "Cotoleta Bolognese": "Mit Tomatensauce und Käse überbacken, dazu Pommes frites oder Reis",
  "Cordon Bleu": "180 g Schweinefleisch, mit Pommes frites und Ketchup",
  "Wiener Schnitzel": "Ca. 180 g Schnitzel mit Pommes frites und Ketchup",
  "Pljeskavica mit Pommes Frites (ca. 200g)": "100 % Rinderhacksteak nach eigenem Rezept, dazu Ajvar und Zwiebeln",
  "Pljeskavica im Fladenbrot (ca. 200g)": "Rinderhacksteak mit Ajvar und Zwiebeln",
  "Pljeskavica - Feta mit Pommes Frites (ca. 250g)": "Rinderhacksteak gefüllt mit Schafskäse und Schmand, dazu Ajvar und Zwiebeln",
  "Pljeskavica - Feta im Fladenbrot (ca. 250g)": "Rinderhacksteak gefüllt mit Schafskäse und Schmand, dazu Ajvar und Zwiebeln",
  "Cevapcici im Fladenbrot (5 Stück)": "100 % Rind nach eigenem Rezept, dazu Ajvar und Zwiebeln",
  "Cevapcici mit Pommes Frites (10 Stück)": "100 % Rind nach eigenem Rezept, dazu Ajvar und Zwiebeln",
  "Cevapcici im Fladenbrot (10 Stück)": "100 % Rind nach eigenem Rezept, dazu Ajvar und Zwiebeln",
  "Thai-Curry-Ente mit Reis": "Entenstücke in Thai-Curry-Sauce, serviert mit Reis",
  "Thai-Curry-Chicken mit Reis": "Hähnchenstücke in Thai-Curry-Sauce, serviert mit Reis",
  "Knusprige Ente Süß-Sauer mit Reis": "Knusprige Entenstücke in süß-saurer Sauce, serviert mit Reis",
  "Chicken Wings (12 Stück)": "Mit süßer Chilisauce",
  "Potato mit all'Arrabbiatasauce und Speck (scharf)": "Ofenkartoffel mit scharfer Arrabbiatasauce und knusprigem Speck",
  "Potato mit orginal italienischer Bolognesesauce mit Rinderhack": "Ofenkartoffel mit Bolognesesauce aus Rinderhack",
  "Potato mit Chefsauce": "Ofenkartoffel mit cremiger Chefsauce",
  "Potato mit Emilianasauce": "Ofenkartoffel mit Emilianasauce",
  "Potato mit milder Gemüse-Sahnesauce": "Ofenkartoffel mit milder Gemüsesauce",
  "Potato mit milder Schinken-Sahnesauce": "Ofenkartoffel mit Schinken-Sahnesauce",
  "Potato mit leichter Tomatensauce": "Ofenkartoffel mit leichter Tomatensauce",
  "Chili-Cheese-Peppers (7 Stück)": "Panierte Jalapenos mit Käsefüllung und Remoulade",
  "Chinesische Frühlingsrollen (8 Stück)": "Mit süßer Chilisauce",
  "Crispy-Chicken-Fingers (5 Stück)": "Hähnchenfilets in knuspriger Panade mit süßer Chili-Sauce",
  "Mozzarella-Sticks (8 Stück)": "Knusprig paniert und mit geschmolzenem Mozzarella",
  "Pommes frites": "Mit Ketchup",
  "Chili-Cheese Pommes frites": "Mit Chili-Cheese-Sauce und Jalapenos",
  "Chinesische Frühlingsrollen (12 Stück)": "Mit süßer Chilisauce",
  "Chinesische Frühlingsrollen (20 Stück)": "Mit süßer Chilisauce",
  "Chili-Cheese-Nuggets (8 Stück)": "Gefüllt mit würzigem Käse und Chili",
  "Chili-Cheese-Nuggets (12 Stück)": "Gefüllt mit würzigem Käse und Chili",
  "Chicken Nuggets (8 Stück)": "Mit süßer Chilisauce",
  "Chicken Nuggets (12 Stück)": "Mit süßer Chilisauce",
  "Calamari Fritti (400g)": "Panierte Tintenfischringe",
  "Scampi Fritti (8 Stück)": "Panierte Scampis mit Cocktail-Dip",
  "Scampi Fritti (12 Stück)": "Panierte Scampis mit Cocktail-Dip",
  "Bella Pizza Spezial Burger": "200 g Rindfleisch, Brioche, Salat, rote Zwiebeln, Tomaten, Rinder-Bacon, Cheddar, Spiegelei, Burger- und Barbecue-Sauce",
  "Balkan Burger": "200 g hausgemachtes Rindfleisch-Patty, Salat, Zwiebeln und Tomate",
  "Crispy Chicken Burger": "Mit Salat, Gurke, Tomate und Sauce nach Wahl",
  "Xtreme-Burger": "400 g Rindfleisch, Brioche, Barbecuesauce, Bacon, Röstzwiebeln, Cheddar, Salat, Tomaten und Jalapenos",
  "Chili-Cheese-Burger": "200 g Rindfleisch, Brioche, Chili-Cheese-Sauce, Cheddar und Jalapenos",
  "Classic Burger": "200 g Rindfleisch, Brioche, Cheddar, Salat, Tomaten, Gurke, Zwiebeln und Burgersauce"
};

function normalizeDishName(value){
 return String(value||"").toLocaleLowerCase("de-DE").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
}
const normalizedDishDescriptions=Object.fromEntries(Object.entries(dishDescriptions).map(([k,v])=>[normalizeDishName(k),v]));
function descriptionForDish(d){
 const exact=normalizedDishDescriptions[normalizeDishName(d.name)];
 if(exact)return exact;
 // Varianten mit Zusatzgrößen oder Mengenangaben am Ende sicher abgleichen
 const key=normalizeDishName(d.name).replace(/\s+\d+\s*(stuck|g|ml|l)?$/,"").trim();
 return normalizedDishDescriptions[key]||"";
}
function installMenuDescriptionStyles(){
 if(document.getElementById("menuDescriptionStyles"))return;
 const style=document.createElement("style");style.id="menuDescriptionStyles";
 style.textContent=".menu-item-copy{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:3px}.menu-item-copy strong{display:block}.menu-item-copy small.menu-item-description{display:block;color:var(--muted,#a9a9a9);font-size:.78rem;line-height:1.35;white-space:normal;font-weight:400}.menu-item{align-items:center}";
 document.head.appendChild(style);
}

const euro=n=>Number(n||0).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const show=id=>{["home","createPanel","roundPanel","adminPanel"].forEach(x=>$(x).classList.toggle("hidden",x!==id));window.scrollTo(0,0)};
const toast=m=>{ $("toast").textContent=m;$("toast").classList.remove("hidden");setTimeout(()=>$("toast").classList.add("hidden"),2600)};
const fail=(id,e)=>$(id).textContent=e?.message||String(e);
async function session(){if(!db)throw Error("Supabase nicht verbunden. config.js prüfen.");const {data,error}=await db.auth.getSession();if(error)throw error;if(!data.session){const {error:e}=await db.auth.signInAnonymously();if(e)throw e}}
function initDisclaimer() {
    const modal = document.getElementById("disclaimerModal");
    const acceptButton = document.getElementById("disclaimerAccept");

    if (!modal || !acceptButton) {
        console.error("Disclaimer-Elemente nicht gefunden.");
        return;
    }

    modal.style.display = "flex";

    acceptButton.onclick = function(e) {
        e.preventDefault();
        modal.remove();
    };
}
  async function init(){
  initDisclaimer();
 $("newDishCategory").innerHTML=categories.map(c=>`<option>${esc(c)}</option>`).join("");
 if(!configured){$("roundList").textContent="Supabase ist nicht verbunden. Bitte config.js prüfen.";return}
 db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);await session();await loadRestaurants();await loadRounds();
 const code=new URLSearchParams(location.search).get("code");if(code)openRound(code);
}
async function loadRestaurants(){
 const {data,error}=await db.from("restaurants").select("*").eq("active",true).order("name");if(error)throw error;restaurants=data||[];
 $("restaurantSelect").innerHTML=restaurants.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join("")||'<option value="">Noch keine Restaurants vorhanden</option>';
 $("adminRestaurantSelect").innerHTML=restaurants.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join("")||'<option value="">Noch keine Restaurants vorhanden</option>';
 $("adminRestaurants").innerHTML=restaurants.map(r=>`<div class="list-card restaurant-card"><div><strong>${esc(r.name)}</strong><small>Eigene Speisekarte und Zusatzoptionen</small></div><div class="inline"><button data-r-open="${r.id}">Öffnen</button><button data-rdel="${r.id}" class="quiet">Deaktivieren</button></div></div>`).join("")||'<p class="muted">Noch keine Restaurants vorhanden. Lege oben dein erstes Restaurant an.</p>';
 document.querySelectorAll("[data-rdel]").forEach(b=>b.onclick=()=>deactivateRestaurant(b.dataset.rdel));
 document.querySelectorAll("[data-r-open]").forEach(b=>b.onclick=()=>openRestaurant(b.dataset.rOpen));
}
function showAdminView(view){
 const views={rounds:"adminViewRounds",archive:"adminViewArchive",restaurants:"adminViewRestaurants",detail:"adminViewRestaurantDetail"};
 Object.entries(views).forEach(([key,id])=>$(id).classList.toggle("hidden",key!==view));
 document.querySelectorAll("[data-admin-view]").forEach(b=>b.classList.toggle("active",b.dataset.adminView===view));
 window.scrollTo(0,0);
}
async function openRestaurant(id){
 selectedRestaurantId=id;$("adminRestaurantSelect").value=id;
 const r=restaurants.find(x=>x.id===id);$("selectedRestaurantHeading").textContent=r?.name||"Restaurant";
 showAdminView("detail");await loadAdminDishes();await loadAdminOptionDishList();
}
async function deactivateRestaurant(id){if(!confirm("Restaurant deaktivieren?"))return;const {error}=await db.from("restaurants").update({active:false}).eq("id",id);if(error)toast(error.message);else{await loadRestaurants();toast("Restaurant deaktiviert.")}}
async function loadRounds(){
 const {data,error}=await db.from("rounds").select("id,title,code,status,deadline,closed_at,archived_at,created_at,restaurants(name)").is("archived_at",null).order("created_at",{ascending:false});if(error){$("roundList").textContent=error.message;return}
 const now=Date.now(),visible=(data||[]).filter(r=>r.status==="open"||(r.status==="closed"&&r.closed_at&&now-new Date(r.closed_at).getTime()<12*60*60*1000));
 $("roundList").innerHTML=visible.map(r=>`<div class="list-card"><div><strong>${esc(r.title)}</strong><small>${esc(r.restaurants?.name||"Restaurant")} · Code ${esc(r.code)}${r.status==="closed"?" · Geschlossen – Übersicht noch 12 Stunden sichtbar":r.deadline?" · bis "+new Date(r.deadline).toLocaleString("de-DE"):""}</small></div><button data-open="${esc(r.code)}">Öffnen</button></div>`).join("")||'<p class="muted">Aktuell gibt es keine offenen Bestellrunden.</p>';
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openRound(b.dataset.open));
}
async function openRound(code){try{
 await session();const {data,error}=await db.from("rounds").select("*,restaurants(name)").eq("code",code.trim().toUpperCase()).maybeSingle();if(error)throw error;if(!data)throw Error("Bestellrunde nicht gefunden.");
 currentRound=data;const {data:u}=await db.auth.getUser();window._userId=u.user?.id||null;currentRoundCreator=!!u.user&&u.user.id===data.created_by;const canManage=currentRoundCreator||isAdmin;
 const closedAt=data.closed_at?new Date(data.closed_at).getTime():null;
 if(data.status==="closed"&&!isAdmin&&(!closedAt||Date.now()-closedAt>=12*60*60*1000))throw Error("Diese Bestellrunde ist nicht mehr öffentlich sichtbar.");
 const deadlinePassed=!!data.deadline&&new Date(data.deadline)<=new Date();
 const canOrder=data.status==="open"&&!deadlinePassed&&!data.archived_at;
 $("roundRestaurant").textContent=data.restaurants?.name||"";$("roundHeading").textContent=data.title;$("roundMeta").textContent=data.deadline?"Bestellschluss: "+new Date(data.deadline).toLocaleString("de-DE"):"Kein Bestellschluss festgelegt";$("roundStatus").textContent=canOrder?"Offen":"Geschlossen";$("roundStatus").classList.toggle("closed",!canOrder);$("shareCode").textContent=data.code;$("inviteBox").classList.toggle("hidden",!canOrder);$("creatorControls").classList.toggle("hidden",!canManage);$("closeRound").textContent=data.status==="open"?"Bestellrunde schließen":"Bestellrunde wieder öffnen";$("closeRound").classList.toggle("reopen",data.status!=="open");$("closeRound").classList.toggle("danger",data.status==="open");
 // Nach Bestellschluss bleibt ausschließlich die fertige Bestellübersicht sichtbar.
 $("orderForm").classList.toggle("hidden",!canOrder);
 if(canOrder){
  const {data:menu,error:me}=await db.from("menu_items").select("*").eq("restaurant_id",data.restaurant_id).eq("active",true).order("name");if(me)throw me;dishes=menu||[];
  $("dishSelect").innerHTML=dishes.length?categories.map(c=>{const a=dishes.filter(d=>(d.category||"Sonstiges")===c);return a.length?`<optgroup label="${esc(c)}">${a.map(d=>`<option value="${d.id}">${esc(d.name)} · ${euro(d.price)}</option>`).join("")}</optgroup>`:""}).join(""):'<option value="">Keine Gerichte hinterlegt</option>';
  activeMenuCategory=categories.find(c=>dishes.some(d=>(d.category||"Sonstiges")===c))||"";
  renderMenuPicker();priceForDish();loadDishOptions();$("dishSelect").onchange=()=>{priceForDish();renderMenuPicker();loadDishOptions()};$("dishSearch").oninput=renderMenuPicker;
 }
 show("roundPanel");await loadOrders();
 }catch(e){toast(e.message)}}
function selectedOptionState(){
 const chosen=[];
 document.querySelectorAll("[data-option-group]").forEach(el=>{
  const group=currentOptionGroups.find(g=>g.id===el.dataset.optionGroup);if(!group)return;
  const inputs=[...el.querySelectorAll("input:checked")];
  inputs.forEach(input=>{const opt=(group.menu_option_items||[]).find(o=>o.id===input.value);if(opt)chosen.push({group_id:group.id,group_name:group.name,option_id:opt.id,name:opt.name,price_delta:Number(opt.price_delta||0),pricing_mode:group.pricing_mode||'delta',size_price_deltas:opt.size_price_deltas||null,included_count:Number(group.included_count||0)});});
 });
 const counts={};
 return chosen.map(o=>{const index=counts[o.group_id]||0;counts[o.group_id]=index+1;const included=index<o.included_count;return {...o,included,charged:!included};});
}
function selectedPizzaSize(selected){
 const normalize=value=>String(value||"").toLocaleLowerCase("de-DE").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9]/g,"");
 const sizeChoice=selected.find(o=>{
  const group=normalize(o.group_name);
  return group.includes("groesse")||group.includes("pizzagroesse")||group==="size"||group.includes("pizzasize");
 });
 const label=normalize(sizeChoice?.name);
 const candidates=[sizeChoice?.name,...selected.map(o=>o.name)];
 const text=normalize(candidates.filter(Boolean).join(" "));
 if(label.includes("single")||text.includes("single"))return "Single";
 if(label.includes("jumbo")||text.includes("jumbo"))return "Jumbo";
 if(label.includes("family")||text.includes("family"))return "Family";
 if(label.includes("party")||text.includes("party"))return "Party";
 return null;
}
function optionSurcharge(option,size){
 const prices=option.size_price_deltas;
 if(prices&&size&&Object.prototype.hasOwnProperty.call(prices,size)){
  const value=prices[size];
  return value===null||value===""?0:Number(value)||0;
 }
 return Number(option.price_delta||0);
}
function optionPriceLabel(option,size){
 const prices=option.size_price_deltas;
 if(prices&&typeof prices==="object"){
  if(size&&Object.prototype.hasOwnProperty.call(prices,size)){
   const value=prices[size];
   return euro(value===null||value===""?0:Number(value)||0);
  }
  return "Bitte Größe wählen";
 }
 return Number(option.price_delta||0)>0?"+"+euro(option.price_delta):Number(option.price_delta||0)<0?euro(option.price_delta):"0,00 €";
}
function updateOptionPriceLabels(){
 const selected=selectedOptionState();
 const size=selectedPizzaSize(selected);
 document.querySelectorAll("[data-option-group]").forEach(el=>{
  const group=currentOptionGroups.find(g=>g.id===el.dataset.optionGroup);if(!group)return;
  el.querySelectorAll(".option-choice").forEach(label=>{
   const input=label.querySelector("input");if(!input)return;
   const option=(group.menu_option_items||[]).find(o=>o.id===input.value);if(!option)return;
   const priceEl=label.querySelector("[data-option-price]");if(!priceEl)return;
   const selectedOption=selected.find(o=>o.option_id===option.id);
   if(selectedOption?.included)priceEl.textContent="inklusive";
   else priceEl.textContent=group.pricing_mode==="total"?euro(option.price_delta):optionPriceLabel(option,size);
  });
 });
}
function calculateDishUnitPrice(dish,selected){
 const totalChoice=selected.find(o=>o.pricing_mode==="total");
 const base=totalChoice?totalChoice.price_delta:Number(dish?.price||0);
 const size=selectedPizzaSize(selected);
 return base+selected.filter(o=>o.pricing_mode!=="total"&&!/^(größe|groesse|pizzagröße|pizzagroesse|size|pizzasize)$/i.test(String(o.group_name||"").trim())&&o.charged!==false).reduce((sum,o)=>sum+optionSurcharge(o,size),0);
}
function priceForDish(){const d=dishes.find(x=>x.id===$("dishSelect").value);const selected=selectedOptionState();const price=d?calculateDishUnitPrice(d,selected):0;$("dishPrice").value=d?euro(price):"";if($("optionPrice"))$("optionPrice").textContent=d?euro(price):euro(0);updateOptionPriceLabels()}
async function loadDishOptions(){
 const d=dishes.find(x=>x.id===$("dishSelect").value);currentOptionGroups=[];const host=$("dishOptions");if(!host)return;
 if(!d){host.innerHTML="";priceForDish();return;}
 const {data,error}=await db.from("menu_option_groups").select("*,menu_option_items(*),menu_option_group_products(menu_item_id),menu_option_group_product_rules(menu_item_id,included_count)").eq("restaurant_id",currentRound.restaurant_id).eq("active",true).order("sort_order");
 if(error){host.innerHTML='<p class="error">Zusatzoptionen konnten nicht geladen werden: '+esc(error.message)+'</p>';priceForDish();return;}
 currentOptionGroups=(data||[]).filter(g=>g.scope_type==='restaurant'||(g.scope_type==='category'&&g.category===(d.category||'Sonstiges'))||(g.scope_type==='product'&&((g.menu_option_group_products||[]).some(link=>link.menu_item_id===d.id)||g.menu_item_id===d.id))).map(g=>({...g,included_count:Number((g.menu_option_group_product_rules||[]).find(r=>r.menu_item_id===d.id)?.included_count||0),menu_option_items:(g.menu_option_items||[]).filter(o=>o.active).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0))})).filter(g=>g.menu_option_items.length);
 renderDishOptions();priceForDish();
}
function renderDishOptions(){
 const host=$("dishOptions");if(!host)return;
 host.innerHTML=currentOptionGroups.map(g=>`<fieldset class="option-group" data-option-group="${g.id}"><legend>${esc(g.name)} ${g.required?'<span class="required-tag">Pflicht</span>':'<span class="muted">Optional</span>'}</legend>${Number(g.included_count||0)>0?`<small class="muted">${Number(g.included_count)} Zutaten inklusive – jede weitere Zutat kostet den regulären Aufpreis für die gewählte Größe.</small>`:''}${g.pricing_mode==='total'?'<small class="muted">Der ausgewählte Preis ist der Gesamtpreis des Gerichts.</small>':''}${g.selection_type==='multiple'?`<small class="muted">${g.min_select||0} bis ${g.max_select||g.menu_option_items.length} Auswahl(en)</small>`:''}${g.menu_option_items.map(o=>`<label class="option-choice"><span><input type="${g.pricing_mode==='total'?'radio':g.selection_type==='multiple'?'checkbox':'radio'}" name="option_${g.id}" value="${o.id}" data-price-delta="${Number(o.price_delta||0)}"> ${esc(o.name)}</span><strong data-option-price>${g.pricing_mode==='total'?euro(o.price_delta):optionPriceLabel(o,selectedPizzaSize(selectedOptionState()))}</strong></label>`).join('')}</fieldset>`).join('');
 host.querySelectorAll('input').forEach(i=>i.addEventListener('change',()=>{priceForDish();}));
}
function validateDishOptions(){
 const chosen=selectedOptionState();
 for(const g of currentOptionGroups){const count=chosen.filter(o=>o.group_id===g.id).length;const min=g.required?Math.max(1,g.min_select||1):(g.min_select||0);const max=g.max_select||g.menu_option_items.length;if(count<min)return `Bitte bei „${g.name}“ mindestens ${min} Auswahl treffen.`;if(count>max)return `Bei „${g.name}“ sind höchstens ${max} Auswahlen erlaubt.`;}
 return null;
}

function renderMenuPicker(){
 installMenuDescriptionStyles();
 const search=$("dishSearch").value.trim().toLocaleLowerCase("de-DE");
 const available=categories.filter(c=>dishes.some(d=>(d.category||"Sonstiges")===c));
 if(!activeMenuCategory||!available.includes(activeMenuCategory))activeMenuCategory=available[0]||"";
 $("menuCategories").innerHTML=available.map(c=>`<button type="button" class="menu-category ${c===activeMenuCategory&&!search?"active":""}" data-menu-category="${esc(c)}">${esc(c)}</button>`).join("");
 document.querySelectorAll("[data-menu-category]").forEach(b=>b.onclick=()=>{activeMenuCategory=b.dataset.menuCategory;$("dishSearch").value="";renderMenuPicker()});
 const filtered=dishes.filter(d=>{const description=descriptionForDish(d);const haystack=(d.name+" "+(d.category||"")+" "+description).toLocaleLowerCase("de-DE");const matchesSearch=!search||haystack.includes(search);return matchesSearch&&(search||(d.category||"Sonstiges")===activeMenuCategory)});
 $("menuItems").innerHTML=filtered.length?filtered.map(d=>{const description=descriptionForDish(d);return `<button type="button" class="menu-item ${$("dishSelect").value===d.id?"selected":""}" data-menu-dish="${d.id}"><span class="menu-item-copy"><strong>${esc(d.name)}</strong>${description?`<small class="menu-item-description">${esc(description)}</small>`:`<small>${esc(d.category||"Sonstiges")}</small>`}</span><span class="menu-item-price">${euro(d.price)}</span><span class="menu-item-action">${$("dishSelect").value===d.id?"Ausgewählt":"＋"}</span></button>`}).join(""):'<p class="muted menu-empty">Keine passenden Gerichte gefunden.</p>';
 document.querySelectorAll("[data-menu-dish]").forEach(b=>b.onclick=()=>{$("dishSelect").value=b.dataset.menuDish;priceForDish();renderMenuPicker();loadDishOptions()});
}

async function loadOrders(){
 const {data,error}=await db.from("order_items").select("*").eq("round_id",currentRound.id).order("created_at");if(error){$("ordersView").textContent=error.message;return}const rows=data||[],groups={};rows.forEach(x=>(groups[x.user_name]??=[]).push(x));
 $("ordersView").innerHTML=Object.entries(groups).map(([n,items])=>`<div class="order-person"><h3>${esc(n)} <small>· ${euro(items.reduce((s,x)=>s+x.unit_price*x.quantity,0))}</small></h3>${items.map(x=>`<div class="order-line"><div><strong>${x.quantity} × ${esc(x.dish_name)}</strong><small>${x.notes?esc(x.notes)+" · ":""}${(x.selected_options||[]).map(o=>esc(o.group_name+": "+o.name)).join(" · ")}${(x.selected_options||[]).length?" · ":""}${euro(x.unit_price)} pro Stück</small></div>${currentRound.status==="open"&&x.owner_id===window._userId?`<button data-del="${x.id}">Entfernen</button>`:""}</div>`).join("")}</div>`).join("")||'<p class="muted">Noch keine Bestellungen.</p>';
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>deleteOrder(b.dataset.del));
 const sums={};rows.forEach(x=>{const optionText=(x.selected_options||[]).map(o=>o.group_name+": "+o.name).join(", ");const k=x.dish_name+"||"+(x.notes||"")+"||"+optionText;if(!sums[k])sums[k]={name:x.dish_name,notes:x.notes,optionText,qty:0,total:0};sums[k].qty+=x.quantity;sums[k].total+=x.unit_price*x.quantity});
 $("summaryView").innerHTML=Object.values(sums).map(x=>`<div class="summary-line"><div><strong>${x.qty} × ${esc(x.name)}</strong>${x.optionText?`<small>${esc(x.optionText)}</small>`:""}${x.notes?`<small>Sonderwunsch: ${esc(x.notes)}</small>`:""}</div><strong>${euro(x.total)}</strong></div>`).join("")||'<p class="muted">Noch keine Einträge.</p>';
 $("grandTotal").textContent=euro(rows.reduce((s,x)=>s+x.unit_price*x.quantity,0));window.summaryText=[`Bestellung: ${currentRound.title} (${currentRound.restaurants?.name||""})`,...Object.values(sums).map(x=>`${x.qty} × ${x.name}${x.optionText?" ("+x.optionText+")":""}${x.notes?" – "+x.notes:""} – ${euro(x.total)}`),"Gesamt: "+$("grandTotal").textContent].join("\n");
}
async function deleteOrder(id){const rowCheck=await db.from("order_items").select("id,owner_id").eq("id",id).maybeSingle();if(rowCheck.error){toast(rowCheck.error.message);return}if(!rowCheck.data||rowCheck.data.owner_id!==window._userId){toast("Du kannst nur deine eigenen Bestellungen entfernen.");return}if(!confirm("Möchtest du deinen eigenen Bestellungseintrag wirklich entfernen?"))return;const {error}=await db.from("order_items").delete().eq("id",id).eq("owner_id",window._userId);if(error)toast(error.message);else{toast("Dein Eintrag wurde entfernt.");await loadOrders()}}
$("showCreate").onclick=()=>show("createPanel");$("homeLink").onclick=e=>{e.preventDefault();show("home")};document.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>show("home"));
$("refresh").onclick=loadRounds;$("reloadRound").onclick=loadOrders;$("joinBtn").onclick=()=>openRound($("joinCode").value);
$("createRound").onclick=async()=>{try{$("createError").textContent="";await session();const name=$("creatorName").value.trim(),restaurant_id=$("restaurantSelect").value,title=$("roundTitle").value.trim();if(!name||!restaurant_id||!title)throw Error("Bitte Name, Restaurant und Rundenname ausfüllen.");const {data:u,error:ue}=await db.auth.getUser();if(ue)throw ue;const code=Math.random().toString(36).slice(2,8).toUpperCase();const {data,error}=await db.from("rounds").insert({title,restaurant_id,code,deadline:$("deadline").value||null,created_by:u.user.id,creator_name:name,status:"open"}).select().single();if(error)throw error;await openRound(data.code)}catch(e){fail("createError",e)}};
$("addOrder").onclick=async()=>{try{$("orderError").textContent="";await session();const {data:roundCheck,error:roundCheckError}=await db.from("rounds").select("status,deadline,archived_at").eq("id",currentRound.id).single();if(roundCheckError)throw roundCheckError;if(roundCheck.status!=="open"||roundCheck.archived_at||(roundCheck.deadline&&new Date(roundCheck.deadline)<=new Date()))throw Error("Der Bestellschluss ist erreicht. Es sind keine neuen Bestellungen mehr möglich.");const name=$("orderName").value.trim(),dish=dishes.find(x=>x.id===$("dishSelect").value),qty=Number($("dishQty").value);if(!name||!dish||!Number.isInteger(qty)||qty<1||qty>30)throw Error("Bitte Name, Gericht und Anzahl zwischen 1 und 30 angeben.");const optionError=validateDishOptions();if(optionError)throw Error(optionError);const selected=selectedOptionState(),unitPrice=calculateDishUnitPrice(dish,selected);const {data:u,error:ue}=await db.auth.getUser();if(ue)throw ue;window._userId=u.user.id;const {error}=await db.from("order_items").insert({round_id:currentRound.id,owner_id:u.user.id,user_name:name,dish_id:dish.id,dish_name:dish.name,unit_price:unitPrice,quantity:qty,notes:$("dishNotes").value.trim(),selected_options:selected});if(error)throw error;$("dishNotes").value="";$("dishQty").value="1";await loadDishOptions();toast("Bestellung hinzugefügt.");await loadOrders()}catch(e){fail("orderError",e)}};
$("copyInvite").onclick=async()=>{const url=location.href.split("?")[0]+"?code="+currentRound.code;try{await navigator.clipboard.writeText(url);toast("Einladungslink kopiert.")}catch{toast("Einladungscode: "+currentRound.code)}};
$("copySummary").onclick=async()=>{try{await navigator.clipboard.writeText(window.summaryText||"");toast("Zusammenfassung kopiert.")}catch{toast("Kopieren im Browser nicht verfügbar.")}};
$("closeRound").onclick=async()=>{if(!currentRoundCreator&&!isAdmin){toast("Nur der Ersteller oder ein Admin kann diese Runde verwalten.");return}const reopening=currentRound.status==="closed";if(reopening&&currentRound.deadline&&new Date(currentRound.deadline)<=new Date()){const replacement=prompt("Der Bestellschluss liegt bereits in der Vergangenheit. Bitte neuen Bestellschluss eingeben (YYYY-MM-DDTHH:MM) oder leer lassen:");if(replacement===null)return;const patch=replacement.trim()?{status:"open",deadline:new Date(replacement).toISOString(),closed_at:null}:{status:"open",deadline:null,closed_at:null};const {error}=await db.from("rounds").update(patch).eq("id",currentRound.id);if(error)toast(error.message);else{toast("Bestellrunde wieder geöffnet.");await openRound(currentRound.code)}return}const question=reopening?"Bestellrunde wieder öffnen? Teilnehmer können danach erneut bestellen.":"Willst du die Bestellrunde wirklich schließen?\n\nEs kann dann niemand mehr eine Bestellung abgeben.";if(!confirm(question))return;const nextStatus=reopening?"open":"closed";const {error}=await db.from("rounds").update({status:nextStatus,closed_at:nextStatus==="closed"?new Date().toISOString():null}).eq("id",currentRound.id);if(error)toast(error.message);else{toast(reopening?"Bestellrunde wieder geöffnet.":"Bestellrunde geschlossen.");await openRound(currentRound.code)}};
$("adminOpen").onclick=()=>show("adminPanel");
$("adminLoginBtn").onclick=async()=>{try{$("adminError").textContent="";const {error}=await db.auth.signInWithPassword({email:$("adminEmail").value.trim(),password:$("adminPassword").value});if(error)throw error;const {data:adminOk,error:adminErr}=await db.rpc("is_app_admin");if(adminErr)throw adminErr;if(!adminOk)throw Error("Dieses Konto ist nicht als Admin freigeschaltet.");isAdmin=true;$("adminLogin").classList.add("hidden");$("adminTools").classList.remove("hidden");await loadRestaurants();await loadAdminDishes();await loadAdminOptionDishList();await loadRoundArchive();showAdminView("rounds")}catch(e){fail("adminError",e)}};
$("logoutBtn").onclick=async()=>{await db.auth.signOut();isAdmin=false;$("adminLogin").classList.remove("hidden");$("adminTools").classList.add("hidden");await session()};
$("addRestaurant").onclick=async()=>{try{const name=$("newRestaurant").value.trim();if(!name)throw Error("Bitte einen Namen eingeben.");const {data,error}=await db.from("restaurants").insert({name}).select("id").single();if(error)throw error;$("newRestaurant").value="";await loadRestaurants();toast("Restaurant gespeichert.");await openRestaurant(data.id)}catch(e){fail("adminError",e)}};
$("addDish").onclick=async()=>{try{const restaurant_id=$("adminRestaurantSelect").value,name=$("newDish").value.trim(),category=$("newDishCategory").value,price=Number($("newDishPrice").value);if(!restaurant_id||!name||!Number.isFinite(price)||price<0)throw Error("Bitte Restaurant, Gericht und gültigen Preis angeben.");const {error}=await db.from("menu_items").insert({restaurant_id,name,category,price});if(error)throw error;$("newDish").value="";$("newDishPrice").value="";await loadAdminDishes();toast("Gericht gespeichert.")}catch(e){fail("adminError",e)}};
$("adminRestaurantSelect").onchange=async()=>{selectedRestaurantId=$("adminRestaurantSelect").value;const r=restaurants.find(x=>x.id===selectedRestaurantId);$("selectedRestaurantHeading").textContent=r?.name||"Restaurant";await loadAdminDishes();await loadAdminOptionDishList()};
 document.querySelectorAll("[data-admin-view]").forEach(b=>b.onclick=()=>{if(b.dataset.adminView==="restaurants")loadRestaurants();if(b.dataset.adminView==="archive")loadRoundArchive();showAdminView(b.dataset.adminView)});
 $("backToRestaurants").onclick=()=>{showAdminView("restaurants");loadRestaurants()};$("reloadAdmin").onclick=async()=>{await loadAdminDishes();await loadAdminOptionDishList()};$("optionDishSelect").addEventListener("change",()=>{});$("optionProductSearch").oninput=filterOptionProducts;$("optionCategorySelect").onchange=loadAdminOptionGroups;$("addOptionGroup").onclick=addOptionGroup;
async function loadAdminDishes(){const id=$("adminRestaurantSelect").value;if(!id){$("adminDishes").innerHTML="";return}const {data,error}=await db.from("menu_items").select("*").eq("restaurant_id",id).order("category").order("name");if(error){fail("adminError",error);return}$("adminDishes").innerHTML=(data||[]).map(d=>`<div class="list-card"><div><strong>${esc(d.name)}</strong><small>${esc(d.category)} · ${euro(d.price)}${d.active?"":" · deaktiviert"}</small></div><div class="inline"><button data-edit="${d.id}">Bearbeiten</button><button data-toggle="${d.id}" data-active="${d.active}">${d.active?"Deaktivieren":"Aktivieren"}</button></div></div>`).join("")||'<p class="muted">Noch keine Gerichte hinterlegt.</p>';
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editDish(b.dataset.edit));document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>toggleDish(b.dataset.toggle,b.dataset.active==="true"))}
async function editDish(id){const {data,error}=await db.from("menu_items").select("*").eq("id",id).single();if(error){toast(error.message);return}const name=prompt("Gerichtname:",data.name);if(name===null)return;const p=prompt("Preis in Euro:",String(data.price));if(p===null)return;const cat=prompt("Kategorie:",data.category);if(cat===null)return;const price=Number(p.replace(",","."));if(!name.trim()||!Number.isFinite(price)||price<0){toast("Ungültige Eingabe.");return}const {error:e}=await db.from("menu_items").update({name:name.trim(),price,category:cat.trim()||"Sonstiges"}).eq("id",id);if(e)toast(e.message);else{await loadAdminDishes();toast("Gericht aktualisiert.")}}
async function toggleDish(id,active){const {error}=await db.from("menu_items").update({active:!active}).eq("id",id);if(error)toast(error.message);else{await loadAdminDishes();toast(active?"Gericht deaktiviert.":"Gericht aktiviert.")}}

async function loadAdminOptionDishList(){
 const id=$("adminRestaurantSelect").value;if(!id)return;
 const {data,error}=await db.from("menu_items").select("id,name,category").eq("restaurant_id",id).order("category").order("name");
 if(error){fail("adminError",error);return;}
 const products=data||[];
 $("optionDishSelect").innerHTML=products.map(d=>`<label class="option-product"><input type="checkbox" value="${d.id}"><span><strong>${esc(d.name)}</strong><small>${esc(d.category||"Sonstiges")}</small></span></label>`).join("")||'<p class="muted">Keine Gerichte vorhanden.</p>';
 const cats=[...new Set(products.map(d=>d.category||"Sonstiges"))];
 $("optionCategorySelect").innerHTML=cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
 filterOptionProducts();await loadAdminOptionGroups();
}
function filterOptionProducts(){const q=($("optionProductSearch")?.value||"").toLocaleLowerCase("de-DE");document.querySelectorAll("#optionDishSelect .option-product").forEach(row=>row.classList.toggle("hidden",!row.textContent.toLocaleLowerCase("de-DE").includes(q)));}
function selectedAdminProductIds(){return [...document.querySelectorAll("#optionDishSelect input[type=checkbox]:checked")].map(x=>x.value);}
async function loadAdminOptionGroups(){
 const restaurantId=$("adminRestaurantSelect").value;if(!restaurantId){$("adminOptionGroups").innerHTML="";return;}
 const {data,error}=await db.from("menu_option_groups").select("*,menu_option_items(*),menu_option_group_products(menu_item_id)").eq("restaurant_id",restaurantId).order("sort_order");
 if(error){fail("adminError",error);return;}
 const {data:products}=await db.from("menu_items").select("id,name,category").eq("restaurant_id",restaurantId);
 const names=new Map((products||[]).map(d=>[d.id,d.name]));
 const rows=data||[];
 $("adminOptionGroups").innerHTML=rows.map(g=>{
  const linked=(g.menu_option_group_products||[]).map(x=>names.get(x.menu_item_id)).filter(Boolean);
  const target=g.scope_type==='restaurant'?'Ganzes Restaurant':g.scope_type==='category'?'Kategorie: '+g.category:'Produkte: '+(linked.length?linked.join(', '):(g.menu_item_id?names.get(g.menu_item_id)||'Gericht nicht gefunden':'Keine Produkte zugeordnet'));
  return `<div class="subpanel option-admin-card"><div class="section-head option-admin-head"><div class="option-admin-title"><strong>${esc(g.name)}</strong><small>${esc(target)}</small><small>${g.pricing_mode==='total'?'Gesamtpreis':'Aufpreis'} · ${g.selection_type==='multiple'?'Mehrfachauswahl':'Einzelauswahl'} · ${g.required?'Pflicht':'Optional'} · ${g.active?'Aktiv':'Inaktiv'}</small></div><div class="option-admin-actions"><button data-g-copy="${g.id}">Für Produkt kopieren</button><button data-g-free="${g.id}">Gratis-Zutaten je Pizza</button><button data-g-edit="${g.id}">Bearbeiten</button><button data-g-del="${g.id}" class="danger">Löschen</button></div></div><div class="stack">${(g.menu_option_items||[]).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)).map(o=>`<div class="list-card option-item-card"><div><strong>${esc(o.name)}</strong><small>${g.pricing_mode==='total'?'Gesamtpreis '+euro(o.price_delta):o.size_price_deltas?['Single','Jumbo','Family','Party'].map(s=>s+': '+(o.size_price_deltas[s]===null||o.size_price_deltas[s]===''?'offen':euro(o.size_price_deltas[s]))).join(' · '):(Number(o.price_delta||0)===0?'Im Preis inklusive':'Aufpreis '+euro(o.price_delta))} · ${o.active?'Aktiv':'Inaktiv'}</small></div><div class="option-admin-actions"><button data-o-edit="${o.id}">Bearbeiten</button><button data-o-del="${o.id}" class="danger">Löschen</button></div></div>`).join('')}</div><button data-o-add="${g.id}" class="quiet full">＋ Auswahlmöglichkeit hinzufügen</button></div>`;
 }).join("")||'<p class="muted">Noch keine Auswahlgruppen angelegt.</p>';
 document.querySelectorAll('[data-g-edit]').forEach(b=>b.onclick=()=>editOptionGroup(b.dataset.gEdit));
 document.querySelectorAll('[data-g-copy]').forEach(b=>b.onclick=()=>copyOptionGroupToProduct(b.dataset.gCopy));
 document.querySelectorAll('[data-g-free]').forEach(b=>b.onclick=()=>configureIncludedToppings(b.dataset.gFree));
 document.querySelectorAll('[data-g-del]').forEach(b=>b.onclick=()=>deleteOptionGroup(b.dataset.gDel));
 document.querySelectorAll('[data-o-add]').forEach(b=>b.onclick=()=>addOptionItem(b.dataset.oAdd));
 document.querySelectorAll('[data-o-edit]').forEach(b=>b.onclick=()=>editOptionItem(b.dataset.oEdit));
 document.querySelectorAll('[data-o-del]').forEach(b=>b.onclick=()=>deleteOptionItem(b.dataset.oDel));
}
async function addOptionGroup(){
 const name=$("newOptionGroupName").value.trim();if(!name){toast("Bitte einen Gruppennamen eingeben.");return;}
 const scope=$("newOptionScope").value,restaurant_id=$("adminRestaurantSelect").value,productIds=selectedAdminProductIds(),category=$("optionCategorySelect").value,pricing_mode=$("newOptionPricingMode").value,type=$("newOptionGroupType").value,required=$("newOptionGroupRequired").checked,min=Math.max(0,Number($("newOptionGroupMin").value)||0),max=Math.max(1,Number($("newOptionGroupMax").value)||1);
 if(!restaurant_id){toast("Bitte zuerst ein Restaurant auswählen.");return;}
 if(pricing_mode==='total'&&type!=='single'){toast('Bei Gesamtpreisen ist nur Einzelauswahl möglich.');return;}
 if(scope==='product'&&!productIds.length){toast("Bitte mindestens ein Produkt auswählen.");return;}
 if(scope==='category'&&!category){toast("Bitte eine Produktgruppe auswählen.");return;}
 const row={restaurant_id,scope_type:scope,menu_item_id:scope==='product'?productIds[0]:null,category:scope==='category'?category:null,name,pricing_mode,selection_type:type,required,min_select:required?Math.max(1,min):min,max_select:type==='single'?1:max,active:true};
 const {data,error}=await db.from("menu_option_groups").insert(row).select("id").single();if(error){toast(error.message);return;}
 if(scope==='product'){
  const links=productIds.map(menu_item_id=>({group_id:data.id,menu_item_id}));
  const {error:linkError}=await db.from("menu_option_group_products").insert(links);
  if(linkError){await db.from("menu_option_groups").delete().eq("id",data.id);toast("Zuordnung fehlgeschlagen: "+linkError.message);return;}
 }
 $("newOptionGroupName").value="";document.querySelectorAll("#optionDishSelect input:checked").forEach(x=>x.checked=false);await loadAdminOptionGroups();toast("Auswahlgruppe gespeichert.");
}
function ensureProductCopyPicker(){
 if($("productCopyPicker"))return;
 const style=document.createElement("style");style.id="productCopyPickerStyles";style.textContent=`.product-copy-backdrop{position:fixed;inset:0;z-index:9999;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px}.product-copy-dialog{background:var(--panel,#171717);color:var(--text,#fff);width:min(560px,100%);max-height:min(82vh,760px);overflow:hidden;border:1px solid var(--border,#444);border-radius:16px;display:flex;flex-direction:column;box-shadow:0 20px 60px #0008}.product-copy-head{padding:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--border,#444)}.product-copy-head h3{margin:0}.product-copy-search{padding:12px 16px}.product-copy-search input{width:100%;box-sizing:border-box}.product-copy-list{overflow:auto;padding:0 12px 12px;display:grid;gap:8px}.product-copy-item{width:100%;text-align:left;display:flex;flex-direction:column;gap:3px;padding:12px;border:1px solid var(--border,#444);border-radius:10px;background:var(--card,#222);color:inherit}.product-copy-item small{opacity:.7}.product-copy-empty{padding:18px;text-align:center;opacity:.7}@media(max-width:600px){.product-copy-backdrop{align-items:flex-end;padding:8px}.product-copy-dialog{width:100%;max-height:88vh;border-radius:16px 16px 10px 10px}.product-copy-item{min-height:48px}}`;
 document.head.appendChild(style);
 const wrap=document.createElement("div");wrap.id="productCopyPicker";wrap.className="product-copy-backdrop hidden";wrap.innerHTML=`<section class="product-copy-dialog" role="dialog" aria-modal="true" aria-labelledby="productCopyTitle"><div class="product-copy-head"><h3 id="productCopyTitle">Produkt auswählen</h3><button type="button" id="productCopyClose" aria-label="Schließen">Schließen</button></div><div class="product-copy-search"><input id="productCopySearch" type="search" placeholder="Produktname oder Kategorie suchen …" autocomplete="off"></div><div id="productCopyList" class="product-copy-list"></div></section>`;
 document.body.appendChild(wrap);
 $("productCopyClose").onclick=closeProductCopyPicker;
 wrap.addEventListener("click",e=>{if(e.target===wrap)closeProductCopyPicker()});
 $("productCopySearch").addEventListener("input",filterProductCopyPicker);
}
let productCopyPickerProducts=[],productCopyPickerGroup=null;
function closeProductCopyPicker(){const el=$("productCopyPicker");if(el)el.classList.add("hidden");productCopyPickerGroup=null;}
function filterProductCopyPicker(){const q=$("productCopySearch").value.trim().toLocaleLowerCase("de-DE");const filtered=productCopyPickerProducts.filter(p=>(p.name+" "+(p.category||"")).toLocaleLowerCase("de-DE").includes(q));$("productCopyList").innerHTML=filtered.map(p=>`<button type="button" class="product-copy-item" data-copy-product="${p.id}"><strong>${esc(p.name)}</strong><small>${esc(p.category||"Sonstiges")}${p.active===false?" · Deaktiviert":""}</small></button>`).join("")||'<p class="product-copy-empty">Keine passenden Produkte gefunden.</p>';
 document.querySelectorAll("[data-copy-product]").forEach(b=>b.onclick=()=>finishCopyOptionGroup(b.dataset.copyProduct));
}
async function copyOptionGroupToProduct(id){
 const {data:group,error}=await db.from("menu_option_groups").select("*,menu_option_items(*)").eq("id",id).single();if(error){toast(error.message);return;}
 const {data:products,error:pe}=await db.from("menu_items").select("id,name,category,active").eq("restaurant_id",group.restaurant_id).order("category").order("name");if(pe){toast(pe.message);return;}
 productCopyPickerProducts=products||[];productCopyPickerGroup=group;
 if(!productCopyPickerProducts.length){toast("In diesem Restaurant sind keine Produkte hinterlegt.");return;}
 ensureProductCopyPicker();$("productCopySearch").value="";$("productCopyPicker").classList.remove("hidden");filterProductCopyPicker();
}
async function finishCopyOptionGroup(productId){
 const group=productCopyPickerGroup;const selected=productCopyPickerProducts.find(p=>p.id===productId);if(!group||!selected)return;
 const already=await db.from("menu_option_groups").select("id").eq("restaurant_id",group.restaurant_id).eq("scope_type","product").eq("menu_item_id",selected.id).eq("name",group.name).limit(1);
 if(already.error){toast(already.error.message);return;}if(already.data?.length){toast("Für dieses Produkt gibt es bereits eine Auswahlgruppe mit diesem Namen.");return;}
 const clone={restaurant_id:group.restaurant_id,scope_type:"product",menu_item_id:selected.id,category:null,name:group.name,pricing_mode:group.pricing_mode||'delta',selection_type:group.selection_type,required:group.required,min_select:group.min_select,max_select:group.max_select,active:group.active};
 const {data:newGroup,error:ge}=await db.from("menu_option_groups").insert(clone).select("id").single();if(ge){toast(ge.message);return;}
 const {error:le}=await db.from("menu_option_group_products").upsert({group_id:newGroup.id,menu_item_id:selected.id},{onConflict:"group_id,menu_item_id"});if(le){await db.from("menu_option_groups").delete().eq("id",newGroup.id);toast(le.message);return;}
 const oldItems=group.menu_option_items||[];if(oldItems.length){const copied=oldItems.map(o=>({group_id:newGroup.id,name:o.name,price_delta:o.price_delta,active:o.active,sort_order:o.sort_order}));const {error:ie}=await db.from("menu_option_items").insert(copied);if(ie){await db.from("menu_option_groups").delete().eq("id",newGroup.id);toast("Kopie konnte nicht vollständig erstellt werden: "+ie.message);return;}}
 closeProductCopyPicker();await loadAdminOptionGroups();toast("Unabhängige Kopie für "+selected.name+" erstellt.");
}
async function configureIncludedToppings(groupId){
 const restaurantId=$("adminRestaurantSelect").value;
 const {data:group,error:groupError}=await db.from("menu_option_groups").select("id,name,scope_type,menu_item_id,menu_option_group_products(menu_item_id)").eq("id",groupId).single();
 if(groupError){toast(groupError.message);return;}
 const {data:products,error}=await db.from("menu_items").select("id,name").eq("restaurant_id",restaurantId).order("name");
 if(error){toast(error.message);return;}
 const linked=group.scope_type==="restaurant"?(products||[]):group.scope_type==="category"?(products||[]):(products||[]).filter(p=>(group.menu_option_group_products||[]).some(x=>x.menu_item_id===p.id)||p.id===group.menu_item_id);
 if(!linked.length){toast("Für diese Auswahlgruppe sind keine passenden Produkte zugeordnet.");return;}
 const list=linked.map((p,i)=>(i+1)+". "+p.name).join("\\n");
 const name=prompt("Für welches Produkt soll die Anzahl kostenloser Zutaten gelten? Bitte den Produktnamen exakt eingeben:\\n\\n"+list);
 if(name===null)return;
 const product=linked.find(p=>p.name.toLocaleLowerCase("de-DE")===name.trim().toLocaleLowerCase("de-DE"));
 if(!product){toast("Produktname nicht gefunden. Bitte exakt aus der Liste übernehmen.");return;}
 const current=await db.from("menu_option_group_product_rules").select("included_count").eq("group_id",groupId).eq("menu_item_id",product.id).maybeSingle();
 if(current.error){toast(current.error.message);return;}
 const raw=prompt("Wie viele Zutaten sind bei „"+product.name+"“ inklusive?\\n0 = normaler Aufpreis für alle Zutaten.",String(current.data?.included_count||0));
 if(raw===null)return;
 const count=Number(raw);
 if(!Number.isInteger(count)||count<0){toast("Bitte eine ganze Zahl ab 0 eingeben.");return;}
 if(count===0){
  const {error:delError}=await db.from("menu_option_group_product_rules").delete().eq("group_id",groupId).eq("menu_item_id",product.id);
  if(delError)toast(delError.message);else{toast("Gratis-Zutatenregel entfernt.");await loadAdminOptionGroups();}
  return;
 }
 const {error:saveError}=await db.from("menu_option_group_product_rules").upsert({group_id:groupId,menu_item_id:product.id,included_count:count},{onConflict:"group_id,menu_item_id"});
 if(saveError)toast(saveError.message);else{toast(count+" kostenlose Zutaten für "+product.name+" gespeichert.");await loadAdminOptionGroups();}
}
async function editOptionGroup(id){const {data,error}=await db.from("menu_option_groups").select("*").eq("id",id).single();if(error){toast(error.message);return;}const name=prompt("Name der Auswahlgruppe:",data.name);if(name===null)return;const pricingMode=prompt("Preisberechnung: delta = Aufpreis, total = Gesamtpreis",data.pricing_mode||'delta');if(pricingMode===null)return;if(!['delta','total'].includes(pricingMode.trim())){toast('Bitte delta oder total eingeben.');return;}const type=prompt("Auswahlart: single = eine Auswahl, multiple = mehrere Auswahlen",data.selection_type);if(type===null)return;if(pricingMode.trim()==='total'&&type.trim()==='multiple'){toast('Gesamtpreise sind nur mit Einzelauswahl möglich.');return;}if(!["single","multiple"].includes(type.trim())){toast("Bitte single oder multiple eingeben.");return;}const required=confirm("Soll die Auswahl verpflichtend sein? OK = Pflicht, Abbrechen = optional.");const minRaw=prompt("Mindestauswahl:",String(required?Math.max(1,data.min_select||1):(data.min_select||0)));if(minRaw===null)return;const maxRaw=prompt("Maximalauswahl:",String(type.trim()==="single"?1:(data.max_select||2)));if(maxRaw===null)return;const min=Math.max(required?1:0,Number(minRaw)),max=type.trim()==="single"?1:Number(maxRaw);if(!Number.isInteger(min)||!Number.isInteger(max)||max<1||min>max){toast("Ungültige Mindest- oder Maximalauswahl.");return;}const {error:e}=await db.from("menu_option_groups").update({name:name.trim(),pricing_mode:pricingMode.trim(),selection_type:type.trim(),required,min_select:min,max_select:max}).eq("id",id);if(e)toast(e.message);else{await loadAdminOptionGroups();toast("Auswahlgruppe aktualisiert.");}}
async function deleteOptionGroup(id){if(!confirm("Auswahlgruppe samt Auswahlmöglichkeiten löschen?"))return;const {error}=await db.from("menu_option_groups").delete().eq("id",id);if(error)toast(error.message);else{await loadAdminOptionGroups();toast("Auswahlgruppe gelöscht.");}}
async function askSizePrices(existing){
 const enabled=confirm("Sollen für diese Zutat unterschiedliche Aufpreise je Pizza-/Calzone-Größe gelten?\n\nOK = größenabhängige Aufpreise\nAbbrechen = normaler einheitlicher Aufpreis");
 if(!enabled)return null;
 const result={};
 for(const size of ["Single","Jumbo","Family","Party"]){
  const previous=existing&&Object.prototype.hasOwnProperty.call(existing,size)&&existing[size]!==null?String(existing[size]).replace(".",","):"";
  const raw=prompt("Aufpreis für "+size+" (Euro). Leer lassen = 0 €:",previous);
  if(raw===null)return undefined;
  if(raw.trim()===""){result[size]=null;continue;}
  const value=Number(raw.replace(",","."));
  if(!Number.isFinite(value)||value<0){toast("Ungültiger Preis für "+size+".");return undefined;}
  result[size]=value;
 }
 return result;
}
async function addOptionItem(groupId){
 const {data:group,error:groupError}=await db.from('menu_option_groups').select('pricing_mode').eq('id',groupId).single();
 if(groupError){toast(groupError.message);return;}
 const total=group.pricing_mode==='total';
 const name=prompt("Name der Auswahlmöglichkeit:");if(name===null||!name.trim())return;
 let price=0,sizePrices=null;
 if(!total){
  const raw=prompt("Einheitlicher Aufpreis in Euro (0, wenn nur Größenpreise verwendet werden):","0");
  if(raw===null)return;price=Number(raw.replace(',','.'));
  if(!Number.isFinite(price)||price<0){toast("Ungültiger Aufpreis.");return;}
  sizePrices=await askSizePrices(null);if(sizePrices===undefined)return;
 }else{
  const raw=prompt("Gesamtpreis des Gerichts in Euro:","0");if(raw===null)return;
  price=Number(raw.replace(',','.'));if(!Number.isFinite(price)||price<0){toast("Ungültiger Preis.");return;}
 }
 const {error}=await db.from("menu_option_items").insert({group_id:groupId,name:name.trim(),price_delta:price,size_price_deltas:sizePrices,active:true});
 if(error)toast(error.message);else{await loadAdminOptionGroups();toast("Auswahlmöglichkeit gespeichert.");}
}
async function editOptionItem(id){
 const {data,error}=await db.from("menu_option_items").select("*,menu_option_groups(pricing_mode)").eq("id",id).single();
 if(error){toast(error.message);return;}
 const total=data.menu_option_groups?.pricing_mode==='total';
 const name=prompt("Name:",data.name);if(name===null)return;
 let price=Number(data.price_delta||0),sizePrices=data.size_price_deltas||null;
 if(total){
  const raw=prompt("Gesamtpreis des Gerichts in Euro:",String(data.price_delta||0));if(raw===null)return;
  price=Number(raw.replace(',','.'));if(!Number.isFinite(price)||price<0){toast("Ungültiger Preis.");return;}
  sizePrices=null;
 }else{
  const raw=prompt("Einheitlicher Aufpreis in Euro (0, wenn nur Größenpreise verwendet werden):",String(data.price_delta||0));if(raw===null)return;
  price=Number(raw.replace(',','.'));if(!Number.isFinite(price)||price<0){toast("Ungültiger Aufpreis.");return;}
  sizePrices=await askSizePrices(data.size_price_deltas||null);if(sizePrices===undefined)return;
 }
 if(!name.trim()){toast("Bitte einen Namen eingeben.");return;}
 const {error:e}=await db.from("menu_option_items").update({name:name.trim(),price_delta:price,size_price_deltas:sizePrices}).eq("id",id);
 if(e)toast(e.message);else{await loadAdminOptionGroups();toast("Auswahlmöglichkeit aktualisiert.");}
}
async function deleteOptionItem(id){if(!confirm("Auswahlmöglichkeit löschen?"))return;const {error}=await db.from("menu_option_items").delete().eq("id",id);if(error)toast(error.message);else{await loadAdminOptionGroups();toast("Auswahlmöglichkeit gelöscht.");}}


async function loadRoundArchive(){
 const {data,error}=await db.from("rounds").select("id,title,code,status,deadline,closed_at,archived_at,created_at,restaurants(name)").order("created_at",{ascending:false});
 if(error){$("roundArchive").textContent=error.message;return}
 const adminVisible=(data||[]).filter(r=>!r.archived_at&&(r.status==="open"||(r.status==="closed"&&r.closed_at&&Date.now()-new Date(r.closed_at).getTime()<7*24*60*60*1000)));
 $("roundArchive").innerHTML=adminVisible.map(r=>`<div class="list-card"><div><strong>${esc(r.title)}</strong><small>${esc(r.restaurants?.name||"Restaurant")} · ${esc(r.code)} · ${r.archived_at?"Archiviert":r.status==="open"?"Offen":"Geschlossen"}${r.closed_at?" · geschlossen am "+new Date(r.closed_at).toLocaleString("de-DE"):""}${r.deadline?" · Bestellschluss "+new Date(r.deadline).toLocaleString("de-DE"):""}</small></div><div class="archive-actions"><button data-ar-open="${r.code}">Ansehen</button>${r.archived_at?`<button data-restore="${r.id}">Wiederherstellen</button>`:`<button data-ar-close="${r.id}" data-status="${r.status}">${r.status==="open"?"Schließen":"Öffnen"}</button><button data-archive="${r.id}">Archivieren</button>`}<button data-permdelete="${r.id}" class="danger">Löschen</button></div></div>`).join("")||'<p class="muted">Noch keine Bestellrunden vorhanden.</p>';
 const archived=(data||[]).filter(r=>!!r.archived_at&&Date.now()-new Date(r.archived_at).getTime()<7*24*60*60*1000);$("roundArchiveOnly").innerHTML=archived.map(r=>`<div class="list-card"><div><strong>${esc(r.title)}</strong><small>${esc(r.restaurants?.name||"Restaurant")} · ${esc(r.code)} · Archiviert am ${new Date(r.archived_at).toLocaleString("de-DE")}</small></div><div class="archive-actions"><button data-ar-open="${r.code}">Ansehen</button><button data-restore="${r.id}">Wiederherstellen</button><button data-permdelete="${r.id}" class="danger">Löschen</button></div></div>`).join("")||'<p class="muted">Das Archiv ist noch leer.</p>';
 document.querySelectorAll("[data-ar-open]").forEach(b=>b.onclick=()=>openRound(b.dataset.arOpen));
 document.querySelectorAll("[data-ar-close]").forEach(b=>b.onclick=async()=>{const next=b.dataset.status==="open"?"closed":"open";if(next==="open"){const val=prompt("Neuer Bestellschluss (YYYY-MM-DDTHH:MM), leer = ohne Frist:","");if(val===null)return;const patch={status:"open",deadline:val?new Date(val).toISOString():null};patch.closed_at=null;const {error}=await db.from("rounds").update(patch).eq("id",b.dataset.arClose);if(error)toast(error.message)}else{const {error}=await db.from("rounds").update({status:"closed",closed_at:new Date().toISOString()}).eq("id",b.dataset.arClose);if(error)toast(error.message)}await loadRoundArchive();await loadRounds()});
 document.querySelectorAll("[data-archive]").forEach(b=>b.onclick=async()=>{if(!confirm("Bestellrunde samt Bestellungen archivieren?"))return;const {error}=await db.from("rounds").update({status:"closed",closed_at:new Date().toISOString(),archived_at:new Date().toISOString()}).eq("id",b.dataset.archive);if(error)toast(error.message);await loadRoundArchive();await loadRounds()});
 document.querySelectorAll("[data-restore]").forEach(b=>b.onclick=async()=>{if(!confirm("Bestellrunde aus dem Archiv wiederherstellen?"))return;const {error}=await db.from("rounds").update({archived_at:null}).eq("id",b.dataset.restore);if(error)toast(error.message);await loadRoundArchive();await loadRounds()});
 document.querySelectorAll("[data-permdelete]").forEach(b=>b.onclick=async()=>{if(!confirm("ACHTUNG: Bestellrunde und ALLE zugehörigen Bestellungen endgültig löschen? Dieser Schritt kann nicht rückgängig gemacht werden."))return;const {error}=await db.from("rounds").delete().eq("id",b.dataset.permdelete);if(error)toast(error.message);else toast("Bestellrunde gelöscht.");await loadRoundArchive();await loadRounds()});
}

init().catch(e=>{$("roundList").textContent=e.message});
})();
