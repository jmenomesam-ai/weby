
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 host.appendChild(r.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),0.04).texture;
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,2.2,21);
 const key=new THREE.DirectionalLight(0xfff0d8,2.4);key.position.set(-5,9,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(key);
 const root=new THREE.Group();scene.add(root);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(9,48),new THREE.ShadowMaterial({opacity:.22}));floor.rotation.x=-Math.PI/2;floor.position.y=-3.2;floor.receiveShadow=true;root.add(floor);
 // vějíř vzorníků
 const fan=new THREE.Group();fan.position.set(.9,-2.7,0);root.add(fan);
 const cols=[0xb5321e,0xd8793a,0xe6b84a,0x9fb86a,0x4f8f6a,0x3d86a0,0x45649c,0x7a5aa0,0xb25784,0xeadfc8];
 const cards=cols.map((c,i)=>{const g=new RoundedBoxGeometry(1.5,5.6,.09,3,.04);g.translate(0,2.8,0);
  const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:c,roughness:.45,clearcoat:.5,clearcoatRoughness:.35}));
  m.position.z=i*.1;m.castShadow=true;fan.add(m);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.1,.5,.02),new THREE.MeshStandardMaterial({color:0xfdf8ec,roughness:.8}));stripe.position.set(0,.8,.06);m.add(stripe);return m});
 const rivet=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,1.2,28),new THREE.MeshStandardMaterial({color:0xcaa24c,metalness:1,roughness:.28}));rivet.rotation.x=Math.PI/2;rivet.position.set(0,.4,.5);fan.add(rivet);
 // plechovka
 const tin=new THREE.Group();tin.position.set(-3.4,-3.2,2.2);root.add(tin);
 const pts=[[0,0],[1.5,0],[1.58,.08],[1.58,2.2],[1.7,2.28],[1.7,2.45],[1.5,2.45],[1.5,2.3]].map(p=>new THREE.Vector2(p[0],p[1]));
 const body=new THREE.Mesh(new THREE.LatheGeometry(pts,64),new THREE.MeshStandardMaterial({color:0xd9d4c8,metalness:.9,roughness:.32,side:THREE.DoubleSide}));body.castShadow=true;tin.add(body);
 const label=new THREE.Mesh(new THREE.CylinderGeometry(1.595,1.595,1.1,64,1,true),new THREE.MeshStandardMaterial({color:0xb5321e,roughness:.6,side:THREE.DoubleSide}));label.position.y=1.1;tin.add(label);
 const paintMat=new THREE.MeshPhysicalMaterial({color:0xb5321e,roughness:.15,clearcoat:1});
 const paint=new THREE.Mesh(new THREE.CircleGeometry(1.48,48),paintMat);paint.rotation.x=-Math.PI/2;paint.position.y=2.2;tin.add(paint);
 const hl=new THREE.Mesh(new THREE.TorusGeometry(1.5,.05,12,48,Math.PI),new THREE.MeshStandardMaterial({color:0x888078,metalness:1,roughness:.3}));hl.position.y=2.3;hl.rotation.set(0,0,0);tin.add(hl);
 const tmpC=new THREE.Color();
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();root.scale.setScalar(w<420?.62:.74);root.position.y=-.2}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?1.2:(now-t0)/1000;
  const spread=.2+.035*Math.sin(t*.7);
  cards.forEach((c,i)=>{c.rotation.z=-(i-(cards.length-1)/2)*spread});
  tmpC.setHSL((t*.05)%1,.6,.46);paintMat.color.copy(tmpC);label.material.color.copy(tmpC);
  tin.rotation.y=-.5+Math.sin(t*.4)*.2;
  root.rotation.y=-.12+mx*.35;root.rotation.x=my*.1;
  cam.lookAt(0,-.2,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
