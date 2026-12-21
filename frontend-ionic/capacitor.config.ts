import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'myApp',
  webDir: 'dist',
  // El backend de la asignatura es http (sin TLS): se sirve el contenido
  // local en esquema http para que las llamadas a la API no se bloqueen
  // como contenido mixto (Mixed Content) en el WebView.
  server: {
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
