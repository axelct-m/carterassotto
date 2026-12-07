// =====================================================================
//  Configuración
//  SUPABASE_URL: la "Project URL" (termina en .supabase.co, sin /rest/v1)
//  SUPABASE_ANON_KEY: la clave "publishable" (sb_publishable_...) o "anon".
//  ⚠️ NUNCA pongas aquí la clave "secret" / "service_role".
//  Si dejas la URL vacía, la app abre en MODO DEMO (datos solo en este navegador).
// =====================================================================
window.APP_CONFIG = {
  SUPABASE_URL: "https://lftwzaiufzaxwpldbaei.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_MG3rBY3q2hGP3CLjXlUzRg_xTJquVk0",
  NOMBRE_TIENDA: "Mi Tienda de Carteras",
  MONEDA: "BOB",       // Bolivianos (Bs)
  LOCALE: "es-BO",
  // Formas de pago que aparecen al vender
  METODOS_PAGO: ["Efectivo", "QR", "Efectivo + QR"],
  // (Opcional) Enlace a la imagen de tu QR de cobro. Es más fácil subirla
  // desde la app: Vender → QR → "Subir mi QR". Se comparte con todos.
  QR_IMAGEN_URL: "",
};
