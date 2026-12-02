import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' : les chemins sont relatifs, l'application fonctionne quel que soit
// le sous-dossier de publication (GitHub Pages : /<nom-du-dépôt>/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
