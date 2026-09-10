/* ===== 1. GRAB THE ELEMENTS ONCE ===== */
const navLinks  = document.querySelectorAll(".nav-link");
const tabPanels = document.querySelectorAll(".tab-panel");
const navToggle = document.getElementById("navToggle");
const navMenu   = document.getElementById("navLinks");

/* ===== 2. THE TAB SWITCHER ===== */
function switchTab(tabName) {
  // highlight the matching nav button, un-highlight the rest
  navLinks.forEach(link => {
    link.classList.toggle("active", link.dataset.tab === tabName);
  });

  // show the matching panel, hide the rest
  tabPanels.forEach(panel => {
    panel.classList.toggle("active", panel.id === "tab-" + tabName);
  });

  // close the mobile menu after a choice
  navMenu.classList.remove("open");
  if (tabName === "home")   renderHome();
  if (tabName === "passes") renderPassesList();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ===== 3. WIRE UP THE EVENTS ===== */
navLinks.forEach(link => {
  link.addEventListener("click", () => switchTab(link.dataset.tab));
});

navToggle.addEventListener("click", () => {
  navMenu.classList.toggle("open");
});

/* ===== 4. APP STATE ===== */
const state = {
  name:   "",
  roll:   "",
  photo:  "",
  artists: [],      // ["a1", "a3"]
  food:    {},      // { f1: 2, f4: 1 }
  games:   [],      // ["g1"]
  passId:  null     // "p2"
};

/* ===== 5. WIZARD ===== */
const STEP_TITLES = [
  "Your Details",
  "Choose Your Artists",
  "Pick Your Food",
  "Games & Activities",
  "Select Your Pass",
  "Review Your Ticket"
];

const TOTAL_STEPS = STEP_TITLES.length;
let currentStep = 1;

const wizSteps    = document.querySelectorAll(".wizard-step");
const wizCount    = document.getElementById("wizCount");
const wizTitle    = document.getElementById("wizTitle");
const progressFill = document.getElementById("progressFill");
const btnBack     = document.getElementById("btnBack");
const btnNext     = document.getElementById("btnNext");

function goToStep(n) {
  currentStep = Math.min(Math.max(n, 1), TOTAL_STEPS);

  // show the matching step panel
  wizSteps.forEach(step => {
    step.classList.toggle("active", Number(step.dataset.step) === currentStep);
  });

  // header + progress bar
  wizCount.textContent = `Step ${currentStep} of ${TOTAL_STEPS}`;
  wizTitle.textContent = STEP_TITLES[currentStep - 1];
  progressFill.style.width = (currentStep / TOTAL_STEPS) * 100 + "%";

  // footer buttons
  btnBack.disabled = currentStep === 1;
  btnNext.textContent =
    currentStep === TOTAL_STEPS ? "Generate Ticket 🎟️" : "Next →";
    if (currentStep === 6) renderReview();
    document.getElementById("wizard").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

btnBack.addEventListener("click", () => goToStep(currentStep - 1));
// btnNext.addEventListener("click", () => goToStep(currentStep + 1));
btnNext.addEventListener("click", handleNext);

// goToStep(1);

/* ===== 6. DETAILS FORM ===== */
const inName   = document.getElementById("inName");
const inRoll   = document.getElementById("inRoll");
const inPhoto  = document.getElementById("inPhoto");
const errName  = document.getElementById("errName");
const errRoll  = document.getElementById("errRoll");
const errPhoto = document.getElementById("errPhoto");

const avatarImg    = document.getElementById("avatarImg");
const avatarEmpty  = document.getElementById("avatarEmpty");
const avatarStatus = document.getElementById("avatarStatus");

let photoOk = false;

function setError(input, errEl, msg) {
  errEl.textContent = msg || "";
  input.classList.toggle("invalid", Boolean(msg));
}

/* --- bind inputs to state --- */
inName.addEventListener("input", () => {
  state.name = inName.value.trim();
  setError(inName, errName, "");
});

inRoll.addEventListener("input", () => {
  state.roll = inRoll.value.trim().toUpperCase();
  setError(inRoll, errRoll, "");
});

let photoTimer;
inPhoto.addEventListener("input", () => {
  state.photo = inPhoto.value.trim();
  setError(inPhoto, errPhoto, "");
  clearTimeout(photoTimer);
  photoTimer = setTimeout(previewPhoto, 500);
});

/* --- the image probe --- */
function previewPhoto() {
  const url = state.photo;
  photoOk = false;

  if (!url) {
    avatarImg.classList.add("hidden");
    avatarEmpty.classList.remove("hidden");
    avatarStatus.textContent = "Awaiting a link…";
    return;
  }

  avatarStatus.textContent = "Loading…";

  const probe = new Image();

  probe.onload = () => {
    avatarImg.src = url;
    avatarImg.classList.remove("hidden");
    avatarEmpty.classList.add("hidden");
    avatarStatus.textContent = "✅ Looks good";
    photoOk = true;
  };

  probe.onerror = () => {
    avatarImg.classList.add("hidden");
    avatarEmpty.classList.remove("hidden");
    avatarStatus.textContent = "❌ Couldn't load that image";
    photoOk = false;
  };

  probe.src = url;
}

/* ===== 7. VALIDATION ===== */
function validateDetails() {
  let ok = true;

  if (state.name.length < 3) {
    setError(inName, errName, "Enter your full name (at least 3 characters).");
    ok = false;
  }

  if (!/^[A-Z0-9]{5,15}$/.test(state.roll)) {
    setError(inRoll, errRoll, "5–15 letters or digits, e.g. 21CS10045.");
    ok = false;
  }

  if (!state.photo) {
    setError(inPhoto, errPhoto, "Paste a photo URL.");
    ok = false;
  } else if (!photoOk) {
    setError(inPhoto, errPhoto, "That image link didn't load. Try another.");
    ok = false;
  }

  return ok;
}

function validateStep(n) {
  showStepError("");

  if (n === 1) return validateDetails();

  if (n === 2 && state.artists.length === 0) {
    showStepError("Select at least one artist to continue.");
    return false;
  }

  if (n === 5 && !state.passId) {
    showStepError("Please choose a pass to continue.");
    return false;
  }

  return true;
}

function handleNext() {
  if (!validateStep(currentStep)) return;

  if (currentStep === TOTAL_STEPS) {
    generateTicket();
    return;
  }

  goToStep(currentStep + 1);
}

/* ===== 8. SHARED STEP ERROR ===== */
const stepError = document.getElementById("stepError");

function showStepError(msg) {
  stepError.textContent = msg || "";
  stepError.classList.toggle("hidden", !msg);
}

/* ===== 9. ARTISTS ===== */
const artistGrid  = document.getElementById("artistGrid");
const artistCount = document.getElementById("artistCount");

function renderArtists() {
  artistGrid.innerHTML = ARTISTS.map(a => {
    const isSelected = state.artists.includes(a.id);
    return `
      <article class="card ${isSelected ? "selected" : ""}" data-id="${a.id}">
        <img class="card-img" src="${a.img}" alt="${a.name}" loading="lazy">
        <div class="card-body">
          <h3 class="card-title">${a.name}</h3>
          <p class="card-sub">${a.genre}</p>
          <div class="card-foot">
            <span class="price">${FEST.currency}${a.price}</span>
            <span class="tick">${isSelected ? "✓ Added" : "+ Add"}</span>
          </div>
        </div>
      </article>`;
  }).join("");

  const n = state.artists.length;
  artistCount.textContent = n
    ? `${n} artist${n > 1 ? "s" : ""} selected`
    : "No artists selected yet";
}

function toggleArtist(id) {
  toggleInArray(state.artists, id);
  renderArtists();
  showStepError("");
}

/* ONE listener on the container — survives every redraw */
artistGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  toggleArtist(card.dataset.id);
});

