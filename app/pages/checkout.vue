<template>
  <div class="co">
    <SiteHeader />

    <main class="co__inner">
      <div class="co__head">
        <h1 class="co__title">{{ T.title }}</h1>

        <!-- Étapes -->
        <ol v-if="step < 4" class="co__steps" :style="{ '--p': (step - 1) / 2 }">
          <li
            v-for="(s, i) in T.steps"
            :key="s"
            :class="{ active: step === i + 1, done: step > i + 1 }"
          >
            <button type="button" :disabled="i + 1 > maxStep" @click="goStep(i + 1)">
              <span class="co__dot">
                <svg v-if="step > i + 1" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
                <template v-else>{{ i + 1 }}</template>
              </span>
              <span class="co__label">{{ s }}</span>
            </button>
          </li>
        </ol>
      </div>

      <!-- Commande confirmée -->
      <section v-if="step === 4" class="co__done">
        <div class="co__check">
          <svg viewBox="0 0 52 52" width="64" height="64" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="2" /><path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </div>
        <h2>{{ T.doneTitle }}</h2>
        <p>{{ T.doneText(form.firstName, orderId) }}</p>
        <NuxtLink to="/" class="co__btn co__btn--dark">{{ T.backHome }}</NuxtLink>
      </section>

      <div v-else class="co__grid">
        <!-- Contenu de l'étape -->
        <div class="co__panel">
          <Transition :name="dir > 0 ? 'step-next' : 'step-prev'" mode="out-in">
            <!-- 1 · Panier -->
            <section v-if="step === 1" key="s1" class="co__step">
              <h2 class="co__h2">{{ T.cartTitle }}</h2>

              <div v-if="!cart.items.value.length" class="co__empty">
                <p>{{ T.empty }}</p>
                <NuxtLink to="/#section3" class="co__btn co__btn--dark">{{ T.toShop }}</NuxtLink>
              </div>

              <TransitionGroup v-else tag="ul" name="row" class="co__items">
                <li v-for="item in cart.items.value" :key="item.name" class="co__item">
                  <span class="co__swatch" :class="swatch(item.name)" aria-hidden="true" />
                  <div class="co__info">
                    <p class="co__name">{{ label(item.name).title }}</p>
                    <p class="co__meta">{{ label(item.name).meta }}</p>
                    <p class="co__unit">{{ fmt(item.price) }} / {{ T.unit }}</p>
                  </div>
                  <div class="co__qty" role="group" :aria-label="T.qty">
                    <button type="button" :aria-label="T.less" @click="cart.setQty(item.name, item.quantity - 1)">−</button>
                    <span>{{ item.quantity }}</span>
                    <button type="button" :aria-label="T.more" :disabled="item.quantity >= 20" @click="cart.setQty(item.name, item.quantity + 1)">+</button>
                  </div>
                  <p class="co__line">{{ fmt(item.price * item.quantity) }}</p>
                  <button type="button" class="co__remove" :aria-label="T.remove" @click="cart.remove(item.name)">
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
                  </button>
                </li>
              </TransitionGroup>

              <div class="co__nav">
                <NuxtLink to="/#section3" class="co__link">← {{ T.continue }}</NuxtLink>
                <button type="button" class="co__btn co__btn--dark" :disabled="!cart.items.value.length" @click="next">
                  {{ T.toDelivery }}
                </button>
              </div>
            </section>

            <!-- 2 · Livraison -->
            <section v-else-if="step === 2" key="s2" class="co__step">
              <h2 class="co__h2">{{ T.contact }}</h2>
              <div class="co__row">
                <label class="co__field" :class="{ err: errors.firstName }">
                  <span>{{ T.firstName }}</span>
                  <input v-model.trim="form.firstName" type="text" autocomplete="given-name">
                  <em v-if="errors.firstName">{{ T.required }}</em>
                </label>
                <label class="co__field">
                  <span>{{ T.lastName }}</span>
                  <input v-model.trim="form.lastName" type="text" autocomplete="family-name">
                </label>
              </div>
              <div class="co__row">
                <label class="co__field" :class="{ err: errors.email }">
                  <span>Email</span>
                  <input v-model.trim="form.email" type="email" autocomplete="email" inputmode="email">
                  <em v-if="errors.email">{{ T.badEmail }}</em>
                </label>
                <label class="co__field" :class="{ err: errors.phone }">
                  <span>{{ T.phone }}</span>
                  <input v-model.trim="form.phone" type="tel" autocomplete="tel" placeholder="+228 90 00 00 00">
                  <em v-if="errors.phone">{{ T.required }}</em>
                </label>
              </div>

              <h2 class="co__h2 co__h2--gap">{{ T.address }}</h2>
              <div class="co__map">
                <div ref="mapEl" class="co__mapbox" data-lenis-prevent />
                <p class="co__hint">{{ locating ? T.locating : T.mapHint }}</p>
              </div>
              <label class="co__field" :class="{ err: errors.address }">
                <span>{{ T.street }}</span>
                <input v-model.trim="form.address" type="text" autocomplete="street-address">
                <em v-if="errors.address">{{ T.required }}</em>
              </label>
              <div class="co__row">
                <label class="co__field" :class="{ err: errors.city }">
                  <span>{{ T.city }}</span>
                  <input v-model.trim="form.city" type="text" autocomplete="address-level2">
                  <em v-if="errors.city">{{ T.required }}</em>
                </label>
                <label class="co__field" :class="{ err: errors.country }">
                  <span>{{ T.country }}</span>
                  <input v-model.trim="form.country" type="text" autocomplete="country-name">
                  <em v-if="errors.country">{{ T.required }}</em>
                </label>
              </div>

              <div class="co__nav">
                <button type="button" class="co__link" @click="goStep(1)">← {{ T.steps[0] }}</button>
                <button type="button" class="co__btn co__btn--dark" @click="next">{{ T.toPayment }}</button>
              </div>
            </section>

            <!-- 3 · Paiement -->
            <section v-else key="s3" class="co__step">
              <h2 class="co__h2">{{ T.payTitle }}</h2>
              <div class="co__pays" role="radiogroup">
                <label v-for="m in methods" :key="m.id" class="co__pay" :class="{ on: form.payment === m.id }">
                  <input v-model="form.payment" type="radio" name="payment" :value="m.id">
                  <span class="co__payicon" v-html="m.icon" />
                  <span class="co__payname">{{ m.label }}</span>
                </label>
              </div>

              <div class="co__recap">
                <div>
                  <p class="co__recap-k">{{ T.deliverTo }}</p>
                  <p class="co__recap-v">{{ form.firstName }} {{ form.lastName }}</p>
                  <p class="co__recap-v">{{ form.address }}, {{ form.city }}, {{ form.country }}</p>
                  <p class="co__recap-v co__recap-dim">{{ form.email }} · {{ form.phone }}</p>
                </div>
                <button type="button" class="co__link" @click="goStep(2)">{{ T.edit }}</button>
              </div>

              <div class="co__nav">
                <button type="button" class="co__link" @click="goStep(2)">← {{ T.steps[1] }}</button>
                <button type="button" class="co__btn co__btn--yellow" :disabled="placing" @click="placeOrder">
                  {{ placing ? T.processing : T.place(fmt(cart.total.value)) }}
                </button>
              </div>
            </section>
          </Transition>
        </div>

        <!-- Récapitulatif (toujours visible) -->
        <aside class="co__summary">
          <h2 class="co__h2">{{ T.summary }}</h2>
          <ul class="co__sumlist">
            <li v-for="item in cart.items.value" :key="item.name">
              <span>{{ label(item.name).title }} <small>× {{ item.quantity }}</small><br><small>{{ label(item.name).meta }}</small></span>
              <span>{{ fmt(item.price * item.quantity) }}</span>
            </li>
          </ul>
          <div class="co__totals">
            <p><span>{{ T.subtotal }}</span><span>{{ fmt(cart.total.value) }}</span></p>
            <p><span>{{ T.shipping }}</span><span>{{ T.free }}</span></p>
            <p class="co__grand"><span>Total</span><span>{{ fmt(cart.total.value) }}</span></p>
          </div>
          <p class="co__secure">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
            {{ T.secure }}
          </p>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
