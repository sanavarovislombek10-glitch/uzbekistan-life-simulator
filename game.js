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
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}

// Main avenue, sidewalks and lane markings
box(15,.12,260,mat(0x343b43),0,0,-65);
box(2,.22,260,mat(0xc5c1ad),-8.5,.02,-65);
box(2,.22,260,mat(0xc5c1ad),8.5,.02,-65);
for(let z=55;z>-190;z-=12) box(.16,.025,5,mat(0xf3e8bb),0,.075,z);

// Side streets
for (const z of [25,-55,-135]) {
  box(100,.1,8,mat(0x41464a),0,.015,z);
  for(let x=-45;x<50;x+=10) box(4,.025,.13,mat(0xe9dfbd),x,.08,z);
}

// Uzbek-inspired city blocks: varied plaster, brick and glass facades
const buildingColors=[0xd8c6a5,0xe8d8bd,0xc7b08e,0xb7c6c5,0xd4b9a4,0xf0e6d2,0xb7a18a];
function building(x,z,w,h,d,index){
  const group=new THREE.Group(); group.position.set(x,0,z); scene.add(group);
  const bodyMat=mat(buildingColors[index%buildingColors.length]);
  box(w,h,d,bodyMat,0,h/2,0,group);
  box(w+0.35,.35,d+0.35,mat(index%2?0x9b6d48:0xeee1c8),0,h+.12,0,group);
  const cols=Math.max(2,Math.floor(w/2.2)), rows=Math.max(2,Math.floor(h/2.4));
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
    const wx=-w/2+(c+.5)*w/cols;
    const wy=1.2+r*(h-1.5)/rows;
    box(.62,.9,.045,mat(index%3===0?0x6e9aa5:0x526f80),wx,wy,d/2+.025,group);
    box(.62,.9,.045,mat(0x587482),wx,wy,-d/2-.025,group);
  }
  // Entry and small sign panel
  box(1.1,1.8,.08,mat(0x5a4738),0,.9,d/2+.07,group);
  box(Math.min(w*.7,4),.42,.12,mat(0x24634d),0,h*.72,d/2+.1,group);
  return group;
}
for(let side of [-1,1]){
  for(let i=0;i<12;i++){
    const z=42-i*17;
    const h=8+(i*7%19);
    building(side*(15+(i%3)*2),z,7+(i%2)*2,h,8,i+ (side>0?2:0));
    building(side*(27+(i%4)*2),z-6,8,h*.72,9,i+3);
  }
}

// Trees and street lamps
function tree(x,z,s=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.23*s,2*s,7),mat(0x765033));
  trunk.position.set(x,s, z); trunk.castShadow=true; scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.15*s,9,7),mat(0x477b43));
  crown.position.set(x,2.5*s,z); crown.castShadow=true; scene.add(crown);
}
for(let z=50;z>-180;z-=13){tree(-10,z,.85);tree(10,z,1);}
for(let z=45;z>-180;z-=26){
  const pole=box(.12,5,.12,mat(0x555e64),-9,2.5,z);
  box(.9,.12,.25,mat(0x555e64),-8.6,4.8,z);
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.6,.12,.3),new THREE.MeshBasicMaterial({color:0xfff0bd}));
  lamp.position.set(-8.2,4.72,z);scene.add(lamp);
}

// Distant skyline
for(let i=0;i<24;i++){
  const x=(i%2?1:-1)*(55+(i*13)%45), z=35-i*10;
  box(8+(i%3)*3,10+(i*11)%25,9,mat([0xb8c4c5,0xc9bba5,0xaab9b8][i%3]),x,5+(i*11)%25/2,z);
}

// Player car
const car=new THREE.Group(); scene.add(car);
const carPaint=mat(0x1769a8,.35), glass=mat(0x263d4b,.25), rubber=mat(0x17191b);
box(2.05,.62,4.1,carPaint,0,.72,0,car);
box(1.55,.72,1.95,glass,0,1.34,-.18,car);
box(1.9,.12,1.2,carPaint,0,1.72,-.18,car);
for(const x of [-1,1]) for(const z of [-1.35,1.35]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),rubber);
  wheel.rotation.z=Math.PI/2;wheel.position.set(x*1.03,.42,z);wheel.castShadow=true;car.add(wheel);
}
for(const x of [-.7,.7]){
  box(.32,.18,.08,mat(0xfff0bd),x,.78,2.07,car);
  box(.32,.18,.08,mat(0xc92e27),x,.78,-2.07,car);
}
car.position.set(0,0,15);

const keys=new Set();
const keyMap={ArrowUp:"w",ArrowDown:"s",ArrowLeft:"a",ArrowRight:"d"};
addEventListener("keydown",e=>{const k=keyMap[e.key]||e.key.toLowerCase();if("wasd".includes(k)){keys.add(k);e.preventDefault();}});
addEventListener("keyup",e=>{const k=keyMap[e.key]||e.key.toLowerCase();keys.delete(k);});
document.querySelectorAll("[data-key]").forEach(btn=>{
  const k=btn.dataset.key;
  const down=e=>{e.preventDefault();keys.add(k);btn.classList.add("active");};
  const up=e=>{e.preventDefault();keys.delete(k);btn.classList.remove("active");};
  btn.addEventListener("pointerdown",down);
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>btn.addEventListener(ev,up));
});

let speed=0, heading=0, last=performance.now(), distance=0;
const cameraOffset=new THREE.Vector3(0,5.2,-10.5);
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min((now-last)/1000,.04);last=now;
  if(keys.has("w")) speed=Math.min(speed+10*dt,23);
  else if(keys.has("s")) speed=Math.max(speed-17*dt,-5);
  else speed*=Math.pow(.94,dt*60);
  if(Math.abs(speed)>.15){
    if(keys.has("a")) heading+=1.5*dt*Math.sign(speed);
    if(keys.has("d")) heading-=1.5*dt*Math.sign(speed);
  }
  car.rotation.y=heading;
  car.position.x+=Math.sin(heading)*speed*dt;
  car.position.z+=Math.cos(heading)*speed*dt;
  car.position.x=THREE.MathUtils.clamp(car.position.x,-5.5,5.5);
  distance+=Math.abs(speed)*dt;
  const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));
  const target=car.position.clone().add(new THREE.Vector3(0,1.2,0));
  const desired=car.position.clone().add(new THREE.Vector3(-forward.x*10.5,5.2,-forward.z*10.5));
  camera.position.lerp(desired,.12);camera.lookAt(target);
  document.querySelector("#location").textContent=car.position.z < -95 ? "Toshkent · markaz" : "Toshkent";
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();try{tg.setHeaderColor("#101b2b");tg.setBackgroundColor("#101b2b");}catch{}}
loading.style.display="none";
