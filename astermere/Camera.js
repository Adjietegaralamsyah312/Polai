/** Camera in world pixels; clamps to world bounds and rounds for pixel-perfect output. */
export class Camera {
  constructor(vw,vh){ this.vw=vw; this.vh=vh; this.x=0; this.y=0; this.bounds={w:vw,h:vh}; }
  setBounds(w,h){ this.bounds={w,h}; }
  follow(tx,ty){ const mx=Math.max(0,this.bounds.w-this.vw), my=Math.max(0,this.bounds.h-this.vh);
    this.x=Math.round(Math.min(Math.max(tx-this.vw/2,0),mx)); this.y=Math.round(Math.min(Math.max(ty-this.vh/2,0),my)); }
  isVisible(x,y,w,h){ return x+w>this.x && x<this.x+this.vw && y+h>this.y && y<this.y+this.vh; }
}