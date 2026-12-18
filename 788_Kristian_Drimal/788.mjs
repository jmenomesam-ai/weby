
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.getElementById('scene'),fb=document.getElementById('fb');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function gauge(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=3;
 for(let i=0;i<=10;i++){const a=Math.PI*.75+i/10*Math.PI*1.5;g.beginPath();g.moveTo(64+Math.cos(a)*48,64+Math.sin(a)*48);g.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);g.stroke()}
 g.strokeStyle='#e43a1b';g.lineWidth=5;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(5.2)*44,64+Math.sin(5.2)*44);g.stroke();
 g.fillStyle='#111';g.beginPath();g.arc(64,64,6,0,7);g.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
try{
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 host.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
 const cam=new THREE.PerspectiveCamera(30,1,.1,60);
 const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-3,6,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:20});scene.add(sun);
 const rig=new THREE.Group();scene.add(rig);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.3}));floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;rig.add(floor);
 const grey=new THREE.MeshPhysicalMaterial({color:0xa9aeb5,metalness:.55,roughness:.42,clearcoat:.4});
 const blk=new THREE.MeshPhysicalMaterial({color:0x1c1c1e,roughness:.6,metalness:.1});
 const pipeM=new THREE.MeshPhysicalMaterial({color:0xe5e8ec,metalness:1,roughness:.22});
 const redM=new THREE.MeshPhysicalMaterial({color:0xe43a1b,roughness:.4,clearcoat:.5});
 function tank(x,z,h,s){const g=new THREE.Group();g.position.set(x,0,z);
  const b=new THREE.Mesh(new THREE.LatheGeometry([[0.001,0],[.84,0],[.9,.05],[.92,.3],[.92,h-.3],[.9,h-.08],[.8,h],[0.001,h]].map(p=>new THREE.Vector2(p[0],p[1])),64),grey);b.castShadow=b.receiveShadow=true;g.add(b);
  const cap=new THREE.Mesh(new THREE.LatheGeometry([[.915,h-.5],[.94,h-.45],[.945,h-.1],[.84,h+.02],[.001,h+.03],[.001,h+.0],[.8,h-.02],[.925,h-.12]].map(p=>new THREE.Vector2(p[0],p[1])),64),blk);cap.castShadow=true;g.add(cap);
  const capb=new THREE.Mesh(new THREE.CylinderGeometry(.94,.94,.5,64,1,true),blk);capb.position.y=h-.3;g.add(capb);
  for(let i=0;i<5;i++){const a=-.9+i*.45;const n=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.12,16),blk);n.position.set(Math.sin(a)*.93,.5+i*.38,Math.cos(a)*.93);n.rotation.set(Math.PI/2,0,-a);n.lookAt(n.position.clone().multiplyScalar(2));n.rotateX(Math.PI/2);g.add(n)}
  g.scale.setScalar(s);rig.add(g);return g}
 tank(-1.2,0,2.7,1);tank(.45,-1.05,2.35,.92);
 // rozdělovač
 const man=new THREE.Group();man.position.set(2.7,0,.2);rig.add(man);
 const base=new THREE.Mesh(new RoundedBoxGeometry(2.2,.5,.5,4,.08),blk);base.position.set(0,.25,0);base.castShadow=true;man.add(base);
 const gt=gauge();
 for(let i=0;i<3;i++){const x=-.7+i*.7;
  const pump=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.9,32),blk);pump.position.set(x,.95,0);pump.castShadow=true;man.add(pump);
  const knob=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.16,32),redM);knob.position.set(x,1.5,0);man.add(knob);
  const dial=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.06,32),new THREE.MeshStandardMaterial({map:gt,roughness:.3}));dial.rotation.x=Math.PI/2;dial.position.set(x,.95,.21);man.add(dial);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.16,.015,12,32),pipeM);rim.position.set(x,.95,.245);man.add(rim);
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.9,16),pipeM);tube.position.set(x,1.9,-.1);tube.castShadow=true;man.add(tube)}
 // potrubí
 const hot=new THREE.CatmullRomCurve3([[-.3,2.35,.4],[.4,2.4,.6],[1.5,2.4,.5],[2.0,2.3,.1],[2.0,2.1,-.1]].map(p=>new THREE.Vector3(...p)));
 const cold=new THREE.CatmullRomCurve3([[-.3,.55,.9],[.6,.4,1.3],[1.8,.45,1.1],[2.5,.4,.7],[2.6,.5,.25]].map(p=>new THREE.Vector3(...p)));
 for(const c of[hot,cold]){const m=new THREE.Mesh(new THREE.TubeGeometry(c,60,.065,14),pipeM);m.castShadow=true;rig.add(m)}
 const blue=new THREE.MeshBasicMaterial({color:0x7cc4ff}),warm=new THREE.MeshBasicMaterial({color:0xffe6a8});
 const og=new THREE.SphereGeometry(.07,12,12),orbs=[];
 for(let i=0;i<14;i++){const m=new THREE.Mesh(og,i<7?warm:blue);rig.add(m);orbs.push(m)}
 rig.rotation.y=-.45;
 let mx=0,my=0,tx=0,ty=0;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
 function size(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
  const d=Math.max(11,7.6/(.536*cam.aspect));cam.position.set(0,4.3+(d-11)*.2,d);cam.lookAt(.75,1.45,0);cam.updateProjectionMatrix()}
 size();new ResizeObserver(size).observe(host);
 const t0=performance.now();
 function frame(now){
  mx+=(tx-mx)*.04;my+=(ty-my)*.04;
  const t=reduce?2:Math.max(0,(now-t0)/1000);
  rig.rotation.y=-.45+Math.sin(t*.25)*.18+mx*.4;rig.rotation.x=my*.05;
  orbs.forEach((o,i)=>{const c=i<7?hot:cold,k=(((t*.16+(i%7)/7)%1)+1)%1;o.position.copy(c.getPoint(k))});
  renderer.render(scene,cam);
 }
 if(reduce){frame(0);addEventListener('resize',()=>frame(0))}else renderer.setAnimationLoop(frame);
}catch(e){console.warn('WebGL nedostupné',e);fb.style.display='flex'}
