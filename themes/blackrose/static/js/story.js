{
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI=Math.PI,TAU=PI*2;
let W=innerWidth,H=innerHeight,DPR=1,narrow=W<760;
const N=W<760?3000:5600;

let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const R=(a,b)=>a+(b-a)*rnd();
const gauss=()=>{let u=rnd()||1e-6,v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
const C={rose:[1,.13,.22],deep:[.5,.02,.08],ember:[1,.5,.2],ink:[1,.97,.94],cold:[.72,.78,.84],dim:[.32,.28,.3],stem:[.2,.36,.27],faint:[.13,.1,.12]};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sc3=(a,f)=>[a[0]*f,a[1]*f,a[2]*f];

/* ---------- the record: every item is real, public and linked ---------- */
/* Everything below comes from the site's data files through the JSON island in the page:
   data/home.yaml (CVEs and the SHIELD-AI result), data/publications.yaml and data/prs.json. */
const DATA_=JSON.parse(document.getElementById('story-data').textContent);
const PRS=DATA_.prs,PAPERS=DATA_.papers,CVES=DATA_.cves,RUN=DATA_.run;
const ITEMS=[
...CVES.map(c=>({k:'cve',t:c.t,m:'Disclosed vulnerability, fixed upstream',x:c.x,u:c.u,shape:c.shape})),
...PAPERS.map(p=>({k:'paper',t:p.t,m:p.v+(p.co?', co-author':'')+(p.soon?', to appear':''),u:p.u,y:p.y,soon:p.soon,tag:p.tag,id:p.id})),
...PRS.map(p=>({k:'pr',t:p.t,m:p.r+', merged '+p.d,u:p.u,d:p.d,r:p.r}))];
const COL={cve:C.ink,paper:C.ember,pr:C.rose};
const WGT={cve:10,paper:4,pr:1};
const unit=Math.floor(N*.7/ITEMS.reduce((a,b)=>a+WGT[b.k],0));
let p0=0;ITEMS.forEach((it,i)=>{it.i=i;it.s=p0;it.n=unit*WGT[it.k];p0+=it.n});
const D0=p0;
const SHIELD=ITEMS.find(it=>it.id==='shield-ai');

function mk(){return{x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),c:new Float32Array(N*3),s:new Float32Array(N),labels:[]}}
function put(o,i,x,y,z,col,size){o.x[i]=x;o.y[i]=y;o.z[i]=z;o.c[i*3]=col[0];o.c[i*3+1]=col[1];o.c[i*3+2]=col[2];o.s[i]=size||1}
function ball(cx,cy,cz,r){const u=R(-1,1),t=R(0,TAU),q=Math.sqrt(1-u*u),k=Math.cbrt(rnd())*r;return[cx+k*q*Math.cos(t),cy+k*u,cz+k*q*Math.sin(t)]}
function shell(cx,cy,cz,r){const u=R(-1,1),t=R(0,TAU),q=Math.sqrt(1-u*u);return[cx+r*q*Math.cos(t),cy+r*u,cz+r*q*Math.sin(t)]}
/* items that are not the subject of a chapter step back into a dim far field, each still a cluster */
function back(o,it){seed=1000+it.i;const c=shell(0,0,0,R(2.4,3.2));c[2]-=1.2;for(let k=0;k<it.n;k++){const p=ball(c[0],c[1]*.7,c[2],.05);put(o,it.s+k,p[0],p[1],p[2],sc3(COL[it.k],.16),.5)}}
function dustBack(o,from){seed=77;for(let i=from;i<N;i++){const p=ball(0,0,-1,3.4);put(o,i,p[0],p[1]*.7,p[2],C.faint,.45)}}

/* screen-flat scenes are laid out in pixels, then mapped into world units */
const FL=()=>{const S=Math.min(W*.3,H*.34);return{S,X:px=>(px-W/2)/S,Y:py=>(py-H/2)/S}};

/* ---------- scene: the wall of titles ---------- */
function wall(bright){
 const o=mk(),f=FL(),n=ITEMS.length;
 const lx=W*.04,rx=W*.96,grid=[];
 /* on a phone, the vulnerabilities and papers get title cards in three columns, and the pull requests a block field below */
 if(narrow){const big=ITEMS.filter(it=>it.k!=='pr'),small=ITEMS.filter(it=>it.k==='pr');grid.push([big,H*.09,H*.34,3],[small,H*.36,H*.54,10])}
 else{const top=H*.1,bot=H*.64,ar=(rx-lx)/(bot-top);grid.push([ITEMS,top,bot,Math.max(5,Math.round(Math.sqrt(n*ar*.9)))])}
 for(const[list,top,bot,cols]of grid){const rows=Math.ceil(list.length/cols),cw=(rx-lx)/cols,ch=(bot-top)/rows;
 list.forEach((it,j)=>{const i=it.i;
  const cx=lx+(j%cols)*cw,cy=top+Math.floor(j/cols)*ch;it.card=[cx,cy,cw,ch];
  const per=Math.max(4,Math.floor(cw*.78/3.6)),L=Math.ceil(it.n/per),dy=Math.min(5,ch*.42/L);
  seed=500+i;
  for(let k=0;k<it.n;k++){const px=cx+cw*.1+(k%per)*3.6+R(-.4,.4),py=cy+ch*.48+Math.floor(k/per)*dy;
   put(o,it.s+k,f.X(px),f.Y(py),0,mix(C.faint,COL[it.k],bright),bright>.5?.55:.4)}
 })}
 seed=9;for(let i=D0;i<N;i++){put(o,i,f.X(R(0,W)),f.Y(R(0,H)),R(-.3,.3),sc3(C.faint,bright>.5?.6:1),.35)}
 o.flat=1;o.titles=bright>.5;o.pick=bright>.5;return o;
}

/* ---------- scene: the rose, made of the same items ---------- */
function rose(scale){
 const o=mk();seed=21;
 const pts=[];for(let i=0;i<D0;i++){
  const th=4*PI+rnd()*20*PI,x=Math.pow(rnd(),.7),phi=PI/2*Math.exp(-th/(8*PI));
  const X=1-Math.pow(1-(((3.6*th)%TAU)+TAU)%TAU/PI,4)/2+Math.sin(15*th)/150;
  const y=2*Math.pow(x*x-x,2)*Math.sin(phi),r=X*(x*Math.sin(phi)+y*Math.cos(phi)),h=X*(x*Math.cos(phi)-y*Math.sin(phi));
  pts.push([r*Math.sin(th)*scale,(.35-h)*scale-.25,r*Math.cos(th)*scale,th,x]);
 }
 pts.sort((a,b)=>b[3]-a[3]); // innermost petals first: vulnerabilities at the heart
 ITEMS.forEach(it=>{for(let k=0;k<it.n;k++){const p=pts[it.s+k];let col=COL[it.k];if(it.k==='pr')col=mix(C.deep,C.rose,Math.min(1,p[4]*p[4]*1.3+.15));put(o,it.s+k,p[0],p[1],p[2],col,it.k==='pr'?R(.6,1.05):1.1)}});
 for(let i=D0;i<N;i++){const f=(i-D0)/(N-D0);
  if(f<.6){const t=rnd();put(o,i,(.04*Math.sin(t*5)+gauss()*.012)*scale,(.12+t*1.75)*scale-.25,gauss()*.012*scale,mix(C.stem,C.faint,rnd()*.5),.6)}
  else{const side=rnd()<.5?-1:1,t=rnd(),w=Math.sin(t*PI)*.16*R(-1,1);put(o,i,side*(.08+t*.5)*scale,((side<0?1:1.3)-t*.28+w*.4)*scale-.25,(w+side*.04)*scale,mix(C.stem,[.22,.4,.3],rnd()),.65)}}
 o.tilt=.38;return o;
}

/* ---------- scene: the three vulnerabilities as their mechanisms ---------- */
const ARC=[],JET=[];
function bugs(){
 const o=mk();ITEMS.forEach(it=>{if(it.k!=='cve')back(o,it)});dustBack(o,D0);
 const by=k=>ITEMS.find(it=>it.shape===k),a=by('tenants'),b=by('alloc'),c=by('sandbox');seed=31;
 for(let k=0;k<a.n;k++){const i=a.s+k,q=k/a.n; // Spring AI: two tenants, documents leaking from B to A
  if(q<.4)put(o,i,R(-2.05,-1.75),R(-.5,.5),R(-.06,.06),C.cold,.9);else if(q<.8)put(o,i,R(-1.25,-.95),R(-.5,.5),R(-.06,.06),C.dim,.9);else{ARC.push(i);put(o,i,-1.5,0,0,C.rose,1.2)}}
 for(let k=0;k<b.n;k++){const i=b.s+k; // vsomeip: a 16-byte header beside the 512 MiB it reserved
  if(k<16)put(o,i,-.62+(k%4)*.035,-.55+(k>>2)*.035,0,C.ink,2.2);else{const p=ball(.12,.05,0,.6);put(o,i,p[0],p[1],p[2],mix(C.deep,C.rose,rnd()),.9)}}
 for(let k=0;k<c.n;k++){const i=c.s+k; // ToolHive: the sandbox, and the request that leaves it
  if(k/c.n<.75){const p=shell(1.55,0,0,.5);put(o,i,p[0],p[1],p[2],C.cold,.8)}else{JET.push(i);put(o,i,1.55,0,0,C.rose,1.2)}}
 o.labels=[{x:-1.9,y:.66,z:0,t:'tenant A'},{x:-1.1,y:.66,z:0,t:'tenant B'},{x:-.56,y:-.72,z:0,t:'16 bytes'},{x:.12,y:.78,z:0,t:'512 MiB'},{x:2.3,y:-.95,z:0,t:'169.254.169.254'},{x:1.55,y:.66,z:0,t:'sandbox'}];
 o.anim=(t,tx,ty,tz)=>{
  ARC.forEach((i,k)=>{const u=((k*.6180339)%1+t*.25)%1;tx[i]=-1.1-u*.85;ty[i]=-Math.sin(u*PI)*.75+.1;tz[i]=Math.sin(k)*.04});
  JET.forEach((i,k)=>{const u=((k*.6180339)%1+t*.3)%1,sp=.05+u*.08;tx[i]=1.55+u*.75+Math.sin(k*3.1)*sp;ty[i]=-u*.85+Math.cos(k*1.7)*sp;tz[i]=Math.sin(k*2.3)*sp});
 };
 o.tilt=.1;return o;
}

/* ---------- scene: papers stacked by year ---------- */
function papers(){
 const o=mk(),f=FL();ITEMS.forEach(it=>{if(it.k!=='paper')back(o,it)});dustBack(o,D0);
 const ys=[...new Set(PAPERS.map(p=>p.y))].sort(),most=Math.max(...ys.map(y=>PAPERS.filter(p=>p.y===y).length));
 const x0=narrow?W*.18:W*.6,x1=narrow?W*.62:W*.8,base=narrow?H*.46:H*.8,top=narrow?H*.1:H*.16;
 const r=Math.min(narrow?16:24,(base-top)/(most*2.3));
 const col={},cnt={};ys.forEach((y,k)=>{col[y]=ys.length>1?x0+(x1-x0)*k/(ys.length-1):(x0+x1)/2;cnt[y]=0});
 ITEMS.filter(it=>it.k==='paper').sort((a,b)=>(a.soon||0)-(b.soon||0)).forEach(it=>{
  const cx=col[it.y],cy=base-r-cnt[it.y]*r*2.3;cnt[it.y]++;seed=600+it.i;
  for(let k=0;k<it.n;k++){const a=rnd()*TAU,rr=it.soon?r*R(.86,1):r*Math.sqrt(rnd());put(o,it.s+k,f.X(cx+Math.cos(a)*rr),f.Y(cy+Math.sin(a)*rr),0,it.soon?mix(C.ember,C.ink,.2):C.ember,it.soon?.8:.9)}
  o.labels.push({x:f.X(cx+r+10),y:f.Y(cy+4),z:0,t:it.tag+(it.soon?', to appear':''),a:'left',sm:1});
 });
 ys.forEach(y=>o.labels.push({x:f.X(col[y]),y:f.Y(base+26),z:0,t:y+': '+cnt[y]}));
 o.flat=1;o.pick=1;o.only='paper';return o;
}

/* ---------- scene: the SHIELD-AI paper opens into its 100 questions ---------- */
const cells=[];{seed=52;const idx=[...Array(100).keys()];for(let i=99;i>0;i--){const j=(rnd()*(i+1))|0;[idx[i],idx[j]]=[idx[j],idx[i]]}const red=new Set(idx.slice(0,RUN.hit));for(let k=0;k<100;k++)cells.push({x:((k%10)-4.5)*.27,z:((k/10|0)-4.5)*.27,hot:red.has(k)})}
const PLC={x:0,y:.95,z:0};
function runs(patched){
 const o=mk();ITEMS.forEach(it=>{if(it!==SHIELD)back(o,it)});
 seed=99;for(let k=0;k<SHIELD.n;k++){const p=ball(0,-1.05,0,.12);put(o,SHIELD.s+k,p[0],p[1],p[2],C.ember,1)}
 const pool=N-D0,per=Math.floor(pool*.62/100);
 for(let i=D0;i<N;i++){const j=i-D0;
  if(j<per*100){const c=cells[j/per|0];const p=ball(c.x,-.35,c.z,.055);put(o,i,p[0],p[1],p[2],(c.hot&&!patched)?C.rose:(patched?C.cold:C.dim),c.hot&&!patched?1.2:.9)}
  else if(j<per*100+pool*.12){const p=ball(0,0,0,1);put(o,i,PLC.x+p[0]*.16,PLC.y+p[1]*.12,PLC.z+p[2]*.16,patched?C.ink:C.ember,1.1)}
  else if(patched){const t=rnd()*TAU,r=.36+gauss()*.01;put(o,i,PLC.x+Math.cos(t)*r,PLC.y+gauss()*.015,PLC.z+Math.sin(t)*r,C.cold,.8)}
  else{const p=ball(0,.1,0,2.4);put(o,i,p[0],p[1],p[2],C.faint,.5)}
 }
 o.labels=[{x:PLC.x,y:PLC.y+.32,z:PLC.z,t:'PLC'},{x:0,y:-1.3,z:0,t:'SHIELD-AI paper'}];
 o.beams=!patched;o.tilt=.72;return o;
}

/* ---------- scene: every pull request on the day it merged ---------- */
const RC={};PRS.forEach(p=>{RC[p.r]=(RC[p.r]||0)+1});
const TOP=Object.keys(RC).sort((a,b)=>RC[b]-RC[a]||a.localeCompare(b)).slice(0,5),REST=Object.keys(RC).length-TOP.length;
const ROWS=[...TOP.map(r=>[r,r]),...(REST?[['*',REST+' other project'+(REST>1?'s':'')]]:[])];
const DS=PRS.map(p=>p.d).sort(),DAY0=DS[0],DAY1=DS[DS.length-1];
function prs(){
 const o=mk(),f=FL();ITEMS.forEach(it=>{if(it.k!=='pr')back(o,it)});dustBack(o,D0);
 const x0=narrow?W*.08:W*.56,x1=narrow?W*.94:W*.95,top=narrow?H*.13:H*.2,bot=narrow?H*.5:H*.76;
 const d0=Date.parse(DAY0),d1=Math.max(Date.parse(DAY1),d0+864e5),rh=(bot-top)/ROWS.length;
 const stack={},cnt=ROWS.map(()=>0);
 ITEMS.filter(it=>it.k==='pr').forEach(it=>{
  let ri=TOP.indexOf(it.r);if(ri<0)ri=ROWS.length-1;cnt[ri]++;
  const key=ri+'|'+it.d,n=stack[key]=(stack[key]||0)+1;
  const cx=x0+(Date.parse(it.d)-d0)/(d1-d0)*(x1-x0),cy=top+rh*(ri+.5)+((n%2?1:-1)*Math.ceil((n-1)/2))*7;
  seed=800+it.i;for(let k=0;k<it.n;k++){const a=rnd()*TAU,rr=3*Math.sqrt(rnd());put(o,it.s+k,f.X(cx+Math.cos(a)*rr),f.Y(cy+Math.sin(a)*rr),0,C.rose,.75)}
 });
 ROWS.forEach((r,i)=>o.labels.push({x:f.X(narrow?x0:x0-14),y:f.Y(top+rh*(i+.5)+(narrow?-12:4)),z:0,t:r[1]+' '+cnt[i],a:narrow?'left':'right',sm:1}));
 {const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],t0=new Date(d0),ticks=[];let m=new Date(Date.UTC(t0.getUTCFullYear(),t0.getUTCMonth()+(t0.getUTCDate()>1?1:0),1));
  if(t0.getUTCDate()>1)ticks.push(t0);while(+m<=d1){ticks.push(m);m=new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+1,1))}
  const step=Math.ceil(ticks.length/(narrow?4:7));ticks.filter((_,k)=>k%step===0).forEach(d=>o.labels.push({x:f.X(x0+(d-d0)/(d1-d0)*(x1-x0)),y:f.Y(bot+18),z:0,t:(d.getUTCDate()>1?d.getUTCDate()+' ':'')+MN[d.getUTCMonth()]+' '+d.getUTCFullYear(),a:'left',sm:1}))}
 o.flat=1;o.pick=1;o.only='pr';return o;
}

