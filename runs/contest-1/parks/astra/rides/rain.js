export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    pink='#ff9fbe', sun='#ffb338', lemon='#ffeb80', cream='#fff5d5', sky='#65ccff',
    iris='#9272ff'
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

  // Eight umbrella theatres ride an indoor-style rain machine built
  // from clusters of illuminated beads suspended on fine wires.
  const run=106
  const up=t=>kit.swell(t,run,21)
  disk(2.71,24,[0,12,0],jade,null,'steel',undefined,'cistern')
  for(let j=0;j<6;j++){
    hoop(2.85,.29,[0,2+j*3.4,0],[coral,sun,lemon,mint,sky,iris][j],null,'fiberglass')
  }
  // Lift the audience towards the rain, never faster than a brisk walk.
  const lift=disk(3.36,1.96,[0,1.29,0],iris,null,'steel')
  motion[lift]=t=>({y:9.1*up(t),ry:kit.turning(t,run,.198,16)})
  around(8,(i,a)=>{
    const arm=box(6.35,.61,1.18,polar(5.99,a,-.28),plum,lift,'steel',[0,-a,0],undefined,.011)
    const c=[sun,coral,iris,sky][i%4]
    const tub=disk(2.82,.9,[3.44,.26,0],c,arm,'fiberglass')
    seats.push({part:tub,at:[0,.66,0],n:18})
    hoop(2.81,.12,[0,.68,0],lemon,tub)
    disk(.13,3.55,[0,1.86,0],ink,tub,'steel')
    add('cone',[3.21,1.51],[0,3.61,0],c,tub,'fabric')
    hoop(3.18,.11,[0,2.88,0],cream,tub,'fiberglass')
    for(let r of [1.22,2.2])hoop(r,.25,[0,.66,0],plum,tub,'fiberglass')
    around(8,(j,b)=>bulb(.139,polar(3.16,b,2.84),cream,tub))
    bulb(.34,[0,4.37,0],lemon,tub)
  })
  // The rain curtain clears the outside of every moving parasol.
  const clouds=disk(3.88,1.46,[0,23,0],jade,null,'steel')
  around(18,(i,a)=>{
    const c=[sky,mint,lemon,pink,iris,cream][i%6]
    rod(polar(3,a,0),polar(14.17,a,0),.17,jade,clouds,'steel',.011)
    ball(2.96,polar(12.96,a,.29),i%2?cream:'#acdcfc',clouds,'fabric')
    ball(2.22,polar(10.68,a,1.8),cream,clouds,'fabric')
    rod(polar(14.17,a,0),polar(14.17,a,-21.81),.03,sky,clouds)
    const curtain=ball(.29,polar(14.17,a,-5),c,clouds,'light')
    motion[curtain]=t=>({y:kit.swell(t,run,12)*3.67*sin(.9*t+3*a)})
    for(let j=0;j<8;j++)bulb(.33,[0,-j*1.51,0],j%2?sky:c,curtain)
  })
  // A half rainbow crowns the cloud bank.
  for(let j=0;j<6;j++){
    const c=[iris,sky,mint,lemon,sun,coral][j],r=7+j*.88
    const pt=i=>[r*cos(i*PI/16),23+r*sin(i*PI/16),0]
    for(let i=0;i<16;i++)rod(pt(i),pt(i+1),.46,c,null,'fiberglass')
  }
  return ride('show','Rain Rehearsal','Somebody has to teach the clouds to rain. Drift under eight umbrellas as the raindrops practise scales in six colours.',run,95)
}
