
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './style.css';

// ============================================================
// 1. DOM ELEMENTS
// ============================================================

// Collect all the HTML elements that JavaScript needs to control.
const $ = (selector) => document.querySelector(selector);

const canvas = $('#scene');
const libraryElement = $('#object-library');
const paletteElement = $('#palette');
const objectSearch = $('#object-search');
const materialSelect = $('#material');
const wireframeToggle = $('#wireframe');
const customColorInput = $('#custom-color');
const scaleInput = $('#scale');
const positionInput = $('#position');
const rotationInput = $('#rotation');
const autoRotateInput = $('#auto-rotate');
const lightingSelect = $('#lighting');
const lightIntensityInput = $('#light-intensity');
const exportDialog = $('#export-dialog');

// ============================================================
// 2. APPLICATION STATE
// ============================================================

// This object holds the current configuration of the wallpaper.
// Keeping settings together makes randomization, presets and
// future save/load functionality much easier to implement.

const state = {
  objectId: 'torus-classic',
  material: 'matte',
  color: '#b9a5ff',
  background: '#08090d',
  scale: 1,
  positionY: 0,
  rotation: 0,
  autoRotate: true,
  wireframeOverlay: false,
  lighting: 'studio',
  lightIntensity: 3
};

// ============================================================
// 3. THREE.JS SCENE
// ============================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(state.background);

// PerspectiveCamera gives the scene realistic depth.
const previewElement = document.querySelector('.preview-area');

const camera = new THREE.PerspectiveCamera(
  45,
  previewElement.clientWidth / previewElement.clientHeight,
  0.1,
  100
);

camera.position.set(0, 0, 4);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(previewElement.clientWidth, previewElement.clientHeight);

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

// ============================================================
// 4. ENVIRONMENT LIGHTING
// ============================================================

// An environment map gives reflective objects something to reflect.
// RoomEnvironment creates a simple studio-like environment without
// needing an external HDR image or internet connection.

const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnvironment = new RoomEnvironment();
const environmentTexture = pmremGenerator.fromScene(
  roomEnvironment
).texture;

scene.environment = environmentTexture;

// We no longer need the temporary RoomEnvironment scene.
roomEnvironment.dispose();
pmremGenerator.dispose();

// ============================================================
// 5. CAMERA CONTROLS
// ============================================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enabled = true;
controls.enableDamping = true;
controls.dampingFactor = 0.06;

controls.enableRotate = true;
controls.rotateSpeed = 0.8;

controls.enableZoom = true;
controls.zoomSpeed = 0.9;

controls.enablePan = false;

controls.minDistance = 2;
controls.maxDistance = 15;

controls.target.set(0, 0, 0);
controls.update();

// ============================================================
// 6. LIGHTING SYSTEM
// ============================================================

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 3);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);

const fillLight = new THREE.PointLight(0xa99aff, 25);
fillLight.position.set(-4, 1, 2);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0x72dfc2, 30);
rimLight.position.set(2, -3, -3);
scene.add(rimLight);

// Change the light configuration using the selected preset.
function updateLighting() {
  const presets = {
    studio: { ambient: 0.8, key: 3.5, fill: 18, rim: 22 },
    dramatic: { ambient: 0.2, key: 5, fill: 12, rim: 35 },
    bright: { ambient: 1.5, key: 4, fill: 25, rim: 18 },
    ambient: { ambient: 1.8, key: 1.5, fill: 15, rim: 12 }
  };

  const preset = presets[state.lighting] || presets.studio;
  const intensity = state.lightIntensity / 3;

  ambientLight.intensity = preset.ambient * intensity;
  keyLight.intensity = preset.key * intensity;
  fillLight.intensity = preset.fill * intensity;
  rimLight.intensity = preset.rim * intensity;
}

updateLighting();

// ============================================================
// 7. GEOMETRY LIBRARY — 50 OBJECT VARIATIONS
// ============================================================

// Every entry contains:
// id       = unique identifier
// name     = display name
// category = object category
// type     = geometry generator to use
// a, b     = parameters passed to the generator
//
// Several objects share a generator but use different parameters.
// This is procedural geometry: we generate the shapes with code.

