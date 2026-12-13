<template>
  <!-- Pop-up produit : le maillot quitte le carrousel et s'agrandit (FLIP), puis les infos montent une à une.
       À la fermeture, tout repart dans l'ordre inverse et le maillot se repose dans le carrousel. -->
  <Teleport to="body">
    <div
      v-show="phase !== 'closed'"
      class="pstory"
      :data-phase="phase"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pstory-title"
    >
      <div ref="backdrop" class="pstory__backdrop" @click="close" />

      <div ref="scroller" class="pstory__scroller" data-lenis-prevent @click.self="close">
        <div class="pstory__bar rise" style="--i: 0">
          <button type="button" class="pstory__back" @click="close">
            <span aria-hidden="true">←</span> {{ lang === 'fr' ? 'Retour' : 'Back' }}
          </button>
          <span class="pstory__count">{{ String(index + 1).padStart(2, '0') }} / {{ String(PRODUCTS.length).padStart(2, '0') }}</span>
          <button type="button" class="pstory__close" :aria-label="lang === 'fr' ? 'Fermer' : 'Close'" @click="close">×</button>
        </div>

        <div class="pstory__layout">
          <div ref="media" class="pstory__media">
            <canvas ref="canvas" class="pstory__canvas" />
          </div>

          <div class="pstory__body">
            <p class="pstory__tag rise" style="--i: 1">{{ t.tag }}</p>
            <h2 id="pstory-title" class="pstory__title rise" style="--i: 2"><FxText :text="product.name[lang]" effect="swipe" trigger="manual" :delay="570" :play-key="phase === 'opening' || phase === 'open' ? index : -1" /></h2>
            <p class="pstory__desc rise" style="--i: 3; --d: 760ms">{{ t.desc }}</p>

            <div class="pstory__options rise" style="--i: 4; --d: 940ms" role="radiogroup">
              <label v-for="o in OPTIONS" :key="o.value" class="pstory__option" :class="{ 'is-on': option === o.value }">
                <input v-model="option" type="radio" name="pstory-option" :value="o.value">
                <span class="pstory__option-head">
                  <b>{{ o.label }}</b>
                  <span>{{ o.price }} USD</span>
                </span>
                <small>{{ o.desc[lang] }}</small>
              </label>
            </div>

            <div class="pstory__sizes rise" style="--i: 5; --d: 1080ms">
              <div class="pstory__sizes-head">
                <span class="pstory__label">{{ t.size }}</span>
                <span class="pstory__size-pick">{{ size }}</span>
              </div>
              <div class="pstory__size-list" role="radiogroup" :aria-label="t.size">
                <button
                  v-for="s in SIZES"
                  :key="s"
                  type="button"
                  role="radio"
                  class="pstory__size"
                  :class="{ 'is-on': size === s }"
                  :aria-checked="size === s"
                  @click="size = s"
                >{{ s }}</button>
              </div>
            </div>

            <div class="pstory__row rise" style="--i: 6; --d: 1220ms">
              <span class="pstory__label">{{ t.qty }}</span>
              <div class="pstory__qty">
                <button type="button" :aria-label="t.less" @click="qty > 1 && qty--">−</button>
                <span>{{ qty }}</span>
                <button type="button" :aria-label="t.more" @click="qty < 99 && qty++">+</button>
              </div>
            </div>

            <div class="pstory__total rise" style="--i: 7; --d: 1360ms">
              <span class="pstory__label">Total</span>
              <b class="odo" :aria-label="`${totalText} USD`">
                <span
                  v-for="(c, i) in totalChars"
                  :key="totalChars.length - i"
                  class="odo__cell"
                  aria-hidden="true"
                ><span
                  v-if="/\d/.test(c)"
                  class="odo__strip"
                  :style="{ transform: `translateY(${-Number(c) * 10}%)`, transitionDelay: `${(totalChars.length - 1 - i) * 45}ms` }"
                ><span v-for="n in 10" :key="n">{{ n - 1 }}</span></span><template v-else>{{ c }}</template></span>
                <span class="odo__unit" aria-hidden="true">USD</span>
              </b>
            </div>

            <div class="pstory__actions rise" style="--i: 8; --d: 1500ms">
              <button type="button" class="pstory__btn pstory__btn--dark" @click="addToCart()">{{ t.add }}</button>
              <button type="button" class="pstory__btn" @click="addToCart(true)"><FxText :text="t.order" effect="swipe" trigger="hover" /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { jerseyStage } from '~/composables/jerseyStage'
