"use strict";
/* FeastPlan Catering — front-end systems (accounts, quote cart, bookings) stored in localStorage */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const store={get(k,d){try{const v=localStorage.getItem("fp_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("fp_"+k,JSON.stringify(v))}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function hashPw(salt,pw){let h1=0xdeadbeef^salt.length,h2=0x41c6ce57^salt.length;const s=salt+"::"+pw;for(let r=0;r<400;r++)for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (h2>>>0).toString(16).padStart(8,"0")+(h1>>>0).toString(16).padStart(8,"0")}
const uid=p=>p+"-"+Math.random().toString(36).slice(2,7).toUpperCase();
const today=()=>new Date().toISOString().slice(0,10);
const fmtDate=d=>d?new Date(d+"T12:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}):"—";

/* ---------- Catalogue data ---------- */
const MENUS=[
{id:"m1",name:"Seared Salmon with Dill & Lemon",cat:"Mains",events:["wedding","corporate","private"],diet:["gluten-free","halal-option"],allergens:["Fish"],price:14.5,img:"262959.jpg",rating:4.9,desc:"Crisp-skinned salmon fillet, dill crème, charred lemon and herb oil, plated or served from the buffet."},
{id:"m2",name:"Slow-Roasted Beef with Red Wine Jus",cat:"Mains",events:["wedding","private"],diet:["gluten-free"],allergens:[],price:16.9,img:"299348.jpg",rating:4.8,desc:"28-day aged beef sliced to order with red wine jus, roasted roots and horseradish cream."},
{id:"m3",name:"Herb-Crusted Rack of Lamb",cat:"Mains",events:["wedding","private"],diet:["gluten-free"],allergens:["Mustard"],price:19.5,img:"323682.jpg",rating:4.9,desc:"Rack of lamb with rosemary crust, glazed baby carrots and mint salsa verde."},
{id:"m4",name:"Chargrilled Chicken Skewers",cat:"Live Stations",events:["corporate","private","drop-off"],diet:["halal-option","gluten-free"],allergens:[],price:9.8,img:"106343.jpg",rating:4.7,desc:"Marinated chicken grilled live over charcoal, served with flatbreads, slaw and garlic sauce."},
{id:"m5",name:"Chicken Biryani Celebration Pot",cat:"Mains",events:["wedding","private","drop-off"],diet:["halal-option"],allergens:["Milk"],price:11.2,img:"1624487.jpg",rating:4.8,desc:"Saffron-layered biryani with tender chicken, crispy onions, raita and mirchi ka salan."},
{id:"m6",name:"South Asian Feast Platters",cat:"Mains",events:["wedding","corporate","private"],diet:["halal-option","vegetarian-option"],allergens:["Milk","Gluten"],price:13.4,img:"958545.jpg",rating:4.8,desc:"Butter chicken, dal makhani, seasonal sabzi, jeera rice, naan and kebabs served family-style."},
{id:"m7",name:"Hand-Folded Vegetable Samosas",cat:"Canapés",events:["corporate","private","drop-off"],diet:["vegan"],allergens:["Gluten"],price:4.6,img:"2474658.jpg",rating:4.7,desc:"Crisp samosas with spiced potato and peas, tamarind chutney and mint raita."},
{id:"m8",name:"Grilled Chicken Wraps",cat:"Drop-Off",events:["corporate","drop-off"],diet:["halal-option"],allergens:["Gluten","Egg"],price:7.9,img:"461198.jpg",rating:4.6,desc:"Chargrilled chicken, crunchy slaw and chipotle mayo wrapped fresh on the morning of delivery."},
{id:"m9",name:"Roasted Tomato & Basil Soup",cat:"Starters",events:["wedding","corporate","private"],diet:["vegan","gluten-free"],allergens:[],price:5.4,img:"539451.jpg",rating:4.7,desc:"Slow-roasted tomatoes blended with basil oil, served with warm sourdough."},
{id:"m10",name:"Greek Village Salad",cat:"Starters",events:["wedding","corporate","private","drop-off"],diet:["vegetarian","gluten-free"],allergens:["Milk"],price:5.9,img:"1059905.jpg",rating:4.6,desc:"Tomatoes, cucumber, olives, red onion and whipped feta with oregano and cold-pressed olive oil."},
{id:"m11",name:"Avocado, Strawberry & Leaf Salad",cat:"Starters",events:["wedding","private"],diet:["vegan","gluten-free"],allergens:[],price:6.8,img:"1213710.jpg",rating:4.8,desc:"Avocado, strawberries, baby leaves and toasted seeds with a honey-lime dressing."},
{id:"m12",name:"Rainbow Grain Bowls",cat:"Drop-Off",events:["corporate","drop-off"],diet:["vegan","gluten-free"],allergens:["Sesame"],price:8.7,img:"1640777.jpg",rating:4.7,desc:"Quinoa, roasted vegetables, chickpeas and tahini-green goddess dressing, boxed per guest."},
{id:"m13",name:"Wild Mushroom Tagliatelle",cat:"Live Stations",events:["wedding","private"],diet:["vegetarian"],allergens:["Gluten","Egg","Milk"],price:12.6,img:"1279330.jpg",rating:4.8,desc:"Fresh pasta tossed live in a parmesan wheel with wild mushrooms and truffle oil."},
{id:"m14",name:"Sushi & Nigiri Boards",cat:"Canapés",events:["corporate","private","wedding"],diet:["gluten-free-option"],allergens:["Fish","Soy","Sesame"],price:15.8,img:"2098085.jpg",rating:4.9,desc:"Chef-prepared nigiri and maki boards with pickled ginger, wasabi and tamari."},
{id:"m15",name:"Maki Roll Selection",cat:"Canapés",events:["corporate","private"],diet:["vegan-option"],allergens:["Soy","Sesame"],price:11.9,img:"3026808.jpg",rating:4.7,desc:"Assorted maki including salmon, tuna and garden vegetable rolls, cut to order."},
{id:"m16",name:"Steak Frites Carving Board",cat:"Live Stations",events:["wedding","private","corporate"],diet:["gluten-free-option"],allergens:[],price:17.4,img:"769289.jpg",rating:4.9,desc:"Carved sirloin with triple-cooked chips, béarnaise and watercress salad."},
{id:"m17",name:"Fillet Steak with Asparagus",cat:"Mains",events:["wedding","private"],diet:["gluten-free"],allergens:["Milk"],price:21.0,img:"675951.jpg",rating:5.0,desc:"Seared fillet, charred asparagus, stuffed tomato and a rich beef jus."},
{id:"m18",name:"Strawberry Celebration Cake",cat:"Desserts",events:["wedding","private"],diet:["vegetarian"],allergens:["Gluten","Egg","Milk"],price:6.2,img:"1120970.jpg",rating:4.9,desc:"Vanilla sponge, mascarpone cream and macerated strawberries, sliced and served by our team."},
{id:"m19",name:"Dark Chocolate Layer Cake",cat:"Desserts",events:["wedding","private","corporate"],diet:["vegetarian"],allergens:["Gluten","Egg","Milk","Soya"],price:6.5,img:"1854652.jpg",rating:4.8,desc:"70% dark chocolate sponge with ganache and cocoa-nib crunch."},
{id:"m20",name:"Raspberry Brownie Stacks",cat:"Desserts",events:["corporate","private","drop-off"],diet:["vegetarian"],allergens:["Gluten","Egg","Milk"],price:5.1,img:"3026804.jpg",rating:4.7,desc:"Fudge brownies layered with raspberry compote and fresh berries."},
{id:"m21",name:"Berry Naked Wedding Cake",cat:"Desserts",events:["wedding"],diet:["vegetarian"],allergens:["Gluten","Egg","Milk"],price:7.8,img:"1721932.jpg",rating:4.9,desc:"Three-tier naked sponge with seasonal berries and elderflower cream."},
{id:"m22",name:"Garden Buffet Spread",cat:"Mains",events:["private","corporate"],diet:["vegetarian-option","vegan-option"],allergens:["Gluten"],price:12.9,img:"541216.jpg",rating:4.7,desc:"A generous sharing spread of salads, grains, roasted vegetables and artisan breads."},
{id:"m23",name:"Family Feast Sharing Table",cat:"Mains",events:["private","wedding"],diet:["halal-option"],allergens:["Milk","Gluten"],price:15.6,img:"5638732.jpg",rating:4.9,desc:"Platters down the middle of the table — roasts, salads, breads and sauces for everyone to share."},
{id:"m24",name:"Boardroom Lunch Platters",cat:"Drop-Off",events:["corporate","drop-off"],diet:["vegetarian-option","halal-option"],allergens:["Gluten","Egg","Milk"],price:10.4,img:"3184183.jpg",rating:4.8,desc:"Sandwiches, wraps, salads, fruit and sweet bites delivered ready to serve."}];
const PACKAGES=[
{id:"p1",name:"Garden Wedding Feast",type:"wedding",price:68,min:60,style:"Plated three courses",hours:"7 hours on site",staff:"1 server per 15 guests",img:"169190.jpg",rating:4.9,events:412,desc:"Canapés on the lawn, a plated three-course wedding breakfast and evening bites, with full table styling support.",included:["Welcome canapés (4 per guest)","Plated starter, main and dessert","Tea, coffee and petit fours","Table linen, crockery, cutlery and glassware","Cake cutting and serving","Event manager and service team","Setup, service and clear-down"],highlights:["Seared Salmon with Dill & Lemon","Herb-Crusted Rack of Lamb","Berry Naked Wedding Cake"]},
{id:"p2",name:"Grand Banquet Wedding",type:"wedding",price:92,min:120,style:"Banquet sharing + live stations",hours:"9 hours on site",staff:"1 server per 12 guests",img:"265947.jpg",rating:5.0,events:268,desc:"Our flagship wedding production: live cooking stations, sharing banquet tables and a dessert room for large celebrations.",included:["Champagne-hour canapés (6 per guest)","Two live cooking stations","Sharing banquet mains and sides","Dessert room and coffee station","Premium linen, charger plates and glassware","Late-night snack service","Dedicated wedding coordinator"],highlights:["Steak Frites Carving Board","Wild Mushroom Tagliatelle","South Asian Feast Platters"]},
{id:"p3",name:"Intimate Wedding Table",type:"wedding",price:54,min:20,style:"Family-style sharing",hours:"5 hours on site",staff:"1 server per 18 guests",img:"1128783.jpg",rating:4.8,events:193,desc:"A relaxed sharing-table celebration for smaller weddings, cooked and served by a compact senior team.",included:["Sharing starters down the table","Two mains with seasonal sides","Dessert platters and coffee","Linen, crockery and glassware","Cake cutting and serving","Setup and clear-down"],highlights:["Family Feast Sharing Table","Avocado, Strawberry & Leaf Salad","Strawberry Celebration Cake"]},
{id:"p4",name:"Boardroom Lunch Service",type:"corporate",price:24,min:15,style:"Delivered platters, staff optional",hours:"Drop-off or 3 hours staffed",staff:"Optional host",img:"3184291.jpg",rating:4.8,events:1240,desc:"Working lunches that arrive on time, labelled for dietary needs, with hot options in winter months.",included:["Sandwich, wrap and salad platters","Fruit and sweet bites","Dietary-labelled portions","Still and sparkling water","Recyclable serving ware","On-time delivery window"],highlights:["Boardroom Lunch Platters","Rainbow Grain Bowls","Raspberry Brownie Stacks"]},
{id:"p5",name:"Corporate Gala Dinner",type:"corporate",price:58,min:80,style:"Plated gala dinner",hours:"6 hours on site",staff:"1 server per 14 guests",img:"941861.jpg",rating:4.9,events:317,desc:"Award nights and client galas with a plated menu, drinks service and a run-sheet synced to your programme.",included:["Arrival canapés","Plated three-course dinner","Drinks service team","Stage-synced service timings","Linen, crockery and glassware","Event manager on the night"],highlights:["Fillet Steak with Asparagus","Sushi & Nigiri Boards","Dark Chocolate Layer Cake"]},
{id:"p6",name:"Private Celebration Buffet",type:"private",price:42,min:30,style:"Buffet with chefs on site",hours:"5 hours on site",staff:"1 server per 20 guests",img:"587741.jpg",rating:4.8,events:486,desc:"Birthdays, anniversaries and garden parties with a generous buffet, live grill and dessert table.",included:["Buffet mains, salads and breads","Live grill station","Dessert table","Linen and serving ware","Two chefs and service team","Setup and clear-down"],highlights:["Chargrilled Chicken Skewers","Garden Buffet Spread","Raspberry Brownie Stacks"]},
{id:"p7",name:"Birthday Party Spread",type:"private",price:32,min:25,style:"Grazing + hot buffet",hours:"4 hours on site",staff:"1 server per 25 guests",img:"3171837.jpg",rating:4.7,events:529,desc:"A crowd-pleasing spread with grazing boards, hot buffet favourites and a celebration cake service.",included:["Grazing boards on arrival","Hot buffet with two mains","Kids' portions included","Celebration cake cutting","Disposable premium serveware","Setup and clear-down"],highlights:["Hand-Folded Vegetable Samosas","Grilled Chicken Wraps","Strawberry Celebration Cake"]},
{id:"p8",name:"Drop-Off Office Lunch",type:"drop-off",price:16,min:10,style:"Delivered, ready to serve",hours:"Delivery window of your choice",staff:"No staff needed",img:"461198.jpg",rating:4.7,events:1985,desc:"Fresh wraps, salads and bowls delivered to your office, labelled and ready to eat — no setup needed.",included:["Wraps, salads or grain bowls","Fruit pots and sweet bites","Dietary-labelled portions","Cutlery and napkins","Delivery within your window"],highlights:["Grilled Chicken Wraps","Rainbow Grain Bowls","Greek Village Salad"]},
{id:"p9",name:"Drop-Off Family Feast",type:"drop-off",price:21,min:12,style:"Hot delivered feast",hours:"Delivery window of your choice",staff:"No staff needed",img:"958545.jpg",rating:4.8,events:764,desc:"A hot family feast delivered in insulated boxes with reheating cards — celebration food without the washing up.",included:["Two hot mains and rice or breads","Salads and sauces","Dessert of the day","Reheating instruction cards","Serving utensils included"],highlights:["Chicken Biryani Celebration Pot","South Asian Feast Platters","Dark Chocolate Layer Cake"]}];
const ADDONS=[
{id:"a1",name:"Extra service staff (per server)",price:145,unit:"flat",desc:"One additional trained server for the full event."},
{id:"a2",name:"Live carving station",price:6.5,unit:"per guest",desc:"Chef-carved roast with sauces and warm rolls."},
{id:"a3",name:"Dessert table upgrade",price:5.2,unit:"per guest",desc:"Styled dessert table with five sweet selections."},
{id:"a4",name:"Welcome drinks package",price:7.9,unit:"per guest",desc:"Sparkling welcome drink, juices and infused waters."},
{id:"a5",name:"Barista coffee station",price:4.4,unit:"per guest",desc:"Espresso, cappuccino and herbal teas with petit fours."},
{id:"a6",name:"Premium linen & table styling",price:3.8,unit:"per guest",desc:"Floor-length linen, runners, napkins and table numbers."},
{id:"a7",name:"Late-night snack service",price:5.6,unit:"per guest",desc:"Bacon rolls, samosas or grilled cheese at 10:30 pm."},
{id:"a8",name:"Children's menu (per child)",price:12,unit:"flat",desc:"Child-friendly main, dessert and juice per child."}];
const AREAS=[
{name:"Central City",prefixes:["EC","WC","SW1","W1","SE1"],fee:0,minSpend:450,time:"Same-day drop-off available"},
{name:"North District",prefixes:["N1","N4","N7","NW1","NW3"],fee:35,minSpend:550,time:"45–60 min travel"},
{name:"East District",prefixes:["E1","E2","E8","E14"],fee:35,minSpend:550,time:"40–55 min travel"},
{name:"South District",prefixes:["SW4","SW9","SE5","SE15"],fee:45,minSpend:650,time:"50–70 min travel"},
{name:"West District",prefixes:["W6","W11","SW6","W14"],fee:45,minSpend:650,time:"50–70 min travel"},
{name:"Riverside & Docklands",prefixes:["E14","SE16","E16"],fee:55,minSpend:750,time:"60–80 min travel"},
{name:"Garden Suburbs",prefixes:["BR","CR","KT","TW"],fee:75,minSpend:950,time:"75–100 min travel"},
{name:"Country Estates",prefixes:["SL","HP","AL","CM"],fee:120,minSpend:1500,time:"Booked 6+ weeks ahead"}];
const GALLERY=[
{img:"265947.jpg",cap:"Grand Banquet Wedding — 240 guests",cat:"wedding"},{img:"169190.jpg",cap:"Garden long-table wedding breakfast",cat:"wedding"},
{img:"587741.jpg",cap:"Dessert table at a garden celebration",cat:"private"},{img:"3184183.jpg",cap:"Boardroom lunch for 60 delegates",cat:"corporate"},
{img:"1128783.jpg",cap:"Candlelit intimate wedding table",cat:"wedding"},{img:"262978.jpg",cap:"Plated service, gala dinner",cat:"corporate"},
{img:"1267320.jpg",cap:"Chefs finishing canapés on site",cat:"food"},{img:"5638732.jpg",cap:"Family feast sharing table",cat:"private"},
{img:"696218.jpg",cap:"Guests toasting at a private dinner",cat:"private"},{img:"3171837.jpg",cap:"Birthday celebration toast",cat:"private"},
{img:"1395964.jpg",cap:"Rustic table styling with brass cutlery",cat:"wedding"},{img:"3184291.jpg",cap:"Working lunch, leadership offsite",cat:"corporate"},
{img:"323682.jpg",cap:"Herb-crusted rack of lamb",cat:"food"},{img:"1721932.jpg",cap:"Berry naked wedding cake",cat:"food"},
{img:"941861.jpg",cap:"Evening gala dining room",cat:"corporate"},{img:"541216.jpg",cap:"Garden buffet spread, top view",cat:"food"}];
const REVIEWS=[
{name:"Amelia & Josh Hartley",event:"Garden wedding, 140 guests",stars:5,text:"The team turned a blank marquee into the best meal our guests say they have ever had at a wedding. The lamb and the late-night samosas are still being talked about."},
{name:"Priya Nair, Office Manager",event:"Weekly boardroom lunches",stars:5,text:"Eighteen months of weekly lunches and not one late delivery. Dietary labels are always right, which matters with 60 staff."},
{name:"Marcus Bell",event:"Corporate gala, 320 guests",stars:5,text:"Service was synced to our awards programme to the minute. Plated fillet for 320, hot and perfectly timed between speeches."},
{name:"Sofia Rahman",event:"40th birthday, 55 guests",stars:5,text:"They cooked in our garden, cleared everything, and left the kitchen cleaner than they found it. The dessert table was a work of art."},
{name:"Daniel Okafor",event:"Drop-off family feast",stars:4,text:"Ordered for a family gathering of 30. The biryani pot arrived piping hot with clear reheating cards. Will book again for Eid."},
{name:"Elena Petrova",event:"Intimate wedding, 34 guests",stars:5,text:"Sharing platters down one long candlelit table — exactly the relaxed, generous feel we wanted. Worth every penny."}];
const EVENT_TYPES=[
{id:"wedding",name:"Weddings",img:"169190.jpg",from:54,desc:"Plated, sharing or station-style wedding breakfasts with tastings, styling support and a coordinator who runs the day with your venue.",points:["Menu tasting for two included","Dietary portions plated separately","Cake cutting and evening food"]},
{id:"corporate",name:"Corporate Events",img:"3184183.jpg",from:16,desc:"Boardroom lunches, conferences, launches and gala dinners with invoicing, dietary labelling and timings that respect your agenda.",points:["Monthly invoicing for regular clients","Labelled dietary portions","Breakfast, lunch and gala menus"]},
{id:"private",name:"Private Parties",img:"587741.jpg",from:32,desc:"Birthdays, anniversaries and garden parties cooked on site or delivered ready to serve, with staff if you want them.",points:["Chefs cook in your kitchen or garden","Kids' portions included","Clear-down before we leave"]},
{id:"drop-off",name:"Drop-Off Catering",img:"461198.jpg",from:16,desc:"Fresh, labelled and ready to eat — office lunches and family feasts delivered in your chosen window, no staff needed.",points:["Order up to 48 hours ahead","Insulated hot boxes","Reheating cards included"]}];
const TYPE_LABEL={wedding:"Wedding",corporate:"Corporate",private:"Private party","drop-off":"Drop-off"};
const DIET_LABEL={"vegetarian":"Vegetarian","vegetarian-option":"Vegetarian option","vegan":"Vegan","vegan-option":"Vegan option","gluten-free":"Gluten-free","gluten-free-option":"Gluten-free option","halal-option":"Halal option"};
const menuById=id=>MENUS.find(m=>m.id===id), pkgById=id=>PACKAGES.find(p=>p.id===id), addonById=id=>ADDONS.find(a=>a.id===id);

/* ---------- State: account, quote cart, wishlist ---------- */
const users=()=>store.get("users",[]), saveUsers=u=>store.set("users",u);
const session=()=>store.get("session",null);
const currentUser=()=>{const s=session();return s?users().find(u=>u.email===s)||null:null};
const cart=()=>store.get("cart",[]), saveCart=c=>{store.set("cart",c);paintBadges()};
const wishlist=()=>store.get("wishlist",[]), saveWish=w=>{store.set("wishlist",w);paintBadges()};
const bookings=()=>store.get("bookings",[]), saveBookings=b=>store.set("bookings",b);
const tastings=()=>store.get("tastings",[]), saveTastings=t=>store.set("tastings",t);
function toast(msg,bad){const t=document.createElement("div");t.className="toast"+(bad?" bad":"");t.textContent=msg;$("#toasts").appendChild(t);setTimeout(()=>t.remove(),4200)}
function confirmBox(title,body,okLabel){return new Promise(res=>{const m=document.createElement("div");m.className="modal";m.innerHTML=`<div class="box"><h3>${esc(title)}</h3><p style="color:var(--muted)">${esc(body)}</p><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:20px"><button class="btn ghost" data-x="0">Keep it</button><button class="btn danger" data-x="1">${esc(okLabel||"Yes, continue")}</button></div></div>`;document.body.appendChild(m);m.addEventListener("click",e=>{const b=e.target.closest("[data-x]");if(b||e.target===m){m.remove();res(!!b&&b.dataset.x==="1")}});})}
function addToCart(kind,id,guests){const c=cart();const ex=c.find(i=>i.kind===kind&&i.id===id);const item=kind==="menu"?menuById(id):pkgById(id);if(ex)ex.guests=Math.max(1,(+ex.guests||0)+(+guests||0));else c.push({kind,id,guests:+guests||(kind==="package"?item.min:40)});saveCart(c);toast(`${item.name} added to your quote for ${ex?ex.guests:c[c.length-1].guests} guests.`)}
function toggleWish(kind,id){let w=wishlist();const key=kind+":"+id;const item=kind==="menu"?menuById(id):pkgById(id);if(w.includes(key)){w=w.filter(x=>x!==key);toast(item.name+" removed from saved items.")}else{w.push(key);toast(item.name+" saved to your list.")}saveWish(w);$$("[data-wish]").forEach(b=>{const on=w.includes(b.dataset.wish);b.classList.toggle("on",on);b.textContent=on?"♥":"♡"})}
const wishBtn=(kind,id)=>`<button class="heart ${wishlist().includes(kind+":"+id)?"on":""}" data-wish="${kind}:${id}" title="Save to your list" aria-label="Save ${esc((kind==="menu"?menuById(id):pkgById(id)).name)}">${wishlist().includes(kind+":"+id)?"♥":"♡"}</button>`;
document.addEventListener("click",e=>{const w=e.target.closest("[data-wish]");if(w){const[k,id]=w.dataset.wish.split(":");toggleWish(k,id)}const a=e.target.closest("[data-add]");if(a){const[k,id]=a.dataset.add.split(":");addToCart(k,id,a.dataset.guests)}});
function paintBadges(){const qc=$("#quoteCount"),wc=$("#wishCount");if(qc){qc.textContent=cart().length;qc.style.display=cart().length?"grid":"none"}if(wc){wc.textContent=wishlist().length;wc.style.display=wishlist().length?"grid":"none"}}
function logout(){store.set("session",null);toast("You have been signed out. See you soon.");setTimeout(()=>location.href="index.html",600)}

/* ---------- Header / footer / theme ---------- */
function chrome(active){const u=currentUser();const links=[["menus.html","Menus"],["packages.html","Packages"],["events.html","Events"],["gallery.html","Gallery"],["venues.html","Service Area"],["about.html","About"]];
document.body.insertAdjacentHTML("afterbegin",`<header class="site"><div class="wrap nav">
<a class="logo" href="index.html"><span class="mark">F</span><span>FeastPlan<small>Catering Co.</small></span></a>
<nav id="mainNav">${links.map(([h,l])=>`<a href="${h}" class="${active===h?"on":""}">${l}</a>`).join("")}</nav>
<div class="acts">
<button class="iconbtn" id="themeBtn" title="Switch colour theme" aria-label="Switch colour theme">◐</button>
<a class="iconbtn" href="dashboard.html#saved" title="Saved items" aria-label="Saved items">♡<span class="badge" id="wishCount"></span></a>
<a class="iconbtn" href="quote.html" title="Your quote" aria-label="Your quote">🧺<span class="badge" id="quoteCount"></span></a>
${u?`<a class="btn sm ghost" href="dashboard.html">${esc(u.name.split(" ")[0])}'s account</a>`:`<a class="btn sm ghost" href="login.html">Sign in</a>`}
<a class="btn sm brass" href="quote.html">Get a quote</a>
<button class="iconbtn burger" id="burger" aria-label="Open menu">☰</button></div></div></header>`);
document.body.insertAdjacentHTML("beforeend",`<footer class="site"><div class="wrap"><div class="fcols">
<div><a class="logo" href="index.html" style="color:#fff!important"><span class="mark">F</span><span>FeastPlan<small>Catering Co.</small></span></a>
<p style="max-width:320px">Weddings, corporate events and private celebrations catered across the city since 2013 — cooked fresh, served warmly, cleared completely.</p>
<p>14 Olive Yard, Market Lane<br>hello@feastplan.example<br>+1 (555) 014-2200</p></div>
<div><h4>Explore</h4><a href="menus.html">Menus &amp; dishes</a><a href="packages.html">Catering packages</a><a href="events.html">Event types</a><a href="gallery.html">Gallery</a><a href="tasting.html">Book a tasting</a></div>
<div><h4>Planning</h4><a href="quote.html">Build your quote</a><a href="venues.html">Service area &amp; travel</a><a href="faq.html">Questions &amp; answers</a><a href="policies.html">Booking policies</a><a href="contact.html">Contact us</a></div>
<div><h4>Seasonal menus, monthly</h4><p>New seasonal dishes, open tasting dates and quiet-week offers. One email a month.</p>
<form class="news" id="newsForm"><input type="email" id="newsEmail" aria-label="Email address" autocomplete="email"><button class="btn brass sm" type="submit">Join</button></form>
<p style="font-size:.85rem">Kitchen hours: Mon–Sat 8am–8pm<br>Events: seven days a week</p></div></div>
<div class="copy"><span>© ${new Date().getFullYear()} FeastPlan Catering Co. All rights reserved.</span><span><a href="policies.html" style="display:inline">Policies</a> · <a href="faq.html" style="display:inline">FAQ</a> · <a href="about.html" style="display:inline">About</a></span></div></div></footer><div id="toasts"></div>`);
const theme=store.get("theme","light");document.documentElement.dataset.theme=theme;
$("#themeBtn").onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;store.set("theme",t);toast(t==="dark"?"Evening theme on.":"Daylight theme on.")};
$("#burger").onclick=()=>$("#mainNav").classList.toggle("open");
$("#newsForm").onsubmit=e=>{e.preventDefault();const v=$("#newsEmail").value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){toast("Please enter a valid email address.",true);return}const list=store.get("newsletter",[]);if(!list.includes(v))list.push(v);store.set("newsletter",list);e.target.reset();toast("Welcome aboard — your first seasonal menu arrives next month.")};
paintBadges()}
const stars=n=>"★".repeat(n)+"☆".repeat(5-n);
const menuCard=m=>`<article class="card"><img class="ph" src="images/${m.img}" alt="${esc(m.name)}"><div class="bd">
<div class="tags"><span class="tag brass">${m.cat}</span>${m.diet.map(d=>`<span class="tag">${DIET_LABEL[d]}</span>`).join("")}</div>
<h3>${esc(m.name)}</h3><p>${esc(m.desc)}</p>
<p style="font-size:.85rem">${m.allergens.length?"Contains: "+m.allergens.join(", "):"No major allergens"} · <span class="stars">${stars(Math.round(m.rating))}</span> ${m.rating}</p>
<div class="ft"><span class="price">${money(m.price)}<small> / guest</small></span>${wishBtn("menu",m.id)}<button class="btn sm" data-add="menu:${m.id}">Add to quote</button></div></div></article>`;
const pkgCard=p=>`<article class="card"><img class="ph" src="images/${p.img}" alt="${esc(p.name)}"><div class="bd">
<div class="tags"><span class="tag brass">${TYPE_LABEL[p.type]}</span><span class="tag">Min ${p.min} guests</span><span class="tag">${esc(p.style)}</span></div>
<h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
<p style="font-size:.85rem"><span class="stars">${stars(Math.round(p.rating))}</span> ${p.rating} · ${p.events} events catered</p>
<div class="ft"><span class="price">${money(p.price)}<small> / guest</small></span>${wishBtn("package",p.id)}
<a class="btn sm ghost" href="package.html?id=${p.id}">Details</a><button class="btn sm" data-add="package:${p.id}">Add to quote</button></div></div></article>`;
function fieldErr(id,msg){const f=$("#"+id);if(!f)return!msg;const wrap=f.closest(".field");if(wrap){wrap.classList.toggle("bad",!!msg);let e=wrap.querySelector(".err");if(!e){e=document.createElement("span");e.className="err";wrap.appendChild(e)}e.textContent=msg||""}return!msg}
const validEmail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

/* ---------- Pages ---------- */
function initHome(){
 $("#featuredPkgs").innerHTML=PACKAGES.filter(p=>["p1","p5","p6"].includes(p.id)).map(pkgCard).join("");
 $("#eventTypes").innerHTML=EVENT_TYPES.map(e=>`<article class="card"><img class="ph" src="images/${e.img}" alt="${e.name} catering"><div class="bd"><h3>${e.name}</h3><p>${e.desc}</p><ul class="checks">${e.points.map(x=>`<li>${x}</li>`).join("")}</ul><div class="ft"><span class="price">${money(e.from)}<small> / guest from</small></span><a class="btn sm ghost" href="events.html#${e.id}">Explore</a></div></div></article>`).join("");
 $("#menuHighlights").innerHTML=MENUS.filter(m=>["m3","m14","m13"].includes(m.id)).map(menuCard).join("");
 $("#homeGallery").innerHTML=GALLERY.slice(0,6).map((g,i)=>`<figure data-gal="${i}"><img src="images/${g.img}" alt="${esc(g.cap)}"><figcaption>${esc(g.cap)}</figcaption></figure>`).join("");
 $("#reviews").innerHTML=REVIEWS.slice(0,3).map(r=>`<article class="review"><div class="stars">${stars(r.stars)}</div><p>“${r.text}”</p><b>${r.name}</b><span style="color:var(--muted);font-size:.9rem">${r.event}</span></article>`).join("");
 let ri=3;$("#moreReviews").onclick=()=>{const next=REVIEWS.slice(ri,ri+3);if(!next.length){toast("You have seen our latest reviews — 4.9 average across 2,140 events.");return}$("#reviews").innerHTML=next.map(r=>`<article class="review"><div class="stars">${stars(r.stars)}</div><p>“${r.text}”</p><b>${r.name}</b><span style="color:var(--muted);font-size:.9rem">${r.event}</span></article>`).join("");ri+=3;if(ri>=REVIEWS.length)$("#moreReviews").textContent="Back to first reviews",ri=0};
 bindGallery($("#homeGallery"),GALLERY.slice(0,6));
 $("#quickQuote").onsubmit=e=>{e.preventDefault();const type=$("#qqType").value,guests=$("#qqGuests").value,date=$("#qqDate").value;
  let ok=true;ok=fieldErr("qqGuests",(+guests>=10&&+guests<=2000)?"":"Between 10 and 2,000 guests.")&&ok;
  ok=fieldErr("qqDate",(date&&date>=today())?"":"Choose a future date.")&&ok;if(!ok)return;
  store.set("quoteDraft",{type,guests:+guests,date});location.href="quote.html"}}
function initMenus(){
 const cats=["All",...new Set(MENUS.map(m=>m.cat))];
 $("#catChips").innerHTML=cats.map((c,i)=>`<button class="chip ${i===0?"on":""}" data-cat="${c}">${c}</button>`).join("");
 let cat="All";
 function render(){const q=$("#q").value.trim().toLowerCase(),ev=$("#evF").value,diet=$("#dietF").value,sort=$("#sortF").value;
  let list=MENUS.filter(m=>(cat==="All"||m.cat===cat)&&(ev==="all"||m.events.includes(ev))&&(diet==="all"||m.diet.some(d=>d.startsWith(diet)))&&(!q||(m.name+" "+m.desc+" "+m.cat).toLowerCase().includes(q)));
  if(sort==="price-asc")list.sort((a,b)=>a.price-b.price);if(sort==="price-desc")list.sort((a,b)=>b.price-a.price);
  if(sort==="rating")list.sort((a,b)=>b.rating-a.rating);if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
  $("#menuGrid").innerHTML=list.length?list.map(menuCard).join(""):`<div class="empty" style="grid-column:1/-1"><div class="big">🍽</div><h3>No dishes match that combination</h3><p>Try widening the dietary or event filter — or ask us, we adapt most dishes.</p><button class="btn ghost" id="resetF">Reset filters</button></div>`;
  $("#menuCount").textContent=list.length+" of "+MENUS.length+" dishes";
  const r=$("#resetF");if(r)r.onclick=()=>{$("#q").value="";$("#evF").value="all";$("#dietF").value="all";cat="All";$$("#catChips .chip").forEach((c,i)=>c.classList.toggle("on",i===0));render()}}
 $("#catChips").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;cat=b.dataset.cat;$$("#catChips .chip").forEach(c=>c.classList.toggle("on",c===b));render()});
 ["q","evF","dietF","sortF"].forEach(id=>$("#"+id).addEventListener("input",render));render()}
function initPackages(){
 let type=new URLSearchParams(location.search).get("type")||"all";const compare=new Set();
 $$("#typeChips .chip").forEach(c=>c.classList.toggle("on",c.dataset.type===type));
 function render(){const sort=$("#sortF").value;let list=PACKAGES.filter(p=>type==="all"||p.type===type);
  if(sort==="price-asc")list=[...list].sort((a,b)=>a.price-b.price);if(sort==="price-desc")list=[...list].sort((a,b)=>b.price-a.price);
  if(sort==="rating")list=[...list].sort((a,b)=>b.rating-a.rating);if(sort==="min")list=[...list].sort((a,b)=>a.min-b.min);
  $("#pkgGrid").innerHTML=list.map(p=>pkgCard(p).replace("</article>",`<label style="display:flex;gap:8px;align-items:center;padding:0 20px 18px;font-size:.9rem;font-weight:600"><input type="checkbox" data-cmp="${p.id}" ${compare.has(p.id)?"checked":""} style="width:auto"> Compare this package</label></article>`)).join("");
  $("#pkgCount").textContent=list.length+" packages";
  $$("[data-cmp]").forEach(cb=>cb.onchange=()=>{if(cb.checked){if(compare.size>=3){cb.checked=false;toast("Compare up to three packages at a time.",true);return}compare.add(cb.dataset.cmp)}else compare.delete(cb.dataset.cmp);renderCompare()})}
 function renderCompare(){const box=$("#compareBox");if(compare.size<2){box.innerHTML=compare.size?`<div class="notice">Tick one more package to see them side by side.</div>`:"";return}
  const ps=[...compare].map(pkgById);const row=(label,f)=>`<tr><th>${label}</th>${ps.map(p=>`<td>${f(p)}</td>`).join("")}</tr>`;
  box.innerHTML=`<h2 style="margin-top:44px">Side by side</h2><div style="overflow-x:auto"><table><tr><th></th>${ps.map(p=>`<th>${esc(p.name)}</th>`).join("")}</tr>
  ${row("Price per guest",p=>money(p.price))}${row("Minimum guests",p=>p.min)}${row("Service style",p=>esc(p.style))}
  ${row("Time on site",p=>esc(p.hours))}${row("Staffing",p=>esc(p.staff))}${row("Rating",p=>p.rating+" ★ ("+p.events+" events)")}
  ${row("What's included",p=>"<ul class='checks'>"+p.included.map(i=>`<li>${esc(i)}</li>`).join("")+"</ul>")}
  <tr><th></th>${ps.map(p=>`<td><a class="btn sm" href="package.html?id=${p.id}">View package</a></td>`).join("")}</tr></table></div>`}
 $("#typeChips").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(!b)return;type=b.dataset.type;$$("#typeChips .chip").forEach(c=>c.classList.toggle("on",c===b));render()});
 $("#sortF").addEventListener("input",render);render()}
function initPackage(){
 const id=new URLSearchParams(location.search).get("id")||"p1";const p=pkgById(id)||PACKAGES[0];
 document.title=p.name+" — FeastPlan Catering";
 $("#pkgHero").innerHTML=`<div class="split"><img src="images/${p.img}" alt="${esc(p.name)}"><div>
 <div class="eyebrow">${TYPE_LABEL[p.type]} package</div><h1>${esc(p.name)}</h1><p class="lead">${esc(p.desc)}</p>
 <p><span class="stars">${stars(Math.round(p.rating))}</span> <b>${p.rating}</b> · ${p.events} events catered · ${esc(p.hours)} · ${esc(p.staff)}</p>
 <p class="price" style="font-size:2rem">${money(p.price)}<small> per guest · minimum ${p.min} guests</small></p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn brass" data-add="package:${p.id}">Add to my quote</button>
 <a class="btn ghost" href="tasting.html?package=${p.id}">Book a tasting</a>${wishBtn("package",p.id)}</div></div></div>`;
 $("#included").innerHTML=p.included.map(i=>`<li>${esc(i)}</li>`).join("");
 $("#highlights").innerHTML=p.highlights.map(n=>{const m=MENUS.find(x=>x.name===n);return m?menuCard(m):""}).join("");
 $("#related").innerHTML=PACKAGES.filter(x=>x.type===p.type&&x.id!==p.id).concat(PACKAGES.filter(x=>x.type!==p.type)).slice(0,3).map(pkgCard).join("");
 const guests=$("#estGuests");guests.value=Math.max(p.min,80);
 $("#addonList").innerHTML=ADDONS.map(a=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-addon="${a.id}" style="width:auto;margin-top:4px"><span style="flex:1"><b>${esc(a.name)}</b><br><span style="color:var(--muted);font-size:.9rem">${esc(a.desc)}</span></span><b>${money(a.price)}</b><span style="color:var(--muted);font-size:.85rem">${a.unit}</span></label>`).join("");
 function estimate(){const g=Math.max(1,+guests.value||0);let sub=p.price*g;const rows=[[`${p.name} × ${g} guests`,sub]];
  $$("[data-addon]:checked").forEach(cb=>{const a=addonById(cb.dataset.addon);const amt=a.unit==="per guest"?a.price*g:a.price;sub+=amt;rows.push([a.name,amt])});
  const service=sub*.12,tax=(sub+service)*.08,total=sub+service+tax;
  $("#estBox").innerHTML=`<h3>Your estimate</h3>${rows.map(([l,v])=>`<div class="row"><span>${esc(l)}</span><span>${money(v)}</span></div>`).join("")}
  <div class="row"><span>Service charge (12%)</span><span>${money(service)}</span></div>
  <div class="row"><span>Tax (8%)</span><span>${money(tax)}</span></div>
  <div class="row total"><span>Estimated total</span><span>${money(total)}</span></div>
  <p style="font-size:.88rem">That's ${money(total/Math.max(g,1))} per guest all-in. Travel is added in your quote once we know the venue. A 25% deposit (${money(total*.25)}) secures your date.</p>
  <button class="btn brass" id="estAdd" style="width:100%;justify-content:center">Add package for ${g} guests to quote</button>`;
  $("#estAdd").onclick=()=>{addToCart("package",p.id,g);location.href="quote.html"}}
 guests.addEventListener("input",estimate);$("#addonList").addEventListener("change",estimate);estimate()}
function initEvents(){
 $("#eventList").innerHTML=EVENT_TYPES.map((e,i)=>`<section id="${e.id}" class="section ${i%2?"alt":""}" style="padding:48px 0"><div class="wrap split">
 ${i%2?`<div><div class="eyebrow">${e.name}</div><h2>${e.name} catering</h2><p class="lead">${e.desc}</p><ul class="checks">${e.points.map(x=>`<li>${x}</li>`).join("")}</ul><p class="price">${money(e.from)}<small> per guest from</small></p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="packages.html?type=${e.id}">See ${e.name.toLowerCase()} packages</a><a class="btn ghost" href="quote.html?type=${e.id}">Start a quote</a></div></div><img src="images/${e.img}" alt="${e.name} catering by FeastPlan">`
 :`<img src="images/${e.img}" alt="${e.name} catering by FeastPlan"><div><div class="eyebrow">${e.name}</div><h2>${e.name} catering</h2><p class="lead">${e.desc}</p><ul class="checks">${e.points.map(x=>`<li>${x}</li>`).join("")}</ul><p class="price">${money(e.from)}<small> per guest from</small></p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="packages.html?type=${e.id}">See ${e.name.toLowerCase()} packages</a><a class="btn ghost" href="quote.html?type=${e.id}">Start a quote</a></div></div>`}
 </div></section>`).join("")}
function bindGallery(root,items){root.addEventListener("click",e=>{const f=e.target.closest("[data-gal]");if(!f)return;let i=+f.dataset.gal;
 const lb=document.createElement("div");lb.className="lightbox";document.body.appendChild(lb);
 function show(){lb.innerHTML=`<button class="lb-close" aria-label="Close">✕</button><button class="lb-prev" aria-label="Previous photo">‹</button>
 <div><img src="images/${items[i].img}" alt="${esc(items[i].cap)}"><div class="cap">${esc(items[i].cap)} · ${i+1} of ${items.length}</div></div>
 <button class="lb-next" aria-label="Next photo">›</button>`;
 lb.querySelector(".lb-close").onclick=()=>lb.remove();
 lb.querySelector(".lb-prev").onclick=ev=>{ev.stopPropagation();i=(i-1+items.length)%items.length;show()};
 lb.querySelector(".lb-next").onclick=ev=>{ev.stopPropagation();i=(i+1)%items.length;show()}}
 lb.onclick=e2=>{if(e2.target===lb)lb.remove()};show()})}
function initGallery(){let cat="all";
 function render(){const items=GALLERY.filter(g=>cat==="all"||g.cat===cat);
  $("#galGrid").innerHTML=items.map(g=>`<figure data-gal="${items.indexOf(g)}"><img src="images/${g.img}" alt="${esc(g.cap)}"><figcaption>${esc(g.cap)}</figcaption></figure>`).join("");
  $("#galCount").textContent=items.length+" photos from recent events";
  const fresh=$("#galGrid").cloneNode(true);$("#galGrid").replaceWith(fresh);bindGallery(fresh,items)}
 $("#galChips").addEventListener("click",e=>{const b=e.target.closest("[data-gcat]");if(!b)return;cat=b.dataset.gcat;$$("#galChips .chip").forEach(c=>c.classList.toggle("on",c===b));render()});render()}
function initVenues(){
 $("#areaGrid").innerHTML=AREAS.map(a=>`<article class="card"><div class="bd"><h3>${a.name}</h3>
 <p>Postcodes ${a.prefixes.join(", ")} · ${a.time}</p>
 <div class="ft"><span class="price">${a.fee?money(a.fee):"Free"}<small> travel fee</small></span><span class="tag">Min spend ${money(a.minSpend)}</span></div></div></article>`).join("");
 $("#checkForm").onsubmit=e=>{e.preventDefault();const v=$("#postcode").value.trim().toUpperCase().replace(/\s+/g,"");
  if(!v){fieldErr("postcode","Enter a postcode or area name.");return}fieldErr("postcode","");
  const hit=AREAS.find(a=>a.prefixes.some(p=>v.startsWith(p)))||AREAS.find(a=>a.name.toLowerCase().includes(v.toLowerCase()));
  $("#checkResult").innerHTML=hit?`<div class="notice"><b>Yes — we cater in ${hit.name}.</b> Travel fee ${hit.fee?money(hit.fee):"is free"}, minimum spend ${money(hit.minSpend)}, ${hit.time.toLowerCase()}. <a href="quote.html?area=${encodeURIComponent(hit.name)}">Start a quote for this area →</a></div>`
  :`<div class="notice"><b>That area is outside our regular rounds.</b> For weddings and galas we travel further with six weeks' notice — <a href="contact.html">tell us about your venue</a> and we will price the journey honestly.</div>`}}

function estimateFor(items,addons,guests,areaName){let sub=0;const rows=[];
 items.forEach(it=>{const o=it.kind==="menu"?menuById(it.id):pkgById(it.id);if(!o)return;const amt=o.price*it.guests;sub+=amt;rows.push([`${o.name} × ${it.guests} guests`,amt])});
 addons.forEach(id=>{const a=addonById(id);const amt=a.unit==="per guest"?a.price*guests:a.price;sub+=amt;rows.push([a.name+(a.unit==="per guest"?` × ${guests} guests`:""),amt])});
 const area=AREAS.find(a=>a.name===areaName);const travel=area?area.fee:0;const service=sub*.12;const tax=(sub+service+travel)*.08;
 return{rows,sub,service,travel,tax,total:sub+service+travel+tax,deposit:(sub+service+travel+tax)*.25}}
function initQuote(){
 const params=new URLSearchParams(location.search);const draft=store.get("quoteDraft",{});const u=currentUser();
 let step=1;const chosenAddons=new Set(store.get("quoteAddons",[]));
 const F={name:u?u.name:"",email:u?u.email:"",phone:u?(u.phone||""):"",type:params.get("type")||draft.type||"wedding",
  date:draft.date||"",time:"18:00",guests:draft.guests||80,venue:"",area:params.get("area")||"Central City",style:"Plated",budget:"",dietary:"",notes:""};
 $("#qType").value=F.type;$("#qDate").value=F.date;$("#qGuests").value=F.guests;$("#qName").value=F.name;$("#qEmail").value=F.email;$("#qPhone").value=F.phone;
 $("#qArea").innerHTML=AREAS.map(a=>`<option ${a.name===F.area?"selected":""}>${a.name}</option>`).join("");
 $("#addonList").innerHTML=ADDONS.map(a=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-addon="${a.id}" ${chosenAddons.has(a.id)?"checked":""} style="width:auto;margin-top:4px"><span style="flex:1"><b>${esc(a.name)}</b><br><span style="color:var(--muted);font-size:.9rem">${esc(a.desc)}</span></span><b>${money(a.price)}</b><span style="color:var(--muted);font-size:.85rem">${a.unit}</span></label>`).join("");
 function readDetails(){Object.assign(F,{name:$("#qName").value.trim(),email:$("#qEmail").value.trim(),phone:$("#qPhone").value.trim(),type:$("#qType").value,date:$("#qDate").value,time:$("#qTime").value,guests:+$("#qGuests").value,venue:$("#qVenue").value.trim(),area:$("#qArea").value,style:$("#qStyle").value,budget:$("#qBudget").value,dietary:$("#qDietary").value.trim(),notes:$("#qNotes").value.trim()})}
 function validDetails(){readDetails();let ok=true;
  ok=fieldErr("qName",F.name.length>=2?"":"Please tell us your name.")&&ok;
  ok=fieldErr("qEmail",validEmail(F.email)?"":"Enter a valid email so we can send your quote.")&&ok;
  ok=fieldErr("qPhone",F.phone.replace(/\D/g,"").length>=7?"":"Enter a phone number we can reach on the day.")&&ok;
  ok=fieldErr("qDate",(F.date&&F.date>=today())?"":"Choose a future event date.")&&ok;
  ok=fieldErr("qGuests",(F.guests>=10&&F.guests<=2000)?"":"We cater for 10 to 2,000 guests.")&&ok;
  ok=fieldErr("qVenue",F.venue.length>=3?"":"Venue name or address helps us plan travel.")&&ok;return ok}
 function renderItems(){const c=cart();const box=$("#quoteItems");
  if(!c.length){box.innerHTML=`<div class="empty"><div class="big">🧺</div><h3>Your quote basket is empty</h3><p>Add a package or a few dishes and we will price everything here, line by line.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn" href="packages.html">Browse packages</a><a class="btn ghost" href="menus.html">Browse menus</a></div></div>`}
  else box.innerHTML=c.map((it,i)=>{const o=it.kind==="menu"?menuById(it.id):pkgById(it.id);return`<div class="lineitem"><img src="images/${o.img}" alt="${esc(o.name)}">
   <div class="grow"><b>${esc(o.name)}</b><br><span style="color:var(--muted);font-size:.9rem">${it.kind==="package"?TYPE_LABEL[o.type]+" package":"Dish"} · ${money(o.price)} per guest${it.kind==="package"?" · minimum "+o.min:""}</span></div>
   <span class="qty"><button data-dec="${i}" aria-label="Fewer guests">−</button><input type="number" min="1" max="2000" value="${it.guests}" data-guest="${i}" aria-label="Guests for ${esc(o.name)}"><button data-inc="${i}" aria-label="More guests">+</button></span>
   <b style="min-width:92px;text-align:right">${money(o.price*it.guests)}</b>
   <button class="iconbtn" data-del="${i}" title="Remove" aria-label="Remove ${esc(o.name)}">✕</button></div>`}).join("");
  $$("[data-inc]").forEach(b=>b.onclick=()=>{const c2=cart();c2[+b.dataset.inc].guests=Math.min(2000,c2[+b.dataset.inc].guests+10);saveCart(c2);renderItems();renderSummary()});
  $$("[data-dec]").forEach(b=>b.onclick=()=>{const c2=cart();c2[+b.dataset.dec].guests=Math.max(1,c2[+b.dataset.dec].guests-10);saveCart(c2);renderItems();renderSummary()});
  $$("[data-guest]").forEach(inp=>inp.onchange=()=>{const c2=cart();c2[+inp.dataset.guest].guests=Math.max(1,Math.min(2000,+inp.value||1));saveCart(c2);renderItems();renderSummary()});
  $$("[data-del]").forEach(b=>b.onclick=async()=>{const c2=cart();const o=c2[+b.dataset.del];const name=(o.kind==="menu"?menuById(o.id):pkgById(o.id)).name;
   if(await confirmBox("Remove from quote?",name+" will be taken out of your quote basket.","Remove it")){c2.splice(+b.dataset.del,1);saveCart(c2);renderItems();renderSummary();toast(name+" removed.")}})}
 function renderSummary(){readDetails();const est=estimateFor(cart(),[...chosenAddons],F.guests||0,F.area);
  $("#quoteSummary").innerHTML=`<h3>Itemised estimate</h3>
  ${est.rows.length?est.rows.map(([l,v])=>`<div class="row"><span>${esc(l)}</span><span>${money(v)}</span></div>`).join(""):`<div class="row"><span>Nothing added yet</span><span>${money(0)}</span></div>`}
  <div class="row"><span>Service charge (12%)</span><span>${money(est.service)}</span></div>
  <div class="row"><span>Travel — ${esc(F.area)}</span><span>${est.travel?money(est.travel):"Free"}</span></div>
  <div class="row"><span>Tax (8%)</span><span>${money(est.tax)}</span></div>
  <div class="row total"><span>Estimated total</span><span>${money(est.total)}</span></div>
  <p style="font-size:.88rem">Deposit to secure your date: <b>${money(est.deposit)}</b> (25%). Final headcount is confirmed 7 days before your event; you only pay for guests we cater for beyond the package minimum.</p>`;
  return est}
 function showStep(n){step=n;$$(".qstep").forEach(s=>s.style.display=+s.dataset.step===n?"block":"none");
  $$("#qProgress div").forEach((d,i)=>{d.className=i+1===n?"on":i+1<n?"done":""});
  $("#qBack").style.display=n===1?"none":"inline-flex";$("#qNext").textContent=n===4?"Send my quote request":"Continue";
  if(n===2)renderItems();if(n===4)renderReview();renderSummary();window.scrollTo({top:0,behavior:"smooth"})}
 function renderReview(){readDetails();const est=renderSummary();
  $("#reviewBox").innerHTML=`<div class="grid g2">
  <div><h3>Event details</h3><p><b>${esc(F.name)}</b><br>${esc(F.email)} · ${esc(F.phone)}<br>${TYPE_LABEL[F.type]} · ${fmtDate(F.date)} at ${F.time}<br>${F.guests} guests · ${esc(F.style)} service<br>${esc(F.venue)} (${esc(F.area)})${F.budget?`<br>Budget guide: ${esc(F.budget)}`:""}${F.dietary?`<br>Dietary needs: ${esc(F.dietary)}`:""}${F.notes?`<br>Notes: ${esc(F.notes)}`:""}</p></div>
  <div><h3>What happens next</h3><ul class="checks"><li>We reply within one working day with a confirmed quote.</li><li>A 25% deposit (${money(est.deposit)}) secures your date.</li><li>Wedding clients book a tasting before the menu is finalised.</li><li>Final headcount 7 days before the event.</li></ul></div></div>`}
 $("#addonList").addEventListener("change",e=>{const cb=e.target.closest("[data-addon]");if(!cb)return;cb.checked?chosenAddons.add(cb.dataset.addon):chosenAddons.delete(cb.dataset.addon);store.set("quoteAddons",[...chosenAddons]);renderSummary()});
 ["qGuests","qArea","qType"].forEach(id=>$("#"+id).addEventListener("input",renderSummary));
 $("#qBack").onclick=()=>showStep(step-1);
 $("#qNext").onclick=()=>{if(step===1&&!validDetails()){toast("A few details need attention before we continue.",true);return}
  if(step===2&&!cart().length){toast("Add at least one package or dish to your quote.",true);return}
  if(step<4){showStep(step+1);return}
  if(!validDetails()){showStep(1);return}
  const est=estimateFor(cart(),[...chosenAddons],F.guests,F.area);
  const booking={ref:uid("FP"),...F,items:cart(),addons:[...chosenAddons],total:est.total,deposit:est.deposit,status:"Quote requested",created:today(),email:F.email};
  const all=bookings();all.unshift(booking);saveBookings(all);saveCart([]);store.set("quoteAddons",[]);store.set("quoteDraft",{});
  $("#quoteWrap").innerHTML=`<div class="formcard center" style="padding:56px 30px"><div style="font-size:3rem">🎉</div>
  <h2>Quote request received, ${esc(F.name.split(" ")[0])}!</h2>
  <p class="lead" style="margin-inline:auto">Reference <b>${booking.ref}</b> · ${TYPE_LABEL[F.type]} on ${fmtDate(F.date)} for ${F.guests} guests.<br>
  Estimated total <b>${money(est.total)}</b>, deposit to secure the date <b>${money(est.deposit)}</b>.<br>
  We will reply to ${esc(F.email)} within one working day.</p>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px">
  <a class="btn" href="dashboard.html">Track it in my account</a><a class="btn ghost" href="tasting.html">Book a tasting</a><a class="btn ghost" href="gallery.html">See recent events</a></div></div>`;
  window.scrollTo({top:0,behavior:"smooth"})};
 showStep(1)}
function initTasting(){
 const pid=new URLSearchParams(location.search).get("package");
 $("#tPackage").innerHTML=PACKAGES.map(p=>`<option value="${p.id}" ${p.id===pid?"selected":""}>${esc(p.name)} — ${money(p.price)}/guest</option>`).join("");
 const u=currentUser();if(u){$("#tName").value=u.name;$("#tEmail").value=u.email;$("#tPhone").value=u.phone||""}
 const slots=["10:00","11:30","13:00","15:00","17:30"];let slot="";
 $("#slotChips").innerHTML=slots.map(s=>`<button type="button" class="chip" data-slot="${s}">${s}</button>`).join("");
 $("#slotChips").addEventListener("click",e=>{const b=e.target.closest("[data-slot]");if(!b)return;slot=b.dataset.slot;$$("#slotChips .chip").forEach(c=>c.classList.toggle("on",c===b));fieldErr("tDate","")});
 $("#tastingForm").onsubmit=e=>{e.preventDefault();let ok=true;
  ok=fieldErr("tName",$("#tName").value.trim().length>=2?"":"Please tell us your name.")&&ok;
  ok=fieldErr("tEmail",validEmail($("#tEmail").value.trim())?"":"Enter a valid email.")&&ok;
  ok=fieldErr("tPhone",$("#tPhone").value.replace(/\D/g,"").length>=7?"":"Enter a reachable phone number.")&&ok;
  const date=$("#tDate").value;ok=fieldErr("tDate",(date&&date>=today())?"":"Choose a future date.")&&ok;
  if(!slot){toast("Choose a tasting time slot.",true);ok=false}
  const guests=+$("#tGuests").value;ok=fieldErr("tGuests",(guests>=2&&guests<=6)?"":"Tastings are for 2 to 6 people.")&&ok;
  if(!ok)return;
  const t={ref:uid("TASTE"),packageId:$("#tPackage").value,name:$("#tName").value.trim(),email:$("#tEmail").value.trim(),phone:$("#tPhone").value.trim(),date,slot,guests,dietary:$("#tDietary").value.trim(),fee:45,status:"Booked",created:today()};
  const all=tastings();all.unshift(t);saveTastings(all);
  $("#tastingWrap").innerHTML=`<div class="formcard center" style="padding:52px 30px"><div style="font-size:3rem">🍴</div>
  <h2>Tasting booked, ${esc(t.name.split(" ")[0])}!</h2>
  <p class="lead" style="margin-inline:auto">Reference <b>${t.ref}</b> · ${esc(pkgById(t.packageId).name)} menu<br>${fmtDate(t.date)} at ${t.slot} · ${t.guests} people · 14 Olive Yard tasting room.<br>
  The $45 tasting fee is credited in full against your event booking.</p>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px"><a class="btn" href="dashboard.html">View in my account</a><a class="btn ghost" href="quote.html">Build my quote</a></div></div>`;
  window.scrollTo({top:0,behavior:"smooth"})}}
function initAuth(mode){
 if(mode==="signup"){$("#authForm").onsubmit=e=>{e.preventDefault();let ok=true;
  const name=$("#aName").value.trim(),email=$("#aEmail").value.trim().toLowerCase(),phone=$("#aPhone").value.trim(),pw=$("#aPw").value,pw2=$("#aPw2").value;
  ok=fieldErr("aName",name.length>=2?"":"Please enter your full name.")&&ok;
  ok=fieldErr("aEmail",validEmail(email)?"":"Enter a valid email address.")&&ok;
  ok=fieldErr("aPw",pw.length>=8?"":"Use at least 8 characters.")&&ok;
  ok=fieldErr("aPw2",pw===pw2?"":"Passwords do not match.")&&ok;
  if(ok&&users().some(u=>u.email===email)){fieldErr("aEmail","An account with this email already exists — sign in instead.");ok=false}
  if(!ok)return;const salt=Math.random().toString(36).slice(2,12);
  const all=users();all.push({name,email,phone,salt,hash:hashPw(salt,pw),created:today()});saveUsers(all);store.set("session",email);
  toast("Welcome to FeastPlan, "+name.split(" ")[0]+"! Your account is ready.");setTimeout(()=>location.href="dashboard.html",700)}}
 if(mode==="login"){$("#authForm").onsubmit=e=>{e.preventDefault();const email=$("#aEmail").value.trim().toLowerCase(),pw=$("#aPw").value;
  const u=users().find(x=>x.email===email);
  if(!u){fieldErr("aEmail","No account found for this email — create one below.");return}
  if(hashPw(u.salt,pw)!==u.hash){fieldErr("aPw","That password does not match this account.");return}
  store.set("session",email);toast("Welcome back, "+u.name.split(" ")[0]+"!");setTimeout(()=>location.href="dashboard.html",700)}}
 if(mode==="forgot"){$("#authForm").onsubmit=e=>{e.preventDefault();const email=$("#aEmail").value.trim().toLowerCase();
  if(!validEmail(email)){fieldErr("aEmail","Enter a valid email address.");return}
  const u=users().find(x=>x.email===email);
  $("#forgotResult").innerHTML=u?`<div class="notice">We have sent a password reset link to <b>${esc(email)}</b>. It stays valid for 60 minutes. Check your spam folder if it has not arrived in a few minutes.</div>`
  :`<div class="notice">If an account exists for <b>${esc(email)}</b>, a reset link is on its way. New to FeastPlan? <a href="signup.html">Create an account</a> in under a minute.</div>`;
  toast("Reset instructions sent.")}}}

function initDashboard(){
 const u=currentUser();
 if(!u){$("#dashWrap").innerHTML=`<div class="empty"><div class="big">🔐</div><h2>Sign in to see your account</h2>
 <p>Your quotes, tastings and saved dishes live here once you are signed in.</p>
 <div style="display:flex;gap:10px;justify-content:center"><a class="btn" href="login.html">Sign in</a><a class="btn ghost" href="signup.html">Create account</a></div></div>`;return}
 $("#dashName").textContent=u.name;
 const myBookings=bookings().filter(b=>b.email.toLowerCase()===u.email);
 const myTastings=tastings().filter(t=>t.email.toLowerCase()===u.email);
 $("#dashStats").innerHTML=[[myBookings.length,"Quote requests"],[myTastings.length,"Tastings booked"],[wishlist().length,"Saved dishes & packages"],[cart().length,"Items in quote basket"]]
  .map(([n,l])=>`<div class="stat"><b>${n}</b>${l}</div>`).join("");
 const timeline=b=>{const steps=["Quote requested","Quote confirmed by FeastPlan","Deposit received — date secured","Menu finalised & tasting done","Event day — we cook, you celebrate"];
  const reached=b.status==="Cancelled"?1:b.status==="Quote requested"?1:2;
  return`<ul class="timeline">${steps.map((s,i)=>`<li class="${i<reached?"done":""}">${s}${i===0?" · "+fmtDate(b.created):""}</li>`).join("")}</ul>`};
 $("#quotesList").innerHTML=myBookings.length?myBookings.map(b=>`<article class="card" style="margin-bottom:18px"><div class="bd">
  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">${TYPE_LABEL[b.type]} — ${fmtDate(b.date)}</h3>
  <span class="status ${b.status==="Cancelled"?"bad":""}">${esc(b.status)}</span><span class="tag">${b.ref}</span></div>
  <p>${b.guests} guests · ${esc(b.style)} service · ${esc(b.venue)} (${esc(b.area)})<br>
  ${b.items.map(it=>{const o=it.kind==="menu"?menuById(it.id):pkgById(it.id);return o?esc(o.name)+" × "+it.guests:""}).join(" · ")}
  ${b.addons.length?"<br>Add-ons: "+b.addons.map(id=>esc(addonById(id).name)).join(", "):""}</p>
  <p><b>Estimated total ${money(b.total)}</b> · deposit ${money(b.deposit)}</p>${timeline(b)}
  ${b.status!=="Cancelled"?`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
   <span class="field"><label>Move event to</label><input type="date" id="re-${b.ref}" min="${today()}" value="${b.date}"></span>
   <button class="btn sm ghost" data-resched="${b.ref}">Reschedule</button>
   <button class="btn sm danger" data-cancel="${b.ref}">Cancel booking</button></div>`:""}
  </div></article>`).join("")
 :`<div class="empty"><div class="big">🧺</div><h3>No quote requests yet</h3><p>Build a quote in four steps and track it here.</p><a class="btn" href="quote.html">Start a quote</a></div>`;
 $("#tastingsList").innerHTML=myTastings.length?myTastings.map(t=>`<article class="card" style="margin-bottom:18px"><div class="bd">
  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">${esc(pkgById(t.packageId).name)} tasting</h3>
  <span class="status ${t.status==="Cancelled"?"bad":"ok"}">${esc(t.status)}</span><span class="tag">${t.ref}</span></div>
  <p>${fmtDate(t.date)} at ${t.slot} · ${t.guests} people · 14 Olive Yard tasting room · $45 fee credited to your booking${t.dietary?"<br>Dietary: "+esc(t.dietary):""}</p>
  ${t.status!=="Cancelled"?`<div><button class="btn sm danger" data-cancel-tasting="${t.ref}">Cancel tasting</button></div>`:""}
  </div></article>`).join("")
 :`<div class="empty"><div class="big">🍴</div><h3>No tastings booked</h3><p>Taste the menu before you commit — the fee comes off your booking.</p><a class="btn" href="tasting.html">Book a tasting</a></div>`;
 function renderSaved(){const w=wishlist();
  $("#savedGrid").innerHTML=w.length?w.map(key=>{const[k,id]=key.split(":");return k==="menu"?menuCard(menuById(id)):pkgCard(pkgById(id))}).join("")
  :`<div class="empty" style="grid-column:1/-1"><div class="big">♡</div><h3>Nothing saved yet</h3><p>Tap the heart on any dish or package to keep it here.</p><a class="btn" href="menus.html">Browse menus</a></div>`}
 renderSaved();document.addEventListener("click",e=>{if(e.target.closest("[data-wish]"))setTimeout(renderSaved,50)});
 $("#profileForm").innerHTML=`<div class="fgrid">
  <div class="field"><label for="pName">Full name</label><input id="pName" value="${esc(u.name)}"></div>
  <div class="field"><label for="pEmail">Email</label><input id="pEmail" value="${esc(u.email)}" disabled></div>
  <div class="field"><label for="pPhone">Phone</label><input id="pPhone" value="${esc(u.phone||"")}"></div>
  <div class="field"><label for="pArea">Home area</label><select id="pArea">${AREAS.map(a=>`<option ${a.name===u.area?"selected":""}>${a.name}</option>`).join("")}</select></div>
  <div class="field"><label for="pPw">New password (leave blank to keep)</label><input id="pPw" type="password" autocomplete="new-password"></div>
  <div class="field"><label for="pDiet">Household dietary notes</label><input id="pDiet" value="${esc(u.dietary||"")}"></div></div>
  <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap"><button class="btn" type="submit">Save profile</button>
  <button class="btn ghost" type="button" id="signOut">Sign out</button></div>`;
 $("#profileForm").onsubmit=e=>{e.preventDefault();const all=users();const me=all.find(x=>x.email===u.email);
  if($("#pName").value.trim().length<2){fieldErr("pName","Please enter your name.");return}
  const pw=$("#pPw").value;if(pw&&pw.length<8){fieldErr("pPw","Use at least 8 characters.");return}
  me.name=$("#pName").value.trim();me.phone=$("#pPhone").value.trim();me.area=$("#pArea").value;me.dietary=$("#pDiet").value.trim();
  if(pw){me.salt=Math.random().toString(36).slice(2,12);me.hash=hashPw(me.salt,pw)}
  saveUsers(all);toast("Profile saved.");setTimeout(()=>location.reload(),700)};
 $("#signOut").onclick=logout;
 document.addEventListener("click",async e=>{
  const c=e.target.closest("[data-cancel]");if(c){if(await confirmBox("Cancel this booking?","Your date will be released. Deposits are refundable in full up to 30 days before the event.","Cancel booking")){
   const all=bookings();all.find(b=>b.ref===c.dataset.cancel).status="Cancelled";saveBookings(all);toast("Booking cancelled. We hope to cook for you another time.");setTimeout(()=>location.reload(),800)}}
  const r=e.target.closest("[data-resched]");if(r){const d=$("#re-"+r.dataset.resched).value;
   if(!d||d<today()){toast("Choose a future date to move your event.",true);return}
   const all=bookings();const b=all.find(x=>x.ref===r.dataset.resched);b.date=d;b.status="Quote requested";saveBookings(all);
   toast("Event moved to "+fmtDate(d)+". We will re-confirm availability by email.");setTimeout(()=>location.reload(),900)}
  const ct=e.target.closest("[data-cancel-tasting]");if(ct){if(await confirmBox("Cancel this tasting?","Your slot will be released for another couple.","Cancel tasting")){
   const all=tastings();all.find(t=>t.ref===ct.dataset.cancelTasting).status="Cancelled";saveTastings(all);toast("Tasting cancelled.");setTimeout(()=>location.reload(),800)}}});
 const tabs={quotes:"tabQuotes",tastings:"tabTastings",saved:"tabSaved",profile:"tabProfile"};
 function showTab(key){Object.entries(tabs).forEach(([k,id])=>$("#"+id).style.display=k===key?"block":"none");
  $$("#dashTabs .chip").forEach(c=>c.classList.toggle("on",c.dataset.tab===key))}
 $("#dashTabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)showTab(b.dataset.tab)});
 showTab(location.hash.replace("#","")in tabs?location.hash.replace("#",""):"quotes")}
function initContact(){
 const u=currentUser();if(u){$("#cName").value=u.name;$("#cEmail").value=u.email}
 $("#contactForm").onsubmit=e=>{e.preventDefault();let ok=true;
  ok=fieldErr("cName",$("#cName").value.trim().length>=2?"":"Please tell us your name.")&&ok;
  ok=fieldErr("cEmail",validEmail($("#cEmail").value.trim())?"":"Enter a valid email.")&&ok;
  ok=fieldErr("cMsg",$("#cMsg").value.trim().length>=10?"":"Tell us a little about your event (10+ characters).")&&ok;
  if(!ok)return;const msgs=store.get("messages",[]);msgs.unshift({name:$("#cName").value.trim(),email:$("#cEmail").value.trim(),topic:$("#cTopic").value,msg:$("#cMsg").value.trim(),date:today()});store.set("messages",msgs);
  e.target.reset();toast("Message sent — we reply within one working day.")}}
function initFaq(){
 $("#faqSearch").addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase();let shown=0;
  $$(".acc").forEach(a=>{const hit=!q||a.textContent.toLowerCase().includes(q);a.style.display=hit?"block":"none";if(hit)shown++});
  $("#faqNone").style.display=shown?"none":"block"});
 $$(".acc button").forEach(b=>b.onclick=()=>{const a=b.parentElement;const open=a.classList.contains("open");
  $$(".acc").forEach(x=>{x.classList.remove("open");x.querySelector("span").textContent="+"});
  if(!open){a.classList.add("open");b.querySelector("span").textContent="−"}})}
let booted=false;
document.addEventListener("DOMContentLoaded",()=>{if(booted)return;booted=true;
 const page=document.body.dataset.page;chrome(page+".html");
 ({index:initHome,home:initHome,menus:initMenus,packages:initPackages,package:initPackage,quote:initQuote,events:initEvents,gallery:initGallery,
 venues:initVenues,tasting:initTasting,dashboard:initDashboard,contact:initContact,faq:initFaq,
 login:()=>initAuth("login"),signup:()=>initAuth("signup"),forgot:()=>initAuth("forgot")}[page]||(()=>{}))()});
