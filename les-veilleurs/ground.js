'use strict';
const Ground=(()=>{
 const tiles=new Map(),assets=new Map(),S=192,{n,wet,dirt,zone,river,width}=geo;
 let colors=s=>s.split(' ').map(v=>parseInt('ff'+v.slice(4)+v.slice(2,4)+v.slice(0,2),16));
 const grass=[
 '214841 2b5847 33634a 416f49 507d49 608b48 729946 84a44b 98b34f aec05a bccc65',
 '36513f 475f41 606e3d 737b3e 86883f 999443 aaa14b b9aa4d c9b956 d7c566 e3ce72',
 '123f40 164b45 1d5951 286455 347456 418255 578f54 689d59 7caa5b 92b961 abc66a',
 '444946 575248 6b614b 80694b 92794e a18754 b79759 c8a662 d7b36a e8bf7b f1cf87',
 '273a42 313f4a 394951 445358 535d5c 626661 726f64 827967 918269 a48e73 b59d7c'
 ].map(colors);
 const path=colors('695139 795835 87623c 966e42 a67e4b b78d51 c49c5e ceaa68 dcb777 e3c483 edce8f');
 const water=colors('14414a 134d57 125764 146573 167582 198997 259ea4 37aeb0 52c4bc 72d4c2 97dfc2 b8eacf');
 const mud=colors('2b3d3a 3e4b3b 574935 675637 816643 907d55 a98b57 c3a566 d2bf7f ecda94');
 const tuftColors=[['#314e34','#51773e','#a6bb4f','#ccda6d'],['#384329','#716836','#dfa541','#f6cc5d'],['#213e30','#286050','#70ae66','#b4cf78'],['#513d30','#815433','#d59051','#f9ce79'],['#263438','#394446','#937e69','#bea377']];
 // Les îles vont du corail à la forêt de sève. Chaque côte diffère jusqu’au sable.
 grass.push(...[
 '123f40 185649 216e50 2c8255 409850 62ab49 87bc48 9dcc4c b7d85b d2e872 eaf188',
 '211e2c 2a2634 36303c 443a43 55444b 654d50 755756 875f55 996856 b07553 d78050',
 '316786 467fa1 5d94b9 75aacf 8ebcdc a5d1e6 bce1ef d1eef5 e4f7f9 f3fdfb fffef9',
 '343b28 49502d 5c6430 776f2b 92792a aa892a c29a2e d7ab35 ecbd40 f5d35f f8e77f',
 '101f34 162839 193746 19474f 1d5957 256760 2c7967 368973 46a486 68c396 8fe5ac'
 ].map(colors));
 const sand=colors('835237 9f673e b87d48 c68e54 d3a264 e2b678 efcb8e f6d79e ffe4ad fff0c3 fff7d9');
 const basalt=colors('24212e 302836 3c323f 4b3b48 5d4650 6c5358 836260 98756b aa8573 c89b82 dcb398');
 const snow=colors('447798 6194b7 76b1d5 8dcae9 a6d9eb b9e5ee c9edf6 def4fc e8fafb f2fdfb fffef7');
 const shale=colors('142831 274049 35545a 3e6268 51797a 5f8c88 75a696 8bb4a0 a6c6ab bed4bd ccebcf');
 const shores=[sand,sand,basalt,snow,sand,shale],tracks=[path,path,basalt,snow,path,shale];
 const ocean=colors('112745 122f52 143961 14446e 12527b 0f5f87 116e93 107e9d 148da7 169cae 1babb4 23b6b9 2cc3bc 3fcec0 57d8c6 73dfc8 91e8cf b2f0d7 cef7e1 eaffed fffff6');
 const magma=colors('48252f 692731 922e2a bf3e24 e7592b fe7b2c fcae40 ffd275');
 const waterFlashes=['#ffffff','#fff6bd','#85fcff','#daffe1','#ffc647','#ddc3ff'];
 tuftColors.push(['#194c37','#308644','#a3da44','#e9ed67'],['#211e2a','#4a3339','#c85328','#ffac38'],['#487490','#608dbc','#a4d3ee','#ffffff'],['#57452a','#816024','#e7c543','#fff786'],['#14223d','#264255','#57b681','#60eddb']);
 // Interpolation du littoral sur une maille de 4 pixels au chargement d’une tuile.
 function surface(u,v) {
   const d=(S>>2)+1, height=new Float32Array(d*d), region=new Uint8Array(d*d);
   for(let j=0;j<d;j++)for(let i=0;i<d;i++){
     let x=u+i*4,y=v+j*4,idx=j*d+i;
     height[idx]=geo.coast(x,y);
     if(height[idx]>-8)region[idx]=geo.isle(x,y);
   }
   function depth(i,j){
     const x=(i&3)*.25,y=(j&3)*.25,a=(j>>2)*d+(i>>2);
     return ((1-x)*height[a]+x*height[a+1])*(1-y)+((1-x)*height[a+d]+x*height[a+d+1])*y;
   }
   function isle(i,j){return region[((j+2)>>2)*d+((i+2)>>2)]}
   return {depth,isle}
 }
 // Chaque fragment d’écume est indexé par sa distance à la plage.
 function seaPixel(buf,h,x,y,depth,jitter,a,e,g,b,canvas,i,j){
   const ripple=n(x*.23,y*.9,4), swell=n(x*.43+17,y*1.35,19), s=n(x*.34,y*2.15,7);
   const surf=depth+2*a+jitter;
   let k=Math.max(2.6,15.2-depth*.105)+2.9*g+e*1.65+ripple*2.2+swell*1.8+s*.84;
   if(depth<28)k+=1.3*a+1.6*(1-depth/28);
   if(surf<1.6)k=19+b*2;
   else if(surf<3.2)k=15+b*2;
   else if(surf<6&&ripple+jitter+b>.3)k=18;
   else if(depth<42&&Math.abs(ripple+.42*a)<.035)k+=1.35;
   buf[h]=ocean[clamp(k|0,0,20)];
   if(depth<22&&depth>1&&(a+ripple+b*.6>-.22||depth<6)){
     const q=(Math.floor(depth+6*swell+ripple*3+.4*b)+32)&15;
     if(!canvas.surf)canvas.surf=Array.from({length:16},()=>new Path2D());
     canvas.surf[q].rect(i,j,1,1);
   }
 }
 function seaDetail(c,x,y,depth,r,R,canvas){
   if(r<.041&&depth>8){
     canvas.waves.push([x,y,R(),R(),Math.min(1,depth/38)]);
   }else if(r<.37&&depth>6){
     if(!canvas.shoal&&r<.0415&&depth>48&&depth<119)canvas.shoal=[x,y,R()*TAU];
     const span=1+R()*R()*12;
     rect(c,r<.18?'#aaf4ea27':r<.3?'#18436526':'#c6fff93f',x,y,span);
     if(span>7)rect(c,'#83eced30',x+span-2,y-1,4);
   }else if(r>.945&&depth>9&&depth<53){
     // Coraux et roches immergés.
     const dark=R()<.6;
     for(let q=0;q<7;q++){
       let i=x+R()*10-5,j=y+R()*4-2;
       rect(c,dark?'#22637233':'#acf7b535',i,j,3,2);
       rect(c,dark?'#75e4c331':'#dcf8cc33',i-1,j-1,3);
     }
   }
 }
 function shoreDetail(c,x,y,id,r,R){
   const black=id===2,ice=id===3,rare=id===5;
   const dark=black?'#201d2d':ice?'#4c81a1':rare?'#1f3554':'#ae7746';
   const light=black?'#c1987a':ice?'#f8fffe':rare?'#a8dcbe':'#ffeeb9';
   if(r<.38){
     const w=1+R()**3*3;
     rect(c,dark+'8b',x,y,w);rect(c,light,x-1,y-1,w);
   }else if(r<.44){
     rect(c,dark,x-1,y,5,2);rect(c,light,x-1,y-1,4);rect(c,light,x,y-2,2);
   }else if(r>.986&&!black&&!ice&&!rare){
     const color=R()<.58?'#e06242':'#e29674';
     rect(c,dark,x-3,y+1,7);rect(c,color,x-3,y,7);rect(c,color,x,y-3,1,5);
     rect(c,color,x-2,y+2,1,2);rect(c,color,x+2,y+2,1,2);
     rect(c,color,x-1,y-1,3,4);rect(c,'#ffd289',x-1,y-1,2,2);
   }
 }
 // Crêtes de houle. Les reflets restent ancrés à leur position dans le monde.
 function tide(c,canvas,left,top,w,h,t){
   if(!canvas.surf&&!canvas.waves.length&&!canvas.glints.length)return;
   c.save();c.translate(left,top);
   if(canvas.shoal){
     const [a,b,p]=canvas.shoal;
     for(let i=0;i<4;i++){
       const phase=t*.77+p+.28*i;
       const dx=round(a+Math.sin(phase)*17+i*3-5),dy=round(b+Math.cos(phase*1.35)*5+i*4-7);
       const dir=Math.cos(phase)>0?1:-1,fin=round(Math.sin(t*9+i));
       rect(c,'#082c5344',dx-3,dy,7);rect(c,'#082c534a',dx-2,dy-1,4,3);
       rect(c,'#123b5a61',dx-4*dir,dy-1+fin,1,3);rect(c,'#89dfd650',dx+dir,dy-1,2);
     }
   }
   if(canvas.surf) {
     const i=15-(Math.floor(t*8)&15);
     c.fillStyle='#ddffed8f';c.fill(canvas.surf[i]);
     c.fillStyle='#c9fff458';c.fill(canvas.surf[(i+1)&15]);
     c.fillStyle='#bdfff229';c.fill(canvas.surf[(i+2)&15]);
   }
   for(let [a,b,r,q,deep] of canvas.waves) {
     if(a+left<-20||b+top<-8||a+left>w+8||b+top>h+8)continue;
     const f=(t*(.22+.33*q)+r)%1, light=4*f*(1-f);
     if(light<.25)continue;
     const x=round(a-(f-.5)*8*deep),y=round(b+(f-.5)*6*deep);
     const span=round((4+q*10)*light*deep);
     c.globalAlpha=light*light*(q<.25?.74:.52);
     if(q<.35) {
       c.fillStyle='#ffffe8';
       c.fillRect(x-2,y,4,1);
       if(light>.89)c.fillRect(x,y-2,1,5);
     } else {
       c.fillStyle='#bcffff';
       c.fillRect(x,y,span,1);c.fillRect(x+span-2,y-1,round(span*.32),1);
       c.globalAlpha*=.54;c.fillRect(x+2,y+2,round(span*.65),1);c.fillRect(x-3,y+1,4,1);
     }
   }
   for(let [a,b,id,r] of canvas.glints) {
     if(a+left<-4||b+top<-3||a+left>w+4||b+top>h+19)continue;
     let f=(t*(.22+r*.18)+r*103.8)%1;
     c.globalAlpha=Math.sin(f*Math.PI)*.82;
     c.fillStyle=waterFlashes[id];
     let dx=round(a+Math.sin(7*f)*2),dy=round(b-f*(id===2?16:6));
     c.fillRect(dx,dy,2,1);if(f>.36&&f<.64)c.fillRect(dx,dy-1,1,3);
   }
   c.restore()
 }
 function tile(tx,ty){
 let idx=ty*100+tx;if(tiles.has(idx)){let canvas=tiles.get(idx);tiles.delete(idx);tiles.set(idx,canvas);return canvas}
 let canvas=mk(S,S),c=canvas.getContext('2d'),im=c.createImageData(S,S),buf=new Uint32Array(im.data.buffer),type=new Uint8Array(S*S),R=rng(idx*145576+334981);
 const u=tx*S,v=ty*S,field=geo.coast&&u+S>1580?surface(u,v):null;
 const regions=new Uint8Array(S*S);
 // La clairière est entièrement constructible. Le chemin s'y efface progressivement.
 const camp=u<X+236&&u+S>X-236&&v<Y+466&&v+S>Y+84;
 canvas.waves=[];canvas.glints=[];
 for(let j=0;j<S;j++){
   let y=v+j,wx=river(y),ww=width(y);
   for(let i=0;i<S;i++){
     let x=u+i,h=j*S+i,d=n(x,y,5),q=n(x,y,2),a=n(x,y,17),e=n(x,y,54),g=n(x,y,114),b=R()-.5;
     const off=d*5+q*3+a*8+b*1.6,waterDist=Math.abs(x-wx)-ww+off*.65;
     const coast=field?field.depth(i,j)+off*.3:512;
     if(coast<0){
       seaPixel(buf,h,x,y,-coast,d+q*.5,a,e,g,b,canvas,i,j);
       type[h]=4;
       continue;
     }
     const id=field?field.isle(i,j):0;
     regions[h]=id;
     const z=id?4+id:zone(x+off*2+e*145,y+off*2+e*145);
     let light=g*3.1+e*5+a*3.3+d*1.5+q*.96+b*.67;
     if(coast<26+a*16+off*1.4+e*19){
       const grade=Math.min(7.5,coast*.77)+light*.64+q*1.4+b*1.7;
       buf[h]=shores[id][clamp((grade+(coast<3?1:0))|0,0,10)];type[h]=5;
       continue;
     }
     if(waterDist<0){
       let f=-waterDist,band=n(x*.42,y*.87,5),k=(f<2?9.8:f<4?5.8:8-f*.133)+band*3.1+e*2.7+g*1.4+q*.52+b*.26;
       if(f<1.6)k=11;if(f>2&&f<4)k=3+light*.43;
       buf[h]=water[clamp(k|0,0,11)];type[h]=2;
       continue;
     }
     if(waterDist<8+3*a+q*3){
       buf[h]=mud[clamp((waterDist*.9+light*.77+d*2+b*1.5+1)|0,0,9)];type[h]=3;
       continue;
     }
     let road=dirt(x+off*.74+e*6,y+off+a*3),s=54+a*145+d*82+q*33+b*25;
     let lawn=0;
     if(camp){
       const edge=Math.max(Math.abs(x-X)-180,Math.abs(y-Y-275)-135);
       lawn=clamp((30-edge+e*19+a*10+d*3)/37,0,1);
       road*=1-lawn;
     }
     if(road>Math.max(14,s)){
       buf[h]=tracks[id][clamp((3.5+road*.016+light*.72+b*.8)|0,0,10)];type[h]=1;
       continue;
     }
     let sun=0;
     if(Math.abs(x-X)<207&&Math.abs(y-Y)<134)sun=clamp(1.7-Math.hypot((x-X)/121,(y-Y)/78),0,1.4);
     let factor=5.1+light+sun;
     if(road>8)factor+=road*.012;
     if(lawn>0){
       factor+=lawn*(1.12-.45*light+.28*g);
       if(lawn>.55)type[h]=7;
     }
     if(id===2){
       const vein=Math.abs(n(x+8*d,y+4*a,38)+a*.18+q*.048);
       const width=.036+e*.07+g*.029;
       if(vein<width) {
         buf[h]=magma[clamp((6-vein/width*6+b*2+d*2)|0,0,7)];type[h]=6;
         continue;
       }
       if(vein<width+.035)factor-=2;
     }
     if(id===3){
       factor+=1.1;
       if(e+a*.52<-.19)factor+=n(x*.42,y*1.85,9)*2-1;
     }
     if(id===5){
       const py=y%13,px=(x+(Math.floor(y/13)&1)*10)%21;
       if(n(x,y,39)+a*.6>.12){
         factor-=py===12||px===0?2.45:py===0||px===1?-1:0;
       }
     }
     buf[h]=grass[z][clamp(factor|0,0,10)];
   }
 }
 c.putImageData(im,0,0);
 for(let h=0;h<1650;h++){
   let x=R()*S|0,y=R()*S|0,f=type[y*S+x],id=regions[y*S+x],z=id?4+id:zone(x+u,y+v),p=tuftColors[z],r=R();
   if(f===4){seaDetail(c,x,y,-field.depth(x,y),r,R,canvas);continue}
   if(f===5){shoreDetail(c,x,y,id,r,R);continue}
   if(f===7){
     if(r<.44){
       rect(c,r<.21?'#e7f77c38':'#153f3936',x,y,1+R()*3);
       if(r<.045)rect(c,'#e7f77c36',x+2,y-1,3);
     }
     if(r<.945)continue;
     r=R()*.33+.66;
   }
   if(f===6){if(r<.23)canvas.glints.push([x,y,id,R()]);continue}
   if(f===2){
     if(r<.09)rect(c,r<.035?'#beffda88':'#62e3cd62',x,y,1+R()*7,1);
     continue
   }
   if(id===2||id===3||id===5){
     if(r<.39){
       const w=1+R()**2*5;
       rect(c,p[0]+'69',x,y,w);rect(c,id===2?'#fca16554':p[3]+'8c',x-1,y-1,w*.8);
     }else if(r>.95) {
       let k=1+R()*5;
       rect(c,p[0]+'85',x-1,y,k*2,2);rect(c,p[1],x,y-1,k,2);
       rect(c,id===2?'#ac7556':p[2],x+1,y-2,k-1,1);
       if(id===3)rect(c,p[3],x,y-3,k-1);
     }else if(r>.93)canvas.glints.push([x,y,id,R()]);
     if(id!==5||r>.24)continue;
     r=R()*.33+.66;
   }
   if(f===1||f===3){
     if(r<.32){let b=R()**3*3;rect(c,'#5e3a284d',x,y,2+b,1);rect(c,'#ffe6a977',x,y-1,b+1,1)}
     if(r<.019){rect(c,'#64492f77',x,y,5,2);rect(c,'#906f4a',x+1,y-1,4,2);rect(c,'#ddbc88',x+1,y-1,3,1)}
     continue
   }
   if(r<.66){rect(c,r<.22?'#f4fc8a44':r<.39?'#133e3440':'#38613936',x,y,R()*2+1,1);continue}
   if(r<.92){
     c.globalAlpha=.44+R()*.38;
     for(let z=0;z<1+R()*4;z++){
       let xx=x+R()*5,yy=y+R()*3|0,k=1+(R()*R()*4)|0;
       rect(c,p[1],xx,yy-k+1,1,k+1);rect(c,p[2],xx-1,yy-k,1,k);if(k>2)rect(c,p[3],xx-2,yy-k-1)}
     c.globalAlpha=1
   }else if(r<.964){let deep=n(u+x,v+y,34)<-.09;
     for(let k=0;k<6;k++){
       let a=x+R()*5-2,b=y+R()*3-1;
       rect(c,p[0]+'72',a-1,b,4,1);rect(c,deep?p[1]:p[2],a,b-1,2,1);if(R()<.46)rect(c,deep?p[2]:p[3],a,b-2)}
   }else if(r>(id?.982:.994)){
     for(let k=0;k<4;k++){
       let a=x+R()*9,b=y+R()*6;rect(c,p[1],a,b,1,3);rect(c,'#824821',a,b,2);rect(c,id===1?'#ff6468':id===5?'#eaa3ff':r>.998?'#eceadb':'#ffd76d',a,b-1,2,1)}
   }
 }
 for(let b of geo.bridges){
 if(Math.abs(b.x-u-S/2)>220||Math.abs(b.y-v-S/2)>125)continue;
 let x=b.x-u,y=b.y-v,r=rng(b.y);
 rect(c,'#193d3b88',x-94,y-13,193,36);
 for(let j of [-15,10]){rect(c,'#332e28',x-98,y+j,196,7);rect(c,'#92613b',x-97,y+j,194,3)}
 for(let j=-96;j<96;j+=8){
 let s=y-16+r()*3;rect(c,'#42362e',x+j,s,7,32);
 rect(c,r()<.5?'#98613c':'#a66e42',x+j,s,7,29);
 rect(c,'#d7a260',x+j,s,6,2);rect(c,'#694633',x+j+4,s+5,1,6+r()*17);rect(c,'#c88a4a',x+j,s+2,1,19);rect(c,'#382c23',x+j+3,s+3);rect(c,'#382c23',x+j+3,s+26)}
 for(let j=-88;j<=88;j+=44)for(let k of [-12,19]){rect(c,'#392b26',x+j,y+k-17,6,18);rect(c,'#936340',x+j,y+k-16,3,15);rect(c,'#d59d59',x+j,y+k-18,6,3)}
 }
 if(tiles.size>=40)tiles.delete(tiles.keys().next().value);
 tiles.set(idx,canvas);return canvas
 }
 // Les insectes restent près de leurs fleurs même en déplaçant la caméra.
 const blooms=land.list.filter(o=>o.k==='flower'&&o.id%5===1)
   .filter(o=>geo.isle(o.x,o.y)<=1);
 function butterflies(c,x,y,w,h,t){
   for(const o of blooms){
     if(o.x<x-26||o.x>x+w+26||o.y<y-16||o.y>y+h+40)continue;
     let p=o.id*1.73+.83*t;
     let u=round(o.x-x+13*Math.cos(p)+6*Math.sin(p*2.7));
     let v=round(o.y-y-16+7*Math.sin(p*1.53)+3*Math.cos(p*4.6));
     let f=round(1.6+Math.sin(17*t+p)*1.15);
     const warm=o.v%2;
     rect(c,'#082c353f',u+5-f,v+16,f*2,2);
     for(let i=-1;i<=1;i+=2){
       let a=u+(i<0?-f:1);
       rect(c,warm?'#943e24':'#213f6f',a,v-2,f,3);
       rect(c,warm?'#ffa72f':'#66daff',a,v-1,f,2);
       rect(c,warm?'#ffda56':'#259ce5',u+i,v+1);
       rect(c,'#fffada',u+i*f,v-2);
     }
     rect(c,'#301e31',u,v-1,1,3);
   }
 }
 // Deux passes pour une même petite formation, ombres au sol puis ailes sur les cimes.
 function flock(c,x,y,w,h,t,shadow){
   const step=1880,speed=94,rows=488;
   for(let j=Math.floor((y-140)/rows);j*rows<y+h+130;j++){
     const stage=speed*t+1025+j*831;
     let u=stage+Math.ceil((x-80-stage)/step)*step;
     for(;u<x+w+65;u+=step){
       let v=j*rows+208+77*Math.sin(j*89.41)+41*Math.sin(.63*t+j*5.2);
       if(v<y-108||v>y+h+60)continue;
       const sea=u>1960;
       for(let i=0;i<3;i++){
         const p=t*8+i*2.4+j;
         const a=round(u-x-i*18+(shadow?53:0)),b=round(v-y+(i?i===1?10:-12:0)+2*Math.sin(p*.51)+(shadow?29:0));
         const tilt=round((Math.sin(p)*.5+.5)*3),length=tilt===1||tilt===2?7:5;
         const wing=shadow?'#0c203644':sea?'#efeee1':'#213347';
         for(let sign=-1;sign<=1;sign+=2){
           rect(c,wing,a-1,b+sign*2-1,3,3);
           rect(c,wing,a-3+tilt,b+sign*4-1,3,3);
           rect(c,wing,a-4+tilt,b+sign*(length-1)-1,2,3);
           rect(c,shadow?wing:'#29435a',a-6+tilt,b+sign*length,3);
         }
         rect(c,wing,a-3,b-1,7,2);
         rect(c,wing,a-5,b-1,2,3);
         if(!shadow)rect(c,sea?'#fffef7':'#4b5360',a+1,b-1,3);
       }
     }
   }
 }
 // Quelques particules par île. Les positions et les déphasages sont fixes par partie.
 const currents=(()=>{
   const R=rng(30517),groups=[];
   for(let id=2;id<=5;id++){
     let l=landmarks[16+id],points=[];
     const density=[0,0,74,222,58,46][id];
     for(let i=0;i<density;i++){
       let x=l.x+680*R()-340,y=l.y+640*R()-320;
       if(geo.coast(x,y)<-14||geo.isle(x,y)!==id)continue;
       points.push({x,y,phase:R(),speed:.12+.13*R(),large:i%4===0});
     }
     groups.push({id,l,points});
   }
   return groups
 })();
 function air(c,x,y,w,h,t,dark=0){
   c.save();
   if(dark<1){
     c.globalAlpha=1-dark;
     flock(c,x,y,w,h,t,false);
   }
   for(const {id,l,points} of currents){
     if(l.x<x-380||l.x>x+w+380||l.y<y-385||l.y>y+h+385)continue;
     for(const q of points){
       const dx=q.x-x,dy=q.y-y;
       if(dx<-34||dx>w+34||dy<-58||dy>h+58)continue;
       let f=(q.phase+t*q.speed)%1,p=TAU*(f+q.phase);
       let u=round(dx+Math.sin(p)*8+(f-.5)*36);
       let v=round(dy+(f-.5)*(id===2?-71:id===3?106:id===4?71:-32));
       c.globalAlpha=Math.min(.91,f*4,(1-f)*3);
       if(id===2){
         rect(c,'#ff632952',u-1,v-1,3,4);
         rect(c,q.large?'#ffdc62':'#ff844a',u,v,1,q.large?2:1);
       }else if(id===3){
         const size=q.large?2:1;
         rect(c,'#4983ad5c',u,v+1,size,size);
         rect(c,'#ffffff',u,v,size,size);
       }else if(id===4){
         const edge=round(Math.cos(3*p));
         rect(c,'#a84f20',u+edge,v+1,3);
         rect(c,q.large?'#ffe373':'#f08a32',u,v,3);
         rect(c,'#ffd267',u+edge+1,v-1);
       }else{
         rect(c,'#3fefd835',u-1,v-1,4,4);
         rect(c,q.large?'#efb3ff':'#8cfff6',u,v,2,2);
       }
     }
   }
   c.restore()
 }
 function draw(c,x,y,w,h,t){
 for(let j=Math.floor(y/S);j*S<y+h;j++)for(let i=Math.floor(x/S);i*S<x+w;i++){
   const sheet=tile(i,j),a=i*S-x,b=j*S-y;
   c.drawImage(sheet,a,b);tide(c,sheet,a,b,w,h,t)
 }
 for(let j=round(y/4)*4;j<y+h;j+=4){
 let yy=j+Math.sin(j*12+t)*1.5,d=river(yy),wd=width(yy),a=Math.sin(j*452.35);
 if(d+wd<x||d-wd>x+w||geo.bridges.some(b=>Math.abs(b.y-yy)<20))continue;
 for(let i=0;i<4;i++){let b=Math.sin(j*40.123+i*1.68),k=(t*(.22+a*.055)+b*50+100)%1;
 rect(c,'rgba(188,255,237,'+Math.sin(k*Math.PI)*.63+')',d+wd*b*.88-x+2*k,yy-y+k*6,k*5+1)}
 }
 if(t>0){
   const dark=typeof night==='function'?night():0;
   if(dark<1){
     c.save();c.globalAlpha=1-dark;
     butterflies(c,x,y,w,h,t);
     flock(c,x,y,w,h,t,true);
     c.restore()
   }
 }
 }
 const stoneTones=[
   null,null,
   ['#251c2a','#352535','#4b3544','#634655','#856461','#bd876d'],
   ['#1f3a5b','#386588','#608db5','#99c3df','#dbf3f6','#fffef6'],
   null,
   ['#141e38','#203956','#2d4d62','#487778','#76ac9e','#b9e5c4']
 ];
 const foliage=[
   null,null,
   ['#231f2f','#542538','#862835','#c7442f','#fc7c35','#ffd364'],
   ['#25435e','#36597c','#628eac','#95bdd9','#c9ebef','#fffefb'],
   ['#3b372b','#775223','#996921','#c79224','#f1b837','#ffe481'],
   ['#142238','#352e56','#524083','#9654b8','#d08bd9','#ffd0f8']
 ];
 function obj(o){
 const id=o.x>=2090?geo.isle(o.x,o.y):0;
 let key=o.k+o.v+'/'+id;if(assets.has(key))return assets.get(key);
 let canvas=mk(62,46),c=canvas.getContext('2d'),r=rng(o.v*23817+15261),x=31,y=39;
 let p=(color,a,b,w,h)=>rect(c,color,x+a,y+b,w,h),e=(color,a,b,w,h)=>oval(c,color,x+a,y+b,w,h);
 let shape=(col,...v)=>poly(c,col,...v.map((a,i)=>i%2?a+y:a+x));
 const rock=(a,b,s,j)=>{
 let m=['#34443f','#57635b','#7b8270','#9b9e83','#c1ba93','#e4d7a6'];
 if(j)m=['#25393c','#40545a','#5b6967','#808e83','#a6afa0','#d3cba6'];
 if(stoneTones[id])m=stoneTones[id];
 c.save();c.translate(x+a,y+b);c.scale(s,s);c.translate(-x,-y);
 shape(m[0],-14,-3,-12,-12,-5,-19,5,-18,13,-13,17,-4,12,0,0,2,-9,1);
 shape(m[2],-13,-4,-11,-12,-4,-18,5,-17,12,-13,9,-4,0,0,-8,-1);
 shape(m[1],12,-12,16,-4,11,-1,1,0,6,-10);
 shape(m[3],-12,-6,-10,-12,-4,-17,6,-15,5,-10,-3,-6);
 shape(m[4],-9,-12,-5,-17,4,-16,8,-14,-2,-11);
 p(m[5],-5,-17,6,1);p(m[4],-11,-9,3,1);p(m[1],-6,-3,3,1);
 if(id===3){
   shape(m[4],-12,-10,-6,-17,5,-18,12,-14,7,-10,1,-11,-7,-9);
   shape(m[5],-10,-12,-6,-17,3,-18,8,-15,2,-13);
   p(m[4],-7,-11,2,4);p(m[4],5,-10,3,2);p(m[5],-4,-11,5)
 }else if(!j&&id===2){
   p('#291d30',-6,-12,9,2);p('#ff632c',-6,-12,7);p('#ffbb48',-5,-12,3);
   for(let i=0;i<7;i++)p(i<4?'#df4a29':'#8b302b',1-i*.5,-12+i,2,1);
 }else if(!j){
   const moss=id===5?['#1b4c52','#24a296','#56d9bc']:id===4?['#71542b','#bf892e','#ebac37']:['#45563b','#79943c','#a2ad4f'];
   for(let i=0;i<27;i++){let a=r()*12-10,b=-14+r()*7-2;p(moss[0],a,b,3,2);p(moss[r()<.6?1:2],a,b-1,3,1)}
 }
 c.restore()
 };
 function leaves(a,b,w,h,kind){
 let cols=[['#173d31','#235334','#3b7133','#609536','#91b942','#c7d756'],['#163b38','#195444','#2d7052','#3f9263','#79b757','#bee06a'],['#393e23','#53632b','#7d8f31','#a19f38','#c2be48','#f3d577']][kind];
 if(o.k==='bush'&&foliage[id])cols=foliage[id];
 e(cols[0],a,b,w,h);
 for(let j=0;j<68;j++){
 let t=r()*TAU,d=Math.sqrt(r()),u=w*d*Math.cos(t),v=h*d*Math.sin(t);
 let i=clamp(round(2.4-u/w-v/h*1.9+r()-.42),1,4);
 p(cols[i-1],a+u-2,b+v,6,3);p(cols[i],a+u-2,b+v-1,5,2);p(cols[i+1],a+u-1,b+v-2,2,1)}
 }
 function log(a,b,s){
 for(let i=0;i<s;i++){
 let v=b-round(i*.26);p('#392821',a+i,v-6,1,9);p('#6d4228',a+i,v-6,1,7);p('#98562e',a+i,v-5,1,4);p(r()<.65?'#d5904c':'#b77542',a+i,v-5);p('#513129',a+i,v-r()*4)}
 e('#3f2a22',a,b-2,4,5);e('#ecba6a',a,b-2,3,4);e('#ab6136',a,b-2,2,3);p('#ffd77b',a-1,b-4,2,3)
 }
 switch(o.k){
 case 'rock':rock(1,-2,.92+r()*.3,false);rock(-12,0,.53,true);rock(11,1,.37,false);break;
 case 'stone':rock(2,-3,.56,true);rock(-6,0,.38,true);rock(6,0,.28,true);break;
 case 'log':log(-16,-1,34);log(-10,1,28);leaves(5,-11,6,3,0);break;
 case 'wood':log(-9,-1,16);log(-3,0,14);log(-6,-6,16);break;
 case 'bush':leaves(-7,-12,11,10,o.v%2);leaves(7,-8,10,7,0);leaves(-12,-5,7,5,0);break;
 case 'berry':leaves(-2,-9,10,8,1);leaves(6,-6,6,5,0);
 for(let i=0;i<12;i++){let a=r()*18-10,b=-r()*11-5;p('#661f2a',a-1,b,4,3);p('#bd2831',a,b-1,3,3);p('#ff4040',a,b-1,2,2);p('#ffae75',a,b-1)}break;
 case 'mushroom':
 for(let [a,b,s] of [[-4,-3,5],[4,0,4],[-8,1,3]]){
 p('#774132',a-2,b-6,5,7);p('#fce0a7',a-1,b-7,3,7);p('#762831',a-s,b-7,s*2+1,3);p('#c94728',a-s,b-9,s*2+1,3);p('#fc6432',a-s+2,b-11,s*2-3,3);p('#ffdea1',a-1,b-10,2,2);p('#ffdeae',a+2,b-8)}
 break;
 case 'scrap':
 p('#402f26',-10,-9,13,9);p('#995137',-9,-8,11,7);p('#dab075',-9,-8,11);p('#432d27',-7,-6,3,3);
 e('#293739',5,-5,7,6);e('#acac91',4,-6,6,5);e('#455154',4,-6,3,3);
 for(let i=0;i<14;i++){p('#3c4142',i-10,-round(i*.3),1,3);p('#b3b9a2',i-10,-round(i*.3)-1,1,2)}
 p('#bc6a3b',-5,-12,9,3);p('#f4b161',-4,-12,7);break;
 default:{
 let isReed=o.k==='reed',isHerb=o.k==='herb',isFiber=o.k==='fiber';
 const wild=o.k==='flower'?foliage[id]:null;
 for(let i=0;i<21;i++){
 let a=r()*12-6,h=4+r()*(isReed?14:10),dx=(r()-.5)*8+a*.6;
 for(let j=0;j<h;j++){let l=a+dx*(j/h)**1.35;p(wild?wild[0]:isHerb?'#195249':'#385b2b',l,-j,2,1);p(wild?wild[j<5?2:3]:isHerb?j<7?'#329467':'#61cb9b':j<5?'#76992c':'#bdd249',l-1,-j)}
 if(i>14&&isReed){p('#4e3822',a+dx,-h-3,2,5);p('#bc7135',a+dx,-h-3,1,3)}
 else if(i>13&&h>8){p(wild?wild[3]:isHerb?'#844992':isFiber?'#b3893f':'#e59732',a+dx-1,-h,3,3);p(wild?wild[4]:isHerb?'#dd96f8':isFiber?'#fdd873':'#fff0c4',a+dx-2,-h,3,2);p(wild?wild[5]:'#ffface',a+dx,-h-1,2,1)}
 }}
 }
 assets.set(key,canvas);return canvas
 }
 return {draw,obj,air}
})();
