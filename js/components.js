const T = () => AFRAME.THREE;
// Small canvas textures: nothing to download
function tex(base, line, kind, rx=1, ry=1){
  const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,128,128); g.strokeStyle=g.fillStyle=line;
  if(kind==='plank') for(let y=0;y<128;y+=16){g.fillRect(0,y,128,2);g.fillRect((y*7)%128,y,2,16);}
  if(kind==='thatch') for(let i=0;i<700;i++){const x=Math.random()*128,y=Math.random()*128;g.beginPath();g.moveTo(x,y);g.lineTo(x+2,y+14);g.stroke();}
  if(kind==='grain') for(let i=0;i<900;i++)g.fillRect(Math.random()*128,Math.random()*128,2,2);
  if(kind==='tile') for(let i=0;i<128;i+=32){g.fillRect(i,0,2,128);g.fillRect(0,i,128,2);}
  const t=new (T().CanvasTexture)(c); t.wrapS=t.wrapT=T().RepeatWrapping; t.repeat.set(rx,ry); t.colorSpace=T().SRGBColorSpace; return t;
}

// Static scenery is batched into InstancedMeshes: hundreds of objects, few draw calls
AFRAME.registerComponent('resort',{init(){
  const THREE=T(), root=this.el.object3D, batches={}, dummy=new THREE.Object3D();
  const geo={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,18),cone:new THREE.ConeGeometry(.5,1,28),ball:new THREE.SphereGeometry(.5,16,12)};
  const std=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85},o));
  const M={wood:std({map:tex('#d8cdb8','#b9ab92','tile',3,3)}),dark:std({color:'#8a6f4e',metalness:.3,roughness:.5}),glass:std({color:'#3d6f8f',metalness:.4,roughness:.25}),
   thatch:std({map:tex('#a8895c','#6e5434','thatch',4,2)}),wall:std({map:tex('#eee8da','#d8cfbd','grain')}),
   white:std({color:'#fbfbf7'}),teal:std({color:'#0a9396'}),coral:std({color:'#ee6c4d'}),leaf:std({color:'#2f8f46'}),
   sand:std({map:tex('#ead9ac','#cdb880','grain',6,6)}),grass:std({map:tex('#5ea84b','#3f8235','grain',6,6)}),
   tile:std({map:tex('#d9f1f2','#8cc7cc','tile',4,2)}),lamp:std({color:'#ffd58a',emissive:'#ffb84d',emissiveIntensity:.3})};
  this.el.sceneEl.lampMat=M.lamp;
  const add=(g,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0)=>{dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    (batches[g+m]||(batches[g+m]={g,m,list:[]})).list.push(dummy.matrix.clone());};
  const box=(m,x,y,z,sx,sy,sz,ry)=>add('box',m,x,y,z,sx,sy,sz,ry);
  const cyl=(m,x,y,z,d,h)=>add('cyl',m,x,y,z,d,h,d);
  const ent=(attrs,parent=this.el)=>{const e=document.createElement('a-entity');for(const k in attrs)e.setAttribute(k,attrs[k]);parent.appendChild(e);return e;};

  // Decks, stilts and lamp posts
  const deck=(x,z,w,d,m='wood')=>{box(m,x,DECK_Y-.15,z,w,.3,d);box('sand',x,-.02-(Math.abs(x*7+z)%5)*.006,z,w+1.6,.8,d+1.6);};
  deck(0,13,18,14); for(let z=1;z>-52;z-=10)deck(0,z,4,10);
  deck(-14,-36.5,24,19); deck(14,-36.5,24,19);
  for(let z=4;z>-52;z-=8)for(const s of[-1,1]){cyl('dark',s*1.9,.75,z,.28,.3);cyl('dark',s*1.9,2.1,z,.11,3);box('dark',s*1.62,3.6,z,.68,.08,.1);box('dark',s*1.35,3.54,z,.46,.14,.3);box('lamp',s*1.35,3.45,z,.38,.05,.22);}
  const roof=(x,y,z,d)=>{box('white',x,y+.2,z,d*.9,.4,d*.9);box('dark',x,y-.04,z,d*.92,.1,d*.92);box('glass',x,y+.65,z,d*.5,.5,d*.5);box('white',x,y+1,z,d*.6,.2,d*.6);};

  // Reception and entrance arch
  for(const x of[-6,6])for(const z of[8,15])cyl('dark',x,3,z,.4,4.8);
  roof(0,5.4,11.5,14,2.6);
  box('dark',0,1.15,8.7,4.6,1.1,1);box('white',0,1.75,8.7,5,.12,1.2);box('teal',0,1.2,9.22,4,.6,.05);
  // Palm fronds with rows of houses
  for(const s of[-1,1])[18,-22,-60,-94].forEach((cz,n)=>{const ry=s*.28,cx=s*72,at=t=>[cx+Math.cos(ry)*t,cz-Math.sin(ry)*t];
    box('sand',cx,-.1,cz,74,.8,8,ry);box('grass',cx,.32,cz,70,.08,5,ry);
    for(let t=-32;t<=32;t+=5.5){const [x,z]=at(t),h=1.8+((t*t+n)%3)*.6;box('wall',x,.3+h/2,z,3.6,h,3,ry);box(n%2?'coral':'sand',x,.4+h,z,3.9,.2,3.3,ry);box('glass',x,.3+h*.55,z,3.65,h*.35,2,ry);}});
  // Outer crescent breakwater
  for(let a=-70;a<=70;a+=7){const r=a*Math.PI/180;box('sand',Math.sin(r)*125,-.1,-20-Math.cos(r)*125,17,.9,9,-r);}
  // Stepped twin-tower hotel joined by sky bridges
  for(const s of[-1,1])for(const [off,levels] of[[30,15],[19,11],[10,7]])for(let n=0;n<levels;n++){const x=s*off+((n%2)?1.4:-1.4),y=1.6+n*2.8;
    box('glass',x,y,-142,8,2.3,9);box('white',x,y+1.3,-142,10,.4,11);for(const dx of[-3,0,3])box('white',x+dx,y,-137.4,.25,2.3,.25);}
  box('glass',0,17,-142,22,2.4,6);box('white',0,18.4,-142,24,.4,8);box('white',0,15.6,-142,24,.4,8);

  // Water villas
  VILLAS.forEach(([x,z])=>{const s=Math.sign(x),door=x-s*3.5;
    deck(x,z,9,9); box('wood',(s*2+door)/2,DECK_Y-.16,z,Math.abs(door-s*2),.3,2.4);
    box('wall',x,2.1,z-3.5,7,3,.2);box('wall',x,2.1,z+3.5,7,3,.2);box('wall',x+s*3.5,2.1,z,.2,3,7);
    for(const k of[-1,1])box('wall',door,2.1,z+k*2.2,.2,3,2.6);
    for(const k of[-1,1]){const f=z+k*3.62;box('lamp',x,2.2,f,1.8,1.3,.04);
      for(const dx of[-.95,0,.95])box('white',x+dx,2.2,f+k*.03,.08,1.4,.05);for(const dy of[-.69,0,.69])box('white',x,2.2+dy,f+k*.03,1.98,.08,.05);
      box('dark',x,1.42,f+k*.1,2.2,.1,.25);box('dark',x,.72,z+k*3.55,7.2,.24,.18);box('dark',x,3.52,z+k*3.55,7.2,.18,.18);
      for(const i of[-1,1])cyl('dark',x+i*3.52,2.1,z+k*3.52,.3,3);
      box('white',x,1.45,z+k*4.4,9,.1,.12);for(let dx=-4.4;dx<=4.4;dx+=1.1)cyl('dark',x+dx,1,z+k*4.4,.09,.9);}
    box('dark',door,3.4,z,.25,.4,1.8); roof(x,3.6,z,11,3);
    box('teal',x,.62,z,3,.04,2);
    ent({door:'',position:`${door} 1.9 ${z}`,geometry:'primitive:box;width:0.1;height:2.6;depth:1.8',material:'color:#0a9396'});
    const fan=ent({position:`${x} 3.4 ${z}`,animation:'property:rotation;to:0 360 0;dur:1400;loop:true;easing:linear'});
    for(const r of[0,90])ent({geometry:'primitive:box;width:2.4;height:0.04;depth:0.25',material:'color:#5a3d26',rotation:`0 ${r} 0`},fan);
  });

  // Restaurant
  for(const x of[-23,-7])for(const z of[-43,-30])cyl('dark',x,3,z,.4,4.8);
  roof(-15,5.4,-36.5,21,3);
  box('dark',-24.5,1.2,-36.5,1.2,1.2,8);box('white',-24.5,1.85,-36.5,1.5,.1,8.4);
  for(let z=-39;z<=-34;z++)cyl(z%2?'teal':'leaf',-24.5,2.15,z,.18,.5);

  // Pool, loungers, umbrellas
  ent({water:'',position:'14.5 1.02 -36.5',rotation:'-90 0 0'});
  for(const x of[9,14,19,23]){const z=-29.5;box('white',x,.95,z,.9,.15,2.2);add('box','white',x,1.25,z+1,.9,.12,.9,0,-.9);box('teal',x,1.05,z-.2,.8,.06,1.4);
    cyl('dark',x+1,1.8,z,.08,2.4);add('cone',x%2?'coral':'teal',x+1,3.2,z,2.4,.7,2.4);}

  // Garden island with path, flowers, benches, fountain
  box('sand',0,.2,-63,28,.6,24);box('grass',0,.53,-63,25,.1,21);box('wood',0,.57,-56,4,.06,8);
  
  ent({fountain:'',position:'0 2.4 -64'});
  for(const x of[-5,5]){box('wood',x,1.05,-64,.8,.12,2.6);box('wood',x*1.08,1.5,-64,.1,.7,2.6);box('dark',x,.8,-64,.6,.4,2.2);}

  // Clickable information markers
  PLACES.forEach((p,i)=>{const spot=[[3,10],[2.6,-3],[-4,-33],[4,-33],[2.6,-58]][i];
    ent({class:'hot',hotspot:i,position:`${spot[0]} 2.3 ${spot[1]}`,geometry:'primitive:octahedron;radius:0.28',material:'color:#ffb703;emissive:#fb8500',
      animation:'property:rotation;to:0 360 0;loop:true;dur:4000;easing:linear'});});

  for(const k in batches){const b=batches[k],mesh=new THREE.InstancedMesh(geo[b.g],M[b.m],b.list.length);b.list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();root.add(mesh);}
}});

