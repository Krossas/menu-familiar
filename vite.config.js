import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Base relativa para que funcione correctamente al exportar con Capacitor
  base: './',
});
