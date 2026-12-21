// Logique interactive de la borne Carter-Cash Huile Moteur
// Parcours en 5 étapes sans immatriculation :
// 1. Marque -> 2. Modèle -> 3. Année -> 4. Carburant -> 5. Cylindrée -> Écran Huile Moteur (Kilométrage + Viscosité)

(function () {
  const DATA = window.CARTER_DATA;
  const PARTS = window.CARTER_PARTS_CATALOG;
  const LOGOS = window.CARTER_BRAND_LOGOS;

  const state = {
    // Ouvre directement sur l'étape 1 (choix de la marque sans plaque)
    view: "selector", // "selector" | "oils"
    selectedVehicle: null, // { brand, model, year, fuel, engine }
    km: 150000,

    // Catégorie active parmi les 4 cases : "oils" | "filters" | "coolants" | "fluids"
    activeCategory: "oils",
    activeSubcat: "ALL",

    // État du sélecteur 6 étapes
    selectorStep: 1, // 1: Marque, 2: Modèle, 3: Année, 4: Carburant, 5: Cylindrée, 6: FAP
    selectedRegion: "all",
    draftBrandId: null,
    draftModelId: null,
    draftYear: null,
    draftFuel: null,
    draftEngine: null,
    searchQuery: "",

    // Filtres & Tri sur Case 1 : Huile Moteur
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
    categoryCasesBar: document.getElementById("categoryCasesBar"),
    warningBannerText: document.getElementById("warningBannerText"),
    mileageControlBar: document.getElementById("mileageControlBar"),
    categoryNoticesBar: document.getElementById("categoryNoticesBar"),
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
    if (price === null || price === undefined || Number.isNaN(Number(price))) {
      return { euros: "—", cents: "", missing: true };
    }
    const fixed = Number(price).toFixed(2).replace(".", ",");
    const [euros, cents] = fixed.split(",");
    return { euros, cents, missing: false };
  }

  function normalizeNormStr(str) {
    return String(str || "").toUpperCase().replace(/\s+/g, "").replace(/[()]/g, "");
  }

  // Extrait UNIQUEMENT les codes d'homologation OEM précis (jamais ACEA C2/C3/A3/B4 ni API génériques)
  function extractOemTokens(text) {
    const t = String(text || "").toUpperCase();
    const tokens = new Set();
    const patterns = [
      /FPW9\.55535\/\d{2}/g,
      /B71\s?\d{4}/g,
      /RN\s?\d{4}/g,
      /RN17(?:\s?FE|\s?RSA)?/g,
      /50[1245789]\.\d{2}/g,
      /511[\.\s]?00/g,
      /LONGLIFE-0[14]/g,
      /LL-0[14]/g,
      /LL-17(?:\s?FE\+?)?/g,
      /229\.\d{1,2}/g,
      /226\.51/g,
      /226\.5(?!\d)/g,
      /C20|C30|C40|A40/g,
      /DEXOS\s?2/g,
      /M2C\d{3}-[A-Z0-9]+/g,
      /9\.55535-[A-Z0-9]+/g,
      /STJLR\.\d{2}\.\d{4}/g
    ];
    patterns.forEach((re) => {
      const m = t.match(re);
      if (m) {
        m.forEach((tok) => {
          // Normalise 511 00 -> 511.00 et LONGLIFE-04 -> LL-04
          let norm = normalizeNormStr(tok);
          if (norm === "51100") norm = "511.00";
          if (norm === "LONGLIFE-04") norm = "LL-04";
          if (norm === "LONGLIFE-01") norm = "LL-01";
          tokens.add(norm);
        });
      }
    });
    return Array.from(tokens);
  }

  function hasExactTokenMatch(specList, engTokens) {
    if (!Array.isArray(specList) || specList.length === 0 || engTokens.length === 0) return [];
    const matched = [];
    specList.forEach((s) => {
      const sTokens = extractOemTokens(s);
      sTokens.forEach((tok) => {
        if (engTokens.includes(tok) && !matched.includes(s)) matched.push(s);
      });
    });
    return matched;
  }

  function isFuelCompatible(oil, engine) {
    const oilMot = oil.motorisation.toLowerCase();
    const engFuel = engine.fuel.toLowerCase();
    if (oilMot === "diesel fap" && !engFuel.includes("diesel")) return false;
    if (oilMot === "essence / hybride" && engFuel === "diesel") return false;
    return true;
  }

  // Moteur strict à 4 états conforme au skill universal-vehicle-lubricant-selector :
  // "CONFIRMED" | "NEEDS_VERIFICATION" | "NOT_COMPATIBLE" | "UNAVAILABLE"
  function evaluateOilForVehicle(oil, engine, km) {
    const bracket = DATA.getBracketForKm(km);
    const recVisc = engine.recommendedByKm[bracket.id];

    // 1. Catégorie de fluide / Véhicule électrique
    if (oil.fluidCategory && oil.fluidCategory !== "engine_oil") {
      return { compatStatus: "NOT_COMPATIBLE", status: "warn-fap", badgeText: "MAUVAIS FLUIDE", reason: "Ce produit n'est pas une huile moteur.", score: -200, recVisc, fapBlocked: false, allowed: false, officialMatches: [], meetsMatches: [] };
    }
    if (engine.isElectric) {
      return { compatStatus: "NOT_COMPATIBLE", status: "warn-fap", badgeText: "EV — INTERDIT", reason: "Véhicule 100% électrique : aucune huile moteur requise.", score: -200, recVisc, fapBlocked: false, allowed: false, officialMatches: [], meetsMatches: [] };
    }

    // 2. Carburant / FAP
    if (!isFuelCompatible(oil, engine)) {
      return { compatStatus: "NOT_COMPATIBLE", status: "warn-fap", badgeText: "NON COMPATIBLE", reason: "Catégorie carburant incompatible.", score: -150, recVisc, fapBlocked: false, allowed: false, officialMatches: [], meetsMatches: [] };
    }
    const fapBlocked = Boolean(engine.fap && !oil.fap);
    if (fapBlocked) {
      return { compatStatus: "NOT_COMPATIBLE", status: "warn-fap", badgeText: "NON FAP", reason: "Moteur équipé d'un FAP : huile non Low-SAPS interdite.", score: -120, recVisc, fapBlocked: true, allowed: false, officialMatches: [], meetsMatches: [] };
    }

    // 3. Viscosité autorisée par le constructeur
    const allowed = engine.allowedViscosities.includes(oil.viscosity);
    if (!allowed) {
      return { compatStatus: "NOT_COMPATIBLE", status: "warn-fap", badgeText: "VISC. REFUSÉE", reason: `Viscosité ${oil.viscosity} non autorisée pour ce moteur (autorisées : ${engine.allowedViscosities.join(", ")}).`, score: -80, recVisc, fapBlocked: false, allowed: false, officialMatches: [], meetsMatches: [] };
    }

    // 4. Homologation OEM formelle vs « satisfait aux exigences » vs norme générique
    const engTokens = extractOemTokens(engine.oemNorm);
    const officialMatches = hasExactTokenMatch(oil.officialApprovals || [], engTokens);
    const meetsMatches = hasExactTokenMatch(oil.meetsSpecs || [], engTokens);

    let compatStatus = "NEEDS_VERIFICATION";
    let status = "compat";
    let badgeText = "À VÉRIFIER";
    let reason = "";
    let score = 0;

    if (officialMatches.length > 0) {
      compatStatus = oil.stockStatus === "OUT_OF_STOCK" ? "UNAVAILABLE" : "CONFIRMED";
      status = oil.viscosity === recVisc ? "ideal" : "compat";
      badgeText = compatStatus === "UNAVAILABLE" ? "COMP. NON DISPO" : "✓ CONFIRMÉ";
      reason = `Homologation officielle confirmée par TDS : ${officialMatches.join(", ")}.`;
      score = 100 + (oil.viscosity === recVisc ? 25 : 0) + (oil.volumeL === 5 ? 5 : 0) + (oil.photoVerified ? 4 : 0);
    } else if (meetsMatches.length > 0) {
      compatStatus = "NEEDS_VERIFICATION";
      status = "verify";
      badgeText = "À VÉRIFIER";
      reason = `Le fabricant indique « satisfait aux exigences de » (${meetsMatches.join(", ")}), sans homologation formelle confirmée sur TDS.`;
      score = 40 + (oil.viscosity === recVisc ? 10 : 0);
    } else if (engTokens.length > 0) {
      compatStatus = "NOT_COMPATIBLE";
      status = "warn-fap";
      badgeText = "NORME ABSENTE";
      reason = `Homologation constructeur requise (${engine.oemNorm}) non couverte par cette huile.`;
      score = -50;
    } else {
      compatStatus = "NEEDS_VERIFICATION";
      status = "verify";
      badgeText = "À VÉRIFIER";
      reason = `Aucune homologation constructeur spécifique vérifiée pour ce moteur (${engine.oemNorm}) : confirmez la norme API/ILSAC/ACEA dans le manuel du véhicule.`;
      score = 20 + (oil.viscosity === recVisc ? 10 : 0);
    }

    return {
      compatStatus,
      status,
      badgeText,
      reason,
      score,
      recVisc,
      normMatch: officialMatches.length > 0,
      fapBlocked: false,
      allowed,
      officialMatches,
      meetsMatches,
      withinKmRange: true
    };
  }

  // Expose pour tests automatisés Node.js
  window.CARTER_MATCHER = { extractOemTokens, evaluateOilForVehicle };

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
            <span class="brand-badge-emblem logo-frame">${LOGOS ? LOGOS.getLogoSvg(b) : b.name.slice(0, 2)}</span>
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
      GPL: { badge: "GPL", bg: "#2b6cb0", sub: "Essence + GPL / ECO-G" },
      Électrique: { badge: "EV", bg: "#0c8599", sub: "100% Électrique (zéro huile moteur)" }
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
        // Sur un véhicule 100% électrique, pas d'échappement ni de FAP -> passe directement au catalogue !
        if (state.draftFuel === "Électrique" || state.draftEngine.isElectric) {
          applyVehicleSelection(brand, model, state.draftYear, state.draftFuel, state.draftEngine, state.km);
          return;
        }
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
      eng.allowedViscosities = eng.allowedViscosities.filter((v) => v !== "10W40");
      if (!eng.allowedViscosities.includes("5W30")) eng.allowedViscosities.unshift("5W30");
      ["low", "mid", "high", "vhigh"].forEach((k) => {
        if (eng.recommendedByKm[k] === "10W40") {
          eng.recommendedByKm[k] = "5W30";
        }
      });
      eng.oemNorm = eng.oemNorm.includes("C2") || eng.oemNorm.includes("C3") || eng.oemNorm.includes("C4")
        ? eng.oemNorm
        : `${eng.oemNorm} (ACEA C2/C3 FAP)`;
      eng.adviceByKm.high = "Moteur 150 000 – 200 000 km AVEC FAP : huile 5W30 C2/C3 (ou 5W40 C3) compatible FAP obligatoire pour ne pas colmater le filtre.";
      eng.adviceByKm.vhigh = "Plus de 200 000 km AVEC FAP : restez impérativement sur une huile Low SAPS compatible FAP (jamais de 10W40).";
    } else if (!hasFap && baseEngine.fap) {
      // L'utilisateur indique SANS FAP : ne bascule vers 5W40 (>150k / >200k) que si le moteur le tolère vraiment
      // (PureTech courroie humide, 1.5 BlueHDi, VAG 504/507, Renault RN0720/RN17, Hybrides Toyota/Kia/Hyundai restent en 0W20/5W30!)
      const strictNorm = /(FPW9\.55535|B71\s*2312|RN0720|RN17|504\.00|507\.00|508\.00|509\.00|948-B|950-A|GF-6A|HYBRIDE)/i.test(baseEngine.oemNorm + " " + baseEngine.label);
      if (!strictNorm) {
        if (!eng.allowedViscosities.includes("5W40")) eng.allowedViscosities.push("5W40");
        eng.recommendedByKm.high = "5W40";
        eng.recommendedByKm.vhigh = "5W40";
        eng.adviceByKm.high = "Moteur 150 000 – 200 000 km SANS FAP : passez en 5W40 100% synthèse pour renforcer le film d'huile à chaud.";
        eng.adviceByKm.vhigh = "Plus de 200 000 km SANS FAP : préconisation atelier 5W40 100% synthèse (protège turbo et poussoirs à froid tout en limitant la conso d'huile à chaud).";
      } else {
        eng.adviceByKm.high = `Norme constructeur stricte (${baseEngine.oemNorm}) : conservez impérativement ${eng.recommendedByKm.high} même sans FAP.`;
        eng.adviceByKm.vhigh = `Norme constructeur stricte (${baseEngine.oemNorm}) : conservez impérativement ${eng.recommendedByKm.vhigh} même à plus de 200 000 km.`;
      }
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
    state.activeCategory = "oils";
    state.activeSubcat = "ALL";
    state.selectedViscosity = "ALL";
    state.formatFilter = "all";
    state.sortBy = "recommended";
    state.view = "oils";

    renderHeader();
    renderViewChrome();
    renderActiveCategory();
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

    // Quand "En stock" / "Confirmés seuls" est activé, on ne garde que les homologations CONFIRMED
    if (state.onlyInStock) {
      list = list.filter((item) => item.evalInfo.compatStatus === "CONFIRMED");
    }

    // Masquer les NON COMPATIBLE en vue "Voir tout" (on peut toujours cliquer une viscosité à gauche pour voir les rejets explicites)
    if (state.selectedViscosity === "ALL") {
      list = list.filter((item) => item.evalInfo.compatStatus !== "NOT_COMPATIBLE");
    }

    if (state.sortBy === "recommended") {
      list.sort((a, b) => b.evalInfo.score - a.evalInfo.score || ((a.oil.price || 999) - (b.oil.price || 999)));
    } else if (state.sortBy === "viscosity") {
      list.sort((a, b) => {
        const va = DATA.VISCOSITY_RANK[a.oil.viscosity] || 99;
        const vb = DATA.VISCOSITY_RANK[b.oil.viscosity] || 99;
        return va - vb || b.evalInfo.score - a.evalInfo.score;
      });
    } else if (state.sortBy === "price") {
      list.sort((a, b) => (a.oil.price || 999) - (b.oil.price || 999));
    }

    return list;
  }

  function renderPartVisualSvg(item) {
    const t = item.iconType || "gear-oil";
    if (t === "filter-oil") {
      return `
        <svg class="oil-can-svg" viewBox="0 0 96 110" aria-hidden="true">
          <rect x="20" y="16" width="56" height="82" rx="8" fill="#234078" stroke="#152442" stroke-width="2"/>
          <rect x="24" y="10" width="48" height="10" rx="3" fill="#b8bec8" stroke="#454a54" stroke-width="1.5"/>
          <ellipse cx="48" cy="14" rx="18" ry="3" fill="#2b2e35"/>
          <rect x="26" y="40" width="44" height="32" rx="4" fill="#ffffff"/>
          <rect x="26" y="40" width="44" height="11" rx="2" fill="#d42027"/>
          <text x="48" y="48.5" text-anchor="middle" fill="#fff" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.5">${item.brand.slice(0, 8)}</text>
          <text x="48" y="64" text-anchor="middle" fill="#1b1d22" font-family="Montserrat,sans-serif" font-weight="900" font-size="8.5">HUILE</text>
        </svg>`;
    }
    if (t === "filter-air" || t === "filter-cabin") {
      const fill = t === "filter-cabin" ? "#6d7480" : "#e8be4a";
      const frame = t === "filter-cabin" ? "#2e323a" : "#c75d1a";
      return `
        <svg class="oil-can-svg" viewBox="0 0 110 100" aria-hidden="true">
          <rect x="10" y="18" width="90" height="66" rx="6" fill="${frame}"/>
          <rect x="17" y="25" width="76" height="52" rx="2" fill="${fill}"/>
          <g stroke="rgba(0,0,0,0.28)" stroke-width="2.2">
            <line x1="25" y1="25" x2="25" y2="77"/><line x1="33" y1="25" x2="33" y2="77"/>
            <line x1="41" y1="25" x2="41" y2="77"/><line x1="49" y1="25" x2="49" y2="77"/>
            <line x1="57" y1="25" x2="57" y2="77"/><line x1="65" y1="25" x2="65" y2="77"/>
            <line x1="73" y1="25" x2="73" y2="77"/><line x1="81" y1="25" x2="81" y2="77"/>
          </g>
          <rect x="28" y="42" width="54" height="18" rx="3" fill="rgba(255,255,255,0.92)"/>
          <text x="55" y="54" text-anchor="middle" fill="#1c1e22" font-family="Montserrat,sans-serif" font-weight="900" font-size="8">${t === "filter-cabin" ? "HABITACLE" : "AIR MOTEUR"}</text>
        </svg>`;
    }
    if (t === "filter-fuel") {
      return `
        <svg class="oil-can-svg" viewBox="0 0 96 110" aria-hidden="true">
          <rect x="30" y="6" width="7" height="14" rx="2" fill="#2d3138"/>
          <rect x="59" y="6" width="7" height="14" rx="2" fill="#2d3138"/>
          <rect x="22" y="18" width="52" height="80" rx="8" fill="#cfd4dc" stroke="#535964" stroke-width="2"/>
          <rect x="22" y="18" width="52" height="15" rx="4" fill="#22252b"/>
          <rect x="27" y="45" width="42" height="30" rx="4" fill="#ffffff"/>
          <text x="48" y="58" text-anchor="middle" fill="#b5171e" font-family="Montserrat,sans-serif" font-weight="900" font-size="8">${item.brand.slice(0, 8)}</text>
          <text x="48" y="69" text-anchor="middle" fill="#1e2026" font-family="Montserrat,sans-serif" font-weight="800" font-size="7.5">CARBURANT</text>
        </svg>`;
    }
    if (t.startsWith("coolant")) {
      const col = t.includes("yellow") ? "#d4c31e" : (t.includes("pink") ? "#d6336c" : "#1c7ed6");
      return `
        <svg class="oil-can-svg" viewBox="0 0 116 122" aria-hidden="true">
          <rect x="22" y="6" width="18" height="10" rx="2.5" fill="#1c1f24"/>
          <path d="M20 18 L66 15 C84 14 96 22 99 39 L104 99 C105 110 99 116 89 116 L24 116 C15 116 11 110 11 101 L12 31 C12 23 15 18 20 18 Z" fill="#f1f3f5" stroke="#495057" stroke-width="1.6"/>
          <path d="M12 68 L101 68 L103 99 C104 109 98 115 89 115 L24 115 C16 115 12 109 12 100 Z" fill="${col}" opacity="0.88"/>
          <path d="M77 32 C85 33 89 40 90 51 L91 66 C91 71 87 74 82 74 C78 74 76 70 76 65 L75 39 C75 34 75 32 77 32 Z" fill="#eceef0" stroke="#495057" stroke-width="1.5"/>
          <rect x="20" y="38" width="52" height="58" rx="4" fill="#ffffff" stroke="rgba(0,0,0,0.16)"/>
          <rect x="22" y="40" width="48" height="14" rx="2" fill="${col}"/>
          <text x="46" y="50" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="8">-35°C</text>
          <text x="46" y="68" text-anchor="middle" fill="#1c1e22" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.5">LIQUIDE</text>
          <text x="46" y="79" text-anchor="middle" fill="#1c1e22" font-family="Montserrat,sans-serif" font-weight="800" font-size="7">REFROID.</text>
          <text x="46" y="91" text-anchor="middle" fill="${col}" font-family="Montserrat,sans-serif" font-weight="900" font-size="8">${t === "coolant-1l" ? "1L" : "5L"}</text>
        </svg>`;
    }
    // Bidon 1L / 2L Boîte / Frein / DA / Hydraulique
    const bottleColors = {
      "gear-oil": { body: "#2b4270", band: "#e0a800", txt: "BOÎTE" },
      "gear-atf": { body: "#8c1822", band: "#e6b800", txt: "ATF / BVA" },
      "brake-fluid": { body: "#22252b", band: "#e03131", txt: "DOT 4" },
      "steering-fluid": { body: "#1d5c3a", band: "#78b82a", txt: "DIRECTION" },
      "hydraulic-fluid": { body: "#c45d14", band: "#22252b", txt: "HYDR." }
    };
    const bc = bottleColors[t] || bottleColors["gear-oil"];
    return `
      <svg class="oil-can-svg" viewBox="0 0 90 120" aria-hidden="true">
        <rect x="33" y="4" width="22" height="10" rx="2.5" fill="#1a1c20"/>
        <path d="M35 14 L53 14 L67 34 L67 110 C67 114 64 116 60 116 L28 116 C24 116 21 114 21 110 L21 36 Z" fill="${bc.body}" stroke="#14161a" stroke-width="1.5"/>
        <rect x="25" y="42" width="38" height="58" rx="4" fill="#ffffff"/>
        <rect x="25" y="42" width="38" height="14" rx="2" fill="${bc.band}"/>
        <text x="44" y="52" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.5">${bc.txt}</text>
        <text x="44" y="71" text-anchor="middle" fill="#1c1e22" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.2">${item.brand.slice(0, 9)}</text>
        <text x="44" y="88" text-anchor="middle" fill="#495057" font-family="Roboto,sans-serif" font-weight="700" font-size="7">${item.ref}</text>
      </svg>`;
  }

  function renderActiveCategory() {
    // Met à jour l'onglet actif des 4 cases
    els.categoryCasesBar.querySelectorAll(".cat-case-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cat === state.activeCategory);
    });

    const catTitles = {
      oils: "HUILE MOTEUR",
      filters: "FILTRES (HUILE, AIR, CARBURANT, HABITACLE)",
      coolants: "LIQUIDES DE REFROIDISSEMENT",
      fluids: "BOÎTE, PONT, FREIN, DIRECTION & HYDRAULIQUE"
    };
    els.subnavTitle.textContent = catTitles[state.activeCategory] || "HUILE MOTEUR";

    if (state.activeCategory === "oils") {
      els.warningBannerText.textContent =
        "Afin de vous assurer de la compatibilité d'une huile avec votre moteur, merci de vérifier la norme constructeur sur l'emballage du produit.";
      renderOilsScreen();
    } else {
      renderPartsCategory(state.activeCategory);
    }
  }

  function renderPartsCategory(cat) {
    const sel = state.selectedVehicle;
    if (!sel) return;
    const { brand, model, year, fuel, engine } = sel;

    els.mileageControlBar.classList.add("hidden");

    let result = { items: [], notices: [] };
    let subcatDefs = [];
    if (cat === "filters") {
      result = PARTS.getRecommendedFilters(brand, model, year, fuel, engine);
      els.warningBannerText.textContent =
        "Filtres préconisés pour votre motorisation — vérifiez la référence exacte et les dimensions au comptoir Carter-Cash Ris-Orangis.";
      subcatDefs = [
        { id: "huile", label: "Huile" },
        { id: "air", label: "Air" },
        { id: "carburant", label: "Carburant" },
        { id: "habitacle", label: "Habitacle" }
      ];
    } else if (cat === "coolants") {
      result = PARTS.getRecommendedCoolants(brand, model, year, fuel, engine);
      els.warningBannerText.textContent =
        "Attention : respectez strictement la norme constructeur du liquide de refroidissement (ne pas mélanger les technologies incompatibles).";
      subcatDefs = [
        { id: "oem", label: "Norme OEM" },
        { id: "ev", label: "Spécial EV" },
        { id: "appoint", label: "Appoint 1L" }
      ];
    } else {
      result = PARTS.getRecommendedFluids(brand, model, year, fuel, engine);
      els.warningBannerText.textContent =
        "Normes de boîte, pont, frein et direction strictes : si un produit est absent à Ris-Orangis (91), les magasins Carter-Cash proches en stock sont indiqués.";
      subcatDefs = [
        { id: "boite_manuelle", label: "Boîte man." },
        { id: "boite_auto", label: "Boîte auto" },
        { id: "boite_pont", label: "Boîte/Pont" },
        { id: "frein", label: "Frein" },
        { id: "direction", label: "Direction" },
        { id: "hydraulique", label: "Hydraulique" }
      ];
    }

    const allItems = result.items;
    const notices = result.notices.slice();

    // Alerte honnête : filtres MISFAT / refroidissement ARECA / fluides OEM — stock Ris-Orangis non connecté
    notices.push({
      type: "info",
      title: "Stock Ris-Orangis (91)",
      text: "NON CONFIRMÉ en temps réel (aucune API magasin connectée). Confirmez la référence exacte et la disponibilité au comptoir ou sur carter-cash.com."
    });

    if (notices.length > 0) {
      els.categoryNoticesBar.classList.remove("hidden");
      els.categoryNoticesBar.innerHTML = notices.map((n) => `
        <div class="expert-notice ${n.type === "warn" ? "warn" : ""}">
          <strong>${n.title} :</strong> ${n.text}
        </div>
      `).join("");
    } else {
      els.categoryNoticesBar.classList.add("hidden");
      els.categoryNoticesBar.innerHTML = "";
    }

    // Sidebar gauche sous-catégories
    els.viscAllBtn.classList.toggle("active", state.activeSubcat === "ALL");
    els.viscosityList.innerHTML = subcatDefs.map((sc) => {
      const cnt = allItems.filter((it) => it.subcat === sc.id).length;
      const isAct = state.activeSubcat === sc.id;
      return `
        <button type="button" class="visc-tile ${isAct ? "active" : ""} ${cnt === 0 ? "disabled-visc" : ""}" data-subcat="${sc.id}">
          <span class="visc-code" style="font-size:12.5px;">${sc.label}</span>
          <span class="visc-meta">${cnt} fiche${cnt > 1 ? "s" : ""}</span>
        </button>
      `;
    }).join("");

    els.viscosityList.querySelectorAll(".visc-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const sc = tile.dataset.subcat;
        state.activeSubcat = state.activeSubcat === sc ? "ALL" : sc;
        renderPartsCategory(cat);
        els.oilCardsTrack.scrollLeft = 0;
      });
    });

    let shown = allItems.slice();
    if (state.activeSubcat !== "ALL") {
      shown = shown.filter((it) => it.subcat === state.activeSubcat);
    }

    els.stockCountVal.textContent = "0";
    els.stockFilterBtn.classList.remove("active-filter");
    els.stockBtnLabel.textContent = "À vérifier";
    els.cardsCounter.textContent = `${shown.length} fiche${shown.length > 1 ? "s" : ""}`;

    if (shown.length === 0) {
      els.oilCardsTrack.innerHTML = `
        <div class="empty-oils-card">
          <h3>Aucun article dans cette sous-catégorie</h3>
          <p>Cette pièce ou ce fluide n'est pas nécessaire sur votre ${brand.name} ${model.name} (${year} • ${fuel}).</p>
          <button type="button" id="resetPartFilterBtn" class="btn-red-kiosk">Voir toutes les fiches</button>
        </div>
      `;
      const rb = document.getElementById("resetPartFilterBtn");
      if (rb) {
        rb.addEventListener("click", () => {
          state.activeSubcat = "ALL";
          renderPartsCategory(cat);
        });
      }
      updateRedScrollbar();
      return;
    }

    els.oilCardsTrack.innerHTML = shown.map((item) => {
      const p = formatPriceParts(item.price);
      const isConfirmed = item.compatStatus === "CONFIRMED";
      return `
        <article class="oil-card ${isConfirmed ? "is-recommended-km" : "is-verify-card"}">
          <div class="km-match-ribbon ${isConfirmed ? "ideal" : "verify"}">
            ${isConfirmed ? "✓ CONFIRMÉ" : "À VÉRIFIER"}
          </div>

          <div class="oil-visual-wrap">${renderPartVisualSvg(item)}</div>
          <h2 class="oil-title">${item.title}</h2>

          <div class="oil-specs-header">
            <span class="specs-heading">${item.subcatLabel}</span>
            <button type="button" class="more-info-btn" data-part-id="${item.id}">&gt; En savoir +</button>
          </div>

          <div class="oil-specs-list">
            <div class="spec-row"><strong>${item.spec1Label} :</strong> ${item.spec1Val}</div>
            <div class="spec-row"><strong>${item.spec2Label} :</strong> ${item.spec2Val}</div>
            <div class="spec-row"><strong>${item.spec3Label} :</strong> ${item.spec3Val}</div>
          </div>

          <div class="oil-qr-wrap">${renderQrSvg(item.ref)}</div>

          <div class="oil-card-footer">
            <div class="stock-ref-box stock-unconfirmed">
              <span class="stock-status-txt">STOCK NON CONFIRMÉ</span>
              <span class="ref-label-txt">Ris-Orangis (91) :</span>
              <span class="ref-code-pill">${item.ref}</span>
            </div>
            <div class="price-box">
              <div class="price-red ${p.missing ? "price-missing" : ""}">
                ${p.missing ? `<span>À vérifier</span>` : `<span class="price-euros">${p.euros}</span><span class="price-cents">,${p.cents}€</span>`}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");

    els.oilCardsTrack.querySelectorAll(".more-info-btn[data-part-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = shown.find((x) => x.id === btn.dataset.partId);
        if (found) openPartModal(found);
      });
    });

    requestAnimationFrame(updateRedScrollbar);
  }

  function openPartModal(item) {
    const sel = state.selectedVehicle;
    const p = formatPriceParts(item.price);
    els.oilModalTitle.textContent = `${item.subcatLabel} — ${item.brand}`;
    els.oilModalBody.innerHTML = `
      <div class="modal-oil-top">
        <div style="display:flex;justify-content:center">${renderPartVisualSvg(item)}</div>
        <div>
          <h3 style="font-family:Montserrat,sans-serif;font-size:17px;font-weight:900;margin-bottom:6px;">${item.title}</h3>
          <p style="font-size:13.5px;color:#3d414a;line-height:1.4;margin-bottom:10px;">${item.summary}</p>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="modal-dual-pill verify">Compatibilité : À VÉRIFIER</span>
            <span class="modal-dual-pill stock-nc">Stock Ris-Orangis : NON CONFIRMÉ</span>
            ${p.missing ? "" : `<span style="font-family:Montserrat,sans-serif;font-weight:900;font-size:22px;color:#c82027;">${p.euros},${p.cents}€</span>`}
            <a href="${DATA.STORE_INFO.url}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#1f1c6b;text-decoration:underline;">Vérifier sur carter-cash.com ↗</a>
          </div>
        </div>
      </div>

      <div class="modal-km-verdict compat">
        <strong>Vérification requise pour ${sel.brand.name} ${sel.model.name} (${sel.year}) :</strong>
        ce catalogue ne remplace pas un contrôle VIN / code moteur ni une vérification de stock en direct à Ris-Orangis (91130).
      </div>

      <div class="modal-specs-grid">
        <div><strong>${item.spec1Label} :</strong> ${item.spec1Val}</div>
        <div><strong>${item.spec2Label} :</strong> ${item.spec2Val}</div>
        <div><strong>${item.spec3Label} :</strong> ${item.spec3Val}</div>
        <div><strong>Référence :</strong> ${item.ref}</div>
      </div>
    `;
    els.oilModalBackdrop.classList.remove("hidden");
  }

  function renderOilsScreen() {
    const sel = state.selectedVehicle;
    if (!sel) return;
    const { brand, model, year, fuel, engine } = sel;

    // Cas spécial : Véhicule 100% ÉLECTRIQUE -> ZÉRO huile moteur !
    if (fuel === "Électrique" || engine.isElectric) {
      els.mileageControlBar.classList.add("hidden");
      els.categoryNoticesBar.classList.add("hidden");
      els.stockCountVal.textContent = "0";
      els.cardsCounter.textContent = "0 huile moteur";
      els.viscAllBtn.classList.add("active");
      els.viscosityList.innerHTML = DATA.VISCOSITIES.map((visc) => `
        <button type="button" class="visc-tile disabled-visc" disabled>
          <span class="visc-code">${visc}</span>
          <span class="visc-meta">EV</span>
        </button>
      `).join("");
      els.oilCardsTrack.innerHTML = `
        <div class="empty-oils-card">
          <h3>⚡ Véhicule 100% Électrique (${brand.name} ${model.name} ${year})</h3>
          <p><strong>Aucune huile moteur n'est nécessaire</strong> sur un véhicule 100% électrique (pas de moteur thermique, pas de vidange moteur).</p>
          <p>Sélectionnez les autres cases d'entretien préconisées pour votre véhicule électrique :</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
            <button type="button" class="btn-red-kiosk" id="evJumpFilters">🔧 Voir le Filtre d'habitacle</button>
            <button type="button" class="btn-red-kiosk" id="evJumpCoolants" style="background:#1864ab;">❄️ Refroidissement Batterie EV</button>
            <button type="button" class="btn-red-kiosk" id="evJumpFluids" style="background:#1f1c6b;">⚙️ Frein DOT 4 LV &amp; Réducteur EV</button>
          </div>
        </div>
      `;
      document.getElementById("evJumpFilters")?.addEventListener("click", () => {
        state.activeCategory = "filters"; state.activeSubcat = "ALL"; renderActiveCategory();
      });
      document.getElementById("evJumpCoolants")?.addEventListener("click", () => {
        state.activeCategory = "coolants"; state.activeSubcat = "ALL"; renderActiveCategory();
      });
      document.getElementById("evJumpFluids")?.addEventListener("click", () => {
        state.activeCategory = "fluids"; state.activeSubcat = "ALL"; renderActiveCategory();
      });
      updateRedScrollbar();
      return;
    }

    els.mileageControlBar.classList.remove("hidden");
    const bracket = DATA.getBracketForKm(state.km);
    const recVisc = engine.recommendedByKm[bracket.id];

    // Évaluation stricte de tout le catalogue pour le strip de synthèse (CONFIRMED uniquement)
    const allEvaluated = DATA.OILS
      .filter((o) => isFuelCompatible(o, engine))
      .map((oil) => ({ oil, evalInfo: evaluateOilForVehicle(oil, engine, state.km) }));

    const confirmedList = allEvaluated
      .filter((x) => x.evalInfo.compatStatus === "CONFIRMED")
      .sort((a, b) => b.evalInfo.score - a.evalInfo.score || ((a.oil.price || 999) - (b.oil.price || 999)));

    const verifyList = allEvaluated.filter((x) => x.evalInfo.compatStatus === "NEEDS_VERIFICATION");

    if (confirmedList.length > 0) {
      const topConfirmed = confirmedList.slice(0, 3);
      els.categoryNoticesBar.classList.remove("hidden");
      els.categoryNoticesBar.innerHTML = `
        <div class="tier-reco-strip">
          ${topConfirmed.map((item) => {
            const p = formatPriceParts(item.oil.price);
            const tierKey = item.oil.tier || "mid";
            const tierLabel = DATA.TIER_META[tierKey]?.badge || "HOMOLOGUÉE";
            return `
              <button type="button" class="tier-reco-card tier-${tierKey}" data-oil-id="${item.oil.id}">
                <div class="tier-reco-info">
                  <span class="tier-reco-tag">✓ ${tierLabel} • ${item.oil.viscosity}</span>
                  <span class="tier-reco-name">${item.oil.brand} ${item.oil.canBadge} • Stock NC</span>
                </div>
                <span class="tier-reco-price">${p.missing ? "Prix ?" : `${p.euros},${p.cents}€`}</span>
              </button>
            `;
          }).join("")}
        </div>
      `;
      els.categoryNoticesBar.querySelectorAll(".tier-reco-card").forEach((btn) => {
        btn.addEventListener("click", () => openOilModal(btn.dataset.oilId));
      });
    } else {
      els.categoryNoticesBar.classList.remove("hidden");
      els.categoryNoticesBar.innerHTML = `
        <div class="expert-notice warn">
          <strong>Aucune huile du catalogue n'est confirmée compatible avec les exigences de ce véhicule.</strong>
          Norme requise : <strong>${engine.oemNorm}</strong>.
          ${verifyList.length > 0 ? `${verifyList.length} référence(s) sont classées <strong>À VÉRIFIER</strong> ci-dessous (ne pas utiliser sans vérification du manuel constructeur et de la fiche TDS).` : "Vérifiez la référence exacte avec le manuel constructeur / au comptoir Ris-Orangis."}
        </div>
      `;
    }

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

    // 4. Sidebar Viscosité (compte les produits non-rejetés + indique les homologuées)
    els.viscAllBtn.classList.toggle("active", state.selectedViscosity === "ALL");
    els.viscosityList.innerHTML = DATA.VISCOSITIES.map((visc) => {
      const matchingPool = DATA.OILS.filter((o) => {
        if (!isFuelCompatible(o, engine)) return false;
        if (o.viscosity !== visc) return false;
        if (engine.fap && !o.fap) return false;
        if (state.formatFilter === "5" && o.volumeL !== 5) return false;
        if (state.formatFilter === "1" && o.volumeL !== 1) return false;
        if (state.formatFilter === "fap" && !o.fap) return false;
        const ev = evaluateOilForVehicle(o, engine, state.km);
        if (state.onlyInStock) return ev.compatStatus === "CONFIRMED";
        return ev.compatStatus !== "NOT_COMPATIBLE";
      });
      const count = matchingPool.length;
      const isRec = visc === recVisc;
      const isAllowed = engine.allowedViscosities.includes(visc) && count > 0;
      const isActive = state.selectedViscosity === visc;
      return `
        <button type="button" class="visc-tile ${isActive ? "active" : ""} ${isRec ? "recommended" : ""} ${!isAllowed ? "disabled-visc" : ""}" data-visc="${visc}">
          ${isRec ? `<span class="visc-km-star">OEM</span>` : ""}
          <span class="visc-code">${visc}</span>
          <span class="visc-meta">${count} réf.</span>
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

    // 5. Cartes produits (compteur = homologations CONFIRMÉES)
    const items = getFilteredAndSortedOils();
    const confirmedCount = items.filter((i) => i.evalInfo.compatStatus === "CONFIRMED").length;
    els.stockCountVal.textContent = confirmedCount;
    els.stockFilterBtn.classList.toggle("active-filter", state.onlyInStock);
    els.stockBtnLabel.textContent = state.onlyInStock ? "Confirmés" : "Confirmées";
    els.cardsCounter.textContent = `${items.length} fiche${items.length > 1 ? "s" : ""}`;

    if (items.length === 0) {
      els.oilCardsTrack.innerHTML = `
        <div class="empty-oils-card">
          <h3>Aucune huile du stock n'est confirmée compatible avec les exigences de ce véhicule.</h3>
          <p>Norme constructeur requise : <strong>${engine.oemNorm}</strong>. Essayez d'afficher toutes les viscosités ou vérifiez en magasin à Carter-Cash Ris-Orangis.</p>
          <button type="button" id="resetFiltersBtn" class="btn-red-kiosk">Afficher toutes les fiches</button>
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
      const p = formatPriceParts(oil.price);
      const primaryNorm = oil.officialApprovals && oil.officialApprovals.length > 0
        ? `Homolog. : ${oil.officialApprovals[0]}`
        : `${oil.acea || "ACEA"} (sans homolog. OEM)`;
      const cardCls = evalInfo.compatStatus === "CONFIRMED"
        ? "is-recommended-km"
        : (evalInfo.compatStatus === "NEEDS_VERIFICATION" ? "is-verify-card" : "is-rejected-card");
      return `
        <article class="oil-card ${cardCls}" data-oil-id="${oil.id}">
          ${oil.fap ? `
            <div class="fap-corner-badge">
              <span class="fap-small">COMPATIBLE</span>
              <span class="fap-big">FAP</span>
            </div>
          ` : ""}

          <div class="km-match-ribbon ${evalInfo.status}">${evalInfo.badgeText}</div>

          <div class="oil-visual-wrap">${renderOilCanSvg(oil)}</div>
          <h2 class="oil-title">${oil.title}</h2>

          <div class="oil-specs-header">
            <span class="specs-heading">CARACTÉRISTIQUES</span>
            <button type="button" class="more-info-btn" data-oil-id="${oil.id}">&gt; En savoir +</button>
          </div>

          <div class="oil-specs-list">
            <div class="spec-row"><strong>${primaryNorm}</strong></div>
            <div class="spec-row">
              <strong>Viscosité :</strong> <span class="spec-visc-pill">${oil.viscosity}</span>
              ${oil.tier && DATA.TIER_META[oil.tier] ? `<span class="card-tier-pill ${oil.tier}">${DATA.TIER_META[oil.tier].badge}</span>` : ""}
            </div>
            <div class="spec-row"><strong>ACEA/API :</strong> ${oil.acea || "—"}${oil.api ? ` • ${oil.api}` : ""}</div>
            <div class="spec-row"><strong>Statut :</strong> ${evalInfo.compatStatus === "CONFIRMED" ? "Compatible confirmé (TDS)" : (evalInfo.compatStatus === "NEEDS_VERIFICATION" ? "À vérifier (manuel/TDS)" : "Non compatible")}</div>
          </div>

          <div class="oil-qr-wrap">${renderQrSvg(oil.ref)}</div>

          <div class="oil-card-footer">
            <div class="stock-ref-box stock-unconfirmed">
              <span class="stock-status-txt">STOCK NON CONFIRMÉ</span>
              <span class="ref-label-txt">${oil.photoVerified ? "Réf. photo borne M.066 :" : "Ris-Orangis (91) :"}</span>
              <span class="ref-code-pill">${oil.ref}</span>
            </div>
            <div class="price-box">
              <div class="price-red ${p.missing ? "price-missing" : ""}">
                ${p.missing ? `<span>À vérifier</span>` : `<span class="price-euros">${p.euros}</span><span class="price-cents">,${p.cents}€</span>`}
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
    const p = formatPriceParts(oil.price);
    const cansNeeded = engine.capacityL > 0 ? Math.ceil(engine.capacityL / oil.volumeL) : 0;

    let verdictClass = "compat";
    if (evalInfo.compatStatus === "CONFIRMED") verdictClass = "ideal";
    else if (evalInfo.compatStatus === "NOT_COMPATIBLE") verdictClass = "warn";

    const statusBadgeClass = evalInfo.compatStatus === "CONFIRMED"
      ? "confirmed"
      : (evalInfo.compatStatus === "NEEDS_VERIFICATION" ? "verify" : "not-compat");

    els.oilModalTitle.textContent = `${oil.brand} ${oil.canBadge} ${oil.viscosity}`;
    els.oilModalBody.innerHTML = `
      <div class="modal-oil-top">
        <div style="display:flex;justify-content:center">${renderOilCanSvg(oil)}</div>
        <div>
          <h3 style="font-family:Montserrat,sans-serif;font-size:17px;font-weight:900;margin-bottom:6px;">${oil.title}</h3>
          <p style="font-size:13.5px;color:#3d414a;line-height:1.4;margin-bottom:10px;">${oil.summary}</p>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="modal-dual-pill ${statusBadgeClass}">Compatibilité : ${evalInfo.compatStatus === "CONFIRMED" ? "CONFIRMÉE" : (evalInfo.compatStatus === "NEEDS_VERIFICATION" ? "À VÉRIFIER" : "NON COMPATIBLE")}</span>
            <span class="modal-dual-pill stock-nc">Stock Ris-Orangis : NON CONFIRMÉ</span>
            ${p.missing ? "" : `<span style="font-family:Montserrat,sans-serif;font-weight:900;font-size:22px;color:#c82027;">${p.euros},${p.cents}€</span>`}
            <a href="${DATA.STORE_INFO.url}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#1f1c6b;text-decoration:underline;">Vérifier stock en direct ↗</a>
          </div>
        </div>
      </div>

      <div class="modal-km-verdict ${verdictClass}">
        <strong>Verdict technique (${brand.name} ${model.name} • ${formatKm(state.km)}) :</strong> ${evalInfo.reason}
      </div>

      <div class="modal-specs-grid">
        <div><strong>Viscosité SAE :</strong> ${oil.viscosity}</div>
        <div><strong>ACEA / API :</strong> ${oil.acea || "—"}${oil.api ? ` • ${oil.api}` : ""}</div>
        <div><strong>Homologations officielles (TDS) :</strong> ${(oil.officialApprovals || []).length > 0 ? oil.officialApprovals.join(", ") : "Aucune listée"}</div>
        <div><strong>Satisfait aux exigences (non formel) :</strong> ${(oil.meetsSpecs || []).length > 0 ? oil.meetsSpecs.join(", ") : "—"}</div>
        <div><strong>Compatible FAP :</strong> ${oil.fap ? "OUI (Low-SAPS)" : "NON"}</div>
        <div><strong>Contenance bidon :</strong> ${oil.volumeL} litre${oil.volumeL > 1 ? "s" : ""}</div>
        <div><strong>Capacité carter (indicative) :</strong> ${engine.capacityL > 0 ? `${engine.capacityL.toString().replace(".", ",")} L (~${cansNeeded} bidon${cansNeeded > 1 ? "s" : ""})` : "À vérifier notice"}</div>
        <div><strong>Référence magasin :</strong> ${oil.ref}</div>
      </div>

      <div class="tds-source-line">
        <strong>Source de la fiche :</strong> ${oil.evidenceSource || "TDS fabricant"}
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
          openSelector(sel.fuel === "Électrique" || sel.engine.isElectric ? 5 : 6);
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
          renderActiveCategory();
        }
      }
    });

    // Bascule entre les 4 grandes cases (Huile Moteur, Filtres, Refroidissement, Boîte/Frein/Hydr.)
    els.categoryCasesBar.querySelectorAll(".cat-case-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.cat;
        state.activeSubcat = "ALL";
        state.onlyInStock = false;
        renderActiveCategory();
        els.oilCardsTrack.scrollLeft = 0;
      });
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

    // Filtre Stock (fonctionne sur les 4 cases)
    els.stockFilterBtn.addEventListener("click", () => {
      state.onlyInStock = !state.onlyInStock;
      renderActiveCategory();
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
      if (state.activeCategory === "oils") {
        state.selectedViscosity = "ALL";
        renderOilsScreen();
      } else {
        state.activeSubcat = "ALL";
        renderPartsCategory(state.activeCategory);
      }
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

    if (els.dismissPortraitBtn) {
      els.dismissPortraitBtn.addEventListener("click", () => {
        document.body.classList.add("ignore-portrait");
      });
    }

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
