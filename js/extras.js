// Blender-made models (assets/palm), birds and weather
AFRAME.registerComponent('extras',{init(){
  const THREE=AFRAME.THREE, scene=this.el.sceneEl, root=this.el.object3D, loader=new THREE.GLTFLoader();
  const load=n=>new Promise((ok,no)=>loader.load(`assets/palm/${n}.glb`,g=>ok(g.scene),undefined,no));
  const put=(m,x,y,z,ry=0,s=1)=>{const o=m.clone();o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);root.add(o);return o;};
  this.skis=[];this.birds=[];this.clouds=[];
  load('jetski').then(m=>[[4.6,1,0],[-4.6,1.5,.4],[11,.5,1.3],[-11,0,-1.2]].forEach(([x,z,r])=>this.skis.push(put(m,x,-.55,z,r))));
  VILLAS.forEach(([x,z])=>BLOCKS.push([x-2.1,x+2.1,z+2.5,z+3.5]));
  load('room').then(m=>VILLAS.forEach(([x,z])=>put(m,x,DECK_Y,z+3.05,Math.PI)));
  const beds=[[23.5,-36],[5,-43],[-9,-58],[9,-58]];
  beds.forEach(([x,z])=>BLOCKS.push([x-.9,x+.9,z-1.1,z+1.1]));
  load('daybed').then(m=>beds.forEach(([x,z])=>put(m,x,DECK_Y,z)));
  load('cloud').then(m=>{for(let i=0;i<10;i++)this.clouds.push(put(m,-120+i*26,30+i%3*6,-130+(i%4)*48,i,1+i%3*.4));});
  Promise.all([load('bird_body'),load('bird_wing')]).then(([body,wing])=>{for(let i=0;i<9;i++){
    const b=new THREE.Group(),l=wing.clone(),r=wing.clone();l.scale.x=-1;b.add(body.clone(),l,r);root.add(b);this.birds.push({b,l,r,i});}});

  // Weather: sunny, cloudy, rain
  const N=900,pos=new Float32Array(N*6),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  this.drops=Array.from({length:N},()=>[Math.random()*30-15,Math.random()*16,Math.random()*30-15]);
  this.rain=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:'#cfe6ff',transparent:true,opacity:.55}));
  this.rain.frustumCulled=false;this.rain.visible=false;root.add(this.rain);
  let w=0;const names=['Sunny','Cloudy','Rain'],btn=document.createElement('button'),$=s=>document.querySelector(s);
  const apply=()=>{const n=scene.components.daynight.night;
    $('#sky').setAttribute('color',n?(w?'#111626':'#1c2a5c'):['#ffffff','#b9c2cc','#7d8894'][w]);
    $('#sun').setAttribute('light',{intensity:(n?.25:1.6)*[1,.55,.3][w]});
    scene.object3D.fog.near=[55,40,20][w];scene.object3D.fog.far=[420,300,160][w];
    this.rain.visible=w===2;btn.textContent=names[w];
    $('#weather').textContent=(n?['26°C clear','25°C cloudy','23°C rain']:['29°C sunny','27°C cloudy','24°C rain'])[w];};
  btn.textContent=names[0];btn.title='Change weather';btn.onclick=()=>{w=(w+1)%3;apply();};
  $('#dock').appendChild(btn);$('#night').addEventListener('click',()=>setTimeout(apply,0));
},tick(t,dt){
  const s=t*.001,d=Math.min(dt,50)*.001;
  this.skis.forEach((o,i)=>{o.position.y=-.55+Math.sin(s*1.8+i*2)*.08;o.rotation.z=Math.sin(s*1.3+i)*.05;});
  this.clouds.forEach(o=>{o.position.x+=d*1.2;if(o.position.x>140)o.position.x=-140;});
  this.birds.forEach(({b,l,r,i})=>{const a=s*.22+i*.23,R=24+(i%3)*3;b.position.set(Math.cos(a)*R,13+(i%4)+Math.sin(s+i),-30+Math.sin(a)*R);
    b.rotation.y=Math.PI+Math.atan2(-Math.sin(a),Math.cos(a));const f=Math.sin(s*7+i)*.55;l.rotation.z=-f;r.rotation.z=f;});
  if(this.rain.visible){const c=document.querySelector('#player').object3D.position,a=this.rain.geometry.attributes.position;
    this.drops.forEach((p,i)=>{p[1]-=d*14;if(p[1]<0)p[1]+=16;a.array.set([c.x+p[0],p[1],c.z+p[2],c.x+p[0],p[1]+.45,c.z+p[2]],i*6);});a.needsUpdate=true;}
}});
