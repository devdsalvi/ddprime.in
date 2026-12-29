'use strict';
document.documentElement.classList.add('js');
const nav=document.querySelector('.site-nav'), toggle=document.querySelector('.menu-toggle');
function setMenu(open){if(!nav||!toggle)return;nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');}
if(toggle&&nav){toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){setMenu(false);toggle.focus()}});matchMedia('(min-width:900px)').addEventListener('change',()=>setMenu(false));}
document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
const form=document.querySelector('#enquiry-form'), service=document.querySelector('#service');
if(form&&service){
  form.querySelector('button[type="submit"]').disabled=false;
  const fromLink=new URLSearchParams(location.search).get('service');
  if(fromLink&&Array.from(service.options).some(o=>o.value===fromLink))service.value=fromLink;
  document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{if(Array.from(service.options).some(o=>o.value===a.dataset.service))service.value=a.dataset.service;}));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const name=String(data.get('name')||'').trim();
    const phone=String(data.get('phone')||'').trim();
    const details=String(data.get('message')||'').trim();
    const status=document.querySelector('#form-status');
    if(!name){document.querySelector('#full-name').focus();status.textContent='Please enter your name.';return;}
    const digits=phone.replace(/\D/g,'');
    if(phone&&(!/^[+()\d\s.\-]+$/.test(phone)||digits.length<10||digits.length>15)){document.querySelector('#mobile').focus();status.textContent='Please enter a valid phone number, including country code if needed.';return;}
    const message=['Hi DD PRIME, I would like to discuss a service.','Name: '+name,'Service: '+data.get('service'),phone?'Phone: '+phone:'',details?'Requirement: '+details:''].filter(Boolean).join('\n');
    status.textContent='WhatsApp will open with your draft. Review it and press Send there.';
    location.assign('https://wa.me/917597616454?text='+encodeURIComponent(message));
  });
}
// Motion is progressive enhancement: content is always visible, including with JS disabled.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const hoverMotion=matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');
let tiltObserver=null,revealObserver=null,cleanups=[],scheduled=false;
function stopMotion(){
  tiltObserver?.disconnect();revealObserver?.disconnect();tiltObserver=null;revealObserver=null;
  cleanups.forEach(cleanup=>cleanup());cleanups=[];
}
function activateTilt(el,hero=false){
  if(reduced.matches||!hoverMotion.matches)return;
  const kind=hero?'motion-ready':'tilt-ready';
  el.classList.add(kind);
  let rect=null,frame=0,last=0;
  const target=[0,0,0],current=[0,0,0];
  const clamp=n=>Math.max(-.5,Math.min(.5,n));
  function tick(now){
    // Time-based damping keeps the feel consistent across 60/120Hz displays.
    const dt=last?Math.min(32,Math.max(1,now-last)):16;last=now;
    const blend=1-Math.exp(-dt/40);
    let settled=true;
    for(let i=0;i<3;i++){
      current[i]+=(target[i]-current[i])*blend;
      if(Math.abs(target[i]-current[i])<.035)current[i]=target[i];
      else settled=false;
    }
    el.style.setProperty('--rx',current[0].toFixed(2)+'deg');
    el.style.setProperty('--ry',current[1].toFixed(2)+'deg');
    el.style.setProperty('--lift',current[2].toFixed(2)+'px');
    if(settled){frame=0;last=0;}else frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame){last=0;frame=requestAnimationFrame(tick)}}
  function enter(e){
    if(e.pointerType==='touch')return;
    // Cache the un-tilted element rect; do not re-read layout in pointermove.
    rect=el.getBoundingClientRect();
    target[2]=hero?0:-3;start();
  }
  function move(e){
    if(e.pointerType==='touch'||!rect||!rect.width||!rect.height)return;
    const x=clamp((e.clientX-rect.left)/rect.width-.5);
    const y=clamp((e.clientY-rect.top)/rect.height-.5);
    const max=hero?8:6;
    target[0]=-y*max;target[1]=x*max;start();
  }
  function leave(){rect=null;target.fill(0);start();}
  el.addEventListener('pointerenter',enter,{passive:true});
  el.addEventListener('pointermove',move,{passive:true});
  el.addEventListener('pointerleave',leave,{passive:true});
  el.addEventListener('pointercancel',leave,{passive:true});
  cleanups.push(()=>{
    if(frame)cancelAnimationFrame(frame);
    el.removeEventListener('pointerenter',enter);el.removeEventListener('pointermove',move);
    el.removeEventListener('pointerleave',leave);el.removeEventListener('pointercancel',leave);
    el.classList.remove(kind);
    for(const prop of ['--rx','--ry','--lift'])el.style.removeProperty(prop);
  });
}
function initMotion(){
  scheduled=false;stopMotion();
  if(reduced.matches||!('IntersectionObserver' in window))return;
  // Short, non-blocking section reveals work on touchscreens, with no hidden initial content.
  revealObserver=new IntersectionObserver((entries,observer)=>{
    if(reduced.matches)return;
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('motion-visible');
      observer.unobserve(entry.target);
    }
  },{threshold:.12});
  document.querySelectorAll('.reveal,.service-card,.portfolio-card,.detail-card').forEach(el=>{
    if(!el.classList.contains('motion-visible'))revealObserver.observe(el);
  });
  if(!hoverMotion.matches)return;
  tiltObserver=new IntersectionObserver((entries,observer)=>{
    if(reduced.matches||!hoverMotion.matches)return;
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      activateTilt(entry.target,entry.target.classList.contains('hero-visual'));
      observer.unobserve(entry.target);
    }
  },{threshold:.15});
  document.querySelectorAll('.hero-visual,.service-card').forEach(el=>tiltObserver.observe(el));
}
function scheduleMotion(){
  if(scheduled)return;
  scheduled=true;
  if('requestIdleCallback' in window)window.requestIdleCallback(initMotion,{timeout:220});
  else setTimeout(initMotion,0);
}
scheduleMotion();
reduced.addEventListener('change',scheduleMotion);
hoverMotion.addEventListener('change',scheduleMotion);
