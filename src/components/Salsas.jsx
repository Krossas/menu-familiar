// components/Salsas.jsx
// Muestra el catálogo de salsas saludables con notas y tags.

import { formatearTiempo } from '../lib/utils.js';

export default function Salsas({ platos }) {
  const salsas = platos.filter(p => p.tipo === 'salsa' && p.activo);

  if (salsas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400 px-6">
        <p className="text-4xl mb-3">🫙</p>
        <p className="text-sm text-center">No hay salsas en la base de datos</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-4 flex flex-col gap-3">
      {salsas.map(salsa => (
        <div key={salsa.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          {/* Cabecera: nombre y tiempo */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-gray-900 leading-snug">{salsa.nombre}</h3>
            <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">
              {formatearTiempo(salsa.tiempo_min)}
            </span>
          </div>

          {/* Notas de la receta */}
          {salsa.notas && (
            <p className="text-sm text-gray-500 mb-2.5">{salsa.notas}</p>
          )}

          {/* Tags + indicador niño */}
          <div className="flex flex-wrap gap-1.5">
            {salsa.tags.map(tag => (
              <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                #{tag}
              </span>
            ))}
            {salsa.nino_ok && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                👦 apto niño
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
