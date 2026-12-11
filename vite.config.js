import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // relative Pfade, sonst laedt unter widgets/<slug>/ nichts
  base: './',
  build: {
    outDir: 'output',
    // sonst loescht jeder Build output/embedding.txt (alte Bundles raeumt "prebuild" weg)
    emptyOutDir: false,
    // Mehrere Embeds aus einem Projekt: je Grafik eine HTML-Datei eintragen, z. B.
    // rollupOptions: { input: { index: 'index.html', verlauf: 'verlauf.html' } },
  },
  // Build-Ordner nicht beobachten, Polling wegen Windows-Dateiereignissen
  server: { watch: { ignored: ['**/output/**', '**/*.zip'], usePolling: true, interval: 200 } },
});
