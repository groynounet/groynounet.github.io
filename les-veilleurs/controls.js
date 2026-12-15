'use strict';
let stickId=null,held={},tapPos=null,pressAt=null;
function unlock(){
 Sound.unlock();
 if(s.hp<=0&&!menu)openMenu('death');
 if(!menu)playing=true
}
function resetInput(){
 handHeld=attackHeld=false;stickId=null;tapPos=null;pressAt=null;moveTo=null;moveX=moveY=0;walk=false;held={};
 $('thumb').style.transform='none';keys.clear();for(let n of document.querySelectorAll('.down'))n.classList.remove('down')
}
function stick(e){
 let box=$('base').getBoundingClientRect(),x=e.clientX-box.x-box.width*.5,y=e.clientY-box.y-box.height*.5,r=Math.max(hyp(x,y),box.width*.24);
 moveX=x/r;moveY=y/r;if(Math.abs(moveX)<.12)moveX=0;if(Math.abs(moveY)<.12)moveY=0;
 $('thumb').style.transform='translate('+moveX*box.width*.256+'px,'+moveY*box.width*.256+'px)'
}
function screenTap(x,y){
 let a={x:cx+x*vw/sw,y:cy+y*vh/sh,ttl:3.1},o=view.filter(o=>usable(o)&&Math.abs(o.x-a.x)<Math.max(14,o.r+4)&&a.y-o.y<10&&a.y-o.y>-Math.min(o.h+6,53)).sort((i,j)=>dist(i,a)-dist(j,a))[0];
 if(o){if(clearance(o)<61)return interact(o);Object.assign(a,{x:o.x,y:o.y,obj:o})}
 let enemy=s.foes.find(v=>v.hp>0&&hyp(v.x-a.x,v.y-14-a.y)<19&&dist(s,v)<Gear.stats().range+10);if(enemy)return strike();
 moveTo=a
}
window.addEventListener('pointerdown',e=>{
 if(Identity.active())return;
 unlock();if(menu||e.button>0)return;
 let btn=e.target.closest('button');
 if(btn){
 if(!btn.classList.contains('action'))return;
 btn.setPointerCapture(e.pointerId);btn.classList.add('down');held[e.pointerId]=btn.id;
 if(btn.id==='strike'){attackHeld=true;strike()}
 if(btn.id==='gather'){interact();handHeld=!menu}
 if(btn.id==='evade')dashNow();return
 }
 if(e.target.closest('#stick')&&stickId===null){stickId=e.pointerId;$('stick').setPointerCapture(e.pointerId);stick(e);return}
 if(e.target===cvs&&tapPos===null){tapPos={x:e.clientX,y:e.clientY,id:e.pointerId};pressAt=t}
});
window.addEventListener('pointermove',e=>{
 if(menu)return;
 if(e.pointerId===stickId)stick(e);
 else if(tapPos&&tapPos.id===e.pointerId&&hyp(e.clientX-tapPos.x,e.clientY-tapPos.y)>12&&stickId===null){
 let x=e.clientX-tapPos.x,y=e.clientY-tapPos.y,r=Math.max(hyp(x,y),34);
 moveX=x/r;moveY=y/r;$('thumb').style.transform='translate('+moveX*32+'%,'+moveY*32+'%)';tapPos.drag=true
 }
});
function pointerup(e){
 if(tapPos?.id===e.pointerId){
 if(!menu&&!tapPos.drag&&e.type==='pointerup')screenTap(e.clientX,e.clientY);
 if(stickId===null){moveX=moveY=0;$('thumb').style.transform='none'}
 tapPos=null
 }
 if(e.pointerId===stickId){moveX=moveY=0;$('thumb').style.transform='none';stickId=null}
 let id=held[e.pointerId];if(!id)return;
 $(id).classList.remove('down');if(id==='strike')attackHeld=false;if(id==='gather')handHeld=false;delete held[e.pointerId]
}
window.addEventListener('pointerup',pointerup);window.addEventListener('pointercancel',pointerup);
window.addEventListener('keydown',e=>{
 if(Identity.active()||e.ctrlKey||e.altKey||e.metaKey)return;
 unlock();if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){back();return}
 let short={KeyI:'bag',KeyM:'map',KeyC:'craft',KeyJ:'journal',KeyB:'build',KeyG:'gear',KeyV:'workshop'}[e.code];
 if(short){if(menu===short)return closeMenu();if(!menu)return action(short)}
 if(menu)return;
 if(e.code==='KeyR'){Gear.cycle();return}
 if(e.code==='Space'){e.preventDefault();strike()}
 if(e.code==='KeyE')interact();
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')dashNow();
 if(e.code.startsWith('Digit')&&+e.key>0&&+e.key<=4)action('quick-'+['','axe','berry','water','bandage'][+e.key]);
 if(!menu)keys.add(e.code)
});
window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('click',e=>{let b=e.target.closest('[data-do]');if(b&&!b.disabled){Sound.play('tap');action(b.dataset.do)}else if(e.target===$('overlay'))closeMenu()});
document.addEventListener('contextmenu',e=>e.preventDefault());
function suspend(){
 if(!menu&&playing)openMenu('pause');resetInput();save();Sound.pause(true)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else Sound.pause(false)});
window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',()=>{Sound.pause(false);resize()});
window.addEventListener('blur',resetInput);
window.addEventListener('veille:pause',suspend);window.addEventListener('veille:back',back);
function back(){if(menu)closeMenu();else openMenu('pause')}
let lastTime=0,nextHud=0;
function frame(now){
 if(sw!==innerWidth||sh!==innerHeight)resize();
 let dt=Math.min(.05,(now-lastTime)/1000||.016);lastTime=now;
 if(Identity.active()){requestAnimationFrame(frame);return}
 if(!menu)t+=dt;
 update(dt);notifyFrame(dt);
 if(!menu||aa!==vw+vh){draw(dt);aa=vw+vh}
 if(now>=nextHud){hud();nextHud=now+90}
 requestAnimationFrame(frame)
}
Sound.set(prefs.music,prefs.sfx);
nearby=land.list.concat(parts()).filter(o=>dist(o,s)<280&&(!o.built||s[o.k]));target=nearbyTarget();
initHUD();resize();draw(0);hud();Identity.start();if(!Identity.active()&&s.hp<=0)openMenu('death');requestAnimationFrame(frame);
if(!window.portable&&location.protocol.startsWith('http')&&location.hostname!=='appassets.androidplatform.net'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})

window.addEventListener('veille:resume',()=>Sound.pause(false));
