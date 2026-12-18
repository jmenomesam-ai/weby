
const box=document.getElementById('scene');
try{
  const THREE=await import('three');
  const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
  const {RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js');
  const canvas=document.getElementById('gl');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=.45;
  const cam=new THREE.PerspectiveCamera(32,1,.1,100);
  const key=new THREE.DirectionalLight(0xc9c2ff,1.6);key.position.set(3,6,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});scene.add(key);
  const world=new THREE.Group();scene.add(world);
  const M=(c,r=.5,m=0,x={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:r,metalness:m},x));
  const RB=(w,h,d,r,mat)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,5,r),mat);m.castShadow=m.receiveShadow=true;return m};
  // rozvaděč
  const shell=RB(2.6,3.2,.5,.12,M(0xcfd3ee,.35,.1,{clearcoat:.5}));shell.position.set(-.5,0,0);world.add(shell);
  const inner=RB(2.3,2.9,.3,.08,M(0x1a1c4a,.7));inner.position.set(-.5,0,.14);world.add(inner);
  const railM=M(0x9aa0cf,.3,1);
  const colors=[0xffc46b,0x5ee7ff,0x9d7bff];
  const leds=[];
  for(let r=0;r<3;r++){
    const rail=RB(2.1,.07,.06,.02,railM);rail.position.set(-.5,.8-r*.95,.3);world.add(rail);
    for(let i=0;i<5;i++){
      const b=RB(.34,.62,.22,.04,M(0xf3f3ff,.4));b.position.set(-1.3+i*.4,.8-r*.95,.4);world.add(b);
      const lev=RB(.12,.2,.08,.03,M(0x2b2e7a,.4));lev.position.set(-1.3+i*.4,.88-r*.95,.53);world.add(lev);
      const led=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),new THREE.MeshBasicMaterial({color:colors[(r+i)%3]}));led.position.set(-1.3+i*.4,.62-r*.95,.52);world.add(led);leds.push(led);
    }
  }
  // koncové body
  const plate=M(0xf3f3ff,.35);
  const outlet=RB(.7,.7,.09,.06,plate);outlet.position.set(2.5,-1.2,0);world.add(outlet);
  [-.1,.1].forEach(x=>{const h=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.1,14),M(0x15174a,.6));h.rotation.x=Math.PI/2;h.position.set(2.5+x,-1.2,.05);world.add(h)});
  const data=RB(.7,.7,.09,.06,plate);data.position.set(2.5,.35,0);world.add(data);
  const jack=RB(.34,.26,.08,.02,M(0x15174a,.6));jack.position.set(2.5,.35,.05);world.add(jack);
  const bulbs=new THREE.Mesh(new THREE.SphereGeometry(.26,28,20),new THREE.MeshBasicMaterial({color:0xffe6a8}));bulbs.position.set(2.5,1.75,0);world.add(bulbs);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.22,20),M(0x9aa0cf,.3,1));cap.position.set(2.5,2.05,0);world.add(cap);
  const bl=new THREE.PointLight(0xffd08a,2.2,6);bl.position.set(2.5,1.75,.6);world.add(bl);
  // kabely
  const curves=[
    [[.8,1.1,.4],[1.4,1.4,.8],[2,1.6,.5],[2.35,1.75,.1],0xffc46b],
    [[.8,.2,.4],[1.4,.35,.9],[2,.35,.6],[2.25,.35,.1],0x5ee7ff],
    [[.8,-.8,.4],[1.4,-1,.9],[2,-1.2,.6],[2.2,-1.2,.1],0x9d7bff]
  ].map(c=>{const col=c.pop();const cv=new THREE.CatmullRomCurve3(c.map(p=>new THREE.Vector3(...p)));
    const mesh=new THREE.Mesh(new THREE.TubeGeometry(cv,60,.035,10,false),M(col,.35,0,{emissive:col,emissiveIntensity:.6}));mesh.castShadow=true;world.add(mesh);
    const ps=[0,1].map(()=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10),new THREE.MeshBasicMaterial({color:0xffffff}));world.add(s);return s});
    return {cv,ps,col}});
  // podstavec – svítící kruh
  const disc=new THREE.Mesh(new THREE.RingGeometry(3.2,3.26,96),new THREE.MeshBasicMaterial({color:0x5ee7ff,transparent:true,opacity:.3,side:THREE.DoubleSide}));disc.rotation.x=-Math.PI/2;disc.position.y=-1.9;world.add(disc);
  const floorS=new THREE.Mesh(new THREE.CircleGeometry(3.3,64),new THREE.ShadowMaterial({opacity:.35}));floorS.rotation.x=-Math.PI/2;floorS.position.y=-1.9;floorS.receiveShadow=true;world.add(floorS);
  function size(){const w=box.clientWidth;renderer.setSize(w,w,false);cam.aspect=1;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(box);size();
  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  const clock=new THREE.Clock();
  function frame(){
    const t=reduce?1.2:clock.getElapsedTime();
    mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    const a=Math.sin(t*.25)*.28+mx*.5;
    cam.position.set(Math.sin(a)*12.5+.2,1.2-my*1.2,Math.cos(a)*12.5);cam.lookAt(.7,.1,0);
    curves.forEach((c,i)=>c.ps.forEach((s,j)=>{const k=((t*.25+i*.2+j*.5)%1);s.position.copy(c.cv.getPointAt(k));s.scale.setScalar(.6+Math.sin(k*Math.PI)*.6)}));
    leds.forEach((l,i)=>{l.scale.setScalar(.8+.5*Math.sin(t*1.6+i*1.3)*.5+.25)});
    bl.intensity=2+Math.sin(t*.8)*.3;
    renderer.render(scene,cam);
    if(!reduce)requestAnimationFrame(frame);
  }
  frame();
  if(reduce)addEventListener('resize',frame);
}catch(err){box.classList.add('nogl')}
