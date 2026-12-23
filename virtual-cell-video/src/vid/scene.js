const W=1920,H=1080,TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,x)=>a+(b-a)*x;
const ss=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};
const ramp=(t,a,d=.7)=>ss((t-a)/d), win=(t,a,b,i=.6,o=.6)=>ramp(t,a,i)*(1-ramp(t,b-o,o));
const kf=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<ks[i][0])return mix(ks[i-1][1],ks[i][1],ss((t-ks[i-1][0])/(ks[i][0]-ks[i-1][0])));return ks[ks.length-1][1]};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const C={teal:[64,214,190],blue:[104,142,255],coral:[255,122,98],amber:[255,196,84],pale:[214,240,238],dim:[84,120,132]};
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`, mc=(a,b,x)=>a.map((v,i)=>mix(v,b[i],x));
const INK='#eef7f5';
let g; const sprites={};
function glow(x,y,r,c,a){ if(a<=.003||r<=0)return; const k=c.map(v=>Math.round(v/12)*12).join();
 let s=sprites[k]; if(!s){s=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d'),d=q.createRadialGradient(64,64,0,64,64,64);
  d.addColorStop(0,rgba(c,1));d.addColorStop(.18,rgba(c,.5));d.addColorStop(.45,rgba(c,.14));d.addColorStop(1,rgba(c,0));q.fillStyle=d;q.fillRect(0,0,128,128);sprites[k]=s}
 const o=g.globalAlpha;g.globalAlpha=o*cl(a);g.drawImage(s,x-r,y-r,2*r,2*r);g.globalAlpha=o}
function dot(x,y,r,c,a=1){g.fillStyle=rgba(c,a);g.beginPath();g.arc(x,y,Math.max(r,0),0,TAU);g.fill()}
function line(x1,y1,x2,y2,c,a,w){g.strokeStyle=rgba(c,a);g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function text(s,x,y,size,a=1,o={}){ if(a<=0)return; g.save();g.globalAlpha*=a;g.font=`${o.w||600} ${size}px IS`;g.textAlign=o.al||'left';g.textBaseline='alphabetic';g.letterSpacing=(size>60?-size*.025:0)+'px';g.fillStyle=o.c||INK;g.fillText(s,x,y+(1-a)*18);g.restore()}
// ---------- cell
const wob=(th,t)=>1+.022*Math.sin(3*th+t*.7)+.016*Math.sin(5*th-t*.5+1)+.009*Math.sin(8*th+t*.9+2);
function blob(cx,cy,R,t,n=140){g.beginPath();for(let i=0;i<=n;i++){const th=i/n*TAU,r=R*wob(th,t);g[i?'lineTo':'moveTo'](cx+Math.cos(th)*r,cy+Math.sin(th)*r)}g.closePath()}
const cr=rng(7);
const mito=[...Array(15)].map((_,i)=>({a:i/15*TAU+cr()*.3,r:.55+cr()*.27,rot:cr()*TAU,s:.8+cr()*.45,p:cr()*9}));
const ves=[...Array(150)].map(()=>({a:cr()*TAU,r:.15+Math.sqrt(cr())*.77,s:.003+cr()**3*.017,p:cr()*9,c:cr()}));
const fil=[...Array(46)].map(()=>({a:cr()*TAU,l:.35+cr()*.6,r:.55+cr()*.36,b:cr()*.12-.06}));
const chrom=[...Array(9)].map(()=>[...Array(6)].map(()=>{const a=cr()*TAU,r=Math.sqrt(cr())*.74;return[Math.cos(a)*r,Math.sin(a)*r]}));
// o: org (organelles 0..1), warm (response 0..1), nuc(gene locus 1 on..0 off), stress
function cell(cx,cy,R,t,o={}){
 const org=o.org??1,w=o.warm||0,edge=mc(C.teal,C.amber,w*.85),e2=mc([30,110,120],[130,80,50],w);
 g.save();
 glow(cx,cy,R*1.75,edge,.26);
 blob(cx,cy,R,t);let d=g.createRadialGradient(cx-R*.2,cy-R*.25,R*.05,cx,cy,R*1.04);
 d.addColorStop(0,rgba(e2,.30));d.addColorStop(.6,rgba(mc(e2,[8,40,52],.45),.42));d.addColorStop(.88,rgba(e2,.5));d.addColorStop(1,rgba(edge,.62));
 g.fillStyle=d;g.fill();
 if(R>40){
 g.save();blob(cx,cy,R*.985,t);g.clip();g.globalCompositeOperation='lighter';
 const A=g.globalAlpha;g.globalAlpha=A*mix(.16,1,org);
 for(const f of fil){g.strokeStyle=rgba(edge,.2);g.lineWidth=Math.max(.6,R*.0045);g.beginPath();for(let i=0;i<=14;i++){const u=i/14,th=f.a+(u-.5)*f.l+t*.012,r=R*(f.r+f.b*Math.sin(u*Math.PI)+.012*Math.sin(t*.8+u*7+f.a*3));g[i?'lineTo':'moveTo'](cx+Math.cos(th)*r,cy+Math.sin(th)*r)}g.stroke()}
 // ER folds hugging the nucleus
 const nx=cx-R*.08,ny=cy+R*.03,nr=R*.31;
 for(let k=0;k<6;k++){g.strokeStyle=rgba(mc(C.blue,C.teal,k/6),.34-.03*k);g.lineWidth=R*.011;g.beginPath();const a0=.5+k*.13+.05*Math.sin(t*.4),a1=3.5-k*.17;for(let i=0;i<=50;i++){const u=i/50,th=mix(a0,a1,u),r=nr*(1.16+k*.115)+R*.011*Math.sin(u*21+k*2+t*.7);g[i?'lineTo':'moveTo'](nx+Math.cos(th)*r,ny+Math.sin(th)*r)}g.stroke()}
 for(const v of ves){const th=v.a+.05*Math.sin(t*.35+v.p),r=R*(v.r+.02*Math.sin(t*.5+v.p*2)),x=cx+Math.cos(th)*r,y=cy+Math.sin(th)*r,c=v.c<.55?edge:v.c<.85?C.blue:C.amber,s=R*v.s;
  if(s>R*.009){g.strokeStyle=rgba(c,.55);g.lineWidth=R*.003;g.beginPath();g.arc(x,y,s,0,TAU);g.stroke();dot(x,y,s,c,.14)}else dot(x,y,Math.max(s,.7),c,.5)}
 g.globalCompositeOperation='source-over';
 for(const m of mito){const th=m.a+.04*Math.sin(t*.3+m.p)+w*.12,r=R*(m.r-w*.07),x=cx+Math.cos(th)*r,y=cy+Math.sin(th)*r,L=R*.082*m.s,B=R*.036*m.s,mcx=mc(C.coral,C.amber,w*.6);
  g.save();g.translate(x,y);g.rotate(m.rot+.15*Math.sin(t*.4+m.p));glow(0,0,L*2,mcx,.28);
  g.beginPath();g.roundRect(-L,-B,2*L,2*B,B);g.fillStyle=rgba(mc(mcx,[50,20,40],.62),.92);g.fill();g.strokeStyle=rgba(mcx,.95);g.lineWidth=R*.0055;g.stroke();
  g.beginPath();for(let i=0;i<=30;i++){const u=i/30;g[i?'lineTo':'moveTo'](mix(-L*.78,L*.78,u),Math.sin(u*Math.PI*7)*B*.58)}g.lineWidth=R*.004;g.strokeStyle=rgba(mcx,.75);g.stroke();g.restore()}
 // nucleus
 glow(nx,ny,nr*1.9,C.blue,.4);blob(nx,ny,nr,t*.6+3,80);d=g.createRadialGradient(nx-nr*.3,ny-nr*.35,nr*.05,nx,ny,nr*1.03);
 d.addColorStop(0,'rgba(98,122,232,.96)');d.addColorStop(.7,'rgba(48,62,158,.96)');d.addColorStop(1,'rgba(34,42,118,.97)');g.fillStyle=d;g.fill();g.strokeStyle=rgba([164,184,255],.85);g.lineWidth=R*.007;g.stroke();
 g.globalCompositeOperation='lighter';
 for(const c of chrom){g.strokeStyle=rgba([150,170,255],.34);g.lineWidth=R*.0085;g.lineCap='round';g.beginPath();const P=c.map(([a,b],i)=>[nx+nr*(a+.03*Math.sin(t*.5+i)),ny+nr*(b+.03*Math.cos(t*.45+i*2))]);g.moveTo(...P[0]);for(let i=1;i<5;i++)g.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);g.stroke()}
 glow(nx+nr*.26,ny+nr*.24,nr*.5,[190,170,255],.5);dot(nx+nr*.26,ny+nr*.24,nr*.2,[196,186,255],.5);
 if(o.locus!=null){const gx=nx-nr*.3,gy=ny-nr*.24;glow(gx,gy,nr*.75,C.amber,o.locus);dot(gx,gy,nr*.075,mc([60,70,120],C.amber,o.locus),1)}
 g.restore();
 // bilayer
 g.globalCompositeOperation='lighter';
 blob(cx,cy,R,t);g.strokeStyle=rgba(edge,.18);g.lineWidth=R*.05;g.stroke();
 blob(cx,cy,R*1.004,t);g.strokeStyle=rgba(mc(edge,[255,255,255],.35),.9);g.lineWidth=Math.max(1,R*.0065);g.stroke();
 blob(cx,cy,R*.972,t);g.strokeStyle=rgba(edge,.55);g.lineWidth=Math.max(.8,R*.0045);g.stroke();
 if(R>150)for(let i=0;i<64;i++){const th=i/64*TAU+.02*Math.sin(i*5),r=R*wob(th,t),l=R*(.022+.014*Math.abs(Math.sin(i*7.3)));const x=cx+Math.cos(th)*r,y=cy+Math.sin(th)*r,X=cx+Math.cos(th)*(r+l),Y=cy+Math.sin(th)*(r+l);line(x,y,X,Y,edge,.6,R*.004);dot(X,Y,R*.0062,edge,.9)}
 }else{blob(cx,cy,R,t,40);g.strokeStyle=rgba(edge,.95);g.lineWidth=Math.max(1,R*.05);g.stroke();dot(cx-R*.08,cy,R*.33,C.blue,.85)}
 g.restore()}
// ---------- network
function mkNet(n,seed,k){const r=rng(seed),N=[];let guard=0;while(N.length<n&&guard++<9e4){const p=[r()*2-1,r()*2-1,r()*2-1],q=Math.hypot(...p);if(q>1||N.some(m=>Math.hypot(...m.p.map((v,i)=>v-p[i]))<.23))continue;N.push({p,g:r()<.45,s:.7+r()*.8,ph:r()*9})}
 const E=[],seen={};N.forEach((a,i)=>{N.map((b,j)=>[Math.hypot(...a.p.map((v,q)=>v-b.p[q])),j]).sort((x,y)=>x[0]-y[0]).slice(1,k+1).forEach(([,j])=>{const q=i<j?i+'_'+j:j+'_'+i;if(!seen[q]){seen[q]=1;E.push({i:Math.min(i,j),j:Math.max(i,j),ph:r(),sp:.25+r()*.4})}})});
 const dist=src=>{const D=Array(N.length).fill(99);D[src]=0;for(let it=0;it<30;it++)for(const e of E){D[e.i]=Math.min(D[e.i],D[e.j]+1);D[e.j]=Math.min(D[e.j],D[e.i]+1)}return D};
 return{N,E,dist}}
const NET=mkNet(82,11,3);
const near=(net,p)=>net.N.map((n,i)=>[Math.hypot(...n.p.map((v,q)=>v-p[q])),i]).sort((a,b)=>a[0]-b[0])[0][1];
const SRC=near(NET,[-.75,0,.3]),DS=NET.dist(SRC);
function net(cx,cy,R,t,o={}){const Nn=o.net||NET,a=o.a??1;if(a<=.01)return[];const ang=(o.rot??t*.13),ca=Math.cos(ang),sa=Math.sin(ang),tl=.32,ct=Math.cos(tl),st=Math.sin(tl);
 const P=Nn.N.map(({p})=>{let x=p[0]*ca+p[2]*sa,z=-p[0]*sa+p[2]*ca,y=p[1]*ct-z*st;z=p[1]*st+z*ct;const f=1/(1-.24*z);return[cx+x*R*f,cy+y*R*f,z,f]});
 g.save();g.globalAlpha*=a;g.globalCompositeOperation='lighter';
 const hot=i=>o.wave!=null?ss((o.wave-DS[i])*1.0):0, col=i=>o.grey?mc(C.dim,Nn.N[i].g?C.blue:C.teal,1-o.grey):mc(Nn.N[i].g?C.blue:C.teal,C.amber,hot(i));
 Nn.E.forEach((e,n)=>{const A=P[e.i],B=P[e.j],dp=cl((A[2]+B[2])/4+.6,.15,1),gr=ss((o.grow??1)*1.6-e.ph*.6);if(gr<=0)return;const h=(hot(e.i)+hot(e.j))/2;
  line(A[0],A[1],mix(A[0],B[0],gr),mix(A[1],B[1],gr),mc(col(e.i),col(e.j),.5),dp*(.34+.4*(o.strong||0)+.3*h),R*.0042*(1+(o.strong||0)*.7));
  if(gr>.98&&(o.pulse??1)>0){const u=(t*e.sp+e.ph*7)%1;if(n%2==0)glow(mix(A[0],B[0],u),mix(A[1],B[1],u),R*.034,mc(C.pale,C.amber,h),dp*(o.pulse??1))}});
 P.map((p,i)=>[p,i]).sort((a,b)=>a[0][2]-b[0][2]).forEach(([p,i])=>{const dp=cl(p[2]*.45+.6,.2,1),c=col(i),r=R*.0155*Nn.N[i].s*p[3]*ss((o.grow??1)*2-i/82),h=hot(i);glow(p[0],p[1],r*(4.2+2*h),c,dp*.6);dot(p[0],p[1],r,mc(c,[255,255,255],.3),dp)});
 g.restore();return P}
function molecule(x,y,s,rot,a,c=C.amber){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha*=a;glow(0,0,s*3,c,.45);g.strokeStyle=rgba(c,1);g.lineWidth=s*.2;g.lineJoin='round';g.beginPath();for(let i=0;i<=6;i++)g[i?'lineTo':'moveTo'](Math.cos(i*TAU/6)*s*.75,Math.sin(i*TAU/6)*s*.75);g.stroke();for(const k of[0,2,4]){const u=k*TAU/6;line(Math.cos(u)*s*.75,Math.sin(u)*s*.75,Math.cos(u)*s*1.25,Math.sin(u)*s*1.25,c,1,s*.18);dot(Math.cos(u)*s*1.38,Math.sin(u)*s*1.38,s*.2,c)}g.restore()}
// ---------- layers
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d')};
let main,lay;
function layer(a,fn){if(a<=.004)return;lay.setTransform(1,0,0,1,0,0);lay.globalAlpha=1;lay.globalCompositeOperation='source-over';lay.clearRect(0,0,W,H);const o=g;g=lay;fn();g=o;g.globalAlpha=a;g.drawImage(lay.canvas,0,0);g.globalAlpha=1}
const br=rng(3),bg=[...Array(90)].map(()=>[br()*W,br()*H,1+br()*2.4,br()*9,.3+br()]);
function back(t){const d=g.createRadialGradient(W*.5,H*.45,80,W*.5,H*.5,1200);d.addColorStop(0,'#0d2a35');d.addColorStop(.55,'#081a24');d.addColorStop(1,'#050f17');g.fillStyle=d;g.fillRect(0,0,W,H);
 for(const b of bg)glow((b[0]+t*9*b[4])%W,(b[1]+30*Math.sin(t*.2+b[3])+H)%H,b[2]*5,C.teal,.16);
 const v=g.createRadialGradient(960,540,620,960,540,1200);v.addColorStop(0,'rgba(3,10,16,0)');v.addColorStop(1,'rgba(3,10,16,.55)');g.fillStyle=v;g.fillRect(0,0,W,H)}
const head=(s,t,t0,y=560)=>text(s,140,y,132,ramp(t,t0,.6));
// ---------- timeline
let K,T;
function init(cues){K=cues;const s=i=>K[i].start,w=(i,word,n=0)=>{const m=K[i].words.filter(q=>q.w.toLowerCase().replace(/[^a-z]/g,'')==word);if(!m[n])throw Error(i+word);return m[n].t};
 T={s,scr:w(0,'screen'),off:w(1,'off'),drug:w(1,'drug'),watch:w(1,'watch'),sec:s(2),title:s(3),net:s(4),talk:w(4,'talking'),learn:s(5),mil:w(5,'millions'),chg:s(6),gene:w(6,'gene'),dose:w(6,'dose'),mol:w(6,'molecule'),pred:w(6,'predicts'),whole:w(6,'whole'),sim:s(7),fl:w(7,'flight'),bio:w(7,'biology'),four:s(8),
 dis:s(9),tgt:w(10,'targets'),ind:w(10,'indications'),spd:s(11),tst:s(12),single:w(12,'single'),cost:s(13),f1:w(14,'fewer',0),f2:w(14,'fewer',1),less:w(14,'less'),dec:s(15),lab:w(16,'lab'),cli:w(16,'clinic'),bet:w(16,'better'),imp:s(17),i0:w(18,'discovery'),i1:w(19,'pharmacology'),i2:w(20,'dmpk'),i3:w(21,'safety'),dose2:w(19,'dose'),brk:w(20,'break'),tox:w(21,'toxic'),nr:s(22),every:s(23),count:w(23,'count'),fin:s(24),a:w(24,'discover'),b:w(24,'spend'),c:w(24,'decide'),end:DUR}}
function hero(t){const L=.45;
 const sx=ramp(t,T.scr-1.6,1.9),out=ramp(t,T.title-.5,1.1),fr=sx*(1-out),ctl=ramp(t,T.scr+.45,.8);
 // frame geometry
 const fx=mix(-60,mix(330,150,ctl),fr),fw=mix(W+120,1260,fr),fy=mix(-60,150,fr),fh=mix(H+120,780,fr);
 const hz=ramp(t,T.sim-.4,1.7);
 const lft=ramp(t,T.chg-.5,1.1);
 let cx=mix(mix(fx+fw/2,960,out),1160,lft),cy=mix(fy+fh/2,540,out),R=mix(mix(760,330,sx),mix(430,400,ramp(t,T.net,1)),out);
 cx=mix(cx,960,hz);cy=mix(cy,2230,hz);R=mix(R,1560,hz);
 const warm=win(t,T.watch,T.title+.2,1.2,.9)+win(t,T.whole-.1,T.sim+.6,1.2,1);
 if(fr>.002){g.save();g.fillStyle=`rgba(20,48,58,${.75*fr})`;g.fillRect(0,0,W,H);
  // monitor
  g.fillStyle=rgba([10,27,35],fr);g.beginPath();g.roundRect(fx-18,fy-18,fw+36,fh+36,38);g.fill();g.strokeStyle=rgba([120,170,176],.5*fr);g.lineWidth=2;g.stroke();
  g.fillStyle=rgba([10,27,35],fr);g.beginPath();g.moveTo(fx+fw/2-80,fy+fh+18);g.lineTo(fx+fw/2+80,fy+fh+18);g.lineTo(fx+fw/2+105,fy+fh+88);g.lineTo(fx+fw/2-105,fy+fh+88);g.fill();
  g.beginPath();g.roundRect(fx+fw/2-190,fy+fh+84,380,12,6);g.fill();
  g.beginPath();g.roundRect(fx,fy,fw,fh,22);g.clip();back(t);cell(cx,cy,R,t,{warm,locus:win(t,T.scr,T.title,1,.3)*(1-ramp(t,T.off,.35))});g.restore();
 }else{const org=1-ramp(t,T.net-.1,1.3)*.98;
  // title wash
  cell(cx,cy,R,t,{org:hz>0?mix(org,.55,hz):org,warm:cl(warm)});
  if(t>T.net-.3&&t<T.sim+1.6)net(cx,cy,R*.8,t,{a:ramp(t,T.net-.1,.8)*(1-ramp(t,T.sim,1)),grow:cl((t-T.net)/2),strong:ramp(t,T.mil,2.5),wave:t>T.pred-.2?(t-T.pred+.2)*3.4:null})}
 // controls
 const ca=ctl*(1-ramp(t,T.title-.7,.5));
 if(ca>0){const x=1500,off=ramp(t,T.off,.35);g.save();g.globalAlpha=ca;
  text('Gene',x,360,46);g.beginPath();g.roundRect(x,392,150,76,38);g.fillStyle=rgba(mc(C.amber,[38,66,76],off),1);g.fill();dot(mix(x+112,x+38,off),430,29,[240,248,246]);text('On',x+176,446,40,1-off,{w:500});text('Off',x+176,446,40,off,{w:500,c:'#a9c4c6'});
  const dr=ramp(t,T.drug-.25,.4);g.globalAlpha=ca*mix(.4,1,dr);text('Drug',x,610,46);molecule(x+40,690,30,t*.5,1);text('Added',x+100,706,40,dr,{w:500});g.restore();
  const tm=ramp(t,T.sec-.15,.35);if(tm>0){g.save();g.globalAlpha=ca*tm;const p=cl((t-T.sec)/1);g.lineWidth=9;g.lineCap='round';g.strokeStyle='rgba(120,170,176,.35)';g.beginPath();g.arc(x+36,850,32,0,TAU);g.stroke();g.strokeStyle=rgba(C.amber,1);g.beginPath();g.arc(x+36,850,32,-TAU/4,-TAU/4+TAU*p);g.stroke();text('Seconds',x+100,866,40,1,{w:500});g.restore()}
  for(let i=0;i<16;i++){const u=(t-T.drug+.1-i*.09)/1.7;if(u<=0||u>=1.35)continue;const q=ss(u),r=rng(i+40);const ex=cx+(r()-.5)*R*1.3,ey=cy+(r()-.5)*R*1.3;molecule(mix(x+40,ex,q),mix(690,ey,q)-Math.sin(q*Math.PI)*110*(r()-.2),mix(24,13,q),t*2+i,cl(u*6)*(1-ramp(u,1,.35)))}}
 // title
 const ti=win(t,T.title+.05,T.net+.15,.6,.6);if(ti>0){g.fillStyle=`rgba(5,15,23,${.55*ti})`;g.fillRect(0,0,W,H);text('Virtual cell',960,610,220,ti,{al:'center'})}
 // legend
 const lg=win(t,T.net+.9,T.learn+.1);if(lg>0){glow(170,500,34,C.blue,lg);dot(170,500,12,C.blue,lg);text('Genes',206,516,52,lg);glow(170,590,34,C.teal,lg);dot(170,590,12,C.teal,lg);text('Proteins',206,606,52,lg)}
 // experiments stream
 const ex=win(t,T.learn-.1,T.chg+.2,.8,.9);if(ex>0){g.save();g.globalAlpha=ex;const r=rng(21);for(let i=0;i<1500;i++){const side=i%2?1:-1,col=r()*22|0,row=r()*30|0,hx=960+side*(560+col*18),hy=280+row*18,ph=r(),d=T.mil-.6+ph*3.6,u=(t-d)/1.1,a0=r()*TAU,rr=Math.sqrt(r())*R*.75,c=r()<.5?C.teal:r()<.6?C.blue:C.amber;if(u>=1)continue;const q=ss(u),x=mix(hx,cx+Math.cos(a0)*rr,q),y=mix(hy,cy+Math.sin(a0)*rr,q);dot(x,y,mix(5.2,2.6,q),c,.8*ramp(t,T.learn-.1+Math.abs(hx-960)/2400,.4))}g.restore()}
 // perturbation inputs
 const pa=1-ramp(t,T.sim-.3,.5);[['Gene',T.gene,C.blue],['Dose',T.dose,C.coral],['Molecule',T.mol,C.amber]].forEach(([s,q,c],i)=>{const a=ramp(t,q-.15,.45)*pa;if(a<=0)return;const y=350+i*190,x=170;g.save();g.globalAlpha=a;
  if(i==0){for(let k=0;k<9;k++){const v=k/8*4.4+t*1.3,yy=y-44+k*11;line(x+Math.sin(v)*26,yy,x-Math.sin(v)*26,yy,c,.7,3);dot(x+Math.sin(v)*26,yy,5,C.pale);dot(x-Math.sin(v)*26,yy,5,c)}}
  else if(i==1){g.save();g.translate(x,y);g.rotate(-.7);g.beginPath();g.roundRect(-42,-19,84,38,19);g.fillStyle=rgba(C.pale,1);g.fill();g.beginPath();g.roundRect(-42,-19,42,38,[19,0,0,19]);g.fillStyle=rgba(c,1);g.fill();g.restore()}else molecule(x,y,30,t*.5,1);
  text(s,x+78,y+18,56);g.restore();
  for(let k=0;k<7;k++){const u=(t-q-.25-k*.13)/1;if(u>0&&u<1){const e=ss(u);glow(mix(x+330,cx-R*.62,e),mix(y,cy,e)+Math.sin(e*Math.PI)*(i-1)*50,20,c,Math.sin(u*Math.PI)*pa)}}});
 // flight HUD
 const hd=win(t,T.sim+.7,T.four+.1,.8,.5);if(hd>0){const bank=.09*Math.sin((t-T.sim)*1.0),pit=26*Math.sin((t-T.sim)*.8);g.save();g.globalAlpha=hd;const hc=C.pale;
  g.save();g.translate(960,600);g.rotate(bank);for(let k=-2;k<=2;k++){const y=k*92+pit,l=k==0?330:150;if(k==0){line(-l,y,-90,y,hc,.9,3);line(90,y,l,y,hc,.9,3)}else for(const s of[-1,1]){line(s*90,y,s*(90+l),y,hc,.55,3);line(s*(90+l),y,s*(90+l),y-Math.sign(-k)*-14,hc,.55,3)}}g.restore();
  g.strokeStyle=rgba(C.amber,1);g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(870,600);g.lineTo(925,600);g.lineTo(960,632);g.lineTo(995,600);g.lineTo(1050,600);g.stroke();dot(960,600,5,C.amber);
  for(const s of[-1,1]){const x=960+s*560;line(x,390,x,810,hc,.5,3);for(let k=0;k<15;k++){const y=390+((k*30+t*46*s)%450+450)%450;if(y<=810)line(x,y,x+s*(k%5==0?34:18),y,hc,.6,3)}g.fillStyle=rgba(C.amber,1);g.beginPath();g.moveTo(x-s*4,600);g.lineTo(x-s*28,586);g.lineTo(x-s*28,614);g.fill()}
  g.restore();text('A flight simulator',960,190,96,win(t,T.fl-.1,T.four+.1,.5,.5),{al:'center'});text('for biology',960,290,96,win(t,T.bio-.15,T.four+.1,.4,.5),{al:'center',c:rgba(C.amber,1)})}
}
const FOUR=['Discovery','Speed','Cost','Decisions'];
function four(t){FOUR.forEach((s,i)=>{const a=ramp(t,T.four+.1+i*.28,.6),x=315+i*430;g.save();g.globalAlpha=a;cell(x,500+(1-a)*60,150,t+i*5,{});g.restore();text(s,x,760,58,a,{al:'center'})})}
const T1=near(NET,[.45,-.42,.25]),T2=(()=>{const d=NET.dist(T1);return NET.N.map((n,i)=>[i,n]).filter(([i,n])=>d[i]>=2&&d[i]<=3&&n.p[1]>.25&&n.p[0]>.0).sort((a,b)=>b[1].p[2]-a[1].p[2])[0][0]})();
function discovery(t){head('Discovery',t,T.dis-.05);const R=430+30*ramp(t,T.dis,6),P=net(1290,540,R,t,{grey:.62,rot:.12+(t-T.dis)*.05,strong:.2,pulse:.35});
 [[T1,T.tgt,'New target',C.amber,-1],[T2,T.ind,'New indication',C.coral,1]].forEach(([i,q,s,c,d])=>{const a=ramp(t,q-.1,.5);if(a<=0)return;const[x,y]=P[i];g.save();g.globalCompositeOperation='lighter';
  NET.E.forEach(e=>{if(e.i==i||e.j==i){const o=P[e.i==i?e.j:e.i];line(x,y,mix(x,o[0],a),mix(y,o[1],a),c,.9,4)}});glow(x,y,130*a,c,.8);dot(x,y,17*a,mc(c,[255,255,255],.45));g.restore();const rp=(t-q)/1.1;if(rp>0&&rp<1){g.strokeStyle=rgba(c,1-rp);g.lineWidth=3;g.beginPath();g.arc(x,y,20+110*ss(rp),0,TAU);g.stroke()}
  g.save();g.globalAlpha=a;g.font='600 44px IS';const tw=g.measureText(s).width,bx=d<0?x+34:x-tw/2-22,by=d<0?y-32:y+44;g.fillStyle='rgba(5,15,23,.88)';g.beginPath();g.roundRect(bx,by,tw+44,64,32);g.fill();g.strokeStyle=rgba(c,.9);g.lineWidth=2.5;g.stroke();g.restore();text(s,bx+22,by+47,44,a)})}
const HIT=new Set([417,1033,1502,2210,777,1893]);
function speed(t){const n=58,m=46,sp=21,x0=670,y0=68,sg=ramp(t,T.single-.35,.8),px=x0+34*sp,py=540;
 const front=(t-T.spd-.15)/Math.max(1.6,T.single-T.spd-.9);
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const id=j*n+i,h=Math.sin(id*127.1)*43758.5%1,q=i/n*.85+Math.abs(h)*.12,a=cl((front-q)*14),x=x0+i*sp,y=y0+j*sp+0,hit=Math.abs(h)>.985;
  g.globalAlpha=1-sg;if(a<=0){dot(x,y,2,C.dim,.5);continue}const fl=cl(1-(front-q)*7);const c=hit?C.amber:mc([38,120,122],C.pale,fl);if(hit||fl>.2)glow(x,y,hit?26:16,c,hit?.9*a:.5*fl);dot(x,y,hit?7.5:6*a,c,1);if(!hit)dot(x-.5,y,2,C.blue,.9)}
 g.globalAlpha=1;head('Speed',t,T.spd-.05);
 if(sg>0){const cx=1290,cy=540;g.save();g.globalAlpha=sg;const s=mix(.7,1,sg);g.translate(cx,cy);g.scale(s,s);dish(0,0,250,t,1);g.restore();text('One lab experiment',cx,900,52,ramp(t,T.single+.1,.5),{al:'center'})}}
function dish(x,y,R,t,lit){g.save();glow(x,y,R*1.7,C.amber,.3*lit);g.beginPath();g.arc(x,y,R,0,TAU);g.fillStyle='rgba(190,230,230,.09)';g.fill();g.strokeStyle='rgba(214,240,238,.9)';g.lineWidth=5;g.stroke();g.beginPath();g.arc(x,y,R*.92,0,TAU);g.strokeStyle='rgba(214,240,238,.35)';g.lineWidth=3;g.stroke();const r=rng(5);for(let i=0;i<34;i++){const a=r()*TAU,q=Math.sqrt(r())*R*.78,s=R*(.035+r()*.05);cell(x+Math.cos(a)*q,y+Math.sin(a)*q,s,t+i,{warm:lit*.9})}g.restore()}
// cost tree
const TR=(()=>{const r=rng(29),B=[];const go=(x,y,d,sp,main)=>{if(d==5)return;const n=main?3:(r()<.55?2:1);for(let i=0;i<n;i++){const mn=main&&i==1,nx=x+220,ny=y+(main?(i-1)*sp:(i-(n-1)/2)*sp)+(mn?(r()-.5)*50:(r()-.5)*24);const dead=!mn&&(d>=3||r()<.42);B.push({x,y,nx,ny,d,main:mn,dead,o:r()});if(!dead)go(nx,ny,d+1,sp*.52,mn)}};go(690,540,0,235,true);return B})();
function cost(t){head('Cost',t,T.cost-.05);const f=(t-T.cost)/1.5*5;
 const end=T.less+.9;TR.forEach(b=>{const u=ss(f-b.d);if(u<=0)return;const cut=b.main?0:ramp(t,mix(T.f1,end-.5,(4-b.d)*.19+b.o*.12),.55),c=b.main?mc(C.teal,C.amber,ramp(t,T.f2,1)):C.dim;const a=(1-cut*.93);if(a<.02)return;
  g.strokeStyle=rgba(b.main?c:[120,160,170],a*(b.main?1:.75));g.lineWidth=b.main?mix(5,9,ramp(t,T.f1,1.5)):4;g.lineCap='round';g.beginPath();const ex=mix(b.x,b.nx,u);for(let i=0;i<=16;i++){const v=i/16*u,x=mix(b.x,b.nx,v),y=mix(b.y,b.ny,ss(v));g[i?'lineTo':'moveTo'](x,y)}g.stroke();
  if(u>.95){if(b.dead){const s=11;g.globalAlpha=a;line(b.nx-s,b.ny-s,b.nx+s,b.ny+s,C.coral,1,5);line(b.nx+s,b.ny-s,b.nx-s,b.ny+s,C.coral,1,5);g.globalAlpha=1}else{if(b.main)glow(b.nx,b.ny,46,c,.7);dot(b.nx,b.ny,b.main?13:8,b.main?mc(c,[255,255,255],.3):C.dim,a)}}});
 cell(690,540,44,t,{});const m=TR.filter(b=>b.main).pop(),w=ramp(t,T.less,.7);if(w>0){const q=(t*.9)%1;g.strokeStyle=rgba(C.amber,(1-q)*w);g.lineWidth=4;g.beginPath();g.arc(m.nx,m.ny,18+60*q,0,TAU);g.stroke()}}
function decisions(t){text('Smarter',140,500,132,ramp(t,T.dec+.2,.6));text('decisions',140,630,132,ramp(t,T.dec+.35,.6));
 const S=[[880,'Virtual cell',T.dec+.5],[1270,'Lab',T.lab-.15],[1660,'Clinic',T.cli-.15]],y=520;
 for(let i=0;i<2;i++){const u=ramp(t,S[i+1][2]-.5,.7);line(S[i][0]+128,y,S[i+1][0]-128,y,C.dim,.35*ramp(t,T.dec+.6,.5),4);if(u>0)line(S[i][0]+128,y,mix(S[i][0]+128,S[i+1][0]-128,u),y,C.amber,.95,6);
  for(let k=0;k<5;k++){const q=((t*.5+k/5)%1);glow(mix(S[i][0]+128,S[i+1][0]-128,q),y,26,C.amber,u*Math.sin(q*Math.PI))}}
 S.forEach(([x,s,q],i)=>{const a=ramp(t,q,.5),b=ramp(t,T.dec+.55+i*.12,.5);g.save();g.globalAlpha=b;
  g.strokeStyle=rgba(C.dim,.6);g.lineWidth=4;g.beginPath();g.arc(x,y,108,0,TAU);g.stroke();
  if(i==0)cell(x,y,84,t,{});else{g.globalAlpha=b*mix(.3,1,a);const c=mc(C.dim,C.pale,a);g.strokeStyle=rgba(c,1);g.lineWidth=6;g.lineJoin='round';g.lineCap='round';
   if(i==1){g.beginPath();g.moveTo(x-17,y-58);g.lineTo(x-17,y-14);g.lineTo(x-50,y+44);g.quadraticCurveTo(x-54,y+56,x-40,y+56);g.lineTo(x+40,y+56);g.quadraticCurveTo(x+54,y+56,x+50,y+44);g.lineTo(x+17,y-14);g.lineTo(x+17,y-58);g.stroke();line(x-27,y-58,x+27,y-58,c,1,6);g.beginPath();g.moveTo(x-32,y+16);g.lineTo(x+32,y+16);g.lineTo(x+46,y+46);g.lineTo(x-46,y+46);g.fillStyle=rgba(C.teal,.8*a);g.fill()}
   else{dot(x,y-30,22,mc(C.dim,C.amber,a),1);g.beginPath();g.moveTo(x-44,y+56);g.quadraticCurveTo(x-44,y+6,x,y+6);g.quadraticCurveTo(x+44,y+6,x+44,y+56);g.closePath();g.stroke()}}
  g.restore();
  const n=28,fill=i==0?1:ramp(t,i==1?T.lab:T.cli,1.1)*.55+ramp(t,T.bet-.1,1.2)*.45;for(let k=0;k<n;k++){const on=cl(fill*n-k);if(on<=0||b<.5)continue;const th=-TAU/4+k/n*TAU,r=mix(230,108,ss(on));glow(x+Math.cos(th)*r,y+Math.sin(th)*r,20,C.amber,.6*on);dot(x+Math.cos(th)*r,y+Math.sin(th)*r,6.5,C.amber,on)}
  text(s,x,y+200,48,mix(b*.5,1,i?a:b),{al:'center'})})}
function impact(t){const q=[T.i0,T.i1,T.i2,T.i3].map(x=>x-.35),nm=['Discovery','Pharmacology','DMPK','Safety'],X=1360,Y=540;
 const act=i=>ramp(t,q[i],.5)*(i<3?1-ramp(t,q[i+1],.5):1);
 nm.forEach((s,i)=>{const on=act(i),a=ramp(t,T.imp-.1+i*.13,.5);text(s,190,330+i*160,100,a*1,{c:rgba(mc([104,140,150],[238,247,245],on),1)});if(on>.01){g.fillStyle=rgba(C.amber,on);g.beginPath();g.roundRect(140,330+i*160-72*(.5+on*.5),10,72*on,5);g.fill()}});
 const idle=1-ramp(t,q[0],.5);if(idle>0){g.globalAlpha=idle*ramp(t,T.imp-.1,.6);cell(X,Y,330,t,{});g.globalAlpha=1}
 const V=[()=>{const P=net(X,Y,390,t,{grey:.55,rot:.3+(t-q[0])*.06,pulse:.4}),pk=[T1,T2,near(NET,[-.3,-.35,.5])],k=ramp(t,T.i0+.7,.9);pk.forEach((i,n)=>{const[x,y]=P[i],s=n==0;const r=mix(90,44,k);if(s)glow(x,y,150*k,C.amber,.9);dot(x,y,s?19:12,mc(C.dim,C.amber,s?1:.45),1);g.strokeStyle=rgba(s?C.amber:C.dim,k);g.lineWidth=s?6:3;g.beginPath();g.arc(x,y,s?r:r*.7,0,TAU);g.stroke();if(s)for(let h=0;h<4;h++){const u=h*TAU/4;line(x+Math.cos(u)*(r-12),y+Math.sin(u)*(r-12),x+Math.cos(u)*(r+20),y+Math.sin(u)*(r+20),C.amber,k,6)}})},
 ()=>{const x0=1010,x1=1830,y0=800,y1=330,p=kf(t,[[q[1]+.4,0],[T.dose2+.7,1]]),f=u=>1/(1+Math.exp(-(u-.5)*11));line(x0,y0,x1,y0,C.dim,.9,4);line(x0,y0,x0,y1-60,C.dim,.9,4);
   g.strokeStyle=rgba(C.amber,1);g.lineWidth=9;g.lineCap='round';g.beginPath();for(let i=0;i<=80;i++){const u=i/80*p;g[i?'lineTo':'moveTo'](mix(x0+30,x1-30,u),mix(y0-26,y1,f(u)))}g.stroke();
   for(let i=0;i<5;i++){const u=.06+i*.22,a=ramp(p,u-.03,.1),x=mix(x0+30,x1-30,u),y=mix(y0-26,y1,f(u));if(a>0){g.globalAlpha=a;cell(x,y,62*(.6+.4*a),t+i*3,{warm:f(u)});g.globalAlpha=1}}
   text('Dose',(x0+x1)/2,868,46,1,{al:'center',w:500});g.save();g.translate(x0-34,560);g.rotate(-TAU/4);text('Cell response',0,0,46,1,{al:'center',w:500});g.restore()},
 ()=>{for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++){const x=X+(c+(r&1)*.5)*230,y=Y+r*199;if(Math.hypot(x-X,y-Y)>390)continue;const m=!r&&!c;g.beginPath();for(let k=0;k<6;k++){const th=k*TAU/6+TAU/12;g[k?'lineTo':'moveTo'](x+Math.cos(th)*122,y+Math.sin(th)*122)}g.closePath();g.fillStyle=m?'rgba(150,74,62,.6)':'rgba(116,56,54,.38)';g.fill();g.lineJoin='round';g.strokeStyle=rgba(C.coral,m?.95:.55);g.lineWidth=m?5:3;g.stroke();glow(x,y,70,C.blue,.5);dot(x,y,m?0:26,C.blue,.75)}
   for(let i=0;i<7;i++){const u=((t-q[2])*.42-i*.2);if(u<0)continue;const v=u%1.4;if(v>1)continue;const sp=v<.5;const yy=Y+((i*37)%7-3)*34;if(sp)molecule(mix(X-470,X,ss(v*2)),mix(yy,Y,ss(v*2)),24,t*1.5+i,cl(v*8));else{const e=ss((v-.5)*2),al=1-ramp(v,.88,.12);for(const s of[-1,1]){const x=mix(X,X+470,e),y=mix(Y,Y+s*170+((i*37)%7-3)*10,e);g.globalAlpha=al;glow(x,y,46,s>0?C.teal:C.amber,.6);g.strokeStyle=rgba(s>0?C.teal:C.amber,1);g.lineWidth=5;g.beginPath();for(let k=0;k<=3;k++){const th=k*TAU/6+t*2;g[k?'lineTo':'moveTo'](x+Math.cos(th)*18,y+Math.sin(th)*18)}g.stroke();g.globalAlpha=1}}}
   glow(X,Y,130,C.coral,.5+.2*Math.sin(t*5));text('Liver cells',X,945,46,1,{al:'center',w:500})},
 ()=>{const k=ramp(t,T.tox-.2,.6);for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=X-270+c*270,y=Y-262+r*262,bad=r==1&&c==2;if(bad){glow(x,y,230,C.coral,.75*k);cell(x+Math.sin(t*22)*3*k,y,mix(108,92,k),t*(1),{});g.save();blob(x,y,100,t);g.fillStyle=rgba(C.coral,.5*k);g.fill();g.restore();g.strokeStyle=rgba(C.coral,k);g.lineWidth=7;g.beginPath();g.arc(x,y,mix(170,126,k),0,TAU);g.stroke();
    g.globalAlpha=k;g.fillStyle=rgba(C.coral,1);g.beginPath();g.arc(x+92,y-92,34,0,TAU);g.fill();text('!',x+92,y-75,50,1,{al:'center',w:700,c:'#0a1b23'});g.globalAlpha=1}else cell(x,y,108,t+r*4+c,{})}}];
 V.forEach((f,i)=>{const a=act(i);if(a>.01){const o=lay2||(lay2=mk()),p=g;o.setTransform(1,0,0,1,0,0);o.globalAlpha=1;o.globalCompositeOperation='source-over';o.clearRect(0,0,W,H);g=o;f();g=p;g.globalAlpha=a;g.drawImage(o.canvas,0,0);g.globalAlpha=1}})}
let lay2;
function together(t){const j=ramp(t,T.nr-.2,.9),lx=mix(760,520,j),rx=mix(1160,1400,j),y=490;
 for(let k=0;k<26;k++){const q=((t*.33+k/26)%1),d=k%2?1:-1,u=d>0?q:1-q;glow(mix(lx+290,rx-280,u),y+d*34+Math.sin(u*9+k)*12,22,d>0?C.teal:C.amber,Math.sin(q*Math.PI)*j)}
 cell(lx,y,260,t,{});
 g.save();g.beginPath();g.roundRect(rx-270,y-190,540,380,30);g.fillStyle='rgba(190,230,230,.08)';g.fill();g.strokeStyle='rgba(214,240,238,.85)';g.lineWidth=4;g.stroke();
 for(let i=0;i<24;i++){const x=rx-215+(i%6)*86,yy=y-128+(i/6|0)*86,a=ramp(t,T.every-.1+i*Math.max(.03,(T.count-T.every)/24),.35);g.beginPath();g.arc(x,yy,33,0,TAU);g.strokeStyle=rgba(mc(C.dim,C.amber,a),1);g.lineWidth=4;g.stroke();if(a>0){glow(x,yy,64,C.amber,.4*a);cell(x,yy,24*a,t+i,{warm:.9})}}g.restore();
 text('Virtual cell',lx,870,52,j,{al:'center'});text('Lab',rx,870,52,j,{al:'center'})}
function finale(t){const a=ramp(t,T.fin-.2,1);cell(1430,540,mix(300,420,ramp(t,T.fin-.2,4)),t,{});net(1430,540,mix(300,420,ramp(t,T.fin-.2,4))*.8,t,{a:.35});
 [['Discover faster',T.a],['Spend smarter',T.b],['Decide better',T.c]].forEach(([s,q],i)=>text(s,140,400+i*165,116,ramp(t,q-.1,.55)))}
function draw(t){g=main;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';back(t);
 const X=.55,b=[T.four,T.dis,T.spd,T.cost,T.dec,T.imp,T.nr,T.fin].map(x=>x-.3);
 if(t<b[0]+X)layer(1-ramp(t,b[0],X),()=>hero(t));
 [four,discovery,speed,cost,decisions,impact,together,finale].forEach((f,i)=>{const s=b[i],e=b[i+1]??1e9;if(t>s&&t<e+X)layer(ramp(t,s+.12,X)*(1-ramp(t,e,X*.8)),()=>f(t))});
 const k=1-ramp(t,0,.9)+ramp(t,T.end-1,.95);if(k>0){g.fillStyle=`rgba(4,12,18,${cl(k)})`;g.fillRect(0,0,W,H)}}
let DUR;async function boot(j){await document.fonts.load('600 40px IS');await document.fonts.load('500 40px IS');DUR=j.dur;main=mk();lay=mk();init(j.cues)}
function shot(t){draw(t);return main.canvas.toDataURL('image/jpeg',.94).slice(23)}
