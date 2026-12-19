// Base de données Véhicules (sélection par marque / modèle / motorisation sans immatriculation)
// et Catalogue Huiles Moteur Carter-Cash avec logique kilométrage & viscosité

window.CARTER_DATA = (function () {
  const MILEAGE_BRACKETS = [
    {
      id: "low",
      label: "< 80 000 km",
      shortLabel: "< 80k km",
      minKm: 0,
      maxKm: 80000,
      defaultKm: 45000,
      tag: "Moteur récent",
      desc: "Jeux mécaniques d'origine — privilégiez la fluidité constructeur et l'économie de carburant."
    },
    {
      id: "mid",
      label: "80 000 – 150 000 km",
      shortLabel: "80k – 150k",
      minKm: 80000,
      maxKm: 150000,
      defaultKm: 115000,
      tag: "Usage intermédiaire",
      desc: "Protection équilibrée conforme à la norme constructeur d'origine."
    },
    {
      id: "high",
      label: "150 000 – 220 000 km",
      shortLabel: "150k – 220k",
      minKm: 150000,
      maxKm: 220000,
      defaultKm: 180000,
      tag: "Kilométrage élevé",
      desc: "Jeux légèrement accrus — film d'huile plus épais à chaud recommandé si le moteur le permet."
    },
    {
      id: "vhigh",
      label: "> 220 000 km",
      shortLabel: "> 220k km",
      minKm: 220000,
      maxKm: 400000,
      defaultKm: 255000,
      tag: "Fort kilométrage",
      desc: "Réduction de la consommation d'huile et protection renforcée des joints et coussinets."
    }
  ];

  const VISCOSITIES = ["0W20", "0W30", "5W30", "5W40", "10W40", "15W40"];

  // Ordre numérique pour trier du plus fluide au plus visqueux
  const VISCOSITY_RANK = {
    "0W20": 1,
    "0W30": 2,
    "5W30": 3,
    "5W40": 4,
    "10W40": 5,
    "15W40": 6
  };

  // Catalogue véhicules par marque -> modèles -> motorisations
  const BRANDS = [
    {
      id: "citroen",
      name: "CITROËN",
      country: "France",
      accent: "#b51822",
      models: [
        {
          id: "c3-picasso",
          name: "C3 Picasso",
          years: "2009 – 2017",
          engines: [
            {
              id: "c3p-16hdi90-nofap",
              label: "1.6 HDi 90CV Diesel",
              dateLabel: "03/09/2009",
              fuel: "Diesel",
              fap: false,
              capacityL: 3.75,
              oemNorm: "PSA B71 2290 / B71 2296",
              allowedViscosities: ["5W30", "5W40", "10W40"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "10W40" },
              adviceByKm: {
                low: "Moteur 1.6 HDi sans FAP : la 5W30 assure une lubrification rapide du turbo à froid.",
                mid: "À ce kilométrage, la 5W30 reste optimale (ou 5W40 si trajets autoroutiers soutenus).",
                high: "Au-delà de 150 000 km sans FAP, passer en 5W40 renforce le film d'huile à chaud et limite la consommation.",
                vhigh: "Fort kilométrage sans FAP : une 10W40 semi-synthèse ou 5W40 épaisse réduit les suintements et protège le bas-moteur."
              }
            },
            {
              id: "c3p-16hdi110-fap",
              label: "1.6 HDi 110CV FAP Diesel",
              dateLabel: "14/05/2011",
              fuel: "Diesel",
              fap: true,
              capacityL: 3.75,
              oemNorm: "PSA B71 2290 (ACEA C2)",
              allowedViscosities: ["5W30", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "FAP présent : huile Low SAPS ACEA C2 5W30 obligatoire pour ne pas colmater le filtre.",
                mid: "Conservez impérativement une 5W30 C2 norme PSA B71 2290 compatible FAP.",
                high: "Kilométrage élevé avec FAP : restez en 5W30 C2/C3 synthétique (ne jamais utiliser de 10W40 non-FAP) et rapprochez les vidanges à 12 000 km.",
                vhigh: "Très fort kilométrage avec FAP : privilégiez une 5W30 C3 (film HTHS plus protecteur que C2) tout en préservant le FAP."
              }
            },
            {
              id: "c3p-14vti95",
              label: "1.4 VTi 95CV Essence",
              dateLabel: "22/03/2010",
              fuel: "Essence",
              fap: false,
              capacityL: 4.25,
              oemNorm: "PSA B71 2290 / B71 2312",
              allowedViscosities: ["0W30", "5W30", "5W40"],
              recommendedByKm: { low: "0W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "Moteur VTi récent : 0W30 ou 5W30 C2/C3 pour une commande de distribution variable réactive.",
                mid: "La 5W30 synthétique maintient une bonne propreté interne.",
                high: "Les blocs VTi consomment souvent de l'huile après 150 000 km : la 5W40 aide à stabiliser le niveau.",
                vhigh: "Fort kilométrage : 5W40 100% synthèse fortement conseillée pour limiter la consommation d'huile."
              }
            }
          ]
        },
        {
          id: "c3-iii",
          name: "C3 III",
          years: "2016 – 2024",
          engines: [
            {
              id: "c3-12puretech82",
              label: "1.2 PureTech 82CV Essence",
              dateLabel: "18/06/2019",
              fuel: "Essence",
              fap: true,
              capacityL: 3.5,
              oemNorm: "PSA B71 2312 / FPW9.55535/03",
              allowedViscosities: ["0W30", "5W30"],
              recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "Courroie humide PureTech : respectez strictement la norme PSA 0W30 B71 2312 ou nouvelle 5W30 RCP.",
                mid: "0W30 B71 2312 ou 5W30 norme Stellantis FPW9.55535/03 pour préserver la courroie de distribution.",
                high: "Kilométrage élevé sur PureTech : la 5W30 homologuée Stellantis C3 limite la dilution et la conso d'huile.",
                vhigh: "Fort kilométrage : 5W30 C3 spécifique + vidange tous les 10 000 km maximum."
              }
            },
            {
              id: "c3-15bluehdi100",
              label: "1.5 BlueHDi 100CV Diesel",
              dateLabel: "11/10/2020",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.0,
              oemNorm: "PSA B71 2312 / FPW9.55535/03",
              allowedViscosities: ["0W30", "5W30"],
              recommendedByKm: { low: "0W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "BlueHDi récent : 0W30 C2 ou 5W30 RCP recommandée par Stellantis.",
                mid: "La 5W30 C3/RCP protège la chaîne d'arbre à cames et le FAP.",
                high: "Au-delà de 150 000 km : 5W30 C3 compatible FAP vivement conseillée.",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3 haute tenue thermique."
              }
            }
          ]
        },
        {
          id: "c4-ii",
          name: "C4 II",
          years: "2010 – 2018",
          engines: [
            {
              id: "c4-16hdi115",
              label: "1.6 e-HDi 115CV Diesel",
              dateLabel: "07/04/2013",
              fuel: "Diesel",
              fap: true,
              capacityL: 3.75,
              oemNorm: "PSA B71 2290 (C2)",
              allowedViscosities: ["5W30", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "5W30 C2 FAP préconisée d'origine pour Stop & Start e-HDi.",
                mid: "5W30 C2/C3 FAP pour une excellente protection turbo.",
                high: "Kilométrage élevé : 5W30 C3/C2 compatible FAP (vidange tous les 15 000 km).",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3 compatible FAP impérative."
              }
            }
          ]
        }
      ]
    },
    {
      id: "peugeot",
      name: "PEUGEOT",
      country: "France",
      accent: "#1f2e6b",
      models: [
        {
          id: "partner-tepee",
          name: "PARTNER Tepee",
          years: "2008 – 2018",
          engines: [
            {
              id: "partner-16hdi92-fap",
              label: "1.6 HDi 90 92CV Diesel",
              dateLabel: "04/07/2011",
              fuel: "Diesel",
              fap: true,
              capacityL: 3.75,
              oemNorm: "PSA B71 2290 (ACEA C2)",
              allowedViscosities: ["5W30", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "1.6 HDi FAP : huile 5W30 C2 norme PSA B71 2290 recommandée.",
                mid: "Conservez une 5W30 Low SAPS compatible FAP pour protéger injecteurs et filtre.",
                high: "Au-delà de 150 000 km avec FAP : 5W30 C2/C3 100% synthèse (attention à la crépine turbo sur 1.6 HDi).",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3 renforcée + vidange tous les 10 000 à 12 000 km."
              }
            },
            {
              id: "partner-16hdi75-nofap",
              label: "1.6 HDi 75CV Diesel (Sans FAP)",
              dateLabel: "15/09/2008",
              fuel: "Diesel",
              fap: false,
              capacityL: 3.75,
              oemNorm: "PSA B71 2296 / ACEA A3/B4",
              allowedViscosities: ["5W30", "5W40", "10W40"],
              recommendedByKm: { low: "5W30", mid: "5W40", high: "5W40", vhigh: "10W40" },
              adviceByKm: {
                low: "Moteur sans FAP : 5W30 ou 5W40 100% synthèse.",
                mid: "La 5W40 offre une excellente protection en usage utilitaire chargé.",
                high: "Au-delà de 150 000 km : la 5W40 protège efficacement à chaud.",
                vhigh: "Fort kilométrage (> 220 000 km) sans FAP : 10W40 ou 5W40 pour maintenir une pression d'huile stable."
              }
            }
          ]
        },
        {
          id: "208",
          name: "208",
          years: "2012 – 2024",
          engines: [
            {
              id: "208-12puretech110",
              label: "1.2 PureTech 110CV Essence",
              dateLabel: "12/04/2018",
              fuel: "Essence",
              fap: true,
              capacityL: 3.5,
              oemNorm: "PSA B71 2312 / FPW9.55535/03",
              allowedViscosities: ["0W30", "5W30"],
              recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "0W30 B71 2312 ou 5W30 homologuée PureTech obligatoire pour la courroie immergée.",
                mid: "Respect strict de la norme anti-LSPI et compatibilité courroie (0W30 ou 5W30 C3).",
                high: "Après 150 000 km : passez sur la 5W30 C3 norme Stellantis pour mieux protéger les segments.",
                vhigh: "Fort kilométrage : 5W30 C3 + surveillance niveau d'huile tous les 2 000 km."
              }
            },
            {
              id: "208-16bluehdi100",
              label: "1.6 BlueHDi 100CV Diesel",
              dateLabel: "20/11/2016",
              fuel: "Diesel",
              fap: true,
              capacityL: 3.75,
              oemNorm: "PSA B71 2312 (0W30 C2)",
              allowedViscosities: ["0W30", "5W30"],
              recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "BlueHDi récent : 0W30 B71 2312 préconisée d'origine.",
                mid: "0W30 C2 pour optimiser la consommation et les démarrages à froid.",
                high: "Au-delà de 150 000 km avec FAP : la 5W30 C2/C3 offre une meilleure tenue à chaud tout en respectant le FAP.",
                vhigh: "Fort kilométrage : 5W30 C3 compatible FAP."
              }
            }
          ]
        },
        {
          id: "308-ii",
          name: "308 II",
          years: "2013 – 2021",
          engines: [
            {
              id: "308-20bluehdi150",
              label: "2.0 BlueHDi 150CV Diesel",
              dateLabel: "05/03/2017",
              fuel: "Diesel",
              fap: true,
              capacityL: 6.1,
              oemNorm: "PSA B71 2312 (0W30)",
              allowedViscosities: ["0W30", "5W30"],
              recommendedByKm: { low: "0W30", mid: "0W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "0W30 C2 norme PSA B71 2312 (prévoir 2 bidons ou 5L + 1L : capacité 6,1L).",
                mid: "0W30 C2 ou 5W30 C2/C3 compatible FAP.",
                high: "Au-delà de 150 000 km : 5W30 C3 FAP recommandée pour un bloc 2.0L robuste.",
                vhigh: "Fort kilométrage : 5W30 C3 FAP pour maintenir la compression et protéger le turbo."
              }
            }
          ]
        },
        {
          id: "206",
          name: "206 / 206+",
          years: "1998 – 2012",
          engines: [
            {
              id: "206-14i75",
              label: "1.4i 75CV Essence",
              dateLabel: "18/06/2004",
              fuel: "Essence",
              fap: false,
              capacityL: 3.0,
              oemNorm: "PSA B71 2296 / ACEA A3/B4",
              allowedViscosities: ["5W40", "10W40", "15W40"],
              recommendedByKm: { low: "5W40", mid: "10W40", high: "10W40", vhigh: "15W40" },
              adviceByKm: {
                low: "Moteur TU3 fiable : 5W40 synthèse ou 10W40 semi-synthèse.",
                mid: "10W40 semi-synthèse parfaitement adaptée à ce bloc essence classique.",
                high: "Au-delà de 150 000 km : 10W40 idéale pour limiter les suintements du joint de culasse/couvre-culasse.",
                vhigh: "Très fort kilométrage (> 220 000 km) : 10W40 ou 15W40 minérale si consommation d'huile marquée."
              }
            },
            {
              id: "206-20hdi90",
              label: "2.0 HDi 90CV Diesel",
              dateLabel: "09/10/2003",
              fuel: "Diesel",
              fap: false,
              capacityL: 4.5,
              oemNorm: "PSA B71 2296 / ACEA A3/B4",
              allowedViscosities: ["5W40", "10W40", "15W40"],
              recommendedByKm: { low: "5W40", mid: "5W40", high: "10W40", vhigh: "10W40" },
              adviceByKm: {
                low: "Bloc DW10 increvable : 5W40 100% synthèse recommandée.",
                mid: "5W40 ou 10W40 selon votre climat et vos trajets.",
                high: "Après 150 000 km sans FAP : la 10W40 semi-synthèse offre un rapport protection/prix imbattable.",
                vhigh: "Fort kilométrage (> 220 000 km) : 10W40 (ou 15W40 en été si usure importante)."
              }
            }
          ]
        }
      ]
    },
    {
      id: "audi",
      name: "AUDI",
      country: "Allemagne",
      accent: "#222222",
      models: [
        {
          id: "q3",
          name: "Q3",
          years: "2011 – 2024",
          engines: [
            {
              id: "q3-20tdi140",
              label: "2.0 TDI 140CV Diesel",
              dateLabel: "19/12/2011",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.3,
              oemNorm: "VW 504.00 / 507.00 (ACEA C3)",
              allowedViscosities: ["5W30", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "Norme VW 507.00 obligatoire (FAP) : 5W30 C3 LongLife (ou 0W30 507.00).",
                mid: "La 5W30 C3 VW 504/507 est la référence idéale pour ce 2.0 TDI.",
                high: "Moteur > 150 000 km avec FAP : conservez une 5W30 C3 VW 504/507 haute tenue thermique et passez en vidange annuelle (15 000 km au lieu de 30 000 km).",
                vhigh: "Fort kilométrage (> 220 000 km) avec FAP : restez sur une 5W30 C3 VW 507.00 (jamais de 10W40 sur FAP) pour protéger turbo et injecteurs."
              }
            },
            {
              id: "q3-35tfsi",
              label: "1.5 TFSI 150CV Essence",
              dateLabel: "10/02/2020",
              fuel: "Essence",
              fap: true,
              capacityL: 4.3,
              oemNorm: "VW 508.00 / 509.00 (0W20)",
              allowedViscosities: ["0W20", "0W30", "5W30"],
              recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "Moteur récent avec FAP essence (GPF) : 0W20 VW 508.00 d'origine.",
                mid: "0W20 VW 508.00 ou 0W30/5W30 VW 504.00 si légère conso d'huile.",
                high: "Au-delà de 150 000 km : une 5W30 C3 VW 504.00 compense l'usure tout en préservant le filtre à particules.",
                vhigh: "Fort kilométrage : 5W30 C3 VW 504.00 recommandée."
              }
            }
          ]
        },
        {
          id: "a3-8p-8v",
          name: "A3 Sportback",
          years: "2008 – 2020",
          engines: [
            {
              id: "a3-16tdi105",
              label: "1.6 TDI 105CV Diesel",
              dateLabel: "15/06/2012",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.3,
              oemNorm: "VW 504.00 / 507.00 (C3)",
              allowedViscosities: ["5W30", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "5W30 C3 VW 507.00 compatible FAP.",
                mid: "5W30 C3 VW 504/507 pour préserver vanne EGR et FAP.",
                high: "Au-delà de 150 000 km : 5W30 C3 VW 507.00 avec intervalles réduits à 15 000 km.",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3 haute qualité impérative."
              }
            },
            {
              id: "a3-19tdi105-nofap",
              label: "1.9 TDI 105CV Diesel (Sans FAP)",
              dateLabel: "22/04/2006",
              fuel: "Diesel",
              fap: false,
              capacityL: 3.8,
              oemNorm: "VW 505.01 (Injecteurs-Pompes)",
              allowedViscosities: ["5W40", "5W30"],
              recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "Injecteurs-pompes sans FAP : 5W40 norme VW 505.01 recommandée.",
                mid: "5W40 C3 / VW 505.01 indispensable pour protéger les cames d'injecteurs.",
                high: "Au-delà de 150 000 km : 5W40 VW 505.01 parfaite pour ce bloc ultra robuste.",
                vhigh: "Fort kilométrage : restez en 5W40 norme 505.01 (ne jamais descendre sous la spécification cames)."
              }
            }
          ]
        }
      ]
    },
    {
      id: "renault",
      name: "RENAULT",
      country: "France",
      accent: "#d9a300",
      models: [
        {
          id: "clio-iv",
          name: "Clio IV",
          years: "2012 – 2020",
          engines: [
            {
              id: "clio4-15dci90",
              label: "1.5 dCi 90CV Diesel",
              dateLabel: "17/05/2015",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.8,
              oemNorm: "RENAULT RN0720 (ACEA C4) / RN17",
              allowedViscosities: ["5W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "1.5 dCi avec FAP : huile 5W30 RN0720 (C4) ou RN17 strictement obligatoire.",
                mid: "La 5W30 RN0720/RN17 protège le FAP et les coussinets de bielles.",
                high: "Au-delà de 150 000 km : conservez la 5W30 C3/C4 RN17/RN0720 et faites la vidange tous les 15 000 km.",
                vhigh: "Fort kilométrage : 5W30 C3/C4 FAP uniquement — vidange tous les 10 000 km."
              }
            },
            {
              id: "clio4-09tce90",
              label: "0.9 TCe 90CV Essence",
              dateLabel: "08/09/2016",
              fuel: "Essence",
              fap: false,
              capacityL: 4.1,
              oemNorm: "RENAULT RN0710 / RN17",
              allowedViscosities: ["5W40", "5W30"],
              recommendedByKm: { low: "5W30", mid: "5W40", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "5W30 RN17 ou 5W40 RN0710 pour une protection rapide du petit turbo.",
                mid: "La 5W40 RN0710 est excellente pour la chaîne de distribution du 0.9 TCe.",
                high: "Au-delà de 150 000 km sans FAP : 5W40 RN0710 100% synthèse recommandée.",
                vhigh: "Fort kilométrage : 5W40 RN0710 pour éviter le cliquetis de chaîne à froid."
              }
            }
          ]
        },
        {
          id: "clio-iii",
          name: "Clio III",
          years: "2005 – 2014",
          engines: [
            {
              id: "clio3-15dci85-nofap",
              label: "1.5 dCi 85CV Diesel (Sans FAP)",
              dateLabel: "14/03/2008",
              fuel: "Diesel",
              fap: false,
              capacityL: 4.5,
              oemNorm: "RENAULT RN0710 (ACEA A3/B4)",
              allowedViscosities: ["5W40", "5W30", "10W40"],
              recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "10W40" },
              adviceByKm: {
                low: "5W40 RN0710 idéale pour protéger les coussinets de bielles du K9K sans FAP.",
                mid: "Restez en 5W40 100% synthèse norme RN0710.",
                high: "Au-delà de 150 000 km : 5W40 fortement recommandée (évite l'encrassement turbo).",
                vhigh: "Au-delà de 220 000 km sans FAP : 5W40 ou 10W40 si le moteur consomme de l'huile."
              }
            },
            {
              id: "clio3-12-16v75",
              label: "1.2 16V 75CV Essence",
              dateLabel: "25/09/2007",
              fuel: "Essence",
              fap: false,
              capacityL: 4.0,
              oemNorm: "RENAULT RN0700 / RN0710",
              allowedViscosities: ["5W40", "10W40", "15W40"],
              recommendedByKm: { low: "5W40", mid: "10W40", high: "10W40", vhigh: "15W40" },
              adviceByKm: {
                low: "5W40 ou 10W40 pour ce moteur atmosphérique simple et robuste.",
                mid: "10W40 semi-synthèse idéale pour l'usage urbain et mixte.",
                high: "Après 150 000 km : 10W40 recommandée pour préserver l'étanchéité.",
                vhigh: "Fort kilométrage : 10W40 ou 15W40 si suintements ou consommation d'huile."
              }
            }
          ]
        },
        {
          id: "megane-iv",
          name: "Mégane IV",
          years: "2016 – 2024",
          engines: [
            {
              id: "meg4-13tce140",
              label: "1.3 TCe 140CV Essence",
              dateLabel: "21/01/2020",
              fuel: "Essence",
              fap: true,
              capacityL: 5.4,
              oemNorm: "RENAULT RN17 (5W30 C3)",
              allowedViscosities: ["5W30", "0W20"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "Norme RN17 5W30 C3 (compatible GPF/FAP essence).",
                mid: "5W30 RN17 C3 recommandée pour la longévité du turbo et de la chaîne.",
                high: "Au-delà de 150 000 km : 5W30 C3 RN17 + vidanges tous les 15 000 km.",
                vhigh: "Fort kilométrage : 5W30 C3 RN17."
              }
            }
          ]
        }
      ]
    },
    {
      id: "volkswagen",
      name: "VOLKSWAGEN",
      country: "Allemagne",
      accent: "#003c7e",
      models: [
        {
          id: "golf-vii",
          name: "Golf VII",
          years: "2012 – 2020",
          engines: [
            {
              id: "g7-20tdi150",
              label: "2.0 TDI 150CV Diesel",
              dateLabel: "16/08/2015",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.7,
              oemNorm: "VW 504.00 / 507.00 (C3)",
              allowedViscosities: ["5W30", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "5W30 C3 norme VW 504/507 (LongLife FAP).",
                mid: "5W30 C3 VW 507.00 recommandée pour toute la durée de vie du FAP.",
                high: "Au-delà de 150 000 km : 5W30 C3 VW 507.00, vidange tous les 15 000 km.",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3 VW 507.00 haute protection."
              }
            },
            {
              id: "g7-14tsi125",
              label: "1.4 TSI 125CV Essence",
              dateLabel: "03/04/2016",
              fuel: "Essence",
              fap: false,
              capacityL: 4.0,
              oemNorm: "VW 504.00 / 502.00",
              allowedViscosities: ["5W30", "5W40"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "5W30 VW 504.00 d'origine.",
                mid: "5W30 VW 504.00 ou 5W40 VW 502.00 en vidange annuelle.",
                high: "Au-delà de 150 000 km sans FAP : la 5W40 VW 502.00 réduit nettement la consommation d'huile sur TSI.",
                vhigh: "Fort kilométrage : 5W40 100% synthèse VW 502.00."
              }
            }
          ]
        },
        {
          id: "polo-v",
          name: "Polo V",
          years: "2009 – 2017",
          engines: [
            {
              id: "polo5-12-60",
              label: "1.2 60CV Essence",
              dateLabel: "19/05/2011",
              fuel: "Essence",
              fap: false,
              capacityL: 2.8,
              oemNorm: "VW 502.00 / 504.00",
              allowedViscosities: ["5W30", "5W40", "10W40"],
              recommendedByKm: { low: "5W30", mid: "5W40", high: "5W40", vhigh: "10W40" },
              adviceByKm: {
                low: "5W30 ou 5W40 VW 502.00.",
                mid: "5W40 VW 502.00 idéale pour la chaîne du 3 cylindres.",
                high: "Au-delà de 150 000 km : 5W40 recommandée.",
                vhigh: "Fort kilométrage sans FAP : 5W40 ou 10W40 pour compenser l'usure."
              }
            }
          ]
        }
      ]
    },
    {
      id: "dacia",
      name: "DACIA",
      country: "Roumanie / Renault",
      accent: "#4e6151",
      models: [
        {
          id: "sandero-ii",
          name: "Sandero II",
          years: "2012 – 2020",
          engines: [
            {
              id: "sandero-10sce75",
              label: "1.0 SCe 75CV Essence",
              dateLabel: "14/02/2018",
              fuel: "Essence",
              fap: false,
              capacityL: 3.0,
              oemNorm: "RENAULT RN0700 / RN0710",
              allowedViscosities: ["5W30", "5W40", "10W40"],
              recommendedByKm: { low: "5W30", mid: "5W40", high: "5W40", vhigh: "10W40" },
              adviceByKm: {
                low: "5W30 ou 5W40 RN0710.",
                mid: "5W40 100% synthèse économique et très protectrice.",
                high: "Après 150 000 km : 5W40 RN0710 idéale.",
                vhigh: "Fort kilométrage sans FAP : 10W40 semi-synthèse ou 5W40."
              }
            },
            {
              id: "sandero-15dci90",
              label: "1.5 dCi 90CV Diesel",
              dateLabel: "27/06/2016",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.8,
              oemNorm: "RENAULT RN0720 / RN17",
              allowedViscosities: ["5W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "5W30 RN0720/RN17 compatible FAP obligatoire.",
                mid: "5W30 C3/C4 compatible FAP.",
                high: "Au-delà de 150 000 km : 5W30 C3/C4 compatible FAP.",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3/C4 compatible FAP uniquement."
              }
            }
          ]
        },
        {
          id: "duster-ii",
          name: "Duster II",
          years: "2018 – 2024",
          engines: [
            {
              id: "duster-15bluedci115",
              label: "1.5 Blue dCi 115CV Diesel",
              dateLabel: "05/11/2019",
              fuel: "Diesel",
              fap: true,
              capacityL: 5.5,
              oemNorm: "RENAULT RN17 (5W30 C3)",
              allowedViscosities: ["5W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "5W30 RN17 C3 (prévoir 5L + 1L : capacité 5,5L).",
                mid: "5W30 RN17 C3 FAP recommandée.",
                high: "Au-delà de 150 000 km : 5W30 RN17 C3 haute protection.",
                vhigh: "Fort kilométrage : 5W30 C3 RN17."
              }
            }
          ]
        }
      ]
    },
    {
      id: "bmw",
      name: "BMW",
      country: "Allemagne",
      accent: "#0066b1",
      models: [
        {
          id: "serie-3-f30",
          name: "Série 3 (F30 / E90)",
          years: "2008 – 2019",
          engines: [
            {
              id: "bmw-320d-184",
              label: "320d 2.0 184CV Diesel",
              dateLabel: "12/09/2013",
              fuel: "Diesel",
              fap: true,
              capacityL: 5.2,
              oemNorm: "BMW Longlife-04 (ACEA C3)",
              allowedViscosities: ["5W30", "5W40", "0W30"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "BMW LL-04 5W30 C3 compatible FAP (capacité 5,2L).",
                mid: "5W30 C3 LL-04 pour préserver chaîne N47 et FAP.",
                high: "Au-delà de 150 000 km : une 5W40 C3 (homologuée LL-04 et compatible FAP !) offre une meilleure protection à chaud pour la chaîne et le turbo.",
                vhigh: "Fort kilométrage : 5W40 C3 FAP (LL-04) vivement conseillée."
              }
            }
          ]
        },
        {
          id: "serie-1-f20",
          name: "Série 1 (F20)",
          years: "2011 – 2019",
          engines: [
            {
              id: "bmw-118d-150",
              label: "118d 2.0 150CV Diesel",
              dateLabel: "03/03/2017",
              fuel: "Diesel",
              fap: true,
              capacityL: 5.0,
              oemNorm: "BMW Longlife-04 (ACEA C3)",
              allowedViscosities: ["0W30", "5W30", "5W40"],
              recommendedByKm: { low: "0W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "0W30 ou 5W30 LL-04 compatible FAP.",
                mid: "5W30 C3 LL-04 optimale.",
                high: "Après 150 000 km : 5W40 C3 compatible FAP (LL-04) protège davantage à haut régime.",
                vhigh: "Fort kilométrage : 5W40 C3 compatible FAP."
              }
            }
          ]
        }
      ]
    },
    {
      id: "mercedes",
      name: "MERCEDES-BENZ",
      country: "Allemagne",
      accent: "#333333",
      models: [
        {
          id: "classe-a-w176",
          name: "Classe A (W176)",
          years: "2012 – 2018",
          engines: [
            {
              id: "mb-a180d",
              label: "A 180 d 109CV Diesel",
              dateLabel: "22/07/2015",
              fuel: "Diesel",
              fap: true,
              capacityL: 4.5,
              oemNorm: "MB 229.51 / 229.52 (ACEA C3)",
              allowedViscosities: ["5W30", "5W40"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W30", vhigh: "5W40" },
              adviceByKm: {
                low: "5W30 C3 norme MB 229.51/229.52.",
                mid: "5W30 C3 compatible FAP.",
                high: "Au-delà de 150 000 km : 5W30 C3 MB 229.51 (ou 5W40 C3 MB 229.51).",
                vhigh: "Fort kilométrage : 5W40 C3 MB 229.51 compatible FAP."
              }
            }
          ]
        }
      ]
    },
    {
      id: "toyota",
      name: "TOYOTA",
      country: "Japon",
      accent: "#cc0000",
      models: [
        {
          id: "yaris-iii-iv",
          name: "Yaris Hybride",
          years: "2012 – 2024",
          engines: [
            {
              id: "yaris-15hsd",
              label: "1.5 Hybride 100/116CV Essence",
              dateLabel: "10/06/2019",
              fuel: "Essence",
              fap: false,
              capacityL: 3.7,
              oemNorm: "API SP / ILSAC GF-6A (0W20)",
              allowedViscosities: ["0W20", "5W30"],
              recommendedByKm: { low: "0W20", mid: "0W20", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "Hybride récente : 0W20 indispensable pour les redémarrages thermiques fréquents.",
                mid: "Conservez la 0W20 pour préserver la sobriété et la distribution VVT-i.",
                high: "Au-delà de 150 000 km : la 5W30 synthétique C2/API SP réduit une éventuelle consommation d'huile.",
                vhigh: "Fort kilométrage (> 220 000 km) : 5W30 C2/C3 recommandée."
              }
            }
          ]
        }
      ]
    },
    {
      id: "ford",
      name: "FORD",
      country: "USA / Europe",
      accent: "#003478",
      models: [
        {
          id: "fiesta-vi-vii",
          name: "Fiesta",
          years: "2012 – 2023",
          engines: [
            {
              id: "fiesta-10ecoboost",
              label: "1.0 EcoBoost 100CV Essence",
              dateLabel: "11/04/2017",
              fuel: "Essence",
              fap: false,
              capacityL: 4.1,
              oemNorm: "Ford WSS-M2C948-B (5W20/5W30)",
              allowedViscosities: ["0W20", "5W30"],
              recommendedByKm: { low: "0W20", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "Moteur à courroie humide : fluide haute performance basse viscosité recommandé.",
                mid: "5W30 synthétique spécifique Ford recommandée.",
                high: "Au-delà de 150 000 km : 5W30 C2/C3 + vidange stricte tous les 10 000 km.",
                vhigh: "Fort kilométrage : 5W30 synthétique haute propreté."
              }
            },
            {
              id: "fiesta-15tdci",
              label: "1.5 TDCi 85CV Diesel",
              dateLabel: "03/09/2016",
              fuel: "Diesel",
              fap: true,
              capacityL: 3.8,
              oemNorm: "Ford WSS-M2C950-A / PSA C2",
              allowedViscosities: ["0W30", "5W30"],
              recommendedByKm: { low: "0W30", mid: "5W30", high: "5W30", vhigh: "5W30" },
              adviceByKm: {
                low: "0W30 C2 norme Ford 950-A d'origine.",
                mid: "5W30 C2 compatible FAP.",
                high: "Au-delà de 150 000 km : 5W30 C2/C3 compatible FAP.",
                vhigh: "Fort kilométrage avec FAP : 5W30 C3 compatible FAP."
              }
            }
          ]
        }
      ]
    },
    {
      id: "fiat",
      name: "FIAT",
      country: "Italie",
      accent: "#9a1324",
      models: [
        {
          id: "500",
          name: "500",
          years: "2007 – 2023",
          engines: [
            {
              id: "fiat500-12-69",
              label: "1.2 8V 69CV Essence",
              dateLabel: "18/05/2014",
              fuel: "Essence",
              fap: false,
              capacityL: 2.8,
              oemNorm: "FIAT 9.55535-S2 (5W40 C3)",
              allowedViscosities: ["5W40", "10W40"],
              recommendedByKm: { low: "5W40", mid: "5W40", high: "5W40", vhigh: "10W40" },
              adviceByKm: {
                low: "5W40 C3 norme Fiat S2 d'origine.",
                mid: "5W40 100% synthèse idéale pour le moteur Fire 1.2.",
                high: "Au-delà de 150 000 km : 5W40 C3 ou A3/B4.",
                vhigh: "Fort kilométrage : 5W40 ou 10W40 si le moteur suinte."
              }
            }
          ]
        }
      ]
    },
    {
      id: "opel",
      name: "OPEL",
      country: "Allemagne",
      accent: "#d49a00",
      models: [
        {
          id: "corsa-e",
          name: "Corsa E",
          years: "2014 – 2019",
          engines: [
            {
              id: "corsa-14-90",
              label: "1.4 90CV Essence",
              dateLabel: "29/03/2016",
              fuel: "Essence",
              fap: false,
              capacityL: 4.0,
              oemNorm: "GM Dexos 2 (5W30 / 5W40 C3)",
              allowedViscosities: ["5W30", "5W40"],
              recommendedByKm: { low: "5W30", mid: "5W30", high: "5W40", vhigh: "5W40" },
              adviceByKm: {
                low: "5W30 C3 Dexos 2 d'origine.",
                mid: "5W30 C3 Dexos 2.",
                high: "Après 150 000 km : 5W40 C3 Dexos 2 renforce la protection de la chaîne.",
                vhigh: "Fort kilométrage : 5W40 C3."
              }
            }
          ]
        }
      ]
    }
  ];

  // Catalogue Huiles Moteur Carter-Cash (incluant exactement les références vues sur les photos!)
  const OILS = [
    {
      id: "areca-f7007-5w30-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 5W30 (C3, FAP, FORTAX F7007), 5 litres",
      viscosity: "5W30",
      volumeL: 5,
      fap: true,
      acea: "ACEA C3",
      norms: ["VW 504.00/507.00", "MB 229.51", "BMW LL-04", "Porsche C30"],
      motorisation: "Essence/Diesel",
      ref: "PF018144",
      price: 46.90,
      inStock: true,
      stockQty: 14,
      mileageRange: [0, 260000],
      mileageLabel: "0 – 250 000+ km (FAP)",
      canStyle: "areca-grey",
      canBadge: "F7007",
      canSub: "5W30 504/507",
      summary: "100% synthèse Low SAPS développée pour moteurs récents et kilométrés équipés de FAP (groupe VW/Audi, BMW, Mercedes)."
    },
    {
      id: "areca-f7217-5w30-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 5W30 (C2, PSA/RN17 F7217), 5 litres",
      viscosity: "5W30",
      volumeL: 5,
      fap: true,
      acea: "ACEA C2 / C3",
      norms: ["PSA B71 2290", "RENAULT RN17", "RN0720", "MB 229.51"],
      motorisation: "Essence/Diesel",
      ref: "PF021061",
      price: 41.90,
      inStock: true,
      stockQty: 19,
      mileageRange: [0, 240000],
      mileageLabel: "0 – 220 000 km",
      canStyle: "areca-grey",
      canBadge: "F7217",
      canSub: "5W30 RN17",
      summary: "Huile 100% synthèse homologuée PSA/Renault compatible filtres à particules, excellente stabilité thermique."
    },
    {
      id: "areca-f7002-5w30-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 5W30 (C2, FAP, F7002), 5 litres",
      viscosity: "5W30",
      volumeL: 5,
      fap: true,
      acea: "ACEA C2",
      norms: ["PSA B71 2290", "FIAT 9.55535-S1", "Ford WSS-M2C913-D", "API SP"],
      motorisation: "Essence/Diesel",
      ref: "312167",
      price: 36.90,
      inStock: true,
      stockQty: 22,
      mileageRange: [0, 190000],
      mileageLabel: "0 – 180 000 km",
      canStyle: "areca-silver",
      canBadge: "F7002",
      canSub: "5W30 C2 FAP",
      summary: "Formule Fuel Economy Low SAPS très populaire chez Carter-Cash pour moteurs Peugeot/Citroën HDi et BlueHDi."
    },
    {
      id: "castrol-edge-5w30-1l",
      brand: "CASTROL",
      title: "Huile moteur essence/diesel CASTROL EDGE 5W30 LL (C3, FAP, VW 504/507), 1 litre",
      viscosity: "5W30",
      volumeL: 1,
      fap: true,
      acea: "ACEA C3",
      norms: ["VW 504.00/507.00", "MB 229.51", "Porsche C30"],
      motorisation: "Essence/Diesel",
      ref: "155031",
      price: 14.90,
      inStock: true,
      stockQty: 31,
      mileageRange: [0, 260000],
      mileageLabel: "Appoint / Tous km",
      canStyle: "castrol-green-1l",
      canBadge: "EDGE",
      canSub: "5W-30 LL",
      summary: "Bidon 1 litre idéal pour l'appoint ou compléter un carter > 5L. Technologie Fluid TITANIUM haute pression."
    },
    {
      id: "castrol-edge-5w30-5l",
      brand: "CASTROL",
      title: "Huile moteur essence/diesel CASTROL EDGE 5W30 LL (C3, FAP, VW 504/507), 5 litres",
      viscosity: "5W30",
      volumeL: 5,
      fap: true,
      acea: "ACEA C3",
      norms: ["VW 504.00/507.00", "MB 229.51", "BMW LL-04"],
      motorisation: "Essence/Diesel",
      ref: "PF015922",
      price: 52.90,
      inStock: true,
      stockQty: 9,
      mileageRange: [0, 300000],
      mileageLabel: "0 – 300 000 km",
      canStyle: "castrol-gold-5l",
      canBadge: "EDGE",
      canSub: "5W-30 LL",
      summary: "Protection maximale contre l'usure sous forte pression. Recommandée pour moteurs Audi/VW/BMW/Mercedes même fort kilométrage."
    },
    {
      id: "total-ineo-first-0w30-5l",
      brand: "TOTALENERGIES",
      title: "Huile moteur essence/diesel TOTALENERGIES QUARTZ INEO FIRST 0W30 (C2, PSA B71 2312), 5 litres",
      viscosity: "0W30",
      volumeL: 5,
      fap: true,
      acea: "ACEA C2",
      norms: ["PSA B71 2312", "PSA B71 2302", "Ford WSS-M2C950-A"],
      motorisation: "Essence/Diesel",
      ref: "PF019402",
      price: 48.90,
      inStock: true,
      stockQty: 11,
      mileageRange: [0, 150000],
      mileageLabel: "0 – 150 000 km",
      canStyle: "total-silver",
      canBadge: "INEO FIRST",
      canSub: "0W-30 PSA",
      summary: "Huile première monte Peugeot/Citroën (PureTech & BlueHDi) pour démarrages ultra-rapides à froid et baisse de conso."
    },
    {
      id: "areca-0w30-c3-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 0W30 (C2/C3, FAP, F7503), 5 litres",
      viscosity: "0W30",
      volumeL: 5,
      fap: true,
      acea: "ACEA C2 / C3",
      norms: ["PSA B71 2312", "VW 504.00/507.00", "BMW LL-04"],
      motorisation: "Essence/Diesel",
      ref: "PF021308",
      price: 42.90,
      inStock: true,
      stockQty: 8,
      mileageRange: [0, 160000],
      mileageLabel: "0 – 150 000 km",
      canStyle: "areca-grey",
      canBadge: "F7503",
      canSub: "0W30 C2/C3",
      summary: "Synthétique très fluide à froid pour moteurs modernes Euro 6 récents à faible kilométrage."
    },
    {
      id: "total-0w20-hybrid-5l",
      brand: "TOTALENERGIES",
      title: "Huile moteur essence/hybride TOTALENERGIES QUARTZ 9000 XTRA 0W20 (API SP, VW 508/509), 5 litres",
      viscosity: "0W20",
      volumeL: 5,
      fap: true,
      acea: "ACEA C5 / API SP",
      norms: ["VW 508.00/509.00", "ILSAC GF-6A", "Ford WSS-M2C948-B"],
      motorisation: "Essence / Hybride",
      ref: "PF024110",
      price: 49.90,
      inStock: true,
      stockQty: 6,
      mileageRange: [0, 140000],
      mileageLabel: "0 – 140 000 km",
      canStyle: "total-blue",
      canBadge: "XTRA 0W20",
      canSub: "HYBRID / SP",
      summary: "Conçue pour véhicules hybrides (Toyota) et moteurs essence récents à très faibles jeux mécaniques."
    },
    {
      id: "areca-f6000-5w40-c3-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 5W40 (C3, FAP, F6000), 5 litres",
      viscosity: "5W40",
      volumeL: 5,
      fap: true,
      acea: "ACEA C3",
      norms: ["VW 505.01", "BMW LL-04", "MB 229.51", "GM Dexos 2", "FIAT 9.55535-S2"],
      motorisation: "Essence/Diesel",
      ref: "PF014820",
      price: 34.90,
      inStock: true,
      stockQty: 27,
      mileageRange: [80000, 350000],
      mileageLabel: "100 000 – 300 000+ km",
      canStyle: "areca-grey",
      canBadge: "F6000",
      canSub: "5W40 C3 FAP",
      summary: "L'alliée des moteurs kilométrés (y compris avec FAP LL-04 / MB 229.51) : film plus épais à chaud, limite la conso d'huile."
    },
    {
      id: "elf-evolution-5w40-5l",
      brand: "ELF",
      title: "Huile moteur essence/diesel ELF EVOLUTION 900 NF 5W40 (A3/B4, RN0710), 5 litres",
      viscosity: "5W40",
      volumeL: 5,
      fap: false,
      acea: "ACEA A3/B4",
      norms: ["RENAULT RN0710", "RN0700", "PSA B71 2296", "VW 502.00/505.00"],
      motorisation: "Essence/Diesel",
      ref: "184210",
      price: 32.90,
      inStock: true,
      stockQty: 34,
      mileageRange: [80000, 320000],
      mileageLabel: "80 000 – 250 000 km",
      canStyle: "elf-blue",
      canBadge: "900 NF",
      canSub: "5W-40 A3/B4",
      summary: "100% synthèse idéale pour moteurs sans FAP > 120 000 km (Renault, Dacia, PSA, VW) : excellente protection anti-usure."
    },
    {
      id: "areca-5w40-a3b4-1l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 5W40 (A3/B4, F4500), 1 litre",
      viscosity: "5W40",
      volumeL: 1,
      fap: false,
      acea: "ACEA A3/B4",
      norms: ["PSA B71 2296", "RENAULT RN0710", "VW 502.00/505.00"],
      motorisation: "Essence/Diesel",
      ref: "112045",
      price: 8.90,
      inStock: true,
      stockQty: 42,
      mileageRange: [80000, 350000],
      mileageLabel: "Appoint / > 100 000 km",
      canStyle: "areca-1l",
      canBadge: "F4500",
      canSub: "5W40 1L",
      summary: "Format appoint 1 litre 5W40 synthèse pour moteurs essence et diesel sans FAP."
    },
    {
      id: "areca-s3000-10w40-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 10W40 (Semi-Synthèse, S3000, Fort Kilométrage), 5 litres",
      viscosity: "10W40",
      volumeL: 5,
      fap: false,
      acea: "ACEA A3/B4",
      norms: ["PSA B71 2300", "RENAULT RN0700", "VW 501.01/505.00", "MB 229.1"],
      motorisation: "Essence/Diesel",
      ref: "PF010944",
      price: 23.90,
      inStock: true,
      stockQty: 48,
      mileageRange: [150000, 450000],
      mileageLabel: "> 150 000 km (Sans FAP)",
      canStyle: "areca-silver",
      canBadge: "S3000",
      canSub: "10W40 A3/B4",
      summary: "Spécialement adaptée aux moteurs sans FAP fortement kilométrés : compense les jeux d'usure et réduit la consommation d'huile."
    },
    {
      id: "total-quartz-7000-10w40-5l",
      brand: "TOTALENERGIES",
      title: "Huile moteur essence/diesel TOTALENERGIES QUARTZ 7000 10W40 (A3/B4, PSA B71 2300), 5 litres",
      viscosity: "10W40",
      volumeL: 5,
      fap: false,
      acea: "ACEA A3/B4",
      norms: ["PSA B71 2300", "VW 501.01/505.00", "MB 229.3", "RENAULT RN0700"],
      motorisation: "Essence/Diesel",
      ref: "215089",
      price: 29.90,
      inStock: true,
      stockQty: 25,
      mileageRange: [140000, 450000],
      mileageLabel: "> 150 000 km (Sans FAP)",
      canStyle: "total-silver",
      canBadge: "QUARTZ 7000",
      canSub: "10W-40",
      summary: "Technologie Clean-Shield : garde propres les moteurs essence/diesel kilométrés sans FAP tout en maintenant une pression stable."
    },
    {
      id: "areca-15w40-mineral-5l",
      brand: "ARECA",
      title: "Huile moteur essence/diesel ARECA 15W40 (Minérale, M2000, Très Fort Kilométrage), 5 litres",
      viscosity: "15W40",
      volumeL: 5,
      fap: false,
      acea: "ACEA A3/B3",
      norms: ["API SL/CF", "MB 229.1", "VW 505.00"],
      motorisation: "Essence/Diesel",
      ref: "104512",
      price: 18.90,
      inStock: true,
      stockQty: 16,
      mileageRange: [220000, 500000],
      mileageLabel: "> 220 000 km (Anciens)",
      canStyle: "areca-mineral",
      canBadge: "M2000",
      canSub: "15W40 MIN",
      summary: "Huile minérale épaisse réservée aux véhicules anciens sans FAP (> 220 000 km) présentant une consommation d'huile."
    },
    {
      id: "castrol-gtx-10w40-5l",
      brand: "CASTROL",
      title: "Huile moteur essence/diesel CASTROL GTX 10W40 A3/B4 (Protection Boues & Kilométrage), 5 litres",
      viscosity: "10W40",
      volumeL: 5,
      fap: false,
      acea: "ACEA A3/B4",
      norms: ["VW 501.01/505.00", "MB 229.1", "FIAT 9.55535-D2"],
      motorisation: "Essence/Diesel",
      ref: "PF017720",
      price: 31.90,
      inStock: false,
      stockQty: 0,
      mileageRange: [150000, 450000],
      mileageLabel: "> 150 000 km",
      canStyle: "castrol-white",
      canBadge: "GTX",
      canSub: "10W-40 A3/B4",
      summary: "Formule Double Action contre les dépôts et boues dans les moteurs à fort kilométrage (en réapprovisionnement)."
    }
  ];

  // Raccourcis rapides sur l'écran d'accueil (dont les 3 véhicules pris en photo par l'utilisateur!)
  const QUICK_PRESETS = [
    { brandId: "citroen", modelId: "c3-picasso", engineId: "c3p-16hdi90-nofap", km: 185000 },
    { brandId: "audi", modelId: "q3", engineId: "q3-20tdi140", km: 145000 },
    { brandId: "peugeot", modelId: "partner-tepee", engineId: "partner-16hdi92-fap", km: 165000 },
    { brandId: "renault", modelId: "clio-iv", engineId: "clio4-15dci90", km: 120000 },
    { brandId: "volkswagen", modelId: "golf-vii", engineId: "g7-14tsi125", km: 195000 },
    { brandId: "peugeot", modelId: "206", engineId: "206-14i75", km: 240000 }
  ];

  function getBracketForKm(km) {
    if (km < 80000) return MILEAGE_BRACKETS[0];
    if (km < 150000) return MILEAGE_BRACKETS[1];
    if (km < 220000) return MILEAGE_BRACKETS[2];
    return MILEAGE_BRACKETS[3];
  }

  return {
    MILEAGE_BRACKETS,
    VISCOSITIES,
    VISCOSITY_RANK,
    BRANDS,
    OILS,
    QUICK_PRESETS,
    getBracketForKm
  };
})();
