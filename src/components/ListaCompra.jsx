// components/ListaCompra.jsx
// Genera automáticamente la lista de la compra a partir del menú semanal.
// Permite marcar ítems como comprados y compartir la lista pendiente.

import { useState, useEffect } from 'react';
import { Share2, RotateCcw } from 'lucide-react';
import { generarListaCompra, listaCompraATexto } from '../lib/utils.js';

// ── Componente del checkbox visual ─────────────────────────────────────────

function Checkbox({ marcado }) {
  return (
    <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors ${
      marcado ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'
    }`}>
      {marcado && (
        <svg viewBox="0 0 10 8" className="w-3 h-3" fill="none">
          <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

// ── Componente principal ────────────────────────────────────────────────────

export default function ListaCompra({ menu }) {
  const [items, setItems] = useState([]);

  // Regenerar la lista cada vez que cambia el menú
  useEffect(() => {
    setItems(generarListaCompra(menu));
  }, [menu]);

  // Marcar/desmarcar un ítem como comprado
  const toggleItem = (idx) => {
    setItems(prev => prev.map((item, i) =>
      i === idx ? { ...item, comprado: !item.comprado } : item
    ));
  };

  // Reiniciar todos los ítems a no comprado
  const resetear = () => setItems(generarListaCompra(menu));

  // Compartir o copiar la lista de pendientes
  const compartir = () => {
    const texto = listaCompraATexto(items);
    if (navigator.share) {
      navigator.share({ title: 'Lista de la compra', text: texto }).catch(() => {});
    } else {
      navigator.clipboard.writeText(texto).then(() => {
        alert('Lista copiada al portapapeles');
      });
    }
  };

  // Pantalla cuando no hay menú generado
  if (menu.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-72 text-gray-400 px-8 text-center">
        <p className="text-4xl mb-3">🛒</p>
        <p className="text-sm">Genera primero un menú semanal para ver la lista de la compra</p>
      </div>
    );
  }

  const pendientes = items.filter(i => !i.comprado).length;
  const total      = items.length;

  return (
    <div className="flex flex-col">
      {/* Cabecera con contador y acciones */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <p className="text-sm text-gray-500">
          {pendientes} de {total} por comprar
        </p>
        <div className="flex items-center gap-3">
          <button
            onClick={resetear}
            title="Reiniciar"
            className="p-1.5 text-gray-400 active:text-gray-600"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={compartir}
            className="flex items-center gap-1.5 text-sm text-emerald-600 font-semibold"
          >
            <Share2 size={16} />
            Compartir
          </button>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="mx-4 mb-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${total > 0 ? ((total - pendientes) / total) * 100 : 0}%` }}
        />
      </div>

      {/* Lista de ingredientes */}
      <div className="flex flex-col gap-2 px-4 pb-8">
        {items.map((item, idx) => (
          <button
            key={item.nombre}
            onClick={() => toggleItem(idx)}
            className={`flex items-start gap-3 p-3.5 rounded-xl text-left border transition-all ${
              item.comprado
                ? 'opacity-40 bg-gray-50 border-gray-100'
                : 'bg-white border-gray-100 active:bg-gray-50'
            }`}
          >
            <Checkbox marcado={item.comprado} />
            <div className="min-w-0">
              <p className={`font-semibold text-sm capitalize ${
                item.comprado ? 'line-through text-gray-400' : 'text-gray-900'
              }`}>
                {item.nombre}
              </p>
              {/* Platos en los que se usa este ingrediente */}
              <p className="text-xs text-gray-400 mt-0.5 truncate">{item.platos.join(' · ')}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
