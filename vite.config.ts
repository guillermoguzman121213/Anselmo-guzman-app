import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // react-simple-maps' package.json "browser" field points at a UMD
      // bundle that calls require('prop-types') at eval time, which breaks
      // under Vite's ESM dep pre-bundler. Force resolution to the ESM build.
      'react-simple-maps': 'react-simple-maps/dist/index.es.js',
    },
  },
})
