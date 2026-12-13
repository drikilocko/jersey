<template>
  <header :class="{ 'menu-open': menuOpen }">
    <div class="header-left">
      <!-- Burger (mobile) -->
      <button
        type="button"
        class="burger"
        :aria-expanded="menuOpen"
        :aria-label="menuOpen ? (lang === 'fr' ? 'Fermer le menu' : 'Close menu') : 'Menu'"
        @click="menuOpen = !menuOpen"
      >
        <span /><span />
      </button>
      <nav class="nav-left">
        <ul>
          <li v-for="l in links" :key="l.href">
            <a :href="l.href" :id="l.key" @click.prevent="go(l.href)">{{ t(l.key) }}</a>
          </li>
        </ul>
      </nav>
    </div>

    <NuxtLink to="/" class="logo logo--img" aria-label="SEA Foundation" @click="menuOpen = false">
      <!-- logo blanc sur l'image, logo à texte foncé sur les sections blanches -->
      <img class="logo__dark-bg" src="/assets/brand/logo-sea-couleur.webp" alt="SEA Foundation" width="560" height="560" fetchpriority="high">
      <img class="logo__light-bg" src="/assets/brand/logo-sea-couleur-light.webp" alt="" aria-hidden="true" width="560" height="560">
    </NuxtLink>

    <div class="header-right">
      <div class="header-actions">
        <button type="button" class="lang-btn" @click="toggle">{{ lang === 'en' ? 'FR' : 'EN' }}</button>
        <!-- Panier : on passe directement au paiement (plus de panneau latéral) -->
        <button
          type="button"
          class="cart-btn"
          :class="{ bump }"
          :aria-label="`${t('nav-cart')} (${cart.count.value})`"
          @click="openCart"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M6 7h12l-1 13H7L6 7Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M9 7V6a3 3 0 0 1 6 0v1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <span v-if="cart.count.value" class="cart-badge">{{ cart.count.value }}</span>
        </button>
      </div>
    </div>
  </header>

  <!-- Menu plein écran (mobile) : hors du <header>, qui se transforme quand il se cache -->
  <div class="mmenu" :class="{ open: menuOpen }" :aria-hidden="!menuOpen" @click.self="menuOpen = false">
    <ul>
      <li v-for="(l, i) in links" :key="l.href" :style="{ '--i': i }">
        <a :href="l.href" :tabindex="menuOpen ? 0 : -1" @click.prevent="go(l.href)">{{ t(l.key) }}</a>
      </li>
    </ul>
    <div class="mmenu__foot" :style="{ '--i': links.length }">
      <button type="button" class="lang-btn" :tabindex="menuOpen ? 0 : -1" @click="toggle">
        {{ lang === 'en' ? 'Français' : 'English' }}
      </button>
      <button type="button" class="mmenu__cart" :tabindex="menuOpen ? 0 : -1" @click="openCart">
        {{ t('nav-cart') }} ({{ cart.count.value }})
      </button>
    </div>
  </div>
</template>

<script setup>
const { lang, t, toggle } = useLang()
const { scrollToId, lock, unlock } = useScroll()
const cart = useCart()

const menuOpen = ref(false)
const bump = ref(false)

const links = [
  { href: '#section1', key: 'nav-home' },
  { href: '#section2', key: 'nav-about' },
  { href: '#section3', key: 'nav-shop' },
  { href: '#section4', key: 'nav-custom' },
  { href: '#section5', key: 'nav-gallery' },
]

const route = useRoute()

function go(hash) {
  menuOpen.value = false
  // depuis le checkout : retour à l'accueil, à la bonne section
  if (route.path !== '/') return navigateTo('/' + hash)
  // laisse le menu se refermer avant de défiler
  setTimeout(() => scrollToId(hash), 60)
}

// Panier : directement au checkout (étape 1 = le panier) ; vide → vers les maillots
function openCart() {
  menuOpen.value = false
  cart.load()
  if (route.path === '/checkout') return window.scrollTo({ top: 0, behavior: 'smooth' })
  if (cart.count.value) cart.checkout()
  else go('#section3')
}

// petit rebond du badge quand on ajoute un article
watch(() => cart.count.value, (n, o) => {
  if (n > (o || 0)) {
    bump.value = false
    requestAnimationFrame(() => { bump.value = true })
    setTimeout(() => { bump.value = false }, 600)
  }
})

watch(menuOpen, v => {
  document.documentElement.classList.toggle('menu-lock', v)
  v ? lock() : unlock()
})

const onKey = e => { if (e.key === 'Escape') menuOpen.value = false }
onMounted(() => {
  cart.load()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.documentElement.classList.remove('menu-lock')
})
</script>

<style scoped>
.header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.lang-btn {
  border: 1px solid rgba(255, 255, 255, 0.55);
  color: #fff;
  background: transparent;
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  padding: 0.45rem 0.8rem;
  border-radius: 4px;
  cursor: pointer;
  line-height: 1;
  transition: color 0.4s ease, border-color 0.4s ease, background 0.3s ease;
}
.lang-btn:hover { background: rgba(255, 255, 255, 0.12); }