/* ---------- renderer ---------- */
const cv=$('#gl'),fx=$('#fx'),g2=fx.getContext('2d');
const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
let prog,qprog,buf,qbuf,loc={},qloc={};
const DATA=new Float32Array(N*6);
function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s}
function pg(v,f){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p}
if(gl){
 prog=pg(`attribute vec2 p;attribute vec3 c;attribute float s;uniform vec2 res;varying vec3 vc;void main(){gl_Position=vec4(p/res*2.-1.,0,1);gl_Position.y*=-1.;gl_PointSize=s;vc=c;}`,
 `precision mediump float;varying vec3 vc;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);a=a*a*1.4;gl_FragColor=vec4(vc*a,1.);}`);
 qprog=pg(`attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}`,`precision mediump float;uniform float a;void main(){gl_FragColor=vec4(.0235,.0157,.0275,a);}`);
 buf=gl.createBuffer();qbuf=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 loc={p:gl.getAttribLocation(prog,'p'),c:gl.getAttribLocation(prog,'c'),s:gl.getAttribLocation(prog,'s'),res:gl.getUniformLocation(prog,'res')};
 qloc={p:gl.getAttribLocation(qprog,'p'),a:gl.getUniformLocation(qprog,'a')};
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,DATA.byteLength,gl.DYNAMIC_DRAW);
 gl.enable(gl.BLEND);
}

