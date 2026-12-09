import { $, $$, esc, icon, money, api, toast, loadSite, initHeader, openBooking, wireLeadForm, cardHTML, enhanceCards, magnetic, initReveals, initPropertyTransitions, reducedMotion, TYPE } from "./common.js";

/* ---------------- static content ---------------- */
const IMG = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
const destinations = [
  { name: "Alibag", mr: "अलिबाग", district: "Raigad", known: "Weekend homes, Mandwa ferry, Kolaba fort", rate: "₹6.5 L", time: "~2 hr", img: "photo-1613977257363-707ba9348227" },
  { name: "Kashid", mr: "काशीद", district: "Raigad", known: "White-sand beach and casuarina groves", rate: "₹4.2 L", time: "~3 hr", img: "photo-1510414842594-a61c69b5ae57" },
  { name: "Murud", mr: "मुरुड", district: "Raigad", known: "Murud-Janjira sea fort", rate: "₹2.8 L", time: "~3.5 hr", img: "photo-1473116763249-2faaef81ccda" },
  { name: "Shrivardhan", mr: "श्रीवर्धन", district: "Raigad", known: "Peshwa town, Harihareshwar temple", rate: "₹2.4 L", time: "~4 hr", img: "photo-1596178065887-1198b6148b2b" },
  { name: "Diveagar", mr: "दिवेआगर", district: "Raigad", known: "Supari baghs and quiet beaches", rate: "₹2.2 L", time: "~4 hr", img: "photo-1468413253725-0d5181091126" },
  { name: "Dapoli", mr: "दापोली", district: "Ratnagiri", known: "Cool hill air by the sea, Ladghar beach", rate: "₹2.6 L", time: "~5 hr", img: "photo-1499793983690-e29da59ef1c2" },
  { name: "Guhagar", mr: "गुहागर", district: "Ratnagiri", known: "Long clean beach, Vyadeshwar temple", rate: "₹1.8 L", time: "~6 hr", img: "photo-1506953823976-52e1fdc0149a" },
  { name: "Ganpatipule", mr: "गणपतीपुळे", district: "Ratnagiri", known: "Swayambhu Ganpati temple on the beach", rate: "₹2.0 L", time: "~7 hr", img: "photo-1512343879784-a960bf40e7f2" },
  { name: "Ratnagiri", mr: "रत्नागिरी", district: "Ratnagiri", known: "District town with Bhatye beach and Thibaw palace", rate: "₹2.3 L", time: "~7 hr", img: "photo-1507525428034-b723cf961d3e" },
  { name: "Devgad", mr: "देवगड", district: "Sindhudurg", known: "Open farm land, a quiet harbour and a windmill coast", rate: "₹1.4 L", time: "~9 hr", img: "photo-1500382017468-9049fed747ef" },
  { name: "Malvan", mr: "मालवण", district: "Sindhudurg", known: "Sindhudurg fort, Tarkarli scuba, Malvani food", rate: "₹2.4 L", time: "~9.5 hr", img: "photo-1566073771259-6a8506099945" },
  { name: "Vengurla", mr: "वेंगुर्ला", district: "Sindhudurg", known: "Lighthouse, Sagareshwar beach and green farm land", rate: "₹1.6 L", time: "~10 hr", img: "photo-1559827260-dc66d52bef19" },
];
const marquee = [["wave", "Sea-view plots"], ["doc", "7/12 verified"], ["kaularu", "Bungalow plots"], ["palm", "Farm land"], ["shield", "Clear titles"], ["pin", "Alibag"], ["pin", "Dapoli"], ["pin", "Malvan"], ["fort", "Fort-view land"], ["train", "Near Konkan Railway"], ["hodi", "Homestay land"], ["laterite", "Laal maati, strong foundations"]];
const testimonials = [
  { q: "My aaji grew up in a village near Dapoli. Last summer we bought a kaularu house there, and now she spends every monsoon back home.", n: "Sneha D.", r: "Thane → Dapoli", c: "#c8532e" },
  { q: "The plot came with a clear 7/12, NA order and CRZ check. They handled the mojni and ferfar while I was in Pune.", n: "Rohan S.", r: "Pune → Guhagar", c: "#0e4d34" },
  { q: "We came for a site visit and stayed for the Malvani fish thali. Now we own a 10-guntha NA plot in Devgad with a view of the sea.", n: "The Parab family", r: "Dubai → Devgad", c: "#1f7a7a" },
  { q: "Ferry from Gateway, a short drive, and we're at our Alibag plot. Our kids now ask to go to 'the gaon' every weekend.", n: "Amit & Pooja K.", r: "Mumbai → Alibag", c: "#6b2142" },
];
const faqs = [
  ["Can I buy land in the Konkan if I am not a farmer?", "Anyone can buy an NA (non-agricultural) plot. Agricultural land in Maharashtra is generally reserved for agriculturists, so we check your eligibility and suggest NA or converted plots where needed."],
  ["What is CRZ and why does it matter on the coast?", "CRZ (Coastal Regulation Zone) rules limit how close to the high-tide line you can build. We check the CRZ status of every coastal plot before listing it."],
  ["What is a 7/12 utara?", "It is the land record extract from the revenue department showing the owner, area and land use. We verify it along with the 8A, ferfar entries and a 30-year title search."],
  ["Who looks after my land when I'm in Mumbai or abroad?", "We arrange local caretakers, fencing, plot upkeep and homestay management with trusted people from the same village."],
  ["When is the best time for a site visit?", "October to May is easiest for travel. The monsoon (June to September) is when the Konkan is greenest, though some village roads are slower then."],
  ["Do you charge any booking amount online?", "No. We never ask for money online. You pay only after visiting the land and checking the papers with your own lawyer if you wish."],
];

