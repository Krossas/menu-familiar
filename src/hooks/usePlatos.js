// hooks/usePlatos.js
// Gestiona la carga de los platos y la configuración desde Google Sheets.
// Expone estado de carga, error y función para forzar recarga.

import { useState, useEffect, useCallback } from 'react';
import { obtenerPlatos, obtenerConfig } from '../lib/sheets.js';

export function usePlatos() {
  const [platos,   setPlatos  ] = useState([]);
  const [config,   setConfig  ] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error,    setError   ] = useState(null);

  const cargar = useCallback(async (forzar = false) => {
    setCargando(true);
    setError(null);
    try {
      // Cargamos platos y configuración en paralelo
      const [datosPlatos, datosConfig] = await Promise.all([
        obtenerPlatos(forzar),
        obtenerConfig(forzar),
      ]);
      setPlatos(datosPlatos);
      setConfig(datosConfig);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial al montar el componente
  useEffect(() => { cargar(); }, [cargar]);

  // recargar(true) fuerza ignorar la caché y volver a pedir el CSV
  return { platos, config, cargando, error, recargar: () => cargar(true) };
}
