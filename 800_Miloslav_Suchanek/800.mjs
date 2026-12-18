
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const host=document.getElementById('scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.0;
 host.appendChild(r.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),0.04).texture;
 scene.environmentIntensity=.8;
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,2.4,22);
 const key=new THREE.SpotLight(0xffe2b0,600,60,.5,.6,1.4);key.position.set(-8,12,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
 const glint=new THREE.PointLight(0xffd9a0,90,30,1.6);scene.add(glint);
 const root=new THREE.Group();scene.add(root);
 // zrcadlová podlaha
 const floor=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshStandardMaterial({color:0x14100d,metalness:.9,roughness:.12}));floor.rotation.x=-Math.PI/2;floor.position.y=-3;floor.receiveShadow=true;root.add(floor);
 const lac=(c)=>new THREE.MeshPhysicalMaterial({color:c,roughness:.08,metalness:0,clearcoat:1,clearcoatRoughness:.03,reflectivity:.8});
 const brass=new THREE.MeshStandardMaterial({color:0xc9a35b,metalness:1,roughness:.22});
 function turned(h,wmax,seed){const p=[new THREE.Vector2(0,0)];
  const N=60;for(let i=0;i<=N;i++){const y=i/N*h;const u=i/N;
   const r=wmax*(.28+.72*Math.sin(Math.PI*u)**1.6)+Math.sin(u*Math.PI*seed)*wmax*.11*Math.sin(Math.PI*u);
   p.push(new THREE.Vector2(Math.max(r,.12),y))}
  p.push(new THREE.Vector2(0,h));return p}
 const items=[];
 function add(geo,mat,x,z,y0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y0,z);m.castShadow=true;root.add(m);items.push(m);return m}
 add(new THREE.LatheGeometry(turned(6.2,.75,7),96),lac(0x5e0f1a),-3.2,0,-3);
 add(new THREE.LatheGeometry(turned(4.6,.62,5),96),lac(0x0a0a0c),0,.6,-3);
 add(new THREE.LatheGeometry(turned(5.4,.7,9),96),lac(0x1a3a33),3.1,-.2,-3);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(.95,64,48),lac(0x5e0f1a));ball.position.set(1.6,-2.05,2.8);ball.castShadow=true;root.add(ball);
 [[-3.2,0],[0,.6],[3.1,-.2]].forEach(([x,z])=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.25,.14,64),brass);t.position.set(x,-2.93,z);t.receiveShadow=true;root.add(t)});
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const n=w/h<1;root.scale.setScalar(n?.85:.74);root.position.y=n?3.2:2.9;cam.position.z=n?24:22}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?1:(now-t0)/1000;
  glint.position.set(Math.sin(t*.5)*9,5+Math.sin(t*.7)*2,7);
  root.rotation.y=Math.sin(t*.25)*.22+mx*.4;root.rotation.x=my*.05;
  ball.position.y=-2.05+Math.abs(Math.sin(t*.9))*.05;
  cam.lookAt(0,2.2,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
