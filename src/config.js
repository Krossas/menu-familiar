// ============================================================
// CONFIGURACIÓN DE LA APP — EDITA ESTE FICHERO
// ============================================================
//
// PASOS PARA OBTENER LAS URLs:
// 1. Abre tu Google Sheets
// 2. Ve a Archivo → Compartir → Publicar en la web
// 3. Selecciona la hoja "platos" y formato "Valores separados por comas (.csv)"
// 4. Pulsa "Publicar" y copia el enlace → pégalo en URL_PLATOS
// 5. Repite el proceso con la hoja "config" → pégalo en URL_CONFIG
//
// ⚠️ Tras editar, ejecuta "npm run build" y sincroniza con Capacitor
// ============================================================

export const CONFIG = {
  // URL del CSV de la hoja "platos" (publicado desde Google Sheets)
  URL_PLATOS: 'PEGA_AQUI_LA_URL_DE_LA_HOJA_PLATOS',

  // URL del CSV de la hoja "config" (publicado desde Google Sheets)
  URL_CONFIG: 'PEGA_AQUI_LA_URL_DE_LA_HOJA_CONFIG',

  // Horas que se cachean los datos en el dispositivo antes de recargar
  CACHE_HORAS: 24,
};
