/* ================= DEMO DATA (all names & figures are illustrative) ================= */
const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;
const PHOTOS = [
  "photo-1545324418-cc1a3fa10c00",
  "photo-1600596542815-ffad4c1539a9",
  "photo-1512917774080-9991f1c4c750",
  "photo-1460317442991-0ec209397118",
  "photo-1493809842364-78817add7ffb",
  "photo-1502672260266-1c1ef2d93688",
  "photo-1613490493576-7fde63acd811",
  "photo-1570129477492-45c003edd2be",
  "photo-1486406146926-c627a92ad1ab",
  "photo-1600585154340-be6161a56a0c",
  "photo-1580587771525-78b9dba3b914",
  "photo-1564013799919-ab600027ffc6",
];

const projects = [
  { id: 1, name: "Skyline Residences", loc: "Andheri West", dev: "Aurora Builders", bhk: [2, 3], min: 2.1, max: 3.8, area: "750 – 1,250", status: "Under Construction", poss: "Dec 2027", img: 0, tag: "Hot Selling", exclusive: true },
  { id: 2, name: "Lakeview Heights", loc: "Powai", dev: "Meridian Realty", bhk: [1, 2, 3], min: 1.4, max: 3.2, area: "480 – 1,150", status: "Ready to Move", poss: "Ready", img: 1, tag: "Lake Facing", exclusive: true },
  { id: 3, name: "Green Arc Towers", loc: "Thane West", dev: "Verdant Homes", bhk: [1, 2], min: 0.72, max: 1.35, area: "420 – 720", status: "New Launch", poss: "Jun 2029", img: 2, tag: "New Launch", exclusive: true },
  { id: 4, name: "Oceanic One", loc: "Worli", dev: "Bluewave Developers", bhk: [3, 4], min: 7.5, max: 14, area: "1,600 – 3,100", status: "Under Construction", poss: "Mar 2028", img: 6, tag: "Sea View", exclusive: true },
  { id: 5, name: "Harbour Crest", loc: "Chembur", dev: "Aurora Builders", bhk: [2, 3], min: 1.65, max: 2.9, area: "690 – 1,080", status: "Ready to Move", poss: "Ready", img: 3, tag: "OC Received" },
  { id: 6, name: "Palm Grove Enclave", loc: "Kharghar", dev: "Verdant Homes", bhk: [1, 2, 3], min: 0.58, max: 1.45, area: "410 – 980", status: "Under Construction", poss: "Sep 2027", img: 4, tag: "Near Metro" },
  { id: 7, name: "The Metropolitan", loc: "Bandra West", dev: "Crown Estates", bhk: [3, 4], min: 9.2, max: 18.5, area: "1,800 – 3,600", status: "New Launch", poss: "Dec 2029", img: 9, tag: "Ultra Luxury", exclusive: true },
  { id: 8, name: "Sunrise Avenue", loc: "Kandivali East", dev: "Meridian Realty", bhk: [1, 2], min: 0.95, max: 1.75, area: "450 – 760", status: "Under Construction", poss: "Mar 2028", img: 5, tag: "Best Value" },
  { id: 9, name: "Riverside Park", loc: "Panvel", dev: "Nova Infra", bhk: [1, 2], min: 0.45, max: 0.89, area: "390 – 690", status: "New Launch", poss: "Dec 2029", img: 7, tag: "Near Airport" },
  { id: 10, name: "Central Square", loc: "Lower Parel", dev: "Crown Estates", bhk: [2, 3, 4], min: 4.8, max: 9.6, area: "980 – 2,200", status: "Ready to Move", poss: "Ready", img: 8, tag: "Premium" },
  { id: 11, name: "Hilltop Gardens", loc: "Mulund West", dev: "Nova Infra", bhk: [2, 3], min: 1.55, max: 2.6, area: "720 – 1,050", status: "Under Construction", poss: "Jun 2028", img: 10, tag: "Hill View" },
  { id: 12, name: "Azure Bay", loc: "Goregaon East", dev: "Bluewave Developers", bhk: [1, 2, 3], min: 1.2, max: 2.75, area: "460 – 1,020", status: "Ready to Move", poss: "Ready", img: 11, tag: "Possession Now" },
];

const localities = [
  { name: "Andheri West", psf: "28.9K", growth: 8.2, count: 64, img: 8 },
  { name: "Powai", psf: "24.6K", growth: 7.1, count: 41, img: 1 },
  { name: "Thane West", psf: "15.3K", growth: 11.4, count: 118, img: 2 },
  { name: "Chembur", psf: "22.1K", growth: 9.0, count: 52, img: 3 },
  { name: "Worli", psf: "52.4K", growth: 6.3, count: 29, img: 6 },
  { name: "Kharghar", psf: "11.8K", growth: 12.7, count: 87, img: 4 },
  { name: "Bandra West", psf: "61.0K", growth: 5.4, count: 23, img: 9 },
  { name: "Panvel", psf: "8.4K", growth: 14.9, count: 96, img: 7 },
];

