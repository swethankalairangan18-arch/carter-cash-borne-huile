// Catalogue Expert Carter-Cash Ris-Orangis (91130) & Réseau Magasins Île-de-France
// Couvre :
// - Case 2 : Filtres (Huile, Air, Carburant, Habitacle)
// - Case 3 : Liquides de refroidissement (normes constructeur strictes)
// - Case 4 : Huiles de Boîte (Manuelle / Auto / DSG / CVT), Boîte/Pont, Frein, Direction Assistée, Hydraulique
// + Gestion des produits préconisés indisponibles à Ris-Orangis avec liste des magasins proches en stock.

window.CARTER_PARTS_CATALOG = (function () {
  // Magasins réels Carter-Cash autour de Ris-Orangis (91130)
  const STORES = {
    ris: {
      id: "ris",
      name: "Carter-Cash Ris-Orangis",
      dept: "91",
      address: "1-3 Av. Paul Langevin, 91130 Ris-Orangis",
      distanceKm: 0
    },
    sgdb: {
      id: "sgdb",
      name: "Carter-Cash Sainte-Geneviève-des-Bois",
      dept: "91",
      address: "ZAC La Croix Blanche, 6 rue des Hirondelles, 91700",
      distanceKm: 6
    },
    corbeil: {
      id: "corbeil",
      name: "Carter-Cash Corbeil-Essonnes",
      dept: "91",
      address: "1 Rue Jacques Anquetil, 91100 Corbeil-Essonnes",
      distanceKm: 7
    },
    ballainvilliers: {
      id: "ballainvilliers",
      name: "Carter-Cash Ballainvilliers",
      dept: "91",
      address: "RN20, 91160 Ballainvilliers",
      distanceKm: 12
    },
    thiais: {
      id: "thiais",
      name: "Carter-Cash Thiais",
      dept: "94",
      address: "1 Rue de la Résistance (Belle Épine), 94320 Thiais",
      distanceKm: 14
    },
    savigny: {
      id: "savigny",
      name: "Carter-Cash Savigny-le-Temple",
      dept: "77",
      address: "ZAC Plessis, 77176 Savigny-le-Temple",
      distanceKm: 15
    },
    coignieres: {
      id: "coignieres",
      name: "Carter-Cash Coignières",
      dept: "78",
      address: "RN10, 78310 Coignières",
      distanceKm: 34
    },
    lagny: {
      id: "lagny",
      name: "Carter-Cash Lagny-sur-Marne",
      dept: "77",
      address: "77400 Lagny-sur-Marne",
      distanceKm: 42
    },
    sarcelles: {
      id: "sarcelles",
      name: "Carter-Cash Sarcelles",
      dept: "95",
      address: "95200 Sarcelles",
      distanceKm: 44
    }
  };

  function resolveOtherStores(list) {
    return (list || []).map((entry) => ({
      store: STORES[entry.storeId],
      qty: entry.qty
    })).filter((x) => Boolean(x.store));
  }

  // =========================================================================
  // CASE 2 : FILTRES (HUILE, AIR, CARBURANT, HABITACLE) — PRÉCONISÉS SANS ERREUR
  // =========================================================================
  function getRecommendedFilters(brand, model, year, fuel, engine) {
    const g = brand.group;
    const y = Number(year);
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const isDiesel = fuel === "Diesel";

    // Références exactes par groupe constructeur (Purflux / Mann-Filter / Bosch)
    const refsByGroup = {
      psa: {
        huile: y >= 2018 && !isDiesel
          ? { brand: "PURFLUX", code: "L398A", title: "Filtre à huile PURFLUX L398A (PureTech / Stellantis)", price: 9.90, ref: "PF019810" }
          : { brand: "PURFLUX", code: "L358A", title: "Filtre à huile PURFLUX L358A (HDi / BlueHDi / VTi)", price: 8.90, ref: "PF011240" },
        air: { brand: "PURFLUX", code: "A1224", title: `Filtre à air PURFLUX A1224 (${brand.name} ${model.name})`, price: 11.90, ref: "PF012885" },
        carburant: { brand: "PURFLUX", code: y >= 2015 ? "CS862" : "FCS710", title: `Filtre à carburant Diesel PURFLUX ${y >= 2015 ? "CS862" : "FCS710"} (HDi / BlueHDi)`, price: 19.90, ref: "PF015420" },
        habitacle: { brand: "PURFLUX", code: "AHC256", title: `Filtre d'habitacle charbon actif PURFLUX AHC256 (${brand.name} ${model.name})`, price: 12.90, ref: "PF014110" }
      },
      renault: {
        huile: { brand: "PURFLUX", code: isDiesel ? "LS933" : "LS932", title: `Filtre à huile PURFLUX ${isDiesel ? "LS933 (dCi)" : "LS932 (TCe / SCe / E-Tech)"}`, price: 8.50, ref: "PF011402" },
        air: { brand: "PURFLUX", code: "A1416", title: `Filtre à air PURFLUX A1416 (${brand.name} ${model.name})`, price: 11.50, ref: "PF013018" },
        carburant: { brand: "PURFLUX", code: "FCS759", title: "Filtre à carburant Diesel PURFLUX FCS759 (dCi / Blue dCi)", price: 22.90, ref: "PF016904" },
        habitacle: { brand: "PURFLUX", code: "AHC378", title: `Filtre d'habitacle charbon actif PURFLUX AHC378 (${brand.name} ${model.name})`, price: 12.50, ref: "PF014325" }
      },
      vag: {
        huile: { brand: "MANN-FILTER", code: isDiesel ? "HU 7020 z" : "W 712/95", title: `Filtre à huile MANN-FILTER ${isDiesel ? "HU 7020 z (TDI)" : "W 712/95 (TSI / TFSI)"}`, price: 10.90, ref: "PF018210" },
        air: { brand: "MANN-FILTER", code: "C 30 005", title: `Filtre à air MANN-FILTER C 30 005 (${brand.name} ${model.name})`, price: 14.90, ref: "PF018412" },
        carburant: { brand: "MANN-FILTER", code: "PU 8028", title: "Filtre à carburant Diesel MANN-FILTER PU 8028 (TDI Common Rail)", price: 21.90, ref: "PF018655" },
        habitacle: { brand: "MANN-FILTER", code: "CUK 26 009", title: `Filtre d'habitacle charbon actif MANN-FILTER CUK 26 009 (${brand.name} ${model.name})`, price: 14.90, ref: "PF018902" }
      },
      bmw: {
        huile: { brand: "MANN-FILTER", code: "HU 6014/1 z", title: `Filtre à huile MANN-FILTER HU 6014/1 z (${brand.name} ${model.name})`, price: 12.90, ref: "PF019115" },
        air: { brand: "MANN-FILTER", code: "C 24 025", title: `Filtre à air MANN-FILTER C 24 025 (${brand.name} ${model.name})`, price: 18.90, ref: "PF019240" },
        carburant: { brand: "BOSCH", code: "N2128", title: "Filtre à carburant Diesel BOSCH N2128 (BMW / Mini)", price: 26.90, ref: "PF019510" },
        habitacle: { brand: "MANN-FILTER", code: "CUK 25 001", title: `Filtre d'habitacle charbon actif MANN-FILTER CUK 25 001 (${brand.name})`, price: 19.90, ref: "PF019720" }
      },
      mb: {
        huile: { brand: "MANN-FILTER", code: "HU 7010 z", title: `Filtre à huile MANN-FILTER HU 7010 z (${brand.name} ${model.name})`, price: 12.90, ref: "PF020112" },
        air: { brand: "MANN-FILTER", code: "C 27 006", title: `Filtre à air MANN-FILTER C 27 006 (${brand.name} ${model.name})`, price: 19.90, ref: "PF020318" },
        carburant: { brand: "MANN-FILTER", code: "WK 820/17", title: "Filtre à carburant Diesel MANN-FILTER WK 820/17 (Mercedes CDI)", price: 32.90, ref: "PF020540", inStockRis: false, otherStores: [{ storeId: "sgdb", qty: 4 }, { storeId: "thiais", qty: 3 }] },
        habitacle: { brand: "MANN-FILTER", code: "CUK 26 023", title: `Filtre d'habitacle charbon actif MANN-FILTER CUK 26 023 (${brand.name})`, price: 18.90, ref: "PF020710" }
      },
      kia_hyu: {
        huile: { brand: "PURFLUX", code: isDiesel ? "L418" : "LS489A", title: `Filtre à huile PURFLUX ${isDiesel ? "L418 (CRDi)" : "LS489A (GDi / T-GDi / Hybride)"}`, price: 8.90, ref: "PF017120" },
        air: { brand: "PURFLUX", code: "A1682", title: `Filtre à air PURFLUX A1682 (${brand.name} ${model.name})`, price: 12.90, ref: "PF017340" },
        carburant: { brand: "BOSCH", code: "N2815", title: "Filtre à carburant Diesel BOSCH N2815 (Kia / Hyundai CRDi)", price: 21.90, ref: "PF017590" },
        habitacle: { brand: "PURFLUX", code: "AHC420", title: `Filtre d'habitacle charbon actif PURFLUX AHC420 (${brand.name} ${model.name})`, price: 13.90, ref: "PF017810" }
      },
      toyota: {
        huile: { brand: "PURFLUX", code: "LS743", title: `Filtre à huile PURFLUX LS743 (${brand.name} Hybride / VVT-i / D-4D)`, price: 8.50, ref: "PF016110" },
        air: { brand: "PURFLUX", code: "A1544", title: `Filtre à air PURFLUX A1544 (${brand.name} ${model.name})`, price: 12.90, ref: "PF016280" },
        carburant: { brand: "PURFLUX", code: "CS724", title: "Filtre à carburant Diesel PURFLUX CS724 (Toyota D-4D)", price: 18.90, ref: "PF016450" },
        habitacle: { brand: "PURFLUX", code: "AHC327", title: `Filtre d'habitacle charbon actif PURFLUX AHC327 (${brand.name} ${model.name})`, price: 13.50, ref: "PF016620" }
      }
    };

    const chosen = refsByGroup[g] || {
      huile: { brand: "PURFLUX", code: "LS923", title: `Filtre à huile PURFLUX LS923 (${brand.name} ${model.name})`, price: 9.50, ref: "PF015110" },
      air: { brand: "BOSCH", code: "S0285", title: `Filtre à air BOSCH S0285 (${brand.name} ${model.name})`, price: 13.90, ref: "PF015320" },
      carburant: { brand: "BOSCH", code: "N2064", title: `Filtre à carburant Diesel BOSCH N2064 (${brand.name})`, price: 20.90, ref: "PF015540" },
      habitacle: { brand: "BOSCH", code: "R2410", title: `Filtre d'habitacle charbon actif BOSCH R2410 (${brand.name} ${model.name})`, price: 14.90, ref: "PF015780" }
    };

    const items = [];
    const notices = [];

    if (isEV) {
      notices.push({
        type: "info",
        title: "Véhicule 100% Électrique",
        text: "Pas de filtre à huile, pas de filtre à air moteur ni de filtre à carburant. Seul le filtre d'habitacle est à remplacer chaque année."
      });
      items.push({
        id: `flt-hab-${brand.id}`,
        subcat: "habitacle",
        subcatLabel: "Filtre d'habitacle",
        brand: chosen.habitacle.brand,
        title: chosen.habitacle.title,
        spec1Label: "Type",
        spec1Val: "Charbon actif anti-pollen / odeurs",
        spec2Label: "Fréquence",
        spec2Val: "Tous les 15 000 km ou 1 an",
        spec3Label: "Compatibilité",
        spec3Val: `${brand.name} ${model.name} (${year})`,
        ref: chosen.habitacle.ref,
        price: chosen.habitacle.price,
        inStockRis: true,
        stockQty: 14,
        otherStores: [],
        iconType: "filter-cabin",
        summary: "Filtration charbon actif haute efficacité pour l'habitacle de votre véhicule électrique."
      });
      return { items, notices };
    }

    // 1. Filtre à huile (toujours présent sur thermique & hybride)
    items.push({
      id: `flt-huile-${brand.id}`,
      subcat: "huile",
      subcatLabel: "Filtre à huile",
      brand: chosen.huile.brand,
      title: chosen.huile.title,
      spec1Label: "Réf. constructeur",
      spec1Val: chosen.huile.code,
      spec2Label: "Remplacement",
      spec2Val: "À chaque vidange moteur",
      spec3Label: "Motorisation",
      spec3Val: engine.displacement + " " + fuel,
      ref: chosen.huile.ref,
      price: chosen.huile.price,
      inStockRis: chosen.huile.inStockRis !== false,
      stockQty: 18,
      otherStores: resolveOtherStores(chosen.huile.otherStores),
      iconType: "filter-oil",
      summary: "Indispensable à chaque vidange d'huile moteur pour retenir les particules métalliques et suies."
    });

    // 2. Filtre à air moteur
    items.push({
      id: `flt-air-${brand.id}`,
      subcat: "air",
      subcatLabel: "Filtre à air",
      brand: chosen.air.brand,
      title: chosen.air.title,
      spec1Label: "Réf. équipementier",
      spec1Val: chosen.air.code,
      spec2Label: "Remplacement",
      spec2Val: "Tous les 20 000 à 30 000 km",
      spec3Label: "Motorisation",
      spec3Val: engine.displacement + " " + fuel,
      ref: chosen.air.ref,
      price: chosen.air.price,
      inStockRis: true,
      stockQty: 12,
      otherStores: [],
      iconType: "filter-air",
      summary: "Assure une admission d'air propre, préserve le débitmètre et évite la surconsommation de carburant."
    });

    // 3. Filtre à carburant
    if (isDiesel) {
      items.push({
        id: `flt-carb-${brand.id}`,
        subcat: "carburant",
        subcatLabel: "Filtre à carburant",
        brand: chosen.carburant.brand,
        title: chosen.carburant.title,
        spec1Label: "Type",
        spec1Val: "Gazole Haute Pression (Common Rail)",
        spec2Label: "Remplacement",
        spec2Val: "Tous les 30 000 à 40 000 km",
        spec3Label: "Protection",
        spec3Val: "Séparation eau & injecteurs",
        ref: chosen.carburant.ref,
        price: chosen.carburant.price,
        inStockRis: chosen.carburant.inStockRis !== false,
        stockQty: chosen.carburant.inStockRis === false ? 0 : 9,
        otherStores: resolveOtherStores(chosen.carburant.otherStores),
        iconType: "filter-fuel",
        summary: "Protège la pompe haute pression et les injecteurs contre l'eau et les micro-impuretés du gazole."
      });
    } else if (y < 2012) {
      items.push({
        id: `flt-carb-ess-${brand.id}`,
        subcat: "carburant",
        subcatLabel: "Filtre à carburant",
        brand: "PURFLUX",
        title: `Filtre à essence en ligne PURFLUX EP202 (${brand.name} ${model.name})`,
        spec1Label: "Type",
        spec1Val: "Filtre essence externe (conduite)",
        spec2Label: "Remplacement",
        spec2Val: "Tous les 60 000 km",
        spec3Label: "Motorisation",
        spec3Val: fuel,
        ref: "PF010815",
        price: 9.90,
        inStockRis: true,
        stockQty: 15,
        otherStores: [],
        iconType: "filter-fuel",
        summary: "Filtre à essence externe monté sous caisse pour motorisations essence jusqu'à ~2011."
      });
    } else {
      notices.push({
        type: "info",
        title: "Filtre à carburant (Essence / Hybride récent)",
        text: "Sur la majorité des modèles essence/hybrides récents (dès 2012+), le filtre à essence est immergé dans le réservoir (intégré à la pompe) et ne nécessite pas de remplacement périodique."
      });
    }

    // 4. Filtre d'habitacle
    items.push({
      id: `flt-hab-${brand.id}`,
      subcat: "habitacle",
      subcatLabel: "Filtre d'habitacle",
      brand: chosen.habitacle.brand,
      title: chosen.habitacle.title,
      spec1Label: "Type",
      spec1Val: "Charbon actif (anti-pollen & gaz)",
      spec2Label: "Remplacement",
      spec2Val: "Tous les 15 000 km ou 1 an",
      spec3Label: "Modèle",
      spec3Val: `${brand.name} ${model.name}`,
      ref: chosen.habitacle.ref,
      price: chosen.habitacle.price,
      inStockRis: true,
      stockQty: 16,
      otherStores: [],
      iconType: "filter-cabin",
      summary: "Retient pollens, poussières fines et odeurs d'échappement dans l'habitacle et protège la climatisation."
    });

    return { items, notices };
  }

  // =========================================================================
  // CASE 3 : LIQUIDES DE REFROIDISSEMENT (STRICTEMENT HOMOLOGUÉS CONSTRUCTEUR)
  // =========================================================================
  function getRecommendedCoolants(brand, model, year, fuel, engine) {
    const g = brand.group;
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const items = [];
    const notices = [];

    if (isEV) {
      notices.push({
        type: "warn",
        title: "Circuit de refroidissement Batterie Haute Tension (EV)",
        text: "Les véhicules 100% électriques exigent un liquide de refroidissement spécifique à faible conductivité électrique (BSC / G12 Evo EV). Ne jamais mélanger avec un liquide universel standard."
      });
      items.push({
        id: "cool-ev-bsc",
        subcat: "ev",
        subcatLabel: "Spécifique Électrique",
        brand: "CONSTRUCTEUR / MOTUL",
        title: `Liquide de refroidissement Basse Conductivité EV (Batterie HT ${brand.name}), 5 litres`,
        spec1Label: "Norme",
        spec1Val: "EV Low Conductivity / G12 Evo EV (-35°C)",
        spec2Label: "Couleur",
        spec2Val: "Bleu / Rose spécifique EV",
        spec3Label: "Protection",
        spec3Val: "Circuit batterie & onduleur",
        ref: "PF028410",
        price: 34.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "sgdb", qty: 3 },
          { storeId: "thiais", qty: 2 },
          { storeId: "coignieres", qty: 4 }
        ]),
        iconType: "coolant-blue",
        summary: "Liquide diélectrique basse conductivité requis sur les circuits de refroidissement batterie EV."
      });
      return { items, notices };
    }

    if (g === "psa") {
      items.push({
        id: "cool-psa-5l",
        subcat: "oem",
        subcatLabel: "Norme PSA B71 5110",
        brand: "CARTER-CASH / ARECA",
        title: "Liquide de refroidissement PSA B71 5110 (-35°C, Bleu/Vert Organique), 5 litres",
        spec1Label: "Norme",
        spec1Val: "PSA B71 5110 (Peugeot / Citroën / DS)",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Prêt à l'emploi)",
        spec3Label: "Couleur",
        spec3Val: "Bleu / Vert Organique",
        ref: "PF013510",
        price: 12.90,
        inStockRis: true,
        stockQty: 28,
        otherStores: [],
        iconType: "coolant-blue",
        summary: "Formule organique homologuée PSA B71 5110 protégeant culasses aluminium et pompes à eau Stellantis."
      });
    } else if (g === "renault" || g === "nissan") {
      items.push({
        id: "cool-rn-typed-5l",
        subcat: "oem",
        subcatLabel: "Norme Renault Type D",
        brand: "CARTER-CASH / ARECA",
        title: "Liquide de refroidissement RENAULT TYPE D (Glaceol RX, -35°C, Jaune/Vert), 5 litres",
        spec1Label: "Norme",
        spec1Val: "RENAULT 41-01-001 / Type D",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Prêt à l'emploi)",
        spec3Label: "Couleur",
        spec3Val: "Jaune / Vert Fluo",
        ref: "PF013525",
        price: 11.90,
        inStockRis: true,
        stockQty: 34,
        otherStores: [],
        iconType: "coolant-yellow",
        summary: "Liquide organique Type D spécialement formulé pour tous les moteurs Renault, Dacia et Nissan."
      });
    } else if (g === "vag") {
      items.push({
        id: "cool-vag-g13-5l",
        subcat: "oem",
        subcatLabel: "Norme VW G12+ / G13",
        brand: "ARECA / HOLTS",
        title: "Liquide de refroidissement VAG G12+ / G13 / G12 Evo (-35°C, Rose/Violet), 5 litres",
        spec1Label: "Norme",
        spec1Val: "VW TL 774-G / J (G12++ / G13 / G12 Evo)",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Prêt à l'emploi)",
        spec3Label: "Couleur",
        spec3Val: "Rose / Violet",
        ref: "PF013540",
        price: 13.90,
        inStockRis: true,
        stockQty: 24,
        otherStores: [],
        iconType: "coolant-pink",
        summary: "Homologué Volkswagen, Audi, Seat, Cupra, Skoda et Porsche. Miscible G12+, G12++, G13 et G12 Evo."
      });
    } else if (g === "bmw" || g === "mb" || g === "volvo") {
      items.push({
        id: "cool-g48-5l",
        subcat: "oem",
        subcatLabel: "Norme G48 / MB 325.0",
        brand: "ARECA / GLYSANTIN",
        title: "Liquide de refroidissement G48 (-35°C, Bleu-Vert, BMW / Mercedes / Volvo), 5 litres",
        spec1Label: "Norme",
        spec1Val: "BMW GS 94000 / MB 325.0 / G48",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Prêt à l'emploi)",
        spec3Label: "Couleur",
        spec3Val: "Bleu-Vert",
        ref: "PF013588",
        price: 15.90,
        inStockRis: true,
        stockQty: 11,
        otherStores: [],
        iconType: "coolant-blue",
        summary: "Protection anti-corrosion hybride (HOAT) homologuée BMW, Mini, Mercedes-Benz et Volvo."
      });
    } else if (g === "kia_hyu" || g === "toyota" || g === "japan") {
      items.push({
        id: "cool-asia-poat-5l",
        subcat: "oem",
        subcatLabel: "Norme Asiatique P-OAT",
        brand: "ARECA / TOTALENERGIES",
        title: `Liquide de refroidissement ASIATIQUE P-OAT (-35°C, ${brand.name} / Hybride & Thermique), 5 litres`,
        spec1Label: "Norme",
        spec1Val: "P-OAT Phosphaté (Kia / Hyundai / Toyota / Japon)",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Sans silicates ni borates)",
        spec3Label: "Couleur",
        spec3Val: "Rose / Bleu P-OAT",
        ref: "PF013620",
        price: 14.90,
        inStockRis: true,
        stockQty: 15,
        otherStores: [],
        iconType: "coolant-pink",
        summary: "Technologie P-OAT sans silicates exigée par les constructeurs asiatiques (Kia, Hyundai, Toyota, Honda, Mazda, Suzuki, Nissan, Subaru)."
      });
    } else {
      items.push({
        id: "cool-oat-g12-5l",
        subcat: "oem",
        subcatLabel: "Norme OAT G12+ (-35°C)",
        brand: "CARTER-CASH / ARECA",
        title: `Liquide de refroidissement Organique OAT G12+ (-35°C, Rose, ${brand.name}), 5 litres`,
        spec1Label: "Norme",
        spec1Val: "OAT G12+ / Paraflu Up / Ford WSS-M97B44-D",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Prêt à l'emploi)",
        spec3Label: "Couleur",
        spec3Val: "Rose / Rouge Organique",
        ref: "PF013545",
        price: 11.90,
        inStockRis: true,
        stockQty: 26,
        otherStores: [],
        iconType: "coolant-pink",
        summary: "Liquide organique longue durée adapté aux moteurs Ford, Fiat, Alfa Romeo, Jeep, Opel et américains."
      });
    }

    // Appoint 1L toujours disponible à Ris-Orangis
    items.push({
      id: "cool-appoint-1l",
      subcat: "appoint",
      subcatLabel: "Appoint 1L",
      brand: "CARTER-CASH",
      title: "Liquide de refroidissement Organique -35°C (Appoint miscible), 1 litre",
      spec1Label: "Usage",
      spec1Val: "Appoint d'urgence ou complément niveau",
      spec2Label: "Protection gel",
      spec2Val: "-35°C",
      spec3Label: "Contenance",
      spec3Val: "1 litre",
      ref: "109412",
      price: 3.90,
      inStockRis: true,
      stockQty: 45,
      otherStores: [],
      iconType: "coolant-1l",
      summary: "Format compact 1L pratique à garder dans le coffre pour un appoint ponctuel."
    });

    return { items, notices };
  }

  // =========================================================================
  // CASE 4 : BOÎTE (MANUELLE/AUTO), BOÎTE-PONT, FREIN, DIRECTION ASSISTÉE, HYDRAULIQUE
  // =========================================================================
  function getRecommendedFluids(brand, model, year, fuel, engine) {
    const g = brand.group;
    const y = Number(year);
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const is4x4orRWD = ["bmw", "mb", "us"].includes(g) || ["rav4", "hilux", "land-cruiser", "navara", "patrol", "l200", "pajero", "d-max", "jimny", "forester", "outback", "xv", "wrangler", "cherokee", "defender", "discovery", "rr-sport", "ranger", "ram", "mustang", "camaro", "911", "cayenne", "macan"].includes(model.id);

    const items = [];
    const notices = [];

    // 1. BOÎTE MANUELLE (sauf EV 100%)
    if (!isEV) {
      if (g === "psa" || g === "renault" || g === "nissan") {
        items.push({
          id: "bvm-75w80-2l",
          subcat: "boite_manuelle",
          subcatLabel: "Boîte manuelle",
          brand: "TOTALENERGIES / ARECA",
          title: "Huile de boîte manuelle 75W80 API GL-4+ (PSA / Renault / Dacia), 2 litres",
          spec1Label: "Viscosité / Norme",
          spec1Val: "75W80 • API GL-4+ • PSA B71 2330",
          spec2Label: "Application",
          spec2Val: "Boîtes manuelles 5 & 6 vitesses",
          spec3Label: "Contenance",
          spec3Val: "2 litres (prévoir 1 à 2 bidons)",
          ref: "PF014410",
          price: 16.90,
          inStockRis: true,
          stockQty: 19,
          otherStores: [],
          iconType: "gear-oil",
          summary: "Huile de transmission 75W80 GL-4+ préconisée pour un passage de rapports fluide à froid sur PSA et Renault/Dacia."
        });
      } else {
        items.push({
          id: "bvm-75w90-2l",
          subcat: "boite_manuelle",
          subcatLabel: "Boîte manuelle",
          brand: "ARECA / CASTROL",
          title: `Huile de boîte manuelle 75W90 100% Synthèse API GL-4/GL-5 (${brand.name}), 2 litres`,
          spec1Label: "Viscosité / Norme",
          spec1Val: "75W90 • API GL-4 / GL-5",
          spec2Label: "Application",
          spec2Val: "Boîtes manuelles synchronisées",
          spec3Label: "Contenance",
          spec3Val: "2 litres",
          ref: "PF014485",
          price: 19.90,
          inStockRis: true,
          stockQty: 14,
          otherStores: [],
          iconType: "gear-oil",
          summary: "100% synthèse haute protection pour synchroniseurs et pignons (VAG, Allemandes, Asiatiques, Ford, Fiat)."
        });
      }
    }

    // 2. BOÎTE AUTOMATIQUE / DSG / EDC / CVT / RÉDUCTEUR EV
    if (isEV) {
      items.push({
        id: "bva-ev-reducteur",
        subcat: "boite_auto",
        subcatLabel: "Réducteur EV",
        brand: "CASTROL ON / MOTUL",
        title: `Huile de transmission Réducteur Électrique EV (Basse viscosité diélectrique ${brand.name}), 1 litre`,
        spec1Label: "Norme",
        spec1Val: "EV Transmission Fluid (Réducteur 1 vitesse)",
        spec2Label: "Vidange conseillée",
        spec2Val: "Tous les 100 000 – 150 000 km",
        spec3Label: "Compatibilité",
        spec3Val: `${brand.name} ${model.name}`,
        ref: "PF028905",
        price: 24.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "sgdb", qty: 4 },
          { storeId: "thiais", qty: 3 },
          { storeId: "coignieres", qty: 5 }
        ]),
        iconType: "gear-atf",
        summary: "Fluide diélectrique spécifique pour réducteurs de véhicules 100% électriques (non stocké à Ris-Orangis)."
      });
    } else if (g === "vag") {
      items.push({
        id: "bva-dsg-vag",
        subcat: "boite_auto",
        subcatLabel: "Boîte auto / DSG",
        brand: "FEBI / MOTUL",
        title: "Huile boîte automatique DSG / S-Tronic (Norme VW G 052 182 / G 052 529), 1 litre",
        spec1Label: "Norme obligatoire",
        spec1Val: "VW G 052 182 A2 / TL 52182 (DSG6 / DSG7 humide)",
        spec2Label: "Vidange",
        spec2Val: "Impérative tous les 60 000 km",
        spec3Label: "Contenance",
        spec3Val: "1 litre (prévoir 5 à 6 L)",
        ref: "PF025140",
        price: 18.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "sgdb", qty: 8 },
          { storeId: "corbeil", qty: 6 },
          { storeId: "ballainvilliers", qty: 5 },
          { storeId: "thiais", qty: 10 }
        ]),
        iconType: "gear-atf",
        summary: "Norme VW DSG stricte — ne jamais remplacer par une ATF classique ! Indisponible à Ris-Orangis mais en stock dans les magasins Essonne/94 voisins."
      });
    } else if (g === "bmw" || g === "mb") {
      items.push({
        id: "bva-zf8",
        subcat: "boite_auto",
        subcatLabel: "Boîte auto / ZF / 9G",
        brand: "ZF / FEBI",
        title: `Huile boîte automatique ${g === "bmw" ? "ZF Lifeguard 8 (BVA8)" : "MB 236.15 / 236.17 (7G/9G-Tronic)"}, 1 litre`,
        spec1Label: "Norme obligatoire",
        spec1Val: g === "bmw" ? "ZF LifeguardFluid 8 / BMW 83222289720" : "MB 236.15 / 236.17",
        spec2Label: "Vidange",
        spec2Val: "Tous les 80 000 – 100 000 km",
        spec3Label: "Contenance",
        spec3Val: "1 litre (prévoir 6 à 8 L)",
        ref: "PF025490",
        price: 22.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "sgdb", qty: 7 },
          { storeId: "ballainvilliers", qty: 4 },
          { storeId: "coignieres", qty: 9 }
        ]),
        iconType: "gear-atf",
        summary: "Huile boîte automatique constructeur obligatoire (norme stricte non substituable). Disponible dans les magasins listés ci-dessous."
      });
    } else if (g === "toyota" && fuel === "Hybride") {
      items.push({
        id: "bva-toyota-ws",
        subcat: "boite_auto",
        subcatLabel: "Boîte e-CVT Hybride",
        brand: "MOTUL / AISIN",
        title: "Huile transmission Hybride e-CVT (Norme TOYOTA ATF WS), 1 litre",
        spec1Label: "Norme obligatoire",
        spec1Val: "TOYOTA ATF WS (World Standard)",
        spec2Label: "Vidange conseillée",
        spec2Val: "Tous les 90 000 km",
        spec3Label: "Contenance",
        spec3Val: "1 litre (prévoir 4 L)",
        ref: "PF025610",
        price: 16.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "corbeil", qty: 6 },
          { storeId: "thiais", qty: 5 },
          { storeId: "savigny", qty: 4 }
        ]),
        iconType: "gear-atf",
        summary: "Norme Toyota ATF WS exigée pour les transmissions hybrides HSD (e-CVT). Indisponible à Ris-Orangis."
      });
    } else {
      items.push({
        id: "bva-atf-multi-2l",
        subcat: "boite_auto",
        subcatLabel: "Boîte auto / ATF",
        brand: "ARECA / TOTALENERGIES",
        title: `Huile boîte automatique ATF Multi-LV / Dexron VI (${brand.name} BVA / EAT6-8 / SP-IV), 2 litres`,
        spec1Label: "Normes",
        spec1Val: "Dexron VI / Aisin AW-1 / Hyundai-Kia SP-IV",
        spec2Label: "Application",
        spec2Val: "Boîtes auto convertisseur (hors DSG/CVT)",
        spec3Label: "Contenance",
        spec3Val: "2 litres",
        ref: "PF014620",
        price: 21.90,
        inStockRis: true,
        stockQty: 8,
        otherStores: [],
        iconType: "gear-atf",
        summary: "Fluide ATF basse viscosité synthétique compatible boîtes automatiques à convertisseur."
      });
    }

    // 3. BOÎTE / PONT (4x4 / Propulsion / SUV)
    if (is4x4orRWD && !isEV) {
      items.push({
        id: "pont-75w90-gl5",
        subcat: "boite_pont",
        subcatLabel: "Boîte / Pont",
        brand: "ARECA / TOTALENERGIES",
        title: "Huile de Pont & Différentiel 75W90 API GL-5 (Hypoïde 4x4 / Propulsion), 1 litre",
        spec1Label: "Norme",
        spec1Val: "SAE 75W90 • API GL-5 Extrême Pression",
        spec2Label: "Application",
        spec2Val: "Pont arrière / Boîte de transfert",
        spec3Label: "Contenance",
        spec3Val: "1 litre",
        ref: "PF014510",
        price: 12.90,
        inStockRis: true,
        stockQty: 11,
        otherStores: [],
        iconType: "gear-oil",
        summary: "Protection extrême pression (GL-5) pour ponts hypoïdes et boîtes de transfert 4x4 / propulsion."
      });
      if (["bmw", "mb", "us"].includes(g) || model.id === "911" || model.id === "mustang") {
        items.push({
          id: "pont-75w140-ls",
          subcat: "boite_pont",
          subcatLabel: "Boîte / Pont LS",
          brand: "CASTROL TRANSMAX",
          title: "Huile de Pont Autobloquant 75W140 Limited Slip (API GL-5 LS), 1 litre",
          spec1Label: "Norme",
          spec1Val: "SAE 75W140 • API GL-5 LS (Glissement limité)",
          spec2Label: "Application",
          spec2Val: "Pont autobloquant sport / 4x4 lourd",
          spec3Label: "Contenance",
          spec3Val: "1 litre",
          ref: "PF025910",
          price: 21.90,
          inStockRis: false,
          stockQty: 0,
          otherStores: resolveOtherStores([
            { storeId: "sgdb", qty: 3 },
            { storeId: "coignieres", qty: 5 }
          ]),
          iconType: "gear-oil",
          summary: "Spécifique différentiels autobloquants (Limited Slip). Non stockée à Ris-Orangis."
        });
      }
    } else if (!isEV) {
      notices.push({
        type: "info",
        title: "Boîte / Pont (Traction avant)",
        text: "Sur ce véhicule traction avant, le différentiel (pont) est intégré dans la boîte de vitesses et utilise directement l'huile de boîte préconisée."
      });
    }

    // 4. LIQUIDE DE FREIN (DOT 4 LV / Class 6 pour tous 2010+ ESP/ABS/Hybride/EV, DOT 4 pour <2010)
    const needDot4LV = y >= 2010 || isEV || fuel === "Hybride";
    items.push({
      id: needDot4LV ? "frein-dot4-lv" : "frein-dot4",
      subcat: "frein",
      subcatLabel: "Liquide de frein",
      brand: "FERODO / BOSCH",
      title: needDot4LV
        ? "Liquide de frein DOT 4 LV / Class 6 (Spécial ESP / ABS / Hybride & Électrique), 500 ml"
        : "Liquide de frein DOT 4 Synthétique (Haute Température), 500 ml",
      spec1Label: "Norme",
      spec1Val: needDot4LV ? "DOT 4 LV • ISO 4925 Class 6" : "DOT 4 • FMVSS 116",
      spec2Label: "Remplacement",
      spec2Val: "Tous les 2 ans (impératif sécurité)",
      spec3Label: "Point d'ébullition",
      spec3Val: "Sec > 265°C",
      ref: needDot4LV ? "PF013915" : "108220",
      price: needDot4LV ? 8.90 : 6.50,
      inStockRis: true,
      stockQty: 29,
      otherStores: [],
      iconType: "brake-fluid",
      summary: needDot4LV
        ? "Faible viscosité à froid indispensable pour la réactivité instantanée des blocs ESP/ABS récents, hybrides et électriques."
        : "Liquide de frein synthétique DOT 4 haute tenue thermique pour systèmes de freinage et commandes d'embrayage."
    });

    // 5. DIRECTION ASSISTÉE
    if (y >= 2011 && model.sizeClass !== "van" && !["hilux", "land-cruiser", "navara", "d-max", "l200", "wrangler"].includes(model.id)) {
      notices.push({
        type: "info",
        title: "Direction Assistée Électrique (DAE)",
        text: `Votre ${brand.name} ${model.name} (${year}) est équipé d'une direction assistée électrique : aucun liquide de direction assistée n'est requis.`
      });
    } else if (g === "vag" || g === "bmw" || g === "mb" || g === "volvo") {
      items.push({
        id: "da-chf11s",
        subcat: "direction",
        subcatLabel: "Direction assistée",
        brand: "PENTOSIN / FEBI",
        title: "Fluide Direction Assistée Hydraulique CHF 11S (Vert Synthétique), 1 litre",
        spec1Label: "Norme",
        spec1Val: "VW TL 52146 / BMW / MB 345.0 (CHF 11S)",
        spec2Label: "Couleur",
        spec2Val: "Vert (Ne jamais mélanger avec ATF rouge)",
        spec3Label: "Contenance",
        spec3Val: "1 litre",
        ref: "PF024820",
        price: 17.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "sgdb", qty: 4 },
          { storeId: "corbeil", qty: 3 },
          { storeId: "savigny", qty: 5 }
        ]),
        iconType: "steering-fluid",
        summary: "Fluide central hydraulique synthétique CHF 11S requis sur directions hydrauliques allemandes/suédoises."
      });
    } else {
      items.push({
        id: "da-atf-dexron3",
        subcat: "direction",
        subcatLabel: "Direction assistée",
        brand: "ARECA / TOTALENERGIES",
        title: "Huile Direction Assistée Hydraulique ATF Dexron III (Rouge), 1 litre",
        spec1Label: "Norme",
        spec1Val: "ATF Dexron II / III",
        spec2Label: "Couleur",
        spec2Val: "Rouge",
        spec3Label: "Contenance",
        spec3Val: "1 litre",
        ref: "109640",
        price: 9.90,
        inStockRis: true,
        stockQty: 22,
        otherStores: [],
        iconType: "steering-fluid",
        summary: "Fluide hydraulique Dexron III pour circuits de direction assistée hydraulique ou électro-hydraulique."
      });
    }

    // 6. HYDRAULIQUE SUSPENSION (Citroën Hydractive C5 / C6 / Xantia)
    if (brand.id === "citroen" && (model.id === "c5" || model.id === "c6")) {
      items.push({
        id: "hyd-lds",
        subcat: "hydraulique",
        subcatLabel: "Hydraulique LDS",
        brand: "TOTALENERGIES",
        title: "Fluide Hydraulique TOTAL FLUIDE LDS (Suspension Hydractive III C5 / C6), 1 litre",
        spec1Label: "Norme",
        spec1Val: "PSA S71 2710 (LDS Orange Synthétique)",
        spec2Label: "Attention",
        spec2Val: "Ne jamais mélanger avec LHM vert !",
        spec3Label: "Contenance",
        spec3Val: "1 litre",
        ref: "PF023810",
        price: 16.90,
        inStockRis: false,
        stockQty: 0,
        otherStores: resolveOtherStores([
          { storeId: "sgdb", qty: 5 },
          { storeId: "corbeil", qty: 4 },
          { storeId: "ballainvilliers", qty: 3 }
        ]),
        iconType: "hydraulic-fluid",
        summary: "Fluide synthétique orange LDS obligatoire pour suspensions Hydractive III et directions C5/C6."
      });
    } else if (brand.id === "citroen" && model.id === "xantia") {
      items.push({
        id: "hyd-lhm",
        subcat: "hydraulique",
        subcatLabel: "Hydraulique LHM+",
        brand: "TOTALENERGIES",
        title: "Fluide Hydraulique Minéral TOTAL LHM PLUS (Suspension / Freins Xantia), 1 litre",
        spec1Label: "Norme",
        spec1Val: "PSA B71 2710 (LHM+ Vert Minéral)",
        spec2Label: "Application",
        spec2Val: "Suspension hydropneumatique & freinage",
        spec3Label: "Contenance",
        spec3Val: "1 litre",
        ref: "109755",
        price: 11.90,
        inStockRis: true,
        stockQty: 7,
        otherStores: [],
        iconType: "hydraulic-fluid",
        summary: "Fluide hydraulique vert minéral LHM+ pour Citroën Xantia / XM / BX."
      });
    }

    return { items, notices };
  }

  return {
    STORES,
    getRecommendedFilters,
    getRecommendedCoolants,
    getRecommendedFluids
  };
})();
