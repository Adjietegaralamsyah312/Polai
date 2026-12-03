import {EventBus} from './EventBus.js';
import {GameLoop} from './GameLoop.js';
import {InputManager} from './InputManager.js';
import {SceneManager} from './SceneManager.js';
import {Camera} from './Camera.js';
import {AssetManager} from './AssetManager.js';
import {Renderer,VIEW_W,VIEW_H} from '../engine/Renderer.js';
import {WorldScene} from '../scenes/WorldScene.js';
export class Game {
  constructor(canvas,dom){ this.canvas=canvas; this.dom=dom; this.bus=new EventBus(); this.input=new InputManager(); this.scenes=new SceneManager(); this.camera=new Camera(VIEW_W,VIEW_H); this.assets=new AssetManager(); }
  async init(){ await this.assets.loadAll(); this.renderer=new Renderer(this.canvas,this.assets);
    this.scenes.register('world',new WorldScene(this)); this.input.attach(window,this.dom.stick,this.dom.knob);
    this._onResize=()=>this.renderer.resize(); window.addEventListener('resize',this._onResize); window.addEventListener('orientationchange',this._onResize);
    this.loop=new GameLoop({update:dt=>this.scenes.update(dt),render:a=>this.scenes.render(a)});
    document.addEventListener('visibilitychange',()=>{ if(document.hidden){this.loop.stop();this.input.releaseAll();} else this.loop.start(); });
    this.scenes.switch('world'); this.loop.start(); }
}