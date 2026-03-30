// components/IdeasRapidas.jsx
// Permite obtener una idea aleatoria de comida, cena o merienda.
// Incluye filtro de rapidez y acceso a la lista completa.

import { useState, useMemo } from 'react';
import { Shuffle } from 'lucide-react';
import { PERFILES, formatearTiempo, elementoAleatorio } from '../lib/utils.js';

// ── Componente de tarjeta de sugerencia ────────────────────────────────────

function TarjetaSugerencia({ plato }) {
  const perfil = PERFILES[plato.perfil] || PERFILES.mixto;
  return (
    <div className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      {/* Badges superiores */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${perfil.color}`}>
          {perfil.label}
        </span>
        <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
          {formatearTiempo(plato.tiempo_min)}
        </span>
        {plato.nino_ok && (
          <span className="text-xs bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full">
            👦 apto niño
          </span>
        )}
      </div>

      {/* Nombre */}
      <h3 className="text-xl font-bold text-gray-900 mb-2">{plato.nombre}</h3>

      {/* Notas */}
      {plato.notas && (
        <p className="text-sm text-gray-500 italic mb-3">{plato.notas}</p>
      )}

      {/* Tags */}
      {plato.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {plato.tags.map(tag => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Componente principal ────────────────────────────────────────────────────

export default function IdeasRapidas({ platos, config }) {
  const [tabActiva,   setTabActiva  ] = useState('comida');
  const [soloRapidos, setSoloRapidos] = useState(false);
  const [sugerencia,  setSugerencia ] = useState(null);
  const [listaAbierta, setListaAbierta] = useState(false);

  const maxRapido = config.max_tiempo_rapido || 25;

  // Pool de platos según los filtros activos
  const pool = useMemo(() => {
    let resultado = platos.filter(p => p.activo && p.tipo === tabActiva);
    if (soloRapidos) resultado = resultado.filter(p => p.tiempo_min <= maxRapido);
    return resultado;
  }, [platos, tabActiva, soloRapidos, maxRapido]);

  const sugerir = () => {
    // Evitar repetir la misma sugerencia dos veces seguidas si hay más de un plato
    let nuevo = elementoAleatorio(pool);
    if (pool.length > 1 && nuevo?.id === sugerencia?.id) {
      nuevo = elementoAleatorio(pool.filter(p => p.id !== sugerencia.id));
    }
    setSugerencia(nuevo);
  };

  const cambiarTab = (tab) => {
    setTabActiva(tab);
    setSugerencia(null);
    setListaAbierta(false);
  };

  const TABS = [
    { id: 'comida',   label: '☀️ Comida'   },
    { id: 'cena',     label: '🌙 Cena'     },
    { id: 'merienda', label: '🍎 Merienda' },
  ];

  return (
    <div className="flex flex-col pb-4">
      {/* Tabs de tipo */}
      <div className="flex bg-gray-100 rounded-xl p-1 mx-4 mt-4 mb-3">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => cambiarTab(tab.id)}
            className={`flex-1 text-sm py-1.5 rounded-lg font-medium transition-colors ${
              tabActiva === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toggle solo rápidos */}
      <div className="flex items-center justify-between px-5 py-2 mb-2">
        <span className="text-sm text-gray-600">Solo rápidos (≤{maxRapido} min)</span>
        <button
          onClick={() => setSoloRapidos(v => !v)}
          className={`relative w-11 h-6 rounded-full transition-colors ${
            soloRapidos ? 'bg-emerald-500' : 'bg-gray-200'
          }`}
          aria-label="Filtro rápidos"
        >
          <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            soloRapidos ? 'translate-x-5' : 'translate-x-0.5'
          }`} />
        </button>
      </div>

      {/* Zona de sugerencia */}
      <div className="flex flex-col items-center px-4 gap-4">
        {sugerencia ? (
          <TarjetaSugerencia plato={sugerencia} />
        ) : (
          <div className="text-center text-gray-400 py-8">
            <p className="text-5xl mb-3">🍽️</p>
            <p className="text-base">Pulsa el botón para<br />obtener una idea</p>
          </div>
        )}

        <button
          onClick={sugerir}
          disabled={pool.length === 0}
          className="flex items-center gap-2 bg-emerald-600 text-white px-7 py-3 rounded-xl font-semibold shadow-sm active:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Shuffle size={18} />
          {sugerencia ? 'Otra idea' : 'Sugerir idea'}
        </button>

        {pool.length === 0 && (
          <p className="text-sm text-gray-400">Sin platos con estos filtros</p>
        )}
      </div>

      {/* Lista completa desplegable */}
      {pool.length > 0 && (
        <div className="mt-5 px-4">
          <button
            onClick={() => setListaAbierta(v => !v)}
            className="flex items-center justify-between w-full py-2"
          >
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Ver todos ({pool.length})
            </span>
            <span className="text-gray-400 text-xs">{listaAbierta ? '▲' : '▼'}</span>
          </button>

          {listaAbierta && (
            <div className="flex flex-col gap-2 mt-1">
              {pool.map(plato => {
                const p = PERFILES[plato.perfil] || PERFILES.mixto;
                return (
                  <div key={plato.id} className="bg-white rounded-xl p-3 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-900">{plato.nombre}</span>
                      <span className="text-xs text-gray-400">{formatearTiempo(plato.tiempo_min)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.color}`}>
                        {p.label}
                      </span>
                      {plato.nino_ok && <span className="text-xs">👦</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
