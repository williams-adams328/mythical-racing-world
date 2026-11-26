
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ============================================
// MYTHICAL RACING WORLD
// WINDING ENCHANTED FOREST
// ============================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10182d);
scene.fog = new THREE.Fog(0x10182d, 100, 260);

const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, 0.1, 600
);

const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance"
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.3));
renderer.shadowMap.enabled = false;

document.querySelector('#game').prepend(renderer.domElement);

// ============================================
// LIGHTING
// ============================================

scene.add(new THREE.HemisphereLight(0xaacaff, 0x183d29, 2.2));

const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(-50, 100, 50);
scene.add(sun);

// ============================================
// FOREST GROUND
// ============================================

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.MeshBasicMaterial({ color: 0x153d29 })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.2;
scene.add(ground);

// ============================================
// WINDING ROAD PATH
// ============================================

const points = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(35, 0, -15),
    new THREE.Vector3(65, 0, -55),
    new THREE.Vector3(115, 0, -65),
    new THREE.Vector3(145, 0, -25),
    new THREE.Vector3(120, 0, 25),
    new THREE.Vector3(75, 0, 45),
    new THREE.Vector3(65, 0, 95),
    new THREE.Vector3(25, 0, 115),
    new THREE.Vector3(-20, 0, 85),
    new THREE.Vector3(-65, 0, 100),
    new THREE.Vector3(-100, 0, 60),
    new THREE.Vector3(-80, 0, 15),
    new THREE.Vector3(-110, 0, -30),
    new THREE.Vector3(-70, 0, -75),
    new THREE.Vector3(-30, 0, -55)
];

const path = new THREE.CatmullRomCurve3(
    points, true, 'catmullrom', 0.35
);

const ROAD_WIDTH = 15;
const SEGMENTS = 400;

function getTrackPosition(t, offset = 0) {
    const p = path.getPointAt((t + 1) % 1);
    const tangent = path.getTangentAt((t + 1) % 1);

    const normal = new THREE.Vector3(
        tangent.z, 0, -tangent.x
    );

    return p.addScaledVector(normal, offset);
}

// ============================================
// ROAD BUILDER
// ============================================

function createRoad(width, color, height, offset = 0) {
    const vertices = [];
    const indices = [];

    for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS;

        const a = getTrackPosition(t, offset - width / 2);
        const b = getTrackPosition(t, offset + width / 2);

        vertices.push(a.x, height, a.z);
        vertices.push(b.x, height, b.z);

        if (i < SEGMENTS) {
            const n = i * 2;
            indices.push(
                n, n + 1, n + 2,
                n + 1, n + 3, n + 2
            );
        }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
            color,
            side: THREE.DoubleSide
        })
    );

    scene.add(mesh);
}

createRoad(ROAD_WIDTH, 0x303441, 0.05);

// Blue neon edges
createRoad(0.4, 0x00dfff, 0.11, -7.3);
createRoad(0.4, 0x00dfff, 0.11, 7.3);

// White road markings
const dashMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff
});

for (let i = 0; i < 100; i++) {
    const p = getTrackPosition(i / 100);

    const dash = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.06, 0.15),
        dashMaterial
    );

    dash.position.set(p.x, 0.13, p.z);
    dash.lookAt(p.x + 1, 0.13, p.z);
    scene.add(dash);
}

// ============================================
// TREES THROUGHOUT THE WORLD
// ============================================

const treeTrunk = new THREE.MeshBasicMaterial({
    color: 0x49302b
});

const treeLeaves = new THREE.MeshBasicMaterial({
    color: 0x07543d
});

const crystalMaterials = [
    new THREE.MeshBasicMaterial({ color: 0x00eaff }),
    new THREE.MeshBasicMaterial({ color: 0x9b42ff }),
    new THREE.MeshBasicMaterial({ color: 0xff43cb })
];

// Sample the road so trees don't spawn on it.
const roadSamples = [];

for (let i = 0; i < 300; i++) {
    roadSamples.push(getTrackPosition(i / 300));
}

function isNearRoad(x, z) {
    for (const p of roadSamples) {
        if (Math.hypot(x - p.x, z - p.z) < 15) {
            return true;
        }
    }
    return false;
}

// Place trees across the forest.
let placed = 0;
let attempts = 0;

while (placed < 85 && attempts < 600) {
    attempts++;

    const x = Math.random() * 300 - 150;
    const z = Math.random() * 300 - 100;

    if (isNearRoad(x, z)) continue;

    const height = 10 + Math.random() * 8;

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 1, height, 5),
        treeTrunk
    );

    trunk.position.set(x, height / 2, z);
    scene.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(5, 13, 5),
        treeLeaves
    );

    leaves.position.set(x, height + 4, z);
    scene.add(leaves);

    placed++;
}

// ============================================
// MAGICAL CRYSTALS
// ============================================

for (let i = 0; i < 24; i++) {
    const t = i / 24;
    const side = i % 2 ? 1 : -1;

    const p = getTrackPosition(t, side * 11);

    const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.6),
        crystalMaterials[i % 3]
    );

    crystal.position.set(p.x, 2, p.z);
    crystal.scale.y = 1.8;
    scene.add(crystal);
}

