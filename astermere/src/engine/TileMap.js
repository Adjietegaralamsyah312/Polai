import {TILE,SOLID_TILES,PROP_DEFS} from '../data/world.js';
import {validateWorld} from '../utils/validators.js';
export class TileMap {
  constructor(data){ validateWorld(data); Object.assign(this,{w:data.w,h:data.h,ground:data.ground,props:data.props,name:data.name,spawn:data.spawn});
    this.pixelW=this.w*TILE; this.pixelH=this.h*TILE; this.propSolids=this.props.map(p=>{const h=PROP_DEFS[p.type].hit; return {x:p.x+h.x,y:p.y+h.y,w:h.w,h:h.h};}); }
  tileAt(tx,ty){ if(tx<0||ty<0||tx>=this.w||ty>=this.h) return -1; return this.ground[ty*this.w+tx]; }
  isSolidTile(tx,ty){ const t=this.tileAt(tx,ty); return t===-1||SOLID_TILES.has(t); }
  /** True if the AABB overlaps any solid tile or prop hitbox. */
  collides(b){ const x0=Math.floor(b.x/TILE),x1=Math.floor((b.x+b.w-0.001)/TILE),y0=Math.floor(b.y/TILE),y1=Math.floor((b.y+b.h-0.001)/TILE);
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++) if(this.isSolidTile(tx,ty)) return true;
    for(const s of this.propSolids) if(b.x<s.x+s.w&&b.x+b.w>s.x&&b.y<s.y+s.h&&b.y+b.h>s.y) return true; return false; }
}