useSeoMeta({ title: 'Checkout · SEA Foundation', robots: 'noindex' })

const cart = useCart()
const { lang } = useLang()

const step = ref(1)
const maxStep = ref(1)
const dir = ref(1)
const placing = ref(false)
const orderId = ref('')
const locating = ref(false)

const FORM_KEY = 'sea_checkout_form'
const form = reactive({
  firstName: '', lastName: '', email: '', phone: '',
  address: '', city: '', country: '', lat: null, lng: null,
  payment: 'mobile',
})
const errors = reactive({})

const TXT = {
  en: {
    title: 'CHECKOUT',
    steps: ['Cart', 'Delivery', 'Payment'],
    cartTitle: 'Your cart', empty: 'Your cart is empty.', toShop: 'Discover the jerseys',
    unit: 'unit', qty: 'Quantity', less: 'Decrease', more: 'Increase', remove: 'Remove',
    continue: 'Continue shopping', toDelivery: 'Continue to delivery',
    contact: 'Contact', firstName: 'First name', lastName: 'Last name', phone: 'Phone',
    required: 'Required', badEmail: 'Invalid email',
    address: 'Delivery address', mapHint: 'Tap the map to place your delivery point, or type your address below.',
    locating: 'Finding the address…', street: 'Address', city: 'City', country: 'Country',
    toPayment: 'Continue to payment',
    payTitle: 'Payment method', deliverTo: 'Deliver to', edit: 'Edit',
    processing: 'Processing…', place: t => `Place order · ${t}`,
    summary: 'Order summary', subtotal: 'Subtotal', shipping: 'Shipping', free: 'Free',
    secure: 'Secure checkout',
    doneTitle: 'Thank you!', backHome: 'Back to home',
    doneText: (n, id) => `${n ? n + ', your' : 'Your'} order ${id} is confirmed. Your signed jersey is on its way to Adebayor's hands, then to you.`,
  },
  fr: {
    title: 'CHECKOUT',
    steps: ['Panier', 'Livraison', 'Paiement'],
    cartTitle: 'Votre panier', empty: 'Votre panier est vide.', toShop: 'Découvrir les maillots',
    unit: 'unité', qty: 'Quantité', less: 'Diminuer', more: 'Augmenter', remove: 'Retirer',
    continue: 'Continuer mes achats', toDelivery: 'Continuer vers la livraison',
    contact: 'Contact', firstName: 'Prénom', lastName: 'Nom', phone: 'Téléphone',
    required: 'Obligatoire', badEmail: 'Email invalide',
    address: 'Adresse de livraison', mapHint: "Touchez la carte pour placer le point de livraison, ou saisissez l'adresse ci-dessous.",
    locating: "Recherche de l'adresse…", street: 'Adresse', city: 'Ville', country: 'Pays',
    toPayment: 'Continuer vers le paiement',
    payTitle: 'Moyen de paiement', deliverTo: 'Livrer à', edit: 'Modifier',
    processing: 'Traitement…', place: t => `Commander · ${t}`,
    summary: 'Récapitulatif', subtotal: 'Sous-total', shipping: 'Livraison', free: 'Offerte',
    secure: 'Paiement sécurisé',
    doneTitle: 'Merci !', backHome: "Retour à l'accueil",
    doneText: (n, id) => `${n ? n + ', votre' : 'Votre'} commande ${id} est confirmée. Votre maillot passe entre les mains d'Adebayor, puis part vers vous.`,
  },
}
const T = computed(() => TXT[lang.value] || TXT.en)

