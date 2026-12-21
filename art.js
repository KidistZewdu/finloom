const Art = (() => {
  const TAU = Math.PI * 2;
  const ink = '#052749';
  const tones = ['#bd79ed','#ffcb56','#ff7eae','#4fe9c4'];
  const accents = ['#713ca2','#f36a26','#d9428d','#0f9f9a'];
  function random(seed) {
    let a=seed|0;
    return ()=>((a=(Math.imul(1664525,a)+1013904223)|0)>>>0)/4294967296;
  }
  function surface(w,h) {
    const el=document.createElement('canvas');
    el.width=Math.round(w);el.height=Math.round(h);
    return el.getContext('2d');
  }
  function gradient(c,x,y,xx,yy,colors){
    const grad=c.createLinearGradient(x,y,xx,yy);
    colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));
    return grad;
  }
  function paint(c,path,fill,edge,line=1){
    const p=typeof path==='string'?new Path2D(path):path;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.lineJoin='round';c.lineCap='round';c.lineWidth=line;c.strokeStyle=edge;c.stroke(p)}
    return p;
  }
  function oval(c,x,y,w,h,color,edge,line=1,a=0){
    const p=new Path2D();
    p.ellipse(x,y,w,h,a,0,TAU);
    return paint(c,p,color,edge,line);
  }
  function glow(c,x,y,r,color,alpha=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function twinkle(c,x,y,r,tint='#fff9bc'){
    c.save();c.translate(x,y);c.scale(r,r);
    paint(c,'M0 -1 Q.12 -.09 .76 0 Q.12 .09 0 1 Q-.12 .09 -.76 0 Q-.12 -.09 0 -1',tint);
    c.restore();
  }
  // Both swimmers share anatomy. Fins undulate around fixed joints.
  function fish(c,x,y,w,blue,t,angle=0,flip=false){
    const light=blue?'#aaffe1':'#fff895', mid=blue?'#25ede3':'#ffb132';
    const dark=blue?'#0089ca':'#ff5e27', shade=blue?'#4146a2':'#cd2a4e';
    const edge=blue?'#082854':'#542447';
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w/140*(flip?-1:1),w/140);
    c.save();c.translate(-31,0);c.rotate(Math.sin(6*t)*.16);
    const tail=gradient(c,0,-35,-6,36,[light,mid,dark,shade]);
    paint(c,'M6 0 C-22 -6 -38 -42 -49 -34 C-60 -27 -52 -4 -39 0 C-54 10 -58 32 -46 34 C-28 32 -23 7 6 5Z',tail,edge,4);
    paint(c,'M-46 -27 Q-42 -17 -27 -10 M-48 23 Q-45 14 -33 9',null,'#ffffff99',3);
    paint(c,'M-15 0 Q-29 -2 -42 -10 M-17 2 Q-27 4 -41 17',null,shade+'80',2);
    c.restore();
    paint(c,'M-29 -18 Q-33 -37 -20 -43 Q-5 -50 14 -41 Q28 -33 28 -22Z',gradient(c,0,-45,0,-24,[mid,dark]),edge,4);
    paint(c,'M-22 -34 Q-10 -42 2 -38',null,light,3);
    paint(c,'M-30 14 Q-31 43 -17 42 Q6 41 17 27Z',dark,edge,4);
    const body='M-43 0 C-32 -17 -17 -33 11 -34 C38 -36 57 -18 57 1 C57 21 36 35 11 34 C-15 34 -31 17 -43 8Z';
    const path=paint(c,body,gradient(c,-4,-34,2,36,[light,mid,dark,shade]));
    c.save();c.clip(path);
    paint(c,'M-41 9 C-11 11 6 36 65 3 L64 43 L-42 44Z',blue?'#d4fff5':'#ffdf98');
    paint(c,'M-40 7 Q-9 24 16 26 Q49 28 62 9 L62 41 L-43 38Z',blue?'#4999da77':'#ff79658c');
    for(const p of ['M-24 -31 Q-42 -5 -26 26 L-17 29 Q-33 -5 -13 -36Z','M-4 -45 C-26 -22 -18 13 -3 36 L13 36 Q-12 2 11 -41Z'])
      paint(c,p,'#fff6cb');
    paint(c,'M-15 -18 C-5 -31 25 -36 36 -22',null,'#ffffff8c',5);
    c.restore();paint(c,path,null,edge,4.5);
    c.save();c.translate(1,10);c.rotate(Math.sin(7*t)*.23);
    paint(c,'M6 1 Q-16 -8 -22 4 Q-24 17 -9 19 Q2 17 6 1Z',gradient(c,0,0,0,19,[light,mid,dark]),edge,3);
    paint(c,'M-6 6 L-15 10',null,'#ffffca',2.4);
    c.restore();
    oval(c,28,-5,14.7,16.5,'#fffdf1',edge,2.5);
    oval(c,32,-4,10.8,13,ink);
    oval(c,35,-9,4.5,4.5,'white');oval(c,29,1.5,2.1,2.1,'#98efff');
    oval(c,20,13,7,3.3,blue?'#f99ac7':'#ff6161');
    paint(c,'M42 9 Q47 15 54 9',null,edge,3);
    for(const [a,b,r] of [[8,-10,2],[12,-17,2.5],[6,-20,1.5]])oval(c,a,b,r,r,'#ffffffbe');
    c.restore();
  }
  function seed(c,x,y,r,kind,t) {
    c.save();c.translate(x,y);c.rotate(.12*Math.sin(t*2));c.scale(r/20,r/20);
    const a=tones[kind], b=accents[kind];
    glow(c,0,0,46,a,.55);
    c.save(); c.rotate(.16*Math.sin(t*2));
    paint(c,'M0 -13 Q-16 -10 -15 -26 Q-3 -27 0 -17 Q2 -28 15 -29 Q17 -16 0 -13Z','#55e7b1','#00465c',2.3);
    paint(c,'M-10 -22 L0 -15 L10 -24',null,'#b8ffb2',2);c.restore();
    const p=c.createRadialGradient(-6,-8,1,0,0,19);
    p.addColorStop(0,'#ffffff');p.addColorStop(.23,'#fffadb');p.addColorStop(.66,a);p.addColorStop(1,b);
    oval(c,0,0,17,17,p,'#fffde6',2.5);
    oval(c,-6,-7,4,3,'white',null,0,-.62);
    paint(c,'M0 12 Q10 11 12 2',null,'#ffffffb0',2.3);
    twinkle(c,14,-13,4+2*Math.cos(t*5));
    c.restore();
  }
  function urchin(c,x,y,r,t) {
    c.save();c.translate(x,y);c.scale(r/25,r/25);
    c.save();c.rotate(Math.sin(t*3)*.12);
    const path=new Path2D();
    for(let i=0;i<24;i++){
      const a=i*TAU/24, s=i%2?16:27+Math.sin(i+t*3)*1.6;
      path.lineTo(Math.cos(a)*s,Math.sin(a)*s);
    }
    path.closePath();
    paint(c,path,'#b747c3','#261848',2.7);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      oval(c,Math.cos(a)*23,Math.sin(a)*23,1.5,1.5,'#ff9bd6');
    }
    c.restore();
    oval(c,0,0,17.5,17.5,gradient(c,0,-17,0,17,['#b05cce','#58226f','#361347']),'#3d164f',1.6);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      oval(c,6,-1,4.9,5.8,'#fff3c7');
      oval(c,5,0,2.4,3,'#251035');
      paint(c,'M2 -4L11 -9',null,'#270c45',3.7);
      c.restore();
    }
    paint(c,'M-5 10 Q0 6 5 10',null,'#ff9dc5',2);
    c.restore();
  }
  function bubble(c,x,y,r,alpha) {
    c.save();c.globalAlpha*=alpha;
    oval(c,x,y,r,r,'#8bfbff13','#affbffad',Math.max(.6,r*.085));
    oval(c,x-r*.42,y-r*.5,r*.25,r*.125,'#efffff',null,0,-.66);
    oval(c,x+r*.49,y+r*.49,r*.15,r*.09,'#94ffff',null,0,-.59);
    c.restore();
  }
  return {TAU,random,surface,gradient,paint,oval,glow,twinkle,fish,seed,urchin,bubble,tones,accents};
})();