// Ocean shader: moving ripples, sky reflection and sun glints, with no texture files
AFRAME.registerComponent('ocean',{init(){
  const THREE=T();
  this.u={time:{value:0},light:{value:1}};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(600,600,200,200),new THREE.ShaderMaterial({uniforms:this.u,transparent:true,
    vertexShader:`uniform float time;varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;
      w.y+=sin(w.x*.55+time*1.8)*.09+sin(w.z*.8+time*2.3)*.07+sin((w.x+w.z)*.35-time*1.4)*.08;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform float time,light;varying vec3 w;
    vec2 wave(vec2 p,vec2 d,float f,float s){return d*cos(dot(p,d)*f+time*s);}
    void main(){vec2 p=w.xz;float far=length(cameraPosition-w);
      vec2 q=p+vec2(sin(p.y*.6+time),cos(p.x*.5+time*1.2))*.6;
      vec2 g=wave(q,vec2(.8,.6),.9,2.4)+wave(q,vec2(-.5,.86),1.7,3.2)+wave(q,vec2(.2,-.98),3.1,4.1)+wave(q,vec2(-.96,-.28),4.7,5.);
      vec3 n=normalize(vec3(-g.x*.13,1.,-g.y*.13)*vec3(1.,1.+far*.03,1.));
      vec3 v=normalize(cameraPosition-w);
      float fres=pow(1.-max(dot(n,v),0.),3.);
      float reef=sin(p.x*.11+sin(p.y*.07)*2.)*sin(p.y*.09+sin(p.x*.05)*3.);
      vec3 c=mix(vec3(.03,.40,.58),vec3(.01,.22,.42),smoothstep(-.1,.7,reef));
      float ca=sin(q.x*2.1+time*1.6)+sin(q.y*2.4-time*1.3)+sin((q.x+q.y)*1.5+time*2.);
      c+=vec3(.12,.3,.28)*pow(max(1.-abs(ca),0.),3.)*(1.-smoothstep(10.,70.,far));
      c=mix(c,vec3(.62,.85,.95),fres*.75);
      c+=pow(max(dot(reflect(-v,n),normalize(vec3(.45,.6,.15))),0.),120.)*.8;
      c=mix(c,vec3(.05,.3,.55),smoothstep(60.,300.,far)*.6);
      gl_FragColor=vec4(c*light,mix(.6,1.,max(fres,smoothstep(20.,70.,far))));}`}));
  m.rotation.x=-Math.PI/2;m.position.y=-.4;this.el.object3D.add(m);
},tick(t){this.u.time.value=t*.001;}});