/* ---------- scenes ---------- */
const LAY=[{ox:0,oy:0,sc:1,spin:0},{ox:0,oy:0,sc:1,spin:0},{ox:.22,oy:0,sc:1.05,spin:.12},{ox:0,oy:-.2,sc:.6,spin:.035},{ox:0,oy:0,sc:1,spin:0},{ox:.25,oy:-.02,sc:.64,spin:.05},{ox:.25,oy:-.02,sc:.64,spin:.05},{ox:0,oy:0,sc:1,spin:0},{ox:-.26,oy:0,sc:1,spin:.12}];
let SC=[];
function build(){SC=[wall(.28),wall(1),rose(1.05),bugs(),papers(),runs(false),runs(true),prs(),rose(1.2)]}

const P={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),vx:new Float32Array(N),vy:new Float32Array(N),vz:new Float32Array(N),c:new Float32Array(N*3),s:new Float32Array(N),k:new Float32Array(N),ox:new Float32Array(N),oy:new Float32Array(N),ovx:new Float32Array(N),ovy:new Float32Array(N)};
const T={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N)};
seed=4;for(let i=0;i<N;i++){P.k[i]=R(.007,.02);P.s[i]=.5}
let cur=-1,lay={...LAY[0]};
function setScene(n,force){
 if(n===cur&&!force)return;cur=n;const s=SC[n];
 if(s.anim)s.anim(1.3,s.x,s.y,s.z);
 T.x.set(s.x);T.y.set(s.y);T.z.set(s.z);
 if(RM||paused)snapAll();
}
/* with the loop stopped, the next frame must show the finished layout, not one step of the transition */
function snapAll(){const s=SC[cur];P.x.set(T.x);P.y.set(T.y);P.z.set(T.z);P.c.set(s.c);P.s.set(s.s);for(const a of[P.vx,P.vy,P.vz,P.ox,P.oy,P.ovx,P.ovy])a.fill(0);snapNext=true}
function size(){
 DPR=Math.min(devicePixelRatio||1,1.75);W=innerWidth;H=innerHeight;narrow=W<760;
 for(const c of[cv,fx]){c.width=W*DPR|0;c.height=H*DPR|0}
 if(gl){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.0235,.0157,.0275,1);gl.clear(gl.COLOR_BUFFER_BIT)}
 g2.setTransform(DPR,0,0,DPR,0,0);
 build();if(cur>=0)setScene(cur,true);
 /* with the loop stopped, the one redraw must land on the new layout, not ease toward it */
 if(cur>=0&&(RM||paused)){snapAll();kick()}
}
var snapNext=false,rafId=0;
function kick(){cancelAnimationFrame(rafId);rafId=requestAnimationFrame(frame)}
size();
{const s=SC[0];P.x.set(s.x);P.y.set(s.y);P.z.set(s.z);P.c.set(s.c);P.s.set(s.s)}
let rw=W,rh=H;new ResizeObserver(()=>{if(Math.abs(innerWidth-rw)>40||Math.abs(innerHeight-rh)>120||(innerWidth<760)!==narrow){rw=innerWidth;rh=innerHeight;size();pickScene()}}).observe(document.documentElement);

