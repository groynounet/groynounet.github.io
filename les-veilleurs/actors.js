/* Each body part is painted at the same native resolution as the forest.
   Plates are assembled once per animation cell to keep the live draw to one blit. */
(() => {
  'use strict';
  const atlases = Object.create(null), stamps = new Map();
  const colors = {
    '#':'#151d2b', '@':'#2a1929', '1':'#38212d', '2':'#61303a', '3':'#974036', '4':'#cb6337', '5':'#f59950',
    '6':'#ab4836', '7':'#db7350', '8':'#ffb46e', '9':'#ffdf97', '0':'#fff4c9',
    r:'#8d3322', o:'#ce5519', a:'#f59217', y:'#ffbf2e', l:'#ffe276',
    s:'#183442', t:'#15535c', b:'#0c8184', v:'#38b5ab', e:'#93edd0',
    k:'#392833', h:'#653839', j:'#925039', n:'#c77a46', f:'#f1ab57',
    d:'#233044', p:'#394656', g:'#616775', i:'#949c9d', w:'#c6d5bd', u:'#ffffff'
  };
  const sea = {
    ...colors,
    '1':'#231834','2':'#342747','3':'#534165','4':'#7b6382','5':'#c1979a',
    '6':'#8c3934','7':'#ba5940','8':'#e38655','9':'#ffb569','0':'#ffdf98',
    r:'#19435a',o:'#147276',a:'#14aba0',y:'#4ad1b1',l:'#a5efc2',
    s:'#842a24',t:'#c24921',b:'#f37922',v:'#ffb632',e:'#ffe377',
    m:'#421e32',z:'#f57859'
  };
  let c,ink=colors;
  const canvas = (w,h) => {
    const a = document.createElement('canvas');
    a.width = w; a.height = h;
    c = a.getContext('2d'); c.imageSmoothingEnabled=false;
    return a;
  };
  function dot(col,x,y,w=1,h=1) {
    c.fillStyle=ink[col] || colors[col] || col;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function stamp(x,y,pattern) {
    let list=stamps.get(pattern);
    if (!list) {
      list=[];
      pattern.trim().split(/\s+/).forEach((row,j)=>{
        for(let i=0;i<row.length;){
          let k=i+1;
          while(row[k]===row[i]) k++;
          if(row[i]!=='.') list.push([row[i],i,j,k-i]);
          i=k;
        }
      });
      stamps.set(pattern,list);
    }
    for (const [col,i,j,w] of list) dot(col,x+i,y+j,w);
  }
  function line(col,x,y,X,Y,w=1) {
    const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);
    for(let i=0;i<=n;i++) dot(col,x+(X-x)*i/n,y+(Y-y)*i/n,w,w);
  }
  function poly(col,...v) {
    const l=v.length,ys=v.filter((_,i)=>i&1);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++) {
      const row=[];
      for(let i=0;i<l;i+=2){
        const x1=v[i],x2=v[(i+2)%l],y1=v[i+1],y2=v[(i+3)%l];
        if((y1>y)!==(y2>y)) row.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)));
      }
      row.sort((a,b)=>a-b);
      for(let a=1;a<row.length;a+=2)dot(col,row[a-1],y,row[a]-row[a-1]);
    }
  }
  const front=`
    .......##...##....
    .....##44###3#....
    .#..#4534443#2##..
    .###4543333f55n#..
    ..#53#fnn#f#sss#..
    .#43f#ses#nsevbs#.
    #43jfsevbsk#btsn#.
    #32p#sbtssf#nnn2#.
    .#21j#fnn#332223#.
    .#1233323227788#..
    .##211277887999#..
    .#7#1288@9889@9#..
    .#86#288@8889@8#..
    ..#7#1888878888#..
    ...#1267788887#...
    ....##2677766#....
    ......#666###.....
  `, back=`
    .........##.......
    .....####44#......
    ...##3444353##..#.
    ..#44554433435###.
    .#4534333333444#..
    .#43334433333333#.
    #3323322jj223323#.
    #k233h#ppw#ph22k#.
    .#dpgppipgdggdp#..
    .#2111#ddp#2112#..
    ..#32222112232#...
    ..#222321223227#..
    ..#21222221126#...
    ...#112211121#....
    ...#1#11122#1#....
    .....########.....
  `, side=`
    .......###..#.....
    ..##.##454##4##...
    ...##4533444333##.
    ...#45434333#fnn#.
    .##44333332f#ses#.
    .#443332222nsevb#.
    #333222ph##n#bt#..
    .#2pgwggdphj#fn#..
    .#gpd#pp#123323#..
    .#2111222212788#..
    ..#221277#189@9#..
    ..#112878#188@8#..
    .#2#1167#1888888#.
    ...#11117778778#..
    ....#166677888#...
    .....###66666#....
  `;
  const braidFront=`
    ......#######.....
    ....##4443433##...
    ...#44433333333#..
    ..#44332vvvbvvb#..
    .#33bbvvbvvvvvbb#.
    .#2vvvbbbtssbbtt#.
    #3bvbt2233211stt#.
    #3tb233333221121#.
    #2t2333222887122#.
    #112322287988721#.
    .#22728899999911#.
    .#87128@@9889@@1#.
    .#76128m@8888m81#.
    .#10#28778878821#.
    .#1e#1278888871#..
    .#111#166776621#..
    ..##1#1666##11#...
    ...#..####..#.....
  `, braidBack=`
    .....########.....
    ...##34444333##...
    ..#344443323333#..
    .#34433332333222#.
    .#43323222322221#.
    .#33222222121111#.
    .#vtt2222111stbb#.
    .#bvvvbbbtbbvvbb#.
    #11ttbbbbbbbbbtt#.
    #2111tttttttt112#.
    #222112111121122#.
    #322211222112212#.
    .#2322211222121#..
    .#1222211221111#..
    ..#12111121111#...
    ..#11211111121#...
    ..#1#11111111#....
    ...#.#########....
  `, braidSide=`
    .......#######....
    .....##4443333#...
    ....#3444433333#..
    ..##43333333vbb#..
    ..#432222bvvevvb#.
    .#3322bvvvbbbtbb#.
    .#2bbvvbt2222112#.
    .#vvbt233322271#..
    .#bt223332227871#.
    .#2222222118899#..
    .#12225721m98@@#..
    ..#1128711188m9#..
    ..#2127671287788#.
    ...#21067128888#..
    ...#11e6612777#...
    ....#11#612666#...
    .....##..1###.....
  `, pony=`
    ....#####...
    ...#34433##.
    ..#44333222#
    .#433222211#
    .#332211111#
    #432211###..
    #33221#.....
    #32221#.....
    #32211#.....
    #32121#.....
    .#2211#.....
    .#22111#....
    .#121#1#....
    .#211#.#....
    #211#.......
    #11#........
    .##.........
  `;
  const arm=`
    .###.
    #lya#
    #yya#
    #yao#
    #aao#
    #oao#
    #rro#
    #pkp#
    #njh#
    #jhk#
    .###.
  `, armDark=`
    .###.
    #yao#
    #aao#
    #aor#
    #aor#
    #oor#
    #rro#
    #pdk#
    #jh1#
    #hk1#
    .###.
  `, fist=`
    .###.
    #fnh#
    #njh#
    #jjk#
    .###.
  `, body=`
    ..#########..
    .#lyyyaaaoo#.
    #lyyyyyaaaa#.
    #ykyyyyyaak#.
    #yjkyyyaojk#.
    #yjnkaayohk#.
    #a#nj##afwk#.
    #a#jh#laohk#.
    #oyya#yaooo#.
    #aooy#yaoor#.
    #hjhhhhhjhk#.
    #njhkkgijhk#.
    #jhkaaorroo#.
    .##########..
  `, pack=`
    ..##########..
    .#nnffffnnnj#.
    #nfhnhjjjhnhj#
    #jjkikjhhkikh#
    #khhhhkkhhkhk#
    .#jnnjjjjjhh#.
    .#nhhhkkkhhk#.
    #gjjnnnnjjhpg#
    #wjnjjjjjjhdp#
    #ijhkhihhhhdp#
    #pjnjjjjjhhdd#
    .#jjjjjjjhhk#.
    .#hhhhhhhhkk#.
    ..##########..
  `, packSide=`
    .####.
    #fnnn#
    #nnjh#
    #jjkk#
    #hjjh#
    #nnhk#
    #jjhk#
    #gpgk#
    #wipk#
    #ipdk#
    #pjhk#
    #hhkk#
    .###..
  `, neck=`
    .###########.
    #evvbbbbbbbt#
    #vbbvbbbbttt#
    .#tbbbbbtts#.
    ..#stttss##..
    ....####.....
  `, leg=`
    #pppd#
    #igpd#
    #ppdd#
    #gddd#
    #pd#d#
    #khhk#
    #nnjk#
    #jjhk#
    #hhkk#
    .####.
  `, legShade=`
    #ppdd#
    #gpdd#
    #pddd#
    #pdd##
    #dd#d#
    #khhk#
    #jjhk#
    #jhkk#
    #hhkk#
    .####.
  `;
  // Frame variables are in integer scene pixels, relative to the feet.
  function ranger(dir,m,step,bob,breath,atk,gear,blink) {
    const sideView=dir==='right', rear=dir==='up', punch=atk===2||atk===3, wind=atk===1;
    const dy=(m?bob:breath)+(wind?2:punch?(rear?-1:2):atk===4?1:0);
    const dx=sideView?(m?1:wind?-2:punch?(atk===2?4:3):0):wind?1:punch?-1:0;
    for(const j of [1,-1]){
      const stride=step*j, advance=m?Math.round(stride/2):0;
      const x=sideView?(m?stride:j*2):j*3;
      const y=m?Math.min(0,(rear?-advance:advance))-(bob===0?1:0):0;
      stamp(x-3,y-10,j===1?legShade:leg);
      if(sideView)stamp(x,y-4,`jjh#. jjjh# hhhk# #####`);
      if(gear&1)stamp(x-3,y-6,sideView?`#fnhk#.. #dhgd#.. #hnikg#. #nkgwgk# #hpkppk# .######.`:`#fnhk# #dhgd# #jfik# #igwp# #ppdd# .####.`);
    }
    stamp(dx-6, -13,`#ddddddddd# #dppddppdd# #pddd#ddpd# #ddd###ddd#`);
    if(!rear&&!sideView)stamp(dx-8,-24+dy,pack);
    if(sideView) {
      stamp(dx-6,-22+dy,body);
      stamp(dx-9,-23+dy,packSide);
      stamp(dx-3,-23+dy,`#njjh# .#njhk #k.jjhk #.#hhhk`);
    } else stamp(dx-7,-22+dy,body);
    if(gear&2)stamp(dx+(sideView?-3:-5),-19+dy,sideView?`
      #jiddhgp#
      #nigpwi##
      #hgppigp#
      #dppgdpp#
      #gpddgpd#
      #dpdgdpp#
      #ddddhhd#
    `:`
      #jiggggppj#
      #nigdpwiij#
      #hppgpddpp#
      #dwig#wigp#
      #gpppdpppd#
      #ddpddhhdp#
      #ppdddphhd#
    `);
    if(gear&4) {
      if(sideView) stamp(dx-12,-23+dy,`
        .#####.
        #FEEED#
        #EDFDC#
        #DCBDB#
        .#####.
        .#nnh#.
        .#hnj#.
        .#gif#.
        .#wip#.
        .#ipd#.
        .#gjk#.
        ..###..
      `);
      else if(!rear)stamp(dx-10,-24+dy,`.####..........####. #FEEED########EEEED# #EDFDC########EDCDC# #DCBDB########DCBDB# .####..........####.`);
    }
    function sleeve(j){
      const near=j<0,lift=(m?Math.round(j*step/2):0)+(wind&&near?-2:0);
      if(punch&&near) return;
      let u=dx+(sideView?(near?-2:4)-(m?step*j:0):j*7)-3;
      if(!sideView&&m&&lift>0)u-=j;
      stamp(u,-21+dy+(sideView?0:lift),near?arm:armDark);
      if(!sideView&&lift>0&&!rear)stamp(u,-15+dy+lift,fist);
    }
    if(!sideView) sleeve(1);
    if(sideView||!punch) sleeve(-1);
    if(punch&&rear){stamp(dx-10,-24+dy,arm);stamp(dx-10,-25+dy,fist);}
    if(!rear) {
      if(sideView){
        stamp(dx-6,-24+dy,neck);
        stamp(dx-10,-24+dy+(m?bob:0),`....####.. .###bvbb#. #evbbbt##. .#btt##... ..###.....`);
      } else {
        stamp(dx-6,-23+dy,neck);
        stamp(dx-6,-20+dy,`#bbt# #vbt# #bt# #t# #`);
      }
    } else {
      stamp(dx-7,-24+dy,neck);
      stamp(dx-7,-21+dy,pack);
      if(gear&4)stamp(dx-10,-24+dy,`
        .##################.
        #FFFEgFFEEEEEEgFEED#
        #FEEEkEEEEEEEEkEDDD#
        #EDDDkDDDDDDDDkDCCC#
        #DCCCgCCCCCCCCgCCBB#
        .##################.
        .#pgnnnjnnnnhhhjhh#.
        .#wwnnjjhjjjjjjjgg#.
        .#igjnjgpgjhgjnhip#.
        .#ppjnjgiwjhgjnhgp#.
        .#pgjnjgwgjhgjnhpd#.
        ..##hjjhkjhhhhh###..
      `);
    }
    if(gear&8)stamp(dx+(sideView?-8:rear?4:-6),-14+dy,`
      .###.
      #nin#
      #y0a#
      #0uy#
      #lyo#
      #hjn#
      .###.
    `);
    if(gear&16){
      const offset=step?Math.sign(step):0;
      const swing=sideView&&m?-2:offset;
      if(!rear)stamp(dx+(sideView?-16:-13)+swing,-40+dy+(m?bob:breath),pony);
      stamp(dx-9,-37+dy,rear?braidBack:sideView?braidSide:braidFront);
      if(rear) {
        stamp(dx-6+offset,-40+dy+(m?bob:breath),pony);
        stamp(dx+2,-35+dy,`.###. #evb# #vbt# #bt#. .##..`);
      } else {
        stamp(dx+(sideView?-7:-9),-34+dy,`.##. #ev# #vt# .#..`);
      }
    } else stamp(dx-9,-37+dy,rear?back:sideView?side:front);
    if(!rear&&blink) {
      if(gear&16){if(sideView)stamp(dx+4,-27+dy,`98 @@`);else stamp(dx-2,-26+dy,`89...99 @@...@@`)}
      else if(sideView)stamp(dx+3,-27+dy,`99. @@.`);
      else stamp(dx-1,-26+dy,`89..99 @@..@@`);
    }
    if(!rear&&breath){
      dot('0',dx+(sideView?6:-1),-32+dy);
      if(gear&8)dot('u',dx+(sideView?-5:-4),-12+dy);
    }
    if(punch&&!rear) {
      if(sideView) {
        stamp(dx-3,-19+dy,`.#########... #lyyyaayap##. #yyaaaaaopjhk #aaaaooorpihk .#oorrrr#p##. ..#######....`);
        stamp(dx+7,-19+dy+(atk===3?1:0),fist);
      } else {
        stamp(dx-10,-20+dy,`.###.. #lya#. #yyao# #yaao# #aaoo# #ryao# .#ypd# .#ppp#`);
        stamp(dx-8+(atk===3?3:0),-14+dy,fist);
      }
    }
  }
  // Dedicated 48px portrait. The same copper lenses and kerchief identify the player.
  function profile(){
    const a=canvas(48,48);
    const P=poly,D=dot,S=stamp;
    // Rucksack
    P('#',0,48,0,35,3,33,5,30,16,30,24,36,25,48);
    P('n',1,46,2,35,5,34,7,31,16,32,14,40);
    P('h',1,48,1,39,9,33,17,33,15,48);
    P('k',3,48,7,38,12,35,16,36,15,48);
    D('f',3,35,3);D('f',6,32,4);D('j',4,40,1,4);
    // Hood and jacket
    P('#',4,48,9,40,13,38,13,33,18,30,35,31,42,38,44,40,48,47,48,48);
    P('r',6,48,9,41,17,37,35,34,43,41,46,48);
    P('y',8,48,10,42,17,38,22,44,21,48);
    P('l',8,48,11,42,15,40,13,44,11,45,11,47);
    P('o',10,48,16,44,20,47,22,48);
    P('a',32,48,36,35,40,41,39,43,43,48);
    P('o',38,48,39,44,42,42,45,47);
    P('k',34,48,39,41,40,42,38,48);
    P('a',16,41,14,34,24,31,34,39,29,44);
    P('l',15,38,14,35,18,33,21,37);
    P('#',16,39,20,38,29,45,29,48,21,48);
    P('h',17,39,21,39,27,45,27,48,22,48);
    P('n',18,39,20,39,25,45,24,48);
    D('f',19,40,3);D('d',21,45,6,3);D('g',22,45,3);D('i',23,45,2);
    // Scarf
    P('#',15,33,17,29,35,30,40,34,39,40,35,45,34,48,27,48,25,45,19,41,19,37);
    P('t',16,33,19,30,35,32,39,35,37,42,34,45,34,47,29,47,24,42,21,41,20,36);
    P('b',18,31,27,33,32,36,37,37,34,41,25,40,20,37);
    P('v',17,33,18,32,26,34,27,36,32,39,26,38,23,36,20,36);
    P('e',17,33,22,34,24,36,19,35);
    P('s',22,39,33,42,37,39,35,43,32,44);
    D('b',30,44,3); D('v',28,43,2);
    // Head silhouette
    P('#',7,32,9,28,5,29,8,24,5,19,7,13,4,8,11,9,10,5,16,6,23,0,23,4,32,1,31,5,37,4,36,6,42,9,40,10,43,15,40,16,40,20,38,24,39,28,38,29,37,34,34,37,28,37,23,35,19,32,15,33,12,31);
    // Mane, left rim
    P('2',8,30,10,24,6,19,9,13,6,10,14,11,12,7,17,8,22,3,22,6,30,3,29,6,36,5,33,9,40,9,37,12,41,15,35,16,31,23,25,27,17,26,16,32,13,29);
    P('1',8,27,10,22,8,15,12,13,16,16,28,15,29,21,24,30,17,27,16,31,13,27);
    P('3',7,20,9,14,7,11,13,13,12,8,17,9,22,3,20,8,30,3,28,7,35,5,31,11,24,16,17,14);
    P('4',7,19,10,14,7,10,11,11,14,14,18,9,22,5,20,10,27,6,23,13,13,14);
    D('5',13,9,3);D('5',9,11,2);D('5',10,13,3);D('5',8,16,2,2);
    P('3',7,28,10,22,14,22,12,27,10,27,9,30);
    D('5',9,24,2);D('3',29,7,3);D('4',26,6,3);
    P('1',30,12,39,14,39,20,36,24,31,26);
    // Face
    P('6',18,30,15,25,19,17,33,13,38,16,37,24,38,28,37,29,36,34,34,36,29,36,23,33);
    P('7',20,29,23,20,30,15,37,15,37,22,35,25,37,31,34,35,29,35,24,32);
    P('8',23,26,27,18,31,20,37,18,36,23,36,27,37,28,35,29,36,32,33,35,30,34,24,31);
    P('9',25,24,29,19,32,20,34,27,31,30,26,29);
    D('9',30,32,4);D('7',32,29,3);D('7',33,28,2);D('9',33,27,3);
    // Eye sockets, brows, eyes
    S(23,20,`
      .22666.........
      ..112266...221.
      .6676116..1176.
      .7@@@@@9..6@@@.
      .70d#t0...7#t7.
      .90stb9...7tb7.
      ..8778.....77..
    `);
    D('0',26,24); D('0',35,24);D('#',36,24);D('s',36,25);D('#',27,24);D('6',24,28);D('6',26,29);
    D('2',30,31,4);D('6',29,31);D('6',34,30);
    P('6',21,26,26,32,29,34,24,33,20,31);
    // Ear, sideburns and bangs
    P('1',12,20,17,16,31,14,29,18,26,20,28,17,24,19,21,24,20,30,18,27,15,26);
    S(13,22,`
      .###21
      #878#1
      #96271
      #86771
      .#7772
      ..#86#
      ...##
    `);
    P('2',14,17,20,14,29,15,22,20,20,25,19,21,16,22);
    P('3',15,17,24,14,21,20,21,18,17,21);
    D('f',17,27,1,2);
    // Retaining strap
    S(6,15,`
      ..........####
      .......###ppph
      ...####gggpppk
      .##ww#pggp##hh
      #pigg#gpp#....
      #gpppd##......
      #pd###........
      ###...........
    `);
    // Lens frames
    S(16,6,`
      ...............#####......
      .......#####..#nffff##....
      .....##nffffj##jppsssn#...
      ....#nfjpkpkjn#ps0evbsg#..
      ...#nj#sseeesghsevvbtsj#..
      ..#fn#s0evvbtsghvbbttsj#..
      .#nj#seevvbbtsgj#btssjh#..
      .#fj#svvbbtttsjjn#jjjh#...
      #jjh#sbbtttssjh#k####.....
      .#njh#ssspppjh#...........
      .#hkjjjjjjjjh#............
      ..###kjkkhhh#.............
      .....#######..............
    `);
    return a;
  }
  // La guetteuse. Bandeau de toile safran, cheveux bleu indigo et veste d’eau.
  function scoutPortrait() {
    const a=canvas(48,48),P=poly,S=stamp,D=dot;
    ink=sea;
    // Rucksack, tail, ribbon
    P('#',0,48,1,35,5,32,12,30,18,34,13,48);
    P('n',2,48,2,36,6,33,12,32,15,36,11,48);
    P('h',2,48,4,36,9,34,14,33,15,40,9,48);
    D('f',3,35,4);D('j',4,39,2,4);
    P('#',0,34,3,22,1,19,3,10,7,5,13,3,17,5,20,11,15,17,11,15,9,20,8,28,4,34,2,35,3,32);
    P('2',1,32,4,26,3,17,3,11,7,6,11,4,15,5,19,10,15,16,10,14,8,20,7,27,4,32);
    P('3',3,19,4,11,7,7,12,5,17,7,18,10,13,8,10,9,14,9,9,12,6,17,7,12);
    P('4',4,13,6,8,11,5,14,6,8,9,10,10,7,10);
    P('1',3,31,5,25,5,18,9,12,14,11,13,17,10,16,8,21,8,27);
    D('5',6,8,3);D('4',3,17,1,5);
    P('#',6,9,12,7,17,8,16,18,11,21,7,19);
    P('v',7,11,11,8,15,8,11,12,10,18,8,17);
    P('b',10,14,13,9,14,15,11,19);
    // Hood and pack straps
    P('#',3,48,7,42,12,39,11,31,16,28,31,33,38,33,43,41,46,43,48,48);
    P('r',5,48,9,42,17,37,35,34,43,41,46,48);
    P('a',6,48,9,42,15,39,21,44,21,48);
    P('y',6,48,10,42,16,39,13,43,14,44,10,46);
    P('l',7,47,10,42,13,41,11,44);
    P('o',11,47,15,44,20,47,22,48);
    P('a',31,48,37,35,41,41,39,44,43,48);
    P('y',33,46,37,39,39,40,37,44);
    P('o',38,48,39,44,42,42,45,47);
    P('s',34,48,39,41,40,42,38,48);
    P('a',14,41,12,33,23,30,34,39,29,44);
    P('l',14,38,13,34,17,32,20,37);
    P('#',14,39,18,38,27,45,27,48,19,48);
    P('h',15,39,20,39,25,45,25,48,20,48);
    P('n',16,39,18,39,23,45,22,48);
    D('f',17,40,3);D('d',19,45,6,3);D('g',20,45,3);D('i',21,45,2);
    // Amber neckerchief
    P('#',13,32,15,29,36,30,41,34,39,40,35,45,34,48,26,48,23,45,18,41,18,37);
    P('s',14,33,17,30,35,32,39,35,37,42,34,45,34,47,28,47,23,42,20,41,19,36);
    P('b',15,31,27,33,32,36,37,37,34,41,25,40,20,37);
    P('v',15,33,16,30,26,34,27,36,32,39,23,38,21,36,18,36);
    P('e',15,33,19,33,23,36,19,35);
    P('t',21,39,32,42,37,39,34,43,32,44);
    D('b',30,44,3);D('v',28,43,2);
    // Dusky indigo hair and sunlit cheek.
    P('#',9,32,10,26,7,20,9,13,13,9,18,4,25,2,24,1,33,3,39,7,41,11,43,16,41,22,39,27,41,32,39,31,38,34,34,37,28,37,23,35,19,32,15,33,12,31);
    P('1',10,30,11,24,8,20,11,12,17,6,26,3,32,4,38,7,41,16,40,24,38,28,37,33,33,36,28,36,20,31,16,32);
    P('2',9,21,11,13,18,6,26,3,32,4,38,8,40,15,39,21,34,16,25,18,17,23,15,27,12,31);
    P('3',12,16,15,9,20,6,26,3,31,4,37,8,31,7,34,9,26,8,20,14);
    P('4',14,13,19,7,25,4,30,5,25,6,21,9,24,9,21,11);
    D('5',18,8,3);D('4',30,6,3);D('5',22,6,2);
    P('6',18,30,15,25,19,17,33,13,38,16,37,24,39,28,37,29,36,34,34,36,29,36,23,33);
    P('7',20,29,23,20,30,15,37,15,37,22,35,25,37,31,34,35,29,35,24,32);
    P('8',23,26,27,18,31,20,37,18,36,23,36,27,37,28,35,29,36,32,33,35,30,34,24,31);
    P('9',25,24,29,19,32,20,34,27,31,30,26,29);
    D('9',30,32,4);D('6',33,28,2);D('9',33,27,3);
    P('6',21,26,26,32,29,34,24,33,20,31);
    // Eyelashes, eyes, freckles, smile
    S(22,20,`
      .2111266....21.
      ..677211...2176
      .1..771....1..1
      ..@@@@@@...@@@@
      ...0u#r0...u#r0
      ...0#by0...#by0
      ....687....687.
    `);
    D('0',26,24); D('0',34,24);D('z',24,27,3);D('6',26,28);D('6',28,27);D('6',24,28);
    D('m',30,31,4);D('m',29,30);D('7',34,30);D('z',31,32,2);
    // Forelock, cheek wisps, ear and pendant
    P('1',13,20,16,16,36,10,40,15,40,22,37,20,36,15,32,19,27,20,31,17,24,20,21,23,21,30,23,34,20,32,17,25,14,24);
    P('2',15,17,27,11,36,11,33,15,27,18,22,20,20,26,19,20,15,22);
    P('3',16,17,23,14,29,13,25,16,20,19,20,17,16,20);
    D('4',24,15,3);D('3',30,15,2);
    S(13,22,`
      .###21
      #878#1
      #96271
      #86771
      .#7772
      ..#86#
      ...##
    `);
    S(15,27,`.#. #e# #v# #0# #b# .#.`);
    // Gold ribbon catching the light as it curves around the forehead.
    P('#',9,13,18,10,29,7,38,6,41,9,42,13,37,12,28,13,20,15,13,19,9,22);
    P('s',10,14,20,10,30,8,38,7,40,9,41,12,36,11,26,13,18,16,10,21);
    P('b',10,14,19,11,31,8,37,7,39,8,40,11,35,10,27,12,17,15,10,19);
    P('v',11,14,22,10,32,8,38,7,39,9,32,9,23,11,14,15,11,17);
    D('e',12,14,2);D('e',14,13,3);D('e',17,12,2);D('v',19,13,3);
    S(12,13,`..##... .#ev#.. #e0vb#. #bvtt#. .#ts#.. ..##...`);
    ink=colors;
    return a;
  }
  // Fungus and split-bark colours are shared by all three infected silhouettes.
  Object.assign(colors,{
    A:'#291933',B:'#462031',C:'#7d2340',D:'#be283e',E:'#f04732',F:'#ff8853',G:'#fff38a',
    H:'#292438',I:'#463345',J:'#684149',K:'#965450',L:'#c8805f',M:'#e8ab77',
    N:'#14293c',O:'#203f48',P:'#285956',Q:'#40856a',R:'#7ab262',S:'#c4da6b',
    T:'#485360',U:'#7e8789',V:'#adba9d',W:'#efd7a7',X:'#14658e',Y:'#1ec4da',Z:'#95fbfa'
  });
  const crown=`
    ...........#....
    ..........#G#...
    ....##..##FE#...
    ...#FE##FFED#...
    .##EEEDCFED##...
    #GFFEDCDEDC#..#.
    #EEDDCBCDCC###E#
    .#BCBC#CBC#FEDC#
    ..#BA#BAC#EDCC#.
    .#PCBBBB#CCBB#..
    .#QPPAABBB#A#...
  `;
  const bloom=`
    ...###..
    ..#FFF#.
    .#FEEDD#
    #EDDDCC#
    #CBCCC#.
    .#####..
  `;
  function root(x,y,tx,ty,w,shade=false) {
    line('#',x-w,y-w,tx-w,ty-w,w*2+1);
    line(shade?'H':'I',x-w+1,y-w+1,tx-w+1,ty-w+1,w*2-1);
    line(shade?'I':'J',x-w+1,y-w+1,tx-w+1,ty-w+1,w);
    line(shade?'J':'L',x-w+1,y-w+1,tx-w+1,ty-w+1);
    if(w>2) {
      line(shade?'I':'K',x,y-w+2,tx,ty-w+2);
      const midX=Math.round((x+tx)*.5),midY=Math.round((y+ty)*.5);
      line('H',x+2,y-2,midX,midY+1);
      line('H',midX,midY,tx-1,ty-1);
      line(shade?'J':'L',x-1,y,midX-2,midY+1);
      line(shade?'I':'K',midX-2,midY+1,tx-1,ty+1);
      line(shade?'H':'J',midX+3,midY-1,tx+2,ty-1);
      dot(shade?'J':'K',midX-1,midY+2);
    }
  }
  function shambler(dir,walk,step,bob,breath,atk){
    const side=dir==='right',rear=dir==='up',reach=atk===2||atk===3,wind=atk===1;
    const dx=side?(reach?4:wind?-3:1):walk?Math.sign(step):0;
    const dy=bob+breath+(reach?2:wind?-2:0);
    for(const j of [1,-1]){
      const x=-1+j*3,adv=Math.round(j*step/2),u=side?x+j*step:x+j;
      const foot=-2+(walk?Math.min(0,adv):0);
      root(x+dx,-13+dy,u,foot,2,j===1);
      stamp(u-2,foot-1,j===1?`#IH##. #JJIH# ######`:`#TJ##. #KKIH# ######`);
      if(j===-1)stamp(x-3+dx,-11+dy,`.###.. #QPP## #RQP# #PPO# .#OO# ..#P#`);
    }
    function arm(j){
      const near=j<0;
      const x=dx+(side?(near?-3:4):j*6),y=-21+dy;
      const wristX=side?x+(reach?13:wind?-6:4-j*step):x+(reach?-j*4:wind?j*5:j*2);
      const wristY=y+(reach?(side?1:rear?-6:12):wind?-3:9)+(side?0:Math.round(-j*step/2));
      const elbowX=side?(reach?x+5:x-1):x+j*2;
      const elbowY=y+(reach?(side?1:rear?-2:5):4);
      root(x,y,elbowX,elbowY,2,!near);
      root(elbowX,elbowY,wristX,wristY,2,!near);
      stamp(x-3,y-3,near?`.####.. #RQQP#. #QPPPO# #PRQOO# #OQON#. .#PN#.. ..#P...`:`.###. #POP# #POOO# #PO#P# .#N#`);
      stamp(wristX-2,wristY-1,reach&&side?`#JVVV. #KIN.. #JHVV. .####.`:`#KJH# #IH## V#W#V ..V..`);
    }
    if(!reach||side)arm(1);
    if(!side&&!reach)arm(-1);
    stamp(dx-7,-23+dy,`
      ...########...
      ..#QRQQPQPO#..
      .#QPPPPPPOOO#.
      .#PPPONOOPOO#.
      .#OOJKKHJIO#..
      ..#OPIJIIHO#..
      ..#PQRHHOOO#..
      ..#OPOOP#PO#..
      ...#OIJOPO#...
      ..#JPIHIHIA#..
      ..#OKKOHHIH#..
      ..#PKHOOHHI#..
      ..#O#HNHH##...
      ...#..###.....
    `);
    if(side)arm(-1);
    if(!side&&reach&&rear){arm(-1);arm(1)}
    const hx=dx+(side?5:0),hy=dy+(rear?-1:0);
    stamp(hx-6,-29+hy,rear?`
      ..#######...
      .#JKKJIHI#..
      #QRQJJHIHH#.
      #QPPPJIIHO#.
      .#QPOIHOOO#.
      .#PQPOLHO#..
      ..#PIHIH#...
      ...##IH#....
      .....##.....
    `:side?`
      ..#######...
      .#VVVWWVV#..
      #TVUVVUUUV#.
      #UTTVUVVVW#.
      #PTTUUAAB#..
      .#TIU#EG#U#.
      .#IHUUAATV#.
      ..#IHTUTUVV#
      ...#IIAV#V##
      ....#THAA#..
      .....####...
    `:`
      ..#######...
      .#VVWWWVV#..
      #TVVVVVVUV#.
      #UUVVVVVVT#.
      #TAB#UV#BA#.
      #UEG#TT#GE#.
      .#AATUUTA#..
      .#UVT#TTU#..
      ..#VVUVV#...
      ..#U#A#V#...
      ...#####....
    `);
    stamp(hx-10,-37+hy,crown);
    stamp(dx-12,-28+dy,bloom);
    dot('Y',dx-7,-21+dy);dot('X',dx-7,-20+dy);
    if(reach&&!rear&&!side){arm(-1);arm(1)}
  }
  // Rangy quadruped with root-like limbs and an ember-red, bristling hackle.
  function runner(dir,walk,step,bob,breath,atk){
    const side=dir==='right',rear=dir==='up',reach=atk===2||atk===3,wind=atk===1;
    const dx=side?(reach?5:wind?-4:1):walk?Math.sign(step):0;
    const dy=bob*2+breath+(reach?-2:wind?2:0);
    const stride=walk?step:0;
    for(const j of [1,-1])for(const a of [-1,1]){
      const x=(side?a*7+j*2:j*(a===-1?3:6));
      const y=side?-1-j:a===1?0:-6;
      const n=a*j*stride;
      const xx=x+(side?n:0);
      const yy=y-1+(side?Math.min(0,bob+(reach?-1:0)):Math.round(n/2));
      root(dx+x,-13+dy,x-(side?a:-a*j)*2,-6,2,j===-1);
      root(x-(side?a:-a*j)*2,-6,xx,yy-1,1,j===-1);
      stamp(xx-1,yy-2,`#JI#. #IH## #HVV#`);
    }
    if(side) {
      // Sweeping thorn tail.
      root(dx-6,-12+dy,-15,-13+dy,1);
      root(-15,-13+dy,-21,-17+step-2*breath,1);
      stamp(dx-13,-19+dy,`
        ....#####...####.....
        ..##JKKII###IIHI##...
        .#JJKIHHHJJJKIHIII#..
        #MKKIHIKJJILKJIHHIH#.
        #LKJIJKJJILKKIIHHIH#.
        #KJIJIIIMLKJJIHHHHH#.
        #JIHIIHIJJJJJHIIHHH#.
        #HIIIIHIIHIHIHIIHHA#.
        #HIIHHHHHAHHHHIHHAA#.
        .#HIA#######AHIIHA#..
        ..###.......#AHHH#...
        .............####....
      `);
      stamp(dx-11,-24+dy,`
        #.......#...........
        #F##....#E##...#....
        .#FF#...#FFE###E#...
        .#EEED###EFFEDEFE#..
        ..#EDDD#DEEEEEEDC#..
        ....#DDCDDDDDEDC##..
        ..#FFCDBCBDCCCBC#...
        ...#EDCBBCBBBBC#....
        ....#CCBBBABB##.....
        .....########.......
      `);
      stamp(dx+4,-23+dy+(reach?2:0),`
        #......##........
        #K#...#L#........
        #KJ###KH#........
        .#JJIHII##.......
        .#JKLMVUMV#......
        .#KIVWVVVTU#.....
        #KJIVVTUAAAU#....
        #JIHTVVACEGT#....
        .#IHHUVTAAVV##...
        #IHIIUTTUUVVT##..
        #HHAAAIIHTVUT##..
        .##AHHTTIHAA##...
        ...#HHIIVVUV#....
        ....##IH#AA#.....
        ......#####......
      `);
    } else {
      stamp(dx-7,-21+dy,`
        ....######....
        ..##KKJJJJ##..
        .#KKJIJJJIII#.
        #KJJIIHHJJIHI#
        #JJIIHHHHIHHH#
        #JJIHIHHHIJHH#
        #IJIHAAHHJIHH#
        .#HIIHAAHIIH#.
        .#HHIHHHIIHH#.
        .#HHHIHIIIHH#.
        .#IHIHHAIHHH#.
        .#HHHAAAHIHH#.
        ..#HA####HH#..
        ...##....##...
      `);
      stamp(dx-9,-25+dy+(rear?5:0),`
        ..#........#.....
        ..#F#....##E#..#.
        ..#FF#..#FEE#.#D#
        #.#EEC##FEECDDCD#
        #E#DDECFFEDCCDDC#
        #EECCDEEEEDCCDC#.
        .#DDEDDDDEDCBC#..
        ..#DCDCDBDCBC#...
        ..#CCCBBCBBBCC#..
        .#CCCBBABBBBCCC#.
        .#CCBAAABBBBCC#..
        .#BA#######CCB#..
        ..##.......###...
      `);
      if(!rear)stamp(dx-8,-21+dy+(reach?4:0),`
        #..............#
        #L#..........#K#
        #KJ#..####..#JI#
        .#KJ##MLUK##II#.
        .#JJMWWVVVULII#.
        .#JIVVVVVVVUI#..
        #KHIAUVWWVUAIH#.
        #JHA#ATWVT#AHI#.
        .#HEGCAUUACGE#..
        .#HDCIUVVTICD#..
        #JIHIHTVVTIIHH#.
        #IHHHUTVVTUIHI#.
        .##IHIU##UIH##..
        ...#IIHAAHH#....
        ....#UV##VU#....
        .....######.....
      `);
      else {
        root(dx,-13+dy,dx-2,-6+dy,2);
        root(dx-2,-6+dy,dx+stride,-3,1);
        stamp(dx-5,-24+dy,`#.......#. #K#....#I# #JJ####JJ# .#KKJJIH#. .#IJIIHI#. .#HHHHHI#.`);
      }
    }
  }
  // The keeper is built around a split, glowing seed. Roots move in two joints.
  function guardian(dir,walk,step,bob,breath,atk){
    const side=dir==='right',rear=dir==='up',reach=atk===2||atk===3,wind=atk===1;
    const dx=side?(reach?6:wind?-3:1):walk?Math.sign(step):0;
    const dy=bob*2+breath+(reach?3:wind?-3:0);
    for(const j of [1,-1]){
      const x=j*6,adv=Math.round(j*step/2),u=side?x+j*step:x+j;
      const foot=-4+(walk?Math.min(0,adv*2):0);
      root(x,-19,x+j,-11,5,j===1);
      root(x+j,-11,u,foot,4,j===1);
      stamp(u-6,foot-8,`
        ..#######...
        .#RLKLKIH#..
        .#QKJKKHH#..
        #PJKJHIIHH#.
        #OJIHIHJIH#.
        #QHIHIKJ#H#.
        .#ILI#JHIH#.
        .#KJHIKII##.
        .#JJIHJIHH#.
        #IKIIH#IHHH#
        #THUT#T#UTI#
        #V#V###V###.
      `);
    }
    function arm(j) {
      const near=j<0;
      const x=dx+(side?(near?-7:9):j*14),y=-33+dy;
      const wx=side?x+(reach?(near?19:14):wind?-4:3-j*step):x+(reach?-j*4:wind?j*7:j*4);
      const wy=y+(reach?(side?(near?6:1):rear?-6:23):wind?-3:17)+(side?0:Math.round(-j*step/2));
      const ex=side?(reach?x+10:x-3):x+j*5;
      const ey=y+(reach?(side?1:rear?0:11):7);
      root(x,y,ex,ey,5,!near); root(ex,ey,wx,wy,5,!near);
      stamp(x-8,y-7,`
        .....#######...
        ...##KLKKKKJ#..
        ..#KLLKIHIJKJ#.
        .#LKKIJJLKIII#.
        .#KLIJHIKHJKIH#
        #LQIHHJKJIHKJI#
        #RQQRQQKHIHJIH#
        #QRRQPPRPQIIIH#
        #PPQQPQONPOOO#.
        #QPOQPPON#OP#..
        .#O#OP##..##...
        ..P.#P....#....
        .....O.........
      `);
      stamp(x-10,y-12,crown);
      stamp(x,y-8,bloom);
      if(!reach&&!wind){
        stamp(ex-4,ey-2,`#QRQPPQP#. #PQYZQQPO# OOPPXPOP#. #P#OP#P#.. .#..#..#..`);
      }
      stamp(wx-6,wy-5,reach&&side?`
        ...##########...
        ..#MLLKJKMLLWV#.
        .#LKKJII#######.
        #JKJIIHKLUIH##..
        #JIHHHIKJVWWUV#.
        #IHIH#IJHH####..
        .#IHHHIIKLWMV#..
        ..###IHHHI###...
        .....######.....
      `:`
        ..#########..
        .#KMLJKKKJI#.
        .#KLKHJKHJI#.
        #KJKHHKIHIH#.
        #IJKIJJH#IH#.
        #JHHH#H#HIH#.
        #VTH#UI#UTI#.
        #WV##WV#WV#..
        .#V#.#V##V#..
        ..##..##.##..
      `);
    }
    if(!reach||side||rear)arm(1);
    if(!side&&(!reach||rear))arm(-1);
    stamp(dx-13,-40+dy,`
      ......##############......
      ....##JKLKJIJJKLKKJI##....
      ...#KKJKKLIIIJHJLJIHHI#...
      ..#LHHKJJIHKKJHJKIIIHHI#..
      .#KLLJIKHHKKJHHJIHIKJIH#..
      #LIKHIKIJIKJIHHIIIIIHHHI#.
      #KKHIHKIHHIIHHH#IHJIHJIHH#
      #KLIHHKIJHHHIH#HIIHIIHIJH#
      #LKLHHKKIIHAHAAHIIHHIJKIH#
      #JJLJHIKIIHAHAHHHIIHHJJHH#
      .#KJIIHIKHAA#AAHIIHIIKIH#.
      .#LJKLJHHHAAA#AH#HIKJIIH#.
      .#IKJIKLIIAA#AAHHJJKIIH#..
      ..#KLIIJIHAAAAAHJIJKIHH#..
      ..#JKJHHJHAAAAAHIJIKIHH#..
      ...#IJHHIHAA#AAHHHIIHH#...
      ...#KLJJIIHAAAHHIIIIHH#...
      ...#JJIKHIHHAHHHIHIIIH#...
      ...#KJIIHJIHHHHHHJIIH#....
      ....#IJJHIIHHIHIHIIIH#....
      ....#KJIHIIHIHIIHIIIH#....
      ....#JIIIHHHHHIHHIHHH#....
      ....#JIHIIHIIHIHIIHHH#....
      .....#IIHHHIIIHHHHHH#.....
      ......######HHH#####......
      ............###...........
    `);
    if(!rear){
      const coreX=dx+(side?7:0);
      stamp(coreX-5,-28+dy,`
        ....##....
        ...#YX#...
        ..#YZY#...
        ..#ZZYY#..
        .#YuuZYX#.
        .#ZuZYYX#.
        .#YZYYXX#.
        ..#YYXX#..
        ...#XX#...
        ....##....
      `);
      if(breath||wind){dot('u',coreX-1,-23+dy,2,2);dot('Z',coreX-3,-26+dy)}
    } else {
      stamp(dx-9,-34+dy,crown);stamp(dx-5,-28+dy,bloom);
      stamp(dx-6,-23+dy,`.##...#####. #RQOOOQRPQR# #QPQOPQOPQP# #OPPOOPO##O# .#QOP#P..#.. ..#P#.#..... ...#........`);
    }
    const hx=dx+(side?6:0),hy=dy+(rear?-2:0);
    for(const j of [-1,1]){
      root(hx+j*4,hy-37,hx+j*12,hy-46,2,j>0);
      root(hx+j*12,hy-46,hx+j*14,hy-54,2,j>0);
      root(hx+j*13,hy-47,hx+j*21,hy-49,1,j>0);
      root(hx+j*21,hy-49,hx+j*22,hy-53,1,j>0);
      root(hx+j*11,hy-45,hx+j*7,hy-51,1,j>0);
      stamp(hx+j*15-2,hy-59,`..#.. .#E#. #FED# #EDD# .#C#.`);
      stamp(hx+j*22-3,hy-55,bloom);
      stamp(hx+j*19-3,hy-48,`#SRRQ# #QPOO# #P##P# .#..O. ....#.`);
    }
    stamp(hx-11,hy-47,rear?`
      .....###########.....
      ...##PQRRQQPQQPP##...
      ..#SRQPPQPPORQPPPO#..
      .#QQPPRPQPOPOQPOPPO#.
      #RRPPPOQPPQPPOPPOPOO#
      #QPPPQQOPPOPQOOPPOO##
      #QOPOOP#POOP##P#OO#..
      .#PO#IHLKI#JII##II#..
      ..#LIIKJHJKJHIIHIH#..
      ..#KIHIIHJKJKHHIHH#..
      ..#JIHKJJIHHIHHIHH#..
      ...#IJHIIHIHIHIIH#...
      ....##IHHHIIHII##....
      ......#########......
    `:side?`
      ....##############...
      ..##PPQQQQPQPPPPPP#..
      .#QQRQPQQOPPQPPPOPP#.
      #QPPPQRQQOOPRQPPOPOO#
      #PPQOPQIPPOOP##OO#O#.
      #QOPPOHIHU#TVV#VU##..
      .#P#IKIIHUVVVWMVVVW#.
      ..#IHHIHTVVVUUVUUUV#.
      ..#IIHHUTVVUUHTHAA##.
      ..#IHIIHTVVUUHACEGE#.
      ...#IHHIUTVUUTHACDD#.
      ....#HHIHTVUT#HAAAU#.
      .....#IHIUTT#TUVVVVV#
      .....#IIHUTU#AUUVTVV#
      ......#HHTUV#AHV#VTU#
      .......###VU#A###V#V#
      ..........#U#....#.#.
    `:`
      ....#############....
      ..##PPQQRQPPQPPPP##..
      .#RQRQQPPQPPQPPQQPO#.
      #QRRPQPOPPQPQOOPPPOP#
      #QPOQ#POOPPQPO#O#PP#.
      #OP#UUW#OP#O#UVVU#O#.
      .#UTVVVUU#TVVVUVUT#..
      .#UTVVVVUTVVVUUVUT#..
      .#UHTUVVUTVUVVUHHU#..
      .#HACCCTUUVUTCCCAH#..
      .#AEGFECUVVUCEFGEA#..
      ..#AFDDHTUUTHDDFA#...
      ..#THAAHUVVUHAAHT#...
      ..#UTT#VUTUVV#TTU#...
      ...#VU#VT#TVV#UV#....
      ...#UV#VU#UVV#VU#....
      ....#T#UT#TU#UT#.....
      ....#T.#U.U#.#T#.....
      .....#..#.#...#......
    `);
    stamp(hx-6,hy-50,bloom);
    if(side)arm(-1);
    if(reach&&!rear&&!side){arm(-1);arm(1)}
  }
  // Four lazily painted atlases keep Safari's canvas count low. A change to
  // clothing only invalidates the ranger's sheet. The underlying canvas is reused.
  const rowOf={down:0,right:1,up:2,left:3};
  function cell(kind,dir,pose,flash,gear) {
    let a=atlases[kind];
    const big=kind==='guardian',w=big?88:56,h=big?72:48;
    if(!a){
      a=atlases[kind]={image:canvas(15*w,8*h),ctx:c,cells:new Array(120),gear};
    } else if(a.gear!==gear){
      a.gear=gear;
      a.cells.fill(null);
      a.ctx.clearRect(0,0,a.image.width,a.image.height);
    }
    const row=(rowOf[dir]||0)+(flash?4:0),id=15*row+pose;
    if(a.cells[id])return a.cells[id];
    const x=pose*w,y=row*h;
    c=a.ctx;
    c.save();
    c.setTransform(1,0,0,1,x,y);
    if(flash) {
      const base=cell(kind,dir,pose,0,gear);
      c.drawImage(a.image,base.x,base.y,w,h,0,0,w,h);
      c.globalCompositeOperation='source-atop';
      c.fillStyle='rgba(255,244,211,0.68)';
      c.fillRect(0,0,w,h);
    } else {
      c.translate(w/2,h-3);
      if(dir==='left'){dir='right';c.scale(-1,1)}
      const walk=pose>=2&&pose<10,step=walk?[0,3,4,3,0,-3,-4,-3][pose-2]:0;
      const bob=walk&&(step===0||Math.abs(step)===3&&pose%4===3)?-1:0;
      const attack=pose>=10&&pose<=13?pose-9:0;
      const fn=kind==='shambler'?shambler:
        kind==='runner'?runner:
        kind==='guardian'?guardian:ranger;
      if(gear&16)ink=sea;
      fn(dir,walk,step,bob,pose===1?1:0,attack,gear,pose===14);
      ink=colors;
    }
    c.restore();
    return a.cells[id]={image:a.image,x,y,w,h};
  }
  const avatars={};
  function appearance() {
    return typeof s !== 'undefined' && s?.profile?.look === 'girl' ? 'girl' : 'boy';
  }
  window.Actors={
    draw(ctx,kind,x,y,dir,walk,t,attack,hit,bag,look=appearance()) {
      const hz=kind==='shambler'?7:kind==='runner'?16:kind==='guardian'?6:12;
      const pose=attack>0?10+Math.min(3,Math.max(0,Math.floor((1-attack)*4))):
        walk?2+(Math.floor(t*hz)&7):kind==='hero'&&t%3.696>3.574?14:Math.sin(t*3.4)>0.42?1:0;
      const gear=bag&&kind==='hero'?(bag.boots?1:0)|(bag.vest?2:0)|(bag.pack?4:0)|(bag.torch?8:0):0;
      const f=cell(kind,dir,pose,hit>0.42,gear | (look==='girl'&&kind==='hero'?16:0));
      ctx.drawImage(f.image,f.x,f.y,f.w,f.h,Math.round(x)-f.w/2,Math.round(y)-f.h+3,f.w,f.h);
    },
    portrait(ctx,x,y,size,look=appearance()) {
      const girl=look==='girl', key=girl?'girl':'boy';
      const avatar=avatars[key]||(avatars[key]=girl?scoutPortrait():profile());
      const prev=ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(avatar,x,y,size,size);
      ctx.imageSmoothingEnabled=prev;
    }
  };
})();