const ICONS = {
  mobile: '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="7" y="2.5" width="10" height="19" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  card: '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="2.5" y="5" width="19" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 9.5h19M6 15h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  paypal: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 20l1.2-7h4.3c3.2 0 5.3-1.8 5.8-4.6.4-2.6-1.4-4.4-4.4-4.4H9.6L7 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
}
const methods = computed(() => [
  { id: 'mobile', label: 'Mobile Money', icon: ICONS.mobile },
  { id: 'card', label: lang.value === 'fr' ? 'Carte' : 'Card', icon: ICONS.card },
  { id: 'paypal', label: 'PayPal', icon: ICONS.paypal },
])

const fmt = n => `${Number(n).toLocaleString('en-US')} USD`

// "Togo Jersey — Green Edition - Classic - XL" → titre + détails
function label(name) {
  const parts = name.split(' - ')
  return { title: parts[0], meta: parts.slice(1).join(' · ') }
}
const swatch = name => (/yellow|jaune/i.test(name) ? 'is-yellow' : 'is-green')

// ---- Navigation entre étapes ----
function validate(s) {
  for (const k of Object.keys(errors)) delete errors[k]
  if (s === 1) return cart.items.value.length > 0
  if (s === 2) {
    for (const k of ['firstName', 'phone', 'address', 'city', 'country']) if (!form[k]) errors[k] = true
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = true
    return !Object.keys(errors).length
  }
  return true
}

