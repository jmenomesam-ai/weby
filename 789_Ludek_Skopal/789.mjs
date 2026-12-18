
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.getElementById('scene'),fb=document.getElementById('fb');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 host.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
 scene.environmentIntensity=.55;
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);
 const key=new THREE.DirectionalLight(0xb8c0ff,1.8);key.position.set(-3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
 Object.assign(key.shadow.camera,{left:-8,right:8,top:5,bottom:-5,near:1,far:20});scene.add(key);
 const glowL=new THREE.PointLight(0x8f7dff,18,9);glowL.position.set(0,2.6,0);scene.add(glowL);
 const rig=new THREE.Group();scene.add(rig);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.ShadowMaterial({opacity:.45}));floor.rotation.x=-Math.PI/2;floor.position.y=-.8;floor.receiveShadow=true;rig.add(floor);
 const frameM=new THREE.MeshPhysicalMaterial({color:0x3a3d63,metalness:.8,roughness:.38,clearcoat:.3});
 const L=9;
 // rám dopravníku
 const fr=new THREE.Mesh(new RoundedBoxGeometry(L,.42,1.7,4,.12),frameM);fr.position.y=-.3;fr.castShadow=fr.receiveShadow=true;rig.add(fr);
 for(const z of[-.92,.92]){const r=new THREE.Mesh(new RoundedBoxGeometry(L+.1,.22,.1,3,.04),new THREE.MeshPhysicalMaterial({color:0x8f7dff,metalness:.5,roughness:.3,emissive:0x3a2d9a,emissiveIntensity:.6}));r.position.set(0,.0,z);r.castShadow=true;rig.add(r)}
 for(const x of[-4,-2,0,2,4])for(const z of[-.7,.7]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.5,16),frameM);lg.position.set(x,-.75,z);lg.castShadow=true;rig.add(lg)}
 // pás
 const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#1b1a38';g.fillRect(0,0,256,64);
 g.strokeStyle='#3b3a72';g.lineWidth=6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*64+10,0);g.lineTo(i*64+34,32);g.lineTo(i*64+10,64);g.stroke()}
 const bt=new THREE.CanvasTexture(c);bt.wrapS=bt.wrapT=THREE.RepeatWrapping;bt.repeat.set(4,1);bt.colorSpace=THREE.SRGBColorSpace;
 const belt=new THREE.Mesh(new THREE.BoxGeometry(L-.1,.05,1.5),new THREE.MeshStandardMaterial({map:bt,roughness:.7}));belt.position.y=-.075;belt.receiveShadow=true;rig.add(belt);
 // krabice
 const cardM=[0xe9dcc3,0xd9c7a4,0xf0e6d0,0xcdb88f].map(col=>new THREE.MeshPhysicalMaterial({color:col,roughness:.7}));
 const boxes=[];const specs=[[1,.75,.9],[.8,.6,.8],[1.15,.9,1.05],[.7,.5,.7],[.95,.7,.85],[.75,.65,.75]];
 specs.forEach((s,i)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(s[0],s[1],s[2],3,.05),cardM[i%4]);m.position.set(-4+i*1.55,-.05+s[1]/2,(i%2?.15:-.1));m.castShadow=m.receiveShadow=true;
  const tape=new THREE.Mesh(new THREE.BoxGeometry(.12,.012,s[2]+.01),new THREE.MeshStandardMaterial({color:0xb08d57,roughness:.5}));tape.position.y=s[1]/2+.0;m.add(tape);
  rig.add(m);boxes.push({m,s})});
 // kabelová trasa
 const cab=new THREE.CatmullRomCurve3([[-5,.5,-1.8],[-3.4,2.2,-1.3],[-1,2.6,-1.0],[1.6,2.0,-1.1],[3.4,2.5,-1.2],[5,.7,-1.8]].map(p=>new THREE.Vector3(...p)));
 const cabM=new THREE.MeshPhysicalMaterial({color:0x5fd4ff,emissive:0x3aa8ff,emissiveIntensity:1.4,roughness:.3});
 rig.add(new THREE.Mesh(new THREE.TubeGeometry(cab,120,.06,12),cabM));
 const pulses=[];for(let i=0;i<6;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.12,16,16),new THREE.MeshBasicMaterial({color:i%2?0xffffff:0xff8fc0}));rig.add(p);pulses.push(p)}
 // snímače nad pásem
 const sens=[];for(const x of[-1.6,1.9]){const s=new THREE.Group();s.position.set(x,1.2,-.9);
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.4,10),new THREE.MeshPhysicalMaterial({color:0x8a8fc8,metalness:.8,roughness:.3}));arm.position.y=-.2;s.add(arm);
  const hd=new THREE.Mesh(new RoundedBoxGeometry(.34,.22,.28,3,.06),new THREE.MeshPhysicalMaterial({color:0x8f7dff,metalness:.5,roughness:.3,emissive:0x4a3dc0,emissiveIntensity:.8}));hd.position.set(0,-.9,.1);s.add(hd);
  const led=new THREE.Mesh(new THREE.SphereGeometry(.05,12,12),new THREE.MeshBasicMaterial({color:0x6bf0a0}));led.position.set(.0,-.9,.26);s.add(led);rig.add(s);sens.push(led)}
 rig.rotation.y=-.35;
 let mx=0,my=0,tx=0,ty=0;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
 function size(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
  const wide=innerWidth>860;cam.position.set(0,wide?4.4:3.6,wide?20:14.5);cam.lookAt(0,wide?.5:.7,0);
  if(wide)cam.setViewOffset(w,h,-w*.15,-h*.1,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
 size();new ResizeObserver(size).observe(host);
 const t0=performance.now();
 function frame(now){
  mx+=(tx-mx)*.04;my+=(ty-my)*.04;
  const t=reduce?3:Math.max(0,(now-t0)/1000);
  rig.rotation.y=-.35+Math.sin(t*.2)*.12+mx*.35;rig.rotation.x=my*.06;
  bt.offset.x=-(t*.35)%1;
  const span=1.55*boxes.length;
  boxes.forEach((b,i)=>{let x=-4+i*1.55+t*.62*1.0;x=((x+4.6)%span+span)%span-4.6;b.m.position.x=x;
   const e=Math.min(1,Math.min(x+4.6,4.6-x)/.6);b.m.scale.setScalar(Math.max(.001,e))});
  pulses.forEach((p,i)=>{const k=((t*.14+i/6)%1+1)%1;p.position.copy(cab.getPoint(k));p.scale.setScalar(.7+.5*Math.sin(k*Math.PI))});
  sens.forEach((l,i)=>l.material.color.setHex(Math.sin(t*3+i*2)>0?0x6bf0a0:0x2b6a44));
  glowL.intensity=16+Math.sin(t*2)*4;
  renderer.render(scene,cam);
 }
 if(reduce){frame(0);addEventListener('resize',()=>frame(0))}else renderer.setAnimationLoop(frame);
}catch(e){console.warn('WebGL nedostupné',e);fb.style.display='flex'}