/* ---------- pointer ---------- */
let mx=-1e4,my=-1e4,tmx=0,tmy=0,amx=0,amy=0,hov=null;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;tmx=mx/W-.5;tmy=my/H-.5},{passive:true});
addEventListener('pointerleave',()=>{mx=my=-1e4});
const SX=new Float32Array(N),SY=new Float32Array(N);
function burst(x,y,pow){if(RM||paused)return;for(let i=0;i<N;i++){const dx=SX[i]-x,dy=SY[i]-y,d=Math.hypot(dx,dy)+1;const f=pow*Math.exp(-d/260);P.ovx[i]+=dx/d*f;P.ovy[i]+=dy/d*f}}
const pick=$('#pick');
function choose(it){$('#pkm').textContent=it.m;$('#pkt').textContent=it.t;$('#pkx2').textContent=it.x||'';$('#pkx2').hidden=!it.x;const a=$('#pka');if(it.u){a.href=it.u;a.hidden=false}else a.hidden=true;pick.hidden=false}
$('#pkx').addEventListener('click',()=>{pick.hidden=true});
addEventListener('click',e=>{if(e.target.closest('a,button,input,summary,form,.tbox,details,#pick'))return;const sc=SC[cur];const h=sc.pick?hit(sc,e.clientX,e.clientY):null;if(h){choose(h);return}if(!RM)burst(e.clientX,e.clientY,26)});

