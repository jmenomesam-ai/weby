
const sceneBox=document.getElementById('scene');
try{
  const THREE=await import('three');
  const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
  const {RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js');
  const canvas=document.getElementById('gl');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;
  const cam=new THREE.PerspectiveCamera(30,1,.1,100);
  const sun=new THREE.DirectionalLight(0xfff0e6,2.2);sun.position.set(4,7,5);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=7;sun.shadow.bias=-.0004;
  Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:22});scene.add(sun);
  const world=new THREE.Group();scene.add(world);
  const M=(c,r=.6,m=0,x={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
  const RB=(w,h,d,r,mat)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,5,r),mat);m.castShadow=m.receiveShadow=true;return m};
  // podlaha, zdi
  const floor=RB(4.4,.3,3.6,.1,M(0xf3e6ff,.7));floor.position.y=-.15;world.add(floor);
  const back=RB(4.4,2.9,.2,.08,M(0xfff3ea,.8));back.position.set(0,1.45,-1.7);world.add(back);
  const left=RB(.2,2.9,3.6,.08,M(0xffe6d6,.8));left.position.set(-2.1,1.45,0);world.add(left);
  // topení v podlaze
  const pts=[];for(let r=0;r<8;r++){const x=-1.6+r*.46,s=r%2?1:-1;pts.push(new THREE.Vector3(x,.03,s*1.3),new THREE.Vector3(x,.03,-s*1.3));}
  const heatMat=M(0xff7a52,.3,0,{emissive:0xff5a2a,emissiveIntensity:.9});
  const coil=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'centripetal'),400,.035,10,false),heatMat);world.add(coil);
  const tile=RB(4.0,.05,3.3,.03,M(0xffffff,.15,0,{transparent:true,opacity:.28,clearcoat:1,clearcoatRoughness:.1}));tile.position.y=.08;tile.castShadow=false;world.add(tile);
  const heatLight=new THREE.PointLight(0xff7a52,1.5,3.2);heatLight.position.set(0,.5,0);world.add(heatLight);
  // zrcadlo s LED rámem
  const mirror=new THREE.Mesh(new THREE.CircleGeometry(.62,64),M(0xdfe8f5,.12,.55,{emissive:0xbfd6ff,emissiveIntensity:.25}));mirror.position.set(.15,1.65,-1.59);world.add(mirror);
  const ringM=M(0xfff2d6,.3,0,{emissive:0xffd58a,emissiveIntensity:1.4});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.66,.045,16,80),ringM);ring.position.set(.15,1.65,-1.58);world.add(ring);
  // vypínač a zásuvka
  const plate=M(0xffffff,.35);
  const sw=RB(.26,.38,.05,.04,plate);sw.position.set(-1.0,1.15,-1.57);world.add(sw);
  const rock=RB(.12,.2,.05,.03,M(0xe8e0ff,.4));rock.position.set(-1.0,1.15,-1.53);world.add(rock);
  const so=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.05,40),plate);so.rotation.x=Math.PI/2;so.position.set(-1.4,.45,-1.58);so.castShadow=true;world.add(so);
  [-.05,.05].forEach(x=>{const h=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.06,12),M(0x2a2347,.6));h.rotation.x=Math.PI/2;h.position.set(-1.4+x,.45,-1.55);world.add(h)});
  // závěsná lampa
  const cord=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,1.1,8),M(0x2a2347,.5));cord.position.set(1.6,2.5,-.35);world.add(cord);
  const prof=[[0,0],[.12,0],[.2,.05],[.38,.22],[.52,.45],[.55,.5],[.5,.52],[.36,.3],[.2,.12],[0,.08]].map(p=>new THREE.Vector2(p[0]*.9,p[1]));
  const shade=new THREE.Mesh(new THREE.LatheGeometry(prof,48),M(0xffb199,.35,.2,{side:THREE.DoubleSide,clearcoat:.6}));shade.rotation.x=Math.PI;shade.position.set(1.6,1.95,-.35);shade.castShadow=true;world.add(shade);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.14,24,16),new THREE.MeshBasicMaterial({color:0xfff2c8}));bulb.position.set(1.6,1.52,-.35);world.add(bulb);
  const lamp=new THREE.PointLight(0xffd08a,2.2,5);lamp.position.set(1.6,1.4,-.2);lamp.castShadow=false;world.add(lamp);
  // ohřev koule
  function size(){
    const w=sceneBox.clientWidth,h=sceneBox.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<500?27:30;cam.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(sceneBox);size();
  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  const clock=new THREE.Clock();
  function frame(){
    const t=reduce?1.5:clock.getElapsedTime();
    mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    const a=.72+Math.sin(t*.2)*.1+mx*.45;
    const d=cam.aspect<1?13.5:11.9;
    cam.position.set(Math.sin(a)*d,5.2-my*1.2,Math.cos(a)*d);cam.lookAt(0,1.05,0);
    const k=.5+.5*Math.sin(t*.9);
    heatMat.emissiveIntensity=.7+k*.7;heatLight.intensity=1.1+k*1;ringM.emissiveIntensity=1.2+Math.sin(t*.6)*.2;
    
    renderer.render(scene,cam);
    if(!reduce)requestAnimationFrame(frame);
  }
  frame();
  if(reduce)addEventListener('resize',frame);
}catch(err){sceneBox.classList.add('nogl')}
