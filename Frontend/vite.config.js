import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Em desenvolvimento, com VITE_API_URL=/api, o navegador só fala com o Vite,
    // que repassa as chamadas ao backend. Funciona no localhost e no Codespaces.
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        rewrite: (path) => path.replace(/^\/api(?=\/|$)/, ''),
      },
    },
  },
  // Testes automatizados (npm test): Vitest + Testing Library em um navegador simulado.
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: false,
  },
})
