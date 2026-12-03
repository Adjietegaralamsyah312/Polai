export const TILE=16;
export const T={GRASS:0,PATH:1,WATER:2,TREE_BASE:3,WALL:4,ROOF:5,SOIL:6,FLOWER:7};
export const SOLID_TILES=new Set([T.WATER]);
export const PROP_DEFS={ tree:{sx:0,sy:0,w:24,h:32,hit:{x:8,y:24,w:8,h:6}}, house:{sx:32,sy:0,w:48,h:40,hit:{x:2,y:16,w:44,h:22}}, stone:{sx:80,sy:0,w:16,h:16,hit:{x:2,y:6,w:12,h:8}}, lantern:{sx:96,sy:0,w:16,h:16,hit:{x:6,y:12,w:4,h:3}} };
/** Deterministic Elderglen starter map (Phase 1). 60x40 tiles. */
export function buildWorld(){ const W=60,H=40; const ground=new Array(W*H).fill(T.GRASS); const props=[];
  let s=12345; const rnd=()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
  const set=(x,y,t)=>{ if(x>=0&&y>=0&&x<W&&y<H) ground[y*W+x]=t; };
  for(let y=0;y<H;y++){ const rx=Math.round(42+3*Math.sin(y/4)); for(let x=rx;x<rx+3;x++) set(x,y,T.WATER); }
  for(let x=8;x<42;x++){ set(x,20,T.PATH); set(x,21,T.PATH); }
  for(let y=8;y<=21;y++){ set(14,y,T.PATH); }
  for(let x=44;x<47;x++) set(x,20,T.PATH); // ford
  for(let x=18;x<26;x++)for(let y=11;y<16;y++) set(x,y,T.SOIL);
  for(let i=0;i<60;i++){ const x=Math.floor(rnd()*W), y=Math.floor(rnd()*H); if(ground[y*W+x]===T.GRASS) set(x,y,T.FLOWER); }
  props.push({type:'house',x:11*TILE,y:4*TILE});
  props.push({type:'lantern',x:16*TILE,y:20*TILE-4});
  for(let i=0;i<90;i++){ const tx=Math.floor(rnd()*W), ty=Math.floor(rnd()*H); const px=tx*TILE, py=ty*TILE;
    const nearSpawn=Math.abs(tx-14)<6&&Math.abs(ty-18)<6, onGrass=ground[ty*W+tx]===T.GRASS||ground[ty*W+tx]===T.FLOWER, farmArea=tx>=17&&tx<27&&ty>=10&&ty<17, houseArea=tx>=9&&tx<=16&&ty>=3&&ty<=10;
    if(onGrass&&!nearSpawn&&!farmArea&&!houseArea&&tx>1&&ty>1&&tx<W-2&&ty<H-2&&ty!==20&&ty!==21) props.push({type:i%7===0?'stone':'tree',x:px,y:py}); }
  return {name:'Elderglen Village',w:W,h:H,ground,props,spawn:{x:14*TILE+8,y:19*TILE}}; }