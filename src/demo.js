const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const smallScreen = window.matchMedia('(max-width: 600px), (max-height: 500px)')

export const motionScale = () => (reducedMotion.matches ? 0.2 : 1)

// Sustituye a THREE.Clock: no cuenta el tiempo con la pestaña oculta, así la animación no da un salto al volver.
export const createClock = ({ scaled = true } = {}) => {
 let elapsed = 0
 let last = null
 document.addEventListener('visibilitychange', () => { last = null })
 return {
  getElapsedTime () {
   const now = performance.now()
   if (last !== null) elapsed += (now - last) / 1000 * (scaled ? motionScale() : 1)
   last = now
   return elapsed
  }
 }
}

export const startLoop = (tick) => {
 let id = null
 const frame = () => {
  id = window.requestAnimationFrame(frame)
  tick()
 }
 const sync = () => {
  if (document.hidden && id !== null) {
   window.cancelAnimationFrame(id)
   id = null
  } else if (!document.hidden && id === null) {
   frame()
  }
 }
 document.addEventListener('visibilitychange', sync)
 sync()
}

export const closeGuiOnSmallScreens = (gui) => {
 if (smallScreen.matches) gui.close()
}

export const disposeOnExit = (renderer, scene, extras = []) => {
 window.addEventListener('pagehide', (event) => {
  // Desde la caché de ida y vuelta la página vuelve tal cual estaba: ahí no se puede liberar nada.
  if (event.persisted) return
  scene.traverse((object) => {
   object.geometry?.dispose()
   for (const material of [object.material].flat()) {
    if (!material) continue
    for (const value of Object.values(material)) if (value?.isTexture) value.dispose()
    for (const uniform of Object.values(material.uniforms ?? {})) if (uniform.value?.isTexture) uniform.value.dispose()
    material.dispose()
   }
  })
  for (const texture of [scene.background, scene.environment]) if (texture?.isTexture) texture.dispose()
  for (const item of extras) item.dispose()
  renderer.dispose()
 })
}
