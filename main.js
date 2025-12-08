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

// Variables globales para el selector de figuras
let currentMesh = null;
let currentGeometry = null;


// Este material reacciona a la luz para mejor percepción 3D
const material = new THREE.MeshStandardMaterial(
    {
        color: 0x00ab84,
        roughness: 0.5,
        metalness: 0.1,
        transparent: true,
        opacity: 0.8
    }
)

// Objeto para mostrar el resultado en la GUI
const datosInfo = {
    volumen: 0 // Aquí guardaremos el cálculo
};

function calcularVolumen() {
    // Obtenemos las escalas actuales
    const sx = params.scaleX;
    const sy = params.scaleY;
    const sz = params.scaleZ;

    let volBase = 0;

    switch(params.tipoFigura) {
        case 'Elipsoide':
            // Formula esfera: 4/3 * PI * r^3. 
            // Como nuestra esfera base tiene radio 1, el volumen base es 4/3 * PI.
            // Al escalar, multiplicamos por las escalas.
            volBase = (4/3) * Math.PI; 
            break;
            
        case 'Cubo':
            // BoxGeometry(2,2,2) -> Lado base = 2
            // Volumen base = 2 * 2 * 2 = 8
            volBase = 8;
            break;

        case 'Cilindro':
            // CylinderGeometry(1, 1, 2) -> Radio=1, Altura=2
            // V = PI * r^2 * h = PI * 1^2 * 2 = 2PI 
            volBase = Math.PI * 2;
            break;

        case 'Toroide':
            // V = (PI * r^2) * (2 * PI * R)
            // TorusGeometry(1.2, 0.4, 16, 50) -> r=0.4, R=1.2
            const r = 0.4;
            const R = 1.2;
            // Ojo: El escalado en toroides deforma el tubo, es complejo, 
            // pero para una aprox visual simple:
            volBase = (Math.PI * r * r) * (2 * Math.PI * R);
            break;
        case 'Icosaedro':
            // IcosahedronGeometry(1.5, 0) -> a=1.5
            // V = 5(3 + Math.sqrt(5)) / 12 * a³
            volBase = ((15 + 5 * Math.sqrt(5)) / 12) * Math.pow(1.5, 3);
            break;  
        default:
            volBase = 0;
    }

    // El volumen final es el base multiplicado por la deformación de los ejes
    // V_final = V_base * escalaX * escalaY * escalaZ
    const volumenFinal = volBase * sx * sy * sz;

    // Actualizamos el objeto que lee la GUI (formateado a 2 decimales)
    datosInfo.volumen = parseFloat(volumenFinal.toFixed(2));
}

// Caja de límites (encierra a la figura)
/*const boxHelper = new THREE.BoxHelper(sphere, 0x002e5d);
scene.add(boxHelper);*/

// Intefaz gráfica para controlar las dimensiones de la esfera
const gui = new GUI();
const params = {
    scaleX: 5,
    scaleY: 5,
    scaleZ: 3,
    wireframe: false,
    color: 0x00ab84
};

function generateGeometry(tipo) {
    switch(tipo) {
        case 'Elipsoide':
            return new THREE.SphereGeometry(1, 32, 16);
        case 'Cubo':
            return new THREE.BoxGeometry(2, 2, 2);
        case 'Cilindro':
            return new THREE.CylinderGeometry(1, 1, 2, 32);
        case 'Toroide':
            return new THREE.TorusGeometry(1.2, 0.4, 16, 50);
        case 'Icosaedro':
            return new THREE.IcosahedronGeometry(1.5, 0);
        default:
            return new THREE.SphereGeometry(1, 32, 16);    
    }
}

function updateFigure() {
    // Libera memoria de la geometría vieja
    if(currentMesh) {
        scene.remove(currentMesh);
        currentGeometry.dispose();
    }
    // Crea una nueva geometría
    currentGeometry = generateGeometry(params.tipoFigura);
    currentMesh = new THREE.Mesh(currentGeometry, material);
    // Aplicar transformaciones del menú
    currentMesh.scale.set(params.scaleX, params.scaleY, params.scaleZ);
    // Añadir a la escena
    scene.add(currentMesh);
    console.log(currentMesh.geometry);
    calcularVolumen();
}

function updateScale() {
    if(currentMesh){
        currentMesh.scale.set(params.scaleX, params.scaleY, params.scaleZ);
        calcularVolumen();
    }
}
// Configuración del panel
const folderFig = gui.addFolder('Configuración de Figura');
// Selector
// Con un array o lista, lil-gui crea automáticamente un combobox
const opciones = ['Elipsoide','Cubo', 'Cilindro', 'Toroide', 'Icosaedro'];
folderFig.add(params, 'tipoFigura', opciones).name('Tipo de Figura').onChange(updateFigure);
folderFig.addColor(params, 'color').name('Color').onChange((value) => {
    material.color.set(value);
});
folderFig.add(params, 'wireframe').name('Ver Malla').onChange((value) => {
    material.wireframe = value;
});

const folder = gui.addFolder('Escalas de la Figura');
folder.add(params, 'scaleX', 0.1, 10).name('Eje X (Ancho)').onChange(updateScale);
folder.add(params, 'scaleY', 0.1, 10).name('Eje Y (Alto)').onChange(updateScale);
folder.add(params, 'scaleZ', 0.1, 10).name('Eje Z (Prof.)').onChange(updateScale);
folder.open();
folderFig.open();
updateFigure();

const folderInfo = gui.addFolder('Resultados');
folderInfo.add(datosInfo, 'volumen').name('Volumen Aprox (m³)').listen().disable();
folderInfo.open();

// Loop de renderizado
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    if(currentMesh) {
        currentMesh.rotation.y += 0.005;
    }
    renderer.render(scene, camera);
}
animate();

// Ajustar el renderizador al cambiar el tamaño de la ventana
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});