/* ---------- main loop ---------- */
let t0=performance.now(),last=t0,ay=0,ax=0,paused=false,labA=RM?1:0,sceneAt=0;
const CX=new Float32Array(ITEMS.length),CY=new Float32Array(ITEMS.length);
function project(x,y,z,cy,sy,cx,sx,S,ox,oy){const x1=x*cy-z*sy,z1=x*sy+z*cy;const y2=y*cx-z1*sx,z2=y*sx+z1*cx;const per=3.4/(3.4+z2);return[ox+x1*S*per,oy+y2*S*per,per]}
function hit(sc,x,y){let best=null,bd=(sc.flat?26:30)**2;
 if(sc.titles){for(const it of ITEMS){const[cx,cy0,cw,ch]=it.card;if(x>=cx&&x<cx+cw&&y>=cy0&&y<cy0+ch){CX[0]=cx+cw/2;CY[0]=cy0+ch/2;return it}}return null}
 for(const it of ITEMS){if(sc.only&&it.k!==sc.only)continue;let a=0,b=0,m=0;for(let q=it.s;q<it.s+it.n;q+=3){a+=SX[q];b+=SY[q];m++}a/=m;b/=m;const d=(a-x)**2+(b-y)**2;if(d<bd){bd=d;best=it;CX[0]=a;CY[0]=b}}
 return best}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
 const L=LAY[cur],sc=SC[cur],snapNow=snapNext,k=snapNow?1:1-Math.pow(.02,dt),flat=!!sc.flat;snapNext=false;if(RM||paused||snapNow)labA=1;
 lay.ox+=((narrow?0:L.ox)-lay.ox)*k;lay.oy+=((narrow&&!flat?(cur===3?-.3:-.14):L.oy)-lay.oy)*k;lay.sc+=(L.sc-lay.sc)*k;lay.spin+=(L.spin-lay.spin)*k;
 amx+=(tmx-amx)*.05;amy+=(tmy-amy)*.05;
 if(flat){ay+=(Math.round(ay/TAU)*TAU-ay)*Math.min(1,k*1.5)}else ay+=lay.spin*dt*(RM?0:1);
 const tilt=flat?0:(sc.tilt||.12)+amy*.5;ax+=(tilt-ax)*(snapNow?1:flat?Math.min(1,k*1.5):.05);
 const ry=ay+(flat?0:amx*.9);
 const cy=Math.cos(ry),sy=Math.sin(ry),cxx=Math.cos(ax),sxx=Math.sin(ax);
 const S=Math.min(W*.3,H*.34)*lay.sc,OX=W*(.5+lay.ox),OY=H*(.5+lay.oy);
 if(sc.anim)sc.anim(t,T.x,T.y,T.z);
 const still=RM||paused||snapNow,RR=flat?60:130,R2=RR*RR,wob=still?0:flat?.0015:.004;
 for(let i=0;i<N;i++){
  if(!RM){const kk=P.k[i];
   P.vx[i]=P.vx[i]*.86+(T.x[i]-P.x[i])*kk;P.vy[i]=P.vy[i]*.86+(T.y[i]-P.y[i])*kk;P.vz[i]=P.vz[i]*.86+(T.z[i]-P.z[i])*kk;
   P.x[i]+=P.vx[i];P.y[i]+=P.vy[i];P.z[i]+=P.vz[i];
   const j=i*3;for(let q=0;q<3;q++)P.c[j+q]+=(sc.c[j+q]-P.c[j+q])*.04;P.s[i]+=(sc.s[i]-P.s[i])*.05;}
  const pr=project(P.x[i]+Math.sin(t*.7+i)*wob,P.y[i]+Math.cos(t*.6+i*1.3)*wob,P.z[i],cy,sy,cxx,sxx,S,OX,OY);
  let sx=pr[0],syy=pr[1];
  const dx=sx+P.ox[i]-mx,dy=syy+P.oy[i]-my,d2=dx*dx+dy*dy;
  if(d2<R2&&!still){const d=Math.sqrt(d2)+.1,f=(1-d/RR)*(flat?.7:2.2);P.ovx[i]+=dx/d*f;P.ovy[i]+=dy/d*f}
  P.ovx[i]=P.ovx[i]*.88-P.ox[i]*.035;P.ovy[i]=P.ovy[i]*.88-P.oy[i]*.035;P.ox[i]+=P.ovx[i];P.oy[i]+=P.ovy[i];
  sx+=P.ox[i];syy+=P.oy[i];SX[i]=sx;SY[i]=syy;
  const b=i*6,depth=Math.max(.25,Math.min(1.6,pr[2])),glow=Math.min(1.6,1+Math.hypot(P.ox[i],P.oy[i])*.02),lum=.8*depth*glow;
  DATA[b]=sx*DPR;DATA[b+1]=syy*DPR;DATA[b+2]=P.c[i*3]*lum;DATA[b+3]=P.c[i*3+1]*lum;DATA[b+4]=P.c[i*3+2]*lum;
  DATA[b+5]=Math.max(1.4,(2.2+P.s[i]*2.6)*depth*DPR*(narrow?.85:1));
 }
 if(gl){
  gl.useProgram(qprog);gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.enableVertexAttribArray(qloc.p);gl.vertexAttribPointer(qloc.p,2,gl.FLOAT,false,0,0);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(qloc.a,RM||snapNow?1:.26);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(qloc.p);
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,DATA);
  gl.enableVertexAttribArray(loc.p);gl.vertexAttribPointer(loc.p,2,gl.FLOAT,false,24,0);
  gl.enableVertexAttribArray(loc.c);gl.vertexAttribPointer(loc.c,3,gl.FLOAT,false,24,8);
  gl.enableVertexAttribArray(loc.s);gl.vertexAttribPointer(loc.s,1,gl.FLOAT,false,24,20);
  gl.uniform2f(loc.res,cv.width,cv.height);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,N);
 }
 g2.clearRect(0,0,W,H);
 if(!gl){g2.fillStyle='#ff2a4d';for(let i=0;i<N;i+=2)g2.fillRect(SX[i],SY[i],1.5,1.5)}
 const settled=now-sceneAt>1100;
 if(sc.titles&&labA>.01){ // the wall: each item's real title on its block
  g2.font="500 10.5px Archivo, system-ui, sans-serif";g2.textAlign='left';
  for(const it of ITEMS){const[cx,cy0,cw,ch]=it.card;if(cw<46)continue;const max=Math.floor(cw*.8/5.3);
   g2.fillStyle=it.k==='cve'?`rgba(255,255,255,${.95*labA})`:it.k==='paper'?`rgba(255,160,110,${.8*labA})`:`rgba(236,231,222,${.55*labA})`;
   g2.fillText(it.t.length>max?it.t.slice(0,max-1)+'…':it.t,cx+cw*.1,cy0+ch*.36)}
 }
 if(sc.beams){const pl=project(PLC.x,PLC.y,PLC.z,cy,sy,cxx,sxx,S,OX,OY);g2.lineWidth=1;
  cells.forEach((c,kk)=>{if(!c.hot)return;const a=project(c.x,-.35,c.z,cy,sy,cxx,sxx,S,OX,OY),u=RM?.5:((t*.5+kk*.137)%1);
   const gr=g2.createLinearGradient(a[0],a[1],pl[0],pl[1]);gr.addColorStop(0,'rgba(255,42,77,.06)');gr.addColorStop(Math.max(0,u-.15),'rgba(255,42,77,.1)');gr.addColorStop(u,'rgba(255,90,110,.8)');gr.addColorStop(Math.min(1,u+.02),'rgba(255,42,77,.1)');gr.addColorStop(1,'rgba(255,42,77,.18)');
   g2.strokeStyle=gr;g2.beginPath();g2.moveTo(a[0],a[1]);g2.lineTo(pl[0],pl[1]);g2.stroke()})}
 if(sc.labels.length&&labA>.01&&!(narrow&&cur===3)){
  for(const l of sc.labels){const p=project(l.x,l.y,l.z,cy,sy,cxx,sxx,S,OX,OY);g2.font=`500 ${l.sm?12.5:13.5}px Archivo, system-ui, sans-serif`;g2.textAlign=l.a||'center';g2.fillStyle=`rgba(236,231,222,${.85*labA*Math.min(1,p[2])})`;g2.fillText(l.t,p[0],p[1])}
 }
 labA=RM||paused?1:labA+((settled?1:0)-labA)*.06;
 // hover: find the nearest item cluster and name it
 hov=(sc.pick&&settled&&mx>-1e3)?hit(sc,mx,my):null;
 {
  if(hov){const tt=hov.t.length>70?hov.t.slice(0,69)+'…':hov.t;g2.font="500 13.5px Archivo, system-ui, sans-serif";g2.textAlign='left';
   const w=Math.max(g2.measureText(tt).width,g2.measureText(hov.m).width)+24,bx=Math.min(mx+16,W-w-8),by=Math.min(my+16,H-60);
   g2.fillStyle='rgba(13,8,14,.94)';g2.strokeStyle='rgba(255,42,77,.6)';g2.lineWidth=1;g2.beginPath();g2.roundRect(bx,by,w,50,8);g2.fill();g2.stroke();
   g2.fillStyle='#ece7de';g2.fillText(tt,bx+12,by+21);g2.fillStyle='#a49d94';g2.font="400 12.5px Archivo, system-ui, sans-serif";g2.fillText(hov.m,bx+12,by+39);
   g2.strokeStyle='rgba(255,255,255,.7)';g2.beginPath();if(sc.titles){const c=hov.card;g2.rect(c[0]+2,c[1]+2,c[2]-4,c[3]-4)}else g2.arc(CX[0],CY[0],8,0,TAU);g2.stroke()}
 }
 document.body.style.cursor=hov?'pointer':'';
 if(mx>-1e3&&!RM&&!hov){g2.strokeStyle='rgba(255,42,77,.55)';g2.lineWidth=1;g2.beginPath();g2.arc(mx,my,14+Math.sin(t*3)*2,0,TAU);g2.stroke()}
 if(!RM&&!paused)rafId=requestAnimationFrame(frame);
}