/* ---------------- loader & hero ---------------- */
const loader = $("#loader");
const seen = sessionStorage.getItem("km_seen");
function hideLoader() {
  if (!loader || loader.classList.contains("done")) return;
  loader.classList.add("done");
  setTimeout(() => loader.remove(), 1000);
  heroIntro();
}
if (seen || reducedMotion) { loader?.remove(); } else { sessionStorage.setItem("km_seen", "1"); setTimeout(hideLoader, 1400); }

let introDone = false;
function heroIntro() {
  if (introDone) return;
  introDone = true;
  if (!window.gsap || reducedMotion) return;
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.from("#heroTitle .split-line > span", { yPercent: 110, duration: 1.1, stagger: 0.1 })
    .from(".hero-kicker, .tagline", { y: 20, opacity: 0, duration: 0.7, stagger: 0.08 }, "-=0.8")
    .from(".hero-sub", { y: 24, opacity: 0, duration: 0.8 }, "-=0.6")
    .from(".search-card", { y: 40, opacity: 0, duration: 0.9, ease: "power3.out" }, "-=0.55")
    .from(".hero-stats > div", { y: 20, opacity: 0, duration: 0.6, stagger: 0.08 }, "-=0.5");
  $$(".counter").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, { v: +el.dataset.target, duration: 1.8, delay: 0.9, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("en-IN")) });
  });
}

const canvas = $("#sea");
if (canvas && !reducedMotion) {
  import("./hero3d.js")
    .then(({ startHero }) => startHero(canvas, { onReady: () => canvas.classList.add("ready") }))
    .catch((e) => console.warn("3D hero unavailable:", e));
}

/* ---------------- marquee ---------------- */
const mq = marquee.map(([i, t]) => `<span>${icon(i)} ${t}</span>`).join("");
$("#marquee").innerHTML = mq + mq;

/* ---------------- listings ---------------- */
let all = [];
const state = { type: "", district: "", budget: "", sort: "", q: "" };

