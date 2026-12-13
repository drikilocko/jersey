<template>
  <!-- Texte animé lettre par lettre (effets 07 Multi-cursor / 08 Swipe).
       Le span est recréé quand le texte change (langue), puis l'effet est reconstruit. -->
  <span :key="text" ref="el" class="fx-text" :class="{ 'fx-text--block': block, 'fx-pending': pending }" :aria-label="text"><span data-line aria-hidden="true">{{ text }}</span></span>
</template>

<script setup>
import { MultiCursor, Swipe } from '~/composables/textFx.js'

const props = defineProps({
  text: { type: String, required: true },
  effect: { type: String, default: 'multi' }, // 'multi' (07) ou 'swipe' (08)
  // 'view' : joue une fois quand il entre à l'écran ; 'hover' : au survol du bouton parent ;
  // 'manual' : joue à chaque changement de playKey (>= 0)
  trigger: { type: String, default: 'view' },
  playKey: { type: Number, default: -1 },
  block: { type: Boolean, default: false }, // paragraphe (sous-titre) plutôt qu'un mot ou un titre
  delay: { type: Number, default: 0 }, // ms avant de jouer (trigger 'manual')
})

const emit = defineEmits(['start'])
const el = ref(null)
// Caché dès le rendu serveur jusqu'au début de l'effet : le texte n'apparaît jamais
// en clair avant d'être « retapé »
const pending = ref(true)
let fx = null
let timer = 0
let io = null
let host = null
// Textes déjà joués pendant la visite : un remontage du composant (retour du checkout,
// rechargement à chaud, changement de section) ne rejoue jamais l'effet
const seen = () => (window.__fxPlayed ||= new Set())
const key = () => `${props.effect}:${props.text}`
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const onHover = () => fx?.play()

// Début de l'effet : le texte devient visible (ses lettres sont cachées par l'effet),
// et les éléments .fx-sync de la même section apparaissent pendant l'écriture
function start() {
  if (!fx) return
  pending.value = false
  fx.play()
  el.value?.closest('[data-fx-scope], section')?.classList.add('fx-started')
  emit('start')
}
function reveal() {
  pending.value = false
  fx?.show()
}

function build() {
  teardown()
  if (!el.value) return
  fx = props.effect === 'swipe' ? new Swipe(el.value) : new MultiCursor(el.value)
  if (reduced()) return reveal()
  if (props.trigger === 'view') {
    if (seen().has(key())) return reveal()
    io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return
      seen().add(key())
      io.disconnect()
      start()
    }, { rootMargin: '0px 0px -15% 0px' })
    io.observe(el.value)
  } else if (props.trigger === 'hover') {
    reveal()
    host = el.value.closest('a, button') || el.value
    host.addEventListener('mouseenter', onHover)
    host.addEventListener('focus', onHover)
  } else if (props.playKey >= 0) {
    timer = setTimeout(start, props.delay)
  }
  // 'manual' sans playKey : reste caché jusqu'à ce qu'on le joue
}

function teardown() {
  clearTimeout(timer)
  io?.disconnect()
  io = null
  host?.removeEventListener('mouseenter', onHover)
  host?.removeEventListener('focus', onHover)
  host = null
  fx?.timeline?.kill()
  fx = null
}

onMounted(() => document.fonts.ready.then(build))
watch(() => props.text, () => nextTick(build))
watch(() => props.playKey, k => {
  if (props.trigger !== 'manual' || !fx) return
  clearTimeout(timer)
  if (k < 0) return
  if (reduced()) return reveal()
  timer = setTimeout(start, props.delay)
})
onBeforeUnmount(teardown)
</script>
