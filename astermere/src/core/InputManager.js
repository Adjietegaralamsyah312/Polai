/** Centralised input. Logical actions: up/down/left/right/interact/tool/inventory/journal/map/pause. */
const KEYS={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyE:'interact',KeyI:'inventory',KeyJ:'journal',KeyM:'map',Escape:'pause',Space:'tool'};
export class InputManager {
  constructor(){ this.down=new Set(); this.pressed=new Set(); this.stick={x:0,y:0}; this.keyMap={...KEYS}; this.cleanups=[]; }
  setAction(a,on){ if(on){ if(!this.down.has(a)) this.pressed.add(a); this.down.add(a);} else this.down.delete(a); }
  onKey(code,isDown){ const a=this.keyMap[code]; if(!a) return false; this.setAction(a,isDown); return true; }
  isDown(a){ return this.down.has(a); }
  wasPressed(a){ return this.pressed.has(a); }
  /** Normalised movement vector; keyboard and joystick are merged, diagonal is normalised. */
  getAxis(){ let x=(this.isDown('right')?1:0)-(this.isDown('left')?1:0), y=(this.isDown('down')?1:0)-(this.isDown('up')?1:0);
    x+=this.stick.x; y+=this.stick.y; const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;} return {x,y}; }
  endFrame(){ this.pressed.clear(); }
  releaseAll(){ this.down.clear(); this.pressed.clear(); this.stick.x=this.stick.y=0; }
  attach(win=window,stickEl=null,knobEl=null){
    const add=(t,e,f,o)=>{ t.addEventListener(e,f,o); this.cleanups.push(()=>t.removeEventListener(e,f,o)); };
    add(win,'keydown',e=>{ if(this.onKey(e.code,true)) e.preventDefault(); });
    add(win,'keyup',e=>{ if(this.onKey(e.code,false)) e.preventDefault(); });
    add(win,'blur',()=>this.releaseAll());
    if(stickEl){ let id=null; const R=60;
      const move=e=>{ const r=stickEl.getBoundingClientRect(); let dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2); const l=Math.hypot(dx,dy); if(l>R){dx=dx/l*R;dy=dy/l*R;}
        const n=Math.hypot(dx,dy)/R; this.stick.x=n<0.2?0:dx/R; this.stick.y=n<0.2?0:dy/R; if(knobEl) knobEl.style.transform=`translate(${dx}px,${dy}px)`; };
      const end=e=>{ if(e.pointerId!==id) return; id=null; this.stick.x=this.stick.y=0; if(knobEl) knobEl.style.transform=''; };
      add(stickEl,'pointerdown',e=>{ if(id!==null) return; id=e.pointerId; stickEl.setPointerCapture?.(id); move(e); });
      add(stickEl,'pointermove',e=>{ if(e.pointerId===id) move(e); });
      add(stickEl,'pointerup',end); add(stickEl,'pointercancel',end); }
  }
  detach(){ this.cleanups.forEach(f=>f()); this.cleanups=[]; this.releaseAll(); }
}