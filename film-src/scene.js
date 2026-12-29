import {Scene,PerspectiveCamera,WebGLRenderer,Mesh,BufferGeometry,Float32BufferAttribute,MeshPhysicalMaterial,MeshStandardMaterial,MeshBasicMaterial,PlaneGeometry,InstancedMesh,SphereGeometry,Object3D,TextureLoader,SRGBColorSpace,CanvasTexture,RepeatWrapping,Color,DirectionalLight,HemisphereLight,PCFShadowMap,NeutralToneMapping,PMREMGenerator,Group,Vector3,MathUtils} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const {clamp,lerp,smoothstep}=MathUtils;
export const W=1.66,H=2.62;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// A filled stand-up pouch: flat side seals, crimped top seal, full belly, soft creases
function side(front){
  const nu=72,nv=110,pos=[],uv=[],idx=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu*2-1,v=j/nv;
    const fill=v>.9?0:Math.pow(1-v/.9,.62)*(.82+.18*smoothstep(v,0,.22));
    const round=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.5)),.62);
    let d=.43*fill*round;
    const soft=round*smoothstep(1-v,.1,.3);
    d+=soft*(.016*Math.sin(u*5.2+v*9+(front?0:2))*Math.sin(v*7+1)+.010*Math.sin(u*13-v*17)*smoothstep(Math.abs(u),.35,.9)+.012*Math.sin((u*u*9+v*24))*smoothstep(v,.5,.86));
    if(v>.935)d+=.0045*Math.sin(v*H*150);                       // crimped seal
    d+=.012*Math.exp(-Math.pow((v-.875)/.006,2));                // zip
    const pinch=1-.045*fill*Math.sin(Math.PI*clamp(v/.9,0,1));
    const y=v*H-.05*fill*(1-Math.abs(u))*(v<.05?0:0)+.035*Math.pow(Math.abs(u),3)*(1-smoothstep(v,0,.12));
    const lean=.05*Math.sin(v*2.2)*v;
    pos.push(u*W/2*pinch*(front?1:1),y,(front?1:-1)*(d+.004)+lean-.02);
    uv.push((u+1)/2,v);
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,e=c+1;front?idx.push(a,b,e,a,e,c):idx.push(a,e,b,a,c,e)}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const geoF=side(true),geoB=side(false);
function bumpTex(){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,512,512);
  for(let i=0;i<150;i++){const a=rnd()*512,b=rnd()*512,l=20+rnd()*90,t=rnd()*6.3;const g=x.createLinearGradient(a,b,a+Math.sin(t)*9,b-Math.cos(t)*9);const s=rnd()>.5?'255,255,255':'0,0,0';g.addColorStop(0,`rgba(${s},0)`);g.addColorStop(.5,`rgba(${s},.10)`);g.addColorStop(1,`rgba(${s},0)`);x.strokeStyle=g;x.lineWidth=9;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}
  return new CanvasTexture(c);
}
export function makeBag(tex,back,bump){
  const g=new Group();
  const f=new Mesh(geoF,new MeshPhysicalMaterial({map:tex,roughness:.46,clearcoat:.12,clearcoatRoughness:.34,bumpMap:bump,bumpScale:1.6,envMapIntensity:.5}));
  const b=new Mesh(geoB,new MeshPhysicalMaterial({color:back,roughness:.5,envMapIntensity:.5}));
  f.castShadow=b.castShadow=true;f.receiveShadow=true;g.add(f,b);return g;
}
function wood(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#6b3517';x.fillRect(0,0,1024,512);
  for(let i=0;i<900;i++){const y=rnd()*512,a=.03+rnd()*.10;x.strokeStyle=rnd()>.5?`rgba(30,10,2,${a})`:`rgba(214,130,66,${a*.8})`;x.lineWidth=.6+rnd()*2;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(300,y+rnd()*10-5,700,y+rnd()*10-5,1024,y+rnd()*4-2);x.stroke()}
  for(const y of [0,128,256,384]){x.fillStyle='rgba(20,6,0,.6)';x.fillRect(0,y,1024,3)}
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(5,8);t.anisotropy=8;return t;
}
function beans(n,place){
  const g=new SphereGeometry(.062,18,14),p=g.attributes.position;
  for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);X*=1.38;Z*=.98;if(Y>0){const gr=Math.exp(-Math.pow((Z+.008*Math.sin(X*40))/.011,2));Y=Y*.5-.02*gr}else Y*=.82;p.setXYZ(i,X,Y,Z)}
  g.computeVertexNormals();
  const m=new InstancedMesh(g,new MeshPhysicalMaterial({color:'#fff',roughness:.42,clearcoat:.3,clearcoatRoughness:.4,envMapIntensity:.7}),n),o=new Object3D(),c=new Color();
  for(let i=0;i<n;i++){const [x,y,z,s]=place(i);o.position.set(x,y,z);o.rotation.set(rnd()*1.1-.55+(rnd()>.55?Math.PI:0),rnd()*6.3,rnd()*.8-.4);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set('#4a2310').offsetHSL(0,0,rnd()*.05-.025))}
  m.castShadow=m.receiveShadow=true;return m;
}
const load=u=>new Promise((ok,no)=>new TextureLoader().load(u,t=>{t.colorSpace=SRGBColorSpace;t.anisotropy=8;ok(t)},undefined,no));
export const NAMES=['light','medium','dark'];
export const MOOD=[ // key light, sky fill, ground bounce, exposure
  {key:'#fff3d6',sky:'#fff0c8',gnd:'#8a8440',k:1.75,x:-2.8,e:1.0},
  {key:'#ffe6c6',sky:'#ffe0bd',gnd:'#8a5a2c',k:1.75,x:-1.6,e:1.0},
  {key:'#ffd9c2',sky:'#ffc9b4',gnd:'#5a2416',k:1.7,x:2.8,e:1.0}];
