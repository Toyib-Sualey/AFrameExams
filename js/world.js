// Resort layout data: all units are metres.
const DECK_Y = 0.6;
const PLACES = [
 {name:'Reception', at:[0,13], yaw:0, info:'Check in at the open pavilion. Open all day, with welcome drinks and boat transfer bookings.'},
 {name:'Beach suites', at:[0,-4], yaw:0, info:'Four beachfront suites with king beds, ceiling fans and sliding doors. Walk up to a door to open it.'},
 {name:'Restaurant', at:[-5,-36], yaw:90, info:'Open-air dining beside the sea. Fresh seafood, breakfast from 7, dinner until 22:00.'},
 {name:'Pool deck', at:[5,-36], yaw:-90, info:'Freshwater pool with loungers and umbrellas facing the skyline.'},
 {name:'Garden', at:[0,-54], yaw:0, info:'An island garden with palms, flowers and a fountain. A quiet spot at sunset.'}
];
const VILLAS = [[-11,-9],[11,-9],[-11,-21],[11,-21]];
// Walkable areas [x1,x2,z1,z2] and solid obstacles
const FLOORS = [[-9,9,6,20],[-2,2,-54,6],[-26,-2,-46,-27],[2,26,-46,-27],[-13,13,-74,-52]];
const BLOCKS = [[9,20,-41,-32],[-2,2,-66,-62],[-2.4,2.4,8,9.4]];
VILLAS.forEach(([x,z])=>{
  const s=Math.sign(x), door=x-s*3.5;          // door faces the boardwalk
  FLOORS.push([x-4.5,x+4.5,z-4.5,z+4.5],[Math.min(s*2,door),Math.max(s*2,door),z-1.2,z+1.2]);
  BLOCKS.push([x-3.6,x+3.6,z-3.6,z-3.4],[x-3.6,x+3.6,z+3.4,z+3.6],[x+s*3.4,x+s*3.6,z-3.5,z+3.5],
   [door-.1,door+.1,z-3.5,z-.9],[door-.1,door+.1,z+.9,z+3.5],[x+s*.4,x+s*3,z-1.3,z+1.3]);
});
