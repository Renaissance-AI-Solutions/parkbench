export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    sun='#ffb338', lemon='#ffeb80', cream='#fff5d5'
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
  const ride = (type,name,blurb,run,load) => ({kind:'machine', type,name,blurb,cycle:{run,load},parts,motion,seats})

  // The garden shears. One gilded blade is bolted to each side of the train.
  const H=22.3, R=19.85, run=63
  const axle=box(1.5,1.5,20.7,[0,H,0],ink,null,'steel',undefined,'pivot',.027)
  motion[axle]=t=>({rz:kit.turning(t,run,1.314,11)})
  for(let k of [-1,1]){
    for(let j of [-1,1]){
      const foot=[j*9,.46,k*11]
      rod(foot,[0,H,k*9.9],.64,ink,null,'steel',.023)
      disk(1.54,.76,foot,jade,null,'concrete')
      rod([j*6.6,6.2,k*10.7],[0,15,k*10],.23,jade)
    }
    disk(2.2,2.4,[0,H,10*k],jade,null,'steel',[PI/2,0,0],undefined,.015)
    bulb(1.64,[0,H,11.1*k],lemon)
    box(1.65,31,1.2,[0,-4.55,8*k],jade,axle,'steel',[0,0,0],undefined,.022)
    hoop(3.5,.5,[0,13,8*k],sun,axle,'steel',[0,0,0],undefined,.017)
    box(5,2.4,1.7,[0,9.9,k*8],coral,axle,'steel',undefined,undefined,.05)
    for(let j=0;j<17;j++){
      let y=-18.6+j*1.07
      box(1.15+j*.19,1.1,.31,[.3*sin(j*.26),y,8.75*k],j%2?cream:mint,axle)
      bulb(.18,[1.27+j*.092,y,8.96*k],lemon,axle)
    }
    // Each row is mounted on the axle frame.
    const frame=box(5.7,.62,7.25,[0,-R-.45,3.72*k],plum,axle,'steel',undefined,undefined,.012)
    seats.push({part:frame,at:[0,.71,0],n:40})
    for(let i=0;i<5;i++){
      box(.32,1.48,7,[-2.69+1.15*i,1.12,0],ink,frame)
      for(let j=0;j<8;j++){
        const Z=-3.01+j*.86
        box(.75,.47,.72,[-2.24+1.15*i,.49,Z],i%2?coral:sun,frame)
        box(.29,1.15,.7,[-2.51+1.15*i,1.22,Z],i%2?coral:sun,frame)
        bulb(.11,[-2.44+1.15*i,1.84,Z],cream,frame)
      }
    }
  }
  return ride('flat','The Shears','Between two blades of gold, swing right over the hedge and keep going. The gardeners call it pruning.',run,61)
}
