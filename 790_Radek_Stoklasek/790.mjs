
const hero=document.getElementById('hero');
try{
  const THREE=await import('three');
  const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
  const {RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js');
  const canvas=document.getElementById('gl'),box=document.getElementById('scene');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;
  const cam=new THREE.PerspectiveCamera(30,1,.1,100);
  const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.position.set(4,7,5);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=6;sun.shadow.bias=-.0004;
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});scene.add(sun);
  const world=new THREE.Group();scene.add(world);
  const M=(c,r=.55,m=0,x={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
  // zem
  const ground=new THREE.Mesh(new THREE.CircleGeometry(3.6,64),M(0xeaf2fc,.9));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.6,.025,12,96),M(0x9fc2f2,.4));ring.rotation.x=Math.PI/2;ring.position.y=.01;world.add(ring);
  // dům
  const body=new THREE.Mesh(new RoundedBoxGeometry(3.2,1.7,2.2,6,.07),M(0xf7fafe,.7));body.position.y=.85;body.castShadow=body.receiveShadow=true;world.add(body);
  const tri=new THREE.Shape();tri.moveTo(-1.85,0);tri.lineTo(0,1.1);tri.lineTo(1.85,0);tri.lineTo(-1.85,0);
  const roofG=new THREE.ExtrudeGeometry(tri,{depth:2.6,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:4});
  roofG.translate(0,0,-1.3);
  const roof=new THREE.Mesh(roofG,M(0x1c3f7d,.45,.1,{clearcoat:.4}));roof.position.y=1.68;roof.castShadow=true;world.add(roof);
  const chim=new THREE.Mesh(new RoundedBoxGeometry(.32,.8,.32,4,.03),M(0xb9c7dd,.8));chim.position.set(-.9,2.25,-.5);chim.castShadow=true;world.add(chim);
  const win=M(0xbcd8ff,.15,0,{emissive:0x5aa0ff,emissiveIntensity:.25});
  [[-.9,1.1],[.9,1.1]].forEach(([x,y])=>{const w=new THREE.Mesh(new RoundedBoxGeometry(.7,.6,.08,4,.03),win);w.position.set(x,.95,1.1);world.add(w);});
  const door=new THREE.Mesh(new RoundedBoxGeometry(.5,.95,.08,4,.03),M(0x1c3f7d,.4));door.position.set(0,.5,1.1);world.add(door);
  // hromosvod
  const metal=M(0xdfe9f8,.22,1);
  const copper=M(0x5aa0ff,.25,.9,{emissive:0x1f6feb,emissiveIntensity:.35});
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,.95,20),metal);rod.position.set(0,3.28,1.2);rod.castShadow=true;world.add(rod);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.05,20,16),M(0xffffff,.2,1,{emissive:0x9fd0ff,emissiveIntensity:1}));tip.position.set(0,3.78,1.2);world.add(tip);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,.08,20),metal);base.position.set(0,2.82,1.2);world.add(base);
  const ridge=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,2.5,12),copper);ridge.rotation.x=Math.PI/2;ridge.position.set(0,2.8,0);world.add(ridge);
  const P=[[0,2.82,1.2],[.9,2.28,1.24],[1.78,1.78,1.24],[1.84,1.5,1.2],[1.74,1.2,1.15],[1.7,.4,1.14],[1.7,.12,1.14]].map(a=>new THREE.Vector3(...a));
  const down=new THREE.CatmullRomCurve3(P,false,'catmullrom',.05);
  const dm=new THREE.Mesh(new THREE.TubeGeometry(down,80,.022,10,false),copper);dm.castShadow=true;world.add(dm);
  const clamp=new THREE.Mesh(new RoundedBoxGeometry(.14,.12,.07,3,.02),metal);clamp.position.set(1.7,.55,1.17);world.add(clamp);
  const earthRod=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,16),metal);earthRod.position.set(1.7,.02,1.14);earthRod.visible=false;world.add(earthRod);
  const earthPlate=new THREE.Mesh(new RoundedBoxGeometry(.4,.03,.4,2,.01),metal);earthPlate.position.set(1.7,.03,1.3);world.add(earthPlate);
  // ochranný prostor
  const cone=new THREE.Mesh(new THREE.ConeGeometry(3,3.7,64,1,true),new THREE.MeshBasicMaterial({color:0x5aa0ff,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));
  cone.position.set(0,3.78-1.85,1.2);world.add(cone);
  const cl=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(3,3.7,64,1,true),20),new THREE.LineBasicMaterial({color:0x7fb1ff,transparent:true,opacity:.25}));cl.position.copy(cone.position);
  // světlo pulsu
  const glow=new THREE.PointLight(0x7fc0ff,0,4);world.add(glow);
  const pulse=new THREE.Mesh(new THREE.SphereGeometry(.06,16,12),new THREE.MeshBasicMaterial({color:0xcfe6ff}));pulse.visible=false;world.add(pulse);
  // sloupek
  let dist=10.5;function size(){
    const w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;
    const wide=w/h>1.25&&w>900;cam.fov=wide?30:42;world.position.x=wide?4.7:0;world.position.y=wide?-.5:-.6;dist=wide?14.5:10.5+Math.max(0,1.05-w/h)*12;cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(box);size();
  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5)},{passive:true});
  const clock=new THREE.Clock();
  function frame(){
    const t=reduce?2.4:clock.getElapsedTime();
    mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    const a=.62+Math.sin(t*.18)*.12+mx*.5;
    cam.position.set(Math.sin(a)*dist,3.8-my*1.2,Math.cos(a)*dist);cam.lookAt(world.position.x*.5,1.8+world.position.y,0);
    const c=(t%6)/6; // puls každých 6 s
    if(c<.35&&!reduce){const k=c/.35;pulse.visible=true;const p=down.getPointAt(k);pulse.position.copy(p);glow.position.copy(p);glow.intensity=Math.sin(k*Math.PI)*3;tip.material.emissiveIntensity=1+Math.sin(k*Math.PI)*2}
    else{pulse.visible=false;glow.intensity=0;tip.material.emissiveIntensity=1}
    renderer.render(scene,cam);
    if(!reduce)requestAnimationFrame(frame);
  }
  frame();
  if(reduce)addEventListener('resize',frame);
}catch(err){hero.classList.add('nogl')}
