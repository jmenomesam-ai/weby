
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
 const cam=new THREE.PerspectiveCamera(30,1,.1,80);cam.position.set(0,5,25);
 const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(-6,10,9);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.04;
 Object.assign(key.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:1,far:40});scene.add(key);
 const root=new THREE.Group();scene.add(root);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.ShadowMaterial({opacity:.22}));floor.rotation.x=-Math.PI/2;floor.position.y=-3.2;floor.receiveShadow=true;root.add(floor);
 const steel=new THREE.MeshPhysicalMaterial({color:0xc3c8cd,metalness:.3,roughness:.45});
 const coat=new THREE.MeshPhysicalMaterial({color:0xe23a24,roughness:.42,clearcoat:.5,clearcoatRoughness:.3});
 const RB=(w,hh,d,r,mat)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,hh,d,3,r),mat);m.castShadow=m.receiveShadow=true;return m};
 // nosník I: délka podél osy x (len), výška h, šířka pásnice wd
 function ibeam(len,h,wd,mat,pad){const g=new THREE.Group();const fh=.24+pad,tw=.26+pad;
  const t=RB(len,fh,wd+pad*2,.05,mat);t.position.y=h/2-fh/2;g.add(t);
  const b=RB(len,fh,wd+pad*2,.05,mat);b.position.y=-h/2+fh/2;g.add(b);
  const w=RB(len,h-fh*2+.1,tw,.04,mat);g.add(w);return g}
 const COLH=5.4,FLOOR=-3,BEAMH=1.9,BEAMY=FLOOR+COLH+BEAMH/2-.05;
 // sloupy (nosník otočený do svislice)
 function column(x,mat,pad){const g=ibeam(COLH+(pad?.1:0),1.5,1.5,mat,pad);g.rotation.z=Math.PI/2;g.position.set(x,FLOOR+COLH/2,0);root.add(g);return g}
 column(3.7,steel,0);column(-3.7,coat,.03);
 [-3.7,3.7].forEach(x=>{const p=RB(2.8,.2,2.8,.05,steel);p.position.set(x,FLOOR+.1,0);root.add(p)});
 // trám: ocel celý, červený nátěr jen na levé polovině
 const beamS=ibeam(10,BEAMH,1.5,steel,0);beamS.position.set(0,BEAMY,0);root.add(beamS);
 const beamC=ibeam(5,BEAMH,1.5,coat,.06);beamC.position.set(-2.5,BEAMY,0);root.add(beamC);
 // plamen pod holou ocelí
 const fp=[];for(let i=0;i<=28;i++){const u=i/28;fp.push(new THREE.Vector2(Math.max(.001,Math.sin(Math.PI*Math.pow(u,.75))*.55*(1-u*.15)),u*3.2))}
 const flameMat=new THREE.MeshStandardMaterial({color:0xff7a1a,emissive:0xff3a00,emissiveIntensity:1.3,roughness:.6,transparent:true,opacity:.9});
 const flames=[];[[1.8,.7],[3.0,1],[4.1,.6]].forEach(([x,s],i)=>{const f=new THREE.Mesh(new THREE.LatheGeometry(fp,32),flameMat);f.position.set(x-.4,FLOOR+.2,.2*(i-1));f.userData.s=s;f.scale.set(s,s,s);root.add(f);flames.push(f)});
 const fl=new THREE.PointLight(0xff5a20,22,14,1.8);fl.position.set(3,-1,2);root.add(fl);
 function size(){const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();root.scale.setScalar(Math.min(1,w/h*.75,.95));cam.position.z=w/h<1?28:25}
 size();new ResizeObserver(size).observe(host);
 let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 const t0=performance.now();
 function frame(now){
  const t=reduce?1.5:(now-t0)/1000;
  flames.forEach((f,i)=>{const s=f.userData.s,k=1+Math.sin(t*5+i*2)*.08;f.scale.set(s*k,s*(1+Math.sin(t*7+i)*.1),s*k)});
  fl.intensity=22+Math.sin(t*9)*5;
  root.rotation.y=-.8+mx*.3+(reduce?0:Math.sin(t*.3)*.08);root.rotation.x=my*.06;
  cam.lookAt(0,.4,0);r.render(scene,cam);if(!reduce)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 document.documentElement.classList.add('gl');
}catch(err){console.warn('WebGL nedostupné',err)}
