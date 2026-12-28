// Local road view, forward up. Compress distance, not lane separation.
const paintMap = (() => {
  const g = document.getElementById('raceMap').getContext('2d');
  g.scale(2,2);
  let lastTime = -Infinity;
  return function (finishLine) {
    if (t >= lastTime && t-lastTime < .05) return;
    lastTime=t;
    g.clearRect(0,0,160,160);
    const Y = gap => 100 - Math.sign(gap)*Math.min(gap>0?90:50,20*Math.asinh(Math.abs(gap)/14));
    const mid = q => 80 + .84*(curve(q)-curve(s));
    const road = new Path2D();
    for(let y=0;y<=160;y+=2) road.lineTo(mid(s+14*Math.sinh((100-y)/20)),y);
    function stripe(width,color){
      g.strokeStyle=color;g.lineWidth=width;g.stroke(road);
    }
    stripe(56,'#9cbac9');stripe(52,'#293e53');
    g.setLineDash([4,5]);stripe(1.5,'#c4deed88');g.setLineDash([]);
    if(finishLine-s<=600){
      for(let i=0;i<12;i++)for(let j=0;j<2;j++){
        g.fillStyle=(i+j)%2?'#fff':'#09141e';
        g.fillRect(mid(finishLine)+(i-6)*4,Y(finishLine-s)+j*4-4,4,4);
      }
    }
    // Reserve space for the player first. Separate clustered markers at the map edges.
    const placed=[];
    function mark(pos,lane,kind){
      const y=Y(pos-s),center=mid(pos)+lane*3.15;
      const r=[8,5.8,5,3.6][kind];
      let px=center;
      for(let i=0;i<40;i++){
        const candidate=center+Math.ceil(i/2)*(i%2?4:-4);
        if(candidate<14||candidate>146)continue;
        if(placed.every(p=>Math.hypot(p.x-candidate,p.y-y)>=p.r+r+1)){
          px=candidate;break;
        }
      }
      placed.push({x:px,y,r});
      g.save();g.translate(px,y);g.strokeStyle='#04101e';g.lineWidth=2;
      g.beginPath();
      if(kind===0){
        g.moveTo(0,-11);g.lineTo(8,8);g.lineTo(0,5);g.lineTo(-8,8);g.closePath();
      }else g.arc(0,0,r,0,2*Math.PI);
      g.fillStyle=['#47ffed','#ff3753','#ffab39','#f4faff'][kind];g.fill();
      if(kind===1){g.save();g.clip();g.fillStyle='#399aff';g.fillRect(0,-r,r,r*2);g.restore();}
      g.stroke();g.restore();
    }
    mark(s,x,0);
    if(police.visible)mark(s-police.position.z,police.position.x,1);
    bots.forEach((a,i)=>{if(a.active)mark(a.s,a.x,i<3?2:3)});
  };
})();
