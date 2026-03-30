// hooks/useMenu.js
// Gestiona el estado del menú semanal.
// Persiste el menú en localStorage para que sobreviva al cerrar la app.

import { useState, useEffect } from 'react';
import { generarMenuSemanal, regenerarPlato } from '../lib/menuEngine.js';

const CLAVE_MENU = 'menu_semanal';

export function useMenu(platos, config) {
  const [menu, setMenu] = useState(() => {
    // Intentar recuperar el menú guardado al arrancar
    const guardado = localStorage.getItem(CLAVE_MENU);
    if (guardado) {
      try { return JSON.parse(guardado); } catch { /* ignorar JSON corrupto */ }
    }
    return [];
  });

  // Guardar el menú en localStorage cada vez que cambia
  useEffect(() => {
    if (menu.length > 0) {
      localStorage.setItem(CLAVE_MENU, JSON.stringify(menu));
    }
  }, [menu]);

  // Genera un menú semanal completamente nuevo
  const generarMenu = () => {
    if (!platos.length) return;
    setMenu(generarMenuSemanal(platos, config));
  };

  // Sustituye un plato concreto por uno elegido manualmente en el SelectorPlato
  const cambiarPlato = (dia, tipo, nuevoPlato) => {
    setMenu(prev => {
      const nuevo = [...prev];
      nuevo[dia] = { ...nuevo[dia], [tipo]: nuevoPlato };
      return nuevo;
    });
  };

  // Regenera automáticamente un plato respetando las reglas de equilibrio
  const regenerar = (dia, tipo) => {
    if (!platos.length) return;
    setMenu(prev => regenerarPlato(prev, platos, dia, tipo, config));
  };

  return { menu, generarMenu, cambiarPlato, regenerar };
}
