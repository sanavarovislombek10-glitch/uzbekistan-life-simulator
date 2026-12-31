import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const root = document.querySelector("#game-root");
const loading = document.querySelector("#loading");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c9f2);
scene.fog = new THREE.Fog(0x87c9f2, 65, 230);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8efff, 0x71804e, 2.0));
const sun = new THREE.DirectionalLight(0xfff1d2, 2.3);
sun.position.set(-35, 65, 25); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat = (color, roughness=0.9) => new THREE.MeshStandardMaterial({color,roughness});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500,500),mat(0x9aab72));
ground.rotation.x=-Math.PI/2; ground.position.y=-0.08; ground.receiveShadow=true; scene.add(ground);

function box(w,h,d,material,x,y,z,parent=scene){
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    material
  );

  m.position.set(x,y,z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);

  return m;
}

// ==========================================
// O'ZBEKISTON LIFE SIMULATOR 3D
// EXPANDED TASHKENT CITY
// ==========================================

// Main avenue
const roadMat = mat(0x303840);
const sidewalkMat = mat(0xbab8aa);
const lineMat = mat(0xf5e8c1);
const windowMat = mat(0x527b91, 0.35);
const darkWindowMat = mat(0x263d4b, 0.3);
const roofMat = mat(0x82796b);
const lampMat = mat(0x424b50);

box(18, 0.12, 2000, roadMat, 0, 0, -40);
box(2.5, 0.2, 2000, sidewalkMat, -10.2, 0.02, -40);
box(2.5, 0.2, 2000, sidewalkMat, 10.2, 0.02, -40);

// Road lane markings
for (let z = 950; z > -1050; z -= 12) {
  box(0.17, 0.025, 5, lineMat, 0, 0.075, z);
}

// Parallel roads
for (const x of [-105, 105]) {
  box(12, 0.12, 2000, roadMat, x, 0, -40);
  box(1.8, 0.18, 2000, sidewalkMat, x - 7, 0.02, -40);
  box(1.8, 0.18, 2000, sidewalkMat, x + 7, 0.02, -40);
}

// Cross streets
for (let z = 840; z > -1000; z -= 120) {
  box(220, 0.12, 12, roadMat, 0, 0.015, z);

  for (let x = -100; x < 105; x += 12) {
    box(5, 0.025, 0.16, lineMat, x, 0.085, z);
  }
}

// Building materials
const buildingColors = [
  0xe4d5bd,
  0xd5c1a5,
  0xc2cdd0,
  0xf0e6d2,
  0xb9b3a6,
  0xd0b69a,
  0xaebfc0,
  0xe0d0b9
];

function building(x, z, w, h, d, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const facade = mat(buildingColors[index % buildingColors.length]);
  const trim = mat(index % 2 ? 0x9b7959 : 0xf0e6d2);

 // Main building
box(w, h, d, facade, 0, h / 2, 0, group);

// Roof
box(w + 0.5, 0.35, d + 0.5, trim, 0, h + 0.15, 0, group);
  // Windows facing the main avenue
  const rows = Math.max(2, Math.floor(h / 2.8));
  const cols = Math.max(2, Math.floor(d / 2.4));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wy = 1.3 + r * (h - 1.8) / rows;
      const wz = -d / 2 + (c + 0.5) * d / cols;

      box(0.055, 0.9, 0.75, windowMat,
        -w / 2 - 0.03, wy, wz, group);

      box(0.055, 0.9, 0.75, windowMat,
        w / 2 + 0.03, wy, wz, group);
    }
  }

  // Entrance
  box(0.12, 1.9, 1.15, darkWindowMat,
    -w / 2 - 0.08, 0.95, 0, group);

  // Shop sign
  box(0.16, 0.48, Math.min(d * 0.65, 4),
    mat(0x176b50), -w / 2 - 0.12, h * 0.72, 0, group);

  return group;
}

// City blocks
let buildingIndex = 0;