function goStep(n) {
  if (n === step.value || n > maxStep.value) return
  dir.value = n > step.value ? 1 : -1
  step.value = n
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function next() {
  if (!validate(step.value)) {
    nextTick(() => document.querySelector('.co__field.err input')?.focus())
    return
  }
  maxStep.value = Math.max(maxStep.value, step.value + 1)
  goStep(step.value + 1)
}

function placeOrder() {
  if (!validate(2)) return goStep(2)
  placing.value = true
  setTimeout(() => {
    orderId.value = 'SEA-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    cart.clear()
    sessionStorage.removeItem(FORM_KEY)
    placing.value = false
    dir.value = 1
    step.value = 4
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, 1400)
}

// ---- Carte (Leaflet, chargé seulement à l'étape 2) ----
const mapEl = ref(null)
let map = null
let marker = null

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L)
  return new Promise((resolve, reject) => {
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
    document.head.appendChild(css)
    const js = document.createElement('script')
    js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    js.onload = () => resolve(window.L)
    js.onerror = reject
    document.head.appendChild(js)
  })
}

async function initMap() {
  if (!mapEl.value) return
  let L
  try { L = await loadLeaflet() } catch { return }
  if (!mapEl.value) return
  map?.remove()
  const start = form.lat != null ? [form.lat, form.lng] : [6.1725, 1.2314] // Lomé
  map = L.map(mapEl.value, { scrollWheelZoom: false }).setView(start, 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
  }).addTo(map)
  const icon = L.divIcon({ className: 'co__pin', iconSize: [22, 22], iconAnchor: [11, 11] })
  if (form.lat != null) marker = L.marker(start, { icon }).addTo(map)
  map.on('click', async e => {
    const { lat, lng } = e.latlng
    form.lat = lat; form.lng = lng
    if (marker) marker.setLatLng(e.latlng)
    else marker = L.marker(e.latlng, { icon }).addTo(map)
    locating.value = true
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=${lang.value}`)
      const a = (await res.json()).address || {}
      form.address = [a.road || a.street || '', a.house_number].filter(Boolean).join(' ').trim() || `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      form.city = a.city || a.town || a.village || a.county || form.city
      form.country = a.country || form.country
    } catch {
      form.address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    }
    locating.value = false
  })
}

// la carte se crée une fois l'étape 2 affichée (après la transition)
watch(step, s => {
  if (s === 2) setTimeout(initMap, 500)
  else { map?.remove(); map = null; marker = null }
})

// une erreur disparaît dès que le champ est rempli
watch(form, () => {
  for (const k of Object.keys(errors)) {
    if (k === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) : form[k]) delete errors[k]
  }
}, { deep: true })

// ---- Persistance du formulaire pendant la session ----
watch(form, v => sessionStorage.setItem(FORM_KEY, JSON.stringify(v)), { deep: true })

onMounted(() => {
  cart.load()
  try { Object.assign(form, JSON.parse(sessionStorage.getItem(FORM_KEY) || '{}')) } catch {}
  // en-tête foncé sur la page blanche
  document.querySelector('header')?.classList.add('header-light')
  window.scrollTo(0, 0)
})
onBeforeUnmount(() => { map?.remove() })
</script>

<style scoped>
.co {
  min-height: 100vh;
  background: #fff;
  color: #111;
}
.co__inner {
  max-width: 1160px;
  margin: 0 auto;
  padding: clamp(7rem, 14vh, 9rem) 1.5rem 5rem;
}
.co__head { text-align: center; margin-bottom: clamp(2.5rem, 6vh, 3.5rem); }
.co__title {
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 5vw, 3.4rem);
  font-weight: 700;
  letter-spacing: 0.18em;
  margin: 0 0 1.75rem;
}

