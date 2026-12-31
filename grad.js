// A toy graduate built from cubes. Every cube has a rank: the order in which it burns.
import*as T from'./vendor/three.module.js';
const NX=60,NY=60,NZ=36,OX=30,OZ=18,id=(x,y,z)=>((y*NZ+z+OZ)*NX+x+OX);
const hash=(x,y,z)=>{let n=Math.imul(x+91,374761393)+Math.imul(y+17,668265263)+Math.imul(z+53,1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
function noise(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=sm(x-a),v=sm(y-b),w=sm(z-c),h=(i,j,k)=>hash(a+i,b+j,c+k);
  return mix(mix(mix(h(0,0,0),h(1,0,0),u),mix(h(0,1,0),h(1,1,0),u),v),mix(mix(h(0,0,1),h(1,0,1),u),mix(h(0,1,1),h(1,1,1),u),v),w)}
export const GOWN={tech:0x3557e0,eng:0xf08a1d,biz:0x23304f,media:0xd93a7c,arts:0x8b47d6,hum:0x9c2f3f,soc:0x138a8a,sci:0x1f9e55,edu:0xe0b010,health:0x2fa8dd};
const SKIN=[0xf6c9a0,0x8a5434,0xe3a878,0xffdcc2,0x5d3823,0xc98d5e],HAIR=[0x3a2418,0x17120f,0x7a4424,0xe2b04a,0x120e0c,0xb5482a];
export function grad(i,g){const M=new Map(),skin=SKIN[i%6],hair=HAIR[i%6],style=i*7%4,gown=GOWN[g],dark=new T.Color(gown).multiplyScalar(.74).getHex(),sash=g==='edu'||g==='eng'?0xffffff:0xffcf33;
  const set=(x,y,z,c)=>M.set(id(x,y,z),[x,y,z,c]),box=(a,b,c,d,e,f,k)=>{for(let x=a;x<=b;x++)for(let y=c;y<=d;y++)for(let z=e;z<=f;z++)set(x,y,z,k)};
  const sup=(cx,cy,cz,a,b,c,n,k)=>{for(let x=Math.ceil(cx-a);x<=cx+a;x++)for(let y=Math.ceil(cy-b);y<=cy+b;y++)for(let z=Math.ceil(cz-c);z<=cz+c;z++)if(Math.abs((x-cx)/a)**n+Math.abs((y-cy)/b)**n+Math.abs((z-cz)/c)**n<=1)set(x,y,z,typeof k==='function'?k(x,y,z):k)};
  for(const s of[-1,1]){box(s*4-2,s*4+2,0,1,-3,5,0xffffff);box(s*4-2,s*4+2,2,3,-3,4,0xe23b2e);box(s*4-1,s*4+1,4,7,-2,1,0x2b2f45)}
  for(let y=7;y<=27;y++){const t=(y-7)/20,a=mix(11.4,7.4,t),c=mix(7.6,5.4,t);for(let x=-12;x<=12;x++)for(let z=-8;z<=8;z++)if(Math.abs(x/a)**3+Math.abs(z/c)**3<=1){const front=z>0&&Math.abs(x/a)**3+Math.abs((z+1)/c)**3>1,ax=Math.abs(x);set(x,y,z,front&&y>10&&ax>=3&&ax<=5?sash:front&&ax<1?dark:y<9||(y<18&&(x+20)%5===0)?dark:gown)}}
  box(-3,3,27,28,3,5,0xffffff);box(-2,2,28,30,-2,2,skin);
  sup(-11.5,19,1,3.6,7.5,3.8,2.6,(x,y)=>y<14?dark:gown);sup(-12,10.5,1.5,2.4,2.6,2.4,2.4,skin);
  for(let t=0;t<=1;t+=.05)sup(mix(8.5,15.5,t),mix(23,31,t),mix(0,2,t),3.4,3.6,3.5,2.6,t>.86?dark:gown);
  sup(17,36,2.5,2.4,2.8,2.4,2.4,skin);
  for(let x=9;x<=26;x++)for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++)if(y*y+z*z<=(x<11||x>24?9.6:7.4))set(x,40+y,3+z,x>=16&&x<=18?0xe23b2e:(x===9||x===26)&&y*y+z*z<3?0xc9b27c:0xfff3cf);
  // head
  sup(0,37,0,9.2,8.2,8.2,3.4,(x,y,z)=>{if(z<6)return skin;const e=Math.abs(Math.abs(x)-4);
    if(y>=36&&y<=40&&e<=1.6)return y<=39&&y>=37&&e<=1&&!(x===-4&&y===39)&&!(x===4+1&&y===39)?0x1c1c2b:0xffffff;
    if(y===42&&e<=2)return hair;if(y>=32&&y<=33&&Math.abs(x)<=(y===33?3:2))return y===33?0xffffff:0x8d2430;if((y===34||y===33)&&Math.abs(Math.abs(x)-7)<=1)return new T.Color(skin).lerp(new T.Color(0xff5a5a),.35).getHex();return skin});
  box(-1,1,35,36,8,9,new T.Color(skin).multiplyScalar(.93).getHex());
  sup(0,38.5,-1,10.2,8.2,8.8,3.2,(x,y,z)=>hair); // hair shell, then carve the face back
  for(const[k,v]of[...M])if(v[3]===hair&&v[1]<42&&v[2]>(style===1?1:-1)&&v[1]!==42)M.delete(k);
  sup(0,37,0,9.2,8.2,8.2,3.4,(x,y,z)=>{if(z<6||y>42)return z<6?skin:hair;const e=Math.abs(Math.abs(x)-4);
    if(y>=36&&y<=40&&e<=1.6)return y>=37&&y<=39&&e<=1?(Math.abs(x)===4&&y===39?0xffffff:0x1c1c2b):0xffffff;
    if(y===42&&e<=2)return hair;if(y>=32&&y<=33&&Math.abs(x)<=(y===33?3:2))return y===33?0xffffff:0x8d2430;if((y===34||y===33)&&Math.abs(Math.abs(x)-7)<=1)return new T.Color(skin).lerp(new T.Color(0xff5a5a),.35).getHex();return skin});
  box(-1,1,35,36,8,9,new T.Color(skin).multiplyScalar(.92).getHex());
  if(style===1){sup(-8.5,31,-2,3,9,5,2.6,hair);sup(8.5,31,-2,3,9,5,2.6,hair);sup(0,31,-7,9,9,2.6,3,hair)}
  if(style===2)sup(0,37,-9,5,5,4,2.2,hair);
  if(style===3)for(const s of[-1,1])sup(s*11,34,-2,3.4,4.4,3.4,2.2,hair);
  // cap
  sup(0,45,-.5,9.6,3.4,8.8,4,dark);box(-12,12,48,49,-13,10,gown);box(-12,12,48,48,-13,10,dark);box(-1,1,50,50,-2,0,0xffcf33);box(-11,-1,50,50,-1,-1,0xffcf33);box(-12,-12,50,50,-1,-1,0xffcf33);box(-13,-13,44,50,-1,-1,0xffcf33);box(-14,-12,39,44,-2,0,0xffb300);
  const L=[...M.values()].map(v=>{const[x,y,z]=v,head=y>28&&Math.abs(x)<11?.16:0;return{x,y,z,c:v[3],v:(26-x)/52+(1-y/52)*.16+head+(noise(x/7,y/7,z/7)-.5)*.27+(noise(x/2.6,y/2.6,z/2.6)-.5)*.035}}).sort((a,b)=>a.v-b.v);
  return L}
// little prop next to the graduate, by field
export function prop(g){const L=[],b=(a,z,c,d,e,f,k)=>{for(let x=a;x<=z;x++)for(let y=c;y<=d;y++)for(let w=e;w<=f;w++)L.push({x,y,z:w,c:typeof k==='function'?k(x,y,w):k})};
  const cone=(h,r0,r1,col,y0=0)=>{for(let y=0;y<h;y++){const r=mix(r0,r1,y/h);for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++)if(x*x+z*z<=r*r)L.push({x,y:y+y0,z,c:col(y,x,z)})}};
  if(g==='tech'){b(-8,8,0,1,-2,8,0xc9d1dc);b(-7,7,2,2,0,5,(x,y,z)=>(x+z)%2?0x6d7788:0x8f9aab);b(-8,8,2,13,-3,-2,(x,y,z)=>z===-3||Math.abs(x)===8||y<4||y>12?0xaab4c2:y%2&&x>-7&&x<-7+(y*5%9)+4?[0x5ef0a0,0xffd34d,0x6ec6ff][y%3]:0x1a2036)}
  if(g==='eng'){b(-7,7,0,1,-7,7,0x2b2f45);cone(17,5.8,1,y=>y>4&&y<8||y>10&&y<13?0xffffff:0xff6a1a,2)}
  if(g==='biz'){b(-9,9,0,11,-3,3,(x,y)=>y===6?0x4a2a16:0x8a5229);b(-3,3,14,14,0,0,0x4a2a16);b(-3,-3,12,14,0,0,0x4a2a16);b(3,3,12,14,0,0,0x4a2a16);b(-6,-4,5,7,4,4,0xffcf33);b(4,6,5,7,4,4,0xffcf33)}
  if(g==='media'){b(-9,9,1,14,-5,4,(x,y,z)=>z===4&&x>-8&&x<4&&y>2&&y<13?((x+y)%5?0x8fe3ff:0xffffff):z===4&&x>4&&(y===10||y===7)?0xffcf33:0xc94b2a);for(let i=0;i<6;i++){b(-i,-i,15+i,15+i,0,0,0x2b2f45);b(i,i,15+i,15+i,0,0,0x2b2f45)}}
  if(g==='arts'){b(-8,8,5,19,0,0,(x,y)=>noise(x/4+3,y/4,1)>.62?0xff5a4d:noise(x/4,y/4+9,4)>.6?0x3d8bff:noise(x/3+7,y/3,8)>.63?0xffcf33:0xffffff);b(-7,-6,0,20,-1,-1,0x9a6334);b(6,7,0,20,-1,-1,0x9a6334);b(-9,9,4,4,0,2,0x9a6334)}
  if(g==='hum')[0xe23b2e,0x3557e0,0xffcf33,0x1f9e55,0x8b47d6].forEach((c,i)=>b(-9+i%2*2,7+i%3,i*3,i*3+2,-5,5,(x,y,z)=>y%3===1&&(z===5||x===7+i%3)?0xfff3cf:c));
  if(g==='soc'){b(-4,4,0,1,-4,4,0x9a6334);b(0,0,2,4,0,0,0x9a6334);for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++)for(let z=-8;z<=8;z++)if(x*x+y*y+z*z<=66)L.push({x,y:y+12,z,c:noise(x/5+2,y/5+5,z/5)>.54?0x4cc26a:0x3b9cf0})}
  if(g==='sci'){cone(13,8,2.4,(y,x,z)=>y<7?(noise(x/2,y/2,z/2)>.7?0xd8ffb0:0x59d94a):0xdff4fb);cone(5,2.4,2.4,()=>0xdff4fb,13);b(-3,3,18,18,-2,2,0xffffff)}
  if(g==='edu'){b(-8,8,0,3,-6,6,(x,y,z)=>(y===1||y===2)&&z===6?0xfff3cf:0x3557e0);for(let x=-6;x<=6;x++)for(let y=-5;y<=5;y++)for(let z=-6;z<=6;z++)if(x*x+y*y*1.3+z*z<=34)L.push({x,y:y+9,z,c:x<-2&&y>1&&z>2?0xff8a7a:0xe02d2d});b(0,0,15,17,0,0,0x5a3a1d);b(1,3,16,17,0,0,0x4cc26a)}
  if(g==='health'){b(-9,9,0,12,-4,4,(x,y,z)=>z===4&&(Math.abs(x)<2&&y>1&&y<11||Math.abs(y-6)<2&&Math.abs(x)<5)?0x1f9e55:0xffffff);b(-3,3,15,15,0,0,0x2b2f45);b(-3,-3,13,15,0,0,0x2b2f45);b(3,3,13,15,0,0,0x2b2f45)}
  return L}
// one mesh out of all visible cube faces. p = burned share
const F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],Q=[[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]];
export function shade(col,v,d){ // d = distance to the fire in rank
  const j=1-hash(v.x,v.y,v.z)*.07;col.setHex(v.c).multiplyScalar(j);if(d<.012)col.setHex(hash(v.z,v.x,v.y)>.45?0xff7a14:0xffc02e);else if(d<.05)col.lerp(new T.Color(0x2a1a12),.92-(d-.012)/.038*.35);return col}
export function geo(L,p=0){const s=Math.round(p*L.length),S=new Set(),P=[],N=[],C=[],I=[],c=new T.Color();for(let i=s;i<L.length;i++)S.add(id(L[i].x,L[i].y,L[i].z));
  for(let i=s;i<L.length;i++){const v=L[i];shade(c,v,p?i/L.length-p:1);for(let f=0;f<6;f++){const n=F[f];if(S.has(id(v.x+n[0],v.y+n[1],v.z+n[2])))continue;const o=P.length/3;for(const q of Q[f]){P.push(v.x-.5+q[0],v.y+q[1],v.z-.5+q[2]);N.push(...n);C.push(c.r,c.g,c.b)}I.push(o,o+1,o+2,o,o+2,o+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