for (let i = 0; i < 15; i++) {
  const z = 780 - i * 120;

  for (const side of [-1, 1]) {
    // First row
    building(
      side * 23,
      z,
      11,
      15 + (i * 7 % 20),
      13,
      buildingIndex++
    );

    // Second row
    building(
      side * 48,
      z - 15,
      14,
      10 + (i * 11 % 25),
      16,
      buildingIndex++
    );

    // Third row: taller buildings
    building(
      side * 76,
      z + 20,
      17,
      22 + (i * 5 % 30),
      19,
      buildingIndex++
    );
  }
}

// Trees
function tree(x, z, s = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * s, 0.23 * s, 2 * s, 7),
    mat(0x765033)
  );

  trunk.position.set(x, s, z);
  trunk.castShadow = true;
  scene.add(trunk);

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(1.25 * s, 10, 8),
    mat(0x397744)
  );

  crown.position.set(x, 2.5 * s, z);
  crown.castShadow = true;
  scene.add(crown);
}

// Green avenue
for (let z = 900; z > -1000; z -= 30) {
  tree(-12.5, z, 0.85);
  tree(12.5, z, 0.85);
}

// City parks
for (let i = 0; i < 5; i++) {
  const z = 600 - i * 360;

  for (const side of [-1, 1]) {
    const parkX = side * 88;

    const grass = box(
      28, 0.18, 65,
      mat(0x659052),
      parkX, 0.02, z
    );

    for (let j = 0; j < 8; j++) {
      tree(
        parkX + (j % 2 ? 8 : -8),
        z - 25 + j * 7,
        0.8 + (j % 3) * 0.15
      );
    }

    // Park fountain
    const fountain = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3.5, 0.65, 16),
      mat(0x9ab9c4)
    );

    fountain.position.set(parkX, 0.45, z);
    scene.add(fountain);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(2.5, 2.5, 0.08, 16),
      mat(0x398eb5, 0.2)
    );

    water.position.set(parkX, 0.82, z);
    scene.add(water);
  }
}

// Street lights on both sidewalks
for (let z = 900; z > -1000; z -= 35) {
  for (const side of [-1, 1]) {
    const x = side * 11.5;

    box(0.14, 5, 0.14, lampMat, x, 2.5, z);

    box(
      1.1, 0.14, 0.25,
      lampMat,
      x - side * 0.45, 4.85, z
    );

    const light = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.15, 0.3),
      new THREE.MeshBasicMaterial({ color: 0xffefbd })
    );

    light.position.set(x - side * 0.85, 4.75, z);
    scene.add(light);
  }
}

// Traffic lights at intersections
for (let z = 840; z > -1000; z -= 120) {
  for (const side of [-1, 1]) {
    const x = side * 9.5;

    box(0.18, 5, 0.18, lampMat, x, 2.5, z + 9);

    const colors = [0xe52c25, 0xf2bd32, 0x32ad52];

    colors.forEach((color, j) => {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 10, 8),
        new THREE.MeshBasicMaterial({ color })
      );

      bulb.position.set(x, 4.25 - j * 0.65, z + 9.15);
      scene.add(bulb);
    });
  }
}

// Tashkent-inspired landmark buildings
function landmark(x, z, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const stone = mat(0xe6d4b4);
  const blue = mat(0x277d9c);

  box(22, 13, 22, stone, 0, 6.5, 0, group);
  box(24, 0.6, 24, mat(0x9d825f), 0, 13, 0, group);

  // Decorative dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    blue
  );

  dome.position.set(0, 13.3, 0);
  group.add(dome);

  // Entrance arch
  box(4, 7, 0.3, mat(0x856d52), 0, 3.5, 11.2, group);

  // Towers
  for (const side of [-1, 1]) {
    box(3, 18, 3, stone, side * 10, 9, 0, group);

    const top = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 4, 8),
      blue
    );

    top.position.set(side * 10, 20, 0);
    group.add(top);
  }
}

// Landmark locations
landmark(-75, -220, 0);
landmark(75, 500, 1);
landmark(-75, 740, 2);

