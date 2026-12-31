import*as T from'./vendor/three.module.js';import{grad,prop,geo,shade}from'./grad.js';
const mat=()=>new T.MeshLambertMaterial({vertexColors:true});
function lights(s,r){s.add(new T.HemisphereLight(0xffffff,0xb9d48f,2.1));const d=new T.DirectionalLight(0xfff1d6,2.3);d.position.set(-45,120,60);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:900});d.shadow.normalBias=.6;s.add(d);const g=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({color:0x1d4a12,opacity:.3}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;s.add(g);return d}
function cam(dir){const c=new T.OrthographicCamera(-1,1,1,-1,1,3000);c.position.copy(dir).multiplyScalar(900);c.lookAt(0,0,0);return c}
const HERO=new T.Vector3(.42,.42,1).normalize(),IGNORE=new T.Vector3(.5,.5,1).normalize();
// put world point (0,0,0) at pixel cx,cy with s pixels per cube
function frame(c,w,h,cx,cy,s){c.left=-cx/s;c.right=(w-cx)/s;c.top=cy/s;c.bottom=-(h-cy)/s;c.updateProjectionMatrix()}
export const list=(i,g)=>(cache[i]||=grad(i,g));const cache={};
export function makeStage(cv,still){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const crowd=new T.Scene(),hero=new T.Scene(),cc=cam(IGNORE),hc=cam(HERO);lights(crowd,420);lights(hero,95);
  let mode='crowd',W=1,H=1,on=true,inst=[],emit=[];
  // fire made of cubes
  function fire(scene,max,size){const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),max),P=[],o=new T.Object3D(),c=new T.Color();m.frustumCulled=false;m.count=0;m.setColorAt(0,c);scene.add(m);
    return{add(x,y,z){if(P.length<max)P.push({x,y,z,l:0,d:.45+Math.random()*.5,v:12+Math.random()*16,s:size*(.7+Math.random()*.9),k:Math.random()*6})},
      step(dt,t){for(let i=P.length;i--;)if((P[i].l+=dt/P[i].d)>=1)P.splice(i,1);P.forEach((p,i)=>{p.y+=p.v*dt;o.position.set(p.x+Math.sin(t*7+p.k)*.9,p.y,p.z);o.scale.setScalar(p.s*(1-p.l)*(p.l<.15?p.l/.15:1)+.001);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHex(p.l<.25?0xfff0a0:p.l<.55?0xffb81f:p.l<.8?0xff6a14:0xd9330f))});m.count=P.length;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true},clear(){P.length=0;m.count=0}}}
  const cf=fire(crowd,700,2.1),hf=fire(hero,420,2.2);
  // crowd
  const LOOK=[['tech',0],['health',1],['hum',2],['edu',3],['arts',4],['sci',5],['media',7],['eng',8],['soc',6],['tech',0,.42],['media',1,.3],['biz',9,.4]];
  const geos=LOOK.map(l=>{const L=grad(l[1],l[0]);return{g:geo(L,l[2]||0),L,p:l[2]||0}}),v=new T.Vector3();
  let folk=[],acts=[],S0=1,now=0;
  function layout(hole,s){for(const a of acts)drop(a);acts=[];folk=[];S0=s;for(const m of inst){crowd.remove(m);m.dispose()}inst=[];emit=[];const by=LOOK.map(()=>[]);frame(cc,W,H,W/2,H/2,s);cc.updateMatrixWorld();const st=47;
    for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){v.set(i*st+(j&1)*st/2,0,j*st*1.5).project(cc);const x=(v.x+1)/2*W,y=(1-v.y)/2*H,top=y-50*s,hw=17*s;if(x<-hw||x>W+hw||top>H||y<-10)continue;if(x+hw>hole.l&&x-hw<hole.r&&y+8*s>hole.t&&top<hole.b)continue;
      const r=Math.abs(Math.sin(i*12.9898+j*78.233)*43758.5453)%1,k=Math.min(r<.2?9+Math.floor(r*15):Math.floor((r-.2)/.8*9),LOOK.length-1),q={x:i*st+(j&1)*st/2,z:j*st*1.5,f:r*20,r:(r*7%1-.5)*.5,k,sx:x,sy:y};by[k].push(q);folk.push(q)}
    by.forEach((a,k)=>{if(!a.length)return;const m=new T.InstancedMesh(geos[k].g,mat(),a.length);m.castShadow=true;m.frustumCulled=false;m.userData={a,k};crowd.add(m);inst.push(m);if(geos[k].p)a.forEach(q=>emit.push([q,geos[k]]))});R.shadowMap.needsUpdate=true}
  // a graduate touched by the cursor turns into loose cubes, burns to nothing, then a new one pops up
  const box=new T.BoxGeometry(1,1,1),lam=new T.MeshLambertMaterial();
  function drop(a){crowd.remove(a.m);a.m.dispose();a.q.act=null;a.q.pop=now}
  function wake(q){if(still)return;if(q.act){q.act.on=true;return}const G=geos[q.k],L=G.L,n=L.length,m=new T.InstancedMesh(box,lam,n),k=Math.round(G.p*n);m.frustumCulled=false;
    L.forEach((c,i)=>{o.position.set(c.x,c.y+.5,c.z);o.rotation.set(0,0,0);o.scale.setScalar(i<k?0:1);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,shade(col,c,G.p?i/n-G.p:1))});
    m.position.set(q.x,0,q.z);m.rotation.y=q.r;crowd.add(m);const a={q,m,L,n,k,lo:k,from:G.p,t0:null,end:0,on:true,thin:true,born:new Float32Array(n)};q.act=a;acts.push(a);if(acts.length>(W<700?4:8))drop(acts.shift())}
  function sleep(q){if(q.act)q.act.on=false}
  function stepActs(t,dt){now=t;acts=acts.filter(a=>{const q=a.q;a.t0??=t;const u=Math.max(0,Math.min(1,(t-a.t0-.1)/1.5)),K=eat(a,a.from+(1-a.from)*u,t);
      a.m.position.y=Math.max(0,Math.sin(Math.min(1,(t-a.t0)/.32)*Math.PI))*9;a.m.position.x=q.x+Math.sin(t*40)*.7;
      if(u<1){const s=Math.sin(q.r),c=Math.cos(q.r),rate=95*dt;for(let i=0;i<rate;i++){if(Math.random()>rate-i)break;const b=a.L[Math.min(a.n-1,K+Math.floor(Math.random()*a.n*.02))];cf.add(q.x+b.x*c+b.z*s,b.y+1+a.m.position.y,q.z-b.x*s+b.z*c)}}
      else{a.end||=t;if(!a.on&&t-a.end>1.4){drop(a);return false}}return true})}
  // hero
  let H0=null;
  function setHero(i,g,p){if(H0){hero.remove(H0.m,H0.pr);H0.m.dispose();H0.pr.geometry.dispose()}hf.clear();const L=list(i,g),n=L.length,m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),n),o=new T.Object3D(),c=new T.Color();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
    L.forEach((q,k)=>{o.position.set(q.x,q.y+.5,q.z);o.updateMatrix();m.setMatrixAt(k,o.matrix);m.setColorAt(k,shade(c,q,1))});const pr=new T.Mesh(geo(prop(g)),mat());pr.position.set(-29,0,6);pr.rotation.y=.35;pr.castShadow=pr.receiveShadow=true;hero.add(m,pr);H0={m,pr,L,n,goal:p,t0:null,k:0,lo:0,tint:0,born:new Float32Array(n),done:false}}
  let cbs={};const o=new T.Object3D(),col=new T.Color();
  // burn cubes of h up to share p: fresh ones fly off, the edge glows
  function eat(h,p,t){const K=Math.round(p*h.n);
    for(let i=h.k;i<K;i++)h.born[i]=still?-9:t;h.k=K;
    for(let i=h.lo;i<K;i++){const a=(t-h.born[i])/1.15,q=h.L[i];if(a>=1||h.thin&&i%5>1){o.scale.setScalar(0);if(i===h.lo)h.lo++}else{const r=(i*.618)%1;o.scale.setScalar((1-a)*.95);o.position.set(q.x+a*(10+r*20),q.y+a*(4+r*26)+Math.sin(a*6+r*9)*1.4,q.z+(r-.5)*22*a);o.rotation.set(a*r*5,a*4*r,0)}o.updateMatrix();h.m.setMatrixAt(i,o.matrix);h.m.setColorAt(i,col.setHex(a<.3?0xffc02e:a<.6?0xff6a14:0x3b2a22))}
    const end=Math.min(h.n,Math.round((p+.05)*h.n));if(p>0)for(let i=K;i<end;i++)h.m.setColorAt(i,shade(col,h.L[i],i/h.n-p));
    h.m.instanceMatrix.needsUpdate=true;h.m.instanceColor.needsUpdate=true;return K}
  function stepHero(t,dt){const h=H0;if(!h)return;if(h.t0===null)h.t0=t+.55;const D=1.3+h.goal*4.2,u=still?1:Math.max(0,Math.min(1,(t-h.t0)/D)),e=u<.5?2*u*u:1-2*(1-u)*(1-u),p=h.goal*e,K=eat(h,p,t);
    if(p>0&&!still){const rate=(u<1?150:34)*dt;for(let i=0;i<rate||Math.random()<rate%1&&i<rate+1;i++){const q=h.L[Math.min(h.n-1,K+Math.floor(Math.random()*h.n*.018))];hf.add(q.x,q.y+1,q.z)}}
    const panic=u>0&&u<1&&!still;h.m.position.x=panic?Math.sin(t*38)*.28:0;h.m.rotation.y=still?0:Math.sin(t*1.3)*.035;h.m.position.y=still?0:Math.max(0,Math.sin(t*2.4))*.0;
    hf.step(dt,t);cbs.count?.(p);if(u>=1&&!h.done){h.done=true;cbs.end?.()}}
  function stepCrowd(t,dt){for(const m of inst){m.userData.a.forEach((q,i)=>{const w=still?0:Math.max(0,Math.sin(t*2.6+q.f*3))**6*(geos[m.userData.k].p?0:5);o.position.set(q.x,w,q.z);o.rotation.set(0,q.r,0);const d=q.pop?(t-q.pop)/.35:1;if(d>=1)q.pop=0;o.scale.setScalar(q.act?0:d<1&&!still?.6+.4*d+Math.sin(d*Math.PI)*.18:1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true}
    if(!still)for(const[q,G]of emit)if(!q.act&&Math.random()<dt*17){const c=G.L[Math.floor((G.p+Math.random()*.02)*G.L.length)],s=Math.sin(q.r),k=Math.cos(q.r);cf.add(q.x+c.x*k+c.z*s,c.y+1,q.z-c.x*s+c.z*k)}stepActs(t,dt);cf.step(dt,t)}
  let last=0,ratio=0,full=0,slow=0,seenF=0,was=0,off=false;
  // slow device: draw a little less sharp. If that does not make it faster, go back to sharp and stop trying
  function sharp(r){ratio=r;R.setPixelRatio(r);R.setSize(W,H,false);R.shadowMap.needsUpdate=true}
  function pace(d){if(off||d<=0||d>.1)return;slow+=d;if(++seenF<45)return;const a=slow/seenF;slow=seenF=0;
    if(was&&a>was*.92){off=true;return sharp(full)}if(a>1/45&&ratio>1.25){was=a;full||=ratio;sharp(Math.max(1.25,ratio-.35))}else was=0}
  function draw(ms){if(!on)return;const t=ms/1000,dt=Math.min(.05,t-last||.016);pace(t-last);last=t;if(mode==='crowd'){R.shadowMap.autoUpdate=false;stepCrowd(t,dt);R.render(crowd,cc)}else{R.shadowMap.autoUpdate=true;stepHero(t,dt);R.render(hero,hc)}}
  R.setAnimationLoop(draw);new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(cv);
  return{size(w,h){W=w;H=h;ratio=Math.min(devicePixelRatio,w<700?2:1.75,ratio||9);R.setPixelRatio(ratio);R.setSize(w,h,false)},
    crowd(hole,s){mode='crowd';layout(hole,s)},
    // who stands at pixel x,y (the front one wins)
    pick(x,y){if(mode!=='crowd')return null;let b=null;for(const q of folk)if(Math.abs(x-q.sx)<14*S0&&y<q.sy+4*S0&&y>q.sy-56*S0&&(!b||q.sy>b.sy))b=q;return b},wake,sleep,
    hero(i,g,p,cb){mode='hero';cbs=cb;setHero(i,g,p)},place(cx,cy,s){frame(hc,W,H,cx,cy,s)},draw}}
// still pictures for the wall and the saved card
let S;export function shot(size,i,g,p){if(!S){const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;const s=new T.Scene();lights(s,95).position.set(-10,140,45);S={R,s,c:cam(HERO)}}
  const{R,s,c}=S,G=geo(list(i,g),p),m=new T.Mesh(G,mat());m.castShadow=m.receiveShadow=true;s.add(m);R.setPixelRatio(1);R.setSize(size,size,false);frame(c,size,size,size*.45,size*.93,size/58);R.render(s,c);s.remove(m);G.dispose();return R.domElement}
