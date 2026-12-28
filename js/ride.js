// Ride the jet skis (E) and explore the palm fronds and crescent
(()=>{
const fronds=[];for(const s of[-1,1])for(const cz of[18,-22,-60,-94])fronds.push({cx:s*72,cz,c:Math.cos(s*.28),n:Math.sin(s*.28)});
const local=(f,x,z)=>[(x-f.cx)*f.c-(z-f.cz)*f.n,(x-f.cx)*f.n+(z-f.cz)*f.c]; // along, across
const crescent=(x,z,a,b)=>{const r=Math.hypot(x,z+20);return r>a&&r<b&&Math.abs(Math.atan2(x,-(z+20)))<1.27;};
// where you can walk on the other islands (houses and towers are solid)
const island=(x,z)=>fronds.some(f=>{const [t,u]=local(f,x,z),k=((t+32)%5.5+5.5)%5.5;
  return Math.abs(t)<35&&Math.abs(u)<3.5&&!(Math.abs(u)<1.8&&(k<2.1||k>3.4));})||(crescent(x,z,121.5,128.5)&&!(Math.abs(x)<37&&z<-133));
// what a jet ski cannot drive through
const land=(x,z)=>Math.hypot(x,z+20)>175||crescent(x,z,120,130)||fronds.some(f=>{const [t,u]=local(f,x,z);return Math.abs(t)<38&&Math.abs(u)<4.8;})||
  FLOORS.some(([a,b,c,d])=>x>a-.9&&x<b+.9&&z>c-.9&&z<d+.9)||(x>-18.8&&x<-13.2&&z>4&&z<20.5);

AFRAME.registerComponent('ride',{init(){
  const scene=this.el.sceneEl,$=s=>document.querySelector(s);
  const btn=this.btn=document.createElement('button');btn.textContent='Ride (E)';btn.onclick=()=>{this.toggle();btn.blur();};$('#dock').appendChild(btn);
  const hint=this.hint=document.createElement('div');hint.className='glass';
  hint.style.cssText='left:50%;bottom:64px;transform:translateX(-50%);padding:6px 12px;font-size:12px;display:none;white-space:nowrap';document.body.appendChild(hint);
  addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)this.toggle();});
  $('#places').addEventListener('click',()=>{if(this.ski)this.leave();},true);
  this.ski=null;this.speed=0;this.h=0;
},
setup(){const pl=$p();if(!pl||this.ready)return !!this.ready;const walk=pl.canStand.bind(pl);pl.canStand=(x,z)=>walk(x,z)||island(x,z);return this.ready=true;},
nearest(){const p=document.querySelector('#player').object3D.position,x=document.querySelector('[extras]').components.extras;
  return (x.skis||[]).find(o=>Math.hypot(o.position.x-p.x,o.position.z-p.z)<5.5);},
leave(){const pl=$p();pl.riding=false;this.ski=null;this.speed=0;pl.avatar.position.y=0;pl.legs.forEach(l=>l.rotation.x=0);},
toggle(){const pl=$p();if(!pl)return;const p=pl.el.object3D.position;
  if(!this.ski){const s=this.nearest();if(!s)return;this.ski=s;this.h=s.rotation.y;pl.riding=true;this.look().yawObject.rotation.y=this.h;return;}
  const s=this.ski.position;  // step off onto the closest walkable spot
  for(let r=1.2;r<=5;r+=.4)for(let a=0;a<6.28;a+=.3){const x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r;
    if(pl.canStand(x,z)){this.leave();p.set(x,island(x,z)?.36:.6,z);return;}}
},
look(){return document.querySelector('#cam').components['look-controls'];},
tick(t,dt){
  if(!this.setup())return;const pl=$p(),p=pl.el.object3D.position,d=Math.min(dt,50)/1000;
  if(!this.ski){if(!island(p.x,p.z))p.y=.6;else p.y=.36;
    const near=this.nearest();this.hint.style.display=near?'block':'none';this.hint.textContent='Press E to ride the jet ski';return;}
  const k=pl.keys,go=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),turn=(k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0);
  const max=k.ShiftLeft?20:12;this.speed+=(go*max-this.speed)*Math.min(1,d*(go?.9:1.4));
  const dh=turn*d*1.5*(this.speed<0?-1:1);this.h+=dh;this.look().yawObject.rotation.y+=dh;
  const s=this.ski.position,fx=-Math.sin(this.h),fz=-Math.cos(this.h),x=s.x+fx*this.speed*d,z=s.z+fz*this.speed*d,nose=this.speed<0?-1.4:1.4;
  if(land(x+fx*nose,z+fz*nose))this.speed=0;else{s.x=x;s.z=z;}
  this.ski.rotation.y=this.h;p.set(s.x,-.05,s.z);
  const cam=document.querySelector('#cam').object3D,yaw=this.look().yawObject.rotation.y,third=pl.third;
  cam.position.set(third?Math.sin(yaw)*6:0,third?3:1.65,third?Math.cos(yaw)*6:0);
  pl.avatar.visible=third;pl.avatar.rotation.y=this.h;pl.avatar.position.y=-.5;pl.legs.forEach(l=>l.rotation.x=1.25);
  this.hint.style.display='block';this.hint.textContent='W/S throttle, A/D steer, Shift boost, E to get off near land';
}});
function $p(){const e=document.querySelector('#player');return e&&e.components.player&&e.components.player.avatar?e.components.player:null;}
})();
