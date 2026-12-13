// SEA Foundation — version Nuxt de index2.html
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  // styles.css = feuille d'origine du site ; page.css = styles propres à la page ; main.css = Lenis + ajustements
  css: ['~/assets/css/styles.css', '~/assets/css/page.css', '~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'SEA Foundation',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        // image de la section 1 : demandée tout de suite, en priorité (LCP)
        { rel: 'preload', as: 'image', href: '/hero.webp', type: 'image/webp', fetchpriority: 'high' },
        // polices en une seule requête, chargées sans bloquer le premier affichage
        { rel: 'preload', as: 'style', href: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Exo+2:wght@300;400;500;600;700&display=swap' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Exo+2:wght@300;400;500;600;700&display=swap', media: 'print', onload: "this.media='all'" },
      ],
      noscript: [{ innerHTML: '<style>.fx-pending,.fx-sync{opacity:1!important;transform:none!important}</style>' }, { innerHTML: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Exo+2:wght@300;400;500;600;700&display=swap">' }],
    },
  },

  nitro: { prerender: { routes: ['/'] } },
})
