import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa: funciona igual en usuario.github.io/ y en usuario.github.io/repo/
export default defineConfig({ base: './', plugins: [react()] });
