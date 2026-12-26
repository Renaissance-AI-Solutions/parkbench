export default function (kit) {
  const origin=[105,1.3,181],stride=1.45
  const {PI,cos,sin} = Math, rad=PI/180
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
  function finish(type,name,blurb,train,colors,building){
    const sections=blocks.map(b=>({...b,from:b.from/length,to:b.to/length}))
    // Set the ride origin near the middle of its footprint.
    const local=([x,y,z])=>[x-86,y,z-144]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),sections,props,building}
  }
  const train={cars:1,rows:5,seats:4,length:6.2,count:10}
  yaw=180
  start('station',1.8)
  line(15)
  stop()
  line(55)
  turn(-90,12)
  pickup(1.2,3.45,4)
  rise(29,37,9,14)
  stop()
  turn(-90,12)
  rise(1.3,48,16,23)
  line(14)
  start('brake',3)
  line(41)
  stop()
  turn(-90,13)
  pickup(1.2,2.9,3)
  rise(7,27,8,9)
  stop()
  rise(1.3,28,8,10)
  start('brake',3)
  line(181-z-14.989)
  stop()
  turn(-90,13)
  line(x-105)
  const ink='#25204e', jade='#00796f', mint='#61e7bd', coral='#ff5966', pink='#ff9fbe',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  function lotus(x,z,s,c) {
    post(3*s,.24*s,[x,.38*s,z],jade)
    for(let i=0;i<8;i++){
      const a=i*PI/4
      put('cylinder',[.7*s,.18*s,2.1*s],[x+s*cos(a),1.3*s,z+s*sin(a)],i%2?c:cream,'fiberglass',[0,-a,-.98])
    }
    glow(.92*s,[x,1.64*s,z],lemon)
  }

  // Royal frog courier in a collar of glowing water lilies.
  function frog(x,z,s) {
    let p=(dx,h,dz)=>[x+dx*s,h*s,z+dz*s]
    post(4.3*s,.55*s,p(0,.32,0),jade)
    ball(2.8*s,p(0,3,0),mint)
    ball(2.24*s,p(0,2.6,1.02),cream)
    ball(2.8*s,p(0,5.4,0),mint)
    post(2.8*s,.36*s,p(0,5.28,.37),jade)
    post(1.4*s,.9*s,p(0,8.32,0),sun)
    for(let k of [-1,1]){
      ball(1.25*s,p(k*1.66,7,1.1),mint)
      ball(1.04*s,p(k*1.68,7,1.49),cream)
      ball(.65*s,p(k*1.68,7.15,2.12),ink)
      glow(.17*s,p(k*1.68+.25,7.4,2.68),cream)
      ball(.44*s,p(k*1.85,5.9,2.13),coral)
      ball(1.29*s,p(k*2.29,1.8,0),jade)
      for(let i=0;i<3;i++)ball(.45*s,p(k*(1.28+i*.58),.9,2),mint)
    }
    for(let i=0;i<6;i++){
      const a=i*PI/3
      put('cone',[.62*s,1.68*s],p(cos(a),9.42,sin(a)),sun)
      glow(.26*s,p(cos(a),10.26,sin(a)),lemon)
    }
  }
  frog(75,142,1.76)
  frog(40,124,.96)
  frog(48,164,.78)
  for (let i=0;i<7;i++) lotus(34+6.6*i,147+12*sin(i*.92),.78+.21*cos(i),pink)
  for (let i=0;i<5;i++) lotus(86+10*i,117+4*sin(i*2),1.1,coral)
  // Blue glass spray and golden lights around the second splash.
  for(let k of [-1,1])for(let i=0;i<13;i++){
    let b=PI*i/12,at=[150.4+k*(3+2.4*sin(b)),1+4.6*sin(b),154+i]
    ball(.42,at,sky,'glass')
    glow(.23,[at[0],at[1]+.85,at[2]],lemon)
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
  marquee(97,1.3,181,0,16,jade)
  return finish('water','Dewdrop Dispatch','The Frog King needs a fresh drop of dew. Race it down a 28 m cascade, then skip over the lake on a second splash.',train,{rail:sky,support:jade,car:sun,trim:coral})
}
