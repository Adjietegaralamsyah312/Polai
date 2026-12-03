export function validateWorld(d){ if(!d||typeof d!=='object') throw new Error('World data missing');
  for(const k of ['w','h']) if(!Number.isInteger(d[k])||d[k]<=0) throw new Error('Invalid world '+k);
  if(!Array.isArray(d.ground)||d.ground.length!==d.w*d.h) throw new Error('Ground size mismatch');
  if(!Array.isArray(d.props)) throw new Error('Props must be array');
  if(!d.spawn||!Number.isFinite(d.spawn.x)||!Number.isFinite(d.spawn.y)) throw new Error('Invalid spawn'); return true; }