const objectDefinitions = [

  // ORGANIC AND FLUID: 1–10

  { id:'torus-classic', name:'Classic Torus Knot', category:'Organic', type:'knot', a:2, b:3 },
  { id:'torus-complex', name:'Complex Knot', category:'Organic', type:'knot', a:2, b:5 },
  { id:'torus-triple', name:'Triple Knot', category:'Organic', type:'knot', a:3, b:5 },
  { id:'torus-spiral', name:'Spiral Knot', category:'Organic', type:'knot', a:3, b:7 },
  { id:'torus-twist', name:'Twisted Loop', category:'Organic', type:'torus', a:3, b:1 },
  { id:'torus-double', name:'Double Loop', category:'Organic', type:'torus', a:2, b:2 },
  { id:'torus-wide', name:'Wide Ring', category:'Organic', type:'torus', a:1, b:0.3 },
  { id:'torus-narrow', name:'Slim Ring', category:'Organic', type:'torus', a:0.6, b:0.12 },
  { id:'helix-single', name:'Single Helix', category:'Organic', type:'helix', a:1, b:3 },
  { id:'helix-double', name:'Double Helix', category:'Organic', type:'helix', a:2, b:4 },

  // GEOMETRIC AND CRYSTALLINE: 11–20

  { id:'ico', name:'Icosahedron', category:'Geometric', type:'ico', a:1 },
  { id:'ico-dense', name:'Faceted Icosahedron', category:'Geometric', type:'ico', a:2 },
  { id:'dodeca', name:'Dodecahedron', category:'Geometric', type:'dodeca', a:1 },
  { id:'octa', name:'Octahedron', category:'Geometric', type:'octa', a:1 },
  { id:'tetra', name:'Tetrahedron', category:'Geometric', type:'tetra', a:1 },
  { id:'box', name:'Rounded Cube', category:'Geometric', type:'box', a:1 },
  { id:'box-wide', name:'Wide Cube', category:'Geometric', type:'box', a:1.4 },
  { id:'crystal', name:'Crystal Form', category:'Geometric', type:'crystal', a:1 },
  { id:'crystal-tall', name:'Tall Crystal', category:'Geometric', type:'crystal', a:1.5 },
  { id:'cone', name:'Cone Sculpture', category:'Geometric', type:'cone', a:1 },

  // INTERLOCKING: 21–30

  { id:'rings-two', name:'Twin Rings', category:'Interlocking', type:'rings', a:2 },
  { id:'rings-three', name:'Triple Rings', category:'Interlocking', type:'rings', a:3 },
  { id:'rings-four', name:'Four Rings', category:'Interlocking', type:'rings', a:4 },
  { id:'rings-five', name:'Five Rings', category:'Interlocking', type:'rings', a:5 },
  { id:'sphere-pair', name:'Twin Spheres', category:'Interlocking', type:'spheres', a:2 },
  { id:'sphere-triple', name:'Sphere Cluster', category:'Interlocking', type:'spheres', a:3 },
  { id:'sphere-four', name:'Orbital Cluster', category:'Interlocking', type:'spheres', a:4 },
  { id:'cylinder-pair', name:'Crossing Cylinders', category:'Interlocking', type:'cylinders', a:2 },
  { id:'arch-pair', name:'Nested Arches', category:'Interlocking', type:'arches', a:2 },
  { id:'arch-triple', name:'Triple Arches', category:'Interlocking', type:'arches', a:3 },

  // MINIMAL FORMS: 31–40

  { id:'sphere', name:'Perfect Sphere', category:'Minimal', type:'sphere', a:1 },
  { id:'sphere-large', name:'Large Sphere', category:'Minimal', type:'sphere', a:1.35 },
  { id:'sphere-small', name:'Small Orb', category:'Minimal', type:'sphere', a:0.75 },
  { id:'capsule', name:'Capsule', category:'Minimal', type:'capsule', a:1 },
  { id:'capsule-tall', name:'Tall Capsule', category:'Minimal', type:'capsule', a:1.5 },
  { id:'cylinder', name:'Cylinder', category:'Minimal', type:'cylinder', a:1 },
  { id:'disc', name:'Floating Disc', category:'Minimal', type:'disc', a:1 },
  { id:'disc-stack', name:'Disc Stack', category:'Minimal', type:'discs', a:3 },
  { id:'pillar', name:'Sculptural Pillar', category:'Minimal', type:'pillar', a:1 },
  { id:'orbital', name:'Orbital Structure', category:'Minimal', type:'orbital', a:3 },

  // PARAMETRIC AND EXPERIMENTAL: 41–50

  { id:'spiral', name:'Parametric Spiral', category:'Experimental', type:'spiral', a:3 },
  { id:'spiral-wide', name:'Wide Spiral', category:'Experimental', type:'spiral', a:5 },
  { id:'wave', name:'Wave Sculpture', category:'Experimental', type:'wave', a:1 },
  { id:'wave-tall', name:'Tall Wave', category:'Experimental', type:'wave', a:2 },
  { id:'mobius', name:'Möbius Strip', category:'Experimental', type:'mobius', a:1 },
  { id:'mobius-wide', name:'Wide Möbius', category:'Experimental', type:'mobius', a:1.5 },
  { id:'lathe', name:'Lathe Form', category:'Experimental', type:'lathe', a:1 },
  { id:'lathe-tall', name:'Tall Lathe', category:'Experimental', type:'lathe', a:1.5 },
  { id:'lattice', name:'Geometric Lattice', category:'Experimental', type:'lattice', a:3 },
  { id:'lattice-dense', name:'Dense Lattice', category:'Experimental', type:'lattice', a:5 }
];