// ============================================
// FUTURISTIC HYPERCAR
// ============================================

function createCar(color) {
    const car = new THREE.Group();

    const paint = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.85,
        roughness: 0.2
    });

    const black = new THREE.MeshStandardMaterial({
        color: 0x080d18,
        metalness: 0.7
    });

    const blue = new THREE.MeshBasicMaterial({
        color: 0x00eaff
    });

    const glass = new THREE.MeshStandardMaterial({
        color: 0x061c36,
        metalness: 0.8,
        roughness: 0.15
    });

    function add(geometry, material, x, y, z) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        car.add(mesh);
        return mesh;
    }

    // Main body
    add(
        new THREE.BoxGeometry(2.5, 0.45, 5),
        paint, 0, 0.65, 0
    );

    // Front nose
    add(
        new THREE.BoxGeometry(2, 0.2, 1.4),
        paint, 0, 0.55, -2.8
    );

    // Cockpit
    const cockpit = add(
        new THREE.SphereGeometry(1, 12, 8),
        glass, 0, 1.15, -0.2
    );

    cockpit.scale.set(0.9, 0.48, 1.5);

    // Roof
    add(
        new THREE.BoxGeometry(1.35, 0.1, 1.3),
        black, 0, 1.55, -0.2
    );

    // Spoiler
    add(
        new THREE.BoxGeometry(2.9, 0.13, 0.45),
        black, 0, 1.5, 2.15
    );

    // Neon side details and lights
    for (const side of [-1, 1]) {
        add(
            new THREE.BoxGeometry(0.07, 0.08, 3.7),
            blue, side * 1.25, 0.78, 0
        );

        add(
            new THREE.BoxGeometry(0.7, 0.1, 0.1),
            blue, side * 0.8, 0.8, -2.55
        );

        add(
            new THREE.BoxGeometry(0.75, 0.1, 0.1),
            new THREE.MeshBasicMaterial({ color: 0xff102c }),
            side * 0.65, 0.8, 2.55
        );
    }

    // Wheels
    const wheels = [];

    for (const x of [-1.27, 1.27]) {
        for (const z of [-1.65, 1.65]) {
            const wheel = add(
                new THREE.CylinderGeometry(0.43, 0.43, 0.3, 12),
                black, x, 0.45, z
            );

            wheel.rotation.z = Math.PI / 2;
            wheels.push(wheel);

            const rim = add(
                new THREE.CylinderGeometry(0.24, 0.24, 0.32, 12),
                blue, x, 0.45, z
            );

            rim.rotation.z = Math.PI / 2;
        }
    }

    car.userData.wheels = wheels;
    scene.add(car);

    return car;
}

// ============================================
// PLAYER AND OPPONENTS
// ============================================

const player = createCar(0xe71932);

const rivals = [
    createCar(0x176bff),
    createCar(0xffc629)
];

const playerState = {
    speed: 0,
    heading: 0,
    progress: 0,
    lastProgress: 0,
    lap: 1,
    wheelRotation: 0
};

let rivalStates = [
    { progress: 0.01, speed: 0.055, lane: -3 },
    { progress: 0.025, speed: 0.06, lane: 3 }
];

// ============================================
// GAME CONTROLS
// ============================================

const $ = id => document.getElementById(id);

let state = 'menu';
let countdown = 3;
let countdownTimer = 0;
let lapTime = 0;

let bestLap =
    Number(localStorage.getItem('mythicalBest')) || Infinity;

const keys = {};

addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;

    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (state === 'racing') pause();
        else if (state === 'paused') resume();
    }

    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
        e.preventDefault();
    }
});

addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
});

function formatTime(t) {
    if (!Number.isFinite(t)) return '--:--.--';

    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    const cs = Math.floor(t * 100 % 100);

    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;
}

// ============================================
// START / PAUSE / FINISH
// ============================================

function resetRace() {
    playerState.progress = 0;
    playerState.lastProgress = 0;
    playerState.speed = 0;
    playerState.lap = 1;
    lapTime = 0;

    rivalStates[0].progress = 0.01;
    rivalStates[1].progress = 0.025;
}

function startRace() {
    resetRace();

    state = 'countdown';
    countdown = 3;
    countdownTimer = 0;

    $('startScreen').classList.add('hidden');
    $('pauseScreen').classList.add('hidden');
    $('finishScreen').classList.add('hidden');

    $('countdown').style.display = 'block';
    $('message').style.display = 'block';

    $('countdown').textContent = '3';
    $('message').textContent = 'GET READY!';
}

function pause() {
    state = 'paused';
    $('pauseScreen').classList.remove('hidden');
}

function resume() {
    state = 'racing';
    $('pauseScreen').classList.add('hidden');
}

function finish() {
    state = 'finished';

    $('finishScreen').classList.remove('hidden');
    $('finishBest').textContent = formatTime(bestLap);

    $('countdown').style.display = 'none';
    $('message').style.display = 'none';
}

