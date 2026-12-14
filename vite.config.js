import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { config as loadEnv } from 'dotenv';

// Cargar las variables de entorno desde el archivo .env
loadEnv();

export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_STATIC_DEMO === 'true' ? '/PROYECTOMQTT/' : '/',
  server: {
    host: '0.0.0.0'||process.env.VITE_HOST || 'localhost',
    port: 5173,
    proxy: Object.fromEntries(
      ['/ws/tracking', '/mqtt', '/personas', '/beacons', '/assignbeacon', '/arearegister', '/areas', '/gatewayregister', '/asignaciongatewaysareas', '/unassigned', '/gateways', '/eventosbeacons', '/report', '/historial1']
        .map(route => [route, { target: 'http://localhost:3000', ws: route === '/ws/tracking' }])
    ),
  },
});

