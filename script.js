/* ================= DEMO DATA (listings & figures are illustrative) ================= */
const PHOTO = {
  sunset: "photo-1507525428034-b723cf961d3e",
  palms: "photo-1506953823976-52e1fdc0149a",
  dusk: "photo-1473116763249-2faaef81ccda",
  palmBeach: "photo-1468413253725-0d5181091126",
  cottage: "photo-1499793983690-e29da59ef1c2",
  woodResort: "photo-1566073771259-6a8506099945",
  villa: "photo-1582268611958-ebfd161ef9cf",
  land: "photo-1500382017468-9049fed747ef",
  cliffs: "photo-1510414842594-a61c69b5ae57",
  tropical: "photo-1520250497591-112f2f40a3f4",
  whiteVilla: "photo-1613977257363-707ba9348227",
  palmResort: "photo-1596178065887-1198b6148b2b",
  wave: "photo-1559827260-dc66d52bef19",
  greenCoast: "photo-1512343879784-a960bf40e7f2",
};
const IMG = (key, w = 900) => `https://images.unsplash.com/${PHOTO[key]}?auto=format&fit=crop&w=${w}&q=70`;

// price in lakhs
const properties = [
  { id: 1, name: "Sagar Kinara Sea-View Plot", place: "Kashid", district: "Raigad", type: "Plot", size: "8 Guntha", price: 68, near: "350 m to Kashid beach", tags: ["NA Plot", "7/12 Clear", "Sea View"], story: "Wake up to the sound of the waves on Kashid's white sand.", img: "cliffs", feat: true },
  { id: 2, name: "Aamrai Hapus Orchard", place: "Devgad", district: "Sindhudurg", type: "Orchard", size: "2 Acre · 180 trees", price: 85, near: "Bearing Devgad Hapus trees", tags: ["7/12 Clear", "Well & pump", "Caretaker"], story: "180 mango trees already fruiting. Your first harvest comes this April.", img: "land", feat: true },
  { id: 3, name: "Kaularu Konkani Bungalow", place: "Dapoli", district: "Ratnagiri", type: "Bungalow", size: "3 BHK · 5 Guntha", price: 115, near: "2 km to Ladghar beach", tags: ["Mangalore tiles", "Angan & tulsi", "Ready"], story: "A tiled-roof home with an angan, a tulsi vrindavan and a jackfruit tree.", img: "cottage", feat: true },
  { id: 4, name: "Mandwa Jetty Weekend Villa", place: "Alibag", district: "Raigad", type: "Bungalow", size: "4 BHK · Pool", price: 320, near: "10 min to Mandwa jetty", tags: ["Private pool", "Gated", "Ready"], story: "Ferry over on Friday evening, dinner by the pool by 8.", img: "whiteVilla", feat: true },
  { id: 5, name: "Naral-Supari Bagh", place: "Diveagar", district: "Raigad", type: "Orchard", size: "20 Guntha", price: 42, near: "1 km to Diveagar beach", tags: ["Coconut & areca", "7/12 Clear"], story: "Coconut and supari palms, a stream along one side, and quiet all around.", img: "palmBeach" },
  { id: 6, name: "Ganpatipule Homestay Land", place: "Ganpatipule", district: "Ratnagiri", type: "Homestay", size: "15 Guntha", price: 55, near: "1.2 km to Ganpati temple", tags: ["NA Plot", "Road touch", "Tourist belt"], story: "Pilgrims and tourists come all year. A ready spot for a 6-room homestay.", img: "greenCoast", feat: true },
  { id: 7, name: "Tarkarli Beach Cottages", place: "Malvan", district: "Sindhudurg", type: "Homestay", size: "4 cottages · 12 Guntha", price: 160, near: "Scuba & backwater belt", tags: ["Running business", "NA", "CRZ checked"], story: "A working homestay with regular guests and Malvani cooking on site.", img: "woodResort" },
  { id: 8, name: "Laal Maati Starter Plot", place: "Guhagar", district: "Ratnagiri", type: "Plot", size: "5 Guntha", price: 18, near: "3 km to Guhagar beach", tags: ["NA Plot", "7/12 Clear", "EMI option"], story: "Red-soil land on a quiet hill. The easy first step into the Konkan.", img: "palms" },
  { id: 9, name: "Janjira Fort-View Plot", place: "Murud", district: "Raigad", type: "Plot", size: "6 Guntha", price: 36, near: "View of Murud-Janjira fort", tags: ["NA Plot", "Sea View"], story: "Watch the sun set behind the 350-year-old island fort.", img: "dusk" },
  { id: 10, name: "Vengurla Kaju Bagh", place: "Vengurla", district: "Sindhudurg", type: "Orchard", size: "3 Acre", price: 62, near: "Cashew & kokum trees", tags: ["Bearing trees", "7/12 Clear"], story: "Cashew trees in full bearing, with kokum along the boundary.", img: "sunset" },
  { id: 11, name: "Shrivardhan Wada-Style Home", place: "Shrivardhan", district: "Raigad", type: "Bungalow", size: "2 BHK · 4 Guntha", price: 78, near: "800 m to Shrivardhan beach", tags: ["Heritage style", "Well", "Ready"], story: "A Peshwa-town home with a laterite wall, courtyard and old well.", img: "palmResort" },
  { id: 12, name: "Sawantwadi Farmhouse", place: "Sawantwadi", district: "Sindhudurg", type: "Farmhouse", size: "1 Acre · 2 BHK", price: 72, near: "Near Sawantwadi station", tags: ["Farm + house", "Borewell", "Fenced"], story: "Grow your own vegetables, close to the lake town known for wooden toys.", img: "tropical" },
];

