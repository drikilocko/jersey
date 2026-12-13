<template>
  <footer id="section6" class="site-footer">
    <!-- Tuiles de service -->
    <div class="tiles">
      <a v-for="tile in tiles" :key="tile.key" href="#" class="tile is-soon" @click.prevent>
        <span class="tile-icon" v-html="tile.icon" />
        <span class="tile-label">{{ tx(tile.key) }}</span>
        <span class="soon">{{ tx('soon') }}</span>
      </a>
    </div>

    <!-- Colonnes -->
    <div class="cols">
      <div v-for="col in cols" :key="col.title" class="col">
        <h4>{{ tx(col.title) }}</h4>
        <ul>
          <li v-for="l in col.links" :key="l.key">
            <a
              :href="l.href || '#'"
              :class="{ 'is-soon': !l.href }"
              @click="onLink($event, l)"
            >{{ tx(l.key) }}<span v-if="!l.href" class="soon">{{ tx('soon') }}</span></a>
          </li>
        </ul>
      </div>

      <div class="col col-side">
        <h5>{{ tx('orders-title') }}</h5>
        <p>{{ tx('orders-text') }}</p>
        <a href="#" class="btn-outline is-soon" @click.prevent>{{ tx('orders-btn') }}</a>

        <h5 class="mt">{{ tx('contact-title') }}</h5>
        <p>{{ tx('contact-text') }}</p>
        <a href="mailto:contact@seafoundation.com" class="btn-outline">{{ tx('contact-btn') }}</a>
      </div>
    </div>

    <!-- Barre du bas -->
    <div class="bottom">
      <NuxtLink to="/" class="brand" aria-label="SEA Foundation"><img src="/assets/brand/logo-sea-couleur-light.webp" alt="SEA Foundation" width="560" height="560" loading="lazy"></NuxtLink>
      <p>© 2026 SEA Foundation. {{ tx('rights') }}</p>
    </div>
  </footer>
</template>

<script setup>
const { lang } = useLang()
const { scrollToId } = useScroll()

const dict = {
  fr: {
    soon: 'bientôt',
    track: 'Suivre ma commande', delivery: 'Commandes et livraison', returns: 'Retours & remboursements', help: 'Aide',
    legal: 'Informations légales', cookies: 'Cookies', privacy: 'Confidentialité', terms: 'Conditions générales', notice: 'Mentions légales',
    about: 'À propos', 'about-sea': 'À propos de SEA Foundation', press: 'Presse', join: 'Nous rejoindre',
    shop: 'Shop', jerseys: 'Maillots', offers: 'Offres', gift: 'Cartes-cadeaux', booking: 'Booking',
    'orders-title': 'Mes commandes', 'orders-text': 'Connectez-vous pour retrouver les commandes que vous avez passées.', 'orders-btn': 'Voir les commandes',
    'contact-title': 'Nous contacter', 'contact-text': 'Une question sur un maillot, une commande ou un événement ? Écrivez-nous.', 'contact-btn': 'Nous écrire',
    rights: 'Tous droits réservés',
  },
  en: {
    soon: 'soon',
    track: 'Track my order', delivery: 'Orders & delivery', returns: 'Returns & refunds', help: 'Help',
    legal: 'Legal information', cookies: 'Cookies', privacy: 'Privacy', terms: 'Terms & conditions', notice: 'Legal notice',
    about: 'About', 'about-sea': 'About SEA Foundation', press: 'Press', join: 'Join us',
    shop: 'Shop', jerseys: 'Jerseys', offers: 'Offers', gift: 'Gift cards', booking: 'Booking',
    'orders-title': 'My orders', 'orders-text': 'Sign in to see the orders you have placed.', 'orders-btn': 'View orders',
    'contact-title': 'Contact us', 'contact-text': 'A question about a jersey, an order or an event? Write to us.', 'contact-btn': 'Write to us',
    rights: 'All rights reserved',
  },
}
const tx = key => dict[lang.value]?.[key] ?? dict.fr[key] ?? key

