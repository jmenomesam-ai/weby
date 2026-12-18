
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
 host.appendChild(r.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),0.04).texture;
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,6,22);
 const key=new THREE.DirectionalLight(0xfff0d0,2.6);key.position.set(-6,12,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});scene.add(key);
 const world=new THREE.Group();scene.add(world);
 // kopec
 const hp=[];for(let i=0;i<=30;i++){const u=i/30;hp.push(new THREE.Vector2(6.2*Math.cos(u*Math.PI/2)**.7+.001,-1.2+2.2*Math.sin(u*Math.PI/2)**1.3))}
 hp.unshift(new THREE.Vector2(0,-1.6));hp.unshift(new THREE.Vector2(0,-1.6));
 const hill=new THREE.Mesh(new THREE.LatheGeometry(hp.reverse().map(p=>p),96),new THREE.MeshStandardMaterial({color:0x6f9a58,roughness:.95,side:THREE.DoubleSide}));hill.receiveShadow=true;world.add(hill);
 const soil=new THREE.Mesh(new THREE.CylinderGeometry(6.25,5.4,.9,96),new THREE.MeshStandardMaterial({color:0x8a6a47,roughness:1}));soil.position.y=-1.65;world.add(soil);
 // dům
 const house=new THREE.Group();house.position.set(-.6,1.05,0);world.add(house);
 const wallM=new THREE.MeshStandardMaterial({color:0xf2e8cf,roughness:.9});
 const walls=new THREE.Mesh(new RoundedBoxGeometry(4.2,2.4,3,4,.08),wallM);walls.position.y=1.2;walls.castShadow=true;walls.receiveShadow=true;house.add(walls);
 const roof=new THREE.Group();house.add(roof);
 const rs=new THREE.Shape();rs.moveTo(-2.5,0);rs.lineTo(2.5,0);rs.lineTo(0,1.9);rs.closePath();
 const rm=new THREE.Mesh(new THREE.ExtrudeGeometry(rs,{depth:3.5,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:4}),new THREE.MeshStandardMaterial({color:0xc1693d,roughness:.7}));rm.position.set(0,2.4,-1.75);rm.castShadow=true;roof.add(rm);
 const ch=new THREE.Mesh(new RoundedBoxGeometry(.55,1.4,.55,3,.05),new THREE.MeshStandardMaterial({color:0x9a5e44,roughness:.9}));ch.position.set(1.2,3.5,-.3);ch.castShadow=true;roof.add(ch);
 const door=new THREE.Mesh(new RoundedBoxGeometry(.7,1.3,.1,3,.03),new THREE.MeshStandardMaterial({color:0x4a3322,roughness:.5}));door.position.set(0,.65,1.52);house.add(door);
 const glass=new THREE.MeshPhysicalMaterial({color:0x9fc6e8,roughness:.05,metalness:.1,clearcoat:1});
 [[-1.4,1.3],[1.4,1.3]].forEach(([x,y])=>{const w=new THREE.Mesh(new RoundedBoxGeometry(.9,.9,.1,3,.03),glass);w.position.set(x,y,1.52);house.add(w);const fr=new THREE.Mesh(new RoundedBoxGeometry(1.05,1.05,.06,3,.03),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6}));fr.position.set(x,y,1.49);house.add(fr)});
 // stromy
 function tree(x,z,s,c){const g=new THREE.Group();g.position.set(x,.95,z);g.scale.setScalar(s);
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,1.2,12),new THREE.MeshStandardMaterial({color:0x6b4a2f,roughness:1}));t.position.y=.6;t.castShadow=true;g.add(t);
  [[0,1.8,0,.8],[.35,1.4,.1,.55],[-.3,1.5,-.1,.5]].forEach(([a,b,d,rr])=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(rr,3),new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.position.set(a,b,d);m.castShadow=true;g.add(m)});world.add(g);return g}
 tree(3.2,.8,1,0x3f7a45);tree(-4,.6,.9,0x4f8a4a);tree(2.6,-2.2,.8,0x2f6a3c);tree(-3,-2.2,1.05,0x5a9650);tree(4.1,-.6,.6,0x6aa65a);
 // hromada cihel
 for(let i=0;i<6;i++){const b=new THREE.Mesh(new RoundedBoxGeometry(.5,.22,.28,2,.03),new THREE.MeshStandardMaterial({color:0xb5502f,roughness:.85}));b.position.set(-3.7+((i%3)*.52),1+(Math.floor(i/3)*.23),2.4);b.castShadow=true;world.add(b)}
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();world.scale.setScalar(.88);world.position.y=-.3}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?0:(now-t0)/1000;
  roof.position.y=(.5-.5*Math.cos(t*.8))*.55;
  world.rotation.y=-.5+Math.sin(t*.25)*.3+mx*.5;world.rotation.x=my*.06;
  cam.lookAt(0,.8,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