/* ===== 10. MONEY FORMATTER (used everywhere from here on) ===== */
function money(n) {
  return FEST.currency + n.toLocaleString("en-IN");
}

/* ===== 11. FOOD ===== */
const foodList     = document.getElementById("foodList");
const foodSubtotalEl = document.getElementById("foodSubtotal");

function foodSubtotal() {
  return Object.entries(state.food).reduce(
    (sum, [id, qty]) => sum + findById(FOOD, id).price * qty,
    0
  );
}

function renderFood() {
  foodList.innerHTML = FOOD.map(f => {
    const qty = state.food[f.id] || 0;
    return `
      <div class="pick-row ${qty ? "active" : ""}" data-id="${f.id}">
        <span class="pick-emoji">${f.emoji}</span>
        <div class="pick-info">
          <span class="pick-name">${f.name}</span>
          <span class="pick-price">${money(f.price)} each</span>
        </div>
        <div class="qty">
          <button class="qty-btn" data-action="dec" ${qty ? "" : "disabled"} aria-label="Remove one">−</button>
          <span class="qty-val">${qty}</span>
          <button class="qty-btn" data-action="inc" aria-label="Add one">+</button>
        </div>
      </div>`;
  }).join("");

  foodSubtotalEl.textContent = money(foodSubtotal());
}