// Modern shopping centers
for (let i = 0; i < 4; i++) {
  const z = 450 - i * 420;

  const mall = box(
    28, 12, 32,
    mat(0x9cb9c5),
    i % 2 ? 75 : -75,
    6,
    z
  );

  // Glass front
  box(
    0.12, 8, 25,
    mat(0x347b99, 0.25),
    (i % 2 ? 75 : -75) - 14,
    6,
    z,
  );
}

// Distant skyline
for (let i = 0; i < 55; i++) {
  const side = i % 2 ? 1 : -1;
  const x = side * (125 + (i * 17) % 90);
  const z = 850 - i * 34;
  const h = 18 + (i * 13) % 65;

  box(
    15 + (i % 4) * 4,
    h,
    15 + (i % 3) * 5,
    mat([0xaab9bd, 0xc9bba5, 0xb8c4c5][i % 3]),
    x,
    h / 2,
    z
  );
}

// End of expanded Tashkent city
// ==========================================

// ==========================================
// REAL TASHKENT LANDMARKS & GTA TRAFFIC
// ==========================================

// Uzbek sign texture
function uzbekSign(text, color = "#176b50") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 48px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 64);

  const texture = new THREE.CanvasTexture(canvas);
  return new THREE.MeshBasicMaterial({ map: texture });
}

// CHORSU BAZAAR
const chorsu = new THREE.Group();
chorsu.position.set(145, 0, -350);
scene.add(chorsu);

const marketWall = mat(0xe4d1ad);
const blueDome = mat(0x087da9, 0.4);

box(30, 7, 30, marketWall, 0, 3.5, 0, chorsu);

const chorsuDome = new THREE.Mesh(
  new THREE.SphereGeometry(
    15, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2
  ),
  blueDome
);
chorsuDome.position.y = 7;
chorsu.add(chorsuDome);

box(32, 0.5, 32, mat(0x987c58), 0, 7, 0, chorsu);

// Market entrances
for (const x of [-8, 0, 8]) {
  box(3, 4.5, 0.3, darkWindowMat, x, 2.25, 15.1, chorsu);
}

// Chorsu sign
box(0.2, 2, 15, uzbekSign("CHORSU BOZORI"),
  -15.2, 5, 0, chorsu);

// HOTEL UZBEKISTAN
const hotel = new THREE.Group();
hotel.position.set(-145, 0, -600);
scene.add(hotel);

const hotelMat = mat(0xc8b99e);
const hotelGlass = mat(0x527d91, 0.35);

box(34, 48, 20, hotelMat, 0, 24, 0, hotel);

for (let y = 5; y < 45; y += 4) {
  box(0.08, 2, 18, hotelGlass, -17.1, y, 0, hotel);
  box(0.08, 2, 18, hotelGlass, 17.1, y, 0, hotel);
}

box(35, 1, 21, mat(0x9c896d), 0, 48.5, 0, hotel);

// HOTEL sign
box(0.2, 2.5, 13, uzbekSign("HOTEL UZBEKISTAN"),
  -17.3, 43, 0, hotel);

// AMIR TEMUR SQUARE
const square = new THREE.Group();
square.position.set(145, 0, 250);
scene.add(square);

box(42, 0.25, 42, mat(0xd2c5a9), 0, 0.12, 0, square);

// Fountain
const fountainBase = new THREE.Mesh(
  new THREE.CylinderGeometry(7, 8, 0.8, 32),
  mat(0xb7c5c9)
);
fountainBase.position.set(0, 0.6, 12);
square.add(fountainBase);

const fountainWater = new THREE.Mesh(
  new THREE.CylinderGeometry(6.5, 6.5, 0.12, 32),
  mat(0x259bc5, 0.25)
);
fountainWater.position.set(0, 1.05, 12);
square.add(fountainWater);

// Amir Temur monument pedestal
box(5, 3, 5, mat(0x80684d), 0, 1.5, -8, square);

