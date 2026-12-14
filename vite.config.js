import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// Two pages: the game and the room editor.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        editor: fileURLToPath(new URL('./editor.html', import.meta.url)),
      },
    },
  },
})
