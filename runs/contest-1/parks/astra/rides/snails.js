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

  // Glazed spiral shells spin independently on the revolving platter.
  const run=78
  const table=disk(11,.49,[0,.42,0],jade,null,'timber',undefined,'pond')
  motion[table]=t=>({ry:kit.turning(t,run,.30,10)})
  hoop(10.95,.2,[0,.2,0],lemon,table)
  disk(3.75,1,[0,.77,0],mint,table)
  // The red postbox.
  box(3.9,5,3.36,[0,3.55,0],coral,table)
  disk(1.95,3.4,[0,6,0],coral,table,'fiberglass',[PI/2,0,0])
  for(let s of [-1,1]){
    box(3.16,.38,.19,[0,5,1.72*s],sun,table)
    box(2.82,.28,.21,[0,4.7,1.72*s],ink,table)
    box(2.46,1.54,.13,[0,3,1.7*s],cream,table)
    for(let k of [-1,1])rod([1.22*k,3.76,1.8*s],[0,2.89,1.8*s],.067,coral,table)
  }
  rod([0,7.3,0],[0,10,0],.11,sun,table)
  box(2.12,1.52,.1,[.94,9.32,0],mint,table,'fabric')
  around(12,(i,a)=>{
    const c=[coral,iris,sky,sun][i%4]
    const snail=disk(1.77,.7,polar(8.36,a,.66),mint,table,'fiberglass',[0,-a,0])
    motion[snail]=t=>({ry:kit.turning(t,run,i%2?.8:-1.25,10)})
    seats.push({part:snail,at:[0,1.34,0],n:8})
    add('cylinder',[1.72,1.55,.65],[0,.73,0],c,snail)
    hoop(1.68,.1,[0,1.11,0],sun,snail)
    hoop(1.15,.19,[0,1.16,0],ink,snail,'fiberglass')
    hoop(1.54,.068,[0,1.56,0],cream,snail)
    // Spiral on seat backs, facing outwards.
    for(let k of [-1,1]){
      hoop(.71,.14,[.09,.99,1.58*k],cream,snail,'fiberglass',[0,0,0])
      hoop(.39,.13,[.12,.99,1.59*k],plum,snail,'fiberglass',[0,0,0])
      bulb(.18,[.12,.99,1.63*k],lemon,snail)
      rod([-1.62,1,.24*k],[-1.61,2.06,.49*k],.095,jade,snail)
      ball(.34,[-1.61,2.06,.49*k],cream,snail)
      ball(.19,[-1.82,2.13,.52*k],ink,snail)
    }
    ball(.62,[-1.56,.93,0],mint,snail)
    bulb(.28,[0,1.34,0],lemon,snail)
  })
  return ride('family','Snail Mail','The slowest postal service in the garden goes in circles. Pick a shell and see who delivers a letter first.',run,60)
}
