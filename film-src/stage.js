import {build,NAMES} from './scene.js';
import {MathUtils} from 'three';
const {clamp,lerp,smootherstep}=MathUtils;
const root=document.querySelector('.film'),canvas=root.querySelector('canvas'),beats=[...root.querySelectorAll('.beat')];
const still=matchMedia('(prefers-reduced-motion: reduce)');
// Shot list. p scroll, [bag, camera x from it, camera y, camera z], [look x from bag, look y], time of day, bag spacing, side bags' setback
const shots=narrow=>narrow?[
  [0,   [1,0,1.9,20.5],[0,-.35],1,1.3,-.7],[.07,[1,0,1.9,19.6],[0,-.35],1,1.3,-.7],
  [.24, [0,-.9,1.7,12.4],[0,.55],0,3.6,0],[.33,[0,.35,1.5,10.2],[0,.62],0,3.6,0],
  [.47, [1,.9,1.7,12.4],[0,.55],1,3.6,0],[.56,[1,-.35,1.5,10.2],[0,.62],1,3.6,0],
  [.70, [2,-.9,1.7,12.4],[0,.55],2,3.6,0],[.80,[2,.35,1.5,10.2],[0,.62],2,3.6,0],
  [1,   [1,0,1.9,19.4],[0,.9],2,1.3,-.7]]:[
  [0,   [1,-1.2,1.8,13.4],[-2.15,1.5],1,1.8,-.28],[.07,[1,-1.2,1.75,12.8],[-2.05,1.5],1,1.8,-.28],
  [.24, [0,-1.4,1.55,8.0],[-1.25,1.27],0,3.9,0],[.33,[0,.35,1.42,6.1],[-.98,1.27],0,3.9,0],
  [.47, [1,.9,1.55,8.0],[-1.25,1.27],1,3.9,0],[.56,[1,-.8,1.42,6.1],[-.98,1.27],1,3.9,0],
  [.70, [2,-1.4,1.55,8.0],[-1.25,1.27],2,3.9,0],[.80,[2,.35,1.42,6.1],[-.98,1.27],2,3.9,0],
  [1,   [1,0,1.9,11.6],[0,1.25],2,1.95,-.28]];
let st,list,target=0,now=0,live=false,intro=0,last=0,w=0,h=0,active=-2;
function pose(p){
  let i=0;while(i<list.length-2&&p>list[i+1][0])i++;
  const A=list[i],B=list[i+1],t=clamp((p-A[0])/(B[0]-A[0]),0,1);
  const push=i%2===0&&i<8, e=push?t:smootherstep(t,0,1);      // slow push in the holds, eased travel between bags
  const far=i%2===1&&i<7&&i>0?Math.sin(e*Math.PI)*1.5:0;        // breathe out while tracking to the next bag
  const m=n=>lerp(A[n],B[n],e),sp=m(4),x=(S,o)=>(S[1][0]-1)*sp+o;
  const open=(1-intro)*(w<h?5:4.2);
  st.cam.position.set(lerp(x(A,A[1][1]),x(B,B[1][1]),e),lerp(A[1][2],B[1][2],e)+open*.12,lerp(A[1][3],B[1][3],e)+far+open);
  st.cam.lookAt(lerp(x(A,A[2][0]),x(B,B[2][0]),e),lerp(A[2][1],B[2][1],e),0);
  st.cam.updateProjectionMatrix();st.mood(m(3));
  st.bags.forEach((b,n)=>{b.position.set((n-1)*sp,0,n===1?0:m(5));b.rotation.y=[.16,0,-.16][n]+clamp((st.cam.position.x-b.position.x)*.05,-.12,.12);st.piles[n].position.set(b.position.x,0,b.position.z)});
  st.farms.forEach(f=>{f.position.x=st.cam.position.x*.6});     // far landscape travels slower than the table
}
function beat(p){
  const n=p<.115?0:p<.175?-1:p<.375?1:p<.43?-1:p<.605?2:p<.655?-1:p<.86?3:-1;
  if(n===active)return;active=n;beats.forEach((b,i)=>b.classList.toggle('on',i===n));root.classList.toggle('open-view',n<0);
  root.dataset.mood=n===3||p>.63?'dark':n===1||(n===-1&&p<.4&&p>.115)?'light':'medium';
}
function read(){const r=root.getBoundingClientRect(),d=r.height-innerHeight;target=d>0?clamp(-r.top/d,0,1):0;beat(target);wake()}
let raf=0;const wake=()=>{if(!raf&&live)raf=requestAnimationFrame(tick)};
function tick(t){
  raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;
  if(intro<1){intro=Math.min(1,intro+dt/2.2)}
  now+= (target-now)*(1-Math.exp(-dt*6.5));                      // camera has weight: it follows the scroll, never jumps
  if(Math.abs(target-now)<.0002)now=target;
  const k=intro;intro=1-Math.pow(1-k,4);pose(now);intro=k;st.draw();
  if(now!==target||intro<1)wake();
}
function fit(){
  const b=canvas.parentElement.getBoundingClientRect();if(!b.width)return;
  if(w===b.width&&Math.abs(h-b.height)<90&&h)return;             // ignore the phone address bar
  w=b.width;h=b.height;st.size(w,h,Math.min(devicePixelRatio,w<760?1.75:2));list=shots(w<h*.95);wake();
}
async function start(){
  if(still.matches)return;
  try{
    const u={};for(const n of NAMES)for(const k of ['bag','farm'])u[k+'-'+n]=root.querySelector(`[data-tex="${k}-${n}"]`).dataset.src;
    root.classList.add('ready');
    st=await build(canvas,u);live=true;
    new IntersectionObserver(e=>{live=e[0].isIntersecting;if(live){last=performance.now();read()}}).observe(root);
    addEventListener('scroll',read,{passive:true});addEventListener('resize',()=>{fit();read()});
    fit();read();now=target;if(target>.02)intro=1;
    if(window.__pose!==undefined)window.__film={set(p){now=target=p;intro=1;beat(p);pose(p);st.draw()}};
    root.classList.add('playing');
    canvas.addEventListener('webglcontextlost',()=>root.classList.remove('ready','playing'));
    still.addEventListener('change',()=>{if(still.matches){live=false;root.classList.remove('ready','playing')}});
  }catch(e){root.classList.remove('ready','playing')}
}
start();