const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const tiles = [
  { key: 'track', icon: svg('<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>') },
  { key: 'delivery', icon: svg('<path d="M1 6h13v10H1zM14 9h4l3 3v4h-7z"/><circle cx="5" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>') },
  { key: 'returns', icon: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>') },
  { key: 'help', icon: svg('<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>') },
]

// href absent = pas encore disponible (affiché « bientôt »)
const cols = [
  { title: 'legal', links: [{ key: 'cookies' }, { key: 'privacy' }, { key: 'terms' }, { key: 'notice' }] },
  { title: 'about', links: [{ key: 'about-sea', href: '#section2' }, { key: 'press' }, { key: 'join' }] },
  { title: 'shop', links: [{ key: 'jerseys', href: '#section3' }, { key: 'offers' }, { key: 'gift' }, { key: 'booking', href: '#section7' }] },
]

function onLink(e, l) {
  e.preventDefault()
  if (l.href) scrollToId(l.href)
}
</script>

<style scoped>
.site-footer {
  background: #fff;
  color: #111;
  padding: 0 24px 32px;
  text-transform: none;
}
.site-footer * { text-transform: none; letter-spacing: 0.01em; }
.cols, .bottom { text-align: left; }

.tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}
.tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 130px;
  padding: 24px 12px;
  background: #f4f4f4;
  color: #111;
  text-decoration: none;
  transition: background 0.3s ease;
}
.tile:hover { background: #ececec; }
.tile-icon { display: block; width: 44px; height: 44px; }
.tile-icon :deep(svg) { width: 100%; height: 100%; }
.tile-label { font-size: 1.05rem; font-weight: 500; text-align: center; }
.tile .soon { position: absolute; top: 10px; right: 12px; }

.cols {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px 24px;
  padding: 80px 12px 64px;
}
.col h4 {
  margin-bottom: 28px;
  font-size: 1rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 22px; }
.col a {
  color: #222;
  font-size: 1rem;
  text-decoration: none;
  text-underline-offset: 3px;
}
.col a:hover { text-decoration: underline; }

.col-side h5 { font-size: 1rem; font-weight: 700; margin-bottom: 12px; }
.col-side h5.mt { margin-top: 48px; }
.col-side p { color: #333; font-size: 0.98rem; line-height: 1.6; margin-bottom: 22px; }
.btn-outline {
  display: block;
  padding: 18px 16px;
  border: 1px solid #111;
  color: #111;
  font-size: 1.05rem;
  font-weight: 700;
  text-align: center;
  text-transform: uppercase !important;
  text-decoration: none !important;
  transition: background 0.25s ease, color 0.25s ease;
}
.btn-outline:hover { background: #111; color: #fff; }

/* Pas encore disponible */
.is-soon { opacity: 0.55; cursor: default; }
.tile.is-soon { opacity: 1; }
.tile.is-soon .tile-icon, .tile.is-soon .tile-label { opacity: 0.8; }
.is-soon:hover { text-decoration: none !important; }
.btn-outline.is-soon:hover { background: transparent; color: #111; }
.soon {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 6px;
  border-radius: 3px;
  background: #eee;
  color: #777;
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase !important;
  letter-spacing: 0.08em !important;
  vertical-align: middle;
}

.bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 32px 12px 0;
  border-top: 1px solid #ddd;
}
.brand { display: block; width: 84px; height: 84px; }
.brand img { display: block; width: 100%; height: 100%; object-fit: contain; }
.bottom p { color: #777; font-size: 0.9rem; }

/* Tablette : tuiles et colonnes sur la même grille 2 × 2 */
@media (max-width: 1024px) {
  .tiles { grid-template-columns: repeat(2, 1fr); }
  .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .site-footer { padding: 0 16px 28px; }
  .tiles { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .tile { min-height: 110px; padding: 20px 8px; }
  .tile-icon { width: 36px; height: 36px; }
  .tile-label { font-size: 0.9rem; }
  /* Mobile : colonnes en 2 × 2, alignées sur les tuiles
     (Informations légales | À propos / Boutique | Commandes + Contact) */
  .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); padding: 40px 4px 36px; gap: 36px 20px; }
  .col { min-width: 0; }
  .col h4 { font-size: 0.8rem; letter-spacing: 1.5px; }
  .col ul { gap: 14px; }
  .col ul a { font-size: 0.9rem; flex-wrap: wrap; }
  .col-side h5 { font-size: 0.85rem; }
  .col-side p { font-size: 0.8rem; line-height: 1.5; }
  .col-side .btn-outline { padding: 13px 8px; font-size: 0.75rem; }
  .bottom { flex-direction: column; align-items: flex-start; padding: 24px 4px 0; }
  .brand { width: 70px; height: 70px; }
}
</style>