AFRAME.registerComponent('water',{init(){
  const THREE=T();this.geo=new THREE.PlaneGeometry(10.4,8.4,20,16);
  this.el.object3D.add(new THREE.Mesh(this.geo,new THREE.MeshStandardMaterial({color:'#22c7e8',roughness:.15,transparent:true,opacity:.6,flatShading:true})));
},tick(t){const p=this.geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2+t*.002)*.04+Math.cos(p.getY(i)*3+t*.003)*.03);p.needsUpdate=true;}});

AFRAME.registerComponent('fountain',{init(){
  const THREE=T(),g=new THREE.Group();g.position.y=-1.82;this.el.object3D.add(g); // base sits on the lawn
  new THREE.GLTFLoader().load('assets/palm/fountain.glb',m=>g.add(m.scene));
  BLOCKS.push([-2.7,2.7,-66.7,-61.3]);
  // every drop follows an arc: start radius, end radius, start height, end height, lift, angle
  this.d=[];const add=(n,r0,r1,y0,y1,lift,ang,size)=>{for(let i=0;i<n;i++)this.d.push([r0,r1,y0,y1,lift,ang(i)+(Math.random()-.5)*size,Math.random()]);};
  add(350,0,.55,2.86,2.48,1.8,i=>Math.random()*6.28,0);
  for(let j=0;j<10;j++)add(70,2.25,.95,.7,1.72,1.5,()=>j*.628,.04);
  add(420,1.45,1.7,1.72,.52,.1,i=>i*.393,.12);
  add(220,.75,.95,2.47,1.72,.08,i=>i*.524,.12);
  this.pos=new Float32Array(this.d.length*3);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(this.pos,3));
  const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(16,16,14,0,7);x.fill();
  this.pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#e6fbff',size:.07,map:new THREE.CanvasTexture(c),transparent:true,opacity:.8,depthWrite:false}));
  this.pts.frustumCulled=false;g.add(this.pts);
  this.rings=[0,1,2].map(()=>{const r=new THREE.Mesh(new THREE.RingGeometry(.96,1,40),new THREE.MeshBasicMaterial({color:'#dffaff',transparent:true,depthWrite:false}));
    r.rotation.x=-Math.PI/2;r.position.y=.535;g.add(r);return r;});
},tick(t){
  this.d.forEach(([r0,r1,y0,y1,lift,a,o],i)=>{const k=(t*.0009+o)%1,r=r0+(r1-r0)*k;
    this.pos.set([Math.cos(a)*r,y0+(y1-y0)*k*k+lift*4*k*(1-k),Math.sin(a)*r],i*3);});
  this.pts.geometry.attributes.position.needsUpdate=true;
  this.rings.forEach((m,i)=>{const k=(t*.0004+i/3)%1;m.scale.setScalar(1.45+k*.7);m.material.opacity=.6*(1-k);});
}});

