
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
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,1,24);
 const key=new THREE.DirectionalLight(0xffeed2,2.5);key.position.set(-6,9,10);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;
 Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:40});scene.add(key);
 const root=new THREE.Group();scene.add(root);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(30,12),new THREE.ShadowMaterial({opacity:.25}));ground.rotation.x=-Math.PI/2;ground.position.y=-3;ground.receiveShadow=true;root.add(ground);
 const COLS=8,ROWS=9,BW=1.2,BH=.5,GAP=.05;
 const back=new THREE.Mesh(new THREE.BoxGeometry(COLS*(BW+GAP)+.2,ROWS*(BH+GAP)+.05,.3),new THREE.MeshStandardMaterial({color:0xb8aa90,roughness:1}));
 back.position.set(0,-3+ROWS*(BH+GAP)/2,-.1);back.receiveShadow=true;root.add(back);
 const bricks=[];
 const E=COLS*(BW+GAP)/2-GAP/2,HW=BW/2-.03;
 for(let j=0;j<ROWS;j++){const y=-3+BH/2+j*(BH+GAP),rot=(Math.random()-.5)*.02;
  if(j%2===0){for(let i=0;i<COLS;i++)bricks.push({x:(i-(COLS-1)/2)*(BW+GAP),y,w:BW,k:bricks.length,rot})}
  else{bricks.push({x:-E+HW/2,y,w:HW,k:bricks.length,rot});for(let i=0;i<COLS-1;i++)bricks.push({x:(i-(COLS-2)/2)*(BW+GAP),y,w:BW,k:bricks.length,rot});bricks.push({x:E-HW/2,y,w:HW,k:bricks.length,rot})}}
 const geo=new RoundedBoxGeometry(1,BH,.7,2,.06);
 const mesh=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),bricks.length);
 mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 const pal=[0xa8472b,0xb5502f,0x98402a,0xc05a38,0xa24b2e].map(c=>new THREE.Color(c));
 bricks.forEach((b,n)=>mesh.setColorAt(n,pal[(n*7+Math.floor(n/3))%pal.length].clone().offsetHSL(0,0,(Math.sin(n*12.9)*.03))));
 mesh.instanceColor.needsUpdate=true;
 // lžíce
 const trowel=new THREE.Group();root.add(trowel);
 const sh=new THREE.Shape();sh.moveTo(-.8,-1.3);sh.lineTo(.8,-1.3);sh.quadraticCurveTo(.95,-1.3,.9,-1.1);sh.lineTo(.4,1.4);sh.quadraticCurveTo(0,1.8,-.4,1.4);sh.lineTo(-.9,-1.1);sh.quadraticCurveTo(-.95,-1.3,-.8,-1.3);
 const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:true,bevelThickness:.03,bevelSize:.04,bevelSegments:4,curveSegments:24}),new THREE.MeshStandardMaterial({color:0xdadcdc,metalness:.6,roughness:.3}));blade.castShadow=true;trowel.add(blade);
 const hd=new THREE.Mesh(new THREE.CapsuleGeometry(.16,1.2,6,16),new THREE.MeshStandardMaterial({color:0x7a4a28,roughness:.5}));hd.position.set(0,-1.9,.5);hd.rotation.x=1.1;trowel.add(hd);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.8,10),new THREE.MeshStandardMaterial({color:0xb9bcc0,metalness:1,roughness:.3}));stem.position.set(0,-1.35,.25);stem.rotation.x=.7;trowel.add(stem);
 const dummy=new THREE.Object3D();
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();root.scale.setScalar(Math.min(1.35,w/h*1.05));root.position.y=-.1}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now(),T=17,STEP=.14;
 const ease=u=>1-Math.pow(1-u,3);
 function frame(now){
  const ph=reduce?12:((now-t0)/1000)%T;
  let top=0,lastX=0,lastY=-3;
  bricks.forEach((b,n)=>{
   const lt=ph-b.k*STEP;let s=1,y=b.y,dy=0;
   if(lt<0)s=0.0001;else if(lt<.7){dy=(1-ease(lt/.7))*5}
   if(ph>15)s=Math.max(.0001,1-(ph-15)/1.8);
   if(lt>=0&&lt<1.2){lastX=b.x;lastY=b.y+dy}
   dummy.position.set(b.x,y+dy,0);dummy.rotation.set(0,0,lt<.7?b.rot*10*(1-lt/.7):0);dummy.scale.set(b.w*s,s,s);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix)});
  mesh.instanceMatrix.needsUpdate=true;
  trowel.position.set(lastX+1.4,lastY+1.6+Math.sin(ph*4)*.08,1.2);trowel.rotation.set(.3,-.3,.5);
  root.rotation.y=-.18+mx*.3;root.rotation.x=my*.06;
  cam.lookAt(0,.8,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