const destinations = [
  { name: "Alibag", mr: "अलिबाग", district: "Raigad", known: "Weekend homes, Mandwa ferry, Kolaba fort", rate: "₹6.5 L", time: "~2 hr", img: "whiteVilla" },
  { name: "Kashid", mr: "काशीद", district: "Raigad", known: "White sand beach and casuarina groves", rate: "₹4.2 L", time: "~3 hr", img: "cliffs" },
  { name: "Murud", mr: "मुरुड", district: "Raigad", known: "Murud-Janjira sea fort", rate: "₹2.8 L", time: "~3.5 hr", img: "dusk" },
  { name: "Shrivardhan", mr: "श्रीवर्धन", district: "Raigad", known: "Peshwa town, Harihareshwar temple", rate: "₹2.4 L", time: "~4 hr", img: "palmResort" },
  { name: "Diveagar", mr: "दिवेआगर", district: "Raigad", known: "Supari baghs and quiet beaches", rate: "₹2.2 L", time: "~4 hr", img: "palmBeach" },
  { name: "Dapoli", mr: "दापोली", district: "Ratnagiri", known: "Cool hill air by the sea, Murud & Ladghar beaches", rate: "₹2.6 L", time: "~5 hr", img: "cottage" },
  { name: "Guhagar", mr: "गुहागर", district: "Ratnagiri", known: "Long clean beach, Vyadeshwar temple", rate: "₹1.8 L", time: "~6 hr", img: "palms" },
  { name: "Ganpatipule", mr: "गणपतीपुळे", district: "Ratnagiri", known: "Swayambhu Ganpati temple on the beach", rate: "₹2.0 L", time: "~7 hr", img: "greenCoast" },
  { name: "Ratnagiri", mr: "रत्नागिरी", district: "Ratnagiri", known: "Home of Hapus, Bhatye beach, Thibaw palace", rate: "₹2.3 L", time: "~7 hr", img: "sunset" },
  { name: "Devgad", mr: "देवगड", district: "Sindhudurg", known: "Devgad Hapus orchards and a windmill coast", rate: "₹1.4 L", time: "~9 hr", img: "land" },
  { name: "Malvan", mr: "मालवण", district: "Sindhudurg", known: "Sindhudurg fort, Tarkarli scuba, Malvani food", rate: "₹2.4 L", time: "~9.5 hr", img: "woodResort" },
  { name: "Vengurla", mr: "वेंगुर्ला", district: "Sindhudurg", known: "Cashew orchards, lighthouse, Sagareshwar beach", rate: "₹1.6 L", time: "~10 hr", img: "wave" },
];

// demo: lakh per guntha
const trendTowns = ["Alibag", "Kashid", "Murud", "Diveagar", "Dapoli", "Ganpatipule", "Devgad", "Malvan"];
const trends = {
  2024: [5.4, 3.4, 2.3, 1.8, 2.1, 1.6, 1.1, 1.9],
  2025: [5.9, 3.8, 2.5, 2.0, 2.3, 1.8, 1.2, 2.1],
  2026: [6.5, 4.2, 2.8, 2.2, 2.6, 2.0, 1.4, 2.4],
};

