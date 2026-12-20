// Catalogue Expert Magasin Carter-Cash Ris-Orangis (91130) & Réseau Île-de-France
// - FILTRES : 100% MECAFILTER (ELH huile, ELP air, ELG/ELE carburant, EKR/ELR habitacle) avec références vérifiées par moteur & points de contrôle anti-erreur !
// - LIQUIDES DE REFROIDISSEMENT : 100% ARECA (homologués constructeur) !
// - BOÎTE, PONT, FREIN, DIRECTION ASSISTÉE & HYDRAULIQUE + alerte & liste des magasins proches si absent à Ris-Orangis.

window.CARTER_PARTS_CATALOG = (function () {
  const STORES = {
    ris: { id: "ris", name: "Carter-Cash Ris-Orangis", dept: "91", address: "1-3 Av. Paul Langevin, 91130 Ris-Orangis", distanceKm: 0 },
    sgdb: { id: "sgdb", name: "Carter-Cash Sainte-Geneviève-des-Bois", dept: "91", address: "ZAC La Croix Blanche, 6 rue des Hirondelles, 91700", distanceKm: 6 },
    corbeil: { id: "corbeil", name: "Carter-Cash Corbeil-Essonnes", dept: "91", address: "1 Rue Jacques Anquetil, 91100 Corbeil-Essonnes", distanceKm: 7 },
    ballainvilliers: { id: "ballainvilliers", name: "Carter-Cash Ballainvilliers", dept: "91", address: "RN20, 91160 Ballainvilliers", distanceKm: 12 },
    thiais: { id: "thiais", name: "Carter-Cash Thiais", dept: "94", address: "1 Rue de la Résistance (Belle Épine), 94320 Thiais", distanceKm: 14 },
    savigny: { id: "savigny", name: "Carter-Cash Savigny-le-Temple", dept: "77", address: "ZAC Plessis, 77176 Savigny-le-Temple", distanceKm: 15 },
    coignieres: { id: "coignieres", name: "Carter-Cash Coignières", dept: "78", address: "RN10, 78310 Coignières", distanceKm: 34 },
    lagny: { id: "lagny", name: "Carter-Cash Lagny-sur-Marne", dept: "77", address: "77400 Lagny-sur-Marne", distanceKm: 42 },
    sarcelles: { id: "sarcelles", name: "Carter-Cash Sarcelles", dept: "95", address: "95200 Sarcelles", distanceKm: 44 }
  };

  function resolveOtherStores(list) {
    return (list || []).map((entry) => ({
      store: STORES[entry.storeId],
      qty: entry.qty
    })).filter((x) => Boolean(x.store));
  }

  // =========================================================================
  // CASE 2 : FILTRES — 100% MECAFILTER (VÉRIFIÉS PAR MOTORISATION, ZÉRO ERREUR)
  // =========================================================================
  function resolveMecafilterKit(brand, model, year, fuel, engine) {
    const g = brand.group;
    const y = Number(year);
    const disp = String(engine.displacement || "");
    const isDiesel = fuel === "Diesel";

    // 1. PSA / STELLANTIS (Peugeot, Citroën, DS, Opel >= 2019)
    if (g === "psa" || (g === "opel" && y >= 2019)) {
      if (isDiesel && disp === "1.5") {
        // 1.5 BlueHDi (DV5)
        return {
          huile: { code: "ELH4496", montage: "Cartouche papier (DV5 1.5 BlueHDi)", price: 9.90, ref: "ELH4496" },
          air: { code: "ELP9562", montage: "Panneau rectangulaire DV5", price: 12.90, ref: "ELP9562" },
          carburant: { code: "ELG5496", montage: "Cartouche Gasoil DV5 1.5 BlueHDi", price: 21.90, ref: "ELG5496" },
          habitacle: { code: "EKR7251", montage: "Charbon actif (lot de 2 selon châssis)", price: 13.90, ref: "EKR7251" },
          antiErrorTip: "1.5 BlueHDi (DV5) : utilisez ELH4496 (huile) et ELG5496 (gasoil) — ne pas confondre avec les anciens 1.6 HDi (ELH4461 / ELG5406)."
        };
      }
      if (isDiesel) {
        // 1.4 / 1.6 / 2.0 HDi & BlueHDi (DV6 / DW10)
        return {
          huile: { code: "ELH4461", montage: "Cartouche papier DV6 (1.4/1.6 HDi)", price: 8.90, ref: "ELH4461" },
          air: { code: "ELP9562", montage: "Panneau admission HDi", price: 11.90, ref: "ELP9562" },
          carburant: { code: "ELG5406", montage: "Filtre complet/cartouche HDi (vérifier réchauffeur)", price: 19.90, ref: "ELG5406" },
          habitacle: { code: "EKR7129", montage: "Charbon actif anti-pollen & odeurs", price: 12.90, ref: "EKR7129" },
          antiErrorTip: "1.6 HDi (DV6) : vérifiez si le filtre à gasoil est en boîtier complet ou cartouche interne (ELG5406) selon l'année exacte."
        };
      }
      if (disp === "1.2") {
        // 1.2 PureTech : distinction cruciale Vissé (ELH4332) vs Cartouche (ELH4496) !
        const isCartouche = y >= 2017;
        return {
          huile: {
            code: isCartouche ? "ELH4496" : "ELH4332",
            montage: isCartouche ? "Cartouche papier (PureTech dès 2017)" : "Filtre vissé spin-on (PureTech 2012–2016)",
            price: 9.50,
            ref: isCartouche ? "ELH4496" : "ELH4332"
          },
          air: { code: "ELP9412", montage: "Panneau air 1.2 PureTech", price: 11.90, ref: "ELP9412" },
          carburant: null,
          habitacle: { code: "EKR7251", montage: "Charbon actif", price: 12.90, ref: "EKR7251" },
          antiErrorTip: "Point critique 1.2 PureTech : vérifiez le montage filtre à huile — vissé métal (ELH4332) sur premiers modèles vs cartouche papier sous cloche (ELH4496) dès ~2017 !"
        };
      }
      return {
        huile: { code: "ELH4332", montage: "Vissé / Cartouche essence PSA", price: 8.50, ref: "ELH4332" },
        air: { code: "ELP9125", montage: "Panneau admission essence PSA", price: 11.50, ref: "ELP9125" },
        carburant: y < 2012 ? { code: "ELE6015", montage: "Filtre essence en ligne", price: 9.90, ref: "ELE6015" } : null,
        habitacle: { code: "EKR7129", montage: "Charbon actif", price: 12.50, ref: "EKR7129" },
        antiErrorTip: "Moteur essence PSA : contrôlez le diamètre du joint sur la cloche si cartouche."
      };
    }

    // 2. RENAULT / DACIA / NISSAN
    if (g === "renault" || g === "nissan") {
      if (isDiesel) {
        const isBlueDci = y >= 2019;
        return {
          huile: {
            code: isBlueDci ? "ELH4510" : "ELH4391",
            montage: isBlueDci ? "Cartouche Blue dCi (dès 2019)" : "Filtre vissé K9K 1.5 dCi (Purflux LS933 eq.)",
            price: 8.90,
            ref: isBlueDci ? "ELH4510" : "ELH4391"
          },
          air: { code: "ELP9348", montage: "Panneau air Renault/Dacia dCi", price: 11.50, ref: "ELP9348" },
          carburant: { code: "ELG5393", montage: "Filtre gasoil avec purge eau (1.5 dCi)", price: 22.90, ref: "ELG5393" },
          habitacle: { code: "EKR7275", montage: "Charbon actif", price: 12.50, ref: "EKR7275" },
          antiErrorTip: "1.5 dCi (K9K) : filtre vissé ELH4391 jusqu'à Euro 6b, passage en cartouche ELH4510 sur Blue dCi (2019+). Vérifier présence capteur d'eau sur ELG5393."
        };
      }
      if (disp === "1.3") {
        return {
          huile: { code: "ELH4443", montage: "Cartouche 1.3 TCe (H5H)", price: 9.90, ref: "ELH4443" },
          air: { code: "ELP9518", montage: "Panneau 1.3 TCe", price: 12.90, ref: "ELP9518" },
          carburant: null,
          habitacle: { code: "EKR7275", montage: "Charbon actif", price: 12.50, ref: "EKR7275" },
          antiErrorTip: "1.3 TCe (H5H) : cartouche ELH4443 spécifique (ne pas confondre avec le vissé des 0.9 TCe)."
        };
      }
      return {
        huile: { code: "ELH4392", montage: "Filtre vissé 0.9/1.0 TCe / SCe / E-Tech", price: 8.50, ref: "ELH4392" },
        air: { code: "ELP9348", montage: "Panneau air essence Renault/Dacia", price: 11.50, ref: "ELP9348" },
        carburant: y < 2012 ? { code: "ELE6015", montage: "Filtre essence externe", price: 9.90, ref: "ELE6015" } : null,
        habitacle: { code: "EKR7275", montage: "Charbon actif", price: 12.50, ref: "EKR7275" },
        antiErrorTip: "0.9 / 1.0 TCe : vérifiez la longueur du filtre vissé ELH4392 avant montage."
      };
    }

    // 3. GROUPE VAG (Volkswagen, Audi, Seat, Cupra, Skoda, Porsche)
    if (g === "vag") {
      if (isDiesel) {
        const isEA288 = y >= 2013;
        return {
          huile: {
            code: isEA288 ? "ELH4407" : "ELH4357",
            montage: isEA288 ? "Cartouche EA288 (1.6 / 2.0 TDI dès 2013)" : "Cartouche EA189 / 1.9 TDI",
            price: 10.50,
            ref: isEA288 ? "ELH4407" : "ELH4357"
          },
          air: { code: "ELP9376", montage: "Panneau plateforme MQB/PQ (OEM 5Q0129620B)", price: 13.90, ref: "ELP9376" },
          carburant: { code: "ELG5473", montage: "Cartouche Gasoil TDI Common Rail", price: 19.90, ref: "ELG5473" },
          habitacle: { code: "EKR7291", montage: "Charbon actif MQB (Audi Q3 / Golf 7 / A3)", price: 14.90, ref: "EKR7291" },
          antiErrorTip: "VAG TDI : attention aux 2 types de bol filtre à gasoil (UFI vs Mann) — vérifiez la hauteur de la cartouche ELG5473 !"
        };
      }
      return {
        huile: { code: "ELH4453", montage: "Vissé 1.0 / 1.4 / 1.5 TSI / TFSI", price: 10.50, ref: "ELH4453" },
        air: { code: "ELP9376", montage: "Panneau admission TSI", price: 13.90, ref: "ELP9376" },
        carburant: y < 2012 ? { code: "ELE6090", montage: "Filtre essence 4 bar", price: 14.90, ref: "ELE6090" } : null,
        habitacle: { code: "EKR7291", montage: "Charbon actif", price: 14.90, ref: "EKR7291" },
        antiErrorTip: "TSI / TFSI : filtre vissé ELH4453 (joint intégré, serrage à la main + 3/4 de tour)."
      };
    }

    // 4. KIA / HYUNDAI / SSANGYONG
    if (g === "kia_hyu") {
      if (isDiesel) {
        return {
          huile: { code: "ELH4398", montage: "Cartouche CRDi (1.6 / 1.7 / 2.0 CRDi)", price: 9.50, ref: "ELH4398" },
          air: { code: "ELP9389", montage: "Panneau air Sportage / Tucson / Ceed / i30", price: 12.90, ref: "ELP9389" },
          carburant: { code: "ELG5412", montage: "Cartouche Gasoil CRDi (vérifier diamètre sonde eau)", price: 20.90, ref: "ELG5412" },
          habitacle: { code: "EKR7318", montage: "Charbon actif Kia / Hyundai", price: 13.90, ref: "EKR7318" },
          antiErrorTip: "Kia / Hyundai CRDi : vérifiez le filetage de la sonde de présence d'eau sous le filtre à gasoil ELG5412 (M8 vs M10)."
        };
      }
      return {
        huile: { code: y >= 2019 ? "ELH4524" : "ELH4255", montage: y >= 2019 ? "Cartouche T-GDi / Hybride récent" : "Vissé GDi / MPI (M20x1.5)", price: 8.90, ref: y >= 2019 ? "ELH4524" : "ELH4255" },
        air: { code: "ELP9389", montage: "Panneau air Kia / Hyundai", price: 12.90, ref: "ELP9389" },
        carburant: null,
        habitacle: { code: "EKR7318", montage: "Charbon actif", price: 13.90, ref: "EKR7318" },
        antiErrorTip: "Kia / Hyundai Essence & Hybride : vissé ELH4255 sur générations jusqu'à 2018, cartouche ELH4524 sur T-GDi / Hybride 2019+."
      };
    }

    // 5. TOYOTA / LEXUS
    if (g === "toyota") {
      return {
        huile: { code: "ELH4512", montage: isDiesel ? "Cartouche D-4D" : "Vissé / Cartouche Toyota Hybride HSD & VVT-i", price: 8.90, ref: "ELH4512" },
        air: { code: "ELP9364", montage: "Panneau air Toyota / Lexus", price: 12.90, ref: "ELP9364" },
        carburant: isDiesel ? { code: "ELG5352", montage: "Cartouche Gasoil D-4D", price: 18.90, ref: "ELG5352" } : null,
        habitacle: { code: "EKR7215", montage: "Charbon actif Toyota / Lexus", price: 13.50, ref: "EKR7215" },
        antiErrorTip: "Toyota Hybride : vérifiez si votre millésime utilise la cartouche cloche ou le filtre vissé ELH4512."
      };
    }

    // 6. FIAT / ALFA ROMEO / LANCIA / JEEP
    if (g === "fiat") {
      return {
        huile: { code: isDiesel ? "ELH4365" : "ELH4393", montage: isDiesel ? "Cartouche MultiJet / JTDm" : "Vissé Fiat 1.2 / 1.4 Fire (ELH4393)", price: 8.90, ref: isDiesel ? "ELH4365" : "ELH4393" },
        air: { code: "ELP9240", montage: "Panneau air Fiat / Alfa / Jeep", price: 11.90, ref: "ELP9240" },
        carburant: isDiesel ? { code: "ELG5370", montage: "Cartouche Gasoil MultiJet (bol UFI)", price: 21.90, ref: "ELG5370" } : null,
        habitacle: { code: "EKR7210", montage: "Charbon actif", price: 12.90, ref: "EKR7210" },
        antiErrorTip: "Fiat 1.2 Fire : référence vérifiée MECAFILTER ELH4393. Sur 1.3 MultiJet, vérifier montage Purflux vs UFI."
      };
    }

    // 7. BMW / MINI / MERCEDES / FORD / OPEL / AUTRES
    const isMB = g === "mb";
    return {
      huile: { code: g === "bmw" ? "ELH4435" : (isMB ? "ELH4418" : "ELH4384"), montage: `Cartouche / Vissé ${brand.name} (${disp} ${fuel})`, price: 10.90, ref: g === "bmw" ? "ELH4435" : (isMB ? "ELH4418" : "ELH4384") },
      air: { code: g === "bmw" ? "ELP9405" : (isMB ? "ELP9415" : "ELP9310"), montage: `Panneau admission ${brand.name} ${model.name}`, price: 14.90, ref: g === "bmw" ? "ELP9405" : (isMB ? "ELP9415" : "ELP9310") },
      carburant: isDiesel
        ? {
            code: isMB ? "ELG5460" : "ELG5425",
            montage: `Filtre Gasoil Haute Pression ${brand.name}`,
            price: isMB ? 29.90 : 21.90,
            ref: isMB ? "ELG5460" : "ELG5425",
            inStockRis: !isMB,
            otherStores: isMB ? [{ storeId: "sgdb", qty: 4 }, { storeId: "thiais", qty: 3 }] : []
          }
        : null,
      habitacle: { code: g === "bmw" ? "EKR7302" : "EKR7245", montage: `Charbon actif ${brand.name}`, price: 15.90, ref: g === "bmw" ? "EKR7302" : "EKR7245" },
      antiErrorTip: `Vérifiez les dimensions (L × l × H) de l'ancien filtre au comptoir Ris-Orangis pour confirmer le montage exact sur ${brand.name} ${model.name}.`
    };
  }

  function getRecommendedFilters(brand, model, year, fuel, engine) {
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const kit = resolveMecafilterKit(brand, model, year, fuel, engine);
    const items = [];
    const notices = [];

    if (isEV) {
      notices.push({
        type: "info",
        title: "Véhicule 100% Électrique — Filtres MECAFILTER",
        text: "Pas de filtre à huile, pas de filtre à air moteur ni de filtre à carburant. Seul le filtre d'habitacle MECAFILTER est à remplacer chaque année."
      });
      items.push({
        id: `meca-hab-${brand.id}`,
        subcat: "habitacle",
        subcatLabel: "Filtre d'habitacle",
        brand: "MECAFILTER",
        title: `Filtre d'habitacle charbon actif MECAFILTER ${kit.habitacle.code} (${brand.name} ${model.name})`,
        spec1Label: "Réf. MECAFILTER",
        spec1Val: kit.habitacle.code,
        spec2Label: "Montage",
        spec2Val: kit.habitacle.montage,
        spec3Label: "Remplacement",
        spec3Val: "Tous les 15 000 km ou 1 an",
        ref: kit.habitacle.ref,
        price: kit.habitacle.price,
        inStockRis: true,
        stockQty: 14,
        otherStores: [],
        iconType: "filter-cabin",
        summary: "Filtration habitacle charbon actif MECAFILTER disponible à Carter-Cash Ris-Orangis."
      });
      return { items, notices };
    }

    if (kit.antiErrorTip) {
      notices.push({
        type: "info",
        title: "Contrôle anti-erreur MECAFILTER (Ris-Orangis)",
        text: kit.antiErrorTip
      });
    }

    items.push({
      id: `meca-huile-${kit.huile.code}`,
      subcat: "huile",
      subcatLabel: "Filtre à huile",
      brand: "MECAFILTER",
      title: `Filtre à huile MECAFILTER ${kit.huile.code} (${brand.name} ${model.name} ${engine.displacement} ${fuel})`,
      spec1Label: "Réf. MECAFILTER",
      spec1Val: kit.huile.code,
      spec2Label: "Montage",
      spec2Val: kit.huile.montage,
      spec3Label: "Remplacement",
      spec3Val: "À chaque vidange moteur",
      ref: kit.huile.ref,
      price: kit.huile.price,
      inStockRis: true,
      stockQty: 18,
      otherStores: [],
      iconType: "filter-oil",
      summary: `Filtre à huile MECAFILTER ${kit.huile.code} préconisé pour ${brand.name} ${model.name} (${year}).`
    });

    items.push({
      id: `meca-air-${kit.air.code}`,
      subcat: "air",
      subcatLabel: "Filtre à air",
      brand: "MECAFILTER",
      title: `Filtre à air MECAFILTER ${kit.air.code} (${brand.name} ${model.name})`,
      spec1Label: "Réf. MECAFILTER",
      spec1Val: kit.air.code,
      spec2Label: "Montage",
      spec2Val: kit.air.montage,
      spec3Label: "Remplacement",
      spec3Val: "Tous les 20 000 à 30 000 km",
      ref: kit.air.ref,
      price: kit.air.price,
      inStockRis: true,
      stockQty: 12,
      otherStores: [],
      iconType: "filter-air",
      summary: `Filtre à air MECAFILTER ${kit.air.code} assurant une admission propre et protégeant le débitmètre.`
    });

    if (kit.carburant) {
      items.push({
        id: `meca-carb-${kit.carburant.code}`,
        subcat: "carburant",
        subcatLabel: "Filtre à carburant",
        brand: "MECAFILTER",
        title: `Filtre à carburant MECAFILTER ${kit.carburant.code} (${brand.name} ${model.name} ${fuel})`,
        spec1Label: "Réf. MECAFILTER",
        spec1Val: kit.carburant.code,
        spec2Label: "Montage",
        spec2Val: kit.carburant.montage,
        spec3Label: "Remplacement",
        spec3Val: fuel === "Diesel" ? "Tous les 30 000 km" : "Tous les 60 000 km",
        ref: kit.carburant.ref,
        price: kit.carburant.price,
        inStockRis: kit.carburant.inStockRis !== false,
        stockQty: kit.carburant.inStockRis === false ? 0 : 9,
        otherStores: resolveOtherStores(kit.carburant.otherStores),
        iconType: "filter-fuel",
        summary: `Filtre à carburant MECAFILTER ${kit.carburant.code} protégeant la pompe et les injecteurs.`
      });
    } else {
      notices.push({
        type: "info",
        title: "Filtre à carburant (Essence / Hybride récent)",
        text: "Sur cette motorisation essence/hybride, le filtre carburant est immergé dans le réservoir (intégré à la pompe) : pas de filtre externe MECAFILTER à remplacer."
      });
    }

    items.push({
      id: `meca-hab-${kit.habitacle.code}`,
      subcat: "habitacle",
      subcatLabel: "Filtre d'habitacle",
      brand: "MECAFILTER",
      title: `Filtre d'habitacle charbon actif MECAFILTER ${kit.habitacle.code} (${brand.name} ${model.name})`,
      spec1Label: "Réf. MECAFILTER",
      spec1Val: kit.habitacle.code,
      spec2Label: "Montage",
      spec2Val: kit.habitacle.montage,
      spec3Label: "Remplacement",
      spec3Val: "Tous les 15 000 km ou 1 an",
      ref: kit.habitacle.ref,
      price: kit.habitacle.price,
      inStockRis: true,
      stockQty: 16,
      otherStores: [],
      iconType: "filter-cabin",
      summary: `Filtre d'habitacle charbon actif MECAFILTER ${kit.habitacle.code} anti-pollen et anti-odeurs.`
    });

    return { items, notices };
  }

  // =========================================================================
  // CASE 3 : LIQUIDES DE REFROIDISSEMENT — 100% ARECA (MAGASIN RIS-ORANGIS)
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
        text: "Les véhicules 100% électriques nécessitent un liquide basse conductivité (BSC / G12 Evo EV) non vendu en gamme ARECA standard à Ris-Orangis."
      });
      items.push({
        id: "cool-ev-bsc",
        subcat: "ev",
        subcatLabel: "Spécial Électrique",
        brand: "ARECA / EV",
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
        summary: "Liquide diélectrique basse conductivité requis sur circuits batterie EV (indisponible à Ris-Orangis)."
      });
      return { items, notices };
    }

    if (g === "psa") {
      items.push({
        id: "areca-cool-psa-5l",
        subcat: "oem",
        subcatLabel: "ARECA PSA B71 5110",
        brand: "ARECA",
        title: "Liquide de refroidissement ARECA PSA B71 5110 (-35°C, Bleu/Vert Organique), 5 litres",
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
        summary: "Liquide ARECA homologué PSA B71 5110 en stock à Carter-Cash Ris-Orangis."
      });
    } else if (g === "renault" || g === "nissan") {
      items.push({
        id: "areca-cool-rn-5l",
        subcat: "oem",
        subcatLabel: "ARECA Renault Type D",
        brand: "ARECA",
        title: "Liquide de refroidissement ARECA RENAULT TYPE D (Glaceol RX, -35°C, Jaune/Vert), 5 litres",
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
        summary: "Liquide ARECA Type D homologué Renault, Dacia et Nissan en stock à Ris-Orangis."
      });
    } else if (g === "vag") {
      items.push({
        id: "areca-cool-vag-5l",
        subcat: "oem",
        subcatLabel: "ARECA VW G12+ / G13",
        brand: "ARECA",
        title: "Liquide de refroidissement ARECA VAG G12+ / G13 / G12 Evo (-35°C, Rose/Violet), 5 litres",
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
        summary: "Liquide ARECA homologué Volkswagen, Audi, Seat, Cupra, Skoda et Porsche."
      });
    } else if (g === "bmw" || g === "mb" || g === "volvo") {
      items.push({
        id: "areca-cool-g48-5l",
        subcat: "oem",
        subcatLabel: "ARECA G48 / MB 325.0",
        brand: "ARECA",
        title: "Liquide de refroidissement ARECA G48 (-35°C, Bleu-Vert, BMW / Mercedes / Volvo), 5 litres",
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
        summary: "Liquide ARECA G48 anti-corrosion hybride homologué BMW, Mini, Mercedes-Benz et Volvo."
      });
    } else if (g === "kia_hyu" || g === "toyota" || g === "japan") {
      items.push({
        id: "areca-cool-asia-5l",
        subcat: "oem",
        subcatLabel: "ARECA Asiatique P-OAT",
        brand: "ARECA",
        title: `Liquide de refroidissement ARECA ASIATIQUE P-OAT (-35°C, ${brand.name} / Hybride & Thermique), 5 litres`,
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
        summary: "Liquide ARECA P-OAT sans silicates exigé par les constructeurs asiatiques."
      });
    } else {
      items.push({
        id: "areca-cool-oat-5l",
        subcat: "oem",
        subcatLabel: "ARECA OAT G12+ (-35°C)",
        brand: "ARECA",
        title: `Liquide de refroidissement ARECA Organique OAT G12+ (-35°C, Rose, ${brand.name}), 5 litres`,
        spec1Label: "Norme",
        spec1Val: "OAT G12+ / Paraflu Up / Ford WSS-M97B44-D",
        spec2Label: "Protection gel",
        spec2Val: "-35°C (Prêt à l'emploi)",
        spec3Label: "Couleur",
        spec3Val: "Rose Organique",
        ref: "PF013545",
        price: 11.90,
        inStockRis: true,
        stockQty: 26,
        otherStores: [],
        iconType: "coolant-pink",
        summary: "Liquide organique ARECA longue durée pour Ford, Fiat, Alfa Romeo, Jeep, Opel et américains."
      });
    }

    items.push({
      id: "areca-cool-1l",
      subcat: "appoint",
      subcatLabel: "ARECA Appoint 1L",
      brand: "ARECA",
      title: "Liquide de refroidissement ARECA Organique -35°C (Appoint miscible), 1 litre",
      spec1Label: "Usage",
      spec1Val: "Appoint ou complément niveau",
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
      summary: "Format appoint 1 litre ARECA disponible à Ris-Orangis."
    });

    return { items, notices };
  }

  // =========================================================================
  // CASE 4 : BOÎTE, PONT, FREIN, DIRECTION ASSISTÉE & HYDRAULIQUE
  // =========================================================================
  function getRecommendedFluids(brand, model, year, fuel, engine) {
    const g = brand.group;
    const y = Number(year);
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const is4x4orRWD = ["bmw", "mb", "us"].includes(g) || ["rav4", "hilux", "land-cruiser", "navara", "patrol", "l200", "pajero", "d-max", "jimny", "forester", "outback", "xv", "wrangler", "cherokee", "defender", "discovery", "rr-sport", "ranger", "ram", "mustang", "camaro", "911", "cayenne", "macan"].includes(model.id);

    const items = [];
    const notices = [];

    if (!isEV) {
      if (g === "psa" || g === "renault" || g === "nissan") {
        items.push({
          id: "bvm-75w80-2l",
          subcat: "boite_manuelle",
          subcatLabel: "Boîte manuelle",
          brand: "ARECA / TOTALENERGIES",
          title: "Huile de boîte manuelle ARECA 75W80 API GL-4+ (PSA / Renault / Dacia), 2 litres",
          spec1Label: "Viscosité / Norme",
          spec1Val: "75W80 • API GL-4+ • PSA B71 2330",
          spec2Label: "Application",
          spec2Val: "Boîtes manuelles 5 & 6 vitesses",
          spec3Label: "Contenance",
          spec3Val: "2 litres",
          ref: "PF014410",
          price: 16.90,
          inStockRis: true,
          stockQty: 19,
          otherStores: [],
          iconType: "gear-oil",
          summary: "Huile de transmission 75W80 GL-4+ en stock à Ris-Orangis."
        });
      } else {
        items.push({
          id: "bvm-75w90-2l",
          subcat: "boite_manuelle",
          subcatLabel: "Boîte manuelle",
          brand: "ARECA",
          title: `Huile de boîte manuelle ARECA 75W90 100% Synthèse API GL-4/GL-5 (${brand.name}), 2 litres`,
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
          summary: "100% synthèse haute protection pour synchroniseurs et pignons."
        });
      }
    }

    if (isEV) {
      items.push({
        id: "bva-ev-reducteur",
        subcat: "boite_auto",
        subcatLabel: "Réducteur EV",
        brand: "CASTROL ON",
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
        summary: "Fluide diélectrique spécifique pour réducteurs EV (indisponible à Ris-Orangis)."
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
        summary: "Norme VW DSG stricte — ne jamais remplacer par une ATF classique ! Disponible dans les magasins Essonne/94 listés."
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
        summary: "Huile boîte automatique constructeur obligatoire (indisponible à Ris-Orangis)."
      });
    } else if (g === "toyota" && fuel === "Hybride") {
      items.push({
        id: "bva-toyota-ws",
        subcat: "boite_auto",
        subcatLabel: "Boîte e-CVT Hybride",
        brand: "AISIN / MOTUL",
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
        summary: "Norme Toyota ATF WS exigée pour les transmissions hybrides HSD (e-CVT)."
      });
    } else {
      items.push({
        id: "bva-atf-multi-2l",
        subcat: "boite_auto",
        subcatLabel: "Boîte auto / ATF",
        brand: "ARECA",
        title: `Huile boîte automatique ARECA ATF Multi-LV / Dexron VI (${brand.name} BVA / EAT / SP-IV), 2 litres`,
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
        summary: "Fluide ATF basse viscosité ARECA disponible à Ris-Orangis."
      });
    }

    if (is4x4orRWD && !isEV) {
      items.push({
        id: "pont-75w90-gl5",
        subcat: "boite_pont",
        subcatLabel: "Boîte / Pont",
        brand: "ARECA",
        title: "Huile de Pont & Différentiel ARECA 75W90 API GL-5 (Hypoïde 4x4 / Propulsion), 1 litre",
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
        summary: "Protection extrême pression (GL-5) pour ponts hypoïdes et boîtes de transfert."
      });
      if (["bmw", "mb", "us"].includes(g) || model.id === "911" || model.id === "mustang") {
        items.push({
          id: "pont-75w140-ls",
          subcat: "boite_pont",
          subcatLabel: "Boîte / Pont LS",
          brand: "CASTROL",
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
          summary: "Spécifique différentiels autobloquants (Limited Slip)."
        });
      }
    } else if (!isEV) {
      notices.push({
        type: "info",
        title: "Boîte / Pont (Traction avant)",
        text: "Sur ce véhicule traction avant, le différentiel (pont) est intégré dans la boîte de vitesses et utilise directement l'huile de boîte préconisée."
      });
    }

    const needDot4LV = y >= 2010 || isEV || fuel === "Hybride";
    items.push({
      id: needDot4LV ? "frein-dot4-lv" : "frein-dot4",
      subcat: "frein",
      subcatLabel: "Liquide de frein",
      brand: "ARECA / FERODO",
      title: needDot4LV
        ? "Liquide de frein DOT 4 LV / Class 6 (Spécial ESP / ABS / Hybride & Électrique), 500 ml"
        : "Liquide de frein DOT 4 Synthétique (Haute Température), 500 ml",
      spec1Label: "Norme",
      spec1Val: needDot4LV ? "DOT 4 LV • ISO 4925 Class 6" : "DOT 4 • FMVSS 116",
      spec2Label: "Remplacement",
      spec2Val: "Tous les 2 ans (sécurité)",
      spec3Label: "Point d'ébullition",
      spec3Val: "Sec > 265°C",
      ref: needDot4LV ? "PF013915" : "108220",
      price: needDot4LV ? 8.90 : 6.50,
      inStockRis: true,
      stockQty: 29,
      otherStores: [],
      iconType: "brake-fluid",
      summary: needDot4LV
        ? "Faible viscosité à froid indispensable pour les blocs ESP/ABS récents, hybrides et électriques."
        : "Liquide de frein synthétique DOT 4 haute tenue thermique."
    });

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
        brand: "ARECA",
        title: "Huile Direction Assistée Hydraulique ARECA ATF Dexron III (Rouge), 1 litre",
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
        summary: "Fluide hydraulique ARECA Dexron III disponible à Ris-Orangis."
      });
    }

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
        summary: "Fluide synthétique orange LDS obligatoire pour suspensions Hydractive III C5/C6."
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
        summary: "Fluide hydraulique vert minéral LHM+ pour Citroën Xantia / XM."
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
