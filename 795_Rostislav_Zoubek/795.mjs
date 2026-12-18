
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.getElementById('scene'),fb=document.getElementById('fb');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function woodTex(){const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
 g.fillStyle='#d8b27e';g.fillRect(0,0,256,512);
 for(let i=0;i<70;i++){g.strokeStyle='rgba(120,80,40,'+(.08+Math.random()*.18)+')';g.lineWidth=.6+Math.random()*2;g.beginPath();const x=Math.random()*256;g.moveTo(x,0);
  for(let y=0;y<=512;y+=32)g.lineTo(x+Math.sin(y*.02+i)*6,y);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
try{
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 host.appendChild(renderer.domElement);
 const scene=new THREE.Scene();
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
 const cam=new THREE.PerspectiveCamera(30,1,.1,60);
 const sun=new THREE.DirectionalLight(0xfff0d6,2.4);sun.position.set(-4,5,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=6;
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});scene.add(sun);
 const rig=new THREE.Group();scene.add(rig);
 // zeď
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(9,7),new THREE.ShadowMaterial({opacity:.3}));wall.position.z=-.01;wall.receiveShadow=true;rig.add(wall);
 const W=2.5,Hh=3.3,Tk=.16;
 const wood=new THREE.MeshPhysicalMaterial({map:woodTex(),roughness:.7});
 const panel=new THREE.Mesh(new RoundedBoxGeometry(W,Hh,Tk,4,.05),wood);panel.position.z=Tk/2;panel.castShadow=panel.receiveShadow=true;rig.add(panel);
 // lamely
 for(let i=0;i<9;i++){const sl=new THREE.Mesh(new RoundedBoxGeometry(W-.4,.17,.08,2,.03),wood);sl.position.set(0,Hh/2-.38-i*.34,Tk+.015);sl.rotation.x=-.45;sl.castShadow=true;sl.receiveShadow=true;rig.add(sl)}
 const brass=new THREE.MeshPhysicalMaterial({color:0xc8a04a,metalness:1,roughness:.3});
 for(const y of[-1.1,1.1]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.5,16),brass);h.rotation.z=Math.PI/2;h.position.set(-W/2-.02,y,Tk+.08);h.castShadow=true;rig.add(h)}
 // barva
 const paintM=new THREE.MeshPhysicalMaterial({color:0xc4602f,roughness:.2,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:.97});
 const PH=Hh-.3,PW=W-.2,PZ=Tk+.095;
 const paint=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),paintM);paint.position.z=PZ;paint.receiveShadow=true;rig.add(paint);
 // štětec
 const brush=new THREE.Group();
 const hand=new THREE.Mesh(new THREE.LatheGeometry([[.001,.7],[.1,.72],[.17,.95],[.19,1.35],[.12,1.9],[.07,2.05],[.001,2.07]].map(p=>new THREE.Vector2(p[0],p[1])),32),new THREE.MeshPhysicalMaterial({color:0x6b4126,roughness:.3,clearcoat:1}));hand.scale.z=.7;hand.castShadow=true;brush.add(hand);
 const fer=new THREE.Mesh(new THREE.CylinderGeometry(.2,.17,.34,32),new THREE.MeshPhysicalMaterial({color:0xd9dde0,metalness:1,roughness:.22}));fer.scale.z=.5;fer.position.y=.56;fer.castShadow=true;brush.add(fer);
 const bris=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.42,32),new THREE.MeshStandardMaterial({color:0xe8d9b0,roughness:.9}));bris.scale.z=.3;bris.position.y=.21;bris.castShadow=true;brush.add(bris);
 const tipM=new THREE.Mesh(new THREE.CylinderGeometry(.17,.14,.12,32),new THREE.MeshPhysicalMaterial({color:0xb4501f,roughness:.3,clearcoat:.8}));tipM.scale.z=.34;tipM.position.y=.05;brush.add(tipM);
 const bg=new THREE.Group();bg.add(brush);bg.rotation.x=.55;rig.add(bg);
 // plechovka
 const tin=new THREE.Group();tin.position.set(2.1,-1.75,1.5);
 const tb=new THREE.Mesh(new THREE.LatheGeometry([[.001,0],[.5,0],[.52,.03],[.52,.7],[.56,.72],[.56,.78],[.5,.78],[.001,.62]].map(p=>new THREE.Vector2(p[0],p[1])),48),new THREE.MeshPhysicalMaterial({color:0xcfd4d6,metalness:1,roughness:.3}));tb.castShadow=true;tin.add(tb);
 const tp=new THREE.Mesh(new THREE.CircleGeometry(.47,40),paintM);tp.rotation.x=-Math.PI/2;tp.position.y=.7;tin.add(tp);
 const lab=new THREE.Mesh(new THREE.CylinderGeometry(.525,.525,.34,48,1,true),new THREE.MeshStandardMaterial({color:0xc4602f,roughness:.6}));lab.position.y=.35;tin.add(lab);
 const g2=new THREE.Group();g2.add(tin);rig.add(g2);
 rig.rotation.y=-.22;rig.position.y=.1;
 let mx=0,my=0,tx=0,ty=0;
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
 function size(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
  const d=w/h>1?12.5:(w/h>.8?14:15.5);cam.position.set(.4,.4,d);cam.lookAt(.35,-.15,0);cam.updateProjectionMatrix()}
 size();new ResizeObserver(size).observe(host);
 const CYC=11,top=Hh/2-.15;
 function setPaint(p,fade){
  const h=Math.max(.001,PH*p);paint.scale.y=h/PH;paint.position.y=top-h/2;paintM.opacity=.97*fade;
  const y=top-PH*p;const x=Math.sin(p*38)*(PW/2-.35)*(p>0&&p<1?1:0);
  bg.position.set(x,y+.0,PZ+.05);
  bg.visible=p<.999;
 }
 const t0=performance.now();
 function frame(now){
  mx+=(tx-mx)*.04;my+=(ty-my)*.04;
  const t=reduce?7:Math.max(0,(now-t0)/1000),c=t%CYC;
  rig.rotation.y=-.22+mx*.4;rig.rotation.x=my*.06;
  if(c<8.5)setPaint(ease(c/8.5),1);else if(c<9.5)setPaint(1,1);else setPaint(1,1-ease((c-9.5)/1.2));
  if(c>=9.5&&c<10.7){}
  if(c>=10.7){setPaint(.0,1)}
  if(c>=9.5&&c<10.7)paint.scale.y=1;
  renderer.render(scene,cam);
 }
 if(reduce){frame(0);addEventListener('resize',()=>frame(0))}else renderer.setAnimationLoop(frame);
}catch(e){console.warn('WebGL nedostupné',e);fb.style.display='flex'}
