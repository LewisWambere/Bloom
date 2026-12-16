
// ========================================
// BLOOM - 3D FLOWER GARDEN
// ========================================

// 1. Get our canvas
const canvas = document.getElementById("gardenCanvas");

// 2. Create the 3D scene
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x100b18);

scene.fog = new THREE.FogExp2(0x100b18, 0.035);

// 3. Create the camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 5, 13);
camera.lookAt(0, 2, 0);

// 4. Create the renderer
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

// 5. Lighting
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.7
);

scene.add(ambientLight);

const moonLight = new THREE.PointLight(
    0xdca2ff,
    2,
    30
);

moonLight.position.set(0, 8, 4);
scene.add(moonLight);

// 6. Create the ground
const groundGeometry = new THREE.PlaneGeometry(200, 200);

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x19251d,
    roughness: 1
});

const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.1;

scene.add(ground);


// ========================================
// FLOWER GENERATOR
// ========================================

const flowers = [];

function createFlower(x, z, color) {

    const flowerGroup = new THREE.Group();

    // Stem
    const stemGeometry = new THREE.CylinderGeometry(
        0.035,
        0.05,
        2.5,
        8
    );

    const stemMaterial = new THREE.MeshStandardMaterial({
        color: 0x47764a
    });

    const stem = new THREE.Mesh(
        stemGeometry,
        stemMaterial
    );

    stem.position.y = 1.25;

    flowerGroup.add(stem);

    // Flower head
    const head = new THREE.Group();

    head.position.y = 2.5;

    // Petals
    const petalGeometry = new THREE.SphereGeometry(
        0.38,
        16,
        12
    );

    petalGeometry.scale(0.8, 1.4, 0.45);

    const petalMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.5,
        emissive: color,
        emissiveIntensity: 0.15
    });

    for (let i = 0; i < 8; i++) {

        const angle = (i / 8) * Math.PI * 2;

        const petal = new THREE.Mesh(
            petalGeometry,
            petalMaterial
        );

        petal.position.set(
            Math.cos(angle) * 0.35,
            0,
            Math.sin(angle) * 0.35
        );

        petal.rotation.z = -Math.PI / 2;
        petal.rotation.y = -angle;

        head.add(petal);
    }

    // Flower centre
    const centreGeometry = new THREE.SphereGeometry(
        0.22,
        16,
        16
    );

    const centreMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd77a,
        emissive: 0xffbd4a,
        emissiveIntensity: 1
    });

    const centre = new THREE.Mesh(
        centreGeometry,
        centreMaterial
    );

    head.add(centre);

    flowerGroup.add(head);

    // Position the flower
    flowerGroup.position.set(x, 0, z);

    scene.add(flowerGroup);

    flowers.push({
        group: flowerGroup,
        head: head,
        originalY: 2.5,
        phase: Math.random() * Math.PI * 2
    });
}


// ========================================
// PLANT FLOWERS
// ========================================

const flowerColors = [
    0xf18bb6,
    0xe7a1d2,
    0xd9a5ff,
    0xffc0cb,
    0xf6b5a5
];

for (let i = 0; i < 45; i++) {

    const x = (Math.random() - 0.5) * 24;

    const z = (Math.random() - 0.5) * 18;

    const color = flowerColors[
        Math.floor(Math.random() * flowerColors.length)
    ];

    createFlower(x, z, color);
}


// ========================================
// FIREFLIES / PARTICLES
// ========================================

const particleCount = 350;

const particleGeometry = new THREE.BufferGeometry();

const positions = new Float32Array(
    particleCount * 3
);

for (let i = 0; i < particleCount; i++) {

    positions[i * 3] = (Math.random() - 0.5) * 30;

    positions[i * 3 + 1] = Math.random() * 10;

    positions[i * 3 + 2] = (Math.random() - 0.5) * 25;
}

particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
);

const particleMaterial = new THREE.PointsMaterial({
    color: 0xffd9eb,
    size: 0.055,
    transparent: true,
    opacity: 0.8
});

const particles = new THREE.Points(
    particleGeometry,
    particleMaterial
);

scene.add(particles);


// ========================================
// ANIMATION LOOP
// ========================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Gently move the flowers
    flowers.forEach((flower) => {

        flower.head.rotation.z =
            Math.sin(time * 1.2 + flower.phase) * 0.08;

        flower.head.rotation.x =
            Math.sin(time * 0.8 + flower.phase) * 0.05;

    });

    // Move the particles
    particles.rotation.y = time * 0.015;

    // Gentle camera movement
    camera.position.x = Math.sin(time * 0.15) * 0.5;

    camera.lookAt(0, 2, 0);

    renderer.render(scene, camera);
}

animate();


// ========================================
// RESIZE HANDLING
// ========================================

window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});


// ========================================
// MAKE A WISH INTERACTION
// ========================================

const wishButton = document.getElementById("bloomButton");

wishButton.addEventListener("click", () => {

    // Create a burst of glowing particles
    const burstCount = 80;

    const burstGeometry = new THREE.BufferGeometry();

    const burstPositions = new Float32Array(
        burstCount * 3
    );

    for (let i = 0; i < burstCount; i++) {

        burstPositions[i * 3] = (Math.random() - 0.5) * 3;

        burstPositions[i * 3 + 1] = 2 + Math.random() * 3;

        burstPositions[i * 3 + 2] = (Math.random() - 0.5) * 3;

    }

    burstGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(burstPositions, 3)
    );

    const burstMaterial = new THREE.PointsMaterial({
        color: 0xffc1df,
        size: 0.12,
        transparent: true,
        opacity: 1
    });

    const burst = new THREE.Points(
        burstGeometry,
        burstMaterial
    );

    scene.add(burst);

    wishButton.textContent = "Muna, your wish is beautiful ♡";

    setTimeout(() => {

        scene.remove(burst);

        burstGeometry.dispose();
        burstMaterial.dispose();

        wishButton.textContent = "Make another wish, Muna ✨";

    }, 3000);

});
