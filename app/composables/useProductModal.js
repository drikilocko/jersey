// Fenêtre produit « Signed Item » (ouverte depuis le carrousel des maillots)
export function useProductModal() {
  const isOpen = useState('productModalOpen', () => false)
  const slide = useState('productModalSlide', () => 0)
  const open = (index = 0) => {
    slide.value = index
    isOpen.value = true
  }
  const close = () => { isOpen.value = false }
  return { isOpen, slide, open, close }
}
