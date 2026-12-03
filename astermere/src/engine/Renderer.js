import {TILE,PROP_DEFS} from '../data/world.js';
export const VIEW_W=320, VIEW_H=180;
export class Renderer {
  constructor(canvas,assets){ this.canvas=canvas; this.ctx=canvas.getContext('2d',{alpha:false}); this.assets=assets; this.drawList=[]; this.resize(); }
  /** Integer scaling keeps pixels crisp; fills as much of the window as possible. */
  resize(w=window.innerWidth,h=window.innerHeight){ const s=Math.max(1,Math.floor(Math.min(w/VIEW_W,h/VIEW_H))); this.scale=s; this.canvas.style.width=VIEW_W*s+'px'; this.canvas.style.height=VIEW_H*s+'px'; this.ctx.imageSmoothingEnabled=false; }
  render(map,player,camera,time=0){ const c=this.ctx; c.fillStyle='#000'; c.fillRect(0,0,VIEW_W,VIEW_H);
    const ts=this.assets.get('tileset'), props=this.assets.get('props'), pl=this.assets.get('player');
    const x0=Math.max(0,Math.floor(camera.x/TILE)), x1=Math.min(map.w-1,Math.floor((camera.x+VIEW_W)/TILE)), y0=Math.max(0,Math.floor(camera.y/TILE)), y1=Math.min(map.h-1,Math.floor((camera.y+VIEW_H)/TILE));
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){ let t=map.ground[ty*map.w+tx]; const ox=tx*TILE-camera.x, oy=ty*TILE-camera.y;
      c.drawImage(ts,t*TILE,0,TILE,TILE,ox,oy,TILE,TILE);
      if(t===2){ const w=Math.floor((time*2+tx+ty)%4); c.fillStyle='rgba(255,255,255,.25)'; c.fillRect(ox+w*4,oy+((tx*3+ty)%3)*5+2,4,1); } }
    const list=this.drawList; list.length=0;
    for(const p of map.props){ const d=PROP_DEFS[p.type]; if(camera.isVisible(p.x,p.y,d.w,d.h)) list.push({y:p.y+d.h,p,d}); }
    list.push({y:player.y,player:true}); list.sort((a,b)=>a.y-b.y);
    for(const e of list){ if(e.player){ const f=player.frame; c.drawImage(pl,f.col*16,f.row*24,16,24,Math.round(player.x-8-camera.x),Math.round(player.y-22-camera.y),16,24); }
      else c.drawImage(props,e.d.sx,e.d.sy,e.d.w,e.d.h,Math.round(e.p.x-camera.x),Math.round(e.p.y-camera.y),e.d.w,e.d.h); }
  }
}