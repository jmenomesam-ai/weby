
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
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
 const cam=new THREE.PerspectiveCamera(36,1,.1,60);
 const root=new THREE.Group();scene.add(root);
 // šumová bump mapa
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 const id=x.createImageData(128,128);for(let i=0;i<id.data.length;i+=4){const v=120+Math.random()*135;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}x.putImageData(id,0,0);
 const bump=new THREE.CanvasTexture(c);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 // základ
 const base=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.9,.3,64),new THREE.MeshStandardMaterial({color:0x8f7a5c,roughness:1}));
 base.position.y=-.15;base.receiveShadow=true;root.add(base);
 const bricks=[];
 const mortar=new THREE.Mesh(new THREE.BoxGeometry(6.2,2.6,.5),new THREE.MeshStandardMaterial({color:0xb7ab95,roughness:1}));
 mortar.position.set(0,1.3,-.02);mortar.receiveShadow=true;root.add(mortar);
 const rows=7,bh=.37;
 function add(w,h,d,xp,yp,col,rough){
  const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,.05),new THREE.MeshStandardMaterial({color:col,roughness:rough,bumpMap:bump,bumpScale:.8,envMapIntensity:.45}));
  m.castShadow=m.receiveShadow=true;m.position.set(xp,yp,.04);m.userData={y:yp,row:Math.round((yp-bh/2)/bh)};root.add(m);bricks.push(m);return m}
 // lícové zdivo vlevo (x -3 .. -0.1)
 for(let i=0;i<rows;i++){let px=-3.0;let first=i%2===1;
  while(px<-0.12){let w=first?.41:.84;first=false;if(px+w>-0.1)w=-0.1-px;if(w<.2)break;
   const col=new THREE.Color().setHSL(.03+rnd()*.02,.6+rnd()*.1,.2+rnd()*.07);
   add(w-.04,bh-.04,.46,px+w/2,bh/2+i*bh+.02,col,.78);px+=w+.0}
 }
 // kamenná zeď vpravo (x 0.1 .. 3)
 for(let i=0;i<rows-1;i++){let px=.12;const h=.4+rnd()*.06;
  while(px<3.0){let w=.55+rnd()*.6;if(px+w>3.02)w=3.02-px;if(w<.25)break;
   const col=new THREE.Color().setHSL(.1+rnd()*.05,.14+rnd()*.12,.34+rnd()*.14);
   add(w-.04,h,.5,px+w/2,.05+i*.42+h/2,col,.95);px+=w}
 }
 // zednická lžíce
 const tr=new THREE.Group();
 const bl=new THREE.Shape();bl.moveTo(0,.7);bl.quadraticCurveTo(.38,.15,.0,-.55);bl.quadraticCurveTo(-.38,.15,0,.7);
 const bg=new THREE.ExtrudeGeometry(bl,{depth:.03,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:20});
 const steel=new THREE.MeshStandardMaterial({color:0xc9ced2,metalness:1,roughness:.25});
 const blade=new THREE.Mesh(bg,steel);blade.castShadow=true;tr.add(blade);
 const hd=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.55,20),new THREE.MeshStandardMaterial({color:0x7a4a28,roughness:.6}));hd.position.set(0,-.95,.25);hd.rotation.x=.5;hd.castShadow=true;tr.add(hd);
 const nk=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.5,10),steel);nk.position.set(0,-.62,.1);nk.rotation.x=.55;tr.add(nk);
 tr.scale.set(1.1,1.1,1.1);tr.position.set(2.1,3.2,1.4);tr.rotation.set(-.4,.4,.5);root.add(tr);
 const sun=new THREE.DirectionalLight(0xfff0d6,2.0);sun.position.set(-4,7,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=5;
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:25});scene.add(sun);
 scene.add(new THREE.HemisphereLight(0xfff6e8,0x8a6e4c,.2));
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;host.parentElement.addEventListener('pointermove',e=>{const b=host.getBoundingClientRect();mx=(e.clientX-b.left)/b.width-.5;my=(e.clientY-b.top)/b.height-.5});
 const ease=x=>1-Math.pow(1-x,3);const t0=performance.now();
 function frame(now){
  const t=reduce?20:(now-t0)/1000;
  bricks.forEach((b,i)=>{const row=b.userData.row;const k=ease(Math.min(1,Math.max(0,(t-.1-row*.12-(i%5)*.03)/.5)));
   b.position.y=b.userData.y+(1-k)*3.2;b.visible=k>0;b.rotation.z=(1-k)*.35*((i%2)?1:-1)});
  const ta=ease(Math.min(1,Math.max(0,(t-1.2)/1.0)));
  tr.position.y=2.9+ (1-ta)*2.5+(reduce?0:Math.sin(t*1.1)*.08);tr.rotation.y=.4+(reduce?0:Math.sin(t*.6)*.35);
  const sw=reduce?0:Math.sin(t*.3)*.5;
  cam.position.set(1.5+sw+mx*2,3.4-my*1.2,10.8);cam.lookAt(0,1.6,0);
  r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
