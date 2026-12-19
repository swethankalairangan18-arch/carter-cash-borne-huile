// Logique interactive de la borne Carter-Cash Huile Moteur
// - Sélection par Marque / Modèle / Motorisation (sans immatriculation)
// - Système de kilométrage avec recommandation automatique de viscosité
// - Filtre & tri par viscosité, format (5L / 1L), FAP et stock

(function () {
  const DATA = window.CARTER_DATA;

  // État global de l'application
  const state = {
    view: "oils", // "oils" | "selector"
    // Véhicule sélectionné par défaut : Citroën C3 Picasso 1.6 HDi 90CV (identique à la photo f4)
    selectedBrandId: "citroen",
    selectedModelId: "citroen-c3-picasso",
    selectedEngineId: "citroen-c3-picasso-e0",
    customVehicle: null, // { brand, model, engine } si véhicule personnalisé (modèle/année rare)
    km: 185000,

    // État du sélecteur par modèle (sans plaque)
    selectorStep: 1, // 1: Marque, 2: Modèle, 3: Motorisation & Km
    selectedRegion: "all", // "all" | "france" | "asia" | "germany" | "europe" | "america"
    showCustomForm: false,
    draftBrandId: null,
    draftModelId: null,
    draftEngineId: null,
    draftKm: 150000,
    searchQuery: "",

    // Filtres & Tri sur l'écran Huile Moteur
    selectedViscosity: "ALL", // "ALL" ou "0W20" | "0W30" | "5W30" | "5W40" | "10W40" | "15W40"
    sortBy: "recommended", // "recommended" | "viscosity" | "price"
    formatFilter: "all", // "all" | "5" | "1" | "fap"
    onlyInStock: false
  };

  // Références DOM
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
  function getSelectedVehicle() {
    if (state.customVehicle) return state.customVehicle;
    const brand = DATA.BRANDS.find((b) => b.id === state.selectedBrandId);
    if (!brand) return null;
    const model = brand.models.find((m) => m.id === state.selectedModelId);
    if (!model) return null;
    const engine = model.engines.find((e) => e.id === state.selectedEngineId);
    if (!engine) return null;
    return { brand, model, engine };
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

  function evaluateOilForVehicle(oil, engine, km) {
    const bracket = DATA.getBracketForKm(km);
    const recVisc = engine.recommendedByKm[bracket.id];
    const allowed = engine.allowedViscosities.includes(oil.viscosity);
    const fapBlocked = engine.fap && !oil.fap;
    const normMatch = hasNormMatch(oil, engine);
    const withinKmRange = km >= oil.mileageRange[0] && km <= oil.mileageRange[1];

    let status = "other"; // "ideal" | "compat" | "warn-fap" | "other"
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
  // GÉNÉRATEURS VISUELS SVG (BIDONS D'HUILE + QR CODES AUTHENTIQUES)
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

    // Bidon 5 litres réaliste avec poignée intégrée (style Areca / Castrol / Total / Elf)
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
        <!-- Bouchon -->
        <rect x="22" y="6" width="18" height="10" rx="2.5" fill="${p.cap}"/>
        <!-- Corps principal 5L avec poignée latérale découpée -->
        <path d="M20 18 L66 15 C84 14 96 22 99 39 L104 99 C105 110 99 116 89 116 L24 116 C15 116 11 110 11 101 L12 31 C12 23 15 18 20 18 Z" fill="${p.body}" stroke="#22262b" stroke-width="1.6"/>
        <!-- Ombre relief latérale -->
        <path d="M84 19 C92 22 97 29 99 40 L103 99 C104 108 99 115 90 115 L84 115 Z" fill="${p.shade}" opacity="0.5"/>
        <!-- Découpe poignée -->
        <path d="M77 32 C85 33 89 40 90 51 L91 66 C91 71 87 74 82 74 C78 74 76 70 76 65 L75 39 C75 34 75 32 77 32 Z" fill="#eceef0" stroke="#2d3138" stroke-width="1.5"/>
        <!-- Étiquette centrale -->
        <rect x="19" y="38" width="54" height="67" rx="5" fill="${p.label}" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>
        <!-- Bandeau marque -->
        <rect x="21" y="41" width="50" height="15" rx="3" fill="${p.topBand}"/>
        <text x="46" y="51.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="8.5">${oil.brand.slice(0, 9)}</text>
        <!-- Référence / gamme -->
        <text x="46" y="67.5" text-anchor="middle" fill="${p.txt}" font-family="Montserrat,sans-serif" font-weight="800" font-size="8.5">${oil.canBadge}</text>
        <text x="46" y="77.5" text-anchor="middle" fill="${p.txt}" opacity="0.82" font-family="Roboto,sans-serif" font-weight="700" font-size="6.8">${oil.canSub}</text>
        <!-- Bandeau inférieur viscosité + 5L -->
        <rect x="21" y="84" width="50" height="18" rx="3" fill="${p.botBand}"/>
        <text x="41" y="96" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="10">${oil.viscosity}</text>
        <text x="64" y="96" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="800" font-size="7.5">5L</text>
      </svg>
    `;
  }

  function renderQrSvg(seedStr) {
    // Génère un QR code matriciel 21x21 déterministe basé sur la référence produit
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 21;
    let rects = "";

    function isFinder(r, c) {
      const inTL = r < 7 && c < 7;
      const inTR = r < 7 && c >= size - 7;
      const inBL = r >= size - 7 && c < 7;
      return inTL || inTR || inBL;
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
        // Zones blanches de séparation autour des carrés de repère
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
  // HORLOGE FRANÇAISE EN DIRECT (BARRE IPAD)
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
  // RENDU EN-TÊTE VÉHICULE + SOUS-BARRE
  // =========================================================================
  function renderHeader() {
    const sel = getSelectedVehicle();
    if (!sel) {
      els.vehicleSummary.innerHTML = `
        <div class="vehicle-empty-state">
          <div class="vehicle-empty-title">AUCUN VÉHICULE SÉLECTIONNÉ</div>
          <div class="vehicle-empty-sub">Sélectionnez votre marque et votre modèle sans plaque d'immatriculation</div>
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
      els.subnavTitle.textContent = "CHOISIR PAR MODÈLE (SANS IMMATRICULATION)";
      els.stockFilterBtn.classList.add("dimmed");
    }
  }

  // =========================================================================
  // RENDU ÉCRAN 1 : SÉLECTEUR DE VÉHICULE PAR MODÈLE (SANS PLAQUE)
  // =========================================================================
  function openSelector(initialStep = 1) {
    state.view = "selector";
    state.selectorStep = initialStep;
    state.showCustomForm = false;
    state.searchQuery = "";
    els.vehicleSearchInput.value = "";
    els.clearSearchBtn.classList.add("hidden");

    if (initialStep === 1) {
      state.draftBrandId = null;
      state.draftModelId = null;
      state.draftEngineId = null;
    }
    state.draftKm = state.km;

    renderViewChrome();
    renderSelector();
  }

  function renderSelector() {
    // Mise à jour du fil d'Ariane (1. Marque -> 2. Modèle -> 3. Motorisation & Kilométrage)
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

    // Raccourcis rapides (en bas)
    els.quickPresetChips.innerHTML = DATA.QUICK_PRESETS.map((p) => {
      const brand = DATA.BRANDS.find((b) => b.id === p.brandId);
      const model = brand.models.find((m) => m.id === p.modelId);
      const engine = model.engines.find((e) => e.id === p.engineId);
      return `
        <button type="button" class="quick-chip" data-brand="${p.brandId}" data-model="${p.modelId}" data-engine="${p.engineId}" data-km="${p.km}">
          ${brand.name} ${model.name} • ${engine.label.split(" ").slice(0, 2).join(" ")} (${Math.round(p.km / 1000)}k km)
        </button>
      `;
    }).join("");

    els.quickPresetChips.querySelectorAll(".quick-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyVehicleSelection(
          btn.dataset.brand,
          btn.dataset.model,
          btn.dataset.engine,
          Number(btn.dataset.km)
        );
      });
    });

    // Recherche globale instantanée (si l'utilisateur tape un modèle ou une marque)
    const q = state.searchQuery.trim().toLowerCase();
    if (q.length > 0) {
      renderSearchResults(q);
      return;
    }

    if (state.selectorStep === 1) {
      renderStep1Brands();
    } else if (state.selectorStep === 2) {
      renderStep2Models();
    } else {
      renderStep3EngineAndKm();
    }
  }

  function renderSearchResults(q) {
    const matches = [];
    DATA.BRANDS.forEach((brand) => {
      brand.models.forEach((model) => {
        const hay = `${brand.name} ${model.name} ${model.engines.map((e) => e.label).join(" ")}`.toLowerCase();
        if (hay.includes(q)) {
          matches.push({ brand, model });
        }
      });
    });

    if (matches.length === 0) {
      els.selectorBody.innerHTML = `
        <div class="empty-oils-card">
          <h3>Aucun modèle trouvé pour « ${state.searchQuery} »</h3>
          <p>Essayez un autre nom de marque ou modèle (ex : C3, Q3, Clio, 208, Partner, Golf, Yaris, Duster...).</p>
        </div>
      `;
      return;
    }

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>Résultats pour « ${state.searchQuery} » (${matches.length})</span>
        <span class="sub-hint">Cliquez sur un modèle pour choisir la motorisation et le kilométrage</span>
      </div>
      <div class="model-grid">
        ${matches.map(({ brand, model }) => `
          <button type="button" class="model-tile" data-brand="${brand.id}" data-model="${model.id}">
            <span class="model-tile-brand">${brand.name}</span>
            <span class="model-tile-name">${model.name}</span>
            <span class="model-tile-years">${model.years} • ${model.engines.length} motorisation(s)</span>
          </button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".model-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftBrandId = tile.dataset.brand;
        state.draftModelId = tile.dataset.model;
        const brand = DATA.BRANDS.find((b) => b.id === state.draftBrandId);
        const model = brand.models.find((m) => m.id === state.draftModelId);
        state.draftEngineId = model.engines[0].id;
        state.searchQuery = "";
        els.vehicleSearchInput.value = "";
        els.clearSearchBtn.classList.add("hidden");
        state.selectorStep = 3;
        renderSelector();
      });
    });
  }

  function renderStep1Brands() {
    if (state.showCustomForm) {
      renderCustomVehicleForm();
      return;
    }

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
        <button type="button" class="region-pill custom-pill" id="openCustomVehicleBtn">+ Autre modèle / Année</button>
      </div>
      <div class="brand-grid">
        ${filteredBrands.map((b) => {
          const initials = b.name.slice(0, 2);
          return `
            <button type="button" class="brand-tile" data-brand="${b.id}">
              <span class="brand-badge-emblem" style="background:${b.accent}">${initials}</span>
              <span class="brand-tile-name">${b.name}</span>
              <span class="brand-tile-count">${b.models.length} fam.</span>
            </button>
          `;
        }).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".region-pill[data-region]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedRegion = btn.dataset.region;
        renderStep1Brands();
      });
    });

    const customBtn = document.getElementById("openCustomVehicleBtn");
    if (customBtn) {
      customBtn.addEventListener("click", () => {
        state.showCustomForm = true;
        renderStep1Brands();
      });
    }

    els.selectorBody.querySelectorAll(".brand-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftBrandId = tile.dataset.brand;
        state.draftModelId = null;
        state.draftEngineId = null;
        state.selectorStep = 2;
        renderSelector();
      });
    });
  }

  function renderCustomVehicleForm() {
    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>Véhicule personnalisé — Toute marque, tout modèle et toute année (1970 – 2026)</span>
        <span class="sub-hint">Calcul automatique de la norme constructeur, du FAP et de la viscosité selon le kilométrage</span>
      </div>
      <div class="custom-vehicle-form">
        <div class="custom-field">
          <label for="custBrand">Marque</label>
          <select id="custBrand">
            ${DATA.BRANDS.map((b) => `<option value="${b.id}">${b.name}</option>`).join("")}
            <option value="other">AUTRE MARQUE</option>
          </select>
        </div>
        <div class="custom-field">
          <label for="custModel">Modèle exact</label>
          <input type="text" id="custModel" placeholder="Ex : Kia Ceed, Honda Accord, Rover..." value="" />
        </div>
        <div class="custom-field">
          <label for="custYear">Année (1970 – 2026)</label>
          <input type="number" id="custYear" min="1970" max="2026" value="2017" />
        </div>
        <div class="custom-field">
          <label for="custFuel">Carburant / Motorisation</label>
          <select id="custFuel">
            <option value="Essence">Essence</option>
            <option value="Diesel">Diesel</option>
            <option value="Hybride">Hybride Essence</option>
          </select>
        </div>
        <div class="custom-field">
          <label for="custFap">Filtre à particules (Dépollution FAP)</label>
          <select id="custFap">
            <option value="yes">OUI (FAP / GPF présent)</option>
            <option value="no">NON (Sans FAP)</option>
          </select>
        </div>
        <div class="custom-field">
          <label for="custKm">Kilométrage actuel (km)</label>
          <input type="number" id="custKm" min="0" max="600000" step="5000" value="${state.draftKm}" />
        </div>
        <div class="custom-form-actions">
          <button type="button" id="cancelCustomBtn" class="region-pill">Annuler</button>
          <button type="button" id="applyCustomBtn" class="validate-vehicle-btn" style="width:auto;padding:10px 22px;">VOIR LES HUILES COMPATIBLES →</button>
        </div>
      </div>
    `;

    document.getElementById("cancelCustomBtn").addEventListener("click", () => {
      state.showCustomForm = false;
      renderStep1Brands();
    });

    document.getElementById("applyCustomBtn").addEventListener("click", () => {
      const brandId = document.getElementById("custBrand").value;
      const foundBrand = DATA.BRANDS.find((b) => b.id === brandId);
      const brandObj = foundBrand || { id: "other", name: "AUTRE MARQUE" };
      const modelName = document.getElementById("custModel").value.trim() || "Modèle personnalisé";
      const year = Number(document.getElementById("custYear").value) || 2017;
      const fuel = document.getElementById("custFuel").value;
      const hasFap = document.getElementById("custFap").value === "yes";
      const km = Math.max(0, Number(document.getElementById("custKm").value) || 120000);

      const customEngine = DATA.createCustomEngine(brandId, fuel, year, hasFap);
      state.customVehicle = {
        brand: brandObj,
        model: { id: "custom-model", name: modelName, years: String(year) },
        engine: customEngine
      };
      state.km = km;
      state.showCustomForm = false;
      state.selectedViscosity = "ALL";
      state.formatFilter = "all";
      state.sortBy = "recommended";
      state.view = "oils";

      renderHeader();
      renderViewChrome();
      renderOilsScreen();
      els.oilCardsTrack.scrollLeft = 0;
    });
  }

  function renderStep2Models() {
    const brand = DATA.BRANDS.find((b) => b.id === state.draftBrandId) || DATA.BRANDS[0];
    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>Étape 2 — Choisissez votre modèle ${brand.name}</span>
        <span class="sub-hint">Appuyez sur RETOUR pour changer de marque</span>
      </div>
      <div class="model-grid">
        ${brand.models.map((m) => `
          <button type="button" class="model-tile" data-model="${m.id}">
            <span class="model-tile-brand">${brand.name}</span>
            <span class="model-tile-name">${m.name}</span>
            <span class="model-tile-years">${m.years} • ${m.engines.length} motorisation(s)</span>
          </button>
        `).join("")}
      </div>
    `;

    els.selectorBody.querySelectorAll(".model-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        state.draftModelId = tile.dataset.model;
        const model = brand.models.find((m) => m.id === state.draftModelId);
        state.draftEngineId = model.engines[0].id;
        state.selectorStep = 3;
        renderSelector();
      });
    });
  }

  function renderStep3EngineAndKm() {
    const brand = DATA.BRANDS.find((b) => b.id === state.draftBrandId);
    const model = brand.models.find((m) => m.id === state.draftModelId);
    if (!state.draftEngineId) state.draftEngineId = model.engines[0].id;
    const activeBracket = DATA.getBracketForKm(state.draftKm);
    const activeEngine = model.engines.find((e) => e.id === state.draftEngineId) || model.engines[0];
    const previewVisc = activeEngine.recommendedByKm[activeBracket.id];

    els.selectorBody.innerHTML = `
      <div class="selector-section-heading">
        <span>Étape 3 — ${brand.name} ${model.name} : Motorisation &amp; Kilométrage</span>
        <span class="sub-hint">Le kilométrage adapte automatiquement la viscosité recommandée</span>
      </div>
      <div class="step3-layout">
        <div class="engine-list">
          ${model.engines.map((eng) => `
            <button type="button" class="engine-card ${eng.id === state.draftEngineId ? "selected" : ""}" data-engine="${eng.id}">
              <div>
                <div class="engine-main-label">${eng.label}</div>
                <div class="engine-sub-meta">Mise en circulation type : ${eng.dateLabel} • Capacité carter : ${eng.capacityL.toString().replace(".", ",")} L</div>
              </div>
              <div class="engine-badges">
                <span class="fap-mini-tag ${eng.fap ? "yes" : "no"}">Dépollution / FAP : ${eng.fap ? "OUI" : "NON"}</span>
                <span class="norm-mini-tag">${eng.oemNorm}</span>
              </div>
            </button>
          `).join("")}
        </div>

        <div class="step3-km-panel">
          <h3>Kilométrage actuel du moteur</h3>
          <div class="step3-km-grid">
            ${DATA.MILEAGE_BRACKETS.map((b) => `
              <button type="button" class="step3-km-btn ${b.id === activeBracket.id ? "active" : ""}" data-km="${b.defaultKm}">
                <strong>${b.label}</strong>
                <span>${b.tag}</span>
              </button>
            `).join("")}
          </div>

          <div class="step3-slider-row">
            <div class="step3-slider-header">
              <span>Kilométrage affiné :</span>
              <strong id="draftKmValue">${formatKm(state.draftKm)}</strong>
            </div>
            <input type="range" id="draftKmRange" class="km-range-input" min="5000" max="350000" step="5000" value="${state.draftKm}" />
          </div>

          <div style="font-size:12.5px; color:#dfe2e8; background:rgba(114,160,36,0.22); border:1px solid #84b42c; border-radius:7px; padding:8px 10px;">
            Viscosité conseillée à <strong style="color:#ebd823">${formatKm(state.draftKm)}</strong> :
            <strong style="color:#ffffff; background:#72a024; padding:1px 7px; border-radius:4px; margin-left:4px;">${previewVisc}</strong>
          </div>

          <button type="button" id="confirmVehicleBtn" class="validate-vehicle-btn">
            VOIR LES HUILES COMPATIBLES →
          </button>
        </div>
      </div>
    `;

    els.selectorBody.querySelectorAll(".engine-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.draftEngineId = card.dataset.engine;
        renderStep3EngineAndKm();
      });
    });

    els.selectorBody.querySelectorAll(".step3-km-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.draftKm = Number(btn.dataset.km);
        renderStep3EngineAndKm();
      });
    });

    const slider = document.getElementById("draftKmRange");
    const kmVal = document.getElementById("draftKmValue");
    if (slider) {
      slider.addEventListener("input", () => {
        state.draftKm = Number(slider.value);
        kmVal.textContent = formatKm(state.draftKm);
      });
      slider.addEventListener("change", () => {
        renderStep3EngineAndKm();
      });
    }

    const confirmBtn = document.getElementById("confirmVehicleBtn");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        applyVehicleSelection(state.draftBrandId, state.draftModelId, state.draftEngineId, state.draftKm);
      });
    }
  }

  function applyVehicleSelection(brandId, modelId, engineId, km) {
    state.customVehicle = null;
    state.showCustomForm = false;
    state.selectedBrandId = brandId;
    state.selectedModelId = modelId;
    state.selectedEngineId = engineId;
    state.km = km;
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
  // RENDU ÉCRAN 2 : HUILE MOTEUR (KILOMÉTRAGE + VISCOSITÉ + CARTES BORNE)
  // =========================================================================
  function isFuelCompatible(oil, engine) {
    const oilMot = oil.motorisation.toLowerCase();
    const engFuel = engine.fuel.toLowerCase();
    if (oilMot === "diesel fap" && !engFuel.includes("diesel")) return false;
    if (oilMot === "essence / hybride" && engFuel === "diesel") return false;
    return true;
  }

  function getFilteredAndSortedOils() {
    const { engine } = getSelectedVehicle();

    let list = DATA.OILS
      .filter((oil) => isFuelCompatible(oil, engine))
      .map((oil) => ({
        oil,
        evalInfo: evaluateOilForVehicle(oil, engine, state.km)
      }));

    // Par défaut (Voir tout), si le véhicule possède un FAP, on masque les huiles non-FAP
    // pour éviter toute erreur moteur — l'utilisateur peut toujours cliquer sur une viscosité
    // précise (ex 10W40) dans la colonne de gauche pour les voir avec alerte rouge NON FAP.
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

    // Tri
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
    const sel = getSelectedVehicle();
    if (!sel) return;
    const { engine } = sel;
    const bracket = DATA.getBracketForKm(state.km);
    const recVisc = engine.recommendedByKm[bracket.id];

    // 1. Barre Kilométrage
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

    // 2. Boîte Conseil Kilométrage & Viscosité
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

    // 3. Boutons Tri & Format
    els.sortButtons.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sort === state.sortBy);
    });
    els.formatButtons.querySelectorAll(".fmt-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fmt === state.formatFilter);
    });

    // 4. Colonne gauche Viscosité (style borne Capteur ABS f3.jpg)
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

    // 5. Liste des cartes huiles filtrées et triées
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
          <p>Essayez d'afficher toutes les viscosités ou tous les formats (5L / 1L) pour voir les huiles adaptées à votre véhicule.</p>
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

          <div class="oil-visual-wrap">
            ${renderOilCanSvg(oil)}
          </div>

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

          <div class="oil-qr-wrap">
            ${renderQrSvg(oil.ref)}
          </div>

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
  // SCROLLBAR ROUGE EN BAS (IDENTIQUE AUX PHOTOS)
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
  // MODALES ("EN SAVOIR +" & "?" FICHE VÉHICULE)
  // =========================================================================
  function openOilModal(oilId) {
    const oil = DATA.OILS.find((o) => o.id === oilId);
    const sel = getSelectedVehicle();
    if (!oil || !sel) return;

    const { brand, model, engine } = sel;
    const evalInfo = evaluateOilForVehicle(oil, engine, state.km);
    const { euros, cents } = formatPriceParts(oil.price);
    const cansNeeded = Math.ceil(engine.capacityL / oil.volumeL);

    let verdictClass = "compat";
    let verdictText = `Cette huile ${oil.viscosity} est utilisable sur votre ${brand.name} ${model.name} (${engine.label}), pensez à vérifier la norme constructeur ${engine.oemNorm}.`;
    if (evalInfo.fapBlocked) {
      verdictClass = "warn";
      verdictText = `ATTENTION : Votre moteur est équipé d'un FAP (Dépollution : OUI). Cette huile n'est pas certifiée Low SAPS / FAP et risque de colmater le filtre. Préférez une huile ${evalInfo.recVisc} portant la mention COMPATIBLE FAP.`;
    } else if (evalInfo.status === "ideal" && evalInfo.normMatch && evalInfo.withinKmRange) {
      verdictClass = "ideal";
      verdictText = `EXCELLENT CHOIX à ${formatKm(state.km)} : La viscosité ${oil.viscosity} et la norme constructeur (${engine.oemNorm}) correspondent exactement à votre ${brand.name} ${model.name}.`;
    } else if (evalInfo.status === "ideal") {
      verdictClass = "compat";
      verdictText = `Bonne viscosité (${oil.viscosity}) pour ${formatKm(state.km)}, mais vérifiez la norme constructeur exacte (${engine.oemNorm}) sur le bidon.`;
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
    const sel = getSelectedVehicle();
    if (!sel) return;
    const { brand, model, engine } = sel;
    const activeBracket = DATA.getBracketForKm(state.km);

    els.vehicleModalTitle.textContent = `${brand.name} ${model.name} — ${engine.label}`;
    els.vehicleModalBody.innerHTML = `
      <div class="modal-specs-grid">
        <div><strong>Marque / Modèle :</strong> ${brand.name} ${model.name}</div>
        <div><strong>Motorisation :</strong> ${engine.label}</div>
        <div><strong>Date type :</strong> ${engine.dateLabel}</div>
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
    // Bouton "CHANGER DE VÉHICULE" & Accueil
    els.changeVehicleBtn.addEventListener("click", () => openSelector(1));
    els.homeBtn.addEventListener("click", () => openSelector(1));

    // Bouton "RETOUR" intelligent (remonte les étapes du sélecteur ou retourne choisir un véhicule)
    els.backBtn.addEventListener("click", () => {
      if (state.view === "oils") {
        if (state.customVehicle) {
          openSelector(1);
          return;
        }
        // Retour vers l'étape 3 du véhicule en cours pour changer facilement motorisation/km
        state.draftBrandId = state.selectedBrandId;
        state.draftModelId = state.selectedModelId;
        state.draftEngineId = state.selectedEngineId;
        openSelector(3);
      } else {
        if (state.showCustomForm) {
          state.showCustomForm = false;
          renderSelector();
          return;
        }
        if (state.selectorStep > 1) {
          state.selectorStep -= 1;
          renderSelector();
        } else if (getSelectedVehicle()) {
          state.view = "oils";
          renderViewChrome();
          renderOilsScreen();
        }
      }
    });

    // Clic sur les pastilles d'étapes du sélecteur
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
        }
      });
    });

    // Recherche rapide sans plaque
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

    // Bouton vert "En stock" en haut à droite
    els.stockFilterBtn.addEventListener("click", () => {
      state.onlyInStock = !state.onlyInStock;
      renderOilsScreen();
    });

    // Stepper Kilométrage exact (-10 000 / +10 000)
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

    // Bouton "Voir tout" de la sidebar Viscosité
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

    // Fermeture modales
    els.closeOilModalBtn.addEventListener("click", () => els.oilModalBackdrop.classList.add("hidden"));
    els.oilModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.oilModalBackdrop) els.oilModalBackdrop.classList.add("hidden");
    });

    els.closeVehicleModalBtn.addEventListener("click", () => els.vehicleModalBackdrop.classList.add("hidden"));
    els.vehicleModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.vehicleModalBackdrop) els.vehicleModalBackdrop.classList.add("hidden");
    });

    // Plein écran iPad / navigateur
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

  // =========================================================================
  // INITIALISATION
  // =========================================================================
  function init() {
    updateClock();
    setInterval(updateClock, 30000);
    bindEvents();
    renderHeader();
    renderViewChrome();
    renderOilsScreen();
  }

  init();
})();