// ============================================================
// 8. GEOMETRY GENERATORS
// ============================================================

// A geometry generator receives one object definition and returns
// a Three.js Group containing the corresponding 3D object.
//
// A Group allows us to combine several meshes into one selectable object.

function createGeometry(definition) {
  const group = new THREE.Group();

  const addMesh = (geometry, material = null) => {
    const mesh = new THREE.Mesh(geometry, material || currentMaterial);
    group.add(mesh);
    return mesh;
  };

  const radius = 0.85;
  const tube = 0.2;

  switch (definition.type) {

    case 'knot':
      addMesh(new THREE.TorusKnotGeometry(
        radius, tube, 180, 24, definition.a, definition.b
      ));
      break;

    case 'torus':
      addMesh(new THREE.TorusGeometry(
        definition.a * 0.45,
        definition.b * 0.35,
        32,
        120
      ));
      break;

    case 'helix': {
      const points = [];
      const turns = definition.b;

      for (let i = 0; i <= 300; i++) {
        const t = i / 300;
        const angle = t * Math.PI * 2 * turns;

        points.push(new THREE.Vector3(
          Math.cos(angle) * 0.7,
          (t - 0.5) * 2.1,
          Math.sin(angle) * 0.7
        ));
      }

      const curve = new THREE.CatmullRomCurve3(points);

      addMesh(new THREE.TubeGeometry(
        curve, 300, 0.075, 12, false
      ));
      break;
    }

    case 'ico':
      addMesh(new THREE.IcosahedronGeometry(0.9, definition.a - 1));
      break;

    case 'dodeca':
      addMesh(new THREE.DodecahedronGeometry(0.9, 0));
      break;

    case 'octa':
      addMesh(new THREE.OctahedronGeometry(0.95, 0));
      break;

    case 'tetra':
      addMesh(new THREE.TetrahedronGeometry(1, 0));
      break;

    case 'box':
      addMesh(new THREE.BoxGeometry(
        definition.a, definition.a, definition.a
      ));
      break;

    case 'crystal':
      addMesh(new THREE.OctahedronGeometry(0.9 * definition.a, 0));
      break;

    case 'cone':
      addMesh(new THREE.ConeGeometry(0.8, 1.6, 8));
      break;

    case 'rings':
      for (let i = 0; i < definition.a; i++) {
        const ring = addMesh(
          new THREE.TorusGeometry(0.55, 0.095, 24, 100)
        );

        const angle = (Math.PI * i) / definition.a;
        ring.rotation.set(
          angle,
          angle * 0.7,
          angle * 1.3
        );
      }
      break;

    case 'spheres':
      for (let i = 0; i < definition.a; i++) {
        const angle = (i / definition.a) * Math.PI * 2;

        const orb = addMesh(
          new THREE.SphereGeometry(0.4, 48, 48)
        );

        orb.position.set(
          Math.cos(angle) * 0.48,
          Math.sin(angle) * 0.48,
          i % 2 === 0 ? 0.25 : -0.25
        );
      }
      break;

    case 'cylinders':
      for (let i = 0; i < 2; i++) {
        const cylinder = addMesh(
          new THREE.CylinderGeometry(0.16, 0.16, 2, 48)
        );

        cylinder.rotation.z = i === 0 ? 0.6 : -0.6;
        cylinder.rotation.x = i * 0.5;
      }
      break;

    case 'arches':
      for (let i = 0; i < definition.a; i++) {
        const arch = addMesh(
          new THREE.TorusGeometry(0.55, 0.09, 24, 100, Math.PI)
        );

        arch.rotation.z = Math.PI;
        arch.rotation.y = (i / definition.a) * Math.PI * 0.8;
        arch.position.x = (i - (definition.a - 1) / 2) * 0.2;
      }
      break;

    case 'sphere':
      addMesh(new THREE.SphereGeometry(definition.a, 64, 64));
      break;

    case 'capsule':
      addMesh(new THREE.CapsuleGeometry(
        0.38, 1.1 * definition.a, 8, 24
      ));
      break;

    case 'cylinder':
      addMesh(new THREE.CylinderGeometry(0.65, 0.65, 1.4, 96));
      break;

    case 'disc':
      addMesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 96));
      break;

    case 'discs':
      for (let i = 0; i < definition.a; i++) {
        const disc = addMesh(
          new THREE.CylinderGeometry(0.7 - i * 0.08, 0.7 - i * 0.08, 0.13, 96)
        );
        disc.position.y = (i - (definition.a - 1) / 2) * 0.2;
      }
      break;

    case 'pillar':
      addMesh(new THREE.CylinderGeometry(0.35, 0.55, 1.8, 12));
      break;

    case 'orbital':
      for (let i = 0; i < definition.a; i++) {
        const ring = addMesh(
          new THREE.TorusGeometry(0.8, 0.045, 16, 100)
        );

        ring.rotation.set(
          i * 1.1,
          i * 0.8,
          i * 0.5
        );
      }

      addMesh(new THREE.SphereGeometry(0.18, 32, 32));
      break;

    case 'spiral': {
      const points = [];

      for (let i = 0; i <= 300; i++) {
        const t = i / 300;
        const angle = t * Math.PI * 2 * definition.a;
        const r = 0.1 + t * 0.85;

        points.push(new THREE.Vector3(
          Math.cos(angle) * r,
          (t - 0.5) * 1.3,
          Math.sin(angle) * r
        ));
      }

      const curve = new THREE.CatmullRomCurve3(points);
      addMesh(new THREE.TubeGeometry(curve, 300, 0.055, 12, false));
      break;
    }

    case 'wave': {
      // A custom BufferGeometry: each vertex is positioned mathematically.
      const positions = [];
      const indices = [];
      const segments = 70;

      for (let y = 0; y <= segments; y++) {
        for (let x = 0; x <= segments; x++) {
          const u = (x / segments - 0.5) * 2;
          const v = (y / segments - 0.5) * 2;

          const z = Math.sin(u * 3) * Math.cos(v * 3) *
            0.25 * definition.a;

          positions.push(u, v * 0.65, z);
        }
      }

      for (let y = 0; y < segments; y++) {
        for (let x = 0; x < segments; x++) {
          const a = y * (segments + 1) + x;
          const b = a + segments + 1;

          indices.push(a, b, a + 1);
          indices.push(b, b + 1, a + 1);
        }
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
      );
      geometry.setIndex(indices);
      geometry.computeVertexNormals();

      const mesh = addMesh(geometry);
      mesh.material.side = THREE.DoubleSide;
      break;
    }

    case 'mobius': {
      // Parametric Möbius strip constructed from a position function.
      const positions = [];
      const indices = [];
      const uSegments = 120;
      const vSegments = 16;

      for (let i = 0; i <= uSegments; i++) {
        const u = (i / uSegments) * Math.PI * 2;

        for (let j = 0; j <= vSegments; j++) {
          const v = ((j / vSegments) - 0.5) * 0.45 * definition.a;

          const x = (1 + v * Math.cos(u / 2)) * Math.cos(u);
          const y = (1 + v * Math.cos(u / 2)) * Math.sin(u);
          const z = v * Math.sin(u / 2);

          positions.push(x * 0.65, y * 0.65, z * 0.65);
        }
      }

      for (let i = 0; i < uSegments; i++) {
        for (let j = 0; j < vSegments; j++) {
          const a = i * (vSegments + 1) + j;
          const b = a + vSegments + 1;

          indices.push(a, b, a + 1);
          indices.push(b, b + 1, a + 1);
        }
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
      );
      geometry.setIndex(indices);
      geometry.computeVertexNormals();

      const mesh = addMesh(geometry);
      mesh.material.side = THREE.DoubleSide;
      break;
    }

    case 'lathe': {
      const points = [];

      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const r = 0.25 + Math.sin(t * Math.PI) * 0.4;

        points.push(new THREE.Vector2(r, (t - 0.5) * 2 * definition.a));
      }

      addMesh(new THREE.LatheGeometry(points, 96));
      break;
    }

    case 'lattice': {
      // A set of crossing curved tubes forms a geometric cage.
      for (let i = 0; i < definition.a; i++) {
        const ring = addMesh(
          new THREE.TorusGeometry(0.7, 0.035, 12, 100)
        );

        ring.rotation.set(
          i * Math.PI / definition.a,
          i * Math.PI / definition.a,
          i * 0.4
        );
      }
      break;
    }

    default:
      addMesh(new THREE.SphereGeometry(0.8, 48, 48));
  }

  return group;
}

