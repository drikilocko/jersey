// Panier (même clé localStorage que script.js / checkout.html)
const CART_KEY = 'sea_cart'

export function useCart() {
  const items = useState('cart', () => [])
  const open = useState('cartOpen', () => false)

  const total = computed(() => items.value.reduce((s, i) => s + i.price * i.quantity, 0))
  const count = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))

  function load() {
    if (!import.meta.client) return
    try {
      items.value = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    } catch {
      items.value = []
    }
  }

  function save() {
    if (import.meta.client) localStorage.setItem(CART_KEY, JSON.stringify(items.value))
  }

  function add(name, price, { option = '', quantity = 1 } = {}) {
    const existing = items.value.find(i => i.name === name && i.option === option)
    if (existing) existing.quantity += quantity
    else items.value.push({ name, price, option, quantity })
    save()
  }

  function remove(name) {
    items.value = items.value.filter(i => i.name !== name)
    save()
  }

  // Quantité d'une ligne (1 à 20) ; 0 = retirer la ligne
  function setQty(name, quantity) {
    const it = items.value.find(i => i.name === name)
    if (!it) return
    if (quantity <= 0) return remove(name)
    it.quantity = Math.min(20, quantity)
    save()
  }

  function clear() {
    items.value = []
    save()
  }

  function show() {
    load()
    open.value = true
  }

  // Page de paiement (pages/checkout.vue, 3 étapes)
  function checkout() {
    save()
    open.value = false
    return navigateTo('/checkout')
  }

  return { items, open, total, count, load, add, remove, setQty, clear, show, checkout }
}