const developers = [
  { name: "Aurora Builders", n: 42, c: "#c8532e" },
  { name: "Meridian Realty", n: 35, c: "#0e4d34" },
  { name: "Verdant Homes", n: 58, c: "#12a36b" },
  { name: "Bluewave Developers", n: 21, c: "#2563eb" },
  { name: "Crown Estates", n: 17, c: "#b45309" },
  { name: "Nova Infra", n: 30, c: "#7c3aed" },
];

const trends = {
  2024: [26.1, 21.8, 13.2, 19.4, 47.5, 10.1, 56.2, 7.0],
  2025: [27.4, 23.0, 14.1, 20.6, 49.6, 10.9, 58.3, 7.6],
  2026: [28.9, 24.6, 15.3, 22.1, 52.4, 11.8, 61.0, 8.4],
};

const testimonials = [
  { q: "Booked our first 2 BHK in Thane within two weeks. The advisor shortlisted exactly what fit our budget and handled the loan paperwork too.", n: "Riya & Arjun", r: "Bought in Thane West", c: "#c8532e" },
  { q: "Zero brokerage really meant zero. Site visits were arranged with pick-up and the price comparison tool saved us lakhs.", n: "Sameer K.", r: "Bought in Powai", c: "#0e4d34" },
  { q: "As an NRI I couldn't visit often. Video walkthroughs and transparent RERA details made the whole process stress-free.", n: "Neha P.", r: "Bought in Andheri West", c: "#12a36b" },
];

const faqs = [
  ["Is there any brokerage charged on new projects?", "No. For all new projects listed on Koknat Me, you pay zero brokerage. We are compensated by developers."],
  ["Are all projects RERA registered?", "Yes, every new project displays its MahaRERA registration number and we verify it before listing."],
  ["Which are the best areas to buy in Mumbai under ₹1 Cr?", "Thane, Kharghar, Panvel, Mira Road and parts of Kandivali East offer good options under ₹1 Cr with upcoming metro connectivity."],
  ["Can you help me get a home loan?", "Yes. Our loan desk compares offers from 30+ banks and NBFCs and helps with documentation at no extra cost."],
  ["Do you offer free site visits?", "Absolutely. Book a slot and we'll arrange complimentary pick-up and drop within the Mumbai Metropolitan Region."],
];

/* ================= HELPERS ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const cr = (v) => (v >= 1 ? `₹${+v.toFixed(2)} Cr` : `₹${Math.round(v * 100)} L`);
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const imgTag = (i, alt) => `<img src="${IMG(PHOTOS[i % PHOTOS.length])}" alt="${alt}" loading="lazy" onerror="this.style.display='none'">`;
const favs = new Set(JSON.parse(localStorage.getItem("nv_favs") || "[]"));

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 2600);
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
}));
$("#cityBtn").onclick = () => toast("📍 More cities coming soon — Pune, Bangalore, Dubai");

/* Typing effect */
(function typing() {
  const words = ["Dream Home", "2 BHK Flat", "Sea-View Home", "Investment", "Perfect Address"];
  let w = 0, c = words[0].length, del = true;
  const el = $("#typeWord");
  setInterval(() => {
    const word = words[w];
    el.textContent = word.slice(0, c);
    if (del) { c--; if (c < 0) { del = false; w = (w + 1) % words.length; c = 0; } }
    else { c++; if (c > words[w].length + 8) del = true; }
  }, 90);
})();

/* Counters */
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.target;
    const start = performance.now();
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
const state = { bhk: "", status: "", budget: "", sort: "", q: "" };

function filtered() {
  let list = projects.filter((p) => {
    if (state.bhk) {
      const b = +state.bhk;
      if (b === 4 ? !p.bhk.some((x) => x >= 4) : !p.bhk.includes(b)) return false;
    }
    if (state.status && p.status !== state.status) return false;
    if (state.budget) {
      const [lo, hi] = state.budget.split("-").map(Number);
      if (p.max < lo || p.min > hi) return false;
    }
    if (state.q) {
      const q = state.q.toLowerCase();
      if (![p.name, p.loc, p.dev].some((s) => s.toLowerCase().includes(q))) return false;
    }
    return true;
  });
  if (state.sort === "low") list.sort((a, b) => a.min - b.min);
  if (state.sort === "high") list.sort((a, b) => b.min - a.min);
  return list;
}