const testimonials = [
  { q: "My aaji grew up in a village near Dapoli. Last summer we bought a kaularu house there, and now she spends every monsoon back home.", n: "Sneha D.", r: "Thane → Dapoli", c: "#c8532e" },
  { q: "The plot came with a clear 7/12, NA order and CRZ check. They handled the mojni and ferfar while I was in Pune.", n: "Rohan S.", r: "Pune → Guhagar", c: "#0e4d34" },
  { q: "We came for a site visit and stayed for the Malvani fish thali. Now we own a small orchard in Devgad with 60 Hapus trees.", n: "The Parab family", r: "Dubai → Devgad", c: "#1b6f7a" },
  { q: "Ferry from Gateway, a short drive, and we're at our Alibag plot. Our kids now ask to go to 'the gaon' every weekend.", n: "Amit & Pooja K.", r: "Mumbai → Alibag", c: "#f4a51c" },
];

const faqs = [
  ["Can I buy land in the Konkan if I am not a farmer?", "Anyone can buy an NA (non-agricultural) plot. Agricultural land in Maharashtra is generally reserved for agriculturists, so we check your eligibility and suggest NA or converted plots where needed."],
  ["What is CRZ and why does it matter on the coast?", "CRZ (Coastal Regulation Zone) rules limit how close to the high-tide line you can build. We check the CRZ status of every coastal plot before listing it."],
  ["What is a 7/12 utara?", "It is the land record extract from the revenue department showing the owner, area and land use. We verify it along with the 8A, ferfar entries and a 30-year title search."],
  ["Who looks after my land when I'm in Mumbai or abroad?", "We arrange local caretakers, fencing, orchard upkeep and homestay management with trusted people from the same village."],
  ["When is the best time for a site visit?", "October to May is easiest for travel. The monsoon (June–September) is when the Konkan is greenest, and some village roads are slower then."],
];

/* ================= HELPERS ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`);
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const imgTag = (key, alt, w) => `<img src="${IMG(key, w)}" alt="${alt}" loading="lazy" onerror="this.style.display='none'">`;
const favs = new Set(JSON.parse(localStorage.getItem("km_favs") || "[]"));
const typeLabel = { Plot: "🌊 Plot", Orchard: "🥭 Orchard", Bungalow: "🏡 Home", Homestay: "🛖 Homestay", Farmhouse: "🌴 Farmhouse" };

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 2800);
}

/* ================= HEADER ================= */
window.addEventListener("scroll", () => {
  $("#header").classList.toggle("scrolled", scrollY > 10);
  $("#toTop").classList.toggle("show", scrollY > 600);
});
$("#toTop").onclick = () => scrollTo({ top: 0 });
$("#hamburger").onclick = () => {
  $("#nav").classList.toggle("open");
  $("#hamburger").classList.toggle("open");
};
$$("#nav a").forEach((a) => a.addEventListener("click", () => {
  $("#nav").classList.remove("open");
  $("#hamburger").classList.remove("open");
  if (a.dataset.typeLink) { resetState(); state.type = a.dataset.typeLink; syncControls(); renderProperties(); }
}));

/* Typing effect */
(function typing() {
  const words = ["Konkan coast", "Hapus orchard", "sea-view plot", "kaularu home", "village dream"];
  let w = 0, c = words[0].length, del = true;
  const el = $("#typeWord");
  setInterval(() => {
    el.textContent = words[w].slice(0, Math.max(c, 0)) || " ";
    if (del) { c--; if (c < 0) { del = false; w = (w + 1) % words.length; c = 0; } }
    else { c++; if (c > words[w].length + 10) del = true; }
  }, 85);
})();

/* Counters */
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.target, start = performance.now();
    const step = (t) => {
      const p = Math.min((t - start) / 1600, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    counterObs.unobserve(el);
  });
});
$$(".counter").forEach((c) => counterObs.observe(c));

/* ================= FILTER STATE ================= */
const state = { type: "", district: "", budget: "", sort: "", q: "" };
const resetState = () => Object.keys(state).forEach((k) => (state[k] = ""));

