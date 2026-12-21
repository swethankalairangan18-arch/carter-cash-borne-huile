// Catalogue Exigences & Vérification Magasin Carter-Cash Ris-Orangis (91130)
// Règles strictes du skill `universal-vehicle-lubricant-selector` :
// - Aucune quantité de stock fictive ni fausse disponibilité "EN STOCK".
// - Aucune référence de filtre air / carburant / habitacle inventée.
// - Filtres : MARQUE MISFAT UNIQUEMENT (références huile vérifiées marquées "À vérifier selon code moteur / VIN").
// - Liquides de refroidissement : MARQUE ARECA UNIQUEMENT (norme chimique constructeur exigée).
// - Boîte / Pont / Frein / Direction / Hydraulique : catégories strictement séparées, zéro substitution.

window.CARTER_PARTS_CATALOG = (function () {
  const STORES = {
    ris: { id: "ris", name: "Carter-Cash Ris-Orangis", dept: "91", address: "1-3 Av. Paul Langevin, 91130 Ris-Orangis" }
  };

  // =========================================================================
  // CASE 2 : FILTRES — 100% MISFAT UNIQUEMENT (ZÉRO CODE INVENTÉ)
  // =========================================================================
  function resolveMisfatOilCandidate(brand, year, fuel, engine) {
    const g = brand.group;
    const y = Number(year);
    const disp = String(engine.displacement || "");
    const isDiesel = fuel === "Diesel";

    if (g === "psa" || (g === "opel" && y >= 2019)) {
      if (isDiesel && disp === "1.5") {
        return { code: "L199", montage: "Cartouche papier DV5 (1.5 BlueHDi)", note: "Équivalence catalogue Mecafilter ELH4496 / OEM 9814560680 — confirmer via VIN / code moteur DV5." };
      }
      if (isDiesel && y >= 2014) {
        return { code: "L157C", montage: "Cartouche papier DV6F (1.6 BlueHDi)", note: "Équivalence catalogue Mecafilter ELH4461 / OEM 1610693780 — confirmer via VIN." };
      }
      if (isDiesel) {
        return { code: "L104", montage: "Cartouche papier DV6 (1.4 / 1.6 HDi)", note: "Équivalence catalogue Mecafilter ELH4453 (L104 / L104B) — confirmer montage exact au comptoir." };
      }
      if (disp === "1.2") {
        const isCartouche = y >= 2017;
        return {
          code: isCartouche ? "L199" : "Z439",
          montage: isCartouche ? "Cartouche papier (PureTech dès 2017)" : "Filtre vissé métal (PureTech 2012–2016)",
          note: "Point critique EB2/PureTech : vérifier impérativement vissé (Z439) vs cartouche (L199) avec la carte grise / ancien filtre."
        };
      }
      return { code: "Z439", montage: "Filtre vissé essence PSA (TU / anciens blocs)", note: "Équivalence catalogue Mecafilter ELH4332 — confirmer filetage et joint sur l'ancien filtre." };
    }

    if (g === "renault" || g === "nissan") {
      if (isDiesel) {
        return y >= 2019
          ? { code: "L213", montage: "Cartouche Blue dCi (2019+)", note: "Équivalence Mecafilter ELH4510 — vérifier motorisation exacte (K9K / R9N / M9R)." }
          : { code: "Z691", montage: "Filtre vissé K9K 1.5 dCi (anciens montages)", note: "Équivalence Mecafilter ELH4391 — confirmer diamètre et année." };
      }
      if (disp === "1.3") {
        return { code: "L145", montage: "Cartouche 1.3 TCe (H5H)", note: "Équivalence Mecafilter ELH4443 — vérifier code moteur H5H." };
      }
      return { code: "Z691", montage: "Candidat vissé essence Renault/Dacia", note: "À confirmer impérativement selon code moteur (D4F / H4B / H4M / H5H)." };
    }

    if (g === "vag") {
      if (isDiesel) {
        return y >= 2013
          ? { code: "L120", montage: "Cartouche 1.6 / 2.0 TDI (EA288)", note: "Équivalence Mecafilter ELH4407 — vérifier code moteur et année." }
          : { code: "L141", montage: "Cartouche anciens TDI", note: "Équivalence Mecafilter ELH4357 — vérifier code moteur (EA189 / PD)." };
      }
      return { code: null, montage: "Référence MISFAT à rechercher via VIN / code moteur", note: "Aucune référence MISFAT essence TSI/TFSI n'est confirmée sans le code moteur exact." };
    }

    if (g === "kia_hyu") {
      return isDiesel
        ? { code: "L124", montage: "Cartouche CRDi", note: "Équivalence Mecafilter ELH4398 — vérifier code moteur exact et année." }
        : { code: y >= 2019 ? "L221" : null, montage: y >= 2019 ? "Cartouche T-GDi / récents" : "Référence MISFAT à rechercher via VIN", note: y >= 2019 ? "Équivalence Mecafilter ELH4524 — confirmer code moteur." : "Vérifier référence MISFAT au comptoir avec l'immatriculation ou l'ancien filtre." };
    }

    if (g === "toyota") {
      return { code: "Z713", montage: "Filtre vissé Toyota (selon motorisation)", note: "Équivalence Mecafilter ELH4512 — attention certains moteurs utilisent une cartouche cloche." };
    }

    if (g === "fiat") {
      return isDiesel
        ? { code: "L108", montage: "Cartouche diesel (selon montage)", note: "Vérifier montage exact UFI vs Purflux au comptoir." }
        : { code: "Z438", montage: "Filtre vissé Fiat 1.2 / 1.4 Fire", note: "Équivalence Mecafilter ELH4393 — vérifier code moteur exact." };
    }

    return { code: null, montage: "Référence MISFAT à vérifier selon code moteur / VIN", note: `Aucune référence MISFAT n'est confirmée automatiquement pour ${brand.name} (${disp} ${fuel}).` };
  }

  function getRecommendedFilters(brand, model, year, fuel, engine) {
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const oilCand = resolveMisfatOilCandidate(brand, year, fuel, engine);
    const items = [];
    const notices = [
      {
        type: "warn",
        title: "Règle stricte MISFAT + stock Ris-Orangis non connecté",
        text: "Marque autorisée uniquement : MISFAT. Aucune référence air/carburant/habitacle n'est inventée et le stock temps réel de Ris-Orangis n'est pas connecté : vérifiez toujours la référence exacte via code moteur / VIN au comptoir."
      }
    ];

    if (isEV) {
      items.push({
        id: "misfat-hab-ev",
        subcat: "habitacle",
        subcatLabel: "Filtre d'habitacle",
        brand: "MISFAT",
        title: `Filtre d'habitacle MISFAT (${brand.name} ${model.name} ${year}) — Réf. à vérifier`,
        spec1Label: "Compatibilité",
        spec1Val: "À VÉRIFIER (VIN / dimensions)",
        spec2Label: "Marque imposée",
        spec2Val: "MISFAT uniquement",
        spec3Label: "Note EV",
        spec3Val: "Pas de filtre huile / air moteur / carburant",
        ref: "À vérifier (MISFAT)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "filter-cabin",
        summary: "Sur un véhicule 100% électrique, seul le filtre d'habitacle est périodiquement remplacé. Confirmez la référence exacte MISFAT et le stock à Ris-Orangis."
      });
      return { items, notices };
    }

    // 1. Filtre à huile MISFAT
    items.push({
      id: `misfat-huile-${oilCand.code || "verify"}`,
      subcat: "huile",
      subcatLabel: "Filtre à huile",
      brand: "MISFAT",
      title: oilCand.code
        ? `Filtre à huile MISFAT ${oilCand.code} (${brand.name} ${model.name} ${engine.displacement} ${fuel})`
        : `Filtre à huile MISFAT (${brand.name} ${model.name} ${engine.displacement} ${fuel}) — Réf. à vérifier`,
      spec1Label: "Réf. MISFAT",
      spec1Val: oilCand.code ? `${oilCand.code} (à confirmer VIN)` : "Non confirmée — rechercher par VIN",
      spec2Label: "Montage",
      spec2Val: oilCand.montage,
      spec3Label: "Remplacement",
      spec3Val: "À chaque vidange moteur",
      ref: oilCand.code || "À vérifier",
      price: null,
      compatStatus: "NEEDS_VERIFICATION",
      stockStatus: "NOT_CONFIRMED",
      iconType: "filter-oil",
      summary: oilCand.note
    });

    // 2. Filtre à air MISFAT (pas de code inventé)
    items.push({
      id: "misfat-air-verify",
      subcat: "air",
      subcatLabel: "Filtre à air",
      brand: "MISFAT",
      title: `Filtre à air MISFAT (${brand.name} ${model.name} ${year}) — Réf. à vérifier`,
      spec1Label: "Réf. MISFAT",
      spec1Val: "À rechercher par code moteur / VIN",
      spec2Label: "Contrôle requis",
      spec2Val: "Dimensions L × l × H sur l'ancien filtre",
      spec3Label: "Marque imposée",
      spec3Val: "MISFAT uniquement (aucun substitut)",
      ref: "À vérifier",
      price: null,
      compatStatus: "NEEDS_VERIFICATION",
      stockStatus: "NOT_CONFIRMED",
      iconType: "filter-air",
      summary: "Aucune référence air MISFAT non vérifiée n'est affichée afin d'éviter toute erreur de montage."
    });

    // 3. Filtre à carburant MISFAT (Diesel ou essence ancien uniquement)
    if (fuel === "Diesel" || Number(year) < 2012) {
      items.push({
        id: "misfat-carb-verify",
        subcat: "carburant",
        subcatLabel: "Filtre à carburant",
        brand: "MISFAT",
        title: `Filtre à carburant MISFAT (${brand.name} ${model.name} ${fuel} ${year}) — Réf. à vérifier`,
        spec1Label: "Réf. MISFAT",
        spec1Val: "À rechercher par code moteur / VIN",
        spec2Label: "Point critique",
        spec2Val: fuel === "Diesel" ? "Bol complet vs cartouche + capteur d'eau" : "Vérifier présence filtre externe en ligne",
        spec3Label: "Marque imposée",
        spec3Val: "MISFAT uniquement (aucun substitut)",
        ref: "À vérifier",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "filter-fuel",
        summary: "Plusieurs montages (marque du porte-filtre, présence de réchauffeur ou sonde d'eau) existent sur une même année : confirmez avec le VIN / l'ancien filtre."
      });
    } else {
      notices.push({
        type: "info",
        title: "Filtre à carburant (Essence / Hybride récent)",
        text: "Sur de nombreux modèles essence/hybrides dès 2012+, le filtre est intégré à la pompe dans le réservoir. Vérifiez le plan d'entretien constructeur."
      });
    }

    // 4. Filtre d'habitacle MISFAT (pas de code inventé)
    items.push({
      id: "misfat-hab-verify",
      subcat: "habitacle",
      subcatLabel: "Filtre d'habitacle",
      brand: "MISFAT",
      title: `Filtre d'habitacle MISFAT (${brand.name} ${model.name} ${year}) — Réf. à vérifier`,
      spec1Label: "Réf. MISFAT",
      spec1Val: "À rechercher par VIN / dimensions",
      spec2Label: "Type conseillé",
      spec2Val: "Pollen standard ou charbon actif",
      spec3Label: "Marque imposée",
      spec3Val: "MISFAT uniquement (aucun substitut)",
      ref: "À vérifier",
      price: null,
      compatStatus: "NEEDS_VERIFICATION",
      stockStatus: "NOT_CONFIRMED",
      iconType: "filter-cabin",
      summary: "Vérifiez la référence exacte MISFAT (1 ou 2 éléments selon climatisation) et le stock à Ris-Orangis."
    });

    return { items, notices };
  }

  // =========================================================================
  // CASE 3 : LIQUIDES DE REFROIDISSEMENT — 100% ARECA UNIQUEMENT
  // =========================================================================
  function getRecommendedCoolants(brand, model, year, fuel, engine) {
    const g = brand.group;
    const isEV = fuel === "Électrique" || Boolean(engine.isElectric);
    const notices = [
      {
        type: "warn",
        title: "Marque ARECA uniquement • Stock Ris-Orangis non confirmé",
        text: "Ne mélangez jamais deux technologies de liquide de refroidissement incompatibles. Vérifiez la référence ARECA exacte et sa disponibilité en rayon à Ris-Orangis."
      }
    ];

    let spec = {
      subcat: "oem",
      subcatLabel: "ARECA — À vérifier",
      title: `Liquide de refroidissement ARECA (${brand.name}) — Norme à vérifier`,
      norm: "Norme constructeur à confirmer sur notice",
      chem: "OAT / HOAT selon notice constructeur",
      color: "Vérifier couleur & technologie",
      icon: "coolant-blue",
      summary: "Confirmez la norme exacte dans le manuel constructeur avant de sélectionner le bidon ARECA."
    };

    if (isEV) {
      notices.push({
        type: "warn",
        title: "Circuit thermique Batterie Haute Tension (EV)",
        text: "Un véhicule 100% électrique peut exiger un liquide basse conductivité spécifique. N'utilisez jamais un liquide universel sans confirmation constructeur."
      });
      spec = {
        subcat: "ev",
        subcatLabel: "Spécifique Électrique",
        title: `Liquide de refroidissement EV basse conductivité (${brand.name} ${model.name})`,
        norm: "Norme EV constructeur obligatoire (diélectrique / G12 Evo EV)",
        chem: "Faible conductivité électrique",
        color: "Strictement conforme constructeur",
        icon: "coolant-blue",
        summary: "Vérifiez si une référence ARECA homologuée pour ce circuit batterie HT existe à Ris-Orangis."
      };
    } else if (g === "psa") {
      spec = {
        subcat: "oem",
        subcatLabel: "ARECA • PSA B71 5110",
        title: "Liquide de refroidissement ARECA conforme PSA B71 5110 (Peugeot / Citroën / DS)",
        norm: "PSA B71 5110",
        chem: "Organique (OAT)",
        color: "Vérifier étiquette bidon ARECA",
        icon: "coolant-blue",
        summary: "Exigence habituelle des moteurs thermiques PSA/Stellantis — vérifier la mention exacte PSA B71 5110 sur le bidon ARECA."
      };
    } else if (g === "renault" || g === "nissan") {
      spec = {
        subcat: "oem",
        subcatLabel: "ARECA • Renault Type D",
        title: "Liquide de refroidissement ARECA conforme RENAULT Type D (Glaceol RX)",
        norm: "RENAULT 41-01-001 / Type D",
        chem: "Organique (OAT Type D)",
        color: "Jaune / Vert Fluo (vérifier bidon)",
        icon: "coolant-yellow",
        summary: "Exigence habituelle Renault / Dacia / Nissan — confirmer sur l'emballage ARECA et la notice véhicule."
      };
    } else if (g === "vag") {
      spec = {
        subcat: "oem",
        subcatLabel: "ARECA • VW G12+/G13/G12 Evo",
        title: "Liquide de refroidissement ARECA conforme VW TL 774 (G12+ / G13 / G12 Evo)",
        norm: "VW TL 774-F/G/J/L (selon année)",
        chem: "OAT / Si-OAT",
        color: "Rose / Violet (vérifier bidon)",
        icon: "coolant-pink",
        summary: "Vérifiez la révision exacte (G12+, G12++, G13 ou G12 Evo) inscrite sur le vase d'expansion."
      };
    } else if (g === "bmw" || g === "mb" || g === "volvo") {
      spec = {
        subcat: "oem",
        subcatLabel: "ARECA • G48 / MB 325.0",
        title: `Liquide de refroidissement ARECA (${brand.name} : G48 / MB 325.0 / 325.6 selon année)`,
        norm: "Vérifier norme exacte (ex: BMW GS 94000 / LC-18 / MB 325.0 / 325.6)",
        chem: "HOAT / Si-OAT selon millésime",
        color: "Vérifier vase d'expansion",
        icon: "coolant-blue",
        summary: "Les normes BMW/Mercedes évoluent selon l'année (ex : LC-18 vert sur récents, G48 bleu avant) : vérifiez le manuel constructeur."
      };
    } else if (g === "kia_hyu" || g === "toyota" || g === "japan") {
      spec = {
        subcat: "oem",
        subcatLabel: "ARECA • P-OAT Asiatique",
        title: `Liquide de refroidissement ARECA P-OAT (sans silicates — ${brand.name})`,
        norm: "P-OAT Phosphaté (notice constructeur)",
        chem: "P-OAT sans silicates ni borates",
        color: "Rose / Bleu P-OAT selon marque",
        icon: "coolant-pink",
        summary: "La plupart des moteurs asiatiques (Kia, Hyundai, Toyota, Honda, Mazda) exigent une chimie P-OAT sans silicates."
      };
    }

    return {
      items: [
        {
          id: `areca-cool-${spec.subcat}`,
          subcat: spec.subcat,
          subcatLabel: spec.subcatLabel,
          brand: "ARECA",
          title: spec.title,
          spec1Label: "Norme exigée",
          spec1Val: spec.norm,
          spec2Label: "Technologie",
          spec2Val: spec.chem,
          spec3Label: "Couleur",
          spec3Val: spec.color,
          ref: "À vérifier (ARECA)",
          price: null,
          compatStatus: "NEEDS_VERIFICATION",
          stockStatus: "NOT_CONFIRMED",
          iconType: spec.icon,
          summary: spec.summary
        }
      ],
      notices
    };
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
    const notices = [
      {
        type: "warn",
        title: "Fluides spéciaux (Boîte / Pont / Frein / DA / Hydr.)",
        text: "Chaque organe exige une spécification constructeur exacte. Ne substituez JAMAIS une huile moteur ou une ATF générique à un fluide DSG, ZF, e-CVT, EV, CHF 11S ou LDS. Stock Ris-Orangis non confirmé en temps réel."
      }
    ];

    if (isEV) {
      items.push({
        id: "fluid-ev-reducteur",
        subcat: "boite_auto",
        subcatLabel: "Réducteur EV",
        brand: "Selon OEM",
        title: `Fluide de réducteur / e-axle électrique (${brand.name} ${model.name})`,
        spec1Label: "Catégorie",
        spec1Val: "EV Reduction Gear / e-Axle Fluid",
        spec2Label: "Attention",
        spec2Val: "Non interchangeable avec huile moteur ni ATF standard",
        spec3Label: "Procédure",
        spec3Val: "Vérifier référence OEM constructeur",
        ref: "À vérifier (OEM)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "gear-atf",
        summary: "Confirmez la référence exacte constructeur avant toute intervention sur un réducteur électrique."
      });
    } else {
      items.push({
        id: "fluid-bvm",
        subcat: "boite_manuelle",
        subcatLabel: "Boîte manuelle",
        brand: "Selon OEM",
        title: `Huile de boîte manuelle (${brand.name} ${model.name} ${year})`,
        spec1Label: "Exigence indicative",
        spec1Val: (g === "psa" || g === "renault" || g === "nissan") ? "75W80 API GL-4+ (vérifier code boîte)" : "75W / 75W80 / 75W90 GL-4 selon code boîte",
        spec2Label: "Attention",
        spec2Val: "Vérifier le code boîte (MA, BE, JH3, TL4, MQ250...)",
        spec3Label: "Remplacement",
        spec3Val: "Selon plan d'entretien constructeur",
        ref: "À vérifier (code boîte)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "gear-oil",
        summary: "Une même année peut recevoir plusieurs boîtes manuelles aux normes différentes (ex : GL-4 vs GL-5). Confirmer via code boîte."
      });

      let bvaSpec = "ATF / DCT / CVT — spécification OEM obligatoire selon code boîte";
      if (g === "vag") bvaSpec = "VW G 052 182 / G 052 529 / G 055 529 (DSG) — vérifier code boîte";
      else if (g === "bmw") bvaSpec = "ZF LifeguardFluid 6 / 8 ou DCTF selon code boîte";
      else if (g === "mb") bvaSpec = "MB 236.14 / 236.15 / 236.17 (7G / 9G-Tronic)";
      else if (g === "toyota" && fuel === "Hybride") bvaSpec = "TOYOTA ATF WS (e-CVT HSD)";

      items.push({
        id: "fluid-bva",
        subcat: "boite_auto",
        subcatLabel: "Boîte auto / DCT / CVT",
        brand: "Selon OEM",
        title: `Fluide boîte automatique / robotisée (${brand.name} ${model.name})`,
        spec1Label: "Exigence OEM",
        spec1Val: bvaSpec,
        spec2Label: "Attention",
        spec2Val: "Aucune ATF universelle sans homologation exacte",
        spec3Label: "Contenance",
        spec3Val: "Variable (vidange simple vs complète)",
        ref: "À vérifier (code boîte)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "gear-atf",
        summary: "Le type de boîte (convertisseur, double embrayage sec/humide, CVT, e-CVT) détermine strictement le fluide."
      });
    }

    if (is4x4orRWD && !isEV) {
      items.push({
        id: "fluid-pont",
        subcat: "boite_pont",
        subcatLabel: "Boîte / Pont",
        brand: "Selon OEM",
        title: `Huile de différentiel / boîte de transfert (${brand.name} ${model.name})`,
        spec1Label: "Exigence indicative",
        spec1Val: "API GL-5 (75W90 / 75W140 LS si autobloquant)",
        spec2Label: "Attention",
        spec2Val: "Vérifier présence d'un glissement limité (LS)",
        spec3Label: "Procédure",
        spec3Val: "Confirmer via code pont / transmission",
        ref: "À vérifier (OEM)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "gear-oil",
        summary: "Un pont autobloquant exige impérativement une huile LS (Limited Slip)."
      });
    } else if (!isEV) {
      notices.push({
        type: "info",
        title: "Boîte / Pont (Traction avant)",
        text: "Sur un véhicule traction avant, le différentiel est généralement intégré à la boîte de vitesses."
      });
    }

    const needDot4LV = y >= 2010 || isEV || fuel === "Hybride";
    items.push({
      id: "fluid-frein",
      subcat: "frein",
      subcatLabel: "Liquide de frein",
      brand: "Selon stock",
      title: needDot4LV
        ? "Liquide de frein DOT 4 LV / ISO 4925 Class 6 (vérifier notice véhicule)"
        : "Liquide de frein DOT 4 (vérifier notice véhicule)",
      spec1Label: "Norme indicative",
      spec1Val: needDot4LV ? "DOT 4 LV / Class 6 (ESP / ABS / EV / Hybride)" : "DOT 4 (FMVSS 116)",
      spec2Label: "Remplacement",
      spec2Val: "En général tous les 2 ans",
      spec3Label: "Contrôle",
      spec3Val: "Vérifier inscription sur le bouchon de bocal",
      ref: "À vérifier en rayon",
      price: null,
      compatStatus: "NEEDS_VERIFICATION",
      stockStatus: "NOT_CONFIRMED",
      iconType: "brake-fluid",
      summary: "Lisez toujours la norme gravée sur le bouchon du réservoir de liquide de frein (DOT 3, DOT 4, DOT 4 LV ou DOT 5.1)."
    });

    if (y >= 2011 && model.sizeClass !== "van") {
      notices.push({
        type: "info",
        title: "Direction Assistée",
        text: "La majorité des voitures particulières dès 2011 disposent d'une direction assistée électrique (aucun liquide). Vérifiez la présence éventuelle d'un bocal hydraulique sous le capot."
      });
    } else {
      items.push({
        id: "fluid-da",
        subcat: "direction",
        subcatLabel: "Direction assistée",
        brand: "Selon OEM",
        title: `Fluide de direction assistée (${brand.name} ${model.name} ${year})`,
        spec1Label: "Exigence indicative",
        spec1Val: (g === "vag" || g === "bmw" || g === "mb" || g === "volvo") ? "CHF 11S / norme OEM verte" : "ATF Dexron II/III ou fluide OEM spécifique",
        spec2Label: "Attention",
        spec2Val: "Ne jamais mélanger vert (CHF/LHM), orange (LDS) et rouge (ATF)",
        spec3Label: "Contrôle",
        spec3Val: "Vérifier couleur du bocal et notice",
        ref: "À vérifier (OEM)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "steering-fluid",
        summary: "Confirmez la norme exacte de la pompe de direction assistée avant tout appoint."
      });
    }

    if (brand.id === "citroen" && (model.id === "c5" || model.id === "c6")) {
      items.push({
        id: "fluid-lds",
        subcat: "hydraulique",
        subcatLabel: "Hydraulique LDS",
        brand: "Selon OEM",
        title: "Fluide hydraulique LDS (PSA S71 2710 — Citroën C5 / C6 Hydractive III)",
        spec1Label: "Norme obligatoire",
        spec1Val: "PSA S71 2710 (LDS Orange)",
        spec2Label: "Interdiction",
        spec2Val: "Ne jamais mélanger avec LHM+ vert !",
        spec3Label: "Contrôle",
        spec3Val: "Niveau en position basse selon procédure",
        ref: "À vérifier (LDS)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "hydraulic-fluid",
        summary: "Réservé aux modèles Citroën à suspension Hydractive III (C5 / C6). Ne concerne pas les versions à ressorts métalliques."
      });
    } else if (brand.id === "citroen" && model.id === "xantia") {
      items.push({
        id: "fluid-lhm",
        subcat: "hydraulique",
        subcatLabel: "Hydraulique LHM+",
        brand: "Selon OEM",
        title: "Fluide hydraulique minéral LHM+ (Citroën Xantia)",
        spec1Label: "Norme obligatoire",
        spec1Val: "LHM+ Vert Minéral",
        spec2Label: "Interdiction",
        spec2Val: "Ne jamais mélanger avec LDS orange ni DOT 4 !",
        spec3Label: "Contrôle",
        spec3Val: "Niveau en position haute moteur tournant",
        ref: "À vérifier (LHM+)",
        price: null,
        compatStatus: "NEEDS_VERIFICATION",
        stockStatus: "NOT_CONFIRMED",
        iconType: "hydraulic-fluid",
        summary: "Fluide minéral vert spécifique circuit hydropneumatique Citroën Xantia."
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