function cardHTML(p) {
  const statusCls = p.status === "Ready to Move" ? "green" : p.status === "New Launch" ? "gold" : "navy";
  return `
  <article class="card" data-id="${p.id}">
    <div class="card-img">
      ${imgTag(p.img, p.name)}
      <div class="badges"><span class="badge">${p.tag}</span><span class="badge ${statusCls}">${p.status}</span></div>
      <button class="fav ${favs.has(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Shortlist">${favs.has(p.id) ? "♥" : "♡"}</button>
      <span class="rera">RERA: P5180000${String(p.id).padStart(4, "0")}</span>
    </div>
    <div class="card-body">
      <h3>${p.name}</h3>
      <div class="loc">📍 ${p.loc}, Mumbai</div>
      <div class="dev">by <b>${p.dev}</b></div>
      <div class="config">${p.bhk.map((b) => `<span>${b} BHK</span>`).join("")}</div>
      <div class="card-meta">
        <div>Carpet Area<b>${p.area} sq.ft</b></div>
        <div>Possession<b>${p.poss}</b></div>
      </div>
      <div class="card-foot">
        <div class="price">${cr(p.min)} – ${cr(p.max)}<small>All inclusive*</small></div>
        <button class="btn btn-primary" data-open="${p.id}">View Details</button>
      </div>
    </div>
  </article>`;
}

function renderProjects() {
  const list = filtered();
  $("#projectGrid").innerHTML = list.map(cardHTML).join("");
  $("#emptyState").hidden = list.length > 0;
  const parts = [];
  if (state.q) parts.push(`"${state.q}"`);
  if (state.bhk) parts.push(`${state.bhk}${state.bhk === "4" ? "+" : ""} BHK`);
  if (state.status) parts.push(state.status);
  $("#resultCount").textContent = `${list.length} project${list.length !== 1 ? "s" : ""} found${parts.length ? " · " + parts.join(" · ") : ""}`;
}

function syncControls() {
  $$("#bhkFilter .pill").forEach((b) => b.classList.toggle("active", b.dataset.bhk === state.bhk));
  $("#statusFilter").value = state.status;
  $("#budgetFilter").value = state.budget;
  $("#sortFilter").value = state.sort;
}

function applyAndScroll() {
  syncControls();
  renderProjects();
  $("#projects").scrollIntoView({ behavior: "smooth" });
}

$("#bhkFilter").addEventListener("click", (e) => {
  const b = e.target.closest(".pill");
  if (!b) return;
  state.bhk = b.dataset.bhk;
  syncControls(); renderProjects();
});
$("#statusFilter").onchange = (e) => { state.status = e.target.value; renderProjects(); };
$("#budgetFilter").onchange = (e) => { state.budget = e.target.value; renderProjects(); };
$("#sortFilter").onchange = (e) => { state.sort = e.target.value; renderProjects(); };
$("#clearFilters").onclick = () => {
  Object.keys(state).forEach((k) => (state[k] = ""));
  $("#heroSearch").value = "";
  syncControls(); renderProjects();
};

/* Category shortcuts */
$$(".cat[data-filter-status], .cat[data-filter-budget]").forEach((c) =>
  c.addEventListener("click", (e) => {
    e.preventDefault();
    Object.keys(state).forEach((k) => (state[k] = ""));
    state.status = c.dataset.filterStatus || "";
    state.budget = c.dataset.filterBudget || "";
    applyAndScroll();
  })
);

/* ================= HERO SEARCH ================= */
$("#searchTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#searchTabs button").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  const ph = {
    buy: "Search locality, project or developer e.g. Powai, Thane...",
    rent: "Search flats for rent e.g. 2 BHK in Andheri...",
    projects: "Search new launches e.g. Green Arc Towers...",
    commercial: "Search offices & shops e.g. Lower Parel...",
    plots: "Search plots e.g. Panvel, Karjat...",
  };
  $("#heroSearch").placeholder = ph[b.dataset.tab];
});

const suggestPool = [
  ...new Set(projects.map((p) => p.loc)),
].map((l) => ({ label: l, type: "Locality" }))
  .concat(projects.map((p) => ({ label: p.name, type: "Project" })))
  .concat(developers.map((d) => ({ label: d.name, type: "Developer" })));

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
  $("#heroSearch").value = li.dataset.v;
  $("#suggestions").innerHTML = "";
  doHeroSearch();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-input")) $("#suggestions").innerHTML = "";
});

