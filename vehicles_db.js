// Base mondiale complète de véhicules (40 marques : Europe, Asie dont Kia/Hyundai/Japon, Amérique)
// Plus de 280 modèles, toutes générations/années (1985–2026), avec normes constructeur, FAP et logique kilométrage vérifiées.

window.CARTER_VEHICLES_DB = (function () {
  // Archétypes moteurs vérifiés (normes OEM, FAP, capacités, viscosités autorisées et conseils par kilométrage)
  const ARCHETYPES = {
    PSA_PURETECH: {
      fuel: "Essence",
      fap: true,
      capacityL: 3.5,
      oemNorm: "Stellantis FPW9.55535/03 / PSA B71 2312",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "0W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Courroie humide PureTech : utilisez strictement 0W30 B71 2312 ou la nouvelle 5W30 RCP Stellantis (FPW9.55535/03).",
        mid: "5W30 RCP (FPW9.55535/03) recommandée par Stellantis pour préserver la courroie et éviter le LSPI.",
        high: "Kilométrage élevé sur PureTech : 5W30 C3 RCP impérative + vidange rapprochée tous les 10 000 km.",
        vhigh: "Fort kilométrage : 5W30 C3 RCP uniquement + contrôle du niveau tous les 2 000 km."
      }
    },
    PSA_BLUEHDI_15: {
      fuel: "Diesel",
      fap: true,
      capacityL: 4.0,
      oemNorm: "Stellantis FPW9.55535/03 / PSA B71 2312",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "1.5 BlueHDi (chaîne 7/8mm) : Stellantis préconise désormais la 5W30 RCP (FPW9.55535/03) pour protéger la chaîne d'arbres à cames.",
        mid: "5W30 C3 RCP compatible FAP vivement recommandée (ou 0W30 B71 2312).",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C3 RCP obligatoire, vidange tous les 15 000 km max.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 haute tenue thermique (jamais de 10W40)."
      }
    },
    PSA_BLUEHDI_16_20: {
      fuel: "Diesel",
      fap: true,
      capacityL: 4.2,
      oemNorm: "PSA B71 2312 / B71 2290 (C2/C3)",
      allowedViscosities: ["0W30", "5W30"],
      recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "BlueHDi récent : 0W30 C2 PSA B71 2312 d'origine pour lubrification rapide à froid et économie de carburant.",
        mid: "0W30 C2 ou 5W30 C2/C3 compatible FAP.",
        high: "Au-delà de 150 000 km avec FAP : la 5W30 C2/C3 renforce la tenue à chaud tout en protégeant le FAP.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 Low SAPS + vidange tous les 12 000 km."
      }
    },
    PSA_HDI_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 3.75,
      oemNorm: "PSA B71 2290 (ACEA C2)",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "HDi avec FAP : huile 5W30 Low SAPS norme PSA B71 2290 obligatoire.",
        mid: "Conservez une 5W30 C2/C3 compatible FAP pour protéger turbo et filtre.",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C2/C3 100% synthèse (vidange tous les 12–15 000 km pour préserver le turbo).",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 compatible FAP impérative (ne jamais passer en 10W40)."
      }
    },
    PSA_HDI_NOFAP: {
      fuel: "Diesel",
      fap: false,
      capacityL: 4.0,
      oemNorm: "PSA B71 2296 / B71 2290",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "Moteur HDi sans FAP : 5W30 pour la réactivité du turbo à froid.",
        mid: "5W30 ou 5W40 100% synthèse.",
        high: "Au-delà de 150 000 km sans FAP : la 5W40 offre un film plus épais à chaud et limite la consommation d'huile.",
        vhigh: "Fort kilométrage (> 220 000 km) sans FAP : 10W40 semi-synthèse ou 5W40 pour stabiliser la pression d'huile."
      }
    },
    PSA_VTI_THP: {
      fuel: "Essence",
      fap: false,
      capacityL: 4.25,
      oemNorm: "PSA B71 2290 / B71 2312",
      allowedViscosities: ["0W30", "5W30", "5W40"],
      recommendedByKm: { low: "0W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "VTi / THP récent : 0W30 ou 5W30 C2/C3 pour les tendeurs de chaîne.",
        mid: "5W30 synthétique C2/C3 recommandée.",
        high: "Les blocs VTi/THP consomment souvent de l'huile après 150 000 km : passez en 5W40 C3/A3/B4.",
        vhigh: "Fort kilométrage : 5W40 100% synthèse vivement conseillée."
      }
    },
    PSA_TU_ESS: {
      fuel: "Essence",
      fap: false,
      capacityL: 3.2,
      oemNorm: "PSA B71 2296 / B71 2300 (A3/B4)",
      allowedViscosities: ["5W40", "10W40", "15W40"],
      recommendedByKm: { low: "5W40", mid: "10W40", high: "10W40", vhigh: "15W40" },
      adviceByKm: {
        low: "Moteur essence classique sans FAP : 5W40 ou 10W40.",
        mid: "10W40 semi-synthèse parfaitement adaptée.",
        high: "Au-delà de 150 000 km : 10W40 idéale pour limiter les suintements.",
        vhigh: "Très fort kilométrage (> 220 000 km) : 10W40 ou 15W40 minérale si consommation d'huile."
      }
    },
    RN_DCI_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 4.8,
      oemNorm: "RENAULT RN0720 (ACEA C4) / RN17",
      allowedViscosities: ["5W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "dCi / Blue dCi avec FAP : 5W30 norme RN0720 (C4) ou RN17 strictement obligatoire.",
        mid: "5W30 C4/C3 RN0720 ou RN17 pour protéger FAP et coussinets de bielles.",
        high: "Au-delà de 150 000 km : restez en 5W30 RN0720/RN17 FAP et vidangez tous les 15 000 km.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C4/C3 FAP uniquement, vidange tous les 10 000 km."
      }
    },
    RN_DCI_NOFAP: {
      fuel: "Diesel",
      fap: false,
      capacityL: 4.5,
      oemNorm: "RENAULT RN0710 (ACEA A3/B4)",
      allowedViscosities: ["5W40", "5W30", "10W40"],
      recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "dCi sans FAP : 5W40 RN0710 idéale pour les coussinets de bielles et le turbo.",
        mid: "Conservez la 5W40 100% synthèse norme RN0710.",
        high: "Au-delà de 150 000 km : 5W40 RN0710 recommandée.",
        vhigh: "Fort kilométrage (> 220 000 km) sans FAP : 5W40 ou 10W40 si consommation d'huile."
      }
    },
    RN_TCE_FAP: {
      fuel: "Essence / Hybride",
      fap: true,
      capacityL: 4.8,
      oemNorm: "RENAULT RN17 (5W30 C3) / RN17 FE",
      allowedViscosities: ["5W30", "0W20"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "TCe / E-Tech récent avec FAP essence : 5W30 RN17 C3 (ou 0W20 sur hybride récent).",
        mid: "5W30 RN17 C3 recommandée pour la chaîne de distribution et le turbo.",
        high: "Au-delà de 150 000 km : 5W30 C3 RN17 + vidange annuelle.",
        vhigh: "Fort kilométrage : 5W30 C3 RN17."
      }
    },
    RN_ESS_NOFAP: {
      fuel: "Essence",
      fap: false,
      capacityL: 4.0,
      oemNorm: "RENAULT RN0710 / RN0700 (A3/B4)",
      allowedViscosities: ["5W40", "5W30", "10W40"],
      recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "Essence Renault/Dacia sans FAP : 5W40 RN0710 100% synthèse.",
        mid: "5W40 RN0710 excellente en ville comme sur autoroute.",
        high: "Après 150 000 km : 5W40 RN0710 pour éviter le bruit de distribution à froid.",
        vhigh: "Fort kilométrage (> 220 000 km) : 10W40 semi-synthèse ou 5W40."
      }
    },
    VAG_TDI_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 4.5,
      oemNorm: "VW 504.00 / 507.00 (ACEA C3)",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Norme VW 507.00 obligatoire (FAP) : 5W30 C3 LongLife (ou 0W30 507.00).",
        mid: "La 5W30 C3 VW 504/507 est la référence idéale pour ce TDI.",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C3 VW 507.00 en passant en vidange tous les 15 000 km.",
        vhigh: "Fort kilométrage (> 220 000 km) avec FAP : restez impérativement en 5W30 C3 VW 507.00."
      }
    },
    VAG_TDI_PD_NOFAP: {
      fuel: "Diesel",
      fap: false,
      capacityL: 4.0,
      oemNorm: "VW 505.01 (Injecteurs-Pompes)",
      allowedViscosities: ["5W40", "5W30"],
      recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "TDI Injecteurs-Pompes sans FAP : 5W40 norme VW 505.01 indispensable pour les cames.",
        mid: "5W40 C3 / VW 505.01 recommandée.",
        high: "Au-delà de 150 000 km : 5W40 VW 505.01 idéale pour ce moteur robuste.",
        vhigh: "Fort kilométrage : conservez la 5W40 VW 505.01."
      }
    },
    VAG_TSI_GPF: {
      fuel: "Essence / Hybride",
      fap: true,
      capacityL: 4.3,
      oemNorm: "VW 508.00 / 509.00 (0W20) ou VW 504.00 (5W30)",
      allowedViscosities: ["0W20", "0W30", "5W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "TSI / TFSI récent avec FAP essence : 0W20 VW 508.00 d'origine.",
        mid: "0W20 VW 508.00 ou 5W30 C3 VW 504.00.",
        high: "Au-delà de 150 000 km : une 5W30 C3 VW 504.00 compense l'usure tout en préservant le GPF.",
        vhigh: "Fort kilométrage : 5W30 C3 VW 504.00."
      }
    },
    VAG_TSI_NOFAP: {
      fuel: "Essence",
      fap: false,
      capacityL: 4.0,
      oemNorm: "VW 504.00 / 502.00",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Essence VAG sans FAP : 5W30 VW 504.00 d'origine.",
        mid: "5W30 VW 504.00 ou 5W40 VW 502.00.",
        high: "Au-delà de 150 000 km : la 5W40 VW 502.00 réduit nettement la consommation d'huile sur TSI.",
        vhigh: "Fort kilométrage : 5W40 100% synthèse (ou 10W40 sur anciens MPI)."
      }
    },
    BMW_DIESEL_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 5.2,
      oemNorm: "BMW Longlife-04 (ACEA C3)",
      allowedViscosities: ["0W30", "5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "BMW / Mini Diesel FAP : 5W30 C3 norme BMW LL-04 recommandée.",
        mid: "5W30 C3 LL-04 pour protéger la chaîne de distribution et le FAP.",
        high: "Au-delà de 150 000 km : une 5W40 C3 (homologuée LL-04 et compatible FAP) protège mieux la chaîne et le turbo à chaud.",
        vhigh: "Fort kilométrage : 5W40 C3 compatible FAP (LL-04)."
      }
    },
    BMW_ESS_RECENT: {
      fuel: "Essence / Hybride",
      fap: true,
      capacityL: 5.0,
      oemNorm: "BMW LL-17 FE+ (0W20) / LL-04 (5W30/5W40 C3)",
      allowedViscosities: ["0W20", "5W30", "5W40"],
      recommendedByKm: { low: "0W20", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Essence BMW/Mini récent : 0W20 LL-17 FE+ ou 5W30 C3 LL-04.",
        mid: "5W30 C3 LL-04 pour un excellent compromis performance/protection.",
        high: "Au-delà de 150 000 km : 5W40 C3 LL-04 pour limiter la conso d'huile.",
        vhigh: "Fort kilométrage : 5W40 C3 LL-04."
      }
    },
    BMW_OLD_NOFAP: {
      fuel: "Essence",
      fap: false,
      capacityL: 5.5,
      oemNorm: "BMW Longlife-01 (ACEA A3/B4)",
      allowedViscosities: ["5W40", "10W40"],
      recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "Moteur BMW atmosphérique sans FAP : 5W40 LL-01.",
        mid: "5W40 A3/B4 100% synthèse recommandée.",
        high: "Au-delà de 150 000 km : 5W40 A3/B4.",
        vhigh: "Fort kilométrage : 5W40 ou 10W40 si consommation d'huile."
      }
    },
    MB_DIESEL_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 5.5,
      oemNorm: "MB 229.51 / 229.52 (ACEA C3)",
      allowedViscosities: ["5W30", "5W40", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Mercedes CDI / d avec FAP : 5W30 C3 norme MB 229.51/229.52.",
        mid: "5W30 C3 compatible FAP recommandée.",
        high: "Au-delà de 150 000 km : 5W30 C3 ou 5W40 C3 norme MB 229.51.",
        vhigh: "Fort kilométrage : 5W40 C3 MB 229.51 compatible FAP."
      }
    },
    MB_ESS_RECENT: {
      fuel: "Essence / Hybride",
      fap: true,
      capacityL: 5.0,
      oemNorm: "MB 229.51 / 229.71 (C3 / C5)",
      allowedViscosities: ["0W20", "5W30", "5W40"],
      recommendedByKm: { low: "0W20", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Mercedes / Smart essence récent : 0W20 MB 229.71 ou 5W30 MB 229.51.",
        mid: "5W30 C3 MB 229.51 recommandée.",
        high: "Au-delà de 150 000 km : 5W40 C3 MB 229.51.",
        vhigh: "Fort kilométrage : 5W40 C3 compatible FAP."
      }
    },
    // ================= ASIATIQUES (KIA, HYUNDAI, TOYOTA, HONDA, MAZDA, NISSAN, SUZUKI, SUBARU, MITSUBISHI, MG, BYD...) =================
    KIA_HYU_ESS_RECENT: {
      fuel: "Essence / Hybride",
      fap: true,
      capacityL: 4.0,
      oemNorm: "API SP / ILSAC GF-6A / ACEA C2-C5",
      allowedViscosities: ["0W20", "5W30", "0W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Kia / Hyundai GDi, T-GDi ou Hybride récent : 0W20 API SP / ILSAC GF-6A (anti-LSPI) recommandée d'origine.",
        mid: "0W20 API SP ou 5W30 C2/C3 synthétique.",
        high: "Au-delà de 150 000 km : passer en 5W30 C2/C3 API SP protège mieux les segments et le turbo tout en respectant le GPF.",
        vhigh: "Fort kilométrage : 5W30 C3 compatible FAP/GPF."
      }
    },
    KIA_HYU_CRDI_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 5.3,
      oemNorm: "ACEA C3 / C2 (FAP CRDi)",
      allowedViscosities: ["5W30", "5W40", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Moteur Kia / Hyundai CRDi avec FAP : 5W30 ACEA C3/C2 Low SAPS obligatoire.",
        mid: "5W30 C3 compatible FAP recommandée pour la chaîne et le turbo.",
        high: "Au-delà de 150 000 km : 5W30 C3 ou 5W40 C3 compatible FAP.",
        vhigh: "Fort kilométrage (> 220 000 km) : 5W40 C3 compatible FAP pour maintenir une pression d'huile optimale."
      }
    },
    KIA_HYU_ESS_OLD: {
      fuel: "Essence",
      fap: false,
      capacityL: 3.6,
      oemNorm: "ACEA A5/B5 / A3/B4 / API SP",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "Kia / Hyundai essence atmosphérique (MPI) sans FAP : 5W30 A5/B5 ou C2.",
        mid: "5W30 ou 5W40 synthétique.",
        high: "Au-delà de 150 000 km sans FAP : 5W40 100% synthèse idéale.",
        vhigh: "Fort kilométrage (> 220 000 km) : 10W40 semi-synthèse ou 5W40."
      }
    },
    TOYOTA_HYBRID: {
      fuel: "Hybride Essence",
      fap: false,
      capacityL: 4.2,
      oemNorm: "API SP / ILSAC GF-6A (0W20)",
      allowedViscosities: ["0W20", "5W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Hybride Toyota / Lexus HSD : 0W20 API SP indispensable pour les redémarrages thermiques fréquents.",
        mid: "Conservez la 0W20 API SP pour la sobriété et la distribution VVT-i.",
        high: "Au-delà de 150 000 km : la 5W30 C2/API SP réduit une éventuelle consommation d'huile sur autoroute.",
        vhigh: "Fort kilométrage (> 220 000 km) : 5W30 synthétique C2/C3."
      }
    },
    TOYOTA_D4D_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 5.5,
      oemNorm: "ACEA C2 (Toyota D-4D FAP)",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Toyota / Lexus D-4D avec FAP : 5W30 ACEA C2 Low SAPS recommandée.",
        mid: "5W30 C2/C3 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP + vidange tous les 15 000 km.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 haute tenue thermique."
      }
    },
    JAPAN_ESS_MODERN: {
      fuel: "Essence / Hybride",
      fap: false,
      capacityL: 4.0,
      oemNorm: "API SP / ILSAC GF-6A / ACEA A5/B5",
      allowedViscosities: ["0W20", "5W30", "5W40"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Moteur asiatique récent (Honda, Mazda, Suzuki, Nissan, Subaru, Mitsubishi, MG, BYD) : 0W20 API SP / ILSAC GF-6A.",
        mid: "0W20 ou 5W30 synthétique API SP.",
        high: "Au-delà de 150 000 km : passez en 5W30 pour renforcer la protection à chaud.",
        vhigh: "Fort kilométrage (> 220 000 km) sans FAP : 5W40 (ou 5W30 si hybride)."
      }
    },
    JAPAN_DIESEL_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 5.0,
      oemNorm: "ACEA C3 / C2 / C4 (FAP)",
      allowedViscosities: ["5W30", "0W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Diesel asiatique avec FAP (Skyactiv-D, i-DTEC, DI-D, dCi, Boxer D) : 5W30 C3/C2 Low SAPS.",
        mid: "5W30 C3 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP (vidange tous les 12–15 000 km).",
        vhigh: "Fort kilométrage avec FAP : 5W40 C3 compatible FAP ou 5W30 C3."
      }
    },
    FORD_ECOBOOST: {
      fuel: "Essence / Hybride",
      fap: true,
      capacityL: 4.1,
      oemNorm: "Ford WSS-M2C948-B / API SP",
      allowedViscosities: ["0W20", "5W30"],
      recommendedByKm: { low: "0W20", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "EcoBoost : fluide haute performance basse viscosité + vidange stricte tous les 15 000 km.",
        mid: "5W30 synthétique API SP / A5/B5 ou C2.",
        high: "Au-delà de 150 000 km : 5W30 synthétique + vidange tous les 10 000 km.",
        vhigh: "Fort kilométrage : 5W30 synthétique haute propreté."
      }
    },
    FORD_DIESEL_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 4.5,
      oemNorm: "Ford WSS-M2C950-A / WSS-M2C913-D (C2/A5)",
      allowedViscosities: ["0W30", "5W30"],
      recommendedByKm: { low: "0W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Ford TDCi / EcoBlue FAP : 0W30 C2 norme WSS-M2C950-A ou 5W30.",
        mid: "5W30 C2/A5 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C2/C3 compatible FAP.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 compatible FAP."
      }
    },
    FIAT_MULTIJET_FAP: {
      fuel: "Diesel",
      fap: true,
      capacityL: 4.2,
      oemNorm: "FIAT 9.55535-S1 / S2 (ACEA C2/C3)",
      allowedViscosities: ["0W30", "5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "MultiJet / JTDm avec FAP : 5W30 C2 norme Fiat S1 (ou 0W30 C2 Euro 6).",
        mid: "5W30 C2/C3 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C3 ou 5W40 C3 norme S2 compatible FAP.",
        vhigh: "Fort kilométrage : 5W40 C3 compatible FAP."
      }
    },
    FIAT_ESS_NOFAP: {
      fuel: "Essence",
      fap: false,
      capacityL: 3.0,
      oemNorm: "FIAT 9.55535-S2 (5W40 C3)",
      allowedViscosities: ["5W40", "5W30", "10W40"],
      recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "Fiat / Alfa / Jeep essence Fire ou T-Jet : 5W40 C3 norme Fiat S2.",
        mid: "5W40 100% synthèse recommandée.",
        high: "Au-delà de 150 000 km : 5W40 C3 ou A3/B4.",
        vhigh: "Fort kilométrage sans FAP : 10W40 semi-synthèse ou 5W40."
      }
    },
    OPEL_GM_DEXOS: {
      fuel: "Essence / Diesel",
      fap: true,
      capacityL: 4.5,
      oemNorm: "GM Dexos 2 (ACEA C3)",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Opel / Chevrolet : 5W30 C3 norme GM Dexos 2.",
        mid: "5W30 C3 Dexos 2 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W40 C3 Dexos 2 compatible FAP protège davantage la chaîne.",
        vhigh: "Fort kilométrage : 5W40 C3 Dexos 2."
      }
    },
    VOLVO_JLR_RECENT: {
      fuel: "Essence / Diesel / Hybride",
      fap: true,
      capacityL: 5.5,
      oemNorm: "ACEA C5 (0W20) / ACEA C3 (5W30)",
      allowedViscosities: ["0W20", "0W30", "5W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Volvo / Land Rover / Jaguar récent : 0W20 C5 (ou 0W30 C2/C3) d'origine.",
        mid: "0W20 C5 ou 5W30 C3 selon sollicitation.",
        high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP recommandée.",
        vhigh: "Fort kilométrage : 5W30 C3 compatible FAP."
      }
    },
    US_ESS_V6_V8: {
      fuel: "Essence / GPL",
      fap: false,
      capacityL: 5.7,
      oemNorm: "API SP / ILSAC GF-6A / ACEA A3/B4",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "10W40" },
      adviceByKm: {
        low: "Moteur essence américain (4 cyl, V6, V8) : 5W30 API SP.",
        mid: "5W30 ou 5W40 100% synthèse.",
        high: "Au-delà de 150 000 km sans FAP : 5W40 pour maintenir la pression d'huile à chaud.",
        vhigh: "Fort kilométrage : 10W40 ou 5W40."
      }
    },
    CLASSIC_NOFAP: {
      fuel: "Essence / Diesel",
      fap: false,
      capacityL: 4.2,
      oemNorm: "ACEA A3/B4 / A3/B3 (Anciennes générations)",
      allowedViscosities: ["5W40", "10W40", "15W40"],
      recommendedByKm: { low: "5W40", mid: "10W40", high: "10W40", vhigh: "15W40" },
      adviceByKm: {
        low: "Véhicule ancienne génération sans FAP : 5W40 synthèse ou 10W40 semi-synthèse.",
        mid: "10W40 semi-synthèse idéale.",
        high: "Au-delà de 150 000 km : 10W40 pour limiter les suintements.",
        vhigh: "Très fort kilométrage (> 220 000 km) : 15W40 minérale ou 10W40."
      }
    }
  };

  function makeEngine(id, label, dateLabel, archKey, overrides) {
    const base = ARCHETYPES[archKey];
    return Object.assign({ id, label, dateLabel }, base, overrides || {});
  }

  function buildModels(brandId, specs) {
    return specs.map((s) => {
      const [id, name, years, enginesSpec] = s;
      return {
        id: `${brandId}-${id}`,
        name,
        years,
        engines: enginesSpec.map((e, idx) =>
          makeEngine(`${brandId}-${id}-e${idx}`, e[0], e[1], e[2], e[3])
        )
      };
    });
  }

  // 40 MARQUES MONDIALES (France, Asie, Allemagne, Reste de l'Europe, Amérique)
  const BRANDS = [
    // ==================== FRANCE ====================
    {
      id: "renault",
      name: "RENAULT",
      region: "france",
      country: "France",
      accent: "#d9a300",
      models: buildModels("renault", [
        ["clio-5", "Clio V", "2019 – 2026", [
          ["1.0 TCe 90/100CV Essence / GPL", "15/06/2021", "RN_TCE_FAP", { capacityL: 4.1 }],
          ["1.6 E-Tech Hybride 145CV", "10/03/2022", "RN_TCE_FAP", { capacityL: 4.3, recommendedByKm: { low: "0W20", mid: "5W30", high: "5W30", vhigh: "5W30" } }],
          ["1.5 Blue dCi 85/100/115CV Diesel", "20/09/2020", "RN_DCI_FAP", { capacityL: 5.5 }]
        ]],
        ["clio-4", "Clio IV", "2012 – 2020", [
          ["1.5 dCi 75/90/110CV Diesel", "17/05/2015", "RN_DCI_FAP", { capacityL: 4.8 }],
          ["0.9 TCe 90CV Essence", "08/09/2016", "RN_ESS_NOFAP", { capacityL: 4.1 }],
          ["1.2 16V 75CV / 1.2 TCe 120CV Essence", "12/04/2014", "RN_ESS_NOFAP", { capacityL: 4.0 }]
        ]],
        ["clio-3", "Clio III", "2005 – 2014", [
          ["1.5 dCi 70/85CV Diesel (Sans FAP)", "14/03/2008", "RN_DCI_NOFAP"],
          ["1.5 dCi 90/105CV Diesel (Avec FAP)", "10/11/2010", "RN_DCI_FAP"],
          ["1.2 16V / 1.4 / 1.6 Essence", "25/09/2007", "RN_ESS_NOFAP"]
        ]],
        ["clio-1-2", "Clio I & II", "1990 – 2008", [
          ["1.2 / 1.4 / 1.6 Essence", "15/05/2002", "CLASSIC_NOFAP"],
          ["1.5 dCi / 1.9 dTi / 1.9 D Diesel", "20/06/2003", "RN_DCI_NOFAP"]
        ]],
        ["captur", "Captur I & II", "2013 – 2026", [
          ["1.0 / 1.3 TCe & E-Tech Hybride", "11/04/2021", "RN_TCE_FAP"],
          ["0.9 TCe / 1.2 TCe Essence", "14/06/2016", "RN_ESS_NOFAP"],
          ["1.5 dCi / Blue dCi 90/95/115CV Diesel", "22/08/2017", "RN_DCI_FAP"]
        ]],
        ["megane-4", "Mégane IV", "2016 – 2024", [
          ["1.3 TCe 115/140/160CV Essence", "21/01/2020", "RN_TCE_FAP", { capacityL: 5.4 }],
          ["1.5 dCi / Blue dCi 110/115CV Diesel", "14/05/2018", "RN_DCI_FAP"],
          ["1.6 / 1.7 Blue dCi 130/150CV Diesel", "10/09/2019", "RN_DCI_FAP", { capacityL: 6.2 }]
        ]],
        ["megane-1-2-3", "Mégane I, II & III", "1995 – 2016", [
          ["1.5 / 1.9 / 2.0 dCi (Avec FAP)", "18/04/2012", "RN_DCI_FAP"],
          ["1.5 / 1.9 dCi (Sans FAP)", "12/07/2007", "RN_DCI_NOFAP"],
          ["1.4 / 1.6 16V / 1.4 TCe Essence", "05/03/2009", "RN_ESS_NOFAP"]
        ]],
        ["scenic", "Scénic I, II, III & IV", "1996 – 2023", [
          ["1.5 / 1.6 / 1.7 dCi FAP Diesel", "19/06/2017", "RN_DCI_FAP"],
          ["1.5 / 1.9 dCi Sans FAP Diesel", "10/05/2006", "RN_DCI_NOFAP"],
          ["1.2 / 1.3 TCe & 1.6 Essence", "22/04/2018", "RN_TCE_FAP"]
        ]],
        ["twingo", "Twingo I, II & III", "1993 – 2024", [
          ["1.0 SCe / 0.9 TCe Essence", "14/05/2017", "RN_ESS_NOFAP", { capacityL: 3.5 }],
          ["1.2 8V / 16V Essence (Twingo I & II)", "12/09/2008", "CLASSIC_NOFAP", { capacityL: 3.8 }],
          ["1.5 dCi Diesel (Twingo II)", "03/04/2010", "RN_DCI_FAP", { capacityL: 4.4 }]
        ]],
        ["austral-arkana-kadjar", "Arkana / Austral / Kadjar / Koleos", "2015 – 2026", [
          ["1.3 TCe / 1.6 E-Tech Hybride", "15/05/2023", "RN_TCE_FAP"],
          ["1.5 / 1.6 / 1.7 / 2.0 dCi FAP Diesel", "12/07/2018", "RN_DCI_FAP"]
        ]],
        ["laguna-talisman-espace", "Laguna / Talisman / Espace", "1994 – 2026", [
          ["1.5 / 1.6 / 2.0 dCi FAP Diesel", "14/10/2016", "RN_DCI_FAP", { capacityL: 6.0 }],
          ["1.3 / 1.6 / 1.8 TCe Essence", "08/02/2019", "RN_TCE_FAP"],
          ["1.9 / 2.2 dCi & Essence (Anciens)", "12/06/2005", "RN_DCI_NOFAP"]
        ]],
        ["kangoo-trafic-master", "Kangoo / Trafic / Master", "1997 – 2026", [
          ["1.5 / 1.6 / 2.0 / 2.3 dCi FAP Diesel", "11/06/2019", "RN_DCI_FAP", { capacityL: 6.5 }],
          ["1.5 / 1.9 dCi Sans FAP Diesel", "15/03/2007", "RN_DCI_NOFAP"],
          ["1.3 TCe / 1.2 TCe Essence", "10/04/2021", "RN_TCE_FAP"]
        ]]
      ])
    },
    {
      id: "peugeot",
      name: "PEUGEOT",
      region: "france",
      country: "France",
      accent: "#1f2e6b",
      models: buildModels("peugeot", [
        ["208", "208 I & II", "2012 – 2026", [
          ["1.2 PureTech 75/82/100/110/130CV Essence", "12/04/2019", "PSA_PURETECH"],
          ["1.5 BlueHDi 100CV Diesel", "18/07/2021", "PSA_BLUEHDI_15"],
          ["1.4 / 1.6 HDi / BlueHDi 68/75/100CV Diesel", "20/11/2016", "PSA_BLUEHDI_16_20"]
        ]],
        ["2008", "2008 I & II", "2013 – 2026", [
          ["1.2 PureTech 100/110/130CV Essence", "15/09/2020", "PSA_PURETECH"],
          ["1.5 BlueHDi 110/130CV Diesel", "10/06/2021", "PSA_BLUEHDI_15"],
          ["1.6 HDi / BlueHDi 92/100/120CV Diesel", "14/04/2016", "PSA_BLUEHDI_16_20"]
        ]],
        ["308", "308 I, II & III", "2007 – 2026", [
          ["1.2 PureTech 110/130CV Essence", "22/05/2020", "PSA_PURETECH"],
          ["1.5 BlueHDi 130CV Diesel", "14/08/2021", "PSA_BLUEHDI_15"],
          ["1.6 / 2.0 HDi & BlueHDi FAP Diesel", "05/03/2016", "PSA_BLUEHDI_16_20", { capacityL: 5.0 }],
          ["1.6 VTi / THP Essence", "12/06/2011", "PSA_VTI_THP"]
        ]],
        ["3008-5008", "3008 & 5008 (I, II & III)", "2009 – 2026", [
          ["1.2 PureTech 130/136CV Hybrid/Essence", "15/06/2021", "PSA_PURETECH"],
          ["1.5 BlueHDi 130CV Diesel", "18/10/2020", "PSA_BLUEHDI_15"],
          ["1.6 / 2.0 HDi & BlueHDi FAP Diesel", "09/05/2017", "PSA_BLUEHDI_16_20", { capacityL: 5.5 }],
          ["1.6 THP / Hybrid 180/225CV Essence", "11/03/2021", "PSA_VTI_THP", { fap: true, recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" } }]
        ]],
        ["partner-rifter", "PARTNER Tepee / Rifter", "1996 – 2026", [
          ["1.6 HDi 90 92CV Diesel (FAP)", "04/07/2011", "PSA_HDI_FAP"],
          ["1.6 HDi 75/90CV Diesel (Sans FAP)", "15/09/2008", "PSA_HDI_NOFAP"],
          ["1.5 BlueHDi 100/130CV Diesel", "12/05/2020", "PSA_BLUEHDI_15"],
          ["1.2 PureTech 110CV Essence", "08/06/2019", "PSA_PURETECH"]
        ]],
        ["206-207", "206 / 206+ & 207", "1998 – 2014", [
          ["1.1 / 1.4 / 1.6 Essence (TU)", "18/06/2004", "PSA_TU_ESS"],
          ["1.4 / 1.6 VTi Essence (207)", "11/05/2009", "PSA_VTI_THP"],
          ["1.4 / 1.6 / 2.0 HDi Sans FAP Diesel", "09/10/2005", "PSA_HDI_NOFAP"],
          ["1.6 HDi 90/110CV FAP Diesel", "14/04/2010", "PSA_HDI_FAP"]
        ]],
        ["306-307-406-407", "306 / 307 / 406 / 407", "1993 – 2011", [
          ["1.6 / 2.0 HDi Sans FAP Diesel", "14/06/2004", "PSA_HDI_NOFAP"],
          ["1.6 / 2.0 HDi FAP Diesel", "12/05/2008", "PSA_HDI_FAP"],
          ["1.4 / 1.6 / 1.8 / 2.0 Essence", "10/03/2003", "PSA_TU_ESS"]
        ]],
        ["508-408", "408 & 508 (I & II)", "2010 – 2026", [
          ["1.5 BlueHDi 130CV Diesel", "14/06/2020", "PSA_BLUEHDI_15"],
          ["1.6 / 2.0 HDi & BlueHDi FAP Diesel", "10/09/2015", "PSA_BLUEHDI_16_20", { capacityL: 5.5 }],
          ["1.2 PureTech / 1.6 Hybrid Essence", "19/04/2023", "PSA_PURETECH"]
        ]],
        ["106-107-108", "106 / 107 / 108", "1991 – 2022", [
          ["1.0 VTi 68/72CV Essence (Moteur Toyota)", "15/06/2016", "TOYOTA_HYBRID", { fuel: "Essence", capacityL: 3.1 }],
          ["1.2 PureTech 82CV Essence (108)", "10/04/2016", "PSA_PURETECH"],
          ["1.0 / 1.1 / 1.4 Essence (106)", "12/05/1999", "CLASSIC_NOFAP"]
        ]],
        ["expert-boxer", "Expert / Traveller / Boxer", "1995 – 2026", [
          ["1.5 / 2.0 / 2.2 BlueHDi FAP Diesel", "10/06/2020", "PSA_BLUEHDI_16_20", { capacityL: 6.2 }],
          ["1.6 / 2.0 HDi Sans FAP Diesel", "14/04/2007", "PSA_HDI_NOFAP", { capacityL: 5.2 }]
        ]]
      ])
    },
    {
      id: "citroen",
      name: "CITROËN",
      region: "france",
      country: "France",
      accent: "#b51822",
      models: buildModels("citroen", [
        ["c3-picasso", "C3 Picasso", "2009 – 2017", [
          ["1.6 HDi 90CV Diesel (Sans FAP)", "03/09/2009", "PSA_HDI_NOFAP", { capacityL: 3.75 }],
          ["1.6 HDi / BlueHDi 92/100/110CV FAP Diesel", "14/05/2012", "PSA_HDI_FAP"],
          ["1.4 / 1.6 VTi 95/120CV Essence", "22/03/2010", "PSA_VTI_THP"]
        ]],
        ["c3", "C3 (I, II, III & IV)", "2002 – 2026", [
          ["1.2 PureTech 68/82/100/110CV Essence", "18/06/2019", "PSA_PURETECH"],
          ["1.5 BlueHDi 100CV Diesel", "11/10/2020", "PSA_BLUEHDI_15"],
          ["1.4 / 1.6 HDi FAP Diesel", "14/05/2013", "PSA_HDI_FAP"],
          ["1.1 / 1.4 Essence & 1.4 HDi Sans FAP (C3 I)", "10/06/2005", "PSA_TU_ESS"]
        ]],
        ["c3-aircross", "C3 Aircross", "2017 – 2026", [
          ["1.2 PureTech 100/110/130CV Essence", "12/05/2021", "PSA_PURETECH"],
          ["1.5 BlueHDi 100/110/120CV Diesel", "14/08/2020", "PSA_BLUEHDI_15"]
        ]],
        ["c4-c4cactus", "C4 (I, II, III) & C4 Cactus", "2004 – 2026", [
          ["1.2 PureTech 100/110/130CV Essence", "15/06/2021", "PSA_PURETECH"],
          ["1.5 BlueHDi 110/130CV Diesel", "11/09/2021", "PSA_BLUEHDI_15"],
          ["1.6 HDi / e-HDi / BlueHDi FAP Diesel", "07/04/2013", "PSA_HDI_FAP"],
          ["1.6 HDi Sans FAP & 1.6 Essence (C4 I)", "14/05/2007", "PSA_HDI_NOFAP"]
        ]],
        ["c4-picasso-spacetourer", "C4 Picasso / Grand Picasso / SpaceTourer", "2006 – 2022", [
          ["1.6 / 2.0 HDi & BlueHDi FAP Diesel", "18/06/2015", "PSA_BLUEHDI_16_20"],
          ["1.5 BlueHDi 130CV Diesel", "12/04/2019", "PSA_BLUEHDI_15"],
          ["1.2 PureTech 130CV Essence", "10/03/2017", "PSA_PURETECH"]
        ]],
        ["c5-aircross-c5", "C5 / C5 Aircross / C5 X", "2001 – 2026", [
          ["1.2 PureTech / Hybrid 136/225CV", "14/06/2022", "PSA_PURETECH"],
          ["1.5 BlueHDi 130CV Diesel", "11/05/2020", "PSA_BLUEHDI_15"],
          ["2.0 HDi / BlueHDi 140/160/180CV FAP Diesel", "15/04/2015", "PSA_BLUEHDI_16_20", { capacityL: 5.5 }]
        ]],
        ["berlingo-jumpy-jumper", "Berlingo / Jumpy / Jumper", "1996 – 2026", [
          ["1.5 / 2.0 BlueHDi FAP Diesel", "10/07/2020", "PSA_BLUEHDI_15"],
          ["1.6 HDi FAP Diesel", "12/04/2013", "PSA_HDI_FAP"],
          ["1.6 / 2.0 HDi Sans FAP Diesel", "15/05/2006", "PSA_HDI_NOFAP"],
          ["1.2 PureTech 110CV Essence", "09/03/2020", "PSA_PURETECH"]
        ]],
        ["c1-saxo-xsara", "C1 / Saxo / Xsara / Xsara Picasso", "1996 – 2022", [
          ["1.0 VTi 68/72CV Essence (C1)", "15/05/2016", "TOYOTA_HYBRID", { fuel: "Essence", capacityL: 3.1 }],
          ["1.6 / 2.0 HDi Sans FAP (Xsara Picasso)", "12/04/2004", "PSA_HDI_NOFAP"],
          ["1.1 / 1.4 / 1.6 / 1.8 Essence (Saxo/Xsara)", "18/06/2001", "PSA_TU_ESS"]
        ]]
      ])
    },
    {
      id: "ds",
      name: "DS AUTOMOBILES",
      region: "france",
      country: "France",
      accent: "#3d322c",
      models: buildModels("ds", [
        ["ds3", "DS 3 & DS 3 Crossback", "2010 – 2026", [
          ["1.2 PureTech 82/100/110/130CV Essence", "14/06/2019", "PSA_PURETECH"],
          ["1.5 BlueHDi 100/130CV Diesel", "11/09/2020", "PSA_BLUEHDI_15"],
          ["1.6 HDi / e-HDi / BlueHDi FAP Diesel", "10/04/2014", "PSA_HDI_FAP"],
          ["1.6 VTi / THP Essence", "12/05/2012", "PSA_VTI_THP"]
        ]],
        ["ds4-ds5", "DS 4 & DS 5", "2011 – 2026", [
          ["1.2 PureTech 130CV / Hybrid", "15/06/2022", "PSA_PURETECH"],
          ["1.5 / 1.6 / 2.0 BlueHDi FAP Diesel", "12/05/2018", "PSA_BLUEHDI_16_20"]
        ]],
        ["ds7-ds9", "DS 7 Crossback & DS 9", "2018 – 2026", [
          ["1.5 BlueHDi 130CV Diesel", "18/04/2020", "PSA_BLUEHDI_15"],
          ["2.0 BlueHDi 180CV Diesel", "10/09/2019", "PSA_BLUEHDI_16_20", { capacityL: 6.1 }],
          ["1.6 PureTech / E-Tense Hybride 225/300CV", "14/05/2022", "PSA_VTI_THP", { fap: true, recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" } }]
        ]]
      ])
    },
    {
      id: "dacia",
      name: "DACIA",
      region: "france",
      country: "Roumanie / Renault",
      accent: "#4e6151",
      models: buildModels("dacia", [
        ["sandero", "Sandero I, II & III (Stepway)", "2008 – 2026", [
          ["1.0 TCe 90/100CV ECO-G (GPL/Essence)", "15/06/2022", "RN_TCE_FAP", { capacityL: 4.1 }],
          ["1.0 SCe / 0.9 TCe / 1.2 16V Essence", "14/02/2018", "RN_ESS_NOFAP", { capacityL: 3.5 }],
          ["1.5 dCi / Blue dCi 75/90/95CV FAP Diesel", "27/06/2016", "RN_DCI_FAP"]
        ]],
        ["duster", "Duster I, II & III", "2010 – 2026", [
          ["1.5 dCi / Blue dCi 90/110/115CV FAP Diesel", "05/11/2019", "RN_DCI_FAP", { capacityL: 5.5 }],
          ["1.0 ECO-G / 1.2 / 1.3 TCe / Hybrid 140", "14/05/2023", "RN_TCE_FAP"],
          ["1.6 16V / 1.6 SCe Essence", "12/06/2014", "RN_ESS_NOFAP"]
        ]],
        ["jogger-lodgy-dokker-logan", "Jogger / Logan / Lodgy / Dokker", "2004 – 2026", [
          ["1.0 TCe / ECO-G / Hybrid 140", "10/06/2023", "RN_TCE_FAP"],
          ["1.5 dCi / Blue dCi FAP Diesel", "14/04/2016", "RN_DCI_FAP"],
          ["1.4 / 1.6 MPI / SCe Essence", "12/05/2010", "RN_ESS_NOFAP"]
        ]]
      ])
    },

    // ==================== ASIE (CORÉE, JAPON, CHINE) ====================
    {
      id: "kia",
      name: "KIA",
      region: "asia",
      country: "Corée du Sud",
      accent: "#bb162b",
      models: buildModels("kia", [
        ["sportage", "Sportage (II, III, IV & V)", "2004 – 2026", [
          ["1.6 T-GDi / Hybride / PHEV 150-265CV", "15/06/2023", "KIA_HYU_ESS_RECENT", { capacityL: 4.5 }],
          ["1.6 / 1.7 / 2.0 CRDi FAP Diesel", "14/05/2018", "KIA_HYU_CRDI_FAP", { capacityL: 5.3 }],
          ["1.6 GDi 132CV Essence", "10/04/2015", "KIA_HYU_ESS_OLD", { capacityL: 3.6 }]
        ]],
        ["picanto", "Picanto (I, II & III)", "2004 – 2026", [
          ["1.0 / 1.2 DPi / T-GDi Essence (2017–2026)", "12/05/2021", "KIA_HYU_ESS_RECENT", { capacityL: 3.1 }],
          ["1.0 / 1.1 / 1.2 Essence MPI (2004–2017)", "18/04/2012", "KIA_HYU_ESS_OLD", { capacityL: 3.0 }]
        ]],
        ["rio", "Rio (II, III & IV)", "2005 – 2024", [
          ["1.0 T-GDi 100/120CV / 1.2 DPi Essence", "14/06/2020", "KIA_HYU_ESS_RECENT", { capacityL: 3.6 }],
          ["1.2 / 1.4 Essence MPI", "12/03/2014", "KIA_HYU_ESS_OLD", { capacityL: 3.5 }],
          ["1.1 / 1.4 CRDi FAP Diesel", "10/09/2015", "KIA_HYU_CRDI_FAP", { capacityL: 4.8 }]
        ]],
        ["ceed-xceed", "Ceed / ProCeed / XCeed", "2007 – 2026", [
          ["1.0 / 1.5 T-GDi & 1.6 PHEV", "11/05/2022", "KIA_HYU_ESS_RECENT", { capacityL: 4.2 }],
          ["1.6 CRDi 115/136CV FAP Diesel", "15/04/2018", "KIA_HYU_CRDI_FAP", { capacityL: 5.3 }],
          ["1.4 / 1.6 Essence (Ceed I & II)", "14/06/2012", "KIA_HYU_ESS_OLD"]
        ]],
        ["niro-stonic", "Niro (Hybride/PHEV) & Stonic", "2016 – 2026", [
          ["1.6 GDi Hybride / PHEV 141CV (Niro)", "18/06/2021", "KIA_HYU_ESS_RECENT", { capacityL: 3.8 }],
          ["1.0 T-GDi 100/120CV / 1.2 Essence (Stonic)", "12/04/2020", "KIA_HYU_ESS_RECENT", { capacityL: 3.6 }],
          ["1.6 CRDi FAP Diesel (Stonic)", "10/09/2019", "KIA_HYU_CRDI_FAP"]
        ]],
        ["sorento-soul-carens-venga", "Sorento / Soul / Carens / Venga / Stinger", "2002 – 2026", [
          ["1.6 T-GDi Hybride / PHEV (Sorento IV)", "14/05/2022", "KIA_HYU_ESS_RECENT", { capacityL: 4.8 }],
          ["1.6 / 1.7 / 2.2 CRDi FAP Diesel", "12/06/2016", "KIA_HYU_CRDI_FAP", { capacityL: 6.3 }],
          ["1.6 GDi / 2.0 / 3.3 V6 Essence", "10/04/2018", "KIA_HYU_ESS_OLD", { capacityL: 4.5 }]
        ]]
      ])
    },
    {
      id: "hyundai",
      name: "HYUNDAI",
      region: "asia",
      country: "Corée du Sud",
      accent: "#002c5f",
      models: buildModels("hyundai", [
        ["tucson-ix35", "Tucson (I–IV) & ix35", "2004 – 2026", [
          ["1.6 T-GDi / Hybride / PHEV 150-265CV", "14/05/2022", "KIA_HYU_ESS_RECENT", { capacityL: 4.8 }],
          ["1.6 / 1.7 / 2.0 CRDi FAP Diesel", "18/06/2017", "KIA_HYU_CRDI_FAP", { capacityL: 5.3 }],
          ["1.6 GDi / 2.0 Essence", "10/04/2014", "KIA_HYU_ESS_OLD"]
        ]],
        ["i10-i20-bayon", "i10 / i20 / Bayon", "2007 – 2026", [
          ["1.0 T-GDi / 1.2 DPi Essence (2018–2026)", "12/06/2021", "KIA_HYU_ESS_RECENT", { capacityL: 3.4 }],
          ["1.1 / 1.2 / 1.4 Essence MPI (2007–2018)", "15/04/2013", "KIA_HYU_ESS_OLD", { capacityL: 3.3 }],
          ["1.1 / 1.4 CRDi FAP Diesel", "10/09/2015", "KIA_HYU_CRDI_FAP"]
        ]],
        ["i30-i40-ioniq", "i30 / i40 / Ioniq Hybride", "2007 – 2026", [
          ["1.6 GDi Hybride / PHEV (Ioniq)", "14/06/2020", "KIA_HYU_ESS_RECENT", { capacityL: 3.8 }],
          ["1.0 / 1.4 / 1.5 T-GDi Essence (i30)", "10/05/2021", "KIA_HYU_ESS_RECENT"],
          ["1.6 / 1.7 CRDi FAP Diesel", "12/03/2016", "KIA_HYU_CRDI_FAP"]
        ]],
        ["kona-santafe", "Kona & Santa Fe", "2001 – 2026", [
          ["1.6 GDi Hybride / 1.0 T-GDi (Kona)", "15/06/2022", "KIA_HYU_ESS_RECENT", { capacityL: 3.8 }],
          ["1.6 / 2.0 / 2.2 CRDi FAP Diesel", "14/04/2019", "KIA_HYU_CRDI_FAP", { capacityL: 6.3 }]
        ]]
      ])
    },
    {
      id: "toyota",
      name: "TOYOTA",
      region: "asia",
      country: "Japon",
      accent: "#cc0000",
      models: buildModels("toyota", [
        ["yaris-yariscross", "Yaris (I–IV) & Yaris Cross", "1999 – 2026", [
          ["1.5 Hybride 100/116/130CV Essence", "10/06/2021", "TOYOTA_HYBRID", { capacityL: 3.7 }],
          ["1.0 / 1.33 / 1.5 VVT-i Essence", "14/05/2015", "JAPAN_ESS_MODERN", { capacityL: 3.3 }],
          ["1.4 D-4D 90CV FAP Diesel", "12/03/2012", "TOYOTA_D4D_FAP", { capacityL: 4.3 }]
        ]],
        ["corolla-auris", "Corolla & Auris", "1995 – 2026", [
          ["1.8 / 2.0 Hybride 122/140/184/196CV", "15/06/2022", "TOYOTA_HYBRID", { capacityL: 4.2 }],
          ["1.4 / 2.0 D-4D FAP Diesel", "12/04/2014", "TOYOTA_D4D_FAP", { capacityL: 5.9 }],
          ["1.2T / 1.33 / 1.6 VVT-i Essence", "10/05/2011", "JAPAN_ESS_MODERN"]
        ]],
        ["chr-rav4", "C-HR & RAV4 (II–V)", "2000 – 2026", [
          ["1.8 / 2.0 / 2.5 Hybride & PHEV", "14/05/2022", "TOYOTA_HYBRID", { capacityL: 4.5 }],
          ["2.0 / 2.2 D-4D / D-CAT FAP Diesel", "12/06/2015", "TOYOTA_D4D_FAP", { capacityL: 5.9 }]
        ]],
        ["aygo-aygox", "Aygo & Aygo X", "2005 – 2026", [
          ["1.0 VVT-i 68/72CV Essence", "14/04/2022", "TOYOTA_HYBRID", { fuel: "Essence", capacityL: 3.1 }]
        ]],
        ["prius-camry-avensis-verso", "Prius / Camry / Avensis / Verso", "1998 – 2026", [
          ["1.8 / 2.0 / 2.5 Hybride (Prius / Camry)", "10/06/2020", "TOYOTA_HYBRID", { capacityL: 4.2 }],
          ["1.6 / 2.0 / 2.2 D-4D FAP Diesel", "14/05/2014", "TOYOTA_D4D_FAP"]
        ]],
        ["hilux-landcruiser-proace", "Hilux / Land Cruiser / Proace", "1995 – 2026", [
          ["2.4 / 2.8 / 3.0 D-4D FAP Diesel", "12/06/2020", "TOYOTA_D4D_FAP", { capacityL: 7.5 }],
          ["1.5 / 2.0 D-4D (Proace — moteur PSA BlueHDi)", "14/05/2021", "PSA_BLUEHDI_15"]
        ]]
      ])
    },
    {
      id: "lexus",
      name: "LEXUS",
      region: "asia",
      country: "Japon",
      accent: "#26282e",
      models: buildModels("lexus", [
        ["ct-ux-nx-rx-es-is", "CT 200h / UX / NX / RX / ES / IS / LBX", "2005 – 2026", [
          ["1.5 / 1.8 / 2.0 / 2.5 / 3.5 Hybride (h)", "14/06/2022", "TOYOTA_HYBRID", { capacityL: 4.5 }],
          ["220d / 200d Diesel FAP (IS)", "10/04/2011", "TOYOTA_D4D_FAP", { capacityL: 5.9 }]
        ]]
      ])
    },
    {
      id: "nissan",
      name: "NISSAN",
      region: "asia",
      country: "Japon",
      accent: "#c3002f",
      models: buildModels("nissan", [
        ["qashqai", "Qashqai (I, II & III)", "2007 – 2026", [
          ["1.3 DIG-T / 1.5 e-Power Hybride", "14/06/2022", "RN_TCE_FAP", { capacityL: 5.4 }],
          ["1.5 / 1.6 / 1.7 / 2.0 dCi FAP Diesel", "12/05/2016", "RN_DCI_FAP", { capacityL: 5.5 }],
          ["1.2 DIG-T / 1.6 / 2.0 Essence", "10/04/2014", "RN_ESS_NOFAP"]
        ]],
        ["juke", "Juke (I & II)", "2010 – 2026", [
          ["1.0 DIG-T / 1.6 Hybrid 143CV", "15/05/2022", "RN_TCE_FAP"],
          ["1.5 dCi 110CV FAP Diesel", "12/06/2015", "RN_DCI_FAP"],
          ["1.2 DIG-T / 1.6 Essence", "14/04/2014", "JAPAN_ESS_MODERN"]
        ]],
        ["micra-note-pulsar", "Micra (K12–K14) / Note / Pulsar", "1998 – 2024", [
          ["0.9 / 1.0 IG-T Essence", "12/05/2019", "RN_TCE_FAP", { capacityL: 4.1 }],
          ["1.2 / 1.4 Essence", "10/04/2012", "JAPAN_ESS_MODERN"],
          ["1.5 dCi FAP Diesel", "14/06/2016", "RN_DCI_FAP"]
        ]],
        ["xtrail-navara-nv", "X-Trail / Navara / Patrol / NV200-300", "2001 – 2026", [
          ["1.5 e-Power / 1.3 DIG-T Hybride/Essence", "15/06/2023", "RN_TCE_FAP"],
          ["1.6 / 1.7 / 2.0 / 2.3 / 2.5 dCi FAP Diesel", "12/05/2018", "RN_DCI_FAP", { capacityL: 6.5 }]
        ]]
      ])
    },
    {
      id: "honda",
      name: "HONDA",
      region: "asia",
      country: "Japon",
      accent: "#cc0000",
      models: buildModels("honda", [
        ["civic", "Civic (VI–XI)", "1996 – 2026", [
          ["2.0 e:HEV Hybride / 1.0 & 1.5 VTEC Turbo", "14/06/2023", "JAPAN_ESS_MODERN", { capacityL: 4.0 }],
          ["1.4 / 1.8 i-VTEC Essence", "12/05/2013", "JAPAN_ESS_MODERN", { capacityL: 3.7 }],
          ["1.6 / 2.2 i-DTEC FAP Diesel", "10/04/2015", "JAPAN_DIESEL_FAP", { capacityL: 4.7 }]
        ]],
        ["jazz-hrv-crv-zrv", "Jazz / HR-V / CR-V / ZR-V", "2001 – 2026", [
          ["1.5 / 2.0 e:HEV Hybride & i-VTEC Essence", "15/05/2022", "JAPAN_ESS_MODERN", { capacityL: 4.0 }],
          ["1.6 / 2.2 i-DTEC FAP Diesel", "12/06/2016", "JAPAN_DIESEL_FAP", { capacityL: 4.7 }]
        ]]
      ])
    },
    {
      id: "mazda",
      name: "MAZDA",
      region: "asia",
      country: "Japon",
      accent: "#32363d",
      models: buildModels("mazda", [
        ["mazda2-mazda3-mazda6", "Mazda 2 / Mazda 3 / Mazda 6 / MX-5", "2003 – 2026", [
          ["1.5 / 2.0 / 2.5 Skyactiv-G / e-Skyactiv X", "14/06/2022", "JAPAN_ESS_MODERN", { capacityL: 4.2 }],
          ["1.5 / 1.8 / 2.2 Skyactiv-D FAP Diesel", "12/05/2018", "JAPAN_DIESEL_FAP", { capacityL: 5.1 }]
        ]],
        ["cx3-cx30-cx5-cx60", "CX-3 / CX-30 / CX-5 / CX-60", "2012 – 2026", [
          ["2.0 / 2.5 Skyactiv-G & PHEV", "15/06/2023", "JAPAN_ESS_MODERN", { capacityL: 4.5 }],
          ["1.8 / 2.2 / 3.3 Skyactiv-D FAP Diesel", "10/04/2020", "JAPAN_DIESEL_FAP", { capacityL: 5.1 }]
        ]]
      ])
    },
    {
      id: "suzuki",
      name: "SUZUKI",
      region: "asia",
      country: "Japon",
      accent: "#003c8f",
      models: buildModels("suzuki", [
        ["swift-ignis-baleno", "Swift / Ignis / Baleno / Alto / Celerio", "2004 – 2026", [
          ["1.2 DualJet Hybrid / 1.0 & 1.4 BoosterJet", "14/06/2022", "JAPAN_ESS_MODERN", { capacityL: 3.3 }],
          ["1.3 DDiS FAP Diesel", "10/04/2013", "FIAT_MULTIJET_FAP", { capacityL: 3.2 }]
        ]],
        ["vitara-scross-jimny", "Vitara / S-Cross / Jimny / Swace / Across", "1998 – 2026", [
          ["1.4 BoosterJet Hybrid / 1.5 DualJet", "12/05/2022", "JAPAN_ESS_MODERN", { capacityL: 3.6 }],
          ["1.6 DDiS FAP Diesel", "14/04/2017", "FIAT_MULTIJET_FAP", { capacityL: 4.6 }]
        ]]
      ])
    },
    {
      id: "mitsubishi",
      name: "MITSUBISHI",
      region: "asia",
      country: "Japon",
      accent: "#c40000",
      models: buildModels("mitsubishi", [
        ["asx-outlander-eclipsecross-l200", "Space Star / Colt / ASX / Eclipse Cross / Outlander / L200", "2003 – 2026", [
          ["1.2 MIVEC / 2.0 & 2.4 PHEV Hybride", "14/05/2022", "JAPAN_ESS_MODERN", { capacityL: 4.3 }],
          ["1.6 / 1.8 / 2.2 / 2.4 DI-D FAP Diesel", "12/06/2017", "JAPAN_DIESEL_FAP", { capacityL: 5.5 }]
        ]]
      ])
    },
    {
      id: "subaru",
      name: "SUBARU",
      region: "asia",
      country: "Japon",
      accent: "#00469b",
      models: buildModels("subaru", [
        ["impreza-xv-forester-outback", "Impreza / XV / Crosstrek / Forester / Outback / WRX", "1998 – 2026", [
          ["1.6 / 2.0 / 2.5 Boxer Essence & e-Boxer Hybride", "14/06/2021", "JAPAN_ESS_MODERN", { capacityL: 4.8 }],
          ["2.0 Boxer D FAP Diesel", "12/04/2015", "JAPAN_DIESEL_FAP", { capacityL: 5.5 }]
        ]]
      ])
    },
    {
      id: "mg",
      name: "MG",
      region: "asia",
      country: "Chine / UK",
      accent: "#b81d24",
      models: buildModels("mg", [
        ["mg3-zs-hs-ehs", "MG3 Hybrid+ / ZS / HS / EHS", "2019 – 2026", [
          ["1.5 Hybrid+ / 1.5 VTi-tech / 1.0 & 1.5 T-GDI", "15/06/2024", "JAPAN_ESS_MODERN", { capacityL: 4.2 }]
        ]]
      ])
    },
    {
      id: "byd",
      name: "BYD",
      region: "asia",
      country: "Chine",
      accent: "#1d1f24",
      models: buildModels("byd", [
        ["seal-u-dmi", "Seal U DM-i (Hybride Rechargeable)", "2023 – 2026", [
          ["1.5 DM-i Hybride Rechargeable 218/324CV", "10/06/2024", "JAPAN_ESS_MODERN", { capacityL: 3.8 }]
        ]]
      ])
    },
    {
      id: "ssangyong",
      name: "SSANGYONG / KGM",
      region: "asia",
      country: "Corée du Sud",
      accent: "#1f3a68",
      models: buildModels("ssangyong", [
        ["tivoli-korando-rexton-torres", "Tivoli / Korando / Torres / Rexton / Musso", "2005 – 2026", [
          ["1.5 / 1.6 GDi-Turbo Essence", "12/05/2022", "KIA_HYU_ESS_RECENT", { capacityL: 4.5 }],
          ["1.6 / 2.0 / 2.2 e-XDi FAP Diesel", "14/06/2019", "KIA_HYU_CRDI_FAP", { capacityL: 6.0 }]
        ]]
      ])
    },
    {
      id: "isuzu",
      name: "ISUZU",
      region: "asia",
      country: "Japon",
      accent: "#c61920",
      models: buildModels("isuzu", [
        ["dmax", "D-Max", "2004 – 2026", [
          ["1.9 / 2.5 / 3.0 Ddi FAP Diesel", "14/06/2021", "JAPAN_DIESEL_FAP", { capacityL: 7.0 }]
        ]]
      ])
    },

    // ==================== ALLEMAGNE ====================
    {
      id: "volkswagen",
      name: "VOLKSWAGEN",
      region: "germany",
      country: "Allemagne",
      accent: "#003c7e",
      models: buildModels("volkswagen", [
        ["golf", "Golf (III, IV, V, VI, VII & VIII)", "1992 – 2026", [
          ["1.0 / 1.5 eTSI / 2.0 TSI (Golf VIII)", "15/06/2022", "VAG_TSI_GPF"],
          ["1.6 / 2.0 TDI FAP Diesel (Golf VI–VIII)", "16/08/2016", "VAG_TDI_FAP", { capacityL: 4.7 }],
          ["1.2 / 1.4 TSI Sans FAP (Golf V–VII)", "03/04/2015", "VAG_TSI_NOFAP"],
          ["1.9 TDI Injecteurs-Pompes Sans FAP (Golf IV–V)", "12/05/2006", "VAG_TDI_PD_NOFAP"]
        ]],
        ["polo", "Polo (III, IV, V & VI)", "1994 – 2026", [
          ["1.0 MPI / 1.0 TSI 80/95/110CV Essence", "14/06/2021", "VAG_TSI_GPF", { capacityL: 4.0 }],
          ["1.2 / 1.4 TSI & MPI (Polo IV–V)", "19/05/2012", "VAG_TSI_NOFAP", { capacityL: 3.4 }],
          ["1.4 / 1.6 TDI FAP Diesel", "11/04/2016", "VAG_TDI_FAP", { capacityL: 4.3 }],
          ["1.4 / 1.9 TDI Sans FAP (Polo IV)", "10/06/2006", "VAG_TDI_PD_NOFAP"]
        ]],
        ["tiguan-troc-tcross", "T-Cross / T-Roc / Taigo / Tiguan / Touareg", "2007 – 2026", [
          ["1.0 / 1.5 / 2.0 TSI & eHybrid", "12/05/2022", "VAG_TSI_GPF", { capacityL: 4.5 }],
          ["1.6 / 2.0 / 3.0 TDI FAP Diesel", "14/06/2019", "VAG_TDI_FAP", { capacityL: 5.5 }]
        ]],
        ["passat-touran-arteon-sharan", "Passat / Touran / Sharan / Arteon", "1996 – 2026", [
          ["1.6 / 2.0 TDI FAP Diesel", "18/05/2018", "VAG_TDI_FAP", { capacityL: 4.7 }],
          ["1.4 / 1.5 TSI & GTE Hybride", "11/04/2021", "VAG_TSI_GPF"],
          ["1.9 TDI Sans FAP (Anciens)", "10/09/2005", "VAG_TDI_PD_NOFAP"]
        ]],
        ["caddy-transporter-crafter", "Up! / Caddy / Transporter T4–T7 / Crafter", "1996 – 2026", [
          ["2.0 TDI FAP Diesel", "15/06/2020", "VAG_TDI_FAP", { capacityL: 7.0 }],
          ["1.0 MPI / 1.5 TSI Essence", "12/04/2019", "VAG_TSI_NOFAP"]
        ]]
      ])
    },
    {
      id: "audi",
      name: "AUDI",
      region: "germany",
      country: "Allemagne",
      accent: "#222222",
      models: buildModels("audi", [
        ["q3", "Q3 & Q3 Sportback", "2011 – 2026", [
          ["2.0 TDI 140/150/190CV Diesel (FAP)", "19/12/2011", "VAG_TDI_FAP", { capacityL: 4.3 }],
          ["1.5 TFSI (35 TFSI) / 45 TFSIe Hybride", "10/02/2021", "VAG_TSI_GPF", { capacityL: 4.3 }],
          ["1.4 / 2.0 TFSI (Q3 I)", "14/05/2014", "VAG_TSI_NOFAP"]
        ]],
        ["a1", "A1 & A1 Sportback", "2010 – 2026", [
          ["1.0 / 1.5 TFSI (25/30/35 TFSI)", "14/06/2021", "VAG_TSI_GPF", { capacityL: 4.0 }],
          ["1.6 TDI 90/105/116CV FAP Diesel", "12/05/2015", "VAG_TDI_FAP", { capacityL: 4.3 }],
          ["1.2 / 1.4 TFSI (A1 I)", "10/04/2013", "VAG_TSI_NOFAP"]
        ]],
        ["a3", "A3 (8L, 8P, 8V & 8Y)", "1996 – 2026", [
          ["1.6 / 2.0 TDI FAP Diesel", "15/06/2017", "VAG_TDI_FAP", { capacityL: 4.7 }],
          ["1.0 / 1.5 TFSI & 40 TFSIe (8Y)", "12/04/2022", "VAG_TSI_GPF"],
          ["1.9 TDI Sans FAP (8L / 8P)", "22/04/2006", "VAG_TDI_PD_NOFAP"]
        ]],
        ["a4-a5-a6-a7-a8", "A4 / A5 / A6 / A7 / A8 / TT", "1995 – 2026", [
          ["2.0 / 3.0 TDI FAP Diesel", "14/06/2019", "VAG_TDI_FAP", { capacityL: 5.5 }],
          ["2.0 / 3.0 TFSI Essence", "10/05/2021", "VAG_TSI_GPF", { capacityL: 5.2 }],
          ["1.9 TDI / 1.8T Sans FAP (Anciens)", "12/04/2004", "VAG_TDI_PD_NOFAP"]
        ]],
        ["q2-q5-q7-q8", "Q2 / Q5 / Q7 / Q8", "2006 – 2026", [
          ["2.0 / 3.0 TDI FAP Diesel", "15/05/2020", "VAG_TDI_FAP", { capacityL: 6.1 }],
          ["1.0 / 1.5 / 2.0 / 3.0 TFSI Essence/Hybride", "14/06/2022", "VAG_TSI_GPF"]
        ]]
      ])
    },
    {
      id: "bmw",
      name: "BMW",
      region: "germany",
      country: "Allemagne",
      accent: "#0066b1",
      models: buildModels("bmw", [
        ["serie-1-2", "Série 1 (E87, F20, F40) & Série 2", "2004 – 2026", [
          ["116d / 118d / 120d / 218d FAP Diesel", "03/03/2018", "BMW_DIESEL_FAP", { capacityL: 5.0 }],
          ["116i / 118i / 120i / M135i Essence", "14/06/2021", "BMW_ESS_RECENT", { capacityL: 4.5 }]
        ]],
        ["serie-3-4", "Série 3 (E46, E90, F30, G20) & Série 4", "1998 – 2026", [
          ["318d / 320d / 330d / 420d FAP Diesel", "12/09/2016", "BMW_DIESEL_FAP", { capacityL: 5.2 }],
          ["318i / 320i / 330e / 340i Essence/Hybride", "15/06/2021", "BMW_ESS_RECENT", { capacityL: 5.2 }],
          ["318i / 320i / 325i / 330i (E46 / E90)", "10/04/2005", "BMW_OLD_NOFAP"]
        ]],
        ["serie-5-6-7-8", "Série 5 / Série 6 / Série 7 / Z4", "1996 – 2026", [
          ["520d / 530d / 730d FAP Diesel", "14/05/2019", "BMW_DIESEL_FAP", { capacityL: 6.5 }],
          ["520i / 530e / 540i Essence/Hybride", "12/06/2021", "BMW_ESS_RECENT", { capacityL: 5.5 }]
        ]],
        ["x1-x2-x3-x4-x5-x6", "X1 / X2 / X3 / X4 / X5 / X6", "2000 – 2026", [
          ["18d / 20d / 25d / 30d FAP Diesel", "18/06/2020", "BMW_DIESEL_FAP", { capacityL: 5.5 }],
          ["18i / 20i / 25e / 30e / 40i Essence/Hybride", "15/05/2022", "BMW_ESS_RECENT", { capacityL: 5.2 }]
        ]]
      ])
    },
    {
      id: "mercedes",
      name: "MERCEDES-BENZ",
      region: "germany",
      country: "Allemagne",
      accent: "#333333",
      models: buildModels("mercedes", [
        ["classe-a-b-cla-gla-glb", "Classe A / B / CLA / GLA / GLB", "1997 – 2026", [
          ["180 d / 200 d / 220 d FAP Diesel", "22/07/2019", "MB_DIESEL_FAP", { capacityL: 5.5 }],
          ["180 / 200 / 250 e Essence & Hybride", "14/06/2022", "MB_ESS_RECENT", { capacityL: 5.1 }]
        ]],
        ["classe-c-e-s-glc-gle", "Classe C / E / S / GLC / GLE / ML", "1995 – 2026", [
          ["200 d / 220 d / 300 d / 350 d FAP Diesel", "15/05/2020", "MB_DIESEL_FAP", { capacityL: 6.5 }],
          ["180 / 200 / 300 e Essence & Hybride", "12/06/2022", "MB_ESS_RECENT", { capacityL: 6.0 }]
        ]],
        ["vito-classev-sprinter-citan", "Citan / Vito / Classe V / Sprinter", "1996 – 2026", [
          ["110 / 114 / 116 / 119 / 314 CDI FAP Diesel", "14/04/2020", "MB_DIESEL_FAP", { capacityL: 8.5 }]
        ]]
      ])
    },
    {
      id: "opel",
      name: "OPEL",
      region: "germany",
      country: "Allemagne",
      accent: "#d49a00",
      models: buildModels("opel", [
        ["corsa", "Corsa (B, C, D, E & F)", "1993 – 2026", [
          ["1.2 Turbo 75/100/130CV (Corsa F — Stellantis)", "14/06/2022", "PSA_PURETECH"],
          ["1.5 Diesel 100CV (Corsa F — BlueHDi)", "10/05/2021", "PSA_BLUEHDI_15"],
          ["1.2 / 1.4 Essence & 1.3 CDTi (Corsa D & E)", "29/03/2016", "OPEL_GM_DEXOS", { capacityL: 4.0 }]
        ]],
        ["mokka-crossland-grandland", "Mokka / Crossland / Grandland", "2012 – 2026", [
          ["1.2 Turbo Essence (Stellantis)", "15/05/2022", "PSA_PURETECH"],
          ["1.5 Diesel (Stellantis)", "12/06/2021", "PSA_BLUEHDI_15"],
          ["1.4 Turbo / 1.6 CDTi (Mokka I — GM)", "10/04/2016", "OPEL_GM_DEXOS"]
        ]],
        ["astra-insignia-zafira-meriva", "Astra / Insignia / Zafira / Meriva / Vivaro", "1995 – 2026", [
          ["1.2 Turbo / 1.5 Diesel (Astra L / récent)", "14/06/2023", "PSA_PURETECH"],
          ["1.4 / 1.6 / 2.0 CDTi & Turbo (GM Dexos 2)", "12/05/2016", "OPEL_GM_DEXOS", { capacityL: 4.8 }]
        ]]
      ])
    },
    {
      id: "porsche",
      name: "PORSCHE",
      region: "germany",
      country: "Allemagne",
      accent: "#8c1d24",
      models: buildModels("porsche", [
        ["macan-cayenne-panamera-911", "Macan / Cayenne / Panamera / 911 / Boxster-Cayman", "1997 – 2026", [
          ["2.0 / 2.9 / 3.0 / 4.0 Essence & E-Hybrid (Porsche C30/C40)", "14/06/2021", "VAG_TDI_FAP", { fuel: "Essence / Hybride", capacityL: 7.2, oemNorm: "Porsche C30 / VW 504.00 (C3)" }],
          ["3.0 V6 Diesel FAP (Macan/Cayenne)", "12/05/2016", "VAG_TDI_FAP", { capacityL: 7.7 }]
        ]]
      ])
    },
    {
      id: "smart",
      name: "SMART",
      region: "germany",
      country: "Allemagne",
      accent: "#d98200",
      models: buildModels("smart", [
        ["fortwo-forfour", "Fortwo & Forfour", "1998 – 2020", [
          ["0.9 Turbo / 1.0 Essence (Moteur Renault/MB)", "14/05/2017", "MB_ESS_RECENT", { capacityL: 3.5 }],
          ["0.6 / 0.7 / 1.0 Essence (Anciennes)", "12/04/2009", "CLASSIC_NOFAP", { capacityL: 3.3 }]
        ]]
      ])
    },

    // ==================== AUTRES EUROPE ====================
    {
      id: "fiat",
      name: "FIAT",
      region: "europe",
      country: "Italie",
      accent: "#9a1324",
      models: buildModels("fiat", [
        ["500-500x-500l", "500 / 500X / 500L / Abarth 500", "2007 – 2026", [
          ["1.0 Hybrid 70CV / 1.0 & 1.3 FireFly", "14/06/2022", "JAPAN_ESS_MODERN", { oemNorm: "FIAT 9.55535-GS1 / API SP", capacityL: 3.2 }],
          ["1.2 8V 69CV / 1.4 T-Jet Essence", "18/05/2015", "FIAT_ESS_NOFAP", { capacityL: 2.8 }],
          ["1.3 / 1.6 MultiJet FAP Diesel", "12/04/2017", "FIAT_MULTIJET_FAP"]
        ]],
        ["panda-punto-tipo-doblo-ducato", "Panda / Punto / Tipo / Doblo / Ducato", "1995 – 2026", [
          ["1.0 Hybrid / 1.2 Fire / 1.4 Essence", "15/05/2020", "FIAT_ESS_NOFAP", { capacityL: 3.0 }],
          ["1.3 / 1.6 / 2.2 / 2.3 MultiJet FAP Diesel", "12/06/2019", "FIAT_MULTIJET_FAP", { capacityL: 5.5 }]
        ]]
      ])
    },
    {
      id: "alfa-romeo",
      name: "ALFA ROMEO",
      region: "europe",
      country: "Italie",
      accent: "#8f1822",
      models: buildModels("alfa", [
        ["mito-giulietta-giulia-stelvio-tonale", "MiTo / Giulietta / Giulia / Stelvio / Tonale / 147 / 159", "2000 – 2026", [
          ["1.6 / 2.0 / 2.2 JTDm FAP Diesel", "14/05/2019", "FIAT_MULTIJET_FAP", { capacityL: 4.5 }],
          ["1.4 MultiAir / 1.5 Hybrid / 2.0 Turbo Essence", "12/06/2022", "FIAT_ESS_NOFAP", { capacityL: 4.5 }]
        ]]
      ])
    },
    {
      id: "lancia",
      name: "LANCIA",
      region: "europe",
      country: "Italie",
      accent: "#1c3366",
      models: buildModels("lancia", [
        ["ypsilon-delta-musa", "Ypsilon / Delta / Musa", "2003 – 2026", [
          ["1.2 Essence / 1.0 Hybrid", "14/05/2016", "FIAT_ESS_NOFAP"],
          ["1.3 / 1.6 MultiJet FAP Diesel", "10/04/2014", "FIAT_MULTIJET_FAP"]
        ]]
      ])
    },
    {
      id: "seat",
      name: "SEAT",
      region: "europe",
      country: "Espagne",
      accent: "#b51d29",
      models: buildModels("seat", [
        ["ibiza-leon-arona-ateca-tarraco", "Ibiza / Leon / Arona / Ateca / Tarraco / Alhambra", "1996 – 2026", [
          ["1.0 / 1.5 TSI & e-Hybrid", "14/06/2022", "VAG_TSI_GPF"],
          ["1.6 / 2.0 TDI FAP Diesel", "12/05/2018", "VAG_TDI_FAP"],
          ["1.2 / 1.4 TSI & 1.9 TDI Sans FAP (Anciens)", "10/04/2011", "VAG_TSI_NOFAP"]
        ]]
      ])
    },
    {
      id: "cupra",
      name: "CUPRA",
      region: "europe",
      country: "Espagne",
      accent: "#7c5836",
      models: buildModels("cupra", [
        ["formentor-leon-ateca", "Formentor / Leon / Ateca / Terramar", "2018 – 2026", [
          ["1.5 eTSI / 1.4 e-Hybrid / 2.0 TSI", "14/06/2023", "VAG_TSI_GPF", { capacityL: 5.0 }],
          ["2.0 TDI 150CV FAP Diesel", "12/05/2022", "VAG_TDI_FAP"]
        ]]
      ])
    },
    {
      id: "skoda",
      name: "SKODA",
      region: "europe",
      country: "Rép. Tchèque",
      accent: "#1e6e36",
      models: buildModels("skoda", [
        ["fabia-octavia-superb-kamiq-karoq-kodiaq-scala", "Fabia / Scala / Octavia / Superb / Kamiq / Karoq / Kodiaq", "1998 – 2026", [
          ["1.0 / 1.5 TSI & iV Hybride", "15/06/2022", "VAG_TSI_GPF"],
          ["1.6 / 2.0 TDI FAP Diesel", "12/05/2019", "VAG_TDI_FAP"],
          ["1.2 / 1.4 MPI & 1.9 TDI Sans FAP (Anciens)", "10/04/2010", "VAG_TSI_NOFAP"]
        ]]
      ])
    },
    {
      id: "volvo",
      name: "VOLVO",
      region: "europe",
      country: "Suède",
      accent: "#1c2d4a",
      models: buildModels("volvo", [
        ["xc40-xc60-xc90-v40-v60-s60", "XC40 / XC60 / XC90 / V40 / V60 / S60 / S90 / C30", "2000 – 2026", [
          ["T2–T8 / B3–B5 Essence & Hybride", "14/06/2022", "VOLVO_JLR_RECENT"],
          ["D2 / D3 / D4 / D5 FAP Diesel", "12/05/2018", "VOLVO_JLR_RECENT", { fuel: "Diesel" }]
        ]]
      ])
    },
    {
      id: "mini",
      name: "MINI",
      region: "europe",
      country: "Royaume-Uni / BMW",
      accent: "#1d1f24",
      models: buildModels("mini", [
        ["mini-cooper-countryman-clubman", "Mini One / Cooper / S / Clubman / Countryman", "2001 – 2026", [
          ["1.2 / 1.5 / 2.0 Essence (F55/F56/F60/U25)", "14/06/2021", "BMW_ESS_RECENT", { capacityL: 4.5 }],
          ["1.5 / 1.6 / 2.0 D / SD FAP Diesel", "12/05/2017", "BMW_DIESEL_FAP", { capacityL: 4.5 }],
          ["1.4 / 1.6 Essence (R50 / R56)", "10/04/2010", "PSA_VTI_THP"]
        ]]
      ])
    },
    {
      id: "land-rover",
      name: "LAND ROVER",
      region: "europe",
      country: "Royaume-Uni",
      accent: "#13472e",
      models: buildModels("landrover", [
        ["evoque-velar-discovery-defender-rangerover", "Range Rover Evoque / Velar / Sport / Discovery / Defender", "2004 – 2026", [
          ["2.0 / 3.0 Ingenium / TD4 / SD4 FAP Diesel", "14/06/2020", "VOLVO_JLR_RECENT", { fuel: "Diesel", capacityL: 6.5 }],
          ["1.5 / 2.0 / 3.0 Essence & PHEV", "12/05/2022", "VOLVO_JLR_RECENT", { fuel: "Essence / Hybride" }]
        ]]
      ])
    },
    {
      id: "jaguar",
      name: "JAGUAR",
      region: "europe",
      country: "Royaume-Uni",
      accent: "#282c33",
      models: buildModels("jaguar", [
        ["xe-xf-epace-fpace", "XE / XF / E-Pace / F-Pace / F-Type", "2008 – 2026", [
          ["2.0 / 3.0 D Ingenium FAP Diesel", "14/05/2019", "VOLVO_JLR_RECENT", { fuel: "Diesel", capacityL: 6.5 }],
          ["2.0 / 3.0 / 5.0 Essence & PHEV", "12/06/2021", "VOLVO_JLR_RECENT", { fuel: "Essence / Hybride" }]
        ]]
      ])
    },

    // ==================== AMÉRIQUE ====================
    {
      id: "ford",
      name: "FORD",
      region: "america",
      country: "USA / Europe",
      accent: "#003478",
      models: buildModels("ford", [
        ["fiesta-puma-focus", "Fiesta / Puma / Focus / Ka / B-Max / C-Max", "1996 – 2026", [
          ["1.0 / 1.5 EcoBoost & mHEV Hybride", "14/06/2022", "FORD_ECOBOOST"],
          ["1.5 / 1.6 / 2.0 TDCi & EcoBlue FAP Diesel", "12/05/2018", "FORD_DIESEL_FAP"],
          ["1.25 / 1.4 / 1.6 Essence atmosphérique", "10/04/2011", "CLASSIC_NOFAP"]
        ]],
        ["kuga-mondeo-smax-galaxy-ranger-transit", "Kuga / Mondeo / S-Max / Galaxy / Mustang / Ranger / Transit", "1998 – 2026", [
          ["2.5 FHEV/PHEV Hybride & 1.5/2.0 EcoBoost", "15/06/2022", "FORD_ECOBOOST", { capacityL: 5.4 }],
          ["1.5 / 2.0 EcoBlue & TDCi FAP Diesel", "14/05/2020", "FORD_DIESEL_FAP", { capacityL: 6.0 }],
          ["2.3 EcoBoost / 5.0 V8 (Mustang)", "10/06/2021", "US_ESS_V6_V8", { capacityL: 9.5 }]
        ]]
      ])
    },
    {
      id: "jeep",
      name: "JEEP",
      region: "america",
      country: "USA / Stellantis",
      accent: "#354a21",
      models: buildModels("jeep", [
        ["avenger-renegade-compass-wrangler-cherokee", "Avenger / Renegade / Compass / Wrangler / Grand Cherokee", "2002 – 2026", [
          ["1.2 e-Hybrid / 1.3 & 1.5 4xe Hybride", "14/06/2023", "PSA_PURETECH", { capacityL: 4.0 }],
          ["1.6 / 2.0 / 2.2 / 3.0 MultiJet / CRD FAP Diesel", "12/05/2019", "FIAT_MULTIJET_FAP", { capacityL: 5.2 }],
          ["2.0 / 3.6 V6 / 5.7 V8 Essence", "10/04/2018", "US_ESS_V6_V8"]
        ]]
      ])
    },
    {
      id: "chevrolet",
      name: "CHEVROLET",
      region: "america",
      country: "USA",
      accent: "#c59817",
      models: buildModels("chevrolet", [
        ["spark-aveo-cruze-captiva-orlando-camaro", "Spark / Aveo / Cruze / Trax / Captiva / Orlando / Camaro", "2005 – 2024", [
          ["1.0 / 1.2 / 1.4 / 1.6 / 1.8 Essence & VCDi Diesel", "14/05/2013", "OPEL_GM_DEXOS", { capacityL: 4.5 }],
          ["3.6 V6 / 6.2 V8 (Camaro / Corvette)", "12/06/2018", "US_ESS_V6_V8", { capacityL: 9.5 }]
        ]]
      ])
    },
    {
      id: "dodge-chrysler",
      name: "DODGE / CHRYSLER",
      region: "america",
      country: "USA",
      accent: "#b81d24",
      models: buildModels("dodge", [
        ["ram-challenger-charger-caliber-300c-voyager", "RAM 1500 / Challenger / Charger / Caliber / Journey / 300C / Voyager", "1998 – 2026", [
          ["3.6 V6 / 5.7 & 6.4 V8 HEMI Essence", "14/06/2020", "US_ESS_V6_V8", { capacityL: 6.6 }],
          ["2.0 / 2.8 / 3.0 CRD FAP Diesel", "12/05/2014", "MB_DIESEL_FAP", { capacityL: 6.0 }]
        ]]
      ])
    }
  ];

  // Fonction pour créer un véhicule personnalisé (n'importe quelle marque/modèle/année rare sur terre!)
  function createCustomEngine(brandId, fuel, year, hasFap) {
    const y = Number(year) || 2016;
    if (fuel === "Hybride") {
      return makeEngine("custom-hyb", `Hybride Essence (${y})`, `01/01/${y}`, "TOYOTA_HYBRID", {
        fap: hasFap,
        oemNorm: hasFap ? "API SP / ILSAC GF-6A / ACEA C5" : "API SP / ILSAC GF-6A"
      });
    }
    if (fuel === "Diesel") {
      if (!hasFap) {
        return makeEngine("custom-d-nofap", `Diesel Sans FAP (${y})`, `01/01/${y}`, "PSA_HDI_NOFAP", {
          oemNorm: "ACEA A3/B4 (Diesel Sans FAP)"
        });
      }
      if (["volkswagen", "audi", "seat", "cupra", "skoda", "porsche"].includes(brandId)) {
        return makeEngine("custom-d-vag", `Diesel FAP (${y})`, `01/01/${y}`, "VAG_TDI_FAP");
      }
      if (["renault", "dacia", "nissan"].includes(brandId)) {
        return makeEngine("custom-d-rn", `Diesel FAP (${y})`, `01/01/${y}`, "RN_DCI_FAP");
      }
      if (["bmw", "mini"].includes(brandId)) {
        return makeEngine("custom-d-bmw", `Diesel FAP (${y})`, `01/01/${y}`, "BMW_DIESEL_FAP");
      }
      if (["mercedes", "smart"].includes(brandId)) {
        return makeEngine("custom-d-mb", `Diesel FAP (${y})`, `01/01/${y}`, "MB_DIESEL_FAP");
      }
      if (["peugeot", "citroen", "ds", "opel"].includes(brandId)) {
        return makeEngine("custom-d-psa", `Diesel FAP (${y})`, `01/01/${y}`, y >= 2018 ? "PSA_BLUEHDI_15" : "PSA_HDI_FAP");
      }
      return makeEngine("custom-d-gen", `Diesel FAP (${y})`, `01/01/${y}`, "KIA_HYU_CRDI_FAP");
    }

    // Essence
    if (y < 2005 && !hasFap) {
      return makeEngine("custom-e-old", `Essence (${y})`, `01/01/${y}`, "CLASSIC_NOFAP");
    }
    if (hasFap || y >= 2019) {
      return makeEngine("custom-e-fap", `Essence ${hasFap ? "FAP/GPF " : ""}(${y})`, `01/01/${y}`, "KIA_HYU_ESS_RECENT", {
        fap: hasFap
      });
    }
    return makeEngine("custom-e-mid", `Essence (${y})`, `01/01/${y}`, "KIA_HYU_ESS_OLD");
  }

  return {
    BRANDS,
    createCustomEngine
  };
})();
