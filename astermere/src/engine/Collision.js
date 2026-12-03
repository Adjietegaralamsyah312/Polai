/** Axis-separated, sub-stepped AABB movement (max 4px per step, so thin obstacles cannot be tunnelled). Slides along walls. */
export function moveAndCollide(box,dx,dy,map){ moveAxis(box,dx,'x',map); moveAxis(box,dy,'y',map); return box; }
function moveAxis(box,d,axis,map){ if(!d) return; const n=Math.ceil(Math.abs(d)/4), s=d/n;
  for(let i=0;i<n;i++){ box[axis]+=s; if(map.collides(box)){ box[axis]-=s; const m=Math.ceil(Math.abs(s)); const f=s/m; for(let j=0;j<m;j++){ box[axis]+=f; if(map.collides(box)){ box[axis]-=f; break; } } return; } } }
