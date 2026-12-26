export default function (kit) {
  const origin=[314,1.1,292],stride=1.22
  const {PI,cos,sin} = Math, rad=PI/180, tau=PI*2
  const points=[], blocks=[], props=[]
  let [x,y,z]=origin, pitch=0, yaw=0, length=0
  function step(ds,p=pitch,h=yaw) {
    x+=ds*cos(h*rad)*cos(p*rad)
    z-=ds*sin(h*rad)*cos(p*rad)
    y+=ds*sin(p*rad)
    length+=ds
    points.push([x,y,z])
  }
  step(0)
  const start=(action,speed)=>blocks.push({do:action,speed,from:length})
  const stop=()=>{blocks[blocks.length-1].to=length}
  function line(l) {
    const n=Math.ceil(l/stride)
    for(let i=0;i<n;i++)step(l/n)
  }
  // Constant curvature joined by two linear easements.
  function arc(p,h,r,blend=.16) {
    const len=Math.max(Math.abs(p-pitch),Math.abs(h-yaw))*rad*r/(1-blend)
    const N=Math.ceil(len/stride)
    for(let i=0;i<N;i++) {
      const u=(i+.5)/N, v=Math.min(u,1-u)
      const w=(v<blend?v*v/(2*blend):v-blend*.5)/(1-blend)
      const q=u<.5?w:1-w
      step(len/N,pitch+(p-pitch)*q,yaw+(h-yaw)*q)
    }
    pitch=p
    yaw=h
  }
  const turn=(dh,r,b)=>arc(pitch,yaw+dh,r,b)
  function finish(type,name,blurb,train,colors,building){
    const sections=blocks.map(b=>({...b,from:b.from/length,to:b.to/length}))
    // Set the ride origin near the middle of its footprint.
    const local=([x,y,z])=>[x-330,y,z-315]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),sections,props,building}
  }
  const train={cars:1,rows:5,seats:4,length:5.65,count:10}
  start('station',1.7)
  line(15)
  stop()
  line(18)
  turn(-180,7.5)
  line(24)
  turn(180,7.5)
  line(24)
  turn(-180,7.5)
  line(29)
  start('brake',1.6)
  line(6)
  stop()
  turn(-90,8)
  line(z-292-9.2)
  turn(-90,8)
  line(314-x)
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    pink='#ff9fbe', sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff',
    iris='#9272ff'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  const stalk=(a,b,r,color,material='steel')=>put('beam',[...b.map((v,i)=>v-a[i]),r],a,color,material)
  const ring=(r,d,at,color,rot=[PI/2,0,0],material='fiberglass')=>put('ring',[r,d],at,color,material,rot)
  // The first gallery has a shelf of moon specimens.
  put('box',[38,11,.35],[329,5.5,300],ink,'timber')
  for(let i=0;i<6;i++){
    const X=312+i*6.6
    post(2,1.6,[X,.85,297],plum)
    post(2.08,.26,[X,1.72,297],sun)
    glow(1.76,[X,4.6,297],lemon)
    if(i<5)ball(1.78,[X+.34*i,4.6,296.72],ink)
    ring(2.49,.08,[X,4.6,297],sun,[0,0,0])
    for(let j=0;j<6;j++)glow(.14,[X-2.5+j,8+cos(j*7+i),298],cream)
  }
  // Moths in the second gallery grind the dust to a luminous powder.
  function moth(x,y,z,size) {
    const p=(dx,h,dz)=>[x+dx*size,y+h*size,z+dz*size]
    ball(.9*size,p(0,1,0),ink)
    post(.57*size,2.3*size,p(0,-.6,0),ink)
    for(let k of [-1,1]){
      for(let j of [-1,1])post(1.34*size,.45*size,p(k*1.44,j*.81,0),j>0?mint:jade,'fiberglass',[PI/2,0,0])
      glow(.22*size,p(k*.39,1,-.79),lemon)
      stalk(p(0,1,0),p(k*.8,2.67,0),.07*size,sun)
      glow(.18*size,p(k*.8,2.67,0),cream)
      ball(.66*size,p(k*1.62,1,-.2),plum)
      glow(.39*size,p(k*1.62,1,-.61),pink)
    }
  }
  for(let i=0;i<3;i++){
    let x=323+i*11
    ring(4,.48,[x,5.2,315],i%2?sun:iris,[0,0,0])
    moth(x,5,314,1.3)
    put('cylinder',[2.6,.95,2.25],[x,1.15,313],coral)
    for(let j=0;j<8;j++) glow(.24,[x+2*cos(j),2.25+.27*sin(j*1.8),313+sin(j)],lemon)
  }
  // The last gallery grows new stars from the powder.
  for(let i=0;i<9;i++) {
    const x=310+i*4.7,h=5.6+2.8*sin(i*1.34)
    stalk([x,0,330],[x,h,330],.15,jade)
    for(let k of [-1,1])post(.82,.12,[x+k*.7,h*.43,330],mint,'fiberglass',[0,0,k*.49])
    glow(.98,[x,h,330.3],i%2?lemon:pink)
    for(let j=0;j<5;j++){
      const a=tau*j/5
      put('cone',[.67,1.8],[x-1.22*sin(a),h+1.22*cos(a),330],i%2?sun:coral,'fiberglass',[0,0,a])
    }
  }
  for(let i=0;i<18;i++){
    const a=i*2.4
    glow(.26,[309+cos(a),5.3+3*sin(a),301+1.4*i],sky)
  }
  // The brass telescope on the roof points towards the flight of Luna.
  post(8,3.1,[330,13.4,315],jade)
  ring(8.1,.33,[330,12.62,315],sun)
  ring(8.1,.31,[330,14.77,315],mint)
  ball(7.77,[330,14.53,315],iris,'fabric')
  const phi=.865
  const lens=d=>[330-d*sin(phi),18+d*cos(phi),315]
  put('cylinder',[2.6,1.48,13],lens(9),ink,'fiberglass',[0,0,phi])
  for(let d of [6,10,14.7,15.67])post(1.43+.09*d,.74,lens(d),sun,'fiberglass',[0,0,phi])
  post(2.32,.24,lens(16.21),sky,'glass',[0,0,phi])
  glow(1.2,lens(15.6),mint)
  for(let k of [-1,1]){
    let X=330+18*k
    post(4,3.11,[X,13.48,315],jade)
    ring(4,.22,[X,14.85,315],sun)
    ball(3.92,[X,14.77,315],coral,'fabric')
    put('cone',[1.97,4.82],[X,19.17,315],sun)
    glow(.73,[X,21.61,315],lemon)
    for(let i=0;i<8;i++){
      let a=i*tau/8
      glow(.47,[X+4*cos(a),13.6,315+4*sin(a)],lemon)
    }
    for(let j=0;j<7;j++)glow(.45,[330+(j-3)*6.6,12.17,315+k*15.1],cream)
  }
  return finish('dark','Ministry of Moonlight','Visit the night shift. The moths collect old moons, grind them to a fine powder and plant a new crop of stars.',train,{rail:ink,support:plum,car:iris,trim:sun},{color:'#403365',height:12})
}
