/* Les Veilleurs — sprites de la forêt, composés sur une grille de pixels. */
(() => {
  'use strict';
  const cache = new Map();
  const palette = (hex) => hex.split(' ').map(s => {
    const n = parseInt(s,16);
    return 0xff000000 | (n & 255) << 16 | (n & 65280) | n >> 16;
  });
  const bark = palette('201f29 33242a 4f322d 69412f 925735 b87b44 d5a05c f5ca79');
  const moss = palette('16372f 264e3f 497036 708f35 99ae3e c8cd5d e9e273');
  const pine = [
    palette('0c262a 103337 11423c 185344 22674c 347d4a 4f924c 74ae4a a1c654 d2e469'),
    palette('0e292c 0f3536 154742 175c4c 237554 398c55 5ba150 88b94c b9d550 e4e96e'),
    palette('102532 15343c 164741 1c5752 266d59 368363 549c60 78b756 a4d15d d4e276')
  ];
  const gold = [
    palette('2c3032 63352c 87482b ac5e2a c97b2c e19932 eeb539 f5cc50 fbe276 fff2a3'),
    palette('263333 503626 764323 925d23 b57b22 d7982c edbb35 f1d049 f7e56b ffeed3'),
    palette('312d2f 553331 7c3c2c a8502b d26728 e78d27 f6a736 fac34a fddd61 fff095')
  ];
  const palms=[
    palette('0e302b 134336 1a5d40 217746 329049 4cab49 74c44a 9ed157 c7e569 e5f587'),
    palette('0c3034 11453e 136247 197d4e 209754 31ab54 52c45c 84d654 b6e564 e4ed72'),
    palette('0e3038 144441 1d6046 277946 369946 61ae3c 8cc344 b1d650 d7e861 f7ee74')
  ];
  const ember=palette('251d2b 47222d 712530 9b2832 b93429 de4927 f76b2a ff983c ffc556 ffe285');
  const charcoal=palette('18172b 28202b 382334 522b34 78382f a6492c ed6126 ffab34');
  const lilac=palette('162242 252252 41336e 5d3c8b 8049a4 9d5cb9 b773d5 ce92ea efacfa f8dafa');
  const spirit=palette('172b42 203a52 304162 554876 6963a3 8b86c2 e5ace9 f8e1ff');
  const ice=palette('10293a 19384c 22495d 345a76 517fa2 7eacc8 a5d5e7 ceeef0 e3faf4 ffffee');
  const ivory = palette('28282d 3e3439 624f42 877c68 b7ad92 d4cdad efeacb fffbd6');
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const size = {palm:[136,129],frostpine:[106,162],embertree:[102,128],relictree:[102,128],pine:[106,162],fir:[70,112],birch:[102,128],snag:[77,99],stump:[39,25]};
  const forms=new Map();
  function stamps(w,deciduous){
    const key=w*2+Number(deciduous);
    if(forms.has(key)) return forms.get(key);
    const leaves=[
      ['   34  ',
       '  344 3',
       ' 354334',
       ' 44323 ',
       '333221 ',
       '  21   '],
      ['    4   ',
       '  3443  ',
       '  453324',
       '  44332 ',
       '342322  ',
       '  211   '],
      ['  43  ',
       ' 4533 ',
       '443343',
       ' 3323 ',
       ' 221  ',
       ' 2    '],
      ['  4  ',
       ' 4433',
       '3322 ',
       ' 21  '],
      [' 43 ',
       '4332',
       ' 32 '],
    ];
    const sprays = [
      ['     4   4    ',
       '      4 43 2  ',
       '   4  434332  ',
       '    545333321 ',
       '   5444332223 ',
       '  54433223222 ',
       ' 5444332222111',
       '34332322311 1 ',
       ' 43322122 1   ',
       '332221 21     ',
       '32 21  1      ',
       '1  1   1      '],
      ['        3  ',
       '     4 34 3',
       '     443332',
       '    4333321',
       '  54432232 ',
       ' 5433232213',
       '443332212 2',
       ' 3223211  1',
       '321 21     ',
       '2   1      ',
       '1          '],
      ['     4   ',
       '   4 43  ',
       '   544332',
       '   443222',
       '  4332322',
       ' 53332211',
       ' 4322121 ',
       '3221122  ',
       ' 231 11  ',
       '1211 1   ',
       ' 21  1   ',
       ' 1       '],
      ['     43 ',
       '   44322',
       '  453221',
       ' 543212 ',
       ' 3321 1 ',
       '3221    ',
       ' 21     ',
       ' 1      '],
      ['    4     ',
       '   4544  3',
       '   543323 ',
       '  5432332 ',
       ' 54332322 ',
       ' 433122211',
       ' 321223112',
       '231 221  1',
       '21  21    ',
       '1   21    ',
       '    1     '],
      ['    43  ',
       '   5433 ',
       '  543233',
       '  432 21',
       ' 342  1 ',
       ' 21     ',
       ' 1      ']
    ];
    const table=(deciduous?leaves:sprays).map((f,idx)=>[-1,1].map(s=>{
      const dx=deciduous?f[0].length>>1:(idx===4?5:f[0].length-3);
      const dy=deciduous?f.length>>1:0;
      const data=[];
      for(let j=0;j<f.length;++j) {
        const row=f[j];
        for(let k=0;k<row.length;++k) if(row[k]!==' ') {
          data.push((j-dy)*w+s*(k-dx),Number(row[k])-3);
        }
      }
      return Int16Array.from(data);
    }));
    forms.set(key,table);
    return table;
  }
  function create(kind,v) {
    const [w,h] = size[kind];
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    const ctx = c.getContext('2d');
    const buf = ctx.createImageData(w,h);
    const bits = new Uint32Array(buf.data.buffer);
    const cx=w>>1, cy=h-1;
    let seed = 1643734+v*1531 + h*313;
    function rnd(){
      seed = Math.imul(1664525,seed)+1013904223|0;
      return (seed>>>0)/4294967296;
    }
    const r=(a,b)=>a+Math.floor((b-a+1)*rnd());
    const sign=()=>rnd()>.5?1:-1;
    function dot(x,y,col) {
      x=cx+Math.round(x); y=cy+Math.round(y);
      if(x>=0&&y>=0&&x<w&&y<h) bits[y*w+x]=col;
    }
    function line(x,y,x1,y1,col) {
      const n = Math.ceil(Math.max(Math.abs(x1-x), Math.abs(y1-y))) || 1;
      for(let i=0;i<=n;++i) dot(x+(x1-x)*i/n,y+(y1-y)*i/n,col);
    }
    // Les deux sens d’une touffe sont précalculés une fois, par largeur.
    function stamp(table,shape,flip,x,y,palette,l){
      const shapeData = table[shape][flip<0?0:1];
      const pos=(cy+Math.round(y))*w+cx+Math.round(x);
      for(let i=0;i<shapeData.length;i+=2){
        bits[pos+shapeData[i]]=palette[clamp(l+shapeData[i+1],0,9)];
      }
    }
    const relic=kind==='relictree',fire=kind==='embertree',frost=kind==='frostpine';
    const a=kind==='birch'?ivory:relic?spirit:fire?charcoal:bark;
    // Bois fendu, écorce, contreforts et mousse commune aux troncs.
    function mossy(x,y,n,base=2) {
      const palette=frost?ice:fire?ember:relic?lilac:moss;
      const q = k => palette[clamp(k+base+(frost?4:fire||relic?1:0),0,palette.length-1)];
      for(let j=0;j<n;j++){
        let dx=x+r(-n,n), dy=y+r(-1,1);
        line(dx-1,dy,dx+1,dy,q(-1));
        line(dx,dy-1,dx+r(1,2),dy-1,q(r(0,1)));
        if(rnd()>.25) dot(dx-1,dy-2,q(2));
        if(rnd()>.78) line(dx,dy+1,dx,dy+r(1,3),q(-1));
      }
    }
    function limb(x,y,x1,y1,d,d1,light=0) {
      const n=Math.max(Math.abs(x1-x),Math.abs(y1-y))||1;
      const horiz=Math.abs(x1-x)>Math.abs(y1-y);
      let crack=r(0,Math.floor(d));
      for(let i=0;i<=n;i++){
        const f=i/n, u=x+(x1-x)*f, z=y+(y1-y)*f;
        const width=d+(d1-d)*f;
        const start=Math.round((horiz?z:u)-width/2);
        const end=Math.round((horiz?z:u)+width/2);
        if(rnd()>.84) crack=r(0,Math.ceil(width));
        for(let j=start;j<=end;j++){
          const t=(j-start)/Math.max(end-start,1);
          let l=t<.4?5:t<.68?3:2;
          if(j===start) l=width>2?2:4;
          if(j===end) l=0;
          else if(j===start+crack) l-=r(1,2);
          const shade=j===end?0:clamp(l+light,1,7);
          dot(horiz?u:j,horiz?j:z,a[shade]);
        }
      }
    }
    function roots(x,y,s) {
      for(const f of [-1,1]) {
        const d=Math.round((1.6+rnd()*.55)*s)*f;
        limb(x,y-s*1.25, x+d*.7,y-1,s,2,f<0?-1:-2);
        limb(x+d*.7,y-1,x+d,y-r(0,2),3,0,-1);
        if(rnd()<.7) mossy(x+d*.75,y-3,3,f<0?2:1);
      }
    }
    function base(x,y,s,light=0){
      for(const f of [-1,1]) {
        const d=Math.round((1.05+rnd()*.55)*s)*f;
        limb(x+.38*f*s,y-s*1.6, x+d*.72,y,s*.7,2,light-(f>0));
        limb(x+d*.72,y,x+d,y+r(0,2),2,0,light);
      }
      limb(x-.1*s,y-1.6*s,x-.28*s,y+1,s*.61,2,light+1);
      line(x-.28*s-1,y+1,x-.28*s+1,y+1,a[0]);
      const bx=x-sign()*s*.61;
      mossy(bx,y-1,Math.floor(.6*s),bx<0?3:2);
      for(let j=0;j<s*.6;j++) {
        const u=(s*.65+rnd()*s)*sign();
        line(x+u,y+1,x+u+r(-2,2),y-r(1,3),moss[r(2,5)]);
      }
    }
    function cut(x,y,s) {
      for(let j=-Math.floor(s/2);j<=s/2;j++) {
        const dx = Math.round(s*Math.sqrt(1-(2*j/s)**2));
        for(let i=-dx;i<=dx;i++){
          const t=Math.sqrt(i*i+4*j*j)/s;
          const shade=t>.89 ? (j<=0?6:1) : t>.72?7:t>.59?5:t>.43?6:t>.29?5:t>.16?6:4;
          dot(x+i,y+j,bark[shade]);
        }
      }
      line(x+s-1,y-1,x+s*.54,y,bark[2]);
      line(x-s,y,x-s*.69,y,bark[3]);
      line(x-s*.56,y+2,x-s*.25,y+1,bark[4]);
    }
    function stump() {
      const s=r(5,6), y=-r(9,12);
      roots(0,-2,s+1);
      limb(0,-2,0,y,s*2+1,s*2);
      base(0,-2,s+1);
      const side=sign();
      limb(side*3,-6,side*r(7,10),y,3,1,0);
      cut(0,y,s);
      mossy(3,y+3,4,3);
      if(v%2){
        const x=side*6;
        line(x,-4,x,-8,ivory[6]);
        line(x-2,-7,x+2,-7,bark[1]);
        line(x-1,-9,x+1,-9,gold[2][4]);
        line(x-2,-8,x+2,-8,gold[2][3]);
        dot(x-1,-9,ivory[7]);
      }
    }
    function bough(x,y,side,len,diameter,depth){
      let dx=side*r(10,15), dy=-r(2,7);
      let n=depth?3:2;
      for(let j=0;j<n;j++){
        let u=x+Math.round(dx*len*.04), z=y+Math.round(dy*len*.04);
        let d=diameter*(n-j)/n;
        limb(x,y,u,z,d,diameter*(n-j-1)/n,depth?0:-1);
        if(j===1 && depth) bough(x,y,rnd()>.4?-side:side,len*.5,diameter*.5,depth-1);
        if(!depth && j===1 && rnd()<.5) line(x,y,x+r(-2,2),y-r(2,6),bark[1]);
        if(depth&&j===0&&rnd()<.7) mossy(u,z-1,r(2,3));
        if(rnd()<.15&&diameter>2) {
          for(let k=0;k<3;k++){
            const l=r(3,12);
            line(x+k,y,x+k,y+l,moss[0]);
            line(x+k-1,y,x+k-1,y+l*.64,moss[r(1,3)]);
          }
        }
        dx=side*r(0,7); dy=-r(6,10);
        x=u;y=z;
      }
    }
    function snag(){
      let s=r(6,8), x=0, y=-3, side=sign();
      roots(x,y,s);
      for(let j=0;j<4;j++){
        let u=x+side*r(1,6), z=y-r(13,17);
        let d=s*1.7-j*2;
        limb(x,y,u,z,d,d-2,0);
        if(j===0) base(0,-3,s);
        if(j===1) mossy(x-3,y,r(2,4),2);
        side*=-1;
        bough(u,z,-side,r(18,30)-j*2, 6-j,1);
        if(j===3) {
          limb(u,z,u-side*r(1,6),z-r(11,19),d-2,.3,1);
          line(u+side,z,u+side*2,z-r(3,7),bark[3]);
        }
        x=u; y=z;
      }
    }
    // Palmes arquées, en contre-jour sur les plages du récif.
    function palm(){
      const p=palms[v%3];
      const shade=l=>p[clamp(l,0,p.length-1)];
      const side=sign(), tipX=side*r(5,15),tipY=-r(63,77), bend=r(8,16);
      const tx=t=>Math.round(tipX*t-side*bend*4*t*(1-t));
      const ty=t=>Math.round(-2+(tipY+2)*t);
      roots(0,-2,6);
      for(let j=0;j<14;j++){
        const f=j/14, q=(j+1)/14;
        const x=tx(f),y=ty(f),a=tx(q),b=ty(q);
        const w=Math.round(5+3*(1-f)**4+1.6*f**4);
        limb(x,y,a,b,w,w+1,j>11?-1:0);
        line(a-w*.53,b-1,a+w*.55,b+1,bark[1]);
        line(a-w*.53,b-2,a+w*.08,b-1,bark[5]);
        line(a-w*.53,b+1,a-1,b+2,bark[r(4,6)]);
        line(a+w*.3,b+2,x+w*.4,y,bark[2]);
      }
      base(0,-2,6);
      function frond(s,len,drop,arc,base,weight) {
        const points=[];
        for(let i=0;i<=len;i++) {
          const t=i/len;
          const x=tipX+i*s, y=tipY+t*drop-4*t*(1-t)*arc;
          const light=base+Math.round(1.7*Math.sin(t*3.4)-.72*t);
          const l=weight*Math.sin(t*Math.PI)**.62;
          const dx=l*(.68-.45*t), dy=l*(.56+.86*t)+1;
          const gap=i>len*.25&&rnd()<.17;
          if(!gap) {
            for(let j=0;j<=1;j++){
              const endX=x+s*(dx+j),endY=y+dy+r(-1,2);
              line(x+s*j,y,endX,endY,shade(light-3));
              line(x+s*j,y,endX,endY-2,shade(light-2+j));
              line(x+s*j,y,x+s*(dx*.7+j),y+dy*.57,shade(light-1+j));
            }
          }
          points.push([x,y,light,l]);
        }
        let a=tipX,b=tipY;
        for(let [x,y,light,l] of points){
          const dx=l*.56;
          const dy=l*(rnd()<.25?.14:.32);
          line(x,y,x+s*dx,y-dy,shade(light));
          if(rnd()>.3) line(x,y,x+s*dx*.87,y-dy-1,shade(light+1));
          line(a,b,x,y,shade(light+1));
          if(rnd()>.45) dot(x,y+1,shade(light-1));
          a=x;b=y;
        }
      }
      for(let s of [-1,1]){
        frond(s,r(15,24),-r(15,22),r(8,16),s<0?5:3,8);
        frond(s,r(35,43),-r(3,9),r(11,17),s<0?5:4,9);
        frond(s,r(34,40),r(9,18),r(8,14),s<0?4:3,10);
      }
      for(let x of [-4,3,0]){
        let y=tipY+(x===0?8:4);
        for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(i*i+j*j*.85<15)
          dot(tipX+x+i,y+j,bark[clamp(3-Math.round(i*.61+j*.49),0,6)]);
        dot(tipX+x-1,y-2,bark[7]);
      }
      for(let s of [1,-1]){
        frond(s,r(20,29),r(23,31),r(8,14),s<0?5:3,10);
      }
      frond(side,r(10,14),r(27,34),r(5,12),5,7);
    }
    function birch(){
      const p=fire?ember:relic?lilac:gold[v%3];
      const shade=l=>p[clamp(l,0,p.length-1)];
      const table=stamps(w,true);
      function leaf(x,y,l,shape,flip){
        stamp(table,shape,flip,x,y,p,l);
      }
      function crown(x,y,rx,ry,l) {
        const d=r(-5,5);
        for(let j=ry;j>=-ry;j--){
          const stretch=Math.sqrt(1-(j*j)/(ry*ry));
          const span=Math.round(rx*stretch);
          const cx=Math.round(x+j/ry*d);
          const mid=clamp(l-(j>0?2:1),0,8);
          line(cx-span,y+j,cx+span,y+j,shade(mid));
          if(rnd()<.64) {
            for(let s of [-1,1]){
              const px=cx+s*span+r(-1,1);
              leaf(px,y+j,mid,r(1,4),sign());
              if(rnd()<.24) {
                dot(px+s*4,y+j+r(-1,1),shade(mid+2));
                dot(px+s*5,y+j-1,shade(mid+1));
              }
            }
          }
        }
        for(let j=ry;j>=-ry;j-=3){
          const span=Math.round(rx*Math.sqrt(1-(j*j)/(ry*ry)));
          for(let i=span;i>=-span;i-=r(3,5)){
            const px=x+i+j/ry*d+r(-1,1), py=y+j+r(-2,1);
            let light=l+Math.round(-i/rx*1.25-j/ry*1.8+rnd()-.5);
            if(j>ry*.55&&i>0&&rnd()<.3) continue;
            leaf(px,py,light,r(0,3),sign());
            if(rnd()<.25) leaf(px-3,py+r(2,6),light-1,4,sign());
            if(rnd()<.3) dot(px-1,py-3,shade(light+2));
          }
        }
      }
      const s=sign(), h=r(90,99)+(relic?7:0);
      const b=s*r(1,4);
      // Bouquets du fond puis tronc clair et rameaux.
      crown(s*13,-h+43,14,9,2);
      crown(-s*19,-h+42,13,12,2);
      crown(3,-h+54,12,7,2);
      roots(0,-2,5);
      const fork=b-s*r(2,6);
      limb(0,-2,b,-22,8,7,1);
      limb(b,-22,fork,-42,7,5,1);
      limb(fork,-42,b,-57,5,3,1);
      limb(b,-57,b-5,-76,3,1);
      for(let j=-4;j>=-47;j-=r(3,6)) {
        const x=j<-22?b+(b-fork)*(j+22)/20:-j*b/22;
        const d=j<-23?2:3;
        const u=r(-d,d-1);
        line(x+u,j,x+Math.min(d,u+r(1,3)),j,ivory[r(0,2)]);
        dot(x+u-1,j-1,ivory[3]);
        if(rnd()<.5) dot(x-2,j+1,ivory[7]);
      }
      base(0,-2,5);
      for(let f of [-1,1]) {
        const z=f===s?-24:-34;
        const x=f===s?b:fork;
        const knee=x+f*r(9,13);
        limb(x,z,knee,z-10,4,3);
        limb(knee,z-10,knee+f*7,z-27,3,1);
        limb(knee,z-10,knee+f*11,z-14,2,1);
        limb(knee+f*11,z-14,knee+f*18,z-24,1,0);
        limb(knee+f*4,z-19,knee+f*1,z-25,1,0);
        line(knee+f*9,z-14,knee+f*8,z-19,bark[1]);
      }
      crown(-s*r(22,27),-h+r(32,44),11,11,4);
      crown(s*r(18,24),-h+38,12,9,4);
      crown(b,-h+35,16,12,4);
      crown(s*r(25,28),-h+r(41,49),9,7,s===1?3:5);
      if(v%2) crown(s*r(16,23),-h+r(45,50),8,5,s===1?4:6);
      crown(-s*r(11,17),-h+r(39,46),11,7,s===1?5:3);
      crown(-s*r(18,23),-h+23,12,11,s===1?6:4);
      crown(s*r(18,23),-h+26,11,9,s===1?4:6);
      crown(-b,-h+18,18,14,5);
      crown(s*r(6,11),-h+32,11,8,s===1?4:6);
      crown(-s*r(7,14),-h+24,12,8,s===1?6:5);
      crown(b*2,-h+7,12,9,6);
      crown(-s*7,-h+12,9,8,s===1?7:6);
      if(fire||relic) {
        const L=relic?palette('385595 44bdce 7df6e3 e2ffeb'):palette('7d2223 ee4628 ffab48 fff8ac');
        // Sève lumineuse jusque dans les racines.
        let dx=0;
        for(let j=-4;j>=-36;j--){
          const x=j<-22?b+(b-fork)*(j+22)/20:-j*b/22;
          if(rnd()<.48)dx=clamp(dx+sign(),-2,2);
          dot(x+dx+1,j,L[0]);dot(x+dx,j,L[r(1,2)]);
        }
        for(let i=0;i<32;i++){
          let x=r(-36,36), y=-h+r(4,46);
          if(!bits[(cy+y)*w+cx+x]&&rnd()>.25)continue;
          dot(x,y,L[3]);
          if(i%3===0){
            line(x,y-2,x,y+2,L[2]);
            line(x-1,y,x+1,y,L[2]);dot(x,y,L[3]);
          } else dot(x+1,y,L[1]);
        }
        if(relic)for(let k=0;k<11;k++){
          let x=sign()*r(9,30),y=-h+r(20,36);
          const d=y+r(15,30);
          line(x,y,x,d,lilac[2]);
          for(let j=y;j<=d;j+=r(2,5)){
            let s=sign();
            line(x,j,x+s*2,j+2,lilac[r(4,6)]);
            dot(x+s,j,lilac[7]);
          }
          line(x,d,x,d+3,L[1]);dot(x,d+1,L[3]);
        }
      }
    }
    function evergreen() {
      const young = kind==='fir';
      const p = frost ? ice : pine[v%3];
      const H = young?r(83,96):r(128,146);
      const W = young?r(22,27):r(36,43);
      const n = young?r(4,5):r(6,7);
      const lift=young?r(20,25):r(27,35);
      const gap=(H-lift-10)/n;
      const radius=young?r(4,5):r(6,8);
      const lean=sign()*r(1,5);
      const at = y => Math.round(lean*y/-H+.8*Math.sin(.1*y));
      const shades = l => p[clamp(l,0,p.length-1)];
      // Les branches se terminent en petites grappes d’aiguilles retombantes.
      const table=stamps(w,false);
      function spray(x,y,s,shape,level){
        stamp(table,shape,-s,x,y,p,level);
      }
      function arm(origin,y,s,dist,drop,light){
        const len = Math.hypot(dist,drop);
        const step = Math.ceil(len/(young?3.6:4.7));
        let x=origin,z=y;
        const kink = r(-3,4);
        for(let i=0;i<=step;i++) {
          const t=i/step;
          const u=Math.round(origin+s*dist*(t*t*.36+t*.64));
          const q=Math.round(y+drop*(1-(1-t)**1.35)+kink*Math.sin(t*Math.PI));
          line(x,z,u,q,shades(1));
          const lift = t<.24?-2:t<.77?-1:0;
          const shape=i===step?3:dist<.36*W?2:young||t>.7?1:r(0,1);
          let l=light+lift+r(-1,1);
          if(t>.42 && rnd()<.5){
            const u1=u+s*r(3,8),q1=q-r(2,5);
            line(u,q,u1,q1,shades(l-1));
            line(u,q-1,u1-s,q1,shades(l+1));
            line(u1-2*s,q1+1,u1-2*s,q1-1,shades(l+2));
          }
          spray(u,q-2+r(-1,1),s,shape,l);
          if(i>step*.22 && rnd()<.52){
            spray(u+s,q-4+r(-2,1),s,3,l+1);
          }
          if(i>step*.32 && rnd()<.62){
            spray(u+s*r(-3,1),q-5+r(-2,2),s,5,l+1);
          }
          x=u; z=q;
        }
      }
      let tiers=[];
      for(let j=0;j<n;j++){
        const f=j/n;
        const y=-Math.round(lift+j*gap)+r(-1,1);
        const w=Math.round(W*Math.pow((1-f),.7));
        const x=at(y);
        tiers.push({f,w,x,y});
        for(const s of [-1,1]){
          arm(x,y-gap*1.6,s,w*.82-5,gap*1.3,1);
        }
      }
      roots(0,-3,radius);
      let prev=-2, px=0;
      for(let i=0;i<8;i++){
        const y=Math.round(-H*(i+1)/8)+4;
        const x=at(y);
        limb(px,prev,x,y,radius*(1.55-i*.19),radius*(1.55-(i+1)*.19),i===0?0:-2);
        if(i===0) {
          base(0,-3,radius);
          for(let k=0;k<radius;k++){
            const by=r(-lift,-7), bx=at(by)+r(-radius*.47|0,radius*.44|0);
            line(bx,by,bx,by+r(1,6),bark[bx<0?r(2,5):r(1,3)]);
          }
          mossy(-Math.floor(radius*.68),-4,2,2);
          const s=sign();
          limb(x,y+3,x+s*radius,y-r(0,3),3,1,-1);
        }
        px=x;prev=y;
      }
      // Nœuds, fragments d’écorce et départs de branches au bas du houppier.
      const savedSeed=seed;
      for(let j=0;j<radius;j++){
        const by=r(-lift-4,-10), bx=at(by)+r(-radius*.47|0,radius*.44|0);
        line(bx,by,bx,by+r(1,6),bark[bx<0?r(2,4):r(1,3)]);
      }
      for(const s of [-1,1]){
        const py=-lift+r(4,9), px=at(py);
        limb(px+s*.27*radius,py,px+s*(radius+r(3,8)),py-r(2,6),3,1,-1);
        line(px+s*radius,py-2,px+s*(radius+2),py-5,bark[2]);
      }
      seed=savedSeed;
      for(const {f,w,x,y} of tiers){
        for(let j=0;j<(young?2:3);j++){
          for(let s of [-1,1]){
            const k=j/(young?2:3);
            const reach=Math.max(0,Math.round((w-6)*(1-k)+r(-2,2)));
            const drop=gap*(1.03+.25*rnd()+k*.57);
            const top=y-gap*(1.16+.21*rnd())+r(-2,2);
            const exposure=(s<0?4:2)+Math.round(f*2.7)+r(0,1)-(f===0&&j>0?1:0);
            arm(x,top,s,reach,drop,exposure);
          }
        }
        let sx=sign();
        for(let j=0;j<(young?3:6);j++){
          sx*=-1;
          const px=x+r(-4,4)+sx*r(1,4);
          const py=y-(young?5:7)-j+r(-2,3);
          spray(px,py,sx,4,Math.round(2.6+f*3.1)+r(-1,1));
        }
      }
      const topX=at(-H);
      line(topX,-H,topX,-H+16,shades(4));
      for(let j=15;j>=4;j-=3){
        const s=sign();
        for(const d of [s,-s]){
          const x=at(-H+j);
          spray(x+d*Math.round(j*.28-2),-H+j,d,j<12?5:3,d<0?7:4);
          if(j<10) {
            line(x,-H+j+3,x+d*r(2,4),-H+j-1,shades(d<0?7:4));
          }
        }
      }
      line(topX+1,-H+9,topX+1,-H,shades(4));
      line(topX,-H+6,topX,-H-4,shades(7));
      line(topX,-H+6,topX+3,-H+1,shades(4));
      line(topX,-H+6,topX-4,-H+4,shades(7));
      line(topX-1,-H+3,topX-2,-H+1,shades(8));
      line(topX-1,-H,topX-1,-H-2,shades(7));
      if(frost) {
        // La neige s’accumule sur les cimes et les pointes des rameaux.
        for(let x=-44;x<=44;x++){
          let prev=false;
          for(let y=-H-5;y<-13;y++){
            const l=bits[(cy+y)*w+cx+x];
            if(!l){prev=false;continue}
            if(!prev){
              dot(x,y-1,ice[x<0?9:7]);dot(x,y,ice[x<0?8:6]);
            } else if(l===ice[5]>>>0&&rnd()<.6)dot(x,y,ice[6]);
            prev=true;
          }
        }
        for(let j=0;j<7;j++){
          const x=sign()*r(4,12);
          line(x-2,-3,x+2,-3,ice[6]);line(x-1,-4,x+2,-4,ice[9]);
        }
      }
    }
    if(kind==='palm') palm();
    else if(kind==='stump') stump();
    else if(kind==='snag') snag();
    else if(kind==='birch'||fire||relic) birch();
    else evergreen();
    ctx.putImageData(buf,0,0);
    return c;
  }
  window.Trees = {
    draw(ctx,kind,x,y,variant=0) {
      variant=(variant>>>0)%6;
      const key=kind+variant;
      let c=cache.get(key);
      if(!c) { c=create(kind,variant);cache.set(key,c); }
      ctx.drawImage(c,x-(c.width>>1),y-c.height+1);
    }
  };
})();