// ============================================================
// 9. MATERIAL SYSTEM
// ============================================================

// All objects share the same material configuration.
// When the material or colour changes, we update the scene.

let currentMaterial = null;
let currentObject = null;
let currentWireframe = null;

function createMaterial() {
  const common = {
    color: state.color,
    side: THREE.DoubleSide
  };

  switch (state.material) {

    case 'matte':
      return new THREE.MeshStandardMaterial({
        ...common,
        roughness: 0.85,
        metalness: 0
      });

    case 'glossy':
      return new THREE.MeshStandardMaterial({
        ...common,
        roughness: 0.15,
        metalness: 0.1
      });

    case 'pearl':
      return new THREE.MeshPhysicalMaterial({
        ...common,
        roughness: 0.18,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        iridescence: 0.8,
        iridescenceIOR: 1.3,
        iridescenceThicknessRange: [100, 500]
      });

    case 'chrome':
      return new THREE.MeshStandardMaterial({
        ...common,
        roughness: 0.06,
        metalness: 1
      });

    case 'glass':
      return new THREE.MeshPhysicalMaterial({
        ...common,
        roughness: 0.05,
        metalness: 0,
        transmission: 1,
        thickness: 0.8,
        ior: 1.5,
        transparent: true
      });

    case 'wireframe':
      return new THREE.MeshStandardMaterial({
        ...common,
        roughness: 0.5,
        wireframe: true
      });

    default:
      return new THREE.MeshStandardMaterial(common);
  }
}

