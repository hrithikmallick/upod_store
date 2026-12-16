import { defineConfig, loadEnv } from 'vite'
import process from 'node:process'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { UPOD_API_PROXY = 'http://127.0.0.1:8787' } = loadEnv(mode, process.cwd(), 'UPOD_');
  return {
    plugins: [react(), tailwindcss()],
    server: { proxy: { '/api': UPOD_API_PROXY } },
  };
});
