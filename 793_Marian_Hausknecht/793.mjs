
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const host=document.getElementById('stage');
const fb=document.getElementById('fb');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

try{
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  host.appendChild(renderer.domElement);

  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;

  const cam=new THREE.PerspectiveCamera(35,1,0.1,100);
  cam.position.set(0,0.4,12);

  // zadní stěna přijímá světlo i stíny
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(60,40),new THREE.MeshStandardMaterial({color:0x231d6e,roughness:.95,metalness:0,envMapIntensity:.15}));
  wall.position.z=-1.6;wall.receiveShadow=true;scene.add(wall);

  const key=new THREE.DirectionalLight(0xb8b0ff,1.1);
  key.position.set(-6,6,7);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.radius=9;key.shadow.bias=-0.0005;
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:30});
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0x8c7bff,0x120e33,.5));

  const rig=new THREE.Group();scene.add(rig);

  // vypínač: zaoblená deska + kolébka
  function rrShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);
    s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
  const plateMat=new THREE.MeshPhysicalMaterial({color:0xf4f1ff,roughness:.35,clearcoat:.8,clearcoatRoughness:.25,envMapIntensity:.9});
  const plate=new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(1.7,1.7,.3),{depth:.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:6,curveSegments:14}),plateMat);
  plate.castShadow=plate.receiveShadow=true;
  const sw=new THREE.Group();sw.add(plate);
  const rockerMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.25,clearcoat:1,clearcoatRoughness:.15,envMapIntensity:1});
  const rocker=new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(.95,1.15,.2),{depth:.14,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:6,curveSegments:12}),rockerMat);
  rocker.position.z=.14;rocker.castShadow=true;
  const rockerPivot=new THREE.Group();rockerPivot.add(rocker);sw.add(rockerPivot);
  sw.position.set(-2.1,-1.5,0);rig.add(sw);

  // kabel
  const curve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.1,-.68,.2),new THREE.Vector3(-2.1,.4,.5),new THREE.Vector3(-1.6,1.8,.4),
    new THREE.Vector3(-.2,2.9,.1),new THREE.Vector3(1.2,3.1,.1),new THREE.Vector3(1.6,2.7,.1),new THREE.Vector3(1.6,2.15,.1)
  ],false,'catmullrom',.5);
  const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,140,.065,16,false),new THREE.MeshPhysicalMaterial({color:0x2a2470,roughness:.45,clearcoat:.5,envMapIntensity:.7}));
  cable.castShadow=true;rig.add(cable);

  // žárovka
  const bulb=new THREE.Group();bulb.position.set(1.6,2.15,.1);rig.add(bulb);
  const metal=new THREE.MeshPhysicalMaterial({color:0xcfc7ff,metalness:1,roughness:.28,envMapIntensity:1.2});
  const socketPts=[[.0,.78],[.2,.78],[.3,.7],[.34,.55],[.42,.5],[.42,.4],[.34,.36],[.42,.3],[.42,.2],[.34,.16],[.42,.1],[.42,0],[.3,-.04]].map(p=>new THREE.Vector2(p[0],p[1]));
  const socket=new THREE.Mesh(new THREE.LatheGeometry(socketPts,40),metal);socket.castShadow=true;bulb.add(socket);
  const gp=new THREE.SplineCurve([[.3,0],[.36,-.25],[.56,-.58],[.8,-1],[.93,-1.45],[.9,-1.9],[.74,-2.3],[.42,-2.55],[.0,-2.62]].map(p=>new THREE.Vector2(p[0],p[1]))).getPoints(60);
  const glassMat=new THREE.MeshPhysicalMaterial({color:0xffe2ae,emissive:0xffb347,emissiveIntensity:1,roughness:.12,metalness:0,clearcoat:1,transparent:true,opacity:.93,envMapIntensity:1.2});
  const glass=new THREE.Mesh(new THREE.LatheGeometry(gp,64),glassMat);bulb.add(glass);
  // vlákno
  const fil=new THREE.Mesh(new THREE.TorusGeometry(.14,.018,10,40,Math.PI*1.6),new THREE.MeshBasicMaterial({color:0xfff2d0}));
  fil.position.y=-1.35;bulb.add(fil);
  const lamp=new THREE.PointLight(0xffb15a,40,16,1.7);lamp.position.set(0,-1.5,.6);bulb.add(lamp);

  // světelný puls
  const pulse=new THREE.Mesh(new THREE.SphereGeometry(.11,20,20),new THREE.MeshBasicMaterial({color:0xfff0c8}));
  rig.add(pulse);
  const pl=new THREE.PointLight(0xffd28a,3,3.5,2);pulse.add(pl);

  function layout(){
    const w=host.clientWidth||innerWidth,h=host.clientHeight||600;
    renderer.setSize(w,h,false);
    cam.aspect=w/h;
    const narrow=w<860;
    rig.scale.setScalar(narrow?.82:1);
    rig.position.set(narrow?0:2.3,narrow?-.55:-.55,0);
    cam.position.z=narrow?(w/h<.8?15.5:13):12;
    cam.updateProjectionMatrix();
  }
  addEventListener('resize',layout);layout();

  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;},{passive:true});
  const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const clock=new THREE.Clock();

  function frame(t){
    mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    rig.rotation.y=mx*.16;rig.rotation.x=my*.06;
    cam.position.x=mx*.4;cam.lookAt(0,.2,0);
    const p=(t*.2)%1;
    const run=Math.min(p/.7,1);
    pulse.visible=p<.72&&p>.04;
    pulse.position.copy(curve.getPointAt(run));
    rockerPivot.rotation.x=-.25*smooth(0,.05,p)+.25*(1-smooth(0,.05,p))*0;
    const on=p<.7?.28:.28+.72*Math.sin(Math.PI*smooth(.7,1,p));
    glassMat.emissiveIntensity=.35+1.6*on;
    lamp.intensity=14+46*on;
    fil.material.color.setScalar(.6+.4*on);
    bulb.rotation.z=Math.sin(t*.8)*.035;
    bulb.position.y=2.15+Math.sin(t*1.1)*.02;
    renderer.render(scene,cam);
  }
  if(still){frame(3.2);}
  else{renderer.setAnimationLoop(()=>frame(clock.getElapsedTime()));}
}catch(err){
  console.warn('WebGL nedostupné',err);
  host.style.display='none';fb.style.display='flex';
}