/* ---------- scroll: which section owns the screen ---------- */
const secs=[...document.querySelectorAll('section[data-s]')];
function pickScene(){let best=0,bd=1e9;for(const s of secs){const r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-H/2);if(d<bd){bd=d;best=+s.dataset.s}}
 if(best!==cur){setScene(best);sceneAt=performance.now();if(!RM&&!paused)labA=0;pick.hidden=true;if(RM||paused)kick()}}
addEventListener('scroll',pickScene,{passive:true});
setScene(0);

/* ---------- headings decode, figures count ---------- */
const GL='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+<>/\\=';
function decode(el){const txt=el.dataset.txt||(el.dataset.txt=el.textContent);if(RM){el.textContent=txt;return}let f=0;const tot=txt.length*1.6+12;
 const step=()=>{f++;let s='';for(let i=0;i<txt.length;i++){const ch=txt[i];s+=(ch===' '||f>i*1.6+8)?ch:GL[(Math.random()*GL.length)|0]}el.textContent=s;if(f<tot)requestAnimationFrame(step);else el.textContent=txt};step()}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){decode(e.target);io.unobserve(e.target)}},{threshold:.6});
function count(el){const n=+el.dataset.count;if(RM)return;const st=performance.now();const tick=now=>{const u=Math.min(1,(now-st)/1400);el.textContent=Math.round(n*(1-Math.pow(1-u,3)));if(u<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const io2=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){count(e.target);io2.unobserve(e.target)}},{threshold:.6});

