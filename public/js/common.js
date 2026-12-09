// Shared helpers: API, WhatsApp, booking flow, brochure requests, header, toasts.
document.documentElement.classList.add("js");

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const icon = (name, cls = "ico") => `<svg class="${cls}" aria-hidden="true"><use href="/img/icons.svg#i-${name}"></use></svg>`;
export const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${+(+l).toFixed(2)} L`);
export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const TYPE = {
  Plot: { label: "Plot", icon: "wave" },
  Orchard: { label: "Farm Land", icon: "palm" },
  Bungalow: { label: "Home", icon: "kaularu" },
  Homestay: { label: "Homestay Land", icon: "hodi" },
  Farmhouse: { label: "Farmhouse", icon: "coconut" },
};

export async function api(path, opts = {}) {
  const res = await fetch(path, { headers: opts.body ? { "Content-Type": "application/json" } : {}, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new Error(data?.error || "Network problem. Please try again.");
  return data;
}

/* ---------- toast ---------- */
export function toast(msg, isError = false) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.textContent = msg;
  t.classList.toggle("error", isError);
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 3200);
}

/* ---------- site settings & WhatsApp ---------- */
export const site = { whatsapp: "", phone: "", email: "", address: "", instagram: "", facebook: "", youtube: "" };

export function waLink(message) {
  const n = (site.whatsapp || "").replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : "";
}
const defaultWaMessage = () => "Namaskar Koknat Me! I'm looking for a plot / property in the Konkan. Please share details.";

// Every element with [data-wa] becomes a WhatsApp link. data-wa holds the message (empty = default).
export function wireWhatsApp(root = document) {
  $$("[data-wa]", root).forEach((el) => {
    const link = waLink(el.dataset.wa || defaultWaMessage());
    if (link) {
      el.setAttribute("href", link);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else {
      // No number configured yet: fall back to the call-back form so the button never dead-ends.
      el.setAttribute("href", "/#contact");
      el.removeAttribute("target");
    }
  });
}

export async function loadSite(preloaded) {
  try { Object.assign(site, preloaded || (await api("/api/site"))); } catch { /* keep defaults */ }
  wireWhatsApp();
  $$("[data-phone]").forEach((el) => {
    if (!site.phone) { el.closest("[data-phone-wrap]")?.setAttribute("hidden", ""); return; }
    el.href = `tel:${site.phone.replace(/[^\d+]/g, "")}`;
    el.querySelector("[data-text]") ? (el.querySelector("[data-text]").textContent = site.phone) : null;
  });
  $$("[data-email]").forEach((el) => {
    if (!site.email) { el.closest("[data-email-wrap]")?.setAttribute("hidden", ""); return; }
    el.href = `mailto:${site.email}`;
    el.querySelector("[data-text]") ? (el.querySelector("[data-text]").textContent = site.email) : null;
  });
  $$("[data-address]").forEach((el) => { el.textContent = site.address; el.hidden = !site.address; });
  ["instagram", "facebook", "youtube"].forEach((k) => $$(`[data-social="${k}"]`).forEach((a) => (site[k] ? (a.href = site[k]) : a.remove())));
  setTimeout(() => $(".wa-float")?.classList.add("show-label"), 4000);
  setTimeout(() => $(".wa-float")?.classList.remove("show-label"), 11000);
}

/* ---------- header ---------- */
export function initHeader() {
  const header = $("#header");
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    header.classList.toggle("scrolled", y > 10);
    header.classList.toggle("hide", y > 400 && y > lastY && !$("#nav").classList.contains("open"));
    lastY = y;
  }, { passive: true });
  const toggle = (open) => {
    $("#nav").classList.toggle("open", open);
    $("#hamburger").classList.toggle("open", open);
    $("#hamburger").setAttribute("aria-expanded", String(open));
  };
  $("#hamburger").addEventListener("click", () => toggle(!$("#nav").classList.contains("open")));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && toggle(false));
}

/* ---------- favourites ---------- */
const FAV_KEY = "km_favs";
export const favs = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]"));
export function toggleFav(id) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
  $$(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => { b.classList.toggle("on", favs.has(id)); b.setAttribute("aria-pressed", String(favs.has(id))); });
  toast(favs.has(id) ? "Saved to your shortlist" : "Removed from shortlist");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-fav]");
  if (b) { e.preventDefault(); toggleFav(b.dataset.fav); }
});

/* ---------- modal ---------- */
let lastFocus = null;
export function openModal(html) {
  let m = $("#modal");
  if (!m) {
    m = document.createElement("div");
    m.id = "modal";
    m.className = "modal";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.innerHTML = `<div class="modal-box"><button class="modal-close" aria-label="Close">${icon("close")}</button><div class="modal-body"></div></div>`;
    document.body.append(m);
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".modal-close")) closeModal(); });
    document.addEventListener("keydown", (e) => e.key === "Escape" && m.classList.contains("open") && closeModal());
  }
  lastFocus = document.activeElement;
  $(".modal-body", m).innerHTML = html;
  m.classList.add("open");
  document.body.style.overflow = "hidden";
  setTimeout(() => $("button, input, select, a", $(".modal-body", m))?.focus(), 50);
  return $(".modal-body", m);
}
export function closeModal() {
  $("#modal")?.classList.remove("open");
  document.body.style.overflow = "";
  lastFocus?.focus?.();
}

/* ---------- site-visit booking (3 steps) ---------- */
const SLOTS = [
  { id: "9–11 am", label: "Morning", sub: "9–11 am" },
  { id: "11 am–1 pm", label: "Midday", sub: "11 am–1 pm" },
  { id: "3–5 pm", label: "Evening", sub: "3–5 pm, best light" },
];
const PICKUPS = [
  { id: "Self drive", icon: "car" },
  { id: "Pickup from Mumbai", icon: "car" },
  { id: "Pickup from Pune", icon: "car" },
  { id: "From Mandwa jetty", icon: "ferry" },
  { id: "From Konkan Railway station", icon: "train" },
  { id: "From the airport", icon: "plane" },
];

function nextDays(n) {
  const out = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 1; i <= n; i++) {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    out.push(x);
  }
  return out;
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const prettyDate = (s) => new Date(s + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

export function openBooking(property = null) {
  const st = { step: 1, date: "", slot: "", pickup: "Self drive" };
  const days = nextDays(21);
  const monsoon = (d) => d.getMonth() >= 5 && d.getMonth() <= 8;
  const body = openModal(`
    <div class="bk">
      <div class="bk-head">
        <small>Free site visit</small>
        <h3>${property ? esc(property.title) : "Come see the Konkan with us"}</h3>
        ${property ? `<p class="muted small">${esc(property.place)}, ${esc(property.district)}</p>` : ""}
      </div>
      <div class="bk-progress" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
      <div class="bk-steps"></div>
    </div>`);
  const steps = $(".bk-steps", body);
  const bars = $$(".bk-progress i", body);

  function render() {
    bars.forEach((b, i) => b.classList.toggle("on", i < st.step));
    if (st.step === 1) {
      steps.innerHTML = `
        <div class="bk-step">
          <h4>${icon("calendar")} Pick a day</h4>
          <div class="date-strip" role="listbox" aria-label="Visit date">
            ${days.map((d) => `<button type="button" class="date-chip ${iso(d) === st.date ? "on" : ""}" data-date="${iso(d)}" role="option" aria-selected="${iso(d) === st.date}">
              <small>${d.toLocaleDateString("en-IN", { weekday: "short" })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("en-IN", { month: "short" })}</small></button>`).join("")}
          </div>
          <h4 style="margin-top:18px">${icon("sunset")} Pick a time</h4>
          <div class="slot-grid">${SLOTS.map((s) => `<button type="button" class="opt ${st.slot === s.id ? "on" : ""}" data-slot="${s.id}">${s.label}<small>${s.sub}</small></button>`).join("")}</div>
          ${days.some(monsoon) ? `<p class="bk-note">${icon("rain")} In the monsoon (June to September) some village roads are slower. We'll confirm access before your visit.</p>` : ""}
          <div class="bk-actions"><span></span><button type="button" class="btn btn-primary" data-next ${st.date && st.slot ? "" : "disabled"}>Next ${icon("arrow")}</button></div>
        </div>`;
    } else if (st.step === 2) {
      steps.innerHTML = `
        <div class="bk-step">
          <h4>${icon("car")} How will you come?</h4>
          <div class="pick-grid">${PICKUPS.map((p) => `<button type="button" class="opt ${st.pickup === p.id ? "on" : ""}" data-pick="${p.id}">${icon(p.icon)}<span>${p.id}</span></button>`).join("")}</div>
          <p class="bk-note">${icon("shield")} Pickups are arranged by our team. We confirm the time on WhatsApp the day before.</p>
          <div class="bk-actions"><button type="button" class="btn btn-ghost" data-back>Back</button><button type="button" class="btn btn-primary" data-next>Next ${icon("arrow")}</button></div>
        </div>`;
    } else if (st.step === 3) {
      steps.innerHTML = `
        <form class="bk-step form" novalidate>
          <h4>${icon("chat")} Your details</h4>
          <input name="name" placeholder="Full name" autocomplete="name" required minlength="2" />
          <div class="phone-field"><span>+91</span><input name="phone" type="tel" inputmode="numeric" placeholder="10-digit mobile number" autocomplete="tel-national" required pattern="[0-9]{10}" maxlength="10" /></div>
          <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <label class="check"><input type="checkbox" name="whatsappOptIn" checked /> Confirm my visit on WhatsApp</label>
          <p class="form-error" aria-live="polite"></p>
          <div class="bk-actions"><button type="button" class="btn btn-ghost" data-back>Back</button><button class="btn btn-primary" type="submit">Book my visit</button></div>
        </form>`;
      $("input[name=name]", steps).focus();
      $("form", steps).addEventListener("submit", submit);
    }
  }

  async function submit(e) {
    e.preventDefault();
    const f = e.target;
    const err = $(".form-error", f);
    const phone = f.phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (f.name.value.trim().length < 2) { err.textContent = "Please enter your name."; return f.name.focus(); }
    if (!/^\d{10}$/.test(phone)) { err.textContent = "Please enter a 10-digit mobile number."; return f.phone.focus(); }
    const btn = $("button[type=submit]", f);
    btn.disabled = true; btn.textContent = "Booking…";
    try {
      await api("/api/enquiries", { method: "POST", body: { kind: "visit", name: f.name.value.trim(), phone: "+91" + phone, propertyId: property?.id || "", date: st.date, slot: st.slot, pickup: st.pickup, whatsappOptIn: f.whatsappOptIn.checked, website: f.website.value } });
      done(f.name.value.trim());
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false; btn.textContent = "Book my visit";
    }
  }

  function done(name) {
    bars.forEach((b) => b.classList.add("on"));
    const msg = `Namaskar! I'm ${name}. I just booked a site visit${property ? ` for "${property.title}" (${property.place})` : ""} on ${prettyDate(st.date)}, ${st.slot}. Travel: ${st.pickup}.`;
    const wa = waLink(msg);
    steps.innerHTML = `
      <div class="bk-done">
        <svg class="bk-tick" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="38" fill="none" stroke="#1d8a4f" stroke-width="4"/><path d="M26 43l11 11 21-23" fill="none" stroke="#1d8a4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h3 class="mr" style="color:var(--palm);font-size:1.5rem">धन्यवाद, ${esc(name)}!</h3>
        <p class="muted">Your visit request is in. Our team will call you to confirm.</p>
        <div class="bk-summary">
          ${property ? `<div><span>Property</span><b>${esc(property.title)}</b></div>` : ""}
          <div><span>Date</span><b>${prettyDate(st.date)}</b></div>
          <div><span>Time</span><b>${esc(st.slot)}</b></div>
          <div><span>Travel</span><b>${esc(st.pickup)}</b></div>
        </div>
        <div class="btns">
          ${wa ? `<a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">${icon("whatsapp")} Confirm on WhatsApp</a>` : ""}
          <button type="button" class="btn btn-outline" data-ics>${icon("calendar")} Add to calendar</button>
        </div>
      </div>`;
    $("[data-ics]", steps).addEventListener("click", () => downloadIcs(property, st));
  }

  steps.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.date) { st.date = t.dataset.date; render(); $(`[data-date="${st.date}"]`, steps)?.scrollIntoView({ inline: "nearest", block: "nearest" }); }
    else if (t.dataset.slot) { st.slot = t.dataset.slot; render(); }
    else if (t.dataset.pick) { st.pickup = t.dataset.pick; render(); }
    else if (t.hasAttribute("data-next")) { st.step++; render(); }
    else if (t.hasAttribute("data-back")) { st.step--; render(); }
  });
  render();
}

function downloadIcs(property, st) {
  const startHour = { "9–11 am": 9, "11 am–1 pm": 11, "3–5 pm": 15 }[st.slot] || 10;
  const d = st.date.replace(/-/g, "");
  const pad = (n) => String(n).padStart(2, "0");
  const title = `Koknat Me site visit${property ? `: ${property.title}` : ""}`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Koknat Me//Site Visit//EN", "BEGIN:VEVENT",
    `UID:${Date.now()}@koknatme`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${d}T${pad(startHour)}0000`, `DTEND:${d}T${pad(startHour + 2)}0000`,
    `SUMMARY:${title.replace(/[,;]/g, " ")}`,
    `LOCATION:${property ? `${property.place}, ${property.district}` : "Konkan"}`,
    `DESCRIPTION:Travel: ${st.pickup}. Our team will confirm on WhatsApp.`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "koknat-site-visit.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- brochure request ---------- */
