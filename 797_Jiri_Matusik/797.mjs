
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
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
 const cam=new THREE.PerspectiveCamera(32,1,.1,80);cam.position.set(0,1.5,19);
 const key=new THREE.DirectionalLight(0xffe9cf,2.6);key.position.set(-6,9,9);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
 Object.assign(key.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:1,far:40});scene.add(key);
 const root=new THREE.Group();scene.add(root);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.ShadowMaterial({opacity:.28}));floor.rotation.x=-Math.PI/2;floor.position.y=-3;floor.receiveShadow=true;root.add(floor);
 // vzor tapety
 const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
 g.fillStyle='#f6ead2';g.fillRect(0,0,256,256);g.strokeStyle='#b9573a';g.fillStyle='#6b7240';g.lineWidth=5;
 [[64,64],[192,192]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,y-44);g.quadraticCurveTo(x+34,y,x,y+44);g.quadraticCurveTo(x-34,y,x,y-44);g.stroke();g.beginPath();g.arc(x,y,9,0,7);g.fill()});
 [[192,64],[64,192]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,22,0,7);g.stroke();g.beginPath();g.arc(x,y,6,0,7);g.fillStyle='#b9573a';g.fill();g.fillStyle='#6b7240'});
 const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const paperMat=new THREE.MeshStandardMaterial({map:tex,roughness:.7,side:THREE.DoubleSide});
 const rollTex=tex.clone();rollTex.needsUpdate=true;rollTex.repeat.set(4,1);
 // role
 const roll=new THREE.Group();roll.position.set(-4.3,-1.8,0);root.add(roll);
 const cyl=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,5,64,1,true),new THREE.MeshStandardMaterial({map:rollTex,roughness:.7}));cyl.rotation.x=Math.PI/2;cyl.castShadow=true;roll.add(cyl);
 const core=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,5.3,32),new THREE.MeshStandardMaterial({color:0xc9a77a,roughness:.9}));core.rotation.x=Math.PI/2;roll.add(core);
 const capM=new THREE.MeshStandardMaterial({color:0xefe2c6,roughness:.9});
 [2.51,-2.51].forEach(z=>{const c=new THREE.Mesh(new THREE.RingGeometry(.45,1.2,64),capM);c.position.z=z;if(z<0)c.rotation.y=Math.PI;roll.add(c)});
 // rozvinutý pás
 const curve=new THREE.CatmullRomCurve3([[-4.3,-3,0],[-2,-3.0,0],[0.5,-2.96,0],[2.6,-2.2,0],[3.7,-.2,0],[3.9,2.2,0],[3.6,4,0]].map(p=>new THREE.Vector3(...p)));
 const N=120,hw=2.5,pos=[],uv=[],idx=[];
 for(let i=0;i<=N;i++){const u=i/N,p=curve.getPoint(u);[-1,1].forEach((s,k)=>{pos.push(p.x,p.y,s*hw);uv.push(u*3.2,k)})}
 for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));rg.setIndex(idx);rg.computeVertexNormals();
 const strip=new THREE.Mesh(rg,paperMat);strip.castShadow=true;strip.receiveShadow=true;root.add(strip);
 // lžíce na štuk
 const trowel=new THREE.Group();root.add(trowel);
 const sh=new THREE.Shape();sh.moveTo(-.9,-1.6);sh.lineTo(.9,-1.6);sh.quadraticCurveTo(1.05,-1.6,1,-1.4);sh.lineTo(.5,1.8);sh.quadraticCurveTo(0,2.3,-.5,1.8);sh.lineTo(-1,-1.4);sh.quadraticCurveTo(-1.05,-1.6,-.9,-1.6);
 const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.03,bevelSize:.04,bevelSegments:4,curveSegments:24}),new THREE.MeshStandardMaterial({color:0xf0f1f2,metalness:.55,roughness:.3}));blade.castShadow=true;trowel.add(blade);
 const handle=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.12,0],[.2,.4],[.22,1],[.18,1.5],[.2,1.6],[0,1.65]].map(p=>new THREE.Vector2(p[0],p[1])),32),new THREE.MeshStandardMaterial({color:0x8a5a34,roughness:.5}));handle.position.set(0,-1.3,.7);handle.rotation.x=Math.PI/2+.3;handle.position.y=-1.9;trowel.add(handle);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.9,12),new THREE.MeshStandardMaterial({color:0xb9bcc0,metalness:1,roughness:.25}));post.position.set(0,-1.3,.35);post.rotation.x=.5;trowel.add(post);
 trowel.scale.setScalar(1);
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();root.scale.setScalar(Math.min(1.12,w/h*.62));root.position.y=-.4}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?0:(now-t0)/1000;
  tex.offset.x=-t*.08;roll.rotation.z=t*.45;
  trowel.position.set(0.6+Math.sin(t*.7)*.5,1.2+Math.sin(t*1.1)*.2,2.4);trowel.rotation.set(-.15,Math.sin(t*.5)*.25,-.6+Math.sin(t*.7)*.12);
  root.rotation.y=-.2+mx*.4+(reduce?0:Math.sin(t*.3)*.08);root.rotation.x=my*.1;
  cam.lookAt(0,.6,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