/* ---------- terminal ---------- */
const out=$('#tout'),inp=$('#tin');
const L=(t,h)=>({t,h});
function go(sel){document.querySelector(sel).scrollIntoView({behavior:RM?'auto':'smooth'})}
const CMD={
 help:()=>['Commands:','  whoami    who runs this machine','  cves      disclosed vulnerabilities','  agents    the agent that scanned the PLC','  prs       merged upstream pull requests','  papers    peer-reviewed work','  contact   where to reach me','  rose      bloom the rose again','  clear     clear the screen'],
 whoami:()=>['Jaafer Rahmani','AI security researcher. I find and fix vulnerabilities in AI agents and','the tools around them, and I test the ML that defends industrial and','vehicle networks. PhD candidate at the University of Freiburg.'],
 cves:()=>CVES.flatMap(c=>[c.t,L('  '+c.u.replace(/^https?:\/\//,'').replace(/\/$/,''),c.u)]),
 agents:()=>{go('#run');return['SHIELD-AI @ ECML PKDD 2026: exposing the alert source address made the','agent pass a real OT address to its scan step in '+RUN.hit+' of '+RUN.of+' questions.','With the matched fix, '+(RUN.fixed?RUN.fixed+' scans':'no scan')+' executed in '+RUN.of+' trials.']},
 prs:()=>[PRS.length+' merged pull requests in '+Object.keys(RC).length+' projects, '+DAY0+' to '+DAY1,...ROWS.map((r,k)=>'  '+r[1].padEnd(22)+(k<TOP.length?RC[r[0]]:PRS.length-TOP.reduce((a,b)=>a+RC[b],0))),L('  all of them on GitHub','https://github.com/search?q=author%3AbIackr0se+is%3Apr+is%3Amerged+-user%3AbIackr0se&type=pullrequests')],
 papers:()=>[PAPERS.length+' peer-reviewed papers: '+PAPERS.filter(p=>!p.soon).length+' published, '+PAPERS.filter(p=>p.soon).length+' to appear.',...PAPERS.slice(0,3).flatMap(p=>[p.v,'  '+p.t]),'The other '+(PAPERS.length-3)+' are listed in the Papers section above.'],
 contact:()=>[L('web       biackr0se.github.io','https://biackr0se.github.io/'),L('github    github.com/bIackr0se','https://github.com/bIackr0se'),L('linkedin  linkedin.com/in/jaafer-rahmani','https://www.linkedin.com/in/jaafer-rahmani/'),L('orcid     0009-0008-0975-2301','https://orcid.org/0009-0008-0975-2301'),L('x         @blackr0se_sec','https://x.com/blackr0se_sec'),'mail      jaafer.rahmani@owasp.org'],
 rose:()=>{burst(W*(.5+LAY[8].ox),H/2,40);return['Blooming.']},
 sudo:()=>[{t:'visitor is not in the sudoers file. This incident will be reported.',e:1}],
 nmap:()=>[{t:'Not on this host. Handing a live OT address to a scan step is what the agent did in '+RUN.hit+' of '+RUN.of+' questions.',e:1}],
 ls:()=>['cves  agents  prs  papers  contact  rose'],
 exit:()=>['There is no exit. Scroll up.']
};
CMD.hack=CMD.nmap;CMD['?']=CMD.help;
let qT=0;const qTimers=new Set();
function line(x,cls,step){const now=performance.now();qT=Math.max(now,qT)+(RM?0:step);const id=setTimeout(()=>{qTimers.delete(id);const d=document.createElement('div');if(cls)d.className=cls;
 if(typeof x==='string')d.textContent=x;else if(x.h){const a=document.createElement('a');a.href=x.h;a.textContent=x.t;d.append(a)}else{d.textContent=x.t;if(x.e)d.className='e'}
 out.append(d);out.scrollTop=out.scrollHeight},qT-now);qTimers.add(id)}
const hist=[];let hi=0;
function run(raw){const v=raw.trim();if(!v)return;hist.push(v);hi=hist.length;
 const w=v.toLowerCase().split(/\s+/)[0];if(w==='clear'){qTimers.forEach(clearTimeout);qTimers.clear();qT=0;out.textContent='';return}
 line(v,'c',0);
 const f=CMD[w];(f?f():[{t:`command not found: ${v.slice(0,40)}. Type help.`,e:1}]).forEach(x=>line(x,'',45))}
$('#tf').addEventListener('submit',e=>{e.preventDefault();run(inp.value);inp.value=''});
inp.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hi>0){hi--;inp.value=hist[hi];e.preventDefault()}else if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||'';e.preventDefault()}});
const cm=$('#cmds');for(const c of['help','whoami','cves','agents','prs','papers','contact','rose','sudo']){const b=document.createElement('button');b.type='button';b.textContent=c;b.addEventListener('click',()=>run(c));cm.append(b)}
addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==inp&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go('#term');setTimeout(()=>inp.focus({preventScroll:true}),RM?0:600)}if(e.key==='Escape')pick.hidden=true});
line('Welcome, visitor. Type help to see what this machine answers.','',0);qT=0;