AFRAME.registerComponent('door',{tick(){
  const p=document.querySelector('#player').object3D.position,o=this.el.object3D.position;
  if(this.z===undefined)this.z=o.z;
  const open=Math.hypot(p.x-o.x,p.z-o.z)<3.2;o.z+=((open?this.z+1.75:this.z)-o.z)*.08;
}});

function showInfo(i){const el=document.querySelector('#info');el.querySelector('h2').textContent=PLACES[i].name;el.querySelector('p').textContent=PLACES[i].info;el.hidden=false;}
AFRAME.registerComponent('hotspot',{schema:{type:'int'},init(){const e=this.el;
  e.addEventListener('click',()=>showInfo(this.data));
  e.addEventListener('mouseenter',()=>e.object3D.scale.set(1.5,1.5,1.5));
  e.addEventListener('mouseleave',()=>e.object3D.scale.set(1,1,1));}});

AFRAME.registerComponent('daynight',{init(){this.night=false;},toggle(){
  const n=this.night=!this.night,set=(id,a,v)=>document.querySelector(id).setAttribute(a,v);
  set('#sky','color',n?'#1c2a5c':'#ffffff');
  document.querySelector('[ocean]').components.ocean.u.light.value=n?.25:1;
  set('#amb','light',{intensity:n?.45:1.4});set('#sun','light',{intensity:n?.25:1.6,color:n?'#9db8ff':'#fff1d6'});
  this.el.object3D.fog.color.set(n?'#101c3a':'#cfe9f2');
  (this.el.glows||[]).forEach(g=>g.opacity=n?.85:.22);
  if(this.el.lampMat)this.el.lampMat.emissiveIntensity=n?2:.3;
  document.querySelector('#time').textContent=n?'20:40':'10:26';document.querySelector('#weather').textContent=n?'26°C clear':'29°C sunny';
  document.querySelector('#night').textContent=n?'Day':'Night';
}});

