export default function (kit) {
  const origin=[302,2,169],stride=1.35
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
    const local=([x,y,z])=>[x-316,y,z-135]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),sections,props,building}
  }
  const train={cars:5,rows:3,seats:4,length:3.25,count:2}
  start('station',3.35)
  line(20)
  stop()
  line(22)
  turn(90,13)
  start('chain',3.35)
  line(9)
  rise(13.45,29,13,12)
  stop()
  turn(90,13)
  rise(2,33,13,15)
  line(19)
  turn(180,11)
  rise(6,22,14,13)
  rise(2,22,13,14)
  turn(-180,11.18)
  const back=x
  rise(5,18,12,10)
  rise(2,18,10,12)
  line(43-(back-x))
  turn(180,11)
  start("brake",3.6)
  line(300-x)
  stop()
  line(2)
  const ink='#25204e', jade='#00796f', mint='#61e7bd', coral='#ff5966', pink='#ff9fbe',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  const stalk=(a,b,r,color,material='steel')=>put('beam',[...b.map((v,i)=>v-a[i]),r],a,color,material)
  // The two giant caterpillars thread the first and last switchbacks.
  function crawler(x,z,d,c) {
    for(let i=0;i<7;i++){
      const h=3.7+1.16*sin(1.25*i),X=x+i*d*4.4
      ball(2.86,[X,h,z],i%2?mint:c)
      for(let k of [-1,1]) {
        post(.5,h,[X,h/2,z+k*1.4],jade)
        ball(.84,[X,.78,z+k*1.83],coral)
        glow(.48,[X,h,z+k*2.78],lemon)
        if(i===0){
          ball(.92,[X-d*2.2,h+1,z+k*1.32],cream)
          ball(.49,[X-d*2.84,h+1.1,z+k*1.45],ink)
          stalk([X,h+2,z+k],[X-.58*d,h+5.2,z+1.8*k],.145,jade)
          glow(.61,[X-.58*d,h+5.2,z+1.8*k],sun)
        }
      }
    }
  }
  crawler(296,113,1,'#a6d841')
  crawler(331,157,-1,sun)
  for(let j=0;j<6;j++){
    const cx=291+8.7*j, h=7+2.6*cos(j*1.3)
    post(.21,h,[cx,h*.5,135],jade,'steel')
    glow(1.56,[cx,h,135],sun)
    for(let k=0;k<8;k++){
      const a=PI/4*k
      post(1,.39,[cx+2.2*cos(a),h+2.2*sin(a),135],j%2?cream:pink,'fiberglass',[PI/2,0,0])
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
  marquee(312,2,169,0,20,jade)
  return finish('family','Peapod Pursuit','Catch two runaway caterpillars among the daisies. Three hairpins and a pair of little hops for growing coaster fans.',train,{rail:'#a5d833',support:jade,car:coral,trim:lemon})
}
