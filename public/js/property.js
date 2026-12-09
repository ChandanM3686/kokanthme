import { $, $$, esc, icon, money, api, loadSite, initHeader, openBooking, openBrochure, cardHTML, enhanceCards, initReveals, initPropertyTransitions, favs, wireWhatsApp, reducedMotion, TYPE } from "./common.js";

const PAPERS = [
  ["7/12", "7/12 utara"], ["8A", "8A extract"], ["Ferfar", "Ferfar (mutation)"], ["NA", "NA order"],
  ["CRZ", "CRZ status"], ["Mojni", "Mojni (survey)"], ["Title", "30-year title search"],
];

const { property: p, site } = JSON.parse($("#km-data").dataset.json);
const t = TYPE[p.type] || TYPE.Plot;
const pageUrl = location.origin + location.pathname;
const statusBadge = p.status === "sold" ? `<span class="badge sold">Sold</span>` : p.status === "booked" ? `<span class="badge booked">Booked: visits on request</span>` : `<span class="badge" style="background:var(--ok)">Available</span>`;

function mapEmbed(url) {
  if (!url) return "";
  // Accept a Google Maps share link; embed by searching its place text, else link out.
  try {
    const u = new URL(url);
    if (/google\.[^/]+\/maps\/embed/.test(u.href)) return `<iframe class="map-frame" src="${esc(u.href)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe>`;
  } catch { return ""; }
  return `<a class="btn btn-outline" href="${esc(url)}" target="_blank" rel="noopener">${icon("pin")} Open location in Google Maps</a>`;
}

const imgs = p.images || [];
const galleryCls = imgs.length <= 1 ? "n1" : imgs.length === 2 ? "n2" : "";
const facts = [
  ["area", "Area", p.size],
  [t.icon, "Type", t.label],
  ["pin", "Nearby", p.near],
  ["drop", "Water", p.water],
  ["road", "Road access", p.road],
  ["bolt", "Electricity", p.power],
].filter((f) => f[2]);

$("#pd").innerHTML = `
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#properties">${esc(p.district)}</a> / <span>${esc(p.place)}</span></nav>
  <div class="pd-head reveal-up">
    <div>
      <span class="eyebrow">${icon(t.icon)} ${t.label} · ${esc(p.district)}</span>
      <h1>${esc(p.title)}</h1>
      <div class="loc">${icon("pin")} ${esc(p.place)}, ${esc(p.district)} district${p.near ? ` · ${esc(p.near)}` : ""}</div>
    </div>
    <div class="pd-head-actions">
      <button class="round-btn ${favs.has(p.id) ? "on" : ""}" data-fav="${esc(p.id)}" aria-label="Save to shortlist" aria-pressed="${favs.has(p.id)}">${icon("heart")}</button>
      <button class="round-btn" id="shareBtn" aria-label="Share">${icon("arrow")}</button>
    </div>
  </div>
  ${imgs.length ? `<div class="gallery ${galleryCls} clip-reveal">
    ${imgs.slice(0, 5).map((im, i) => `<button data-photo="${i}" aria-label="Open photo ${i + 1}"><img src="${esc(i === 0 ? im.src : im.thumb || im.src)}" alt="${esc(p.title)} photo ${i + 1}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></button>`).join("")}
    ${imgs.length > 1 ? `<span class="all-photos" data-photo="0" role="button" tabindex="0">${icon("area")} ${imgs.length} photos</span>` : ""}
  </div>` : ""}
  <div class="pd-layout">
    <div>
      ${p.story ? `<div class="pd-block reveal-up"><p class="pd-story">“${esc(p.story)}”</p></div>` : ""}
      <div class="pd-block reveal-up"><h2>Key facts</h2><div class="facts">${facts.map(([ic, k, v]) => `<div class="fact">${icon(ic)}<div><small>${k}</small><b>${esc(v)}</b></div></div>`).join("")}</div></div>
      ${p.description ? `<div class="pd-block reveal-up"><h2>About this ${t.label.toLowerCase()}</h2><p class="pd-desc">${esc(p.description)}</p></div>` : ""}
      <div class="pd-block reveal-up"><h2>Papers checked</h2>
        <div class="paper-list">${PAPERS.map(([k, label]) => { const yes = (p.papers || []).includes(k); return `<div class="${yes ? "yes" : "no"}">${icon(yes ? "check" : "doc")} ${label}${yes ? "" : " <small>(on request)</small>"}</div>`; }).join("")}</div>
        <p class="muted small" style="margin-top:12px">Ask us for copies on WhatsApp. We encourage you to have your own lawyer review them too.</p>
      </div>
      ${(p.tags?.length || p.amenities?.length) ? `<div class="pd-block reveal-up"><h2>What you get</h2><div class="amen">${[...(p.tags || []), ...(p.amenities || [])].map((a) => `<span>${icon("check")} ${esc(a)}</span>`).join("")}</div></div>` : ""}
      ${p.mapUrl ? `<div class="pd-block reveal-up"><h2>Location</h2>${mapEmbed(p.mapUrl)}</div>` : ""}
    </div>
    <aside class="rail reveal-up" aria-label="Price and booking">
      <div class="price">${money(p.price)}</div>
      <div class="status">${statusBadge}</div>
      <div class="rail-meta"><div>Area<b>${esc(p.size)}</b></div><div>Papers<b>${(p.papers || []).length} of 7 checked</b></div></div>
      <div class="btns">
        <button class="btn btn-primary btn-block" data-book data-magnetic>${icon("calendar")} Book a free site visit</button>
        <a class="btn btn-wa btn-block" data-wa="" id="railWa">${icon("whatsapp")} Ask on WhatsApp</a>
        ${p.hasBrochure ? `<button class="btn btn-outline btn-block" id="brochureBtn">${icon("download")} Download brochure</button>` : ""}
        <a class="btn btn-ghost btn-block" data-phone href="#" data-phone-wrap>${icon("phone")} <span>Call us</span></a>
      </div>
      <div class="trust">${icon("shield")}<span>No payment is ever asked online. Visit the land, check the papers, then decide.</span></div>
    </aside>
  </div>`;

