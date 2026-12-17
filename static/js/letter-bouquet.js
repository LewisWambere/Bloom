(function () {

    "use strict";

    var canvas = document.getElementById("letterFlowers");

    var stage = canvas && canvas.parentElement;

    if (!canvas || !stage || !window.THREE) return;


    var reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    var renderer, scene, camera, bouquet, clock;

    var frame = 0;

    var visible = false;


    try {

        renderer = new THREE.WebGLRenderer({

            canvas: canvas,

            alpha: true,

            antialias: true,

            powerPreference: "low-power"

        });

        renderer.setClearColor(0x000000, 0);

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 1.7)
        );

        renderer.outputEncoding = THREE.sRGBEncoding;

    } catch (error) {

        stage.classList.add("bouquet-fallback-active");

        console.warn(
            "Bloom bouquet: WebGL unavailable; showing the floral fallback.",
            error
        );

        return;

    }


    scene = new THREE.Scene();


    camera = new THREE.PerspectiveCamera(
        35,
        1,
        0.1,
        100
    );

    camera.position.set(0, 0.15, 11.5);

    scene.add(camera);


    // LIGHTING

    scene.add(
        new THREE.AmbientLight(0xffe9f2, 1.15)
    );

    var keyLight = new THREE.PointLight(
        0xffd7a0,
        1.8,
        30
    );

    keyLight.position.set(-3, 4, 6);

    scene.add(keyLight);


    var lilacLight = new THREE.PointLight(
        0x9b8cff,
        1.2,
        24
    );

    lilacLight.position.set(3, -1, 4);

    scene.add(lilacLight);


    // MAIN BOUQUET

    bouquet = new THREE.Group();

    scene.add(bouquet);

    clock = new THREE.Clock();


    // FLOWER COLOURS

    var palette = [

        0xf18bb6,
        0xd9a5ff,
        0x8ebde8,
        0xffc0cb,
        0xf6b5a5

    ];


    var petalGeo = new THREE.SphereGeometry(
        0.28,
        18,
        14
    );

    petalGeo.scale(0.72, 1.42, 0.48);


    var centreGeo = new THREE.SphereGeometry(
        0.13,
        18,
        14
    );


    var stemMat = new THREE.MeshStandardMaterial({

        color: 0x557b59,

        roughness: 0.8

    });


    var leafMat = new THREE.MeshStandardMaterial({

        color: 0x71966f,

        roughness: 0.75,

        side: THREE.DoubleSide

    });


    var flowers = [];


    // FLOWER CREATION FUNCTION

    function addFlower(x, y, z, scale, color, tilt) {

        var root = new THREE.Group();

        root.position.set(x, y, z);

        root.scale.setScalar(scale);

        bouquet.add(root);


        // STEM

        var stem = new THREE.Mesh(

            new THREE.CylinderGeometry(
                0.025,
                0.045,
                3.0,
                9
            ),

            stemMat

        );

        stem.position.y = -1.35;

        stem.rotation.z = tilt * 0.12;

        root.add(stem);


        // LEAVES

        for (var leaf = 0; leaf < 2; leaf++) {

            var leafMesh = new THREE.Mesh(

                new THREE.SphereGeometry(
                    0.23,
                    12,
                    10
                ),

                leafMat

            );

            leafMesh.scale.set(1.8, 0.42, 0.55);

            leafMesh.position.set(

                leaf === 0 ? -0.18 : 0.18,

                -1.15 - leaf * 0.45,

                0.02

            );

            leafMesh.rotation.z =
                leaf === 0 ? 0.55 : -0.55;

            root.add(leafMesh);

        }


        // FLOWER HEAD

        var head = new THREE.Group();

        head.position.y = 0.18;

        head.rotation.z = tilt;

        root.add(head);


        var mat = new THREE.MeshStandardMaterial({

            color: color,

            roughness: 0.48,

            emissive: color,

            emissiveIntensity: 0.09,

            side: THREE.DoubleSide

        });


        // PETALS

        for (var i = 0; i < 9; i++) {

            var angle = i * Math.PI * 2 / 9;

            var petal = new THREE.Mesh(
                petalGeo,
                mat
            );

            petal.position.set(

                Math.cos(angle) * 0.29,

                Math.sin(angle) * 0.29,

                0.04

            );

            petal.rotation.z =
                -angle + Math.PI / 2;

            petal.scale.set(0.9, 0.9, 0.9);

            head.add(petal);

        }


        // GOLDEN CENTRE

        var centreMat = new THREE.MeshStandardMaterial({

            color: 0xffd77a,

            emissive: 0xffbd4a,

            emissiveIntensity: 0.65,

            metalness: 0.15,

            roughness: 0.35

        });


        var centre = new THREE.Mesh(
            centreGeo,
            centreMat
        );

        centre.position.z = 0.16;

        head.add(centre);


        // GLOW

        var halo = new THREE.Sprite(

            new THREE.SpriteMaterial({

                color: color,

                transparent: true,

                opacity: 0.22,

                depthWrite: false

            })

        );

        halo.scale.set(1.35, 1.35, 1);

        halo.position.z = -0.08;

        head.add(halo);


        flowers.push({

            root: root,

            head: head,

            phase: Math.random() * 6.28

        });

    }


    // ARRANGE THE BOUQUET

    addFlower(-1.45, 1.05, 0.15, 1.02, palette[1], -0.22);

    addFlower(-0.72, 1.75, 0.35, 1.12, palette[0], -0.10);

    addFlower(0.18, 2.0, 0.1, 1.08, palette[2], 0.04);

    addFlower(1.05, 1.55, 0.3, 1.04, palette[3], 0.18);

    addFlower(1.55, 0.85, -0.05, 0.92, palette[4], 0.25);

    addFlower(-0.25, 0.95, 0.55, 0.82, palette[0], -0.05);


    // BOUQUET RIBBON

    var tie = new THREE.Mesh(

        new THREE.TorusGeometry(
            0.42,
            0.075,
            10,
            48
        ),

        new THREE.MeshStandardMaterial({

            color: 0xdca3bc,

            metalness: 0.35,

            roughness: 0.38

        })

    );

    tie.position.set(0, -1.12, 0.48);

    tie.rotation.x = Math.PI / 2;

    bouquet.add(tie);


    var bowMat = new THREE.MeshStandardMaterial({

        color: 0xe8a8c6,

        roughness: 0.4,

        metalness: 0.2

    });


    [-0.38, 0.38].forEach(function (x, index) {

        var loop = new THREE.Mesh(

            new THREE.SphereGeometry(
                0.3,
                16,
                12
            ),

            bowMat

        );

        loop.scale.set(1.1, 0.55, 0.18);

        loop.position.set(x, -1.12, 0.5);

        loop.rotation.z =
            index ? -0.35 : 0.35;

        bouquet.add(loop);

    });


    bouquet.position.y = -0.12;


    // FLOATING PETALS AND FIRELIES

    var motes = new THREE.Group();

    scene.add(motes);

    var moteItems = [];


    for (var p = 0; p < 22; p++) {

        var mote = new THREE.Mesh(

            new THREE.SphereGeometry(
                0.055 + Math.random() * 0.045,
                8,
                7
            ),

            new THREE.MeshBasicMaterial({

                color: palette[p % palette.length],

                transparent: true,

                opacity: 0.72

            })

        );

        mote.position.set(

            (Math.random() - 0.5) * 7.2,

            (Math.random() - 0.5) * 5.2,

            -0.4 + Math.random() * 1.5

        );

        motes.add(mote);


        moteItems.push({

            mesh: mote,

            phase: Math.random() * 6.28,

            speed: 0.2 + Math.random() * 0.25

        });

    }


    // RESPONSIVE RESIZING

    function resize() {

        var rect = stage.getBoundingClientRect();

        if (!rect.width || !rect.height) return;


        renderer.setSize(
            rect.width,
            rect.height,
            false
        );


        camera.aspect = rect.width / rect.height;

        camera.updateProjectionMatrix();


        if (rect.width < 430) {

            bouquet.scale.setScalar(0.78);

        } else if (rect.width < 650) {

            bouquet.scale.setScalar(0.9);

        } else {

            bouquet.scale.setScalar(1);

        }


        draw(0);

    }


    // DRAW SCENE

    function draw(time) {

        flowers.forEach(function (flower) {

            flower.root.rotation.z =
                Math.sin(time * 0.65 + flower.phase) * 0.025;

            flower.head.rotation.z += 0;

        });


        moteItems.forEach(function (item) {

            item.mesh.position.y +=
                Math.sin(time * item.speed + item.phase) * 0.0009;

            item.mesh.position.x +=
                Math.cos(time * item.speed + item.phase) * 0.0007;

        });


        bouquet.rotation.y =
            Math.sin(time * 0.28) * 0.035;


        renderer.render(scene, camera);

    }


    // ANIMATION LOOP

    function animate() {

        if (
            !visible ||
            reducedMotion.matches ||
            document.hidden
        ) {

            frame = 0;

            return;

        }


        frame = requestAnimationFrame(animate);

        draw(clock.getElapsedTime());

    }


    function start() {

        visible = true;


        if (reducedMotion.matches) {

            draw(0);

            return;

        }


        if (!frame && !document.hidden) {

            clock.start();

            frame = requestAnimationFrame(animate);

        }

    }


    function stop() {

        visible = false;


        if (frame) {

            cancelAnimationFrame(frame);

        }

        frame = 0;

    }


    // START WHEN LETTER IS FLIPPED

    window.addEventListener(
        "bloom:bouquet-visible",
        start
    );


    // HANDLE TAB VISIBILITY

    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.hidden) {

                stop();

            } else if (visible) {

                start();

            }

        }
    );


    window.addEventListener("resize", resize);


    if (window.ResizeObserver) {

        new ResizeObserver(resize).observe(stage);

    }


    // REDUCED MOTION SUPPORT

    reducedMotion.addEventListener(
        "change",
        function () {

            if (reducedMotion.matches) {

                stop();

                draw(0);

            } else if (visible) {

                start();

            }

        }
    );


    resize();

    stage.classList.add("bouquet-webgl-ready");


})();