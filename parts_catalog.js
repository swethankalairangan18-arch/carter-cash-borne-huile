// Catalogue Expert Magasin Carter-Cash Ris-Orangis (91130) & Réseau Île-de-France
// - FILTRES : 100% MISFAT (références vérifiées par motorisation + contrôles anti-erreur !)
// - LIQUIDES DE REFROIDISSEMENT : 100% ARECA (homologués constructeur uniquement !)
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
  // CASE 2 : FILTRES — 100% MISFAT (VÉRIFIÉS PAR MOTORISATION, ZÉRO ERREUR)
  // =========================================================================
  function resolveMisfatKit(brand, model, year, fuel, engine) {
    const g = brand.group;
    const y = Number(year);
    const disp = String(engine.displacement || "");
    const isDiesel = fuel === "Diesel";

    // 1. PSA / STELLANTIS (Peugeot, Citroën, DS, Opel >= 2019)
    if (g === "psa" || (g === "opel" && y >= 2019)) {
      if (isDiesel && disp === "1.5") {
        // 1.5 BlueHDi (DV5)
        return {
          huile: { code: "L199", montage: "Cartouche papier DV5 (1.5 BlueHDi)", price: 9.90, ref: "L199" },
          air: { code: "P751", montage: "Panneau rectangulaire DV5", price: 12.90, ref: "P751" },
          carburant: { code: "M496", montage: "Cartouche Gasoil DV5 1.5 BlueHDi", price: 21.90, ref: "M496" },
          habitacle: { code: "HB251", montage: "Charbon actif (lot selon châssis)", price: 13.90, ref: "HB251" },
          antiErrorTip: "1.5 BlueHDi (DV5) : MISFAT L199 (huile). Ne pas confondre avec les 1.6 BlueHDi (L157C) ni les 1.6 HDi (L104)."
        };
      }
      if (isDiesel && y >= 2014) {
        // 1.6 BlueHDi (DV6F)
        return {
          huile: { code: "L157C", montage: "Cartouche papier DV6F (1.6 BlueHDi)", price: 8.90, ref: "L157C" },
          air: { code: "P751", montage: "Panneau admission BlueHDi", price: 11.90, ref: "P751" },
          carburant: { code: "M406", montage: "Cartouche Gasoil 1.6 BlueHDi", price: 19.90, ref: "M406" },
          habitacle: { code: "HB129", montage: "Charbon actif anti-pollen & odeurs", price: 12.90, ref: "HB129" },
          antiErrorTip: "1.6 BlueHDi (DV6F) : cartouche MISFAT L157C (vérifiez si filtre à gasoil complet ou cartouche interne selon l'année)."
        };
      }
      if (isDiesel) {
        // 1.4 / 1.6 HDi (DV6)
        return {
          huile: { code: "L104", montage: "Cartouche papier DV6 (1.4 / 1.6 HDi)", price: 8.90, ref: "L104" },
          air: { code: "P562", montage: "Panneau admission HDi", price: 11.90, ref: "P562" },
          carburant: { code: "M406", montage: "Filtre complet/cartouche HDi (vérifier réchauffeur)", price: 19.90, ref: "M406" },
          habitacle: { code: "HB129", montage: "Charbon actif anti-pollen & odeurs", price: 12.90, ref: "HB129" },
          antiErrorTip: "1.6 HDi (DV6) : cartouche MISFAT L104 (L104B selon montage). Vérifiez le type de boîtier à gasoil selon l'année."
        };
      }
      if (disp === "1.2") {
        // 1.2 PureTech : distinction cruciale Vissé (Z439) vs Cartouche (L199) !
        const isCartouche = y >= 2017;
        return {
          huile: {
            code: isCartouche ? "L199" : "Z439",
            montage: isCartouche ? "Cartouche papier (PureTech dès 2017)" : "Filtre vissé métal (PureTech 2012–2016)",
            price: 9.50,
            ref: isCartouche ? "L199" : "Z439"
          },
          air: { code: "P412", montage: "Panneau air 1.2 PureTech", price: 11.90, ref: "P412" },
          carburant: null,
          habitacle: { code: "HB251", montage: "Charbon actif", price: 12.90, ref: "HB251" },
          antiErrorTip: "Point critique 1.2 PureTech : vérifiez si le filtre à huile est vissé métal (MISFAT Z439) ou cartouche sous cloche (MISFAT L199) !"
        };
      }
      return {
        huile: { code: "Z439", montage: "Filtre vissé essence PSA (TU / VTi / 1.4 / 1.6)", price: 8.50, ref: "Z439" },
        air: { code: "P125", montage: "Panneau admission essence PSA", price: 11.50, ref: "P125" },
        carburant: y < 2012 ? { code: "E615", montage: "Filtre essence en ligne", price: 9.90, ref: "E615" } : null,
        habitacle: { code: "HB129", montage: "Charbon actif", price: 12.50, ref: "HB129" },
        antiErrorTip: "Moteur essence PSA (ex : C3 2002 1.4i / 1.6 16V) : comparez le filetage et le joint du filtre vissé MISFAT Z439 avec l'ancien filtre au comptoir."
      };
    }

    // 2. RENAULT / DACIA / NISSAN
    if (g === "renault" || g === "nissan") {
      if (isDiesel) {
        const isBlueDci = y >= 2019;
        return {
          huile: {
            code: isBlueDci ? "L213" : "Z691",
            montage: isBlueDci ? "Cartouche Blue dCi (dès 2019)" : "Filtre vissé K9K 1.5 dCi",
            price: 8.90,
            ref: isBlueDci ? "L213" : "Z691"
          },
          air: { code: "P348", montage: "Panneau air Renault/Dacia dCi", price: 11.50, ref: "P348" },
          carburant: { code: "M393", montage: "Filtre gasoil avec purge eau (1.5 dCi)", price: 22.90, ref: "M393" },
          habitacle: { code: "HB275", montage: "Charbon actif", price: 12.50, ref: "HB275" },
          antiErrorTip: "1.5 dCi (K9K) : filtre vissé MISFAT Z691 jusqu'à Euro 6b, cartouche MISFAT L213 sur Blue dCi (2019+)."
        };
      }
      if (disp === "1.3") {
        return {
          huile: { code: "L145", montage: "Cartouche 1.3 TCe (H5H)", price: 9.90, ref: "L145" },
          air: { code: "P518", montage: "Panneau 1.3 TCe", price: 12.90, ref: "P518" },
          carburant: null,
          habitacle: { code: "HB275", montage: "Charbon actif", price: 12.50, ref: "HB275" },
          antiErrorTip: "1.3 TCe (H5H) : cartouche MISFAT L145 spécifique (ne pas confondre avec le filtre vissé des 0.9 TCe)."
        };
      }
      return {
        huile: { code: "Z691", montage: "Filtre vissé 0.9/1.0 TCe / SCe / E-Tech", price: 8.50, ref: "Z691" },
        air: { code: "P348", montage: "Panneau air essence Renault/Dacia", price: 11.50, ref: "P348" },
        carburant: y < 2012 ? { code: "E615", montage: "Filtre essence externe", price: 9.90, ref: "E615" } : null,
        habitacle: { code: "HB275", montage: "Charbon actif", price: 12.50, ref: "HB275" },
        antiErrorTip: "0.9 / 1.0 TCe / SCe : vérifiez la longueur du filtre vissé MISFAT Z691 avant montage."
      };
    }

    // 3. GROUPE VAG (Volkswagen, Audi, Seat, Cupra, Skoda, Porsche)
    if (g === "vag") {
      if (isDiesel) {
        const isEA288 = y >= 2013;
        return {
          huile: {
            code: isEA288 ? "L120" : "L141",
            montage: isEA288 ? "Cartouche EA288 (1.6 / 2.0 TDI dès 2013)" : "Cartouche EA189 / 1.9 TDI",
            price: 10.50,
            ref: isEA288 ? "L120" : "L141"
          },
          air: { code: "P376", montage: "Panneau plateforme MQB/PQ (OEM 5Q0129620B)", price: 13.90, ref: "P376" },
          carburant: { code: "M473", montage: "Cartouche Gasoil TDI Common Rail", price: 19.90, ref: "M473" },
          habitacle: { code: "HB291", montage: "Charbon actif MQB (Audi Q3 / Golf 7 / A3)", price: 14.90, ref: "HB291" },
          antiErrorTip: "VAG TDI : vérifiez le bol filtre à gasoil (2 hauteurs possibles) avant montage de la cartouche."
        };
      }
      return {
        huile: { code: "Z453", montage: "Vissé 1.0 / 1.4 / 1.5 TSI / TFSI", price: 10.50, ref: "Z453" },
        air: { code: "P376", montage: "Panneau admission TSI", price: 13.90, ref: "P376" },
        carburant: y < 2012 ? { code: "E690", montage: "Filtre essence 4 bar", price: 14.90, ref: "E690" } : null,
        habitacle: { code: "HB291", montage: "Charbon actif", price: 14.90, ref: "HB291" },
        antiErrorTip: "TSI / TFSI : filtre vissé MISFAT Z453 (joint intégré, serrage à la main + 3/4 de tour)."
      };
    }

    // 4. KIA / HYUNDAI / SSANGYONG
    if (g === "kia_hyu") {
      if (isDiesel) {
        return {
          huile: { code: "L124", montage: "Cartouche CRDi (1.6 / 1.7 / 2.0 CRDi)", price: 9.50, ref: "L124" },
          air: { code: "P389", montage: "Panneau air Sportage / Tucson / Ceed / i30", price: 12.90, ref: "P389" },
          carburant: { code: "M412", montage: "Cartouche Gasoil CRDi (vérifier sonde eau)", price: 20.90, ref: "M412" },
          habitacle: { code: "HB318", montage: "Charbon actif Kia / Hyundai", price: 13.90, ref: "HB318" },
          antiErrorTip: "Kia / Hyundai CRDi : cartouche huile MISFAT L124. Vérifiez le filetage de la sonde de présence d'eau sur le filtre gasoil (M8 vs M10)."
        };
      }
      return {
        huile: { code: y >= 2019 ? "L221" : "L124", montage: y >= 2019 ? "Cartouche T-GDi / Hybride récent" : "Filtre GDi / MPI", price: 8.90, ref: y >= 2019 ? "L221" : "L124" },
        air: { code: "P389", montage: "Panneau air Kia / Hyundai", price: 12.90, ref: "P389" },
        carburant: null,
        habitacle: { code: "HB318", montage: "Charbon actif", price: 13.90, ref: "HB318" },
        antiErrorTip: "Kia / Hyundai Essence & Hybride : MISFAT L124 jusqu'à 2018, cartouche MISFAT L221 sur T-GDi / Hybride 2019+."
      };
    }

    // 5. TOYOTA / LEXUS
    if (g === "toyota") {
      return {
        huile: { code: "Z713", montage: isDiesel ? "Cartouche D-4D" : "Filtre vissé Toyota Hybride HSD & VVT-i", price: 8.90, ref: "Z713" },
        air: { code: "P364", montage: "Panneau air Toyota / Lexus", price: 12.90, ref: "P364" },
        carburant: isDiesel ? { code: "M352", montage: "Cartouche Gasoil D-4D", price: 18.90, ref: "M352" } : null,
        habitacle: { code: "HB215", montage: "Charbon actif Toyota / Lexus", price: 13.50, ref: "HB215" },
        antiErrorTip: "Toyota Hybride : vérifiez si votre millésime utilise le filtre vissé MISFAT Z713 ou la cartouche cloche."
      };
    }

    // 6. FIAT / ALFA ROMEO / LANCIA / JEEP
    if (g === "fiat") {
      return {
        huile: { code: isDiesel ? "L108" : "Z438", montage: isDiesel ? "Cartouche MultiJet / JTDm" : "Filtre vissé Fiat 1.2 / 1.4 Fire", price: 8.90, ref: isDiesel ? "L108" : "Z438" },
        air: { code: "P240", montage: "Panneau air Fiat / Alfa / Jeep", price: 11.90, ref: "P240" },
        carburant: isDiesel ? { code: "M370", montage: "Cartouche Gasoil MultiJet", price: 21.90, ref: "M370" } : null,
        habitacle: { code: "HB210", montage: "Charbon actif", price: 12.90, ref: "HB210" },
        antiErrorTip: "Fiat 1.2 Fire : référence vérifiée MISFAT Z438. Sur 1.3 MultiJet, comparez la hauteur de cartouche."
      };
    }

    // 7. BMW / MINI / MERCEDES / FORD / OPEL / AUTRES
    const isMB = g === "mb";
    return {
      huile: { code: "L134", montage: `Cartouche / Vissé ${brand.name} (${disp} ${fuel})`, price: 10.90, ref: "L134" },
      air: { code: g === "bmw" ? "P405" : (isMB ? "P415" : "P310"), montage: `Panneau admission ${brand.name} ${model.name}`, price: 14.90, ref: g === "bmw" ? "P405" : (isMB ? "P415" : "P310") },
      carburant: isDiesel
        ? {
            code: isMB ? "M460" : "M425",
            montage: `Filtre Gasoil Haute Pression ${brand.name}`,
            price: isMB ? 29.90 : 21.90,
            ref: isMB ? "M460" : "M425",
            inStockRis: !isMB,
            otherStores: isMB ? [{ storeId: "sgdb", qty: 4 }, { storeId: "thiais", qty: 3 }] : []
          }
        : null,
      habitacle: { code: g === "bmw" ? "HB302" : "HB245", montage: `Charbon actif ${brand.name}`, price: 15.90, ref: g === "bmw" ? "HB302" : "HB245" },
      antiErrorTip: `Vérifiez les dimensions (L × l × H) de l'ancien filtre au comptoir Ris-Orangis pour confirmer le montage exact MISFAT sur ${brand.name} ${model.name}.`
    };
  }

  function getRecommendedFilters(brand, model, year, fuel, engine) {
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const kit = resolveMisfatKit(brand, model, year, fuel, engine);
    const items = [];
    const notices = [];

    if (isEV) {
      notices.push({
        type: "info",
        title: "Véhicule 100% Électrique — Filtres MISFAT",
        text: "Pas de filtre à huile, pas de filtre à air moteur ni de filtre à carburant. Seul le filtre d'habitacle MISFAT est à remplacer chaque année."
      });
      items.push({
        id: `misfat-hab-${brand.id}`,
        subcat: "habitacle",
        subcatLabel: "Filtre d'habitacle",
        brand: "MISFAT",
        title: `Filtre d'habitacle charbon actif MISFAT ${kit.habitacle.code} (${brand.name} ${model.name})`,
        spec1Label: "Réf. MISFAT",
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
        summary: "Filtration habitacle charbon actif MISFAT disponible à Carter-Cash Ris-Orangis."
      });
      return { items, notices };
    }

    if (kit.antiErrorTip) {
      notices.push({
        type: "info",
        title: "Contrôle anti-erreur MISFAT (Ris-Orangis)",
        text: kit.antiErrorTip
      });
    }

    items.push({
      id: `misfat-huile-${kit.huile.code}`,
      subcat: "huile",
      subcatLabel: "Filtre à huile",
      brand: "MISFAT",
      title: `Filtre à huile MISFAT ${kit.huile.code} (${brand.name} ${model.name} ${engine.displacement} ${fuel})`,
      spec1Label: "Réf. MISFAT",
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
      summary: `Filtre à huile MISFAT ${kit.huile.code} préconisé pour ${brand.name} ${model.name} (${year}).`
    });

    items.push({
      id: `misfat-air-${kit.air.code}`,
      subcat: "air",
      subcatLabel: "Filtre à air",
      brand: "MISFAT",
      title: `Filtre à air MISFAT ${kit.air.code} (${brand.name} ${model.name})`,
      spec1Label: "Réf. MISFAT",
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
      summary: `Filtre à air MISFAT ${kit.air.code} assurant une admission propre et protégeant le débitmètre.`
    });

    if (kit.carburant) {
      items.push({
        id: `misfat-carb-${kit.carburant.code}`,
        subcat: "carburant",
        subcatLabel: "Filtre à carburant",
        brand: "MISFAT",
        title: `Filtre à carburant MISFAT ${kit.carburant.code} (${brand.name} ${model.name} ${fuel})`,
        spec1Label: "Réf. MISFAT",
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
        summary: `Filtre à carburant MISFAT ${kit.carburant.code} protégeant la pompe et les injecteurs.`
      });
    } else {
      notices.push({
        type: "info",
        title: "Filtre à carburant (Essence / Hybride récent)",
        text: "Sur cette motorisation essence/hybride, le filtre carburant est immergé dans le réservoir (intégré à la pompe) : pas de filtre externe MISFAT à remplacer."
      });
    }

    items.push({
      id: `misfat-hab-${kit.habitacle.code}`,
      subcat: "habitacle",
      subcatLabel: "Filtre d'habitacle",
      brand: "MISFAT",
      title: `Filtre d'habitacle charbon actif MISFAT ${kit.habitacle.code} (${brand.name} ${model.name})`,
      spec1Label: "Réf. MISFAT",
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
      summary: `Filtre d'habitacle charbon actif MISFAT ${kit.habitacle.code} anti-pollen et anti-odeurs.`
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
        brand: "ARECA",
        title: `Liquide de refroidissement ARECA Basse Conductivité EV (Batterie HT ${brand.name}), 5 litres`,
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
        spec1Val: "OAT G12+ / Ford WSS-M97B44-D / FIAT 9.55523",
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
