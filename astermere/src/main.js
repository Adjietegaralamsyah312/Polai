import {Game} from './core/Game.js';
const err=document.getElementById('error');
function show(m){ err.hidden=false; err.textContent='Error: '+m; }
window.addEventListener('error',e=>show(e.message)); window.addEventListener('unhandledrejection',e=>show(String(e.reason)));
const touch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
const tEl=document.getElementById('touch'); tEl.hidden=!touch;
new Game(document.getElementById('game'),{stick:touch?document.getElementById('stick'):null,knob:document.getElementById('knob')}).init().catch(e=>show(e.message));