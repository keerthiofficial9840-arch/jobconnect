import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base:
    process.env.VITE_BASE_PATH ||
    (process.env.VERCEL
      ? '/'
      : command === 'build' && process.env.GITHUB_ACTIONS
        ? '/jobconnect/'
        : '/'),
}))
