/* Le bivouac et les vestiges. Les planches sont peintes une fois, pixel par pixel. */
(() => {
  'use strict';
  const atlas = Object.create(null);
  let c, seed;
  const rnd = n => ((seed = Math.imul(seed,1664525)+1013904223|0)>>>0) % n;
  const pick = arr => arr[rnd(arr.length)];
  const ink='#192b31', umber='#382f30', tar='#17232b', 
    wood=['#302f30','#584137','#7f5741','#a6704c','#ca935b','#edbd7b','#f4d18c'],
    iron=['#152631','#28404a','#405863','#617476','#8b998c','#b9bca0','#e4dfb6'],
    leaf=['#173836','#23503f','#32684a','#538544','#80a445','#abc04d','#d5d968'],
    rust=['#522e2d','#743630','#934333','#b55639','#db7142','#ed9955','#fbc471'],
    cloth=['#203037','#2c4441','#446055','#627851','#87934f','#a8a955','#ccbe68','#e6d582','#ffe9ac'];
  function r(x,y,w,h,k){
    c.fillStyle=k;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function dot(x,y,k){r(x,y,1,1,k)}
  function l(k,...points) {
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y;
      const d=Math.max(Math.abs(dx),Math.abs(dy))||1;
      for(let a=0;a<=d;a++) dot(x+dx*a/d,y+dy*a/d,k);
    }
  }
  function p(k,...points){
    let a=999,b=-999;
    for(let j=1;j<points.length;j+=2){
      a=Math.min(a,points[j]); b=Math.max(b,points[j]);
    }
    for(let y=a;y<b;y++){
      const xx=[];
      let i=points.length-2;
      for(let j=0;j<points.length;i=j,j+=2){
        if((points[i+1]>y)!==(points[j+1]>y))
          xx.push(points[j]+(y-points[j+1])*(points[i]-points[j])/(points[i+1]-points[j+1]));
      }
      xx.sort((u,v)=>u-v);
      for(let j=0;j<xx.length;j+=2){
        const x=Math.ceil(xx[j]);
        r(x,y,Math.floor(xx[j+1])-x+1,1,k);
      }
    }
    l(k,...points,points[0],points[1]);
  }
  function e(x,y,w,h,k){
    for(let d=-h;d<=h;d++){
      const a=Math.round(w*Math.sqrt(1-(d*d)/((h+.4)*(h+.4))));
      r(x-a,y+d,a*2+1,1,k);
    }
  }
  function shade(x,y,w,h){e(x,y,w,h,'#101d2d60');e(x,y,w-3,Math.max(1,h-1),'#101d2d47')}
  function moss(x,y,w,h=3){
    for(let i=0;i<w*1.25;i++){
      const a=x+rnd(w),b=y+rnd(h);
      const k=rnd(2);
      r(a,b,2+rnd(2),2,leaf[k]);dot(a+1,b+2,leaf[k]);
      r(a,b-1,2,1,leaf[k+2]);
      if(rnd(2))dot(a-1,b-1,leaf[k+3]);
    }
    for(let i=0;i<Math.max(2,w/2);i++)r(x+rnd(w),y-1+rnd(2),1+rnd(2),1,leaf[4+rnd(2)]);
  }
  function ivy(x,y,n){
    for(let i=0;i<n;i++){
      if(!rnd(4)) x+=rnd(3)-1;
      let d=rnd(2)?1:-1;
      dot(x,y+i,leaf[0]);
      if(!rnd(3)) continue;
      dot(x+d,y+i,leaf[1]);dot(x+d,y+i-1,leaf[2+rnd(3)]);
      if(!rnd(2))dot(x+d*2,y+i-1,leaf[2+rnd(3)]);
    }
  }
  function grass(x,y,w){
    for(let i=0;i<w/1.5;i++){
      const a=x+rnd(w),b=y+rnd(3),h=1+rnd(4);
      const slope=rnd(5)-2;
      l(leaf[1+rnd(2)],a+slope,b-h,a,b);
      dot(a+slope,b-h,leaf[3+rnd(3)]);
    }
  }
  function lantern(x,y,warm=true){
    r(x+1,y-2,3,1,ink);r(x,y-1,5,3,ink);
    r(x-1,y+1,7,6,umber);r(x,y+7,5,1,ink);
    r(x,y+2,5,4,warm?'#ef742b':iron[3]);r(x+1,y+2,3,4,warm?'#ffcd52':iron[4]);
    r(x+1,y+3,2,3,warm?'#fff5b0':iron[5]);r(x,y+6,3,1,wood[3]);
    r(x,y,3,1,wood[4]);dot(x+1,y-2,wood[5]);
    if(warm){
      const g=c.createRadialGradient(x+2,y+4,2,x+2,y+4,13);
      g.addColorStop(0,'#ffb12875');g.addColorStop(1,'#ff8b1000');r(x-11,y-9,28,28,g);
    }
  }
  function tent(){
    shade(39,55,34,6);shade(47,59,18,4);shade(66,51,21,6);
    // Pegs on the far side.
    l(ink,68,4,73,11,91,40); l(wood[5],68,3,74,11,92,39);
    r(91,37,2,5,wood[1]);r(91,37,2,1,wood[5]);
    // Fly, seen from the east.
    p(ink,8,56,17,40,26,21,30,11,40,9,65,2,69,2,73,16,81,35,88,49,85,51,61,62,54,63,29,59);
    p(cloth[1],15,54,32,14,67,3,74,23,87,48,68,57,56,62,33,58);
    p(cloth[3],32,12,67,3,69,10,72,19,80,36,85,47,63,56,57,60,43,33);
    p(cloth[4],32,12,67,3,69,12,74,24,81,38,77,33,81,42,76,37,73,36,66,23,68,31,76,45,68,40,68,45,64,42,66,48,59,51,44,31);
    p(cloth[5],33,12,67,3,69,13,71,17,67,12,71,24,66,19,61,14,63,22,58,18,65,32,60,28,55,25,61,37,54,31,52,32,45,24);
    p(cloth[6],32,12,67,3,69,12,67,9,64,7,62,8,57,8,54,10,51,9,53,14,49,12,45,14,41,14,39,16);
    l(cloth[7],31,12,67,3);l(cloth[8],32,12,44,9);
    l(cloth[5],49,10,52,19,66,45,69,54);
    l(cloth[3],50,10,54,21,66,43,70,53);
    l(cloth[2],51,13,54,21,57,26);l(cloth[2],68,47,71,53);
    l(cloth[7],50,9,51,14,53,17);
    // Tie-outs, patches, compression pleats.
    p(cloth[2],57,48,58,56,63,51,59,57,67,53,57,60);
    p(cloth[2],82,42,85,47,74,52,79,48,75,47,82,47);
    l(cloth[1],57,59,85,47);l(cloth[4],59,59,84,48);
    l(ink,68,3,69,9,73,20,78,32);
    l(cloth[6],68,6,70,13,74,22);
    p(cloth[3],61,23,66,21,69,27,64,29);
    p(cloth[4],62,23,66,22,68,27,65,28);l(cloth[6],62,23,65,22);
    for(let i=0;i<46;i++){
      const a=36+rnd(33),b=Math.floor(11-(a-36)*.24)+rnd(11);
      r(a,b,rnd(2)+1,1,rnd(2)?'#fff5b430':'#45302524');
    }
    // Side vent.
    p(cloth[2],45,22,54,19,59,28,50,31);
    p(cloth[1],47,22,53,21,57,27,51,29);
    l(cloth[4],49,24,54,23);l(cloth[3],50,26,55,25);
    l(cloth[5],49,31,58,28);
    p(cloth[4],45,22,53,19,57,21,47,24);
    l(cloth[7],45,22,53,19);
    // Front lining with glowing interior.
    p(tar,9,54,26,20,31,12,34,14,57,59,55,62,13,56);
    p('#432e29',19,53,32,20,48,56);
    p('#633b29',27,51,34,26,42,45,43,53);
    p('#9b5327',32,48,36,34,41,48);
    p('#d07c36',33,46,37,38,40,47);
    p('#271f27',22,52,31,45,43,47,46,56,37,57);
    // Bedroll and striped blanket.
    p(wood[1],18,52,34,46,42,48,43,54,37,57);
    p('#754131',21,52,33,46,42,48,42,52,33,55);
    p('#a04b35',23,51,33,46,42,48,32,53);
    l('#dc7f43',31,47,41,49);l('#ecb45c',28,48,38,50);
    l('#e9c178',26,49,36,51);l('#e4b26b',24,51,34,53);
    r(29,45,8,2,wood[4]);r(30,44,6,2,wood[6]);r(33,44,4,1,'#fff0a8');
    // Golden canvas around the door.
    p(cloth[4],10,54,14,46,23,29,30,12,33,12,39,25,48,42,57,59,48,58,43,44,34,25,31,21,26,33,18,55);
    p(cloth[6],10,53,19,36,30,13,32,15,28,26,21,38,18,48,15,52);
    p(cloth[7],14,47,26,23,30,14,32,16,29,20,27,27,24,31,18,43);
    l(cloth[8],11,52,20,34,28,18,30,12);
    p(cloth[5],32,15,37,22,44,36,51,49,53,55,48,53,43,42,39,34,34,24);
    p(cloth[7],32,14,41,31,48,46,45,43,38,30);
    p(cloth[6],34,16,39,24,51,46,56,58,51,51,47,40);
    l(cloth[8],33,14,40,27,47,40);l(cloth[3],43,38,51,53);
    l(cloth[2],32,18,37,28,45,46,49,57);l(cloth[1],31,18,25,34,17,55);
    // Rolled edges tied to the frame.
    p(cloth[3],19,40,27,26,24,40,19,53,16,52);
    l(cloth[7],18,46,23,35,26,29);l(cloth[6],18,51,22,43);
    l(wood[1],17,42,22,43);l(wood[5],18,41,22,42);
    p(cloth[3],36,27,42,36,47,47,49,57,45,55,42,42);
    l(cloth[6],38,31,43,42,47,55);l(cloth[7],44,47,47,53);
    l(wood[1],42,46,47,44);l(wood[5],42,45,47,43);
    l(cloth[2],48,58,56,59,58,60);l(cloth[6],48,57,54,58);
    // Ridgepole, bunting, and guy ropes.
    r(30,8,3,7,wood[1]);r(30,8,1,5,wood[5]);r(30,8,3,1,cloth[8]);r(30,13,4,1,ink);
    r(66,1,3,5,wood[1]);r(66,1,2,2,wood[5]);
    l(wood[1],30,13,16,34,2,55);l(wood[6],29,13,15,34,1,55);
    l(wood[1],32,13,53,42,66,62);l(wood[6],33,13,54,42,67,62);
    for(const [x,y] of [[2,54],[66,61],[88,48]]){
      r(x,y-1,2,5,wood[1]);r(x-1,y-1,3,1,ink);r(x,y-1,2,1,wood[5]);dot(x,y,wood[4]);
    }
    l(wood[2],29,13,25,19,22,20);p(rust[3],28,14,29,19,25,21,26,19,23,20);
    l(rust[6],27,16,24,19);
    // Hanging lantern and pack.
    l(ink,41,27,41,33);l(wood[4],40,28,40,33);
    lantern(39,34);
    shade(16,58,10,3);r(10,48,11,11,ink);r(9,51,13,7,ink);
    r(11,49,9,9,wood[2]);r(12,48,7,2,wood[4]);r(12,52,7,1,wood[1]);
    r(11,53,4,4,wood[3]);r(16,53,4,4,wood[3]);r(11,53,4,1,wood[5]);r(16,53,3,1,wood[5]);
    r(10,46,12,5,ink);r(9,47,13,3,ink);r(10,47,11,3,iron[3]);r(10,47,10,1,iron[5]);
    r(13,47,1,4,wood[1]);r(18,47,1,4,wood[1]);dot(13,47,wood[5]);dot(18,47,wood[5]);
    // Folded mat.
    p('#534035',23,54,36,56,31,60,17,58);l(wood[4],21,56,32,58);l(wood[3],19,57,31,59);
    grass(4,58,6);grass(54,61,7);grass(76,53,9);
  }
  function fire(frame){
    shade(18,29,17,6);
    e(18,28,14,6,tar);e(18,28,12,5,'#53302a');e(18,28,10,4,'#a54423');
    const on=frame>=0;
    for(let i=0;i<28;i++)r(10+rnd(17),25+rnd(7),1+rnd(2),1,pick([umber,wood[1],rust[2],rust[4],'#ff8e27']));
    function stone(x,y,w,h,near){
      e(x,y,w,h,tar);e(x,y-1,w-1,h-1,iron[2]);
      r(x-w+1,y-1,2*w-1,2,iron[3]);r(x-w+2,y-2,2*w-3,1,iron[4]);
      r(x-w+2,y-2,2,1,iron[5]);
      if(on){
        const d=x<18?1:-1;
        r(x+d*(w-1),y-1,1,2,rust[4]);
        if(near)r(x-1,y-2,w,1,rust[5]);
        else dot(x+d*(w-2),y-1,rust[5]);
      }
    }
    stone(9,24,4,3);stone(15,22,3,2);stone(21,22,3,2);stone(27,24,4,3);
    stone(5,28,3,3);stone(31,28,3,3);
    for(const d of [1,-1]){
      const x=18-7*d;
      l(tar,x,30,18+6*d,24);l(tar,x,31,18+6*d,25);
      l(wood[1],x,29,18+6*d,23);l(wood[3],x,28,18+6*d,22);
      e(x,29,2,2,wood[1]);e(x,29,1,1,wood[4]);dot(x,29,wood[2]);dot(x,28,wood[5]);
    }
    stone(8,32,4,3);stone(15,34,3,2);stone(22,34,4,3);stone(29,32,3,2);
    if(!on) return;
    const wave=(phase,speed=1)=>Math.sin(frame*Math.PI/6*speed+phase);
    const flame=(x,y,w,h,s,k) => {
      for(let i=0;i<h;i++){
        const f=i/h, width=w*(1-f)*(.77+Math.sin(f*Math.PI*2.7)*.28);
        const mid=x+Math.sin(f*6+wave(s)*2+s)*(1.7*f)+2*wave(s+1)*f;
        const a=Math.round(mid-width),b=Math.round(mid+width);
        r(a,y-i,b-a+1,1,k);
      }
    };
    e(18,27,7,3,'#ee541a');e(18,27,6,2,'#ffb224');
    for(let i=0;i<3;i++){
      const x=13+i*5+Math.round(wave(i)),h=Math.round(13+wave(i*2,2)*4+(i===1?10:1));
      flame(x,26,4,h,i,'#dc491e');flame(x,27,4,h-1,i,'#ff8020');
    }
    flame(13,27,3,12+wave(0,2)*3,.1,'#ffcc2e');
    flame(18,27,5,18+wave(2,2)*3,.8,'#ffbf24');
    flame(23,27,3,9+wave(4,2)*3,2,'#ffde42');
    flame(18,28,5,13+wave(1)*4,.9,'#ffed50');
    flame(18,28,3,10+wave(2,2)*3,2,'#fff8b6');
    for(let i=0;i<5;i++){
      const a=(i*5+frame*2)%24;
      r(11+i*3+wave(i)*2,25-a,1,1+rnd(2),a<16?'#ffdd59':'#ffb521');
    }
  }
  function truck(){
    shade(33,54,30,9);shade(52,54,29,6);shade(81,48,28,8);
    p('#121e2ad9',6,49,80,30,108,46,43,65);
    const tire=(x,y)=>{
      e(x-3,y-1,8,10,tar);e(x,y,8,10,tar);e(x,y,7,9,'#243038');
      e(x,y+1,6,8,'#202830');e(x,y,5,6,'#101d24');
      e(x,y,4,5,iron[3]);e(x,y,3,4,iron[2]);e(x,y,2,2,iron[1]);
      r(x-1,y-4,3,1,iron[4]);r(x-1,y-1,2,2,iron[3]);
      dot(x-3,y,tar);dot(x+3,y,tar);dot(x,y+3,tar);dot(x,y-3,tar);
      l(iron[2],x+5,y+5,x+6,y+3,x+6,y);
    };
    tire(14,48);tire(49,56);tire(94,45);
    p(ink,3,44,37,59,39,55,45,46,54,45,59,51,59,57,82,52,84,46,87,40,96,34,103,39,103,46,109,45,109,24,76,13,35,18,3,32);
    // Bed, cracked boards and cab back.
    p(rust[2],69,14,76,13,108,24,108,29,77,22,71,22);
    p(rust[5],66,16,76,13,107,24,104,25,76,16);
    p(wood[1],68,19,76,16,101,25,78,32);
    l(rust[1],76,16,76,24,66,26);l(wood[3],78,19,95,25);l(rust[3],77,22,88,26);
    for(let i=0;i<4;i++){
      const x=75+i*5,y=23+i;
      p(wood[1],x,y,x+1,y-7,x+5,y-8,x+4,y);
      l(wood[4],x+1,y-6,x+5,y-7);l(wood[2],x+2,y-5,x+2,y);
    }
    moss(74,18,17,5);moss(82,20,13,5);
    // Faded vermilion coachwork.
    p(rust[1],39,42,45,34,61,24,67,30,106,23,108,25,106,42,103,43,102,39,98,35,91,35,85,40,82,48,62,54,59,54,58,50,53,45,46,45,40,51);
    p(rust[2],40,41,61,22,66,29,105,24,106,35,102,37,98,33,90,33,84,39,81,46,60,51,57,45,52,43,45,44,40,49);
    p(rust[3],41,43,54,29,67,32,104,25,106,31,76,38,77,40,60,43,53,42,46,42,40,46);
    l(rust[5],77,30,107,24);l(rust[6],78,30,91,27);
    l(rust[1],56,40,87,34);l(rust[4],56,41,87,35);
    l(ink,79,31,79,49);l(rust[3],80,31,80,48);l(rust[0],76,31,77,47,63,50,61,39);
    l(rust[4],63,42,65,48);l(iron[2],59,54,82,49);l(iron[4],61,53,80,49);
    r(70,34,5,2,rust[1]);r(70,34,5,1,iron[5]);dot(70,35,ink);
    for(let i=0;i<22;i++){
      const x=63+rnd(13),y=40+rnd(8);r(x,y,1+rnd(2),1,pick([rust[1],rust[2],wood[2],rust[3]]));
    }
    // Wheel wells.
    for(const [x,y] of [[49,56],[94,45]]){
      l(ink,x-11,y+2,x-10,y-4,x-7,y-9,x-3,y-11,x+4,y-11,x+9,y-7,x+10,y-2);
      l(rust[3],x-11,y-1,x-10,y-6,x-6,y-11,x-3,y-12,x+3,y-12,x+8,y-9,x+11,y-4);
      l(rust[5],x-11,y-5,x-7,y-11,x-4,y-13,x+2,y-13,x+6,y-11);
      l(rust[4],x-8,y-11,x-4,y-13,x+2,y-13);
      l(rust[6],x-7,y-12,x-4,y-14,x,y-14);
      l(rust[1],x+5,y-11,x+10,y-6,x+11,y-1);
    }
    r(105,27,3,7,ink);r(105,28,2,4,'#e8442d');r(105,31,2,2,'#9b3429');
    r(104,40,6,4,iron[1]);r(104,40,6,1,iron[4]);
    // Cab.
    p(ink,17,25,26,6,41,2,75,11,78,15,79,33,59,37,47,32);
    p(rust[3],18,24,28,7,42,3,75,12,77,16,78,31,58,36,51,32);
    p(rust[4],19,25,28,7,61,17,57,34);
    p(iron[1],20,24,28,8,60,18,54,35);
    p('#33545a',21,23,28,9,59,19,53,33);
    p('#42696b',23,20,28,9,59,19,56,28,51,25,48,29,42,23,36,23);
    p('#56837c',24,18,28,9,57,18,51,19,41,16,33,21,34,18,29,21);
    p('#86a998',26,15,29,10,40,14,31,14,27,18);
    l('#aac4aa',28,11,35,13);l('#6a9385',38,14,54,19);
    l(iron[1],25,21,42,28,47,28);l(iron[2],31,23,35,22,48,28);
    // Broken glass.
    p(tar,43,26,43,22,46,22,47,19,52,20,52,22,56,23,54,27,52,31,47,29);
    l(iron[5],41,17,45,21,40,20);l(iron[4],38,24,43,23,44,21);
    l(iron[4],52,22,55,21,56,19);l(iron[3],47,29,49,27);
    l(rust[6],26,10,20,23);l(wood[6],59,19,54,35);
    p(ink,57,34,63,18,73,16,75,18,76,30);
    p('#1b3439',60,32,64,20,73,18,74,29);
    p(iron[2],61,30,64,20,71,19,66,21);
    l('#608380',64,21,73,19);l(rust[4],60,34,76,31);
    r(71,20,1,11,ink);r(72,20,1,11,rust[1]);
    p(tar,62,31,65,26,68,25,70,26,70,30);l(iron[3],66,26,68,26);
    p(rust[1],26,7,27,4,43,1,75,10,77,14,60,18);
    p(rust[4],27,6,29,4,42,2,73,10,75,12,61,16);
    p(rust[5],27,6,41,2,70,10,62,14);
    l(rust[6],28,5,41,2,68,9);l(rust[6],27,6,60,16);
    l(wood[6],29,5,35,7);l(rust[3],44,5,66,11);
    for(let i=0;i<16;i++){
      const x=31+rnd(36),y=5+Math.floor(.27*(x-31))+rnd(3)-1;
      r(x,y,1+rnd(3),1,pick([rust[3],rust[4],rust[6]]));
    }
    // Mirror, antenna.
    l(ink,59,33,65,35,65,32);r(63,28,5,5,ink);r(64,29,3,3,iron[2]);r(64,29,3,1,iron[4]);
    l(ink,19,24,16,9,14,5);dot(14,4,iron[5]);r(17,21,3,3,iron[1]);
    // Rounded bonnet.
    p(rust[1],3,34,5,28,17,23,22,23,49,32,56,35,54,38,40,42,38,47,4,39);
    p(rust[4],4,33,5,29,17,24,22,24,51,34,53,36,38,42);
    p(rust[5],5,30,17,24,21,24,47,33,34,37);
    l(rust[6],7,29,18,25,24,26);l('#ffda83',9,29,36,38);
    l(rust[3],8,30,36,39,51,35);l(rust[6],37,40,50,36);
    p(rust[3],4,32,7,31,34,39,37,42,36,45);
    for(let i=0;i<35;i++){
      const x=10+rnd(32),y=Math.floor(28+.29*(x-10))+rnd(4)-2;
      r(x,y,1+rnd(3),1,pick([rust[3],rust[4],rust[5],wood[3],rust[6]]));
    }
    p(rust[0],3,32,39,43,37,57,3,47);
    p(rust[2],4,33,38,43,37,53,4,44);
    p(ink,11,36,30,41,29,51,11,46);
    for(let i=0;i<4;i++)l(i===0?iron[5]:iron[3],12,37+2*i,29,42+2*i);
    l(iron[2],19,39,19,47);r(19,42,4,3,wood[2]);r(19,42,4,1,iron[6]);
    for(const [x,y] of [[7,38],[34,46]]){
      e(x,y,4,4,ink);e(x,y,3,3,iron[4]);e(x,y,2,2,iron[6]);
      r(x-1,y-2,2,2,'#fff5b4');r(x-1,y+2,3,1,iron[3]);
      r(x-2,y+5,4,2,rust[1]);r(x-2,y+5,3,1,'#ffb234');
    }
    // Heavy weathered bumper, license plate.
    p(ink,1,44,36,54,41,52,41,57,37,60,1,49);
    p(iron[2],2,45,36,55,40,53,40,56,36,58,2,48);
    l(iron[5],2,45,36,55,39,54);l(iron[4],3,46,31,54);
    for(const [x,y] of [[6,46],[28,53]]){r(x,y,3,6,ink);r(x,y,2,1,iron[5]);r(x,y+1,2,3,iron[3])}
    p(umber,14,49,24,52,24,56,14,53);p(wood[5],15,49,23,52,23,55,15,52);
    for(let i=0;i<4;i++)r(16+2*i,51+Math.round(.53*i),1,2,wood[1]);
    ivy(73,13,13);ivy(94,25,8);ivy(90,25,5);ivy(83,27,13);
    moss(79,24,15,3);moss(72,16,6,2);moss(61,10,13,3);moss(30,5,8,2);
    ivy(36,8,7);ivy(31,8,5);ivy(15,35,11);ivy(20,36,6);
    moss(9,31,13,3);moss(14,27,8,2);moss(99,37,7,3);
    grass(1,51,12);grass(5,55,12);grass(33,62,14);grass(55,61,7);grass(76,54,14);grass(100,50,9);
  }
  function plank(x,y,w,h,tone=3) {
    r(x,y,w,h,wood[tone-2]);r(x,y,w,h-1,wood[tone]);r(x,y,w,1,wood[tone+2]);
    for(let i=0;i<w/3;i++) r(x+rnd(w-3),y+1+rnd(h-2),1+rnd(3),1,wood[tone-1+rnd(3)]);
    for(const a of [x+1,x+w-2]){dot(a,y+2,wood[1]);dot(a,y+1,iron[5])}
  }
  function fence(){
    shade(27,20,25,3);
    r(0,6,56,6,ink);r(0,14,56,6,ink);plank(0,6,56,5);plank(0,14,56,5,2);
    for(const x of [5,43]){
      p(ink,x,4,x+2,1,x+6,2,x+7,5,x+7,22,x,22);
      r(x+1,4,5,16,wood[2]);r(x+1,4,3,14,wood[3]);r(x+1,4,1,12,wood[4]);
      r(x+1,3,5,2,wood[5]);r(x+2,2,3,1,wood[6]);
      for(const y of [6,14]){
        r(x,y,7,2,wood[1]);r(x,y,5,1,wood[4]);dot(x+2,y,iron[6]);
      }
      grass(x-2,21,11);
    }
    moss(32,6,8,2);ivy(36,8,9);grass(28,20,6);
  }
  function sign(){
    shade(10,28,8,2);
    r(8,1,6,29,ink);r(9,2,4,26,wood[2]);r(9,2,2,24,wood[3]);r(9,2,1,18,wood[4]);r(9,1,4,2,wood[6]);
    p(ink,0,5,17,5,21,9,17,13,0,13);
    plank(1,6,16,7);p(wood[3],17,6,20,9,17,12);
    r(3,8,13,2,wood[6]);l(wood[6],14,7,16,9,14,11);dot(16,8,wood[6]);
    r(10,8,1,2,wood[1]);dot(10,8,iron[5]);r(2,15,17,7,ink);plank(3,16,15,5,2);
    r(6,17,8,1,wood[4]);r(5,18,7,1,wood[4]);dot(10,18,ink);
    grass(3,28,13);
  }
  function crate(open){
    shade(15,18,15,3);r(1,7,30,13,tar);
    r(2,8,28,11,cloth[2]);r(3,10,26,8,cloth[3]);r(3,12,26,1,cloth[2]);r(2,17,27,2,cloth[1]);
    for(const x of [3,24]){
      r(x,7,4,12,iron[1]);r(x,8,2,10,iron[3]);r(x,12,3,1,iron[5]);dot(x+1,10,iron[6]);
      r(x,17,4,2,iron[2]);dot(x,17,iron[4]);
    }
    r(13,11,6,5,cloth[1]);r(15,11,2,5,cloth[7]);r(13,13,6,1,cloth[7]);
    if(open){
      r(1,0,30,8,tar);r(2,1,28,6,cloth[3]);r(3,2,26,4,cloth[1]);
      r(2,1,28,1,cloth[5]);r(2,7,28,1,cloth[6]);r(2,8,28,1,cloth[4]);r(3,9,26,1,ink);
      r(3,6,4,1,iron[4]);r(24,6,4,1,iron[4]);
    }else{
      r(0,4,32,6,ink);r(1,3,30,6,cloth[2]);r(2,2,28,4,ink);r(2,3,28,3,cloth[5]);
      r(1,6,30,1,cloth[6]);r(1,7,30,1,cloth[4]);r(8,4,16,1,cloth[4]);
      for(const x of [3,24]){
        r(x+1,3,4,3,iron[3]);r(x,6,4,4,iron[2]);r(x,6,4,1,iron[6]);r(x+1,5,4,1,iron[4]);
        r(x,8,4,1,iron[4]);dot(x+1,9,iron[5]);
      }
      r(14,7,4,4,tar);r(15,8,2,2,wood[5]);
    }
  }
  function bench(){
    shade(27,30,24,4);r(6,13,42,16,ink);
    // Slatted hanging tool board.
    r(4,1,46,16,ink);plank(5,2,44,5);plank(5,7,44,5,2);
    for(const x of [6,45]){r(x,0,3,15,wood[1]);r(x,0,2,14,wood[3]);r(x,0,2,1,wood[5]);}
    // Hanging spanners and hammer.
    for(const x of [13,18]){
      r(x,5,2,7,wood[1]);r(x,6,1,4,iron[4]);r(x-1,5,3,2,iron[4]);
      r(x-1,4,1,2,iron[5]);dot(x+1,4,iron[5]);r(x-1,10,3,1,iron[3]);
    }
    r(26,4,2,9,wood[1]);r(26,5,1,7,wood[5]);r(23,3,8,3,ink);r(23,3,7,2,iron[3]);r(23,3,7,1,iron[5]);
    for(const x of [4,43]){
      r(x,17,7,16,ink);r(x+1,19,4,13,wood[2]);r(x+1,19,2,13,wood[3]);r(x+1,19,1,12,wood[4]);
      r(x,29,7,2,iron[1]);r(x,29,4,1,iron[3]);
    }
    plank(11,26,32,4,2);
    r(13,22,12,4,wood[2]);r(14,22,10,1,wood[4]);r(17,22,2,4,iron[2]);
    for(let i=0;i<3;i++){r(28+i*4,22,3,4,iron[3]);r(28+i*4,22,3,1,iron[5]);}
    p(ink,0,18,3,11,50,11,53,18,53,22,0,22);plank(3,12,48,4,3);plank(2,15,50,4,4);plank(1,18,52,4);
    // Blueprint and vise.
    p('#3e757d',18,13,32,13,30,17,15,17);l('#bce4c5',19,14,27,14);l('#bce4c5',21,16,24,16);
    r(8,12,6,5,ink);r(9,13,4,4,iron[2]);r(9,13,3,1,iron[5]);r(10,10,2,3,wood[4]);
    r(9,11,1,2,rust[3]);r(12,9,1,4,iron[4]);r(37,13,10,3,ink);r(38,11,8,4,iron[2]);
    r(37,10,4,3,iron[1]);r(43,10,4,3,iron[1]);r(37,10,4,1,iron[5]);r(43,10,4,1,iron[5]);
    r(40,15,4,8,iron[1]);r(41,15,2,7,iron[3]);r(37,19,10,1,iron[4]);r(37,18,1,3,iron[5]);r(46,18,1,3,iron[5]);
    lantern(34,5);
    grass(2,32,7);grass(46,31,7);
  }
  function well(){
    shade(21,39,16,4);
    for(const x of [7,33]){
      r(x,2,4,35,ink);r(x+1,3,2,33,wood[3]);r(x+1,3,1,31,wood[4]);r(x,2,4,1,wood[6]);
    }
    // A barrel of fresh water.
    e(21,37,12,5,ink);r(9,23,25,15,ink);r(10,22,23,15,wood[2]);e(21,36,11,5,wood[2]);
    for(let x=10;x<33;x+=4){
      const offset=Math.round((21-x)**2/30);
      r(x,23,1,18-offset,wood[1]);r(x+1,23,1,18-offset,wood[x<23?4:3]);
      r(x+2,23,1,18-offset,wood[x<23?3:2]);
    }
    for(const y of [28,35]){
      for(let x=9;x<34;x++){
        const d=Math.round((21-x)**2/34);
        r(x,y-d,1,3,iron[1]);dot(x,y-d,x<21?iron[4]:iron[3]);
        if(x%6===0)dot(x,y-d+1,iron[5]);
      }
    }
    e(21,22,13,5,ink);e(21,22,12,4,wood[5]);e(21,22,11,3,wood[1]);e(21,23,10,2,'#337384');
    r(12,23,8,1,'#58b1aa');r(19,24,6,1,'#75dbbd');r(16,23,3,1,'#c7f7cb');
    // Canvas funnel.
    p(ink,1,5,11,1,30,1,40,5,38,10,24,18,24,20,19,20,18,17,3,10);
    p(iron[3],2,5,11,2,30,2,39,5,32,9,11,9);p(iron[2],4,6,13,3,32,3,37,6,25,10,19,10);
    p('#438298',4,7,15,5,32,5,37,7,24,11,17,10);l('#80d8cf',10,7,24,7);
    p('#285162',2,6,13,9,30,9,39,6,37,10,24,17,19,17,4,10);
    p('#4b8990',3,6,14,9,29,9,20,16,12,13,6,10);l('#9ac9ac',2,6,13,9,29,9,39,6);
    l('#81b49f',10,9,19,15);l(iron[2],14,10,20,16);
    r(19,16,5,3,iron[1]);r(19,16,4,2,iron[4]);r(19,16,2,1,iron[6]);dot(21,20,'#a4efcf');dot(21,21,'#6dc8cf');
    r(32,30,6,3,iron[1]);r(32,30,6,1,iron[5]);r(36,31,2,4,iron[3]);r(33,28,2,2,iron[2]);r(32,27,4,1,rust[4]);
    grass(6,39,6);grass(30,39,7);
  }
  function tower(frame){
    shade(33,101,28,5);
    // Feed wire, ladder, lattice.
    l(ink,58,98,51,88,45,73,39,49,33,25);l(ink,7,96,13,83,19,66,23,48,30,29);
    for(let i=0;i<16;i++)r(30,27+i*4,5,1,iron[3]);
    r(29,25,1,65,iron[2]);r(35,25,1,65,iron[2]);
    for(let i=0;i<5;i++){
      const y=25+i*14,a=28-i*3,b=36+i*3,k=i%2?rust:iron;
      for(let j=0;j<2;j++){
        l(j?k[3]:ink,a,y-j,b+3,y+14-j);l(j?k[4]:ink,b,y-j,a-3,y+14-j);
      }
      r(a-1,y-1,b-a+3,3,ink);r(a-1,y-1,b-a+3,1,k[5]);r(a-1,y,b-a+3,1,k[3]);
      for(let j=-2;j<=2;j++){
        l(j===-2||j===2?ink:k[4-j],a+j,y-1,a-3+j,y+13);
        l(j===-2||j===2?ink:k[3-j],b+j,y-1,b+3+j,y+13);
      }
      dot(a,y,k[6]);dot(b,y,k[5]);
    }
    for(const x of [7,45]){
      r(x,93,13,10,ink);r(x+1,94,11,8,iron[2]);r(x+1,94,9,7,iron[3]);r(x+1,94,10,2,iron[5]);
      for(let j=0;j<6;j++)r(x+1+rnd(9),96+rnd(5),1,1,iron[2+rnd(3)]);
      grass(x-2,102,12);
    }
    // Antenna and spindle.
    r(30,5,5,20,ink);r(31,5,3,20,iron[3]);r(31,5,1,20,iron[5]);
    for(const y of [10,16,22]){
      r(20,y,25,2,ink);r(20,y,24,1,iron[4]);r(31,y-1,4,4,rust[1]);r(31,y-1,3,3,rust[4]);
      for(const x of [19,44]){r(x,y-2,2,6,iron[1]);r(x,y-2,1,5,iron[5])}
    }
    // Service platform.
    r(14,49,37,5,ink);r(14,49,37,1,iron[5]);r(14,50,37,1,iron[3]);r(15,51,35,1,iron[2]);
    for(let i=0;i<=4;i++){r(15+i*8,43,2,6,ink);r(15+i*8,43,1,6,rust[4])}
    r(14,42,36,2,ink);r(14,42,36,1,rust[5]);
    l(ink,48,53,42,59);l(ink,16,53,22,59);
    // Dished receiver.
    p(ink,10,32,14,30,21,30,26,34,26,41,20,47,15,45,10,39);
    p(iron[2],11,32,16,31,21,31,25,35,25,40,20,46);
    p(iron[4],12,32,17,31,22,33,23,36,23,41,19,44);
    p(iron[5],12,32,18,31,20,32,22,38);
    p(ink,10,31,14,32,20,39,21,45,19,47,12,43,8,35);
    p(iron[4],10,32,14,33,19,39,20,45,18,45,12,41,9,35);
    p(iron[3],10,33,17,39,19,44,13,41);l(iron[6],10,32,14,33,19,39,20,44);
    l(ink,14,38,7,42);l(iron[6],13,38,7,41);r(5,40,4,4,ink);r(5,40,3,3,iron[3]);r(5,40,3,1,iron[5]);
    // Radio cabinet.
    r(20,79,25,28,ink);r(21,80,23,25,iron[2]);r(21,81,20,24,iron[3]);r(21,80,23,2,iron[4]);
    r(21,80,17,1,iron[6]);r(23,84,17,11,ink);r(24,85,11,8,iron[1]);r(25,86,9,6,'#123739');
    const on=frame>=2;
    if(on)l('#68efc7',25,89,27,89,28,87,29,91,31,89,33,89);
    else l('#e9884b',26,89,32,89);
    r(37,86,2,2,on?'#69e7af':'#e36a42');r(37,90,2,2,iron[3]);
    for(let y=97;y<103;y+=2)r(24,y,14,1,iron[1]);
    r(29,1,7,6,ink);r(28,6,9,2,iron[1]);r(30,2,5,4,on?'#23694b':'#9e3029');
    if(frame%2){
      r(30,2,5,4,on?'#37f0a3':'#fe5338');r(31,2,3,3,'#fff4c4');
    }
    grass(37,105,14);grass(16,105,10);
  }
  function ruin(){
    shade(68,86,59,7);r(12,34,111,55,tar);r(14,41,107,45,wood[1]);
    // Weatherboard.
    for(let y=45;y<84;y+=5){
      const k=y<55?1:2;
      r(13,y,109,4,wood[k]);r(13,y,108,1,wood[k+1]);
      for(let i=0;i<16;i++)r(13+rnd(103),y+rnd(4),1+rnd(5),1,wood[k+rnd(2)]);
      r(13+rnd(103),y,1,5,wood[0]);
    }
    for(const x of [12,47,86,117]){
      r(x,43,6,44,ink);r(x+1,45,4,40,wood[1]);r(x+1,52,2,32,wood[3]);
      for(let i=0;i<15;i++)r(x+1,55+rnd(27),1,1+rnd(3),wood[2]);
    }
    // Door hanging by a hinge and broken windows.
    r(52,49,29,39,wood[0]);r(53,50,27,37,wood[3]);r(55,52,23,36,tar);
    r(55,80,23,8,iron[1]);r(55,83,23,5,iron[2]);
    p(wood[0],71,54,78,52,78,85,69,87);p(wood[2],72,55,77,53,77,84,70,86);
    l(wood[3],72,55,70,86);l(wood[4],73,54,71,86);l(wood[1],75,56,74,84);
    r(71,71,2,2,ink);dot(71,71,wood[6]);
    for(const x of [21,93]){
      r(x,53,23,24,ink);r(x+1,54,21,22,wood[3]);r(x+2,55,19,20,tar);
      p('#35565b',x+2,55,x+20,55,x+20,68,x+18,66,x+15,68,x+16,60,x+12,63,x+10,58,x+3,67);
      p('#477274',x+2,55,x+13,55,x+3,63);
      l('#759188',x+2,58,x+5,55);l('#759188',x+4,58,x+7,55);
      p(iron[2],x+4,74,x+7,70,x+9,72,x+10,67,x+14,74);
      r(x+11,54,2,21,wood[1]);r(x+2,64,19,2,wood[1]);
      r(x-1,76,25,2,wood[1]);r(x-1,76,25,1,wood[4]);
    }
    for(const [x,y,d] of [[19,61,6],[20,71,-8],[90,69,-4]]){
      p(wood[0],x,y,x+25,y+d,x+25,y+d+5,x,y+5);
      p(wood[3],x,y,x+24,y+d,x+24,y+d+4,x,y+4);l(wood[5],x,y,x+24,y+d);
      l(wood[2],x+4,y+3,x+18,y+d+1);dot(x+3,y+2,ink);dot(x+22,y+d+3,ink);
    }
    // Stone footings and steps.
    for(let j=0;j<2;j++){
      for(let x=12;x<119;x+=10){
        const y=82+j*4;
        if(x>48&&x<81)continue;
        r(x-j*3,y,9,3,iron[2]);r(x-j*3,y,8,1,iron[3]);r(x-j*3+rnd(5),y+1,3,1,iron[1]);
      }
    }
    r(48,85,36,5,ink);r(49,85,34,4,iron[3]);r(49,85,32,1,iron[4]);r(45,89,42,4,ink);r(46,89,40,3,iron[2]);r(46,89,40,1,iron[4]);
    // Collapsed corrugated roof.
    p(tar,3,43,20,11,113,11,130,43,130,48,3,48);
    p(wood[1],6,42,22,13,103,13,126,42);
    for(let x=17;x<116;x+=10){
      const skew=Math.round((x-65)*.32);
      for(let k=0;k<4;k++)l(wood[k+1],x+k,14,x+skew+k,43);
    }
    p(tar,43,19,83,23,91,37,62,40,49,38);
    l(wood[4],56,18,65,38);l(wood[3],57,18,66,38);l(wood[2],75,18,82,39);
    l(wood[1],40,31,88,32);l(wood[3],40,31,88,31);
    for(let j=0;j<14;j++){
      const x=18+7*j,y=12+rnd(3),skew=Math.round((x-65)*.33);
      const n=(j>=4&&j<=9)?4+rnd(10):29+rnd(4);
      const mat=[0,3,4,10,11].includes(j)?rust:iron;
      for(let k=0;k<n;k++){
        let dx=x+Math.round(skew*k/31),w=7+Math.round(k/14),v=k>n-3?1:0;
        r(dx,y+k,w,1,mat[3-v]);r(dx,y+k,1,1,mat[2-v]);r(dx+1,y+k,1,1,mat[5-v]);r(dx+w-2,y+k,1,1,mat[4-v]);
        if(rnd(2))dot(dx+2+rnd(4),y+k,mat[2+rnd(3)]);
        if(!rnd(4))r(dx+rnd(4),y+k,2,1,rust[2+rnd(3)]);
      }
    }
    for(let x=44;x<=78;x+=7){
      const n=2+rnd(7), y=43-n;
      r(x,y,7,n,iron[3]);r(x,y,1,n,iron[4]);r(x+1,y,1,n,iron[5]);r(x+5,y,1,n,iron[2]);r(x+1,y+1,3,2,rust[3]);
    }
    r(18,10,97,5,ink);plank(18,10,97,4);r(3,43,128,5,ink);plank(4,43,126,4,2);
    // Masonry chimney.
    r(87,2,18,24,ink);
    for(let j=0;j<6;j++){
      r(88,3+j*4,16,3,iron[3]);r(88,3+j*4,11,3,iron[4]);r(88+(j%2)*5+3,3+j*4,1,3,iron[2]);
      r(88+rnd(8),3+j*4,3,1,iron[5]);
    }
    r(85,0,22,5,ink);r(86,1,20,3,iron[3]);r(86,1,14,3,iron[4]);r(86,1,18,1,iron[6]);
    // Faded first aid marker.
    r(55,35,23,14,ink);r(56,36,21,12,rust[1]);r(56,36,21,1,rust[5]);
    r(57,37,19,10,rust[3]);r(65,38,3,8,iron[6]);r(62,41,9,3,iron[6]);
    dot(58,38,iron[5]);dot(74,38,iron[5]);r(72,45,3,1,rust[2]);dot(67,44,iron[4]);
    for(const [x,y,n] of [[16,34,12],[12,45,37],[16,47,26],[22,45,15],[33,43,10],[43,15,16],[49,45,18],[89,10,12],[96,46,16],[101,44,8],[110,44,22],[118,42,28],[122,44,12],[114,29,21],[128,44,7]])ivy(x,y,n);
    for(const [x,y,w] of [[12,29,15],[17,14,21],[23,11,11],[39,13,9],[39,40,13],[15,39,20],[5,43,25],[81,37,13],[110,34,12],[83,10,9],[92,42,37],[108,27,8],[5,79,13],[22,77,12],[98,75,13],[111,68,16],[114,80,13],[87,82,19],[3,86,33]])moss(x,y,w,4);
    for(const x of [5,17,29,41,84,102,116])grass(x,90,13);
    grass(41,92,10);grass(76,92,8);
  }
  function logs(){
    shade(39,44,34,6);shade(64,39,23,5);
    p(ink,3,44,30,31,86,31,86,36,60,48,3,48);
    plank(3,43,59,5,2);
    function post(x,y){
      r(x,y,6,29,wood[0]);r(x+1,y+1,4,27,wood[2]);r(x+1,y+1,2,26,wood[4]);
      r(x+1,y,4,2,wood[6]);r(x+1,y+3,4,3,iron[2]);r(x+1,y+3,4,1,iron[4]);dot(x+2,y+4,iron[6]);
      r(x,y+21,6,4,iron[1]);r(x,y+21,5,1,iron[4]);r(x,y+22,4,1,iron[3]);
    }
    post(29,8);post(82,8);
    for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
      const x=11+j*5+i*11+rnd(2),y=40-j*9+rnd(2),d=28+rnd(4);
      p(wood[0],x-2,y-5,x+d,y-16,x+d+5,y-14,x+d+6,y-9,x+2,y+5);
      for(let k=0;k<10;k++){
        const tone=[4,5,4,3,3,2,2,2,1,1][k];
        l(wood[tone],x+1,y-5+k,x+d+3,y-15+k);
        const a=3+rnd(20),b=a+rnd(5);
        l(wood[tone-1],x+a,y-5+k-Math.floor(a/3),x+b,y-5+k-Math.floor(b/3));
      }
      e(x,y,6,6,wood[0]);e(x,y,5,5,wood[2]);e(x-1,y,4,4,wood[5]);
      e(x-1,y,3,3,wood[4]);e(x-1,y,2,2,wood[5]);dot(x-1,y,wood[3]);
      r(x-3,y-4,4,1,wood[6]);l(wood[6],x-5,y-2,x-4,y-3);
      if(rnd(2))l(wood[2],x+3,y+3,x+1,y+1);else l(wood[2],x+3,y-2,x+1,y-1);
    }
    post(1,20);post(59,19);
    l(ink,64,43,85,34);l(wood[3],64,42,85,33);l(wood[4],64,41,85,32);
    moss(32,7,9,2);moss(49,30,9,2);moss(67,35,10,2);
    grass(1,49,12);grass(54,48,14);grass(70,42,9);
  }
  function aid(){
    const a=['#324349','#475951','#667662','#8f9976','#adad84','#d0c799','#eae1b2','#fff3c9'];
    shade(47,58,39,7);shade(71,56,19,6);
    // A ridge tent with a canvas awning, field cots, and supplies.
    p(ink,7,24,32,1,65,1,90,24,90,54,84,59,78,62,18,62,7,57);
    p(a[2],8,25,47,5,89,25,89,54,76,61,17,61,8,56);
    p(a[4],9,26,31,20,37,28,33,50,37,60,18,60,10,56);
    for(const x of [11,21,29,62,69,76,84]){
      const y=x<15||x>79?54:59;
      p(a[3],x,28,x+5,28,x+2,43,x+4,y,x,y,x+1,37);
      l(a[5],x,31,x+1,48,x,y);
    }
    p(tar,31,26,63,26,62,61,33,61);
    r(35,47,25,13,iron[1]);r(37,43,22,10,wood[1]);
    // Cot.
    r(38,51,2,6,iron[3]);r(52,51,2,6,iron[3]);r(38,49,17,3,iron[3]);
    r(38,48,17,2,a[5]);r(40,47,7,2,a[6]);r(46,48,9,6,cloth[3]);r(46,48,9,2,cloth[5]);r(47,49,1,5,cloth[6]);
    p(a[5],25,25,44,26,36,38,33,46,36,59,24,60,28,46);
    p(a[4],33,31,41,28,32,45,34,57,29,47);
    p(a[3],29,31,35,31,29,44,29,54,26,59);
    p(a[4],52,27,69,27,65,44,69,59,59,59,61,45,59,37);
    p(a[3],56,30,65,31,63,45,66,56,62,48,61,41);
    l(a[6],55,30,60,39,62,50,61,58);l(a[7],41,28,34,39,32,46,35,59);
    for(const x of [26,59]){r(x,43,9,3,wood[1]);r(x,43,9,1,wood[4]);dot(x+1,44,wood[6])}
    p(ink,4,25,31,0,66,0,92,25,90,30,80,31,73,30,61,32,47,31,34,32,22,31,10,31,4,29);
    p(a[5],6,24,32,1,65,1,91,25,89,29,78,30,61,30,46,29,28,31,7,29);
    p(a[6],7,24,32,1,64,1,87,22,77,22,71,16,75,25,61,22,59,25,43,22,28,24,28,19,22,24,15,24,27,9);
    l(a[7],7,24,32,1,65,1);l(a[4],23,25,36,2);l(a[7],24,24,37,2);
    l(a[4],72,25,59,2);l(a[7],71,24,58,2);
    for(let i=0;i<90;i++)r(30+rnd(37),3+rnd(19),1+rnd(2),1,pick([a[5],a[6],a[7]]));
    for(let x=6;x<90;x++){
      const y=25+Math.round(.7*Math.sin(x*.31));r(x,y,1,4,a[4]);dot(x,y,a[7]);dot(x,y+1,a[5]);dot(x,y+3,a[3]);
    }
    p(rust[3],44,5,50,5,51,21,43,21);r(37,10,21,6,rust[3]);r(44,5,6,1,rust[5]);r(37,10,21,1,rust[4]);
    r(43,20,9,2,rust[2]);r(37,15,21,1,rust[2]);
    for(const [x,b] of [[6,1],[89,94]]){
      l(ink,x,25,b,60);l(wood[6],x,26,b+1,59);r(b,57,2,5,wood[1]);dot(b,57,wood[6]);
    }
    r(70,33,14,10,a[2]);r(71,34,12,8,a[0]);r(71,34,5,7,iron[2]);r(78,34,5,7,iron[2]);
    r(71,34,12,1,iron[3]);r(71,37,12,1,a[2]);r(69,32,15,1,a[6]);r(69,31,15,1,a[4]);
    lantern(34,35);
    // Medical cases.
    for(const [x,y] of [[71,47],[53,55],[11,53]]){
      shade(x+8,y+10,9,2);
      r(x,y,17,11,ink);r(x+1,y+1,15,9,cloth[2]);r(x+1,y+1,15,2,cloth[4]);r(x+1,y+1,15,1,cloth[6]);
      r(x+5,y+2,7,7,a[6]);r(x+6,y+4,5,2,rust[3]);r(x+8,y+3,1,5,rust[3]);
      r(x+2,y+1,1,9,iron[3]);r(x+14,y+1,1,9,iron[3]);
    }
    grass(7,62,11);grass(67,62,10);grass(81,58,8);
  }
  function steel(x,y,w,h,tone=3){
    r(x,y,w,h,iron[0]);r(x+1,y+1,w-2,h-2,iron[tone]);r(x+1,y+1,w-2,1,iron[tone+2]);
    for(let i=0;i<Math.floor(w*h/18);i++)r(x+1+rnd(w-4),y+1+rnd(h-2),1+rnd(2),1,iron[tone-1+rnd(3)]);
    for(const a of [x+2,x+w-3]){dot(a,y+2,iron[1]);dot(a,y+1,iron[5])}
  }
  function tanker(){
    const blue=['#172d3a','#243c55','#2d5369','#367691','#5c9eac','#86bab9','#c7dac3','#f9f1ca'];
    shade(57,58,51,7);shade(91,62,20,5);
    r(6,42,103,13,tar);r(5,44,106,5,iron[2]);
    for(const x of [20,40,89]){
      e(x,55,10,11,tar);e(x,55,9,10,iron[1]);e(x,55,8,9,tar);e(x,55,6,7,iron[3]);e(x,55,5,6,iron[2]);
      e(x,55,4,5,iron[1]);e(x,55,2,2,iron[3]);r(x-2,49,5,1,iron[5]);r(x-4,51,1,4,iron[4]);
      for(const d of [-1,1]){dot(x+4*d,55,tar);dot(x,55+d*4,tar)}
    }
    steel(52,47,24,12,2);r(55,49,14,2,iron[4]);r(57,48,2,10,iron[1]);r(68,48,2,10,iron[1]);
    // Tank casing and filler cap.
    steel(25,1,18,8);steel(33,0,6,4);e(13,25,11,19,ink);e(13,25,10,18,blue[2]);e(12,23,9,15,blue[4]);
    for(let y=5;y<45;y++){
      const d=Math.round(9*Math.sqrt(1-((y-24)/20)**2));
      const i=y<7?5:y<12?4:y<18?5:y<25?4:y<35?3:y<39?2:1;
      r(13,y,44+d,1,blue[i]);r(54+d,y,3,1,blue[i-1]);dot(57+d,y,blue[0]);
      for(const x of [11,25,50]){
        r(x+d,y,3,1,blue[i-1]);dot(x+d,y,blue[i+1]);dot(x+d+2,y,blue[1]);
      }
    }
    r(15,4,42,1,ink);r(14,6,42,1,blue[6]);r(5,13,20,1,blue[6]);r(20,14,9,1,blue[7]);
    for(let j=0;j<90;j++)r(7+rnd(52),9+rnd(29),1+rnd(3),1,pick(['#0000001a','#fff2c926','#2d32332a']));
    for(const x of [15,29,54])for(let i=0;i<10;i++)r(x+rnd(5),35+rnd(7),1+rnd(2),1,rust[1+rnd(3)]);
    e(46,27,8,9,blue[6]);e(46,27,7,8,blue[2]);e(46,29,4,4,blue[5]);p(blue[5],46,21,42,28,50,28);r(43,27,1,3,blue[7]);
    // Ladder on the rear.
    for(let j=0;j<7;j++){r(7,11+5*j,10,2,ink);r(7,11+5*j,10,1,iron[5])}
    for(const x of [6,16]){r(x,8,2,37,iron[1]);r(x,8,1,36,iron[4])}
    // Flat-nosed truck cab.
    p(ink,69,9,99,9,110,23,113,46,111,55,100,55,99,50,95,44,84,44,78,50,77,55,68,55);
    p(blue[3],70,11,98,11,108,23,111,48,102,51,100,48,95,42,83,42,76,49,70,49);
    p(blue[4],70,11,97,11,109,29,70,29);r(70,31,40,5,blue[6]);r(70,36,40,2,blue[5]);
    p(ink,73,13,96,13,102,28,73,28);p('#25434c',74,14,95,14,100,27,74,27);
    p('#4f7772',74,14,95,14,96,20,93,17,85,21,81,18,78,21,74,22);
    p('#6f9c8b',75,14,88,14,75,18);r(84,13,2,15,ink);l(iron[5],75,15,82,15);
    p(tar,86,26,91,21,92,24,95,22,97,26);l(iron[4],87,17,91,21,89,21);
    p(ink,99,13,101,14,108,28,104,28);p(blue[5],100,15,101,15,106,26,105,26);
    r(68,8,32,5,ink);r(69,9,31,3,blue[5]);r(70,9,24,1,blue[7]);r(71,12,25,1,blue[2]);
    l(ink,73,29,73,47,79,47);r(75,31,6,2,iron[1]);r(75,31,5,1,iron[6]);
    r(102,17,8,2,iron[1]);steel(108,14,5,11,3);
    r(101,35,10,10,ink);for(let y=36;y<=43;y+=2)r(102,y,9,1,iron[3]);
    r(102,46,10,4,ink);r(103,46,5,3,wood[6]);r(109,46,3,3,rust[5]);steel(101,51,15,6);
    for(let j=0;j<18;j++)r(75+rnd(20),37+rnd(4),1+rnd(2),1,pick([rust[3],rust[2],blue[3]]));
    l(iron[4],77,49,83,42,94,42,100,49);l(iron[2],77,50,83,43,94,43,100,50);
    r(64,5,4,36,ink);r(64,5,2,35,iron[3]);r(64,5,4,2,iron[5]);
    moss(15,6,9,3);moss(74,7,11,3);ivy(75,10,11);ivy(83,9,6);ivy(26,7,19);ivy(16,6,12);
    moss(31,40,15,3);ivy(32,43,10);moss(99,51,9,2);
    grass(6,62,14);grass(35,65,13);grass(53,61,17);grass(92,64,13);
  }
  function stripes(x,y,w){
    r(x,y,w,7,tar);
    for(let i=0;i<w-9;i+=9)p(wood[5],x+i+1,y+5,x+i+5,y+1,x+i+8,y+1,x+i+4,y+5);
  }
  function dam(){
    shade(64,79,62,7);
    for(let x=10;x<123;x+=11){r(x,2,2,12,ink);r(x,2,1,10,rust[4])}
    r(9,1,113,2,ink);r(9,1,112,1,rust[5]);r(9,6,113,1,rust[2]);
    steel(5,11,120,67,3);steel(3,10,124,8,4);
    for(let x=16;x<120;x+=24){r(x,18,2,59,iron[2]);r(x+1,18,1,59,iron[4])}
    for(let x=6;x<125;x+=2)r(x,18,1,1+rnd(13),'#152a3150');
    r(26,45,77,33,iron[2]);e(65,49,33,29,iron[1]);r(32,48,67,31,iron[1]);
    e(65,49,31,28,iron[4]);r(34,48,63,31,iron[4]);
    for(let i=0;i<=12;i++){
      const a=i/12*Math.PI;
      l(iron[2],65+Math.round(Math.cos(a)*23),49-Math.round(Math.sin(a)*19),65+Math.round(Math.cos(a)*31),49-Math.round(Math.sin(a)*28));
    }
    e(65,49,24,21,ink);r(41,49,49,30,ink);e(65,49,22,19,tar);r(43,49,45,30,tar);
    for(let x=45;x<89;x+=5){
      const y=49-Math.floor(Math.sqrt(22*22-(65-x)**2)*.86);
      r(x,y,3,77-y,iron[1]);r(x,y,1,77-y,iron[3]);r(x,y+3,1,3,iron[4]);r(x,69,2,6,rust[1]);
    }
    steel(41,45,49,6,2);steel(41,64,49,5,2);
    for(const x of [4,100]){
      steel(x,16,24,61);steel(x-2,13,28,6,4);steel(x-2,72,28,9,2);stripes(x-2,65,28);
      for(let j=0;j<6;j++)r(x+2,23+j*7,19,1,iron[2]);
    }
    // Spill pipe.
    for(let k=0;k<8;k++){
      const color=rust[[0,4,5,4,3,3,2,0][k]];
      l(color,2,37+k,9+k/2|0,37+k,18+k,45,18+k,77);
    }
    for(const y of [45,58,70])steel(16,y,12,5,2);
    e(21,54,8,8,ink);e(21,54,7,7,rust[4]);e(21,54,5,5,iron[1]);r(20,48,3,13,rust[4]);r(15,53,13,3,rust[4]);e(21,54,2,2,iron[4]);
    steel(99,30,25,25,2);r(102,33,19,18,ink);stripes(102,33,19);r(105,42,4,4,rust[4]);r(112,42,6,2,iron[4]);r(112,45,6,2,iron[3]);
    l(ink,35,17,37,24,34,32,38,33,36,38);l(iron[2],94,15,90,25,97,30,95,34);
    p('#21565b',41,76,87,75,93,84,67,87,34,84);e(65,80,26,4,'#377b75');
    for(let i=0;i<29;i++)r(42+rnd(44),76+rnd(9),1+rnd(5),1,pick(['#62b39f','#479e8d','#a9dbc0','#2c6269']));
    for(const x of [12,26,79,84,101,116])ivy(x,13,6+rnd(14));
    moss(4,12,24,3);moss(74,11,12,2);moss(94,10,20,3);moss(38,23,14,2);
    moss(98,73,23,3);grass(2,80,17);grass(23,82,13);grass(97,80,17);
  }
  function ore(x,y,w,h,tone=0){
    p(iron[1],x-w,y-1,x-w+1,y-Math.round(h*.6),x-2,y-h,x+w-2,y-h+1,x+w,y-2,x+w-2,y,x-w+2,y);
    p(iron[2+tone],x-w+1,y-2,x-w+2,y-Math.round(h*.6),x-2,y-h+1,x+w-3,y-h+2,x+w-1,y-3,x+w-3,y-1);
    p(iron[3+tone],x-w+1,y-2,x-w+2,y-Math.round(h*.6),x-2,y-h+1,x+1,y-h+1,x-1,y-4);
    l(iron[4+tone],x-w+2,y-Math.round(h*.6),x-2,y-h+1,x+w-3,y-h+2);
    r(x-1,y-h+1,3,1,iron[5+tone]);
  }
  function mine(){
    shade(54,66,50,6);
    p(iron[1],3,62,11,40,18,16,30,7,69,3,93,13,108,66,81,69,76,61,32,61,24,70);
    e(57,42,26,27,'#0e1920');r(31,41,53,23,'#0e1920');
    for(let i=0;i<5;i++){
      const n=7+rnd(7);
      ore(24+i*15,19+rnd(6),12,13+rnd(5),i%2);
    }
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      ore(56+(34+j*2)*d,32+j*10,12,16,rnd(2));
      ore(56+(40+j*2)*d,38+j*9,8,11,rnd(2));
    }
    // Ties and converging rails.
    p(iron[1],44,47,63,47,76,71,34,71);
    for(let i=0;i<6;i++)plank(44-i*2,48+i*4,20+i*4,4,2);
    for(const d of [-1,1]){
      for(let j=-1;j<3;j++)l(iron[[1,4,3,1][j+1]],54+d*6+j,48,54+d*16+j,74);
      l(iron[5],54+d*10,58,54+d*15,71);
    }
    // Timber bracing and pulley.
    for(const x of [25,75]){
      r(x,18,10,49,ink);r(x+1,20,8,45,wood[2]);r(x+1,20,4,43,wood[3]);r(x+1,20,1,43,wood[5]);
      for(let j=0;j<12;j++)r(x+2+rnd(6),24+rnd(28),1,2+rnd(7),wood[1+rnd(3)]);
      steel(x-1,55,12,6,2);steel(x-1,28,12,5,2);
      const d=x<50?1:-1;
      for(let j=0;j<5;j++)l(wood[j===2?4:j===4?1:2],x+5,43+j,x+5+21*d,22+j);
    }
    plank(18,16,74,7,3);plank(19,23,71,6,2);r(15,15,81,2,wood[1]);r(16,15,79,1,wood[5]);
    for(const x of [28,77])steel(x,15,6,14,2);
    r(41,16,28,11,ink);stripes(41,18,28);r(53,15,2,21,ink);lantern(52,36);
    ore(15,66,12,14,1);ore(24,69,8,10);ore(92,68,14,15);ore(84,69,8,9,1);
    for(const x of [17,22,72,86])ivy(x,14,12+rnd(10));
    moss(14,14,17,3);moss(65,13,22,4);moss(39,7,17,2);moss(6,54,10,3);moss(90,56,11,3);
    grass(8,67,13);grass(26,69,10);grass(82,68,23);
  }
  function lampGlow(x,y,size,k){
    const g=c.createRadialGradient(x,y,2,x,y,size);
    g.addColorStop(0,k+'aa');g.addColorStop(.38,k+'44');g.addColorStop(1,k+'00');r(x-size,y-size,size*2,size*2,g);
  }
  function lighthouse(frame){
    shade(42,132,35,7);
    for(let x=14;x<=71;x+=12)ore(x,134+rnd(4),11,9+rnd(8));
    const chalk=['#1b3338','#374a4a','#526666','#798e83','#afb695','#dcd1a5','#f8edc1','#fff7cc'];
    for(let y=42;y<=127;y++){
      const w=14+Math.round((y-42)/7),mat=y>=64&&y<=84||y>=105&&y<122?rust:chalk;
      r(42-w,y,w*2+1,1,ink);
      for(let j=1;j<w*2;j++){
        const f=j/w,shade=f<.1?4:f<.45?6:f<.96?5:f<1.41?4:f<1.7?3:2;
        dot(42-w+j,y,mat[Math.max(1,shade-(mat===rust?1:0)-(y<50?2:0)-(rnd(30)===0?1:0))]);
      }
      if(y%5===0)r(42-w+2+rnd(2*w-7),y,3+rnd(3),1,'#24363645');
      if(y%19===0)r(42-w+2,y,2*w-3,1,'#65593420');
    }
    for(const [x,y] of [[37,53],[48,70],[34,89]]){
      e(x,y+3,4,4,iron[2]);r(x-4,y+3,9,8,iron[2]);r(x-2,y+2,5,8,tar);r(x-1,y+1,3,2,tar);
      r(x-1,y+3,3,5,'#63887f');r(x-1,y+3,2,1,iron[5]);r(x-5,y+10,11,2,iron[4]);r(x-4,y+12,9,1,iron[2]);
    }
    steel(14,123,57,8);e(42,111,10,10,ink);r(32,111,21,20,ink);e(42,111,8,8,wood[2]);r(34,110,17,20,wood[2]);
    for(let x=35;x<50;x+=3){r(x,108,1,22,wood[1]);r(x+1,108,1,22,wood[3])}
    for(const y of [111,125])r(34,y,17,2,iron[1]);r(46,117,2,2,wood[6]);steel(29,129,26,5);steel(26,133,33,5);
    // Fresnel chamber, balcony, spire and pennant.
    r(27,18,31,24,ink);r(29,21,27,17,iron[2]);r(31,22,23,15,'#bf5c29');
    e(42,29,10,8,'#ffc251');e(42,29,7,7,'#fffaae');e(42,29,5,5,'#fffde5');
    for(let x=30;x<=54;x+=8){r(x,20,2,20,iron[1]);r(x,20,1,20,iron[3])}
    for(let x=21;x<67;x+=7){r(x,34,2,9,ink);r(x,34,1,8,iron[4])}
    r(20,33,45,2,ink);r(20,33,44,1,iron[5]);steel(18,41,49,6,2);
    p(ink,23,18,40,7,44,7,61,18,61,21,23,21);
    p(rust[3],26,17,41,8,43,8,59,18,26,18);p(rust[5],26,17,41,8,35,17);p(rust[1],46,11,58,18,50,18);
    r(24,18,37,2,rust[1]);r(26,18,22,1,rust[4]);
    r(41,0,3,10,ink);r(41,0,1,8,iron[5]);p(rust[4],44,1,50,2,58,1,55,5,49,7,44,6);l(wood[6],44,1,49,2);
    lampGlow(42,29,17+frame*2,'#ffd651');
    for(const x of [14,21,66,73])ore(x,135,8,8,rnd(2));
    moss(15,127,11,3);moss(56,123,11,2);grass(9,136,12);grass(61,137,14);
  }
  function totem(frame){
    shade(23,68,20,5);ore(24,70,19,12,1);
    p(ink,7,60,11,11,21,0,28,1,38,12,41,60,35,64,15,64);
    p(iron[2],9,58,13,11,22,2,27,3,36,13,39,58,32,62,15,62);
    p(iron[3],9,58,13,11,22,2,24,3,16,16,15,53);
    p(iron[4],13,12,22,2,28,4,34,11,24,8,17,14);
    l(iron[5],12,16,22,2,27,3);l(iron[4],10,55,12,30,13,21);
    p(iron[1],30,10,36,15,38,55,34,60,32,44,34,38);
    for(let i=0;i<45;i++)r(13+rnd(20),12+rnd(45),1+rnd(3),1,iron[1+rnd(3)]);
    p(ink,24,11,34,26,24,43,14,26);
    const rune=frame?'#aaf4b4':'#63bda3';
    l(rune,24,14,32,26,24,40,16,26,24,14);p('#2b665f',24,18,29,26,24,35,19,26);
    p(rune,24,20,28,26,24,32,20,26);p('#d8ffc5',24,21,24,30,21,26);
    l(rune,24,39,24,55,29,50,29,46);l(rune,20,49,20,45,17,42);r(23,57,3,2,rune);
    lampGlow(24,26,frame?15:11,'#57efc2');moss(10,14,8,2);ivy(14,17,10);moss(30,57,7,3);
    ore(9,68,7,9);ore(33,69,7,6);grass(6,70,12);grass(33,70,9);
  }
  function wake(x,y,w){
    e(x,y,w,4,'#17485677');e(x,y,w-6,3,'#102d4366');
    for(let i=0;i<16;i++)r(x-w+rnd(2*w-7),y+rnd(5),2+rnd(6),1,pick(['#6bcbbd','#b9e3c9','#255c62','#36777c']));
  }
  function pier(){
    for(let i=0;i<3;i++){wake(15+i*29,33,15);r(0,21,88,6,ink)}
    for(let x=0;x<86;x+=7){
      const y=4+rnd(3),h=19+rnd(3);
      r(x,y,7,h+3,wood[0]);r(x,y,6,h+1,wood[2]);r(x,y,6,h-1,wood[3]);r(x,y,6,1,wood[5]);
      r(x,y+1,1,h-2,wood[4]);r(x,y+h-2,5,1,wood[1]);
      for(let j=0;j<7;j++)r(x+1+rnd(4),y+2+rnd(h-5),1,2+rnd(3),wood[2+rnd(3)]);
      dot(x+3,y+2,wood[1]);dot(x+3,y+h-4,wood[1]);
    }
    for(const x of [6,41,79])for(const y of [4,23]){
      r(x-4,y,9,10,ink);r(x-3,y,7,9,wood[1]);r(x-3,y,4,8,wood[3]);r(x-3,y,2,8,wood[4]);
      e(x,y,4,3,wood[1]);e(x,y,3,2,wood[5]);e(x,y,1,1,wood[3]);r(x-2,y-2,4,1,wood[6]);
      r(x-4,y+4,9,3,wood[1]);r(x-4,y+4,7,1,wood[6]);r(x-4,y+6,7,1,wood[4]);
    }
    for(const x of [6,41]){
      l(wood[1],x,5,x+15,9,x+22,9,x+35,5);l(wood[6],x,4,x+15,8,x+22,8,x+35,4);
    }
    for(let i=0;i<3;i++){e(20,18-i,6,3,wood[1]);e(20,17-i,6,2,wood[5]);e(20,17-i,3,1,wood[2])}
    l(wood[6],23,13,28,15,32,14,34,11);lantern(73,9);
  }
  function boat(frame){
    wake(39,64,37);e(38,61,28,4,'#193d46af');
    p(ink,3,47,20,45,54,46,74,42,63,59,52,64,20,65,11,60);
    p(wood[2],6,48,20,46,54,47,72,43,60,54,22,57,9,53);
    l(wood[6],4,47,20,45,54,46,73,42);l(wood[4],12,50,54,51,65,48);
    r(12,46,8,5,wood[1]);r(13,46,6,4,wood[4]);r(13,46,6,1,wood[6]);r(24,46,3,9,wood[5]);r(48,46,3,8,wood[4]);
    l(ink,5,47,36,6,71,44);l(wood[6],6,47,36,7,70,44);
    // Mast, small flag and staysail.
    r(34,2,4,51,ink);r(35,1,2,50,wood[3]);r(35,1,1,48,wood[6]);r(34,3,4,2,iron[2]);
    p(ink,38,2,44,1,51,2,55,1+frame,51,5,44,6,38,7);p('#47a89a',38,3,44,2,51,3,53,2+frame,50,5,43,5,38,6);
    p(ink,39,12,65,42,44,43,45,34,44,25);
    p('#eee1ab',41,16,63,41,45,42,46,32,44,23);p('#fff4c2',42,17,60,38,56,35,49,32);
    l(wood[5],45,24,49,31,51,37,51,41);p(rust[4],46,33,54,31,56,34,46,36);
    // Bellied orange canvas, reinforced seams.
    p(ink,33,6,33,43,7,46,9,39,16,24,24,15);
    p('#d95522',32,8,32,42,9,45,11,37,17,25,24,16);
    p('#f57829',32,9,31,16,29,25,28,37,32,41,10,44,13,33,19,23);
    p('#ff9c32',32,9,25,20,20,29,18,37,13,41,13,34,18,25,25,16);
    l('#ffd86d',32,8,23,17,16,26,10,41);l('#faae36',11,44,31,41);
    l('#cc4920',18,24,25,23,32,23);l('#ffa12d',18,25,25,24,32,24);
    p('#f7dd8b',15,31,24,29,32,29,32,32,24,32,13,35);
    l('#fff4ae',15,31,26,29,31,29);l(rust[2],10,45,32,42);
    l(wood[1],7,46,36,43);l(wood[5],7,45,36,42);
    // Teal painted hull with copper rub rail.
    p(ink,2,47,19,52,43,53,57,51,75,42,72,49,65,58,54,64,23,66,13,62);
    p('#255460',5,50,19,53,43,54,61,51,73,44,64,57,53,63,23,64,14,61);
    p('#388084',6,50,21,53,45,54,61,51,71,46,61,55,43,59,19,58);
    l('#d07c3b',4,48,20,53,43,54,57,52,74,43);l('#ffda84',4,47,20,52,43,53,57,51,74,42);
    l('#e9ce81',12,56,21,59,42,60,58,57,65,53);l('#183944',15,61,24,63,43,63,55,61);
    for(const x of [20,48,56]){e(x,56,2,2,wood[5]);e(x,56,1,1,ink)}
    e(33,56,6,6,ink);e(33,56,5,5,'#ee6d35');e(33,56,3,3,ink);e(33,56,2,2,'#367781');
    r(32,51,3,2,iron[6]);r(32,60,3,2,iron[6]);r(28,55,2,3,iron[6]);r(37,55,2,3,iron[6]);
    lantern(4,44);
  }
  function wreck(){
    shade(65,84,59,6);wake(63,86,60);
    // Snapped mast, wires and torn flag.
    for(let i=0;i<5;i++)l(wood[i],51+i,63,40+i,8);
    l(ink,41,13,32,37,21,53);l(wood[5],42,13,33,37,22,53);l(ink,43,13,57,38,72,50);
    p(rust[3],43,9,56,5,64,7,57,10,63,12,55,14,46,13);l(rust[5],43,9,55,5,62,7);
    l(wood[1],27,26,59,20);l(wood[4],27,25,59,19);l(wood[5],27,24,59,18);
    p(iron[4],28,26,46,23,54,34,48,30,46,34,40,29,42,42,35,38,32,30);
    p(iron[5],30,26,43,24,38,29,39,35,36,31);
    // Collapsed stern and exposed ribs.
    p(tar,3,44,36,53,55,48,75,51,125,32,124,54,109,78,88,86,39,86,15,77);
    for(let i=0;i<4;i++){const x=8+i*12;p(wood[2],x,51,x+4,49,x+13,76,x+7,83);l(wood[4],x,51,x+7,80)}
    for(let i=0;i<5;i++){
      const y=46+i*7,x=5+i*2,z=45+rnd(21);
      p(wood[1],x,y,z,y+9,z-8,y+12,z+2,y+14,x+2,y+6);
      l(wood[4],x,y,z,y+9);l(wood[2],x+1,y+3,z-5,y+11);
      l(wood[3],x+2,y+4,x+13,y+7);
    }
    // Wheelhouse listing to port.
    p(ink,62,34,97,26,103,50,68,61);
    p(iron[4],64,34,96,28,102,50,69,60);
    for(let i=0;i<3;i++){
      const x=66+i*10,y=36-i*2;
      p(iron[1],x,y,x+8,y-2,x+10,y+8,x+2,y+10);
      p(iron[3],x+1,y+1,x+7,y-1,x+8,y+3,x+4,y+2,x+2,y+7);
      l(iron[5],x+1,y+1,x+6,y);
    }
    l(rust[3],68,48,100,41);l(rust[4],68,49,100,42);
    p(ink,59,30,99,21,100,28,60,36);l(iron[5],60,30,98,22);l(rust[3],60,32,98,24);
    p(ink,72,26,69,13,77,11,81,24);l(rust[4],71,14,74,25);l(rust[2],73,14,76,24);l(iron[3],75,13,78,23);
    // Rusted bow, old portholes.
    p(ink,45,78,64,63,54,63,84,52,106,43,130,29,124,52,114,71,91,85,53,86,62,80);
    p('#28444b',50,77,73,62,61,63,87,52,108,43,128,32,121,54,109,70,90,83,56,85,68,79);
    p('#406770',60,71,73,62,119,40,112,58,95,67,84,66,73,72);
    p(rust[2],64,77,86,72,108,63,120,54,113,68,91,83,60,84,68,80);
    l(iron[5],57,63,85,53,107,43,129,30);l(iron[3],61,64,90,53,109,44,128,32);
    l(iron[5],66,77,88,70,109,61,121,51);
    for(let i=0;i<70;i++){
      const x=67+rnd(45),y=76-Math.round((x-67)*.41)+rnd(7)-3;
      r(x,y,1+rnd(3),1+rnd(4),pick([rust[1],rust[3],wood[2],'#26242140']));
    }
    for(const [x,y] of [[76,64],[91,58],[107,51]]){
      e(x,y,5,5,ink);e(x,y,4,4,wood[4]);e(x,y,3,3,tar);r(x-1,y-2,3,1,iron[3]);r(x-2,y-4,4,1,wood[6]);
    }
    for(let j=0;j<4;j++)l(ink,108+j*7,42-4*j,106+j*7,34-4*j);
    l(iron[5],106,34,127,22);
    moss(14,48,17,4);ivy(20,50,16);ivy(29,51,10);moss(49,72,13,4);moss(91,44,13,4);ivy(97,48,13);
    ore(24,84,14,10);ore(45,86,13,12);ore(57,86,6,7);ore(102,83,13,9);
    moss(17,77,12,3);grass(6,84,13);grass(38,85,15);
  }
  const specs = {
    logs:[92,52,logs],aid:[96,67,aid],tanker:[118,70,tanker],dam:[130,88,dam],
    mine:[112,76,mine],lighthouse:[84,141,lighthouse],wreck:[132,93,wreck],totem:[48,74,totem],
    boat:[78,70,boat],pier:[90,38,pier],
    tent:[94,64,tent],fire:[37,37,fire],truck:[112,69,truck],bench:[54,35,bench],
    well:[42,44,well],tower:[65,110,tower],crate:[32,22,crate],sign:[22,31,sign],
    fence:[56,24,fence],ruin:[135,95,ruin]
  };
  window.Camp = {draw(ctx,kind,x,y,t=0,active=false){
    if (!specs[kind]) return;
    const [w,h,paint]=specs[kind];
    const frame=kind==='fire'?(active?Math.floor(t*12)%12:-1):
      kind==='tower'?(active?2:0)+Math.floor(t*2)%2:
      (kind==='boat'||kind==='lighthouse'||kind==='totem')?Math.floor(t*2)%2:
      kind==='crate'&&active?1:0;
    const key=kind+frame;
    let spr=atlas[key];
    if(!spr){
      spr=document.createElement('canvas'); spr.width=w; spr.height=h;
      c=spr.getContext('2d'); seed=342; paint(frame); atlas[key]=spr; c=null;
    }
    ctx.drawImage(spr,Math.round(x)-Math.floor(w/2),Math.round(y)-h);
  }};
})();
