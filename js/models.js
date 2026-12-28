// Kenney models (CC0). Each file loads once; repeats are instanced to keep draw calls low.
// put(file, x, y, z, turnDegrees, size) scales the model so its height is `size` metres.
AFRAME.registerComponent('models',{init(){
  const THREE=AFRAME.THREE, list={}, loader=new THREE.GLTFLoader(), host=this.el;
  const put=(f,x,y,z,ry,size)=>(list[f]||(list[f]=[])).push({x,y,z,ry,size});

  VILLAS.forEach(([x,z])=>{const s=Math.sign(x);
    put('bedDouble',x+s*1.8,DECK_Y,z,-s*90,1);
    put('sideTable',x,DECK_Y,z-2.8,0,.65); put('lampRoundTable',x,DECK_Y+.65,z-2.8,0,.55);
    put('pottedPlant',x+s*2.8,DECK_Y,z+2.8,0,1.1);});
  for(const x of[-6,6]){put('loungeSofa',x,DECK_Y,11.5,x<0?90:-90,1);put('pottedPlant',x*.6,DECK_Y,7,0,1.4);}
  for(const x of[-20,-11])for(const z of[-41,-32]){put('tableRound',x,DECK_Y,z,0,.8);
    put('chair',x-1.3,DECK_Y,z,90,1);put('chair',x+1.3,DECK_Y,z,-90,1);}
  for(let i=0;i<60;i++){const x=(i%2?1:-1)*(3+(i*7%19)*.5),z=-54-(i*13%37)*.5;
    put(['flower_redA','flower_yellowA','flower_purpleA'][i%3],x,.58,z,i*40,.4);}
  for(const [x,z] of[[-11,-60],[11,-60],[-11,-68],[11,-68],[-6,-72],[6,-72]])put('plant_bushLarge',x,.58,z,x*9,.8);
  for(const [x,z] of[[-8,19],[-7.2,18.6]])put('barrel',x,DECK_Y,z,0,.9);
  put('crate',8,DECK_Y,18.8,15,.7);
  [[-8,18],[8,18],[-11,-55],[11,-55],[-9,-71],[9,-71],[0,-72],[24,-44],[-24,-29]].forEach(([x,z])=>put('tree_palmDetailedTall',x,DECK_Y,z,x*13,5.5));

  for(const file in list) loader.load(`assets/${file}.glb`,gltf=>{
    const model=gltf.scene; model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model), c=box.getCenter(new THREE.Vector3()), h=box.max.y-box.min.y;
    const base=new THREE.Matrix4().makeTranslation(-c.x,-box.min.y,-c.z);
    const places=list[file].map(p=>new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y,p.z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),p.ry*Math.PI/180),
      new THREE.Vector3().setScalar(p.size/h)).multiply(base));
    if(file.startsWith('tree')){           // palms stay separate so they can sway
      places.forEach((m,i)=>{const pivot=document.createElement('a-entity'),tree=model.clone(),p=list[file][i];
        pivot.setAttribute('position',`${p.x} ${p.y} ${p.z}`);
        pivot.setAttribute('animation',`property:rotation;from:-2 0 -2;to:2 0 2;dur:${2600+i*170};dir:alternate;loop:true;easing:easeInOutSine`);
        m.clone().setPosition(new THREE.Vector3().setFromMatrixPosition(m).sub(new THREE.Vector3(p.x,p.y,p.z))).decompose(tree.position,tree.quaternion,tree.scale);
        pivot.object3D.add(tree);host.appendChild(pivot);});
      return;
    }
    model.traverse(o=>{if(!o.isMesh)return;const inst=new THREE.InstancedMesh(o.geometry,o.material,places.length);
      places.forEach((m,i)=>inst.setMatrixAt(i,m.clone().multiply(o.matrixWorld)));inst.computeBoundingSphere();host.object3D.add(inst);});
  },undefined,()=>{document.querySelector('#help').textContent='Models did not load. Open this page through Live Server or your website, not by double-clicking.';});
}});
