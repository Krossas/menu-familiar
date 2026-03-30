// components/SelectorPlato.jsx
// Panel deslizante desde abajo (bottom sheet) para elegir un plato alternativo.
// Muestra alternativas filtradas por rapidez y perfil, con el plato actual marcado.

import { useState } from 'react';
import { X } from 'lucide-react';
import { obtenerAlternativas } from '../lib/menuEngine.js';
import { PERFILES, DIAS_SEMANA, formatearTiempo } from '../lib/utils.js';

export default function SelectorPlato({
  menu, platos, config, dia, tipo, platoActual, onSeleccionar, onCerrar,
}) {
  const [soloRapidos, setSoloRapidos ] = useState(false);
  const [filtroPerfil, setFiltroPerfil] = useState(null);

  // Obtener lista de alternativas del motor
  const alternativas = obtenerAlternativas(menu, platos, dia, tipo, config);

  // Aplicar filtros de UI
  let candidatos = alternativas;
  if (soloRapidos)  candidatos = candidatos.filter(p => p.tiempo_min <= (config.max_tiempo_rapido || 25));
  if (filtroPerfil) candidatos = candidatos.filter(p => p.perfil === filtroPerfil);

  // Perfiles únicos disponibles para los chips de filtro
  const perfilesDisponibles = [...new Set(alternativas.map(p => p.perfil))];

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Fondo oscuro — pulsar fuera cierra el panel */}
      <div className="absolute inset-0 bg-black/40" onClick={onCerrar} />

      {/* Panel */}
      <div className="relative w-full bg-white rounded-t-2xl max-h-[82vh] flex flex-col shadow-xl">
        {/* Asa visual */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Cabecera */}
        <div className="flex items-center justify-between px-4 py-2">
          <h2 className="font-bold text-gray-900 capitalize">
            Cambiar {tipo} · {DIAS_SEMANA[dia]}
          </h2>
          <button onClick={onCerrar} className="p-1.5 text-gray-400 -mr-1">
            <X size={20} />
          </button>
        </div>

        {/* Chips de filtro (scroll horizontal) */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
          {/* Filtro rápidos */}
          <button
            onClick={() => setSoloRapidos(v => !v)}
            className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${
              soloRapidos
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-gray-600 border-gray-200'
            }`}
          >
            ⚡ Rápidos
          </button>

          {/* Filtros por perfil */}
          {perfilesDisponibles.map(perfil => {
            const info = PERFILES[perfil] || PERFILES.mixto;
            const activo = filtroPerfil === perfil;
            return (
              <button
                key={perfil}
                onClick={() => setFiltroPerfil(activo ? null : perfil)}
                className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full font-medium border transition-colors ${
                  activo
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : `${info.color} border-transparent`
                }`}
              >
                {info.label}
              </button>
            );
          })}
        </div>

        {/* Lista de platos */}
        <div className="overflow-y-auto flex-1 px-4 pb-8">
          {candidatos.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-10">
              Sin resultados con estos filtros
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {candidatos.map(plato => {
                const perfil  = PERFILES[plato.perfil] || PERFILES.mixto;
                const esActual = plato.id === platoActual?.id;
                return (
                  <button
                    key={plato.id}
                    onClick={() => onSeleccionar(plato)}
                    className={`text-left p-3 rounded-xl border transition-colors w-full ${
                      esActual
                        ? 'border-emerald-400 bg-emerald-50'
                        : 'border-gray-100 bg-white active:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-gray-900 leading-snug">
                        {plato.nombre}
                      </p>
                      <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">
                        {formatearTiempo(plato.tiempo_min)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${perfil.color}`}>
                        {perfil.label}
                      </span>
                      {plato.nino_ok && <span className="text-xs">👦</span>}
                      {plato.tags.includes('rapido') && (
                        <span className="text-xs text-gray-400">⚡</span>
                      )}
                      {esActual && (
                        <span className="text-xs text-emerald-600 font-semibold ml-auto">
                          Actual
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