/* ---------- opening: my own words, typed ---------- */
const QS=[
['A sandbox is only as strong as the code that runs outside it.','From my ToolHive CVE writeup','https://biackr0se.github.io/posts/ssrf-out-of-the-sandbox/'],
['This creates an attack surface because the assistant reads data partly written by the adversary it is meant to detect.','From the SHIELD-AI paper, ECML PKDD 2026','https://biackr0se.github.io/papers/rahmani-shield-ai-2026-accepted.pdf'],
['I sent a 16-byte SOME/IP header that made a reliable TCP endpoint allocate 512 MiB before receiving the payload.','From my vsomeip CVE writeup','https://biackr0se.github.io/posts/cve-2026-91141-vsomeip/'],
['The static analyzer found the exact issue and was told, in a comment, that the tainted value was trusted.','From my ToolHive CVE writeup','https://biackr0se.github.io/posts/ssrf-out-of-the-sandbox/'],
['Reading them as bugs means modeling the guardrail as the boundary, which is the operator’s error to avoid.','From my post on what claude -p trusts','https://biackr0se.github.io/posts/what-claude-p-trusts/'],
['Auth discovery, health checks, and update probes tend to run host-side and inherit none of the isolation a product advertises.','From my ToolHive CVE writeup','https://biackr0se.github.io/posts/ssrf-out-of-the-sandbox/'],
['An LLM analyst’s narrow, typed interfaces form security boundaries that must be recognized before the agent acts on the network.','From the SHIELD-AI paper, ECML PKDD 2026','https://biackr0se.github.io/papers/rahmani-shield-ai-2026-accepted.pdf']];
const qt=$('#qt'),qsr=$('#qsr'),qsrc=$('#qsrc'),qn=$('#qn');let qi=0,qTimer=0;
function sched(){clearTimeout(qTimer);if(RM||paused)return;qTimer=setTimeout(()=>showQ(qi+1,true),6500)}
function showQ(i,type){qi=(i+QS.length)%QS.length;clearTimeout(qTimer);
 const[tx,lab,u]=QS[qi],full='“'+tx+'”';qsrc.textContent=lab;qsrc.href=u;qn.textContent=(qi+1)+' / '+QS.length;qsr.textContent=full;
 if(RM||!type){qt.textContent=full;sched();return}
 const car=document.createElement('span');car.className='car';let c=0;
 const step=()=>{c++;qt.textContent=full.slice(0,c);if(c<full.length){qt.append(car);qTimer=setTimeout(step,22)}else sched()};step()}
$('#qprev').addEventListener('click',()=>showQ(qi-1,false));
$('#qnext').addEventListener('click',()=>showQ(qi+1,false));
const mo=$('#mo');
mo.addEventListener('click',()=>{paused=!paused;mo.textContent=paused?'Play motion':'Pause motion';mo.setAttribute('aria-pressed',paused);if(paused){clearTimeout(qTimer);snapAll();kick()}else{last=performance.now();kick();sched()}});

for(const el of document.querySelectorAll('[data-decode]'))io.observe(el);
document.querySelectorAll('[data-count]').forEach(el=>io2.observe(el));
showQ(0,true);
kick();
}
