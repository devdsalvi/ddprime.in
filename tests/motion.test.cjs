// Verify motion scheduling using a controlled clock and mock media/layout; no real messages are sent.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../assets/redesign.js'),'utf8');
function run({reduced=false,desktop=false}={}){
  const nodes=[],observers=[],timers=[],frames=new Map();let frameId=0,now=16,rectReads=0;
  class Element {
    constructor(classes) {
      this.classes=new Set(classes);this.listeners={};this.props={};
      this.classList={add:(...names)=>names.forEach(n=>this.classes.add(n)),remove:(...names)=>names.forEach(n=>this.classes.delete(n)),contains:n=>this.classes.has(n)};
      this.style={setProperty:(n,v)=>this.props[n]=v,removeProperty:n=>delete this.props[n]};
      nodes.push(this);
    }
    getBoundingClientRect(){rectReads++;return {left:0,top:0,width:200,height:200}}
    addEventListener(n,fn){this.listeners[n]=fn}
    removeEventListener(n){delete this.listeners[n]}
    fire(n,extra={}){this.listeners[n]?.({pointerType:'mouse',...extra})}
  }
  const hero=new Element(['hero-visual']),card=new Element(['service-card']),reveal=new Element(['reveal']);
  const media={reduce:{matches:reduced,addEventListener(){}},hover:{matches:desktop,addEventListener(){}}};
  const document={
    documentElement:{classList:{add(){}}},querySelector:()=>null,
    querySelectorAll:selector=>selector.startsWith('.hero-visual')?[hero,card]:selector.startsWith('.reveal')?[card,reveal]:[]
  };
  class Observer{
    constructor(cb){this.cb=cb;this.targets=new Set();observers.push(this)}
    observe(el){this.targets.add(el)}
    unobserve(el){this.targets.delete(el)}
    disconnect(){this.targets.clear()}
    enter(){this.cb([...this.targets].map(target=>({target,isIntersecting:true})),this)}
  }
  const ctx={document,matchMedia:q=>q.includes('prefers-reduced-motion')?media.reduce:media.hover,window:{IntersectionObserver:Observer},IntersectionObserver:Observer,setTimeout:f=>timers.push(f),requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId;},cancelAnimationFrame:id=>frames.delete(id),Math};
  vm.runInNewContext(source,ctx);timers.shift()();
  const flush=()=>{let count=0;while(frames.size&&count++<100){const batch=[...frames.values()];frames.clear();now+=16;batch.forEach(f=>f(now))}assert.equal(frames.size,0,'frame loop should settle');};
  return {hero,card,reveal,observers,flush,rectReads:()=>rectReads};
}
let q=run({reduced:true,desktop:true});assert.equal(q.observers.length,0);
q=run();assert.equal(q.observers.length,1);q.observers[0].enter();assert(q.card.classes.has('motion-visible'));assert(q.reveal.classes.has('motion-visible'));assert(!q.card.classes.has('tilt-ready'));
q=run({desktop:true});assert.equal(q.observers.length,2);q.observers.forEach(o=>o.enter());assert(q.hero.classes.has('motion-ready'));assert(q.card.classes.has('tilt-ready'));
q.card.fire('pointerenter');q.card.fire('pointermove',{clientX:200,clientY:0});q.card.fire('pointermove',{clientX:180,clientY:0});q.flush();assert.equal(q.rectReads(),1);assert.equal(q.card.props['--ry'],'2.40deg');assert.equal(q.card.props['--lift'],'-3.00px');
q.card.fire('pointerleave');q.flush();assert.equal(q.card.props['--ry'],'0.00deg');assert.equal(q.card.props['--lift'],'0.00px');
console.log('PASS: reduced motion, mobile reveals, desktop tilt, one layout read per hover, animation settles and resets.');
