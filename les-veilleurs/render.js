'use strict';
const $=id=>document.getElementById(id);
let cvs=$('scene'),ctx=cvs.getContext('2d',{alpha:false}),fxC=$('labels'),lc=fxC.getContext('2d'),vw,vh,zoom,cx,cy,sw,sh,dpr,view=[],uiScale=1,aa=0;
function resize(){
 sw=window.innerWidth;sh=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,2);
 uiScale=sw>sh?clamp(Math.min(sw/1100,sh/630),.74,1.24):clamp(sw/405,.78,1.2);
 document.documentElement.style.setProperty('--u',uiScale+'px');
 let aspect=sw/sh;
 zoom=aspect>=1?Math.max(sw/760,Math.min(sw/575,sh/284)):Math.max(sh/650,sw/266);
 if(aspect<1&&sw>=670)zoom=sw/406;
 if(aspect>=1&&sh>sw*.63)zoom=sw/524;
 vw=cvs.width=round(sw/zoom);vh=cvs.height=round(sh/zoom);
 fxC.width=round(sw*dpr);fxC.height=round(sh*dpr);
 lc.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
}
resize();window.addEventListener('resize',resize);
const treeKeys=['pine','fir','birch','stump','snag','palm','embertree','frostpine','relictree'],campKeys=obstacles.concat('fence',newPlaces);
const lightCache=new Map();
function halo(c,x,y,r,color,k=1){
 let g=lightCache.get(color);
 if(!g){g=mk(128,128);let u=g.getContext('2d'),l=u.createRadialGradient(64,64,0,64,64,64);l.addColorStop(0,color);l.addColorStop(.34,color+'8a');l.addColorStop(.63,color+'37');l.addColorStop(1,color+'00');u.fillStyle=l;u.fillRect(0,0,128,128);lightCache.set(color,g)}
 let a=c.globalAlpha;c.globalAlpha=a*k;c.drawImage(g,x-r,y-r,r*2,r*2);c.globalAlpha=a
}
function cast(o,x,y){
 const c=ctx,col='#092f38',w=o.r,h=o.h;
 if(o.k==='hero'&&s.boatMode)return;
 if(treeKeys.includes(o.k)&&o.k!=='stump'){
 c.save();c.transform(1,-.06,-.49,-.41,x,y-1);
 c.globalAlpha=.35;
 Trees.draw(c,o.k,0,0,o.v);c.restore();
 c.save();c.globalAlpha=.28;oval(c,col,x+6,y-2,w*2.65,w);c.restore()
 }else if(campKeys.includes(o.k)&&o.k!=='fire'){
 oval(c,'#22241ea0',x+5,y-o.ry*.58,w+4,o.ry*.89);
 poly(c,'#0e223651',x-w,y-5,x-w+h*.36,y-h*.33,x+w+h*.53,y+7,x+w*.7,y+h*.34,x-3,y+1)
 }else if(o.k==='hero'||o.mob){
 oval(c,'#1521266b',x+5,y-1,o.k==='guardian'?24:11,4);
 oval(c,'#120d168c',x,y-1,8,3);
 }else{
 let a=o.r||Math.min(14,h*.72);oval(c,'#102b2969',x+2,y,a+1,a*.36);oval(c,'#171c2077',x,y-1,a*.8,a*.32)
 }
}
function plant(o,x,y){
 const c=ctx,tree=treeKeys.includes(o.k),span=(tree?45:o.r+11)+(s.boatMode?22:0);
 const dx=Math.abs(o.x-s.x);
 if(o.y>s.y&&o.y-o.h-8<s.y&&dx<span)c.globalAlpha=.23+.77*clamp((dx/span-.48)/.52,0,1);
 if(o.builtPart)Build.draw(c,o,x,y,t);
 else if(extraLoot.includes(o.k))ItemArt.draw(c,o.k,x-10,y-20,21);
 else if(tree)Trees.draw(c,o.k,x,y,o.v);
 else if(campKeys.includes(o.k))Camp.draw(c,o.k,x,y,t,o.k==='fire'||o.k==='crate'&&s.used[o.id]>s.minutes||o.k==='tower'&&(s.relays.includes(o.site)||o.site===4&&s.won));
 else c.drawImage(Ground.obj(o),x-31,y-39);
 c.globalAlpha=1;
}
const rays=Array.from({length:11},(_,i)=>[Math.sin(i*18.6)*.53,(i%3===0?36:8)+9*Math.sin(i*2.43)]);
function weather(c,n){
 let p=c.globalCompositeOperation;
 if(n<1){
 c.globalCompositeOperation='screen';
 let g=c.createLinearGradient(0,0,0,vh*.92);
 g.addColorStop(0,'#ffec92');g.addColorStop(.56,'#ffdd79a0');g.addColorStop(1,'#ffdf7200');
 for(let i=0;i<rays.length;i++){
 let [off,width]=rays[i],x=vw*(.23+off*.9)+Math.cos(t*.17+i*29)*6;
 c.globalAlpha=(1-n)*(.035+(i%4)*.019);
 let w=width*vw/540;poly(c,g,x,0,x+w,0,x+vh*.71+w*1.6,vh,x+vh*.71-w*.2,vh)
 }
 c.globalAlpha=1;halo(c,vw*.15,0,vw*.39,'#ffdb73',.19*(1-n));halo(c,vw*.46,vh*.39,112,'#ffce64',.08*(1-n));
 c.globalCompositeOperation=p
 }
 let dusk=Math.max(0,1-Math.abs(18.6-hour())*.64,1-Math.abs(5.8-hour())*.76);
 if(dusk>.02){c.globalAlpha=dusk*.26;rect(c,'#d66839',0,0,vw,vh);c.globalAlpha=1}
 if(n>0){
 c.globalAlpha=n*.62;rect(c,'#101937',0,0,vw,vh);c.globalAlpha=1;
 c.globalCompositeOperation='screen';halo(c,s.x-cx,s.y-cy-16,66*(1+Gear.bonus('torch')),count('torch')?'#ffbd55':'#a0d4ff',n*(count('torch')?.39:.18));c.globalCompositeOperation=p
 }
 let x=X+43-cx,y=Y+6-cy;
 if(x>-160&&y>-160&&x<vw+160&&y<vh+160){
 c.globalCompositeOperation='screen';halo(c,x,y-12,54+3*Math.sin(t*7)+n*49,'#ff8026',.4+n*.44);halo(c,x,y-15,19,'#ffae22',.48);
 halo(c,x-113,y-57,24+n*36,'#ff9233',.21+n*.48);c.globalCompositeOperation=p;
 for(let i=0;i<13;i++){
 let q=(i*.267+t*(.57+i%4*.06))%1,bx=x+Math.sin(i*12+q*7)*6+q*q*8,by=y-15-q*37;
 c.globalAlpha=1-q;rect(c,i%2?'#ffef9d':'#ff922f',bx,by,1,1+q);c.globalAlpha=1
 }
 }
 for(let i=0;i<44;i++){
 let x=((Math.sin(i*12.193)*4201+t*5+Math.sin(t*.53+i)*8-cx)%vw+vw)%vw,y=((i*487-t*2+Math.cos(i*4.3+t*.7)*8-cy)%vh+vh)%vh;
 let q=.5+.5*Math.sin(i*82+t*(1+i%3*.57));if(q<.18)continue;
 c.globalAlpha=q*.85;if(i%3===1||n>.2)halo(c,x,y,4,'#ffdb55',.3+n*.36);rect(c,n>.3?'#c5ff87':'#fff496',x,y,i%6===0?2:1,1);c.globalAlpha=1
 }
}
function sweep(x,y,attack){
 let a=angle+(1-attack)*2.1-.85;
 ctx.save();ctx.translate(x,y-14);ctx.rotate(a);
 let weapon=Gear.current(),reach={knife:.84,club:1.16,trident:1.52,sabre:1.19}[weapon]||1;
 ctx.scale(reach,reach);
 ctx.globalAlpha=Math.min(1,attack*2);
 ctx.beginPath();ctx.arc(0,0,33,-1.7,.54);ctx.arc(0,0,26,.54,-1.68,true);ctx.fillStyle=weapon==='trident'?'#65ffffa2':weapon==='sabre'?'#ff8b9099':'#ffdc8388';ctx.fill();
 ctx.beginPath();ctx.arc(0,0,35,-1.2,.54);ctx.arc(0,0,32,.54,-1.22,true);ctx.fillStyle='#fff4bf';ctx.fill();
 ctx.rotate(Math.PI/4);ItemArt.draw(ctx,weapon,0,-26,25);ctx.restore()
}
// La traînée garde les derniers virages et s'efface quand le voilier s'arrête.
const boatTrail=[];
let boatFacing=1;
function sail(x,y){
 const last=boatTrail[boatTrail.length-1],gap=last?dist(s,last):0;
 if(gap>58)boatTrail.length=0;
 if(!boatTrail.length||gap>=4){
   let a=last&&gap<=58?Math.atan2(s.y-last.y,s.x-last.x):0;
   boatTrail.push({x:s.x,y:s.y,time:t,dx:Math.sin(a),dy:-Math.cos(a)})
 }
 while(boatTrail.length>26||boatTrail.length&&t-boatTrail[0].time>.56)boatTrail.shift();
 for(let p of boatTrail){
   let age=(t-p.time)/.56,r=6+age*22;
   ctx.globalAlpha=.79*(1-age);
   for(let side of [-1,1]){
     let u=p.x-cx+p.dx*side*r,v=p.y-cy+4+p.dy*side*r*.66;
     oval(ctx,'#72dada',u,v,6,2.1);
     rect(ctx,'#e3fffd',u-2+Math.sin(p.time*18)*3,v-1,4,1);
     rect(ctx,'#b7fff8',u+4*side,v+2,2,1)
   }
 }
 ctx.globalAlpha=1;
 if(s.dir==='left')boatFacing=-1;else if(s.dir==='right')boatFacing=1;
 ctx.save();
 if(boatFacing<0){ctx.translate(x*2,0);ctx.scale(-1,1)}
 Camp.draw(ctx,'boat',x,y+12+round(Math.sin(t*3.1)),t,true);
 ctx.restore()
}
// Les cercles ont le même rayon que la collision. L'anneau intérieur indique le délai restant.
function showImpact(q,outline=false){
 const x=q.x-cx,y=q.y-cy,r=q.r,p=clamp(1-q.time/q.life,0,1);
 if(x<-r||y<-r||x>vw+r||y>vh+r)return;
 ctx.save();ctx.translate(x,y);
 if(!outline){
   oval(ctx,'#29112c48',0,0,r,r);
   oval(ctx,q.color+'45',0,0,r*p,r*p);
   if(p>.7){ctx.globalCompositeOperation='screen';halo(ctx,0,0,r,q.color,(p-.7)*2)}
   ctx.restore();return
 }
 function ring(radius,width,color){
   ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 ring(r,3,'#371c35ba');ring(r,1.5,q.color);ring(r*p,1,p>.82?'#fff5cd':q.color+'b5');
 for(let i=0;i<4;i++){
   ctx.rotate(TAU/4);
   poly(ctx,q.color,-3,r+2,3,r+2,0,r-4);
   rect(ctx,'#fff8d7',0,r-1,1,3)
 }
 ctx.restore()
}
function showShot(q){
 const x=q.x-cx,y=q.y-cy,u=q.u-cx,v=q.v-cy,heavy=q.id==='blaster';
 let fade=clamp(q.left/.14,0,1),tint=heavy?'#67f6ec':'#ffc45c',a=Math.atan2(v-y,u-x);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.sqrt(fade);
 let trail=ctx.createLinearGradient(x,y,u,v);
 trail.addColorStop(0,tint+'00');trail.addColorStop(.4,tint+'a0');trail.addColorStop(1,tint);
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
 ctx.strokeStyle=trail;ctx.lineWidth=heavy?4:2.5;ctx.stroke();
 ctx.strokeStyle='#fff9dc';ctx.lineWidth=1;ctx.stroke();
 halo(ctx,u,v,heavy?23:11,tint,.85);halo(ctx,x+Math.cos(a)*14,y+Math.sin(a)*14,15,tint,.86);
 ctx.restore()
}
// Une teinte propre à chaque île et des éclats en orbite distinguent les cinq gardiens.
const eliteSprite=mk(88,72),eliteCtx=eliteSprite.getContext('2d');
function drawFoe(o,x,y){
 const sprite=(c,xx,yy)=>Actors.draw(c,o.k,xx,yy,o.dir,o.walk,t+o.id*.5,(o.attack||0)/.3,(o.hit||0)/.16);
 if(!o.elite)return sprite(ctx,x,y);
 const tint=Voyage.theme(o.site),king=o.site===21;
 eliteCtx.clearRect(0,0,88,72);
 sprite(eliteCtx,44,69);
 eliteCtx.globalCompositeOperation='source-atop';
 rect(eliteCtx,tint+'48',0,0,88,72);
 eliteCtx.globalCompositeOperation='source-over';
 ctx.save();ctx.globalCompositeOperation='screen';
 halo(ctx,x,y-32,54+Math.sin(t*3)*4,tint,.52);
 ctx.restore();ctx.drawImage(eliteSprite,x-44,y-69);
 const count=king?7:4;
 for(let j=0;j<count;j++){
   let a=t*.98+TAU*j/count,u=round(x+35*Math.cos(a)),v=round(y-36+16*Math.sin(a)+4*Math.cos(a*4));
   halo(ctx,u,v,11,tint,.72);
   poly(ctx,'#1c2033',u-4,v,u,v-7,u+4,v,u,v+7);
   poly(ctx,tint,u-3,v,u,v-5,u+3,v,u,v+5);
   rect(ctx,'#fffae5',u,v-3,1,4);
   rect(ctx,tint,u-1,v+9,1,2)
 }
}
function glint(x,y,q){
 ctx.globalAlpha=q;rect(ctx,'#fffed4',x-2,y,5);rect(ctx,'#fffed4',x,y-3,1,7);rect(ctx,'#ffdc6b',x-1,y-1,3,3);rect(ctx,'#ffffff',x,y-1,1,3);ctx.globalAlpha=1
}
function hint(o,x,y){
 const bob=round(1.7*Math.sin(t*3.4)),c=ctx;
 y+=bob;
 poly(c,'#3f291a',x-6,y-3,x+6,y-3,x,y+4);
 poly(c,'#ffcc57',x-5,y-3,x+5,y-3,x,y+2);
 rect(c,'#fff5b0',x-4,y-3,8,1)
}
function drawLabel(x,y,str,color,size=15){
 lc.fillStyle=color;lc.font=round(size*uiScale)+'px Bold, sans-serif';lc.textAlign='center';lc.lineWidth=3.6;lc.lineJoin='round';lc.strokeStyle='#12201fee';lc.strokeText(str,x*sw/vw,y*sh/vh);lc.fillText(str,x*sw/vw,y*sh/vh)
}
function destination(){
 if(s.mark!==null)return landmarks[s.mark];
 if(!prefs.hints)return null;
 if(questIs('relays'))return landmarks.slice(1,4).filter((l,i)=>!s.relays.includes(i+1)).sort((a,b)=>dist(a,s)-dist(b,s))[0];
 if(questIs('map'))return landmarks.slice(1,4).filter((l,i)=>!s.seen.includes(i+1)).sort((a,b)=>dist(a,s)-dist(b,s))[0]||null;
 if(questIs('guardian','signal'))return landmarks[4];
 if(questIs('bench','refuge','vest')&&home()>158)return landmarks[0];
 if(questIs('foe'))return s.foes.filter(o=>o.hp>0&&o.k!=='guardian'&&!o.elite&&!o.wave&&(o.site===undefined||o.site<17)).sort((a,b)=>dist(a,s)-dist(b,s))[0]||null;
 return null
}
function draw(dt){
 let xoff=shake*(Math.random()-.5),yoff=shake*(Math.random()-.5);
 cx=round(clamp(s.x-vw*.5+xoff,0,W-vw));cy=round(clamp(s.y-vh*.535+yoff,0,H-vh));
 lc.clearRect(0,0,sw,sh);Ground.draw(ctx,cx,cy,vw,vh,t);
 let px=round(s.x-cx),py=round(s.y-cy);
 view=land.list.concat(parts()).filter(o=>o.x>=cx-112&&o.x<cx+vw+78&&o.y>cy-61&&o.y<cy+vh+163&&(!o.built||s[o.k])&&(o.builtPart||o.r||!(s.used[o.id]>s.minutes)||o.k==='log'));
 for(let o of view)if(o.floor)Build.draw(ctx,o,round(o.x-cx),round(o.y-cy),t);
 const enemies=s.foes.filter(o=>o.hp>0&&o.x>cx-45&&o.x<cx+vw+45&&o.y>cy-12&&o.y<cy+vh+62);
 let things=view.filter(o=>!o.floor).concat(enemies.map(o=>({...o,mob:true})),[{k:'hero',x:s.x,y:s.y}]);things.sort((a,b)=>a.y-b.y);
 for(let o of things)cast(o,round(o.x-cx),round(o.y-cy));
 if(moveTo){ctx.strokeStyle='#ffedaf';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(moveTo.x-cx,moveTo.y-cy,9,5,0,0,TAU);ctx.stroke()}
 for(let o of enemies)if(o.wind>0){
 let r=o.k==='guardian'?62:30,x=o.x-cx,y=o.y-cy,p=clamp(1-o.wind/(o.k==='guardian'?.74:.39),0,1);
 oval(ctx,'#f750403c',x,y,r,r);ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.lineWidth=1.5;ctx.strokeStyle='#ff7047';ctx.stroke();oval(ctx,'#f7504055',x,y,r*p,r*p)
 }
 for(let q of impacts)showImpact(q);
 for(let o of things){
 let x=round(o.x-cx),y=round(o.y-cy);
 if(o.k==='hero'){
 if(s.boatMode){sail(x,y);continue}
 boatTrail.length=0;
 if(dash){ctx.globalAlpha=.36;Actors.draw(ctx,'hero',x-round(dashV[0]*10),y-round(dashV[1]*10),s.dir,true,t,0,0,s.bag);ctx.globalAlpha=1}
 const attack=clamp(cd/swingLength,0,1);
 Actors.draw(ctx,'hero',x,y,s.dir,walk,t,attack,hit/.46,s.bag);
 if(cd>0&&!Gear.stats().ranged)sweep(x,y,attack)
 }else if(o.mob)drawFoe(o,x,y);
 else plant(o,x,y)
 }
 Ground.air?.(ctx,cx,cy,vw,vh,t,night());
 weather(ctx,night());
 for(let q of impacts)showImpact(q,true);
 for(let q of shots)showShot(q);
 for(let o of view){
 if(!usable(o))continue;
 if(prefs.hints&&o===target&&o.k!=='river'){
 hint(o,o.x-cx,o.y-cy-Math.min(o.h,39)-6)
 }else if(o.k==='tower'||(!o.r&&o.k!=='log'||o.k==='crate'||o.k==='truck')&&dist(o,s)<175){
 let q=Math.sin(t*2.4+o.id*13.861);
 if(q>.65)glint(o.x-cx+4,o.y-cy-o.h+3,(q-.65)*2.85)
 }
 }
 for(let o of enemies){
 let x=round(o.x-cx),y=round(o.y-cy-(o.k==='guardian'?70:o.k==='runner'?31:43)),w=o.elite?72:o.k==='guardian'?60:24;
 // Garde le nom du gardien sous l'horloge si le combat se déroule en haut de l'écran.
 if(o.k==='guardian'&&sw>sh&&Math.abs(x-vw/2)*sw/vw<154*uiScale)
   y=Math.min(round(o.y-cy-48),Math.max(y,round(88*uiScale*vh/sh)));
 let tint=o.elite?Voyage.theme(o.site):'#ee6354';
 rect(ctx,'#1d2224',x-w/2-1,y-1,w+2,5);rect(ctx,'#5e3a32',x-w/2,y,w,3);rect(ctx,tint,x-w/2,y,w*clamp(o.hp/maxHealth(o),0,1),3);
 if(o.wind>0||o.k==='guardian')drawLabel(x,y-4,o.wind>0?'!':Voyage.bossName(o),o.elite?tint:'#ffe8b1')
 }
 for(let item of fx){
 item.life-=dt;item.x+=item.vx*dt;item.y+=item.vy*dt;
 if(item.text){lc.globalAlpha=clamp(item.life*4,0,1);drawLabel(item.x-cx,item.y-cy,item.text,item.color,19);lc.globalAlpha=1}
 else{item.vy+=dt*76;rect(ctx,item.color,item.x-cx,item.y-cy,2,2)}
 }
 fx=fx.filter(i=>i.life>0);
 let dest=destination();
 if(dest&&dist(dest,s)>49){
 let a=Math.atan2(dest.y-s.y,dest.x-s.x),r=Math.min(vw*.32,vh*.27,dist(dest,s)),x=px+Math.cos(a)*r,y=py+Math.sin(a)*r;
 ctx.save();ctx.translate(x,y);ctx.rotate(a);poly(ctx,'#453021',9,0,-6,6,-3,0,-6,-6);poly(ctx,'#ffd164',7,0,-4,4,-1,0,-4,-4);ctx.restore();
 drawLabel(x,y+15,Math.ceil(dist(s,dest)/5)+' m','#ffe198',16)
 }
 $('pain').style.opacity=hit>.25?hit:0
}