function changeFood(id, delta) {
  const next = (state.food[id] || 0) + delta;

  if (next <= 0) {
    delete state.food[id];
  } else if (next <= 10) {
    state.food[id] = next;
  }

  renderFood();
}

foodList.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;

  const row = btn.closest(".pick-row");
  changeFood(row.dataset.id, btn.dataset.action === "inc" ? 1 : -1);
});

/* ===== 12. SHARED ARRAY TOGGLE ===== */
function toggleInArray(arr, id) {
  const i = arr.indexOf(id);
  if (i === -1) {
    arr.push(id);
  } else {
    arr.splice(i, 1);
  }
}

/* ===== 13. GAMES ===== */
const gameList       = document.getElementById("gameList");
const gameSubtotalEl = document.getElementById("gameSubtotal");

function gamesSubtotal() {
  return state.games.reduce(
    (sum, id) => sum + findById(GAMES, id).price,
    0
  );
}

function renderGames() {
  gameList.innerHTML = GAMES.map(g => {
    const isOn = state.games.includes(g.id);
    return `
      <div class="pick-row clickable ${isOn ? "active" : ""}" data-id="${g.id}">
        <span class="pick-emoji">${g.emoji}</span>
        <div class="pick-info">
          <span class="pick-name">${g.name}</span>
          <span class="pick-price">${money(g.price)}</span>
        </div>
        <button class="pick-toggle">${isOn ? "✓ Added" : "+ Add"}</button>
      </div>`;
  }).join("");

  gameSubtotalEl.textContent = money(gamesSubtotal());
}

gameList.addEventListener("click", (e) => {
  const row = e.target.closest(".pick-row");
  if (!row) return;

  toggleInArray(state.games, row.dataset.id);
  renderGames();
});

/* ===== 14. PASSES ===== */
const passGrid = document.getElementById("passGrid");

function renderPasses() {
  passGrid.innerHTML = PASSES.map(p => {
    const isOn = state.passId === p.id;
    return `
      <article class="pass-card ${isOn ? "selected" : ""}"
               style="--tier: ${p.accent}"
               data-id="${p.id}">
        <span class="pass-check">✓</span>
        <h3 class="pass-tier">${p.tier}</h3>
        <p class="pass-price">${money(p.price)}</p>
        <ul class="pass-perks">
          ${p.perks.map(perk => `<li>${perk}</li>`).join("")}
        </ul>
      </article>`;
  }).join("");
}

passGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".pass-card");
  if (!card) return;

  state.passId = card.dataset.id;   // assignment — no toggle needed
  renderPasses();
  showStepError("");
});