function filtered() {
  const list = properties.filter((p) => {
    if (state.type && p.type !== state.type) return false;
    if (state.district && p.district !== state.district) return false;
    if (state.budget) {
      const [lo, hi] = state.budget.split("-").map(Number);
      if (p.price < lo || p.price > hi) return false;
    }
    if (state.q) {
      const q = state.q.toLowerCase();
      if (![p.name, p.place, p.district, p.type].some((s) => s.toLowerCase().includes(q))) return false;
    }
    return true;
  });
  if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  return list;
}

function cardHTML(p) {
  const okTags = ["7/12 Clear", "NA Plot", "NA", "CRZ checked", "Ready"];
  return `
  <article class="card">
    <div class="card-img">
      ${imgTag(p.img, p.name)}
      <div class="badges"><span class="badge ${p.district === "Raigad" ? "sea" : p.district === "Ratnagiri" ? "" : "navy"}">${p.district}</span></div>
      <button class="fav ${favs.has(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Shortlist">${favs.has(p.id) ? "♥" : "♡"}</button>
      <span class="near">📍 ${p.near}</span>
    </div>
    <div class="card-body">
      <span class="type">${typeLabel[p.type]}</span>
      <h3>${p.name}</h3>
      <div class="loc">${p.place}, ${p.district}</div>
      <p class="story">“${p.story}”</p>
      <div class="config">${p.tags.map((t) => `<span class="${okTags.includes(t) ? "ok" : ""}">${okTags.includes(t) ? "✔ " : ""}${t}</span>`).join("")}</div>
      <div class="card-meta">
        <div>Area<b>${p.size}</b></div>
        <div>Papers<b>Verified ✔</b></div>
      </div>
      <div class="card-foot">
        <div class="price">${money(p.price)}<small>Negotiable</small></div>
        <button class="btn btn-primary" data-open="${p.id}">View Details</button>
      </div>
    </div>
  </article>`;
}

function renderProperties() {
  const list = filtered();
  $("#projectGrid").innerHTML = list.map(cardHTML).join("");
  $("#emptyState").hidden = list.length > 0;
  const parts = [];
  if (state.q) parts.push(`"${state.q}"`);
  if (state.type) parts.push(typeLabel[state.type]);
  if (state.district) parts.push(state.district);
  $("#resultCount").textContent = `${list.length} propert${list.length !== 1 ? "ies" : "y"} found${parts.length ? " · " + parts.join(" · ") : ""}`;
}

function syncControls() {
  $$("#typeFilter .pill").forEach((b) => b.classList.toggle("active", b.dataset.type === state.type));
  $$("#searchTabs button").forEach((b) => b.classList.toggle("active", b.dataset.type === state.type));
  $("#districtFilter").value = state.district;
  $("#budgetFilter").value = state.budget;
  $("#sortFilter").value = state.sort;
}

function applyAndScroll() {
  syncControls();
  renderProperties();
  $("#properties").scrollIntoView({ behavior: "smooth" });
}

$("#typeFilter").addEventListener("click", (e) => {
  const b = e.target.closest(".pill");
  if (!b) return;
  state.type = b.dataset.type;
  syncControls(); renderProperties();
});
$("#districtFilter").onchange = (e) => { state.district = e.target.value; renderProperties(); };
$("#budgetFilter").onchange = (e) => { state.budget = e.target.value; renderProperties(); };
$("#sortFilter").onchange = (e) => { state.sort = e.target.value; renderProperties(); };
const clearAll = () => { resetState(); $("#heroSearch").value = ""; syncControls(); renderProperties(); };
$("#clearFilters").onclick = clearAll;
$("#resetEmpty").onclick = clearAll;

/* Category shortcuts */
$$(".cat").forEach((c) => c.addEventListener("click", (e) => {
  if (c.dataset.tool) { openTool(c.dataset.tool); return; }
  e.preventDefault();
  resetState();
  state.type = c.dataset.type || "";
  applyAndScroll();
}));

/* ================= HERO SEARCH ================= */
$("#searchTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  state.type = b.dataset.type;
  $$("#searchTabs button").forEach((x) => x.classList.toggle("active", x === b));
});

const suggestPool = destinations.map((d) => ({ label: d.name, type: d.district }))
  .concat(properties.map((p) => ({ label: p.name, type: p.place })));