// Monument horse and rider silhouette
const statueMat = mat(0x252b2a);

const horse = new THREE.Mesh(
  new THREE.BoxGeometry(3.5, 2, 5),
  statueMat
);
horse.position.set(0, 5, -8);
square.add(horse);

const rider = new THREE.Mesh(
  new THREE.BoxGeometry(1.4, 3, 1.4),
  statueMat
);
rider.position.set(0, 7.3, -8);
square.add(rider);

const statueHead = new THREE.Mesh(
  new THREE.SphereGeometry(0.8, 12, 10),
  statueMat
);
statueHead.position.set(0, 9, -8);
square.add(statueHead);

// Square trees
for (let i = 0; i < 12; i++) {
  tree(
    22 * Math.cos(i * Math.PI / 6),
    22 * Math.sin(i * Math.PI / 6) + 250,
    1.1
  );
}

// ==========================================
// MOVING CITY TRAFFIC
// ==========================================


// ==========================================
// SMART TWO-WAY TASHKENT TRAFFIC
// ==========================================

const trafficCars = [];

const trafficLanes = [
  { x: -4, direction: -1 },
  { x: 4, direction: 1 }
];

function trafficCar(color, x, z, speed, model) {
  const vehicle = new THREE.Group();
  scene.add(vehicle);

  const carMat = mat(color);
  const glassMat = mat(0x263d4b, 0.3);
  const blackMat = mat(0x151515);
  const chromeMat = mat(0xbfc5c9);

  // Curved sedan body
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2, 0.55);
  bodyShape.lineTo(-1.85, 0.95);
  bodyShape.lineTo(-1.15, 1.05);
  bodyShape.lineTo(-0.7, 1.48);
  bodyShape.lineTo(0.65, 1.48);
  bodyShape.lineTo(1.15, 1.05);
  bodyShape.lineTo(1.8, 0.95);
  bodyShape.lineTo(2, 0.65);
  bodyShape.lineTo(1.85, 0.55);
  bodyShape.lineTo(-2, 0.55);

  const bodyGeometry = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.65,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06
  });

  bodyGeometry.translate(0, 0, -0.825);
  bodyGeometry.rotateY(Math.PI / 2);

  const body = new THREE.Mesh(bodyGeometry, carMat);
  body.castShadow = true;
  vehicle.add(body);

  // Sloped glass cabin
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.05, 1.08);
  cabinShape.lineTo(-0.62, 1.43);
  cabinShape.lineTo(0.55, 1.43);
  cabinShape.lineTo(1.05, 1.08);
  cabinShape.closePath();

  const cabinGeometry = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.3,
    bevelEnabled: false
  });

  cabinGeometry.translate(0, 0, -0.65);
  cabinGeometry.rotateY(Math.PI / 2);

  const cabin = new THREE.Mesh(cabinGeometry, glassMat);
  vehicle.add(cabin);

  // Front grille
  box(0.75, 0.22, 0.08, blackMat, 0, 0.82, 1.98, vehicle);

  // Headlights and rear lights
  for (const side of [-1, 1]) {
    box(0.4, 0.18, 0.09, mat(0xffffff),
      side * 0.57, 0.96, 1.95, vehicle);

    box(0.35, 0.18, 0.09, mat(0xff2020),
      side * 0.57, 0.95, -1.95, vehicle);
  }

  // Wheels and silver rims
  for (const wx of [-0.85, 0.85]) {
    for (const wz of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.22, 24),
        blackMat
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.43, wz);
      vehicle.add(wheel);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.235, 16),
        chromeMat
      );

      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx * 1.01, 0.43, wz);
      vehicle.add(rim);
    }
  }

  vehicle.position.set(x, 0, z);

  const direction = x < 0 ? -1 : 1;
  if (direction === 1) vehicle.rotation.y = Math.PI;

  trafficCars.push({
    vehicle,
    speed,
    currentSpeed: speed,
    direction,
    laneX: x,
    model
  });
}

