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

  // Six lantern beetles roll independently about radial shafts.
  const run=63
  disk(1.72,32,[0,16,0],ink,null,'steel',undefined,undefined,.013)
  for(let i=0;i<7;i++)hoop(1.8,.13,[0,1.1+4.5*i,0],mint)
  const hub=disk(2.7,3.12,[0,3.65,0],plum,null,'steel',undefined,'hub',.017)
  motion[hub]=t=>({ry:kit.turning(t,run,.94,13),y:kit.swell(t,run,18)*(19+6.6*sin(t*.53))})
  around(6,(i,a)=>{
    const c=[coral,sun,iris][i%3]
    const axis=box(3.94,.77,.82,polar(3.4,a),jade,hub,'steel',[0,-a,0],undefined,.017)
    const drum=box(.4,4.81,.51,[2,0,0],plum,axis,'steel')
    motion[drum]=t=>({rx:kit.turning(t,run,i%2?-1.38:1.38,16)})
    const deck=box(4.2,.32,3.83,[2.24,-1.16,0],c,drum,'steel')
    seats.push({part:deck,at:[0,.63,0],n:12})
    for(let k of [-1,1]){
      hoop(2.45,.18,[2.24+2.22*k,0,0],c,drum,'steel',[0,PI/2,0])
      for(let j=0;j<8;j++){
        const b=tau*j/8
        bulb(.18,[2.24+2.26*k,2.46*cos(b),2.46*sin(b)],lemon,drum)
      }
      rod([.12,1.61,k*1.87],[4.36,1.61,k*1.87],.19,sun,drum)
      rod([.12,-1.45,k*1.85],[4.36,-1.45,k*1.85],.16,ink,drum)
      ball(.65,[4.65,.78,k*1.02],cream,drum)
      ball(.35,[5.08,.79,k*1.02],ink,drum)
    }
    for(let j=0;j<3;j++){
      box(4.14,1.05,.24,[0,.87,j*1.18-1.66],ink,deck)
      for(let s=0;s<4;s++)box(.82,.65,.62,[s-1.5,.46,j*1.18-1.14],coral,deck)
    }
    box(4.26,.42,3.42,[2.24,1.74,0],c,drum)
    for(let j=0;j<6;j++){
      disk(.39,.16,[2.24+1.27*(j%3-1),1.96,j<3?-.8:.8],ink,drum)
    }
  })
  ball(2.61,[0,32,0],coral)
  around(12,(i,a)=>bulb(.31,polar(2.38,a,32.23),i%2?cream:lemon))
  return ride('flat','Roly Polies','A dozen riders fit under each spotted shell. Hang on as the beetles climb and tumble in opposite directions.',run,57)
}
