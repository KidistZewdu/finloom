const Ocean=(()=>{
  const {random,surface,paint,oval,gradient,glow,twinkle,bubble,TAU}=Art;
  // Branching coral, a waving fan and a cluster of tube sponges.
  function coral(c,x,y,size,type,seed,silhouette){
    const rnd=random(seed);
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    const palettes=[
      [],['#b94339','#fd8850','#ffdb76'],['#97265d','#ff5977','#ff9ca5'],
      ['#044873','#10adad','#72f5c3'],['#352269','#8754bc','#e47acc']
    ];
    const [dark,main,tip]=palettes[type];
    if(type===1||type===4){
      for(const [ox,a,height] of [[-16,-.34,58],[14,.34,68],[-4,-.08,92],[7,.09,56],[-14,-.34,36],[17,.48,32]]) {
        c.save();c.translate(ox,2);c.rotate(a);c.scale(1,height/90);
        const path='M-10 4 Q-8 -45 -15 -87 L15 -87 Q10 -45 10 4Z';
        paint(c,path,silhouette||gradient(c,-14,0,14,0,[dark,main,main,dark]));
        oval(c,0,-87,15,7,silhouette||tip);
        if(!silhouette){
          oval(c,0,-87,11,4.5,dark);oval(c,1,-85,8,2,'#491448b3');
          for(let i=0;i<7;i++)oval(c,rnd()*16-8,-78+rnd()*58,rnd()*1.8+.9,2,tip+'a8');
        }
        c.restore();
      }
    }else if(type===2) {
      const branches=[];
      function sprout(x,y,len,a,n,width){
        const endX=x+Math.sin(a)*len,endY=y-Math.cos(a)*len;
        const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(x+Math.sin(a+.26)*len*.55,y-Math.cos(a)*len*.45,endX,endY);
        branches.push([p,width]);
        if(n<1)return;
        sprout(endX,endY,len*(.72+rnd()*.18),a*.59+(rnd()-.5)*.56,n-1,width*.75);
        sprout(endX,endY,len*(.56+rnd()*.25),a*.42+(rnd()>.5?.87:-.91),n-1,width*.73);
      }
      for(const direction of [-1.2,-.54,.15,.76,1.24])sprout(0,0,24+rnd()*12,direction,4,14);
      for(const [p,w] of branches)paint(c,p,null,silhouette||dark,w+3);
      if(!silhouette){
        const g=gradient(c,0,-105,0,0,[tip,main,dark]);
        for(const [p,w] of branches)paint(c,p,null,g,w);
      }
    }else{
      for(let i=0;i<10;i++){
        c.save();c.rotate((i%2?-1:1)*(1-i/10)*.91);
        c.scale(.68+rnd()*.62,.6+rnd()*.56);
        const leaf='M0 4 C-30 -33 1 -44 -6 -91 C23 -71 0 -38 5 -15 Q4 -5 0 4Z';
        paint(c,leaf,silhouette||gradient(c,0,-98,0,0,[tip,main,dark]));
        if(!silhouette)paint(c,'M0 0 C-6 -30 7 -33 -5 -80',null,'#8affde52',2.2);
        c.restore();
      }
    }
    c.restore();
  }
  function rock(c,x,y,w,h,a,b,rnd){
    c.save();c.translate(x,y);c.scale(w,h);
    const d='M-1 0 Q-1 -.58 -.63 -.72 Q-.52 -1 .1 -1 Q.68 -.98 .72 -.68 Q1 -.43 1 0 L1 .5 L-1 .5Z';
    paint(c,d,gradient(c,0,-1,0,0,[a,b]));
    paint(c,'M-.87 -.38 Q-.5 -.84 -.2 -.8 Q.15 -1 .57 -.79 Q-.18 -1.2 -.53 -.86Z',a);
    for(let n=0;n<9;n++){const rx=rnd()-.5;oval(c,rx*1.3,-.28-rnd()*.4,.02+rnd()*.06,.03+rnd()*.06,b+'66')}
    c.restore();
  }
  function panorama(w,density,action) {
    const c=surface(w*density,600*density),rnd=random(2119);
    c.scale(c.canvas.width/w,c.canvas.height/600);
    c.fillStyle=gradient(c,0,0,0,600,['#31dacd','#0bb9c9','#088fba','#0866a4','#124683','#152660','#101542']);
    c.fillRect(0,0,w,600);
    glow(c,w*.46,-45,Math.min(580,w*.77),'#92ffe4',.65);
    for(let i=0;i<46;i++) {
      const x=w*(rnd()*1.16-.08),d=w*.08*rnd()+2;
      const skew=(x-w*.5)*.55-105;
      const p=new Path2D();p.moveTo(x,0);p.lineTo(x+d,0);p.lineTo(x+d*1.82+skew,549);p.lineTo(x+skew,549);
      c.globalAlpha=.25+rnd()*.52;
      paint(c,p,gradient(c,0,0,0,400,['#c1ffe344','#88ffe700']));
    }
    c.globalAlpha=1;
    for(let layer=0;layer<3;layer++){
      for(let x=-70;x<w;x+=rnd()*128+28){
        const y=rnd()*28+layer*8-9;
        oval(c,x,y,12+rnd()*120,1+rnd()*6,layer===0?'#aaffea4a':'#a9ffeb2a',null,0,.08-rnd()*.16);
      }
    }
    const sideScale=Math.min(1,w/690);
    for(const [y,color,amp] of [[423,'#085d91',116],[484,'#0b4681',91],[543,'#183066',95]]){
      for(let x=-100;x<w+100;x+=39+rnd()*52){
        const high=amp*Math.pow(Math.abs(x/w*2-1),1.6)*sideScale;
        const top=y-high+rnd()*75;
        oval(c,x,top+138,68+rnd()*72,149,color);
        coral(c,x,top+14,24+rnd()*86,2+Math.floor(rnd()*2),x*19,color);
      }
      c.fillStyle=color;c.fillRect(0,y+65,w,600-y);
    }
    for(let i=0;i<w*.17;i++)oval(c,rnd()*w,rnd()*570,.65+rnd()*1.5,.65+rnd()*1.5,'#b2fcff48');
    // Vignette keeps the illuminated water in the center.
    c.fillStyle=gradient(c,0,0,w,0,['#0a205047','#08205300','#09245600','#0b1a4b00','#0b1a4b44']);c.fillRect(0,0,w,600);
    if(action){
      c.fillStyle='#031d4e52';c.fillRect(0,0,w,600);
      for(let x=-22;x<w+60;x+=47)rock(c,x,608,40+rnd()*55,39+rnd()*17,'#196f91','#081b47',rnd);
    }else{
      for(const side of [0,1]){
        c.save();if(side){c.translate(w,0);c.scale(-1,1)}
        c.translate(0,600);c.scale(sideScale,sideScale);
        const span=Math.min(438,w*.45/sideScale);
        for(let i=0;i<18;i++){
          const x=rnd()*span;
          const y=-140*Math.pow(1-x/span,2);
          coral(c,x,y+35,(68+rnd()*162)*(1-x/span*.64),2+Math.floor(rnd()*2),i*4+12,'#0e376b');
        }
        for(let x=-20;x<span;x+=40)rock(c,x,15,40+rnd()*64,183*Math.pow(1-x/span,2)+44+rnd()*30,'#245082','#0a1f50',rnd);
        for(const [position,height,type,base] of [[.018,213,3,142],[.188,135,2,116],[.326,115,3,75],[.42,78,4,60],[.65,68,2,29],[.62,54,3,24],[.84,41,3,6]]){
          const factor=1-rnd()*.26;
          coral(c,span*position,-base-2,height*factor,side&&type===2?1:type,base*12+side);
        }
        for(let x=-20;x<span;x+=28)rock(c,x,14,26+rnd()*57,145*Math.pow(1-x/span,2)+23+rnd()*34,'#163c6d','#07183c',rnd);
        for(const [xx,s,type,b] of [[.02,128,4,49],[.16,104,3,44],[.26,81,1,26],[.42,97,2,4],[.54,55,3,0],[.7,45,4,1]]){
          coral(c,span*xx,-b,s*(.85+rnd()*.25),side&&type===4?2:type,xx*733+side*128);
        }
        for(let x=0;x<span+.2;x+=27)rock(c,x,14,21+rnd()*40,70*(1-x/span)**2+rnd()*20+10,'#0c2f53','#051231',rnd);
        c.restore();
      }
    }
    return c.canvas;
  }
  function create(w,density) {
    const rnd=random(143);
    const drops=Array.from({length:Math.ceil(w/19)},()=>[rnd()*w,rnd()*630,1+rnd()**3*10,rnd()*13,rnd()]);
    const terrain=[];
    function draw(c,time,action=false,scroll=0){
      const i=action?1:0;
      if(!terrain[i])terrain[i]=panorama(w,density,action);
      c.drawImage(terrain[i],0,0,w,600);
      for(const [ox,oy,r,v,phase] of drops){
        const y=((oy-time*(12+v))%630+630)%630-16;
        const x=(((ox-0.075*scroll+Math.sin(.7*time+phase*6)*10)%w)+w)%w;
        bubble(c,x,y,r,(action?.27:.54)*(.32+phase));
      }
      for(let band=0;band<2;band++){
        const dir=band===0?1:-1;
        const cx=w*(band?.86:.16)+dir*22*Math.sin(time*.46)-Math.sin(scroll*.003)*75;
        c.save();c.translate(cx,band?194:250);c.scale(dir*Math.min(1,w/660),Math.min(1,w/660));
        for(let j=0;j<9;j++){
          c.save();
          c.translate(-22+(j*67)%93+Math.cos(time*.6+j)*10,(j*47)%71-26+Math.sin(time*1.5+j)*4);
          const s=.36+(j%4)*.13;
          c.scale(s,s);
          paint(c,'M-12 0 Q-1 -11 14 -2 Q6 10 -12 1 L-20 7 L-20 -8Z',action?'#0c376440':'#09385f6b');
          c.restore();
        }
        c.restore();
      }
    }
    return {draw};
  }
  // Place successive seedlings in separated slots before filling in gaps.
  function location(w,n){
    return {x:w*(.055+.89*((.5+n*.61803398875)%1)),y:568+11*Math.sin(n*9.1),height:(55+26*Math.cos(n*3.3)**2)*Math.min(1,.52+w/1500)};
  }
  function plant(c,w,n,kind,growth=1){
    const pos=location(w,n);
    coral(c,pos.x,pos.y,pos.height*growth,kind,3100+n*247+kind*7);
    const r=Math.min(1,w/760);
    rock(c,pos.x,pos.y+17,34*r+6,23,'#226d87','#0b264a',random(n*17+72));
  }
  function postcardReef(c,plants){
    const rnd=random(3145);
    const sites=plants.map((type,i)=>({
      x:565+((i*.61803398875+.5)%1-.5)*870,
      y:539+35*Math.sin(i*2.3),height:101+Math.sin(i*7)*34,type,i
    })).sort((a,b)=>a.y-b.y);
    for(const {x,y,height,type,i} of sites){
      rock(c,x,612,86,606-y,'#196080','#051b3d',rnd);
      coral(c,x,y,height,type,3100+i*247+type*7);
      rock(c,x,y+22,47,28,'#146486','#082049',rnd);
      rock(c,x-24,y+27,26,19,'#174877','#091c3f',rnd);
    }
    for(let x=-10;x<1190;x+=33){
      rock(c,x,618,50+36*rnd(),30+20*rnd(),'#113967','#061733',rnd);
    }
  }
  return {create,location,plant,postcardReef};
})();