// Cars in both directions
trafficCar(0xffffff, -4, -50, 0.16, "Cobalt");
trafficCar(0x1565c0, 4, -180, 0.18, "Nexia");
trafficCar(0xc62828, -4, -350, 0.14, "Lacetti");
trafficCar(0xe0b52e, 4, -520, 0.15, "Damas");
trafficCar(0xeeeeee, -4, -750, 0.17, "Cobalt");
trafficCar(0x1565c0, 4, -900, 0.16, "Damas");

// End of Tashkent landmarks

// ==========================================
// PLAYER CAR
// ==========================================

const car = new THREE.Group();
scene.add(car);

const carBody = new THREE.Mesh(
  new THREE.BoxGeometry(2, 0.7, 4),
  mat(0xc62828)
);
carBody.position.y = 0.8;
car.add(carBody);

const cabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 0.7, 1.8),
  mat(0x263d4b)
);
cabin.position.set(0, 1.45, -0.2);
car.add(cabin);

car.position.set(0, 0, 0);

// Wheels
for (const x of [-1, 1]) {
  for (const z of [-1.25, 1.25]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.22, 16),
      mat(0x202020)
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.4, z);
    car.add(wheel);
  }
}

// ==========================================
// CONTROLS
// ==========================================

const keys = {};

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

document.querySelectorAll("[data-key]").forEach(button => {
  const key = button.dataset.key;

  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[key] = true;
  });

  button.addEventListener("pointerup", () => {
    keys[key] = false;
  });

  button.addEventListener("pointerleave", () => {
    keys[key] = false;
  });

  button.addEventListener("pointercancel", () => {
    keys[key] = false;
  });
});

// ==========================================
// CAMERA AND GAME LOOP
// ==========================================

camera.position.set(0, 6, 10);



// ==========================================
// CAMERA AND GAME LOOP - FIXED GTA CAMERA
// ==========================================

camera.position.set(0, 6, 10);

let speed = 0;
const cameraOffset = new THREE.Vector3(0, 6, 10);
const cameraLook = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  if (keys.w) speed = Math.min(speed + 0.012, 0.35);
  else if (keys.s) speed = Math.max(speed - 0.025, -0.15);
  else speed *= 0.97;

  if (keys.a) car.rotation.y += 0.025;
  if (keys.d) car.rotation.y -= 0.025;

  car.position.x -= Math.sin(car.rotation.y) * speed;
  car.position.z -= Math.cos(car.rotation.y) * speed;

  // Camera follows behind the car
  const offset = cameraOffset.clone();
  offset.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    car.rotation.y
  );

  const desiredCamera = car.position.clone().add(offset);
  camera.position.lerp(desiredCamera, 0.10);

  cameraLook.set(
    car.position.x,
    car.position.y + 1.2,
    car.position.z
  );

  camera.lookAt(cameraLook);

// SMART TRAFFIC MOVEMENT

trafficCars.forEach(carData => {
  const vehicle = carData.vehicle;
  let safeSpeed = carData.speed;

  trafficCars.forEach(other => {
    if (other === carData) return;
    if (other.direction !== carData.direction) return;
    if (Math.abs(other.laneX - carData.laneX) > 1) return;

    const distance =
      (vehicle.position.z - other.vehicle.position.z) *
      carData.direction;

    if (distance > 0 && distance < 12) {
      safeSpeed = Math.min(
        safeSpeed,
        carData.speed * (distance / 12)
      );
    }
  });

  carData.currentSpeed +=
    (safeSpeed - carData.currentSpeed) * 0.08;

  vehicle.position.z -=
    carData.currentSpeed * carData.direction;

  if (vehicle.position.z < -1050) {
    vehicle.position.z = 950;
  }

  if (vehicle.position.z > 950) {
    vehicle.position.z = -1050;
  }
});

  renderer.render(scene, camera);
}

function resizeGame() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", resizeGame);

if (loading) loading.style.display = "none";

animate();


  







