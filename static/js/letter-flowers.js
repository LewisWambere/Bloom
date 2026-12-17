// ========================================
// BLOOM - FLOWERS FOR MUNA'S LETTER
// ========================================
// The garden's flowers (same stem, 8 petals, glowing gold centre, colour
// palette and sway) re-planted around the letter on a transparent canvas.
// garden.js can't be loaded here: it builds its own opaque scene, ground and
// wish button at load time. Requires Three.js r128 (loaded before this file).

(function () {
    "use strict";

    var canvas = document.getElementById("letterFlowers");

    if (!canvas) {
        return;
    }

    if (typeof THREE === "undefined") {
        console.warn("Letter flowers: Three.js did not load, so the letter is shown without flowers.");
        return;
    }

    var renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true,
            powerPreference: "low-power"
        });
    } catch (error) {
        console.warn("Letter flowers: WebGL is unavailable, so the letter is shown without flowers.", error);
        return;
    }

    renderer.setClearColor(0x000000, 0);

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Same palette as garden.js
    var flowerColors = [0xf18bb6, 0xe7a1d2, 0xd9a5ff, 0xffc0cb, 0xf6b5a5];
    var petalColors = [0xffc0cb, 0xf6b5a5, 0xf18bb6, 0xe7a1d2, 0xd9a5ff, 0xffd77a];

    var CAM_Z = 14;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);
    camera.position.set(0, 0, CAM_Z);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    var moonLight = new THREE.PointLight(0xdca2ff, 1.1, 40);
    moonLight.position.set(0, 4, 10);
    scene.add(moonLight);


    // ========================================
    // HELPERS
    // ========================================

    // Seeded random so the arrangement is identical on every visit and resize
    function makeRandom(seed) {
        return function () {
            seed = (seed + 0x6d2b79f5) | 0;
            var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function clamp01(value) {
        return Math.min(1, Math.max(0, value));
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function easeOutBack(t) {
        var c1 = 1.4;
        var c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    function safeScale(value) {
        return Math.max(value, 0.0001);
    }

    // Soft round glow used for flower halos and fireflies
    function makeGlowTexture() {
        var size = 64;
        var glowCanvas = document.createElement("canvas");
        glowCanvas.width = size;
        glowCanvas.height = size;

        var context = glowCanvas.getContext("2d");
        var gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);

        gradient.addColorStop(0, "rgba(255,255,255,1)");
        gradient.addColorStop(0.35, "rgba(255,255,255,0.35)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");

        context.fillStyle = gradient;
        context.fillRect(0, 0, size, size);

        return new THREE.CanvasTexture(glowCanvas);
    }


    // ========================================
    // SHARED FLOWER PARTS (same shapes as garden.js)
    // ========================================

    var glowTexture = makeGlowTexture();

    var stemGeometry = new THREE.CylinderGeometry(0.035, 0.05, 1, 8);
    stemGeometry.translate(0, 0.5, 0); // stem grows upward from its base

    var stemMaterial = new THREE.MeshStandardMaterial({ color: 0x47764a });

    var petalGeometry = new THREE.SphereGeometry(0.38, 16, 12);
    petalGeometry.scale(0.8, 1.4, 0.45);

    var centreGeometry = new THREE.SphereGeometry(0.22, 16, 16);

    var centreMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd77a,
        emissive: 0xffbd4a,
        emissiveIntensity: 1
    });

    var petalMaterials = flowerColors.map(function (color) {
        return new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.5,
            emissive: color,
            emissiveIntensity: 0.15
        });
    });

    var haloMaterials = flowerColors.map(function (color) {
        return new THREE.SpriteMaterial({
            map: glowTexture,
            color: color,
            transparent: true,
            opacity: 0.25,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
    });


    // ========================================
    // FLOWER GENERATOR
    // ========================================

    var flowers = [];
    var flowerLayer = new THREE.Group();
    scene.add(flowerLayer);

    function createFlower(options) {
        var colorIndex = options.colorIndex;

        // root = the stem's pivot at the bottom edge of the screen
        var root = new THREE.Group();
        root.position.set(options.x, options.baseY, options.z);

        var stem = new THREE.Mesh(stemGeometry, stemMaterial);
        stem.scale.set(options.scale, options.stemLength, options.scale);
        root.add(stem);

        // head sits on top of the stem and opens after the stem has grown
        var head = new THREE.Group();
        head.position.y = options.stemLength;
        root.add(head);

        // bloom is tilted to face the viewer (garden.js is viewed from above)
        var bloom = new THREE.Group();
        bloom.scale.setScalar(options.scale);
        bloom.userData.baseScale = options.scale;
        head.add(bloom);

        for (var i = 0; i < 8; i++) {
            var angle = (i / 8) * Math.PI * 2;
            var petal = new THREE.Mesh(petalGeometry, petalMaterials[colorIndex]);

            petal.position.set(Math.cos(angle) * 0.35, 0, Math.sin(angle) * 0.35);
            petal.rotation.z = -Math.PI / 2;
            petal.rotation.y = -angle;

            bloom.add(petal);
        }

        // slightly larger and lifted toward the viewer so the gold centre shows
        var centre = new THREE.Mesh(centreGeometry, centreMaterial);
        centre.scale.setScalar(1.4);
        centre.position.y = 0.1;
        bloom.add(centre);

        var halo = new THREE.Sprite(haloMaterials[colorIndex].clone());
        halo.scale.setScalar(options.scale * 4.2);
        halo.position.z = -0.15;
        head.add(halo);

        flowerLayer.add(root);

        flowers.push({
            root: root,
            head: head,
            bloom: bloom,
            halo: halo,
            tilt: options.tilt,
            lean: options.lean,
            phase: options.phase,
            delay: options.delay,
            haloOpacity: options.haloOpacity
        });
    }

    function clearFlowers() {
        flowers.forEach(function (flower) {
            flower.halo.material.dispose(); // geometries and other materials are shared
        });

        flowers.length = 0;

        while (flowerLayer.children.length) {
            flowerLayer.remove(flowerLayer.children[0]);
        }
    }


    // ========================================
    // LAYOUT - around and behind the letter
    // ========================================

    var viewWidth = 0;
    var viewHeight = 0;
    var hasBloomedOnce = false;
    var lastLayoutWidth = 0;

    function measureView() {
        viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z;
        viewWidth = viewHeight * camera.aspect;
    }

    function plantFlowers() {
        clearFlowers();

        var rand = makeRandom(20260);
        var narrow = window.innerWidth < 700;
        var pxPerUnit = window.innerWidth / viewWidth;

        // the letter card is max 550px wide, centred, with 25px page padding
        var cardHalf = Math.min(275, (window.innerWidth - 50) / 2) / pxPerUnit;
        var sideSpace = viewWidth / 2 - cardHalf;
        var wideLayout = !narrow && sideSpace >= 2.2;

        var baseY = -viewHeight / 2 - 1;
        var plantIndex = 0;

        function plant(screenX, headY, scale, z) {
            // screenX is where it should appear on screen, so undo perspective
            var depthFactor = (CAM_Z - z) / CAM_Z;
            var stemLength = Math.max(headY - baseY, 1.2);
            var dir = screenX < 0 ? -1 : 1;

            createFlower({
                x: screenX * depthFactor,
                z: z,
                baseY: baseY,
                stemLength: stemLength,
                scale: scale,
                colorIndex: Math.floor(rand() * flowerColors.length),
                tilt: 0.95 + rand() * 0.35,
                lean: dir * (0.02 + rand() * 0.08) * (rand() < 0.3 ? -1 : 1),
                phase: rand() * Math.PI * 2,
                delay: hasBloomedOnce ? -10 : 0.5 + plantIndex * 0.12 + rand() * 0.3,
                haloOpacity: (0.45 + rand() * 0.35) * (narrow ? 0.6 : 1)
            });

            plantIndex += 1;
        }

        var bottom = -viewHeight / 2;

        if (wideLayout) {
            var perSide = 7;
            var innerEdge = cardHalf + 0.5;
            var outerEdge = viewWidth / 2 - 0.4;

            [-1, 1].forEach(function (side) {
                for (var i = 0; i < perSide; i++) {
                    var x = side * (innerEdge + (outerEdge - innerEdge) * rand());
                    var headY = bottom + 1 + (viewHeight - 2.6) * Math.pow(rand(), 1.25);
                    var z = -3.5 + rand() * 4;

                    plant(x, headY, 0.8 + rand() * 0.45, z);
                }
            });
        } else {
            // phones and narrow windows: a bed along the bottom plus edge flowers
            var bedCount = 6;

            for (var k = 0; k < bedCount; k++) {
                var bedX = (-0.5 + (k + 0.2 + rand() * 0.6) / bedCount) * (viewWidth - 0.6);
                plant(bedX, bottom + 0.1 + rand() * 1.5, 0.62 + rand() * 0.25, -1 + rand() * 1.5);
            }

            [-1, 1].forEach(function (side) {
                [0.2, 0.55].forEach(function (heightFraction) {
                    var edgeX = side * (viewWidth / 2 - 0.25);
                    var edgeY = bottom + viewHeight * (heightFraction + rand() * 0.15);

                    plant(edgeX, edgeY, 0.6 + rand() * 0.2, -2 + rand());
                });
            });
        }

        plantPetals(narrow);
        plantFireflies(narrow);

        hasBloomedOnce = true;
    }


    // ========================================
    // FLOATING PETALS (one InstancedMesh = one draw call)
    // ========================================

    var petalDrift = null;
    var driftDummy = new THREE.Object3D();
    var driftColor = new THREE.Color();

    function plantPetals(narrow) {
        if (petalDrift) {
            scene.remove(petalDrift.mesh);
            petalDrift.mesh.geometry.dispose();
            petalDrift.mesh.material.dispose();
            petalDrift = null;
        }

        var count = narrow ? 12 : 28;
        var rand = makeRandom(777);

        var geometry = new THREE.SphereGeometry(0.14, 10, 8);
        geometry.scale(1, 1.55, 0.3);

        var material = new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        var mesh = new THREE.InstancedMesh(geometry, material, count);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.frustumCulled = false;

        var items = [];

        for (var i = 0; i < count; i++) {
            items.push({
                x: (rand() - 0.5) * viewWidth,
                y: (rand() - 0.5) * viewHeight,
                z: -2 + rand() * 4,
                fall: 0.18 + rand() * 0.22,
                swayAmount: 0.4 + rand() * 0.7,
                swaySpeed: 0.3 + rand() * 0.4,
                phase: rand() * Math.PI * 2,
                spin: 0.3 + rand() * 0.6,
                size: 0.7 + rand() * 0.8
            });

            driftColor.setHex(petalColors[Math.floor(rand() * petalColors.length)]);
            mesh.setColorAt(i, driftColor);
        }

        mesh.instanceColor.needsUpdate = true;
        scene.add(mesh);

        petalDrift = { mesh: mesh, items: items };
        updatePetals(0, 0);
    }

    function updatePetals(time, delta) {
        if (!petalDrift) {
            return;
        }

        var items = petalDrift.items;

        for (var i = 0; i < items.length; i++) {
            var item = items[i];

            item.y -= item.fall * delta;

            if (item.y < -viewHeight / 2 - 0.6) {
                item.y = viewHeight / 2 + 0.6;
                item.x = (Math.random() - 0.5) * viewWidth;
            }

            driftDummy.position.set(
                item.x + Math.sin(time * item.swaySpeed + item.phase) * item.swayAmount,
                item.y,
                item.z
            );
            driftDummy.rotation.set(
                time * item.spin + item.phase,
                time * item.spin * 0.7,
                Math.sin(time * item.swaySpeed + item.phase) * 0.8
            );
            driftDummy.scale.setScalar(item.size);
            driftDummy.updateMatrix();

            petalDrift.mesh.setMatrixAt(i, driftDummy.matrix);
        }

        petalDrift.mesh.instanceMatrix.needsUpdate = true;
    }


    // ========================================
    // FIREFLIES (soft golden glints)
    // ========================================

    var fireflies = null;

    function plantFireflies(narrow) {
        if (fireflies) {
            scene.remove(fireflies.points);
            fireflies.points.geometry.dispose();
            fireflies.points.material.dispose();
            fireflies = null;
        }

        var count = narrow ? 24 : 60;
        var rand = makeRandom(99);
        var positions = new Float32Array(count * 3);
        var origins = [];

        for (var i = 0; i < count; i++) {
            var origin = {
                x: (rand() - 0.5) * viewWidth,
                y: (rand() - 0.5) * viewHeight,
                z: -3 + rand() * 4,
                phase: rand() * Math.PI * 2,
                speed: 0.25 + rand() * 0.4
            };

            origins.push(origin);
            positions[i * 3] = origin.x;
            positions[i * 3 + 1] = origin.y;
            positions[i * 3 + 2] = origin.z;
        }

        var geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

        var material = new THREE.PointsMaterial({
            map: glowTexture,
            color: 0xffd9a0,
            size: 0.32,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        var points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        scene.add(points);

        fireflies = { points: points, origins: origins, positions: positions };
    }

    function updateFireflies(time) {
        if (!fireflies) {
            return;
        }

        var origins = fireflies.origins;
        var positions = fireflies.positions;

        for (var i = 0; i < origins.length; i++) {
            var o = origins[i];

            positions[i * 3] = o.x + Math.sin(time * o.speed + o.phase) * 0.5;
            positions[i * 3 + 1] = o.y + Math.cos(time * o.speed * 0.8 + o.phase) * 0.45;
        }

        fireflies.points.geometry.attributes.position.needsUpdate = true;
        fireflies.points.material.opacity = 0.65 + Math.sin(time * 1.3) * 0.15;
    }


    // ========================================
    // ANIMATION
    // ========================================

    var elapsed = 0;
    var lastFrame = 0;
    var frameId = 0;

    function updateScene(time, delta) {
        flowers.forEach(function (flower) {
            var growth = clamp01((time - flower.delay) / 2.6);
            var stemGrowth = easeOutCubic(growth);
            var opening = easeOutBack(clamp01((growth - 0.45) / 0.55));

            flower.root.scale.setScalar(safeScale(stemGrowth));
            flower.bloom.scale.setScalar(safeScale(opening) * flower.bloom.userData.baseScale);

            // gentle sway (same rhythm as garden.js), stem leans a little too
            flower.root.rotation.z = flower.lean + Math.sin(time * 0.7 + flower.phase) * 0.035;
            flower.bloom.rotation.z = Math.sin(time * 1.2 + flower.phase) * 0.08;
            flower.bloom.rotation.x = flower.tilt + Math.sin(time * 0.8 + flower.phase) * 0.05;

            // subtle breathing glow
            flower.halo.material.opacity =
                flower.haloOpacity * (0.75 + 0.25 * Math.sin(time * 1.6 + flower.phase)) * opening;
        });

        updatePetals(time, delta);
        updateFireflies(time);
    }

    function renderFrame(now) {
        frameId = requestAnimationFrame(renderFrame);

        var delta = Math.min((now - lastFrame) / 1000, 0.05);
        lastFrame = now;
        elapsed += delta;

        updateScene(elapsed, delta);
        renderer.render(scene, camera);
    }

    function startLoop() {
        if (frameId || reducedMotion.matches || document.hidden) {
            return;
        }

        lastFrame = performance.now();
        frameId = requestAnimationFrame(renderFrame);
    }

    function stopLoop() {
        cancelAnimationFrame(frameId);
        frameId = 0;
    }

    // One finished, still frame for people who prefer reduced motion
    function renderStill() {
        updateScene(30, 0);
        renderer.render(scene, camera);
    }


    // ========================================
    // SIZING
    // ========================================

    function resize() {
        var width = window.innerWidth;
        var height = window.innerHeight;
        var narrow = width < 700;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2));
        renderer.setSize(width, height, false);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        measureView();

        // Re-plant only when the width changes (rotation, breakpoint). Mobile
        // address-bar height changes must not reshuffle the flowers.
        if (width !== lastLayoutWidth) {
            lastLayoutWidth = width;
            plantFlowers();
        }

        if (reducedMotion.matches) {
            renderStill();
        }
    }

    var resizeTimer = 0;

    window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            stopLoop();
        } else {
            startLoop();
        }
    });

    // coming back via the browser's Back button (page restored from cache)
    window.addEventListener("pageshow", function (event) {
        if (event.persisted) {
            startLoop();
        }
    });

    reducedMotion.addEventListener("change", function () {
        if (reducedMotion.matches) {
            stopLoop();
            renderStill();
        } else {
            startLoop();
        }
    });

    resize();

    if (reducedMotion.matches) {
        renderStill();
    } else {
        startLoop();
    }

    canvas.dataset.ready = "true";
})();