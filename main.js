import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Configuration for all flavors (colors from tin_specs.yaml)
const flavors = {
    earlgrey_cut: { file: 'earlgrey_cut.png', color: 0x19218d, lid: 'lid_earlgrey.png' },
    lichee_cut: { file: 'lichee_cut.png', color: 0xcf0000, lid: 'lid_lichee.png' },
    english_cut: { file: 'english_cut.png', color: 0xf66d2a, lid: 'lid_english.png' },
    genmaicha_cut: { file: 'genmaicha_cut.png', color: 0x523125, lid: 'lid_genmaicha.png' },
    georgian_cut: { file: 'georgian_cut.png', color: 0x00993e, lid: 'lid_georgian.png' },
    jasmine_cut: { file: 'jasmine_cut.png', color: 0xffa400, lid: 'lid_jasmine.png' },
    matcha_cut: { file: 'matcha_cut.png', color: 0xadd086, lid: 'lid_matcha.png' },
    moroccan_cut: { file: 'moroccan_cut.png', color: 0x9fe4d3, lid: 'lid_moroccan.png' },
    oolong_cut: { file: 'oolong_cut.png', color: 0xede6e2, lid: 'lid_oolong.png' }
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd9d9d9);

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 12, 24);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 2.6, 0);

// Lighting
const hemi = new THREE.HemisphereLight(0xffffff, 0xbcbcbc, 0.95);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
keyLight.position.set(10, 16, 12);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xffffff, 0.75);
fillLight.position.set(-12, 9, 8);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 0.65);
rimLight.position.set(-8, 12, -14);
scene.add(rimLight);

const tinGroup = new THREE.Group();
scene.add(tinGroup);

const textureLoader = new THREE.TextureLoader();
const metalOpts = { roughness: 0.42, metalness: 0.26 };

// Shared Materials that will be updated dynamically
const bodyTexMat = new THREE.MeshStandardMaterial({ ...metalOpts });
const solidMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...metalOpts });
const lidTopMat = new THREE.MeshStandardMaterial({ ...metalOpts });
const logoMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    roughness: 0.72,
    metalness: 0.02,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
});

// 1. MAIN BODY
const bodyGeo = new THREE.CylinderGeometry(4.95, 4.95, 4.4, 64);
const body = new THREE.Mesh(bodyGeo, [bodyTexMat, solidMat, solidMat]);
body.position.y = 2.2; 
tinGroup.add(body);

// 2. LID SKIRT / RIM
const lidSkirtGeo = new THREE.CylinderGeometry(5.02, 5.02, 0.8, 64, 1, true); 
const lidSkirt = new THREE.Mesh(lidSkirtGeo, solidMat);
lidSkirt.position.y = 4.8; 
tinGroup.add(lidSkirt);

// 3. LID TOP EDGE
const lidRingGeo = new THREE.RingGeometry(4.7, 5.02, 64);
const lidRing = new THREE.Mesh(lidRingGeo, solidMat);
lidRing.rotation.x = -Math.PI / 2;
lidRing.position.y = 5.2;
tinGroup.add(lidRing);

// 4. LID EMBOSS ZONE
const lidEmbossGeo = new THREE.CylinderGeometry(4.7, 4.7, 0.05, 64);
const lidEmboss = new THREE.Mesh(lidEmbossGeo, [solidMat, lidTopMat, solidMat]);
lidEmboss.position.y = 5.225;
lidEmboss.rotation.y = -Math.PI / 2;
tinGroup.add(lidEmboss);

// 5. LID GRAPHICS LAYER (Transparent plane for white graphics)
const logoGeo = new THREE.CircleGeometry(4.7, 128); // exact emboss circle, properly cropped
const logoMesh = new THREE.Mesh(logoGeo, logoMat);
logoMesh.rotation.x = -Math.PI / 2;
logoMesh.rotation.z = -Math.PI / 2; // Align graphic with the front of the tin
logoMesh.position.y = 5.251;
tinGroup.add(logoMesh);

// 6. BOTTOM RIM
const bottomRimGeo = new THREE.TorusGeometry(4.9, 0.05, 16, 64);
const bottomRim = new THREE.Mesh(bottomRimGeo, solidMat);
bottomRim.rotation.x = -Math.PI / 2;
bottomRim.position.y = 0.05;
tinGroup.add(bottomRim);

// Dynamic update function
window.changeDesign = function(flavorKey) {
    const config = flavors[flavorKey];
    
    // Update base colors
    solidMat.color.setHex(config.color);
    lidTopMat.color.setHex(config.color);
    
    // Update body texture
    textureLoader.load('textures/' + config.file, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;

        const isCut = flavorKey.endsWith('_cut');
        if (isCut) {
            // Cut versions: even stronger vertical compression
            tex.repeat.set(1, 0.94);
            tex.offset.set(0, 0.01);
        } else {
            tex.repeat.set(1, 0.75);
            tex.offset.set(0, 0.06);
        }

        bodyTexMat.map = tex;
        bodyTexMat.needsUpdate = true;
    });

    // Update lid graphics on a pure white transparent layer to prevent color tinting
    if (config.lid) {
        textureLoader.load('textures/' + config.lid, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
            logoMat.map = tex;
            logoMat.needsUpdate = true;
            logoMesh.scale.set(1, 1, 1); // 100% size of lid emboss
            logoMesh.visible = true;
        });
    } else {
        // Fallback to generic white logo
        textureLoader.load('textures/logo-bird-white.png', (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
            logoMat.map = tex;
            logoMat.needsUpdate = true;
            logoMesh.scale.set(0.65, 0.65, 1); // Scale generic bird to 65%
            logoMesh.visible = true;
        });
    }
    
    // The underlying material should NEVER have a texture map directly,
    // otherwise the solid navy blue color mathematically multiplies and tints the white pixels.
    lidTopMat.map = null; 
    lidTopMat.needsUpdate = true;
};

window.selectPreview = function(button, flavorKey) {
    document.querySelectorAll('.preview-btn').forEach(el => el.classList.remove('active'));
    button.classList.add('active');
    window.changeDesign(flavorKey);
};

// Initialize with Lichee Cut
window.changeDesign('lichee_cut');

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();
