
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
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);
 const key=new THREE.DirectionalLight(0xfff4e0,2.4);key.position.set(-6,8,10);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=7;
 Object.assign(key.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:1,far:40});scene.add(key);
 const root=new THREE.Group();scene.add(root);
 // podlaha
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(26,10),new THREE.ShadowMaterial({opacity:.25}));floor.rotation.x=-Math.PI/2;floor.position.y=-3.2;floor.receiveShadow=true;root.add(floor);
 // stěna
 const wall=new THREE.Mesh(new RoundedBoxGeometry(9,6.4,.4,4,.08),new THREE.MeshStandardMaterial({color:0xf6f3ec,roughness:.95}));wall.position.set(0,0,-.2);wall.receiveShadow=true;wall.castShadow=true;root.add(wall);
 const paintG=new THREE.PlaneGeometry(2.6,1);paintG.translate(0,.5,0);
 const paint=new THREE.Mesh(paintG,new THREE.MeshStandardMaterial({color:0x8fa68c,roughness:.8}));paint.position.set(0,-3.05,.005);root.add(paint);
 // váleček
 const rl=new THREE.Group();root.add(rl);
 const fur=new THREE.MeshStandardMaterial({color:0xefece2,roughness:1});
 const drum=new THREE.Mesh(new THREE.CapsuleGeometry(.55,1.9,12,32),fur);drum.rotation.z=Math.PI/2;drum.castShadow=true;rl.add(drum);
 const tint=new THREE.Mesh(new THREE.CylinderGeometry(.56,.56,2.62,48,1,true),new THREE.MeshStandardMaterial({color:0x8fa68c,roughness:1,transparent:true,opacity:.55,side:THREE.DoubleSide}));tint.rotation.z=Math.PI/2;rl.add(tint);
 const wire=new THREE.MeshStandardMaterial({color:0xb9bcb8,metalness:1,roughness:.25});
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const frame=new THREE.CatmullRomCurve3([V(-1.6,0,0),V(-1.7,0,.45),V(-1.2,0,.95),V(0,0,1.2),V(1.2,0,.95),V(1.7,0,.45),V(1.6,0,0)]);
 const fm=new THREE.Mesh(new THREE.TubeGeometry(frame,80,.045,12),wire);fm.castShadow=true;rl.add(fm);
 const hd=new THREE.Mesh(new THREE.CapsuleGeometry(.11,1.9,8,20),new THREE.MeshStandardMaterial({color:0xc4a87c,roughness:.5}));hd.position.set(0,-.95,1.45);hd.rotation.x=-.4;hd.castShadow=true;rl.add(hd);
 // plechovka
 const tin=new THREE.Group();tin.position.set(5.0,-3.2,1.8);root.add(tin);
 const tb=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.9,0],[.95,.06],[.95,1.5],[1,1.56],[1,1.7],[.9,1.7],[.9,1.55]].map(p=>new THREE.Vector2(...p)),48),new THREE.MeshStandardMaterial({color:0xe8e6df,metalness:.7,roughness:.35,side:THREE.DoubleSide}));tb.castShadow=true;tin.add(tb);
 const lab=new THREE.Mesh(new THREE.CylinderGeometry(.96,.96,.8,48,1,true),new THREE.MeshStandardMaterial({color:0x8fa68c,roughness:.6}));lab.position.y=.8;tin.add(lab);
 const top=new THREE.Mesh(new THREE.CircleGeometry(.9,40),new THREE.MeshPhysicalMaterial({color:0x8fa68c,roughness:.2,clearcoat:1}));top.rotation.x=-Math.PI/2;top.position.y=1.45;tin.add(top);
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const wide=w>900;cam.position.set(0,1,wide?20:19);root.scale.setScalar(wide?.8:.95);root.position.set(wide?2.4:-.3,wide?-.4:.2,0)}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame2(now){
  const t=reduce?2.2:(now-t0)/1000;
  const k=.5-.5*Math.cos(t*.6),y=-2.2+4.4*k;
  rl.position.set(0,y,.7);rl.rotation.z=0;drum.rotation.x=y*3;
  const ph=Math.max(0,y+3.05);paint.scale.y=ph;
  root.rotation.y=-.3+mx*.3;root.rotation.x=my*.08;
  cam.lookAt(0,.2,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame2)}
 
 requestAnimationFrame(frame2);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