function doHeroSearch() {
  state.q = $("#heroSearch").value.trim();
  state.bhk = $("#heroBhk").value;
  state.budget = $("#heroBudget").value;
  state.status = "";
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
    localStorage.setItem("nv_favs", JSON.stringify([...favs]));
    $$(`[data-fav="${id}"]`).forEach((f) => { f.classList.toggle("on", favs.has(id)); f.textContent = favs.has(id) ? "♥" : "♡"; });
    toast(favs.has(id) ? "❤️ Added to shortlist" : "Removed from shortlist");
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

function openProject(id) {
  const p = projects.find((x) => x.id === id);
  const amen = ["Swimming Pool", "Clubhouse", "Gymnasium", "Kids Play Area", "24x7 Security", "Jogging Track", "Power Backup", "EV Charging"];
  openModal(`
    <div class="m-hero">${imgTag(p.img, p.name)}</div>
    <div class="m-body">
      <div>
        <span class="badge">${p.tag}</span>
        <h2>${p.name}</h2>
        <div class="muted">📍 ${p.loc}, Mumbai · by ${p.dev}</div>
        <div class="m-specs">
          <div>Price Range<b>${cr(p.min)} – ${cr(p.max)}</b></div>
          <div>Configuration<b>${p.bhk.map((b) => b + " BHK").join(", ")}</b></div>
          <div>Carpet Area<b>${p.area} sq.ft</b></div>
          <div>Possession<b>${p.poss}</b></div>
          <div>Status<b>${p.status}</b></div>
          <div>RERA No.<b>P5180000${String(p.id).padStart(4, "0")}</b></div>
        </div>
        <h4>Amenities</h4>
        <div class="amen">${amen.map((a) => `<span>✔ ${a}</span>`).join("")}</div>
      </div>
      <form class="m-form" onsubmit="event.preventDefault(); closeModal(); toast('✅ Site visit request received! We will call you shortly.');">
        <h4>Book a Free Site Visit</h4>
        <input placeholder="Your Name" required />
        <input placeholder="Mobile Number" type="tel" pattern="[0-9]{10}" title="10 digit mobile number" required />
        <input type="date" required />
        <button class="btn btn-primary btn-block">Schedule Visit</button>
        <button type="button" class="btn btn-outline btn-block" onclick="toast('📄 Brochure sent to your WhatsApp (demo)')">Download Brochure</button>
      </form>
    </div>`);
}

$("#loginBtn").onclick = () =>
  openModal(`
  <div class="login-box">
    <div class="logo" style="justify-content:center"><span class="logo-mark"><img src="logo.svg" alt="Koknat Me logo"></span><span class="logo-text">KOKNAT <b>ME</b><small>Real Estate &amp; Plots</small></span></div>
    <h3 style="margin-top:16px">Login / Sign up</h3>
    <p class="muted">Save shortlists and get price alerts</p>
    <input type="tel" placeholder="Enter mobile number" />
    <button class="btn btn-primary btn-block" onclick="closeModal(); toast('🔐 OTP sent (demo)')">Continue with OTP</button>
  </div>`);

/* ================= FEATURED SLIDER ================= */
$("#featuredTrack").innerHTML = projects
  .filter((p) => p.exclusive)
  .map((p) => `
  <div class="feat" data-open="${p.id}">
    ${imgTag(p.img, p.name)}
    <span class="badge">★ Exclusive</span>
    <div class="feat-info">
      <h3>${p.name}</h3>
      <div>📍 ${p.loc} · ${p.bhk.map((b) => b + " BHK").join(", ")}</div>
      <div class="price">${cr(p.min)} onwards</div>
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

/* ================= LOCALITIES & DEVELOPERS ================= */
$("#localityGrid").innerHTML = localities.map((l) => `
  <div class="loc-card reveal" data-loc="${l.name}">
    ${imgTag(l.img, l.name)}
    <div class="info">
      <h4>${l.name}</h4>
      <div class="row"><span>₹${l.psf}/sq.ft</span><span class="up">▲ ${l.growth}%</span></div>
      <div class="row"><span>${l.count} New Projects</span><span>Explore →</span></div>
    </div>
  </div>`).join("");
$$(".loc-card").forEach((c) => c.addEventListener("click", () => {
  $("#heroSearch").value = c.dataset.loc;
  doHeroSearch();
}));

$("#devGrid").innerHTML = developers.map((d) => `
  <div class="dev-card reveal" data-dev="${d.name}">
    <div class="dev-logo" style="background:${d.c}">${d.name.split(" ").map((w) => w[0]).join("")}</div>
    <h5>${d.name}</h5>
    <span>${d.n} Projects</span>
  </div>`).join("");
$$(".dev-card").forEach((c) => c.addEventListener("click", () => {
  $("#heroSearch").value = c.dataset.dev;
  doHeroSearch();
}));

/* ================= PRICE TRENDS ================= */
function renderChart(year) {
  const data = trends[year];
  const max = 65;
  $("#chart").innerHTML = data.map((v, i) => `
    <div class="bar">
      <span class="val">₹${v}K</span>
      <div class="fill" style="height:0"></div>
      <span class="lbl">${localities[i].name.replace(" West", " W").replace(" East", " E")}</span>
    </div>`).join("");
  requestAnimationFrame(() => {
    $$("#chart .fill").forEach((f, i) => (f.style.height = (data[i] / max) * 78 + "%"));
  });
  const avg = data.reduce((a, b) => a + b, 0) / data.length;
  const prev = trends[year - 1];
  const yoy = prev ? ((avg / (prev.reduce((a, b) => a + b, 0) / prev.length)) - 1) * 100 : 5.8;
  $("#avgPrice").textContent = `₹${(avg * 1000).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
  $("#yoy").textContent = `▲ ${yoy.toFixed(1)}%`;
}
$("#trendTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#trendTabs button").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  renderChart(+b.dataset.year);
});

