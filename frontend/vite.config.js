import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ command }) => {
  return {
    plugins: [
      react(), 
      tailwindcss() 
    ],
    base: '/', 
    server: {
      allowedHosts: ['dev.reforge.ddns.net', 'reforge.duckdns.org', 'localhost'],
      proxy: {
        '/static/uploads': {
        target: 'http://127.0.0.1:5053', 
        changeOrigin: true,
      },
        '/api': {
          target: 'http://127.0.0.1:5053',
          changeOrigin: true,
        },
      },
    },
    resolve:{
      alias:{
        '@':path.resolve(__dirname,'./src'),
        '@pages':path.resolve(__dirname,'./src/pages'),
        '@landing-page':path.resolve(__dirname,'src/features/landing-page'),
        '@auth':path.resolve(__dirname,'./src/features/auth'),
        "@hub":path.resolve(__dirname,'./src/features/hub'),
        "@pattern-page":path.resolve(__dirname,'./src/features/pattern-page'),
        "@admin":path.resolve(__dirname,'./src/features/admin'),
        "@progress":path.resolve(__dirname,'./src/features/progress'),
        "@problem":path.resolve(__dirname,'./src/features/problem'),
        "@profile":path.resolve(__dirname,'./src/features/profile'),
        "@services":path.resolve(__dirname,'./src/services'),
        "@utils":path.resolve(__dirname,'./src/utils'),
        "@context":path.resolve(__dirname,'./src/context'),
        "@flash-cards":path.resolve(__dirname,'./src/features/flash-cards'),
      }
    }
  }
})