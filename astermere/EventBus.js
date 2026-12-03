export class EventBus {
  constructor(){ this.h=new Map(); }
  on(e,fn){ if(!this.h.has(e)) this.h.set(e,new Set()); this.h.get(e).add(fn); return ()=>this.off(e,fn); }
  off(e,fn){ this.h.get(e)?.delete(fn); }
  emit(e,p){ for(const fn of [...(this.h.get(e)||[])]){ try{ fn(p); }catch(err){ console.error('EventBus handler error',e,err);} } }
}