$("#heroSearch").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  const ul = $("#suggestions");
  if (!q) { ul.innerHTML = ""; return; }
  const hits = suggestPool.filter((s) => s.label.toLowerCase().includes(q)).slice(0, 6);
  ul.innerHTML = hits.map((h) => `<li data-v="${h.label}">${h.label}<small>${h.type}</small></li>`).join("");
});
$("#suggestions").addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const p = properties.find((x) => x.name === li.dataset.v);
  $("#suggestions").innerHTML = "";
  if (p) { openProject(p.id); return; }
  $("#heroSearch").value = li.dataset.v;
  doHeroSearch();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-input")) $("#suggestions").innerHTML = "";
});

function doHeroSearch() {
  const type = state.type;
  resetState();
  state.type = type;
  state.q = $("#heroSearch").value.trim();
  state.district = $("#heroDistrict").value;
  state.budget = $("#heroBudget").value;
  $("#suggestions").innerHTML = "";
  applyAndScroll();
}
$("#heroSearchBtn").onclick = doHeroSearch;
$("#heroSearch").addEventListener("keydown", (e) => e.key === "Enter" && doHeroSearch());
$$(".search-extras .chip").forEach((c) =>
  c.addEventListener("click", () => { $("#heroSearch").value = c.dataset.loc; doHeroSearch(); })
);

/* ================= FAVOURITES + MODAL ================= */
document.addEventListener("click", (e) => {
  const fav = e.target.closest("[data-fav]");
  if (fav) {
    const id = +fav.dataset.fav;
    favs.has(id) ? favs.delete(id) : favs.add(id);
    localStorage.setItem("km_favs", JSON.stringify([...favs]));
    $$(`[data-fav="${id}"]`).forEach((f) => { f.classList.toggle("on", favs.has(id)); f.textContent = favs.has(id) ? "♥" : "♡"; });
    toast(favs.has(id) ? "❤️ Added to your shortlist" : "Removed from shortlist");
    return;
  }
  const open = e.target.closest("[data-open]");
  if (open) openProject(+open.dataset.open);
});

function openModal(html) {
  $("#modalBody").innerHTML = html;
  $("#modal").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#modal").classList.remove("open");
  document.body.style.overflow = "";
}
$("#modalClose").onclick = closeModal;
$("#modal").addEventListener("click", (e) => e.target.id === "modal" && closeModal());
document.addEventListener("keydown", (e) => e.key === "Escape" && closeModal());

const nearby = {
  Plot: ["Beach nearby", "Road access", "Electricity line", "Water source", "Village nearby", "Fencing option"],
  Orchard: ["Bearing trees", "Well / pump", "Caretaker hut", "Drip irrigation", "Road access", "Harvest support"],
  Bungalow: ["Angan / garden", "Parking", "Well water", "Caretaker", "Beach nearby", "Temple nearby"],
  Homestay: ["Tourist belt", "Road touch", "NA permission", "Beach nearby", "Local staff", "Booking support"],
  Farmhouse: ["Farm land", "Borewell", "Fenced", "Station nearby", "Caretaker", "Vegetable plots"],
};

function openProject(id) {
  const p = properties.find((x) => x.id === id);
  openModal(`
    <div class="m-hero">${imgTag(p.img, p.name, 1400)}</div>
    <div class="m-body">
      <div>
        <span class="badge">${typeLabel[p.type]}</span>
        <h2>${p.name}</h2>
        <div class="muted">📍 ${p.place}, ${p.district} · ${p.near}</div>
        <p class="m-story">“${p.story}”</p>
        <div class="m-specs">
          <div>Price<b>${money(p.price)}</b></div>
          <div>Area<b>${p.size}</b></div>
          <div>7/12 &amp; 8A<b>Verified ✔</b></div>
          <div>Title search<b>30 years ✔</b></div>
        </div>
        <h4>What you get</h4>
        <div class="amen">${nearby[p.type].concat(p.tags).map((a) => `<span>✔ ${a}</span>`).join("")}</div>
      </div>
      <form class="m-form" id="visitForm">
        <h4>Book a Free Site Visit</h4>
        <input placeholder="Your Name" required />
        <input placeholder="Mobile Number" type="tel" pattern="[0-9]{10}" title="10 digit mobile number" required />
        <input type="date" required />
        <button class="btn btn-primary btn-block">Schedule Visit</button>
        <button type="button" class="btn btn-outline btn-block" id="brochureBtn">Get 7/12 &amp; Map on WhatsApp</button>
      </form>
    </div>`);
  $("#visitForm").onsubmit = (e) => { e.preventDefault(); closeModal(); toast("✅ Site visit booked! Our team will call you to plan the trip."); };
  $("#brochureBtn").onclick = () => toast("📄 Papers and location will be shared on WhatsApp (demo)");
}