// ============================================================
// 10. OBJECT MANAGEMENT
// ============================================================

// Remove the previous object and dispose of its GPU resources.
// Then generate and add the newly selected geometry.

function disposeObject(object) {
  object.traverse((child) => {
    if (!child.isMesh) return;

    child.geometry.dispose();

    // Materials are shared by all meshes in the current object.
    // Dispose them only when the entire object is being replaced.
  });
}

function updateObject() {
  const definition = objectDefinitions.find(
    item => item.id === state.objectId
  );

  if (!definition) return;

  if (currentObject) {
    scene.remove(currentObject);
    disposeObject(currentObject);
  }

  // Create a fresh material for the new object.
  if (currentMaterial) currentMaterial.dispose();
  currentMaterial = createMaterial();

  currentObject = createGeometry(definition);

  currentObject.traverse((child) => {
    if (child.isMesh) {
      child.material = currentMaterial;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  currentObject.scale.setScalar(state.scale);
  currentObject.position.y = state.positionY;
  currentObject.rotation.y = THREE.MathUtils.degToRad(state.rotation);

  scene.add(currentObject);

  // Update the selected object label.
  $('#selected-object').textContent = definition.name.toUpperCase();

  renderObjectLibrary();
  updateWireframe();
}

// ============================================================
// 11. WIRE FRAME OVERLAY
// ============================================================

function updateWireframe() {
  if (!currentObject) return;

  // Remove any previous wireframe overlay.
  if (currentWireframe) {
    currentObject.remove(currentWireframe);

    currentWireframe.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    });

    currentWireframe = null;
  }

  if (!state.wireframeOverlay || state.material === 'wireframe') return;

  currentWireframe = new THREE.Group();

  currentObject.traverse((child) => {
    if (!child.isMesh) return;

    const edges = new THREE.EdgesGeometry(child.geometry, 25);

    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.65
      })
    );

    line.position.copy(child.position);
    line.rotation.copy(child.rotation);
    line.scale.copy(child.scale);

    currentWireframe.add(line);
  });

  currentObject.add(currentWireframe);
}

// ============================================================
// 12. OBJECT LIBRARY UI
// ============================================================

// Generate the object selection buttons from the geometry definitions.
// This means we don't have to manually write 50 HTML buttons.

function renderObjectLibrary() {
  const query = objectSearch.value.toLowerCase();

  libraryElement.innerHTML = '';

  const filtered = objectDefinitions.filter(item =>
    item.name.toLowerCase().includes(query) ||
    item.category.toLowerCase().includes(query)
  );

  filtered.forEach((item) => {
    const button = document.createElement('button');

    button.className = 'object-option';
    button.textContent = item.name;
    button.classList.toggle(
      'active',
      item.id === state.objectId
    );

    button.addEventListener('click', () => {
      state.objectId = item.id;
      updateObject();
    });

    libraryElement.appendChild(button);
  });

  $('#object-count').textContent = `${filtered.length} OBJECTS`;
}

objectSearch.addEventListener('input', renderObjectLibrary);

// ============================================================
// 13. COLOUR PALETTE
// ============================================================

const colors = [
  '#b9a5ff', '#8d9fff', '#78baff', '#b0e8ff',
  '#8de5ca', '#50c9b0', '#a6d7a2', '#e8f0ba',
  '#ffc6a5', '#ff997d', '#f59fc4', '#e7b4ed',
  '#e8d0a7', '#f6e9a8', '#d9a45c', '#c6cbd8',
  '#f4f0e8', '#777987', '#273451', '#34343c'
];