export function openBrochure(property) {
  const body = openModal(`
    <div class="bk">
      <div class="bk-head"><small>Brochure</small><h3>${esc(property.title)}</h3><p class="muted small">Tell us where to reach you and the brochure opens right away.</p></div>
      <form class="form" novalidate>
        <input name="name" placeholder="Full name" autocomplete="name" required />
        <div class="phone-field"><span>+91</span><input name="phone" type="tel" inputmode="numeric" maxlength="10" placeholder="10-digit mobile number" autocomplete="tel-national" required /></div>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <p class="form-error" aria-live="polite"></p>
        <button class="btn btn-primary btn-block" type="submit">${icon("download")} Get brochure</button>
      </form>
    </div>`);
  $("form", body).addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, err = $(".form-error", f);
    const phone = f.phone.value.replace(/\D/g, "");
    if (f.name.value.trim().length < 2) return (err.textContent = "Please enter your name.");
    if (!/^\d{10}$/.test(phone)) return (err.textContent = "Please enter a 10-digit mobile number.");
    const btn = $("button", f);
    btn.disabled = true;
    // open the tab now (inside the click) so pop-up blockers allow it
    const win = window.open("about:blank", "_blank");
    try {
      const r = await api("/api/enquiries", { method: "POST", body: { kind: "brochure", name: f.name.value.trim(), phone: "+91" + phone, propertyId: property.id, website: f.website.value } });
      if (r.brochureUrl) {
        if (win) win.location.href = r.brochureUrl; else location.href = r.brochureUrl;
        closeModal();
        toast("Brochure opened. Our team may call you with details.");
      } else {
        win?.close();
        closeModal();
        toast("Thanks! We'll send the brochure on WhatsApp.");
      }
    } catch (ex) {
      win?.close();
      err.textContent = ex.message;
      btn.disabled = false;
    }
  });
}