// Movement, collision, first/third person, menu
AFRAME.registerComponent('player',{init(){
  const THREE=T(),$=s=>document.querySelector(s);this.keys={};this.third=false;this.phase=0;
  // Guest avatar, only visible in third person
  const av=this.avatar=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c});
  const part=(g,c,x,y,z,p=av)=>{const m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);return m;};
  this.legs=[-.13,.13].map(x=>{const hip=new THREE.Group();hip.position.set(x,.85,0);av.add(hip);part(new THREE.CapsuleGeometry(.09,.65,3,8),'#c98e6a',0,-.43,0,hip);return hip;});
  part(new THREE.CylinderGeometry(.22,.24,.3,10),'#4d7ea8',0,.95,0);part(new THREE.CapsuleGeometry(.21,.3,4,10),'#ffffff',0,1.3,0);
  for(const x of[-.29,.29])part(new THREE.CapsuleGeometry(.06,.5,3,8),'#c98e6a',x,1.2,0);
  part(new THREE.SphereGeometry(.17,12,10),'#c98e6a',0,1.75,0);part(new THREE.SphereGeometry(.2,12,10),'#3b2418',0,1.8,.05);
  av.visible=false;this.el.object3D.add(av);

  const toggle=()=>{this.third=!this.third;$('#view').textContent=this.third?'Third person':'First person';};
  addEventListener('keydown',e=>{this.keys[e.code]=true;if(e.code==='KeyV'&&!e.repeat)toggle();});
  addEventListener('keyup',e=>this.keys[e.code]=false);addEventListener('blur',()=>this.keys={});
  $('#view').onclick=toggle;$('#night').onclick=()=>this.el.sceneEl.components.daynight.toggle();
  $('#close').onclick=()=>$('#info').hidden=true;
  const w=$('#walk');w.onpointerdown=()=>this.keys.KeyW=true;w.onpointerup=w.onpointerleave=w.onpointercancel=()=>this.keys.KeyW=false;
  PLACES.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>{
    this.el.object3D.position.set(p.at[0],DECK_Y,p.at[1]);const look=$('#cam').components['look-controls'];
    look.yawObject.rotation.y=p.yaw*Math.PI/180;look.pitchObject.rotation.x=0;showInfo(i);b.blur();};$('#places').appendChild(b);});
},
canStand(x,z){const hit=([a,b,c,d],m)=>x>a-m&&x<b+m&&z>c-m&&z<d+m;return FLOORS.some(r=>hit(r,0))&&!BLOCKS.some(r=>hit(r,.25));},
tick(t,dt){
  if(this.riding)return;
  const cam=document.querySelector('#cam'),look=cam.components['look-controls'];if(!look)return;
  const k=this.keys,p=this.el.object3D.position,yaw=look.yawObject.rotation.y;
  const f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),r=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);
  if(f||r){const v=(k.ShiftLeft?7:3.8)*Math.min(dt,50)/1000/Math.hypot(f,r);
    const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*v,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*v;
    if(this.canStand(p.x+dx,p.z))p.x+=dx;if(this.canStand(p.x,p.z+dz))p.z+=dz;
    this.avatar.rotation.y=Math.atan2(-dx,-dz);this.phase+=dt*.009;}
  this.legs.forEach((l,i)=>l.rotation.x=f||r?Math.sin(this.phase+i*Math.PI)*.6:0);
  this.avatar.visible=this.third&&!this.el.sceneEl.is('vr-mode');
  const d=this.avatar.visible?3.2:0;cam.object3D.position.set(Math.sin(yaw)*d,d?2.3:1.65,Math.cos(yaw)*d);
}});

