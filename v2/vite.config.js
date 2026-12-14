import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // public/assets holds the site's images, so keep build output in a separate folder
  build: { assetsDir: 'static' },
})