export async function build(canvas,urls,opt={}){
  const r=new WebGLRenderer({canvas,antialias:true,alpha:!!opt.cut,preserveDrawingBuffer:!!opt.keep,powerPreference:'high-performance'});
  r.toneMapping=NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;
  const s=new Scene(),cam=new PerspectiveCamera(26,1,.1,80);
  const pm=new PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.34;
  const tx=await Promise.all([...NAMES.map(n=>load(urls['bag-'+n])),...NAMES.map(n=>load(urls['farm-'+n]))]);
  const bump=bumpTex(),bags=NAMES.map((n,i)=>{const b=makeBag(tx[i],['#8a4d05','#8f3208','#64130f'][i],bump);b.position.x=(i-1)*1.92;b.position.z=i===1?.28:0;b.rotation.y=[.16,0,-.16][i];s.add(b);return b});
  const key=new DirectionalLight('#fff',3);key.position.set(-2.4,6,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.02;Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-3,near:1,far:20});s.add(key);
  const hemi=new HemisphereLight('#fff','#642',.62);s.add(hemi);
  let farms=[],piles=[];
  if(!opt.cut){
    const table=new Mesh(new PlaneGeometry(44,26),new MeshStandardMaterial({map:wood(),roughness:.62,envMapIntensity:.5}));table.rotation.x=-Math.PI/2;table.position.z=10.7;table.receiveShadow=true;s.add(table);
    const w=34,h=w*412/1254;
    farms=NAMES.map((n,i)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map:tx[3+i],transparent:true,opacity:i===1?1:0,toneMapped:false,depthWrite:false}));m.position.set(0,h/2-3.1,-13+i*.02);m.renderOrder=-10+i;s.add(m);return m});
piles=[0,1,2].map(()=>{const g=beans(80,()=>{const a=rnd()*6.3,q=Math.pow(rnd(),.6);return [Math.cos(a)*q*1.1,.034,.62+Math.abs(Math.sin(a))*q*.7,.85+rnd()*.35]});s.add(g);return g});
  }
  const look=new Vector3();
  const st={r,s,cam,bags,key,hemi,farms,piles,look,
    size(w,h,dpr){r.setPixelRatio(dpr);r.setSize(w,h,false);cam.aspect=w/h},
    mood(m){const a=clamp(Math.floor(m),0,1),t=clamp(m-a,0,1),A=MOOD[a],B=MOOD[a+1];key.color.set(A.key).lerp(new Color(B.key),t);hemi.color.set(A.sky).lerp(new Color(B.sky),t);hemi.groundColor.set(A.gnd).lerp(new Color(B.gnd),t);key.intensity=lerp(A.k,B.k,t);key.position.x=lerp(A.x,B.x,t);r.toneMappingExposure=lerp(A.e,B.e,t);
      if(farms.length){farms[0].material.opacity=1;farms[1].material.opacity=clamp(m,0,1);farms[2].material.opacity=clamp(m-1,0,1)}},
    draw(){r.render(s,cam)}};
  return st;
}