import { createStackedAlphaPlayer } from '~/composables/stackedAlphaPlayer'

const PRODUCTS = [
  { name: { fr: 'Maillot Togo — Édition verte', en: 'Togo Jersey — Green Edition' } },
  { name: { fr: 'Maillot Togo — Édition jaune', en: 'Togo Jersey — Yellow Edition' } },
]
const OPTIONS = [
  { value: 'classic', label: 'Classic', price: 120, desc: { fr: 'Maillot signé + retour par livraison', en: 'Signed item + return shipping' } },
  { value: 'premium', label: 'Premium', price: 150, desc: { fr: 'Maillot signé + livraison + vidéo personnalisée d’Adebayor', en: 'Signed jersey + return shipping + personalized video from Adebayor' } },
]
const TEXT = {
  fr: {
    tag: 'Maillot officiel · Édition signée',
    desc: 'Le maillot des Éperviers, signé à la main. Choisis ta formule, on s’occupe du reste.',
    size: 'Taille',
    qty: 'Quantité', less: 'Moins', more: 'Plus', add: 'Ajouter au panier', order: 'Commander',
  },
  en: {
    tag: 'Official jersey · Signed edition',
    desc: 'The Sparrow Hawks jersey, hand-signed. Pick your option, we handle the rest.',
    size: 'Size',
    qty: 'Quantity', less: 'Less', more: 'More', add: 'Add to cart', order: 'Order now',
  },
}

const { isOpen, slide, close: closeState } = useProductModal()
const cart = useCart()
const { lang } = useLang()
const { $lenis } = useNuxtApp()

const t = computed(() => TEXT[lang.value])
const index = ref(0)
const product = computed(() => PRODUCTS[index.value] || PRODUCTS[0])
const phase = ref('closed') // closed | opening | open | closing
const option = ref('classic')
const qty = ref(1)
const SIZES = ['S', 'M', 'L', 'XL', 'XXL']
const size = ref('M')
const price = computed(() => OPTIONS.find(o => o.value === option.value).price)
// Total en compteur : chaque chiffre roule vers sa nouvelle valeur (unités d'abord)
const totalText = computed(() => (price.value * qty.value).toLocaleString('en-US'))
const totalChars = computed(() => totalText.value.split(''))

const backdrop = useTemplateRef('backdrop')
const media = useTemplateRef('media')
const canvas = useTemplateRef('canvas')
const scroller = useTemplateRef('scroller')

const EASE = 'cubic-bezier(.16,1,.3,1)'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
let player = null
let ownsHistory = false

// FLIP : transformation qui ramène le grand lecteur exactement sur la carte du carrousel
function flipFrom(big, small) {
  const scale = small.width / big.width
  const dx = small.left + small.width / 2 - (big.left + big.width / 2)
  const dy = small.top + small.height / 2 - (big.top + big.height / 2)
  return {
    small: { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
    big: { transform: 'translate(0px, 0px) scale(1)' },
  }
}

async function open(i) {
  if (phase.value !== 'closed') return
  index.value = i
  option.value = 'classic'
  qty.value = 1
  size.value = 'M'
  const engine = jerseyStage.get()

  document.documentElement.classList.add('pstory-open')
  $lenis?.stop()
  phase.value = 'opening'
  await nextTick()
  scroller.value.scrollTop = 0

  if (!player) player = createStackedAlphaPlayer(canvas.value)
  player.setVideo(engine?.getVideo(i) || null)
  player.start()

  if (!(history.state && history.state.pstory)) {
    history.pushState({ ...(history.state || {}), pstory: true }, '')
    ownsHistory = true
  }

  const big = media.value.getBoundingClientRect()
  const small = engine?.getCenterRect()
  if (reduced() || !small) {
    await backdrop.value.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'both' }).finished
    phase.value = 'open'
    return
  }
  const f = flipFrom(big, small)
  engine.hideCenter(true) // le maillot du carrousel « devient » celui du pop-up
  backdrop.value.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 620, easing: 'ease', fill: 'both' })
  media.value.animate([f.small, f.big], { duration: 950, easing: EASE, fill: 'both' }).finished
    .then(() => { if (phase.value === 'opening') phase.value = 'open' })
    .catch(() => {})
}

