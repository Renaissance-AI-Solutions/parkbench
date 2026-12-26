export default function (kit) {
  const parts = [], seats = [], motion = {}, {sin, cos, PI} = Math
  const ink='#25204e', plum='#622e83', jade='#00796f', mint='#61e7bd', coral='#ff5966',
    pink='#ff9fbe', sun='#ffb338', lemon='#ffeb80', iris='#9272ff'
  function add(shape,size,at,color,on=null,material='fiberglass',rot=[0,0,0],id='p'+parts.length,wall=.006) {
    parts.push({id,shape,size,at,color,on,material,rot,wall})
    return id
  }
  const ball = (r,...a) => add('sphere',[r],...a)
  const bulb = (r,at,color,on) => ball(r,at,color,on,'light')
  const box = (w,h,d,...a) => add('box',[w,h,d],...a)
  const disk = (r,h,...a) => add('cylinder',[r,r,h],...a)
  const rod = (a,b,r,color,on,mat='steel',wall=.006) =>
    add('beam',[...b.map((v,i)=>v-a[i]),r],a,color,on,mat,undefined,undefined,wall)
  const ride = (type,name,blurb,run,load) => ({kind:'machine', type,name,blurb,cycle:{run,load},parts,motion,seats})

  // Each fan of leaves swings from the fork of a fixed tree.
  const run=82
  for(const k of [-1,1]){
    const anchor=[0,18.7,6.9*k]
    for(const d of [-1,1]){
      const foot=[6.5*d,.2,8.2*k]
      rod(foot,anchor,.46,jade,null,'steel',.013)
      disk(1.32,.48,foot,ink,null,'concrete')
      for(let j=0;j<4;j++){
        const a=3+.76*j,h=16.1-j*2.33
        add('cylinder',[1.33,.27,3.68],[a*d,h,k*7.52],j%2?jade:mint,null,'fabric',[0,0,-.91*d])
        bulb(.31,[(a+1.41)*d,h+1.34,k*7.52],lemon)
      }
    }
    ball(1.21,anchor,sun)
  }
  const branch=box(.75,.75,14.6,[0,18.7,0],ink,null,'steel',undefined,'branch',.02)
  // The final pass leaves the seats at the dock as the wind dies down.
  motion[branch]=t=>({rz:kit.swell(t,run,18)*1.03*sin(.723*t)})
  const kite=box(9,.52,10.8,[0,-16.29,0],jade,branch,'steel',undefined,undefined,.011)
  for(const k of [-1,1]){
    rod([0,0,k*5.61],[0,-16.3,k*5.61],.38,jade,branch,'steel',.014)
    rod([-4.44,0,k*5.43],[4.44,0,k*5.43],.24,ink,kite)
    for(const d of [-1,1]){
      rod([0,0,k*5.6],[4.39*d,-16,k*5.61],.21,sun,branch)
      rod([0,-16,k*5.6],[5.45*d,-14.5,k*5.6],.52,coral,branch,'fiberglass')
    }
    // Silk wings and sparks trailing along the edge.
    // Each end of the boat curls up into a veined maple wing.
    for(let j=-4;j<=4;j++){
      const reach=3.2+2.3*(1-Math.abs(j)/4)+(j%2===0?.55:0)
      const angle=.63+.074*Math.abs(j)
      const root=[4.45*k,.16,j*1.02]
      const tip=[(4.45+reach*cos(angle))*k,.16+reach*sin(angle),j*1.02]
      rod(root,tip,.085,(k>0?coral:iris),kite)
      box(reach,.22,1.06,root.map((v,i)=>(v+tip[i])/2),j%2?sun:(k>0?coral:iris),kite,'fabric',[0,0,k*angle])
      bulb(.21,tip,lemon,kite)
    }
    for(let i=0;i<9;i++)bulb(.19,[k*4.6,.25,i-4],lemon,kite)
  }
  for(let i=0;i<8;i++){
    const k=i<4?1:-1
    const bank=box(.96,.53,10.24,[i*1.13-3.95,.51,0],plum,kite)
    box(.21,1.04,10.16,[k*.41,.64,0],i%2?pink:mint,bank)
    for(let j=0;j<12;j++){
      box(.57,.62,.66,[0,.24,j*.85-4.67],i%2?iris:coral,bank)
    }
    seats.push({part:bank,at:[0,.52,0],n:12})
  }
  return ride('flat','Maple Kite','Take a seat on a giant maple seed. The evening wind sweeps you into the branches and sails you back down.',run,70)
}