$("#loginBtn").onclick = () => {
  openModal(`
  <div class="login-box">
    <div class="logo" style="justify-content:center"><span class="logo-mark"><img src="logo.svg" alt=""></span><span class="logo-text">KOKNAT <b>ME</b><small>Real Estate &amp; Plots</small></span></div>
    <h3 style="margin-top:16px">Login / Sign up</h3>
    <p class="muted">Save your shortlist and get new Konkan plots first</p>
    <input type="tel" placeholder="Enter mobile number" />
    <button class="btn btn-primary btn-block" id="otpBtn">Continue with OTP</button>
  </div>`);
  $("#otpBtn").onclick = () => { closeModal(); toast("🔐 OTP sent (demo)"); };
};

/* ================= FEATURED SLIDER ================= */
$("#featuredTrack").innerHTML = properties.filter((p) => p.feat).map((p) => `
  <div class="feat" data-open="${p.id}">
    ${imgTag(p.img, p.name)}
    <span class="badge gold">★ ${p.place}</span>
    <div class="feat-info">
      <h3>${p.name}</h3>
      <div class="story">${p.story}</div>
      <div class="price">${money(p.price)} · ${p.size}</div>
    </div>
  </div>`).join("");
const track = $("#featuredTrack");
const slideBy = () => track.querySelector(".feat").offsetWidth + 24;
$("#featNext").onclick = () => track.scrollBy({ left: slideBy() });
$("#featPrev").onclick = () => track.scrollBy({ left: -slideBy() });
setInterval(() => {
  if (track.matches(":hover")) return;
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
  atEnd ? track.scrollTo({ left: 0 }) : track.scrollBy({ left: slideBy() });
}, 4500);

/* ================= DESTINATIONS ================= */
function renderDestinations(d = "") {
  $("#localityGrid").innerHTML = destinations.filter((x) => !d || x.district === d).map((l) => `
    <div class="loc-card" data-loc="${l.name}">
      ${imgTag(l.img, l.name, 600)}
      <span class="badge dist ${l.district === "Raigad" ? "sea" : l.district === "Ratnagiri" ? "" : "navy"}">${l.district}</span>
      <div class="info">
        <h4>${l.name}<span class="mr">${l.mr}</span></h4>
        <div class="known">${l.known}</div>
        <div class="row"><span><b>${l.rate}</b>/guntha</span><span>🚗 ${l.time} from Mumbai</span></div>
      </div>
    </div>`).join("");
}
$("#localityGrid").addEventListener("click", (e) => {
  const c = e.target.closest(".loc-card");
  if (!c) return;
  $("#heroSearch").value = c.dataset.loc;
  state.type = "";
  doHeroSearch();
});
$("#districtTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#districtTabs button").forEach((x) => x.classList.toggle("active", x === b));
  renderDestinations(b.dataset.d);
});

/* ================= PRICE TRENDS ================= */
function renderChart(year) {
  const data = trends[year], max = 7.5;
  $("#chart").innerHTML = data.map((v, i) => `
    <div class="bar">
      <span class="val">₹${v}L</span>
      <div class="fill" style="height:0"></div>
      <span class="lbl">${trendTowns[i]}</span>
    </div>`).join("");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$("#chart .fill").forEach((f, i) => (f.style.height = (data[i] / max) * 80 + "%"));
  }));
  const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const prev = trends[year - 1];
  const yoy = prev ? (avg(data) / avg(prev) - 1) * 100 : 8.5;
  $("#avgPrice").textContent = `₹${avg(data).toFixed(2)} L`;
  $("#yoy").textContent = `▲ ${yoy.toFixed(1)}%`;
}
$("#trendTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#trendTabs button").forEach((x) => x.classList.toggle("active", x === b));
  renderChart(+b.dataset.year);
});

/* ================= TOOLS ================= */
function openTool(name) {
  $$("#toolTabs button").forEach((x) => x.classList.toggle("active", x.dataset.tool === name));
  $$(".tool-panel").forEach((x) => x.classList.toggle("active", x.id === "tool-" + name));
}
$("#toolTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) openTool(b.dataset.tool);
});

