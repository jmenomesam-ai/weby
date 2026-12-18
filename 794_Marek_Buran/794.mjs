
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
  renderer.toneMappingExposure=1.0;
  host.appendChild(renderer.domElement);

  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;

  const cam=new THREE.PerspectiveCamera(32,1,0.1,100);
  cam.position.set(0,.2,13.5);

  const sun=new THREE.DirectionalLight(0xfff0e6,2.2);
  sun.position.set(-5,7,8);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=8;sun.shadow.bias=-.0004;
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffffff,0xe8defc,.7));

  const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:.22}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-2.75;floor.receiveShadow=true;scene.add(floor);

  const rig=new THREE.Group();scene.add(rig);

  function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);
    s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}

  // stěna
  const wall=new THREE.Mesh(new THREE.ExtrudeGeometry(rr(4.6,5.4,.35),{depth:.2,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:6,curveSegments:16}),
    new THREE.MeshStandardMaterial({color:0xfdf6ee,roughness:.92,envMapIntensity:.5}));
  wall.position.set(0,0,-.2);wall.castShadow=wall.receiveShadow=true;rig.add(wall);

  // pruhy barev
  const cols=[0xff7a6b,0x7fd8b8,0xa99cff];
  const X=[-1.3,0,1.3], Y0=-2.3, Y1=2.3, H=Y1-Y0;
  const stripes=cols.map((c,i)=>{
    const g=new THREE.PlaneGeometry(1.15,1);g.translate(0,.5,0);
    const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.45,clearcoat:.6,clearcoatRoughness:.35,transparent:true,envMapIntensity:.6});
    const s=new THREE.Mesh(g,m);s.position.set(X[i],Y0,.02);s.scale.y=.0001;s.receiveShadow=true;rig.add(s);return s;});

  // váleček
  const roller=new THREE.Group();rig.add(roller);
  const drumPts=[];
  {const R=.34,L=.62,c=.1;
   drumPts.push(new THREE.Vector2(0,-L));
   for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;drumPts.push(new THREE.Vector2(R-c+Math.sin(a)*c,-L+c-Math.cos(a)*c+c*0));}
   drumPts.push(new THREE.Vector2(R,L-c));
   for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;drumPts.push(new THREE.Vector2(R-c+Math.cos(a)*c,L-c+Math.sin(a)*c));}
   drumPts.push(new THREE.Vector2(0,L));}
  const drumMat=new THREE.MeshPhysicalMaterial({color:0xff7a6b,roughness:.95,sheen:1,sheenColor:new THREE.Color(0xffffff),envMapIntensity:.5});
  const drum=new THREE.Mesh(new THREE.LatheGeometry(drumPts,48),drumMat);
  drum.rotation.z=Math.PI/2;drum.castShadow=true;
  const drumHolder=new THREE.Group();drumHolder.add(drum);roller.add(drumHolder);
  const wireMat=new THREE.MeshStandardMaterial({color:0xd9d4e8,metalness:1,roughness:.25,envMapIntensity:1.2});
  const frameC=new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.7,0,0),new THREE.Vector3(.72,0,0),new THREE.Vector3(.92,0,.06),
    new THREE.Vector3(.98,-.15,.3),new THREE.Vector3(.7,-.75,.8),new THREE.Vector3(.45,-1.15,1.05)]);
  const rframe=new THREE.Mesh(new THREE.TubeGeometry(frameC,60,.045,12),wireMat);rframe.castShadow=true;roller.add(rframe);
  // rukojeť
  const hp=new THREE.SplineCurve([[.0,0],[.12,.02],[.17,.15],[.16,.5],[.19,.9],[.21,1.1],[.12,1.25],[0,1.27]].map(p=>new THREE.Vector2(p[0],p[1]))).getPoints(40);
  const handle=new THREE.Mesh(new THREE.LatheGeometry(hp,32),new THREE.MeshPhysicalMaterial({color:0x2b2140,roughness:.35,clearcoat:.8}));
  const dir=new THREE.Vector3(-.25,-.4,.5).normalize();
  handle.position.set(.45,-1.15,1.05);
  handle.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
  handle.castShadow=true;roller.add(handle);
  roller.scale.setScalar(1.05);

  // plechovka s barvou
  const can=new THREE.Group();
  const canPts=new THREE.SplineCurve([[0,0],[.78,0],[.86,.06],[.86,.1],[.8,.18],[.8,1.2],[.9,1.28],[.9,1.34],[.82,1.38],[.74,1.3],[.0,1.3]].map(p=>new THREE.Vector2(p[0],p[1]))).getPoints(70);
  const canM=new THREE.Mesh(new THREE.LatheGeometry(canPts,56),new THREE.MeshPhysicalMaterial({color:0xe7e1f5,metalness:.9,roughness:.3,envMapIntensity:1.3}));
  canM.castShadow=true;can.add(canM);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.815,.815,.5,48,1,true),new THREE.MeshPhysicalMaterial({color:0xff7a6b,roughness:.4,clearcoat:.6,side:THREE.DoubleSide}));
  band.position.y=.65;can.add(band);
  const paint=new THREE.Mesh(new THREE.CircleGeometry(.72,40),new THREE.MeshPhysicalMaterial({color:0xff7a6b,roughness:.12,clearcoat:1}));
  paint.rotation.x=-Math.PI/2;paint.position.y=1.12;can.add(paint);
  can.position.set(-1.75,-2.72,1.7);can.scale.setScalar(.85);rig.add(can);

  function layout(){
    const w=host.clientWidth||600,h=host.clientHeight||600;
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    rig.scale.setScalar(Math.min(1,w/560)*.95+.05);
  }
  addEventListener('resize',layout);layout();

  let tx=0,ty=0,mx=0,my=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;},{passive:true});
  const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
  const PT=1.8,RT=.9,CYC=3*(PT+RT)+.6;
  const clock=new THREE.Clock();

  function frame(t){
    mx+=(tx-mx)*.05;my+=(ty-my)*.05;
    rig.rotation.y=-.18+mx*.14;rig.rotation.x=my*.05;
    const c=t%CYC;
    const k=Math.min(2,Math.floor(c/(PT+RT)));
    const lc=c-k*(PT+RT);
    const fade=c>3*(PT+RT)?1-Math.min(1,(c-3*(PT+RT))/.5):1;
    let x,y,z;
    stripes.forEach((s,i)=>{
      let h=0;
      if(i<k)h=1;
      else if(i===k)h=lc<PT?ease(lc/PT):1;
      if(c>3*(PT+RT)&&i===2)h=1;
      s.scale.y=Math.max(.0001,h*H);s.material.opacity=fade;
    });
    const painting=lc<PT&&c<3*(PT+RT);
    if(c>=3*(PT+RT)-0){ // po posledním pruhu: návrat na začátek dole
      x=X[0];y=Y0;z=1.3;
    }else if(painting){
      const e=ease(lc/PT);x=X[k];y=Y0+e*H;z=.46;
    }else{
      const e=ease((lc-PT)/RT);
      const nx=X[(k+1)%3];
      x=X[k]+(nx-X[k])*e;y=Y1+(Y0-Y1)*e;z=.46+.9*Math.sin(Math.PI*e);
    }
    roller.position.set(x,y,z);
    drumHolder.rotation.x=-y*2.6;
    const ci=painting||c>=3*(PT+RT)?k:(k+1)%3;
    drumMat.color.setHex(cols[Math.min(2,ci)]);
    cam.position.x=mx*.5;cam.lookAt(0,-.1,0);
    renderer.render(scene,cam);
  }
  if(still){
    stripes.forEach((s,i)=>{s.scale.y=H*(i<2?1:.6)});
    roller.position.set(X[2],Y0+H*.6,.46);
    frame0();
  }else{renderer.setAnimationLoop(()=>frame(clock.getElapsedTime()));}
  function frame0(){rig.rotation.y=-.18;cam.lookAt(0,-.1,0);renderer.render(scene,cam);}
}catch(err){
  console.warn('WebGL nedostupné',err);
  host.style.display='none';fb.style.display='flex';
}
