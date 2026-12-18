
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const host=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
 host.appendChild(r.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),0.04).texture;
 const cam=new THREE.PerspectiveCamera(32,1,.1,80);cam.position.set(0,1.2,20);
 const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(-5,9,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=8;
 Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:40});scene.add(key);
 const root=new THREE.Group();scene.add(root);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(8,48),new THREE.ShadowMaterial({opacity:.18}));floor.rotation.x=-Math.PI/2;floor.position.y=-3.3;floor.receiveShadow=true;root.add(floor);
 // gradient barvy
 const cv=document.createElement('canvas');cv.width=512;cv.height=8;const g=cv.getContext('2d');
 const gr=g.createLinearGradient(0,0,512,0);['#b9a4ff','#ffb4cb','#ffd2a8','#a8ecd0','#9cc9ff','#b9a4ff'].forEach((c,i,a)=>gr.addColorStop(i/(a.length-1),c));g.fillStyle=gr;g.fillRect(0,0,512,8);
 const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;
 const paintMat=new THREE.MeshPhysicalMaterial({map:tex,roughness:.12,clearcoat:1,clearcoatRoughness:.05});
 // plechovka
 const can=new THREE.Group();can.position.set(-2.6,3.4,0);can.rotation.z=-.95;root.add(can);
 const prof=[[0,0],[1.3,0],[1.38,.08],[1.38,2.5],[1.5,2.58],[1.5,2.78],[1.3,2.78],[1.3,2.6]].map(p=>new THREE.Vector2(...p));
 const cb=new THREE.Mesh(new THREE.LatheGeometry(prof,64),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.25,metalness:.2,clearcoat:.8,side:THREE.DoubleSide}));cb.castShadow=true;can.add(cb);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(1.39,1.39,1.2,64,1,true),new THREE.MeshStandardMaterial({color:0x8d72f0,roughness:.5,side:THREE.DoubleSide}));band.position.y=1.3;can.add(band);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(1.28,40),paintMat);pool.rotation.x=-Math.PI/2;pool.position.y=2.55;can.add(pool);
 // proud
 const V=(x,y)=>new THREE.Vector3(x,y,0);
 const curve=new THREE.CatmullRomCurve3([V(.4,3.3),V(1.2,3.1),V(1.75,2.2),V(1.9,.8),V(1.9,-1.2),V(1.9,-2.8)]);
 const stream=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.2,20),paintMat);stream.castShadow=true;root.add(stream);
 // kaluž
 const puddle=new THREE.Mesh(new THREE.SphereGeometry(1,64,24),paintMat);puddle.scale.set(3.4,.28,2.6);puddle.position.set(1.9,-3.1,0);puddle.castShadow=false;root.add(puddle);
 // kapky
 const drops=[];for(let i=0;i<7;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.2+i%3*.06,24,16),paintMat);root.add(d);drops.push({m:d,ph:i/7,sx:(i%2?-1:1)*(.5+i*.25)})}
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();root.scale.setScalar(w<420?.74:.9);root.position.set(w<420?-.2:-.2,-.3,0)}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?1:(now-t0)/1000;
  tex.offset.x=-t*.12;
  can.rotation.z=-.95-Math.sin(t*.6)*.06;
  puddle.scale.set(3.4+Math.sin(t*1.2)*.1,.28,2.6+Math.cos(t*1.1)*.08);
  drops.forEach(o=>{const u=(o.ph+t*.25)%1;o.m.position.set(1.9+o.sx*(u<.5?u*1.2:(1-u)*1.2)*.8,3-6*u*u*.9+Math.sin(u*Math.PI)*1.2,0);o.m.position.y=Math.max(-3,3.2-6.2*u);o.m.position.x=1.9+Math.sin(o.ph*20)*(.6+u*1.5);o.m.scale.setScalar(1-u*.5)});
  root.rotation.y=-.25+mx*.4;root.rotation.x=my*.08;
  cam.lookAt(0,0,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