function calcHapus() {
  const trees = +$("#trees").value, dz = +$("#yield").value, price = +$("#doz").value, cost = +$("#cost").value;
  const gross = trees * dz * price, upkeep = (gross * cost) / 100;
  $("#treesVal").textContent = trees;
  $("#yieldVal").textContent = dz;
  $("#dozVal").textContent = inr(price);
  $("#costVal").textContent = cost + "%";
  $("#fruitVal").textContent = (trees * dz * 12).toLocaleString("en-IN");
  $("#grossVal").textContent = inr(gross);
  $("#upkeepVal").textContent = inr(upkeep);
  $("#netVal").textContent = inr(gross - upkeep);
}
["trees", "yield", "doz", "cost"].forEach((id) => $("#" + id).addEventListener("input", calcHapus));

function calcUnit() {
  const v = +$("#unitIn").value || 0;
  const out = (v * +$("#unitFrom").value) / +$("#unitTo").value;
  $("#unitOut").textContent = `${out.toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${$("#unitTo").selectedOptions[0].text}`;
}
["unitIn", "unitFrom", "unitTo"].forEach((id) => $("#" + id).addEventListener("input", calcUnit));

function calcEMI() {
  const P = +$("#loan").value, r = +$("#rate").value / 1200, n = +$("#tenure").value * 12;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  $("#loanVal").textContent = inr(P);
  $("#rateVal").textContent = $("#rate").value + "%";
  $("#tenureVal").textContent = $("#tenure").value + " years";
  $("#emiVal").textContent = inr(emi);
  $("#prinVal").textContent = inr(P);
  $("#intVal").textContent = inr(total - P);
  $("#totVal").textContent = inr(total);
  const pct = (P / total) * 100;
  $("#donut").style.background = `conic-gradient(var(--navy) 0 ${pct}%, var(--primary) ${pct}% 100%)`;
}
["loan", "rate", "tenure"].forEach((id) => $("#" + id).addEventListener("input", calcEMI));

/* ================= TESTIMONIALS ================= */
$("#testiTrack").innerHTML = testimonials.map((t) => `
  <div class="testi">
    <div class="quote-mark">“</div>
    <p>${t.q}</p>
    <div class="who"><div class="avatar" style="background:${t.c}">${t.n.replace("The ", "")[0]}</div><div><b>${t.n}</b><span>${t.r}</span></div></div>
  </div>`).join("");
$("#testiDots").innerHTML = testimonials.map((_, i) => `<button data-i="${i}" class="${i ? "" : "active"}" aria-label="Story ${i + 1}"></button>`).join("");
let tIdx = 0;
function goTesti(i) {
  tIdx = i;
  $("#testiTrack").style.transform = `translateX(-${i * 100}%)`;
  $$("#testiDots button").forEach((d, j) => d.classList.toggle("active", j === i));
}
$("#testiDots").addEventListener("click", (e) => e.target.dataset.i && goTesti(+e.target.dataset.i));
setInterval(() => goTesti((tIdx + 1) % testimonials.length), 6000);

/* ================= FAQ ================= */
$("#faq").innerHTML = faqs.map(([q, a]) => `
  <div class="faq-item">
    <button class="faq-q">${q}</button>
    <div class="faq-a"><p>${a}</p></div>
  </div>`).join("");
$("#faq").addEventListener("click", (e) => {
  const q = e.target.closest(".faq-q");
  if (!q) return;
  const item = q.parentElement, open = item.classList.contains("open");
  $$(".faq-item").forEach((i) => { i.classList.remove("open"); i.querySelector(".faq-a").style.maxHeight = 0; });
  if (!open) {
    item.classList.add("open");
    const a = item.querySelector(".faq-a");
    a.style.maxHeight = a.scrollHeight + "px";
  }
});

/* ================= LEAD FORM ================= */
$("#leadForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  toast("✅ धन्यवाद! Our Konkan expert will call you within 30 minutes.");
});

/* ================= REVEAL ON SCROLL ================= */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); } });
}, { threshold: 0.12 });
$$(".why, .section-head, .paper, .timeline li, .cat").forEach((el) => { el.classList.add("reveal"); revealObs.observe(el); });

/* ================= INIT ================= */
renderProperties();
renderDestinations();
renderChart(2026);
calcHapus();
calcUnit();
calcEMI();