.cart-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  background: transparent;
  color: #fff;
  cursor: pointer;
  transition: color 0.4s ease, transform 0.3s ease;
}
.cart-btn:hover { color: var(--primary-yellow); }
.cart-badge {
  position: absolute;
  top: 2px;
  right: 0;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 9px;
  background: var(--primary-yellow);
  color: #000;
  font-family: var(--font-display);
  font-size: 0.65rem;
  font-weight: 700;
  line-height: 17px;
  text-align: center;
}
.cart-btn.bump .cart-badge { animation: badge-bump 0.6s cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes badge-bump {
  0% { transform: scale(1); }
  35% { transform: scale(1.45); }
  100% { transform: scale(1); }
}

/* Logo SEA Foundation */
.logo--img {
  position: relative;
  display: block;
  width: 64px;
  height: 64px;
  margin: -12px 0;
  flex: 0 0 auto;
}
.logo--img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: opacity 0.4s ease;
}
.logo__dark-bg { filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.45)); }
.logo__light-bg { opacity: 0; }
header.header-light .logo__dark-bg { opacity: 0; }
header.header-light .logo__light-bg { opacity: 1; }
header.menu-open .logo__dark-bg { opacity: 1 !important; }
header.menu-open .logo__light-bg { opacity: 0 !important; }

/* Burger */
.burger {
  display: none;
  position: relative;
  width: 40px;
  height: 40px;
  border: 0;
  background: transparent;
  color: #fff;
  cursor: pointer;
  transition: color 0.4s ease;
}
.burger span {
  position: absolute;
  left: 9px;
  right: 9px;
  height: 1.6px;
  background: currentColor;
  transition: transform 0.45s cubic-bezier(0.76, 0, 0.24, 1), top 0.45s cubic-bezier(0.76, 0, 0.24, 1);
}
.burger span:nth-child(1) { top: 15px; }
.burger span:nth-child(2) { top: 24px; }
header.menu-open .burger span:nth-child(1) { top: 19.5px; transform: rotate(45deg); }
header.menu-open .burger span:nth-child(2) { top: 19.5px; transform: rotate(-45deg); }

/* Couleurs sur fond blanc */
header.header-light .lang-btn { color: #111; border-color: #111; }
header.header-light .lang-btn:hover { background: rgba(0, 0, 0, 0.06); }
header.header-light .cart-btn,
header.header-light .burger { color: #111; }
header.header-light .cart-btn:hover { color: #c9a200; }
/* menu ouvert : header lisible sur le voile noir */
header.menu-open .burger,
header.menu-open .cart-btn,
header.menu-open .logo { color: #fff !important; }
header.menu-open .logo span { color: var(--primary-yellow) !important; }

/* Menu plein écran */
.mmenu {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 6rem 1.75rem 2.5rem;
  background: rgba(8, 8, 8, 0.97);
  clip-path: circle(0% at 2.75rem 2.75rem);
  visibility: hidden;
  transition: clip-path 0.7s cubic-bezier(0.76, 0, 0.24, 1), visibility 0s linear 0.7s;
}
.mmenu.open {
  clip-path: circle(150% at 2.75rem 2.75rem);
  visibility: visible;
  transition: clip-path 0.8s cubic-bezier(0.76, 0, 0.24, 1), visibility 0s;
}
.mmenu ul { list-style: none; }
.mmenu li,
.mmenu__foot {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.4s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
.mmenu.open li,
.mmenu.open .mmenu__foot {
  opacity: 1;
  transform: none;
  transition-delay: calc(0.25s + var(--i) * 0.06s);
}
.mmenu li a {
  display: block;
  padding: 0.55rem 0;
  color: #fff;
  text-decoration: none;
  font-family: var(--font-display);
  font-size: clamp(2rem, 9vw, 2.8rem);
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.mmenu li a:active { color: var(--primary-yellow); }
.mmenu__foot {
  display: flex;
  gap: 12px;
  margin-top: 2.25rem;
}
.mmenu__foot .lang-btn { color: #fff; border-color: rgba(255, 255, 255, 0.55); }
.mmenu__cart {
  flex: 1;
  border: 0;
  border-radius: 4px;
  background: var(--primary-yellow);
  color: #000;
  font-family: var(--font-display);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  cursor: pointer;
}

@media (max-width: 768px) {
  header { padding: 14px 16px; }
  .burger { display: block; margin-left: -8px; }
  .nav-left { display: none; }
  .logo--img { width: 52px; height: 52px; margin: -8px 0; }
  .header-actions { gap: 4px; }
  .lang-btn { padding: 0.4rem 0.6rem; font-size: 0.66rem; }
  .cart-btn { margin-right: -8px; }
}
@media (min-width: 769px) {
  .mmenu { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .mmenu, .mmenu li, .mmenu__foot { transition: none; }
}
</style>
