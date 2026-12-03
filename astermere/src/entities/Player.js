import {Animation} from '../engine/Animation.js';
import {moveAndCollide} from '../engine/Collision.js';
const DIR_ROW={down:0,left:1,right:2,up:3};
export class Player {
  constructor(x,y){ this.x=x; this.y=y; this.speed=70; this.dir='down'; this.moving=false; this.anim=new Animation(4,8); this.box={x:0,y:0,w:10,h:6}; this.syncBox(); }
  syncBox(){ this.box.x=this.x-this.box.w/2; this.box.y=this.y-this.box.h; }
  setPosition(x,y){ this.x=x; this.y=y; this.syncBox(); }
  update(dt,axis,map){ const dx=axis.x*this.speed*dt, dy=axis.y*this.speed*dt; this.moving=(dx!==0||dy!==0);
    if(this.moving){ if(Math.abs(axis.x)>Math.abs(axis.y)) this.dir=axis.x>0?'right':'left'; else this.dir=axis.y>0?'down':'up'; this.anim.update(dt); }
    else this.anim.reset();
    this.syncBox(); moveAndCollide(this.box,dx,dy,map); this.x=this.box.x+this.box.w/2; this.y=this.box.y+this.box.h; }
  get frame(){ return {row:DIR_ROW[this.dir],col:this.moving?this.anim.index:0}; }
}