/* ================= TOOLS ================= */
$("#toolTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#toolTabs button").forEach((x) => x.classList.remove("active"));
  $$(".tool-panel").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  $("#tool-" + b.dataset.tool).classList.add("active");
});

function calcEMI() {
  const P = +$("#loan").value, r = +$("#rate").value / 1200, n = +$("#tenure").value * 12;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n, interest = total - P;
  $("#loanVal").textContent = inr(P);
  $("#rateVal").textContent = $("#rate").value + "%";
  $("#tenureVal").textContent = $("#tenure").value + " years";
  $("#emiVal").textContent = inr(emi);
  $("#prinVal").textContent = inr(P);
  $("#intVal").textContent = inr(interest);
  $("#totVal").textContent = inr(total);
  const pct = (P / total) * 100;
  $("#donut").style.background = `conic-gradient(var(--navy) 0 ${pct}%, var(--primary) ${pct}% 100%)`;
}
["loan", "rate", "tenure"].forEach((id) => $("#" + id).addEventListener("input", calcEMI));

function calcStamp() {
  const v = +$("#propVal").value || 0;
  const rate = $("#buyer").value === "f" ? 0.05 : 0.06;
  const sd = v * rate, reg = v > 3000000 ? 30000 : v * 0.01;
  $("#sdVal").textContent = inr(sd) + ` (${rate * 100}%)`;
  $("#regVal").textContent = inr(reg);
  $("#sdTot").textContent = inr(sd + reg);
}
["propVal", "buyer"].forEach((id) => $("#" + id).addEventListener("input", calcStamp));

function calcUnit() {
  const v = +$("#unitIn").value || 0;
  const out = (v * +$("#unitFrom").value) / +$("#unitTo").value;
  const toName = $("#unitTo").selectedOptions[0].text;
  $("#unitOut").textContent = `${out.toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${toName}`;
}
["unitIn", "unitFrom", "unitTo"].forEach((id) => $("#" + id).addEventListener("input", calcUnit));

/* ================= TESTIMONIALS ================= */
$("#testiTrack").innerHTML = testimonials.map((t) => `
  <div class="testi">
    <div class="stars">★★★★★</div>
    <p>“${t.q}”</p>
    <div class="who"><div class="avatar" style="background:${t.c}">${t.n[0]}</div><div><b>${t.n}</b><span>${t.r}</span></div></div>
  </div>`).join("");
$("#testiDots").innerHTML = testimonials.map((_, i) => `<button data-i="${i}" class="${i ? "" : "active"}"></button>`).join("");
let tIdx = 0;
function goTesti(i) {
  tIdx = i;
  $("#testiTrack").style.transform = `translateX(-${i * 100}%)`;
  $$("#testiDots button").forEach((d, j) => d.classList.toggle("active", j === i));
}
$("#testiDots").addEventListener("click", (e) => e.target.dataset.i && goTesti(+e.target.dataset.i));
setInterval(() => goTesti((tIdx + 1) % testimonials.length), 5000);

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
  toast("✅ Thanks! Our property expert will call you within 30 minutes.");
});

/* ================= REVEAL ON SCROLL ================= */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); } });
}, { threshold: 0.12 });
$$(".reveal, .why, .section-head").forEach((el) => { el.classList.add("reveal"); revealObs.observe(el); });

/* ================= INIT ================= */
renderProjects();
renderChart(2026);
calcEMI();
calcStamp();
calcUnit();
