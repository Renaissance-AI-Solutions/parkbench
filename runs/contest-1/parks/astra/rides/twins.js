export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966', pink='#ff9fbe',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff', iris='#9272ff'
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

  // Two seed wheels revolve around a common shaft. A third bearing
  // at every lantern cancels both rotations to keep the floor level.
  const run=111,H=28,A=14,R=10
  const sweep=t=>kit.turning(t,run,.245,15)
  const rotor=box(1.5,1.5,10.8,[0,H,0],iris,null,'steel',undefined,'yoke',.016)
  motion[rotor]=t=>({rz:sweep(t)})
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      rod([j*10,.35,k*8.7],[0,H,6*k],.59,plum,null,'steel',.016)
      disk(1.56,.68,[j*10,.35,k*8.7],jade,null,'concrete')
    }
    rod([-8.7,4,k*8.3],[8.7,4,k*8.3],.25,sun)
    rod([-A,0,4.45*k],[A,0,4.45*k],.55,iris,rotor,'steel',.017)
    disk(2.22,5.8,[0,0,4.64*k],sun,rotor,'steel',[PI/2,0,0])
    bulb(1.92,[0,0,7.67*k],lemon,rotor)
  }
  for(const k of [-1,1]){
    const c=k<0?coral:mint,d=k<0?pink:sky
    const axis=box(1.65,1.65,9,[k*A,0,0],sun,rotor,'steel')
    const spin=t=>kit.turning(t,run,k<0?-.72:.45,13)
    motion[axis]=t=>({rz:spin(t)})
    for(const side of [-1,1]){
      hoop(R,.32,[0,0,2.7*side],c,axis,'steel',[0,0,0])
      around(8,(i,a)=>{
        const end=[R*cos(a),R*sin(a),side*2.7]
        rod([0,0,side*2.7],end,.19,d,axis)
        bulb(.42,end,lemon,axis)
        hoop(1.88,.23,[5.7*cos(a),5.7*sin(a),2.75*side],c,axis,'fiberglass',[0,0,0])
        bulb(.65,[5.7*cos(a),5.7*sin(a),2.75*side],lemon,axis)
      })
    }
    around(8,(i,a)=>{
      const bar=box(.33,.36,5.56,[R*cos(a),R*sin(a),0],jade,axis,'steel')
      motion[bar]=t=>({rz:-spin(t)-sweep(t)})
      const car=box(3.55,.9,3.79,[0,-1.88,0],c,bar)
      seats.push({part:car,n:8,at:[0,.57,0]})
      box(3.64,.18,3.9,[0,1.79,0],d,car)
      for(const s of [-1,1]){
        rod([0,0,1.96*s],[0,1.88,1.96*s],.11,sun,car)
        box(.15,.69,3.65,[1.63*s,.65,0],plum,car)
        bulb(.22,[0,0,1.94*s],cream,car)
      }
    })
  }
  return ride('wheel','The Gemini Vines','One vine grows sunwise. The other grows backwards. Their sixteen lanterns take turns at the top of the sky.',run,89)
}