/* WhatsApp: message includes the property name and link */
const waMsg = `Namaskar Koknat Me! I'm interested in "${p.title}" in ${p.place} (${money(p.price)}). ${pageUrl}`;
["#railWa", "#floatWa", "#barWa", "#headWa"].forEach((s) => { const el = $(s); if (el) el.dataset.wa = waMsg; });

/* gallery lightbox */
const lb = $("#lightbox");
let cur = 0;
const show = (i) => { cur = (i + imgs.length) % imgs.length; $("img", lb).src = imgs[cur].src; $("img", lb).alt = `${p.title} photo ${cur + 1}`; $(".lb-count", lb).textContent = `${cur + 1} / ${imgs.length}`; };
const openLb = (i) => { show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; $(".lb-close", lb).focus(); };
const closeLb = () => { lb.classList.remove("open"); document.body.style.overflow = ""; };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-photo]"); if (b && imgs.length) openLb(+b.dataset.photo); });
$(".lb-close", lb).onclick = closeLb;
$(".lb-prev", lb).onclick = () => show(cur - 1);
$(".lb-next", lb).onclick = () => show(cur + 1);
lb.addEventListener("click", (e) => e.target === lb && closeLb());
document.addEventListener("keydown", (e) => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowLeft") show(cur - 1);
  if (e.key === "ArrowRight") show(cur + 1);
});
let sx = 0;
lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); });

/* actions */
document.addEventListener("click", (e) => { if (e.target.closest("[data-book]")) openBooking(p); });
$("#brochureBtn")?.addEventListener("click", () => openBrochure(p));
$("#shareBtn").addEventListener("click", async () => {
  const data = { title: p.title, text: `${p.title}, ${p.place} · ${money(p.price)}`, url: pageUrl };
  if (navigator.share) { try { await navigator.share(data); } catch { /* cancelled */ } }
  else window.open(`https://wa.me/?text=${encodeURIComponent(`${data.text} ${pageUrl}`)}`, "_blank", "noopener"); // share with any contact
});

/* similar properties */
api("/api/properties").then((list) => {
  const sim = list.filter((x) => x.id !== p.id).sort((a, b) => (b.district === p.district) - (a.district === p.district) || (b.type === p.type) - (a.type === p.type)).slice(0, 3);
  if (!sim.length) return;
  $("#similar").innerHTML = sim.map(cardHTML).join("");
  $("#similarWrap").hidden = false;
  enhanceCards($("#similar"));
}).catch(() => {});

/* landing half of the card transition: shrink the full-screen photo into the gallery */
const ov = $("#vtOverlay");
if (ov) {
  const gallery = $(".gallery");
  gallery?.classList.remove("clip-reveal");
  const target = gallery?.querySelector("button");
  const land = () => {
    if (!window.gsap || reducedMotion || !target) { ov.remove(); return; }
    scrollTo(0, 0);
    const r = target.getBoundingClientRect();
    gsap.timeline({ onComplete: () => ov.remove() })
      .to($(".vt-cap", ov), { y: -30, opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
      .to(ov, { top: r.top, left: r.left, width: r.width, height: r.height, borderRadius: getComputedStyle(gallery).borderRadius, duration: 1, ease: "power4.inOut" }, 0.1)
      .from(".pd-head > *, .crumbs", { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 0.55)
      .from(".pd-layout > *", { y: 50, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.7)
      .to(ov, { opacity: 0, duration: 0.25 }, ">-0.05");
  };
  const img = $("img", ov);
  img.complete ? requestAnimationFrame(land) : (img.onload = img.onerror = () => requestAnimationFrame(land));
  setTimeout(() => ov.isConnected && land(), 1200);
}

initHeader();
initPropertyTransitions();
loadSite(site).then(() => wireWhatsApp());
function boot() {
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  initReveals();
}
window.gsap ? boot() : addEventListener("load", boot, { once: true });
if (!window.gsap || reducedMotion) $$(".reveal-up, .clip-reveal").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; el.style.clipPath = "none"; });
