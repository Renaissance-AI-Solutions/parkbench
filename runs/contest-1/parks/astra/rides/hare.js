export default function (kit) {
  const origin=[132,3,276],stride=2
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
    const local=([x,y,z])=>[x-104,y,z-307]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),sections,props,building}
  }
  yaw=180
  const train={cars:6,rows:3,seats:3,length:3.3,count:2}
  start('station',3.4)
  line(23)
  stop()
  pickup(3.4,5.6,5)
  rise(38,37,13,13)
  stop()
  turn(180,31,.12)
  rise(3,54,13,26)
  rise(15,33,22,20)
  line(3)
  turn(180,20,.12)
  rise(3,31,19,21)
  rise(11,27,19,17)
  line(x-60)
  turn(180,14,.12)
  rise(3,27,17,18)
  rise(6,20,13,12)
  rise(3,20,12,12)
  rise(7,22,18,16)
  rise(3,22,16,17)
  line(164-x)
  turn(180,25,.12)
  start('brake',4)
  line(x-134)
  stop()
  line(2)
  const ink='#25204e', jade='#00796f', mint='#61e7bd', coral='#ff5966', pink='#ff9fbe',
    sun='#ffb338', cream='#fff5d5'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  const stalk=(a,b,r,color,material='steel')=>put('beam',[...b.map((v,i)=>v-a[i]),r],a,color,material)
  // A pair of hares inside the wooden lattice.
  for(const [X,Z,s] of [[96,287,1.33],[129,312,.85]]) {
    const p=(x,y,z)=>[X+x*s,y*s,Z+z*s]
    ball(2.9*s,p(0,2.85,0),cream)
    ball(2.45*s,p(0,6.9,0),cream)
    post(2*s,.79*s,p(0,4.92,0),coral)
    for(let k of [-1,1]){
      ball(1.05*s,p(k*1.6,.98,-1.33),pink)
      put('cylinder',[.94*s,.64*s,6*s],p(k*1.97,10.8,0),cream,'fiberglass',[0,0,-k*.26])
      ball(.94*s,p(k*2.75,13.7,0),cream)
      post(.51*s,4.3*s,p(k*2.1,11,-.45),pink,'fiberglass',[0,0,-k*.26])
      ball(.36*s,p(k,7.3,-2.12),ink)
      glow(.1*s,p(k-.12,7.44,-2.45),cream)
    }
    ball(.43*s,p(0,6.62,-2.45),coral)
  }
  for(let i=0;i<16;i++) {
    const a=PI*(i/15),x=48-26*sin(a),z=307-27*cos(a)
    stalk([x,0,z],[x,40,z],.09,jade)
    glow(.56,[x,40.3,z],i%2?sun:mint)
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
  marquee(120,3,276,0,23,coral)
  return finish('wood','Briar Hare','Climb to the lanterns, then bound over a hedge of wooden hills. Watch for the white ears between the beams.',train,{rail:coral,support:'#b9784d',car:cream,trim:jade})
}
