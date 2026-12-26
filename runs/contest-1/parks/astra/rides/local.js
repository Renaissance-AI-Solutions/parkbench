export default function (kit) {
  const origin=[120,2,238],stride=1.45
  const {PI,cos,sin,hypot} = Math, rad=PI/180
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
  // Progressively engage the drive. Over the first metres of the climb
  // v² rises linearly with distance, giving a constant pickup acceleration.
  function pickup(initial, cruise, metres) {
    const from=length
    for(let i=1;i<=metres;i++) {
      const speed=Math.sqrt(initial**2+(cruise**2-initial**2)*i/metres)
      blocks.push({do:'chain',from:from+i-1,to:from+i,speed})
    }
  }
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
  const slope=(p,r,b)=>arc(p,yaw,r,b)
  const turn=(dh,r,b)=>arc(pitch,yaw+dh,r,b)
  function rise(H,p,r0,r1=r0,b=.16){
    p=Math.sign(H-y)*Math.abs(p)
    slope(p,r0,b)
    const at=points.length
    slope(0,r1,b)
    const distance=(H-y)/sin(p*rad)
    if(distance<-.05)throw Error('Rise short by '+(-distance).toFixed(2)+' m before '+H+' at '+x)
    points.splice(at)
    length-=Math.abs(p)*rad*r1/(1-b)
    ;[x,y,z]=points[at-1]
    pitch=p
    line(distance)
    slope(0,r1,b)
  }
  function finish(type,name,blurb,train,colors,building){
    const sections=blocks.map(b=>({...b,from:b.from/length,to:b.to/length}))
    // Set the ride origin near the middle of its footprint.
    const local=([x,y,z])=>[x-70,y,z-230]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),sections,props,building}
  }
  const train={cars:3,rows:3,seats:3,length:3.4,count:6}
  yaw=90
  start('station',2.65)
  line(15)
  stop()
  // An elevated crossing on the climb, duck under it on the way back.
  turn(90,13)
  line(12)
  turn(45,13)
  const leftX=x
  pickup(1.2,3.8,6)
  rise(17,24,12,12)
  line(11)
  stop()
  const diagonal=(leftX-x)*Math.SQRT2
  turn(-45,13)
  const arcStart=points.length-1
  start('brake',3.64)
  turn(-90,14)
  line((z-230.5)*2)
  turn(-90,14)
  for(let i=arcStart;i<points.length;i++)points[i][1]-=15*kit.ease((i-arcStart)/(points.length-arcStart-1))
  length=points.slice(1).reduce((s,p,i)=>s+hypot(...p.map((q,j)=>q-points[i][j])),0)
  y=2
  stop()
  turn(-45,13)
  line(diagonal)
  turn(45,13)
  line(12)
  turn(90,13)
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    pink='#ff9fbe', sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', iris='#9272ff'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  const stalk=(a,b,r,color,material='steel')=>put('beam',[...b.map((v,i)=>v-a[i]),r],a,color,material)
  const ring=(r,d,at,color,rot=[PI/2,0,0],material='fiberglass')=>put('ring',[r,d],at,color,material,rot)
  // On either side of the viaduct stand two tiny glowworm villages.
  function lanternHouse(x,z,h,c) {
    post(1.84,h,[x,h/2,z],cream)
    put('cylinder',[1.85,4.3,2.5],[x,h+.75,z],c)
    ball(1.86,[x,h+1.9,z],c)
    ring(4.25,.13,[x,h-.5,z],lemon)
    for(let i=0;i<8;i++){
      const a=i*PI/4,u=cos(a),v=sin(a)
      glow(.44,[x+1.67*u,h*.6,z+1.67*v],sun)
      ball(.47,[x+2.92*u,h+.76,z+2.92*v],cream)
    }
  }
  lanternHouse(35,230,11,coral)
  lanternHouse(49,232,4,plum)
  lanternHouse(103,220,6,iris)
  lanternHouse(87,233,10,coral)
  lanternHouse(99,242,5,pink)
  function bug(x,y,z,s) {
    ball(.73*s,[x,y,z],ink)
    glow(.86*s,[x,y-.32*s,z-1*s],lemon)
    stalk([x,0,z],[x,y,z],.06,jade)
    for(let k of [1,-1]) {
      post(.83*s,.14*s,[x+k*.93*s,y+.53*s,z],mint,'fiberglass',[0,0,k*.68])
      glow(.16*s,[x+k*.28*s,y+.15*s,z+.65*s],cream)
    }
  }
  for(let i=0;i<10;i++)bug(34+10*cos(i*.6),11+3*sin(i*1.3),230+9*sin(i*.6),.98)
  for(let i=0;i<11;i++)bug(97+12*cos(i*.55),6+3.8*sin(i*1.24),231+9*sin(i*.55),.85)
  // A tented crest over the station, with the colours of its garden.
  function marquee(X,Y,Z,a,L,c) {
    const put=(shape,size,dx,h,dz,color,material)=>{
      props.push({shape,size,at:[X+dx*cos(a)+dz*sin(a),Y+h,Z+dz*cos(a)-dx*sin(a)],
        color,material,rot:[0,a,0]})
    }
    for(let i of [-1,1])for(let j of [-1,1]){
      put('cylinder',[.15,.19,6+Y],i*L*.43,3-Y*.5,j*4.4,'#18665f','steel')
      put('sphere',[.51],i*L*.43,6.54,j*4.4,'#ffdc64','light')
    }
    put('box',[L,.46,10.25],0,5.82,0,c,'fabric')
    put('box',[L+.48,.16,10.5],0,5.59,0,'#ffb338','fabric')
    for(let k of [-1,1]){
      put('cone',[4.9,3.92],k*L*.226,7.82,0,c,'fabric')
      put('sphere',[.59],k*L*.226,9.9,0,'#ffe57d','light')
    }
  }
  marquee(120,2,230,PI/2,16,iris)
  return finish('transport','Firefly Local','A figure eight through the mushroom villages. Look down from the high crossing and spot the fireflies on their way to work.',train,{rail:jade,support:ink,car:mint,trim:sun})
}
