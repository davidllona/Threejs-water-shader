import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "lil-gui";
import waterVertexShader from "./shaders/water/vertex.glsl";
import waterFragmentShader from "./shaders/water/fragment.glsl";
import { createClock, startLoop, closeGuiOnSmallScreens, disposeOnExit } from "./demo.js";

/**
 * Base
 */
// Debug
const gui = new GUI({ width: 340 });
closeGuiOnSmallScreens(gui);

const debugObject = {};

// Canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();

/**
 * Water
 */
// Geometry
const waterGeometry = new THREE.PlaneGeometry(2, 2, 1024, 1024);

// Color
debugObject.depthColor = "#186691";
debugObject.surfaceColor = "#9bd8ff";

// Material
const waterMaterial = new THREE.ShaderMaterial({
 vertexShader: waterVertexShader,
 fragmentShader: waterFragmentShader,
 uniforms: {
  uTime: { value: 0 },

  uBigWavesSpeed: { value: 0.75 },
  uBigWavesElevation: { value: 0.2 },
  uBigWavesFrequency: { value: new THREE.Vector2(4, 1.5) },

  uSmallWavesElevation: { value: 0.15 },
  uSmallWavesFrequency: { value: 3 },
  uSmallWavesSpeed: { value: 0.2 },
  uSmallIterations: { value: 4 },

  uDepthColor: { value: new THREE.Color(debugObject.depthColor) },
  uSurfaceColor: { value: new THREE.Color(debugObject.surfaceColor) },
  uColorOffset: { value: 0.08 },
  uColorMultiplier: { value: 5 },

  uFoamColor: { value: new THREE.Color("#ffffff") },
  uFoamThreshold: { value: 0.75 },
  uFoamStrength: { value: 0.35 },

  uHighlightColor: { value: new THREE.Color("#d6f5ff") },
  uHighlightStrength: { value: 0.08 },
 },
});
// Debug
gui.add(waterMaterial.uniforms.uBigWavesElevation, "value").min(0).max(1).step(0.001).name("uBIg");
gui.add(waterMaterial.uniforms.uBigWavesFrequency.value, "x").min(0).max(10).step(0.001).name("uFrequencyX");
gui.add(waterMaterial.uniforms.uBigWavesFrequency.value, "y").min(0).max(10).step(0.001).name("uFrequencyY");
gui.add(waterMaterial.uniforms.uBigWavesSpeed, "value").min(0).max(4).step(0.1).name("uSpeed");
gui.addColor(debugObject, "depthColor").onChange(() => {
 waterMaterial.uniforms.uDepthColor.value.set(debugObject.depthColor);
});
gui.addColor(debugObject, "surfaceColor").onChange(() => {
 waterMaterial.uniforms.uSurfaceColor.value.set(debugObject.surfaceColor);
});
gui.add(waterMaterial.uniforms.uColorOffset, "value").min(0).max(1).step(0.001).name("uColorOffset");
gui.add(waterMaterial.uniforms.uColorMultiplier, "value").min(0).max(10).step(0.001).name("uColorMultiplier");

gui.add(waterMaterial.uniforms.uSmallWavesElevation, "value").min(0).max(1).step(0.001).name("uSmallWavesElevation");
gui.add(waterMaterial.uniforms.uSmallWavesFrequency, "value").min(0).max(30).step(0.001).name("uSmallWavesFrequency");
gui.add(waterMaterial.uniforms.uSmallWavesSpeed, "value").min(0).max(4).step(0.001).name("uSmallWavesSpeed");
gui.add(waterMaterial.uniforms.uSmallIterations, "value").min(0).max(5).step(1).name("uSmallIterations");

gui.addColor({ foamColor: "#ffffff" }, "foamColor").onChange((value) => {
 waterMaterial.uniforms.uFoamColor.value.set(value);
});
gui.add(waterMaterial.uniforms.uFoamThreshold, "value").min(0).max(1).step(0.001).name("uFoamThreshold");
gui.add(waterMaterial.uniforms.uFoamStrength, "value").min(0).max(1).step(0.001).name("uFoamStrength");
// Mesh
const water = new THREE.Mesh(waterGeometry, waterMaterial);
water.rotation.x = -Math.PI * 0.5;
scene.add(water);

/**
 * Sizes
 */
const sizes = {
 width: window.innerWidth,
 height: window.innerHeight,
};

window.addEventListener("resize", () => {
 // Update sizes
 sizes.width = window.innerWidth;
 sizes.height = window.innerHeight;

 // Update camera
 camera.aspect = sizes.width / sizes.height;
 camera.updateProjectionMatrix();

 // Update renderer
 renderer.setSize(sizes.width, sizes.height);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100);
camera.position.set(1, 1, 1);
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
 canvas: canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

/**
 * Animate
 */
const clock = createClock();

const tick = () => {
 const elapsedTime = clock.getElapsedTime();

 waterMaterial.uniforms.uTime.value = elapsedTime;

 // Update controls
 controls.update();

 // Render
 renderer.render(scene, camera);
};

startLoop(tick);
disposeOnExit(renderer, scene);
