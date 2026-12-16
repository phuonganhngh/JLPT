import { defineConfig, searchForWorkspaceRoot } from 'vite'
import { resolve } from 'node:path'
import { offlineShell } from './scripts/offline-shell-plugin.mjs'

const localAudio = process.env.CHOUKAI_DEV_AUDIO_DIR
export default defineConfig({
  base: './',
  plugins: [offlineShell()],
  ...(localAudio ? {
    server: { fs: { allow: [searchForWorkspaceRoot(process.cwd()), resolve(localAudio)] } },
  } : {}),
})
