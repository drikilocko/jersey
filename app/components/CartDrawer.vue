<template>
  <div id="cartDrawer" class="cart-drawer" :class="{ active: open }" data-lenis-prevent @click.self="open = false">
    <div class="cart-header">
      <h3>Your Cart</h3>
      <div class="close-cart" @click="open = false">&times;</div>
    </div>
    <div class="cart-items">
      <p v-if="!items.length" class="cart-empty">Your cart is empty.</p>
      <div v-for="item in items" :key="item.name + item.option" class="cart-item-row">
        <div class="cart-item-info">
          <div class="cart-item-name">{{ item.name }}<template v-if="item.option"> ({{ item.option }})</template></div>
          <div class="cart-item-meta">{{ item.price.toLocaleString() }} USD x {{ item.quantity }}</div>
        </div>
        <div class="cart-item-remove" @click="remove(item.name)" role="button" aria-label="Supprimer">
          <svg width="14" height="16" viewBox="0 0 448 512" aria-hidden="true" fill="currentColor"><path d="M135 18c5-11 16-18 28-18h122c12 0 23 7 28 18l7 14h96a32 32 0 0 1 0 64H32a32 32 0 0 1 0-64h96l7-14zM32 128h384l-21 339a48 48 0 0 1-48 45H101a48 48 0 0 1-48-45L32 128z"/></svg>
        </div>
      </div>
    </div>
    <div class="cart-total">
      Total: <span>{{ total.toLocaleString() }} USD</span>
    </div>
    <button class="btn btn-primary" type="button" style="width: 100%;" @click="checkout">Proceed to Checkout</button>
  </div>
</template>

<script setup>
const { items, open, total, remove, checkout } = useCart()
</script>