/* ===== 15. HELPERS ===== */
function esc(str) {
  return String(str).replace(/[&<>"]/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
  );
}

function moneySigned(n) {
  return (n < 0 ? "− " : "") + money(Math.abs(n));
}

/* ===== 16. THE PRICE ENGINE ===== */
function calcPrice() {
  const pass       = findById(PASSES, state.passId);
  const passPrice  = pass ? pass.price : 0;
  const rate       = pass ? pass.foodDiscount : 0;

  const artistsTotal = state.artists.reduce(
    (s, id) => s + findById(ARTISTS, id).price, 0
  );
  const foodTotal  = foodSubtotal();
  const gamesTotal = gamesSubtotal();

  const foodDiscount = Math.round(foodTotal * rate);
  const subtotal = passPrice + artistsTotal + foodTotal + gamesTotal - foodDiscount;
  const total    = subtotal + FEST.bookingFee;

  return { pass, passPrice, rate, artistsTotal, foodTotal,
           gamesTotal, foodDiscount, subtotal, total };
}

/* ===== 17. REVIEW ===== */
const reviewBox = document.getElementById("reviewBox");

function orNone(html, msg) {
  return html || `<li class="muted-line">${msg}</li>`;
}

function renderReview() {
  const p = calcPrice();

  if (!p.pass) {
    reviewBox.innerHTML = `<p class="muted-line">Choose a pass first.</p>`;
    return;
  }

  const artistLines = state.artists
    .map(id => findById(ARTISTS, id))
    .map(a => `<li><span>${a.name} · ${a.genre}</span><span>${money(a.price)}</span></li>`)
    .join("");

  const foodLines = Object.entries(state.food)
    .map(([id, qty]) => {
      const f = findById(FOOD, id);
      return `<li><span>${f.emoji} ${f.name} × ${qty}</span><span>${money(f.price * qty)}</span></li>`;
    })
    .join("");

  const gameLines = state.games
    .map(id => findById(GAMES, id))
    .map(g => `<li><span>${g.emoji} ${g.name}</span><span>${money(g.price)}</span></li>`)
    .join("");

  const rows = [
    [`${p.pass.tier} Pass`, p.passPrice, ""],
    [`Artists (${state.artists.length})`, p.artistsTotal, ""]
  ];
  if (p.foodTotal)    rows.push(["Food", p.foodTotal, ""]);
  if (p.foodDiscount) rows.push([`${p.pass.tier} food discount (${p.rate * 100}%)`, -p.foodDiscount, "discount"]);
  if (p.gamesTotal)   rows.push(["Games & activities", p.gamesTotal, ""]);
  rows.push(["Booking fee", FEST.bookingFee, ""]);

  const bdRows = rows.map(([label, value, cls]) =>
    `<div class="bd-row ${cls}"><span>${label}</span><span>${moneySigned(value)}</span></div>`
  ).join("");

  reviewBox.innerHTML = `
    <div class="review-grid">

      <div>
        <div class="rv-card">
          <div class="rv-head">
            <h3>Your Details</h3>
            <button class="edit-btn" data-goto="1">Edit</button>
          </div>
          <div class="rv-person">
            <img class="rv-photo" src="${esc(state.photo)}" alt="${esc(state.name)}">
            <div>
              <h4>${esc(state.name)}</h4>
              <span>Roll No: ${esc(state.roll)}</span>
            </div>
          </div>
        </div>

        <div class="rv-card">
          <div class="rv-head">
            <h3>Artists</h3>
            <button class="edit-btn" data-goto="2">Edit</button>
          </div>
          <ul class="rv-list">${orNone(artistLines, "No artists selected")}</ul>
        </div>

        <div class="rv-card">
          <div class="rv-head">
            <h3>Food</h3>
            <button class="edit-btn" data-goto="3">Edit</button>
          </div>
          <ul class="rv-list">${orNone(foodLines, "No food added")}</ul>
        </div>

        <div class="rv-card">
          <div class="rv-head">
            <h3>Games &amp; Activities</h3>
            <button class="edit-btn" data-goto="4">Edit</button>
          </div>
          <ul class="rv-list">${orNone(gameLines, "No games added")}</ul>
        </div>
      </div>

      <div class="breakdown">
        <div class="rv-head">
          <h3>Price Breakdown</h3>
          <button class="edit-btn" data-goto="5">Change pass</button>
        </div>
        ${bdRows}
        <div class="bd-total">
          <span>Total payable</span>
          <strong>${money(p.total)}</strong>
        </div>
      </div>

    </div>`;
}

/* jump back to any step from the review */
reviewBox.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-goto]");
  if (!btn) return;
  goToStep(Number(btn.dataset.goto));
});

/* ===== 18. TICKET ===== */
const ticketView = document.getElementById("ticketView");
const wizardEl   = document.getElementById("wizard");

let lastTicket = null;

