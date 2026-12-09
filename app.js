/* =====================================================================
   Inventario de Carteras · inventario, ventas y fotos
   ===================================================================== */
(() => {
  "use strict";

  const CFG = window.APP_CONFIG || {};
  // ¿llegó desde el enlace "recuperar contraseña" del correo? (se lee antes de que Supabase limpie la dirección)
  let RECOVERING = /type=recovery/.test(location.hash) || /type=recovery/.test(location.search);
  const DEMO = !CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY;
  const LOCALE = CFG.LOCALE || "es-BO";
  const METODOS = CFG.METODOS_PAGO || ["Efectivo", "QR", "Efectivo + QR"];
  const BUCKET = "carteras";
  const Col = window.Colores;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // ---------------- utilidades ----------------
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const moneyFmt = (() => { try { return new Intl.NumberFormat(LOCALE, { style: "currency", currency: CFG.MONEDA || "BOB" }); } catch { return { format: (n) => Number(n).toFixed(2) }; } })();
  const money = (n) => moneyFmt.format(Number(n) || 0);
  const curSymbol = (() => { try { return moneyFmt.formatToParts(0).find((p) => p.type === "currency")?.value || ""; } catch { return ""; } })();
  const num = (v) => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
  const round2 = (n) => Math.round(n * 100) / 100;
  const hhmm = (d) => new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit" }).format(new Date(d));
  const fullDate = (d) => new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
  const dayLabel = (d) => {
    const x = new Date(d), t = new Date(); const y = new Date(); y.setDate(t.getDate() - 1);
    if (x.toDateString() === t.toDateString()) return "Hoy";
    if (x.toDateString() === y.toDateString()) return "Ayer";
    return new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" }).format(x);
  };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const status = (c) => (c.stock <= 0 ? "agotado" : "disponible");
  const colorsOn = (c) => c.colores.filter((v) => v.stock > 0);
  const COLORES_COMUNES = ["Negro", "Blanco", "Beige", "Nude", "Camel", "Marrón", "Chocolate", "Vino", "Rojo", "Rosa", "Rosa palo", "Fucsia", "Lila", "Azul", "Azul marino", "Celeste", "Verde", "Verde oliva", "Mostaza", "Dorado", "Plateado", "Gris", "Terracota"];
  const validHex = (h) => (/^#[0-9a-f]{6}$/i.test(h || "") ? h : "#a8a29e");
  const BAG = '<svg viewBox="0 0 24 24"><path d="M5 9h14l-1.1 10.2a1 1 0 0 1-1 .8H7.1a1 1 0 0 1-1-.8z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/></svg>';
  const imgOrPh = (c) => c.imagen_url
    ? `<img src="${esc(c.imagen_url)}" alt="" loading="lazy" />`
    : ((h) => `<div class="ph" style="background:${h};color:${Col.isLight(h) ? "#161514" : "#f6f5f2"}">${BAG}</div>`)(validHex(c.color_hex || (c.colores && (colorsOn(c)[0] || c.colores[0])?.color_hex)));

  const IC = {
    cash: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
    qr: '<svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2h-2z"/></svg>',
    mix: '<svg viewBox="0 0 24 24"><rect x="2" y="8" width="12" height="9" rx="1.5"/><circle cx="8" cy="12.5" r="1.8"/><path d="M15 4h6v6h-6zM17.5 6.5h1"/><path d="M18 13v5"/></svg>',
    other: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
    seller: '<svg viewBox="0 0 24 24"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v7h14v-7"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
    stock: '<svg viewBox="0 0 24 24"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg>',
    hist: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 8H7"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  };
  // tipo de pago: cash (efectivo), qr, mix (efectivo + QR) u other
  const payKind = (m) => { const n = norm(m); const e = n.includes("efectivo"), q = /\bqr\b/.test(n); return e && q ? "mix" : q ? "qr" : e ? "cash" : "other"; };
  const payBadge = (m) => { const k = payKind(m); return `<span class="mbadge m-${k}">${IC[k]}${esc(m)}</span>`; };
  // cuánto entró en efectivo y por QR (sirve también para ventas antiguas sin esos datos)
  const saleSplit = (v) => {
    const t = Number(v.total) || 0, k = payKind(v.metodo_pago);
    if (v.monto_efectivo != null || v.monto_qr != null) return { ef: Number(v.monto_efectivo) || 0, qr: Number(v.monto_qr) || 0 };
    return { ef: k === "cash" ? t : 0, qr: k === "qr" ? t : 0 };
  };

  function toast(msg, type) {
    const t = document.createElement("div");
    t.className = "toast" + (type === "error" ? " err" : "");
    t.textContent = msg;
    // solo un aviso a la vez, para no tapar la pantalla
    $$("#toasts .toast").forEach((x) => x.remove());
    $("#toasts").appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, type === "error" ? 5000 : 2600);
  }
  function friendlyError(e) {
    const m = (e && (e.message || e.error_description || e.details)) || String(e);
    if (/cartera_colores_unico/i.test(m)) return "Ese modelo ya tiene un color con ese nombre.";
    if (/carteras_codigo_unico|duplicate key/i.test(m)) return "Ya existe una cartera con ese código.";
    if (/Invalid login credentials/i.test(m)) return "El correo o la contraseña no coinciden. Revísalos o toca “¿La olvidaste?”.";
    if (/same.*password|different from the old/i.test(m)) return "La contraseña nueva debe ser distinta de la anterior.";
    if (/Email not confirmed/i.test(m)) return "Aún no confirmaste tu correo. Revisa tu bandeja de entrada (y spam) y toca el enlace de confirmación.";
    if (/User already registered|already been registered/i.test(m)) return "Ese correo ya tiene una cuenta. Usa “Iniciar sesión”.";
    if (/Password should be at least|weak password/i.test(m)) return "La contraseña debe tener al menos 6 caracteres.";
    if (/Signups not allowed|signup is disabled/i.test(m)) return "El registro está desactivado. En Supabase activa Authentication → Sign In / Providers → Email → “Allow new users to sign up”.";
    if (/rate limit|too many/i.test(m)) return "Demasiados intentos. Espera un minuto y vuelve a probar.";
    if (/invalid.*email|Unable to validate email/i.test(m)) return "Ese correo no es válido.";
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Sin conexión. Revisa tu internet.";
    if (/precio_mayor|por_mayor|cartera_colores|ajustar_color|variante_id|marca|registrar_venta|anular_venta|venta_items|ventas|imagen_url|ajustes|vendedor|monto_/i.test(m) && /not find|does not exist|schema cache/i.test(m)) return "Falta actualizar la base de datos: ejecuta supabase/schema.sql en Supabase.";
    if (/Bucket not found/i.test(m)) return "Falta crear el espacio de fotos: ejecuta supabase/schema.sql en Supabase.";
    if (/JWT|row-level security|permission denied/i.test(m)) return "Tu sesión expiró o no tienes permiso. Vuelve a entrar.";
    return m;
  }

  // ---------------- imágenes ----------------
  async function loadImage(src) {
    return new Promise((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }
  async function resizeImage(file, max = 1200, quality = 0.84, type = "image/jpeg") {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      return await new Promise((r) => cv.toBlob(r, type, quality));
    } finally { URL.revokeObjectURL(url); }
  }
  const blobToDataURL = (b) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });

  // =====================================================================
  //  Datos: Supabase o demo local
  // =====================================================================
  function supabaseStore() {
    const sb = window.supabase.createClient(CFG.SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, ""), CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
    const ok = ({ data, error }) => { if (error) throw error; return data; };
    let ch = null;
    const pathOf = (url) => { const i = (url || "").indexOf(`/object/public/${BUCKET}/`); return i < 0 ? null : decodeURIComponent(url.slice(i + `/object/public/${BUCKET}/`.length)); };
    return {
      async getUser() { const { data } = await sb.auth.getSession(); return data.session?.user || null; },
      onAuth(cb) { sb.auth.onAuthStateChange((e, s) => cb(s?.user || null, e)); },
      async resetPassword(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
      async updatePassword(password) { const d = ok(await sb.auth.updateUser({ password })); return d.user; },
      async signIn(email, password) { ok(await sb.auth.signInWithPassword({ email, password })); },
      async signUp(email, password, nombre) {
        const d = ok(await sb.auth.signUp({ email, password, options: { data: { nombre }, emailRedirectTo: location.origin + location.pathname } }));
        // Supabase no avisa si el correo ya existe cuando la confirmación está activa: llega un usuario sin identidades
        if (d.user && Array.isArray(d.user.identities) && !d.user.identities.length) throw new Error("User already registered");
        return { needsConfirm: !d.session };
      },
      async getSetting(k) { const { data, error } = await sb.from("ajustes").select("valor").eq("clave", k).maybeSingle(); if (error) throw error; return data?.valor ?? null; },
      async setSetting(k, v) { ok(await sb.from("ajustes").upsert({ clave: k, valor: v, updated_at: new Date().toISOString() })); },
      async signOut() { await sb.auth.signOut(); },
      async list() { return ok(await sb.from("carteras").select("*, cartera_colores(*)").order("created_at", { ascending: false })); },
      async one(id) { return ok(await sb.from("carteras").select("*, cartera_colores(*)").eq("id", id).single()); },
      // guarda la cartera y sus colores: nuevos se crean, quitados se borran, y un cambio de cantidad queda en el historial
      async saveCartera(id, data, colores, removed) {
        const row = id ? ok(await sb.from("carteras").update(data).eq("id", id).select().single())
                       : ok(await sb.from("carteras").insert(data).select().single());
        if (removed.length) ok(await sb.from("cartera_colores").delete().in("id", removed));
        for (const [i, v] of colores.entries()) {
          if (v.id) {
            ok(await sb.from("cartera_colores").update({ color: v.color, color_hex: v.color_hex, orden: i }).eq("id", v.id));
            if (v.stock !== v.stock0) ok(await sb.rpc("ajustar_color", { p_variante_id: v.id, p_tipo: "ajuste", p_cantidad: v.stock, p_motivo: "Corrección al editar" }));
          } else ok(await sb.from("cartera_colores").insert({ cartera_id: row.id, color: v.color, color_hex: v.color_hex, stock: v.stock, orden: i }));
        }
        return this.one(row.id);
      },
      async remove(id) { ok(await sb.from("carteras").delete().eq("id", id)); },
      async history(id) { return ok(await sb.from("movimientos").select("*").eq("cartera_id", id).order("created_at", { ascending: false }).limit(100)); },
      async uploadImage(blob, folder) {
        const png = blob.type === "image/png";
        const path = `${folder || new Date().getFullYear()}/${uid()}.${png ? "png" : "jpg"}`;
        ok(await sb.storage.from(BUCKET).upload(path, blob, { contentType: png ? "image/png" : "image/jpeg", cacheControl: "31536000", upsert: false }));
        return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      },
      async deleteImage(url) { const p = pathOf(url); if (p) await sb.storage.from(BUCKET).remove([p]); },
      async sell(items, d) {
        return ok(await sb.rpc("registrar_venta", {
          p_items: items, p_cliente: d.cliente || null, p_metodo: d.metodo, p_nota: d.nota || null,
          p_vendedor: d.vendedor || null, p_cliente_telefono: d.telefono || null, p_efectivo: d.efectivo ?? null, p_por_mayor: !!d.porMayor,
        }));
      },
      async voidSale(id) { return ok(await sb.rpc("anular_venta", { p_venta_id: id })); },
      async sales(fromISO) {
        let q = sb.from("ventas").select("*, venta_items(*)").order("created_at", { ascending: false }).limit(1000);
        if (fromISO) q = q.gte("created_at", fromISO);
        return ok(await q);
      },
      async sale(id) { return ok(await sb.from("ventas").select("*, venta_items(*)").eq("id", id).single()); },
      subscribe(onInv, onSales, onStatus) {
        if (ch) sb.removeChannel(ch);
        ch = sb.channel("tienda-live")
          .on("postgres_changes", { event: "*", schema: "public", table: "carteras" }, onInv)
          .on("postgres_changes", { event: "*", schema: "public", table: "cartera_colores" }, onInv)
          .on("postgres_changes", { event: "*", schema: "public", table: "ventas" }, onSales)
          .subscribe(onStatus);
      },
      unsubscribe() { if (ch) { sb.removeChannel(ch); ch = null; } },
    };
  }

  function demoStore() {
    const KEY = "inv-carteras-demo-v8";
    const load = () => JSON.parse(localStorage.getItem(KEY) || "null");
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast("El modo demo se quedó sin espacio para fotos.", "error"); } };
    let db = load();
    if (!db) {
      const seed = [
        ["CB-101", "Cartera grande de 3 piezas", "Cuoio", 320, 260, [["Negro", 4], ["Camel", 3], ["Vino", 0]]],
        ["CB-201", "Bandolera mini", "Bella", 210, 170, [["Terracota", 0], ["Verde salvia", 2], ["Rosa palo", 1]]],
        ["CB-301", "Clutch de fiesta", "Bella", 180, 140, [["Dorado", 2], ["Negro", 1]]],
        ["CB-401", "Cartera shopper", "Valentina", 260, 210, [["Apricot", 3], ["Azul petróleo", 2], ["Camel", 1]]],
        ["CB-501", "Mochila pequeña", "Cuoio", 230, null, [["Negro", 0], ["Rosa palo", 0]]],
      ];
      const now = Date.now();
      db = { seq: 1, movimientos: [], ventas: [], carteras: seed.map(([codigo, modelo, marca, precio, precio_mayor, cols], i) => {
        const id = uid(), t = new Date(now - i * 6e4).toISOString();
        const colores = cols.map(([color, stock], j) => ({ id: uid(), cartera_id: id, color, color_hex: Col.find(color) || "#a8a29e", stock, orden: j }));
        return { id, codigo, modelo, marca, precio, precio_mayor, notas: null, imagen_url: null, colores, stock: colores.reduce((s, v) => s + v.stock, 0), created_at: t, updated_at: t };
      }) };
      save();
    }
    const L = { inv: [], sales: [] };
    window.addEventListener("storage", (e) => { if (e.key === KEY) { db = load(); L.inv.forEach((f) => f()); L.sales.forEach((f) => f()); } });
    const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 80));
    const find = (id) => { const c = db.carteras.find((x) => x.id === id); if (!c) throw new Error("La cartera no existe"); return c; };
    const findVar = (vid) => { for (const c of db.carteras) { const v = c.colores.find((x) => x.id === vid); if (v) return { c, v }; } throw new Error("Uno de los colores ya no existe"); };
    const sum = (c) => (c.stock = c.colores.reduce((s, v) => s + v.stock, 0));
    const dup = (codigo, id) => { if (db.carteras.some((x) => x.id !== id && norm(x.codigo) === norm(codigo))) throw new Error("duplicate key carteras_codigo_unico"); };
    const mov = (c, v, tipo, cantidad, ant, motivo, venta_id) => db.movimientos.unshift({ id: uid(), cartera_id: c.id, variante_id: v.id, color: v.color, tipo, cantidad, stock_anterior: ant, stock_resultante: v.stock, motivo, venta_id, usuario_email: null, created_at: new Date().toISOString() });
    return {
      async getUser() { return { email: "demo", user_metadata: { nombre: "Demo" } }; }, onAuth() {}, async signIn() {}, async signOut() {},
      async signUp() { return { needsConfirm: false }; },
      async resetPassword() {}, async updatePassword() { return { email: "demo" }; },
      async getSetting(k) { return (db.ajustes || {})[k] ?? null; },
      async setSetting(k, v) { db.ajustes = { ...(db.ajustes || {}), [k]: v }; save(); },
      async list() { return wait(db.carteras); },
      async saveCartera(id, data, colores, removed) {
        dup(data.codigo, id);
        const t = new Date().toISOString();
        let c = id ? find(id) : null;
        if (!c) { c = { id: uid(), imagen_url: null, colores: [], created_at: t }; db.carteras.unshift(c); }
        Object.assign(c, data, { updated_at: t });
        c.colores = c.colores.filter((v) => !removed.includes(v.id));
        colores.forEach((n, i) => {
          const x = n.id && c.colores.find((v) => v.id === n.id);
          if (x) { const ant = x.stock; Object.assign(x, { color: n.color, color_hex: n.color_hex, stock: n.stock, orden: i }); if (ant !== n.stock) mov(c, x, "ajuste", n.stock, ant, "Corrección al editar"); }
          else c.colores.push({ id: uid(), cartera_id: c.id, color: n.color, color_hex: n.color_hex, stock: n.stock, orden: i });
        });
        sum(c); save(); return wait(c);
      },
      async remove(id) { db.carteras = db.carteras.filter((x) => x.id !== id); db.movimientos = db.movimientos.filter((m) => m.cartera_id !== id); save(); return wait(null); },
      async history(id) { return wait(db.movimientos.filter((m) => m.cartera_id === id)); },
      async uploadImage(blob) { return blob.type === "image/png" ? blobToDataURL(blob) : blobToDataURL(await resizeImage(blob, 640, 0.7)); },
      async deleteImage() {},
      async sell(items, d) {
        for (const it of items) { const { c, v } = findVar(it.variante_id); const need = items.filter((x) => x.variante_id === v.id).reduce((s, x) => s + x.cantidad, 0); if (need > v.stock) throw new Error(`Stock insuficiente de ${c.codigo} en ${v.color}: quedan ${v.stock} unidades`); }
        const tot = round2(items.reduce((s, it) => s + it.cantidad * it.precio, 0)), k = payKind(d.metodo);
        if (k === "mix" && (!(d.efectivo >= 0) || d.efectivo > tot)) throw new Error("El monto en efectivo debe estar entre 0 y el total de la venta");
        const sale = { id: db.seq++, cliente: d.cliente || null, cliente_telefono: d.telefono || null, vendedor: d.vendedor || null, metodo_pago: d.metodo, nota: d.nota || null, por_mayor: !!d.porMayor, anulada: false, created_at: new Date().toISOString(), usuario_email: null, venta_items: [],
          monto_efectivo: k === "mix" ? round2(d.efectivo) : k === "cash" ? tot : k === "qr" ? 0 : null,
          monto_qr: k === "mix" ? round2(tot - d.efectivo) : k === "qr" ? tot : k === "cash" ? 0 : null };
        items.forEach((it, i) => {
          const { c, v } = findVar(it.variante_id), ant = v.stock; v.stock -= it.cantidad; sum(c);
          sale.venta_items.push({ id: i + 1, venta_id: sale.id, cartera_id: c.id, variante_id: v.id, codigo: c.codigo, modelo: c.modelo + (c.marca ? " · " + c.marca : ""), color: v.color, color_hex: v.color_hex, imagen_url: c.imagen_url, cantidad: it.cantidad, precio_lista: d.porMayor && c.precio_mayor != null ? c.precio_mayor : c.precio, precio_unitario: it.precio, subtotal: round2(it.cantidad * it.precio) });
          mov(c, v, "salida", it.cantidad, ant, `Venta #${sale.id}`, sale.id);
        });
        sale.total = tot; db.ventas.unshift(sale); save(); return wait(sale);
      },
      async voidSale(id) {
        const s = db.ventas.find((x) => x.id === id); if (!s) throw new Error("La venta no existe"); if (s.anulada) throw new Error("Esta venta ya fue anulada");
        s.venta_items.forEach((it) => { try { const { c, v } = findVar(it.variante_id); const ant = v.stock; v.stock += it.cantidad; sum(c); mov(c, v, "entrada", it.cantidad, ant, `Anulación venta #${id}`, id); } catch { /* color borrado */ } });
        s.anulada = true; s.anulada_at = new Date().toISOString(); save(); return wait(s);
      },
      async sales(fromISO) { return wait(db.ventas.filter((v) => !fromISO || v.created_at >= fromISO)); },
      async sale(id) { return wait(db.ventas.find((v) => v.id === id)); },
      subscribe(onInv, onSales, onStatus) { L.inv = [onInv]; L.sales = [onSales]; onStatus("DEMO"); },
      unsubscribe() { L.inv = []; L.sales = []; },
    };
  }

  const store = DEMO ? demoStore() : supabaseStore();

  // =====================================================================
  //  Estado
  // =====================================================================
  const S = {
    items: [], loaded: false,
    inv: { f: "todos", q: "", modelo: "", marca: "", color: "", sort: "recientes" },
    pos: { q: "", instock: true },
    cart: JSON.parse(localStorage.getItem("inv-cart-v7") || "[]"), // [{vid (color), cantidad, precio}]
    metodo: METODOS[0],
    priceMode: localStorage.getItem("inv-price-mode") === "mayor" ? "mayor" : "menor",
    qrUrl: CFG.QR_IMAGEN_URL || null,
    user: null, userName: "",
    sales: [], period: "hoy",
    page: "inventario",
  };
  const byId = (id) => S.items.find((x) => x.id === id);
  const saveCart = () => localStorage.setItem("inv-cart-v7", JSON.stringify(S.cart));
  const fixRow = (c) => {
    const colores = (c.cartera_colores || c.colores || []).map((v) => ({ ...v, stock: Number(v.stock) || 0 }))
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || String(a.created_at || "").localeCompare(String(b.created_at || "")));
    const r = { ...c, colores, precio: c.precio == null ? null : Number(c.precio), precio_mayor: c.precio_mayor == null ? null : Number(c.precio_mayor) };
    delete r.cartera_colores;
    r.stock = colores.reduce((s, v) => s + v.stock, 0);
    return r;
  };
  // precio según el tipo de venta elegido (por menor / por mayor)
  const unitPrice = (c, mode = S.priceMode) => (mode === "mayor" && c.precio_mayor != null ? c.precio_mayor : c.precio) ?? 0;
  const findVar = (vid) => { for (const c of S.items) { const v = c.colores.find((x) => x.id === vid); if (v) return { c, v }; } return null; };
  function upsert(row) { row = fixRow(row); const i = S.items.findIndex((x) => x.id === row.id); if (i >= 0) S.items[i] = row; else S.items.unshift(row); }
  const uniq = (k) => [...new Set(S.items.map((c) => c[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));

  // =====================================================================
  //  Navegación
  // =====================================================================
  function go(page) {
    if (!["inventario", "vender", "ventas"].includes(page)) page = "inventario";
    S.page = page;
    document.body.dataset.page = page;
    $$(".page").forEach((p) => (p.hidden = p.id !== "page-" + page));
    $$("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === page));
    closeCart();
    if (page === "ventas") loadSales();
    if (page === "vender") renderPOS();
    window.scrollTo({ top: 0 });
  }
  window.addEventListener("hashchange", () => go(location.hash.slice(1)));

  // =====================================================================
  //  INVENTARIO
  // =====================================================================
  // búsqueda: cada palabra debe aparecer en código, modelo, marca, colores o notas ("bandolera negro", "3 piezas cuoio")
  const haystack = (c) => norm(`${c.codigo} ${c.modelo} ${c.marca || ""} ${c.colores.map((v) => v.color).join(" ")} ${c.notas || ""}`);
  const matches = (c, q) => { const words = norm(q).split(/\s+/).filter(Boolean); if (!words.length) return true; const h = haystack(c); return words.every((w) => h.includes(w)); };

  function invFiltered() {
    const { f, q, modelo, marca, color, sort } = S.inv;
    const arr = S.items.filter((c) =>
      (f === "todos" || status(c) === f) && (!modelo || c.modelo === modelo) && (!marca || c.marca === marca) &&
      (!color || c.colores.some((v) => v.color === color && v.stock > 0)) && matches(c, q));
    const cmp = {
      recientes: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      codigo: (a, b) => a.codigo.localeCompare(b.codigo, "es", { numeric: true }),
      modelo: (a, b) => a.modelo.localeCompare(b.modelo, "es") || (a.marca || "").localeCompare(b.marca || "", "es"),
      "stock-asc": (a, b) => a.stock - b.stock, "stock-desc": (a, b) => b.stock - a.stock,
    }[sort];
    return arr.sort(cmp);
  }

  // círculos de color: los agotados se ven tachados
  function swatches(c, max = 8) {
    const vs = c.colores, extra = vs.length - max;
    return `<span class="vdots">${vs.slice(0, max).map((v) => `<i class="vdot ${v.stock > 0 ? "" : "out"}" style="--v:${validHex(v.color_hex)}" title="${esc(v.color)}: ${v.stock > 0 ? v.stock + " u." : "agotado"}"></i>`).join("")}${extra > 0 ? `<em>+${extra}</em>` : ""}</span>`;
  }
  function stockBadge(c) {
    const on = colorsOn(c).length, all = c.colores.length;
    if (!all) return '<span class="badge warn">Sin colores</span>';
    return c.stock <= 0 ? '<span class="badge bad">Agotada</span>' : `<span class="badge ok">${c.stock} u.</span>`;
  }
  function colorsLine(c) {
    const on = colorsOn(c).length, all = c.colores.length;
    if (!all) return "Sin colores registrados";
    if (!on) return `Se vendieron sus ${all} ${all === 1 ? "color" : "colores"}`;
    return `${on} de ${all} ${all === 1 ? "color disponible" : "colores disponibles"}`;
  }
  function tileHTML(c) {
    const flag = c.stock <= 0 ? '<span class="badge tile-flag bad">Agotada</span>' : "";
    return `<article class="tile" data-id="${esc(c.id)}" tabindex="0">
      <div class="tile-img">${imgOrPh(c)}${flag}</div>
      <div class="tile-body">
        <span class="tile-code">${esc(c.codigo)}${c.marca ? ` · ${esc(c.marca)}` : ""}</span>
        <div class="tile-name">${esc(c.modelo)}</div>
        ${swatches(c)}
        <span class="tile-colors">${colorsLine(c)}</span>
        <div class="tile-foot"><span class="tile-price">${c.precio != null ? money(c.precio) : "Sin precio"}${c.precio_mayor != null ? `<small>Por mayor ${money(c.precio_mayor)}</small>` : ""}</span>${stockBadge(c)}</div>
      </div>
    </article>`;
  }

  function renderInv() {
    const it = S.items, allV = it.flatMap((c) => c.colores);
    $("#k-items").textContent = it.length;
    $("#k-units").textContent = it.reduce((s, c) => s + c.stock, 0).toLocaleString(LOCALE);
    const val = it.reduce((s, c) => s + (c.precio || 0) * c.stock, 0);
    $("#k-value").textContent = val ? money(val) : "—";
    $("#k-colors").textContent = `${allV.filter((v) => v.stock > 0).length} / ${allV.length}`;
    $("#k-out").textContent = allV.filter((v) => v.stock <= 0).length;

    // selects de tipo y marca
    const mods = uniq("modelo"), marcas = uniq("marca");
    if (S.inv.modelo && !mods.includes(S.inv.modelo)) S.inv.modelo = "";
    if (S.inv.marca && !marcas.includes(S.inv.marca)) S.inv.marca = "";
    $("#inv-modelo").innerHTML = `<option value="">Todos</option>` + mods.map((m) => `<option ${m === S.inv.modelo ? "selected" : ""}>${esc(m)}</option>`).join("");
    $("#inv-marca").innerHTML = `<option value="">Todas</option>` + marcas.map((m) => `<option ${m === S.inv.marca ? "selected" : ""}>${esc(m)}</option>`).join("");
    $("#inv-marca").closest(".sel").hidden = !marcas.length;
    $("#dl-modelos").innerHTML = mods.map((m) => `<option value="${esc(m)}">`).join("");
    $("#dl-marcas").innerHTML = marcas.map((m) => `<option value="${esc(m)}">`).join("");
    const colorNames = new Set([...allV.map((v) => v.color), ...COLORES_COMUNES]);
    $("#dl-colores").innerHTML = [...colorNames].sort((a, b) => a.localeCompare(b, "es")).map((m) => `<option value="${esc(m)}">`).join("");

    // filtro por color: cuántos modelos lo tienen disponible
    const colors = new Map();
    allV.forEach((v) => { if (v.stock <= 0) return; const e = colors.get(v.color) || { hex: v.color_hex, n: 0 }; e.n += 1; colors.set(v.color, e); });
    if (S.inv.color && !colors.has(S.inv.color)) S.inv.color = "";
    $("#inv-colors").innerHTML = colors.size < 2 ? "" : [...colors.entries()].sort((a, b) => a[0].localeCompare(b[0], "es")).map(([name, e]) =>
      `<button class="cf ${name === S.inv.color ? "on" : ""}" data-color="${esc(name)}"><i class="dot" style="background:${validHex(e.hex)}"></i>${esc(name)}<em>${e.n}</em></button>`).join("");

    $$("#inv-tabs button").forEach((b) => b.classList.toggle("on", b.dataset.f === S.inv.f));
    $("#inv-skeleton").hidden = S.loaded;
    if (!S.loaded) return;
    const list = invFiltered();
    $("#inv-grid").innerHTML = list.map(tileHTML).join("");
    const none = !it.length;
    $("#inv-empty").hidden = !!list.length;
    $("#inv-empty-title").textContent = none ? "Aún no hay carteras" : "No encontré carteras con eso";
    $("#inv-empty-text").textContent = none ? "Registra el primer modelo con sus colores." : "Prueba con otra palabra (por ejemplo: bandolera, una marca o un color) o quita los filtros.";
    $("#inv-empty-btn").hidden = !none;
    $("#inv-count").textContent = none ? "" : `${list.length} de ${it.length} modelos · ${list.reduce((s, c) => s + c.stock, 0)} unidades`;
  }

  // eventos inventario
  let qT;
  $("#inv-q").addEventListener("input", (e) => { clearTimeout(qT); qT = setTimeout(() => { S.inv.q = e.target.value; renderInv(); }, 120); });
  $("#inv-tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { S.inv.f = b.dataset.f; renderInv(); } });
  $("#inv-modelo").addEventListener("change", (e) => { S.inv.modelo = e.target.value; renderInv(); });
  $("#inv-marca").addEventListener("change", (e) => { S.inv.marca = e.target.value; renderInv(); });
  $("#inv-sort").addEventListener("change", (e) => { S.inv.sort = e.target.value; renderInv(); });
  $("#inv-colors").addEventListener("click", (e) => { const b = e.target.closest(".cf"); if (b) { S.inv.color = S.inv.color === b.dataset.color ? "" : b.dataset.color; renderInv(); } });
  $("#inv-grid").addEventListener("click", (e) => { const t = e.target.closest(".tile"); if (t) openDetail(byId(t.dataset.id)); });
  $("#inv-grid").addEventListener("keydown", (e) => { if (e.key === "Enter") { const t = e.target.closest(".tile"); if (t) openDetail(byId(t.dataset.id)); } });

  // ---------------- diálogos genéricos ----------------
  const open = (id) => { const d = $(id); if (!d.open) d.showModal(); };
  const close = (id) => { const d = typeof id === "string" ? $(id) : id; if (d.open) d.close(); };
  $$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) close(d); }));
  const showErr = (el, m) => { el.textContent = m || ""; el.hidden = !m; };

  function confirmDlg(title, text, okLabel = "Eliminar") {
    const d = $("#dlg-confirm");
    $("#confirm-title").textContent = title; $("#confirm-text").textContent = text; $("#confirm-ok").textContent = okLabel;
    d.returnValue = ""; d.showModal();
    return new Promise((r) => d.addEventListener("close", () => r(d.returnValue === "ok"), { once: true }));
  }

  // ---------------- detalle ----------------
  let detailId = null;
  function openDetail(c) {
    if (!c) return;
    detailId = c.id;
    const on = colorsOn(c).length, all = c.colores.length;
    $("#detail-body").innerHTML = `
      <div class="detail-img">${imgOrPh(c)}</div>
      <span class="tile-code">${esc(c.codigo)}${c.marca ? ` · ${esc(c.marca)}` : ""}</span>
      <h2>${esc(c.modelo)}</h2>
      <div class="detail-meta">
        <span class="price">${c.precio != null ? money(c.precio) : "Sin precio"}</span>
        ${c.precio_mayor != null ? `<span class="price-mayor">Por mayor <b>${money(c.precio_mayor)}</b></span>` : ""}
        ${stockBadge(c)}
      </div>
      <dl class="detail-stock">
        <div><dt>Colores disponibles</dt><dd>${on} <small>de ${all}</small></dd></div>
        <div><dt>Unidades en tienda</dt><dd>${c.stock}</dd></div>
      </dl>
      <button class="btn btn-sell btn-block btn-lg detail-sell" data-d="sell" ${c.stock > 0 ? "" : "disabled"}>${IC.cart}${c.stock > 0 ? "Elegir color y agregar al carrito" : "Agotada: no se puede vender"}</button>
      <h3 class="vhead">Colores de este modelo</h3>
      <ul class="vlist">${c.colores.map((v) => {
        const inCart = S.cart.find((x) => x.vid === v.id)?.cantidad || 0;
        return `<li class="${v.stock > 0 ? "" : "out"}">
          <i class="dot" style="background:${validHex(v.color_hex)}"></i>
          <span class="vname">${esc(v.color)}</span>
          ${v.stock > 0 ? `<span class="vqty">${v.stock} ${v.stock === 1 ? "unidad" : "unidades"}${inCart ? ` · ${inCart} en la venta` : ""}</span>` : '<span class="vqty out">Agotado</span>'}
        </li>`;
      }).join("") || '<li class="muted">Esta cartera no tiene colores. Toca “Editar” para agregarlos.</li>'}</ul>
      ${c.notas ? `<p class="detail-notes">${esc(c.notas)}</p>` : ""}
      <div class="detail-actions">
        <button class="act a-blue" data-d="edit">${IC.edit}<span>Editar<small>Datos, colores, cantidades</small></span></button>
        <button class="act a-slate" data-d="history">${IC.hist}<span>Movimientos<small>Ventas y cambios</small></span></button>
        <button class="act a-red" data-d="delete">${IC.trash}<span>Eliminar<small>Borrar este modelo</small></span></button>
      </div>`;
    open("#dlg-detail");
  }
  $("#detail-body").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-d]"); if (!b) return;
    const c = byId(detailId); if (!c) return;
    const a = b.dataset.d;
    if (a === "edit") { close("#dlg-detail"); return openItem(c); }
    if (a === "sell") { close("#dlg-detail"); return openPick(c); }
    if (a === "history") { close("#dlg-detail"); return openHistory(c); }
    if (a === "delete") {
      close("#dlg-detail");
      if (!(await confirmDlg(`¿Eliminar ${c.codigo}?`, `Se eliminará el modelo ${c.modelo}${c.marca ? " de " + c.marca : ""}, sus ${c.colores.length} colores y su historial. Las ventas ya registradas se conservan.`))) return;
      try {
        await store.remove(c.id);
        if (c.imagen_url) store.deleteImage(c.imagen_url).catch(() => {});
        const vids = new Set(c.colores.map((v) => v.id));
        S.items = S.items.filter((x) => x.id !== c.id);
        S.cart = S.cart.filter((x) => !vids.has(x.vid)); saveCart();
        renderAll(); toast("Cartera eliminada");
      } catch (err) { toast(friendlyError(err), "error"); }
    }
  });

  // ---------------- crear / editar (un modelo con varios colores) ----------------
  const F = $("#item-form");
  const photo = { blob: null, url: null, removed: false, picking: false, src: null };
  let editId = null, removedVars = [], activeRow = null;
  const VL = $("#vf-list");

  function setPhoto(src) {
    photo.src = src;
    const img = $("#photo-img");
    if (src) { img.crossOrigin = src.startsWith("http") ? "anonymous" : null; img.src = src; }
    img.hidden = !src;
    $("#photo-empty").hidden = !!src;
    $("#photo-actions").hidden = !src;
    $("#photo-box").classList.toggle("has", !!src);
    setPicking(false);
  }
  function setPicking(on) {
    photo.picking = on;
    $("#photo-box").classList.toggle("picking", on);
    $("#picker-hint").hidden = !on;
    $("#photo-pick").textContent = on ? "Cancelar" : "Tomar color de la foto";
  }

  // filas de colores
  function vrowHTML(v) {
    return `<li class="vrow" data-vid="${esc(v.id || "")}" data-stock0="${v.stock0 ?? ""}" data-manual="${v.id ? "1" : ""}">
      <label class="color-chip" style="background:${validHex(v.color_hex)}" title="Elegir el tono"><input type="color" value="${validHex(v.color_hex)}" aria-label="Tono del color" /></label>
      <input class="vrow-name" list="dl-colores" maxlength="40" placeholder="Color (ej.: negro)" value="${esc(v.color || "")}" aria-label="Nombre del color" autocomplete="off" />
      <div class="stepper vrow-qty"><button type="button" data-vs="-1" aria-label="Menos">−</button><input inputmode="numeric" value="${v.stock ?? 1}" aria-label="Cantidad de este color" /><button type="button" data-vs="1" aria-label="Más">+</button></div>
      <button type="button" class="cline-x" data-vrm aria-label="Quitar este color" title="Quitar">${IC.trash}</button>
    </li>`;
  }
  function addVrow(v = {}) {
    VL.insertAdjacentHTML("beforeend", vrowHTML(v));
    updateVSummary();
    return VL.lastElementChild;
  }
  function setRowHex(li, hex, manual) {
    li.querySelector(".color-chip").style.background = hex;
    li.querySelector('input[type="color"]').value = hex;
    if (manual) li.dataset.manual = "1";
  }
  function readRows() {
    return $$(".vrow", VL).map((li) => ({
      li, id: li.dataset.vid || null, stock0: li.dataset.stock0 === "" ? null : Number(li.dataset.stock0),
      color: li.querySelector(".vrow-name").value.trim().replace(/^./, (x) => x.toUpperCase()),
      color_hex: li.querySelector('input[type="color"]').value,
      stock: Math.max(0, parseInt(li.querySelector(".vrow-qty input").value || "0", 10) || 0),
    }));
  }
  function updateVSummary() {
    const rows = readRows(), n = rows.filter((r) => r.color).length, u = rows.reduce((s, r) => s + r.stock, 0);
    $("#vf-summary").textContent = n ? `${n} ${n === 1 ? "color" : "colores"} · ${u} ${u === 1 ? "unidad" : "unidades"} en total` : "Agrega al menos un color.";
  }
  VL.addEventListener("input", (e) => {
    const li = e.target.closest(".vrow"); if (!li) return;
    if (e.target.matches(".vrow-name")) {
      li.querySelector(".vrow-name").classList.remove("bad");
      const hex = Col.find(e.target.value.trim());
      if (hex && !li.dataset.manual) setRowHex(li, hex, false);
    }
    if (e.target.matches('input[type="color"]')) setRowHex(li, e.target.value, true);
    updateVSummary();
  });
  VL.addEventListener("click", (e) => {
    const li = e.target.closest(".vrow"); if (!li) return;
    const st = e.target.closest("[data-vs]");
    if (st) { const i = li.querySelector(".vrow-qty input"); i.value = Math.max(0, (parseInt(i.value || "0", 10) || 0) + Number(st.dataset.vs)); updateVSummary(); return; }
    if (e.target.closest("[data-vrm]")) {
      if (li.dataset.vid) removedVars.push(li.dataset.vid);
      li.remove(); if (!$(".vrow", VL)) addVrow(); updateVSummary();
    }
  });
  VL.addEventListener("focusin", (e) => { const li = e.target.closest(".vrow"); if (li) activeRow = li; if (e.target.matches(".vrow-qty input")) e.target.select(); });
  $("#vf-add").addEventListener("click", () => { const li = addVrow(); li.querySelector(".vrow-name").focus(); });

  function openItem(c = null) {
    editId = c?.id || null; removedVars = []; activeRow = null;
    F.reset(); showErr($("#item-error"), "");
    $$(".bad", F).forEach((x) => x.classList.remove("bad"));
    $("#item-title").textContent = c ? "Editar cartera" : "Nueva cartera";
    $("#item-submit").textContent = c ? "Guardar cambios" : "Registrar cartera";
    const f = F.elements;
    f.codigo.value = c?.codigo || "";
    f.modelo.value = c?.modelo || "";
    f.marca.value = c?.marca || "";
    f.precio.value = c?.precio ?? "";
    f.precio_mayor.value = c?.precio_mayor ?? "";
    f.notas.value = c?.notas || "";
    VL.innerHTML = "";
    if (c?.colores.length) c.colores.forEach((v) => addVrow({ ...v, stock0: v.stock }));
    else addVrow();
    $("#vf-hint").textContent = c ? "Si cambias una cantidad, queda anotado en el historial." : "Escribe cada color que llegó de este modelo y cuántas hay de cada uno.";
    Object.assign(photo, { blob: null, url: c?.imagen_url || null, removed: false });
    setPhoto(c?.imagen_url || null);
    open("#dlg-item");
  }

  // foto de referencia
  async function onPhotoFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Ese archivo no es una imagen", "error");
    try {
      photo.blob = await resizeImage(file);
      photo.removed = false;
      if (photo._obj) URL.revokeObjectURL(photo._obj);
      photo._obj = URL.createObjectURL(photo.blob);
      setPhoto(photo._obj);
      // si el primer color está vacío, se propone el tono de la foto
      const first = $(".vrow", VL), name = first?.querySelector(".vrow-name");
      if (first && !name.value.trim()) {
        const hex = Col.dominant(await loadImage(photo._obj));
        if (hex) { setRowHex(first, hex, true); name.value = Col.nearest(hex); updateVSummary(); }
      }
    } catch { toast("No pude leer esa imagen", "error"); }
  }
  ["#photo-input", "#photo-input-2"].forEach((s) => $(s).addEventListener("change", (e) => { onPhotoFile(e.target.files[0]); e.target.value = ""; }));
  $("#photo-remove").addEventListener("click", () => { photo.blob = null; photo.removed = true; setPhoto(null); });
  $("#photo-pick").addEventListener("click", () => setPicking(!photo.picking));
  $("#photo-img").addEventListener("click", (e) => {
    if (!photo.picking) return;
    const img = e.currentTarget, r = img.getBoundingClientRect();
    const k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const w = img.naturalWidth * k, h = img.naturalHeight * k, ox = (r.width - w) / 2, oy = (r.height - h) / 2;
    const x = (e.clientX - r.left - ox) / k, y = (e.clientY - r.top - oy) / k;
    if (x < 0 || y < 0 || x > img.naturalWidth || y > img.naturalHeight) return;
    const cv = document.createElement("canvas"); cv.width = cv.height = 7;
    const g = cv.getContext("2d", { willReadFrequently: true });
    try {
      g.drawImage(img, x - 3, y - 3, 7, 7, 0, 0, 7, 7);
      const d = g.getImageData(0, 0, 7, 7).data; let R = 0, G = 0, B = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; }
      const hex = "#" + [R / n, G / n, B / n].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      // se aplica al color que estabas escribiendo (o al primero)
      const li = activeRow && activeRow.isConnected ? activeRow : $(".vrow", VL);
      setRowHex(li, hex, true);
      const name = li.querySelector(".vrow-name"); if (!name.value.trim()) name.value = Col.nearest(hex);
      updateVSummary(); setPicking(false);
      toast(`Tono aplicado a “${name.value}”`);
    } catch { toast("No se pudo leer el color de esta foto. Elige el tono tocando el círculo.", "error"); setPicking(false); }
  });
  F.elements.codigo.addEventListener("blur", (e) => (e.target.value = e.target.value.trim().toUpperCase()));

  F.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = F.elements;
    const data = {
      codigo: f.codigo.value.trim().toUpperCase(),
      modelo: f.modelo.value.trim().replace(/^./, (x) => x.toUpperCase()),
      marca: f.marca.value.trim() || null,
      precio: f.precio.value === "" ? null : round2(Math.max(0, num(f.precio.value))),
      precio_mayor: f.precio_mayor.value === "" ? null : round2(Math.max(0, num(f.precio_mayor.value))),
      notas: f.notas.value.trim() || null,
    };
    let bad = false;
    ["codigo", "modelo"].forEach((k) => { const x = !data[k]; f[k].classList.toggle("bad", x); bad ||= x; });
    if (bad) return showErr($("#item-error"), "Completa el código y el modelo.");
    if (data.precio != null && !Number.isFinite(data.precio)) return showErr($("#item-error"), "El precio por menor no es válido.");
    if (data.precio_mayor != null && !Number.isFinite(data.precio_mayor)) return showErr($("#item-error"), "El precio por mayor no es válido.");
    if (S.items.some((x) => x.id !== editId && norm(x.codigo) === norm(data.codigo))) { f.codigo.classList.add("bad"); return showErr($("#item-error"), "Ya existe una cartera con ese código."); }
    // colores: se ignoran filas vacías nuevas; nombres sin repetir
    const rows = readRows().filter((r) => r.color || r.id);
    const sinNombre = rows.find((r) => !r.color);
    if (sinNombre) { sinNombre.li.querySelector(".vrow-name").classList.add("bad"); return showErr($("#item-error"), "Escribe el nombre de cada color, o quita la fila."); }
    if (!rows.length) { $(".vrow-name", VL)?.classList.add("bad"); return showErr($("#item-error"), "Agrega al menos un color con su cantidad."); }
    const seen = new Set();
    for (const r of rows) { const k = norm(r.color); if (seen.has(k)) { r.li.querySelector(".vrow-name").classList.add("bad"); return showErr($("#item-error"), `El color “${r.color}” está repetido.`); } seen.add(k); }
    showErr($("#item-error"), "");

    const btn = $("#item-submit"); btn.disabled = true; const label = btn.textContent; btn.textContent = "Guardando…";
    const old = editId ? byId(editId)?.imagen_url : null;
    try {
      if (photo.blob) data.imagen_url = await store.uploadImage(photo.blob);
      else if (photo.removed) data.imagen_url = null;
      const row = await store.saveCartera(editId, data, rows.map(({ li, ...r }) => r), removedVars);
      if (old && (photo.blob || photo.removed)) store.deleteImage(old).catch(() => {});
      upsert(row); renderAll(); close("#dlg-item");
      toast(editId ? "Cambios guardados" : `${data.codigo} registrada con ${rows.length} ${rows.length === 1 ? "color" : "colores"}`);
    } catch (err) {
      if (data.imagen_url && photo.blob) store.deleteImage(data.imagen_url).catch(() => {});
      showErr($("#item-error"), friendlyError(err));
    } finally { btn.disabled = false; btn.textContent = label; }
  });

  // ---------------- historial ----------------
  async function openHistory(c) {
    $("#history-sub").textContent = `${c.codigo} · ${c.modelo}${c.marca ? " · " + c.marca : ""}`;
    const ul = $("#history-list"); ul.innerHTML = '<li class="muted">Cargando…</li>'; open("#dlg-history");
    try {
      const rows = await store.history(c.id);
      ul.innerHTML = rows.length ? rows.map((m) => {
        const sign = m.tipo === "entrada" ? "+" : m.tipo === "salida" ? "−" : "=";
        const label = m.tipo === "ajuste" ? "Corrección" : m.venta_id && m.tipo === "salida" ? "Venta" : m.venta_id && m.tipo === "entrada" ? "Venta anulada" : m.tipo === "entrada" ? "Entrada" : "Salida";
        return `<li><span class="q ${m.tipo === "entrada" ? "in" : m.tipo === "salida" ? "out" : "adj"}">${sign}${m.cantidad} · ${label}${m.color ? ` · ${esc(m.color)}` : ""}</span><span class="st">${m.stock_anterior} → ${m.stock_resultante}</span>
          <small>${esc(m.motivo || "Sin motivo")} · ${fullDate(m.created_at)}${m.usuario_email ? " · " + esc(m.usuario_email) : ""}</small></li>`;
      }).join("") : '<li class="muted">Sin movimientos todavía.</li>';
    } catch (err) { ul.innerHTML = `<li class="form-error">${esc(friendlyError(err))}</li>`; }
  }

  // =====================================================================
  //  VENDER (punto de venta) — se vende por color
  // =====================================================================
  function cartLines() {
    // limpia colores borrados y ajusta cantidades a lo que hay
    if (!S.loaded) return []; // aún no llegan las carteras: no borrar la venta guardada
    S.cart = S.cart.filter((l) => l.vid && findVar(l.vid));
    S.cart.forEach((l) => { const { v } = findVar(l.vid); if (l.cantidad > v.stock) l.cantidad = Math.max(0, v.stock); });
    return S.cart.map((l) => ({ ...l, ...findVar(l.vid) }));
  }
  function addToCart(vid, n = 1) {
    const r = findVar(vid); if (!r) return;
    const { c, v } = r, l = S.cart.find((x) => x.vid === vid);
    if (l) { if (l.cantidad + n > v.stock) return toast(`Solo hay ${v.stock} de ${c.codigo} en ${v.color}`, "error"); l.cantidad += n; }
    else { if (v.stock < n) return toast(`${c.codigo} en ${v.color} está agotado`, "error"); S.cart.push({ vid, cantidad: n, precio: unitPrice(c) }); }
    saveCart(); renderPOS(); renderBadges();
  }
  function renderBadges() {
    const n = S.cart.reduce((s, l) => s + l.cantidad, 0);
    $$("[data-cart-count]").forEach((b) => { b.textContent = n; b.hidden = !n; });
  }

  function renderPOS() {
    renderBadges();
    renderPriceMode();
    if (S.page !== "vender") return;
    const list = S.items.filter((c) => (!S.pos.instock || c.stock > 0) && matches(c, S.pos.q))
      .sort((a, b) => (b.stock > 0) - (a.stock > 0) || a.modelo.localeCompare(b.modelo, "es") || a.codigo.localeCompare(b.codigo, "es", { numeric: true }));
    $("#pos-rows").innerHTML = list.length ? list.map((c) => {
      const inCart = S.cart.filter((l) => c.colores.some((v) => v.id === l.vid)).reduce((s, l) => s + l.cantidad, 0);
      const out = c.stock <= 0;
      return `<button type="button" class="shop-card ${out ? "off" : ""} ${inCart ? "in" : ""}" data-id="${esc(c.id)}" ${out ? 'aria-disabled="true"' : ""}>
        <span class="tile-img">${imgOrPh(c)}${out ? '<span class="badge tile-flag bad">Agotada</span>' : ""}${inCart ? `<span class="in-cart">${IC.cart}${inCart}</span>` : ""}</span>
        <span class="tile-body">
          <span class="tile-code">${esc(c.codigo)}${c.marca ? ` · ${esc(c.marca)}` : ""}</span>
          <span class="tile-name">${esc(c.modelo)}</span>
          ${swatches(c, 7)}
          <span class="tile-colors">${colorsLine(c)}</span>
          <span class="shop-foot"><span class="tile-price">${money(unitPrice(c))}${S.priceMode === "mayor" ? "<small>por mayor</small>" : ""}</span><span class="shop-cta">${out ? "Agotada" : "Elegir color"}</span></span>
        </span>
      </button>`;
    }).join("")
      : `<div class="empty shop-empty"><h3>${S.items.length ? "No encontré carteras con eso" : "Aún no hay carteras"}</h3><p class="muted">${S.items.length ? "Prueba con el tipo, la marca, el código o el color." : "Primero registra carteras en Inventario."}</p></div>`;
    renderCart();
  }

  // ---------------- precio por menor / por mayor ----------------
  function renderPriceMode() {
    $$(".price-mode [data-pm]").forEach((b) => { const on = b.dataset.pm === S.priceMode; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    $("#cart-pm").hidden = S.priceMode !== "mayor";
  }
  function setPriceMode(m) {
    if (m === S.priceMode) return;
    S.priceMode = m; localStorage.setItem("inv-price-mode", m);
    // los precios del carrito pasan al nuevo tipo
    S.cart.forEach((l) => { const r = findVar(l.vid); if (r) l.precio = unitPrice(r.c); });
    saveCart(); renderPOS();
    const sinMayor = m === "mayor" && cartLines().some((l) => l.c.precio_mayor == null);
    toast(m === "mayor" ? (sinMayor ? "Precio por mayor. Las carteras sin precio por mayor mantienen el normal." : "Ahora vendes con precio por mayor") : "Ahora vendes con precio por menor");
  }
  $$(".price-mode").forEach((g) => g.addEventListener("click", (e) => { const b = e.target.closest("[data-pm]"); if (b) setPriceMode(b.dataset.pm); }));

  // ---------------- elegir color (ventana) ----------------
  const PK = { c: null, vid: null };
  function openPick(c) {
    if (!c) return;
    PK.c = c;
    const avail = colorsOn(c);
    PK.vid = avail.length === 1 ? avail[0].id : null; // si hay un solo color, ya queda elegido
    $("#pick-thumb").innerHTML = imgOrPh(c);
    $("#pick-code").textContent = `${c.codigo}${c.marca ? " · " + c.marca : ""}`;
    $("#pick-name").textContent = c.modelo;
    $("#pick-price").innerHTML = `${money(unitPrice(c))}${S.priceMode === "mayor" ? " <small>por mayor</small>" : ""}`;
    $("#pick-qty").value = 1;
    renderPick();
    open("#dlg-pick");
  }
  function renderPick() {
    const c = PK.c; if (!c) return;
    $("#pick-colors").innerHTML = c.colores.map((v) => {
      const inCart = S.cart.find((x) => x.vid === v.id)?.cantidad || 0, left = v.stock - inCart, sel = v.id === PK.vid;
      return `<button type="button" role="radio" aria-checked="${sel}" class="pcolor ${sel ? "on" : ""}" data-vid="${esc(v.id)}" ${left > 0 ? "" : "disabled"}>
        <i class="pdot" style="--v:${validHex(v.color_hex)}"></i><b>${esc(v.color)}</b>
        <small>${v.stock <= 0 ? "Agotado" : left <= 0 ? "Todo en el carrito" : `Quedan ${left}${inCart ? ` · ${inCart} en carrito` : ""}`}</small>
      </button>`;
    }).join("");
    const r = PK.vid && findVar(PK.vid);
    const left = r ? r.v.stock - (S.cart.find((x) => x.vid === PK.vid)?.cantidad || 0) : 0;
    const q = $("#pick-qty"); let n = Math.max(1, parseInt(q.value, 10) || 1); if (r) n = Math.min(n, Math.max(1, left)); q.value = n;
    $("#pick-left").textContent = r ? `de ${left} ${left === 1 ? "disponible" : "disponibles"} en ${r.v.color}` : "Primero elige el color";
    $$("#dlg-pick [data-pq]").forEach((b) => (b.disabled = !r || (b.dataset.pq === "1" ? n >= left : n <= 1)));
    q.disabled = !r;
    $("#pick-add").disabled = !r || left <= 0;
    $("#pick-add span").textContent = r ? `Agregar al carrito · ${money(unitPrice(c) * n)}` : "Elige un color";
  }
  $("#pick-colors").addEventListener("click", (e) => { const b = e.target.closest(".pcolor"); if (!b || b.disabled) return; PK.vid = b.dataset.vid; renderPick(); });
  $("#pick-colors").addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
    const bs = $$(".pcolor:not([disabled])", $("#pick-colors")); if (!bs.length) return;
    const i = bs.indexOf(document.activeElement), d = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1;
    const nb = bs[(i + d + bs.length) % bs.length]; PK.vid = nb.dataset.vid; renderPick(); $(`.pcolor[data-vid="${nb.dataset.vid}"]`)?.focus(); e.preventDefault();
  });
  $("#dlg-pick").addEventListener("click", (e) => { const b = e.target.closest("[data-pq]"); if (!b) return; const q = $("#pick-qty"); q.value = Math.max(1, (parseInt(q.value, 10) || 1) + Number(b.dataset.pq)); renderPick(); });
  $("#pick-qty").addEventListener("input", renderPick);
  $("#pick-qty").addEventListener("focus", (e) => e.target.select());
  $("#pick-add").addEventListener("click", () => {
    const r = PK.vid && findVar(PK.vid); if (!r) return;
    const n = Math.max(1, parseInt($("#pick-qty").value, 10) || 1);
    addToCart(r.v.id, n);
    close("#dlg-pick");
    toast(`Agregada al carrito: ${r.c.modelo} · ${r.v.color}${n > 1 ? ` × ${n}` : ""}`);
  });

  function renderCart() {
    const lines = cartLines();
    $("#cart-empty").hidden = !!lines.length;
    $("#cart-foot").hidden = !lines.length;
    $("#cart-clear").hidden = !lines.length;
    $("#cart-lines").innerHTML = lines.map((l) => {
      const { c, v } = l, list = c.precio == null && c.precio_mayor == null ? null : unitPrice(c), disc = list != null && l.precio < list ? Math.round((1 - l.precio / list) * 100) : 0;
      return `<li class="cline" data-id="${esc(v.id)}">
        <div class="thumb">${imgOrPh(c)}</div>
        <div class="cline-main"><div class="row-name">${esc(c.modelo)}</div><div class="row-sub"><i class="dot" style="background:${validHex(v.color_hex)}"></i><b>${esc(v.color)}</b><span class="mono">${esc(c.codigo)}</span>${c.marca ? `<span>${esc(c.marca)}</span>` : ""}</div></div>
        <button class="cline-x" data-rm aria-label="Quitar de la venta" title="Quitar">${IC.trash}</button>
        <div class="cline-ctrl">
          <div class="ctrl-lbl">Cantidad<div class="stepper"><button data-q="-1" ${l.cantidad <= 1 ? "disabled" : ""}>−</button><input value="${l.cantidad}" inputmode="numeric" data-qty aria-label="Cantidad" /><button data-q="1" ${l.cantidad >= v.stock ? "disabled" : ""}>+</button></div></div>
          <label class="ctrl-lbl" title="Puedes cambiarlo para hacer una rebaja">Precio c/u<span class="price-in"><span>${esc(curSymbol)}</span><input value="${l.precio}" inputmode="decimal" data-price aria-label="Precio unitario" /></span></label>
          <div class="cline-sub">${list != null && l.precio !== list ? `<s>${money(list * l.cantidad)}</s>` : ""}<span data-sub>${money(l.precio * l.cantidad)}</span>${disc > 0 ? ` <span class="tag">−${disc}%</span>` : ""}</div>
        </div>
      </li>`;
    }).join("");
    renderTotals();
  }
  function totals() {
    const lines = cartLines();
    const total = lines.reduce((s, l) => s + l.cantidad * (Number(l.precio) || 0), 0);
    const list = lines.reduce((s, l) => s + l.cantidad * unitPrice(l.c), 0);
    return { total: round2(total), list: round2(list), units: lines.reduce((s, l) => s + l.cantidad, 0) };
  }
  function renderTotals() {
    const t = totals();
    $("#t-list").textContent = money(t.list);
    $("#t-disc").textContent = t.list - t.total > 0 ? "−" + money(t.list - t.total) : money(0);
    $("#t-disc-row").hidden = !(t.list - t.total > 0);
    $("#t-total").textContent = money(t.total);
    $("#sale-submit span").textContent = `Cobrar y registrar · ${money(t.total)}`;
    $("#sale-submit").disabled = !t.units;
    renderPay();
    $("#cb-count").textContent = t.units; $("#cb-label").textContent = t.units === 1 ? "cartera" : "carteras";
    $("#cb-total").textContent = money(t.total);
    $("#cart-bar").hidden = !t.units || S.page !== "vender";
  }

  // ---------------- forma de pago ----------------
  $("#pay-methods").innerHTML = METODOS.map((m) => { const k = payKind(m); return `<button type="button" data-m="${esc(m)}" class="m-${k} ${m === S.metodo ? "on" : ""}">${IC[k]}<span>${esc(m)}</span></button>`; }).join("");
  $("#pay-methods").addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return; S.metodo = b.dataset.m; $$("#pay-methods button").forEach((x) => x.classList.toggle("on", x === b)); showErr($("#sale-error"), ""); renderPay(); });
  $$("[data-cur]").forEach((el) => (el.textContent = curSymbol));

  function mixAmounts() {
    const total = totals().total, raw = $("#mix-efectivo").value.trim(), ef = raw === "" ? NaN : num(raw);
    return { total, ef, qr: Number.isFinite(ef) ? round2(total - ef) : NaN };
  }
  function renderPay() {
    const k = payKind(S.metodo), t = totals().total;
    $("#pay-cash").hidden = k !== "cash";
    $("#pay-mix").hidden = k !== "mix";
    $("#pay-qr").hidden = k !== "qr" && k !== "mix";
    // efectivo: cambio
    if (k === "cash") {
      const raw = $("#cash-recibido").value.trim(), r = num(raw), ch = $("#cash-change");
      ch.hidden = raw === "" || !Number.isFinite(r);
      if (!ch.hidden) { ch.classList.toggle("err", r < t); ch.textContent = r < t ? `Faltan ${money(t - r)}` : `Cambio a devolver: ${money(r - t)}`; }
    }
    // mixto
    let qrAmount = t;
    if (k === "mix") {
      const m = mixAmounts();
      const okMix = Number.isFinite(m.ef) && m.ef >= 0 && m.ef <= m.total;
      $("#mix-qr").textContent = okMix ? money(m.qr) : "—";
      qrAmount = okMix ? m.qr : NaN;
    }
    $("#qr-amount").textContent = Number.isFinite(qrAmount) ? money(qrAmount) : "Escribe el efectivo";
    $("#qr-big-amount").textContent = Number.isFinite(qrAmount) ? money(qrAmount) : "";
    // imagen QR
    $("#qr-img").hidden = !S.qrUrl; $("#qr-empty").hidden = !!S.qrUrl; $("#qr-btns").hidden = !S.qrUrl;
    if (S.qrUrl && $("#qr-img").getAttribute("src") !== S.qrUrl) $("#qr-img").src = S.qrUrl;
  }
  $("#cash-recibido").addEventListener("input", renderPay);
  $("#mix-efectivo").addEventListener("input", renderPay);
  function openQR() { if (!S.qrUrl) return; $("#qr-big-img").src = S.qrUrl; renderPay(); open("#dlg-qr"); }
  $("#qr-zoom").addEventListener("click", openQR);
  $("#qr-img").addEventListener("click", openQR);
  async function onQRFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Ese archivo no es una imagen", "error");
    try {
      toast("Subiendo tu QR…");
      const blob = await resizeImage(file, 1000, 0.95, "image/png");
      const url = await store.uploadImage(blob, "qr");
      const old = S.qrUrl;
      await store.setSetting("qr_url", url);
      S.qrUrl = url; renderPay();
      if (old && old !== CFG.QR_IMAGEN_URL) store.deleteImage(old).catch(() => {});
      toast("QR guardado. Se verá en todas las ventas con QR.");
    } catch (err) { toast(friendlyError(err), "error"); }
  }
  ["#qr-input", "#qr-input-2"].forEach((sel) => $(sel).addEventListener("change", (e) => { onQRFile(e.target.files[0]); e.target.value = ""; }));
  async function loadQR() { try { const u = await store.getSetting("qr_url"); if (u) S.qrUrl = u; } catch { /* sin tabla aún */ } renderPay(); }

  // sugerencias de vendedores y clientes anteriores
  function fillPeople(list) {
    const vs = new Set(), cs = new Set();
    if (S.userName) vs.add(S.userName);
    list.forEach((v) => { if (v.vendedor) vs.add(v.vendedor); if (v.cliente) cs.add(v.cliente); });
    $("#dl-vendedores").innerHTML = [...vs].map((x) => `<option value="${esc(x)}">`).join("");
    $("#dl-clientes").innerHTML = [...cs].slice(0, 200).map((x) => `<option value="${esc(x)}">`).join("");
  }

  let pqT;
  $("#pos-q").addEventListener("input", (e) => { clearTimeout(pqT); pqT = setTimeout(() => { S.pos.q = e.target.value; renderPOS(); }, 100); });
  $("#pos-instock").addEventListener("change", (e) => { S.pos.instock = e.target.checked; renderPOS(); });
  $("#pos-rows").addEventListener("click", (e) => {
    const card = e.target.closest(".shop-card"); if (!card) return;
    const c = byId(card.dataset.id);
    if (c && c.stock > 0) openPick(c); else if (c) toast(`${c.codigo} está agotada: se vendieron todos sus colores`, "error");
  });

  $("#cart-lines").addEventListener("click", (e) => {
    const li = e.target.closest(".cline"); if (!li) return;
    const l = S.cart.find((x) => x.vid === li.dataset.id); if (!l) return;
    if (e.target.closest("[data-rm]")) { S.cart = S.cart.filter((x) => x !== l); }
    else if (e.target.closest("[data-q]")) { const { v } = findVar(l.vid); l.cantidad = Math.min(v.stock, Math.max(1, l.cantidad + Number(e.target.closest("[data-q]").dataset.q))); }
    else return;
    saveCart(); renderPOS();
  });
  $("#cart-lines").addEventListener("input", (e) => {
    const li = e.target.closest(".cline"); const l = S.cart.find((x) => x.vid === li?.dataset.id); if (!l) return;
    if (e.target.matches("[data-price]")) { const v = num(e.target.value); l.precio = Number.isFinite(v) && v >= 0 ? round2(v) : 0; }
    if (e.target.matches("[data-qty]")) { const { v } = findVar(l.vid); const n = parseInt(e.target.value, 10); if (n > 0) l.cantidad = Math.min(v.stock, n); }
    saveCart();
    li.querySelector("[data-sub]").textContent = money(l.precio * l.cantidad);
    renderTotals();
  });
  $("#cart-lines").addEventListener("change", () => renderCart()); // al salir del campo, refresca descuentos
  $("#cart-lines").addEventListener("focusin", (e) => { if (e.target.matches("input")) e.target.select(); });

  $("#cart-clear").addEventListener("click", async () => {
    if (!(await confirmDlg("¿Vaciar la venta?", "Se quitarán todas las carteras de la venta actual.", "Vaciar"))) return;
    S.cart = []; saveCart(); renderPOS(); closeCart();
  });
  function openCart() { $("#cart").classList.add("open"); $("#cart-backdrop").classList.add("open"); }
  function closeCart() { $("#cart").classList.remove("open"); $("#cart-backdrop").classList.remove("open"); }
  $("#cart-bar").addEventListener("click", openCart);
  $("#cart-close").addEventListener("click", closeCart);
  $("#cart-backdrop").addEventListener("click", closeCart);

  $("#sale-submit").addEventListener("click", async () => {
    const lines = cartLines().filter((l) => l.cantidad > 0);
    if (!lines.length) return;
    if (lines.some((l) => !Number.isFinite(Number(l.precio)) || l.precio < 0)) return showErr($("#sale-error"), "Revisa los precios.");
    const k = payKind(S.metodo);
    let efectivo = null;
    if (k === "mix") {
      const m = mixAmounts();
      if (!Number.isFinite(m.ef) || m.ef < 0 || m.ef > m.total) { $("#mix-efectivo").focus(); return showErr($("#sale-error"), `Escribe cuánto paga en efectivo (entre ${money(0)} y ${money(m.total)}).`); }
      efectivo = round2(m.ef);
    }
    showErr($("#sale-error"), "");
    const btn = $("#sale-submit"); btn.disabled = true; $("#sale-submit span").textContent = "Registrando…";
    try {
      const v = await store.sell(lines.map((l) => ({ variante_id: l.vid, cantidad: l.cantidad, precio: round2(Number(l.precio)) })), {
        metodo: S.metodo, efectivo, porMayor: S.priceMode === "mayor",
        vendedor: $("#sale-vendedor").value.trim(), cliente: $("#sale-cliente").value.trim(),
        telefono: $("#sale-telefono").value.trim(), nota: $("#sale-nota").value.trim(),
      });
      S.cart = []; saveCart();
      ["#sale-cliente", "#sale-telefono", "#sale-nota", "#cash-recibido", "#mix-efectivo"].forEach((x) => ($(x).value = ""));
      closeCart();
      await reloadInv();
      toast(`Venta #${v.id} registrada · ${money(v.total)}`);
      openSale(v.id, true);
    } catch (err) {
      showErr($("#sale-error"), friendlyError(err));
      reloadInv();
    } finally { renderTotals(); }
  });

  // =====================================================================
  //  VENTAS (registro)
  // =====================================================================
  function periodStart(p) {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    if (p === "hoy") return d.toISOString();
    if (p === "7d") { d.setDate(d.getDate() - 6); return d.toISOString(); }
    if (p === "mes") { d.setDate(1); return d.toISOString(); }
    return null;
  }
  async function loadSales() {
    try { S.sales = await store.sales(periodStart(S.period)); renderSales(); fillPeople(S.sales); }
    catch (err) { $("#sales-list").innerHTML = `<p class="form-error">${esc(friendlyError(err))}</p>`; }
  }
  function renderSales() {
    $$("#sales-period button").forEach((b) => b.classList.toggle("on", b.dataset.p === S.period));
    const valid = S.sales.filter((v) => !v.anulada);
    const items = valid.flatMap((v) => v.venta_items || []);
    $("#s-total").textContent = money(valid.reduce((s, v) => s + Number(v.total), 0));
    $("#s-cash").textContent = money(valid.reduce((s, v) => s + saleSplit(v).ef, 0));
    $("#s-qr").textContent = money(valid.reduce((s, v) => s + saleSplit(v).qr, 0));
    $("#s-count").textContent = valid.length;
    $("#s-units").textContent = items.reduce((s, i) => s + i.cantidad, 0);
    const disc = items.reduce((s, i) => s + (i.precio_lista != null ? Math.max(0, (i.precio_lista - i.precio_unitario) * i.cantidad) : 0), 0);
    $("#s-disc").textContent = disc ? money(disc) : "—";
    $("#sales-empty").hidden = !!S.sales.length;
    const days = new Map();
    S.sales.forEach((v) => { const k = new Date(v.created_at).toDateString(); if (!days.has(k)) days.set(k, []); days.get(k).push(v); });
    $("#sales-list").innerHTML = [...days.values()].map((vs) => `
      <section class="day">
        <h3><span>${esc(dayLabel(vs[0].created_at))}</span><span>${money(vs.filter((v) => !v.anulada).reduce((s, v) => s + Number(v.total), 0))}</span></h3>
        <div class="day-list">
        ${vs.map((v) => {
          const its = v.venta_items || [], u = its.reduce((s, i) => s + i.cantidad, 0);
          const who = [v.vendedor ? `<span title="Vendedor">${IC.seller}${esc(v.vendedor)}</span>` : "", v.cliente ? `<span title="Cliente">${IC.user}${esc(v.cliente)}</span>` : "", v.cliente_telefono ? `<span title="Celular">${IC.phone}${esc(v.cliente_telefono)}</span>` : ""].join("");
          return `<div class="sale m-${payKind(v.metodo_pago)} ${v.anulada ? "void" : ""}" data-sale="${v.id}">
            <div class="sale-top"><b>Venta #${v.id}</b><span class="time">${hhmm(v.created_at)}</span>${payBadge(v.metodo_pago)}${v.por_mayor ? '<span class="mbadge mayor-tag">Por mayor</span>' : ""}${v.anulada ? '<span class="mbadge void-tag">Anulada</span>' : ""}</div>
            <div class="sale-total">${money(v.total)}</div>
            ${who ? `<div class="sale-who">${who}</div>` : ""}
            <div class="sale-items">${its.map((i) => `<span class="pill"><i class="dot" style="background:${validHex(i.color_hex)}"></i>${esc(i.modelo)} · ${esc(i.codigo)}${i.cantidad > 1 ? ` ×${i.cantidad}` : ""}</span>`).join("")}<span class="pill" style="background:none;padding-left:0">${u} ${u === 1 ? "cartera" : "carteras"}</span></div>
          </div>`;
        }).join("")}
        </div>
      </section>`).join("");
  }
  $("#sales-period").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { S.period = b.dataset.p; loadSales(); } });
  $("#sales-list").addEventListener("click", (e) => { const s = e.target.closest("[data-sale]"); if (s) openSale(Number(s.dataset.sale)); });

  let saleOpen = null;
  async function openSale(id, justDone = false) {
    let v = S.sales.find((x) => x.id === id);
    try { v = await store.sale(id); } catch { /* usa la copia local */ }
    if (!v) return;
    saleOpen = v;
    $("#sale-title").textContent = justDone ? "Venta registrada" : `Venta #${v.id}`;
    $("#sale-sub").textContent = `Venta #${v.id} · ${fullDate(v.created_at)}${v.anulada ? " · ANULADA" : ""}`;
    const sp = saleSplit(v), k = payKind(v.metodo_pago);
    const its = v.venta_items || [];
    const list = its.reduce((s, i) => s + (i.precio_lista ?? i.precio_unitario) * i.cantidad, 0);
    $("#sale-body").innerHTML = `
      <dl class="sale-info">
        <div><dt>Forma de pago</dt><dd>${payBadge(v.metodo_pago)}</dd></div>
        <div><dt>Tipo de venta</dt><dd>${v.por_mayor ? "Por mayor" : "Por menor"}</dd></div>
        ${k === "mix" ? `<div><dt><i class="mdot cash"></i>En efectivo</dt><dd>${money(sp.ef)}</dd></div><div><dt><i class="mdot qr"></i>Por QR</dt><dd>${money(sp.qr)}</dd></div>` : ""}
        <div><dt>Vendió</dt><dd>${esc(v.vendedor || "—")}</dd></div>
        <div><dt>Cliente</dt><dd>${esc(v.cliente || "—")}</dd></div>
        ${v.cliente_telefono ? `<div class="wide"><dt>Celular del cliente</dt><dd>${esc(v.cliente_telefono)}</dd></div>` : ""}
      </dl>
      <ul class="sale-lines">${its.map((i) => `<li>
        <div class="thumb">${imgOrPh(i)}</div>
        <div class="row-main"><div class="row-name">${esc(i.modelo)}</div><div class="row-sub"><span class="mono">${esc(i.codigo)}</span><i class="dot" style="background:${validHex(i.color_hex)}"></i>${esc(i.color)} · ${i.cantidad} × ${money(i.precio_unitario)}</div></div>
        <div class="cline-sub">${i.precio_lista != null && Number(i.precio_lista) !== Number(i.precio_unitario) ? `<s>${money(i.precio_lista * i.cantidad)}</s>` : ""}${money(i.precio_unitario * i.cantidad)}</div>
      </li>`).join("")}</ul>
      <dl class="totals" style="margin-top:12px">
        ${list - v.total > 0.004 ? `<div><dt>Precio de lista</dt><dd>${money(list)}</dd></div><div><dt>Rebaja</dt><dd>−${money(list - v.total)}</dd></div>` : ""}
        <div class="grand"><dt>Total</dt><dd>${money(v.total)}</dd></div>
      </dl>
      ${v.nota ? `<p class="detail-notes" style="margin-top:12px">${esc(v.nota)}</p>` : ""}
      ${v.usuario_email ? `<p class="muted sm" style="margin-top:8px">Registrada desde la cuenta ${esc(v.usuario_email)}</p>` : ""}`;
    $("#sale-actions").innerHTML = justDone
      ? `<button class="btn btn-outline" data-s="share">${IC.share}Compartir</button><button class="btn btn-sell" data-close>${IC.plus}Nueva venta</button>`
      : `${v.anulada ? "<span></span>" : `<button class="btn btn-soft-red" data-s="void">${IC.x}Anular venta</button>`}<button class="btn btn-outline" data-s="share">${IC.share}Compartir</button>`;
    open("#dlg-sale");
  }
  $("#sale-actions").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-s]"); if (!b || !saleOpen) return;
    const v = saleOpen;
    if (b.dataset.s === "share") {
      const text = `${CFG.NOMBRE_TIENDA || "Tienda"}\nVenta #${v.id} · ${fullDate(v.created_at)}\n` +
        (v.venta_items || []).map((i) => `${i.cantidad} × ${i.modelo} ${i.color} (${i.codigo}) ${money(i.precio_unitario * i.cantidad)}`).join("\n") +
        `\nTotal: ${money(v.total)} · ${v.metodo_pago}${v.por_mayor ? " · por mayor" : ""}` +
        (payKind(v.metodo_pago) === "mix" ? ` (efectivo ${money(saleSplit(v).ef)} + QR ${money(saleSplit(v).qr)})` : "") +
        (v.cliente ? `\nCliente: ${v.cliente}` : "") + (v.vendedor ? `\nAtendió: ${v.vendedor}` : "");
      if (navigator.share) navigator.share({ text }).catch(() => {});
      else { await navigator.clipboard?.writeText(text); toast("Resumen copiado"); }
    }
    if (b.dataset.s === "void") {
      close("#dlg-sale");
      if (!(await confirmDlg(`¿Anular la venta #${v.id}?`, "Las carteras vuelven al stock y la venta queda marcada como anulada.", "Anular"))) return;
      try { await store.voidSale(v.id); await reloadInv(); await loadSales(); toast(`Venta #${v.id} anulada`); }
      catch (err) { toast(friendlyError(err), "error"); }
    }
  });

  // =====================================================================
  //  Exportar CSV
  // =====================================================================
  function downloadCSV(name, header, rows) {
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = "﻿" + [header.join(";"), ...rows.map((r) => r.map(q).join(";"))].join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exportInv() {
    const rows = invFiltered(); if (!rows.length) return toast("No hay datos para exportar", "error");
    downloadCSV("inventario", ["Código", "Modelo", "Marca", "Color", "Tono", "Cantidad", "Estado", "Precio por menor", "Precio por mayor", "Notas"],
      rows.flatMap((c) => (c.colores.length ? c.colores : [{ color: "", color_hex: "", stock: 0 }]).map((v) => [c.codigo, c.modelo, c.marca ?? "", v.color, v.color_hex, v.stock, v.stock > 0 ? "Disponible" : "Agotado", c.precio ?? "", c.precio_mayor ?? "", c.notas ?? ""])));
  }
  function exportSales() {
    if (!S.sales.length) return toast("No hay ventas en este periodo", "error");
    const rows = S.sales.flatMap((v) => { const sp = saleSplit(v); return (v.venta_items || []).map((i) => [v.id, fullDate(v.created_at), v.anulada ? "Anulada" : "", v.por_mayor ? "Por mayor" : "Por menor", v.vendedor ?? "", v.cliente ?? "", v.cliente_telefono ?? "", v.metodo_pago, sp.ef, sp.qr, i.codigo, i.modelo, i.color, i.cantidad, i.precio_lista ?? "", i.precio_unitario, round2(i.cantidad * i.precio_unitario), v.total]); });
    downloadCSV("ventas", ["Venta", "Fecha", "Estado", "Tipo", "Vendedor", "Cliente", "Celular cliente", "Pago", "Efectivo", "QR", "Código", "Modelo", "Color", "Cantidad", "Precio lista", "Precio venta", "Subtotal", "Total venta"], rows);
  }

  // =====================================================================
  //  Acciones globales, tema, sesión
  // =====================================================================
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-action]"); if (!b) return;
    const a = b.dataset.action;
    if (a === "new-item") openItem();
    if (a === "export-inv") exportInv();
    if (a === "export-sales") exportSales();
    if (a === "theme") applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    if (a === "logout") confirmDlg("¿Cerrar sesión?", "Tendrás que volver a entrar con tu correo y contraseña.", "Salir").then((y) => y && store.signOut());
  });
  function applyTheme(t) {
    document.documentElement.dataset.theme = t; localStorage.setItem("inv-theme", t);
    $('meta[name="theme-color"]').content = t === "dark" ? "#15181e" : "#ffffff";
    $$("[data-theme-label]").forEach((el) => (el.textContent = t === "dark" ? "Modo claro" : "Modo oscuro"));
  }
  applyTheme(localStorage.getItem("inv-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

  function renderAll() { renderInv(); renderPOS(); renderBadges(); }
  async function reloadInv() {
    try { S.items = (await store.list()).map(fixRow); S.loaded = true; renderAll(); }
    catch (err) { toast(friendlyError(err), "error"); }
  }

  function setSync(s) {
    const live = s === "SUBSCRIBED", off = ["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(s);
    [$("#sync-dot"), $(".sync-dot-m")].forEach((d) => { d.className = d.id ? "" : "sync-dot-m"; if (live) d.classList.add("ok"); if (off) d.classList.add("off"); });
    $("#sync-label").textContent = s === "DEMO" ? "Modo demo" : live ? "Sincronizado" : off ? "Sin conexión en vivo" : "Conectando…";
  }

  $$("[data-store-name]").forEach((el) => (el.textContent = CFG.NOMBRE_TIENDA || "Mi tienda"));
  document.title = CFG.NOMBRE_TIENDA || "Inventario";

  let invT, salT, inApp = false;
  async function enterApp(user) {
    $("#view-login").hidden = true; $("#view-app").hidden = false;
    $("#demo-note").hidden = !DEMO;
    S.user = user;
    S.userName = (user?.user_metadata?.nombre || "").trim() || (user?.email || "").split("@")[0];
    $("#user-name").textContent = DEMO ? "Modo demo" : S.userName;
    $("#user-email").textContent = DEMO ? "" : user?.email || "";
    $("#user-avatar").textContent = (S.userName || "?").slice(0, 1);
    if (!$("#sale-vendedor").value) $("#sale-vendedor").value = S.userName && !DEMO ? S.userName : "";
    fillPeople([]);
    loadQR();
    $$('[data-action="logout"]').forEach((b) => (b.hidden = DEMO));
    go(location.hash.slice(1) || "inventario");
    await reloadInv();
    store.subscribe(
      () => { clearTimeout(invT); invT = setTimeout(reloadInv, 300); },
      () => { clearTimeout(salT); salT = setTimeout(() => S.page === "ventas" && loadSales(), 400); },
      setSync);
  }
  function showLogin() {
    store.unsubscribe(); S.items = []; S.loaded = false; $("#sale-vendedor").value = "";
    $("#view-app").hidden = true; $("#view-login").hidden = false;
    if (!RECOVERING) setAuthMode("login");
  }
  // ---------------- iniciar sesión / crear cuenta / recuperar ----------------
  const AUTH = {
    login:    { title: "Entra a tu tienda", sub: "Usa el correo y la contraseña de tu cuenta.", btn: "Entrar", busy: "Entrando…",
                sw: '¿Primera vez aquí? <button type="button" class="link-btn" data-auth="signup">Crea tu cuenta</button>' },
    signup:   { title: "Crea tu cuenta", sub: "Solo necesitas tu nombre, un correo y una contraseña.", btn: "Crear mi cuenta", busy: "Creando cuenta…",
                sw: '¿Ya tienes cuenta? <button type="button" class="link-btn" data-auth="login">Inicia sesión</button>' },
    forgot:   { title: "Recupera tu contraseña", sub: "Escribe tu correo y te enviaremos un enlace para crear una nueva.", btn: "Enviar enlace", busy: "Enviando…",
                sw: '<button type="button" class="link-btn" data-auth="login">Volver a iniciar sesión</button>' },
    recovery: { title: "Crea una contraseña nueva", sub: "Escríbela dos veces. Luego entrarás directo a tu tienda.", btn: "Guardar y entrar", busy: "Guardando…", sw: "" },
  };
  let authMode = "login";
  const LF = $("#login-form"), LE = LF.elements;
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  function fieldErr(id, msg) { const el = $(id); el.textContent = msg || ""; el.hidden = !msg; const inp = el.parentElement.querySelector("input"); inp.classList.toggle("bad", !!msg); inp.setAttribute("aria-invalid", msg ? "true" : "false"); }
  function setAuthMode(m, keepMsg) {
    authMode = m; const cfg = AUTH[m];
    $("#view-login").dataset.mode = m;
    $$(".auth-tabs [data-auth]").forEach((b) => { const on = b.dataset.auth === m; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    $("#auth-title").textContent = cfg.title; $("#auth-sub").textContent = cfg.sub;
    $("#login-submit").textContent = cfg.btn; $("#auth-switch").innerHTML = cfg.sw;
    $("#pass-label").textContent = m === "recovery" ? "Contraseña nueva" : "Contraseña";
    LE.password.autocomplete = m === "login" ? "current-password" : "new-password";
    LE.password.placeholder = m === "login" ? "" : "Al menos 6 caracteres";
    fieldErr("#err-email", ""); fieldErr("#err-pass2", "");
    if (!keepMsg) { showErr($("#login-error"), ""); $("#login-ok").hidden = true; }
    pwRule();
  }
  function pwRule() { $("#pw-rule").classList.toggle("ok", LE.password.value.length >= 6); }
  $("#view-login").addEventListener("click", (e) => {
    const b = e.target.closest("[data-auth]"); if (!b) return;
    setAuthMode(b.dataset.auth);
    const first = authMode === "signup" ? LE.nombre : authMode === "forgot" || !LE.email.value ? LE.email : LE.password;
    first.focus();
  });
  $("#pass-eye").addEventListener("click", () => {
    const show = LE.password.type === "password";
    LE.password.type = LE.password2.type = show ? "text" : "password";
    $("#pass-eye").textContent = show ? "Ocultar" : "Ver";
    $("#pass-eye").setAttribute("aria-pressed", show); $("#pass-eye").setAttribute("aria-label", show ? "Ocultar contraseña" : "Mostrar contraseña");
  });
  // validar al salir del campo y limpiar el error apenas se corrige
  LE.email.addEventListener("blur", () => { const v = LE.email.value.trim(); if (v && !validEmail(v)) fieldErr("#err-email", "Revisa el correo: debe verse como nombre@gmail.com."); });
  LE.email.addEventListener("input", () => { if (!$("#err-email").hidden && validEmail(LE.email.value.trim())) fieldErr("#err-email", ""); });
  LE.password.addEventListener("input", pwRule);
  LE.password2.addEventListener("blur", () => { if (LE.password2.value && LE.password2.value !== LE.password.value) fieldErr("#err-pass2", "No coincide con la contraseña de arriba."); });
  LE.password2.addEventListener("input", () => { if (LE.password2.value === LE.password.value) fieldErr("#err-pass2", ""); });
  ["keydown", "keyup"].forEach((ev) => [LE.password, LE.password2].forEach((inp) => inp.addEventListener(ev, (e) => { if (e.getModifierState) $("#caps").hidden = !e.getModifierState("CapsLock"); })));
  LE.password.addEventListener("blur", () => ($("#caps").hidden = true));
  try { const last = localStorage.getItem("inv-last-email"); if (last) LE.email.value = last; } catch { /* sin almacenamiento */ }

  LF.addEventListener("submit", async (e) => {
    e.preventDefault(); const b = $("#login-submit");
    showErr($("#login-error"), ""); $("#login-ok").hidden = true;
    const email = LE.email.value.trim(), pass = LE.password.value, m = authMode;
    // revisión antes de enviar: se marca el primer problema y se lleva el foco ahí
    const fail = (msg, el) => { showErr($("#login-error"), msg); el?.focus(); };
    if (m === "signup" && !LE.nombre.value.trim()) return fail("Escribe tu nombre.", LE.nombre);
    if (m !== "recovery") {
      if (!email) return fail("Escribe tu correo.", LE.email);
      if (!validEmail(email)) { fieldErr("#err-email", "Revisa el correo: debe verse como nombre@gmail.com."); return LE.email.focus(); }
    }
    if (m !== "forgot") {
      if (!pass) return fail("Escribe tu contraseña.", LE.password);
      if (m !== "login" && pass.length < 6) return fail("La contraseña debe tener al menos 6 caracteres.", LE.password);
      if (m !== "login" && pass !== LE.password2.value) { fieldErr("#err-pass2", "No coincide con la contraseña de arriba."); return LE.password2.focus(); }
    }
    b.disabled = true; b.textContent = AUTH[m].busy;
    try {
      if (m === "login") { await store.signIn(email, pass); try { localStorage.setItem("inv-last-email", email); } catch {} }
      else if (m === "signup") {
        const r = await store.signUp(email, pass, LE.nombre.value.trim());
        try { localStorage.setItem("inv-last-email", email); } catch {}
        if (r.needsConfirm) {
          setAuthMode("login"); LE.password.value = ""; LE.password2.value = "";
          const ok = $("#login-ok"); ok.textContent = `Cuenta creada. Abre el correo que te enviamos a ${email} y toca el enlace para confirmarla; después entra aquí.`; ok.hidden = false;
        }
      } else if (m === "forgot") {
        await store.resetPassword(email);
        setAuthMode("login", true);
        const ok = $("#login-ok"); ok.textContent = `Listo. Si ${email} tiene una cuenta, te llegará un enlace en unos minutos (revisa también spam).`; ok.hidden = false;
      } else if (m === "recovery") {
        const user = await store.updatePassword(pass);
        RECOVERING = false; LE.password.value = ""; LE.password2.value = "";
        history.replaceState(null, "", location.pathname);
        toast("Contraseña guardada");
        if (!inApp) { inApp = true; enterApp(user || (await store.getUser())); }
      }
    } catch (err) { showErr($("#login-error"), friendlyError(err)); }
    finally { b.disabled = false; b.textContent = AUTH[authMode].btn; }
  });
  setAuthMode("login");
  document.addEventListener("visibilitychange", () => { if (!document.hidden && inApp) { reloadInv(); if (S.page === "ventas") loadSales(); } });

  (async () => {
    const route = (user, ev) => {
      if (ev === "PASSWORD_RECOVERY") RECOVERING = true;
      if (user && RECOVERING) { if (inApp) { inApp = false; store.unsubscribe(); } $("#view-app").hidden = true; $("#view-login").hidden = false; setAuthMode("recovery"); LE.password.focus(); return; }
      if (user && !inApp) { inApp = true; enterApp(user); }
      else if (!user && (inApp || $("#view-login").hidden)) { inApp = false; RECOVERING = false; showLogin(); }
    };
    store.onAuth(route);
    route(await store.getUser());
  })();
})();