/* Étapes */
.co__steps {
  --p: 0;
  position: relative;
  display: flex;
  justify-content: space-between;
  max-width: 520px;
  margin: 0 auto;
  padding: 0;
  list-style: none;
}
.co__steps::before,
.co__steps::after {
  content: '';
  position: absolute;
  top: 15px;
  left: 16px;
  right: 16px;
  height: 2px;
  background: #e6e6e6;
}
.co__steps::after {
  right: auto;
  width: calc((100% - 32px) * var(--p));
  background: #111;
  transition: width 0.6s cubic-bezier(0.65, 0, 0.35, 1);
}
.co__steps li { position: relative; z-index: 1; }
.co__steps button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border: 0;
  background: none;
  padding: 0;
  color: #999;
  cursor: pointer;
  font-family: var(--font-display);
}
.co__steps button:disabled { cursor: default; }
.co__dot {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #e6e6e6;
  background: #fff;
  font-size: 0.8rem;
  font-weight: 700;
  transition: all 0.4s ease;
}
.co__label { font-size: 0.72rem; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; }
.co__steps li.active button,
.co__steps li.done button { color: #111; }
.co__steps li.active .co__dot { border-color: #111; background: #111; color: #fff; transform: scale(1.08); }
.co__steps li.done .co__dot { border-color: #111; background: #f5c400; color: #111; }

/* Grille */
.co__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: clamp(1.5rem, 4vw, 3.5rem);
  align-items: start;
}
.co__panel { min-width: 0; }
.co__h2 {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  margin: 0 0 1.25rem;
}
.co__h2--gap { margin-top: 2.25rem; }

/* Panier */
.co__items { list-style: none; padding: 0; margin: 0; border-top: 1px solid #eee; }
.co__item {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) auto auto 32px;
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid #eee;
}
.co__swatch {
  width: 52px;
  height: 64px;
  border-radius: 4px;
  background: linear-gradient(160deg, #0f8a55, #045c38);
}
.co__swatch.is-yellow { background: linear-gradient(160deg, #ffd21f, #d9a900); }
.co__name { font-family: var(--font-display); font-weight: 700; font-size: 0.95rem; margin: 0; }
.co__meta { font-size: 0.78rem; color: #666; margin: 3px 0 0; letter-spacing: 1px; text-transform: uppercase; }
.co__unit { font-size: 0.75rem; color: #999; margin: 4px 0 0; }
.co__qty {
  display: inline-flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.co__qty button {
  width: 34px;
  height: 34px;
  border: 0;
  background: none;
  font-size: 1.05rem;
  cursor: pointer;
  color: #111;
}
.co__qty button:disabled { color: #ccc; cursor: default; }
.co__qty span { min-width: 26px; text-align: center; font-family: var(--font-display); font-weight: 700; }
.co__line { font-family: var(--font-display); font-weight: 700; margin: 0; min-width: 86px; text-align: right; }
.co__remove {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: #999;
  cursor: pointer;
  transition: background 0.25s, color 0.25s;
}
.co__remove:hover { background: #f3f3f3; color: #d21034; }
.co__empty { padding: 2.5rem 0; text-align: center; color: #666; }
.co__empty p { margin: 0 0 1.25rem; }

.row-leave-active { transition: opacity 0.3s ease, transform 0.35s ease; }
.row-leave-to { opacity: 0; transform: translateX(24px); }
.row-move { transition: transform 0.35s ease; }

/* Formulaire */
.co__row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.co__field { display: block; margin-bottom: 14px; }
.co__field span {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #666;
  margin-bottom: 6px;
}
.co__field input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fafafa;
  color: #111;
  font: inherit;
  font-size: 16px; /* évite le zoom auto sur iPhone */
  text-transform: none;
  letter-spacing: normal;
  transition: border-color 0.25s, background 0.25s;
}
.co__field input:focus { outline: none; border-color: #111; background: #fff; }
.co__field.err input { border-color: #d21034; background: #fff6f7; }
.co__field em { display: block; margin-top: 5px; font-style: normal; font-size: 0.72rem; color: #d21034; }
.co__map { margin-bottom: 16px; }
.co__mapbox {
  height: 260px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #ddd;
  background: #f1f1f1;
  z-index: 0;
}
.co__hint { font-size: 0.75rem; color: #888; margin: 8px 0 0; }
:deep(.co__pin) {
  border-radius: 50%;
  background: #f5c400;
  border: 3px solid #111;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Paiement */
.co__pays { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.co__pay {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
}
.co__pay input { position: absolute; opacity: 0; pointer-events: none; }
.co__pay:hover { border-color: #999; }
.co__pay.on { border-color: #111; box-shadow: inset 0 0 0 1px #111; }
.co__pay.on .co__payicon { color: #111; background: #f5c400; }
.co__pay:has(input:focus-visible) { outline: 2px solid #111; outline-offset: 2px; }
.co__payicon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #f3f3f3;
  color: #555;
  transition: all 0.25s;
}
.co__payname { font-family: var(--font-display); font-size: 0.78rem; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; }
.co__recap {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-top: 1.75rem;
  padding: 18px;
  border-radius: 6px;
  background: #f7f7f7;
}
.co__recap-k { font-size: 0.7rem; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #666; margin: 0 0 6px; }
.co__recap-v { margin: 0 0 2px; font-size: 0.92rem; }
.co__recap-dim { color: #777; font-size: 0.82rem; }

/* Boutons */
.co__nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 2rem;
}
.co__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 0 28px;
  border: 0;
  border-radius: 4px;
  font-family: var(--font-display);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.25s ease, background 0.25s ease, opacity 0.25s;
}
.co__btn:hover:not(:disabled) { transform: translateY(-2px); }
.co__btn:disabled { opacity: 0.4; cursor: default; }
.co__btn--dark { background: #111; color: #fff; }
.co__btn--yellow { background: #f5c400; color: #111; }
.co__link {
  border: 0;
  background: none;
  padding: 0;
  color: #555;
  font: inherit;
  font-size: 0.82rem;
  text-decoration: none;
  cursor: pointer;
  border-bottom: 1px solid transparent;
  transition: color 0.25s, border-color 0.25s;
}
.co__link:hover { color: #111; border-color: #111; }

/* Récapitulatif */
.co__summary {
  position: sticky;
  top: 6.5rem;
  padding: 24px;
  border: 1px solid #eee;
  border-radius: 8px;
  background: #fcfcfc;
}
.co__sumlist { list-style: none; margin: 0; padding: 0; }
.co__sumlist li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  font-size: 0.85rem;
  border-bottom: 1px dashed #e6e6e6;
}
.co__sumlist small { color: #888; font-size: 0.72rem; }
.co__totals p { display: flex; justify-content: space-between; margin: 12px 0 0; font-size: 0.85rem; color: #555; }
.co__grand {
  padding-top: 14px;
  border-top: 1px solid #ddd;
  color: #111 !important;
  font-family: var(--font-display);
  font-size: 1.1rem !important;
  font-weight: 700;
}
.co__secure {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 18px 0 0;
  font-size: 0.7rem;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #888;
}

/* Confirmation */
.co__done { max-width: 520px; margin: 0 auto; text-align: center; }
.co__check { color: #0a7a4f; margin-bottom: 1rem; }
.co__check path { stroke-dasharray: 40; stroke-dashoffset: 40; animation: draw 0.6s 0.2s ease forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
.co__done h2 { font-family: var(--font-display); font-size: 2rem; letter-spacing: 4px; margin: 0 0 0.75rem; }
.co__done p { color: #555; line-height: 1.7; margin: 0 0 2rem; }

/* Transitions entre étapes */
.step-next-enter-active, .step-next-leave-active,
.step-prev-enter-active, .step-prev-leave-active {
  transition: opacity 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.step-next-enter-from { opacity: 0; transform: translateX(40px); }
.step-next-leave-to { opacity: 0; transform: translateX(-40px); }
.step-prev-enter-from { opacity: 0; transform: translateX(-40px); }
.step-prev-leave-to { opacity: 0; transform: translateX(40px); }

@media (max-width: 900px) {
  .co__grid { grid-template-columns: 1fr; }
  .co__summary { position: static; }
}
@media (max-width: 600px) {
  .co__inner { padding: 6.5rem 1.1rem 3.5rem; }
  .co__row { grid-template-columns: 1fr; gap: 0; }
  .co__item {
    grid-template-columns: 44px minmax(0, 1fr) 32px;
    grid-template-areas: 'sw info rm' 'sw qty line';
    row-gap: 10px;
    gap: 10px 12px;
  }
  .co__swatch { grid-area: sw; width: 44px; height: 56px; align-self: start; }
  .co__info { grid-area: info; }
  .co__remove { grid-area: rm; align-self: start; }
  .co__qty { grid-area: qty; justify-self: start; }
  .co__line { grid-area: line; min-width: 0; }
  .co__pays { grid-template-columns: 1fr; }
  .co__pay { flex-direction: row; justify-content: flex-start; padding: 14px; }
  .co__nav { flex-direction: column-reverse; align-items: stretch; }
  .co__nav .co__btn { width: 100%; }
  .co__nav .co__link { align-self: center; }
  .co__mapbox { height: 220px; }
  .co__label { font-size: 0.62rem; letter-spacing: 1.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .step-next-enter-active, .step-next-leave-active,
  .step-prev-enter-active, .step-prev-leave-active { transition: none; }
}
</style>
