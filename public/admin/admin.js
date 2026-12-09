const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (l) => (l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${+(+l).toFixed(2)} L`);
const when = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const TYPES = ["Plot", "Orchard", "Bungalow", "Homestay", "Farmhouse"];
const TYPE_LABEL = { Plot: "Plot / NA plot", Orchard: "Farm land", Bungalow: "Home / bungalow", Homestay: "Homestay land", Farmhouse: "Farmhouse" };
const DISTRICTS = ["Raigad", "Ratnagiri", "Sindhudurg"];
const PAPERS = [["7/12", "7/12 utara"], ["8A", "8A extract"], ["Ferfar", "Ferfar"], ["NA", "NA order"], ["CRZ", "CRZ status"], ["Mojni", "Mojni survey"], ["Title", "30-yr title search"]];
const ENQ_STATUS = [["new", "New"], ["contacted", "Contacted"], ["visit-scheduled", "Visit scheduled"], ["visited", "Visited"], ["closed", "Closed"]];
const KIND = { visit: "Site visit", callback: "Call back", brochure: "Brochure" };
const MAX_PHOTOS = 12;

function toast(msg, err = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("error", err);
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("show"), 3200);
}

async function api(path, opts = {}) {
  const res = await fetch(path, { credentials: "same-origin", headers: opts.json ? { "Content-Type": "application/json" } : {}, method: opts.method || "GET", body: opts.json ? JSON.stringify(opts.json) : opts.body });
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (res.status === 401 && !path.endsWith("/login")) { showLogin(); throw new Error("Please log in again."); }
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

/* ---------------- auth ---------------- */
function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#loginForm input").focus(); }
async function boot() {
  try {
    const me = await api("/api/admin/me");
    $("#login").hidden = true;
    $("#app").hidden = false;
    $("#who").textContent = `Logged in as ${me.username}`;
    if (!me.persistent) {
      const b = $("#storageBanner");
      b.hidden = false;
      b.innerHTML = "<b>Heads up:</b> the server has no permanent storage yet (no MONGODB_URI). Photos, brochures and enquiries will be lost when the server restarts. Add a free MongoDB Atlas database in Render's environment settings. See the README.";
    }
    route();
    refreshCount();
  } catch { showLogin(); }
}
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  $("#loginErr").textContent = "";
  const btn = $("button", f);
  btn.disabled = true;
  try {
    await api("/api/admin/login", { method: "POST", json: { username: f.username.value.trim(), password: f.password.value } });
    f.reset();
    boot();
  } catch (ex) { $("#loginErr").textContent = ex.message; }
  btn.disabled = false;
});
$("#logout").addEventListener("click", async () => { await api("/api/admin/logout", { method: "POST" }).catch(() => {}); showLogin(); });
$("#menuBtn").addEventListener("click", () => $("#side").classList.toggle("open"));

/* ---------------- router ---------------- */
let dirty = false;
const views = { dashboard, properties, enquiries, settings, edit: editProperty };
function route() {
  const [name, arg] = (location.hash.slice(1) || "dashboard").split("/");
  const view = views[name] || dashboard;
  $$(".side nav a").forEach((a) => a.classList.toggle("active", a.dataset.view === (name === "edit" ? "properties" : name)));
  $("#side").classList.remove("open");
  dirty = false;
  view(arg);
  scrollTo(0, 0);
}
addEventListener("hashchange", () => {
  if (dirty && !confirm("You have unsaved changes. Leave this page?")) { history.back(); return; }
  route();
});
addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
const setTitle = (t) => ($("#viewTitle").textContent = t);
const view = () => $("#view");

async function refreshCount() {
  try {
    const s = await api("/api/admin/stats");
    $("#newCount").hidden = !s.newEnquiries;
    $("#newCount").textContent = s.newEnquiries;
  } catch { /* ignore */ }
}

/* ---------------- dashboard ---------------- */
const hbars = (rows) => { const max = Math.max(1, ...rows.map((r) => r.n)); return `<div class="hbars">${rows.map((r) => `<div class="hb"><span>${esc(r.k)}</span><i style="--w:${(r.n / max) * 100}%"></i><b>${r.n}</b></div>`).join("")}</div>`; };
async function dashboard() {
  setTitle("Dashboard");
  view().innerHTML = `<p class="muted">Loading…</p>`;
  const s = await api("/api/admin/stats");
  view().innerHTML = `
    <div class="stats">
      <div class="stat"><b>${s.newEnquiries}</b><span>New enquiries waiting</span></div>
      <div class="stat"><b>${s.published}</b><span>Live properties (of ${s.properties})</span></div>
      <div class="stat"><b>${s.visits}</b><span>Site-visit requests</span></div>
      <div class="stat"><b>${s.thisWeek}</b><span>Enquiries this week</span></div>
    </div>
    <div class="dash-grid">
      <div class="panel">
        <h3>Enquiries · last 14 days <span class="t-sub">${s.daily.reduce((t, x) => t + x.n, 0)} total</span></h3>
        <div class="spark">${(() => { const max = Math.max(1, ...s.daily.map((x) => x.n)); return s.daily.map((x) => `<div class="bar" title="${x.d}: ${x.n}"><i style="--h:${(x.n / max) * 100}%"></i><em>${x.n || ""}</em><small>${x.d.slice(8)}</small></div>`).join(""); })()}</div>
      </div>
      <div class="panel">
        <h3>Sales pipeline</h3>
        <div class="funnel">${s.pipeline.map((x) => `<a href="#enquiries" class="stage ${x.k}"><b>${x.n}</b><span>${x.k}</span></a>`).join("")}</div>
      </div>
      <div class="panel">
        <h3>Listings by type</h3>
        ${hbars(s.byType.map((x) => ({ k: TYPE_LABEL[x.k] || x.k, n: x.n })))}
        <h3 style="margin-top:18px">By district</h3>
        ${hbars(s.byDistrict)}
      </div>
      <div class="panel">
        <h3>Upcoming site visits</h3>
        ${s.upcoming.length ? `<ul class="mini">${s.upcoming.map((e) => `<li><b>${esc(e.date)}</b> ${esc(e.slot || "")}<span>${esc(e.name)} · ${esc(e.propertyTitle || "General")}</span></li>`).join("")}</ul>` : `<p class="empty">No visits booked yet.</p>`}
        <h3 style="margin-top:18px">Most enquired properties</h3>
        ${s.top.length ? hbars(s.top.map((x) => ({ k: x.t, n: x.n }))) : `<p class="empty">No property enquiries yet.</p>`}
      </div>
    </div>
    <div class="panel">
      <h3>Latest enquiries <a class="btn ghost sm" href="#enquiries">See all</a></h3>
      ${s.recent.length ? `<div class="table-wrap" style="box-shadow:none"><table><tbody>${s.recent.map((e) => `
        <tr><td><span class="pill ${e.kind}">${KIND[e.kind]}</span></td><td><div class="t-title">${esc(e.name)}</div><div class="t-sub">${esc(e.phone)}</div></td>
        <td>${esc(e.propertyTitle || e.interest || "General")}</td><td>${e.date ? esc(e.date) + " · " + esc(e.slot) : ""}</td>
        <td><span class="pill ${e.status}">${esc(e.status)}</span></td><td class="t-sub">${when(e.createdAt)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="empty">No enquiries yet. They'll appear here as soon as visitors book or ask for a call.</p>`}
    </div>
    <div class="panel">
      <h3>Quick actions</h3>
      <div class="actions"><a class="btn primary" href="#edit/new">+ Add a property</a><a class="btn ghost" href="#settings">Set WhatsApp number</a><a class="btn ghost" href="/api/admin/enquiries.csv">Download enquiries (CSV)</a></div>
    </div>`;
}

/* ---------------- properties list ---------------- */
async function properties() {
  setTitle("Properties");
  view().innerHTML = `<p class="muted">Loading…</p>`;
  const list = await api("/api/admin/properties");
  view().innerHTML = `
    <div class="toolbar">
      <input class="grow" id="pSearch" placeholder="Search by name or place…" />
      <select id="pType"><option value="">All types</option>${TYPES.map((t) => `<option value="${t}">${TYPE_LABEL[t]}</option>`).join("")}</select>
      <select id="pStatus"><option value="">Any status</option><option value="available">Available</option><option value="booked">Booked</option><option value="sold">Sold</option><option value="hidden">Hidden</option></select>
      <a class="btn primary" href="#edit/new">+ Add property</a>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th></th><th>Property</th><th>Type</th><th>Price</th><th>Status</th><th>Live</th><th>Featured</th><th></th></tr></thead>
      <tbody id="pRows"></tbody>
    </table></div>`;
  const rows = () => {
    const q = $("#pSearch").value.toLowerCase(), ty = $("#pType").value, st = $("#pStatus").value;
    const f = list.filter((p) => (!q || `${p.title} ${p.place}`.toLowerCase().includes(q)) && (!ty || p.type === ty) && (!st || (st === "hidden" ? !p.published : p.status === st)));
    $("#pRows").innerHTML = f.length ? f.map((p) => `
      <tr data-id="${esc(p.id)}">
        <td>${p.images?.[0] ? `<img class="thumb" src="${esc(p.images[0].thumb || p.images[0].src)}" alt="">` : `<div class="thumb"></div>`}</td>
        <td><a class="t-title" href="#edit/${esc(p.id)}">${esc(p.title)}</a><div class="t-sub">${esc(p.place)}, ${esc(p.district)}${p.demo ? " · demo listing" : ""}${p.brochure ? " · brochure ✓" : ""}</div></td>
        <td>${esc(p.type)}</td><td>${money(p.price)}</td>
        <td><select class="inline" data-act="status">${["available", "booked", "sold"].map((s) => `<option ${p.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td>
        <td><label class="switch"><input type="checkbox" data-act="published" ${p.published ? "checked" : ""}><span></span></label></td>
        <td><label class="switch"><input type="checkbox" data-act="featured" ${p.featured ? "checked" : ""}><span></span></label></td>
        <td><div class="actions"><a class="btn ghost sm" href="#edit/${esc(p.id)}">Edit</a>${p.published ? `<a class="btn ghost sm" href="/property/${esc(p.slug)}" target="_blank" rel="noopener">View</a>` : ""}<button class="btn danger sm" data-act="delete">Delete</button></div></td>
      </tr>`).join("") : `<tr><td colspan="8" class="empty">No properties match. <a href="#edit/new" style="color:var(--laterite)">Add one</a>.</td></tr>`;
  };
  ["pSearch", "pType", "pStatus"].forEach((id) => $("#" + id).addEventListener("input", rows));
  rows();

  // quick edits reuse the full update endpoint
  async function quickSave(p, patch) {
    const fd = toFormData({ ...p, ...patch });
    fd.append("order", JSON.stringify(p.images.map((i) => i.src)));
    const updated = await api(`/api/admin/properties/${p.id}`, { method: "PUT", body: fd });
    Object.assign(p, updated);
  }
  $("#pRows").addEventListener("change", async (e) => {
    const tr = e.target.closest("tr"), p = list.find((x) => x.id === tr?.dataset.id);
    if (!p) return;
    const act = e.target.dataset.act;
    try {
      if (act === "status") await quickSave(p, { status: e.target.value });
      if (act === "published") await quickSave(p, { published: e.target.checked });
      if (act === "featured") await quickSave(p, { featured: e.target.checked });
      toast("Saved");
      rows();
    } catch (ex) { toast(ex.message, true); rows(); }
  });
  $("#pRows").addEventListener("click", async (e) => {
    if (e.target.dataset.act !== "delete") return;
    const tr = e.target.closest("tr"), p = list.find((x) => x.id === tr.dataset.id);
    if (!confirm(`Delete "${p.title}"? Its photos and brochure will be removed too. This cannot be undone.`)) return;
    try {
      await api(`/api/admin/properties/${p.id}`, { method: "DELETE" });
      list.splice(list.indexOf(p), 1);
      rows();
      toast("Property deleted");
    } catch (ex) { toast(ex.message, true); }
  });
}

function toFormData(p) {
  const fd = new FormData();
  ["title", "type", "district", "place", "price", "size", "near", "story", "description", "water", "road", "power", "mapUrl", "status"].forEach((k) => fd.append(k, p[k] ?? ""));
  fd.append("tags", (p.tags || []).join("\n"));
  fd.append("amenities", (p.amenities || []).join("\n"));
  fd.append("papers", (p.papers || []).join(","));
  fd.append("featured", String(!!p.featured));
  fd.append("published", String(!!p.published));
  return fd;
}

/* ---------------- property editor ---------------- */
async function editProperty(id) {
  const isNew = !id || id === "new";
  setTitle(isNew ? "Add property" : "Edit property");
  let p = { type: "Plot", district: "Raigad", status: "available", published: true, featured: false, papers: [], tags: [], amenities: [], images: [], brochure: null };
  if (!isNew) {
    view().innerHTML = `<p class="muted">Loading…</p>`;
    try { p = await api(`/api/admin/properties/${id}`); } catch (ex) { view().innerHTML = `<p class="empty">${esc(ex.message)}</p>`; return; }
  }
  // photo list in display order: existing ({src, thumb}) and new ({file, url})
  let photos = p.images.map((i) => ({ src: i.src, thumb: i.thumb || i.src }));
  let brochureFile = null, removeBrochure = false;
  const opt = (arr, cur) => arr.map((v) => `<option ${v === cur ? "selected" : ""}>${v}</option>`).join("");

  view().innerHTML = `
    <form id="pForm" class="form-grid" novalidate>
      <div>
        <div class="panel">
          <h3>Basics</h3>
          <div class="fields">
            <div class="field full"><label for="f-title">Property name *</label><input id="f-title" name="title" required maxlength="120" value="${esc(p.title)}" placeholder="e.g. Sagar Kinara Sea-View Plot" /></div>
            <div class="field"><label for="f-type">Type *</label><select id="f-type" name="type">${TYPES.map((t) => `<option value="${t}" ${t === p.type ? "selected" : ""}>${TYPE_LABEL[t]}</option>`).join("")}</select></div>
            <div class="field"><label for="f-district">District *</label><select id="f-district" name="district">${opt(DISTRICTS, p.district)}</select></div>
            <div class="field"><label for="f-place">Village / town *</label><input id="f-place" name="place" required maxlength="60" value="${esc(p.place)}" placeholder="e.g. Kashid" /></div>
            <div class="field"><label for="f-price">Price in lakhs (₹) * <small>100 = ₹1 Cr</small></label><input id="f-price" name="price" type="number" step="0.01" min="0.01" required value="${esc(p.price)}" placeholder="e.g. 68" /></div>
            <div class="field"><label for="f-size">Area *</label><input id="f-size" name="size" required maxlength="80" value="${esc(p.size)}" placeholder="e.g. 8 Guntha, or 3 BHK · 5 Guntha" /></div>
            <div class="field"><label for="f-near">Nearby highlight</label><input id="f-near" name="near" maxlength="120" value="${esc(p.near)}" placeholder="e.g. 350 m to Kashid beach" /></div>
            <div class="field full"><label for="f-story">One-line story <small>shown on cards (max 220)</small></label><input id="f-story" name="story" maxlength="220" value="${esc(p.story)}" placeholder="e.g. Wake up to the sound of the waves." /></div>
            <div class="field full"><label for="f-desc">Full description</label><textarea id="f-desc" name="description" maxlength="5000">${esc(p.description)}</textarea></div>
          </div>
        </div>

        <div class="panel">
          <h3>Photos <small class="muted">${MAX_PHOTOS} max · first photo is the cover · drag to reorder</small></h3>
          <label class="drop" id="drop"><input type="file" id="fileIn" accept="image/jpeg,image/png,image/webp,image/heic" multiple hidden />
            <b>Click to add photos</b> or drag them here<br><span class="muted small">JPG, PNG, WEBP or HEIC, up to 10 MB each. We resize them automatically.</span></label>
          <div class="photos" id="photos"></div>
        </div>

        <div class="panel">
          <h3>Land details</h3>
          <div class="fields">
            <div class="field"><label for="f-water">Water</label><input id="f-water" name="water" maxlength="80" value="${esc(p.water)}" placeholder="e.g. Open well + pump" /></div>
            <div class="field"><label for="f-road">Road access</label><input id="f-road" name="road" maxlength="80" value="${esc(p.road)}" placeholder="e.g. 12 ft tar road" /></div>
            <div class="field"><label for="f-power">Electricity</label><input id="f-power" name="power" maxlength="80" value="${esc(p.power)}" placeholder="e.g. MSEB line at plot" /></div>
            <div class="field"><label for="f-map">Google Maps link</label><input id="f-map" name="mapUrl" type="url" value="${esc(p.mapUrl)}" placeholder="https://maps.app.goo.gl/…" /></div>
            <div class="field full"><span>Papers checked</span><div class="checks">${PAPERS.map(([k, l]) => `<label><input type="checkbox" name="papers" value="${k}" ${p.papers.includes(k) ? "checked" : ""}> ${l}</label>`).join("")}</div></div>
            <div class="field full"><label for="f-tags">Highlights <small>one per line, the first 3 show on cards</small></label><textarea id="f-tags" name="tags" style="min-height:80px">${esc(p.tags.join("\n"))}</textarea></div>
            <div class="field full"><label for="f-amen">Amenities <small>one per line</small></label><textarea id="f-amen" name="amenities" style="min-height:80px">${esc(p.amenities.join("\n"))}</textarea></div>
          </div>
        </div>
      </div>

      <div>
        <div class="panel">
          <h3>Visibility</h3>
          <div class="fields">
            <div class="field full"><label for="f-status">Status</label><select id="f-status" name="status">${["available", "booked", "sold"].map((s) => `<option value="${s}" ${p.status === s ? "selected" : ""}>${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}</select></div>
            <div class="field full"><div class="checks"><label><input type="checkbox" name="published" ${p.published ? "checked" : ""}> Show on website</label><label><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}> Featured on home page</label></div></div>
          </div>
        </div>
        <div class="panel">
          <h3>Brochure (PDF)</h3>
          <div class="brochure-box" id="brochureBox"></div>
          <p class="muted small" style="margin-top:8px">Visitors enter their name and number to download it, so every download becomes an enquiry.</p>
        </div>
        ${!isNew ? `<div class="panel"><h3>Danger zone</h3><button type="button" class="btn danger block" id="delBtn">Delete this property</button></div>` : ""}
      </div>

      <div class="sticky-save" style="grid-column:1/-1">
        <div class="progress" id="prog" hidden><i></i></div>
        <a class="btn ghost" href="#properties">Cancel</a>
        <button class="btn primary" type="submit" id="saveBtn">${isNew ? "Publish property" : "Save changes"}</button>
      </div>
    </form>`;

  const form = $("#pForm");
  form.addEventListener("input", () => (dirty = true));

  /* photos */
  function renderPhotos() {
    $("#photos").innerHTML = photos.map((ph, i) => `
      <div class="photo" draggable="true" data-i="${i}">
        <img src="${esc(ph.url || ph.thumb)}" alt="">
        ${i === 0 ? `<span class="cover">COVER</span>` : ""}${ph.file ? `<span class="new">NEW</span>` : ""}
        <button type="button" class="rm" data-rm="${i}" aria-label="Remove photo">×</button>
        <div class="mv"><button type="button" data-mv="${i}" data-d="-1" aria-label="Move left">←</button><button type="button" data-mv="${i}" data-d="1" aria-label="Move right">→</button></div>
      </div>`).join("");
  }
  function addFiles(files) {
    for (const f of files) {
      if (photos.length >= MAX_PHOTOS) { toast(`Up to ${MAX_PHOTOS} photos per property.`, true); break; }
      if (!/^image\//.test(f.type) && !/\.heic$/i.test(f.name)) { toast(`${f.name} is not a photo.`, true); continue; }
      if (f.size > 10 * 1024 * 1024) { toast(`${f.name} is larger than 10 MB.`, true); continue; }
      photos.push({ file: f, url: URL.createObjectURL(f) });
    }
    dirty = true;
    renderPhotos();
  }
  $("#fileIn").addEventListener("change", (e) => { addFiles(e.target.files); e.target.value = ""; });
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); drop.classList.add("over"); } }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (e) => { if (e.dataTransfer.files.length) { e.preventDefault(); addFiles(e.dataTransfer.files); } });
  const grid = $("#photos");
  grid.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-rm]"), mv = e.target.closest("[data-mv]");
    if (rm) { photos.splice(+rm.dataset.rm, 1); dirty = true; renderPhotos(); }
    if (mv) {
      const i = +mv.dataset.mv, j = i + +mv.dataset.d;
      if (j < 0 || j >= photos.length) return;
      [photos[i], photos[j]] = [photos[j], photos[i]];
      dirty = true;
      renderPhotos();
    }
  });
  let dragFrom = null;
  grid.addEventListener("dragstart", (e) => { const el = e.target.closest(".photo"); if (!el) return; dragFrom = +el.dataset.i; el.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; });
  grid.addEventListener("dragover", (e) => { const el = e.target.closest(".photo"); if (el && dragFrom !== null) { e.preventDefault(); $$(".photo", grid).forEach((x) => x.classList.toggle("over", x === el)); } });
  grid.addEventListener("drop", (e) => {
    const el = e.target.closest(".photo");
    if (!el || dragFrom === null) return;
    e.preventDefault();
    const to = +el.dataset.i;
    const [moved] = photos.splice(dragFrom, 1);
    photos.splice(to, 0, moved);
    dragFrom = null;
    dirty = true;
    renderPhotos();
  });
  grid.addEventListener("dragend", () => { dragFrom = null; renderPhotos(); });
  renderPhotos();

  /* brochure */
  function renderBrochure() {
    const box = $("#brochureBox");
    const current = brochureFile ? { name: brochureFile.name, size: brochureFile.size } : !removeBrochure && p.brochure;
    box.innerHTML = current
      ? `<span class="name">📄 ${esc(current.name)} <small class="muted">(${(current.size / 1024 / 1024).toFixed(1)} MB${brochureFile ? ", not saved yet" : ""})</small></span>
         ${!brochureFile && p.brochure ? `<a class="btn ghost sm" href="${esc(p.brochure.url)}" target="_blank" rel="noopener">Open</a>` : ""}
         <label class="btn ghost sm">Replace<input type="file" accept="application/pdf" hidden data-broch></label>
         <button type="button" class="btn danger sm" data-rmbroch>Remove</button>`
      : `<span class="name muted">No brochure yet</span><label class="btn green sm">Upload PDF<input type="file" accept="application/pdf" hidden data-broch></label>`;
  }
  $("#brochureBox").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) return toast("Please choose a PDF file.", true);
    if (f.size > 25 * 1024 * 1024) return toast("The brochure must be under 25 MB.", true);
    brochureFile = f; removeBrochure = false; dirty = true; renderBrochure();
  });
  $("#brochureBox").addEventListener("click", (e) => {
    if (!e.target.closest("[data-rmbroch]")) return;
    if (brochureFile) brochureFile = null; else removeBrochure = true;
    dirty = true;
    renderBrochure();
  });
  renderBrochure();

  /* delete */
  $("#delBtn")?.addEventListener("click", async () => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try { await api(`/api/admin/properties/${p.id}`, { method: "DELETE" }); dirty = false; toast("Property deleted"); location.hash = "#properties"; }
    catch (ex) { toast(ex.message, true); }
  });

  /* save with upload progress */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const missing = [["title", "Property name"], ["place", "Village / town"], ["price", "Price"], ["size", "Area"]].find(([k]) => !String(f[k].value).trim());
    if (missing) { toast(`${missing[1]} is required.`, true); f[missing[0]].focus(); return; }
    if (!(+f.price.value > 0)) { toast("Price must be more than 0.", true); f.price.focus(); return; }
    if (!photos.length && !confirm("This property has no photos. Save anyway?")) return;

    const data = {
      title: f.title.value.trim(), type: f.type.value, district: f.district.value, place: f.place.value.trim(), price: f.price.value,
      size: f.size.value.trim(), near: f.near.value.trim(), story: f.story.value.trim(), description: f.description.value.trim(),
      water: f.water.value.trim(), road: f.road.value.trim(), power: f.power.value.trim(), mapUrl: f.mapUrl.value.trim(), status: f.status.value,
      tags: f.tags.value.split("\n").map((s) => s.trim()).filter(Boolean),
      amenities: f.amenities.value.split("\n").map((s) => s.trim()).filter(Boolean),
      papers: $$("input[name=papers]:checked", form).map((x) => x.value),
      published: f.published.checked, featured: f.featured.checked,
    };
    const fd = toFormData(data);
    let n = 0;
    const order = photos.map((ph) => {
      if (ph.file) { fd.append("images", ph.file, ph.file.name); return `new:${n++}`; }
      return ph.src;
    });
    fd.append("order", JSON.stringify(order));
    if (brochureFile) fd.append("brochure", brochureFile, brochureFile.name);
    if (removeBrochure) fd.append("removeBrochure", "true");

    const btn = $("#saveBtn"), prog = $("#prog");
    btn.disabled = true;
    btn.textContent = "Saving…";
    prog.hidden = false;
    const xhr = new XMLHttpRequest();
    xhr.open(isNew ? "POST" : "PUT", isNew ? "/api/admin/properties" : `/api/admin/properties/${p.id}`);
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) $("i", prog).style.width = `${(ev.loaded / ev.total) * 100}%`; };
    xhr.onload = () => {
      let res = {};
      try { res = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status === 401) { showLogin(); return; }
      if (xhr.status >= 200 && xhr.status < 300) {
        dirty = false;
        photos.forEach((ph) => ph.url && URL.revokeObjectURL(ph.url));
        toast(isNew ? "Property published!" : "Changes saved");
        location.hash = "#properties";
      } else {
        toast(res.error || "Could not save. Please try again.", true);
        btn.disabled = false; btn.textContent = isNew ? "Publish property" : "Save changes"; prog.hidden = true;
      }
    };
    xhr.onerror = () => { toast("Network error. Check your connection and try again.", true); btn.disabled = false; btn.textContent = "Try again"; prog.hidden = true; };
    xhr.send(fd);
  });
}

/* ---------------- enquiries ---------------- */
async function enquiries() {
  setTitle("Enquiries & Visits");
  view().innerHTML = `<p class="muted">Loading…</p>`;
  const list = await api("/api/admin/enquiries");
  view().innerHTML = `
    <div class="toolbar">
      <input class="grow" id="eSearch" placeholder="Search name, phone or property…" />
      <select id="eKind"><option value="">All types</option><option value="visit">Site visits</option><option value="callback">Call backs</option><option value="brochure">Brochure downloads</option></select>
      <select id="eStatus"><option value="">Any status</option>${ENQ_STATUS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>
      <a class="btn ghost" href="/api/admin/enquiries.csv">Download CSV</a>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>Received</th><th>Type</th><th>Person</th><th>About</th><th>Visit</th><th>Status</th><th>Note</th><th></th></tr></thead>
      <tbody id="eRows"></tbody>
    </table></div>`;
  const waReply = (e) => {
    const num = e.phone.replace(/\D/g, "");
    const msg = e.kind === "visit"
      ? `Namaskar ${e.name}! This is Koknat Me. Confirming your site visit${e.propertyTitle ? ` for ${e.propertyTitle}` : ""} on ${e.date}, ${e.slot}.`
      : `Namaskar ${e.name}! This is Koknat Me, following up on your enquiry${e.propertyTitle ? ` about ${e.propertyTitle}` : ""}.`;
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  };
  const rows = () => {
    const q = $("#eSearch").value.toLowerCase(), k = $("#eKind").value, s = $("#eStatus").value;
    const f = list.filter((e) => (!k || e.kind === k) && (!s || e.status === s) && (!q || `${e.name} ${e.phone} ${e.propertyTitle} ${e.interest}`.toLowerCase().includes(q)));
    $("#eRows").innerHTML = f.length ? f.map((e) => `
      <tr data-id="${esc(e.id)}">
        <td class="t-sub">${when(e.createdAt)}</td>
        <td><span class="pill ${e.kind}">${KIND[e.kind]}</span></td>
        <td><div class="t-title">${esc(e.name)}</div><div class="t-sub"><a href="tel:${esc(e.phone)}">${esc(e.phone)}</a>${e.whatsappOptIn ? " · WhatsApp OK" : ""}</div></td>
        <td>${e.propertySlug ? `<a href="/property/${esc(e.propertySlug)}" target="_blank" rel="noopener">${esc(e.propertyTitle)}</a>` : esc(e.interest || "General")}${e.area ? `<div class="t-sub">${esc(e.area)}</div>` : ""}${e.message ? `<div class="enq-msg">${esc(e.message)}</div>` : ""}</td>
        <td>${e.date ? `<b>${esc(e.date)}</b><div class="t-sub">${esc(e.slot)} · ${esc(e.pickup)}</div>` : "—"}</td>
        <td><select class="inline" data-act="status">${ENQ_STATUS.map(([v, l]) => `<option value="${v}" ${e.status === v ? "selected" : ""}>${l}</option>`).join("")}</select></td>
        <td><input class="note-input" data-act="note" value="${esc(e.note)}" placeholder="Add a note…" maxlength="2000" /></td>
        <td><div class="actions"><a class="btn wa sm" href="${esc(waReply(e))}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost sm" href="tel:${esc(e.phone)}">Call</a><button class="btn danger sm" data-act="delete" aria-label="Delete">✕</button></div></td>
      </tr>`).join("") : `<tr><td colspan="8" class="empty">No enquiries yet.</td></tr>`;
  };
  ["eSearch", "eKind", "eStatus"].forEach((id) => $("#" + id).addEventListener("input", rows));
  rows();
  const tbody = $("#eRows");
  tbody.addEventListener("change", async (e) => {
    const tr = e.target.closest("tr"), item = list.find((x) => x.id === tr?.dataset.id);
    if (!item) return;
    const act = e.target.dataset.act;
    try {
      const patch = act === "status" ? { status: e.target.value } : act === "note" ? { note: e.target.value } : null;
      if (!patch) return;
      Object.assign(item, await api(`/api/admin/enquiries/${item.id}`, { method: "PATCH", json: patch }));
      toast("Saved");
      refreshCount();
    } catch (ex) { toast(ex.message, true); }
  });
  tbody.addEventListener("click", async (e) => {
    if (e.target.dataset.act !== "delete") return;
    const tr = e.target.closest("tr"), item = list.find((x) => x.id === tr.dataset.id);
    if (!confirm(`Delete the enquiry from ${item.name}?`)) return;
    try { await api(`/api/admin/enquiries/${item.id}`, { method: "DELETE" }); list.splice(list.indexOf(item), 1); rows(); refreshCount(); toast("Deleted"); }
    catch (ex) { toast(ex.message, true); }
  });
}

/* ---------------- settings ---------------- */
async function settings() {
  setTitle("Contact & WhatsApp");
  const s = await api("/api/admin/settings");
  view().innerHTML = `
    <form class="panel" id="sForm" style="max-width:720px">
      <h3>These details appear across the website</h3>
      <div class="fields">
        <div class="field full"><label for="s-wa">WhatsApp number * <small>with country code, digits only, e.g. 919876543210</small></label><input id="s-wa" name="whatsapp" inputmode="numeric" value="${esc(s.whatsapp)}" placeholder="919876543210" /></div>
        <div class="field"><label for="s-phone">Phone (for Call buttons)</label><input id="s-phone" name="phone" value="${esc(s.phone)}" placeholder="+91 98765 43210" /></div>
        <div class="field"><label for="s-email">Email</label><input id="s-email" name="email" type="email" value="${esc(s.email)}" /></div>
        <div class="field full"><label for="s-addr">Office address</label><textarea id="s-addr" name="address" style="min-height:70px">${esc(s.address)}</textarea></div>
        <div class="field"><label for="s-ig">Instagram link</label><input id="s-ig" name="instagram" type="url" value="${esc(s.instagram)}" placeholder="https://instagram.com/…" /></div>
        <div class="field"><label for="s-fb">Facebook link</label><input id="s-fb" name="facebook" type="url" value="${esc(s.facebook)}" /></div>
        <div class="field"><label for="s-yt">YouTube link</label><input id="s-yt" name="youtube" type="url" value="${esc(s.youtube)}" /></div>
      </div>
      <div class="actions" style="margin-top:18px"><button class="btn primary" type="submit">Save</button><a class="btn wa" id="waTest" target="_blank" rel="noopener">Test WhatsApp link</a></div>
    </form>`;
  const form = $("#sForm");
  const updateTest = () => { const n = form.whatsapp.value.replace(/\D/g, ""); $("#waTest").href = n ? `https://wa.me/${n}?text=${encodeURIComponent("Test message from the Koknat Me website")}` : "#"; };
  form.whatsapp.addEventListener("input", updateTest);
  updateTest();
  form.addEventListener("input", () => (dirty = true));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(form));
    const wa = body.whatsapp.replace(/\D/g, "");
    if (wa && wa.length === 10) { toast("Add the country code: for India, put 91 in front (e.g. 91" + wa + ").", true); return; }
    try { await api("/api/admin/settings", { method: "PUT", json: body }); dirty = false; toast("Saved. The website now uses these details."); }
    catch (ex) { toast(ex.message, true); }
  });
}

boot();
