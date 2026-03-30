// App.jsx
// Componente raíz. Gestiona el estado global, la navegación por tabs
// y las pantallas de carga y error.

import { useState } from 'react';
import { RotateCcw, RefreshCw } from 'lucide-react';
import NavBar       from './components/NavBar.jsx';
import MenuSemanal  from './components/MenuSemanal.jsx';
import IdeasRapidas from './components/IdeasRapidas.jsx';
import Salsas       from './components/Salsas.jsx';
import ListaCompra  from './components/ListaCompra.jsx';
import { usePlatos } from './hooks/usePlatos.js';
import { useMenu   } from './hooks/useMenu.js';

// Títulos de cada pestaña para la cabecera
const TITULOS = {
  menu:   '🍽️ Menú semanal',
  ideas:  '💡 Ideas rápidas',
  salsas: '🫙 Salsas',
  compra: '🛒 Lista de la compra',
};

export default function App() {
  const [tabActiva, setTabActiva] = useState('menu');

  const { platos, config, cargando, error, recargar } = usePlatos();
  const { menu, generarMenu, cambiarPlato }           = useMenu(platos, config);

  // ── Pantalla de carga ───────────────────────────────────────────────────
  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-3">
        <p className="text-5xl animate-bounce">🍽️</p>
        <p className="text-gray-500 text-sm">Cargando platos...</p>
      </div>
    );
  }

  // ── Pantalla de error ───────────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-8 gap-4 text-center">
        <p className="text-5xl">⚠️</p>
        <h2 className="text-lg font-bold text-gray-800">No se pudo cargar</h2>
        <p className="text-sm text-gray-500">{error}</p>
        <p className="text-xs text-gray-400">
          Comprueba que has configurado las URLs en <code>src/config.js</code> y que el Sheets está publicado correctamente.
        </p>
        <button
          onClick={recargar}
          className="mt-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-semibold active:bg-emerald-700"
        >
          Reintentar
        </button>
      </div>
    );
  }

  // ── App principal ───────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Cabecera */}
      <header className="bg-white border-b border-gray-100 px-4 py-3.5 flex items-center justify-between sticky top-0 z-30">
        <h1 className="text-base font-bold text-gray-900">{TITULOS[tabActiva]}</h1>
        <div className="flex items-center gap-2">
          {/* Botón generar/regenerar — solo en la pestaña de menú */}
          {tabActiva === 'menu' && (
            <button
              onClick={generarMenu}
              className="flex items-center gap-1.5 bg-emerald-600 text-white text-sm px-3 py-1.5 rounded-lg font-semibold active:bg-emerald-700"
            >
              <RotateCcw size={13} />
              {menu.length > 0 ? 'Regenerar' : 'Generar'}
            </button>
          )}
          {/* Botón de recarga de datos (fuerza ignorar caché) */}
          <button
            onClick={recargar}
            title="Recargar platos"
            className="p-1.5 text-gray-400 active:text-gray-600"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </header>

      {/* Contenido de la pestaña activa */}
      <main className="flex-1 overflow-y-auto pb-20">
        {tabActiva === 'menu' && (
          <MenuSemanal
            menu={menu}
            platos={platos}
            config={config}
            onCambiarPlato={cambiarPlato}
            onGenerarMenu={generarMenu}
          />
        )}
        {tabActiva === 'ideas' && (
          <IdeasRapidas platos={platos} config={config} />
        )}
        {tabActiva === 'salsas' && (
          <Salsas platos={platos} />
        )}
        {tabActiva === 'compra' && (
          <ListaCompra menu={menu} />
        )}
      </main>

      {/* Barra de navegación inferior */}
      <NavBar activo={tabActiva} onCambiar={setTabActiva} />
    </div>
  );
}