// Finishing pass: gradient sky, soft shadows and glows around lamps and windows
AFRAME.registerComponent('polish',{init(){
  const THREE=T(),scene=this.el;
  const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
  const sky=canvas(4,256,g=>{const l=g.createLinearGradient(0,0,0,140);l.addColorStop(0,'#2f7fd0');l.addColorStop(.65,'#8fd0f0');l.addColorStop(1,'#ffe9cf');g.fillStyle=l;g.fillRect(0,0,4,256);});
  const halo=canvas(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,220,150,1)');r.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
  const mat=new THREE.SpriteMaterial({map:halo,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.22});scene.glows=[mat];
  const glow=(x,y,z,d)=>{const sp=new THREE.Sprite(mat);sp.position.set(x,y,z);sp.scale.set(d,d,1);scene.object3D.add(sp);};
  for(let z=4;z>-52;z-=8)for(const x of[-1.35,1.35])glow(x,3.4,z,1.8);
  VILLAS.forEach(([x,z])=>{for(const k of[-1,1])glow(x,2.2,z+k*3.8,3);});
  const shadows=()=>{const r=scene.renderer,L=document.querySelector('#sun').components.light.light;
    r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
    L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-55,right:55,top:55,bottom:-55,far:160});L.shadow.camera.updateProjectionMatrix();
    L.shadow.bias=-.0004;L.shadow.normalBias=.04;L.position.set(30,40,-10);L.target.position.set(0,0,-27);scene.object3D.add(L.target);
    scene.object3D.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=o.receiveShadow=true;o.material.needsUpdate=true;}});
    r.shadowMap.needsUpdate=true;};
  const start=()=>{const s=document.querySelector('#sky');s.getObject3D('mesh').material.map=sky;s.setAttribute('color','#ffffff');s.getObject3D('mesh').material.needsUpdate=true;
    s.getObject3D('mesh').material.fog=false;[500,2500,6000].forEach(ms=>setTimeout(shadows,ms));};
  scene.hasLoaded?start():scene.addEventListener('loaded',start);
}});