function close() {
  if (phase.value !== 'open' && phase.value !== 'opening') return
  const engine = jerseyStage.get()
  if (ownsHistory) { ownsHistory = false; history.back() } // retire l'entrée ajoutée à l'ouverture
  phase.value = 'closing'

  const big = media.value.getBoundingClientRect()
  const small = engine?.getCenterRect()
  media.value.getAnimations().forEach(a => a.cancel())
  backdrop.value.getAnimations().forEach(a => a.cancel())

  if (reduced() || !small) {
    backdrop.value.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'both' }).finished.then(finish).catch(finish)
    return
  }
  const f = flipFrom(big, small)
  requestAnimationFrame(() => {
    backdrop.value.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' })
    media.value.animate([f.big, f.small], { duration: 820, easing: EASE, fill: 'both' }).finished
      .then(() => {
        engine.hideCenter(false) // le maillot se repose dans le carrousel
        return media.value.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished
      })
      .then(finish).catch(finish)
  })
}

function finish() {
  if (phase.value === 'closed') return
  jerseyStage.get()?.hideCenter(false)
  player?.stop()
  media.value?.getAnimations().forEach(a => a.cancel())
  backdrop.value?.getAnimations().forEach(a => a.cancel())
  phase.value = 'closed'
  document.documentElement.classList.remove('pstory-open')
  $lenis?.start()
  closeState()
}

function addToCart(goCheckout = false) {
  // la taille fait partie du nom : deux tailles = deux lignes distinctes dans le panier
  const name = `${product.value.name.en} - ${option.value === 'classic' ? 'Classic' : 'Premium'} - ${size.value}`
  cart.add(name, price.value, { option: option.value, size: size.value, quantity: qty.value })
  if (goCheckout) {
    finish()
    cart.checkout()
  } else {
    close()
  }
}

watch(isOpen, v => { if (v) open(slide.value) })

const onKey = e => { if (e.key === 'Escape') close() }
const onPop = () => { if (phase.value === 'open' || phase.value === 'opening') { ownsHistory = false; close() } }
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('popstate', onPop)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('popstate', onPop)
  player?.destroy()
})
</script>

<style scoped>
.pstory {
  position: fixed;
  inset: 0;
  z-index: 3000;
  color: #111;
}

.pstory__backdrop {
  position: absolute;
  inset: 0;
  background: radial-gradient(120% 90% at 30% 40%, #fff 0%, #f6f6f6 60%, #efefef 100%);
}

.pstory__scroller {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.45rem 5vw 3rem;
  overflow-x: clip;
}

.pstory__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  max-width: 1200px;
  margin: 0 auto 1rem;
  /* reste en haut pendant le défilement du pop-up */
  position: sticky;
  top: 0;
  z-index: 20;
  padding: .75rem 0;
}
/* fond givré sur toute la largeur derrière Retour / × */
.pstory__bar::before {
  content: '';
  position: absolute;
  inset: 0 -50vw;
  z-index: -1;
  background: rgba(250, 250, 250, .82);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 1px 0 rgba(0, 0, 0, .06);
}

.pstory__back,
.pstory__close {
  background: rgba(255, 255, 255, .7);
  border: 1px solid rgba(0, 0, 0, 0.25);
  color: #111;
  cursor: pointer;
  transition: border-color .3s, background .3s;
}

.pstory__back {
  display: flex;
  align-items: center;
  gap: .6rem;
  padding: .7rem 1.1rem;
  font-size: .72rem;
  font-weight: 700;
  letter-spacing: .2em;
}

.pstory__close {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  font-size: 1.4rem;
  line-height: 1;
}

.pstory__back:hover,
.pstory__close:hover {
  border-color: #111;
  background: rgba(0, 0, 0, .04);
}

.pstory__count {
  font-size: .8rem;
  letter-spacing: .25em;
  color: #777;
}

.pstory__layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 480px);
  gap: 4rem;
  align-items: center;
  justify-content: center;
  max-width: 1200px;
  margin: 0 auto;
  min-height: calc(100vh - 7rem);
}

.pstory__media {
  position: relative;
  width: min(100%, calc(100vh - 9rem));
  aspect-ratio: 1;
  justify-self: center;
  transform-origin: center;
  will-change: transform;
}

.pstory__canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.pstory__tag {
  font-size: .68rem;
  font-weight: 700;
  letter-spacing: .3em;
  color: #c9a200;
}

.pstory__title {
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(2rem, 3.4vw, 3.2rem);
  line-height: 1.05;
  letter-spacing: .02em;
  margin: .6rem 0 1rem;
}

.pstory__desc {
  font-size: .9rem;
  line-height: 1.8;
  color: #555;
  letter-spacing: .04em;
  text-transform: none;
}

