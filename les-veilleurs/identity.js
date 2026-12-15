/* Identité locale. Aucun changement de partie tant que le choix n'est pas validé. */
(() => {
  'use strict';
  const suggestions = {
    girl: ['Lina', 'Alix', 'Nora', 'Jade', 'Lou', 'Mila', 'Azra', 'Zoé', 'Maya', 'Lune'],
    boy: ['Noé', 'Eli', 'Malik', 'Sacha', 'Ilan', 'Léo', 'Sam', 'Yanis', 'Robin', 'Jules']
  };
  let root = null, editing = false, look, typed, field, raf, scenery, lastFrame;
  const normal = value => String(value || '').normalize('NFC').replace(/[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').trim().replace(/\s+/g,' ').slice(0,16).trim();
  const name = () => (normal(s.profile?.name) || suggestions[s.profile?.look==='girl'?'girl':'boy'][0]).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const box = (g,color,x,y,w=1,h=1) => {g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const plate = (w,h) => {
    const a=document.createElement('canvas');
    a.width=w;a.height=h;return a;
  };

  // Lettrage original dessiné dans une grille de pixels, avec deux niveaux de relief.
  function logo(el) {
    const mask=plate(168,44),g=mask.getContext('2d'),out=el.getContext('2d');
    const ink='#0b1c21';
    const letter=(x,y,k) => {
      const r=(a,b,w,h)=>box(g,'#fff',x+a,y+b,w,h);
      if(k==='V'){
        for(let i=0;i<20;i++){
          const d=Math.floor(i*.25);
          r(d,i,5,1);r(11-d,i,5,1);
        }
        r(5,20,6,2);
        return 16;
      }
      if(k==='I'){
        r(0,0,9,3);r(2,2,5,18);r(0,19,9,3);return 9;
      }
      if(k==='L'||k==='E'){
        r(0,0,5,22);r(3,18,10,4);
        if(k==='E'){r(4,0,9,4);r(4,9,7,4)}
        return 13;
      }
      if(k==='U'){
        r(0,0,5,19);r(10,0,5,19);r(1,18,13,2);r(2,19,11,2);r(3,20,9,2);
        return 15;
      }
      if(k==='R'){
        r(0,0,5,22);r(4,0,8,4);r(11,1,2,3);r(12,2,2,3);
        r(10,3,5,9);r(4,10,10,3);r(4,12,9,2);
        for(let i=0;i<8;i++)r(7+Math.floor(i*.56),i+14,5,1);
        return 16;
      }
      r(3,0,11,4);r(1,1,3,4);r(0,3,5,6);
      r(1,8,6,3);r(3,9,8,3);r(6,10,6,3);r(9,11,5,2);
      r(10,13,5,6);r(9,17,5,3);r(8,19,5,2);r(0,18,12,4);return 15;
    };
    let x=11;
    for(const k of 'VEILLEURS')x+=letter(x,14,k)+3;
    const dots=(x,y,rows,col)=>{
      rows.forEach((v,j)=>[...v].forEach((a,i)=>{if(a==='#')box(g,col,x+i,j+y)}));
    };
    dots(71,2,['##...............####','##......######..#####','##......##......##...','##......#####....###.','##......##.........##','######..######..#####','######..######..####.'],'#fff');
    const bits=g.getImageData(0,0,168,44).data;
    const at=(x,y)=>bits[(x+y*168)*4+3]>0;
    for(let i=0;i<2;i++)for(let y=0;y<44;y++)for(let x=0;x<168;x++)if(at(x,y)){
      if(!i){box(out,ink,x-2,y-2,5,8);box(out,ink,x-1,y+5,3,2)}
      else box(out,y<12?'#904c21':'#8c391c',x,y+1,1,3);
    }
    for(let y=0;y<44;y++)for(let x=0;x<168;x++)if(at(x,y)){
      let shade=y<10?'#ffd274':y<21?'#fff5ce':y<25?'#ffe9ac':y<29?'#ffda88':y<33?'#ffc55c':'#fdb44d';
      if(y>13&&!at(x,y+1))shade='#e48839';
      else if(!at(x,y-1))shade='#fffce0';
      else if(y>13&&!at(x+1,y))shade=y<26?'#e7b665':'#e59742';
      else if(y>13&&!at(x-1,y))shade=y<26?'#fffee6':'#fff0ae';
      box(out,shade,x,y);
    }
    for(const sign of [-1,1]){
      const x=sign<0?27:101;
      box(out,ink,x,4,36,4);box(out,'#f4b355',x,5,36);box(out,'#ffe79d',x+5,5,26);
      const dx=sign<0?64:99;
      for(let j=-3;j<=3;j++)box(out,ink,dx-(3-Math.abs(j)),5+j,7-2*Math.abs(j));
      for(let j=-2;j<=2;j++)box(out,'#ffd56e',dx-(2-Math.abs(j)),5+j,5-2*Math.abs(j));
      box(out,'#fff6bb',dx,5);
    }
  }

  // Les vignettes réunissent portrait et paysage dans un même cadre.
  function portraitCard(el,id) {
    const g=el.getContext('2d'),isGirl=id==='girl';
    g.imageSmoothingEnabled=false;
    const ramp=g.createLinearGradient(0,0,0,48);
    ramp.addColorStop(0,isGirl?'#1f535a':'#543643');
    ramp.addColorStop(1,isGirl?'#8aaf79':'#efa151');
    box(g,ramp,0,0,68,48);
    const sun=isGirl?49:20;
    for(let y=-13;y<=13;y++){
      let d=Math.round(Math.sqrt(169-y*y));
      box(g,isGirl?'#ffda84':'#ffce71',sun-d,20+y,2*d+1);
    }
    function tree(x,y,h,color){
      for(let i=0;i<h;i++){
        const w=Math.floor(i*.23*(.6+(i%6)/10));
        box(g,color,x-w,y-h+i,2*w+1);
      }
    }
    for(let i=0;i<18;i++)tree(i*4,48,16+((i*3+13)%12),isGirl?'#355353':'#75473b');
    for(let i=0;i<10;i++)tree(i*8,49,21+((i*7+17)%18),isGirl?'#173438':'#362c32');
    if(!isGirl){g.translate(68,0);g.scale(-1,1)}
    Actors.portrait(g,9,1,48,id);
  }

  // Décor fixe distinct du terrain joué. Seuls le feu, les lueurs et le
  // personnage bougent, sans toucher à la caméra ou aux positions de la partie.
  function setScene() {
    if(!root)return;
    const landscape=root.classList.contains('wide');
    const frame=root.getBoundingClientRect(),logoBox=root.querySelector('h1').getBoundingClientRect();
    const form=root.querySelector('form').getBoundingClientRect();
    const y0=logoBox.bottom-frame.top;
    const hSpace=Math.max(55,(landscape?frame.height:form.top-frame.top)-y0);
    const zoom=Math.max(.85,Math.min((landscape?frame.width*.6:frame.width)/207,hSpace/(landscape?123:115)));
    const a=root.querySelector('#idScene'),w=a.width=Math.ceil(frame.width/zoom),h=a.height=Math.ceil(frame.height/zoom);
    const x=Math.round((logoBox.left+logoBox.width/2-frame.left)/zoom);
    const y=Math.round((y0+hSpace*(landscape?.53:.6))/zoom)+7;
    const bg=plate(w,h),g=bg.getContext('2d');g.imageSmoothingEnabled=false;
    Ground.draw(g,X-x,Y-y,w,h,4);
    const trees=['pine','fir','birch','stump','snag'];
    const things=[];
    const put=(k,i,j,v=0)=>things.push({k,x:x+i,y:y+j,v});
    const random=rng(52189);
    for(let j=-y-50;j<-62;j+=35)for(let i=-x-30;i<w-x+30;i+=27)put(random()>.42?'pine':'fir',i+Math.floor(random()*20),j+Math.floor(random()*16),Math.floor(random()*6));
    for(let j=40;j<h-y+110;j+=44)for(let i=-x-30;i<w-x+34;i+=34){
      if(j<145&&Math.abs(i)<93)continue;
      put(random()>.5?'pine':'fir',i+Math.floor(random()*23),j+Math.floor(random()*15),Math.floor(random()*6));
    }
    for(const o of [
      ['pine',-91,-41,1],['pine',-52,-79,4],['pine',13,-75,2],['fir',45,-58,2],
      ['fence',-69,-54],['fence',-21,-67],['fence',29,-65],['pine',91,-27,2],
      ['truck',105,-25],['tent',-52,-13],['crate',-85,-8],['bush',-88,4],['berry',-57,21],
      ['log',-84,25],['bush',-27,39],['flower',-22,14],['flower',-77,10],
      ['bush',79,-10,2],['flower',61,-13,1],['rock',91,26,3],['rock',62,12,1],
      ['log',32,31],['stump',66,32,1],['flower',24,-24],['herb',-42,31],
      ['birch',-114,25],['pine',-90,95,2],['fir',-63,109,3],['pine',98,85,2],['fir',74,105,1]
    ])put(...o);
    things.sort((a,b)=>a.y-b.y);
    for(const o of things) {
      const tree=trees.includes(o.k),big=['tent','truck','fence'].includes(o.k);
      if(tree){
        g.save();g.transform(1,-.03,-.52,-.4,o.x,o.y);g.globalAlpha=.43;
        Trees.draw(g,o.k,0,0,o.v);g.restore();
      }
      oval(g,'#0e232563',o.x+4,o.y,big?38:13,big?7:4);
    }
    for(const o of things) {
      if(trees.includes(o.k))Trees.draw(g,o.k,o.x,o.y,o.v);
      else if(['tent','truck','crate','fence'].includes(o.k))Camp.draw(g,o.k,o.x,o.y);
      else g.drawImage(Ground.obj(o),o.x-31,o.y-39);
    }
    box(g,'#10173d75',0,0,w,h);
    const light=g.createLinearGradient(0,0,0,y+25);
    light.addColorStop(0,'#ffb5453d');light.addColorStop(1,'#ffbd5200');
    g.globalCompositeOperation='screen';
    for(let i=0;i<6;i++) {
      let dx=x-126+random()*100;
      poly(g,light,dx,0,dx+6+random()*9,0,dx+y*.74+28,y,dx+y*.74-10,y);
    }
    halo(g,x-76,y-108,122,'#ffb14d',.25);
    halo(g,x-57,y-37,48,'#ff8b21',.44);
    halo(g,x+32,y-1,105,'#ffab40',.21);
    g.globalCompositeOperation='source-over';
    oval(g,'#20132380',x-6,y,16,4);oval(g,'#140c18a8',x,y-1,8,3);
    scenery={g:a.getContext('2d'),bg,w,h,x,y};
    scenery.g.imageSmoothingEnabled=false;
  }
  function illustrate(now) {
    if(!root||!scenery)return;
    const {g,bg,w,h,x,y}=scenery;
    const t=now/1000;
    g.drawImage(bg,0,0);
    Actors.draw(g,'hero',x,y,'down',false,t,0,0,s.bag,look);
    const fx=x+34,fy=y+6;
    Camp.draw(g,'fire',fx,fy,t,true);
    g.globalCompositeOperation='screen';
    halo(g,fx,fy-12,49+Math.sin(t*7)*4,'#ff852a',.67);
    halo(g,fx,fy-15,23,'#ffae22',.52);
    for(let i=0;i<14;i++){
      const q=(i*.267+t*(.57+i%4*.06))%1;
      const bx=fx+Math.sin(i*12+q*7)*6+q*q*8,by=fy-15-q*42;
      g.globalAlpha=1-q;box(g,i%2?'#ffef9d':'#ff922f',bx,by,1,i%3?1:2);
    }
    for(let i=0;i<31;i++){
      const bx=x-105+((i*47+t*2)%210),by=y+(i*79)%155-100+Math.cos(i+t*.75)*6;
      const q=Math.max(0,Math.sin(i+t*(.6+i%3*.4)));
      if(q<.12)continue;
      g.globalAlpha=q;
      halo(g,bx,by,5,'#ffb83c',.66);
      box(g,'#ffe683',bx,by);
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  function tick(now) {
    if(!root)return;
    if(now-lastFrame>=40){illustrate(now);lastFrame=now}
    raf=requestAnimationFrame(tick);
  }
  function repaint() {
    const avatar = document.getElementById('portrait');
    if (!avatar) return;
    const c=avatar.getContext('2d');
    c.clearRect(0,0,avatar.width,avatar.height);
    Actors.portrait(c,0,0,avatar.width);
  }
  function keep(oldState) {
    if (normal(oldState?.profile?.name)) s.profile = {...oldState.profile};
    repaint();
  }
  function choose(id) {
    look=id;
    for (const card of root.querySelectorAll('[data-look]')) {
      card.setAttribute('aria-pressed',String(card.dataset.look===look));
    }
    if(!typed)field.value=suggestions[look][0];
    check();
    if(scenery)illustrate(performance.now());
  }
  function check() {
    root.querySelector('#idSubmit').disabled=!normal(field.value);
  }
  let layoutFrame=0,layoutSignature='';
  function layout() {
    if(!root)return;
    const w=innerWidth,h=innerHeight;
    const wide=w>=530&&w/h>1.06;
    root.classList.toggle('wide',wide);
    // Le clavier peut réduire le viewport visuel sans modifier la taille de l'écran.
    const vh=window.visualViewport?.height || h;
    const key=document.activeElement===field && (vh<h-105 || h<295);
    root.classList.toggle('typing',key);
    root.style.setProperty('--visH',Math.round(vh)+'px');
    root.style.setProperty('--visY',Math.round(window.visualViewport?.offsetTop||0)+'px');
    const f=root.querySelector('form').getBoundingClientRect();
    const signature=[w,h,wide,Math.round(f.top),Math.round(f.width),Math.round(f.height)].join(',');
    if(signature===layoutSignature||key)return;
    layoutSignature=signature;
    setScene();
    illustrate(performance.now());
  }
  function requestLayout() {
    if(!root||layoutFrame)return;
    layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;layout()});
  }
  function finish(ok) {
    if(!root)return;
    if(ok){
      const label=normal(field.value);
      if(!label){field.focus();return}
      s.profile={name:label,look};
      save();repaint();
    }else if(!editing)return;
    field.blur();
    root.remove();root=null;field=null;scenery=null;
    cancelAnimationFrame(raf);cancelAnimationFrame(layoutFrame);layoutFrame=0;layoutSignature='';
    window.removeEventListener('resize',requestLayout);
    window.visualViewport?.removeEventListener('resize',requestLayout);
    window.visualViewport?.removeEventListener('scroll',requestLayout);
    document.getElementById('hud').removeAttribute('inert');
    document.getElementById('overlay').removeAttribute('inert');
    resetInput();Sound.pause(false);
    if(editing)openMenu('stats');
    else if(s.hp<=0)openMenu('death');
    else{
      menu='';playing=true;
      document.getElementById('overlay').hidden=true;
      draw(0);hud();
    }
    Sound.play(ok?'quest':'close');
  }
  function show(edit) {
    if(root)return;
    editing=edit;typed=!!normal(s.profile?.name);
    look=s.profile?.look==='boy'?'boy':'girl';
    menu='identity';resetInput();
    const returning=s.quest>0||s.crafted>0||s.kills>0||Object.keys(s.found||{}).length>0;
    const card=(id,title)=>'<button type="button" class="idCard" data-look="'+id+'"><canvas width="68" height="48" aria-hidden="true"></canvas><span>'+title+'</span><i aria-hidden="true"></i></button>';
    root=document.createElement('section');root.id='identity';
    root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','idTitle');
    root.innerHTML='<canvas id="idScene" aria-hidden="true"></canvas>'+
      '<h1 aria-label="Les Veilleurs"><canvas width="168" height="44" aria-hidden="true"></canvas></h1>'+
      '<form autocomplete="off">'+
        '<h2 id="idTitle">'+(edit?'Ton personnage':'Choisis ton personnage')+'</h2>'+
        '<div class="idPair">'+card('girl','Fille')+card('boy','Garçon')+'</div>'+
        '<label for="idName">Nom du personnage</label>'+
        '<div class="idNameRow"><input type="text" name="nom" maxlength="16" id="idName" autocapitalize="words" autocorrect="off" autocomplete="off" spellcheck="false" placeholder="Ton nom" enterkeyhint="done" required>'+
        '<button type="button" id="idDice" title="Proposer un autre nom" aria-label="Proposer un autre nom"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 7.5h.2M7.5 16.5h.2M12 12h.2M16.5 7.5h.2M16.5 16.5h.2" stroke-linecap="round" stroke-width="3"/></svg></button></div>'+
        '<div class="idButtons">'+(edit?'<button type="button" id="idCancel">Annuler</button>':'')+'<button type="submit" id="idSubmit">'+(edit?'Enregistrer':returning?'Reprendre l’aventure':'Commencer l’aventure')+'</button></div>'+
      '</form>';
    document.body.appendChild(root);
    for(const id of ['hud','overlay'])document.getElementById(id).setAttribute('inert','');
    field=root.querySelector('#idName');
    field.value=normal(s.profile?.name);
    field.addEventListener('input',()=>{typed=!!normal(field.value);check()});
    field.addEventListener('focus',()=>{field.select();requestLayout()});
    field.addEventListener('blur',requestLayout);
    root.querySelector('#idDice').onclick=()=>{
      const next=suggestions[look].filter(n=>n!==field.value);
      field.value=next[Math.floor(Math.random()*next.length)];typed=false;check();
      Sound.play('tap');
    };
    root.addEventListener('pointerdown',()=>Sound.unlock(),{passive:true});
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();if(edit)finish(false);else field.blur()}
      e.stopPropagation();
    });
    root.querySelector('form').onsubmit=e=>{e.preventDefault();Sound.unlock();finish(true)};
    if(edit)root.querySelector('#idCancel').onclick=()=>finish(false);
    logo(root.querySelector('h1 canvas'));
    for (const b of root.querySelectorAll('[data-look]')) {
      portraitCard(b.querySelector('canvas'),b.dataset.look);
      b.onclick=()=>{choose(b.dataset.look);Sound.play('tap')};
    }
    choose(look);
    window.addEventListener('resize',requestLayout);
    window.visualViewport?.addEventListener('resize',requestLayout);
    window.visualViewport?.addEventListener('scroll',requestLayout);
    document.fonts?.ready.then(requestLayout);
    layout();lastFrame=performance.now();raf=requestAnimationFrame(tick);
  }
  window.Identity={
    start(){if(!normal(s.profile?.name)||!['girl','boy'].includes(s.profile?.look))show(false);else repaint()},
    edit(){show(true)},active:()=>!!root,keep,name
  };
})();