$('startBtn').onclick = startRace;
$('restartBtn').onclick = startRace;
$('raceAgainBtn').onclick = startRace;
$('resumeBtn').onclick = resume;

$('pauseBtn').onclick = () => {
    if (state === 'racing') pause();
    else if (state === 'paused') resume();
};

// ============================================
// CAR MOVEMENT
// ============================================

function drive(dt) {
    const accelerate = keys.w || keys.arrowup;
    const brake = keys.s || keys.arrowdown;
    const left = keys.a || keys.arrowleft;
    const right = keys.d || keys.arrowright;

    if (accelerate) playerState.speed += 23 * dt;
    else playerState.speed -= 4 * dt;

    if (brake) playerState.speed -= 30 * dt;
    if (keys[' ']) playerState.speed *= 0.94;

    playerState.speed = THREE.MathUtils.clamp(
        playerState.speed, -10, 55
    );

    const steering = (right ? 1 : 0) - (left ? 1 : 0);

    playerState.heading += steering * 1.65 *
        Math.min(1, Math.abs(playerState.speed) / 12) *
        dt * Math.sign(playerState.speed || 1);

    const forward = new THREE.Vector3(
        -Math.sin(playerState.heading),
        0,
        -Math.cos(playerState.heading)
    );

    player.position.addScaledVector(
        forward, playerState.speed * dt
    );

    // Find the closest position on the winding road.
    let nearest = 0;
    let minDistance = Infinity;

    for (let i = 0; i < 150; i++) {
        const t = i / 150;
        const p = path.getPointAt(t);

        const d = Math.hypot(
            player.position.x - p.x,
            player.position.z - p.z
        );

        if (d < minDistance) {
            minDistance = d;
            nearest = t;
        }
    }

    if (minDistance > ROAD_WIDTH / 2 + 2) {
        playerState.speed *= 0.96;
    }

    // Lap detection
    const previous = playerState.lastProgress;

    if (previous > 0.85 && nearest < 0.15 &&
        playerState.speed > 5) {

        playerState.lap++;

        bestLap = Math.min(bestLap, lapTime);
        localStorage.setItem('mythicalBest', bestLap);

        lapTime = 0;

        if (playerState.lap > 3) finish();
    }

    playerState.lastProgress = nearest;
    playerState.progress = nearest;

    // Update direction of car
    player.rotation.y = playerState.heading;

    playerState.wheelRotation += playerState.speed * dt * 2;

    player.userData.wheels.forEach(w => {
        w.rotation.x = playerState.wheelRotation;
    });
}

// ============================================
// OPPONENT CARS
// ============================================

function updateRivals(dt) {
    rivalStates.forEach((r, i) => {
        r.progress = (r.progress + r.speed * dt) % 1;

        const p = getTrackPosition(r.progress, r.lane);
        const tangent = path.getTangentAt(r.progress);

        rivals[i].position.set(p.x, 0, p.z);

        rivals[i].rotation.y = Math.atan2(
            -tangent.x, -tangent.z
        );
    });
}

// ============================================
// CAMERA
// ============================================

function updateCamera(dt) {
    const forward = new THREE.Vector3(
        -Math.sin(playerState.heading),
        0,
        -Math.cos(playerState.heading)
    );

    const desired = player.position.clone()
        .addScaledVector(forward, -13)
        .add(new THREE.Vector3(0, 6, 0));

    camera.position.lerp(desired, Math.min(1, dt * 4));

    camera.lookAt(
        player.position.clone()
            .add(new THREE.Vector3(0, 1, 0))
            .addScaledVector(forward, 5)
    );
}

// ============================================
// HUD
// ============================================

function updateHUD() {
    $('speed').textContent = String(
        Math.round(Math.abs(playerState.speed) * 3.6)
    ).padStart(3, '0');

    $('gear').textContent = playerState.speed < 1
        ? 'N'
        : Math.min(6, Math.floor(playerState.speed / 9) + 1);

    $('lap').textContent = `${Math.min(3, playerState.lap)}/3`;
    $('position').textContent = '1/3';
    $('lapTime').textContent = formatTime(lapTime);
    $('bestLap').textContent = formatTime(bestLap);
}

// ============================================
// GAME LOOP
// ============================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    if (state === 'countdown') {
        countdownTimer += dt;

        if (countdownTimer >= 1) {
            countdownTimer = 0;
            countdown--;

            if (countdown > 0) {
                $('countdown').textContent = countdown;
            } else {
                state = 'racing';
                $('countdown').textContent = 'GO!';

                setTimeout(() => {
                    if (state === 'racing') {
                        $('countdown').style.display = 'none';
                        $('message').style.display = 'none';
                    }
                }, 700);
            }
        }
    }

    if (state === 'racing') {
        lapTime += dt;
        drive(dt);
        updateRivals(dt);
        updateHUD();
    }

    updateCamera(dt);
    renderer.render(scene, camera);
}

animate();

// ============================================
// RESIZE
// ============================================

addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
