const fill=v=>{const[t=0,a=0,f=0,p1=0,q1=0,p2=p1,q2=q1,a2=a,f2=f,ft=0,sb=0]=v;return[t,a,f,p1,q1,p2,q2,a2,f2,ft,sb]}
const mv=(ms,fr,o)=>({ms,fr:fr.map(fill),...o})
const WALK=[[3,-25,-10,25,10,-25,-35,25,15],[3,25,15,-25,-35,25,10,-25,-10]]
export const MOVES={
'squat':mv(3000,[[0,90,90],[30,90,90,80,-10]]),
'push-up':mv(2600,[[70,0,0,-70,-70],[82,-75,60,-82,-82]]),
'glute bridge':mv(3000,[[-90,90,90,135,45],[-125,90,90,105,15]]),
'reverse lunge':mv(3200,[[0],[0,0,0,88,0,-10,-110]]),
'bird dog':mv(3500,[[90,0,0,0,-90,0,-90],[90,90,90,0,-90,-90,-90,0,0]]),
'plank':mv(1,[[80,0,90,-80,-80]]),
'jalan di tempat':mv(1400,[[0,-25,-10,50,-10,0,0,35,70],[0,35,70,0,0,50,-10,-25,-10]]),
'marching knee raise':mv(1600,[[0,-30,-10,100,0,0,0,40,80],[0,40,80,0,0,100,0,-30,-10]]),
'jumping jack (low impact)':mv(1800,[[0],[0,170,170,18,18,-18,-18]]),
'step touch':mv(1600,[[0,25,60,22,22,0,0,-10,40],[0,-10,40,0,0,22,22,25,60]]),
'jalan cepat di tempat':mv(1100,[[5,-35,40,60,-15,0,0,45,95],[5,45,95,0,0,60,-15,-35,40]]),
'peregangan hamstring':mv(1,[[100,20,20,0,0]]),
'high knees':mv(700,[[5,-40,40,105,-10,0,0,45,100],[5,45,100,0,0,105,-10,-40,40]]),
'quick feet':mv(500,[[10,-30,50,8,-50,0,0,40,80],[10,40,80,0,0,8,-50,-30,50]]),
'lateral shuffle':mv(1200,[[20,40,70,45,-35,45,-35,-20,40],[20,-20,40,55,-40,30,-25,40,70]]),
'skater step':mv(1400,[[25,-50,-10,30,-25,-50,-85,60,100],[25,60,100,-50,-85,30,-25,-50,-10]]),
'mountain climber':mv(800,[[70,0,0,55,-60,-70,-70],[70,0,0,-70,-70,55,-60]]),
'sprint di tempat':mv(600,[[10,45,110,95,-40,-30,-80,-50,-20],[10,-50,-20,-30,-80,95,-40,45,110]]),
'incline push-up':mv(2600,[[60,0,0,-60,-60],[72,-75,60,-72,-72]],{b:1}),
'backpack row':mv(2400,[[65,0,0,10,-20],[65,-110,-10,10,-20]],{w:1}),
'hip hinge':mv(3000,[[0],[70,10,10,20,-10]]),
'calf raise':mv(1800,[[0],[0,0,0,0,0,0,0,0,0,70]]),
'farmer carry':mv(1400,[[0,0,0,22,8,-22,-35],[0,0,0,-22,-35,22,8]],{w:1}),
'cat-cow':mv(3200,[[95,0,0,0,-90,0,-90,0,0,0,12],[80,0,0,0,-90,0,-90,0,0,0,-12]]),
'child’s pose':mv(1,[[100,90,90,70,-90]]),
'butterfly stretch':mv(1,[[15,-8,-8,80,-88]]),
'hip flexor stretch':mv(1,[[0,20,60,90,0,-5,-90]]),
'hamstring stretch':mv(1,[[100,-5,-5,19,19,10,-25]]),
'shoulder mobility':mv(4000,[[0],[0,90,90],[0,180,180],[0,270,270],[0,360,360]]),
'jalan santai':mv(1600,WALK),'jalan cepat':mv(1000,WALK),
'jogging ringan':mv(800,[[8,-40,-30,50,-15,-25,-75,40,100],[8,40,100,-25,-75,50,-15,-40,-30]]),
'peregangan':mv(1,[[-5,170,170,0,0]])}
export const skel=v=>{const[t,a,f,p1,q1,p2,q2,a2,f2,ft,sb]=v,r=x=>x*Math.PI/180,d=x=>[Math.sin(r(x)),Math.cos(r(x))],jt=(P,A,L)=>{const k=d(A);return[P[0]+k[0]*L,P[1]+k[1]*L]}
 const H=[0,0],u=[Math.sin(r(t)),-Math.cos(r(t))],S=[u[0]*36,u[1]*36],Hd=[S[0]+u[0]*11,S[1]+u[1]*11]
 const arm=(A,F)=>{const E=jt(S,A,18);return[E,jt(E,F,16)]},leg=(P,Q)=>{const K=jt(H,P,30),A_=jt(K,Q,30),k=d(Q+90-ft);return[K,A_,[A_[0]+k[0]*10,A_[1]+k[1]*10]]}
 return{H,S,Hd,u,sb,arms:[arm(a,f),arm(a2,f2)],legs:[leg(p1,q1),leg(p2,q2)]}}
