// Railings, street lamps' night light, pool, yacht, fish and dolphins
AFRAME.registerComponent('more',{init(){
  const THREE=AFRAME.THREE, scene=this.el.sceneEl, root=this.el.object3D, loader=new THREE.GLTFLoader(), o3=new THREE.Object3D();
  const std=(c,x={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.4},x));
  const white=std('#f4f6f7'),steel=std('#8d9aa3',{metalness:.7,roughness:.3}),tile=std('#8fe3ee'),blue=std('#0b5f8a'),stone=std('#d8cdb8');
  const cube=new THREE.BoxGeometry(1,1,1);
  const box=(m,x,y,z,sx,sy,sz)=>{const b=new THREE.Mesh(cube,m);b.position.set(x,y,z);b.scale.set(sx,sy,sz);root.add(b);return b;};

  // Jetty out to the yacht (added before the railings so it gets rails too)
  FLOORS.push([-13.6,-8.8,10,14]); box(stone,-11.4,.45,12,4.8,.3,4);

  // Railings: every walkable edge that has no floor beyond it
  const inside=(x,z)=>FLOORS.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d), posts=[], bars=[];
  FLOORS.forEach(([a,b,c,d])=>[[a,c,b,c,0,-1],[a,d,b,d,0,1],[a,c,a,d,-1,0],[b,c,b,d,1,0]].forEach(([x1,z1,x2,z2,nx,nz])=>{
    const len=Math.hypot(x2-x1,z2-z1), n=Math.ceil(len), seg=len/n;
    for(let i=0;i<n;i++){const t=(i+.5)/n, x=x1+(x2-x1)*t, z=z1+(z2-z1)*t;
      if(inside(x+nx*.15,z+nz*.15))continue;
      posts.push([x,1.1,z,.07,1,.07]);
      for(const y of[1.6,1.15])bars.push([x,y,z,nx?.05:seg,.06,nx?seg:.05]);}}));
  for(const [list,m] of[[posts,steel],[bars,white]]){const im=new THREE.InstancedMesh(cube,m,list.length);
    list.forEach(([x,y,z,sx,sy,sz],i)=>{o3.position.set(x,y,z);o3.scale.set(sx,sy,sz);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);});im.computeBoundingSphere();root.add(im);}

  // Pool: tiled basin, lane lines, stone coping, ladder and diving board
  box(tile,14.5,.63,-36.5,11,.04,9);
  for(const z of[-38.5,-36.5,-34.5])box(blue,14.5,.66,z,9,.02,.15);
  for(const s of[-1,1]){box(tile,14.5,.85,-36.5+s*4.4,11,.5,.2);box(tile,14.5+s*5.4,.85,-36.5,.2,.5,9);
    box(white,14.5,1.14,-36.5+s*4.55,11.8,.12,.55);box(white,14.5+s*5.65,1.14,-36.5,.55,.12,8.6);}
  for(const x of[11,11.6]){box(steel,x,1.35,-32.25,.06,.9,.06);box(steel,x,1.78,-32.05,.06,.06,.45);}
  for(const y of[.8,1])box(steel,11.3,y,-32.3,.6,.04,.1);
  box(stone,20.4,1.35,-36.5,.5,.35,.9);box(white,19.4,1.58,-36.5,2.6,.08,.8);

  // Seabed, seen through the water
  const bed=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshBasicMaterial({color:'#1b6f7d'}));
  bed.rotation.x=-Math.PI/2;bed.position.y=-2.4;root.add(bed);this.bed=bed;

  const load=(n,f)=>loader.load(`assets/palm/${n}.glb`,g=>{g.scene.updateMatrixWorld(true);f(g.scene);});
  load('yacht',m=>{m.position.set(-16,-.55,12);root.add(m);this.yacht=m;});
  this.dolphins=[];
  load('dolphin',m=>[[20,40,1.57],[-24,48,-1.57],[0,-93,1.57]].forEach(([x,z,ry],i)=>{const d=m.clone();d.visible=false;root.add(d);this.dolphins.push({d,x,z,ry,i});}));
  // Fish: one instanced mesh per material, swimming in small schools
  this.fish=[];
  load('fish',m=>m.traverse(q=>{if(!q.isMesh)return;const im=new THREE.InstancedMesh(q.geometry,q.material,90);im.frustumCulled=false;root.add(im);this.fish.push(im);}));
  this.schools=[[5,3],[-5,-2],[4,-15],[-4.5,-27],[6,-22],[-13,3],[12,2],[28,-20],[-30,-40]];
  this.o3=o3;

  // Warm lights at night (only four, to stay fast)
  const lights=[[0,3.6,11],[-15,3.8,-36],[14,3,-36],[0,3,-63]].map(p=>{const l=new THREE.PointLight('#ffbd70',0,26,1.4);l.position.set(...p);root.add(l);return l;});
  document.querySelector('#night').addEventListener('click',()=>setTimeout(()=>{const n=scene.components.daynight.night;
    lights.forEach(l=>l.intensity=n?28:0);bed.material.color.set(n?'#06222c':'#1b6f7d');},0));
},tick(t){
  const s=t*.001,o=this.o3;
  if(this.yacht){this.yacht.position.y=-.55+Math.sin(s*.9)*.06;this.yacht.rotation.z=Math.sin(s*.7)*.012;}
  this.dolphins.forEach(({d,x,z,ry,i})=>{const k=((s+i*3.1)%9)/2;d.visible=k<1;if(!d.visible)return;
    const f=(k-.5)*7;d.position.set(x-Math.sin(ry)*f,-1.2+Math.sin(k*Math.PI)*3,z-Math.cos(ry)*f);
    d.rotation.set(Math.cos(k*Math.PI)*1,ry,0,'YXZ');});
  this.fish.forEach(im=>{for(let i=0;i<90;i++){const [cx,cz]=this.schools[i%9],a=s*(i%2?.5:.5)+i*.23+(i%9),r=1+(i%5)*.3;
    o.position.set(cx+Math.cos(a)*r,-.85-(i%3)*.22,cz+Math.sin(a)*r);o.rotation.set(0,Math.PI-a+Math.sin(s*9+i)*.15,0);o.scale.setScalar(1);o.updateMatrix();im.setMatrixAt(i,o.matrix);}
    im.instanceMatrix.needsUpdate=true;});
}});
