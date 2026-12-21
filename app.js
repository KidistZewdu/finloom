(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {surface,paint,gradient,oval,twinkle,bubble,glow,fish,seed,urchin,tones}=Art;
  const ctx=$('view').getContext('2d',{alpha:false}), box=$('box'), fx=window.audioFx;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow=matchMedia('(pointer:coarse)');
  const record=$('record'), score=$('score'), hearts=$('hearts'), timer=$('timer');
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const fresh=()=>({time:0,displacement:0,gap:30,pending:0,hearts:3,hurt:false,started:false});
  let w,ratio,fishScale,sea,prev,scene='Title',mode='home',game=fresh();
  let trail=[],floating=[],garden=[],caught=[],particles=[],pointer,space=false;
  let recordImage,plantLayer,plantCount=0,finishedAt=0;
  function get(key){try{return localStorage.getItem('finloom.'+key)}catch{return null}}
  function save(key,value){try{localStorage.setItem('finloom.'+key,value)}catch{}}
  let best=Number(get('record'))||0, muted=get('mute')==='true';
  record.textContent=best.toLocaleString('en');
  try{
    const entry=JSON.parse(get('reef'));
    if(entry&&Number.isFinite(entry.points)&&Array.isArray(entry.plants)&&entry.plants.length<=50&&entry.plants.every(k=>[1,2,3].includes(k)))recordImage=entry;
  }catch{}
  function resize(){
    const cv=$('view'),r=cv.getBoundingClientRect(),px=Math.min(2,devicePixelRatio||1);
    if(!r.width||!r.height)return;
    w=clamp(600*r.width/r.height,300,1600);
    ratio=clamp(px*r.height/600,1.2,3);
    cv.width=Math.round(w*ratio);cv.height=Math.round(600*ratio);
    ctx.setTransform(cv.width/w,0,0,cv.height/600,0,0);
    fishScale=clamp(w/720,.63,1);
    sea=Ocean.create(w,ratio);
    plantLayer=surface(cv.width,cv.height);
    plantLayer.setTransform(cv.width/w,0,0,cv.height/600,0,0);
    plantCount=0;trail=[];
  }
  // Each letter has a separate baseline to follow the arc of the current.
  function logo(c,x,y,width) {
    const letters='FINLOOM';
    c.save();c.font='134px Lilita';c.lineJoin='round';c.textAlign='center';c.textBaseline='alphabetic';
    const spans=Array.from(letters,s=>c.measureText(s).width);
    const total=spans.reduce((a,b)=>a+b)+12;
    const k=width/(total+28);
    c.translate(x,y);c.scale(k,k);
    let left=-total/2;
    const glyphs=spans.map((a,i)=>{
      const z=left+a/2;left+=a+2;
      return {letter:letters[i],x:z,y:43+21*(z*2/total)**2,angle:z*.00055};
    });
    const face=gradient(c,0,-100,0,4,['#fffef4','#fff6c5','#ffd255']);
    for(const [offset,edge,color] of [[13,23,'#052c59'],[10,15,'#03678b'],[5,14,'#03aaae'],[0,13,'#073455'],[0,1,'#fffbdb']]){
      for(const g of glyphs){
        c.save();c.translate(g.x,g.y+offset);c.rotate(g.angle);
        c.fillStyle=offset===0&&edge===1?face:color;
        c.strokeStyle=color;c.lineWidth=edge;
        c.strokeText(g.letter,0,0);c.fillText(g.letter,0,0);c.restore();
      }
    }
    twinkle(c,-total*.41,-31,14,'#fff');twinkle(c,total*.32,-35,12,'#fff');
    c.restore();
  }
  function title(time){
    const t=reduced?0:time, k=Math.min(1,w/520);
    sea.draw(ctx,t);
    const width=Math.min(544,w*.81);
    logo(ctx,w/2,w<450?128:116,width);
    ctx.save();ctx.translate(w/2,w<450?274:282);ctx.scale(Math.max(k,.74),Math.max(k,.74));
    const sway=Math.sin(t*2)*6;
    // The tails cross twice to show the loop players make during a dive.
    function thread(p,color){
      ctx.save();ctx.shadowBlur=12*ratio;ctx.shadowColor=color;
      paint(ctx,p,null,color+'76',10);
      paint(ctx,p,null,color,4.3);paint(ctx,p,null,'#fffeda',1.45);ctx.restore();
    }
    const drift=Math.cos(t*1.25)*7;
    thread('M-139 12 C-84 -81 65 -68 117 20 Q152 77 93 65','#ffb34b');
    thread('M139 -12 C84 81 -65 68 -117 -20 Q-152 -77 -93 -65','#4afbeb');
    for(const [x,y,r] of [[-146,-17,6],[129,54,4],[152,33,6],[154,-28,3],[-59,-82,5],[-155,19,4],[-120,-58,3],[140,-64,7],[-116,65,6]])bubble(ctx,x,y+Math.sin(x+t*2)*4,r,.87);
    seed(ctx,0,4+Math.sin(t*2.3)*3,29,1,t);
    for(const [x,y,s] of [[-49,4,8],[33,-26,7],[49,-4,6],[-22,27,6],[76,-39,5],[-82,44,6]])twinkle(ctx,x,y,s+2*Math.sin(t*3+x));
    fish(ctx,88+drift,-28+sway,111,false,t,-.16,true);
    fish(ctx,-88-drift,28-sway,111,true,t+.5,-.16);
    ctx.restore();
  }
  function resetInput(){pointer=undefined;space=false}
  function held(){return pointer!==undefined||space}
  function start(){
    box.close();resetInput();fx.unlock();fx.play('start');
    scene='Play';mode='ready';game=fresh();
    trail=[];garden=[];caught=[];particles=[];floating=[];
    plantCount=0;plantLayer.clearRect(0,0,w,600);
    score.textContent='0';timer.textContent='60';updateHearts(3);
    screen(false);
    cue(narrow.matches?'Hold the screen to spread the fish':'Hold Space or click and hold to spread');
    document.activeElement?.blur();
  }
  function screen(home){
    $('home').hidden=$('best').hidden=!home;
    $('gameStats').hidden=$('pause').hidden=home;
    $('reef').hidden=!recordImage;
    if(home)cue('');
  }
  function home(){
    box.close();resetInput();mode='home';scene='Title';screen(true);fx.play('select');
  }
  function cue(text){
    const el=$('cue');
    if(el.textContent!==text)el.textContent=text;
    el.hidden=!text;
  }
  function updateHearts(count){
    hearts.setAttribute('aria-label',count+' hearts');
    hearts.innerHTML=[0,1,2].map(n=>'<svg viewBox="0 0 24 22" class="'+(n>=count?'empty':'')+'" aria-hidden="true"><path d="M12 20C-12 5 6 -4 12 5C18 -4 36 5 12 20Z"/></svg>').join('');
  }
  function scatter(x,y,color,count=9){
    if(reduced)return;
    for(let i=0;i<count;i++){
      const direction=Math.random()*Math.PI*2,speed=30+Math.random()*108;
      particles.push({x,y,dx:speed*Math.cos(direction),dy:speed*Math.sin(direction),color,t:game.time});
    }
  }
  function event(kind,id,color,x,y){
    if(kind==='catch'){
      caught.push({x,y,color,scroll:game.displacement});
      scatter(x,y,tones[color]);fx.play('catch');
    }else if(kind==='bloom'){
      const n=garden.length;
      garden.push({color,x:Math.max(26,x),y,t:game.time,duration:reduced?0:.52+(n%3)*.045});
    }else if(kind==='seal'){
      caught=[];fx.play('seal');
      scatter(x,y,'#fff4a3',14);
      floating.push({text:'+'+color,t:game.time,x,y});
    }else if(kind==='hit'){
      caught=[];trail=[];fx.play('hit');scatter(x,y,'#ff698c',18);
      floating.push({text:'−1 ♥',t:game.time,x,y:300});
    }
  }
  function grow() {
    // The garden only changes on a successful weave. Cache finished plants.
    for(let i=plantCount;i<garden.length;i++){
      const plant=garden[i],time=game.time-plant.t;
      const dst=Ocean.location(w,i);
      if(time>=plant.duration){
        if(plantCount===i){
          Ocean.plant(plantLayer,w,i,plant.color);
          plantCount++;
          scatter(dst.x,dst.y-dst.height*.5,tones[plant.color],5);
        }
      }else {
        const u=time/plant.duration;
        const xx=plant.x+(dst.x-plant.x)*(1-(1-u)**2),yy=plant.y+(dst.y-plant.y)*u;
        glow(ctx,xx,yy,20,tones[plant.color],.8);
        oval(ctx,xx,yy,5,5,'#fffae1');
      }
    }
    ctx.drawImage(plantLayer.canvas,0,0,w,600);
  }
  function drawThread(x,gap) {
    const offset=game.displacement;
    if(!trail.length||offset>trail.at(-1).d+1)trail.push({d:offset,gap});
    while(trail.length&&offset-trail[0].d>x+20)trail.shift();
    const segment=(node,sign)=>{
      const a=offset-node.d;
      const spread=(node.gap-30)*183/153;
      const taper=Math.max(0,1-a/(56*fishScale));
      const yy=spread+(node.gap-spread)*taper+Math.sin(a/12)*3*(1-taper);
      return [x-a,300+sign*yy];
    };
    const top=trail.map(p=>segment(p,-1)), bottom=trail.map(p=>segment(p,1));
    if(top.length>1){
      const loop=new Path2D();
      for(const point of top)loop.lineTo(...point);
      for(let i=bottom.length-1;i>=0;i--)loop.lineTo(...bottom[i]);
      paint(ctx,loop,'#7ffbdf2b');
    }
    for(const [points,tint] of [[top,'#ffb84d'],[bottom,'#69fff6']]){
      const p=new Path2D();
      for(const v of points)p.lineTo(...v);
      paint(ctx,p,null,tint+'56',10*fishScale);
      paint(ctx,p,null,tint,4.5*fishScale);
      paint(ctx,p,null,'#fffcd9',1.3*fishScale);
    }
    if(gap>31){
      ctx.save();ctx.setLineDash([2,7]);
      const p=new Path2D();p.moveTo(x,300-gap+16);p.lineTo(x,300+gap-16);
      paint(ctx,p,null,'#defffab0',2.1);ctx.restore();
    }
    for(const p of caught)seed(ctx,p.x+p.scroll-offset,p.y,13*fishScale,p.color,game.time);
  }
  function seaView(time,duration,points,banked,lives,pending,scroll,gap,hurt){
    if(game.hearts!==lives)updateHearts(lives);
    game={...game,time,displacement:scroll,hearts:lives,pending,gap,hurt};
    sea.draw(ctx,time,true,scroll);
    grow();
    if(score.textContent!==String(points))score.textContent=points;
    const seconds=Math.ceil(duration-time);
    if(timer.textContent!==String(seconds))timer.textContent=seconds;
    if(mode==='swim'){
      if(hurt)cue('Keep together to dodge urchins');
      else if(pending>0)cue(pending+(pending===1?' seed':' seeds')+(held()?' · Release to plant':' · Closing loop'));
      else if(time<2.2)cue(held()?'Catch seeds between your fish':'Hold to catch seeds');
      else if(time<3.65)cue(held()?'Release to dodge the urchin':'Let the urchin pass');
      else if(time<6.5&&!held())cue('Hold to weave again');
      else cue('');
    }
  }
  function item(id,kind,x,y){
    if(kind)seed(ctx,x,y,18*fishScale,kind,game.time+id);
    else urchin(ctx,x,y,24*fishScale,game.time+id);
  }
  function swimmers(x,gap,open){
    const t=game.time;
    drawThread(x,gap);
    ctx.save();
    if(game.hurt)ctx.globalAlpha=.5;
    const turn=Math.sin((gap-30)/153*Math.PI)*(open?-.33:.33);
    fish(ctx,x,300-gap,74*fishScale,false,t,turn);
    fish(ctx,x,300+gap,74*fishScale,true,t+.5,-turn);
    ctx.restore();
    if(game.pending){
      oval(ctx,x,300,14,14,'#073455','#a6f9f3',2);
      ctx.fillStyle='#fff5bf';ctx.font='19px Lilita';ctx.textAlign='center';ctx.fillText(game.pending,x,306);
    }
    particles=particles.filter(p=>t-p.t<.58);
    floating=floating.filter(p=>t-p.t<.96);
    for(const p of particles){
      const dt=t-p.t;
      twinkle(ctx,p.x+p.dx*dt,p.y+p.dy*dt,6*(1-dt/.58),p.color);
    }
    for(const p of floating){
      const d=t-p.t;
      ctx.save();ctx.globalAlpha=Math.min(1,3*(1-d));
      const y=p.y-(reduced?0:d*36);
      ctx.textAlign='center';ctx.font=Math.max(19,27*fishScale)+'px Lilita';
      ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#072347';ctx.fillStyle='#ffeda5';
      ctx.strokeText(p.text,p.x,y);ctx.fillText(p.text,p.x,y);ctx.restore();
    }
  }

  function postcard(data){
    const c=$('postcard').getContext('2d');
    const water=Ocean.create(1130,1.2);
    c.save();c.scale(1280/1130,680/600);water.draw(c,1,false);
    Ocean.postcardReef(c,data.plants);
    fish(c,377,282,148,false,1.8,-.16,false);
    fish(c,753,282,148,true,1.8,.16,true);seed(c,565,282,31,2,0);
    c.textAlign='center';c.font='76px Lilita';c.strokeStyle='#082a55';c.lineWidth=9;c.lineJoin='round';c.fillStyle='#fff1aa';
    const title='My Finloom reef';
    c.strokeText(title,565,116);c.fillText(title,565,116);
    c.fillStyle='white';c.font='900 35px Nunito';
    const caption=data.plants.length+(data.plants.length===1?' coral bloom':' coral blooms')+'   •   '+data.points.toLocaleString('en')+' points';
    c.lineWidth=6;c.strokeText(caption,565,173);c.fillText(caption,565,173);
    c.restore();
    $('download').href=c.canvas.toDataURL('image/png');
  }
  function modal(next,heading){
    mode=next;resetInput();cue('');
    const guide=next==='help', result=next==='result'||next==='gallery';
    $('heading').textContent=heading;
    $('guide').hidden=!guide;$('results').hidden=!result;
    $('action').textContent=next==='pause'?'Resume':next==='result'?'Play again':'Play';
    $('back').hidden=guide||next==='gallery';
    box.showModal();
    $('action').focus({preventScroll:true});
  }
  function done(complete,points,count){
    finishedAt=performance.now();
    const high=points>best;
    if(high){
      best=points;save('record',String(best));record.textContent=best.toLocaleString('en');
    }
    const data={points,plants:garden.map(p=>p.color)};
    if(!recordImage||points>=recordImage.points){
      recordImage=data;save('reef',JSON.stringify(data));
    }
    fx.play(complete?'finish':'lose');
    postcard(data);
    $('summary').textContent=high?'New best! '+count+' of 50 seeds planted.':count+' of 50 seeds planted · Best '+best.toLocaleString('en');
    modal('result',complete?'Tide complete':'Out of hearts');
  }
  function pause(){
    if(!['ready','swim'].includes(mode))return;
    game.started=mode==='swim';
    fx.play('pause');modal('pause','Paused');
  }
  function resume(){
    box.close();mode=game.started?'swim':'ready';
    if(!game.started)cue('Hold to spread the fish');
    prev=performance.now();fx.play('select');$('pause').blur();
  }
  function leave(){if(mode==='pause')resume();else home()}
  function begin(){
    if(mode==='ready')mode='swim';
    if(mode==='swim'){fx.unlock();fx.play('open')}
  }
  function mute(value){
    muted=value;fx.setMuted(value);
    $('sound').classList.toggle('muted',value);
    $('sound').title=value?'Enable sound (M)':'Mute sound (M)';
    $('sound').setAttribute('aria-label',value?'Enable sound':'Mute sound');
  }
  function toggle(){
    mute(!muted);save('mute',String(muted));
    if(!muted){fx.unlock();fx.play('select')}
  }
  async function fullscreen(){
    if(!document.fullscreenEnabled)return;
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await $('ocean').requestFullscreen();
    }catch{$('full').hidden=true}
  }
  $('view').addEventListener('pointerdown',e=>{
    if(pointer!==undefined||e.button!==0||!['ready','swim'].includes(mode))return;
    pointer=e.pointerId;$('view').setPointerCapture(pointer);begin();
  });
  function up(e){if(e.pointerId===pointer)pointer=undefined}
  for(const name of ['pointerup','lostpointercapture','pointercancel'])$('view').addEventListener(name,up);
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    if(e.code==='KeyM'){toggle();return}
    if(e.code==='KeyP'){if(mode==='pause')resume();else pause();return}
    if(box.open)return;
    if(e.code==='KeyF')fullscreen();
    if(e.code==='Escape'){e.preventDefault();pause()}
    if(e.code==='Space'&&mode!=='home'){
      e.preventDefault();space=true;begin();
    }else if(mode==='home'&&['Enter','Space'].includes(e.code)&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault();start();
    }
  });
  window.addEventListener('keyup',e=>{if(e.code==='Space')space=false});
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('resize',resize);
  document.addEventListener('fullscreenchange',()=>{
    $('full').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');
  });
  $('full').hidden=!document.fullscreenEnabled;
  $('pause').onclick=pause;$('full').onclick=fullscreen;$('sound').onclick=toggle;
  $('play').onclick=start;$('back').onclick=home;$('close').onclick=leave;
  $('action').onclick=()=>{
    if(mode==='pause')resume();
    else if(mode!=='result'||performance.now()-finishedAt>300)start();
  };
  $('help').onclick=()=>{fx.unlock();fx.play('select');modal('help','How to play')};
  $('reef').onclick=()=>{
    if(!recordImage)return;
    fx.unlock();fx.play('select');postcard(recordImage);
    $('summary').textContent='Your best reef · '+recordImage.points.toLocaleString('en')+' points';
    modal('gallery','My reef');
  };
  box.addEventListener('cancel',e=>{e.preventDefault();leave()});

  const lesson=$('lesson').getContext('2d');
  fish(lesson,107,37,108,false,0,-.2);fish(lesson,107,119,108,true,.4,.2);
  const buds=$('bud').getContext('2d');
  seed(buds,78,65,40,1,.4);seed(buds,155,97,39,2,.8);
  urchin($('spike').getContext('2d'),120,78,55,.4);
  const icon=surface(96,96);fish(icon,57,47,92,false,.2,-.18);
  document.querySelector('link[rel=icon]').href=icon.canvas.toDataURL();
  window.finloom={title,sea:seaView,item,fish:swimmers,fx:event,done};
  const draw=fengari.load(astraSource,'@finloom')();
  function tick(now){
    const dt=prev?clamp((now-prev)/1000,0,.09):0;prev=now;
    const move=mode==='swim'||mode==='home';
    draw(scene,move?dt:0,w,held());
    scene=undefined;
    requestAnimationFrame(tick);
  }
  mute(muted);resize();screen(true);requestAnimationFrame(tick);
})();
