import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    // Pre-bundle every lazily dynamic-imported dep up front. Without this,
    // Vite discovers them mid-session, re-optimizes, and pages holding the
    // old ?v= hash fail with "Failed to fetch dynamically imported module".
    include: [
      'js-tiktoken/lite',
      'js-tiktoken/ranks/o200k_base',
      'js-tiktoken/ranks/cl100k_base',
      'js-tiktoken/ranks/r50k_base',
      '@huggingface/transformers',
    ],
  },
})
