export default function (kit) {
  const origin=[386,3,235],stride=3.65
  const {PI,cos,sin,hypot} = Math, rad=PI/180, tau=PI*2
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
    const local=([x,y,z])=>[x-425,y,z-220]
    props.forEach(p=>p.at=local(p.at))
    return {kind:'track',type,name,blurb,train,colors,points:points.map(local),roll,sections,props,building}
  }
  yaw=90
  const train={cars:5,rows:3,seats:4,length:3.3,count:2}
  start('station',3.8)
  line(20)
  stop()
  pickup(3.8,8.5,11)
  rise(53,48,17,15)
  stop()
  turn(-180,38,.12)
  rise(3,66,15,30)
  // Shift each loop across one track width.
  function loop(R,s){
    const N=33
    for(let i=0;i<N;i++){
      const a=tau*(i+.5)/N
      const ds=R*(1+.19*cos(2*a)+.72*cos(a))*tau/N
      step(ds,360*(i+.5)/N)
      const shift=s*(1-cos(a))/N
      length+=hypot(ds,shift)-ds
      x+=shift
      points[points.length-1][0]=x
    }
  }
  loop(17,-9)
  line(6)
  loop(14,9)
  turn(-180,26,.12)
  rise(14,34,23,24)
  rise(3,34,24,20)
  line(14)
  loop(11,8)
  rise(12,36,18,16)
  turn(-180,12,.12)
  rise(3,36,15,15)
  line(251-z)
  rise(15,38,14,14)
  const r=(x-origin[0])/2.017
  line(304-z)
  turn(-180,r,.12)
  rise(3,40,13,12)
  start('brake',3.7)
  line(z-origin[2]-2)
  stop()
  line(2)
  // Roll distances measured from the station, alternating handedness.
  twist(239,282,-1)
  twist(623,681)
  twist(874,942,-1)
  twist(985,1092)
  const plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966', pink='#ff9fbe',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5'
  const put=(shape,size,at,color,material='fiberglass',rot)=>props.push({shape,size,at,color,material,rot})
  const ball=(r,...args)=>put('sphere',[r],...args)
  const glow=(r,p,c)=>ball(r,p,c,'light')
  const post=(r,h,...args)=>put('cylinder',[r,r,h],...args)
  const stalk=(a,b,r,color,material='steel')=>put('beam',[...b.map((v,i)=>v-a[i]),r],a,color,material)
  const ring=(r,d,at,color,rot=[PI/2,0,0],material='fiberglass')=>put('ring',[r,d],at,color,material,rot)

  // A rose for each inversion. Seven thorns mark the brake run.
  for(let i=0;i<7;i++){
    let Z=238+i*6.6,H=6+2.4*sin(i*.97)
    post(.34,H,[396,H/2,Z],jade,'steel')
    put('cone',[.76,5],[394.1,H*.49,Z],mint,'fiberglass',[0,0,1.1])
    for(let k=0;k<7;k++){
      let a=k*tau/7
      put('cylinder',[1.25,.46,2.82],[396+1.29*cos(a),H, Z+1.29*sin(a)],
        k%2?coral:'#de1c55','fiberglass',[0,-a,-.7])
    }
    glow(1.1,[396,H+1.1,Z],pink)
  }
  // A rose window inside the turnaround. Each thorn points to one petal.
  const glasshouse=[425,32,126]
  const circle=(r,a,depth=0)=>[425+r*cos(a),32+r*sin(a),126+depth]
  for(let k of [-1,1]){
    stalk([425+11*k,0,126],glasshouse,.39,jade)
    stalk([425,0,126+k*6],glasshouse,.29,jade)
    stalk([425,2,126],[425+9*k,17,127],.47,mint,'fiberglass')
  }
  ring(12.4,.39,glasshouse,sun,[0,0,0],'steel')
  ring(10.9,.19,glasshouse,mint,[0,0,0],'steel')
  for(let i=0;i<7;i++){
    const a=i*tau/7+PI/2
    stalk(glasshouse,circle(12.4,a),.18,jade)
    put('cone',[1.21,5.6],circle(14.66,a),sun,'fiberglass',[0,0,a-PI/2])
    post(3.96,.59,circle(6.83,a),i%2?coral:'#e3366b','fabric',[PI/2,0,0])
    ring(3.94,.146,circle(6.83,a),pink,[0,0,0])
    glow(.79,circle(7.33,a,.39),lemon)
    for(let k=0;k<6;k++)glow(.19,circle(12.41,a+k*tau/42,.39),cream)
  }
  post(3.7,.78,glasshouse,plum,'fiberglass',[PI/2,0,0])
  glow(2.35,glasshouse,sun)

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
  marquee(386,3,225,PI/2,20,coral)
  return finish('steel','Seven Thorns','A rose for every time the sky turns upside down. Three vertical loops and four rolls, ending in a slow spiral over your own tracks.',train,
    {rail:'#ff285d',support:'#20335b',car:mint,trim:lemon})
}
