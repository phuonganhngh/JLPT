import { defineConfig } from 'vite'
import { offlineShell } from './scripts/offline-shell-plugin.mjs'
export default defineConfig({ base: './', plugins: [offlineShell()] })
