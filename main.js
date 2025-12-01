import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';

// Configuración básica (Escena, Cámara, Renderizador)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x202020);

const camera = new THREE.PerspectiveCamera(100, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(3, 3, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Controles de órbita para facilitar la visualización
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Contexto visual (cuadrícula, ejes, luces)
// Grid
const gridHelper = new THREE.GridHelper(20, 20);
scene.add(gridHelper);
// Ejes
const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);
// Luces
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xffffff, 100);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// Crear el Elipsoide
// Usamos SphereGeometry (radio, segmentos ancho, segmentos alto)
const geometry = new THREE.SphereGeometry(1, 32, 16);
// Este material reacciona a la luz para mejor percepción 3D
const material = new THREE.MeshStandardMaterial(
    {
        color: 0xff0000,
        roughness: 0.5,
        metalness: 0.1,
        transparent: true,
        opacity: 0.8
    }
)
const sphere = new THREE.Mesh(geometry, material);
// Escalamos la esfera para que coincida con los parámetros de abajo
sphere.scale.set(5, 5, 3);

scene.add(sphere);

// Caja de límites (encierra a la figura)
const boxHelper = new THREE.BoxHelper(sphere, 0xffff00);
scene.add(boxHelper);

// Intefaz gráfica para controlar las dimensiones de la esfera
const gui = new GUI();
const params = {
    scaleX: 5,
    scaleY: 5,
    scaleZ: 3,
    wireframe: false
};

function updateScale() {
    sphere.scale.set(params.scaleX, params.scaleY, params.scaleZ);
    boxHelper.update();
}
// Configuración del panel
const folder = gui.addFolder('Dimensiones del Elipsoide');
folder.add(params, 'scaleX', 0.1, 10).name('Eje X (Ancho)').onChange(updateScale);
folder.add(params, 'scaleY', 0.1, 10).name('Eje Y (Alto)').onChange(updateScale);
folder.add(params, 'scaleZ', 0.1, 10).name('Eje Z (Prof.)').onChange(updateScale);
folder.add(params, 'wireframe').name('Ver Malla').onChange((value) => {
    material.wireframe = value;
});
folder.open();

// Loop de renderizado
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// Ajustar el renderizador al cambiar el tamaño de la ventana
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});