function renderPalette() {
  paletteElement.innerHTML = '';

  colors.forEach(color => {
    const button = document.createElement('button');

    button.className = 'color-swatch';
    button.style.background = color;
    button.title = color;

    button.classList.toggle(
      'active',
      color.toLowerCase() === state.color.toLowerCase()
    );

    button.addEventListener('click', () => {
      state.color = color;
      customColorInput.value = color;
      updateObject();
    });

    paletteElement.appendChild(button);
  });
}

renderPalette();

// ============================================================
// 14. PRESET AND CONTROL EVENT HANDLERS
// ============================================================

// Material selection.
materialSelect.addEventListener('change', () => {
  state.material = materialSelect.value;
  updateObject();
});

// Custom colour selection.
customColorInput.addEventListener('input', () => {
  state.color = customColorInput.value;
  updateObject();
  renderPalette();
});

// Wireframe overlay.
wireframeToggle.addEventListener('change', () => {
  state.wireframeOverlay = wireframeToggle.checked;
  updateWireframe();
});

// Background selection.
document.querySelectorAll('.background-choice').forEach(button => {
  button.addEventListener('click', () => {
    state.background = button.dataset.background;
    scene.background.set(state.background);

    document.querySelectorAll('.background-choice').forEach(item =>
      item.classList.remove('active')
    );

    button.classList.add('active');
  });
});

// Object scale.
scaleInput.addEventListener('input', () => {
  state.scale = Number(scaleInput.value);

  if (currentObject) {
    currentObject.scale.setScalar(state.scale);
  }

  $('#scale-value').textContent = state.scale.toFixed(2);
});

// Vertical position.
positionInput.addEventListener('input', () => {
  state.positionY = Number(positionInput.value);

  if (currentObject) {
    currentObject.position.y = state.positionY;
  }

  $('#position-value').textContent = state.positionY.toFixed(2);
});

// Object rotation.
rotationInput.addEventListener('input', () => {
  state.rotation = Number(rotationInput.value);

  if (currentObject) {
    currentObject.rotation.y = THREE.MathUtils.degToRad(state.rotation);
  }

  $('#rotation-value').textContent = `${state.rotation}°`;
});

// Automatic rotation.
autoRotateInput.addEventListener('change', () => {
  state.autoRotate = autoRotateInput.checked;
});

// Lighting preset.
lightingSelect.addEventListener('change', () => {
  state.lighting = lightingSelect.value;
  updateLighting();
});

// Lighting intensity.
lightIntensityInput.addEventListener('input', () => {
  state.lightIntensity = Number(lightIntensityInput.value);

  $('#light-value').textContent = state.lightIntensity.toFixed(1);

  updateLighting();
});

// ============================================================
// 15. RANDOMIZE
// ============================================================

// Select a random object, material, colour and background.
// The result is then applied through the same update functions.

function randomize() {
  const randomItem = array =>
    array[Math.floor(Math.random() * array.length)];

  state.objectId = randomItem(objectDefinitions).id;

  state.material = randomItem([
    'matte', 'glossy', 'pearl', 'chrome', 'glass'
  ]);

  state.color = randomItem(colors);

  state.background = randomItem([
    '#08090d', '#f4f0e8'
  ]);

  state.scale = 0.8 + Math.random() * 0.6;
  state.positionY = (Math.random() - 0.5) * 0.5;
  state.rotation = Math.floor(Math.random() * 360);

  materialSelect.value = state.material;
  customColorInput.value = state.color;
  scaleInput.value = state.scale;
  positionInput.value = state.positionY;
  rotationInput.value = state.rotation;

  $('#scale-value').textContent = state.scale.toFixed(2);
  $('#position-value').textContent = state.positionY.toFixed(2);
  $('#rotation-value').textContent = `${state.rotation}°`;

  scene.background.set(state.background);

  document.querySelectorAll('.background-choice').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.background === state.background
    );
  });

  renderPalette();
  updateObject();
}

$('#randomize').addEventListener('click', randomize);

// ============================================================
// 16. RESET
// ============================================================

function reset() {
  Object.assign(state, {
    objectId: 'torus-classic',
    material: 'matte',
    color: '#b9a5ff',
    background: '#08090d',
    scale: 1,
    positionY: 0,
    rotation: 0,
    autoRotate: true,
    wireframeOverlay: false,
    lighting: 'studio',
    lightIntensity: 3
  });

  materialSelect.value = state.material;
  wireframeToggle.checked = false;
  customColorInput.value = state.color;
  scaleInput.value = state.scale;
  positionInput.value = state.positionY;
  rotationInput.value = state.rotation;
  autoRotateInput.checked = true;
  lightingSelect.value = state.lighting;
  lightIntensityInput.value = state.lightIntensity;

  $('#scale-value').textContent = '1.00';
  $('#position-value').textContent = '0.00';
  $('#rotation-value').textContent = '0°';
  $('#light-value').textContent = '3.0';

  scene.background.set(state.background);

  document.querySelectorAll('.background-choice').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.background === state.background
    );
  });

  camera.position.set(0, 0, 4);
  controls.target.set(0, 0, 0);
  controls.update();

  updateLighting();
  renderPalette();
  updateObject();
}

