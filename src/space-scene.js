import * as THREE from 'three';

const C={void:0x05080f,ink:0x090711,cream:0xfaf7ec,creamShade:0xd8d0c2,violet:0xb06cff,violetDeep:0x6a1fd0,violetPale:0xe4d2fb,navy:0x10172a,glass:0x100a25};
const reducedMotion=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)};
let gradientMap;
function toon(color,extra={}){return new THREE.MeshToonMaterial({color,gradientMap,...extra})}
function phys(color,extra={}){return new THREE.MeshPhysicalMaterial({color,roughness:.28,metalness:.18,clearcoat:.95,clearcoatRoughness:.18,...extra})}
function outlined(parent,geometry,material,position=[0,0,0],rotation=[0,0,0],scale=[1,1,1],line=1.045){
 const group=new THREE.Group();group.position.set(...position);group.rotation.set(...rotation);group.scale.set(...scale);
 const outline=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:C.ink,side:THREE.BackSide}));
 outline.scale.setScalar(line);outline.renderOrder=1;
 const face=new THREE.Mesh(geometry,material);face.castShadow=true;face.receiveShadow=true;face.renderOrder=2;
 group.add(outline,face);parent.add(group);return group;
}
function roundedBox(w,h,d,r){
 const s=new THREE.Shape(),x=-w/2,y=-h/2;
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r*.35,bevelThickness:r*.35,curveSegments:8});g.translate(0,0,-d/2);g.computeVertexNormals();return g;
}
function capsuleBetween(parent,from,to,radius,material,line=1.055){
 const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),direction=b.clone().sub(a);
 const geometry=new THREE.CapsuleGeometry(radius,Math.max(.01,direction.length()-radius*2),8,18);
 const group=outlined(parent,geometry,material,[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2],[0,0,0],[1,1,1],line);
 group.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return group;
}
function ring(parent,r,tube,material,position,rotation=[Math.PI/2,0,0],scale=[1,1,1]){
 return outlined(parent,new THREE.TorusGeometry(r,tube,12,100),material,position,rotation,scale,1.04);
}
function makeGradient(){
 const data=new Uint8Array([24,20,37,255,94,67,120,255,178,147,207,255,250,247,236,255]);
 const tex=new THREE.DataTexture(data,4,1,THREE.RGBAFormat);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.needsUpdate=true;return tex;
}
function makeHudTexture(){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=480;
 const ctx=canvas.getContext('2d');const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 return{canvas,ctx,texture};
}
const hud=makeHudTexture();
const hudModes={
 endpoint:{label:'ENDPOINT / TELEMETRY',lines:['PROCESS TREE','PARENT / CHILD','ALERT VALIDATION'],shape:'tree'},
 forensics:{label:'WINDOWS / TIMELINE',lines:['EVENT LOG','EXECUTION ARTIFACT','HOST TIMELINE'],shape:'timeline'},
 detection:{label:'SIEM / CORRELATION',lines:['SEARCH RESULT','EVENT CONTEXT','DETECTION'],shape:'nodes'},
 response:{label:'INCIDENT / RESPONSE',lines:['TRIAGE','SCOPE','CONTAINMENT'],shape:'pulse'},
 engineering:{label:'SUPPORT / DIAGNOSTICS',lines:['REPRODUCE','COLLECT EVIDENCE','RESOLVE'],shape:'terminal'}
};
function drawHud(mode,time){
 const {canvas,ctx,texture}=hud,w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);ctx.save();
 ctx.fillStyle='rgba(18,8,39,.2)';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='rgba(217,177,255,.26)';ctx.lineWidth=2;
 for(let x=36;x<w;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
 for(let y=34;y<h;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 const m=hudModes[mode]||hudModes.endpoint;
 ctx.fillStyle='rgba(242,225,255,.86)';ctx.font='600 19px monospace';ctx.letterSpacing='3px';ctx.fillText(m.label,48,52);
 ctx.strokeStyle='rgba(225,202,249,.68)';ctx.lineWidth=3;ctx.strokeRect(40,78,w-80,h-118);
 ctx.fillStyle='rgba(188,130,245,.16)';ctx.fillRect(58,96,w-116,48);
 ctx.fillStyle='#f6eaff';ctx.font='700 20px monospace';ctx.fillText('RC / SECURITY FIELD UNIT',76,127);
 ctx.fillStyle='rgba(224,197,250,.83)';ctx.font='500 15px monospace';
 const x0=92,y0=202;
 if(m.shape==='tree'){
   const nodes=[[x0+260,y0],[x0+260,y0+88],[x0+260,y0+176]];
   ctx.strokeStyle='rgba(208,159,250,.8)';ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(nodes[0][0],nodes[0][1]+20);ctx.lineTo(nodes[1][0],nodes[1][1]-20);ctx.moveTo(nodes[1][0],nodes[1][1]+20);ctx.lineTo(nodes[2][0],nodes[2][1]-20);ctx.stroke();
   nodes.forEach(([x,y],i)=>{ctx.strokeRect(x-108,y-22,216,44);ctx.fillStyle=i===2?'#e4d2fb':'#f4eafb';ctx.fillText(['explorer.exe','powershell.exe','child-process.exe'][i],x-87,y+6);ctx.fillStyle='#bd83f1';ctx.beginPath();ctx.arc(x-91,y,5,0,Math.PI*2);ctx.fill()});
 }else if(m.shape==='timeline'){
   ctx.strokeStyle='rgba(208,159,250,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(110,280);ctx.lineTo(654,280);ctx.stroke();
   [150,310,480,630].forEach((x,i)=>{ctx.beginPath();ctx.arc(x,280,10+2*Math.sin(time*2+i),0,Math.PI*2);ctx.fillStyle='#d7b3fb';ctx.fill();ctx.strokeStyle='#f5eaff';ctx.stroke();ctx.fillStyle='#f4eafb';ctx.fillText(['LOGON','PROCESS','REGISTRY','NETWORK'][i],x-37,232)});
 }else if(m.shape==='nodes'){
   const pts=[[170,215],[385,165],[585,250],[310,335],[540,365]];
   ctx.strokeStyle='rgba(208,159,250,.65)';ctx.lineWidth=2;[[0,1],[1,2],[0,3],[3,4],[4,2],[1,4]].forEach(([a,b])=>{ctx.beginPath();ctx.moveTo(...pts[a]);ctx.lineTo(...pts[b]);ctx.stroke()});
   pts.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,13+(i===Math.floor(time*2)%5?5:0),0,Math.PI*2);ctx.fillStyle='#d5b0ff';ctx.fill();ctx.fillStyle='#f7efff';ctx.fillText(['E01','E02','E03','E04','E05'][i],x-15,y+34)});
 }else if(m.shape==='pulse'){
   ctx.strokeStyle='rgba(208,159,250,.82)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(84,280);ctx.lineTo(210,280);ctx.lineTo(247,210);ctx.lineTo(302,335);ctx.lineTo(352,255);ctx.lineTo(405,280);ctx.lineTo(670,280);ctx.stroke();
   ctx.fillStyle='#f6ebff';ctx.font='700 17px monospace';ctx.fillText('INCIDENT STATE / VERIFIED',190,365);
 }else{
   ctx.fillStyle='rgba(209,175,241,.1)';ctx.fillRect(88,183,580,178);
   ctx.strokeStyle='rgba(208,159,250,.6)';ctx.strokeRect(88,183,580,178);
   const lines=['$ collect diagnostics','> reproduce observed behavior','> compare policy and telemetry','$ root cause isolated'];
   ctx.fillStyle='#e8d9f7';ctx.font='500 17px monospace';lines.forEach((line,i)=>ctx.fillText(line,112,225+i*35));
 }
 const scan=(time*55)%250;
 ctx.fillStyle='rgba(213,166,255,.11)';ctx.fillRect(58,136+scan,w-116,10);
 ctx.restore();texture.needsUpdate=true;
}
function makePlanet(scene){
 const root=new THREE.Group();scene.add(root);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(3.05,96,72),toon(C.violet,{emissive:0x2e075c,emissiveIntensity:.2}));shell.scale.set(1.07,1,.88);shell.castShadow=true;root.add(shell);
 const outline=new THREE.Mesh(shell.geometry,new THREE.MeshBasicMaterial({color:C.ink,side:THREE.BackSide}));outline.scale.copy(shell.scale).multiplyScalar(1.018);root.add(outline);
 const halo=new THREE.Mesh(new THREE.SphereGeometry(3.19,64,48),new THREE.MeshBasicMaterial({color:0x8c37eb,transparent:true,opacity:.14,side:THREE.BackSide}));halo.scale.set(1.08,1,.88);root.add(halo);
 ring(root,3.38,.035,phys(C.violetPale,{metalness:.55,roughness:.3}),[0,0,-.12],[.62,.22,-.32],[1.15,1,.28]);
 ring(root,3.72,.012,new THREE.MeshBasicMaterial({color:0xd9b2ff,transparent:true,opacity:.62}),[0,0,-.18],[.62,.22,-.32],[1.15,1,.28]);
 const craterMat=toon(0x7e28ca),craterShade=toon(0x52149a);
 const craters=[[-1.45,.9,2.3,.34],[-.35,1.9,2.48,.19],[1.25,1.2,2.55,.27],[1.65,-.55,2.3,.17],[-1.3,-1.1,2.36,.23],[.4,-1.8,2.4,.31]];
 craters.forEach(([x,y,z,r],i)=>{
  outlined(root,new THREE.SphereGeometry(r,22,16),i%2?craterMat:craterShade,[x,y,z],[0,0,0],[1,.72,.14],1.02);
 });
 root.position.set(4.2,.25,-4.8);
 return root;
}
function createCharacter(scene){
 const root=new THREE.Group();scene.add(root);
 const cloth=toon(C.cream),clothShade=toon(0xc7c1b8),violet=toon(C.violet),deep=toon(C.violetDeep),ink=toon(C.navy),metal=phys(0xdad6e2,{metalness:.7,roughness:.22}),glass=phys(C.glass,{metalness:.32,roughness:.1,clearcoat:1,clearcoatRoughness:.03,emissive:0x37106c,emissiveIntensity:.46}),violetPale=toon(C.violetPale);
 // Backpack and torso
 outlined(root,roundedBox(1.18,1.65,.55,.22),ink,[0,-.37,-.48],[0,0,0],[1,1,1]);
 outlined(root,roundedBox(.94,1.3,.48,.25),cloth,[0,-.37,0],[0,0,0],[1,1,1]);
 outlined(root,new THREE.SphereGeometry(.74,48,36),cloth,[0,-.31,.04],[0,0,0],[.98,1.05,.67]);
 // Suit collar and chest panel
 ring(root,.52,.105,clothShade,[0,.38,.04],[Math.PI/2,0,0],[1.18,1,.82]);
 outlined(root,roundedBox(.7,.52,.12,.09),violet,[0,-.25,.49],[0,0,0],[1,1,1]);
 outlined(root,roundedBox(.51,.32,.035,.055),deep,[0,-.25,.567],[0,0,0],[1,1,1]);
 for(let i=0;i<3;i++){
  outlined(root,new THREE.SphereGeometry(.045,16,12),i===1?cloth:metal,[-.14+i*.14,-.24,.61]);
 }
 // Torso badge
 const badgeCanvas=document.createElement('canvas');badgeCanvas.width=256;badgeCanvas.height=128;const bctx=badgeCanvas.getContext('2d');bctx.fillStyle='#2e1450';bctx.fillRect(0,0,256,128);bctx.strokeStyle='#e4d2fb';bctx.lineWidth=5;bctx.strokeRect(6,6,244,116);bctx.fillStyle='#faf7ec';bctx.font='bold 62px Arial';bctx.textAlign='center';bctx.textBaseline='middle';bctx.fillText('RC',128,66);const badgeTex=new THREE.CanvasTexture(badgeCanvas);badgeTex.colorSpace=THREE.SRGBColorSpace;
 const badge=new THREE.Mesh(new THREE.PlaneGeometry(.39,.19),new THREE.MeshBasicMaterial({map:badgeTex,transparent:false}));badge.position.set(0,.12,.62);root.add(badge);
 // Waist ring and hips
 ring(root,.61,.075,violet,[0,-1.08,0],[Math.PI/2,0,0],[1.1,.76,1]);
 outlined(root,new THREE.SphereGeometry(.54,40,28),cloth,[0,-1.22,0],[0,0,0],[1,.57,.68]);
 // Legs and boots
 const limbs=[];
 [-1,1].forEach(side=>{
  const x=side*.34;
  capsuleBetween(root,[x,-1.42,0],[x+side*.04,-2.15,.02],.29,cloth);
  outlined(root,new THREE.SphereGeometry(.31,26,20),clothShade,[x+side*.04,-2.1,.02],[0,0,0],[1,.35,1]);
  capsuleBetween(root,[x+side*.04,-2.14,.02],[x+side*.04,-2.85,.05],.235,cloth);
  ring(root,.245,.055,violet,[x+side*.04,-2.7,.04],[0,0,0],[1,1,.7]);
  outlined(root,new THREE.SphereGeometry(.37,28,20),deep,[x+side*.07,-3.0,.17],[0,0,0],[.95,.54,1.35]);
  outlined(root,roundedBox(.18,.16,.12,.04),metal,[x+side*.07,-2.99,.47],[0,0,0],[1,1,1]);
 });
 // Shoulders and articulated arms, right arm raised in a calm wave
 [-1,1].forEach(side=>{
  outlined(root,new THREE.SphereGeometry(.34,28,22),violet,[side*.78,.05,0],[0,0,0],[1,.94,.92]);
  const shoulder=[side*.8,.04,0],elbow=side===1?[1.22,.58,.06]:[-1.12,-.53,.02],wrist=side===1?[1.24,1.22,.11]:[-1.35,-1.08,.1];
  capsuleBetween(root,shoulder,elbow,.22,cloth);
  outlined(root,new THREE.SphereGeometry(.25,24,18),violet,elbow,[0,0,0],[1,1,1]);
  capsuleBetween(root,elbow,wrist,.19,cloth);
  ring(root,.205,.045,metal,[...wrist],[0,0,0],[1,1,.8]);
  outlined(root,new THREE.SphereGeometry(.26,24,18),deep,[wrist[0],wrist[1]-.05,wrist[2]+.06],[0,0,0],[.92,.9,1.05]);
  if(side===1){
   for(let i=0;i<3;i++)capsuleBetween(root,[1.25+i*.035,1.2,.2],[1.24+i*.08,1.42,.2],.055,deep,1.02);
  }
  limbs.push({side,elbow,wrist});
 });
 // Helmet neck and shell
 ring(root,.52,.13,metal,[0,.55,.02],[Math.PI/2,0,0],[1.08,.78,1]);
 outlined(root,new THREE.SphereGeometry(1.04,72,56),cloth,[0,1.42,.05],[0,0,0],[1.05,.98,.86],1.035);
 outlined(root,new THREE.SphereGeometry(.98,64,48),clothShade,[0,1.52,-.04],[0,0,0],[1.02,.88,.86],1.02);
 // Main visor lens and layered edge
 outlined(root,new THREE.SphereGeometry(.76,64,48),glass,[0,1.42,.78],[0,0,0],[1.18,.72,.32],1.03);
 ring(root,.73,.105,phys(C.violetPale,{metalness:.38,roughness:.23}),[0,1.42,.81],[0,0,0],[1.23,.81,1]);
 ring(root,.685,.027,phys(C.violet,{metalness:.26,roughness:.18,emissive:0x581ba0,emissiveIntensity:.22}),[0,1.42,.88],[0,0,0],[1.22,.81,1]);
 const hudPlane=new THREE.Mesh(new THREE.PlaneGeometry(1.48,.86),new THREE.MeshBasicMaterial({map:hud.texture,transparent:true,opacity:.52,depthWrite:false,blending:THREE.AdditiveBlending}));
 hudPlane.position.set(0,1.42,1.04);root.add(hudPlane);
 // A curved specular highlight on the visor
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.69,1.7,1.015),new THREE.Vector3(-.48,1.94,1.03),new THREE.Vector3(-.05,2.02,1.015),new THREE.Vector3(.4,1.9,1.01),new THREE.Vector3(.62,1.72,.98)]);
 root.add(new THREE.Mesh(new THREE.TubeGeometry(curve,48,.018,8,false),new THREE.MeshBasicMaterial({color:0xfff8ec,transparent:true,opacity:.88})));
 // Side ear assemblies
 [-1,1].forEach(side=>{
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.32,.35,.4,36),metal);cup.rotation.z=Math.PI/2;cup.position.set(side*1.16,1.42,.05);root.add(cup);
  outlined(root,new THREE.CylinderGeometry(.24,.24,.08,32),violet,[side*1.39,1.42,.05],[0,0,Math.PI/2]);
  ring(root,.245,.026,cloth,[side*1.44,1.42,.05],[0,Math.PI/2,0]);
 });
 // Antenna and purple beacon
 capsuleBetween(root,[.61,2.15,-.02],[.66,2.55,-.02],.034,metal,1.04);
 outlined(root,new THREE.SphereGeometry(.13,24,18),violet,[.66,2.63,-.02],[0,0,0],[1,1,1]);
 outlined(root,new THREE.SphereGeometry(.035,14,10),cloth,[.67,2.68,.08]);
 // Side seams and helmet service markings
 for(let side of [-1,1]){
  capsuleBetween(root,[side*.86,.92,.36],[side*.93,.65,.26],.018,violetPale,1.01);
  outlined(root,new THREE.SphereGeometry(.065,16,12),violet,[side*.72,1.85,.24]);
 }
 // Feet and body posture animation pivots
 root.position.set(0,0,0);
 return{root,limbs,hudPlane};
}
function createStars(scene){
 const count=1500,positions=new Float32Array(count*3),sizes=new Float32Array(count);
 for(let i=0;i<count;i++){
  positions[i*3]=(Math.random()-.5)*46;
  positions[i*3+1]=(Math.random()-.5)*29;
  positions[i*3+2]=-28+Math.random()*28;
  sizes[i]=.7+Math.random()*2.2;
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('size',new THREE.BufferAttribute(sizes,1));
 const material=new THREE.PointsMaterial({color:0xe4d2fb,size:.045,sizeAttenuation:true,transparent:true,opacity:.72,depthWrite:false});
 const stars=new THREE.Points(geometry,material);scene.add(stars);return stars;
}
function createSatellite(scene){
 const g=new THREE.Group();
 outlined(g,new THREE.IcosahedronGeometry(.19,1),phys(C.cream),[0,0,0]);
 [-1,1].forEach(side=>outlined(g,new THREE.BoxGeometry(.32,.11,.05),toon(C.violet),[side*.33,0,0],[0,0,side*.13]));
 outlined(g,new THREE.SphereGeometry(.08,18,14),toon(C.violetPale),[0,0,.18]);
 scene.add(g);g.position.set(6.9,-1.8,-1);return g;
}
export function mountSpaceScene(canvas){
 if(!canvas)return{setSection(){},setVisorMode(){},spin(){},destroy(){}};
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:innerWidth>=900,powerPreference:'low-power'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 gradientMap=makeGradient();
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(34,innerWidth/innerHeight,.1,100);camera.position.set(0,0,14.8);
 scene.add(new THREE.AmbientLight(0xffffff,1.55));
 const key=new THREE.DirectionalLight(0xfff2dc,3.2);key.position.set(-4,7,9);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
 const fill=new THREE.PointLight(0x9a45ff,45,24);fill.position.set(5,1,4);scene.add(fill);
 const rimLight=new THREE.PointLight(0xb7d8ff,24,18);rimLight.position.set(-6,3,1);scene.add(rimLight);
 const lowLight=new THREE.PointLight(0x6b25ce,18,15);lowLight.position.set(2,-4,-1);scene.add(lowLight);
 const stars=createStars(scene),planet=makePlanet(scene),astronaut=createCharacter(scene),satellite=createSatellite(scene);
 const poses={
  home:{x:4.6,y:-.1,z:.2,s:1.06,ry:-.16,rx:.02,rz:.035,px:4.2,py:.25,ps:1.08},
  about:{x:5.65,y:.0,z:.3,s:.56,ry:-.08,rx:.02,rz:.03,px:5.4,py:.1,ps:.66},
  practice:{x:5.45,y:-.05,z:.35,s:.52,ry:.16,rx:.03,rz:-.02,px:5.2,py:.15,ps:.6},
  kit:{x:-5.6,y:-.05,z:.1,s:.49,ry:-.24,rx:.02,rz:.03,px:-5.3,py:.3,ps:.56},
  flight:{x:5.5,y:-.15,z:.15,s:.52,ry:.28,rx:.02,rz:-.03,px:5.25,py:.1,ps:.6},
  cases:{x:-5.5,y:.15,z:.1,s:.55,ry:-.18,rx:.02,rz:.025,px:-5.1,py:.15,ps:.62},
  certs:{x:5.55,y:.0,z:.15,s:.49,ry:.1,rx:.02,rz:-.02,px:5.25,py:.1,ps:.58},
  notes:{x:-5.5,y:.0,z:.15,s:.52,ry:.22,rx:.02,rz:.025,px:-5.2,py:.2,ps:.58},
  contact:{x:4.6,y:-.05,z:.25,s:.88,ry:-.12,rx:.01,rz:.02,px:4.25,py:.2,ps:.99}
 };
 const basePoses=Object.fromEntries(Object.entries(poses).map(([key,value])=>[key,{...value}]));
 let target=poses.home,section='home',visorMode='endpoint',pointer={x:0,y:0},spinTarget=0,scrollProgress=0,clock=0,last=0,lastFrame=0,frameInterval=1000/30,frame=0,destroyed=false;
 function renderStaticScene(){
  const p=target;
  astronaut.root.position.set(p.x,p.y,p.z);
  astronaut.root.rotation.set(p.rx,p.ry,p.rz);
  astronaut.root.scale.setScalar(p.s);
  planet.position.set(p.px,p.py,planet.position.z);
  planet.scale.setScalar(p.ps);
  drawHud(visorMode,0);
  renderer.render(scene,camera);
 }
 function resize(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  const pixelBudget=5500000;
  const ratio=Math.min(devicePixelRatio||1,w<700?1.05:1.35,Math.sqrt(pixelBudget/(w*h)));
  renderer.setPixelRatio(Math.max(.5,ratio));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.shadowMap.enabled=w>=900&&!reducedMotion;
  frameInterval=w<700?1000/24:1000/30;
  for(const [key,base] of Object.entries(basePoses))Object.assign(poses[key],base);
  if(w<700){
   Object.assign(poses.home,{x:2.25,y:-1.15,s:.50,px:2.35,py:-.9,ps:.64});
   for(const key of Object.keys(poses)){
    if(key==='home'||key==='contact')continue;
    const base=basePoses[key];
    Object.assign(poses[key],{
     x:(base.x>0?1:-1)*2.45,y:-.35,s:base.s*.68,
     px:base.px>0?2.3:-2.3,py:-.4,ps:base.ps*.7
    });
   }
   Object.assign(poses.contact,{x:2.2,y:-.55,s:.50});
  }
  target=poses[section]||poses.home;
  camera.position.z=14.8;
  planet.scale.setScalar(target.ps);
  if(reducedMotion)renderStaticScene();
 }
 function pointerMove(e){
  if(reducedMotion||(e.pointerType&&e.pointerType!=='mouse'))return;
  pointer.x=(e.clientX/innerWidth-.5)*.24;
  pointer.y=(e.clientY/innerHeight-.5)*.16;
 }
 function setSection(name){section=poses[name]?name:'home';target=poses[section];if(reducedMotion)renderStaticScene()}
 function setVisorMode(name){visorMode=hudModes[name]?name:'endpoint';if(reducedMotion)renderStaticScene()}
 function spin(){if(!reducedMotion)spinTarget+=Math.PI*1.6}
 function render(now){
  if(destroyed||reducedMotion)return;
  if(document.hidden){frame=0;return}
  if(now-lastFrame<frameInterval){frame=requestAnimationFrame(render);return}
  lastFrame=now;
  const dt=Math.min(.08,(now-last)/1000||frameInterval/1000);last=now;clock+=dt;
  const p=target,scaleNow=astronaut.root.scale.x||p.s;
  const scrollPhase=scrollProgress*Math.PI*2,scrollWave=Math.sin(scrollPhase),scrollTurn=(scrollProgress-.5)*.24;
  astronaut.root.position.x=mix(astronaut.root.position.x,p.x,.035);
  astronaut.root.position.y=mix(astronaut.root.position.y,p.y+Math.sin(clock*.8)*.035,.035);
  astronaut.root.position.z=mix(astronaut.root.position.z,p.z+Math.sin(scrollProgress*Math.PI)*.12,.035);
  const nextScale=mix(scaleNow,p.s,.035);astronaut.root.scale.setScalar(nextScale);
  astronaut.root.rotation.x=mix(astronaut.root.rotation.x,p.rx+pointer.y*.35+scrollWave*.025,.025);
  astronaut.root.rotation.y+=((p.ry+pointer.x*.48+Math.sin(clock*.24)*.03+scrollTurn)-astronaut.root.rotation.y)*.025;
  astronaut.root.rotation.z=mix(astronaut.root.rotation.z,p.rz+scrollWave*.02,.025);
  astronaut.root.rotation.y+=spinTarget*.12;spinTarget*=.94;
  planet.position.x=mix(planet.position.x,p.px,.025);planet.position.y=mix(planet.position.y,p.py+Math.sin(clock*.22)*.045,.025);planet.scale.setScalar(mix(planet.scale.x,p.ps,.025));planet.rotation.y+=dt*(.025+scrollProgress*.035);
  stars.rotation.y=Math.sin(clock*.025)*.018;stars.rotation.x=Math.sin(clock*.018)*.012;stars.rotation.z=mix(stars.rotation.z,(scrollProgress-.5)*.08,.018);
  const satellitePhase=clock*.28+scrollProgress*1.25;satellite.position.x=6.6+Math.sin(satellitePhase)*.35;satellite.position.y=-1.7+Math.cos(satellitePhase*1.21)*.22;satellite.rotation.y+=dt*.3;satellite.rotation.z=Math.sin(clock*.42)*.12;
  astronaut.limbs.forEach((limb,i)=>{if(limb.side===1){const a=limb.wrist; /* subtle wave at the raised hand */}});
  drawHud(visorMode,clock);
  renderer.render(scene,camera);
  frame=requestAnimationFrame(render);
 }
 const onVisibility=()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;return}
  last=0;lastFrame=0;
  if(reducedMotion)renderStaticScene();else if(!frame)frame=requestAnimationFrame(render);
 };
 const onContextLost=event=>{
  event.preventDefault();
  document.documentElement.dataset.sceneDisabled='true';
  cancelAnimationFrame(frame);frame=0;
 };
 canvas.addEventListener('webglcontextlost',onContextLost,false);
 const resizeObserver=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
 if(resizeObserver)resizeObserver.observe(document.documentElement);
 else addEventListener('resize',resize,{passive:true});
 if(!reducedMotion)addEventListener('pointermove',pointerMove,{passive:true});
 document.addEventListener('visibilitychange',onVisibility);
 delete document.documentElement.dataset.sceneDisabled;
 resize();
 setSection('home');
 if(reducedMotion)renderStaticScene();
 else frame=requestAnimationFrame(render);
 return{
  setSection,setVisorMode,spin,
  setScrollProgress(value){scrollProgress=clamp(value,0,1);if(reducedMotion)renderStaticScene()},
  destroy(){
   destroyed=true;cancelAnimationFrame(frame);
   resizeObserver?.disconnect();
   if(!resizeObserver)removeEventListener('resize',resize);
   if(!reducedMotion)removeEventListener('pointermove',pointerMove);
   document.removeEventListener('visibilitychange',onVisibility);
   canvas.removeEventListener('webglcontextlost',onContextLost);
   scene.traverse(object=>{
    if(object.geometry)object.geometry.dispose();
    if(object.material){const materials=Array.isArray(object.material)?object.material:[object.material];materials.forEach(material=>material.dispose())}
   });
   renderer.dispose();gradientMap?.dispose();hud.texture.dispose();
  }
 };
}
