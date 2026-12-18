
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
 const pm=new THREE.PMREMGenerator(r);
 scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;
 const cam=new THREE.PerspectiveCamera(42,1,.1,60);
 const root=new THREE.Group();scene.add(root);

 function rr(w,h,rad){const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+rad,y);s.lineTo(x+w-rad,y);s.quadraticCurveTo(x+w,y,x+w,y+rad);s.lineTo(x+w,y+h-rad);s.quadraticCurveTo(x+w,y+h,x+w-rad,y+h);
  s.lineTo(x+rad,y+h);s.quadraticCurveTo(x,y+h,x,y+h-rad);s.lineTo(x,y+rad);s.quadraticCurveTo(x,y,x+rad,y);return s}
 function slab(w,h,rad,t){const g=new THREE.ExtrudeGeometry(rr(w,h,rad),{depth:t,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:4,curveSegments:14});
  g.rotateX(Math.PI/2);g.translate(0,t/2,0);return g}
 function ring(w,h,rad,wd){const s=rr(w+wd*2,h+wd*2,rad+wd);s.holes.push(rr(w,h,rad));
  const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false,curveSegments:14});g.rotateX(Math.PI/2);return g}
 const plaster=new THREE.MeshStandardMaterial({color:0xe6e0d4,roughness:.92,metalness:0});
 const wallM=new THREE.MeshStandardMaterial({color:0xcfc6b4,roughness:.95});
 const glow=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.5,.7)});
 const tiers=[{w:6.6,h:4.4,y:1.0,t:.3},{w:5.0,h:3.2,y:.62,t:.3},{w:3.4,h:2.0,y:.24,t:.3}];
 const parts=[];
 tiers.forEach((t,i)=>{const g=new THREE.Group();
  const m=new THREE.Mesh(slab(t.w,t.h,.32,t.t),plaster);m.castShadow=m.receiveShadow=true;g.add(m);
  if(i>0){const rg=new THREE.Mesh(ring(t.w,t.h,.32,.1),glow);rg.position.y=-.01-0;rg.rotation.x=0;g.add(rg);rg.position.y=-.02;}
  g.position.set(0,t.y,0);g.userData={y:t.y,d:i};root.add(g);parts.push(g)});
 // spotlights (downlights)
 const dl=new THREE.MeshStandardMaterial({color:0xfff6dc,emissive:0xffe6a8,emissiveIntensity:2.4,roughness:.4});
 [[-2.4,-1.4],[2.4,-1.4],[-2.4,1.4],[2.4,1.4]].forEach(p=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.06,32),dl);c.position.set(p[0],1.0+.18,p[1]);c.rotation.x=0;root.add(c);});
 [[-1.0,0],[1.0,0]].forEach(p=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.05,32),dl);c.position.set(p[0],.24+.18,p[1]);root.add(c);parts[2].userData.lamps=1});
 // walls
 const back=new THREE.Mesh(new THREE.BoxGeometry(7.4,4.2,.2),wallM);back.position.set(0,-1.2,-2.55);back.receiveShadow=true;root.add(back);
 const left=new THREE.Mesh(new THREE.BoxGeometry(.2,4.2,5.4),wallM);left.position.set(-3.7,-1.2,.2);left.receiveShadow=true;root.add(left);
 // timber rafters visible on the right (loft)
 const wood=new THREE.MeshStandardMaterial({color:0xcfa974,roughness:.6});
 for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.28,.28,5.2),wood);b.position.set(3.0-i*.0,1.55+i*.0,0);b.userData.i=i;}
 // plasterboard sheet
 const sheet=new THREE.Group();
 const sb=new THREE.Mesh(new THREE.BoxGeometry(1.3,.07,2.4),new THREE.MeshStandardMaterial({color:0xcfc7b4,roughness:.9}));
 const sf=new THREE.Mesh(new THREE.BoxGeometry(1.28,.075,2.38),new THREE.MeshStandardMaterial({color:0xf1ede2,roughness:.95}));
 sheet.add(sb,sf);sb.castShadow=true;sheet.position.set(2.6,-1.4,1.4);sheet.rotation.set(.3,.6,.2);root.add(sheet);
 // lights
 const key=new THREE.PointLight(0xffc27a,10,9,2);key.position.set(0,.4,0);root.add(key);
 const key2=new THREE.PointLight(0xffe3b0,8,7,2);key2.position.set(0,.95,0);root.add(key2);
 const fill=new THREE.PointLight(0xfff3e0,22,16,1.6);fill.position.set(1,-2.6,3.2);root.add(fill);
 const fill2=new THREE.HemisphereLight(0xffffff,0xb9a98c,.25);scene.add(fill2);
 const sun=new THREE.DirectionalLight(0xffffff,1.1);sun.position.set(3,6,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:20});sun.shadow.radius=6;scene.add(sun);

 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?52:42;cam.updateProjectionMatrix()}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;host.parentElement.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();mx=(e.clientX-b.left)/b.width-.5;my=(e.clientY-b.top)/b.height-.5});
 const ease=x=>1-Math.pow(1-x,3);
 const t0=performance.now();
 function frame(now){
  const t=reduce?9:(now-t0)/1000;
  parts.forEach((g,i)=>{const k=ease(Math.min(1,Math.max(0,(t-.3-i*.45)/1.1)));g.position.y=g.userData.y+(1-k)*(1.8+i*.4)});
  glow.color.setRGB(2.2,1.5,.7).multiplyScalar(.6+.4*ease(Math.min(1,Math.max(0,(t-1.6)/1.2))));
  const sway=reduce?0:Math.sin(t*.35)*.35;
  cam.position.set(2.6+sway+mx*1.6,-2.4+my*.6,10.2);cam.lookAt(0,.2,-.3);
  sheet.rotation.y=.6+(reduce?0:Math.sin(t*.5)*.35);sheet.position.y=-1.4+(reduce?0:Math.sin(t*.8)*.12);
  r.render(scene,cam);
  if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 if(reduce)setTimeout(()=>requestAnimationFrame(frame),50);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
