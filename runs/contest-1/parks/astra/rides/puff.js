export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', coral='#ff5966', pink='#ff9fbe',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff', iris='#9272ff'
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

  const run=79
  // Rise on a common slewing ring, then bob on individual cranks.
  disk(1.27,18,[0,9,0],jade,null,'steel',undefined,undefined,.01)
  const crown=disk(2.15,1.38,[0,1.27,0],plum,null,'steel',undefined,'swivel')
  motion[crown]=t=>({y:6.78*kit.swell(t,run,16),ry:kit.turning(t,run,.31,16)})
  hoop(2.18,.18,[0,.5,0],sun,crown)
  hoop(2.18,.18,[0,-.5,0],sun,crown)
  // A mouse has stowed away on the dandelion.
  ball(2.33,[0,18.2,0],cream)
  for(let k of [-1,1]){
    disk(1.2,.31,[k*1.85,19.74,0],cream,null,'fiberglass',[PI/2,0,0])
    disk(.88,.31,[k*1.85,19.74,.08],pink,null,'fiberglass',[PI/2,0,0])
    ball(.29,[k,18.64,2.08],ink)
    for(let j=0;j<3;j++)rod([k*.38,17.84,2.26],[k*2.7,17.56+j*.48,2.54],.055,ink)
  }
  ball(.45,[0,17.92,2.42],coral)
  around(12,(i,a)=>{
    const c=[coral,sky,pink,iris][i%4]
    const carrier=box(1,.67,.81,polar(1.9,a,0),sun,crown,'steel',[0,-a,0])
    const beta=t=>kit.swell(t,run,14)*(.201+.189*sin(a*3+t*.69))
    motion[carrier]=t=>({rz:beta(t)})
    rod([0,0,0],[7.6,0,0],.24,jade,carrier,'steel',.011)
    const basket=add('cylinder',[1.66,1.42,1.08],[7.65,-.21,0],c,carrier)
    motion[basket]=t=>({rz:-beta(t)})
    seats.push({part:basket,n:8,at:[0,.9,0]})
    hoop(1.66,.1,[0,.57,0],lemon,basket)
    hoop(1.13,.21,[0,.69,0],plum,basket,'fiberglass')
    hoop(1.55,.08,[0,1.34,0],lemon,basket)
    for(let j of [-1,1])for(let k of [-1,1]){
      rod([1.09*k,.42,1.09*j],[.73*k,3.7,.73*j],.058,sun,basket)
      bulb(.19,[1.14*k,.82,1.14*j],cream,basket)
    }
    add('cylinder',[2.03,1.11,1.89],[0,4.36,0],cream,basket,'fabric')
    ball(2.1,[0,5.87,0],c,basket,'fabric')
    hoop(2.07,.145,[0,5.21,0],c,basket,'fiberglass')
    hoop(2.1,.14,[0,5.75,0],sun,basket,'fiberglass')
    bulb(.37,[0,8,0],lemon,basket)
  })
  return ride('family','Puff Parade','A mouse, a dandelion and twelve balloons set out for the moon. Catch a breeze and wave at everyone coming through the gate.',run,61)
}
