export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math, tau = 2*PI
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    pink='#ff9fbe', sun='#ffb338', lemon='#ffeb80', cream='#fff5d5'
  const polar = (r,a,h=0) => [r*cos(a),h,r*sin(a)]
  function add(shape,size,at,color,on=null,material='fiberglass',rot=[0,0,0],id='p'+parts.length,wall=.006) {
    parts.push({id,shape,size,at,color,on,material,rot,wall})
    return id
  }
  const ball = (r,...a) => add('sphere',[r],...a)
  const bulb = (r,at,color,on) => ball(r,at,color,on,'light')
  const disk = (r,h,...a) => add('cylinder',[r,r,h],...a)
  const hoop = (r,d,at,color,on,mat='steel',rot=[PI/2,0,0],...a) => add('ring',[r,d],at,color,on,mat,rot,...a)
  const rod = (a,b,r,color,on,mat='steel',wall=.006) =>
    add('beam',[...b.map((v,i)=>v-a[i]),r],a,color,on,mat,undefined,undefined,wall)
  const around = (n, f) => { for(let i=0;i<n;i++) f(i,tau*i/n) }
  const ride = (type,name,blurb,run,load) => ({kind:'machine', type,name,blurb,cycle:{run,load},parts,motion,seats})

  // Each bee carries a six-seat basket. The two rows run half a wave apart.
  const run=85
  const deck=disk(11.6,.46,[0,.45,0],jade,null,'timber',undefined,'meadow')
  motion[deck]=t=>({ry:kit.turning(t,run,.36,9)})
  disk(11.4,.08,[0,.27,0],mint,deck)
  hoop(11.5,.14,[0,.16,0],sun,deck)
  disk(2,9,[0,4.6,0],jade,deck,'steel')
  add('cylinder',[2.4,12,3.6],[0,10,0],coral,deck,'fabric')
  disk(12,.55,[0,8.15,0],plum,deck)
  hoop(12,.15,[0,8.44,0],sun,deck)
  ball(2.65,[0,12,0],sun,deck)
  // A crown of crocus petals encircles the honey drop.
  around(12,(i,a)=>{
    const anchor=disk(.15,.4,polar(2,a,11),coral,deck,'steel',[0,-a,0])
    add('cylinder',[1.25,.22,5],[2,1.25,0],i%2?pink:cream,anchor,'fiberglass',[0,0,-1.09])
    ball(1.24,[4.23,2.4,0],i%2?pink:cream,anchor)
    bulb(.34,polar(11.99,a,8.06),lemon,deck)
    rod(polar(1.9,a,11.9),polar(12,a,8.5),.115,sun,deck)
    rod(polar(4.25,a,.28),polar(4.25,a,10),.11,sun,deck)
  })
  around(48,(i,a)=>bulb(.145,polar(11.6,a,7.85),i%2?cream:sun,deck))
  function bee(i,a,r,phase) {
    const post=disk(.075,7.65,polar(r,a,4.13),sun,deck,'steel',[0,-a,0])
    const hive=add('cylinder',[1.55,1.18,1],[0,-3.26,0],sun,post)
    seats.push({part:hive,n:6,at:[0,.86,0]})
    motion[hive]=t=>({y:kit.swell(t,run,9)*(1.25+1.12*sin(t*.68+phase))})
    disk(1.46,.22,[0,.09,0],ink,hive)
    hoop(1.54,.085,[0,.54,0],cream,hive)
    hoop(1.01,.19,[0,.67,0],plum,hive,'fiberglass')
    hoop(1.32,.085,[0,1,0],sun,hive)
    around(3,(j,b)=>rod(polar(1.31,b,.49),polar(1.31,b,1),.048,sun,hive))
    ball(.77,[0,.43,-1.32],ink,hive)
    for (const k of [-1,1]) {
      bulb(.16,[k*.32,.62,-1.99],lemon,hive)
      rod([k*.28,.92,-1.67],[k*.51,1.43,-1.8],.038,ink,hive)
      ball(.105,[k*.51,1.43,-1.8],sun,hive)
      disk(.64,.12,[k*1.45,.71,.22],cream,hive,'fiberglass',[0,0,k*.65])
    }
  }
  around(12,(i,a)=>bee(i,a,9.62,3*a))
  around(6,(i,a)=>bee(i,a+PI/12,5.9,3*a+PI))
  return ride('family','Honeybell Round','Wake the last bees of the day. Two rings of six-seat honey pots bob under a giant striped crocus.',run,62)
}
