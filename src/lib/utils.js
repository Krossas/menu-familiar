// lib/utils.js
// Constantes y funciones de utilidad usadas en varios componentes.

// Nombres de los días en orden (índice 0 = lunes)
export const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// Definición visual de cada perfil nutricional: etiqueta y clases de Tailwind
export const PERFILES = {
  proteina:  { label: 'Proteína',  color: 'bg-red-100 text-red-700'    },
  pescado:   { label: 'Pescado',   color: 'bg-blue-100 text-blue-700'  },
  verdura:   { label: 'Verdura',   color: 'bg-green-100 text-green-700'},
  legumbres: { label: 'Legumbres', color: 'bg-amber-100 text-amber-700'},
  mixto:     { label: 'Mixto',     color: 'bg-gray-100 text-gray-600'  },
  fruta:     { label: 'Fruta',     color: 'bg-pink-100 text-pink-700'  },
};

// Convierte minutos a texto legible ("20 min", "1h 5min")
export function formatearTiempo(minutos) {
  if (!minutos) return '—';
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

// Genera la lista de la compra agrupada por ingrediente principal a partir del menú
export function generarListaCompra(menu) {
  const mapa = {};

  menu.forEach(({ dia, comida, cena }) => {
    const nombreDia = DIAS_SEMANA[dia];
    [comida, cena].forEach(plato => {
      if (!plato) return;
      const ing = plato.ingrediente_principal;
      if (!mapa[ing]) mapa[ing] = { platos: [], dias: [], comprado: false };
      mapa[ing].platos.push(plato.nombre);
      mapa[ing].dias.push(nombreDia);
    });
  });

  return Object.entries(mapa)
    .sort(([a], [b]) => a.localeCompare(b, 'es'))
    .map(([nombre, info]) => ({ nombre, ...info }));
}

// Convierte la lista de la compra a texto plano para compartir
export function listaCompraATexto(items) {
  const pendientes = items.filter(i => !i.comprado);
  const lineas = pendientes.map(i => `• ${i.nombre}`);
  return `🛒 Lista de la compra\n\n${lineas.join('\n')}`;
}

// Devuelve un elemento aleatorio de un array, o null si está vacío
export function elementoAleatorio(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}
