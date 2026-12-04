import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes the build work from any URL path, so the same output serves
// locally (vite preview) and on GitHub Pages (https://user.github.io/repo/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