export const pose=(fr,ms,now)=>{const n=fr.length;if(n===1)return fr[0];const ph=(now%ms)/ms;if(n===2){const k=(1-Math.cos(2*Math.PI*ph))/2;return fr[0].map((x,i)=>x+(fr[1][i]-x)*k)}const s=ph*(n-1),i=Math.min(Math.floor(s),n-2),k=s-i;return fr[i].map((x,j)=>x+(fr[i+1][j]-x)*k)}
const fillF=v=>{const[lean=0,aR=0,fR=aR,aL=aR,fL=fR,pR=0,qR=pR,pL=pR,qL=qR,kt=1,ks=1,lift=0]=v;return[lean,aR,fR,aL,fL,pR,qR,pL,qL,kt,ks,lift]}
const F=(k,ms,fr,df)=>{MOVES[k].f={ms,fr:fr.map(fillF)};MOVES[k].df=df}
F('squat',3000,[[0,10,10],[0,10,10,10,10,16,0,16,0,.55]],0)
F('jumping jack (low impact)',1800,[[0],[0,165,165,165,165,20,20,20,20]],1)
F('step touch',1600,[[0,20,50,-5,15,25,25,0,0],[0,-5,15,20,50,0,0,25,25]],1)
F('lateral shuffle',1200,[[-10,40,70,40,70,35,20,15,10,.65],[10,40,70,40,70,15,10,35,20,.65]],1)
F('skater step',1400,[[15,-30,10,60,100,10,5,-25,-10,.8],[-15,60,100,-30,10,-25,-10,10,5,.8]],1)
F('shoulder mobility',2400,[[0],[0,170,170]],0)
F('butterfly stretch',1,[[0,15,25,15,25,70,-90,70,-90]],1)
F('peregangan',2600,[[-14,194,194,166,166],[14,166,166,194,194]],1)
F('calf raise',1800,[[0,5,5],[0,5,5,5,5,0,0,0,0,1,1,9]],1)
export const skelF=v=>{const[lean,aR,fR,aL,fL,pR,qR,pL,qL,kt,ks,lift]=v,r=x=>x*Math.PI/180,jt=(P,A,L,g)=>[P[0]+g*Math.sin(r(A))*L,P[1]+Math.cos(r(A))*L]
 const u=[Math.sin(r(lean)),-Math.cos(r(lean))],n=[Math.cos(r(lean)),Math.sin(r(lean))],H=[0,0],S=[u[0]*36,u[1]*36],Hd=[S[0]+u[0]*12,S[1]+u[1]*12]
 const arm=(g,a,f)=>{const sh=[S[0]+g*n[0]*11,S[1]+g*n[1]*11],E=jt(sh,a,18,g);return[sh,E,jt(E,f,16,g)]},leg=(g,p,q)=>{const h=[g*6,0],K=jt(h,p,30*kt,g);return[h,K,jt(K,q,30*ks,g)]}
 return{H,S,Hd,lift,arms:[arm(1,aR,fR),arm(-1,aL,fL)],legs:[leg(1,pR,qR),leg(-1,pL,qL)]}}
