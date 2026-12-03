import {TileMap} from '../engine/TileMap.js';
import {Player} from '../entities/Player.js';
import {buildWorld} from '../data/world.js';
import {VIEW_W,VIEW_H} from '../engine/Renderer.js';
export class WorldScene {
  constructor({input,camera,renderer,bus}){ Object.assign(this,{input,camera,renderer,bus}); this.time=0; }
  enter(){ this.map=new TileMap(buildWorld()); this.player=new Player(this.map.spawn.x,this.map.spawn.y); this.camera.setBounds(this.map.pixelW,this.map.pixelH); this.camera.follow(this.player.x,this.player.y); this.bus.emit('scene:enter',this.map.name); }
  exit(){ this.input.releaseAll(); }
  update(dt){ this.time+=dt; this.player.update(dt,this.input.getAxis(),this.map); this.camera.follow(this.player.x,this.player.y); this.input.endFrame(); }
  render(){ this.renderer.render(this.map,this.player,this.camera,this.time); }
}