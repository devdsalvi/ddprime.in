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
const motion=matchMedia('(prefers-reduced-motion: no-preference) and (pointer:fine) and (min-width:900px)');
let cleanups=[], observer;
function disableMotion(){observer?.disconnect();observer=null;cleanups.forEach(fn=>fn());cleanups=[];document.querySelectorAll('.motion-ready,.tilt-ready').forEach(el=>{el.classList.remove('motion-ready','tilt-ready');el.style.removeProperty('--rx');el.style.removeProperty('--ry')});}
function activateTilt(el,hero=false){
  if(!motion.matches)return;el.classList.add(hero?'motion-ready':'tilt-ready');
  let frame=0;
  const move=e=>{if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const rect=el.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;const max=hero?9:6;el.style.setProperty('--rx',(-y*max).toFixed(2)+'deg');el.style.setProperty('--ry',(x*max).toFixed(2)+'deg');frame=0;})};
  const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')};
  el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',reset);cleanups.push(()=>{reset();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset)});
}
function initMotion(){
  disableMotion();
  if(!motion.matches||!('IntersectionObserver' in window))return;
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){const el=entry.target;if(el.classList.contains('hero-visual'))activateTilt(el,true);else if(el.classList.contains('service-card'))activateTilt(el);else el.classList.add('is-visible');observer.unobserve(el)}
  }),{threshold:.15});
  document.querySelectorAll('.hero-visual,.service-card,.reveal').forEach(el=>observer.observe(el));
}
function scheduleMotion(){if('requestIdleCallback' in window)requestIdleCallback(initMotion,{timeout:1000});else setTimeout(initMotion,250)}
scheduleMotion();motion.addEventListener('change',scheduleMotion);
