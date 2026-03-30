// components/NavBar.jsx
// Navegación fija en la parte inferior de la pantalla, estilo app móvil.

import { UtensilsCrossed, Lightbulb, FlaskConical, ShoppingCart } from 'lucide-react';

const TABS = [
  { id: 'menu',   label: 'Menú',   Icon: UtensilsCrossed },
  { id: 'ideas',  label: 'Ideas',  Icon: Lightbulb       },
  { id: 'salsas', label: 'Salsas', Icon: FlaskConical    },
  { id: 'compra', label: 'Compra', Icon: ShoppingCart    },
];

export default function NavBar({ activo, onCambiar }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      {/* Zona segura en dispositivos con barra de inicio (iPhone X+) */}
      <div className="flex pb-safe">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => onCambiar(id)}
            className={`flex-1 flex flex-col items-center py-2 gap-0.5 transition-colors ${
              activo === id ? 'text-emerald-600' : 'text-gray-400'
            }`}
          >
            <Icon size={22} strokeWidth={activo === id ? 2.5 : 1.8} />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
