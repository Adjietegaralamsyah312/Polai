/** Fixed-step update with variable render. step() is exposed so it can be tested without rAF. */
export class GameLoop {
  constructor({update,render,step=1/60,maxFrame=0.25}){ Object.assign(this,{update,render,step,maxFrame}); this.acc=0; this.last=null; this.raf=0; this.running=false; this._tick=this._tick.bind(this); }
  advance(dt){ dt=Math.min(Math.max(dt,0),this.maxFrame); this.acc+=dt; let n=0; while(this.acc>=this.step){ this.update(this.step); this.acc-=this.step; n++; } this.render(this.acc/this.step); return n; }
  _tick(t){ if(!this.running) return; const s=t/1000; if(this.last!==null) this.advance(s-this.last); this.last=s; this.raf=requestAnimationFrame(this._tick); }
  start(){ if(this.running) return; this.running=true; this.last=null; this.raf=requestAnimationFrame(this._tick); }
  stop(){ this.running=false; cancelAnimationFrame(this.raf); }
}