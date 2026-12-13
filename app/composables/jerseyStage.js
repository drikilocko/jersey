// Lien entre le carrousel des maillots (WebGL) et le pop-up produit :
// position de la carte centrale, masquage pendant la transition, vidéo partagée.
let engine = null

export const jerseyStage = {
  set(e) { engine = e },
  get() { return engine },
}
