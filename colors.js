/* =====================================================================
   Colores: diccionario amplio (español + nombres de moda en inglés)
   Permite escribir cualquier color: "terracota", "apricot", "verde salvia
   claro", "#c9a27e"... y encuentra su tono. También sugiere el nombre
   más cercano a un tono elegido o tomado de la foto.
   ===================================================================== */
(() => {
  const C = {
    // Neutros
    "negro": "#111111", "negro mate": "#1c1c1c", "azabache": "#0b0b0b", "carbon": "#2b2b2b", "grafito": "#3a3a3c",
    "gris": "#8e8e8e", "gris claro": "#c8c8c8", "gris oscuro": "#4a4a4a", "gris perla": "#d4d2cd", "gris humo": "#9a9a95",
    "gris topo": "#6b625c", "plomo": "#6e6e6e", "acero": "#7b8794", "ceniza": "#b2b0ab", "plata": "#c0c0c0", "plateado": "#c4c4c4",
    "blanco": "#fafafa", "blanco roto": "#f3efe6", "hueso": "#ece5d6", "marfil": "#f6f0dc", "perla": "#ede8dd", "crudo": "#efe7d4",
    "crema": "#f3e8cc", "vainilla": "#f3e5ab", "nieve": "#fffafa", "off white": "#f3efe6", "ivory": "#f6f0dc", "cream": "#f3e8cc",
    "black": "#111111", "white": "#fafafa", "grey": "#8e8e8e", "gray": "#8e8e8e", "charcoal": "#36454f", "silver": "#c0c0c0",
    // Tierras / beige / marrones
    "beige": "#d9c7a7", "beis": "#d9c7a7", "arena": "#d2bf9b", "nude": "#d8b39a", "piel": "#e2bfa3", "champagne": "#ead9b8", "champan": "#ead9b8",
    "camel": "#b88a5a", "caramelo": "#b5733a", "miel": "#c58b2e", "tostado": "#a0703f", "tan": "#c2a07a", "khaki": "#b8a77a", "caqui": "#b8a77a",
    "taupe": "#8b7d70", "topo": "#7d6e63", "greige": "#b5aca0", "visón": "#8a7b6e", "vison": "#8a7b6e", "moka": "#6f4e37", "mocha": "#6f4e37",
    "cafe": "#5b3a29", "café": "#5b3a29", "marron": "#6b4226", "marrón": "#6b4226", "chocolate": "#4a2c1d", "cacao": "#5a3a2a", "canela": "#a5623a",
    "coñac": "#8f4a1d", "conac": "#8f4a1d", "cognac": "#8f4a1d", "cuero": "#8b5a2b", "suela": "#a8693a", "avellana": "#8e6a4b", "nuez": "#6a4a32",
    "castaño": "#6f4429", "castano": "#6f4429", "chestnut": "#954535", "brown": "#6b4226", "tabaco": "#715235", "tobacco": "#715235",
    "terracota": "#c0603e", "teja": "#b5532f", "ladrillo": "#a3452e", "oxido": "#a5492a", "óxido": "#a5492a", "rust": "#a5492a", "cobre": "#b2643a",
    "copper": "#b2643a", "bronce": "#9c6b30", "bronze": "#9c6b30", "ocre": "#c48a2c", "ochre": "#c48a2c", "mostaza": "#c9a227", "mustard": "#c9a227",
    "camello": "#b88a5a", "cappuccino": "#9a7b62", "capuchino": "#9a7b62", "latte": "#c8ad8f", "biscuit": "#d9bf9c", "galleta": "#d9bf9c",
    "sand": "#d2bf9b", "stone": "#b7ad9f", "piedra": "#b7ad9f", "mink": "#8a7b6e", "fawn": "#c19a6b", "cervato": "#c19a6b",
    // Rojos / vinos
    "rojo": "#c62828", "red": "#c62828", "rojo cereza": "#a4161a", "cereza": "#9b1b30", "cherry": "#9b1b30", "carmin": "#960018", "carmín": "#960018",
    "escarlata": "#d0312d", "scarlet": "#d0312d", "bermellon": "#d9381e", "bermellón": "#d9381e", "rubi": "#9b111e", "rubí": "#9b111e",
    "granate": "#7b1e2b", "vino": "#6d1a2a", "vinotinto": "#5e1224", "tinto": "#5e1224", "burdeos": "#6a1b2a", "bordo": "#6a1b2a", "bordó": "#6a1b2a",
    "borgoña": "#7a1f3d", "borgona": "#7a1f3d", "burgundy": "#7a1f3d", "wine": "#6d1a2a", "marsala": "#8a3b3b", "oxblood": "#4a0f14", "sangre de toro": "#4a0f14",
    "frambuesa": "#b3264b", "raspberry": "#b3264b", "fresa": "#d6334a", "tomate": "#d9482b", "coral": "#ef7c63", "salmon": "#f08a6c", "salmón": "#f08a6c",
    // Rosas / morados
    "rosa": "#e8a0b4", "rosado": "#eaa7b8", "pink": "#e8a0b4", "rosa palo": "#e3b7b3", "palo rosa": "#e3b7b3", "rosa viejo": "#c48e8e", "dusty pink": "#d4a5a5",
    "blush": "#e8c0b8", "rubor": "#e8c0b8", "rosa bebe": "#f6cfd8", "rosa bebé": "#f6cfd8", "chicle": "#f19cbb", "bubblegum": "#f19cbb",
    "fucsia": "#d1358f", "fuchsia": "#d1358f", "magenta": "#c2187a", "hot pink": "#e64c95", "rosa chicle": "#f19cbb", "rosa fuerte": "#e64c95",
    "durazno": "#f4b28a", "melocoton": "#f4b28a", "melocotón": "#f4b28a", "peach": "#f4b28a", "albaricoque": "#f2a66a", "apricot": "#f2a66a",
    "damasco": "#f2a66a", "mauve": "#b3869a", "malva": "#b3869a", "lila": "#c3a6d8", "lilac": "#c3a6d8", "lavanda": "#b7a7d6", "lavender": "#b7a7d6",
    "violeta": "#7d4fa0", "violet": "#7d4fa0", "morado": "#5f2a7a", "purpura": "#6a1b7a", "púrpura": "#6a1b7a", "purple": "#5f2a7a",
    "berenjena": "#4b2142", "eggplant": "#4b2142", "ciruela": "#6c2a4f", "plum": "#6c2a4f", "uva": "#5b2a5e", "orquidea": "#b46ea8", "orquídea": "#b46ea8",
    "orchid": "#b46ea8", "amatista": "#8a62b0", "rose": "#d98e9a", "rosewood": "#8a4b4b", "palo de rosa": "#b7737a",
    // Naranjas / amarillos
    "naranja": "#e8742a", "anaranjado": "#e8742a", "orange": "#e8742a", "mandarina": "#f28a2e", "calabaza": "#d6701f", "pumpkin": "#d6701f",
    "zanahoria": "#e4692a", "amarillo": "#f2cc2f", "yellow": "#f2cc2f", "limon": "#e6dd4a", "limón": "#e6dd4a", "lemon": "#e6dd4a",
    "canario": "#f4d73b", "pastel amarillo": "#f7e7a1", "mantequilla": "#f2e1a0", "butter": "#f2e1a0", "oro": "#c9a227", "dorado": "#c8a24a",
    "gold": "#c8a24a", "oro rosa": "#c99a8b", "rose gold": "#c99a8b", "oro viejo": "#a6862e", "ambar": "#d1912b", "ámbar": "#d1912b", "amber": "#d1912b",
    "girasol": "#f0b52b", "maiz": "#e8c547", "maíz": "#e8c547",
    // Verdes
    "verde": "#2e7d4f", "green": "#2e7d4f", "verde oscuro": "#1f4d34", "verde claro": "#8fc79a", "verde botella": "#1e4d2b", "bottle green": "#1e4d2b",
    "verde militar": "#4b5320", "militar": "#4b5320", "army": "#4b5320", "oliva": "#6b7a3a", "verde oliva": "#6b7a3a", "olive": "#6b7a3a",
    "caqui verde": "#8a8b5c", "salvia": "#9caf88", "verde salvia": "#9caf88", "sage": "#9caf88", "menta": "#a8dcc0", "mint": "#a8dcc0",
    "pistacho": "#a8c47a", "pistachio": "#a8c47a", "esmeralda": "#1f8a5b", "emerald": "#1f8a5b", "jade": "#3a9a76", "lima": "#9ccc3c", "lime": "#9ccc3c",
    "verde limon": "#b4d23c", "verde limón": "#b4d23c", "musgo": "#5c6b33", "moss": "#5c6b33", "bosque": "#22482f", "forest": "#22482f",
    "verde agua": "#8fd1c1", "aguamarina": "#7fcfc0", "aquamarine": "#7fcfc0", "eucalipto": "#7ea08c", "kiwi": "#8ab33f", "pino": "#2a5a40",
    "verde ingles": "#1e4433", "verde inglés": "#1e4433", "hunter green": "#355e3b", "verde musgo": "#5c6b33", "verde esmeralda": "#1f8a5b", "verde menta": "#a8dcc0", "verde pistacho": "#a8c47a", "azul turquesa": "#2fb3a6", "rojo vino": "#6d1a2a", "rosa fucsia": "#d1358f", "gris plomo": "#6e6e6e", "marron chocolate": "#4a2c1d", "café claro": "#a47551", "cafe claro": "#a47551",
    // Azules
    "azul": "#2a5ba8", "blue": "#2a5ba8", "azul marino": "#1b2a4a", "marino": "#1b2a4a", "navy": "#1b2a4a", "azul oscuro": "#1d3461",
    "azul claro": "#9cc3e6", "celeste": "#9cc9ec", "sky blue": "#9cc9ec", "cielo": "#9cc9ec", "azul cielo": "#9cc9ec", "baby blue": "#b9d6ef", "azul bebe": "#b9d6ef",
    "azul rey": "#2747a8", "azul francia": "#2f5fbf", "royal blue": "#2747a8", "azulino": "#3f6fd1", "cobalto": "#1f4fae", "cobalt": "#1f4fae",
    "zafiro": "#1f3d8a", "sapphire": "#1f3d8a", "indigo": "#3b3f8f", "índigo": "#3b3f8f", "denim": "#4a6b8f", "jean": "#4a6b8f", "mezclilla": "#4a6b8f",
    "petroleo": "#1f4f5a", "petróleo": "#1f4f5a", "azul petroleo": "#1f4f5a", "azul petróleo": "#1f4f5a", "petrol": "#1f4f5a", "teal": "#1f7a7a",
    "turquesa": "#2fb3a6", "turquoise": "#2fb3a6", "cian": "#2bb5d0", "cyan": "#2bb5d0", "aqua": "#6fd2d6", "azul acero": "#4f6d8a", "steel blue": "#4f6d8a",
    "azul grisaceo": "#6f8396", "azul grisáceo": "#6f8396", "pizarra": "#5a6b7b", "slate": "#5a6b7b", "azul hielo": "#cfe3ef", "ice blue": "#cfe3ef",
    "lavanda azul": "#a5b4dc", "periwinkle": "#a5b4dc", "pervinca": "#a5b4dc", "klein": "#002fa7", "azul klein": "#002fa7", "electrico": "#2a63ff", "azul electrico": "#2a63ff",
    // Metálicos / especiales
    "metalizado": "#b8b8b8", "tornasol": "#a7a3c9", "holografico": "#c7c3e6", "holográfico": "#c7c3e6", "transparente": "#e9eef0", "animal print": "#a07b4f",
    "leopardo": "#b08a4e", "cebra": "#555555", "serpiente": "#8f8a73", "croco": "#5d5346", "multicolor": "#999999", "estampado": "#999999",
  };

  const MODS = {
    claro: (l) => l + 18, clara: (l) => l + 18, light: (l) => l + 18, pastel: (l) => Math.max(l, 82), palido: (l) => l + 22, pálido: (l) => l + 22,
    oscuro: (l) => l - 18, oscura: (l) => l - 18, dark: (l) => l - 18, profundo: (l) => l - 14, intenso: (l) => l - 6, deep: (l) => l - 14,
  };

  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const DICT = {};
  for (const [k, v] of Object.entries(C)) DICT[norm(k)] = v;
  // un nombre por color normalizado (se prefiere la versión con tilde/ñ)
  const byNorm = new Map();
  for (const k of Object.keys(C)) { const n = norm(k), cur = byNorm.get(n); if (!cur || (/[^\x00-\x7f]/.test(k) && !/[^\x00-\x7f]/.test(cur))) byNorm.set(n, k); }
  const NAMES = [...byNorm.values()];

  // ---- conversiones ----
  const hexToRgb = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgbToHex = (r, g, b) => "#" + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b); let h, s; const l = (max + min) / 2;
    if (max === min) h = s = 0; else { const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    return [h * 360, s * 100, l * 100];
  }
  function hslToHex(h, s, l) {
    s /= 100; l = Math.max(3, Math.min(97, l)) / 100; const k = (n) => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
  }
  function rgbToLab(r, g, b) {
    [r, g, b] = [r, g, b].map((v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; });
    let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    [x, y, z] = [x, y, z].map((v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116));
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const dist = (a, b) => { const A = rgbToLab(...hexToRgb(a)), B = rgbToLab(...hexToRgb(b)); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

  // Colores CSS del navegador (todos los nombres en inglés: "salmon", "orchid", "peru"...)
  let ctx;
  function cssColor(name) {
    if (!/^[a-z]+$/.test(name)) return null;
    ctx = ctx || document.createElement("canvas").getContext("2d");
    ctx.fillStyle = "#010203"; ctx.fillStyle = name;
    return ctx.fillStyle === "#010203" ? null : ctx.fillStyle;
  }

  /** Busca el tono de cualquier nombre de color. Devuelve "#rrggbb" o null. */
  function find(text) {
    const n = norm(text);
    if (!n) return null;
    if (/^#?[0-9a-f]{6}$/.test(n)) return "#" + n.replace("#", "");
    if (/^#?[0-9a-f]{3}$/.test(n)) return rgbToHex(...hexToRgb(n));
    if (DICT[n]) return DICT[n];
    // modificadores: "verde salvia claro", "azul oscuro intenso"
    const words = n.split(" ");
    const mods = words.filter((w) => MODS[w]);
    const base = words.filter((w) => !MODS[w] && !["de", "con", "y", "tono", "color"].includes(w)).join(" ");
    let hex = DICT[base] || cssColor(base.replace(/ /g, ""));
    if (!hex) {
      // primera coincidencia parcial: "rosa palo nude" -> "rosa palo"
      for (let i = words.length; i > 0 && !hex; i--) for (let j = 0; j + i <= words.length && !hex; j++) hex = DICT[words.slice(j, j + i).join(" ")];
    }
    if (!hex) return null;
    if (!mods.length) return hex;
    let [h, s, l] = rgbToHsl(...hexToRgb(hex));
    mods.forEach((m) => { l = MODS[m](l); if (m === "pastel") s = Math.min(s, 55); });
    return hslToHex(h, s, l);
  }

  /** Sugerencias para autocompletar mientras se escribe. */
  function suggest(text, limit = 8) {
    const n = norm(text);
    if (!n) return [];
    const starts = [], contains = [];
    for (const name of NAMES) {
      const k = norm(name);
      if (k.startsWith(n)) starts.push(name); else if (k.includes(n)) contains.push(name);
    }
    return [...starts.sort((a, b) => a.length - b.length), ...contains].slice(0, limit).map((name) => ({ name: name[0].toUpperCase() + name.slice(1), hex: C[name] }));
  }

  /** Nombre en español más cercano a un tono. */
  function nearest(hex) {
    let best = null, bd = Infinity;
    for (const name of NAMES) {
      if (/^[a-z ]+$/.test(name) && ["black","white","grey","gray","red","blue","green","pink","yellow","orange","purple","brown","navy","silver","gold","cream","ivory","sand","stone","wine","rose","cherry","lemon","lime","mint","sage","olive","forest","moss","teal","cyan","aqua","slate","denim","cobalt","sapphire","plum","orchid","eggplant","lilac","lavender","violet","mauve","peach","apricot","amber","mustard","ochre","rust","copper","bronze","fawn","mink","tan","khaki","taupe","chestnut","tobacco","burgundy","oxblood","raspberry","scarlet","bubblegum","blush","charcoal","biscuit","latte","cappuccino","butter","emerald","pistachio","aquamarine","turquoise","periwinkle","petrol","fuchsia","army","jean","sky blue","baby blue","royal blue","steel blue","ice blue","bottle green","hunter green","hot pink","dusty pink","rose gold","off white","rosewood"].includes(name)) continue;
      const d = dist(hex, C[name]);
      if (d < bd) { bd = d; best = name; }
    }
    return best ? best[0].toUpperCase() + best.slice(1) : "";
  }

  /** Color dominante de una imagen (ignora fondos casi blancos/negros y bordes). */
  function dominant(source) {
    const S = 64, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d", { willReadFrequently: true });
    g.drawImage(source, 0, 0, S, S);
    let data; try { data = g.getImageData(0, 0, S, S).data; } catch { return null; }
    const buckets = new Map();
    for (let y = 8; y < S - 8; y++) for (let x = 8; x < S - 8; x++) {
      const i = (y * S + x) * 4, r = data[i], gg = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 200) continue;
      const [, s, l] = rgbToHsl(r, gg, b);
      if (l > 93 || (l > 85 && s < 12)) continue; // fondo blanco
      const key = (r >> 4) + "," + (gg >> 4) + "," + (b >> 4);
      const cx = Math.abs(x - S / 2) + Math.abs(y - S / 2);
      const w = 1 + (S - cx) / S; // pesa más el centro
      const e = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
      e.r += r * w; e.g += gg * w; e.b += b * w; e.n += w; buckets.set(key, e);
    }
    let best = null; for (const e of buckets.values()) if (!best || e.n > best.n) best = e;
    return best ? rgbToHex(best.r / best.n, best.g / best.n, best.b / best.n) : null;
  }

  const isLight = (hex) => { const [r, g, b] = hexToRgb(hex || "#888888"); return (r * 299 + g * 587 + b * 114) / 1000 > 170; };

  window.Colores = { find, suggest, nearest, dominant, dist, isLight, norm };
})();
