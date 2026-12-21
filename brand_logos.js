// Logos vectoriels SVG stylisés pour les 41 marques automobiles (rendu net sur Retina / iPad / téléphone)
window.CARTER_BRAND_LOGOS = (function () {
  function svgWrap(bg, inner, stroke) {
    const ring = stroke ? `<rect x="1.5" y="1.5" width="49" height="49" rx="13" fill="none" stroke="${stroke}" stroke-width="1.5" opacity="0.55"/>` : "";
    return `<svg class="brand-logo-svg" viewBox="0 0 52 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="52" height="52" rx="14" fill="${bg}"/>
      ${ring}
      ${inner}
    </svg>`;
  }

  const LOGOS = {
    renault: svgWrap("#141518", `
      <polygon points="26,7 41,26 26,45 11,26" fill="none" stroke="#f2c400" stroke-width="3.6" stroke-linejoin="round"/>
      <polygon points="26,14 34,26 26,38 18,26" fill="none" stroke="#f2c400" stroke-width="2.2" stroke-linejoin="round"/>
    `, "#f2c400"),

    peugeot: svgWrap("#142254", `
      <path d="M12,11 H40 V26 C40,36 33,42 26,45 C19,42 12,36 12,26 Z" fill="#1b2d6d" stroke="#dfe4ec" stroke-width="2.2"/>
      <text x="26" y="31" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="13" letter-spacing="0.4">PEU</text>
      <path d="M18,19 C22,15 30,15 34,19" fill="none" stroke="#f2c400" stroke-width="2.2" stroke-linecap="round"/>
    `, "#aeb6c8"),

    citroen: svgWrap("#1a1c20", `
      <path d="M12,29 L26,16 L40,29" fill="none" stroke="#e0242c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12,38 L26,25 L40,38" fill="none" stroke="#e0242c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    `, "#c92a2a"),

    ds: svgWrap("#1e1a18", `
      <polygon points="26,9 39,26 26,43 13,26" fill="none" stroke="#e8c382" stroke-width="2.6"/>
      <text x="26" y="31" text-anchor="middle" fill="#f5dfb0" font-family="Montserrat,sans-serif" font-weight="900" font-size="14" letter-spacing="0.8">DS</text>
    `, "#e8c382"),

    dacia: svgWrap("#394d3c", `
      <path d="M9,21 L20,21 L24,26 L20,31 L9,31" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M43,21 L32,21 L28,26 L32,31 L43,31" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linejoin="round"/>
    `, "#b2d1b7"),

    kia: svgWrap("#bb162b", `
      <path d="M10,33 L10,19 L14,19 L14,25 L21,19 L25,19 L18,25 L26,33 L26,19 L30,19 L30,33 L38,19 L42,33" fill="none" stroke="#ffffff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
    `),

    hyundai: svgWrap("#002c5f", `
      <ellipse cx="26" cy="26" rx="19" ry="11.5" fill="none" stroke="#e6eaf0" stroke-width="2.6"/>
      <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-style="italic" font-size="18">H</text>
    `, "#9ab1cc"),

    toyota: svgWrap("#f4f5f7", `
      <ellipse cx="26" cy="26" rx="19" ry="13" fill="none" stroke="#cc0000" stroke-width="2.8"/>
      <ellipse cx="26" cy="26" rx="6" ry="12.5" fill="none" stroke="#cc0000" stroke-width="2.4"/>
      <ellipse cx="26" cy="21" rx="14" ry="5" fill="none" stroke="#cc0000" stroke-width="2.4"/>
    `, "#cc0000"),

    lexus: svgWrap("#1a1d24", `
      <ellipse cx="26" cy="26" rx="18" ry="12.5" fill="none" stroke="#dfe4ec" stroke-width="2.5"/>
      <path d="M29,18 L20,32 H34" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    `, "#9da4b0"),

    nissan: svgWrap("#17191d", `
      <circle cx="26" cy="26" r="16" fill="none" stroke="#d8dde6" stroke-width="2.8"/>
      <rect x="7" y="21.5" width="38" height="9" rx="2" fill="#c3002f"/>
      <text x="26" y="28.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.6" letter-spacing="0.5">NISSAN</text>
    `, "#8f96a3"),

    honda: svgWrap("#c40000", `
      <rect x="11" y="12" width="30" height="28" rx="6" fill="none" stroke="#ffffff" stroke-width="2.8"/>
      <text x="26" y="34" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="22">H</text>
    `),

    mazda: svgWrap("#1f2329", `
      <ellipse cx="26" cy="26" rx="17" ry="14" fill="none" stroke="#d8dee8" stroke-width="2.6"/>
      <path d="M12,21 Q26,33 40,21" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M26,28 V34" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    `, "#8b929e"),

    suzuki: svgWrap("#003c8f", `
      <path d="M17,13 L35,21 L22,26 L35,31 L17,39 L30,31 L17,26 L30,21 Z" fill="#e61c24"/>
    `, "#6e9bd6"),

    mitsubishi: svgWrap("#1d1f24", `
      <polygon points="26,9 32,20 26,30 20,20" fill="#e60012"/>
      <polygon points="26,30 39,30 34,40 21,40" fill="#e60012"/>
      <polygon points="26,30 13,30 18,40 31,40" fill="#e60012"/>
    `, "#e60012"),

    subaru: svgWrap("#003d8f", `
      <ellipse cx="26" cy="26" rx="19" ry="12" fill="#004eb0" stroke="#e4e9f0" stroke-width="2.4"/>
      <polygon points="18,22 21,25 18,28 15,25" fill="#fff"/>
      <circle cx="29" cy="21" r="1.8" fill="#fff"/>
      <circle cx="34" cy="23" r="1.6" fill="#fff"/>
      <circle cx="30" cy="27" r="1.6" fill="#fff"/>
      <circle cx="36" cy="28" r="1.4" fill="#fff"/>
    `, "#9cb8e0"),

    mg: svgWrap("#9b161c", `
      <polygon points="18,9 34,9 43,18 43,34 34,43 18,43 9,34 9,18" fill="none" stroke="#ffffff" stroke-width="2.8"/>
      <text x="26" y="31.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="16">MG</text>
    `),

    byd: svgWrap("#15171c", `
      <ellipse cx="26" cy="26" rx="20" ry="12" fill="none" stroke="#dfe4ec" stroke-width="2.2"/>
      <text x="26" y="30.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="12.5" letter-spacing="1.2">BYD</text>
    `, "#9aa1ad"),

    ssangyong: svgWrap("#1f3a68", `
      <ellipse cx="26" cy="26" rx="18" ry="12" fill="none" stroke="#e3e8f0" stroke-width="2.2"/>
      <text x="26" y="30.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="11.5" letter-spacing="0.6">KGM</text>
    `, "#8ba4cc"),

    isuzu: svgWrap("#c61920", `
      <text x="26" y="30.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="10.2" letter-spacing="0.6">ISUZU</text>
    `),

    volkswagen: svgWrap("#002f6c", `
      <circle cx="26" cy="26" r="18" fill="none" stroke="#ffffff" stroke-width="2.8"/>
      <path d="M16,14 L26,30 L36,14 M15,24 L26,41 L37,24" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    `, "#7ca4db"),

    audi: svgWrap("#18191d", `
      <circle cx="14" cy="26" r="6.5" fill="none" stroke="#e8ecf2" stroke-width="2.2"/>
      <circle cx="22" cy="26" r="6.5" fill="none" stroke="#e8ecf2" stroke-width="2.2"/>
      <circle cx="30" cy="26" r="6.5" fill="none" stroke="#e8ecf2" stroke-width="2.2"/>
      <circle cx="38" cy="26" r="6.5" fill="none" stroke="#e8ecf2" stroke-width="2.2"/>
    `, "#9ba2ad"),

    bmw: svgWrap("#14171d", `
      <circle cx="26" cy="26" r="18" fill="#14171d" stroke="#e6eaf0" stroke-width="2.4"/>
      <circle cx="26" cy="26" r="12" fill="#ffffff"/>
      <path d="M26,14 A12,12 0 0,0 14,26 H26 Z" fill="#0066b1"/>
      <path d="M26,38 A12,12 0 0,0 38,26 H26 Z" fill="#0066b1"/>
      <circle cx="26" cy="26" r="12" fill="none" stroke="#14171d" stroke-width="1.2"/>
    `, "#b2bac7"),

    mercedes: svgWrap("#14171d", `
      <circle cx="26" cy="26" r="18" fill="none" stroke="#e3e7ed" stroke-width="2.6"/>
      <path d="M26,9 L26,26 M26,26 L11,36 M26,26 L41,36" stroke="#e3e7ed" stroke-width="3" stroke-linecap="round"/>
    `, "#9aa1ad"),

    opel: svgWrap("#1a1c20", `
      <circle cx="26" cy="26" r="16" fill="none" stroke="#f2c400" stroke-width="2.6"/>
      <path d="M8,25 L29,21 L23,27 L44,27" fill="none" stroke="#f2c400" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    `, "#f2c400"),

    porsche: svgWrap("#1e1a18", `
      <path d="M13,10 H39 V27 C39,37 32,42 26,45 C20,42 13,37 13,27 Z" fill="#d4a017" stroke="#f2d675" stroke-width="1.6"/>
      <rect x="14" y="11" width="12" height="14" fill="#9c191f"/>
      <rect x="26" y="25" width="12" height="14" fill="#9c191f"/>
      <rect x="14" y="25" width="12" height="14" fill="#18191c"/>
      <text x="26" y="30" text-anchor="middle" fill="#fff" font-family="Montserrat,sans-serif" font-weight="900" font-size="9">P</text>
    `, "#d4a017"),

    smart: svgWrap("#1c1f24", `
      <circle cx="22" cy="26" r="10" fill="none" stroke="#ffffff" stroke-width="3.2"/>
      <polygon points="34,17 44,26 34,35 37,26" fill="#f59f00"/>
    `, "#f59f00"),

    fiat: svgWrap("#8f1220", `
      <rect x="8" y="13" width="36" height="26" rx="5" fill="#9e1424" stroke="#f1f3f5" stroke-width="2.2"/>
      <text x="26" y="31.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="13.5" letter-spacing="0.8">FIAT</text>
    `),

    "alfa-romeo": svgWrap("#1a2238", `
      <circle cx="26" cy="26" r="18" fill="#ffffff" stroke="#d4af37" stroke-width="2.5"/>
      <path d="M26,10 A16,16 0 0,0 26,42 Z" fill="#ffffff"/>
      <path d="M26,10 A16,16 0 0,1 26,42 Z" fill="#2b8a3e"/>
      <rect x="15" y="23.5" width="12" height="5" fill="#c92027"/>
      <rect x="18.5" y="16" width="5" height="20" fill="#c92027"/>
    `, "#d4af37"),

    lancia: svgWrap("#142854", `
      <path d="M12,11 H40 V27 C40,36 33,42 26,44 C19,42 12,36 12,27 Z" fill="#1b3570" stroke="#e4e9f2" stroke-width="2"/>
      <text x="26" y="30" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="9.2">LANCIA</text>
    `),

    seat: svgWrap("#1d1f24", `
      <path d="M16,14 H36 M16,22 H36 M16,30 H36 M16,38 H36" stroke="#c92027" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="20" y="12" width="12" height="28" rx="4" fill="#1d1f24" opacity="0.55"/>
      <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="18">S</text>
    `, "#c92027"),

    cupra: svgWrap("#18191d", `
      <path d="M12,15 L26,38 L40,15" fill="none" stroke="#c98e55" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M19,15 L26,27 L33,15" fill="none" stroke="#c98e55" stroke-width="2.5" stroke-linejoin="round"/>
    `, "#c98e55"),

    skoda: svgWrap("#154728", `
      <circle cx="26" cy="26" r="17" fill="#1b5e34" stroke="#8ce99a" stroke-width="2.4"/>
      <path d="M14,29 C18,17 31,15 39,20 C33,22 28,26 24,33 Z" fill="#8ce99a"/>
    `, "#8ce99a"),

    volvo: svgWrap("#172844", `
      <circle cx="26" cy="28" r="14" fill="none" stroke="#dfe5ef" stroke-width="3"/>
      <path d="M36,18 L43,11 M36,11 H43 V18" fill="none" stroke="#dfe5ef" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="9" y="23.5" width="34" height="9" rx="1.5" fill="#1c355e"/>
      <text x="26" y="30.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.8" letter-spacing="0.8">VOLVO</text>
    `, "#91a7cc"),

    mini: svgWrap("#15171a", `
      <path d="M5,21 H17 M5,26 H16 M5,31 H17 M35,21 H47 M36,26 H47 M35,31 H47" stroke="#dfe4ec" stroke-width="2" stroke-linecap="round"/>
      <circle cx="26" cy="26" r="10.5" fill="#15171a" stroke="#ffffff" stroke-width="2.4"/>
      <text x="26" y="29" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="7.5">MINI</text>
    `, "#9aa1ad"),

    "land-rover": svgWrap("#13472e", `
      <ellipse cx="26" cy="26" rx="20" ry="12.5" fill="#165738" stroke="#d4af37" stroke-width="2.2"/>
      <text x="26" y="24.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="6.8">LAND</text>
      <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="6.8">ROVER</text>
    `, "#d4af37"),

    jaguar: svgWrap("#20242c", `
      <ellipse cx="26" cy="26" rx="19" ry="12" fill="none" stroke="#c9d0dc" stroke-width="2.2"/>
      <text x="26" y="30" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="9.5" letter-spacing="0.5">JAG</text>
    `, "#8c95a6"),

    ford: svgWrap("#003478", `
      <ellipse cx="26" cy="26" rx="20" ry="12.5" fill="#003d8f" stroke="#eef2f7" stroke-width="2.4"/>
      <text x="26" y="31" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-weight="700" font-style="italic" font-size="14.5">Ford</text>
    `, "#9cb8e0"),

    jeep: svgWrap("#2d401c", `
      <text x="26" y="31.5" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="14" letter-spacing="0.5">Jeep</text>
    `, "#a3b88c"),

    chevrolet: svgWrap("#1b1d22", `
      <polygon points="10,22 20,22 22,18 30,18 32,22 42,22 42,30 32,30 30,34 22,34 20,30 10,30" fill="#d9a520" stroke="#f5d472" stroke-width="1.6"/>
    `, "#d9a520"),

    tesla: svgWrap("#cc0000", `
      <path d="M12,16 C19,12 33,12 40,16 L38,19 C33,16.5 29,16.5 26,18 C23,16.5 19,16.5 14,19 Z" fill="#ffffff"/>
      <path d="M22,19 L26,41 L30,19 C28,18.2 24,18.2 22,19 Z" fill="#ffffff"/>
    `),

    "dodge-chrysler": svgWrap("#1a1c20", `
      <path d="M11,36 L25,16 L31,16 L17,36 Z M22,36 L36,16 L42,16 L28,36 Z" fill="#e0242c"/>
    `, "#e0242c")
  };

  function getLogoSvg(brand) {
    if (LOGOS[brand.id]) return LOGOS[brand.id];
    return svgWrap(brand.accent || "#1f1c6b", `
      <text x="26" y="32" text-anchor="middle" fill="#ffffff" font-family="Montserrat,sans-serif" font-weight="900" font-size="16">${(brand.name || "A").slice(0, 2)}</text>
    `);
  }

  return { getLogoSvg };
})();