/* ---------- call-back form ---------- */
export function wireLeadForm(form) {
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $(".form-error", form);
    const phone = form.phone.value.replace(/\D/g, "");
    if (form.name.value.trim().length < 2) return (err.textContent = "Please enter your name.");
    if (!/^\d{10}$/.test(phone)) return (err.textContent = "Please enter a 10-digit mobile number.");
    err.textContent = "";
    const btn = $("button[type=submit]", form);
    btn.disabled = true;
    try {
      await api("/api/enquiries", { method: "POST", body: { kind: "callback", name: form.name.value.trim(), phone: "+91" + phone, interest: form.interest.value, area: form.area.value, message: form.message?.value || "", whatsappOptIn: form.whatsappOptIn.checked, website: form.website.value } });
      form.reset();
      toast("धन्यवाद! Our Konkan expert will call you soon.");
    } catch (ex) {
      err.textContent = ex.message;
    } finally { btn.disabled = false; }
  });
}

/* ---------- property card ---------- */
export function cardHTML(p) {
  const t = TYPE[p.type] || TYPE.Plot;
  const imgs = (p.images || []).slice(0, 4);
  const statusBadge = p.status === "sold" ? `<span class="badge sold">Sold</span>` : p.status === "booked" ? `<span class="badge booked">Booked</span>` : "";
  return `
  <article class="card" data-tilt>
    <div class="card-img">
      <div class="slides">${imgs.length ? imgs.map((im, i) => `<img src="${esc(im.thumb || im.src)}" data-full="${esc(im.src)}" alt="${esc(p.title)} photo ${i + 1}" loading="lazy" decoding="async">`).join("") : ""}</div>
      ${imgs.length > 1 ? `<div class="dots">${imgs.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}
      <div class="badges"><span class="badge ${p.district.toLowerCase()}">${esc(p.district)}</span>${statusBadge}</div>
      <button class="fav ${favs.has(p.id) ? "on" : ""}" data-fav="${esc(p.id)}" aria-label="Save ${esc(p.title)} to shortlist" aria-pressed="${favs.has(p.id)}">${icon("heart")}</button>
      ${p.near ? `<span class="near">${icon("pin")} ${esc(p.near)}</span>` : ""}
    </div>
    <div class="card-body">
      <span class="type">${icon(t.icon)} ${t.label}</span>
      <h3><a href="/property/${esc(p.slug)}">${esc(p.title)}</a></h3>
      <div class="loc">${esc(p.place)}, ${esc(p.district)}</div>
      ${p.story ? `<p class="story">“${esc(p.story)}”</p>` : ""}
      <div class="config">${(p.tags || []).slice(0, 3).map((x) => `<span>${esc(x)}</span>`).join("")}</div>
      <div class="card-meta">
        <div>Area<b>${esc(p.size)}</b></div>
        <div>Papers<b class="papers-ok">${icon("shield")} ${(p.papers || []).length}/7 checked</b></div>
      </div>
      <div class="card-foot">
        <div class="price">${money(p.price)}<small>Negotiable</small></div>
        <a class="btn btn-primary" href="/property/${esc(p.slug)}">View ${icon("arrow")}</a>
      </div>
    </div>
  </article>`;
}

// Hover through photos on desktop (Airbnb-style), tilt on fine pointers.
export function enhanceCards(root) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  $$(".card", root).forEach((card) => {
    const slides = $(".slides", card), dots = $$(".dots i", card), n = slides?.children.length || 0;
    if (fine && n > 1) {
      card.querySelector(".card-img").addEventListener("pointermove", (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const i = Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n));
        slides.style.transform = `translateX(-${i * 100}%)`;
        dots.forEach((d, j) => d.classList.toggle("on", j === i));
      });
      card.querySelector(".card-img").addEventListener("pointerleave", () => { slides.style.transform = ""; dots.forEach((d, j) => d.classList.toggle("on", j === 0)); });
    }
    if (fine && !reducedMotion && window.gsap) {
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.4, ease: "power3" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.4, ease: "power3" });
      gsap.set(card, { transformPerspective: 900 });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
      });
      card.addEventListener("pointerleave", () => { rx(0); ry(0); });
    }
  });
}

/* ---------- magnetic buttons ---------- */
export function magnetic(root = document) {
  if (reducedMotion || !window.gsap || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  $$("[data-magnetic]", root).forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" }));
  });
}

/* ---------- scroll reveals ---------- */
export function initReveals() {
  if (!window.gsap || !window.ScrollTrigger) {
    $$(".reveal-up, .clip-reveal").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; el.style.clipPath = "none"; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  if (reducedMotion) {
    gsap.set(".reveal-up", { opacity: 1, y: 0 });
    gsap.set(".clip-reveal", { clipPath: "inset(0% 0 0 0)" });
    return;
  }
  ScrollTrigger.batch(".reveal-up:not(.revealed)", {
    start: "top 88%",
    once: true,
    onEnter: (els) => { els.forEach((e) => e.classList.add("revealed")); gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true }); },
  });
  $$(".clip-reveal:not(.revealed)").forEach((el) => {
    el.classList.add("revealed");
    const img = el.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
    tl.to(el, { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "power3.inOut" });
    if (img) tl.from(img, { scale: 1.3, duration: 1.4, ease: "power3.out" }, 0);
  });
}

/* ---------- property open transition ----------
   Clicking a card expands its photo to fill the screen, then the property page starts with the
   same full-screen photo (drawn by the server) and shrinks it into the gallery. One continuous move. */
export function initPropertyTransitions() {
  if (reducedMotion) return;
  const prefetched = new Set();
  const prefetch = (url) => {
    if (prefetched.has(url)) return;
    prefetched.add(url);
    const l = document.createElement("link");
    l.rel = "prefetch"; l.href = url;
    document.head.append(l);
  };
  document.addEventListener("pointerover", (e) => {
    const a = e.target.closest('a[href^="/property/"]');
    if (a) prefetch(a.getAttribute("href"));
  }, { passive: true });
  document.addEventListener("touchstart", (e) => {
    const a = e.target.closest('a[href^="/property/"]');
    if (a) prefetch(a.getAttribute("href"));
  }, { passive: true });

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="/property/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.gsap) return;
    const box = a.closest(".card")?.querySelector(".card-img") || (a.classList.contains("feat") ? a : null);
    const shown = box && [...box.querySelectorAll("img")].find((im) => {
      const r = im.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      return r.left >= br.left - 2 && r.right <= br.right + 2;
    });
    if (!box || !shown) return;
    e.preventDefault();
    const url = a.getAttribute("href");
    const slug = decodeURIComponent(url.split("/property/")[1] || "");
    document.cookie = `km_vt=${encodeURIComponent(slug)}; path=/; max-age=30; samesite=lax`;

    const card = a.closest(".card");
    const title = card?.querySelector("h3")?.textContent || a.querySelector("h3")?.textContent || "";
    const place = card?.querySelector(".loc")?.textContent || "";
    const r = box.getBoundingClientRect();
    const dim = document.createElement("div");
    dim.className = "vt-dim";
    const ov = document.createElement("div");
    ov.className = "vt-overlay";
    ov.innerHTML = `<img src="${esc(shown.currentSrc || shown.src)}" alt=""><div class="vt-cap"><small>Koknat Me</small><h2>${esc(title)}</h2>${place ? `<p>${esc(place)}</p>` : ""}</div>`;
    document.body.append(dim, ov);
    const full = shown.dataset.full;
    if (full && full !== shown.src) { const big = new Image(); big.onload = () => ($("img", ov).src = full); big.src = full; }

    gsap.set(ov, { top: r.top, left: r.left, width: r.width, height: r.height, borderRadius: getComputedStyle(box).borderRadius || 22 });
    let gone = false;
    const go = () => { if (!gone) { gone = true; location.href = url; } };
    gsap.timeline({ onComplete: go })
      .to(dim, { opacity: 1, duration: 0.5, ease: "power2.out" }, 0)
      .to(ov, { top: 0, left: 0, width: innerWidth, height: innerHeight, borderRadius: 0, duration: 0.85, ease: "power4.inOut" }, 0)
      .from($(".vt-cap", ov).children, { y: 40, opacity: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, 0.4);
    setTimeout(go, 1800); // never strand the visitor if an animation frame is skipped
  });

  // coming back with the browser's Back button: clear any leftover overlay
  addEventListener("pageshow", (e) => { if (e.persisted) $$(".vt-overlay, .vt-dim").forEach((n) => n.remove()); });
}
