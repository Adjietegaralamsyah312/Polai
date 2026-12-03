import {makeTileset,makePlayerSheet,makePropSprites} from '../engine/SpriteFactory.js';
/** Central asset cache. Procedural placeholders; replace by loading PNGs via loadImage() with same keys. */
export class AssetManager {
  constructor(){ this.cache=new Map(); }
  get(k){ const v=this.cache.get(k); if(!v) throw new Error('Missing asset: '+k); return v; }
  loadImage(key,url){ return new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>{this.cache.set(key,i);res(i);}; i.onerror=()=>rej(new Error('Failed to load '+url)); i.src=url; }); }
  async loadAll(){ this.cache.set('tileset',makeTileset()); this.cache.set('player',makePlayerSheet()); this.cache.set('props',makePropSprites()); }
}