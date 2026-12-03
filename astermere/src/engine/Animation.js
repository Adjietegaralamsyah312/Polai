export class Animation {
  constructor(frames,fps){ this.frames=frames; this.fps=fps; this.t=0; this.index=0; }
  update(dt){ this.t+=dt; const f=Math.floor(this.t*this.fps); this.index=f%this.frames; }
  reset(){ this.t=0; this.index=0; }
}