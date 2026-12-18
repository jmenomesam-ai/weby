
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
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
 const cam=new THREE.PerspectiveCamera(34,1,.1,80);
 const root=new THREE.Group();scene.add(root);
 const cu=new THREE.MeshStandardMaterial({color:0xd98a52,metalness:1,roughness:.28});
 const brass=new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:1,roughness:.3});
 const enamel=new THREE.MeshPhysicalMaterial({color:0xf4f7fb,roughness:.35,clearcoat:.6,clearcoatRoughness:.2});
 const V=(x,y)=>new THREE.Vector3(x,y,0);
 function pathOf(pts,cr){const p=new THREE.CurvePath();let cur=pts[0].clone();
  for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1];
   const d1=b.clone().sub(a).normalize(),d2=c.clone().sub(b).normalize();
   const s=b.clone().sub(d1.clone().multiplyScalar(cr)),e=b.clone().add(d2.clone().multiplyScalar(cr));
   p.add(new THREE.LineCurve3(cur,s));p.add(new THREE.QuadraticBezierCurve3(s,b.clone(),e));cur=e}
  p.add(new THREE.LineCurve3(cur,pts[pts.length-1]));return p}
 function pipe(pts,rad,cr){const path=pathOf(pts,cr);const m=new THREE.Mesh(new THREE.TubeGeometry(path,260,rad,28,false),cu);m.castShadow=true;root.add(m);return path}
 const supply=pipe([V(-9,2.4),V(-3.4,2.4),V(-3.4,3.6),V(2.2,3.6)],.14,.7);
 const ret=pipe([V(-9,.2),V(-2.6,.2),V(-2.6,-.8),V(2.2,-.8)],.14,.7);
 const riser=pipe([V(-6.4,-3.2),V(-6.4,2.4)],.14,.1);
 // spojky
 function ring(x,y,rad,ax){const g=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,.3,32),brass);g.position.set(x,y,0);g.rotation.z=ax;g.castShadow=true;root.add(g);return g}
 ring(-6.4,2.4,.24,Math.PI/2);ring(-6.4,.2,.24,Math.PI/2);ring(-4.7,2.4,.22,Math.PI/2);ring(-1.3,3.6,.22,Math.PI/2);ring(-1.2,-.8,.22,Math.PI/2);
 for(let i=0;i<2;i++){const nut=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.18,6),brass);nut.position.set(1.8,i?-.8:3.6,0);nut.rotation.z=Math.PI/2;root.add(nut)}
 // ventil
 const valve=new THREE.Group();
 const body=new THREE.Mesh(new THREE.SphereGeometry(.42,40,30),brass);body.scale.set(1.25,1,1);valve.add(body);
 const st=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.55,20),brass);st.position.y=.5;valve.add(st);
 const lev=new THREE.Mesh(new RoundedBoxGeometry(1.5,.14,.28,4,.06),new THREE.MeshStandardMaterial({color:0xc72b2b,roughness:.4}));lev.position.y=.82;valve.add(lev);
 valve.position.set(-4.7+.0,2.4,0);valve.scale.setScalar(.9);valve.children.forEach(c=>c.castShadow=true);root.add(valve);
 // radiátor
 const rad=new THREE.Group();
 const panelW=5.4,panelH=4.3;
 const rf=new THREE.Mesh(new RoundedBoxGeometry(panelW,.5,.45,4,.2),enamel);rf.position.set(0,panelH/2-.2,0);
 const rf2=rf.clone();rf2.position.y=-panelH/2+.2;
 rad.add(rf,rf2);
 const n=11;for(let i=0;i<n;i++){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.2,panelH-.6,10,24),enamel);f.position.set(-panelW/2+.55+i*(panelW-1.1)/(n-1),0,0);f.scale.z=1.1;rad.add(f)}
 rad.children.forEach(c=>{c.castShadow=true;c.receiveShadow=true});
 rad.position.set(5.1,1.45,0);root.add(rad);
 // proudění: světelné kroužky
 const flowM=new THREE.MeshBasicMaterial({color:new THREE.Color(.5,1.4,2.2)});
 const flows=[];
 [[supply,0],[ret,1],[riser,2]].forEach(([p,k])=>{const cnt=k==2?5:9;for(let i=0;i<cnt;i++){
  const t=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,12,32),flowM);root.add(t);flows.push({t,p,o:i/cnt,sp:k==2?.05:.07})}});
 // wall plate behind
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(40,16),new THREE.ShadowMaterial({opacity:.3}));wall.position.z=-.9;wall.receiveShadow=true;root.add(wall);
 const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(-5,8,9);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;
 Object.assign(key.shadow.camera,{left:-12,right:12,top:8,bottom:-8,near:1,far:30});scene.add(key);
 const rim=new THREE.PointLight(0x7fb5ff,60,30,1.6);rim.position.set(8,4,5);scene.add(rim);
 const tmp=new THREE.Vector3(),tg=new THREE.Vector3();
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  const narrow=w<620;root.position.set(narrow?.6:.2,narrow?-.6:-1.2,0);root.scale.setScalar(narrow?.82:.6);cam.position.z=narrow?24:21}
 cam.position.set(0,2,21);size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?0:(now-t0)/1000;
  flows.forEach(f=>{const u=((f.o+t*f.sp)%1+1)%1;f.p.getPointAt(u,tmp);f.p.getTangentAt(u,tg);f.t.position.copy(tmp);f.t.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tg)});
  lev.rotation.z=reduce?0:Math.sin(t*.8)*.5;
  root.rotation.y=-.18+mx*.3+(reduce?0:Math.sin(t*.25)*.08);root.rotation.x=my*.12;
  cam.lookAt(0,1,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