.pstory__options {
  display: grid;
  gap: .7rem;
  margin: 1.8rem 0 1.4rem;
}

.pstory__option {
  display: block;
  padding: 1rem 1.1rem;
  border: 1px solid rgba(0, 0, 0, .15);
  cursor: pointer;
  transition: border-color .25s, background .25s;
}

.pstory__option input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.pstory__option.is-on {
  border-color: #111;
  background: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .06);
}

.pstory__option-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  font-size: .95rem;
}

.pstory__option small {
  display: block;
  margin-top: .35rem;
  font-size: .72rem;
  color: #666;
  letter-spacing: .03em;
  text-transform: none;
}

.pstory__row,
.pstory__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: .9rem 0;
  border-top: 1px solid rgba(0, 0, 0, .12);
}

.pstory__total {
  border-bottom: 1px solid rgba(0, 0, 0, .12);
}

.pstory__total b {
  font-size: 1.3rem;
}

.pstory__label {
  font-size: .7rem;
  letter-spacing: .25em;
  color: #777;
}

.pstory__qty {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.pstory__qty button {
  width: 36px;
  height: 36px;
  border: 1px solid rgba(0, 0, 0, .25);
  background: none;
  cursor: pointer;
  font-size: 1.1rem;
}

.pstory__actions {
  display: flex;
  gap: .8rem;
  flex-wrap: wrap;
  margin-top: 1.6rem;
}

.pstory__btn {
  flex: 1 1 180px;
  padding: 1rem 1.4rem;
  border: 1px solid #111;
  background: #fff;
  color: #111;
  font-weight: 800;
  letter-spacing: .15em;
  cursor: pointer;
  transition: background .3s, color .3s;
}

.pstory__btn:hover {
  background: #111;
  color: #fff;
}

.pstory__btn--dark {
  background: #111;
  color: #fff;
}

.pstory__btn--dark:hover {
  background: #c9a200;
  border-color: #c9a200;
}

/* Apparition une à une (comme in-salon) ; disparition rapide à la fermeture */
.pstory[data-phase="opening"] .rise,
.pstory[data-phase="open"] .rise {
  animation: pstory-rise .9s cubic-bezier(.16, 1, .3, 1) both;
  /* --d : les éléments sous le titre arrivent un à un pendant que le titre s'écrit (570 ms → ~1,6 s) */
  animation-delay: var(--d, calc(430ms + var(--i, 0) * 70ms));
}

.pstory[data-phase="closing"] .rise {
  animation: pstory-out .26s ease forwards;
}

@keyframes pstory-rise {
  from { opacity: 0; transform: translateY(26px); }
  to { opacity: 1; transform: none; }
}

@keyframes pstory-out {
  to { opacity: 0; transform: translateY(10px); }
}

@media (prefers-reduced-motion: reduce) {
  .pstory .rise { animation: none !important; }
}

@media (max-width: 900px) {
  .pstory__layout {
    grid-template-columns: 1fr;
    gap: 1.5rem;
    min-height: 0;
  }

  .pstory__media {
    width: min(82vw, 52vh);
  }

  .pstory__body {
    max-width: 560px;
    margin: 0 auto;
    width: 100%;
  }
}
.pstory__sizes { padding: 14px 0 4px; }
.pstory__sizes-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 10px; }
.pstory__size-pick { font-family: var(--font-display); font-weight: 700; font-size: 14px; letter-spacing: .08em; color: #111; }
.pstory__size-list { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.pstory__size {
  height: 42px;
  border: 1px solid #ddd;
  background: #fff;
  color: #111;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 13px;
  letter-spacing: .06em;
  cursor: pointer;
  transition: border-color .2s, background .2s, color .2s, transform .2s;
}
.pstory__size:hover { border-color: #111; }
.pstory__size.is-on { background: #111; border-color: #111; color: #fff; }
.pstory__size:active { transform: scale(.96); }
.odo { display: inline-flex; align-items: flex-end; gap: 0; font-variant-numeric: tabular-nums; }
.odo__cell {
  display: inline-block;
  height: 1.15em;
  line-height: 1.15em;
  overflow: hidden;
  vertical-align: bottom;
}
.odo__strip {
  display: flex;
  flex-direction: column;
  transition: transform .75s cubic-bezier(.16, 1, .3, 1);
  will-change: transform;
}
.odo__strip > span { height: 1.15em; line-height: 1.15em; text-align: center; }
.odo__unit { margin-left: .3em; }
@media (prefers-reduced-motion: reduce) { .odo__strip { transition: none; } }
</style>