function filtered() {
  let list = all.filter((p) => {
    if (state.type && p.type !== state.type) return false;
    if (state.district && p.district !== state.district) return false;
    if (state.budget) {
      const [lo, hi] = state.budget.split("-");
      if (p.price < +lo || (hi && p.price > +hi)) return false;
    }
    if (state.q) {
      const q = state.q.toLowerCase();
      if (![p.title, p.place, p.district, p.type, ...(p.tags || [])].some((s) => s.toLowerCase().includes(q))) return false;
    }
    return true;
  });
  if (state.sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

function renderList() {
  const list = filtered();
  const grid = $("#projectGrid");
  grid.innerHTML = list.map(cardHTML).join("");
  $("#emptyState").hidden = list.length > 0;
  const bits = [state.q && `"${state.q}"`, state.type && TYPE[state.type]?.label, state.district].filter(Boolean);
  $("#resultCount").textContent = `${list.length} propert${list.length === 1 ? "y" : "ies"}${bits.length ? " · " + bits.join(" · ") : " across the Konkan"}`;
  enhanceCards(grid);
  if (window.gsap && !reducedMotion) gsap.from(grid.children, { y: 30, opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out", clearProps: "opacity,transform" });
  window.ScrollTrigger?.refresh();
}

function sync() {
  $$("#typeFilter .pill").forEach((b) => b.classList.toggle("active", b.dataset.type === state.type));
  $$("#searchTabs button").forEach((b) => b.classList.toggle("active", b.dataset.type === state.type));
  $("#districtFilter").value = state.district;
  $("#budgetFilter").value = state.budget;
  $("#sortFilter").value = state.sort;
}
const reset = () => Object.keys(state).forEach((k) => (state[k] = ""));
function goList() { sync(); renderList(); $("#properties").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }); }

$("#typeFilter").addEventListener("click", (e) => { const b = e.target.closest(".pill"); if (b) { state.type = b.dataset.type; sync(); renderList(); } });
$("#districtFilter").onchange = (e) => { state.district = e.target.value; renderList(); };
$("#budgetFilter").onchange = (e) => { state.budget = e.target.value; renderList(); };
$("#sortFilter").onchange = (e) => { state.sort = e.target.value; renderList(); };
$("#clearFilters").onclick = () => { reset(); $("#heroSearch").value = ""; sync(); renderList(); };

$$(".cat").forEach((c) => c.addEventListener("click", (e) => {
  if (c.dataset.tool) { openTool(c.dataset.tool); return; }
  e.preventDefault(); reset(); state.type = c.dataset.type; goList();
}));
$$("[data-type-link]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); reset(); state.type = a.dataset.typeLink; goList(); }));
$$(".footer-links [data-q]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); reset(); state.q = a.dataset.q; $("#heroSearch").value = a.dataset.q; goList(); }));

/* hero search with keyboard-friendly suggestions */
$("#searchTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  state.type = b.dataset.type;
  $$("#searchTabs button").forEach((x) => x.classList.toggle("active", x === b));
});
const input = $("#heroSearch"), sugg = $("#suggestions");
let suggIdx = -1;
function suggest() {
  const q = input.value.trim().toLowerCase();
  if (!q) { sugg.innerHTML = ""; input.setAttribute("aria-expanded", "false"); return; }
  const pool = destinations.map((d) => ({ label: d.name, sub: d.district, kind: "place" })).concat(all.map((p) => ({ label: p.title, sub: p.place, kind: "property", slug: p.slug })));
  const hits = pool.filter((s) => s.label.toLowerCase().includes(q)).slice(0, 7);
  suggIdx = -1;
  sugg.innerHTML = hits.map((h, i) => `<li role="option" id="sg${i}" data-label="${esc(h.label)}" ${h.slug ? `data-slug="${esc(h.slug)}"` : ""}>${esc(h.label)}<small>${esc(h.sub)}</small></li>`).join("");
  input.setAttribute("aria-expanded", String(hits.length > 0));
}
input.addEventListener("input", suggest);
input.addEventListener("keydown", (e) => {
  const items = $$("li", sugg);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (!items.length) return;
    suggIdx = (suggIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items.forEach((li, i) => li.classList.toggle("active", i === suggIdx));
    input.setAttribute("aria-activedescendant", items[suggIdx].id);
  } else if (e.key === "Enter") {
    e.preventDefault();
    if (suggIdx >= 0 && items[suggIdx]) pick(items[suggIdx]); else heroSearch();
  } else if (e.key === "Escape") sugg.innerHTML = "";
});
function pick(li) {
  if (li.dataset.slug) { location.href = `/property/${li.dataset.slug}`; return; }
  input.value = li.dataset.label; heroSearch();
}
sugg.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) pick(li); });
document.addEventListener("click", (e) => { if (!e.target.closest(".search-input")) sugg.innerHTML = ""; });
function heroSearch() {
  const type = state.type; reset(); state.type = type;
  state.q = input.value.trim(); state.district = $("#heroDistrict").value; state.budget = $("#heroBudget").value;
  sugg.innerHTML = "";
  goList();
}
$("#heroSearchBtn").onclick = heroSearch;
$$(".search-extras .chip").forEach((c) => c.addEventListener("click", () => { input.value = c.dataset.loc; heroSearch(); }));

