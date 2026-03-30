// components/MenuSemanal.jsx
// Muestra el menú semanal como una lista de días, cada uno con tarjeta de comida y cena.
// Permite cambiar cualquier plato pulsando la flecha.

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import SelectorPlato from './SelectorPlato.jsx';
import { DIAS_SEMANA, PERFILES, formatearTiempo } from '../lib/utils.js';

// ── Tarjeta de un plato individual ─────────────────────────────────────────

function TarjetaPlato({ plato, tipo, onCambiar }) {
  // Tarjeta vacía si no hay plato asignado
  if (!plato) {
    return (
      <button
        onClick={onCambiar}
        className="flex-1 bg-gray-50 rounded-xl p-3 border-2 border-dashed border-gray-200 flex items-center justify-center"
      >
        <span className="text-gray-400 text-sm">Sin asignar</span>
      </button>
    );
  }

  const perfil = PERFILES[plato.perfil] || PERFILES.mixto;

  return (
    <div className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
      {/* Cabecera: tipo y tiempo */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-gray-400 font-medium">
          {tipo === 'comida' ? '☀️ Comida' : '🌙 Cena'}
        </span>
        <span className="text-xs text-gray-400">{formatearTiempo(plato.tiempo_min)}</span>
      </div>

      {/* Nombre del plato — altura mínima para que las tarjetas estén alineadas */}
      <p className="text-sm font-semibold text-gray-900 leading-tight mb-2 min-h-[2.5rem] line-clamp-2">
        {plato.nombre}
      </p>

      {/* Badge de perfil, icono niño y botón de cambio */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${perfil.color}`}>
            {perfil.label}
          </span>
          {plato.nino_ok && (
            <span title="Apto para el niño" className="text-sm">👦</span>
          )}
        </div>
        <button
          onClick={onCambiar}
          aria-label="Cambiar plato"
          className="text-emerald-500 p-0.5 -mr-0.5"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

// ── Componente principal ────────────────────────────────────────────────────

export default function MenuSemanal({ menu, platos, config, onCambiarPlato, onGenerarMenu }) {
  // selector almacena el día y tipo que tiene el modal abierto, o null
  const [selector, setSelector] = useState(null);

  // Pantalla de bienvenida cuando aún no hay menú
  if (menu.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 px-8 text-center">
        <p className="text-5xl mb-4">🥗</p>
        <h2 className="text-lg font-bold text-gray-800 mb-2">Sin menú esta semana</h2>
        <p className="text-gray-500 text-sm mb-6">
          Pulsa "Generar" en la cabecera para crear un menú equilibrado para los próximos 7 días
        </p>
        <button
          onClick={onGenerarMenu}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold shadow-sm active:bg-emerald-700"
        >
          Generar menú
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="px-4 py-4 flex flex-col gap-5">
        {menu.map(entrada => (
          <div key={entrada.dia}>
            {/* Nombre del día */}
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-0.5">
              {DIAS_SEMANA[entrada.dia]}
            </h3>

            {/* Tarjetas comida + cena en fila */}
            <div className="flex gap-2">
              <TarjetaPlato
                plato={entrada.comida}
                tipo="comida"
                onCambiar={() => setSelector({ dia: entrada.dia, tipo: 'comida' })}
              />
              <TarjetaPlato
                plato={entrada.cena}
                tipo="cena"
                onCambiar={() => setSelector({ dia: entrada.dia, tipo: 'cena' })}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Modal selector — se monta solo cuando hay un selector activo */}
      {selector && (
        <SelectorPlato
          menu={menu}
          platos={platos}
          config={config}
          dia={selector.dia}
          tipo={selector.tipo}
          platoActual={menu[selector.dia]?.[selector.tipo]}
          onSeleccionar={plato => {
            onCambiarPlato(selector.dia, selector.tipo, plato);
            setSelector(null);
          }}
          onCerrar={() => setSelector(null)}
        />
      )}
    </>
  );
}