function makeTicketId() {
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FEST26-${time}${rand}`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

/* snapshot the current state into a standalone record */
function buildTicket() {
  const p = calcPrice();

  return {
    id:       makeTicketId(),
    issuedAt: new Date().toISOString(),

    name:  state.name,
    roll:  state.roll,
    photo: state.photo,

    passTier:   p.pass.tier,
    passAccent: p.pass.accent,

    artists: state.artists.map(id => findById(ARTISTS, id).name),
    games:   state.games.map(id => findById(GAMES, id).name),
    food:    Object.entries(state.food).map(([id, qty]) => {
      const f = findById(FOOD, id);
      return { name: f.name, emoji: f.emoji, qty };
    }),

    total: p.total
  };
}

function renderTicket(t, opts = {}) {
  const heading = opts.heading ?? `
      <div class="ticket-success">
        <h2>🎉 Your pass is ready!</h2>
        <p>Show this at the gate. Keep your Ticket ID safe.</p>
      </div>`;

  const actions = opts.actions ??
    `<button class="btn btn-ghost" data-action="restart">Generate Another</button>
    <button class="btn btn-primary" data-action="print">🖨️ Save as PDF</button>`;

  const artistText = t.artists.join(", ") || "—";
  const gameText   = t.games.join(", ") || "—";
  const foodText   = t.food.length
    ? t.food.map(f => `${f.emoji} ${f.name} × ${f.qty}`).join(", ")
    : "—";

  return `
    <div class="ticket-wrap">

      ${heading}

      <div class="ticket" style="--tier: ${t.passAccent}">

        <div class="tk-top">
          <div>
            <div class="tk-brand">FEST<span>2026</span></div>
            <div class="tk-sub">${FEST.tagline} · ${FEST.dates}</div>
          </div>
          <span class="tk-tier">${t.passTier}</span>
        </div>

        <div class="tk-main">
          <img class="tk-photo" ${photoAttrs(t.photo, t.name)}>
          <div>
            <h3 class="tk-name">${esc(t.name)}</h3>
            <div class="tk-roll">Roll No: ${esc(t.roll)}</div>
            <div class="tk-id">${t.id}</div>
          </div>
        </div>

        <div class="tk-perf"></div>

        <div class="tk-secs">
          <div>
            <div class="tk-label">Artists</div>
            <div class="tk-val">${artistText}</div>
          </div>
          <div>
            <div class="tk-label">Food</div>
            <div class="tk-val">${foodText}</div>
          </div>
          <div>
            <div class="tk-label">Games &amp; Activities</div>
            <div class="tk-val">${gameText}</div>
          </div>
          <div>
            <div class="tk-label">Venue</div>
            <div class="tk-val">${FEST.venue}</div>
          </div>
        </div>

        <div class="tk-foot">
          <div>
            <div class="tk-label">Total Paid</div>
            <div class="tk-total">${money(t.total)}</div>
          </div>
          <div class="tk-issued">Issued<br>${formatDate(t.issuedAt)}</div>
        </div>

      </div>

      <div class="ticket-actions">
        ${actions}
      </div>

    </div>`;
}

function generateTicket() {
  lastTicket = buildTicket();
  addPass(lastTicket);
  ticketView.innerHTML = renderTicket(lastTicket);

  wizardEl.classList.add("hidden");
  ticketView.classList.remove("hidden");
  renderPassesList();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetWizard() {
  state.name = "";
  state.roll = "";
  state.photo = "";
  state.artists = [];
  state.food = {};
  state.games = [];
  state.passId = null;

  inName.value = "";
  inRoll.value = "";
  inPhoto.value = "";
  photoOk = false;
  previewPhoto();

  renderArtists();
  renderFood();
  renderGames();
  renderPasses();

  ticketView.classList.add("hidden");
  wizardEl.classList.remove("hidden");
  goToStep(1);
}

ticketView.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  if (btn.dataset.action === "restart") resetWizard();
});

/* ===== 19. STORAGE LAYER ===== */
const STORAGE_KEY = "fest2026_passes";

function loadPasses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (err) {
    console.warn("Stored passes were unreadable, starting fresh.", err);
    return [];
  }
}

function savePasses(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn("Could not save passes.", err);
  }
}

function addPass(ticket) {
  const list = loadPasses();
  list.unshift(ticket);          // newest first
  savePasses(list);
}

function removePass(id) {
  savePasses(loadPasses().filter(t => t.id !== id));
}

/* ===== 20. MY PASSES TAB ===== */
const passesList = document.getElementById("passesList");
const passDetail = document.getElementById("passDetail");

function renderPassesList() {
  const list = loadPasses();

  passDetail.classList.add("hidden");
  passesList.classList.remove("hidden");

  if (!list.length) {
    passesList.innerHTML = `
      <div class="empty-state">
        <div class="empty-emoji">🎫</div>
        <h3>No passes yet</h3>
        <p>Create your first pass and it will be archived here.</p>
        <button class="btn btn-primary" data-action="go-generate">Generate a Pass</button>
      </div>`;
    return;
  }

  passesList.innerHTML = `
    <div class="saved-list">
      ${list.map(t => {
        const n = t.artists.length;
        return `
        <div class="saved-row" style="--tier: ${t.passAccent}">
          <img class="saved-photo" ${photoAttrs(t.photo, t.name)}>
          <div class="saved-info">
            <strong>${esc(t.name)}</strong>
            <span class="saved-id">${t.id}</span>
            <span class="saved-meta">${t.passTier} · ${n} artist${n !== 1 ? "s" : ""} · ${formatDate(t.issuedAt)}</span>
          </div>
          <div class="saved-right">
            <span class="saved-total">${money(t.total)}</span>
            <div class="saved-actions">
              <button class="edit-btn" data-action="view" data-id="${t.id}">View</button>
              <button class="edit-btn danger" data-action="delete" data-id="${t.id}">Delete</button>
            </div>
          </div>
        </div>`;
      }).join("")}
    </div>`;
}

function viewPass(id) {
  const t = loadPasses().find(x => x.id === id);
  if (!t) return;

  passDetail.innerHTML = renderTicket(t, {
    heading: "",
    actions: `<button class="btn btn-ghost" data-action="back-to-list">← All Passes</button>
    <button class="btn btn-primary" data-action="print">🖨️ Save as PDF</button>`
  });

  passesList.classList.add("hidden");
  passDetail.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* one listener for the whole tab — covers list AND detail */
document.getElementById("tab-passes").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;

  if (action === "view") {
    viewPass(btn.dataset.id);
  } else if (action === "delete") {
    if (confirm("Delete this pass? This cannot be undone.")) {
      removePass(btn.dataset.id);
      renderPassesList();
    }
  } else if (action === "back-to-list") {
    renderPassesList();
  } else if (action === "go-generate") {
    switchTab("generate");
  }
});
/* ===== 21. HOME TAB ===== */
const heroMeta   = document.getElementById("heroMeta");
const homeStats  = document.getElementById("homeStats");
const homePasses = document.getElementById("homePasses");

function renderHome() {
  heroMeta.textContent = `${FEST.dates} · ${FEST.venue}`;

  const saved = loadPasses();

  const stats = [
    [ARTISTS.length,                "Artists performing"],
    [FOOD.length + GAMES.length,    "Stalls & activities"],
    [PASSES.length,                 "Pass tiers"],
    [saved.length,                  "Passes on this device"]
  ];

  homeStats.innerHTML = stats.map(([value, label]) =>
    `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`
  ).join("");

  homePasses.innerHTML = PASSES.map(p => `
    <article class="pass-card static" style="--tier: ${p.accent}">
      <h3 class="pass-tier">${p.tier}</h3>
      <p class="pass-price">${money(p.price)}</p>
      <ul class="pass-perks">
        ${p.perks.map(perk => `<li>${perk}</li>`).join("")}
      </ul>
    </article>`
  ).join("");
}

document.getElementById("tab-home").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  if (btn.dataset.action === "go-generate") switchTab("generate");
  if (btn.dataset.action === "go-passes")   switchTab("passes");
});

/* ===== 22. IMAGE FALLBACK ===== */
const FALLBACK_PHOTO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E" +
  "%3Crect width='200' height='200' fill='%23e2e8f0'/%3E" +
  "%3Ctext x='100' y='128' font-size='84' text-anchor='middle' fill='%2394a3b8'%3E?%3C/text%3E%3C/svg%3E";

function photoAttrs(url, alt) {
  return `src="${esc(url)}" alt="${esc(alt)}" ` +
         `onerror="this.onerror=null;this.src='${FALLBACK_PHOTO}'"`;
}

/* ===== 23. PRINT ===== */
document.addEventListener("click", (e) => {
  if (e.target.closest('[data-action="print"]')) window.print();
});

/* ===== INIT — always last ===== */
function init() {
  goToStep(1);
  renderArtists();
  renderFood();
  renderGames();
  renderPasses();
  renderPassesList();
  renderHome();
}

init();