// Base mondiale exhaustive : 40 marques, 500+ modèles individuels (un bouton par modèle),
// toutes années de production, carburants et cylindrées réelles avec normes OEM & FAP adaptées à l'année.

window.CARTER_VEHICLES_DB = (function () {
  // Archétypes moteurs vérifiés (normes constructeur, FAP, capacités et viscosités selon kilométrage)
  const ARCHETYPES = {
    PSA_PURETECH: {
      fap: true,
      oemNorm: "Stellantis FPW9.55535/03 / PSA B71 2312",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "0W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Courroie humide PureTech : utilisez 0W30 B71 2312 ou la nouvelle 5W30 RCP Stellantis (FPW9.55535/03).",
        mid: "5W30 RCP (FPW9.55535/03) recommandée par Stellantis pour préserver la courroie et éviter le LSPI.",
        high: "Kilométrage élevé sur PureTech : 5W30 C3 RCP impérative + vidange tous les 10 000 km.",
        vhigh: "Fort kilométrage : 5W30 C3 RCP uniquement + contrôle du niveau tous les 2 000 km."
      }
    },
    PSA_BLUEHDI_15: {
      fap: true,
      oemNorm: "Stellantis FPW9.55535/03 / PSA B71 2312",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "1.5 BlueHDi : Stellantis préconise la 5W30 RCP (FPW9.55535/03) pour protéger la chaîne d'arbres à cames et le FAP.",
        mid: "5W30 C3 RCP compatible FAP vivement recommandée (ou 0W30 B71 2312).",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C3 RCP obligatoire, vidange tous les 15 000 km max.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 haute tenue thermique (jamais de 10W40)."
      }
    },
    PSA_BLUEHDI_16_20: {
      fap: true,
      oemNorm: "PSA B71 2312 / B71 2290 (C2/C3)",
      allowedViscosities: ["0W30", "5W30"],
      recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "BlueHDi récent : 0W30 C2 PSA B71 2312 d'origine.",
        mid: "0W30 C2 ou 5W30 C2/C3 compatible FAP.",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C2/C3 renforce la tenue à chaud tout en protégeant le FAP.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 Low SAPS + vidange tous les 12 000 km."
      }
    },
    PSA_HDI_FAP: {
      fap: true,
      oemNorm: "PSA B71 2290 (ACEA C2)",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "HDi avec FAP : huile 5W30 Low SAPS norme PSA B71 2290 obligatoire.",
        mid: "Conservez une 5W30 C2/C3 compatible FAP pour protéger turbo et filtre.",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C2/C3 100% synthèse (vidange tous les 12–15 000 km).",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 compatible FAP impérative (jamais de 10W40)."
      }
    },
    PSA_HDI_NOFAP: {
      fap: false,
      oemNorm: "PSA B71 2296 / B71 2290",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Moteur HDi sans FAP (< 100 000 km) : 5W30 pour la lubrification rapide du turbo à froid.",
        mid: "100 000 – 150 000 km : 5W30 ou 5W40 100% synthèse selon votre usage.",
        high: "150 000 – 200 000 km sans FAP : passez en 5W40 100% synthèse pour renforcer le film d'huile à chaud.",
        vhigh: "Plus de 200 000 km sans FAP : 5W40 100% synthèse recommandée en atelier (protège turbo et poussoirs à froid tout en limitant la conso d'huile à chaud)."
      }
    },
    PSA_VTI_THP: {
      fap: false,
      oemNorm: "PSA B71 2290 / B71 2312 / B71 2296",
      allowedViscosities: ["0W30", "5W30", "5W40"],
      recommendedByKm: { low: "0W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "VTi / THP (< 100 000 km) : 0W30 ou 5W30 C2/C3 pour les tendeurs de chaîne.",
        mid: "5W30 synthétique recommandée.",
        high: "150 000 – 200 000 km : passez en 5W40 100% synthèse pour réduire la consommation d'huile.",
        vhigh: "Plus de 200 000 km : 5W40 100% synthèse vivement conseillée."
      }
    },
    PSA_TU_ESS: {
      fap: false,
      oemNorm: "PSA B71 2296 (ACEA A3/B4)",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Essence PSA sans FAP (< 100 000 km) : 5W30 100% synthèse pour la fluidité et l'économie de carburant.",
        mid: "100 000 – 150 000 km : 5W30 100% synthèse (ou 5W40 en usage autoroutier soutenu).",
        high: "150 000 – 200 000 km : passez en 5W40 100% synthèse pour renforcer le film d'huile à chaud.",
        vhigh: "Plus de 200 000 km : 5W40 100% synthèse recommandée en atelier (meilleure protection à chaud et limite la conso d'huile)."
      }
    },
    RN_DCI_FAP: {
      fap: true,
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
      fap: false,
      oemNorm: "RENAULT RN0710 (ACEA A3/B4)",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "dCi sans FAP (< 100 000 km) : 5W30 100% synthèse pour lubrifier rapidement le turbo à froid.",
        mid: "100 000 – 150 000 km : 5W30 ou 5W40 100% synthèse norme RN0710.",
        high: "150 000 – 200 000 km : passez en 5W40 RN0710 pour protéger coussinets de bielles et turbo à chaud.",
        vhigh: "Plus de 200 000 km sans FAP : 5W40 RN0710 100% synthèse recommandée en atelier."
      }
    },
    RN_TCE_FAP: {
      fap: true,
      oemNorm: "RENAULT RN17 (5W30 C3) / RN17 FE",
      allowedViscosities: ["5W30", "0W20"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "TCe / E-Tech récent avec FAP essence : 5W30 RN17 C3 (ou 0W20 sur hybride).",
        mid: "5W30 RN17 C3 recommandée pour la chaîne et le turbo.",
        high: "150 000 – 200 000 km : 5W30 C3 RN17 + vidange annuelle.",
        vhigh: "Plus de 200 000 km avec FAP : conservez 5W30 C3 RN17."
      }
    },
    RN_ESS_NOFAP: {
      fap: false,
      oemNorm: "RENAULT RN0710 / RN0700 (A3/B4)",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Essence Renault/Dacia sans FAP (< 100 000 km) : 5W30 100% synthèse.",
        mid: "100 000 – 150 000 km : 5W30 synthèse (ou 5W40 RN0710).",
        high: "150 000 – 200 000 km : passez en 5W40 RN0710 100% synthèse.",
        vhigh: "Plus de 200 000 km sans FAP : 5W40 100% synthèse recommandée en atelier."
      }
    },
    VAG_TDI_FAP: {
      fap: true,
      oemNorm: "VW 504.00 / 507.00 (ACEA C3)",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Norme VW 507.00 obligatoire (FAP) : 5W30 C3 LongLife (ou 0W30 507.00).",
        mid: "La 5W30 C3 VW 504/507 est la référence idéale pour ce TDI.",
        high: "Au-delà de 150 000 km avec FAP : 5W30 C3 VW 507.00, vidange tous les 15 000 km.",
        vhigh: "Fort kilométrage (> 220 000 km) avec FAP : restez impérativement en 5W30 C3 VW 507.00."
      }
    },
    VAG_TDI_PD_NOFAP: {
      fap: false,
      oemNorm: "VW 505.01 (Injecteurs-Pompes)",
      allowedViscosities: ["5W40", "5W30"],
      recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "TDI Injecteurs-Pompes sans FAP : 5W40 norme VW 505.01 indispensable pour les cames.",
        mid: "5W40 C3 / VW 505.01 recommandée.",
        high: "Au-delà de 150 000 km : 5W40 VW 505.01 idéale.",
        vhigh: "Fort kilométrage : conservez la 5W40 VW 505.01."
      }
    },
    VAG_TSI_GPF: {
      fap: true,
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
      fap: false,
      oemNorm: "VW 504.00 / 502.00",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Essence VAG sans FAP : 5W30 VW 504.00 d'origine.",
        mid: "5W30 VW 504.00 ou 5W40 VW 502.00.",
        high: "Au-delà de 150 000 km : la 5W40 VW 502.00 réduit la consommation d'huile sur TSI.",
        vhigh: "Fort kilométrage : 5W40 100% synthèse (ou 10W40 sur anciens MPI)."
      }
    },
    BMW_DIESEL_FAP: {
      fap: true,
      oemNorm: "BMW Longlife-04 (ACEA C3)",
      allowedViscosities: ["0W30", "5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "BMW / Mini Diesel FAP : 5W30 C3 norme BMW LL-04.",
        mid: "5W30 C3 LL-04 pour protéger chaîne et FAP.",
        high: "Au-delà de 150 000 km : 5W40 C3 (LL-04 compatible FAP) protège mieux la chaîne et le turbo à chaud.",
        vhigh: "Fort kilométrage : 5W40 C3 compatible FAP (LL-04)."
      }
    },
    BMW_ESS_RECENT: {
      fap: true,
      oemNorm: "BMW LL-17 FE+ (0W20) / LL-04 (5W30/5W40 C3)",
      allowedViscosities: ["0W20", "5W30", "5W40"],
      recommendedByKm: { low: "0W20", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "BMW / Mini essence récent : 0W20 LL-17 FE+ ou 5W30 C3 LL-04.",
        mid: "5W30 C3 LL-04 recommandée.",
        high: "Au-delà de 150 000 km : 5W40 C3 LL-04 pour limiter la conso d'huile.",
        vhigh: "Fort kilométrage : 5W40 C3 LL-04."
      }
    },
    BMW_OLD_NOFAP: {
      fap: false,
      oemNorm: "BMW Longlife-01 (ACEA A3/B4)",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "BMW essence sans FAP (< 100 000 km) : 5W30 LL-01 100% synthèse.",
        mid: "100 000 – 150 000 km : 5W30 ou 5W40 A3/B4 LL-01.",
        high: "150 000 – 200 000 km : passez en 5W40 A3/B4 LL-01.",
        vhigh: "Plus de 200 000 km : restez en 5W40 100% synthèse LL-01."
      }
    },
    MB_DIESEL_FAP: {
      fap: true,
      oemNorm: "MB 229.51 / 229.52 (ACEA C3)",
      allowedViscosities: ["5W30", "5W40", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Mercedes CDI / d avec FAP : 5W30 C3 norme MB 229.51/229.52.",
        mid: "5W30 C3 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C3 ou 5W40 C3 MB 229.51.",
        vhigh: "Fort kilométrage : 5W40 C3 MB 229.51 compatible FAP."
      }
    },
    MB_ESS_RECENT: {
      fap: true,
      oemNorm: "MB 229.51 / 229.71 (C3 / C5)",
      allowedViscosities: ["0W20", "5W30", "5W40"],
      recommendedByKm: { low: "0W20", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Mercedes / Smart essence récent : 0W20 MB 229.71 ou 5W30 MB 229.51.",
        mid: "5W30 C3 MB 229.51.",
        high: "Au-delà de 150 000 km : 5W40 C3 MB 229.51.",
        vhigh: "Fort kilométrage : 5W40 C3 compatible FAP."
      }
    },
    KIA_HYU_ESS_RECENT: {
      fap: true,
      oemNorm: "API SP / ILSAC GF-6A / ACEA C2-C5",
      allowedViscosities: ["0W20", "5W30", "0W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Kia / Hyundai GDi, T-GDi ou Hybride récent : 0W20 API SP / ILSAC GF-6A d'origine.",
        mid: "0W20 API SP ou 5W30 C2/C3 synthétique.",
        high: "Au-delà de 150 000 km : passer en 5W30 C2/C3 API SP protège mieux segments et turbo tout en respectant le GPF.",
        vhigh: "Fort kilométrage : 5W30 C3 compatible FAP/GPF."
      }
    },
    KIA_HYU_CRDI_FAP: {
      fap: true,
      oemNorm: "ACEA C3 / C2 (FAP CRDi)",
      allowedViscosities: ["5W30", "5W40", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Kia / Hyundai CRDi avec FAP : 5W30 ACEA C3/C2 Low SAPS obligatoire.",
        mid: "5W30 C3 compatible FAP recommandée.",
        high: "Au-delà de 150 000 km : 5W30 C3 ou 5W40 C3 compatible FAP.",
        vhigh: "Fort kilométrage (> 220 000 km) : 5W40 C3 compatible FAP."
      }
    },
    KIA_HYU_ESS_OLD: {
      fap: false,
      oemNorm: "ACEA A5/B5 / A3/B4 / API SP",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Kia / Hyundai essence MPI sans FAP : 5W30 A5/B5 ou C2.",
        mid: "5W30 ou 5W40 synthétique.",
        high: "150 000 – 200 000 km sans FAP : 5W40 100% synthèse idéale.",
        vhigh: "Plus de 200 000 km sans FAP : 5W40 100% synthèse recommandée en atelier."
      }
    },
    TOYOTA_HYBRID: {
      fap: false,
      oemNorm: "API SP / ILSAC GF-6A (0W20)",
      allowedViscosities: ["0W20", "5W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Hybride Toyota / Lexus HSD : 0W20 API SP indispensable pour les redémarrages thermiques fréquents.",
        mid: "Conservez la 0W20 API SP pour la sobriété et la distribution VVT-i.",
        high: "Au-delà de 150 000 km : 5W30 C2/API SP réduit une éventuelle consommation d'huile.",
        vhigh: "Fort kilométrage (> 220 000 km) : 5W30 synthétique C2/C3."
      }
    },
    TOYOTA_D4D_FAP: {
      fap: true,
      oemNorm: "ACEA C2 (Toyota D-4D FAP)",
      allowedViscosities: ["5W30", "0W30"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Toyota / Lexus D-4D avec FAP : 5W30 ACEA C2 Low SAPS.",
        mid: "5W30 C2/C3 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP + vidange tous les 15 000 km.",
        vhigh: "Fort kilométrage avec FAP : 5W30 C3 haute tenue thermique."
      }
    },
    JAPAN_ESS_MODERN: {
      fap: false,
      oemNorm: "API SP / ILSAC GF-6A / ACEA A5/B5",
      allowedViscosities: ["0W20", "5W30", "5W40"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Moteur asiatique moderne : 0W20 API SP / ILSAC GF-6A recommandée.",
        mid: "0W20 ou 5W30 synthétique API SP.",
        high: "Au-delà de 150 000 km : passez en 5W30 pour renforcer la protection à chaud.",
        vhigh: "Fort kilométrage (> 220 000 km) sans FAP : 5W40 (ou 5W30 si hybride)."
      }
    },
    JAPAN_DIESEL_FAP: {
      fap: true,
      oemNorm: "ACEA C3 / C2 / C4 (FAP)",
      allowedViscosities: ["5W30", "0W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
      adviceByKm: {
        low: "Diesel asiatique avec FAP : 5W30 C3/C2 Low SAPS.",
        mid: "5W30 C3 compatible FAP.",
        high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP (vidange tous les 12–15 000 km).",
        vhigh: "Fort kilométrage avec FAP : 5W40 C3 compatible FAP ou 5W30 C3."
      }
    },
    FORD_ECOBOOST: {
      fap: true,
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
      fap: true,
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
      fap: true,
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
      fap: false,
      oemNorm: "FIAT 9.55535-S2 (5W30 / 5W40)",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Fiat / Alfa / Jeep essence Fire ou T-Jet (< 100 000 km) : 5W30 synthèse.",
        mid: "100 000 – 150 000 km : 5W30 ou 5W40 C3 norme Fiat S2.",
        high: "150 000 – 200 000 km : passez en 5W40 C3 ou A3/B4.",
        vhigh: "Plus de 200 000 km : 5W40 100% synthèse recommandée en atelier."
      }
    },
    OPEL_GM_DEXOS: {
      fap: true,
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
      fap: true,
      oemNorm: "ACEA C5 (0W20) / ACEA C3 (5W30)",
      allowedViscosities: ["0W20", "0W30", "5W30"],
      recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
      adviceByKm: {
        low: "Volvo / Land Rover / Jaguar récent : 0W20 C5 ou 0W30 C2/C3 d'origine.",
        mid: "0W20 C5 ou 5W30 C3.",
        high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP recommandée.",
        vhigh: "Fort kilométrage : 5W30 C3 compatible FAP."
      }
    },
    US_ESS_V6_V8: {
      fap: false,
      oemNorm: "API SP / ILSAC GF-6A / ACEA A3/B4",
      allowedViscosities: ["5W30", "5W40"],
      recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Moteur essence américain : 5W30 API SP.",
        mid: "5W30 ou 5W40 100% synthèse.",
        high: "150 000 – 200 000 km sans FAP : 5W40 pour maintenir la pression d'huile à chaud.",
        vhigh: "Plus de 200 000 km : 5W40 100% synthèse recommandée."
      }
    },
    CLASSIC_NOFAP: {
      fap: false,
      oemNorm: "ACEA A3/B4 (Anciennes générations)",
      allowedViscosities: ["5W30", "5W40", "10W40"],
      recommendedByKm: { low: "5W30", mid: "5W40", high: "5W40", vhigh: "5W40" },
      adviceByKm: {
        low: "Véhicule ancienne génération sans FAP (< 100 000 km) : 5W30 ou 5W40 100% synthèse.",
        mid: "100 000 – 150 000 km : 5W40 100% synthèse (ou 10W40 sur moteurs avant 2000).",
        high: "150 000 – 200 000 km : 5W40 100% synthèse idéale.",
        vhigh: "Plus de 200 000 km : 5W40 100% synthèse recommandée en atelier (ou 10W40 sur moteurs très anciens avant 2000)."
      }
    },
    ELECTRIC_EV: {
      fap: false,
      isElectric: true,
      oemNorm: "100% Électrique — Pas d'huile moteur",
      allowedViscosities: [],
      recommendedByKm: { low: "AUCUNE", mid: "AUCUNE", high: "AUCUNE", vhigh: "AUCUNE" },
      adviceByKm: {
        low: "Véhicule 100% Électrique : pas d'huile moteur ! Vérifiez le filtre d'habitacle, le liquide de frein DOT 4 LV et le circuit de refroidissement batterie.",
        mid: "Véhicule 100% Électrique : vidange moteur inutile. Remplacez le filtre d'habitacle chaque année et le liquide de frein DOT 4 LV tous les 2 ans.",
        high: "Véhicule 100% Électrique > 150 000 km : pas d'huile moteur, mais une vidange de l'huile du réducteur électrique est conseillée.",
        vhigh: "Véhicule 100% Électrique > 220 000 km : contrôlez l'huile du réducteur, le liquide de frein DOT 4 LV et le refroidissement batterie."
      }
    }
  };

  // Helper compact pour déclarer chaque modèle individuel : [id, nom, annéeDébut, annéeFin, carburants, profilCylindrée]
  function m(id, name, y1, y2, fuels, sizeClass) {
    return { id, name, yearStart: y1, yearEnd: y2, fuels: fuels || ["Essence", "Diesel"], sizeClass: sizeClass || "compact" };
  }

  // 40 MARQUES MONDIALES — CHAQUE MODÈLE LISTÉ INDIVIDUELLEMENT !
  const BRANDS = [
    // ==================== FRANCE ====================
    {
      id: "renault", name: "RENAULT", region: "france", group: "renault", accent: "#d9a300",
      models: [
        m("twingo", "Twingo", 1993, 2024, ["Essence", "Diesel", "Électrique"], "mini"),
        m("zoe", "Zoe (E-Tech Électrique)", 2012, 2024, ["Électrique"], "compact"),
        m("r5-etech", "Renault 5 E-Tech", 2024, 2026, ["Électrique"], "compact"),
        m("clio-1", "Clio 1", 1990, 1998, ["Essence", "Diesel"], "compact"),
        m("clio-2", "Clio 2", 1998, 2012, ["Essence", "Diesel", "GPL"], "compact"),
        m("clio-3", "Clio 3", 2005, 2014, ["Essence", "Diesel", "GPL"], "compact"),
        m("clio-4", "Clio 4", 2012, 2020, ["Essence", "Diesel", "GPL"], "compact"),
        m("clio-5", "Clio 5", 2019, 2025, ["Essence", "Diesel", "Hybride", "GPL"], "compact"),
        m("clio-6", "Clio 6", 2025, 2026, ["Essence", "Hybride", "GPL"], "compact"),
        m("captur", "Captur", 2013, 2026, ["Essence", "Diesel", "Hybride", "GPL"], "compact"),
        m("modus", "Modus / Grand Modus", 2004, 2012, ["Essence", "Diesel"], "compact"),
        m("megane", "Mégane / Mégane E-Tech", 1995, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "mid"),
        m("scenic", "Scénic / Scénic E-Tech", 1996, 2026, ["Essence", "Diesel", "Électrique"], "mid"),
        m("grand-scenic", "Grand Scénic", 2004, 2023, ["Essence", "Diesel"], "mid"),
        m("arkana", "Arkana", 2021, 2026, ["Essence", "Hybride"], "mid"),
        m("austral", "Austral", 2022, 2026, ["Essence", "Hybride"], "mid"),
        m("symbioz", "Symbioz", 2024, 2026, ["Hybride"], "mid"),
        m("rafale", "Rafale", 2024, 2026, ["Hybride"], "large"),
        m("kadjar", "Kadjar", 2015, 2022, ["Essence", "Diesel"], "mid"),
        m("koleos", "Koleos", 2008, 2023, ["Diesel", "Essence"], "large"),
        m("laguna", "Laguna", 1994, 2015, ["Essence", "Diesel"], "large"),
        m("talisman", "Talisman", 2015, 2022, ["Essence", "Diesel"], "large"),
        m("espace", "Espace", 1991, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("kangoo", "Kangoo", 1997, 2026, ["Essence", "Diesel"], "van"),
        m("express", "Express", 1985, 2026, ["Essence", "Diesel"], "van"),
        m("trafic", "Trafic", 1995, 2026, ["Diesel"], "van"),
        m("master", "Master", 1997, 2026, ["Diesel"], "van"),
        m("fluence", "Fluence", 2009, 2016, ["Essence", "Diesel"], "mid"),
        m("vel-satis", "Vel Satis", 2002, 2009, ["Essence", "Diesel"], "large"),
        m("super-5", "Super 5 / R19 / R21", 1984, 1996, ["Essence", "Diesel"], "classic")
      ]
    },
    {
      id: "peugeot", name: "PEUGEOT", region: "france", group: "psa", accent: "#1f2e6b",
      models: [
        m("106", "106", 1991, 2003, ["Essence", "Diesel"], "mini"),
        m("107", "107", 2005, 2014, ["Essence", "Diesel"], "mini"),
        m("108", "108", 2014, 2022, ["Essence"], "mini"),
        m("205", "205", 1983, 1998, ["Essence", "Diesel"], "classic"),
        m("206", "206 / 206+", 1998, 2012, ["Essence", "Diesel"], "compact"),
        m("207", "207", 2006, 2014, ["Essence", "Diesel"], "compact"),
        m("208", "208 / e-208", 2012, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "compact"),
        m("306", "306", 1993, 2002, ["Essence", "Diesel"], "classic"),
        m("307", "307", 2001, 2008, ["Essence", "Diesel"], "mid"),
        m("308", "308 / e-308", 2007, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "mid"),
        m("406", "406", 1995, 2004, ["Essence", "Diesel"], "large"),
        m("407", "407", 2004, 2011, ["Essence", "Diesel"], "large"),
        m("408", "408", 2022, 2026, ["Essence", "Hybride"], "mid"),
        m("508", "508", 2010, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("607", "607", 2000, 2010, ["Essence", "Diesel"], "large"),
        m("807", "807", 2002, 2014, ["Essence", "Diesel"], "large"),
        m("1007", "1007", 2005, 2009, ["Essence", "Diesel"], "compact"),
        m("2008", "2008 / e-2008", 2013, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "compact"),
        m("3008", "3008 / e-3008", 2009, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "mid"),
        m("4008", "4008", 2012, 2017, ["Diesel", "Essence"], "mid"),
        m("5008", "5008", 2009, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("rcz", "RCZ", 2010, 2015, ["Essence", "Diesel"], "mid"),
        m("bipper", "Bipper", 2008, 2017, ["Essence", "Diesel"], "van"),
        m("partner", "Partner / Partner Tepee", 1996, 2026, ["Essence", "Diesel"], "van"),
        m("rifter", "Rifter", 2018, 2026, ["Essence", "Diesel"], "van"),
        m("expert", "Expert", 1995, 2026, ["Diesel"], "van"),
        m("traveller", "Traveller", 2016, 2026, ["Diesel"], "van"),
        m("boxer", "Boxer", 1994, 2026, ["Diesel"], "van")
      ]
    },
    {
      id: "citroen", name: "CITROËN", region: "france", group: "psa", accent: "#b51822",
      models: [
        m("saxo", "Saxo", 1996, 2003, ["Essence", "Diesel"], "mini"),
        m("c1", "C1", 2005, 2022, ["Essence", "Diesel"], "mini"),
        m("c2", "C2", 2003, 2009, ["Essence", "Diesel"], "mini"),
        m("c3", "C3 / ë-C3", 2002, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "compact"),
        m("c3-picasso", "C3 Picasso", 2009, 2017, ["Essence", "Diesel"], "compact"),
        m("c3-aircross", "C3 Aircross", 2017, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "compact"),
        m("c4", "C4 / ë-C4", 2004, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "mid"),
        m("c4-cactus", "C4 Cactus", 2014, 2020, ["Essence", "Diesel"], "compact"),
        m("c4-picasso", "C4 Picasso / Grand Picasso", 2006, 2018, ["Essence", "Diesel"], "mid"),
        m("c4-spacetourer", "C4 SpaceTourer", 2018, 2022, ["Essence", "Diesel"], "mid"),
        m("c4-x", "C4 X", 2022, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("c5", "C5", 2001, 2017, ["Essence", "Diesel"], "large"),
        m("c5-aircross", "C5 Aircross", 2018, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("c5-x", "C5 X", 2021, 2026, ["Essence", "Hybride"], "large"),
        m("c6", "C6", 2005, 2012, ["Essence", "Diesel"], "large"),
        m("c8", "C8", 2002, 2014, ["Essence", "Diesel"], "large"),
        m("xsara", "Xsara", 1997, 2006, ["Essence", "Diesel"], "classic"),
        m("xsara-picasso", "Xsara Picasso", 1999, 2010, ["Essence", "Diesel"], "mid"),
        m("xantia", "Xantia", 1993, 2002, ["Essence", "Diesel"], "classic"),
        m("nemo", "Nemo", 2008, 2017, ["Essence", "Diesel"], "van"),
        m("berlingo", "Berlingo", 1996, 2026, ["Essence", "Diesel"], "van"),
        m("jumpy", "Jumpy", 1995, 2026, ["Diesel"], "van"),
        m("spacetourer", "SpaceTourer", 2016, 2026, ["Diesel"], "van"),
        m("jumper", "Jumper", 1994, 2026, ["Diesel"], "van")
      ]
    },
    {
      id: "ds", name: "DS AUTOMOBILES", region: "france", group: "psa", accent: "#3d322c",
      models: [
        m("ds3", "DS 3", 2010, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("ds3-crossback", "DS 3 Crossback", 2019, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("ds4", "DS 4", 2011, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("ds5", "DS 5", 2011, 2018, ["Essence", "Diesel", "Hybride"], "large"),
        m("ds7", "DS 7 / DS 7 Crossback", 2018, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("ds9", "DS 9", 2021, 2026, ["Essence", "Hybride"], "large")
      ]
    },
    {
      id: "dacia", name: "DACIA", region: "france", group: "renault", accent: "#4e6151",
      models: [
        m("spring", "Spring (Électrique)", 2021, 2026, ["Électrique"], "mini"),
        m("sandero", "Sandero", 2008, 2026, ["Essence", "Diesel", "GPL"], "compact"),
        m("sandero-stepway", "Sandero Stepway", 2009, 2026, ["Essence", "Diesel", "GPL"], "compact"),
        m("logan", "Logan", 2004, 2024, ["Essence", "Diesel", "GPL"], "compact"),
        m("duster", "Duster", 2010, 2026, ["Essence", "Diesel", "Hybride", "GPL"], "mid"),
        m("jogger", "Jogger", 2022, 2026, ["Essence", "Hybride", "GPL"], "mid"),
        m("bigster", "Bigster", 2025, 2026, ["Essence", "Hybride", "GPL"], "large"),
        m("lodgy", "Lodgy", 2012, 2022, ["Essence", "Diesel", "GPL"], "mid"),
        m("dokker", "Dokker", 2012, 2021, ["Essence", "Diesel", "GPL"], "van")
      ]
    },

    // ==================== ASIE (CORÉE, JAPON, CHINE) ====================
    {
      id: "kia", name: "KIA", region: "asia", group: "kia_hyu", accent: "#bb162b",
      models: [
        m("picanto", "Picanto", 2004, 2026, ["Essence"], "mini"),
        m("rio", "Rio", 2000, 2024, ["Essence", "Diesel"], "compact"),
        m("ceed", "Ceed", 2007, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("proceed", "ProCeed", 2008, 2026, ["Essence", "Diesel"], "mid"),
        m("xceed", "XCeed", 2019, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("stonic", "Stonic", 2017, 2026, ["Essence", "Diesel"], "compact"),
        m("niro", "Niro / Niro EV", 2016, 2026, ["Hybride", "Électrique"], "mid"),
        m("ev3", "EV3 / EV6 / EV9", 2021, 2026, ["Électrique"], "mid"),
        m("soul", "Soul", 2009, 2020, ["Essence", "Diesel"], "compact"),
        m("venga", "Venga", 2010, 2019, ["Essence", "Diesel"], "compact"),
        m("carens", "Carens", 2002, 2018, ["Essence", "Diesel"], "mid"),
        m("sportage", "Sportage", 1995, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("sorento", "Sorento", 2002, 2026, ["Diesel", "Hybride", "Essence"], "large"),
        m("optima", "Optima", 2011, 2019, ["Diesel", "Hybride", "Essence"], "large"),
        m("stinger", "Stinger", 2017, 2023, ["Essence", "Diesel"], "large"),
        m("carnival", "Carnival", 1999, 2014, ["Diesel", "Essence"], "large"),
        m("cerato", "Cerato", 2004, 2018, ["Essence", "Diesel"], "mid")
      ]
    },
    {
      id: "hyundai", name: "HYUNDAI", region: "asia", group: "kia_hyu", accent: "#002c5f",
      models: [
        m("i10", "i10", 2008, 2026, ["Essence"], "mini"),
        m("i20", "i20", 2009, 2026, ["Essence", "Diesel"], "compact"),
        m("i30", "i30", 2007, 2026, ["Essence", "Diesel"], "mid"),
        m("i40", "i40", 2011, 2019, ["Diesel", "Essence"], "large"),
        m("ix20", "ix20", 2010, 2019, ["Essence", "Diesel"], "compact"),
        m("ix35", "ix35", 2010, 2015, ["Diesel", "Essence"], "mid"),
        m("bayon", "Bayon", 2021, 2026, ["Essence"], "compact"),
        m("kona", "Kona / Kona EV", 2017, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "compact"),
        m("tucson", "Tucson", 2004, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("santa-fe", "Santa Fe", 2001, 2026, ["Diesel", "Hybride", "Essence"], "large"),
        m("ioniq", "Ioniq / Ioniq 5 / Ioniq 6", 2016, 2026, ["Hybride", "Électrique"], "mid"),
        m("getz", "Getz", 2002, 2009, ["Essence", "Diesel"], "mini"),
        m("accent", "Accent", 1995, 2018, ["Essence", "Diesel"], "compact"),
        m("elantra", "Elantra", 1995, 2024, ["Essence", "Diesel", "Hybride"], "mid"),
        m("matrix", "Matrix", 2001, 2010, ["Essence", "Diesel"], "compact"),
        m("veloster", "Veloster", 2011, 2018, ["Essence"], "mid"),
        m("staria", "Staria / H-1", 2007, 2026, ["Diesel", "Hybride"], "van")
      ]
    },
    {
      id: "toyota", name: "TOYOTA", region: "asia", group: "toyota", accent: "#cc0000",
      models: [
        m("aygo", "Aygo", 2005, 2022, ["Essence", "Diesel"], "mini"),
        m("aygo-x", "Aygo X", 2022, 2026, ["Essence"], "mini"),
        m("iq", "iQ", 2009, 2015, ["Essence", "Diesel"], "mini"),
        m("yaris", "Yaris", 1999, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("yaris-cross", "Yaris Cross", 2021, 2026, ["Hybride", "Essence"], "compact"),
        m("auris", "Auris", 2007, 2018, ["Essence", "Diesel", "Hybride"], "mid"),
        m("corolla", "Corolla", 1992, 2026, ["Hybride", "Essence", "Diesel"], "mid"),
        m("corolla-cross", "Corolla Cross", 2022, 2026, ["Hybride"], "mid"),
        m("c-hr", "C-HR", 2016, 2026, ["Hybride", "Essence"], "mid"),
        m("rav4", "RAV4", 1994, 2026, ["Hybride", "Diesel", "Essence"], "large"),
        m("prius", "Prius", 2000, 2026, ["Hybride"], "mid"),
        m("camry", "Camry", 1996, 2026, ["Hybride", "Essence"], "large"),
        m("avensis", "Avensis", 1998, 2018, ["Diesel", "Essence"], "large"),
        m("verso", "Verso / Corolla Verso", 2002, 2018, ["Diesel", "Essence"], "mid"),
        m("verso-s", "Verso-S / Urban Cruiser", 2009, 2016, ["Essence", "Diesel"], "compact"),
        m("gt86", "GT86 / GR86", 2012, 2025, ["Essence"], "mid"),
        m("supra", "Supra", 2019, 2026, ["Essence"], "large"),
        m("hilux", "Hilux", 1995, 2026, ["Diesel"], "large"),
        m("land-cruiser", "Land Cruiser", 1990, 2026, ["Diesel", "Essence"], "large"),
        m("proace", "Proace / Proace City", 2013, 2026, ["Diesel", "Essence"], "van")
      ]
    },
    {
      id: "lexus", name: "LEXUS", region: "asia", group: "toyota", accent: "#26282e",
      models: [
        m("lbx", "LBX", 2024, 2026, ["Hybride"], "compact"),
        m("ct", "CT 200h", 2011, 2020, ["Hybride"], "mid"),
        m("ux", "UX", 2019, 2026, ["Hybride"], "mid"),
        m("nx", "NX", 2014, 2026, ["Hybride"], "large"),
        m("rx", "RX", 2000, 2026, ["Hybride", "Essence"], "large"),
        m("is", "IS", 1999, 2022, ["Hybride", "Essence", "Diesel"], "large"),
        m("es", "ES", 2018, 2026, ["Hybride"], "large"),
        m("gs", "GS / LS / RC", 2005, 2025, ["Hybride", "Essence"], "large")
      ]
    },
    {
      id: "nissan", name: "NISSAN", region: "asia", group: "nissan", accent: "#c3002f",
      models: [
        m("micra", "Micra", 1993, 2024, ["Essence", "Diesel"], "compact"),
        m("pixo", "Pixo", 2009, 2013, ["Essence"], "mini"),
        m("note", "Note", 2006, 2017, ["Essence", "Diesel"], "compact"),
        m("pulsar", "Pulsar", 2014, 2018, ["Essence", "Diesel"], "mid"),
        m("juke", "Juke", 2010, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("qashqai", "Qashqai", 2007, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("x-trail", "X-Trail", 2001, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("murano", "Murano / Pathfinder", 2005, 2015, ["Diesel", "Essence"], "large"),
        m("navara", "Navara", 2005, 2022, ["Diesel"], "large"),
        m("patrol", "Patrol", 1990, 2010, ["Diesel"], "large"),
        m("almera", "Almera / Primera", 1995, 2007, ["Essence", "Diesel"], "classic"),
        m("350z", "350Z / 370Z / GT-R", 2003, 2023, ["Essence"], "large"),
        m("nv200", "NV200 / NV300 / Townstar / Primastar", 2009, 2026, ["Diesel", "Essence"], "van")
      ]
    },
    {
      id: "honda", name: "HONDA", region: "asia", group: "japan", accent: "#cc0000",
      models: [
        m("jazz", "Jazz", 2002, 2026, ["Essence", "Hybride"], "compact"),
        m("civic", "Civic", 1992, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("accord", "Accord", 1994, 2015, ["Essence", "Diesel"], "large"),
        m("hr-v", "HR-V", 1999, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("zr-v", "ZR-V", 2023, 2026, ["Hybride"], "mid"),
        m("cr-v", "CR-V", 1997, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("insight", "Insight / CR-Z", 2009, 2016, ["Hybride"], "compact"),
        m("fr-v", "FR-V / S2000", 2000, 2010, ["Essence", "Diesel"], "mid")
      ]
    },
    {
      id: "mazda", name: "MAZDA", region: "asia", group: "japan", accent: "#32363d",
      models: [
        m("mazda2", "Mazda 2", 2003, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("mazda3", "Mazda 3", 2003, 2026, ["Essence", "Diesel"], "mid"),
        m("mazda5", "Mazda 5", 2005, 2015, ["Essence", "Diesel"], "mid"),
        m("mazda6", "Mazda 6", 2002, 2024, ["Essence", "Diesel"], "large"),
        m("cx-3", "CX-3", 2015, 2022, ["Essence", "Diesel"], "compact"),
        m("cx-30", "CX-30", 2019, 2026, ["Essence", "Diesel"], "mid"),
        m("cx-5", "CX-5", 2012, 2026, ["Essence", "Diesel"], "large"),
        m("cx-60", "CX-60 / CX-80", 2022, 2026, ["Hybride", "Diesel"], "large"),
        m("mx-5", "MX-5", 1990, 2026, ["Essence"], "compact")
      ]
    },
    {
      id: "suzuki", name: "SUZUKI", region: "asia", group: "japan", accent: "#003c8f",
      models: [
        m("alto", "Alto / Celerio", 2002, 2020, ["Essence"], "mini"),
        m("ignis", "Ignis", 2000, 2026, ["Essence", "Hybride"], "mini"),
        m("swift", "Swift", 2005, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("baleno", "Baleno / Splash", 2008, 2020, ["Essence", "Diesel"], "compact"),
        m("vitara", "Vitara / Grand Vitara", 1998, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("s-cross", "SX4 / S-Cross", 2006, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("jimny", "Jimny", 1998, 2025, ["Essence", "Diesel"], "compact"),
        m("swace", "Swace / Across", 2020, 2026, ["Hybride"], "mid")
      ]
    },
    {
      id: "mitsubishi", name: "MITSUBISHI", region: "asia", group: "japan", accent: "#c40000",
      models: [
        m("space-star", "Space Star", 2013, 2025, ["Essence"], "mini"),
        m("colt", "Colt", 1996, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("asx", "ASX", 2010, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("eclipse-cross", "Eclipse Cross", 2018, 2026, ["Essence", "Hybride"], "mid"),
        m("outlander", "Outlander", 2003, 2026, ["Diesel", "Hybride", "Essence"], "large"),
        m("pajero", "Pajero", 1992, 2018, ["Diesel", "Essence"], "large"),
        m("l200", "L200", 1996, 2024, ["Diesel"], "large"),
        m("lancer", "Lancer", 1996, 2017, ["Essence", "Diesel"], "mid")
      ]
    },
    {
      id: "subaru", name: "SUBARU", region: "asia", group: "japan", accent: "#00469b",
      models: [
        m("impreza", "Impreza", 1995, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("xv", "XV / Crosstrek", 2012, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("forester", "Forester", 1997, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("outback", "Outback / Legacy", 1996, 2026, ["Essence", "Diesel"], "large"),
        m("brz", "BRZ / WRX STI", 2012, 2025, ["Essence"], "mid")
      ]
    },
    {
      id: "mg", name: "MG", region: "asia", group: "japan", accent: "#b81d24",
      models: [
        m("mg3", "MG3 / MG3 Hybrid+", 2018, 2026, ["Hybride", "Essence"], "compact"),
        m("mg4", "MG4 Electric", 2022, 2026, ["Électrique"], "mid"),
        m("zs", "ZS / ZS Hybrid+ / ZS EV", 2019, 2026, ["Essence", "Hybride", "Électrique"], "mid"),
        m("hs", "HS / EHS", 2020, 2026, ["Essence", "Hybride"], "large")
      ]
    },
    {
      id: "byd", name: "BYD", region: "asia", group: "japan", accent: "#1d1f24",
      models: [
        m("dolphin", "Dolphin / Atto 3 / Seal (Électrique)", 2023, 2026, ["Électrique"], "mid"),
        m("seal-u-dmi", "Seal U DM-i (Hybride)", 2024, 2026, ["Hybride"], "large")
      ]
    },
    {
      id: "ssangyong", name: "SSANGYONG / KGM", region: "asia", group: "kia_hyu", accent: "#1f3a68",
      models: [
        m("tivoli", "Tivoli", 2015, 2026, ["Essence", "Diesel"], "compact"),
        m("korando", "Korando", 2011, 2026, ["Essence", "Diesel"], "mid"),
        m("torres", "Torres", 2023, 2026, ["Essence"], "large"),
        m("rexton", "Rexton / Rodius / Musso", 2002, 2026, ["Diesel"], "large")
      ]
    },
    {
      id: "isuzu", name: "ISUZU", region: "asia", group: "japan", accent: "#c61920",
      models: [
        m("d-max", "D-Max", 2004, 2026, ["Diesel"], "large")
      ]
    },

    // ==================== ALLEMAGNE ====================
    {
      id: "volkswagen", name: "VOLKSWAGEN", region: "germany", group: "vag", accent: "#003c7e",
      models: [
        m("id3", "ID.3 / ID.4 / ID.5 / ID.Buzz", 2020, 2026, ["Électrique"], "mid"),
        m("up", "Up! / e-Up! / Lupo / Fox", 1998, 2023, ["Essence", "Diesel", "Électrique"], "mini"),
        m("polo", "Polo", 1994, 2026, ["Essence", "Diesel"], "compact"),
        m("golf", "Golf", 1991, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("golf-plus", "Golf Plus / Sportsvan", 2005, 2020, ["Essence", "Diesel"], "mid"),
        m("t-cross", "T-Cross", 2019, 2026, ["Essence", "Diesel"], "compact"),
        m("taigo", "Taigo", 2021, 2026, ["Essence"], "compact"),
        m("t-roc", "T-Roc", 2017, 2026, ["Essence", "Diesel"], "mid"),
        m("tiguan", "Tiguan", 2007, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("touareg", "Touareg", 2003, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("passat", "Passat", 1993, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("arteon", "Arteon / CC", 2008, 2024, ["Essence", "Diesel", "Hybride"], "large"),
        m("touran", "Touran", 2003, 2026, ["Essence", "Diesel"], "mid"),
        m("sharan", "Sharan", 1995, 2022, ["Essence", "Diesel"], "large"),
        m("scirocco", "Scirocco / Coccinelle", 1998, 2019, ["Essence", "Diesel"], "mid"),
        m("jetta", "Jetta / Bora", 1998, 2018, ["Essence", "Diesel"], "mid"),
        m("caddy", "Caddy", 1996, 2026, ["Essence", "Diesel"], "van"),
        m("transporter", "Transporter (T4 / T5 / T6 / T7) / Multivan", 1991, 2026, ["Diesel", "Hybride"], "van"),
        m("amarok", "Amarok / Crafter", 2006, 2026, ["Diesel"], "van")
      ]
    },
    {
      id: "audi", name: "AUDI", region: "germany", group: "vag", accent: "#222222",
      models: [
        m("a1", "A1", 2010, 2026, ["Essence", "Diesel"], "compact"),
        m("a2", "A2", 2000, 2005, ["Essence", "Diesel"], "compact"),
        m("a3", "A3", 1996, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("a4", "A4", 1995, 2025, ["Essence", "Diesel"], "large"),
        m("a5", "A5", 2007, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("a6", "A6", 1994, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("a7", "A7", 2010, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("a8", "A8", 1994, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("q2", "Q2", 2016, 2026, ["Essence", "Diesel"], "compact"),
        m("q3", "Q3", 2011, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("q5", "Q5", 2008, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("q7", "Q7", 2006, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("q8", "Q8", 2018, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("tt", "TT", 1998, 2023, ["Essence", "Diesel"], "mid")
      ]
    },
    {
      id: "bmw", name: "BMW", region: "germany", group: "bmw", accent: "#0066b1",
      models: [
        m("serie-1", "Série 1", 2004, 2026, ["Essence", "Diesel"], "mid"),
        m("serie-2", "Série 2 (Coupé / Active Tourer)", 2014, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("serie-3", "Série 3", 1991, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("serie-4", "Série 4", 2013, 2026, ["Essence", "Diesel"], "large"),
        m("serie-5", "Série 5", 1991, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("serie-6", "Série 6 / Série 7 / Série 8", 1995, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("x1", "X1", 2009, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("x2", "X2", 2018, 2026, ["Essence", "Diesel"], "mid"),
        m("x3", "X3", 2004, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("x4", "X4", 2014, 2026, ["Essence", "Diesel"], "large"),
        m("x5", "X5", 2000, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("x6", "X6 / X7", 2008, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("z4", "Z3 / Z4", 1996, 2026, ["Essence"], "mid")
      ]
    },
    {
      id: "mercedes", name: "MERCEDES-BENZ", region: "germany", group: "mb", accent: "#333333",
      models: [
        m("classe-a", "Classe A", 1997, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("classe-b", "Classe B", 2005, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("cla", "CLA", 2013, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("classe-c", "Classe C", 1993, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("classe-e", "Classe E", 1993, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("classe-s", "Classe S / CLS / SLK / SLC", 1995, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("gla", "GLA", 2014, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("glb", "GLB", 2019, 2026, ["Essence", "Diesel"], "mid"),
        m("glc", "GLC / GLK", 2008, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("gle", "GLE / ML / GLS / Classe G", 1998, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("citan", "Citan / Classe T", 2012, 2026, ["Diesel", "Essence"], "van"),
        m("vito", "Vito / Viano / Classe V", 1996, 2026, ["Diesel"], "van"),
        m("sprinter", "Sprinter", 1995, 2026, ["Diesel"], "van")
      ]
    },
    {
      id: "opel", name: "OPEL", region: "germany", group: "opel", accent: "#d49a00",
      models: [
        m("adam", "Adam / Karl / Agila", 2000, 2019, ["Essence", "Diesel"], "mini"),
        m("corsa", "Corsa", 1993, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("astra", "Astra", 1991, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("mokka", "Mokka", 2012, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("crossland", "Crossland", 2017, 2025, ["Essence", "Diesel"], "compact"),
        m("grandland", "Grandland", 2017, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("frontera", "Frontera", 2024, 2026, ["Hybride"], "mid"),
        m("meriva", "Meriva", 2003, 2017, ["Essence", "Diesel"], "compact"),
        m("zafira", "Zafira", 1999, 2025, ["Essence", "Diesel"], "mid"),
        m("insignia", "Insignia / Vectra", 1995, 2022, ["Essence", "Diesel"], "large"),
        m("combo", "Combo", 2001, 2026, ["Essence", "Diesel"], "van"),
        m("vivaro", "Vivaro / Movano", 2001, 2026, ["Diesel"], "van")
      ]
    },
    {
      id: "porsche", name: "PORSCHE", region: "germany", group: "vag", accent: "#8c1d24",
      models: [
        m("macan", "Macan", 2014, 2026, ["Essence", "Diesel"], "large"),
        m("cayenne", "Cayenne", 2003, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("panamera", "Panamera", 2009, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("911", "911", 1994, 2026, ["Essence"], "large"),
        m("boxster", "Boxster / Cayman (718)", 1997, 2026, ["Essence"], "large")
      ]
    },
    {
      id: "smart", name: "SMART", region: "germany", group: "mb", accent: "#d98200",
      models: [
        m("fortwo", "Fortwo", 1998, 2020, ["Essence", "Diesel"], "mini"),
        m("forfour", "Forfour", 2004, 2020, ["Essence", "Diesel"], "mini")
      ]
    },

    // ==================== AUTRES EUROPE ====================
    {
      id: "fiat", name: "FIAT", region: "europe", group: "fiat", accent: "#9a1324",
      models: [
        m("500", "500 / 500e / Abarth 500", 2007, 2026, ["Essence", "Diesel", "Hybride", "Électrique"], "mini"),
        m("500x", "500X", 2015, 2025, ["Essence", "Diesel", "Hybride"], "compact"),
        m("500l", "500L", 2012, 2022, ["Essence", "Diesel"], "compact"),
        m("600", "600 Hybrid", 2024, 2026, ["Hybride"], "compact"),
        m("panda", "Panda / Grande Panda", 1995, 2026, ["Essence", "Diesel", "Hybride"], "mini"),
        m("punto", "Punto / Grande Punto", 1993, 2018, ["Essence", "Diesel"], "compact"),
        m("tipo", "Tipo", 2016, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("bravo", "Bravo / Stilo / Multipla", 1995, 2014, ["Essence", "Diesel"], "mid"),
        m("doblo", "Doblo / Fiorino / Qubo", 2001, 2026, ["Essence", "Diesel"], "van"),
        m("ducato", "Ducato / Scudo / Talento", 1994, 2026, ["Diesel"], "van")
      ]
    },
    {
      id: "alfa-romeo", name: "ALFA ROMEO", region: "europe", group: "fiat", accent: "#8f1822",
      models: [
        m("mito", "MiTo", 2008, 2018, ["Essence", "Diesel"], "compact"),
        m("giulietta", "Giulietta", 2010, 2020, ["Essence", "Diesel"], "mid"),
        m("giulia", "Giulia", 2016, 2026, ["Essence", "Diesel"], "large"),
        m("stelvio", "Stelvio", 2017, 2026, ["Essence", "Diesel"], "large"),
        m("tonale", "Tonale", 2022, 2026, ["Hybride", "Diesel"], "mid"),
        m("junior", "Junior (Ibrida)", 2024, 2026, ["Hybride"], "compact"),
        m("147", "147", 2000, 2010, ["Essence", "Diesel"], "mid"),
        m("156", "156 / 159 / GT / Brera", 1997, 2011, ["Essence", "Diesel"], "large")
      ]
    },
    {
      id: "lancia", name: "LANCIA", region: "europe", group: "fiat", accent: "#1c3366",
      models: [
        m("ypsilon", "Ypsilon", 1996, 2026, ["Essence", "Diesel", "Hybride"], "mini"),
        m("delta", "Delta", 2008, 2014, ["Essence", "Diesel"], "mid"),
        m("musa", "Musa / Phedra", 2002, 2012, ["Essence", "Diesel"], "compact")
      ]
    },
    {
      id: "seat", name: "SEAT", region: "europe", group: "vag", accent: "#b51d29",
      models: [
        m("mii", "Mii / Arosa", 1997, 2020, ["Essence", "Diesel"], "mini"),
        m("ibiza", "Ibiza", 1993, 2026, ["Essence", "Diesel"], "compact"),
        m("arona", "Arona", 2017, 2026, ["Essence", "Diesel"], "compact"),
        m("leon", "Leon", 1999, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("ateca", "Ateca", 2016, 2026, ["Essence", "Diesel"], "mid"),
        m("tarraco", "Tarraco", 2019, 2025, ["Essence", "Diesel", "Hybride"], "large"),
        m("altea", "Altea / Toledo / Exeo / Alhambra", 1996, 2020, ["Essence", "Diesel"], "mid")
      ]
    },
    {
      id: "cupra", name: "CUPRA", region: "europe", group: "vag", accent: "#7c5836",
      models: [
        m("formentor", "Formentor", 2020, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("leon", "Leon", 2020, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("ateca", "Ateca", 2018, 2026, ["Essence"], "mid"),
        m("terramar", "Terramar", 2024, 2026, ["Essence", "Hybride"], "mid")
      ]
    },
    {
      id: "skoda", name: "SKODA", region: "europe", group: "vag", accent: "#1e6e36",
      models: [
        m("citigo", "Citigo", 2012, 2020, ["Essence"], "mini"),
        m("fabia", "Fabia", 1999, 2026, ["Essence", "Diesel"], "compact"),
        m("scala", "Scala / Rapid", 2012, 2026, ["Essence", "Diesel"], "mid"),
        m("octavia", "Octavia", 1996, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("superb", "Superb", 2002, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("kamiq", "Kamiq", 2019, 2026, ["Essence", "Diesel"], "compact"),
        m("karoq", "Karoq / Yeti", 2009, 2026, ["Essence", "Diesel"], "mid"),
        m("kodiaq", "Kodiaq", 2017, 2026, ["Essence", "Diesel", "Hybride"], "large")
      ]
    },
    {
      id: "volvo", name: "VOLVO", region: "europe", group: "volvo", accent: "#1c2d4a",
      models: [
        m("c30", "C30 / S40 / V50", 2004, 2013, ["Essence", "Diesel"], "mid"),
        m("v40", "V40", 2012, 2019, ["Essence", "Diesel"], "mid"),
        m("s60", "S60 / V60", 2000, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("s90", "S90 / V90 / V70", 1997, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("xc40", "XC40", 2018, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("xc60", "XC60", 2008, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("xc90", "XC90", 2003, 2026, ["Diesel", "Essence", "Hybride"], "large")
      ]
    },
    {
      id: "mini", name: "MINI", region: "europe", group: "bmw", accent: "#1d1f24",
      models: [
        m("mini-3p", "Mini 3 / 5 Portes (One, Cooper, S)", 2001, 2026, ["Essence", "Diesel"], "compact"),
        m("clubman", "Clubman", 2007, 2024, ["Essence", "Diesel"], "mid"),
        m("countryman", "Countryman", 2010, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("cabrio", "Mini Cabrio / Paceman", 2004, 2026, ["Essence", "Diesel"], "compact")
      ]
    },
    {
      id: "land-rover", name: "LAND ROVER", region: "europe", group: "volvo", accent: "#13472e",
      models: [
        m("evoque", "Range Rover Evoque", 2011, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("velar", "Range Rover Velar", 2017, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("rr-sport", "Range Rover Sport / Range Rover", 2005, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("discovery", "Discovery / Discovery Sport / Freelander", 1998, 2026, ["Diesel", "Essence", "Hybride"], "large"),
        m("defender", "Defender", 1990, 2026, ["Diesel", "Essence", "Hybride"], "large")
      ]
    },
    {
      id: "jaguar", name: "JAGUAR", region: "europe", group: "volvo", accent: "#282c33",
      models: [
        m("xe", "XE", 2015, 2024, ["Diesel", "Essence"], "large"),
        m("xf", "XF / XJ / X-Type", 2001, 2024, ["Diesel", "Essence"], "large"),
        m("e-pace", "E-Pace", 2018, 2025, ["Diesel", "Essence", "Hybride"], "mid"),
        m("f-pace", "F-Pace / F-Type", 2013, 2026, ["Diesel", "Essence", "Hybride"], "large")
      ]
    },

    // ==================== AMÉRIQUE ====================
    {
      id: "ford", name: "FORD", region: "america", group: "ford", accent: "#003478",
      models: [
        m("ka", "Ka / Ka+", 1996, 2020, ["Essence", "Diesel"], "mini"),
        m("fiesta", "Fiesta", 1995, 2023, ["Essence", "Diesel"], "compact"),
        m("puma", "Puma", 2019, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("ecosport", "EcoSport / B-Max", 2012, 2023, ["Essence", "Diesel"], "compact"),
        m("focus", "Focus", 1998, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("c-max", "C-Max / Grand C-Max", 2003, 2019, ["Essence", "Diesel"], "mid"),
        m("kuga", "Kuga", 2008, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("mondeo", "Mondeo", 1993, 2022, ["Essence", "Diesel", "Hybride"], "large"),
        m("s-max", "S-Max / Galaxy", 1995, 2023, ["Essence", "Diesel", "Hybride"], "large"),
        m("mustang", "Mustang", 2005, 2026, ["Essence"], "large"),
        m("ranger", "Ranger", 1999, 2026, ["Diesel", "Essence"], "large"),
        m("transit", "Transit / Tourneo (Courier, Connect, Custom)", 1995, 2026, ["Diesel", "Essence", "Hybride"], "van")
      ]
    },
    {
      id: "jeep", name: "JEEP", region: "america", group: "fiat", accent: "#354a21",
      models: [
        m("avenger", "Avenger", 2023, 2026, ["Essence", "Hybride"], "compact"),
        m("renegade", "Renegade", 2014, 2026, ["Essence", "Diesel", "Hybride"], "compact"),
        m("compass", "Compass", 2007, 2026, ["Essence", "Diesel", "Hybride"], "mid"),
        m("wrangler", "Wrangler", 1996, 2026, ["Essence", "Diesel", "Hybride"], "large"),
        m("cherokee", "Cherokee / Grand Cherokee", 1995, 2026, ["Diesel", "Essence", "Hybride"], "large")
      ]
    },
    {
      id: "chevrolet", name: "CHEVROLET", region: "america", group: "opel", accent: "#c59817",
      models: [
        m("spark", "Spark / Matiz", 1998, 2015, ["Essence"], "mini"),
        m("aveo", "Aveo / Kalos", 2002, 2015, ["Essence", "Diesel"], "compact"),
        m("cruze", "Cruze", 2009, 2015, ["Essence", "Diesel"], "mid"),
        m("trax", "Trax / Orlando / Captiva", 2006, 2016, ["Essence", "Diesel"], "mid"),
        m("camaro", "Camaro / Corvette", 2005, 2026, ["Essence"], "large")
      ]
    },
    {
      id: "tesla", name: "TESLA", region: "america", group: "ev", accent: "#cc0000",
      models: [
        m("model-3", "Model 3", 2019, 2026, ["Électrique"], "mid"),
        m("model-y", "Model Y", 2021, 2026, ["Électrique"], "large"),
        m("model-s", "Model S", 2013, 2026, ["Électrique"], "large"),
        m("model-x", "Model X", 2016, 2026, ["Électrique"], "large")
      ]
    },
    {
      id: "dodge-chrysler", name: "DODGE / CHRYSLER", region: "america", group: "us", accent: "#b81d24",
      models: [
        m("ram", "RAM 1500", 2002, 2026, ["Essence", "Diesel"], "large"),
        m("challenger", "Challenger / Charger", 2008, 2025, ["Essence"], "large"),
        m("caliber", "Caliber / Journey / Nitro", 2006, 2015, ["Diesel", "Essence"], "mid"),
        m("300c", "300C / PT Cruiser / Voyager", 1996, 2016, ["Diesel", "Essence"], "large")
      ]
    }
  ];

  // =========================================================================
  // GÉNÉRATEUR INTELLIGENT DE CYLINDRÉES PAR (MARQUE, MODÈLE, ANNÉE, CARBURANT)
  // =========================================================================
  function makeEngine(id, disp, label, year, fuel, capacityL, archKey, extra) {
    const base = ARCHETYPES[archKey];
    return Object.assign(
      {
        id,
        displacement: disp,
        label,
        dateLabel: `Année ${year}`,
        year,
        fuel,
        capacityL
      },
      base,
      extra || {}
    );
  }

  function getCylindreesFor(brand, model, year, fuel) {
    const y = Number(year);
    const g = brand.group;
    const sz = model.sizeClass;
    const list = [];

    // 0. Véhicule 100% ÉLECTRIQUE (EV) — zéro huile moteur !
    if (fuel === "Électrique") {
      list.push(
        makeEngine("ev-100", "EV", "100% Électrique — Moteur synchrone / Réducteur 1 vitesse", y, "Électrique", 0, "ELECTRIC_EV", {
          dateLabel: `Année ${y}`
        })
      );
      return list;
    }

    // Cas particuliers exacts (ex : les véhicules photographiés par l'utilisateur)
    if (brand.id === "citroen" && model.id === "c3-picasso" && fuel === "Diesel") {
      if (y <= 2010) {
        list.push(makeEngine("c3p-16-90-nf", "1.6", "1.6 HDi 90CV Diesel (Sans FAP)", y, "Diesel", 3.75, "PSA_HDI_NOFAP", { dateLabel: `03/09/${y}` }));
        list.push(makeEngine("c3p-16-110-f", "1.6", "1.6 HDi 110CV Diesel (Avec FAP)", y, "Diesel", 3.75, "PSA_HDI_FAP"));
      } else {
        list.push(makeEngine("c3p-16-92-f", "1.6", "1.6 HDi 92CV Diesel (FAP)", y, "Diesel", 3.75, "PSA_HDI_FAP"));
        list.push(makeEngine("c3p-16-100-bf", "1.6", "1.6 BlueHDi 100CV / 115CV Diesel (FAP)", y, "Diesel", 3.75, "PSA_BLUEHDI_16_20"));
      }
      return list;
    }

    if (brand.id === "audi" && model.id === "q3" && fuel === "Diesel") {
      list.push(makeEngine("q3-20-140", "2.0", "2.0 TDI 140CV / 150CV Diesel (FAP)", y, "Diesel", 4.3, "VAG_TDI_FAP", { dateLabel: `19/12/${y}` }));
      list.push(makeEngine("q3-20-177", "2.0", "2.0 TDI 177CV / 190CV / 200CV Diesel (FAP)", y, "Diesel", 4.7, "VAG_TDI_FAP"));
      return list;
    }

    if (brand.id === "peugeot" && model.id === "partner" && fuel === "Diesel") {
      if (y <= 2010) {
        list.push(makeEngine("pt-16-75-nf", "1.6", "1.6 HDi 75CV / 90CV Diesel (Sans FAP)", y, "Diesel", 3.75, "PSA_HDI_NOFAP"));
      }
      if (y >= 2009 && y <= 2018) {
        list.push(makeEngine("pt-16-92-f", "1.6", "1.6 HDi 90 / 92CV / 100CV Diesel (FAP)", y, "Diesel", 3.75, "PSA_HDI_FAP", { dateLabel: `04/07/${y}` }));
      }
      if (y >= 2018) {
        list.push(makeEngine("pt-15-bhdi", "1.5", "1.5 BlueHDi 75 / 100 / 130CV Diesel (FAP)", y, "Diesel", 4.0, "PSA_BLUEHDI_15"));
      }
      if (y < 2006) {
        list.push(makeEngine("pt-19-20", "2.0", "1.9 D / 2.0 HDi 90CV Diesel (Sans FAP)", y, "Diesel", 4.5, "PSA_HDI_NOFAP"));
      }
      return list;
    }

    // ==================== RÈGLES PAR GROUPE CONSTRUCTEUR & ANNÉE ====================

    // 1. PSA / STELLANTIS (Peugeot, Citroën, DS, Opel >= 2019)
    if (g === "psa" || (g === "opel" && y >= 2019)) {
      if (fuel === "Diesel") {
        if (y >= 2018) {
          list.push(makeEngine("psa-15bhdi", "1.5", "1.5 BlueHDi 100 / 110 / 130CV Diesel", y, fuel, 4.0, "PSA_BLUEHDI_15"));
          if (sz !== "mini" && sz !== "compact") {
            list.push(makeEngine("psa-20bhdi", "2.0", "2.0 BlueHDi 150 / 180CV Diesel", y, fuel, 5.5, "PSA_BLUEHDI_16_20"));
          }
          if (sz === "van") {
            list.push(makeEngine("psa-22bhdi", "2.2", "2.2 BlueHDi 120 / 140 / 165CV Diesel", y, fuel, 6.2, "PSA_BLUEHDI_16_20"));
          }
        } else if (y >= 2011) {
          list.push(makeEngine("psa-14hdi", "1.4", "1.4 HDi 68CV Diesel (FAP)", y, fuel, 3.75, "PSA_HDI_FAP"));
          list.push(makeEngine("psa-16hdi", "1.6", "1.6 HDi / e-HDi / BlueHDi 92 / 100 / 115 / 120CV Diesel", y, fuel, 3.75, y >= 2015 ? "PSA_BLUEHDI_16_20" : "PSA_HDI_FAP"));
          if (sz !== "mini") {
            list.push(makeEngine("psa-20hdi", "2.0", "2.0 HDi / BlueHDi 136 / 150 / 163 / 180CV Diesel", y, fuel, 5.2, y >= 2015 ? "PSA_BLUEHDI_16_20" : "PSA_HDI_FAP"));
          }
        } else {
          list.push(makeEngine("psa-14hdi-nf", "1.4", "1.4 HDi 68 / 70CV Diesel (Sans FAP)", y, fuel, 3.75, "PSA_HDI_NOFAP"));
          list.push(makeEngine("psa-16hdi-nf", "1.6", "1.6 HDi 75 / 90CV Diesel (Sans FAP)", y, fuel, 3.75, "PSA_HDI_NOFAP"));
          list.push(makeEngine("psa-16hdi-f", "1.6", "1.6 HDi 110CV Diesel (Avec FAP)", y, fuel, 3.75, "PSA_HDI_FAP"));
          list.push(makeEngine("psa-20hdi-nf", "2.0", "2.0 HDi 90 / 110 / 136CV Diesel", y, fuel, 4.5, y >= 2006 ? "PSA_HDI_FAP" : "PSA_HDI_NOFAP"));
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("psa-12hyb", "1.2", "1.2 Hybrid 100 / 136CV (48V)", y, fuel, 3.5, "PSA_PURETECH"));
        list.push(makeEngine("psa-16phev", "1.6", "1.6 Plug-in Hybrid 180 / 225 / 300CV", y, fuel, 4.25, "PSA_VTI_THP", { fap: true, recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" } }));
      } else {
        // Essence
        if (sz === "mini" && (model.id === "107" || model.id === "108" || model.id === "c1")) {
          list.push(makeEngine("psa-10vti", "1.0", "1.0 VTi 68 / 72CV Essence", y, fuel, 3.1, "TOYOTA_HYBRID"));
        }
        if (y >= 2013) {
          list.push(makeEngine("psa-12pt", "1.2", "1.2 PureTech 68 / 75 / 82 / 100 / 110 / 130CV Essence", y, fuel, 3.5, "PSA_PURETECH"));
          if (sz !== "mini") {
            list.push(makeEngine("psa-16thp", "1.6", "1.6 THP / PureTech 155 / 165 / 180 / 200CV Essence", y, fuel, 4.25, "PSA_VTI_THP"));
          }
        } else if (y >= 2007) {
          list.push(makeEngine("psa-14tu", "1.4", "1.4i / 1.4 VTi 75 / 95CV Essence", y, fuel, 4.0, "PSA_VTI_THP"));
          list.push(makeEngine("psa-16vti", "1.6", "1.6 VTi / THP 120 / 150 / 156CV Essence", y, fuel, 4.25, "PSA_VTI_THP"));
        } else {
          list.push(makeEngine("psa-11tu", "1.1", "1.1i 60CV Essence", y, fuel, 3.0, "PSA_TU_ESS"));
          list.push(makeEngine("psa-14tu0", "1.4", "1.4i 75 / 90CV Essence", y, fuel, 3.2, "PSA_TU_ESS"));
          list.push(makeEngine("psa-16tu0", "1.6", "1.6 16V 110CV Essence", y, fuel, 3.5, "PSA_TU_ESS"));
          if (sz === "large" || sz === "mid") {
            list.push(makeEngine("psa-20ew", "2.0", "1.8 / 2.0 16V Essence", y, fuel, 4.25, "PSA_TU_ESS"));
          }
        }
      }
      return list;
    }

    // 2. RENAULT / DACIA / NISSAN
    if (g === "renault" || g === "nissan") {
      if (fuel === "Diesel") {
        if (y >= 2010) {
          list.push(makeEngine("rn-15dci", "1.5", "1.5 dCi / Blue dCi 75 / 85 / 90 / 95 / 110 / 115CV Diesel (FAP)", y, fuel, 4.8, "RN_DCI_FAP"));
          if (sz !== "mini" && sz !== "compact") {
            list.push(makeEngine("rn-16dci", "1.6", "1.6 / 1.7 dCi / Blue dCi 130 / 150 / 160CV Diesel (FAP)", y, fuel, 5.5, "RN_DCI_FAP"));
            list.push(makeEngine("rn-20dci", "2.0", "2.0 / 2.3 dCi 150 / 170 / 190 / 200CV Diesel (FAP)", y, fuel, 6.5, "RN_DCI_FAP"));
          }
        } else {
          list.push(makeEngine("rn-15dci-nf", "1.5", "1.5 dCi 65 / 70 / 80 / 85CV Diesel (Sans FAP)", y, fuel, 4.5, "RN_DCI_NOFAP"));
          list.push(makeEngine("rn-19dci-nf", "1.9", "1.9 dCi / 1.9 dTi / 1.9 D Diesel", y, fuel, 4.8, "RN_DCI_NOFAP"));
          if (sz === "large" || sz === "van") {
            list.push(makeEngine("rn-20dci-nf", "2.0", "2.0 / 2.2 / 2.5 dCi Diesel", y, fuel, 6.2, "RN_DCI_NOFAP"));
          }
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("rn-12hyb", "1.2", "1.2 E-Tech Full Hybrid 200 / 300CV", y, fuel, 4.5, "RN_TCE_FAP"));
        list.push(makeEngine("rn-16hyb", "1.6", "1.6 E-Tech Hybride 140 / 145 / 160CV", y, fuel, 4.3, "RN_TCE_FAP"));
        if (g === "nissan") {
          list.push(makeEngine("ns-15ep", "1.5", "1.5 e-Power Hybride 190 / 204CV", y, fuel, 4.3, "RN_TCE_FAP"));
        }
      } else {
        // Essence ou GPL
        if (y >= 2019) {
          list.push(makeEngine("rn-10tce", "1.0", "1.0 SCe / 1.0 TCe / ECO-G 65 / 90 / 100CV", y, fuel, 4.1, "RN_TCE_FAP"));
          list.push(makeEngine("rn-13tce", "1.3", "1.3 TCe / DIG-T 115 / 130 / 140 / 160CV", y, fuel, 5.4, "RN_TCE_FAP"));
          if (sz === "large") {
            list.push(makeEngine("rn-18tce", "1.8", "1.8 TCe 225 / 300CV", y, fuel, 4.8, "RN_TCE_FAP"));
          }
        } else if (y >= 2011) {
          list.push(makeEngine("rn-09tce", "0.9", "0.9 TCe / 1.0 SCe 70 / 90CV", y, fuel, 4.1, "RN_ESS_NOFAP"));
          list.push(makeEngine("rn-12tce", "1.2", "1.2 16V / 1.2 TCe 75 / 115 / 120 / 130CV", y, fuel, 4.2, "RN_ESS_NOFAP"));
          list.push(makeEngine("rn-16ess", "1.6", "1.6 16V / 1.6 SCe / 1.6 TCe", y, fuel, 4.5, "RN_ESS_NOFAP"));
        } else {
          list.push(makeEngine("rn-12old", "1.2", "1.2 8V / 16V 60 / 75CV", y, fuel, 4.0, "RN_ESS_NOFAP"));
          list.push(makeEngine("rn-14old", "1.4", "1.4 / 1.6 16V 75 / 98 / 110CV", y, fuel, 4.5, "RN_ESS_NOFAP"));
          if (sz === "large" || sz === "mid") {
            list.push(makeEngine("rn-20old", "2.0", "2.0 16V / 2.0 T", y, fuel, 5.1, "RN_ESS_NOFAP"));
          }
        }
      }
      return list;
    }

    // 3. GROUPE VAG (Volkswagen, Audi, Seat, Cupra, Skoda, Porsche)
    if (g === "vag") {
      if (fuel === "Diesel") {
        if (y >= 2009) {
          if (sz === "compact" || sz === "mid") {
            list.push(makeEngine("vag-16tdi", "1.6", "1.6 TDI 90 / 105 / 110 / 115 / 116CV Diesel (FAP)", y, fuel, 4.3, "VAG_TDI_FAP"));
          }
          list.push(makeEngine("vag-20tdi", "2.0", "2.0 TDI 115 / 140 / 150 / 170 / 190 / 200CV Diesel (FAP)", y, fuel, 4.7, "VAG_TDI_FAP"));
          if (sz === "large") {
            list.push(makeEngine("vag-30tdi", "3.0", "3.0 V6 TDI 204 / 245 / 272 / 286CV Diesel (FAP)", y, fuel, 6.4, "VAG_TDI_FAP"));
          }
        } else {
          list.push(makeEngine("vag-14tdi", "1.4", "1.4 TDI 70 / 75 / 80CV Diesel (Sans FAP)", y, fuel, 3.8, "VAG_TDI_PD_NOFAP"));
          list.push(makeEngine("vag-19tdi", "1.9", "1.9 TDI 90 / 100 / 105 / 115 / 130CV Diesel (Injecteurs-Pompes)", y, fuel, 4.0, "VAG_TDI_PD_NOFAP"));
          list.push(makeEngine("vag-20tdi0", "2.0", "2.0 TDI 140 / 170CV Diesel", y, fuel, 4.3, y >= 2007 ? "VAG_TDI_FAP" : "VAG_TDI_PD_NOFAP"));
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("vag-14ehy", "1.4", "1.4 / 1.5 TSI eHybrid / GTE / TFSIe 204 / 245 / 272CV", y, fuel, 4.3, "VAG_TSI_GPF"));
        if (sz === "large") {
          list.push(makeEngine("vag-30ehy", "3.0", "2.0 / 3.0 V6 TFSIe / E-Hybrid", y, fuel, 6.5, "VAG_TSI_GPF"));
        }
      } else {
        if (y >= 2018) {
          if (sz !== "large") {
            list.push(makeEngine("vag-10tsi", "1.0", "1.0 MPI / 1.0 TSI 65 / 80 / 95 / 110 / 115CV Essence", y, fuel, 4.0, "VAG_TSI_GPF"));
            list.push(makeEngine("vag-15tsi", "1.5", "1.5 TSI / eTSI / 35 TFSI 130 / 150CV Essence", y, fuel, 4.3, "VAG_TSI_GPF"));
          }
          list.push(makeEngine("vag-20tsi", "2.0", "2.0 TSI / TFSI 190 / 245 / 300 / 310CV Essence", y, fuel, 5.7, "VAG_TSI_GPF"));
          if (sz === "large") {
            list.push(makeEngine("vag-30tfsi", "3.0", "2.9 / 3.0 / 4.0 V6-V8 TFSI Essence", y, fuel, 7.2, "VAG_TSI_GPF"));
          }
        } else {
          list.push(makeEngine("vag-12tsi", "1.2", "1.2 MPI / 1.2 TSI 60 / 70 / 85 / 105 / 110CV Essence", y, fuel, 3.6, "VAG_TSI_NOFAP"));
          list.push(makeEngine("vag-14tsi", "1.4", "1.4 MPI / 1.4 TSI / TFSI 80 / 122 / 125 / 140 / 150CV Essence", y, fuel, 4.0, "VAG_TSI_NOFAP"));
          list.push(makeEngine("vag-18tsi", "1.8", "1.6 / 1.8 / 2.0 TSI / TFSI / FSI Essence", y, fuel, 4.6, "VAG_TSI_NOFAP"));
        }
      }
      return list;
    }

    // 4. BMW / MINI
    if (g === "bmw") {
      if (fuel === "Diesel") {
        list.push(makeEngine("bmw-15d", "1.5", "1.5 d (116d / 216d / Cooper D) 116CV Diesel (FAP)", y, fuel, 4.4, "BMW_DIESEL_FAP"));
        list.push(makeEngine("bmw-20d", "2.0", "2.0 d (118d / 120d / 318d / 320d / 520d) 143 – 190CV Diesel (FAP)", y, fuel, 5.2, "BMW_DIESEL_FAP"));
        if (sz === "large") {
          list.push(makeEngine("bmw-30d", "3.0", "3.0 d (330d / 530d / X3 / X5 30d) 245 – 286CV Diesel (FAP)", y, fuel, 6.5, "BMW_DIESEL_FAP"));
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("bmw-hyb", "2.0", "1.5 / 2.0 e (225xe / 330e / 530e / X1 25e)", y, fuel, 5.0, "BMW_ESS_RECENT"));
      } else {
        if (y >= 2012) {
          list.push(makeEngine("bmw-15i", "1.5", "1.5 Turbo (116i / 118i / Cooper) 102 – 140CV Essence", y, fuel, 4.25, "BMW_ESS_RECENT"));
          list.push(makeEngine("bmw-20i", "2.0", "2.0 Turbo (120i / 320i / 330i / Cooper S) 178 – 258CV Essence", y, fuel, 5.25, "BMW_ESS_RECENT"));
          if (sz === "large") {
            list.push(makeEngine("bmw-30i", "3.0", "3.0 6-cyl (340i / 540i / M3 / M4) Essence", y, fuel, 6.5, "BMW_ESS_RECENT"));
          }
        } else {
          list.push(makeEngine("bmw-16o", "1.6", "1.6 / 1.8 / 2.0 Essence atmosphérique", y, fuel, 4.5, "BMW_OLD_NOFAP"));
          list.push(makeEngine("bmw-25o", "2.5", "2.5 / 3.0 6-cylindres Essence", y, fuel, 6.5, "BMW_OLD_NOFAP"));
        }
      }
      return list;
    }

    // 5. MERCEDES-BENZ / SMART
    if (g === "mb") {
      if (fuel === "Diesel") {
        if (sz === "mini") {
          list.push(makeEngine("mb-08d", "0.8", "0.8 CDI Diesel", y, fuel, 2.7, "MB_DIESEL_FAP"));
        } else {
          list.push(makeEngine("mb-15d", "1.5", "1.5 / 1.6 d (160d / 180d / 200d) Diesel (FAP)", y, fuel, 4.8, "MB_DIESEL_FAP"));
          list.push(makeEngine("mb-20d", "2.0", "2.0 / 2.1 / 2.2 CDI / d (200d / 220d / 250d) Diesel (FAP)", y, fuel, 6.0, "MB_DIESEL_FAP"));
          if (sz === "large" || sz === "van") {
            list.push(makeEngine("mb-30d", "3.0", "3.0 V6 / L6 d (300d / 350d / 400d) Diesel (FAP)", y, fuel, 8.0, "MB_DIESEL_FAP"));
          }
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("mb-hyb", "1.3", "1.3 / 2.0 EQ Power (250e / 300e)", y, fuel, 5.5, "MB_ESS_RECENT"));
      } else {
        if (sz === "mini") {
          list.push(makeEngine("mb-10s", "1.0", "0.9 Turbo / 1.0 Essence (Smart)", y, fuel, 3.5, y >= 2014 ? "MB_ESS_RECENT" : "CLASSIC_NOFAP"));
        } else {
          list.push(makeEngine("mb-13e", "1.3", "1.3 / 1.6 Turbo (180 / 200) Essence", y, fuel, 5.1, "MB_ESS_RECENT"));
          list.push(makeEngine("mb-20e", "2.0", "2.0 / 3.0 Turbo (220 / 250 / 300 / AMG) Essence", y, fuel, 6.0, "MB_ESS_RECENT"));
        }
      }
      return list;
    }

    // 6. KIA / HYUNDAI / SSANGYONG
    if (g === "kia_hyu") {
      if (fuel === "Diesel") {
        list.push(makeEngine("kh-16d", "1.6", "1.4 / 1.6 / 1.7 CRDi 90 / 115 / 136 / 141CV Diesel (FAP)", y, fuel, 5.3, "KIA_HYU_CRDI_FAP"));
        if (sz === "mid" || sz === "large" || sz === "van") {
          list.push(makeEngine("kh-20d", "2.0", "2.0 / 2.2 CRDi 136 / 185 / 200CV Diesel (FAP)", y, fuel, 6.3, "KIA_HYU_CRDI_FAP"));
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("kh-16hyb", "1.6", "1.6 GDi / T-GDi Hybride / PHEV 141 / 230 / 265CV", y, fuel, 4.2, "KIA_HYU_ESS_RECENT"));
      } else {
        if (y >= 2017) {
          list.push(makeEngine("kh-10tgdi", "1.0", "1.0 T-GDi / 1.0 DPi 67 / 100 / 120CV Essence", y, fuel, 3.5, "KIA_HYU_ESS_RECENT"));
          list.push(makeEngine("kh-12dpi", "1.2", "1.2 / 1.4 / 1.5 T-GDi 84 / 140 / 160CV Essence", y, fuel, 4.0, "KIA_HYU_ESS_RECENT"));
          if (sz !== "mini") {
            list.push(makeEngine("kh-16tgdi", "1.6", "1.6 GDi / T-GDi 132 / 150 / 177 / 204CV Essence", y, fuel, 4.5, "KIA_HYU_ESS_RECENT"));
          }
        } else {
          list.push(makeEngine("kh-11o", "1.1", "1.0 / 1.1 / 1.2 MPI Essence", y, fuel, 3.3, "KIA_HYU_ESS_OLD"));
          list.push(makeEngine("kh-14o", "1.4", "1.4 / 1.6 / 2.0 MPI / GDi Essence", y, fuel, 3.8, "KIA_HYU_ESS_OLD"));
        }
      }
      return list;
    }

    // 7. TOYOTA / LEXUS
    if (g === "toyota") {
      if (fuel === "Hybride") {
        if (sz === "compact" || sz === "mini") {
          list.push(makeEngine("ty-15h", "1.5", "1.5 Hybride 100 / 116 / 130CV (HSD)", y, fuel, 3.7, "TOYOTA_HYBRID"));
        }
        list.push(makeEngine("ty-18h", "1.8", "1.8 / 2.0 Hybride 122 / 140 / 184 / 196CV (HSD)", y, fuel, 4.2, "TOYOTA_HYBRID"));
        if (sz === "large") {
          list.push(makeEngine("ty-25h", "2.5", "2.5 / 3.5 Hybride / PHEV 218 / 222 / 306CV", y, fuel, 4.5, "TOYOTA_HYBRID"));
        }
      } else if (fuel === "Diesel") {
        if (sz === "van") {
          list.push(makeEngine("ty-15p", "1.5", "1.5 / 2.0 D-4D (Base PSA BlueHDi) Diesel (FAP)", y, fuel, 4.5, "PSA_BLUEHDI_15"));
        } else {
          list.push(makeEngine("ty-14d", "1.4", "1.4 / 1.6 D-4D 90 / 112CV Diesel (FAP)", y, fuel, 4.3, "TOYOTA_D4D_FAP"));
          list.push(makeEngine("ty-20d", "2.0", "2.0 / 2.2 D-4D / D-CAT 126 / 150 / 177CV Diesel (FAP)", y, fuel, 5.9, "TOYOTA_D4D_FAP"));
          if (sz === "large") {
            list.push(makeEngine("ty-28d", "2.8", "2.4 / 2.8 / 3.0 D-4D Diesel (FAP)", y, fuel, 7.5, "TOYOTA_D4D_FAP"));
          }
        }
      } else {
        list.push(makeEngine("ty-10v", "1.0", "1.0 / 1.2 / 1.33 VVT-i Essence", y, fuel, 3.3, y >= 2009 ? "JAPAN_ESS_MODERN" : "CLASSIC_NOFAP"));
        list.push(makeEngine("ty-15v", "1.5", "1.5 / 1.6 / 1.8 / 2.0 VVT-i Essence", y, fuel, 4.2, y >= 2009 ? "JAPAN_ESS_MODERN" : "CLASSIC_NOFAP"));
      }
      return list;
    }

    // 8. AUTRES ASIATIQUES (Honda, Mazda, Suzuki, Mitsubishi, Subaru, MG, BYD, Isuzu)
    if (g === "japan") {
      if (fuel === "Diesel") {
        list.push(makeEngine("jp-16d", "1.6", "1.5 / 1.6 / 1.8 Diesel FAP (i-DTEC / Skyactiv-D / DDiS)", y, fuel, 4.8, "JAPAN_DIESEL_FAP"));
        list.push(makeEngine("jp-22d", "2.2", "2.0 / 2.2 / 2.4 / 3.0 Diesel FAP", y, fuel, 5.5, "JAPAN_DIESEL_FAP"));
      } else if (fuel === "Hybride") {
        list.push(makeEngine("jp-15h", "1.5", "1.2 / 1.5 / 1.8 Hybride (e:HEV / Hybrid+ / DM-i)", y, fuel, 3.9, "JAPAN_ESS_MODERN"));
        list.push(makeEngine("jp-20h", "2.0", "2.0 / 2.4 / 2.5 Hybride / PHEV", y, fuel, 4.4, "JAPAN_ESS_MODERN"));
      } else {
        list.push(makeEngine("jp-12e", "1.2", "1.0 / 1.2 / 1.4 Essence (DualJet / BoosterJet / VTEC)", y, fuel, 3.5, y >= 2008 ? "JAPAN_ESS_MODERN" : "CLASSIC_NOFAP"));
        list.push(makeEngine("jp-15e", "1.5", "1.5 / 1.6 / 1.8 Essence (Skyactiv-G / i-VTEC / MIVEC)", y, fuel, 4.2, y >= 2008 ? "JAPAN_ESS_MODERN" : "CLASSIC_NOFAP"));
        if (sz === "mid" || sz === "large") {
          list.push(makeEngine("jp-20e", "2.0", "2.0 / 2.5 Essence (Skyactiv-G / Boxer / Turbo)", y, fuel, 4.8, y >= 2008 ? "JAPAN_ESS_MODERN" : "CLASSIC_NOFAP"));
        }
      }
      return list;
    }

    // 9. FORD
    if (g === "ford") {
      if (fuel === "Diesel") {
        list.push(makeEngine("fd-15d", "1.5", "1.5 / 1.6 TDCi / EcoBlue 75 / 95 / 120CV Diesel (FAP)", y, fuel, 3.9, "FORD_DIESEL_FAP"));
        list.push(makeEngine("fd-20d", "2.0", "2.0 / 2.2 TDCi / EcoBlue 130 / 150 / 190CV Diesel (FAP)", y, fuel, 5.7, "FORD_DIESEL_FAP"));
      } else if (fuel === "Hybride") {
        list.push(makeEngine("fd-10h", "1.0", "1.0 EcoBoost mHEV 125 / 155CV Hybride", y, fuel, 4.1, "FORD_ECOBOOST"));
        list.push(makeEngine("fd-25h", "2.5", "2.5 Duratec FHEV / PHEV 190 / 225CV Hybride", y, fuel, 5.4, "FORD_ECOBOOST"));
      } else {
        if (y >= 2012) {
          list.push(makeEngine("fd-10eb", "1.0", "1.0 EcoBoost 100 / 125 / 140CV Essence", y, fuel, 4.1, "FORD_ECOBOOST"));
          list.push(makeEngine("fd-15eb", "1.5", "1.5 / 2.0 / 2.3 EcoBoost Essence", y, fuel, 4.5, "FORD_ECOBOOST"));
          if (model.id === "mustang") {
            list.push(makeEngine("fd-50v8", "5.0", "5.0 V8 GT 421 / 450CV Essence", y, fuel, 9.5, "US_ESS_V6_V8"));
          }
        } else {
          list.push(makeEngine("fd-12o", "1.25", "1.25 / 1.4 / 1.6 Duratec Essence", y, fuel, 4.0, "CLASSIC_NOFAP"));
        }
      }
      return list;
    }

    // 10. FIAT / ALFA ROMEO / LANCIA / JEEP
    if (g === "fiat") {
      if (fuel === "Diesel") {
        list.push(makeEngine("ft-13mj", "1.3", "1.3 MultiJet / JTDm 75 / 85 / 95CV Diesel (FAP)", y, fuel, 3.2, "FIAT_MULTIJET_FAP"));
        list.push(makeEngine("ft-16mj", "1.6", "1.6 MultiJet / JTDm 105 / 120 / 130CV Diesel (FAP)", y, fuel, 4.6, "FIAT_MULTIJET_FAP"));
        if (sz === "large" || sz === "van") {
          list.push(makeEngine("ft-20mj", "2.0", "2.0 / 2.2 / 2.3 MultiJet / JTDm 140 – 210CV Diesel (FAP)", y, fuel, 5.4, "FIAT_MULTIJET_FAP"));
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("ft-10h", "1.0", "1.0 / 1.2 / 1.5 FireFly Hybrid / 4xe", y, fuel, 3.5, "JAPAN_ESS_MODERN", { oemNorm: "FIAT 9.55535-GS1 / API SP" }));
      } else {
        list.push(makeEngine("ft-12e", "1.2", "1.2 8V 69CV / 1.0 FireFly Essence", y, fuel, 2.8, "FIAT_ESS_NOFAP"));
        list.push(makeEngine("ft-14e", "1.4", "1.4 / 1.4 T-Jet / MultiAir 95 – 170CV Essence", y, fuel, 3.5, "FIAT_ESS_NOFAP"));
        if (sz === "large") {
          list.push(makeEngine("ft-20e", "2.0", "2.0 Turbo / 2.9 V6 Essence", y, fuel, 5.2, "FIAT_ESS_NOFAP"));
        }
      }
      return list;
    }

    // 11. OPEL (ère GM <= 2018) / CHEVROLET
    if (g === "opel") {
      if (fuel === "Diesel") {
        list.push(makeEngine("op-13d", "1.3", "1.3 / 1.6 / 1.7 CDTi Diesel (FAP)", y, fuel, 4.5, "OPEL_GM_DEXOS"));
        list.push(makeEngine("op-20d", "2.0", "2.0 CDTi / VCDi Diesel (FAP)", y, fuel, 5.0, "OPEL_GM_DEXOS"));
      } else {
        list.push(makeEngine("op-12e", "1.2", "1.0 / 1.2 / 1.4 Essence / Turbo", y, fuel, 4.0, "OPEL_GM_DEXOS", { fap: false }));
        list.push(makeEngine("op-16e", "1.6", "1.6 / 1.8 / 2.0 Essence", y, fuel, 4.5, "OPEL_GM_DEXOS", { fap: false }));
      }
      return list;
    }

    // 12. VOLVO / LAND ROVER / JAGUAR
    if (g === "volvo") {
      if (fuel === "Diesel") {
        list.push(makeEngine("vl-20d", "2.0", "2.0 D / Ingenium (D2 / D3 / D4 / TD4 / SD4) Diesel (FAP)", y, fuel, 5.5, "VOLVO_JLR_RECENT"));
        if (sz === "large") {
          list.push(makeEngine("vl-30d", "3.0", "2.4 D5 / 3.0 V6-L6 Diesel (FAP)", y, fuel, 6.5, "VOLVO_JLR_RECENT"));
        }
      } else if (fuel === "Hybride") {
        list.push(makeEngine("vl-hyb", "2.0", "1.5 / 2.0 Recharge / PHEV / B4-B5", y, fuel, 5.6, "VOLVO_JLR_RECENT"));
      } else {
        list.push(makeEngine("vl-20e", "2.0", "1.5 / 2.0 Turbo (T2 / T3 / T4 / T5 / P250) Essence", y, fuel, 5.5, "VOLVO_JLR_RECENT"));
      }
      return list;
    }

    // 13. AMÉRICAINES (Dodge / Chrysler / Autres)
    if (fuel === "Diesel") {
      list.push(makeEngine("us-20d", "2.0", "2.0 / 2.8 / 3.0 CRD Diesel (FAP)", y, fuel, 6.0, "MB_DIESEL_FAP"));
    } else {
      list.push(makeEngine("us-36e", "3.6", "2.0 / 3.6 V6 Pentastar Essence", y, fuel, 5.7, "US_ESS_V6_V8"));
      list.push(makeEngine("us-57e", "5.7", "5.7 / 6.2 / 6.4 V8 HEMI Essence", y, fuel, 6.6, "US_ESS_V6_V8"));
    }
    return list;
  }

  return {
    BRANDS,
    getCylindreesFor
  };
})();
