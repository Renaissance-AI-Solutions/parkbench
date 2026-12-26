export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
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

  // A mechanical moth conducts a chorus of bells. The audience rings
  // the stage, seated on two undulating banks of flower boxes.
  const run=104
  const breathe=t=>kit.swell(t,run,9)
  const floor=disk(9.79,.48,[0,.51,0],plum,null,'timber',undefined,'audience')
  motion[floor]=t=>({ry:kit.turning(t,run,.206,11)})
  hoop(9.73,.22,[0,.19,0],sun,floor)
  disk(4.9,1.41,[0,1.46,0],jade)
  disk(3.75,1.6,[0,2.4,0],mint)
  // The conductor rises from the music box.
  const post=disk(1.4,7.39,[0,5.79,0],jade,null,'steel',undefined,'organ')
  motion[post]=t=>({ry:-kit.turning(t,run,.113,13)})
  const moth=ball(1.93,[0,3.58,0],ink,post)
  motion[moth]=t=>({y:breathe(t)*(1.6+1.32*cos(.378*t))})
  disk(.52,4.42,[0,-2.05,0],sun,moth,'steel')
  ball(1.8,[0,2.96,0],plum,moth)
  ball(1.47,[0,5.27,0],ink,moth)
  hoop(1.78,.27,[0,3.79,0],coral,moth)
  for(let k of [-1,1]){
    ball(.71,[k*.89,5.45,1.05],cream,moth)
    ball(.4,[k*.91,5.54,1.57],ink,moth)
    bulb(.15,[k*.91+.14,5.73,1.88],lemon,moth)
    rod([k*.64,6.33,0],[k*1.66,8.54,0],.09,sun,moth)
    bulb(.44,[k*1.66,8.54,0],lemon,moth)
    const wing=box(.35,2.96,.42,[k*1.44,3.31,0],sun,moth,'steel')
    motion[wing]=t=>({ry:k*(.23+.68*sin(1.38*t)*breathe(t))})
    for(const j of [-1,1]){
      const center=[k*(j===1?4.53:3.42),j*2.97,0]
      disk(j===1?4.65:3.37,.46,center,j===1?mint:sky,wing,'fiberglass',[PI/2,0,0])
      hoop(j===1?4.54:3.31,.23,center,sun,wing,'fiberglass',[0,0,0])
      disk(2.23,.61,center,plum,wing,'fiberglass',[PI/2,0,0])
      disk(1.68,.71,center,coral,wing,'fiberglass',[PI/2,0,0])
      bulb(1.08,center,lemon,wing)
      around(12,(i,a)=>bulb(.17,[center[0]+2.72*cos(a),center[1]+2.72*sin(a),.26],cream,wing))
    }
    const baton=ball(.61,[k*1.45,3.36,1.43],plum,moth)
    motion[baton]=t=>({rz:k*breathe(t)*.85*cos(t*1.38+k)})
    rod([0,0,0],[k*1.78,.33,1.36],.14,ink,baton)
    ball(.36,[k*1.78,.33,1.36],cream,baton)
    rod([k*1.78,.33,1.36],[k*2.22,2.65,1.36],.084,lemon,baton)
  }
  around(16,(i,a)=>{
    // Each bell nods on its spindle as the conductor passes.
    const bell=add('cylinder',[.34,.78,1.49],polar(4.1,a,4.65),i%2?sun:coral,null,'fiberglass',[0,-a,0])
    motion[bell]=t=>({rz:.46*breathe(t)*cos(2.76*t+a)})
    bulb(.29,[0,-.89,0],cream,bell)
    rod(polar(4.1,a,2.05),polar(4.1,a,4.4),.13,sun)
    const boxId=box(4.13,.89,2.23,polar(7.85,a,.77),i%2?coral:iris,floor,'fiberglass',[0,-a,0])
    box(.28,1.15,2.27,[1.92,.79,0],ink,boxId)
    for(let j=0;j<4;j++)box(.16,.69,2.31,[1.74-j, .65,0],sun,boxId)
    seats.push({part:boxId,at:[0,.55,0],n:8})
    motion[boxId]=t=>({y:breathe(t)*(.61+.58*sin(.69*t+2*a))})
  })
  return ride('show','Nocturne','Meet the lamplighter. A velvet moth waves a golden baton, the bells bow and the audience circles the music box.',run,85)
}
