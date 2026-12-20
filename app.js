// Logique interactive de la borne Carter-Cash Huile Moteur
// Parcours en 5 étapes sans immatriculation :
// 1. Marque -> 2. Modèle -> 3. Année -> 4. Carburant -> 5. Cylindrée -> Écran Huile Moteur (Kilométrage + Viscosité)

(function () {
  const DATA = window.CARTER_DATA;

  const state = {
    // Ouvre directement sur l'étape 1 (choix de la marque sans plaque)
    view: "selector", // "selector" | "oils"
    selectedVehicle: null, // { brand, model, year, fuel, engine }
    km: 150000,

    // État du sélecteur 6 étapes
    selectorStep: 1, // 1: Marque, 2: Modèle, 3: Année, 4: Carburant, 5: Cylindrée, 6: FAP
    selectedRegion: "all", // "all" | "france" | "asia" | "germany" | "europe" | "america"
    draftBrandId: null,
    draftModelId: null,
    draftYear: null,
    draftFuel: null,
    draftEngine: null,
    searchQuery: "",

    // Filtres & Tri sur l'écran Huile Moteur
    selectedViscosity: "ALL",
    sortBy: "recommended", // "recommended" | "viscosity" | "price"
    formatFilter: "all", // "all" | "5" | "1" | "fap"
    onlyInStock: false
  };

  const els = {
    liveTime: document.getElementById("liveTime"),
    liveDate: document.getElementById("liveDate"),
    fullscreenBtn: document.getElementById("fullscreenBtn"),
    dismissPortraitBtn: document.getElementById("dismissPortraitBtn"),
    changeVehicleBtn: document.getElementById("changeVehicleBtn"),
    vehicleSummary: document.getElementById("vehicleSummary"),
    homeBtn: document.getElementById("homeBtn"),
    backBtn: document.getElementById("backBtn"),
    subnavTitle: document.getElementById("subnavTitle"),
    stockFilterBtn: document.getElementById("stockFilterBtn"),
    stockCountVal: document.getElementById("stockCountVal"),
    stockBtnLabel: document.getElementById("stockBtnLabel"),

    selectorScreen: document.getElementById("selectorScreen"),
    selectorStepper: document.getElementById("selectorStepper"),
    vehicleSearchInput: document.getElementById("vehicleSearchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    selectorBody: document.getElementById("selectorBody"),
    quickPresetChips: document.getElementById("quickPresetChips"),

    oilsScreen: document.getElementById("oilsScreen"),
    kmMinusBtn: document.getElementById("kmMinusBtn"),
    kmPlusBtn: document.getElementById("kmPlusBtn"),
    kmExactDisplay: document.getElementById("kmExactDisplay"),
    kmPresets: document.getElementById("kmPresets"),
    kmAdviceBox: document.getElementById("kmAdviceBox"),
    sortButtons: document.getElementById("sortButtons"),
    formatButtons: document.getElementById("formatButtons"),
    viscAllBtn: document.getElementById("viscAllBtn"),
    viscosityList: document.getElementById("viscosityList"),
    oilCardsTrack: document.getElementById("oilCardsTrack"),
    scrollLeftBtn: document.getElementById("scrollLeftBtn"),
    scrollRightBtn: document.getElementById("scrollRightBtn"),
    redScrollTrack: document.getElementById("redScrollTrack"),
    redScrollThumb: document.getElementById("redScrollThumb"),
    cardsCounter: document.getElementById("cardsCounter"),

    oilModalBackdrop: document.getElementById("oilModalBackdrop"),
    oilModalTitle: document.getElementById("oilModalTitle"),
    oilModalBody: document.getElementById("oilModalBody"),
    closeOilModalBtn: document.getElementById("closeOilModalBtn"),

    vehicleModalBackdrop: document.getElementById("vehicleModalBackdrop"),
    vehicleModalTitle: document.getElementById("vehicleModalTitle"),
    vehicleModalBody: document.getElementById("vehicleModalBody"),
    closeVehicleModalBtn: document.getElementById("closeVehicleModalBtn")
  };

  // =========================================================================
  // UTILITAIRES MÉTIER
  // =========================================================================
  function getBrand(id) {
    return DATA.BRANDS.find((b) => b.id === id) || null;
  }

  function getModel(brand, modelId) {
    if (!brand) return null;
    return brand.models.find((m) => m.id === modelId) || null;
  }

  function formatKm(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " km";
  }

  function formatPriceParts(price) {
    const fixed = price.toFixed(2).replace(".", ",");
    const [euros, cents] = fixed.split(",");
    return { euros, cents };
  }

  function normalizeNormStr(str) {
    return str.toUpperCase().replace(/\s+/g, "").replace(/[()]/g, "");
  }

  function hasNormMatch(oil, engine) {
    if (!engine) return false;
    const engCompact = normalizeNormStr(engine.oemNorm);
    const normRegex = /\b(?:FPW9\.55535\/03|B71\s?\d{4}|RN\d{2,4}|50[1245789]\.\d{2}|LL-0[14]|LL-17|229\.\d{1,2}|226\.51|M2C\d{3}-[ABDE]|9\.55535-[A-Z0-9]+|DEXOS\s?2|API\s?SP|GF-6A|A5\/B5|A3\/B4|A3\/B3|C[2345])\b/g;
    const engCodes = (engine.oemNorm.toUpperCase().match(normRegex) || []).map(normalizeNormStr);

    return oil.norms.some((n) => {
      const nCompact = normalizeNormStr(n);
      if (engCompact.includes(nCompact) || nCompact.includes(engCompact)) return true;
      const nCodes = (n.toUpperCase().match(normRegex) || []).map(normalizeNormStr);
      return nCodes.some((c) => engCodes.includes(c));
    });
  }

  function isFuelCompatible(oil, engine) {
    const oilMot = oil.motorisation.toLowerCase();
    const engFuel = engine.fuel.toLowerCase();
    if (oilMot === "diesel fap" && !engFuel.includes("diesel")) return false;
    if (oilMot === "essence / hybride" && engFuel === "diesel") return false;
    return true;
  }

  function evaluateOilForVehicle(oil, engine, km) {
    const bracket = DATA.getBracketForKm(km);
    const recVisc = engine.recommendedByKm[bracket.id];
    const allowed = engine.allowedViscosities.includes(oil.viscosity);
    const fapBlocked = engine.fap && !oil.fap;
    const normMatch = hasNormMatch(oil, engine);
    const withinKmRange = km >= oil.mileageRange[0] && km <= oil.mileageRange[1];

    let status = "other";
    let badgeText = "";
    let score = 0;

    if (fapBlocked) {
      status = "warn-fap";
      badgeText = "NON FAP";
      score = -100;
    } else if (oil.viscosity === recVisc && (normMatch || withinKmRange)) {
      status = normMatch && withinKmRange ? "ideal" : (withinKmRange ? "ideal" : "compat");
      badgeText = normMatch ? "★ IDÉAL KM" : (withinKmRange ? "★ IDÉAL KM" : "COMPATIBLE");
      score =
        100 +
        (normMatch ? 40 : 0) +
        (withinKmRange ? 20 : -15) +
        (oil.volumeL === 5 ? 10 : 0) +
        (oil.inStock ? 8 : -20);
    } else if (allowed) {
      status = "compat";
      badgeText = normMatch ? "NORME OK" : "COMPATIBLE";
      score =
        50 +
        (normMatch ? 30 : 0) +
        (withinKmRange ? 10 : -5) +
        (oil.volumeL === 5 ? 8 : 0) +
        (oil.inStock ? 6 : -20);
    } else {
      status = "other";
      badgeText = "";
      score = 10 + (oil.inStock ? 4 : -20);
    }

    return { status, badgeText, score, recVisc, normMatch, fapBlocked, allowed, withinKmRange };
  }

  // =========================================================================
  // GÉNÉRATEURS VISUELS SVG (BIDONS D'HUILE + QR CODES)
  // =========================================================================
  function renderOilCanSvg(oil) {
    const style = oil.canStyle || "areca-grey";
    const is1L = oil.volumeL === 1;

    if (is1L) {
      const isCastrol = style.includes("castrol");
      const bodyFill = isCastrol ? "#2f7d32" : "#3a3f47";
      const capFill = isCastrol ? "#cc1f26" : "#1f2228";
      const labelBg = isCastrol ? "#f6f7f0" : "#1c2331";
      const accent = isCastrol ? "#d4af37" : "#78b82a";
      return `
        <svg class="oil-can-svg" viewBox="0 0 90 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="33" y="4" width="22" height="10" rx="2.5" fill="${capFill}"/>
          <path d="M35 14 L53 14 L67 34 L67 110 C67 114 64 116 60 116 L28 116 C24 116 21 114 21 110 L21 36 Z" fill="${bodyFill}" stroke="#1c1f24" stroke-width="1.5"/>
          <path d="M56 36 C61 36 62 42 62 52 L62 66 C62 72 58 75 55 75" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="3" stroke-linecap="round"/>
          <rect x="26" y="42" width="36" height="58" rx="4" fill="${labelBg}"/>
          <rect x="26" y="42" width="36" height="14" rx="3" fill="${isCastrol ? '#1e6e24' : '#d42027'}"/>
          <text x="44" y="52" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="8.5">${oil.brand.slice(0, 7)}</text>
          <text x="44" y="68" text-anchor="middle" fill="${isCastrol ? '#1c1e22' : '#ffffff'}" font-family="Montserrat,sans-serif" font-weight="900" font-size="8">${oil.canBadge}</text>
          <rect x="29" y="75" width="30" height="13" rx="2.5" fill="${accent}"/>
          <text x="44" y="84.5" text-anchor="middle" fill="#121417" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.5">${oil.viscosity}</text>
          <text x="44" y="96" text-anchor="middle" fill="${isCastrol ? '#444' : '#cfd4dc'}" font-family="Roboto,sans-serif" font-weight="700" font-size="7">1L</text>
        </svg>
      `;
    }

    const palettes = {
      "areca-grey": { body: "#4b5158", shade: "#363b41", cap: "#17202b", label: "#1d2738", topBand: "#d42027", botBand: "#79b82a", txt: "#ffffff" },
      "areca-silver": { body: "#9aa1aa", shade: "#7d848d", cap: "#1d232b", label: "#1f2a3c", topBand: "#d42027", botBand: "#e0b71f", txt: "#ffffff" },
      "areca-mineral": { body: "#5d5a53", shade: "#45423c", cap: "#a81d22", label: "#24221e", topBand: "#d4881a", botBand: "#c92027", txt: "#ffffff" },
      "castrol-gold-5l": { body: "#c99f2c", shade: "#a8821d", cap: "#cc1f26", label: "#1d1f23", topBand: "#267d31", botBand: "#e0ba38", txt: "#ffffff" },
      "castrol-white": { body: "#dfe3e8", shade: "#c5cbd3", cap: "#cc1f26", label: "#ffffff", topBand: "#267d31", botBand: "#cc1f26", txt: "#1d1f23" },
      "total-silver": { body: "#aeb4bc", shade: "#8e959e", cap: "#cc1f26", label: "#f6f7f9", topBand: "#d91f26", botBand: "#1a4ea8", txt: "#1c2026" },
      "total-blue": { body: "#265599", shade: "#1b3f75", cap: "#d91f26", label: "#f7f9fc", topBand: "#0087c8", botBand: "#78b82a", txt: "#142642" },
      "elf-blue": { body: "#243a7a", shade: "#192a59", cap: "#d42027", label: "#f4f6fa", topBand: "#d42027", botBand: "#2055b8", txt: "#162040" }
    };

    const p = palettes[style] || palettes["areca-grey"];

    return `
      <svg class="oil-can-svg" viewBox="0 0 116 122" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="22" y="6" width="18" height="10" rx="2.5" fill="${p.cap}"/>
        <path d="M20 18 L66 15 C84 14 96 22 99 39 L104 99 C105 110 99 116 89 116 L24 116 C15 116 11 110 11 101 L12 31 C12 23 15 18 20 18 Z" fill="${p.body}" stroke="#22262b" stroke-width="1.6"/>
        <path d="M84 19 C92 22 97 29 99 40 L103 99 C104 108 99 115 90 115 L84 115 Z" fill="${p.shade}" opacity="0.5"/>
        <path d="M77 32 C85 33 89 40 90 51 L91 66 C91 71 87 74 82 74 C78 74 76 70 76 65 L75 39 C75 34 75 32 77 32 Z" fill="#eceef0" stroke="#2d3138" stroke-width="1.5"/>
        <rect x="19" y="38" width="54" height="67" rx="5" fill="${p.label}" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>
        <rect x="21" y="41" width="50" height="15" rx="3" fill="${p.topBand}"/>
        <text x="46" y="51.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="8.5">${oil.brand.slice(0, 9)}</text>
        <text x="46" y="67.5" text-anchor="middle" fill="${p.txt}" font-family="Montserrat,sans-serif" font-weight="800" font-size="8.5">${oil.canBadge}</text>
        <text x="46" y="77.5" text-anchor="middle" fill="${p.txt}" opacity="0.82" font-family="Roboto,sans-serif" font-weight="700" font-size="6.8">${oil.canSub}</text>
        <rect x="21" y="84" width="50" height="18" rx="3" fill="${p.botBand}"/>
        <text x="41" y="96" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="10">${oil.viscosity}</text>
        <text x="64" y="96" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="800" font-size="7.5">5L</text>
      </svg>
    `;
  }

  function renderQrSvg(seedStr) {
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 21;
    let rects = "";

    function isFinder(r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    }

    function drawFinder(ox, oy) {
      return `
        <rect x="${ox}" y="${oy}" width="7" height="7" fill="#111"/>
        <rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" fill="#fff"/>
        <rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" fill="#111"/>
      `;
    }

    rects += drawFinder(0, 0) + drawFinder(size - 7, 0) + drawFinder(0, size - 7);

    let s = Math.abs(hash) || 12345;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) continue;
        if ((r === 7 && c < 8) || (c === 7 && r < 8)) continue;
        if ((r === 7 && c >= size - 8) || (c === size - 8 && r < 8)) continue;
        if ((r === size - 8 && c < 8) || (c === 7 && r >= size - 8)) continue;

        s = (s * 1664525 + 1013904223) >>> 0;
        if ((s & 7) < 4) {
          rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#151619"/>`;
        }
      }
    }

    return `<svg class="oil-qr-svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-label="QR Code référence ${seedStr}">${rects}</svg>`;
  }

  // =========================================================================
  // HORLOGE FRANÇAISE EN DIRECT
  // =========================================================================
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const mins = String(now.getMinutes()).padStart(2, "0");
    const days = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    const months = [
      "janvier", "février", "mars", "avril", "mai", "juin",
      "juillet", "août", "septembre", "octobre", "novembre", "décembre"
    ];
    els.liveTime.textContent = `${hours}:${mins}`;
    els.liveDate.textContent = `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`;
  }

  // =========================================================================
  // EN-TÊTE VÉHICULE + CHROME
  // =========================================================================
  function renderHeader() {
    const sel = state.selectedVehicle;
    if (!sel) {
      els.vehicleSummary.innerHTML = `
        <div class="vehicle-empty-state">
          <div class="vehicle-empty-title">SÉLECTIONNEZ VOTRE VÉHICULE</div>
          <div class="vehicle-empty-sub">1. Marque → 2. Modèle → 3. Année → 4. Carburant → 5. Cylindrée → 6. FAP</div>
        </div>
      `;
      return;
    }

    const { brand, model, engine } = sel;
    els.vehicleSummary.innerHTML = `
      <div class="vehicle-brand-row">
        <span class="vehicle-brand-name">${brand.name}</span>
        <button type="button" class="vehicle-info-qbtn" id="openVehicleInfoBtn" title="Fiche technique & préconisations huile">?</button>
      </div>
      <div class="vehicle-model-name">${model.name}</div>
      <div class="vehicle-engine-line">${engine.label}</div>
      <div class="vehicle-meta-line">
        <span>${engine.dateLabel} - Dépollution : ${engine.fap ? "OUI" : "NON"}</span>
        <span class="header-km-pill">⏱ ${formatKm(state.km)}</span>
      </div>
    `;

    const infoBtn = document.getElementById("openVehicleInfoBtn");
    if (infoBtn) {
      infoBtn.addEventListener("click", openVehicleModal);
    }
  }

  function renderViewChrome() {
    const isOils = state.view === "oils";
    els.selectorScreen.classList.toggle("hidden", isOils);
    els.oilsScreen.classList.toggle("hidden", !isOils);

    if (isOils) {
      els.subnavTitle.textContent = "HUILE MOTEUR";
      els.stockFilterBtn.classList.remove("dimmed");
    } else {
      const titles = {
        1: "1. CHOISISSEZ LA MARQUE",
        2: "2. CHOISISSEZ LE MODÈLE",
        3: "3. CHOISISSEZ L'ANNÉE",
        4: "4. ESSENCE, DIESEL OU HYBRIDE",
        5: "5. CHOISISSEZ LA CYLINDRÉE",
        6: "6. AVEC OU SANS FAP (DÉPOLLUTION)"
      };
      els.subnavTitle.textContent = titles[state.selectorStep] || "CHOISIR UN VÉHICULE";
      els.stockFilterBtn.classList.add("dimmed");
    }
  }

  // =========================================================================
  // SÉLECTEUR 5 ÉTAPES : MARQUE -> MODÈLE -> ANNÉE -> CARBURANT -> CYLINDRÉE
  // =========================================================================
  function openSelector(initialStep = 1) {
    state.view = "selector";
    state.selectorStep = initialStep;
    state.searchQuery = "";
    els.vehicleSearchInput.value = "";
    els.clearSearchBtn.classList.add("hidden");

    if (initialStep === 1) {
      state.draftBrandId = null;
      state.draftModelId = null;
      state.draftYear = null;
      state.draftFuel = null;
      state.draftEngine = null;
    }

    renderViewChrome();
    renderSelector();
  }

  function renderSelector() {
    renderViewChrome();

    // Fil d'Ariane 5 étapes
    const stepPills = els.selectorStepper.querySelectorAll(".step-pill");
    stepPills.forEach((pill) => {
      const s = Number(pill.dataset.step);
      pill.classList.remove("active", "completed");
      if (s === state.selectorStep) {
        pill.classList.add("active");
      } else if (s < state.selectorStep) {
        pill.classList.add("completed");
      }
    });

    // Raccourcis rapides en bas
    els.quickPresetChips.innerHTML = DATA.QUICK_PRESETS.map((p) => {
      const b = getBrand(p.brandId);
      const mod = getModel(b, p.modelId);
      if (!b || !mod) return "";
      return `
        <button type="button" class="quick-chip" data-brand="${p.brandId}" data-model="${p.modelId}" data-year="${p.year}" data-fuel="${p.fuel}" data-km="${p.km}">
          ${b.name} ${mod.name} (${p.year} • ${p.fuel})
        </button>
      `;
    }).join("");

    els.quickPresetChips.querySelectorAll(".quick-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = getBrand(btn.dataset.brand);
        const mod = getModel(b, btn.dataset.model);
        const year = Number(btn.dataset.year);
        const fuel = btn.dataset.fuel;
        const km = Number(btn.dataset.km);
        const engines = DATA.getCylindreesFor(b, mod, year, fuel);
        applyVehicleSelection(b, mod, year, fuel, engines[0], km);
      });
    });

    // Recherche globale instantanée (marque ou modèle)
    const q = state.searchQuery.trim().toLowerCase();
    if (q.length > 0) {
      renderSearchResults(q);
      return;
    }

    if (state.selectorStep === 1) renderStep1Brands();
    else if (state.selectorStep === 2) renderStep2Models();
    else if (state.selectorStep === 3) renderStep3Years();
    else if (state.selectorStep === 4) renderStep4Fuel();
    else if (state.selectorStep === 5) renderStep5Cylindree();
    else renderStep6Fap();
  }

  function renderSearchResults(q) {
    const matches = [];
    DATA.BRANDS.forEach((brand) => {
      brand.models.forEach((model) => {
        if (`${brand.name} ${model.name}`.toLowerCase().includes(q)) {
          matches.push({ brand, model });
        }
      });
    });

    if (matches.length === 0) {
      els.selectorBody.innerHTML = `
        <div class="empty-oils-card">
          <h3>Aucun modèle trouvé pour « ${state.searchQuery} »</h3>
          <p>Essayez une marque ou un modèle (ex : Kia, Sportage, Clio, C3 Picasso, Q3, 208, Yaris, Golf, Tucson...).</p>
        </div>
      `;
      return;
    }

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>Modèles trouvés (${matches.length})</span>
        <span class="sub-hint">Cliquez sur un modèle pour choisir l'année</span>
      </div>
      <div class="model-grid">
        ${matches.map(({ brand, model }) => `
          <button type="button" class="model-tile" data-brand="${brand.id}" data-model="${model.id}">
            <span class="model-tile-brand">${brand.name}</span>
            <span class="model-tile-name">${model.name}</span>
          </button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".model-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftBrandId = tile.dataset.brand;
        state.draftModelId = tile.dataset.model;
        state.draftYear = null;
        state.draftFuel = null;
        state.searchQuery = "";
        els.vehicleSearchInput.value = "";
        els.clearSearchBtn.classList.add("hidden");
        state.selectorStep = 3;
        renderSelector();
      });
    });
  }

  // ÉTAPE 1 : MARQUES SEULEMENT
  function renderStep1Brands() {
    const regions = [
      { id: "all", label: `Toutes (${DATA.BRANDS.length})` },
      { id: "france", label: "Françaises" },
      { id: "asia", label: "Asiatiques (Kia, Hyundai, Japon...)" },
      { id: "germany", label: "Allemandes" },
      { id: "europe", label: "Autres Europe" },
      { id: "america", label: "Américaines" }
    ];

    const filteredBrands =
      state.selectedRegion === "all"
        ? DATA.BRANDS
        : DATA.BRANDS.filter((b) => b.region === state.selectedRegion);

    els.selectorBody.innerHTML = `
      <div class="region-filter-bar">
        ${regions.map((r) => `
          <button type="button" class="region-pill ${state.selectedRegion === r.id ? "active" : ""}" data-region="${r.id}">${r.label}</button>
        `).join("")}
      </div>
      <div class="brand-grid">
        ${filteredBrands.map((b) => `
          <button type="button" class="brand-tile" data-brand="${b.id}">
            <span class="brand-badge-emblem" style="background:${b.accent}">${b.name.slice(0, 2)}</span>
            <span class="brand-tile-name">${b.name}</span>
            <span class="brand-tile-count">${b.models.length} modèles</span>
          </button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".region-pill[data-region]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedRegion = btn.dataset.region;
        renderStep1Brands();
      });
    });

    els.selectorBody.querySelectorAll(".brand-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftBrandId = tile.dataset.brand;
        state.draftModelId = null;
        state.draftYear = null;
        state.draftFuel = null;
        state.selectorStep = 2;
        renderSelector();
      });
    });
  }

  // ÉTAPE 2 : MODÈLES SEULEMENT (1 bouton par modèle individuel)
  function renderStep2Models() {
    const brand = getBrand(state.draftBrandId);
    if (!brand) {
      state.selectorStep = 1;
      renderSelector();
      return;
    }

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>${brand.name} — Choisissez le modèle (${brand.models.length})</span>
        <span class="sub-hint">Modèle uniquement — l'année se choisit à l'étape suivante</span>
      </div>
      <div class="model-grid">
        ${brand.models.map((mod) => `
          <button type="button" class="model-tile" data-model="${mod.id}">
            <span class="model-tile-brand">${brand.name}</span>
            <span class="model-tile-name">${mod.name}</span>
          </button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".model-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftModelId = tile.dataset.model;
        state.draftYear = null;
        state.draftFuel = null;
        state.selectorStep = 3;
        renderSelector();
      });
    });
  }

  // ÉTAPE 3 : ANNÉE DU VÉHICULE
  function renderStep3Years() {
    const brand = getBrand(state.draftBrandId);
    const model = getModel(brand, state.draftModelId);
    if (!brand || !model) {
      state.selectorStep = 2;
      renderSelector();
      return;
    }

    const years = [];
    for (let y = model.yearEnd; y >= model.yearStart; y--) {
      years.push(y);
    }

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>${brand.name} ${model.name} — Choisissez l'année de mise en circulation</span>
        <span class="sub-hint">De ${model.yearStart} à ${model.yearEnd}</span>
      </div>
      <div class="year-grid">
        ${years.map((y) => `
          <button type="button" class="year-tile" data-year="${y}">${y}</button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".year-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftYear = Number(tile.dataset.year);
        state.draftFuel = null;
        state.selectorStep = 4;
        renderSelector();
      });
    });
  }

  // ÉTAPE 4 : ESSENCE, DIESEL, HYBRIDE OU GPL
  function renderStep4Fuel() {
    const brand = getBrand(state.draftBrandId);
    const model = getModel(brand, state.draftModelId);
    if (!brand || !model || !state.draftYear) {
      state.selectorStep = 3;
      renderSelector();
      return;
    }

    const fuelMeta = {
      Essence: { badge: "SP", bg: "#1c8c3d", sub: "Sans Plomb 95 / 98 / E10" },
      Diesel: { badge: "B7", bg: "#c99600", sub: "Gazole (avec ou sans FAP)" },
      Hybride: { badge: "HYB", bg: "#1864ab", sub: "Hybride Essence / Rechargeable" },
      GPL: { badge: "GPL", bg: "#2b6cb0", sub: "Essence + GPL / ECO-G" }
    };

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>${brand.name} ${model.name} (${state.draftYear}) — Choisissez le carburant</span>
        <span class="sub-hint">Essence, Diesel ou Hybride</span>
      </div>
      <div class="fuel-grid">
        ${model.fuels.map((f) => {
          const meta = fuelMeta[f] || { badge: f.slice(0, 3).toUpperCase(), bg: "#1f1c6b", sub: "" };
          return `
            <button type="button" class="fuel-tile" data-fuel="${f}">
              <span class="fuel-badge-icon" style="background:${meta.bg}">${meta.badge}</span>
              <span class="fuel-tile-name">${f}</span>
              <span class="fuel-tile-sub">${meta.sub}</span>
            </button>
          `;
        }).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".fuel-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftFuel = tile.dataset.fuel;
        state.selectorStep = 5;
        renderSelector();
      });
    });
  }

  // ÉTAPE 5 : CYLINDRÉE -> ÉTAPE 6 : AVEC OU SANS FAP
  function renderStep5Cylindree() {
    const brand = getBrand(state.draftBrandId);
    const model = getModel(brand, state.draftModelId);
    if (!brand || !model || !state.draftYear || !state.draftFuel) {
      state.selectorStep = 4;
      renderSelector();
      return;
    }

    const engines = DATA.getCylindreesFor(brand, model, state.draftYear, state.draftFuel);

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>${brand.name} ${model.name} (${state.draftYear} • ${state.draftFuel}) — Choisissez la cylindrée</span>
        <span class="sub-hint">Étape suivante : Avec ou Sans FAP</span>
      </div>
      <div class="cylindree-grid">
        ${engines.map((eng, idx) => `
          <button type="button" class="cylindree-card" data-idx="${idx}">
            <span class="cyl-pill">${eng.displacement}</span>
            <div class="cyl-info">
              <div class="cyl-title">${eng.label}</div>
              <div class="cyl-meta">
                <span>Norme : ${eng.oemNorm}</span>
                <span>Carter : ${eng.capacityL.toString().replace(".", ",")} L</span>
              </div>
            </div>
          </button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".cylindree-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.draftEngine = engines[Number(card.dataset.idx)];
        state.selectorStep = 6;
        renderSelector();
      });
    });
  }

  // ÉTAPE 6 : AVEC FAP OU SANS FAP -> OUVERTURE DES HUILES COMPATIBLES
  function applyFapChoiceToEngine(baseEngine, hasFap) {
    const cleanLabel = baseEngine.label.replace(/\s*\((?:Sans FAP|Avec FAP|FAP)\)/gi, "").trim();
    const eng = Object.assign({}, baseEngine, {
      label: cleanLabel,
      fap: hasFap,
      recommendedByKm: Object.assign({}, baseEngine.recommendedByKm),
      adviceByKm: Object.assign({}, baseEngine.adviceByKm),
      allowedViscosities: baseEngine.allowedViscosities.slice()
    });

    if (hasFap && !baseEngine.fap) {
      // L'utilisateur indique AVEC FAP sur un moteur par défaut sans FAP -> sécurise en Low SAPS FAP!
      eng.allowedViscosities = eng.allowedViscosities.filter((v) => v !== "10W40" && v !== "15W40");
      if (!eng.allowedViscosities.includes("5W30")) eng.allowedViscosities.unshift("5W30");
      ["low", "mid", "high", "vhigh"].forEach((k) => {
        if (eng.recommendedByKm[k] === "10W40" || eng.recommendedByKm[k] === "15W40") {
          eng.recommendedByKm[k] = "5W30";
        }
      });
      eng.oemNorm = eng.oemNorm.includes("C2") || eng.oemNorm.includes("C3") || eng.oemNorm.includes("C4")
        ? eng.oemNorm
        : `${eng.oemNorm} (ACEA C2/C3 FAP)`;
      eng.adviceByKm.high = "Moteur > 150 000 km AVEC FAP : huile 5W30 C2/C3 (ou 5W40 C3) compatible FAP obligatoire pour ne pas colmater le filtre.";
      eng.adviceByKm.vhigh = "Fort kilométrage AVEC FAP : restez impérativement sur une huile Low SAPS compatible FAP (jamais de 10W40/15W40).";
    } else if (!hasFap && baseEngine.fap) {
      // L'utilisateur indique SANS FAP -> autorise 5W40 / 10W40 pour les forts kilométrages
      if (!eng.allowedViscosities.includes("5W40")) eng.allowedViscosities.push("5W40");
      if (!eng.allowedViscosities.includes("10W40")) eng.allowedViscosities.push("10W40");
      eng.recommendedByKm.high = "5W40";
      eng.recommendedByKm.vhigh = "10W40";
      eng.adviceByKm.high = "Moteur > 150 000 km SANS FAP : passer en 5W40 renforce le film d'huile à chaud et limite la consommation d'huile.";
      eng.adviceByKm.vhigh = "Fort kilométrage (> 220 000 km) SANS FAP : une 10W40 semi-synthèse ou 5W40 compense l'usure mécanique.";
    }

    return eng;
  }

  function renderStep6Fap() {
    const brand = getBrand(state.draftBrandId);
    const model = getModel(brand, state.draftModelId);
    const eng = state.draftEngine;
    if (!brand || !model || !state.draftYear || !state.draftFuel || !eng) {
      state.selectorStep = 5;
      renderSelector();
      return;
    }

    const likelyFap = Boolean(eng.fap);

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>${brand.name} ${model.name} (${state.draftYear} • ${eng.displacement} ${state.draftFuel}) — Votre véhicule a-t-il un FAP ?</span>
        <span class="sub-hint">Filtre à particules (Dépollution) — indispensable pour choisir la bonne huile</span>
      </div>
      <div class="fap-choice-grid">
        <button type="button" class="fap-choice-card ${likelyFap ? "is-likely" : ""}" data-fap="yes">
          ${likelyFap ? `<span class="fap-likely-pill">★ Probable (${state.draftYear})</span>` : ""}
          <span class="fap-big-emblem yes">AVEC FAP</span>
          <span class="fap-choice-title">Dépollution : OUI</span>
          <span class="fap-choice-desc">
            Véhicule équipé d'un filtre à particules (Diesel Euro 5/6 dès 2010–2011 ou Essence récent GPF).<br/>
            <strong>Huile COMPATIBLE FAP (Low SAPS C2/C3/C4/C5) obligatoire.</strong>
          </span>
        </button>

        <button type="button" class="fap-choice-card ${!likelyFap ? "is-likely" : ""}" data-fap="no">
          ${!likelyFap ? `<span class="fap-likely-pill">★ Probable (${state.draftYear})</span>` : ""}
          <span class="fap-big-emblem no">SANS FAP</span>
          <span class="fap-choice-title">Dépollution : NON</span>
          <span class="fap-choice-desc">
            Véhicule sans filtre à particules (Diesel ancien, Essence sans GPF ou Hybride classique).<br/>
            <strong>Huiles 5W30, 5W40 ou 10W40 autorisées selon le kilométrage.</strong>
          </span>
        </button>
      </div>
    `;

    els.selectorBody.querySelectorAll(".fap-choice-card").forEach((card) => {
      card.addEventListener("click", () => {
        const hasFap = card.dataset.fap === "yes";
        const finalEngine = applyFapChoiceToEngine(eng, hasFap);
        applyVehicleSelection(brand, model, state.draftYear, state.draftFuel, finalEngine, state.km);
      });
    });
  }

  function applyVehicleSelection(brand, model, year, fuel, engine, km) {
    state.selectedVehicle = { brand, model, year, fuel, engine };
    state.km = km || 150000;
    state.selectedViscosity = "ALL";
    state.formatFilter = "all";
    state.sortBy = "recommended";
    state.view = "oils";

    renderHeader();
    renderViewChrome();
    renderOilsScreen();
    els.oilCardsTrack.scrollLeft = 0;
  }

  // =========================================================================
  // ÉCRAN HUILE MOTEUR (KILOMÉTRAGE + VISCOSITÉ + CARTES BORNE)
  // =========================================================================
  function getFilteredAndSortedOils() {
    const sel = state.selectedVehicle;
    if (!sel) return [];
    const { engine } = sel;

    let list = DATA.OILS
      .filter((oil) => isFuelCompatible(oil, engine))
      .map((oil) => ({
        oil,
        evalInfo: evaluateOilForVehicle(oil, engine, state.km)
      }));

    if (state.selectedViscosity === "ALL" && engine.fap) {
      list = list.filter((item) => item.oil.fap);
    }

    if (state.selectedViscosity !== "ALL") {
      list = list.filter((item) => item.oil.viscosity === state.selectedViscosity);
    }

    if (state.formatFilter === "5") {
      list = list.filter((item) => item.oil.volumeL === 5);
    } else if (state.formatFilter === "1") {
      list = list.filter((item) => item.oil.volumeL === 1);
    } else if (state.formatFilter === "fap") {
      list = list.filter((item) => item.oil.fap);
    }

    if (state.onlyInStock) {
      list = list.filter((item) => item.oil.inStock);
    }

    if (state.sortBy === "recommended") {
      list.sort((a, b) => b.evalInfo.score - a.evalInfo.score || a.oil.price - b.oil.price);
    } else if (state.sortBy === "viscosity") {
      list.sort((a, b) => {
        const va = DATA.VISCOSITY_RANK[a.oil.viscosity] || 99;
        const vb = DATA.VISCOSITY_RANK[b.oil.viscosity] || 99;
        return va - vb || b.evalInfo.score - a.evalInfo.score;
      });
    } else if (state.sortBy === "price") {
      list.sort((a, b) => a.oil.price - b.oil.price);
    }

    return list;
  }

  function renderOilsScreen() {
    const sel = state.selectedVehicle;
    if (!sel) return;
    const { engine } = sel;
    const bracket = DATA.getBracketForKm(state.km);
    const recVisc = engine.recommendedByKm[bracket.id];

    // 1. Kilométrage
    els.kmExactDisplay.textContent = formatKm(state.km);
    els.kmPresets.innerHTML = DATA.MILEAGE_BRACKETS.map((b) => `
      <button type="button" class="km-preset-btn ${b.id === bracket.id ? "active" : ""}" data-km="${b.defaultKm}">
        ${b.shortLabel}
      </button>
    `).join("");

    els.kmPresets.querySelectorAll(".km-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.km = Number(btn.dataset.km);
        renderHeader();
        renderOilsScreen();
      });
    });

    // 2. Conseil Kilométrage
    const adviceText = engine.adviceByKm[bracket.id];
    els.kmAdviceBox.innerHTML = `
      <div class="advice-visc-badge">
        <small>Conseillé</small>
        <strong>${recVisc}</strong>
      </div>
      <div class="advice-text">
        <strong>${bracket.tag} (${formatKm(state.km)}) :</strong> ${adviceText}
      </div>
    `;

    // 3. Tri & Format
    els.sortButtons.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === state.sortBy);
    });
    els.formatButtons.querySelectorAll(".fmt-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fmt === state.formatFilter);
    });

    // 4. Sidebar Viscosité
    els.viscAllBtn.classList.toggle("active", state.selectedViscosity === "ALL");
    els.viscosityList.innerHTML = DATA.VISCOSITIES.map((visc) => {
      const matchingPool = DATA.OILS.filter((o) => {
        if (!isFuelCompatible(o, engine)) return false;
        if (o.viscosity !== visc) return false;
        if (engine.fap && !o.fap) return false;
        if (state.formatFilter === "5" && o.volumeL !== 5) return false;
        if (state.formatFilter === "1" && o.volumeL !== 1) return false;
        if (state.formatFilter === "fap" && !o.fap) return false;
        if (state.onlyInStock && !o.inStock) return false;
        return true;
      });
      const count = matchingPool.length;
      const isRec = visc === recVisc;
      const isAllowed = engine.allowedViscosities.includes(visc) && count > 0;
      const isActive = state.selectedViscosity === visc;
      return `
        <button type="button" class="visc-tile ${isActive ? "active" : ""} ${isRec ? "recommended" : ""} ${!isAllowed ? "disabled-visc" : ""}" data-visc="${visc}">
          ${isRec ? `<span class="visc-km-star">★ KM</span>` : ""}
          <span class="visc-code">${visc}</span>
          <span class="visc-meta">${count} réf.${engine.fap && count === 0 ? " FAP" : ""}</span>
        </button>
      `;
    }).join("");

    els.viscosityList.querySelectorAll(".visc-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const v = tile.dataset.visc;
        state.selectedViscosity = state.selectedViscosity === v ? "ALL" : v;
        renderOilsScreen();
        els.oilCardsTrack.scrollLeft = 0;
      });
    });

    // 5. Cartes produits
    const items = getFilteredAndSortedOils();
    const inStockTotal = items.filter((i) => i.oil.inStock).length;
    els.stockCountVal.textContent = inStockTotal;
    els.stockFilterBtn.classList.toggle("active-filter", state.onlyInStock);
    els.stockBtnLabel.textContent = state.onlyInStock ? "Stock seul" : "En stock";
    els.cardsCounter.textContent = `${items.length} produit${items.length > 1 ? "s" : ""}`;

    if (items.length === 0) {
      els.oilCardsTrack.innerHTML = `
        <div class="empty-oils-card">
          <h3>Aucune huile trouvée avec ces filtres</h3>
          <p>Essayez d'afficher toutes les viscosités ou tous les formats (5L / 1L).</p>
          <button type="button" id="resetFiltersBtn" class="btn-red-kiosk">Afficher toutes les huiles</button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.selectedViscosity = "ALL";
          state.formatFilter = "all";
          state.onlyInStock = false;
          renderOilsScreen();
        });
      }
      updateRedScrollbar();
      return;
    }

    els.oilCardsTrack.innerHTML = items.map(({ oil, evalInfo }) => {
      const { euros, cents } = formatPriceParts(oil.price);
      const primaryNorm = `${oil.acea} • ${oil.norms[0]}`;
      return `
        <article class="oil-card ${evalInfo.status === "ideal" ? "is-recommended-km" : ""}" data-oil-id="${oil.id}">
          ${oil.fap ? `
            <div class="fap-corner-badge">
              <span class="fap-small">COMPATIBLE</span>
              <span class="fap-big">FAP</span>
            </div>
          ` : ""}

          ${evalInfo.badgeText ? `
            <div class="km-match-ribbon ${evalInfo.status}">${evalInfo.badgeText}</div>
          ` : ""}

          <div class="oil-visual-wrap">${renderOilCanSvg(oil)}</div>
          <h2 class="oil-title">${oil.title}</h2>

          <div class="oil-specs-header">
            <span class="specs-heading">CARACTÉRISTIQUES</span>
            <button type="button" class="more-info-btn" data-oil-id="${oil.id}">&gt; En savoir +</button>
          </div>

          <div class="oil-specs-list">
            <div class="spec-row"><strong>Norme :</strong> ${primaryNorm}</div>
            <div class="spec-row"><strong>Viscosité :</strong> <span class="spec-visc-pill">${oil.viscosity}</span></div>
            <div class="spec-row"><strong>Motorisation :</strong> ${oil.motorisation}</div>
            <div class="spec-row"><strong>Kilométrage :</strong> ${oil.mileageLabel}</div>
          </div>

          <div class="oil-qr-wrap">${renderQrSvg(oil.ref)}</div>

          <div class="oil-card-footer">
            <div class="stock-ref-box ${oil.inStock ? "" : "out-of-stock"}">
              <span class="stock-status-txt">${oil.inStock ? "EN STOCK" : "INDISPONIBLE"}</span>
              <span class="ref-label-txt">Référence en rayon :</span>
              <span class="ref-code-pill">${oil.ref}</span>
            </div>
            <div class="price-box">
              <div class="price-red">
                <span class="price-euros">${euros}</span><span class="price-cents">,${cents}€</span>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");

    els.oilCardsTrack.querySelectorAll(".more-info-btn").forEach((btn) => {
      btn.addEventListener("click", () => openOilModal(btn.dataset.oilId));
    });

    requestAnimationFrame(updateRedScrollbar);
  }

  // =========================================================================
  // SCROLLBAR ROUGE EN BAS
  // =========================================================================
  function updateRedScrollbar() {
    const track = els.oilCardsTrack;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 2) {
      els.redScrollThumb.style.width = "100%";
      els.redScrollThumb.style.left = "0%";
      return;
    }
    const visibleRatio = Math.max(0.18, track.clientWidth / track.scrollWidth);
    const thumbPct = visibleRatio * 100;
    const scrollRatio = track.scrollLeft / maxScroll;
    const leftPct = scrollRatio * (100 - thumbPct);
    els.redScrollThumb.style.width = `${thumbPct}%`;
    els.redScrollThumb.style.left = `${leftPct}%`;
  }

  // =========================================================================
  // MODALES ("EN SAVOIR +" & "?")
  // =========================================================================
  function openOilModal(oilId) {
    const oil = DATA.OILS.find((o) => o.id === oilId);
    const sel = state.selectedVehicle;
    if (!oil || !sel) return;

    const { brand, model, engine } = sel;
    const evalInfo = evaluateOilForVehicle(oil, engine, state.km);
    const { euros, cents } = formatPriceParts(oil.price);
    const cansNeeded = Math.ceil(engine.capacityL / oil.volumeL);

    let verdictClass = "compat";
    let verdictText = `Cette huile ${oil.viscosity} est utilisable sur votre ${brand.name} ${model.name} (${engine.label}), pensez à vérifier la norme constructeur ${engine.oemNorm}.`;
    if (evalInfo.fapBlocked) {
      verdictClass = "warn";
      verdictText = `ATTENTION : Votre moteur est équipé d'un FAP (Dépollution : OUI). Cette huile n'est pas certifiée Low SAPS / FAP. Préférez une huile ${evalInfo.recVisc} portant la mention COMPATIBLE FAP.`;
    } else if (evalInfo.status === "ideal" && evalInfo.normMatch && evalInfo.withinKmRange) {
      verdictClass = "ideal";
      verdictText = `EXCELLENT CHOIX à ${formatKm(state.km)} : La viscosité ${oil.viscosity} et la norme constructeur (${engine.oemNorm}) correspondent exactement à votre ${brand.name} ${model.name}.`;
    } else if (evalInfo.status === "ideal") {
      verdictClass = "compat";
      verdictText = `Bonne viscosité (${oil.viscosity}) pour ${formatKm(state.km)}, vérifiez la norme constructeur exacte (${engine.oemNorm}) sur le bidon.`;
    } else if (!evalInfo.allowed) {
      verdictClass = "warn";
      verdictText = `Viscosité ${oil.viscosity} hors préconisation standard pour ce moteur. La viscosité recommandée à ${formatKm(state.km)} est ${evalInfo.recVisc}.`;
    }

    els.oilModalTitle.textContent = `${oil.brand} ${oil.viscosity} — Réf. rayon ${oil.ref}`;
    els.oilModalBody.innerHTML = `
      <div class="modal-oil-top">
        <div style="display:flex;justify-content:center">${renderOilCanSvg(oil)}</div>
        <div>
          <h3 style="font-family:Montserrat,sans-serif;font-size:17px;font-weight:900;margin-bottom:6px;">${oil.title}</h3>
          <p style="font-size:13.5px;color:#3d414a;line-height:1.4;margin-bottom:10px;">${oil.summary}</p>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span style="background:${oil.inStock ? '#72a024' : '#7b7f87'};color:#fff;font-family:Montserrat,sans-serif;font-weight:800;font-size:12px;padding:4px 10px;border-radius:5px;">
              ${oil.inStock ? `EN STOCK — Ris-Orangis (91) • ${oil.stockQty} bidons` : "INDISPONIBLE"}
            </span>
            <span style="font-family:Montserrat,sans-serif;font-weight:900;font-size:24px;color:#c82027;">${euros},${cents}€</span>
            <a href="${DATA.STORE_INFO.url}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#1f1c6b;text-decoration:underline;">Vérifier stock en direct ↗</a>
          </div>
        </div>
      </div>

      <div class="modal-km-verdict ${verdictClass}">
        <strong>Avis Kilométrage (${formatKm(state.km)}) :</strong> ${verdictText}
      </div>

      <div class="modal-specs-grid">
        <div><strong>Viscosité SAE :</strong> ${oil.viscosity}</div>
        <div><strong>Classification ACEA :</strong> ${oil.acea}</div>
        <div><strong>Compatible FAP :</strong> ${oil.fap ? "OUI (Low SAPS)" : "NON"}</div>
        <div><strong>Contenance bidon :</strong> ${oil.volumeL} litre${oil.volumeL > 1 ? "s" : ""}</div>
        <div><strong>Normes constructeurs :</strong> ${oil.norms.join(", ")}</div>
        <div><strong>Plage kilométrique :</strong> ${oil.mileageLabel}</div>
        <div><strong>Capacité carter véhicule :</strong> ${engine.capacityL.toString().replace(".", ",")} L</div>
        <div><strong>Quantité conseillée :</strong> ${cansNeeded} bidon${cansNeeded > 1 ? "s" : ""} (${cansNeeded * oil.volumeL} L)</div>
      </div>
    `;

    els.oilModalBackdrop.classList.remove("hidden");
  }

  function openVehicleModal() {
    const sel = state.selectedVehicle;
    if (!sel) return;
    const { brand, model, engine } = sel;
    const activeBracket = DATA.getBracketForKm(state.km);

    els.vehicleModalTitle.textContent = `${brand.name} ${model.name} — ${engine.label}`;
    els.vehicleModalBody.innerHTML = `
      <div class="modal-specs-grid">
        <div><strong>Marque / Modèle :</strong> ${brand.name} ${model.name}</div>
        <div><strong>Motorisation :</strong> ${engine.label}</div>
        <div><strong>Année :</strong> ${engine.dateLabel}</div>
        <div><strong>Dépollution (FAP) :</strong> ${engine.fap ? "OUI (Huile Low SAPS obligatoire)" : "NON"}</div>
        <div><strong>Norme constructeur :</strong> ${engine.oemNorm}</div>
        <div><strong>Capacité d'huile carter :</strong> ${engine.capacityL.toString().replace(".", ",")} litres</div>
      </div>

      <div>
        <h4 style="font-family:Montserrat,sans-serif;font-size:13.5px;font-weight:800;color:#1f1c6b;margin-bottom:8px;text-transform:uppercase;">
          Guide Viscosité selon le Kilométrage de ce moteur
        </h4>
        <table class="modal-km-table">
          <thead>
            <tr>
              <th>Tranche kilométrique</th>
              <th>Viscosité conseillée</th>
              <th>Conseil technique</th>
            </tr>
          </thead>
          <tbody>
            ${DATA.MILEAGE_BRACKETS.map((b) => `
              <tr class="${b.id === activeBracket.id ? "active-row" : ""}">
                <td>${b.label} ${b.id === activeBracket.id ? " (Actuel)" : ""}</td>
                <td><span class="spec-visc-pill">${engine.recommendedByKm[b.id]}</span></td>
                <td>${engine.adviceByKm[b.id]}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    els.vehicleModalBackdrop.classList.remove("hidden");
  }

  // =========================================================================
  // ÉCOUTEURS D'ÉVÉNEMENTS
  // =========================================================================
  function bindEvents() {
    els.changeVehicleBtn.addEventListener("click", () => openSelector(1));
    els.homeBtn.addEventListener("click", () => openSelector(1));

    // Bouton RETOUR : remonte proprement 6 -> 5 -> 4 -> 3 -> 2 -> 1
    els.backBtn.addEventListener("click", () => {
      if (state.view === "oils") {
        const sel = state.selectedVehicle;
        if (sel) {
          state.draftBrandId = sel.brand.id;
          state.draftModelId = sel.model.id;
          state.draftYear = sel.year;
          state.draftFuel = sel.fuel;
          state.draftEngine = sel.engine;
          openSelector(6);
        } else {
          openSelector(1);
        }
      } else {
        if (state.selectorStep > 1) {
          state.selectorStep -= 1;
          renderSelector();
        } else if (state.selectedVehicle) {
          state.view = "oils";
          renderViewChrome();
          renderOilsScreen();
        }
      }
    });

    // Clic sur les 6 pastilles d'étapes
    els.selectorStepper.querySelectorAll(".step-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const target = Number(pill.dataset.step);
        if (target === 1) {
          state.selectorStep = 1;
          renderSelector();
        } else if (target === 2 && state.draftBrandId) {
          state.selectorStep = 2;
          renderSelector();
        } else if (target === 3 && state.draftBrandId && state.draftModelId) {
          state.selectorStep = 3;
          renderSelector();
        } else if (target === 4 && state.draftYear) {
          state.selectorStep = 4;
          renderSelector();
        } else if (target === 5 && state.draftFuel) {
          state.selectorStep = 5;
          renderSelector();
        } else if (target === 6 && state.draftEngine) {
          state.selectorStep = 6;
          renderSelector();
        }
      });
    });

    // Recherche rapide
    els.vehicleSearchInput.addEventListener("input", () => {
      state.searchQuery = els.vehicleSearchInput.value;
      els.clearSearchBtn.classList.toggle("hidden", state.searchQuery.length === 0);
      renderSelector();
    });

    els.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      els.vehicleSearchInput.value = "";
      els.clearSearchBtn.classList.add("hidden");
      renderSelector();
    });

    // Filtre Stock
    els.stockFilterBtn.addEventListener("click", () => {
      state.onlyInStock = !state.onlyInStock;
      renderOilsScreen();
    });

    // Stepper Kilométrage
    els.kmMinusBtn.addEventListener("click", () => {
      state.km = Math.max(5000, state.km - 10000);
      renderHeader();
      renderOilsScreen();
    });

    els.kmPlusBtn.addEventListener("click", () => {
      state.km = Math.min(400000, state.km + 10000);
      renderHeader();
      renderOilsScreen();
    });

    // Tri & Format
    els.sortButtons.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sortBy = btn.dataset.sort;
        renderOilsScreen();
        els.oilCardsTrack.scrollLeft = 0;
      });
    });

    els.formatButtons.querySelectorAll(".fmt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.formatFilter = btn.dataset.fmt;
        renderOilsScreen();
        els.oilCardsTrack.scrollLeft = 0;
      });
    });

    els.viscAllBtn.addEventListener("click", () => {
      state.selectedViscosity = "ALL";
      renderOilsScreen();
      els.oilCardsTrack.scrollLeft = 0;
    });

    // Carrousel horizontal + scrollbar rouge
    els.oilCardsTrack.addEventListener("scroll", updateRedScrollbar);
    els.oilCardsTrack.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          els.oilCardsTrack.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    );

    els.scrollLeftBtn.addEventListener("click", () => {
      els.oilCardsTrack.scrollBy({ left: -320, behavior: "smooth" });
    });

    els.scrollRightBtn.addEventListener("click", () => {
      els.oilCardsTrack.scrollBy({ left: 320, behavior: "smooth" });
    });

    els.redScrollTrack.addEventListener("click", (e) => {
      const rect = els.redScrollTrack.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      const maxScroll = els.oilCardsTrack.scrollWidth - els.oilCardsTrack.clientWidth;
      els.oilCardsTrack.scrollTo({ left: ratio * maxScroll, behavior: "smooth" });
    });

    // Modales
    els.closeOilModalBtn.addEventListener("click", () => els.oilModalBackdrop.classList.add("hidden"));
    els.oilModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.oilModalBackdrop) els.oilModalBackdrop.classList.add("hidden");
    });

    els.closeVehicleModalBtn.addEventListener("click", () => els.vehicleModalBackdrop.classList.add("hidden"));
    els.vehicleModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.vehicleModalBackdrop) els.vehicleModalBackdrop.classList.add("hidden");
    });

    // Plein écran & portrait
    els.fullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    els.dismissPortraitBtn.addEventListener("click", () => {
      document.body.classList.add("ignore-portrait");
    });

    window.addEventListener("resize", updateRedScrollbar);
  }

  function init() {
    updateClock();
    setInterval(updateClock, 30000);
    bindEvents();
    renderHeader();
    renderViewChrome();
    renderSelector();
  }

  init();
})();
