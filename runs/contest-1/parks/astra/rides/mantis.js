export default function (kit) {
  const origin=[153,3,69],stride=1.66
  const {PI,cos,sin} = Math, rad=PI/180
  const points=[], blocks=[], twists=[], props=[]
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
      blocks.push({do:'lift',from:from+i-1,to:from+i,speed})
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
  const twist=(start,end,d=1)=>twists.push({start,end,d})
  function finish(type,name,blurb,train,colors,building){
    const sections=blocks.map(b=>({...b,from:b.from/length,to:b.to/length}))
    const roll=twists.length?Array.from({length:400},(_,i)=>{
      const u=i/400*length
      return twists.reduce((s,r)=>{
        let f=kit.ease((u-r.start)/(r.end-r.start))
        return s+360*r.d*f
      },0)
    }):null
    // Set the ride origin near the middle of its footprint.
    const local=([x,y,z])=>[x-140,y,z-51]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),roll,sections,props,building}
  }
  const train={cars:6,rows:3,seats:3,length:3.18,count:2}
  yaw=180
  start('station',3.75)
  line(21)
  stop()
  pickup(3.75,6.1,5)
  rise(43,47,15,13)
  stop()
  turn(-180,18)
  rise(2,76,11,23)
  rise(14,30,23,27)
  line(200-x)
  turn(-180,18)
  // Ease down eleven metres during the full turn into the brakes.
  const h=points.length
  for(let i=0;i<4;i++){
    turn(-90,16.1,.10)
  }
  for(let j=h;j<points.length;j++)points[j][1]-=11*kit.ease((j-h+1)/(points.length-h))
  y=3
  start('brake',4)
  line(x-155)
  stop()
  line(2)
  twist(156,196)
  twist(250,305,-1)
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', sun='#ffb338',
    lemon='#ffeb80', cream='#fff5d5'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  const stalk=(a,b,r,color,material='steel')=>put('beam',[...b.map((v,i)=>v-a[i]),r],a,color,material)
  // A praying mantis waits at the base of the dive.
  const X=118
  post(2.04,12,[X,7,50],jade)
  ball(2.61,[X,12,50],mint)
  put('cylinder',[4.4,1.52,3.84],[X,16,50],mint)
  for(const k of [-1,1]){
    ball(1.83,[X+3.16*k,18,51],sun)
    ball(.78,[X+3.16*k,18,52.39],plum)
    glow(.36,[X+3.16*k,18.54,52.93],cream)
    stalk([X+1.14*k,17,50],[X+k*2.98,25,48],.12,jade)
    glow(.42,[X+k*2.98,25,48],lemon)
    stalk([X+1.5*k,10,50],[X+k*9,14,54],.68,jade,'fiberglass')
    stalk([X+9*k,14,54],[X+k*11,22,54],.8,mint,'fiberglass')
    put('cone',[1.28,8],[X+8.42*k,19.57,54],sun,'fiberglass',[0,0,2.5*k])
    for(let j=0;j<3;j++){
      const P=[X+6.6*k,4,44+j*4]
      stalk([X,6+j,50],P,.31,jade)
      stalk(P,[X+8.7*k,0,44+j*4],.32,ink)
    }
  }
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
  marquee(142,3,69,0,21,plum)
  // Access from the lakeside path. A timber switchback carries the
  // station queue across Luna Volt's brake run at z=81.
  const timber=(w,h,d,x,y,z,c)=>put('box',[w,h,d],[x,y,z],c,'timber')
  const top=7.84, Xb=150.6
  timber(3,.32,14.3,Xb,top-.16,81.7,jade)
  for(const sign of [-1,1]){
    const x=Xb+1.42*sign
    for(const z of [75.5,87.9]){
      post(.24,top,[x,top/2,z],plum,'steel')
      post(.48,.6,[x,.3,z],ink,'concrete')
    }
    const z0=sign<0?77.5:74.6
    stalk([x,top+1.18,z0],[x,top+1.18,z0+11.3],.09,sun)
    stalk([x,top+.54,z0],[x,top+.54,z0+11.3],.06,mint)
    for(let j=0;j<7;j++){
      const z=z0+j*11.3/6
      post(.095,1.26,[x,top+.59,z],jade,'steel')
      glow(.19,[x,top+1.26,z],lemon)
      if(j<6)stalk([x,top-.52,z],[x,top+1.17,z+11.3/6],.076,jade)
    }
    const z=81.7+7.07*sign
    for(const h of [.54,1.18])stalk([Xb-1.42,top+h,z],[Xb+1.42,top+h,z],.088,sun)
  }
  function flight(x,z,h,dx,n){
    const dy=(h-top)/n, step=dx/n
    for(let i=0;i<n;i++)
      timber(Math.abs(step)+.03,.21,2.92,x+(i+.5)*step,top+i*dy-.105,z,i%2?'#b06338':'#cf8851')
    for(const k of [-1,1]){
      const end=z+k*1.37
      for(const height of [-.23,.55,1.14]){
        stalk([x,top+height,end],[x+dx,h+height,end],height<0?.17:.069,height<0?plum:sun)
      }
      for(let j=0;j<=5;j++){
        const u=x+j*dx/5,H=top+(h-top)*j/5
        post(.08,1.39,[u,H+.48,end],jade,'steel')
        glow(.17,[u,H+1.18,end],lemon)
        if(j>0&&H>1)post(.138,H-.14,[u,(H-.14)/2,end],plum,'steel')
      }
    }
  }
  flight(Xb+1.5,87.35,.01,11.88,43)
  flight(Xb-1.5,76.05,3.04,-7.86,27)
  timber(3.04,.22,4.05,139.74,2.94,75.52,jade)
  for(const k of [-1,1])post(.16,3,[139.74+1.27*k,1.5,77.16],plum,'steel')
  return finish('hybrid','Mantis','Dive through the wooden canopy at 76 degrees, twist through two rolls and coil around the timber tower before the jaws snap shut.',train,
    {rail:'#98e53f',support:'#975232',car:plum,trim:sun})
}