/* featured slider */
function renderFeatured() {
  const list = all.filter((p) => p.featured && p.status !== "sold");
  const items = (list.length ? list : all).slice(0, 8);
  $("#featuredTrack").innerHTML = items.map((p) => `
    <a class="feat clip-reveal" href="/property/${esc(p.slug)}">
      ${p.images?.[0] ? `<img src="${esc(p.images[0].src)}" alt="${esc(p.title)}" loading="lazy" decoding="async">` : ""}
      <span class="badge gold">${icon(TYPE[p.type]?.icon || "wave")} ${esc(p.place)}</span>
      <div class="feat-info"><h3>${esc(p.title)}</h3><div class="story">${esc(p.story)}</div><div class="price">${money(p.price)} · ${esc(p.size)}</div></div>
    </a>`).join("");
  const track = $("#featuredTrack");
  const step = () => (track.querySelector(".feat")?.offsetWidth || 300) + 24;
  $("#featNext").onclick = () => track.scrollBy({ left: step() });
  $("#featPrev").onclick = () => track.scrollBy({ left: -step() });
  if (!reducedMotion) {
    setInterval(() => {
      if (track.matches(":hover") || document.hidden) return;
      const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
      end ? track.scrollTo({ left: 0 }) : track.scrollBy({ left: step() });
    }, 5000);
  }
}

async function loadProperties() {
  try {
    all = await api("/api/properties");
  } catch (e) {
    $("#projectGrid").innerHTML = "";
    $("#resultCount").textContent = "Could not load properties right now. Please refresh, or WhatsApp us.";
    $("#featuredTrack").innerHTML = "";
    toast(e.message, true);
    return;
  }
  renderFeatured();
  renderList();
  initReveals();
}

/* ---------------- destinations ---------------- */
function renderDestinations(d = "") {
  const counts = all.reduce((m, p) => ((m[p.place] = (m[p.place] || 0) + 1), m), {});
  $("#localityGrid").innerHTML = destinations.filter((x) => !d || x.district === d).map((l) => `
    <button class="loc-card clip-reveal" data-loc="${l.name}" aria-label="Show properties in ${l.name}">
      <img src="${IMG(l.img, 700)}" alt="" loading="lazy" decoding="async">
      <span class="badge ${l.district.toLowerCase()}">${l.district}</span>
      <div class="info">
        <h4>${l.name}<span class="mr">${l.mr}</span></h4>
        <div class="known">${l.known}</div>
        <div class="row"><span><b style="color:#ffcf7a">${l.rate}</b>/guntha</span><span>${icon("car")} ${l.time} from Mumbai</span></div>
        ${counts[l.name] ? `<div class="row" style="margin-top:6px"><span>${icon("pin")} ${counts[l.name]} listing${counts[l.name] > 1 ? "s" : ""}</span></div>` : ""}
      </div>
    </button>`).join("");
  initReveals();
}
$("#localityGrid").addEventListener("click", (e) => { const c = e.target.closest(".loc-card"); if (c) { reset(); state.q = c.dataset.loc; input.value = c.dataset.loc; goList(); } });
$("#districtTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("#districtTabs button").forEach((x) => x.classList.toggle("active", x === b)); renderDestinations(b.dataset.d); });

/* ---------------- journey: pinned horizontal scroll on desktop ---------------- */
function initJourney() {
  if (!window.gsap || !window.ScrollTrigger || reducedMotion) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 900px)", () => {
    const track = $("#journeyTrack");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + innerWidth * 0.08);
    gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: "#journey", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
  });
  mm.add("(max-width: 899px)", () => { $("#journeyTrack").style.cssText = "overflow-x:auto;width:auto;scroll-snap-type:x mandatory"; });
  // gentle parallax on the laterite section icons
  gsap.utils.toArray(".why .w-ico").forEach((el, i) => gsap.to(el, { yPercent: -18 - (i % 3) * 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }));
}

