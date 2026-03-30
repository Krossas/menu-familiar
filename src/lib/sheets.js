// lib/sheets.js
// Gestión de la carga de datos desde los CSV publicados de Google Sheets.
// Incluye caché en localStorage para funcionar offline tras la primera carga.

import Papa from 'papaparse';
import { CONFIG } from '../config.js';

// Claves de almacenamiento local
const CLAVE_PLATOS    = 'cache_platos';
const CLAVE_CONFIG    = 'cache_config';
const CLAVE_TIMESTAMP = 'cache_timestamp';

// ── Normalización de datos ──────────────────────────────────────────────────

// Convierte una fila cruda del CSV de platos al formato interno de la app
function normalizarPlato(fila) {
  return {
    id:                    parseInt(fila.id) || 0,
    nombre:                fila.nombre?.trim() || '',
    tipo:                  fila.tipo?.trim().toLowerCase() || '',
    tiempo_min:            parseInt(fila.tiempo_min) || 30,
    perfil:                fila.perfil?.trim().toLowerCase() || 'mixto',
    ingrediente_principal: fila.ingrediente_principal?.trim().toLowerCase() || '',
    nino_ok:               fila.nino_ok?.toUpperCase() === 'TRUE',
    // Los tags vienen separados por | en el CSV
    tags:                  fila.tags ? fila.tags.split('|').map(t => t.trim()).filter(Boolean) : [],
    notas:                 fila.notas?.trim() || '',
    activo:                fila.activo?.toUpperCase() === 'TRUE',
  };
}

// Convierte las filas del CSV de configuración a un objeto clave → valor
function normalizarConfig(filas) {
  const resultado = {};
  filas.forEach(fila => {
    const clave = fila.clave?.trim();
    const valor = fila.valor?.trim();
    if (!clave || !valor) return;

    if (!isNaN(valor)) {
      // Valor numérico
      resultado[clave] = parseFloat(valor);
    } else if (valor.includes('|')) {
      // Array separado por |
      resultado[clave] = valor.split('|').map(v => v.trim());
    } else {
      resultado[clave] = valor;
    }
  });
  return resultado;
}

// ── Caché ───────────────────────────────────────────────────────────────────

// Comprueba si los datos en caché siguen siendo válidos según CACHE_HORAS
function cacheValida() {
  const timestamp = localStorage.getItem(CLAVE_TIMESTAMP);
  if (!timestamp) return false;
  const horasTranscurridas = (Date.now() - parseInt(timestamp)) / (1000 * 60 * 60);
  return horasTranscurridas < CONFIG.CACHE_HORAS;
}

// ── Funciones públicas ──────────────────────────────────────────────────────

// Devuelve la lista de platos. Lee de caché si es válida, o recarga desde Sheets.
export async function obtenerPlatos(forzarRecarga = false) {
  if (!forzarRecarga && cacheValida()) {
    const cached = localStorage.getItem(CLAVE_PLATOS);
    if (cached) return JSON.parse(cached);
  }

  const respuesta = await fetch(CONFIG.URL_PLATOS);
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar los platos`);
  const texto = await respuesta.text();

  const { data } = Papa.parse(texto, { header: true, skipEmptyLines: true });
  const platos = data.map(normalizarPlato).filter(p => p.nombre && p.id > 0);

  // Guardar en caché junto con el timestamp
  localStorage.setItem(CLAVE_PLATOS, JSON.stringify(platos));
  localStorage.setItem(CLAVE_TIMESTAMP, Date.now().toString());

  return platos;
}

// Devuelve el objeto de configuración. Lee de caché si es válida, o recarga desde Sheets.
export async function obtenerConfig(forzarRecarga = false) {
  if (!forzarRecarga && cacheValida()) {
    const cached = localStorage.getItem(CLAVE_CONFIG);
    if (cached) return JSON.parse(cached);
  }

  const respuesta = await fetch(CONFIG.URL_CONFIG);
  if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al cargar la configuración`);
  const texto = await respuesta.text();

  const { data } = Papa.parse(texto, { header: true, skipEmptyLines: true });
  const config = normalizarConfig(data);

  localStorage.setItem(CLAVE_CONFIG, JSON.stringify(config));

  return config;
}
