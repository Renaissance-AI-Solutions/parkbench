export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', iris='#9272ff'
  const polar = (r,a,h=0) => [r*cos(a),h,r*sin(a)]
  function add(shape,size,at,color,on=null,material='fiberglass',rot=[0,0,0],id='p'+parts.length,wall=.006) {
    parts.push({id,shape,size,at,color,on,material,rot,wall})
    return id
  }
  const ball = (r,...a) => add('sphere',[r],...a)
  const bulb = (r,at,color,on) => ball(r,at,color,on,'light')
  const box = (w,h,d,...a) => add('box',[w,h,d],...a)
  const disk = (r,h,...a) => add('cylinder',[r,r,h],...a)
  const hoop = (r,d,at,color,on,mat='steel',rot=[PI/2,0,0],...a) => add('ring',[r,d],at,color,on,mat,rot,...a)
  const rod = (a,b,r,color,on,mat='steel',wall=.006) =>
    add('beam',[...b.map((v,i)=>v-a[i]),r],a,color,on,mat,undefined,undefined,wall)
  const around = (n, f) => { for(let i=0;i<n;i++) f(i,tau*i/n) }
  const ride = (type,name,blurb,run,load) => ({kind:'machine', type,name,blurb,cycle:{run,load},parts,motion,seats})

  // A lattice lantern tower with four guide rails and an annular carriage.
  const run=58, H=136, mast=145
  disk(5.15,.81,[0,.35,0],jade,null,'concrete')
  around(4,(i,a)=>{
    rod(polar(3,a,.4),polar(3,a,mast),.345,ink,null,'steel',.022)
    rod(polar(3.44,a,.4),polar(3.44,a,mast),.123,sun,null,'steel',.011)
    for(let j=0;j<20;j++) {
      const h=j*mast/20
      rod(polar(3,a,h),polar(3,a+PI/2,h),.115,iris)
      const k=j%2
      rod(polar(3,a+k*PI/2,h),polar(3,a+(1-k)*PI/2,h+mast/20),.108,j%2?mint:iris)
      bulb(.21,polar(2.89,a+.18,h+.15),j%2?cream:sun)
    }
  })
  disk(3.9,3,[0,144,0],coral)
  hoop(3.94,.3,[0,143,0],sun)
  // Amber flame in a cage of six curling leaves.
  ball(4,[0,150,0],sun)
  add('cone',[4,13],[0,156,0],lemon,null,'light')
  around(6,(i,a)=>{
    rod(polar(3.7,a,144),polar(6.2,a+.36,150),.56,coral,null,'fiberglass')
    rod(polar(6.2,a+.36,150),polar(1.39,a+1.2,160),.34,sun,null,'fiberglass')
    bulb(.53,polar(6.2,a+.36,150),lemon)
  })

  // Gravity drop with a tangent magnetic braking curve. Speed and height
  // agree at the cutover and the carriage comes to rest on the platform.
  const tFree=4.45, g=9.78, v=g*tFree, fall=v*tFree/2
  const tBrake=2*(H-fall)/v
  function lift(t){
    if(t<4)return 0
    if(t<37)return H*kit.ease((t-4)/33)
    if(t<44)return H
    const u=t-44
    if(u<tFree)return H-g*u*u/2
    if(u<tFree+tBrake)return (H-fall)*(1-(u-tFree)/tBrake)**2
    return 0
  }
  const carriage=hoop(4.45,.6,[0,1.56,0],plum,null,'steel',[PI/2,0,0],'drop',.017)
  motion[carriage]=t=>({y:lift(t)})
  // Local XY on the hoop lies horizontally. Rotate the pods back upright.
  hoop(7,.31,[0,0,0],jade,carriage,'steel',[0,0,0],undefined,.016)
  around(10,(i,a)=>{
    const carrier=box(5.15,.4,.71,[6.67*cos(a),6.67*sin(a),0],ink,carriage,'steel',[0,0,a],undefined,.011)
    const car=box(3,.87,4.3,[2.37,0,0],i%2?coral:sun,carrier,'fiberglass',[-PI/2,0,0])
    seats.push({part:car,at:[0,.98,0],n:8})
    for(const row of [-.78,.51]){
      box(.18,1.5,4.24,[row-.53,.95,0],plum,car)
      for(let j=0;j<4;j++){
        const d=j-1.5
        box(.6,.72,.74,[row,.66,d],ink,car)
        box(.18,1.33,.67,[row-.35,1.14,d],jade,car)
        bulb(.135,[row-.35,1.87,d],lemon,car)
      }
    }
    for(let s of [-1,1])rod([-1.32,.74,s*2.18],[1.37,.74,s*2.18],.074,sun,car)
  })
  return ride('tower','Last Candle','Climb to the flame, hang there for seven heartbeats and fall through a hundred metres of sparks.',run,62)
}
