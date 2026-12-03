/** Original procedural pixel-art placeholders (16px tiles). Uses a seeded PRNG so output is deterministic. */
import {TILE} from '../data/world.js';
function rng(seed){ let s=seed>>>0; return ()=>((s=(s*1664525+1013904223)>>>0)/4294967296); }
function canvas(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; return [c,x]; }
const PAL=[['#5a9e3c','#4d8c33','#6cb04a'],['#b99a62','#a68652','#c9ad78'],['#2f6fb5','#3b82cc','#5aa0e0'],['#3b7d2b','#2f6a22','#4d8f3a'],['#8a5a3a','#6e4630','#a06b46'],['#a8423a','#8c3530','#c05a50'],['#6b4a2e','#5a3d26','#7c5836'],['#5a9e3c','#e8d44d','#e87aa0']];
export function makeTileset(){ const n=PAL.length; const [c,x]=canvas(TILE*n,TILE); const r=rng(7);
  PAL.forEach((p,i)=>{ x.fillStyle=p[0]; x.fillRect(i*TILE,0,TILE,TILE);
    for(let k=0;k<14;k++){ x.fillStyle=p[1+(k&1)]; x.fillRect(i*TILE+Math.floor(r()*TILE),Math.floor(r()*TILE),2,1);} });
  x.fillStyle='#e8d44d'; x.fillRect(7*TILE+4,5,2,2); x.fillRect(7*TILE+10,10,2,2); x.fillStyle='#e87aa0'; x.fillRect(7*TILE+11,3,2,2);
  return c; }
export function makePlayerSheet(){ // 4 dirs (rows: down,left,right,up) x 4 frames, 16x24
  const W=16,H=24; const [c,x]=canvas(W*4,H*4);
  for(let d=0;d<4;d++)for(let f=0;f<4;f++){ const ox=f*W, oy=d*H, step=(f%2===1)?(f===1?1:-1):0, bob=(f%2===1)?1:0;
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(ox+4,oy+21,8,2);
    x.fillStyle='#3a2f5b'; x.fillRect(ox+5,oy+17+(step>0?-1:0),3,5); x.fillRect(ox+8,oy+17+(step<0?-1:0),3,5);
    x.fillStyle='#4f8a5b'; x.fillRect(ox+4,oy+9-bob,8,9); x.fillStyle='#3d6e48'; x.fillRect(ox+4,oy+15-bob,8,3);
    x.fillStyle='#f0c8a0'; x.fillRect(ox+5,oy+2-bob,6,7);
    x.fillStyle='#6b3f1f'; x.fillRect(ox+4,oy+1-bob,8,3); if(d===3) x.fillRect(ox+4,oy+1-bob,8,7);
    x.fillStyle='#222'; if(d===0){x.fillRect(ox+6,oy+5-bob,1,2);x.fillRect(ox+9,oy+5-bob,1,2);} if(d===1)x.fillRect(ox+5,oy+5-bob,1,2); if(d===2)x.fillRect(ox+10,oy+5-bob,1,2);
    x.fillStyle='#f0c8a0'; x.fillRect(ox+3,oy+10-bob+(step?step:0),2,5); x.fillRect(ox+11,oy+10-bob-(step?step:0),2,5); }
  return c; }
export function makePropSprites(){ const [c,x]=canvas(64+48,48); // tree 0..32? tree 24x32 at 0; house 48x40 at 32 ; stone 16x16 at 80 ; lantern 16 at 96
  x.fillStyle='#5a3d26'; x.fillRect(10,20,5,11); x.fillStyle='#2f6a22'; x.fillRect(2,6,21,16); x.fillRect(6,1,13,8); x.fillStyle='#3b7d2b'; x.fillRect(4,8,8,6); x.fillRect(10,3,6,4);
  x.fillStyle='#d8c8a0'; x.fillRect(34,18,44,22); x.fillStyle='#a8423a'; x.fillRect(32,4,48,16); x.fillStyle='#8c3530'; x.fillRect(32,16,48,4);
  x.fillStyle='#5a3d26'; x.fillRect(50,26,10,14); x.fillStyle='#8fc8e8'; x.fillRect(38,24,8,8); x.fillRect(66,24,8,8);
  x.fillStyle='#8a8a94'; x.fillRect(82,6,12,9); x.fillStyle='#a8a8b4'; x.fillRect(84,6,6,3);
  x.fillStyle='#5a3d26'; x.fillRect(103,4,2,12); x.fillStyle='#ffd866'; x.fillRect(100,2,8,5);
  return c; }