$('#reset').addEventListener('click', reset);

// ============================================================
// 17. CURATED PRESETS
// ============================================================

// These presets provide a few useful starting configurations.
// The randomize button is separate from these curated combinations.

const presets = [
  {
    name: 'Liquid Lavender',
    objectId: 'torus-classic',
    material: 'pearl',
    color: '#b9a5ff',
    background: '#08090d'
  },
  {
    name: 'Mint Geometry',
    objectId: 'ico',
    material: 'matte',
    color: '#8de5ca',
    background: '#f4f0e8'
  },
  {
    name: 'Chrome Obsession',
    objectId: 'rings-three',
    material: 'chrome',
    color: '#c6cbd8',
    background: '#08090d'
  },
  {
    name: 'Glass Architecture',
    objectId: 'mobius',
    material: 'glass',
    color: '#b0e8ff',
    background: '#08090d'
  },
  {
    name: 'Soft Minimalism',
    objectId: 'sphere',
    material: 'matte',
    color: '#e8d0a7',
    background: '#f4f0e8'
  },
  {
    name: 'Midnight Sculpture',
    objectId: 'torus-triple',
    material: 'glossy',
    color: '#8d9fff',
    background: '#08090d'
  },
  {
    name: 'Ice Crystal',
    objectId: 'crystal',
    material: 'glass',
    color: '#b0e8ff',
    background: '#08090d'
  },
  {
    name: 'Coral Bloom',
    objectId: 'sphere-triple',
    material: 'glossy',
    color: '#ff997d',
    background: '#f4f0e8'
  },
  {
    name: 'Pearl Dreams',
    objectId: 'mobius-wide',
    material: 'pearl',
    color: '#f4f0e8',
    background: '#08090d'
  },
  {
    name: 'Monochrome Form',
    objectId: 'lattice',
    material: 'wireframe',
    color: '#c6cbd8',
    background: '#08090d'
  }
];

// Make presets accessible in the browser console for now.
// We will build a dedicated preset selector into the UI next.
window.FORM_PRESETS = presets;

// ============================================================
// 18. WALLPAPER EXPORT
// ============================================================

// Device dimensions are expressed in physical output pixels.
// They are not dependent on the browser's current canvas size.

// ============================================================
// 18. WALLPAPER EXPORT
// ============================================================

const exportSizes = {
  iphone16: [1320, 2868],
  iphone17: [1320, 2868],
  mac14: [3024, 1964],
  mac16: [3456, 2234]
};

$('#export').addEventListener('click', () => {
  exportDialog.showModal();
});

$('#close-dialog').addEventListener('click', () => {
  exportDialog.close();
});

$('#export-size').addEventListener('change', () => {
  $('#custom-resolution').hidden =
    $('#export-size').value !== 'custom';
});

// Fit the complete sculpture inside the target aspect ratio.

// Fit the object to the export dimensions without changing its proportions
// or moving the camera. Only reduce its scale when absolutely necessary.

function fitObjectToExport(aspect) {
  if (!currentObject) return null;

  const originalScale = currentObject.scale.clone();

  // Update the camera to the export aspect ratio,
  // but DO NOT change its position or zoom.
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);

  // Mac exports: preserve the exact preview scale and zoom.
  // Only portrait exports need automatic scale fitting.
  if (aspect >= 1) {
    return originalScale;
  }

  const margin = 0.88;

  function fitsInFrame(factor) {
    currentObject.scale
      .copy(originalScale)
      .multiplyScalar(factor);

    currentObject.updateWorldMatrix(true, true);

    const bounds = new THREE.Box3().setFromObject(currentObject);

    if (bounds.isEmpty()) return true;

    const corners = [
      [bounds.min.x, bounds.min.y, bounds.min.z],
      [bounds.min.x, bounds.min.y, bounds.max.z],
      [bounds.min.x, bounds.max.y, bounds.min.z],
      [bounds.min.x, bounds.max.y, bounds.max.z],
      [bounds.max.x, bounds.min.y, bounds.min.z],
      [bounds.max.x, bounds.min.y, bounds.max.z],
      [bounds.max.x, bounds.max.y, bounds.min.z],
      [bounds.max.x, bounds.max.y, bounds.max.z]
    ];

    for (const [x, y, z] of corners) {
      const point = new THREE.Vector3(x, y, z);
      point.project(camera);

      if (
        point.z < -1 ||
        point.z > 1 ||
        Math.abs(point.x) > margin ||
        Math.abs(point.y) > margin
      ) {
        return false;
      }
    }

    return true;
  }

  // Preserve the selected scale if it already fits.
  if (fitsInFrame(1)) {
    currentObject.scale.copy(originalScale);
    currentObject.updateWorldMatrix(true, true);
    return originalScale;
  }

  // Find the largest uniform scale that fits the phone.
  let low = 0;
  let high = 1;

  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;

    if (fitsInFrame(middle)) {
      low = middle;
    } else {
      high = middle;
    }
  }

  currentObject.scale
    .copy(originalScale)
    .multiplyScalar(low);

  currentObject.updateWorldMatrix(true, true);

  return originalScale;
}




