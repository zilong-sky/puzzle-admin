export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  modules: ['@nuxtjs/tailwindcss'],
  nitro: { preset: 'vercel' },
  css: ['~/assets/css/tailwind.css'],
  runtimeConfig: {
    adminPassword: '',
    sessionSecret: ''
  }
})