/* ---------------- tools ---------------- */
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
function openTool(name) {
  $$("#toolTabs button").forEach((x) => { const on = x.dataset.tool === name; x.classList.toggle("active", on); x.setAttribute("aria-selected", String(on)); });
  $$(".tool-panel").forEach((x) => x.classList.toggle("active", x.id === "tool-" + name));
}
$("#toolTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) openTool(b.dataset.tool); });

function tween(el, value) {
  if (!window.gsap || reducedMotion) { el.textContent = inr(value); return; }
  const o = { v: el._v || 0 };
  gsap.to(o, { v: value, duration: 0.5, ease: "power2.out", onUpdate: () => (el.textContent = inr(o.v)) });
  el._v = value;
}
function calcCost() {
  const g = +$("#guntha").value, rate = +$("#rateG").value, stamp = +$("#stamp").value, legal = +$("#legal").value;
  const land = g * rate * 100000;
  const duty = (land * stamp) / 100;
  const reg = Math.min(land * 0.01, 30000);
  $("#gunthaVal").textContent = `${g} guntha`;
  $("#rateGVal").textContent = `₹${rate.toFixed(1)} L`;
  $("#stampVal").textContent = `${stamp}%`;
  $("#legalVal").textContent = inr(legal);
  $("#landVal").textContent = inr(land);
  $("#stampAmt").textContent = inr(duty);
  $("#regAmt").textContent = inr(reg);
  $("#legalAmt").textContent = inr(legal);
  $("#sqftVal").textContent = `${(g * 1089).toLocaleString("en-IN")} sq.ft`;
  tween($("#totalCost"), land + duty + reg + legal);
}
function calcUnit() {
  const v = Math.max(0, +$("#unitIn").value || 0);
  const out = (v * +$("#unitFrom").value) / +$("#unitTo").value;
  $("#unitOut").textContent = `${out.toLocaleString("en-IN", { maximumFractionDigits: 3 })} ${$("#unitTo").selectedOptions[0].text}`;
}
function calcEMI() {
  const P = +$("#loan").value, r = +$("#rate").value / 1200, n = +$("#tenure").value * 12;
  const emi = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  $("#loanVal").textContent = inr(P); $("#rateVal").textContent = $("#rate").value + "%"; $("#tenureVal").textContent = $("#tenure").value + " years";
  tween($("#emiVal"), emi); $("#prinVal").textContent = inr(P); $("#intVal").textContent = inr(emi * n - P); $("#totVal").textContent = inr(emi * n);
}
["guntha", "rateG", "stamp", "legal"].forEach((id) => $("#" + id).addEventListener("input", calcCost));
["unitIn", "unitFrom", "unitTo"].forEach((id) => $("#" + id).addEventListener("input", calcUnit));
["loan", "rate", "tenure"].forEach((id) => $("#" + id).addEventListener("input", calcEMI));

/* ---------------- testimonials ---------------- */
$("#testiTrack").innerHTML = testimonials.map((t) => `
  <div class="testi"><div class="q">“</div><p>${esc(t.q)}</p>
  <div class="who"><div class="avatar" style="background:${t.c}">${esc(t.n.replace("The ", "")[0])}</div><div><b>${esc(t.n)}</b><span>${esc(t.r)}</span></div></div></div>`).join("");
$("#testiDots").innerHTML = testimonials.map((_, i) => `<button class="${i ? "" : "active"}" data-i="${i}" aria-label="Story ${i + 1}"></button>`).join("");
let ti = 0;
const goT = (i) => { ti = i; $("#testiTrack").style.transform = `translateX(-${i * 100}%)`; $$("#testiDots button").forEach((d, j) => d.classList.toggle("active", j === i)); };
$("#testiDots").addEventListener("click", (e) => { if (e.target.dataset.i) goT(+e.target.dataset.i); });
if (!reducedMotion) setInterval(() => !document.hidden && goT((ti + 1) % testimonials.length), 6500);

/* ---------------- FAQ ---------------- */
$("#faq").innerHTML = faqs.map(([q, a], i) => `
  <div class="faq-item reveal-up"><button class="faq-q" aria-expanded="false" aria-controls="fa${i}">${esc(q)}</button>
  <div class="faq-a" id="fa${i}" role="region"><div><p>${esc(a)}</p></div></div></div>`).join("");
$("#faq").addEventListener("click", (e) => {
  const q = e.target.closest(".faq-q"); if (!q) return;
  const item = q.parentElement, open = !item.classList.contains("open");
  $$(".faq-item").forEach((i) => { i.classList.remove("open"); $(".faq-q", i).setAttribute("aria-expanded", "false"); });
  if (open) { item.classList.add("open"); q.setAttribute("aria-expanded", "true"); }
});

/* ---------------- boot ---------------- */
$("#year").textContent = new Date().getFullYear();
document.addEventListener("click", (e) => { if (e.target.closest("[data-book]")) openBooking(); });
initHeader();
initPropertyTransitions();
wireLeadForm($("#leadForm"));
calcCost(); calcUnit(); calcEMI();
renderDestinations();
loadSite();
loadProperties().then(() => renderDestinations($("#districtTabs .active")?.dataset.d || ""));

function whenGsap(fn) { if (window.gsap) fn(); else addEventListener("load", fn, { once: true }); }
whenGsap(() => {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  initReveals();
  initJourney();
  magnetic();
  if (!loader || !document.body.contains(loader)) heroIntro();
});