// Reuse the original renderer to preserve its environment map.

async function renderWallpaper(width, height) {
  const previousCameraPosition = camera.position.clone();
  const previousTarget = controls.target.clone();
  const previousAspect = camera.aspect;

  const previousObjectScale = currentObject
    ? currentObject.scale.clone()
    : null;

  const previousRendererSize = new THREE.Vector2();
  renderer.getSize(previousRendererSize);

  const previousPixelRatio = renderer.getPixelRatio();

  const previewWidth = previewElement.clientWidth;
  const previewHeight = previewElement.clientHeight;

  try {
    // Render at the exact physical output dimensions.
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);

    // Preserve Mac zoom; fit portrait exports only when necessary.
    fitObjectToExport(width / height);

    renderer.render(scene, camera);

    const blob = await new Promise((resolve, reject) => {
      renderer.domElement.toBlob((result) => {
        if (!result) {
          reject(new Error('Could not create PNG image.'));
          return;
        }

        resolve(result);
      }, 'image/png');
    });

    return blob;

  } finally {
    // Restore the original sculpture scale.
    if (currentObject && previousObjectScale) {
      currentObject.scale.copy(previousObjectScale);
      currentObject.updateWorldMatrix(true, true);
    }

    // Restore the original camera and composition.
    camera.position.copy(previousCameraPosition);
    camera.aspect = previousAspect;
    camera.updateProjectionMatrix();

    controls.target.copy(previousTarget);
    controls.update();

    // Restore the preview renderer.
    renderer.setPixelRatio(previousPixelRatio);

    renderer.setSize(
      previewWidth || previousRendererSize.x,
      previewHeight || previousRendererSize.y,
      false
    );

    renderer.render(scene, camera);
  }
}



$('#confirm-export').addEventListener('click', async () => {
  const preset = $('#export-size').value;

  let width;
  let height;

  if (preset === 'custom') {
    width = Number($('#export-width').value);
    height = Number($('#export-height').value);
  } else {
    [width, height] = exportSizes[preset];
  }

  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 320 ||
    height < 320 ||
    width > 8000 ||
    height > 8000
  ) {
    $('#export-status').textContent =
      'Please enter valid dimensions between 320 and 8000 pixels.';
    return;
  }

  const button = $('#confirm-export');

  button.disabled = true;
  button.textContent = 'Rendering...';

  $('#export-status').textContent =
    `Generating ${width} × ${height} PNG...`;

  try {
    const blob = await renderWallpaper(width, height);

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `FORM-${width}x${height}.png`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    $('#export-status').textContent =
      'Wallpaper generated successfully.';

  } catch (error) {
    console.error('Wallpaper export failed:', error);

    $('#export-status').textContent =
      `Export failed: ${error.message}`;

  } finally {
    button.disabled = false;
    button.textContent = 'Generate PNG';
  }
});

// ============================================================
// 19. ANIMATION LOOP
// ============================================================

// The animation loop runs continuously using requestAnimationFrame.
// It updates the camera controls, rotates the object if enabled,
// and renders the latest version of the scene.

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  controls.update();

  if (state.autoRotate && currentObject) {
    currentObject.rotation.y += delta * 0.35;
  }

  renderer.render(scene, camera);
}

// ============================================================
// 20. RESPONSIVE RESIZING
// ============================================================

// ============================================================
// 20. RESPONSIVE RESIZING
// ============================================================

function resizePreview() {
  const width = previewElement.clientWidth;
  const height = previewElement.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
}

const resizeObserver = new ResizeObserver(resizePreview);
resizeObserver.observe(previewElement);

window.addEventListener('resize', resizePreview);

// ============================================================
// 21. INITIALIZE THE APPLICATION
// ============================================================

// Render the initial object library and colour palette.
// Create the first 3D object and start the animation loop.

renderObjectLibrary();
renderPalette();
updateObject();
animate();

console.log('FORM Wallpaper Studio initialized.');
console.log(`${objectDefinitions.length} geometry variations loaded.`);
