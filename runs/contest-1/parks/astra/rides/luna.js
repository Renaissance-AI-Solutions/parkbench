export default function (kit) {
  const origin=[189,3,81],stride=3.45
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
    const local=([x,y,z])=>[x-245,y,z-50]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),roll,sections,props,building}
  }
  const train={cars:5,rows:3,seats:4,length:3.45,count:2}
  start('station',3.7)
  line(22)
  stop()
  // The first launch threads the seven hoops and two rolling hills.
  start('launch',31)
  line(40)
  stop()
  rise(22,35,32,37)
  rise(3,35,37,32)
  rise(13,25,32,32)
  line(440-x)
  turn(180,30)

  // Re-accelerate for the high crown and its twisting vertical return.
  start('launch',45.75)
  line(72)
  stop()
  rise(106,84,64,24,.12)
  rise(3,84,24,62,.12)
  rise(21,26,65,78)
  start('brake',22)
  line(x-51)
  stop()
  turn(180,30)
  rise(3,33,37,40)
  start('brake',4.1)
  line(origin[0]-x-3)
  stop()
  line(3)
  twist(88,151)
  twist(196,258,-1)
  twist(539,598)
  twist(598,657,-1)

  // Cant the crown south to give the high bents room at the lot edge.
  for(const p of points)if(p[2]<22&&p[0]>175&&p[0]<376)
    p[2]+=.138*Math.max(0,p[1]-13)
  // Tensioned silk moon moth in the open space below the crown.
  const moth=(shape,size,x,y,z,color,material='fabric',rz=0)=>
    props.push({shape,size,at:[270+x,69+y,29+z],color,material,rot:[0,0,rz]})
  moth('cylinder',[1.3,.55,13],0,-2,1,'#322455','fiberglass')
  moth('sphere',[1.6],0,5,1,'#ffcd42','light')
  for(const s of [-1,1]) {
    for(const k of [-1,1]) moth('beam',[s*9,k*12,0,.085],s*13,k*11,0,'#42345f','steel')
    moth('box',[19,7,.45],s*8,4,0,'#62ecc2','fabric',s*.56)
    moth('box',[14,6,.5],s*7,-4,0,'#2cb4bf','fabric',-s*.44)
    moth('box',[3,15,.35],s*12,-11,0,'#62ecc2','fabric',-s*.18)
    moth('beam',[s*4,6,0,.14],0,5,1,'#ffaf40','steel')
    moth('sphere',[.65],s*4,11,1,'#ffe685','light')
    for(const k of [-1,1]) {
      moth('ring',[2,.5],s*11,6,k*.5,'#3c2170','fiberglass')
      moth('sphere',[1.42],s*11,6,k*.5,'#ffe685','light')
      for(let i=0;i<8;i++)moth('sphere',[.38],s*(3+i*1.7),4.3+i*1.07,k*.5,'#ffe685','light')
    }
  }
  for(let i=0;i<7;i++) {
    props.push({shape:'ring',size:[3.85,.21],at:[216+5*i,4.4,81],rot:[0,PI/2,0],
      color:i%2?'#81ffe0':'#ffce56',material:'light'})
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
  marquee(200,3,81,0,22,'#ff4d70')
  return finish('launch','Luna Volt','Chase the lamplighter moth through seven golden gates. Two launches. Four rolls. A straight dive from the moon.',train,{rail:'#ff4d70',support:'#484082',car:'#ffe94e',trim:'#74ffd9'})
}
